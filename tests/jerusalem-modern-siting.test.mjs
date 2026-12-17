import test from 'node:test'
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {audit} from '../tools/jerusalem-alignment.mjs'
import {mark,center,covered,alignMarket,upperCourt} from '../src/jerusalem/registration.ts'
import {modern} from '../src/jerusalem/modern.ts'
import {decodePlan} from '../src/jerusalem/map.ts'
import {courtHeight} from '../src/jerusalem/districts/dome.ts'

const bytes=readFileSync('public/survey/jerusalem/map.bin')
const {buildings,roads}=decodePlan(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
const sites=mark(modern,()=>0)
const keep=buildings.filter(b=>!covered(b,sites,...center(b.points)))
const ids=new Set(keep.map(b=>b.id))

test('The actual modern replacement filter clears both corners of the covered market',()=>{
  for(const id of [1393394550,1393395790]){
    assert.ok(buildings.some(b=>b.id===id))
    assert.ok(!ids.has(id))
  }
  for(const id of [1393394554,1393394548,1393394558,1393395786])assert.ok(ids.has(id))
  const street=roads.find(r=>r.id===291837739)
  const ends=[street.points[0],street.points.at(-1)]
  alignMarket(roads)
  assert.deepEqual([street.points[0],street.points.at(-1)],ends)
  const [[x,z],[a,b]]=ends
  for(const [u,v] of street.points)assert.ok(Math.abs((u-x)*(b-z)-(v-z)*(a-x))<1e-6)
})

test('Surviving mapped roofs clear the landmark masses above their respective paving',()=>{
  // The main shrine mesh includes a 4 m raised court. Use the same
  // support as the viewer before clipping the footprint 2 m above grade.
  const onGround=modern.map(d=>({...d,landmarks:d.landmarks.map(s=>{
    if(s.id!=='dome-of-the-rock')return s
    return {...s,build(m){
      m.push(0,-courtHeight(0,0),0)
      s.build(m)
      m.pop()
    }}
  })}))
  const {clearance,sites}=audit(onGround,keep,{fine:true})
  assert.equal(sites.length,9)
  const conflicts=clearance.overlaps.filter(b=>b.percent>30||b.overlapM2>100)
  assert.deepEqual(conflicts,[])
  for(const site of sites){
    assert.ok(site.distanceM<=12)
    assert.ok(site.wallErrorDeg!==null&&site.wallErrorDeg<=15)
  }
})
test('Northern terrace projections retain their separate mapped footprints on the 4 m pavement',()=>{
  const rock=sites.find(s=>s.id==='dome-of-the-rock')
  const additions=keep.filter(b=>upperCourt(b.id))
  assert.equal(additions.length,2)
  for(const b of additions)for(const [x,z] of b.points)assert.equal(courtHeight(x-rock.x,z-rock.z),4)
})

test('New west court stonework replaces its mapped buildings and preserves adjacent wings',()=>{
  for(const id of [137729566,291836680,291836681,291836713,291836786,291841772,4709536,45099263,280309331]){
    assert.ok(buildings.some(b=>b.id===id),String(id))
    assert.ok(!ids.has(id),String(id))
  }
  for(const id of [291836730,748953242,748953247,158080740])assert.ok(ids.has(id),String(id))
  for(const id of [4719565,72592416,580617631])assert.ok(roads.some(r=>r.id===id),String(id))
})
