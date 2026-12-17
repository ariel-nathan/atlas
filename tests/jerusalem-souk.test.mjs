import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MeshBuilder, VERTEX_STRIDE } from '../src/mesh.ts'
import souk from '../src/jerusalem/districts/souk.ts'

const issue = JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0003.json', import.meta.url)))
const [site] = souk.landmarks
const m = new MeshBuilder()
site.build(m)
const { vertices: v, indices } = m.build()
const stride = VERTEX_STRIDE
const west = [35.2331795,31.7778998], east = [35.2341631,31.7779846]
const metres = ([lon,lat]) => [(lon-site.lon)*94720.17,(site.lat-lat)*110882.93]
const [dx,dz] = metres(east)
const span = Math.hypot(dx,dz)
const points = Array.from({length:m.vertexCount},(_,i) => {
  const x = v[i*stride], z = v[i*stride+2]
  // Cross-street, vertical, along-street metres from the mapped midpoint.
  return [(x*dz-z*dx)/span,v[i*stride+1],(x*dx+z*dz)/span]
})
const triangles = Array.from({length:indices.length/3},(_,i) =>
  [0,1,2].map(j=>points[indices[i*3+j]]))

test('market and entire mesh belong to the December assignment',()=>{
  assert.equal(souk.id,issue.owner)
  assert.equal(souk.issue,issue.id)
  assert.equal(souk.landmarks.length,1)
  assert.ok(souk.summary.length<=240 && souk.activities.length>=3)
  const inPeriod = day=>day>=issue.from && day<issue.until
  assert.deepEqual(['2026-11-30','2026-12-01','2026-12-31','2027-01-01'].map(inPeriod),
    [false,true,true,false])
  const [[w,s,e,n]] = issue.bounds
  for (let i=0; i<v.length; i+=stride) {
    const lon = site.lon+v[i]/94720.17, lat = site.lat-v[i+2]/110882.93
    assert.ok(lon>=w && lon<e && lat>=s && lat<n)
  }
})

test('paving runs 94.5 m between the mapped ends and spans the modeled wings',()=>{
  const paving = points.filter((p,i)=>v[i*stride+9]===7)
  for (const [end,sign] of [[west,-1],[east,1]]) {
    const [x,z] = metres(end)
    assert.ok(Math.hypot(x-sign*47.25*dx/span,z-sign*47.25*dz/span)<.5)
    for (const side of [-1,1])
      assert.ok(paving.some(([a,y,b]) => Math.abs(a-side*7.05)<.001 && y>=0 &&
        Math.abs(b-sign*47.25)<.001))
  }
  assert.ok(points.some(([,y])=>y<-.4))
  assert.ok(points.every(([,y])=>y>=-.6 && y<12.1))
})

test('the central walk and both portals have pedestrian clearance',()=>{
  for (const triangle of triangles) {
    if (triangle.every(p=>p[1]<.06) || triangle.every(p=>p[1]>2.45)) continue
    const portal = triangle.some(p=>Math.abs(p[2])>45.7)
    const halfWidth = portal ? 1.26 : 2.15
    assert.ok(triangle.every(p=>p[0]>=halfWidth) || triangle.every(p=>p[0]<=-halfWidth),
      'a face crosses the central walk')
  }
})

test('the two shop rows change arch profile after the sixteenth bay from al-Wad',()=>{
  const reveals = points.filter(([x,y])=>Math.abs(Math.abs(x)-2.732)<.001 && y>2.7 && y<3.1)
  for (let i=0; i<30; i++) {
    const z = (i-14.5)*3.06
    const crown = i<16 ? 2.758 : 3.056
    for (const side of [-1,1]) {
      assert.ok(reveals.some(([x,y,b]) => x*side>0 && Math.abs(z-b)<.001 && Math.abs(y-crown)<.001))
    }
  }
})

// Orthographic tests for holes through the masonry. Ignore triangles seen on edge.
function covers([a,b,c],x,y,axis) {
  const u = b[0]-a[0], v = b[axis]-a[axis], s = c[0]-a[0], t = c[axis]-a[axis]
  const d = u*t-v*s
  if (Math.abs(d)<1e-8) return false
  const i = ((x-a[0])*t-(y-a[axis])*s)/d, j = ((y-a[axis])*u-(x-a[0])*v)/d
  return i>=0 && j>=0 && i+j<=1
}

test('all thirty skylights, six larger reveals and the west oculus pierce the shell',()=>{
  const roof = triangles.filter(t=>t.some(p=>p[1]>5.3))
  const open = (x,z) => !roof.some(t=>covers(t,x,z,2))
  let large = 0
  for (let i=0; i<30; i++) {
    const z = (i-14.5)*3.06+.09
    assert.ok(open(.05,z))
    if (open(.419,z)) large++
    assert.ok(!open(.725,z))
    assert.ok(!open(.05,z+1.215))
  }
  assert.equal(large,6)
  const front = triangles.filter(t=>t.every(p=>p[2]<-45.89))
  const solid = y=>front.some(t=>covers(t,.071,y,1))
  assert.ok(!solid(6.12))
  assert.ok(solid(5.38) && solid(6.84))
})

test('indexed geometry is finite, nondegenerate, deterministic and respects its parent transform',()=>{
  assert.ok(m.vertexCount>4000 && m.vertexCount<=45000)
  assert.equal(indices.length%3,0)
  assert.ok(v.every(Number.isFinite))
  assert.ok(indices.every(i=>i<m.vertexCount))
  for (let i=0; i<v.length; i+=stride) {
    assert.ok(Math.abs(Math.hypot(v[i+3],v[i+4],v[i+5])-1)<1e-5)
    for (let j=6; j<=8; j++) assert.ok(v[i+j]>=0 && v[i+j]<=1)
  }
  for (const [a,b,c] of triangles) {
    const u = b.map((x,i)=>x-a[i]), w = c.map((x,i)=>x-a[i])
    assert.ok(Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])>1e-6)
  }
  const check = new MeshBuilder()
  check.material = 4
  check.push(100,20,-90,.3)
  site.build(check)
  assert.equal(check.material,4)
  const translated = check.build().vertices
  assert.ok(Math.abs(translated[0]-100-v[0]*Math.cos(.3)-v[2]*Math.sin(.3))<1e-5)
  check.pop()
  assert.throws(()=>check.pop(),RangeError)
  const repeat = new MeshBuilder()
  site.build(repeat)
  assert.deepEqual(repeat.build(),m.build())
})
