import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createSpatial} from '../src/jerusalem/spatial.ts'
import {ll} from '../src/jerusalem/period.ts'

const bytes=readFileSync(new URL('../public/engine/geography.wasm',import.meta.url))
const {plan}=await createSpatial(bytes)
const box=(x,z,w,d)=>[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]
const zone=(points,use='dense',density=1)=>({points,use,density})
const scene=(zones,routes=[],buildings=[],landmarks=[])=>({id:'sample',zones,routes,buildings,landmarks})

// An independent check in world coordinates, using polygon edges instead
// of the kernel's local-coordinate separating axes and capsule primitives.
function outline(h){
  const s=Math.sin(h.yaw), c=Math.cos(h.yaw)
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
    const a=u*(h.w/2+.349), b=v*(h.d/2+.349)
    return [h.x+a*c+b*s,h.z-a*s+b*c]
  })
}
const edges=ring=>ring.map((a,i)=>[a,ring[(i+1)%ring.length]])
const side=([x,z],[u,v],[p,q])=>(u-x)*(q-z)-(v-z)*(p-x)
function inside([x,z],ring){
  let winding=0
  for(const [a,b] of edges(ring)){
    if(a[1]<=z && b[1]>z && side(a,b,[x,z])>0) winding++
    if(a[1]>z && b[1]<=z && side(a,b,[x,z])<0) winding--
  }
  return winding!==0
}
function distance([x,z],[u,v],[p,q]){
  const a=p-u,b=q-v
  const t=Math.max(0,Math.min(1,((x-u)*a+(z-v)*b)/(a*a+b*b||1)))
  return Math.hypot(x-u-t*a,z-v-t*b)
}
function gap([a,b],[c,d]){
  if(side(a,b,c)*side(a,b,d)<0 && side(c,d,a)*side(c,d,b)<0) return 0
  return Math.min(distance(a,c,d),distance(b,c,d),distance(c,a,b),distance(d,a,b))
}
function separated(a,b){
  return !inside(a[0],b) && !inside(b[0],a) &&
    edges(a).every(e=>edges(b).every(f=>gap(e,f)>0))
}

test('bundled module has zero imports and loads through the default browser path',async t=>{
  assert.deepEqual(WebAssembly.Module.imports(new WebAssembly.Module(bytes)),[])
  t.mock.method(globalThis,'fetch',async path=>{
    assert.equal(path,'/engine/geography.wasm')
    return new Response(bytes)
  })
  const spatial=await createSpatial()
  assert.deepEqual(spatial.plan(scene([])),[])
})

test('native CLI sample agrees with the checked-in asset after switching scenes',()=>{
  const sample=scene([{...zone(box(-80,-70,160,140),'dense',.9),yaw:0,floors:2}],
    [{kind:'street',width:4,points:[[-90,0],[90,0]]}],[],[{lon:35.231,lat:31.777,clear:10}])
  const a=plan(sample)
  assert.equal(a.length,109)
  assert.deepEqual(a[0],{x:-75.70647,z:-9.49395,yaw:0,w:6.44074,d:13.24088,
    floors:2,seed:629008967,use:'dense'})
  const snapshot=structuredClone(a)
  assert.ok(plan(scene([zone(box(-800,-800,1600,1600))])).length>13000)
  assert.deepEqual(a,snapshot)
  assert.deepEqual(plan({...sample,id:'changed',year:1541}),snapshot)
  assert.deepEqual(plan({...sample,pads:[{outline:box(-90,-90,180,180),altitude:730}]}),a)
})

test('concave boundaries, masks, explicit buildings, landmark radii and lines protect the whole envelope',()=>{
  const boundary=[[-149,-124],[140,-124],[140,120],[33,120],[32,41],[31,120],[-132,120],[-149,-124]]
  const masks=['grove','field','garden','cemetery','square','water','open'].map((use,i)=>
    zone(box(-125+i*35,-106+(i%2)*29,20,23),use))
  masks.push(zone([[61,-45],[70,-16],[110,21],[81,12]],'open'))
  const routes=[
    {kind:'street',width:6.4,points:[[-190,-40],[39,12],[104,91]]},
    {kind:'lane',width:3,points:[[-120,54],[-31,21],[-22,-145]]},
    {kind:'wall',width:5.8,points:[[-4,-98],[125,-59],[122,112]]},
    {kind:'rail',width:6,points:[[-78,42],[-42,102]]},
    {kind:'path',width:1.8,points:[[-167,2],[-109,8],[-109,8]]},
    {kind:'aqueduct',width:2.6,points:[[-2,117],[-6,82],[41,32]]},
  ]
  const buildings=[{points:[[74,80],[75,55],[88,54],[106,83]]},{points:box(-117,77,1,1)}]
  const site={lon:35.2305,lat:31.7773,clear:19.3}
  const out=plan(scene([{...zone(boundary),yaw:.23},...masks],routes,buildings,[site]))
  assert.ok(out.length>130)
  const all=out.map(outline)
  for(const [i,ring] of all.entries()){
    assert.ok(ring.every(c=>inside(c,boundary)))
    assert.ok(edges(ring).every(e=>edges(boundary).every(f=>gap(e,f)>0)))
    for(const {points} of [...masks,...buildings]) assert.ok(separated(ring,points))
    const origin=ll(site.lon,site.lat)
    assert.ok(!inside(origin,ring))
    for(const [a,b] of edges(ring)) assert.ok(distance(origin,a,b)>site.clear)
    for(const {points,width} of routes){
      for(let j=1;j<points.length;j++){
        assert.ok(!inside(points[j],ring))
        const trace=[points[j-1],points[j]]
        for(const edge of edges(ring)) assert.ok(gap(edge,trace)>width/2)
      }
    }
    for(let j=0;j<i;j++){
      if(Math.hypot(out[j].x-out[i].x,out[j].z-out[i].z)<26) assert.ok(separated(ring,all[j]))
    }
  }
})

