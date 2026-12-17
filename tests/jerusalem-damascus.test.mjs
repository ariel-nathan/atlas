import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshBuilder, VERTEX_STRIDE} from '../src/mesh.ts'
import {overlaps} from '../tools/claims.mjs'
import district from '../src/jerusalem/districts/damascus.ts'

const issue = JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0007.json',import.meta.url),'utf8'))
const gate = district.landmarks[0]
const mesh = new MeshBuilder()
gate.build(mesh)
const {vertices,indices} = mesh.build()
const count = vertices.length/VERTEX_STRIDE
const close = (x,expected,tolerance=.001) =>
  assert.ok(Math.abs(x-expected)<tolerance,`${x} is outside ${expected} ± ${tolerance}`)

test('December claim and dated geographic control at Bab al-Amud', () => {
  assert.equal(district.id,issue.owner)
  assert.equal(district.issue,issue.id)
  assert.deepEqual([issue.from,issue.until],['2026-12-01','2027-01-01'])
  assert.equal(overlaps(issue,{...issue,from:'2026-11-30',until:'2026-12-01'}),false)
  assert.equal(overlaps(issue,{...issue,from:'2026-12-31',until:'2027-01-01'}),true)
  assert.equal(overlaps(issue,{...issue,from:'2027-01-01',until:'2027-01-02'}),false)
  const [[west,south,east,north]] = issue.bounds
  assert.equal(district.landmarks.length,1)
  assert.ok(west<=gate.lon && gate.lon<east && south<=gate.lat && gate.lat<north)
  close(gate.lon,35+13/60+49.47/3600,.000001)
  close(gate.lat,31+46/60+53.83/3600,.000001)
  assert.ok(Math.sin(gate.yaw)<0 && Math.cos(gate.yaw)<0)
  assert.ok(district.summary.length<=240 && new Set(district.activities).size>=3)
  assert.match(gate.note,/December 2026/)
})

test('the inset wall corners agree with the December 2026 map control', () => {
  const eastMetres = 111320*Math.cos(gate.lat*Math.PI/180)
  for (const [lon,lat] of [[35.2304321,31.7817243],[35.2302757,31.7816059]]) {
    const x = (lon-gate.lon)*eastMetres, z = (gate.lat-lat)*110900
    let nearest = Infinity
    for (let i=0; i<vertices.length; i+=VERTEX_STRIDE) {
      if (Math.abs(vertices[i+1]-16.8)>.001) continue
      nearest = Math.min(nearest,Math.hypot(vertices[i]-x,vertices[i+2]-z))
    }
    assert.ok(nearest<.45,`expected a terrace corner at the mapped return, found offset ${nearest} m`)
  }
})

// Undo the independently estimated bearing and the shift from the inventory
// pin to the exterior wall. Use the resulting triangles for section tests.
const angle = 41.5*Math.PI/180, c = Math.cos(angle), s = Math.sin(angle)
const points = Array.from({length:count},(_,i) => {
  const j = i*VERTEX_STRIDE, x = vertices[j], z = vertices[j+2]
  return [c*x-s*z+.5,vertices[j+1],s*x+c*z+7.2]
})

// Intersect a line parallel to axis with the triangle soup. The other two
// coordinates are given in ascending axis order. Ignore edge-on triangles.
function hits(axis,u,v) {
  const i = axis===0 ? 1 : 0, j = axis===2 ? 1 : 2, out = []
  for (let k=0; k<indices.length; k+=3) {
    const a = points[indices[k]], b = points[indices[k+1]], d = points[indices[k+2]]
    const bu = b[i]-a[i], bv = b[j]-a[j], du = d[i]-a[i], dv = d[j]-a[j]
    const det = bu*dv-bv*du
    if (Math.abs(det)<1e-8) continue
    const f = ((u-a[i])*dv-(v-a[j])*du)/det, g = (bu*(v-a[j])-bv*(u-a[i]))/det
    if (f>=0 && g>=0 && f+g<=1) out.push(a[axis]*(1-f-g)+b[axis]*f+d[axis]*g)
  }
  return out
}

