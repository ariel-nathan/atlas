import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import district from '../src/jerusalem/districts/kidron.ts'
import {MeshBuilder, VERTEX_STRIDE as stride} from '../src/mesh.ts'

const issue=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0009.json',import.meta.url)))
const [church,garden]=district.landmarks

function build(landmark) {
  const m=new MeshBuilder()
  landmark.build(m)
  return m.build()
}

const basilica=build(church), grove=build(garden)

test('the two anchors share the December claim, with the garden northwest of the nave',()=>{
  assert.equal(district.issue,issue.id)
  assert.equal(district.id,issue.owner)
  assert.ok(district.summary.length<=240 && district.activities.length>=3)
  assert.deepEqual([issue.from,issue.until],['2026-12-01','2027-01-01'])
  for (const {lon,lat,note} of district.landmarks) {
    assert.ok(issue.bounds.some(([w,s,e,n])=>w<=lon && lon<e && s<=lat && lat<n))
    assert.ok(note.length>30)
  }
  const west=(church.lon-garden.lon)*94710, north=(garden.lat-church.lat)*110880
  assert.ok(west>8 && west<9 && north>31 && north<33)
  assert.ok(Math.sin(church.yaw)<-.85)
})

for (const [site,data] of [[church,basilica],[garden,grove]]) {
  test(site.name+' has a repeatable, finite mesh with consistent winding and a skirt',()=>{
    const {vertices:v,indices:idx}=data
    const count=v.length/stride
    assert.ok(count>=4000 && count<=45000)
    assert.equal(idx.length%3,0)
    assert.ok(v.every(Number.isFinite) && idx.every(i=>i<count))
    assert.deepEqual(build(site),data)
    let bottom=0,top=0
    for (let i=0;i<v.length;i+=stride) {
      assert.ok(Math.abs(Math.hypot(v[i+3],v[i+4],v[i+5])-1)<1e-5)
      assert.ok(Math.hypot(v[i],v[i+2])<29)
      bottom=Math.min(bottom,v[i+1])
      top=Math.max(top,v[i+1])
    }
    assert.ok(bottom<0 && bottom>=-1.5)
    assert.ok(site===church ? top>18 && top<21 : top>5 && top<9)
    for (let j=0;j<idx.length;j+=3) {
      const a=idx[j]*stride, b=idx[j+1]*stride, c=idx[j+2]*stride
      const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
      const u=v[c]-v[a],t=v[c+1]-v[a+1],w=v[c+2]-v[a+2]
      const area=(y*w-z*t)*v[a+3]+(z*u-x*w)*v[a+4]+(x*t-y*u)*v[a+5]
      assert.ok(area>1e-7,'inverted or collapsed triangle at index '+j)
    }
    const m=new MeshBuilder()
    m.push(42,8,16)
    site.build(m)
    m.pop().tri([0,0,0],[1,0,0],[0,1,0],0xffffff)
    assert.deepEqual([...m.build().vertices.slice(-3*stride,-3*stride+3)],[0,0,0])
  })
}

// Recover facade coordinates from the independently measured long edge.
const yaw=Math.atan2(-33.73,5)
const local=[]
for (let i=0;i<basilica.vertices.length;i+=stride) {
  const v=basilica.vertices
  local.push([
    v[i]*Math.cos(yaw)-v[i+2]*Math.sin(yaw),
    v[i+1],
    v[i]*Math.sin(yaw)+v[i+2]*Math.cos(yaw)
  ])
}

test('twelve shallow roof crowns form a three-by-four grid on the basilica',()=>{
  const peaks=local.filter(([,y,z])=>y>13.32 && z<11)
  assert.equal(new Set(peaks.map(([x])=>Math.round(x))).size,3)
  assert.equal(new Set(peaks.map(([,,z])=>Math.round(z))).size,4)
  assert.equal(new Set(peaks.map(([x,,z])=>Math.round(x)+','+Math.round(z))).size,12)
})

function frontSurface(x,y) {
  let depth=-Infinity
  const idx=basilica.indices
  for (let i=0;i<idx.length;i+=3) {
    const a=local[idx[i]],b=local[idx[i+1]],c=local[idx[i+2]]
    const u=b[0]-a[0],v=b[1]-a[1],s=c[0]-a[0],t=c[1]-a[1]
    const det=u*t-v*s
    if (Math.abs(det)<1e-8) continue
    const p=((x-a[0])*t-(y-a[1])*s)/det,q=((y-a[1])*u-(x-a[0])*v)/det
    if (p>=0 && q>=0 && p+q<=1) depth=Math.max(depth,a[2]*(1-p-q)+b[2]*p+c[2]*q)
  }
  return depth
}

test('a flight of twelve pedestrian-scale steps leads up to the portico',()=>{
  const risers=[]
  for (let cm=1;cm<216;cm+=3) risers.push(Math.round(100*frontSurface(0,cm/100)))
  const faces=[...new Set(risers)]
  assert.equal(faces.length,12)
  assert.ok(faces.every((z,i)=>!i || (faces[i-1]-z>=30 && faces[i-1]-z<=34)))
})

test('three open arches reveal recessed screens and door above the landing',()=>{
  for (const x of [-6.18,0,6.18]) {
    const depth=frontSurface(x,3.85)
    assert.ok(depth>13 && depth<14)
    assert.ok(frontSurface(x,10)<14)
    assert.ok(frontSurface(x,10.8)>16.7)
  }
  for (const x of [-9.27,-3.09,3.09,9.27]) assert.ok(frontSurface(x,3.85)>17)
})

test('eight large, split olives have substantial timber around chest height',()=>{
  // Count bark samples in nine broad planting zones. The smaller tree in
  // the middle should have a fraction of the timber of a veteran trunk.
  const v=grove.vertices
  const trunks=new Uint32Array(9)
  for (let i=0;i<v.length;i+=stride) {
    const x=v[i],y=v[i+1],z=v[i+2],r=v[i+6],g=v[i+7]
    if (y<.86 || y>1.5 || r>.59 || r-g<.05 || Math.abs(x)>13.5 || Math.abs(z)>14.5) continue
    const row=Math.round(z/10)+1,col=Math.round(x/9)+1
    trunks[row*3+col]++
  }
  assert.equal(trunks.filter(n=>n>100).length,8)
  assert.ok(trunks[4]<100)
  assert.match(garden.note,/twelfth century/)
})
