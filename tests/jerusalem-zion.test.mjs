import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {dateIndex,validateIssue} from '../tools/claims.mjs'
import {MeshBuilder,VERTEX_STRIDE as stride} from '../src/mesh.ts'
import district from '../src/jerusalem/districts/zion.ts'

const issue=validateIssue(JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0008.json',import.meta.url),'utf8')))
const [church,tower,mill,house]=district.landmarks
const inClaim=(lon,lat)=>issue.bounds.some(([w,s,e,n])=>lon>=w&&lon<e&&lat>=s&&lat<n)

function build(site) {
  const mesh=new MeshBuilder()
  site.build(mesh)
  return mesh.build()
}
const meshes=district.landmarks.map(build)
const points=({vertices:v})=>Array.from({length:v.length/stride},(_,i)=>{
  const k=i*stride
  return [v[k],v[k+1],v[k+2]]
})

test('Mount Zion belongs to the December cell, with a separate southwest tower',()=>{
  assert.equal(district.issue,issue.id)
  assert.equal(district.id,issue.owner)
  assert.ok(district.summary.length<=240)
  assert.equal(district.observations.length,3)
  assert.equal(new Set(district.observations).size,3)
  assert.ok(district.observations.every(text=>text.length>0&&text.length<80))
  for (const feature of ['turrets','six-bladed fan','copper canopy'])
    assert.ok(district.observations.some(text=>text.includes(feature)))
  const covers=date=>dateIndex(issue.from)<=dateIndex(date)&&dateIndex(date)<dateIndex(issue.until)
  assert.deepEqual(['2026-11-30','2026-12-01','2026-12-31','2027-01-01'].map(covers),
    [false,true,true,false])
  const dx=94700*(tower.lon-church.lon),dz=110900*(church.lat-tower.lat)
  assert.ok(Math.abs(dx+31.1)<.4&&Math.abs(dz-29.5)<.4)
  assert.ok(Math.hypot(dx,dz)>church.clear+tower.clear)
  for (const [i,site] of district.landmarks.entries()) {
    assert.ok(inClaim(site.lon,site.lat))
    assert.ok(site.range>35&&site.note.length>0)
    for (const [x,,z] of points(meshes[i]))
      assert.ok(inClaim(site.lon+x/94700,site.lat-z/110900))
  }
})

test('The cone rises behind the west doorway with four diagonal stone finials',()=>{
  const p=points(meshes[0])
  const r=([x,,z])=>Math.hypot(x,z)
  const eave=p.filter(([,y])=>y>22.66&&y<22.7).map(r)
  assert.ok(eave.filter(d=>d>8.5&&d<9).length>=48)
  assert.ok(p.filter(([,y])=>y>=30.5&&y<=31.8).every(v=>r(v)<1.4))
  const apex=Math.max(...p.map(([,y])=>y))
  assert.ok(apex>33&&apex<35)
  for (const s of [-1,1]) for (const t of [-1,1])
    assert.ok(p.some(([x,y,z])=>y>25.4&&Math.hypot(x-s*6.26,z-t*6.26)<.5))
  // OSM entrance node 14138156509 sits just over 13 m west of the centre.
  const x0=(35.2288531-church.lon)*94700,z0=(church.lat-31.7721412)*110900
  const jambs=p.filter(([x,y,z])=>Math.abs(x-x0)<.45&&Math.abs(z-z0)<2&&y>3&&y<4.8)
  assert.ok(jambs.length>40)
  assert.ok(p.some(([x,y])=>x>25&&y>4),'eastern street corner')
  const t=points(meshes[1])
  assert.ok(t.some(([,y])=>y>36&&y<38))
  assert.ok(Math.max(...t.map(r))<4)
})

function local(points,yaw) {
  const c=Math.cos(yaw),s=Math.sin(yaw)
  return points.map(([x,y,z])=>[c*x-s*z,y,s*x+c*z])
}

test('The two western sites replace their mapped outlines and retain independent centres',()=>{
  assert.deepEqual([mill.id,mill.lon,mill.lat],['montefiore-windmill',35.2242095,31.7715324])
  assert.deepEqual([house.id,house.lon,house.lat],['mishkenot-shaananim',35.2249111,31.7710271])
  const dx=(house.lon-mill.lon)*94700,dz=(mill.lat-house.lat)*110900
  assert.ok(Math.abs(dx-66.45)<.1&&Math.abs(dz-56.04)<.1)
  // Way 158062651's centroid is offset from the mill node. The neighbouring
  // short building 126812003 stands about 12 m west of the long house.
  assert.ok(mill.clear>Math.hypot(4.6,1)&&mill.clear<10)
  assert.ok(house.clear>0&&house.clear<10)
})

test('The mill keeps its historic taper, four long sails and transverse six-blade fan',()=>{
  const p=local(points(meshes[2]),-1.29)
  for (const [h,r] of [[3.05,3.2],[12.8,1.675]]) {
    const ring=p.filter(([x,y,z])=>Math.abs(y-h)<.001&&Math.abs(Math.hypot(x,z)-r)<.001)
    assert.ok(ring.length>=32)
  }
  const c=Math.cos(-.115),s=Math.sin(-.115)
  const rotor=p.filter(([,y])=>y>3.05)
    .map(([x,y,z])=>[x,c*(y-14.37)+s*(z-3.23),c*(z-3.23)-s*(y-14.37)])
    .filter(([,,z])=>Math.abs(z)<.22)
  for (let i=0;i<4;i++) {
    const a=.67+i*Math.PI/2
    const r=rotor.map(([x,y])=>y*Math.cos(a)-x*Math.sin(a))
    assert.ok(Math.abs(Math.max(...r)-9.45)<.04)
    for (let j=0;j<=11;j++) assert.ok(r.some(t=>Math.abs(t-(2.18+j*7.27/11))<.04))
  }
  for (let i=0;i<6;i++) {
    const a=.21+i*Math.PI/3
    assert.ok(p.some(([x,y,z])=>Math.abs(x-.73)<.24&&
      (z+3.48)*Math.sin(a)+(y-16.4)*Math.cos(a)>1.165))
  }
})

test('The long house keeps the 28-bay east colonnade inside its survey footprint',()=>{
  const p=local(points(meshes[3]),Math.PI/2-.003186)
  // Allow the 20 cm sill overhangs on the ends and wall returns.
  assert.ok(p.every(([x,,z])=>Math.abs(x)<55.13&&Math.abs(z)<5.75))
  const posts=p.filter(([,y,z])=>Math.abs(y-2.493)<.001&&Math.abs(z-5.11)<.071)
  for (let i=-14;i<=14;i++) {
    const x=i*(109.84-.37)/28
    assert.ok(posts.some(([u])=>Math.abs(u-x)<.071))
  }
  // High corners enclose the footprint used for shared terrain grading.
  for (const s of [-1,1]) for (const t of [-1,1]) {
    assert.ok(p.some(([x,y,z])=>x*s>54.7&&z*t>5.48&&y>2))
    assert.ok(p.some(([x,y,z])=>x*s>54.7&&z*t>5.48&&y< -1.3))
  }
  assert.ok(p.some(([x,y,z])=>Math.abs(x)<1&&y>7&&z>2.4))
})

test('Both default landscape views frame the full silhouette at 43 degrees',()=>{
  const tilt=.53,limit=Math.tan(43*Math.PI/360)
  for (const [site,mesh] of [[mill,meshes[2]],[house,meshes[3]]]) {
    const lift=Math.min(13,site.range*.14)
    for (const [x,y,z] of local(points(mesh),site.yaw)) {
      if (y<0) continue
      const distance=site.range-z*Math.cos(tilt)-(y-lift)*Math.sin(tilt)
      const up=(y-lift)*Math.cos(tilt)-z*Math.sin(tilt)
      assert.ok(Math.abs(up)<distance*limit)
      assert.ok(Math.abs(x)<distance*limit*1.5)
    }
  }
})

test('Placed geometry remains valid and restores the caller’s transform and material',()=>{
  for (const [i,site] of district.landmarks.entries()) {
    const mesh=new MeshBuilder().push(-210,750,538,.43)
    mesh.material=7
    site.build(mesh)
    assert.equal(mesh.material,7)
    mesh.pop()
    assert.throws(()=>mesh.pop(),RangeError)
    const {vertices:v,indices:idx}=mesh.build()
    assert.ok(v.every(Number.isFinite))
    assert.equal(idx.length%3,0)
    assert.ok(idx.every(n=>n<v.length/stride))
    assert.ok(points(meshes[i]).some(([,y])=>y<-.5&&y>=-1.5))
    assert.deepEqual(build(site),meshes[i])
    for (let j=0;j<v.length;j+=stride) {
      assert.ok(Math.abs(Math.hypot(v[j+3],v[j+4],v[j+5])-1)<1e-5)
      for (let k=6;k<=8;k++) assert.ok(v[j+k]>=0&&v[j+k]<=1)
    }
    for (let j=0;j<idx.length;j+=3) {
      const a=idx[j]*stride,b=idx[j+1]*stride,c=idx[j+2]*stride
      const ux=v[b]-v[a],uy=v[b+1]-v[a+1],uz=v[b+2]-v[a+2]
      const vx=v[c]-v[a],vy=v[c+1]-v[a+1],vz=v[c+2]-v[a+2]
      const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
      const area=Math.hypot(x,y,z)
      assert.ok(area>1e-6)
      assert.ok(x*v[a+3]+y*v[a+4]+z*v[a+5]>.999*area)
    }
  }
  const totals=meshes.map(d=>d.vertices.length/stride)
  assert.ok(totals[0]+totals[1]<=45000)
  for (const n of totals.slice(2)) assert.ok(n>=4000&&n<=45000)
})