test('a small explicit footprint hidden entirely under a plot removes that plot',()=>{
  const zones=[zone(box(-35,-35,70,70))]
  const h=plan(scene(zones))[0]
  const cut=box(h.x+1,h.z+.5,.2,.25)
  for(const p of [scene(zones,[],[{points:cut}]),scene([...zones,zone(cut,'square')])]){
    const out=plan(p)
    assert.ok(out.length>10)
    assert.ok(out.every(item=>separated(outline(item),cut)))
    assert.ok(out.every(item=>item.seed!==h.seed))
  }
})

test('front doors face a diagonal street on both sides, and interior rows follow the zone axis',()=>{
  const zones=[{...zone(box(-180,-180,360,360)),yaw:.37}]
  const line={kind:'street',width:7,points:[[-180,-90],[180,90]]}
  const out=plan(scene(zones,[line]))
  const fronts=out.filter(h=>Math.abs(Math.sin(h.yaw+Math.atan(.5)))<1e-7)
  assert.ok(fronts.length>55)
  assert.ok(fronts.every(h=>(h.z-.5*h.x)*Math.cos(h.yaw)<0))
  assert.ok(fronts.filter(h=>h.z>.5*h.x).length>25)
  assert.deepEqual(plan(scene(zones,[{...line,points:[...line.points].reverse()}])),out)
  const inner=out.filter(h=>Math.abs(h.z-.5*h.x)>35)
  assert.ok(inner.length>300)
  assert.ok(inner.every(h=>Math.abs(Math.sin(2*(h.yaw-.37)))<.05))
})

test('density scales the same reserved plots and all land uses have distinct occupied patterns',()=>{
  const area=box(-250,-250,500,500)
  const full=plan(scene([zone(area)]))
  const partial=plan(scene([zone(area,'dense',.4)]))
  assert.deepEqual(plan(scene([zone(area,'dense',0)])),[])
  assert.ok(partial.length>full.length*.35 && partial.length<full.length*.45)
  const keys=new Set(partial.map(h=>h.seed))
  assert.deepEqual(full.filter(h=>keys.has(h.seed)),partial)
  const means=(rows,key)=>rows.reduce((sum,h)=>sum+h[key],0)/rows.length
  for(const use of ['dense','residential','village','suburb','ruin']){
    const rows=plan(scene([{...zone(area,use),floors:3.2}]))
    assert.ok(rows.length>500)
    assert.ok(rows.every(h=>h.use===use && h.w>=5 && h.d>=6 && h.w<=17 && h.d<=17))
    assert.ok(rows.every(h=>Number.isInteger(h.floors) && h.floors>0 && h.seed===h.seed>>>0))
    assert.ok(new Set(rows.map(h=>Math.round(h.yaw*100))).size>20)
    if(use==='ruin') assert.ok(rows.every(h=>h.floors===1))
    else assert.ok(Math.abs(means(rows,'floors')-3.2)<.2)
    if(use==='suburb') assert.ok(rows.length<full.length*.53)
    if(use==='dense'||use==='residential'){
      assert.ok(Math.abs(means(rows,'w')-(use==='dense'?9:12))<1)
      assert.ok(Math.abs(means(rows,'d')-(use==='dense'?11:12))<1)
    }
  }
})

test('empty, blocked, tiny and invalid inputs leave the planner reusable',()=>{
  const point=box(17,-9,12,12)
  assert.deepEqual(plan(scene([zone(point),zone(point,'water')])),[])
  assert.deepEqual(plan(scene([zone(box(1,2,5,4))])),[])
  for(const bad of [{density:1.1},{yaw:NaN},{points:[[0,1],[1,3]]}]){
    assert.throws(()=>plan(scene([{...zone(point),...bad}])),/sample/)
  }
  assert.ok(plan(scene([zone(point)])).length>=1)
})
