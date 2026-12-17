import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import district from '../src/jerusalem/districts/sepulchre.ts'
import {MeshBuilder, VERTEX_STRIDE} from '../src/mesh.ts'
import {overlaps, validateIssue} from '../tools/claims.mjs'

const issue = validateIssue(JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0002.json', import.meta.url))))
const [church] = district.landmarks
const mesh = new MeshBuilder()
church.build(mesh)
const {vertices,indices} = mesh.build()
const c = Math.cos(.04), s = Math.sin(.04)
// Undo the slight turn of the plan to sample building sections in metres.
const points = Array.from({length:mesh.vertexCount},(_,i) => {
  const a = i*VERTEX_STRIDE, x = vertices[a], z = vertices[a+2]
  return [x*c+z*s,vertices[a+1],z*c-x*s]
})

/** First visible surface for a horizontal ray from the court or a vertical
 * ray from above. Sample real triangles, including the gaps between piers. */
function hit(x, y, fromSouth = false, start = Infinity) {
  const row = fromSouth ? 1 : 2, depth = fromSouth ? 2 : 1
  let result = -Infinity
  for (let i=0;i<indices.length;i+=3) {
    const a=points[indices[i]], b=points[indices[i+1]], d=points[indices[i+2]]
    const det=(b[0]-a[0])*(d[row]-a[row])-(d[0]-a[0])*(b[row]-a[row])
    if ((fromSouth ? det : -det)<1e-8) continue
    const u=((x-a[0])*(d[row]-a[row])-(y-a[row])*(d[0]-a[0]))/det
    const v=((y-a[row])*(b[0]-a[0])-(x-a[0])*(b[row]-a[row]))/det
    if (u<0 || v<0 || u+v>1) continue
    const h=(1-u-v)*a[depth]+u*b[depth]+v*d[depth]
    if (h<=start) result=Math.max(h,result)
  }
  return result
}

test('the Christian Quarter anchor and all model points stay inside the December claim', () => {
  assert.equal(district.id,issue.owner)
  assert.equal(district.issue,issue.id)
  assert.equal(district.landmarks.length,1)
  assert.deepEqual([church.lon,church.lat],[35.22974,31.77837])
  assert.ok(district.summary.length<=240 && district.activities.length>=3)
  const [[west,south,east,north]] = issue.bounds
  for (let i=0;i<vertices.length;i+=VERTEX_STRIDE) {
    const lon=church.lon+vertices[i]/94700, lat=church.lat-vertices[i+2]/110900
    assert.ok(west<=lon && lon<east && south<=lat && lat<north)
  }
  for (const [from,until,expected] of [
    ['2026-11-30','2026-12-01',false],['2026-12-01','2026-12-02',true],
    ['2026-12-31','2027-01-01',true],['2027-01-01','2027-01-02',false]
  ]) assert.equal(overlaps(issue,{...issue,from,until}),expected)
})

test('the larger dome stands west of the smaller dome and the lower tower sits south', () => {
  const west = hit(-20.7,-10.1), east = hit(1.2,-10.4), roof = hit(-11.15,7.61)
  assert.ok(38<west && west<41)
  assert.ok(36<east && east<west)
  assert.ok(29<roof && roof<32)
  assert.ok(hit(-20.7+8,-10.1)>30)
  assert.ok(hit(1.2+8,-10.4)<22)
  assert.ok(hit(-20.7-12.5,-10.1)<19)
  // Recesses on either side of the central pier reveal two bells.
  for (const x of [-12.51,-9.79]) {
    const bell = hit(x,23.94,true)
    assert.ok(bell>11.75 && bell<12.39)
    const support = hit(x,25.49,true), recess = hit(x+.5,25.49,true)
    assert.ok(support<bell && support>recess+1 && recess>10 && recess<10.56)
  }
  assert.ok(hit(-11.15,24.1,true)>12.5)
})

test('a pedestrian sees a deep west portal, an infilled east portal and a ladder above it', () => {
  const wall = (x,h)=>hit(x,h,true,31)
  const west = wall(-1.59,1.73), east = wall(3.89,1.73)
  assert.ok(west>10 && east<12.3 && east-west>1.4)
  for (const x of [-3.08,-.1]) assert.ok(wall(x,5.19)<11)
  assert.ok(wall(-1.59,5.35)>12.1)
  assert.ok(wall(3.89,10.38)>wall(3.89,10.5)+.18)
  for (const z of [16.82,25.22,36.61]) assert.ok(hit(.54,z)>=0 && hit(.54,z)<.1)
  assert.ok(hit(-6.21,40.1)>.5 && hit(-6.21,40.1)<.8)
})

test('the mesh is deterministic, bounded, and safe to append under an existing transform', () => {
  assert.ok(mesh.vertexCount>=4000 && mesh.vertexCount<=45000)
  assert.ok(indices.length%3===0 && indices.every(i=>i<mesh.vertexCount))
  assert.ok(vertices.every(Number.isFinite))
  assert.ok(Math.min(...points.map(p=>p[1]))<0)
  for (let i=0;i<vertices.length;i+=VERTEX_STRIDE) {
    assert.ok(Math.abs(Math.hypot(vertices[i+3],vertices[i+4],vertices[i+5])-1)<1e-5)
  }
  for (let i=0;i<indices.length;i+=3) {
    const a=indices[i]*VERTEX_STRIDE, b=indices[i+1]*VERTEX_STRIDE, d=indices[i+2]*VERTEX_STRIDE
    const bx=vertices[b]-vertices[a], by=vertices[b+1]-vertices[a+1], bz=vertices[b+2]-vertices[a+2]
    const dx=vertices[d]-vertices[a], dy=vertices[d+1]-vertices[a+1], dz=vertices[d+2]-vertices[a+2]
    const x=by*dz-bz*dy, y=bz*dx-bx*dz, z=bx*dy-by*dx
    const area=Math.hypot(x,y,z)
    assert.ok(area>1e-6)
    assert.ok(x*vertices[a+3]+y*vertices[a+4]+z*vertices[a+5]>.99*area)
  }
  const another = new MeshBuilder()
  church.build(another)
  assert.deepEqual(another.build(),{vertices,indices})
  const placed = new MeshBuilder().push(-119,3,48)
  placed.material=7
  church.build(placed)
  assert.equal(placed.material,7)
  placed.tri([0,0,0],[1,0,0],[0,1,0],0x123456)
  const mark=vertices.length
  assert.deepEqual([...placed.build().vertices.slice(mark,mark+3)],[-119,3,48])
  placed.pop()
  assert.throws(()=>placed.pop(),RangeError)
})
