import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { MeshBuilder, VERTEX_STRIDE } from '../src/mesh.ts'
import { cross, dot, latlon, norm, sub } from '../src/math.ts'
import { earthPosition } from '../src/earth/geodesy.ts'
import { ORIGIN } from '../src/jerusalem/types.ts'
import { decodePlan } from '../src/jerusalem/map.ts'
import { decodeElevation } from '../src/jerusalem/elevation.ts'
import district from '../src/jerusalem/districts/station.ts'

const file = path => readFileSync(new URL('../'+path,import.meta.url))
const grid = name => {
  const b = file('public/survey/jerusalem/'+name+'.bin')
  return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
}
const plan = decodePlan(grid('map')), terrain = decodeElevation(grid('dem'))
const [site] = district.landmarks
const up = latlon(ORIGIN.lat,ORIGIN.lon), east = norm(cross([0,1,0],up)), south = cross(east,up)
function project(lon,lat) {
  const p = sub(earthPosition(lat,lon,ORIGIN.height),earthPosition(ORIGIN.lat,ORIGIN.lon,ORIGIN.height))
  return [dot(p,east),dot(p,south)]
}
const [x0,z0] = project(site.lon,site.lat)
const [north,goods] = plan.buildings.filter(b=>b.id===44718669).sort((a,b)=>a.points[0][1]-b.points[0][1])
const angle = Math.atan2(1.9,52), c = Math.cos(angle), s = Math.sin(angle)
const world = (x,z) => [x*c+z*s,z*c-x*s]
const local = ([x,z]) => [(x-x0)*c-(z-z0)*s,(x-x0)*s+(z-z0)*c]
const near = (a,b,tolerance=.01) => assert.ok(Math.abs(a-b)<tolerance,`${a} differs from ${b}`)
const road = id => plan.roads.find(b=>b.id===id).points.map(local)

function model() {
  const m = new MeshBuilder()
  m.material = 8
  m.push(0,0,0,-angle)
  site.build(m)
  m.pop()
  assert.equal(m.material,8)
  assert.throws(()=>m.pop(),RangeError)
  return m.build()
}
const mesh = model(), {vertices:v, indices:ix} = mesh
const at = i => i*VERTEX_STRIDE
const vertex = i => v.subarray(at(i),at(i)+3)

// Orthographic inspection of the actual triangle surfaces. A sample from
// above finds the roof. A sample from the street finds the raised joinery.
function sample(axis,a,b) {
  const i = (axis+1)%3, j = (axis+2)%3
  let front = -Infinity
  for (let k=0; k<ix.length; k+=3) {
    const p = at(ix[k]), q = at(ix[k+1]), r = at(ix[k+2])
    const du = v[q+i]-v[p+i], dv = v[q+j]-v[p+j]
    const eu = v[r+i]-v[p+i], ev = v[r+j]-v[p+j]
    const det = du*ev-eu*dv
    if (Math.abs(det)<1e-10) continue
    const u = ((a-v[p+i])*ev-(b-v[p+j])*eu)/det
    const w = ((b-v[p+j])*du-(a-v[p+i])*dv)/det
    if (u<0 || w<0 || u+w>1) continue
    const d = (1-u-w)*v[p+axis]+u*v[q+axis]+w*v[r+axis]
    front = Math.max(front,d)
  }
  return front
}
const top = (x,z) => sample(1,z,x)
const front = (y,z) => sample(0,y,z)

test('December anchor belongs to the northern passenger building and distinguishes the catalog pin', () => {
  const issue = JSON.parse(file('docs/issues/ATLAS-0036.json'))
  assert.equal(district.issue,issue.id)
  assert.equal(district.id,issue.owner)
  assert.equal(site.id,'first-station')
  assert.ok(district.summary.length<=240)
  assert.deepEqual([issue.from,issue.until],['2026-12-01','2027-01-01'])
  const [[minLon,minLat,maxLon,maxLat]] = issue.bounds
  assert.ok(site.lon>=minLon && site.lon<maxLon && site.lat>=minLat && site.lat<maxLat)
  const map = JSON.parse(file('public/survey/jerusalem/map.json'))
  assert.equal(map.source.timestamp,'2026-12-15T21:21:14Z')
  assert.deepEqual(north.points.slice(2,5),[[-628.4,1027.7],[-611.4,1027.1],[-609.5,1079.1]])
  near(x0,-617,.1)
  near(z0,1059,.1)
  near(terrain(x0,z0),3.815,.04)
  near(local(north.points[2])[0],-10.25,.09)
  near(local(goods.points[0])[0],21.17,.09)
  const pin = project(35+13/60+28.9/3600,31+46/60+.8/3600)
  assert.ok(pin[1]>goods.points[5][1] && pin[1]<goods.points[0][1])
  near(Math.hypot(pin[0]-x0,pin[1]-z0),65.24,.12)
})

