import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {MeshBuilder, VERTEX_STRIDE as stride} from '../src/mesh.ts'
import district, {court, courtHeight} from '../src/jerusalem/districts/dome.ts'

const issue = JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0010.json',import.meta.url)))
const [shrine,hall,minaret,olives,fountain] = district.landmarks
const near = (a,b,eps=1e-4) => assert.ok(Math.abs(a-b) < eps,`${a} should be near ${b}`)
function build(site) {
  const m = new MeshBuilder()
  site.build(m)
  return m.build()
}
const rock = build(shrine), qibli = build(hall)
const tower = build(minaret), grove = build(olives), kas = build(fountain)
const sites = [[shrine,rock],[hall,qibli],[minaret,tower],[olives,grove],[fountain,kas]]

function level(mesh,y,yaw=0) {
  const v = mesh.vertices, c = Math.cos(yaw*Math.PI/180), s = Math.sin(yaw*Math.PI/180)
  const points = new Map()
  for (let i = 0; i < v.length; i += stride) {
    if (Math.abs(v[i+1]-y) > .0001) continue
    const x = c*v[i]-s*v[i+2], z = c*v[i+2]+s*v[i]
    points.set([x.toFixed(4),z.toFixed(4)].join(','),[x,z])
  }
  return [...points.values()]
}

test('the December claim contains all registered landmark anchors and excludes January', () => {
  assert.equal(district.id,issue.owner)
  assert.equal(district.issue,issue.id)
  assert.ok(district.summary.length <= 240 && district.observations.length === 3)
  assert.deepEqual([issue.from,issue.until],['2026-12-01','2027-01-01'])
  const active = date => issue.from <= date && date < issue.until
  assert.deepEqual(['2026-11-30','2026-12-01','2026-12-31','2027-01-01'].map(active),[false,true,true,false])
  const [[w,s,e,n]] = issue.bounds
  for (const l of district.landmarks) {
    assert.ok(w <= l.lon && l.lon < e && s <= l.lat && l.lat < n)
    assert.ok(l.note && l.range > l.clear && Number.isFinite(l.yaw))
  }
  near(shrine.lon,35.2352969,.000005)
  near(shrine.lat,31.7780175,.000005)
  near((hall.lon-shrine.lon)*94718,30.6,.5)
  near((shrine.lat-hall.lat)*110880,202.7,.5)
})

test('real dimensions distinguish the octagon, four porches, sixteen drum lights and the smaller eastern dome', () => {
  const span = 20.59, radius = span/(2*Math.sin(Math.PI/8))
  const corners = level(rock,4+4.23,9)
  assert.equal(corners.length,8)
  for (const [x,z] of corners) {
    near(Math.hypot(x,z),radius)
    near(Math.min(Math.abs(x),Math.abs(z)),span/2)
  }
  // Isolate the plane behind each reveal, excluding projecting jambs and screens.
  const lights = level(rock,4+4.97,9).filter(([x,z]) => {
    const a = Math.round(Math.atan2(x,z)*4/Math.PI)*Math.PI/4
    const depth = x*Math.sin(a)+z*Math.cos(a)
    return Math.abs(depth-radius*Math.cos(Math.PI/8)-.02) < .001
  })
  assert.equal(lights.length,56*2)
  const glazed = Array.from({length:8},()=>new Set()), blind = Array.from({length:8},()=>new Set())
  const v = rock.vertices
  for (let i = 0; i < v.length; i += stride) {
    if (Math.abs(v[i+1]-8.97) > .001) continue
    const x = v[i], z = v[i+2]
    const side = Math.round((Math.atan2(x,z)-9*Math.PI/180)*4/Math.PI)
    const a = (9+45*side)*Math.PI/180
    if (Math.abs(x*Math.sin(a)+z*Math.cos(a)-radius*Math.cos(Math.PI/8)-.02) > .001) continue
    if (v[i+3]*Math.sin(a)+v[i+5]*Math.cos(a) < .9999) continue
    const bay = Math.round((x*Math.cos(a)-z*Math.sin(a))*7/span)
    const group = v[i+7] > .4 ? blind : glazed
    group[(side+8)%8].add(bay)
  }
  for (let i = 0; i < 8; i++) {
    assert.deepEqual(glazed[i], new Set([-2,-1,0,1,2]))
    assert.deepEqual(blind[i], new Set([-3,3]))
  }
  const doors = level(rock,4+.25,9).filter(([x,z]) => Math.abs(Math.min(Math.abs(x),Math.abs(z))-1.595) < .001)
  assert.equal(doors.length,4*2)
  const drum = Math.hypot(11.63*Math.cos(Math.PI/32)+.02,.76)
  assert.equal(level(rock,4+14.58).filter(([x,z]) => Math.abs(Math.hypot(x,z)-drum) < .001).length,16*2)
  assert.ok(level(rock,4+35.5).some(([x,z]) => Math.hypot(x,z) < .001))
  assert.ok(level(rock,4+40.53).length)
  assert.ok(level(rock,4+.216+11.31,9).some(([x,z]) => Math.hypot(x-38.6,z) < .001))
})

