import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {decodePlan} from '../src/jerusalem/map.ts'
import {createLocator} from '../src/jerusalem/locator.ts'

// Minimal DOM surface so the public interface can run in the normal Node suite.
class Element extends EventTarget{
  constructor(tag){super();this.tag=tag}
  children=[]
  attrs={}
  style={}
  writes=0
  append(...nodes){this.children.push(...nodes)}
  setAttribute(name,value){this.attrs[name]=value;this.writes++}
  remove(){this.removed=true}
  all(tag){return [...(this.tag===tag?[this]:[]),...this.children.flatMap(c=>c.all(tag))]}
  fire(type,values){
    const event=Object.assign(new Event(type,{cancelable:true}),values)
    this.dispatchEvent(event)
    return event
  }
}

function setup(t,data={},options={}){
  globalThis.document={createElement:tag=>new Element(tag),createElementNS:(_,tag)=>new Element(tag)}
  t.after(()=>{delete globalThis.document})
  let now=0
  t.mock.method(performance,'now',()=>now)
  t.mock.timers.enable({apis:['setTimeout']})
  const tick=ms=>{now+=ms;t.mock.timers.tick(ms)}
  const plan={areas:[],buildings:[],roads:[],trees:[],...data}
  function open(source=plan,mode=options){
    const moves=[]
    const locator=createLocator(source,(x,z)=>moves.push([x,z]),mode)
    const {element}=locator,[button]=element.all('button'),[map]=element.all('svg')
    const [world]=map.all('g'),layers=world.all('path')
    const paths=()=>layers.map(p=>p.attrs.d).join('')
    return {...locator,tick,moves,button,map,layers,paths,world,open,plan:source}
  }
  return open()
}

test('north stays up at arbitrary sidebar size, including an eastward camera position',t=>{
  const {element,update,button,map,moves,tick}=setup(t)
  const [link]=element.all('a')
  assert.equal(link.textContent+link.children[0].textContent,'© OpenStreetMap contributors')
  assert.equal(link.href,'https://www.openstreetmap.org/copyright')
  assert.equal(button.type,'button')
  map.getBoundingClientRect=()=>({left:30,top:40,width:450,height:240})
  update(10,-20,200,Math.PI/2)
  assert.match(button.attrs['aria-label'],/north up.*Facing west/)
  assert.ok(map.all('g').some(g=>g.attrs.transform?.includes('rotate(-90)')))
  button.fire('click',{detail:1,clientX:367.5,clientY:70})
  assert.deepEqual(moves,[[110,-100]])
  button.fire('click',{detail:1,clientX:29,clientY:40})
  assert.equal(moves.length,1)
  update(0,0,0,0);tick(200)
  button.fire('click',{detail:1,clientX:480,clientY:160})
  assert.deepEqual(moves.at(-1),[125,0])
  assert.equal(map.all('text').at(-1).textContent,'50 m')
  update(0,0,1e6,Math.PI);tick(200)
  assert.match(button.attrs['aria-label'],/Facing south/)
  button.fire('click',{detail:1,clientX:30,clientY:160})
  assert.deepEqual(moves.at(-1),[-2500,0])
  assert.equal(map.all('text').at(-1).textContent,'1 km')
})

test('arrow keys move in map axes and native button activation advances in view direction',t=>{
  const {update,button,moves}=setup(t)
  update(1,2,0,0)
  for(const key of ['ArrowUp','ArrowRight','ArrowDown','ArrowLeft']){
    assert.ok(button.fire('keydown',{key}).defaultPrevented)
  }
  for(const event of [{key:'Tab'},{key:'ArrowDown',ctrlKey:true},{key:'Enter'}]){
    assert.ok(!button.fire('keydown',event).defaultPrevented)
  }
  button.fire('click',{detail:0})
  assert.deepEqual(moves,[[1,-8],[11,2],[1,12],[-9,2],[1,-8]])
})

test('paths cross cells exactly once, distinguish steps and walls, keep courtyards and simplify with distance',t=>{
  const {update,paths,layers,tick,world}=setup(t,{
    buildings:[{points:[[1,1],[1,9],[9,9],[9,1]],holes:[[[2,2],[3,2],[2,3]]]}],
    areas:[{kind:'garden',points:[[4,1],[4,2],[5,1]]},{kind:'plaza',points:[[6,1],[6,2],[7,1]]}],
    roads:[
      {kind:'primary',width:11,points:[[-900,0],[900,0]]},
      {kind:'steps',width:2,points:[[2,-5],[3,-6]]},
      {kind:'city_wall',width:3,points:[[0,-50],[0,50]]},
      {kind:'footway',width:2,points:[[-10,5],[9.35,5]]},
      {kind:'service',width:4,points:[[NaN,0],[1,1]]},
    ]})
  update(0,0,12,0)
  assert.equal(paths().match(/M-9000 0L9000 0/g)?.length,1)
  assert.ok(layers.some(p=>p.attrs['stroke-dasharray']&&p.attrs.d==='M20 -50L30 -60'))
  assert.match(paths(),/M10 10L10 90L90 90L90 10ZM20 20L30 20L20 30Z/)
  assert.match(paths(),/M-100 50L94 50/)
  assert.match(paths(),/M40 10L40 20L50 10Z/)
  assert.match(paths(),/M60 10L60 20L70 10Z/)
  assert.doesNotMatch(paths(),/NaN/)
  const writes=layers.map(p=>p.writes),transforms=world.writes
  update(0,0,12,Math.PI);tick(200)
  assert.equal(world.writes,transforms)
  update(1,1,12,Math.PI);tick(200)
  assert.deepEqual(layers.map(p=>p.writes),writes)
  update(0,0,3500,0);tick(200)
  assert.match(paths(),/M0 -500L0 500/)
  assert.match(paths(),/M-9000 0L9000 0/)
  assert.doesNotMatch(paths(),/M10 10|M-100 50|M20 -50/)
})