test('the detailed geometry is finite, outward wound, deterministic and bounded', () => {
  assert.deepEqual(model(),mesh)
  assert.ok(ix.length/3>20000 && ix.length/3<50000)
  assert.ok(v.length/VERTEX_STRIDE<100000)
  assert.ok(v.every(Number.isFinite))
  for (let i=0; i<v.length; i+=VERTEX_STRIDE) {
    near(Math.hypot(v[i+3],v[i+4],v[i+5]),1,1e-5)
    assert.ok(v[i+1]>=-2.3 && v[i+1]<11)
    assert.ok(v[i]>=-44 && v[i]<21.5 && v[i+2]>=-41.1 && v[i+2]<185)
  }
  for (let i=0; i<ix.length; i+=3) {
    const a = vertex(ix[i]), b = vertex(ix[i+1]), d = vertex(ix[i+2])
    const j = at(ix[i])
    assert.ok(dot(cross(sub(b,a),sub(d,a)),v.subarray(j+3,j+6))>1e-6)
  }
})

test('three doors and upper windows remain visible from the street beneath the high curved crown', () => {
  for (const z of [-2.568,0,2.568]) {
    near(front(1.68,z),4.261,.015)
    near(front(6.5,z),4.2245,.014)
    assert.ok(front(3.88,z)>4.36)
  }
  near(top(0,.005),10.574)
  near(top(4.13,.005),10.75,.035)
  near(top(0,12),5.135)
  near(top(0,-22),5.135)
  near(front(1.82,-23.495),3.22,.034)
  assert.ok(top(-6.643,12)>4.54 && top(-6.643,12)<4.68)
  assert.ok(top(7,53)>5.56 && top(7,53)<5.75)
  assert.ok(top(2,53)>7 && top(2,53)<7.1)
})

test('mapped east–west passage remains open under the full break in the two platform roofs', () => {
  const [a,b] = road(1110131156)
  for (let i=0; i<=10; i++) for (const dz of [-1.4,0,1.4]) {
    const t = i/10
    const height = top(a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t+dz)
    assert.ok(height<.41)
  }
  near(top(-5,24.6),.1695)
  assert.ok(top(-5,22.5)>4 && top(-5,26.7)>4)
})

test('ribbed winter shelter rises 10.3 metres above the deck and keeps an open northern section', () => {
  const surface = top(-21.3,1.11)
  near(surface,.337)
  near(top(-22.712,29)-surface,10.3,.035)
  near(top(-12.215+.7525,1.11),.364)
  near(top(-12.215-.7525,1.11),.364)
  assert.ok(top(-22.712,-10)<.36)
  near(top(-34.91,62),.155,.019)
})

test('the park follows two surveyed paths and descends from the platform to the rail bend', () => {
  const east = road(231125550), west = road(231125552)
  near(west[0][0],-37.1,.06)
  near(west[0][1],120,.08)
  near(terrain(-649.7,1180.25),1.62,.02)
  near(terrain(-637.95,1220),2.22,.02)
  near(site.footing(...world(-35,60)),0)
  near(site.footing(...world(-31,90)),-.815)
  near(site.footing(...world(-37,120)),-1.63)
  for (const [x,z] of west.slice(1,5)) near(top(x,z),-1.49,.029)
  const [x,z] = east[4]
  near(top(x,z),site.footing(...world(x,z))+.142,.02)
  // Two 70 mm steel heads, nominal 1.435 m clear between them.
  const center = -37.1+3.06*10/20.3
  for (const dx of [-.7525,.7525]) near(top(center+dx,130),-1.459,.005)
  assert.ok(top(center,130)<-1.477)
})