test('the court preserves its western recess and the collision surface matches each flight', () => {
  const area = court.reduce((sum,[x,z],i) => {
    const [a,b] = court[(i+1)%court.length]
    return sum+(x*b-z*a)/2
  },0)
  assert.ok(area > 22000 && area < 24000)
  assert.equal(courtHeight(0,0),4)
  assert.equal(courtHeight(38,-6),4)
  assert.equal(courtHeight(-49,12),0)
  assert.equal(courtHeight(-49,25),4)
  assert.equal(courtHeight(30,203),0)
  const {vertices:v,indices:ix} = rock
  const samples = new Map()
  for (let i = 0; i < ix.length; i += 3) {
    const a = stride*ix[i], b = stride*ix[i+1], c = stride*ix[i+2]
    const y = v[a+1]
    if (v[a+4] < .9999 || y <= 0 || y >= 4) continue
    const x = (v[a]+v[b]+v[c])/3, z = (v[a+2]+v[b+2]+v[c+2])/3
    near(courtHeight(x,z),y)
    samples.set(y,(samples.get(y) ?? 0)+1)
  }
  assert.equal(samples.size,21) // 22nd tread is flush with the top of the court
  for (const triangles of samples.values()) assert.equal(triangles,2*8)
})

test('al-Qibli has seven northern bays, a 55 by 80 m roof and a lead dome over the southern crossing', () => {
  const roof = level(qibli,9.635,9.7)
  for (const k of [-1,1]) {
    near(Math.max(...roof.map(([x]) => k*x)),27.705)
    near(Math.max(...roof.map(([,z]) => k*z)),40.21)
  }
  assert.equal(level(qibli,.22,9.7).filter(([,z]) => Math.abs(z+33.028) < .001).length,14)
  const shoulder = level(qibli,18.61,9.7)
  assert.ok(shoulder.length > 20)
  for (const [x,z] of shoulder) near(Math.hypot(x,z-29.4),6.25)
  assert.ok(level(qibli,26.5,9.7).some(([x,z]) => Math.hypot(x,z-29.4) < .001))
  assert.ok(level(qibli,29.75).length)
  // Check the cladding colours below the finials, away from any brass fittings.
  function average(y,mesh) {
    let count = 0, red = 0, blue = 0
    for (let i = 0; i < mesh.vertices.length; i += stride) {
      if (Math.abs(mesh.vertices[i+1]-y) > .001) continue
      count++
      red += mesh.vertices[i+6]
      blue += mesh.vertices[i+8]
    }
    assert.ok(count > 0)
    return (red-blue)/count
  }
  assert.ok(average(4+22.19,rock) > .4)
  assert.ok(Math.abs(average(18.61,qibli)) < .12)
})

test('the northern tower has a 4.5 m square base, a 3 m round shaft and a 28.5 m silhouette', () => {
  const base = level(tower,-1.20,6)
  assert.equal(base.length,4)
  for (const [x,z] of base) {
    near(Math.abs(x),2.25)
    near(Math.abs(z),2.25)
  }
  const shaft = level(tower,18.92)
  assert.equal(shaft.length,24)
  for (const [x,z] of shaft) near(Math.hypot(x,z),1.5)
  assert.equal(Math.max(...tower.vertices.filter((v,i) => i%stride === 1)),28.5)
  const portico = level(tower,6.925,6)
  assert.ok(portico.some(([x]) => x > 43) && portico.some(([x]) => x < -43))
})

test('Al-Kas has a circular marble pool and twenty sectors with a seat and tap each', () => {
  const pool = level(kas,1.04)
  assert.equal(pool.length,40)
  for (const [x,z] of pool) near(Math.hypot(x,z),2.70)
  for (const [height,r] of [[.71,3.65],[.897,2.82]]) {
    const corners = level(kas,height,9.7)
    const sectors = new Map()
    for (const [x,z] of corners) {
      const i = Math.floor((Math.atan2(x,z)+Math.PI)*10/Math.PI)
      const a = (i+.5)*Math.PI/10-Math.PI
      const radii = sectors.get(i) ?? []
      radii.push(x*Math.sin(a)+z*Math.cos(a))
      sectors.set(i,radii)
    }
    assert.equal(sectors.size,20)
    for (const radii of sectors.values()) {
      assert.equal(radii.length,4)
      near(radii.reduce((a,b) => a+b)/4,r)
    }
  }
})

