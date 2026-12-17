import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MeshBuilder, VERTEX_STRIDE } from '../src/mesh.ts'
import souk from '../src/jerusalem/districts/souk.ts'

const issue = JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0003.json', import.meta.url)))
const [site,arch,fountain] = souk.landmarks
const stride = VERTEX_STRIDE
const west = [35.2331795,31.7778998], east = [35.2341631,31.7779846]
const metres = ([lon,lat]) => [(lon-site.lon)*94720.17,(site.lat-lat)*110882.93]
const [dx,dz] = metres(east)
const span = Math.hypot(dx,dz)

// Read the geometry in its own street frame using surveyed street directions.
function model(landmark,x,z) {
  const m = new MeshBuilder()
  landmark.build(m)
  const { vertices:v, indices } = m.build()
  const length = Math.hypot(x,z)
  const points = Array.from({length:m.vertexCount},(_,i) => {
    const a = v[i*stride], b = v[i*stride+2]
    return [(a*z-b*x)/length,v[i*stride+1],(a*x+b*z)/length]
  })
  const triangles = Array.from({length:indices.length/3},(_,i) =>
    [0,1,2].map(j=>points[indices[i*3+j]]))
  return {site:landmark,m,v,indices,points,triangles}
}
const market = model(site,dx,dz)
const roman = model(arch,19.15,-4)
const ottoman = model(fountain,0,1)
// Remove the known grade before checking the shape of the arches.
// The independent survey and full 3D stair clearances are tested below.
const {v,indices} = market
const points=market.points.map(([x,y,u])=>{
  const west=(14.15-21)*.3048+.72
  const level=u<0?west*(-u/47.25):(.65*.3048)*u/39.63
  return [x,y-level,u]
})
const triangles=Array.from({length:indices.length/3},(_,k)=>[0,1,2].map(i=>points[indices[k*3+i]]))
const models = [market,roman,ottoman]

test('all three monuments and their complete meshes belong to the December assignment',()=>{
  assert.equal(souk.id,issue.owner)
  assert.equal(souk.issue,issue.id)
  assert.deepEqual(souk.landmarks.map(s=>s.id),['suq-al-qattanin','ecce-homo-arch','sabil-bab-al-nazir'])
  const observations = souk.observations
  assert.ok(souk.summary.length<=240)
  assert.equal(observations.length,3)
  assert.ok(observations.every(t=>t.length>0 && t.length<=72))
  const inPeriod = day=>day>=issue.from && day<issue.until
  assert.deepEqual(['2026-11-30','2026-12-01','2026-12-31','2027-01-01'].map(inPeriod),
    [false,true,true,false])
  const [[w,s,e,n]] = issue.bounds
  for (const {site,v} of models) {
    for (let i=0; i<v.length; i+=stride) {
      const lon = site.lon+v[i]/94720.17, lat = site.lat-v[i+2]/110882.93
      assert.ok(lon>=w && lon<e && lat>=s && lat<n)
    }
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
  assert.ok(points.every(([,y])=>y>=-1.9 && y<14.2))
})

test('the central walk and both portals have pedestrian clearance',()=>{
  // A face through the finished street must keep a continuous open band.
  // The four lower steps and two eastern flights have their own grade.
  for(const triangle of triangles){
    if(triangle.every(p=>p[1]<.06)||triangle.every(p=>p[1]>2.45))continue
    if(triangle.every(p=>p[2]>39.5)||triangle.every(p=>p[2]<-47.26))continue
    const halfWidth=triangle.some(p=>p[2]<-45.7)?1.26:2.15
    assert.ok(triangle.every(p=>p[0]>=halfWidth)||triangle.every(p=>p[0]<=-halfWidth),'a face crosses the walk')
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

test('the street arch follows Via Dolorosa and keeps the surveyed crossing open',()=>{
  const x = (arch.lon-35.231)*94720.17, z = (31.777-arch.lat)*110882.93
  assert.ok(Math.hypot(x-225.95,z+361.7125)<.1)
  const {triangles,points} = roman
  for (const t of triangles) {
    if (t.every(p=>p[1]<.05) || t.every(p=>p[1]>3.7)) continue
    assert.ok(t.every(p=>p[0]>1.90) || t.every(p=>p[0]<-1.90))
  }
  for (const s of [-1,1]) {
    // The complete Roman arc extends into the abutments.
    for (const side of [-1,1]) {
      assert.ok(points.some(([x,y,z])=>Math.abs(x-2.6*side)<.001 &&
        Math.abs(y-2.75)<.001 && Math.abs(z-1.874*s)<.001))
    }
  }
  const solidAt = y=>triangles.some(t=>covers(t,.067,y,1))
  assert.ok(!solidAt(5.31) && solidAt(5.36))
})

test('both sides have two recessed windows and the spandrels meet the abutments',()=>{
  for (const s of [-1,1]) {
    const elevation = roman.triangles.filter(t=>t.every(p=>s*p[2]>1.4))
    const blocked = x=>elevation.some(t=>covers(t,x,7.25,1))
    assert.ok(!blocked(-.912) && blocked(.051) && !blocked(.912))
    assert.ok(blocked(-.835) && blocked(.835)) // grilles
    const side = roman.triangles.filter(t=>t.every(p=>s*p[0]>3.13))
      .map(t=>t.map(([x,y,z])=>[z,y,x]))
    assert.ok(side.some(t=>covers(t,.121,5.19,1)))
  }
})

test('the south-facing fountain has a 3.55 m frame and a 1.81 by 0.53 m niche',()=>{
  assert.deepEqual([fountain.lon,fountain.lat],[35.233,31.77907])
  const {points,triangles} = ottoman
  function at(x,y,z) {
    return points.some(([a,b,c])=>Math.hypot(a-x,b-y,c-z)<.001)
  }
  for (const s of [-1,1]) {
    assert.ok(at(s*1.775,3.91,.5745))
    assert.ok(at(s*.905,1.86,.47) && at(s*.905,1.86,-.06))
  }
  const front = triangles.filter(t=>t.every(p=>p[2]>=-.05))
  assert.ok(!front.some(t=>covers(t,.18,.83,1)))
  assert.ok(triangles.some(t=>covers(t,.18,.83,1)))
})

test('the fountain retains the two separately counted bands of flowers',()=>{
  const {v,indices,points} = ottoman
  // Find the centres of the raised octagonal bosses. Each cap is a fan
  // of eight triangles with a common first vertex and a front normal.
  const uses = new Uint8Array(points.length)
  for (let i=0; i<indices.length; i+=3) uses[indices[i]]++
  const bosses = points.filter(([,y,z],i)=>uses[i]===8 && v[i*stride+5]>.99 && y>1.86 && z>.47)
  const inner = bosses.filter(([x,y])=>Math.hypot(x,y-1.86)<1.2)
  assert.equal(inner.length,15)
  assert.equal(bosses.length-inner.length,26)
})

for (const {site,m,v,indices,triangles} of models) {
  test(site.name+' has a valid deterministic mesh and respects its parent transform',()=>{
    // The new gateway includes 24 steps, returns, tunnel and shutters.
    assert.ok(m.vertexCount>4000 && m.vertexCount<=(site.id==='suq-al-qattanin'?48000:45000))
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
}