test('coalesces the latest pose at 5 Hz, uses the displayed position for input and cancels pending work',t=>{
  const {update,tick,button,moves,world,dispose,element}=setup(t)
  update(0,0,0,0)
  const first=world.writes
  for(let x=1;x<200;x++){tick(1);update(x,0,0,0)}
  assert.equal(world.writes,first)
  button.fire('keydown',{key:'ArrowRight'})
  tick(1)
  assert.equal(world.writes,first+1)
  button.fire('keydown',{key:'ArrowRight'})
  assert.deepEqual(moves,[[10,0],[209,0]])
  update(NaN,0,20,0)
  tick(200)
  assert.equal(world.writes,first+1)
  update(200,0,0,0)
  update(300,0,0,0)
  dispose();dispose();tick(200);update(400,0,0,0)
  button.fire('keydown',{key:'ArrowRight'})
  button.fire('click',{detail:0})
  assert.equal(world.writes,first+2)
  assert.equal(moves.length,2)
  assert.equal(element.removed,true)
})

test('a 100,000-feature plan is indexed once and distant cells stay unread during local updates',t=>{
  const remote=[[8800,8800],[8801,8801]]
  let reads=0
  const roads=Array.from({length:99999},()=>({kind:'residential',width:6,get points(){reads++;return remote}}))
  roads.push({kind:'pedestrian',width:5,points:[[-300,9],[400,9]]})
  const {update,tick,paths,button,map,moves,dispose,open}=setup(t,{roads})
  update(0,0,15,0)
  assert.equal(reads,0)
  assert.equal(button.disabled,false)
  button.fire('keydown',{key:'ArrowUp'})
  map.getBoundingClientRect=()=>({left:0,top:0,width:300,height:160})
  button.fire('click',{detail:1,clientX:75,clientY:80})
  assert.deepEqual(moves,[[0,-10],[-62.5,0]])
  tick(1)
  assert.ok(reads>0&&reads<99999)
  for(let i=0;i<32;i++)tick(1)
  assert.equal(reads,99999)
  assert.equal(paths(),'M-3000 90L4000 90')
  reads=0
  for(let x=-400;x<=400;x+=100){update(x,0,15,0);tick(200)}
  assert.equal(reads,0)
  assert.equal(paths(),'M-3000 90L4000 90')
  dispose()
  const reopened=open()
  reopened.update(400,0,15,0)
  assert.equal(reopened.paths(),paths())
  tick(1000)
  assert.equal(reads,0)
})

test('pauses a partially built index when closed and shares resumed work across viewers',t=>{
  let reads=0
  const remote=[[9900,7500],[9905,7505]]
  const roads=Array.from({length:25000},()=>({kind:'residential',width:4,get points(){reads++;return remote}}))
  roads.push({kind:'footway',points:[[10,12],[20,30]]})
  const first=setup(t,{roads})
  first.update(0,0,20,0)
  first.tick(1)
  const paused=reads
  first.dispose()
  first.tick(500)
  assert.equal(reads,paused)
  assert.ok(paused>0&&paused<25000)
  const second=first.open(),third=first.open()
  second.update(0,0,20,0)
  third.update(0,0,20,0)
  second.dispose()
  for(let i=0;i<16;i++)third.tick(1)
  assert.equal(reads,25000)
  assert.equal(first.paths(),'')
  assert.equal(second.paths(),'')
  assert.equal(third.paths(),'M100 120L200 300')
  third.dispose()
})

test('reuses serialized paths on reopen without sharing view state or leaking geometry between plans',t=>{
  let reads=0
  const road={kind:'footway',get points(){reads++;return [[0,10],[45,10]]}}
  const a=setup(t,{roads:[road]})
  a.update(0,0,30,0)
  const count=reads
  a.dispose()
  const b=a.open(),c=a.open()
  b.update(0,0,30,0)
  c.update(0,0,30,Math.PI)
  assert.equal(reads,count)
  assert.equal(b.paths(),'M0 100L450 100')
  assert.equal(c.paths(),b.paths())
  assert.match(c.button.attrs['aria-label'],/Facing south/)
  assert.match(b.button.attrs['aria-label'],/Facing north/)
  c.dispose()
  b.update(1200,0,30,0);b.tick(200)
  assert.equal(b.paths(),'')
  const other=a.open({...a.plan,roads:[{kind:'path',points:[[5,6],[7,8]]}]})
  other.update(0,0,30,0)
  assert.equal(other.paths(),'M50 60L70 80')
})

