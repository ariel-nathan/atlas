import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshBuilder, VERTEX_STRIDE} from '../src/mesh.ts'
import district from '../src/jerusalem/districts/james.ts'
import {overlaps} from '../tools/claims.mjs'

const issue = JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0005.json',import.meta.url)))
const [site] = district.landmarks

function build(yaw = 0) {
  const m = new MeshBuilder()
  m.push(0,0,0,yaw)
  site.build(m)
  m.pop()
  return m.build()
}

const mesh = build()
const pos = (v,i) => {
  const j = VERTEX_STRIDE*i
  return [v[j],v[j+1],v[j+2]]
}

// Independent bearing from the two endpoints of the west wall. In this
// frame +x runs south along the wall and +z runs west towards the street.
const wallAngle = Math.atan2(.0000121*94725,.0002349*110880)
const {vertices:v,indices:ix} = build(Math.PI/2 + wallAngle)

test('the December cell contains St James and every modelled street edge',()=>{
  assert.equal(district.id,issue.owner)
  assert.equal(district.issue,issue.id)
  assert.equal(district.landmarks.length,1)
  assert.ok(district.summary.length<=240)
  assert.ok(district.activities.length>=4)
  assert.match(site.note,/approximate/)
  assert.deepEqual([issue.from,issue.until],['2026-12-01','2027-01-01'])
  const includes = (from,until) => overlaps(issue,{...issue,from,until})
  assert.equal(includes('2026-11-30','2026-12-01'),false)
  assert.equal(includes('2026-12-01','2026-12-02'),true)
  assert.equal(includes('2026-12-31','2027-01-01'),true)
  assert.equal(includes('2027-01-01','2027-01-02'),false)
  const [[w,s,e,n]] = issue.bounds
  const inside = (lon,lat) => lon>=w && lon<e && lat>=s && lat<n
  assert.ok(inside(site.lon,site.lat))
  assert.ok(Math.abs(site.lon-35.2290803)<.00001)
  assert.ok(Math.abs(site.lat-31.7745541)<.00001)
  for (let i=0;i<mesh.vertices.length;i+=VERTEX_STRIDE) {
    assert.ok(inside(site.lon+mesh.vertices[i]/94725,site.lat-mesh.vertices[i+2]/110880))
  }
})

test('indexed faces have finite positions, correct winding, unit normals and no zero area',()=>{
  const {vertices,indices} = mesh, count = vertices.length/VERTEX_STRIDE
  assert.ok(count>=4000 && count<=45000)
  assert.equal(indices.length%3,0)
  assert.ok(vertices.every(Number.isFinite))
  assert.ok(indices.every(i=>i<count))
  const distinct = new Set()
  for (let i=0;i<indices.length;i+=3) {
    const a = pos(vertices,indices[i]), b = pos(vertices,indices[i+1]), c = pos(vertices,indices[i+2])
    const [u,w,t] = b.map((x,j)=>x-a[j]), [p,q,r] = c.map((x,j)=>x-a[j])
    const dx = w*r-t*q, dy = t*p-u*r, dz = u*q-w*p
    const area2 = Math.hypot(dx,dy,dz)
    assert.ok(area2>1e-7)
    for (let k=i;k<i+3;k++) {
      const j = indices[k]*VERTEX_STRIDE
      const nx = vertices[j+3], ny = vertices[j+4], nz = vertices[j+5]
      assert.ok(Math.abs(Math.hypot(nx,ny,nz)-1)<1e-5)
      assert.ok((nx*dx+ny*dy+nz*dz)/area2>.9999)
      for (let channel=6;channel<9;channel++) assert.ok(vertices[j+channel]>=0 && vertices[j+channel]<=1)
    }
    distinct.add([a,b,c].sort().join('|'))
  }
  assert.equal(distinct.size,indices.length/3)
})

test('the crown, belfry, ceramic facing and skirt stay in their expected positions',()=>{
  let min = 0, max = 0, front = 0, back = 0, upperBell = 0, blueAtStreet = 0, blueAtPorch = 0
  for (let i=0;i<v.length;i+=VERTEX_STRIDE) {
    const x = v[i], y = v[i+1], z = v[i+2]
    min = Math.min(min,y)
    max = Math.max(max,y)
    front = Math.max(front,z)
    back = Math.min(back,z)
    if (y>18.4) assert.ok(Math.hypot(x,z)<1)
    if (y>16.6 && z< -10 && z> -14 && x>0 && x<4) upperBell++
    if (v[i+8]>.44 && v[i+8]>2*v[i+6]) {
      if (z>33 && y<3) blueAtStreet++
      if (z>12 && z<13 && y<3.4) blueAtPorch++
    }
  }
  assert.ok(min<0 && min> -1)
  assert.ok(max>18 && max<19.5)
  assert.ok(upperBell>25)
  assert.ok(front>33 && front<35 && back> -20 && back< -18)
  assert.ok(blueAtStreet>100 && blueAtPorch>400)
})

// Orthographic ray parallel to the long axis at a visitor's eye height.
// Include the entire triangle, so a solid slab across an entrance fails.
function closestWall(x,y,from) {
  let hit = -Infinity
  for (let i=0;i<ix.length;i+=3) {
    const [a,b,c] = pos(v,ix[i]), [d,e,f] = pos(v,ix[i+1]), [g,h,j] = pos(v,ix[i+2])
    const det = (d-a)*(h-b)-(e-b)*(g-a)
    if (Math.abs(det)<1e-9) continue
    const u = ((x-a)*(h-b)-(y-b)*(g-a))/det
    const t = ((d-a)*(y-b)-(e-b)*(x-a))/det
    if (u<0 || t<0 || u+t>1) continue
    const z = c+u*(f-c)+t*(j-c)
    if (z<from) hit = Math.max(hit,z)
  }
  return hit
}

test('street arch and central porch are open, with the curtain set about six metres back',()=>{
  for (const offset of [-.75,0,.75]) {
    const through = closestWall(-5.72+offset,1.68,38)
    assert.ok(through>11.9 && through<18.3)
    const curtain = closestWall(-.43+offset,1.68,23)
    assert.ok(curtain>12 && curtain<12.4)
  }
  assert.ok(closestWall(-2.19,1.68,38)>33)
  assert.ok(closestWall(-5.72,3.48,38)>30)
  assert.ok(closestWall(3.62,1.68,23)>17.9)
})

test('generation is repeatable and restores the caller’s material and transform',()=>{
  const m = new MeshBuilder()
  m.material = 7
  m.push(150,20,-50,.3)
  site.build(m)
  assert.equal(m.material,7)
  const end = m.vertexCount*VERTEX_STRIDE
  m.tri([0,0,0],[1,0,0],[0,1,0],0xffffff)
  m.pop()
  assert.throws(()=>m.pop(),RangeError)
  const v = m.build().vertices
  assert.deepEqual([...v.subarray(end,end+3)],[150,20,-50])
  assert.equal(v[end+9],7)
  assert.deepEqual(build(),mesh)
})