test('measured façade, angled returns, inset opening and low eastern arch', () => {
  const wall = points.filter(p=>Math.abs(p[1]-16.8)<.001).map(p=>p[0])
  close(Math.max(...wall)-Math.min(...wall),41.85)
  // Limit the section to masonry. The steps rise in front of the lower arch.
  const front = (x,y) => Math.min(...hits(2,x,y).filter(z=>z> -6))
  close(front(-16.23,10.54),-6.15*Math.cos(Math.PI/9),.05)
  close(front(16.23,10.54),-6.27*Math.cos(Math.PI/9),.05)
  close(front(-6.81,9.67),0,.05)
  assert.ok(front(.08,8.68)>1 && front(.08,8.68)<1.4)
  assert.ok(front(2.67,8.68)<.1)
  assert.ok(front(7.26,1.19)>.65 && front(7.26,1.91)<.1)
  assert.ok(front(-7.26,1.19)<.1)
  close(Math.max(...points.map(p=>p[1])),19.5)
  const base = Math.min(...points.map(p=>p[1]))
  assert.ok(base<0 && base>-.9)
})

test('a pedestrian can take the two turns, with shade directly ahead', () => {
  const clear = (crossings,a,b) => assert.ok(!crossings.some(x=>x>a && x<b))
  for (const y of [.52,1.92,2.28]) {
    for (const offset of [-.68,.07,.68]) {
      const entering = hits(2,offset,y)
      clear(entering,-18,4.89)
      assert.ok(entering.some(z=>z>6 && z<7))
      clear(hits(0,y,4.77+offset),-.64,6.54)
      clear(hits(2,6.02+offset,y),4.71,14.1)
    }
  }
})

test('the three flights descend to the level of the bridge', () => {
  const floor = z => Math.max(...hits(1,.11,z))
  close(floor(-9.25),.28)
  close(floor(-16.1),.28)
  close(floor(-22.5),.88)
  close(floor(-26.5),1.48)
  close(floor(-30.67),2.08)
  for (let n=0; n<4; n++) close(floor(-19.83-n*.48),.28+.15*(n+1))
})

test('finite flat normals, outward winding and valid indices stay in budget', () => {
  assert.ok(count>4000 && count<45000)
  assert.ok(vertices.every(Number.isFinite))
  assert.ok(indices.every(i=>i<count))
  for (let i=0; i<vertices.length; i+=VERTEX_STRIDE) {
    close(Math.hypot(vertices[i+3],vertices[i+4],vertices[i+5]),1)
    for (let j=6; j<=8; j++) assert.ok(vertices[i+j]>=0 && vertices[i+j]<=1)
  }
  for (let k=0; k<indices.length; k+=3) {
    const a=indices[k]*VERTEX_STRIDE, b=indices[k+1]*VERTEX_STRIDE, d=indices[k+2]*VERTEX_STRIDE
    const x=vertices[b]-vertices[a], y=vertices[b+1]-vertices[a+1], z=vertices[b+2]-vertices[a+2]
    const u=vertices[d]-vertices[a], v=vertices[d+1]-vertices[a+1], w=vertices[d+2]-vertices[a+2]
    const i=y*w-z*v, j=z*u-x*w, l=x*v-y*u
    const area=Math.hypot(i,j,l)
    assert.ok(area>1e-7)
    close((i*vertices[a+3]+j*vertices[a+4]+l*vertices[a+5])/area,1,.002)
  }
})

test('repeated builds preserve caller material, transform and deterministic geometry', () => {
  const next = new MeshBuilder()
  next.material = 4
  gate.build(next)
  assert.equal(next.material,4)
  assert.deepEqual(next.build(),{vertices,indices})
  next.box(0,0,0,2,2,2,0xffffff)
  assert.deepEqual([...next.build().vertices.slice(vertices.length,vertices.length+3)],[-1,-1,1])
})