test('sparse historical plans draw immediately, preserve distant lanes and credit the reconstruction',t=>{
  const historical=setup(t,{roads:[
    {kind:'footway',points:[[0,0],[10,20]]},
    {kind:'city_wall',points:[[30,40],[50,60]]},
  ]},{historical:true})
  historical.update(0,0,4000,0)
  assert.equal(historical.element.all('a').length,0)
  assert.ok(historical.element.all('span').some(s=>s.textContent==='Historical reconstruction'))
  assert.match(historical.button.attrs['aria-label'],/reconstruction map/)
  assert.match(historical.paths(),/M0 0L100 200/)
  assert.match(historical.paths(),/M300 400L500 600/)
  const modern=historical.open(historical.plan,{})
  modern.update(0,0,4000,0)
  assert.doesNotMatch(modern.paths(),/M0 0L100 200/)
  assert.equal(modern.element.all('a')[0].href,'https://www.openstreetmap.org/copyright')
})

test('shared completion paints each active pose and keeps the next camera update on schedule',t=>{
  const roads=Array.from({length:2000},()=>({kind:'path',points:[[9000,9000],[9100,9000]]}))
  roads.push({kind:'path',points:[[0,0],[45,0]]},{kind:'path',points:[[1300,5],[1350,5]]})
  const west=setup(t,{roads}),east=west.open()
  west.update(0,0,20,0)
  east.update(1300,0,20,0)
  west.update(1300,0,20,Math.PI)
  const status=west.element.all('span').find(s=>s.attrs.role==='status')
  assert.ok(status)
  west.tick(1)
  assert.equal(status.removed,true)
  assert.equal(west.paths(),'M0 0L450 0')
  assert.equal(east.paths(),'M13000 50L13500 50')
  west.tick(199)
  assert.equal(west.paths(),east.paths())
  assert.match(west.button.attrs['aria-label'],/Facing south/)
  assert.match(east.button.attrs['aria-label'],/Facing north/)
})

function mapBytes(){
  const bytes=readFileSync(new URL('../public/survey/jerusalem/map.bin',import.meta.url))
  return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
}

test('JLM1 offsets match every decoded SVG layer, courtyard and pose across detail changes',t=>{
  const bytes=mapBytes(),plan=decodePlan(bytes)
  const {open,tick}=setup(t),decoded=open(plan),first=open(bytes)
  first.update(0,0,200,0)
  tick(1)
  assert.equal(first.paths(),'')
  first.dispose()
  for(let i=0;i<32;i++)tick(1)
  assert.equal(first.paths(),'')
  const packed=open(bytes)
  const status=packed.element.all('span').find(s=>s.attrs.role==='status')
  assert.ok(status)
  packed.update(0,0,200,0)
  decoded.update(0,0,200,0)
  for(let i=0;i<128&&!status.removed;i++)tick(1)
  assert.ok(status.removed)
  assert.equal(packed.paths(),decoded.paths())
  const seen=new Set()
  const [x,z]=plan.buildings.find(b=>b.holes?.length).points[0]
  for(const pose of [[x,z,50,0],[0,0,500,0],[-200.05,200,500.1,1],[1200,-1000,1100,-1],
    [381.5,50,1101,2],[-6200,5100,3000,3],[-8000,8000,500,0],[0,8000,500,2],[100,-150,300,0]]){
    packed.update(...pose)
    decoded.update(...pose)
    tick(200)
    for(let i=0;i<decoded.layers.length;i++){
      const d=decoded.layers[i].attrs.d
      if(d)seen.add(i)
      assert.ok(packed.layers[i].attrs.d===d,'different SVG path at '+pose+', layer '+i)
    }
    assert.equal(packed.world.attrs.transform,decoded.world.attrs.transform)
    assert.equal(packed.button.attrs['aria-label'],decoded.button.attrs['aria-label'])
  }
  assert.equal(seen.size,9)
  packed.dispose()
  const reopened=open(bytes)
  reopened.update(100,-150,300,0)
  assert.ok(reopened.paths()===decoded.paths())
  reopened.dispose()
  decoded.dispose()
})

test('a damaged JLM1 locator never paints partial data or retries the same rejected bytes',t=>{
  const bytes=mapBytes(),{open,tick}=setup(t)
  const data=new Uint8Array(bytes)
  data[data.length-1]^=1
  for(const buffer of [bytes,bytes.slice(0,10)]){
    const packed=open(buffer)
    packed.update(0,0,90,0)
    for(let i=0;i<32;i++)tick(1)
    assert.equal(packed.paths(),'')
    assert.equal(packed.element.all('span').find(s=>s.attrs.role==='status').textContent,'Streets unavailable')
    packed.dispose()
    const reopened=open(buffer)
    assert.equal(reopened.element.all('span').find(s=>s.attrs.role==='status').textContent,'Streets unavailable')
    reopened.dispose()
  }
})
