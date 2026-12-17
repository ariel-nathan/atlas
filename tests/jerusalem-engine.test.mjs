import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {AGENT_STRIDE,createEngine} from '../src/jerusalem/engine.ts'

const binary=readFileSync(new URL('../public/engine/atlas.wasm',import.meta.url))
const segment=(kind,points,id=1)=>({kind,points,id,width:2.4})
const streets=[
  segment('footway',[[-240,0],[0,0],[250,0]]),
  segment('steps',[[0,0],[0,170]],2),
  segment('path',[[0,170],[80,170],[80,260]],3),
  segment('living_street',[[0,0],[0,-230]],4),
  segment('residential',[[0,-230],[-60,-230]],5),
]
function browser(t) {
  t.mock.method(globalThis,'fetch',async path=>{
    assert.equal(path,'/engine/atlas.wasm')
    return new Response(binary)
  })
}

test('the checked-in engine is self-contained and fails clearly on missing input',async t=>{
  const module=await WebAssembly.compile(binary)
  assert.deepEqual(WebAssembly.Module.imports(module),[])
  browser(t)
  for (const n of [-1,0.5,NaN,32769]) await assert.rejects(createEngine(streets,n),RangeError)
  const empty=await createEngine([],0)
  assert.equal(empty.agents().length,0)
  empty.step(0.25)
  await assert.rejects(createEngine([
    segment('path',[[0,0],[0,0]]),segment('steps',[[NaN,1],[0,0]]),
    segment('footway',[[0,0]]),
  ],1),/No usable pedestrian/)
  t.mock.restoreAll()
  t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:404}))
  await assert.rejects(createEngine(streets,2),/404/)
})

test('walls, motorways, restricted road classes and unknown features never become paths',async t=>{
  browser(t)
  const excluded=['motorway','motorway_link','primary','secondary','trunk','city_wall','busway','trunk_link','tertiary','unknown']
  const obstacles=excluded.map((kind,i)=>segment(kind,[[-100,10*i],[300,-200]],i+11))
  await assert.rejects(createEngine(obstacles,128),/No usable pedestrian/)
  const real=await createEngine(streets,128)
  const mixed=await createEngine([...obstacles,...streets],128)
  for (const clock of [123,28975,45633,76451.25,85749]) {
    real.seek(clock)
    mixed.seek(clock)
    assert.deepEqual(real.agents(),mixed.agents())
  }
})

test('pause, signed steps and independent engines preserve a stable id and live pose buffer',async t=>{
  browser(t)
  const a=await createEngine(streets,512)
  const b=await createEngine(streets,512)
  const view=a.agents()
  assert.ok(view instanceof Float32Array)
  assert.equal(view.length,AGENT_STRIDE*512)
  const time=15*86400+56789.25
  a.seek(time)
  const snapshot=view.slice()
  a.step(0)
  a.step(NaN)
  assert.deepEqual(view,snapshot)
  assert.notDeepEqual(b.agents(),view)
  b.seek(time-2)
  for (let i=0;i<120;i++) b.step(1/60)
  assert.deepEqual(view,b.agents())
  a.step(122241)
  a.step(-122241)
  assert.equal(a.agents(),view)
  assert.deepEqual(view,snapshot)
  a.seek(time-31*86400)
  assert.deepEqual(view,snapshot)
  a.seek(31*86400)
  b.seek(0)
  assert.deepEqual(view,b.agents())
  a.wasm.memory.grow(1)
  assert.equal(view.byteLength,0)
  assert.deepEqual(a.agents(),b.agents())
})

test('thousands of pedestrians follow mapped paths and face their motion',async t=>{
  browser(t)
  const count=8192
  const engine=await createEngine(streets,count)
  engine.seek(16.25*3600)
  const before=engine.agents().slice()
  engine.step(1/60)
  const after=engine.agents()
  let walking=0,idle=0,aligned=0
  for(let i=0;i<before.length;i+=5) {
    const [x,z,yaw,speed,activity]=before.subarray(i,i+5)
    assert.ok(Number.isFinite(x+z+yaw+speed+activity))
    assert.ok(Number.isInteger(activity)&&activity>=0&&activity<=9)
    assert.ok(speed>=0&&speed<2.1)
    const onPath=streets.some(({points})=>points.slice(1).some(([u,v],j)=>{
      const [a,b]=points[j]
      const dx=u-a,dz=v-b
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
      return Math.hypot(x-a-t*dx,z-b-t*dz)<1.2
    }))
    assert.ok(onPath)
    const dx=after[i]-x,dz=after[i+1]-z
    const moved=Math.hypot(dx,dz)
    assert.ok(moved<0.04,'continuous motion at frame scale')
    if(speed>0.5) {
      walking++
      if((Math.sin(yaw)*dx+Math.cos(yaw)*dz)>0.97*moved) aligned++
    } else if(speed===0) idle++
  }
  assert.ok(walking>100)
  assert.ok(idle>100)
  assert.ok(aligned>walking*0.97)
})

test('weighted origins favor central streets while retaining distinct neighborhoods',async t=>{
  browser(t)
  const roads=[]
  for(let i=-50;i<=50;i++) {
    roads.push(segment('pedestrian',[[-400,100*i],[0,100*i],[400,100*i]],50+i))
  }
  const engine=await createEngine(roads,4096)
  const samples=engine.agents()
  let near=0
  const neighborhoods=new Set()
  for(let i=0;i<samples.length;i+=5) {
    if(Math.hypot(samples[i],samples[i+1])<1000) near++
    neighborhoods.add(Math.round(samples[i+1]/100))
  }
  assert.ok(near>0.85*4096)
  assert.ok(neighborhoods.size>=15)
})
