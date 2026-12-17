import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import district from '../src/jerusalem/districts/kidron.ts'
import {MeshBuilder, VERTEX_STRIDE as stride} from '../src/mesh.ts'

const issue=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0009.json',import.meta.url)))
const [church,garden,mary,absalom,hezir]=district.landmarks

function build(landmark) {
  const m=new MeshBuilder()
  landmark.build(m)
  return m.build()
}

const basilica=build(church), grove=build(garden)
const gilded=build(mary), pillar=build(absalom), pair=build(hezir)

test('all five anchors share the December claim and follow the mapped slope',()=>{
  assert.equal(district.issue,issue.id)
  assert.equal(district.id,issue.owner)
  assert.ok(district.summary.length<=240)
  assert.equal(district.observations.length,3)
  assert.deepEqual(district.landmarks.map(site=>site.id),
    ['church-of-all-nations','gethsemane','mary-magdalene','absalom-monument','zechariah-benei-hezir'])
  assert.deepEqual([issue.from,issue.until],['2026-12-01','2027-01-01'])
  for (const {lon,lat,note} of district.landmarks) {
    assert.ok(issue.bounds.some(([w,s,e,n])=>w<=lon && lon<e && s<=lat && lat<n))
    assert.ok(note.length>30)
  }
  const west=(church.lon-garden.lon)*94710, north=(garden.lat-church.lat)*110880
  assert.ok(west>8 && west<9 && north>31 && north<33)
  assert.ok(Math.sin(church.yaw)<-.85)
  const east=(mary.lon-church.lon)*94710,south=(church.lat-mary.lat)*110880
  assert.ok(east>102 && east<105 && south>44 && south<46)
  const pyramidSouth=(absalom.lat-hezir.lat)*110880+8.43
  assert.ok(pyramidSouth>68 && pyramidSouth<70)
  assert.ok(hezir.lon>absalom.lon && absalom.lat<church.lat)
})

for (const [site,data,low,high] of [
  [church,basilica,18,21],[garden,grove,5,9],[mary,gilded,25,28],
  [absalom,pillar,19.69,19.71],[hezir,pair,15,17]
]) {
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
      const radius=Math.hypot(v[i],v[i+2])
      assert.ok(radius<29)
      if(site!==church && site!==garden) assert.ok(radius<site.clear)
      bottom=Math.min(bottom,v[i+1])
      top=Math.max(top,v[i+1])
    }
    assert.ok(bottom<0 && bottom>=-1.5)
    assert.ok(top>low && top<high)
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
function facade(data,angle,dx=0,dz=0) {
  const v=data.vertices, points=[]
  for (let i=0;i<v.length;i+=stride) {
    const x=v[i]-dx,z=v[i+2]-dz
    points.push([x*Math.cos(angle)-z*Math.sin(angle),v[i+1],x*Math.sin(angle)+z*Math.cos(angle)])
  }
  return points
}
const local=facade(basilica,yaw)

test('twelve shallow roof crowns form a three-by-four grid on the basilica',()=>{
  const peaks=local.filter(([,y,z])=>y>13.32 && z<11)
  assert.equal(new Set(peaks.map(([x])=>Math.round(x))).size,3)
  assert.equal(new Set(peaks.map(([,,z])=>Math.round(z))).size,4)
  assert.equal(new Set(peaks.map(([x,,z])=>Math.round(x)+','+Math.round(z))).size,12)
})

function frontSurface(x,y,points=local,idx=basilica.indices) {
  let depth=-Infinity
  for (let i=0;i<idx.length;i+=3) {
    const a=points[idx[i]],b=points[idx[i+1]],c=points[idx[i+2]]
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

test('one large and six smaller gilded bulbs flare above their drums and taper to crosses',()=>{
  const points=facade(gilded,Math.atan2(-6.24,2.54))
  const crowns=[[0,-1.25,18.5,2.57],[0,-7.65,11.77,1.07],[6.7,5.02,15.82,.875]]
  for(const sx of [-1,1]) for(const sz of [-1,1]) crowns.push([sx*3.21,-1.25+sz*3.21,16.75,1.32])
  for(const [cx,cz,base,r] of crowns) {
    const widths=[0,0,0]
    let tip=0
    for(let i=0;i<points.length;i++) {
      const [x,y,z]=points[i],d=Math.hypot(x-cx,z-cz),v=gilded.vertices
      if(d>r+.15 || y<base-.01 || v[i*stride+6]<.73 || v[i*stride+8]>.425) continue
      const rise=(y-base)/r
      if (rise>.008 && rise<.09) widths[0]=Math.max(widths[0],d)
      if (rise>.4 && rise<.9) widths[1]=Math.max(widths[1],d)
      if (rise>1.68 && rise<1.97) widths[2]=Math.max(widths[2],d)
      tip=Math.max(tip,rise)
    }
    const [foot,belly,neck]=widths
    assert.ok(foot>.6*r && belly>foot*1.16 && neck>.08*r && neck<.24*r,JSON.stringify({cx,cz,widths,r}))
    assert.ok(tip>2.7)
  }
})

test('Absalom’s damaged west face has a recess and the flower stands on a concave cone',()=>{
  const points=facade(pillar,-1.655)
  const surface=(x,y)=>frontSurface(x,y,points,pillar.indices)
  assert.ok(surface(0,6.47)<2.66 && surface(.99,6.47)>3.39)
  const foot=surface(0,13.58),middle=surface(0,16.04),neck=surface(0,18.51)
  assert.ok(foot>2.8 && neck<.6 && neck>.32)
  assert.ok(middle>neck && middle<(foot+neck)/2-.4)
})

test('two columns stand forward of the Hezir recess beside a 4.7 metre pyramid',()=>{
  const porch=facade(pair,-Math.PI/2+.48,-5.72,-8.43)
  const depth=x=>frontSurface(x,7.21,porch,pair.indices)
  for(const gap of [-2.5,0,2.5]) assert.ok(depth(gap)<0)
  for(const column of [-1.31,1.31]) assert.ok(depth(column)>.77)
  const pyramid=facade(pair,-Math.PI/2+.049,5.72,8.43)
  const s=y=>frontSurface(0,y,pyramid,pair.indices)
  assert.ok(Math.abs(s(8.99)-3.34)<.04)
  assert.ok(Math.abs(s(11.3)-1.685)<.04)
  assert.ok(s(13.60)>.01 && s(13.60)<.08)
  assert.ok(s(13.69)<0)
})
