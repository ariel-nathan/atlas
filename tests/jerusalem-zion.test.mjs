import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {dateIndex,validateIssue} from '../tools/claims.mjs'
import {MeshBuilder,VERTEX_STRIDE as stride} from '../src/mesh.ts'
import district from '../src/jerusalem/districts/zion.ts'

const issue=validateIssue(JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0008.json',import.meta.url),'utf8')))
const [church,tower]=district.landmarks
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
  assert.ok(new Set(district.activities).size>=3)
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
  assert.ok(meshes.reduce((n,d)=>n+d.vertices.length/stride,0)<=45000)
})