test('the olive grove stays within the mapped strip between the two eastern paths', () => {
  // OSM way 291836818 relative to the grove centre. © OpenStreetMap contributors, ODbL.
  const boundary = [
    [-15.48,33.94],[-19.53,-31.16],[-17.98,-32.96],[10.97,-35.51],
    [12.67,-33.11],[19.37,29.44],[18.07,30.99],[-13.88,35.49],
  ]
  const v = grove.vertices
  const bases = []
  for (let i = 0; i < v.length; i += stride) {
    const x = v[i], z = v[i+2]
    // Each stump is narrower than 2 m, while distinct trunks are over 7 m apart.
    if (v[i+1] < -.25 && bases.every(([a,b]) => Math.hypot(x-a,z-b) > 2)) bases.push([x,z])
    let inside = false
    for (let j = 0; j < boundary.length; j++) {
      const [a,b] = boundary[j], [c,d] = boundary[(j+1)%boundary.length]
      if ((b>z) !== (d>z) && x < a+(z-b)*(c-a)/(d-b)) inside = !inside
    }
    assert.ok(inside,`tree extends beyond mapped cover at ${x}, ${z}`)
  }
  assert.equal(bases.length,21)
})

test('the five site envelopes are disjoint and the additions stay at lower terrace grade', () => {
  assert.deepEqual(district.landmarks.map(l => l.id),[
    'dome-of-the-rock','al-qibli','bab-al-asbat','eastern-olive-grove','al-kas',
  ])
  const extents = []
  for (const [site,mesh] of sites) {
    const x0 = (site.lon-shrine.lon)*94718, z0 = (shrine.lat-site.lat)*110880
    const v = mesh.vertices
    let west = Infinity, east = -Infinity, north = Infinity, south = -Infinity
    for (let i = 0; i < v.length; i += stride) {
      const x = x0+v[i], z = z0+v[i+2]
      west = Math.min(west,x)
      east = Math.max(east,x)
      north = Math.min(north,z)
      south = Math.max(south,z)
      if (site !== shrine && v[i+1] < 0) assert.equal(courtHeight(x,z),0)
    }
    for (const [w,e,n,s] of extents) {
      assert.ok(Math.max(w-east,west-e,n-south,north-s) > 25)
    }
    extents.push([west,east,north,south])
  }
})

for (const [site,mesh] of sites) {
  test(`${site.name} emits a deterministic, bounded mesh with valid normals and leaves the caller intact`, () => {
    const {vertices:v,indices:ix} = mesh
    assert.deepEqual(build(site),mesh)
    assert.equal(v.length%stride,0)
    assert.equal(ix.length%3,0)
    assert.ok(v.length/stride >= 4000 && v.length/stride <= 45000)
    assert.ok(v.every(Number.isFinite) && ix.every(i => i < v.length/stride))
    let min = Infinity
    for (let i = 0; i < v.length; i += stride) {
      min = Math.min(min,v[i+1])
      near(Math.hypot(v[i+3],v[i+4],v[i+5]),1)
      for (let j = 6; j < 9; j++) assert.ok(v[i+j] >= 0 && v[i+j] <= 1)
    }
    assert.ok(min >= -2 && min < 0)
    for (let i = 0; i < ix.length; i += 3) {
      const a = ix[i]*stride, b = ix[i+1]*stride, c = ix[i+2]*stride
      const u = v[b]-v[a], w = v[b+1]-v[a+1], e = v[b+2]-v[a+2]
      const x = v[c]-v[a], y = v[c+1]-v[a+1], z = v[c+2]-v[a+2]
      const nx = w*z-e*y, ny = e*x-u*z, nz = u*y-w*x
      const area2 = Math.hypot(nx,ny,nz)
      assert.ok(area2 > 1e-7)
      near((nx*v[a+3]+ny*v[a+4]+nz*v[a+5])/area2,1,.001)
    }
    const m = new MeshBuilder()
    m.material = 7
    m.push(100,60,20,Math.PI/2)
    site.build(m)
    assert.equal(m.material,7)
    m.tri([1,0,0],[2,0,0],[1,1,0],0xffffff)
    assert.deepEqual([...m.build().vertices.slice(-3*stride,3-3*stride)],[100,60,19])
    m.pop()
    assert.throws(() => m.pop(),RangeError)
  })
}
