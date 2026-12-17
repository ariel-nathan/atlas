import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import district from '../src/jerusalem/districts/sepulchre.ts'
import {MeshBuilder, VERTEX_STRIDE} from '../src/mesh.ts'
import {overlaps, validateIssue} from '../tools/claims.mjs'

const issue = validateIssue(JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0002.json', import.meta.url))))
const [church,mosque,redeemer] = district.landmarks

/** Local metres. The optional rotation points the depth axis towards
 * the viewer and leaves the east and north edges easy to sample. */
function section(site,angle=0) {
  const mesh = new MeshBuilder()
  site.build(mesh)
  const {vertices,indices} = mesh.build()
  const c = Math.cos(angle), s = Math.sin(angle)
  const points = Array.from({length:mesh.vertexCount},(_,i) => {
    const a = i*VERTEX_STRIDE, x = vertices[a], z = vertices[a+2]
    return [x*c+z*s,vertices[a+1],z*c-x*s]
  })
  // Find the first visible surface on a horizontal ray from +Z or a
  // vertical ray from above. This tests the gaps as well as the masonry.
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
  return {mesh,points,vertices,indices,hit}
}

const {hit} = section(church,.04)
const sections=district.landmarks.map(site=>section(site))

test('all three anchors fall in the assigned December cell', () => {
  assert.equal(district.id,issue.owner)
  assert.equal(district.issue,issue.id)
  assert.deepEqual(district.landmarks.map(l=>[l.id,l.lon,l.lat]),[
    ['holy-sepulchre',35.22974,31.77837],
    ['mosque-of-omar',35.22965,31.77788],
    ['lutheran-redeemer',35.23056,31.77789]
  ])
  assert.ok(district.summary.length<=240)
  assert.equal(district.observations.length,3)
  const [[west,south,east,north]] = issue.bounds
  for (const [index,site] of district.landmarks.entries()) {
    assert.ok(west<=site.lon && site.lon<east && south<=site.lat && site.lat<north)
    const {points}=sections[index]
    // The full Redeemer apse extends about 12 m beyond the cell.
    const overhang = site===redeemer ? 13 : 0
    for (const [x,,z] of points) {
      const lon=site.lon+x/94700, lat=site.lat-z/110900
      assert.ok(west<=lon && lon<east+overhang/94700 && south<=lat && lat<north)
    }
    assert.ok((site.lon-east)*94700+Math.max(...points.map(p=>p[0]))<=overhang)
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

test('the low walls stay apart across the lane and beside the Redeemer', () => {
  const [a,b,c] = sections.map(({points},i) => {
    const site=district.landmarks[i]
    const dx = (site.lon-church.lon)*94700
    const dz = (church.lat-site.lat)*110900
    const low=points.filter(p=>p[1]<8)
    return {
      minX:dx+Math.min(...low.map(p=>p[0])),maxX:dx+Math.max(...low.map(p=>p[0])),
      minZ:dz+Math.min(...low.map(p=>p[2])),maxZ:dz+Math.max(...low.map(p=>p[2]))
    }
  })
  assert.ok(b.minZ-a.maxZ>1.3)
  assert.ok(c.minX-Math.max(a.maxX,b.maxX)>20)
})

test('the mosque has a square shaft, an eight-sided canopy and eleven descending treads', () => {
  const {hit}=sections[1]
  const x=7.36,z=-7.03
  assert.ok(hit(x,z)>20 && hit(x,z)<21.1)
  for(let i=0;i<8;i++) {
    const at=a=>hit(x+2.14*Math.sin(a),z+2.14*Math.cos(a))
    const angle=i*Math.PI/4
    assert.ok(at(angle)<10)
    assert.ok(at(angle+Math.PI/8)>18)
  }
  for(const sign of [-1,1]) {
    assert.ok(hit(x+sign*1.375,z+1.375,false,11)>8.8)
    assert.ok(hit(x+sign*1.55,z+1.375,false,11)<6)
  }
  for(let j=0;j<11;j++) {
    const y=hit(-13.75+j*.36,.19,false,3)
    assert.ok(Math.abs(y-(1.76-.157*j))<.01)
  }
  const west=section(mosque,Math.PI/2).hit
  const gate=west(.19,2.675,true), jamb=west(1.364,2.675,true)
  assert.ok(gate>13.5 && jamb>gate+.28)
  assert.ok(west(.19,8.25,true)>14)
})

test('the Redeemer has open arcades above the paired bell windows and a lower dome', () => {
  const {hit}=sections[2], belfry=-16.89
  const top=hit(belfry,7.89)
  assert.ok(top>45.5 && top<47)
  assert.ok(hit(belfry+3.42,7.89)>38 && hit(belfry+3.42,7.89)<41)
  const dome=hit(8.98,0)
  assert.ok(dome>27 && dome<30 && hit(14,0)>22 && hit(15,0)<20)
  for (const offset of [-2.0355,-.6785,.6785,2.0355])
    assert.ok(hit(belfry+offset,35.94,true)<7)
  for (const offset of [-1.357,0,1.357])
    assert.ok(hit(belfry+offset,35.94,true)>11.2)
  for (const sign of [-1,1]) {
    const bell=hit(belfry+sign*1.361,31.07,true)
    assert.ok(bell>8.5 && bell<10.47)
  }
  const west=section(redeemer,Math.PI/2).hit
  const column=west(0,2.181,true)
  for (const side of [-1,1]) {
    const leaf=west(side*.886,2.181,true)
    assert.ok(leaf>19.8 && column-leaf>.25)
  }
  assert.ok(west(0,13.295,true)>20.4)
})

test('every mesh is deterministic, bounded, and safe to append under an existing transform', () => {
  for (const [i,site] of district.landmarks.entries()) {
    const {mesh,vertices,indices,points}=sections[i]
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
    site.build(another)
    assert.deepEqual(another.build(),{vertices,indices})
    const placed = new MeshBuilder().push(-119,3,48)
    placed.material=7
    site.build(placed)
    assert.equal(placed.material,7)
    placed.tri([0,0,0],[1,0,0],[0,1,0],0x123456)
    const mark=vertices.length
    assert.deepEqual([...placed.build().vertices.slice(mark,mark+3)],[-119,3,48])
    placed.pop()
    assert.throws(()=>placed.pop(),RangeError)
  }
})
