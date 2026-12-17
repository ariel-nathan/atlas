import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshBuilder, VERTEX_STRIDE} from '../src/mesh.ts'
import district from '../src/jerusalem/districts/james.ts'
import {overlaps} from '../tools/claims.mjs'

const issue = JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0005.json',import.meta.url)))
const [site,museum] = district.landmarks

function build(yaw = 0, landmark = site) {
  const m = new MeshBuilder()
  m.push(0,0,0,yaw)
  landmark.build(m)
  m.pop()
  return m.build()
}

const mesh = build(), citadel = build(0,museum)
const pos = (v,i) => {
  const j = VERTEX_STRIDE*i
  return [v[j],v[j+1],v[j+2]]
}

// Independent bearing from the two endpoints of the west wall. In this
// frame +x runs south along the wall and +z runs west towards the street.
const wallAngle = Math.atan2(.0000121*94725,.0002349*110880)
const {vertices:v,indices:ix} = build(Math.PI/2 + wallAngle)

test('the December cell contains both landmarks and every modelled street edge',()=>{
  assert.equal(district.id,issue.owner)
  assert.equal(district.issue,issue.id)
  assert.deepEqual(district.landmarks.map(l=>l.id),['st-james','tower-of-david'])
  assert.ok(district.summary.length<=240)
  assert.equal(district.observations.length,4)
  assert.match(museum.note,/approximate/)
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
  assert.deepEqual([museum.lon,museum.lat],[35.228,31.776])
  for (const [landmark,{vertices}] of [[site,mesh],[museum,citadel]]) {
    assert.ok(inside(landmark.lon,landmark.lat))
    for (let i=0;i<vertices.length;i+=VERTEX_STRIDE) {
      assert.ok(inside(landmark.lon+vertices[i]/94725,landmark.lat-vertices[i+2]/110880))
    }
  }
})

function checkGeometry({vertices,indices}) {
  const count = vertices.length/VERTEX_STRIDE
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
}

for (const [landmark,data] of [[site,mesh],[museum,citadel]]) {
  test(landmark.id+' has finite positions, correct winding, unit normals and no zero area',()=>{
    checkGeometry(data)
  })
}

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
function closestWall(x,y,from,vertices=v,indices=ix) {
  let hit = -Infinity
  for (let i=0;i<indices.length;i+=3) {
    const [a,b,c] = pos(vertices,indices[i]), [d,e,f] = pos(vertices,indices[i+1]), [g,h,j] = pos(vertices,indices[i+2])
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

test('the museum leaves a clear strip toward Jaffa Gate including between mesh vertices',()=>{
  const x = (35.2275435-museum.lon)*94725, z = (museum.lat-31.7766282)*110880
  // Project onto the line from the gate centre to the nearest mapped corner.
  // A straight separating line keeps every triangle clear as well as its vertices.
  const u = -23.9-x, w = -56.3-z
  let min = Infinity
  for (let i=0;i<citadel.vertices.length;i+=VERTEX_STRIDE) {
    const d = (citadel.vertices[i]-x)*u+(citadel.vertices[i+2]-z)*w
    min = Math.min(min,d/Math.hypot(u,w))
  }
  assert.ok(min>22 && min<24)
  assert.ok(museum.clear<Math.hypot(x,z)-22)
})

test('the Phasael terrace is northeast, the minaret southwest and the glass pavilion west',()=>{
  const {vertices} = citadel
  let apron = 0, terrace = 0, cap = 0, glazing = 0
  const bannerCorners = []
  for (let i=0;i<vertices.length;i+=VERTEX_STRIDE) {
    const x = vertices[i], y = vertices[i+1], z = vertices[i+2]
    apron = Math.min(apron,y)
    if (y>21) {
      if (x>4 && x<33 && z< -41 && z> -68) terrace = Math.max(terrace,y)
      else {
        assert.ok(Math.hypot(x+13.34,z-43.28)<2.1)
        cap = Math.max(cap,y)
      }
    }
    if (x< -26 && z> -23 && z<6) {
      const [r,g,b] = vertices.subarray(i+6,i+9)
      if (r>.65 && r>2*g && r>2*b && y>5) bannerCorners.push(z)
      if (b>r && b>g && y<4) glazing++
    }
  }
  assert.ok(apron<0 && apron> -1)
  assert.ok(terrace>29.8 && terrace<31)
  assert.ok(cap>32 && cap<34)
  // Each red panel spans about 1.3 m along the front, including its narrow trim.
  const panels = []
  for (const z of bannerCorners.sort((a,b)=>a-b)) {
    if (!panels.length || z-panels.at(-1).left>1.5) panels.push({left:z,right:z})
    else panels.at(-1).right = z
  }
  assert.equal(panels.length,3)
  assert.ok(panels.every(({left,right})=>right-left>1.2))
  assert.ok(glazing>130)
})

test('the garden arch has two piers, a stone crown and an open centre',()=>{
  const ray = (x,y)=>closestWall(x,y,7,citadel.vertices,citadel.indices)
  for (const offset of [-1.2,0,1.2]) assert.ok(ray(-2.39+offset,5.22)< -12)
  for (const offset of [-2.84,2.84]) {
    const z = ray(-2.39+offset,4.67)
    assert.ok(z>2.8 && z<4.7)
  }
  const crown = ray(-2.39,8.29)
  assert.ok(crown>3 && crown<4)
})

function checkBuild(landmark,data) {
  const m = new MeshBuilder()
  m.material = 7
  m.push(150,20,-50,.3)
  landmark.build(m)
  assert.equal(m.material,7)
  const end = m.vertexCount*VERTEX_STRIDE
  m.tri([0,0,0],[1,0,0],[0,1,0],0xffffff)
  m.pop()
  assert.throws(()=>m.pop(),RangeError)
  const v = m.build().vertices
  assert.deepEqual([...v.subarray(end,end+3)],[150,20,-50])
  assert.equal(v[end+9],7)
  assert.deepEqual(build(0,landmark),data)
}

test('both builds are repeatable and restore the caller’s material and transform',()=>{
  checkBuild(site,mesh)
  checkBuild(museum,citadel)
})
