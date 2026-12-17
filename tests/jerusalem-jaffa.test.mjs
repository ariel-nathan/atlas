import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {MeshBuilder, VERTEX_STRIDE} from '../src/mesh.ts'
import district from '../src/jerusalem/districts/jaffa.ts'
import {dateIndex, validateIssue} from '../tools/claims.mjs'

const issue=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0006.json',import.meta.url)))
const [gate,avenue]=district.landmarks
const delta=([lon,lat],[x,z])=>[(lon-x)*94700,(z-lat)*110880]
const turn=[35.2275900,31.7765911]
const eastEnd=[35.2269665,31.7765254], westEnd=[35.2259913,31.7773068]
const origin=site=>[site.lon,site.lat]

test('Jaffa and Mamilla use the December cell and independent mapped controls',()=>{
  validateIssue(issue)
  assert.equal(district.id,issue.owner)
  assert.equal(district.issue,issue.id)
  assert.equal(issue.from,'2026-12-01')
  assert.equal(issue.until,'2027-01-01')
  const covered=date=>dateIndex(date)>=dateIndex(issue.from) && dateIndex(date)<dateIndex(issue.until)
  assert.deepEqual(['2026-11-30','2026-12-01','2026-12-31','2027-01-01'].map(covered),
    [false,true,true,false])
  assert.ok(district.summary.length<=240)
  assert.ok(district.activities.length>=3)
  assert.deepEqual(origin(gate),[35.2275435,31.7766282])
  assert.ok(Math.hypot(...delta(origin(avenue),eastEnd.map((v,i)=>(v+westEnd[i])/2)))<.05)
  for(const site of district.landmarks) {
    const [west,south,east,north]=issue.bounds[0]
    assert.ok(site.lon>=west && site.lon<east && site.lat>=south && site.lat<north)
    assert.ok(site.note.length>40 && site.range>0)
  }
})

// Resolve the actual emitted triangles in the separately measured street frame.
function survey(site) {
  const m=new MeshBuilder()
  site.build(m)
  const {vertices:v,indices:idx}=m.build()
  const inward=site===gate?delta(turn,origin(gate)):delta(eastEnd,westEnd)
  const [s,c]=inward.map(n=>n/Math.hypot(...inward))
  function project(x,z){return [x*c-z*s,x*s+z*c]}
  const vertices=[]
  for(let i=0;i<v.length;i+=VERTEX_STRIDE) {
    const [x,z]=project(v[i],v[i+2])
    vertices.push([x,v[i+1],z])
  }
  const triangles=[]
  for(let i=0;i<idx.length;i+=3) triangles.push([vertices[idx[i]],vertices[idx[i+1]],vertices[idx[i+2]]])
  return {project,triangles}
}

// A conservative clearance test. Even the face bounds stay outside the
// requested walking volume, so thin panels cannot slip between sample rays.
function clear(triangles,x0,x1,z0,z1) {
  const hit=triangles.find(t=>!t.every(p=>p[0]<x0) && !t.every(p=>p[0]>x1)
    && !t.every(p=>p[1]<.11) && !t.every(p=>p[1]>2.28)
    && !t.every(p=>p[2]<z0) && !t.every(p=>p[2]>z1))
  assert.equal(hit,undefined,'pedestrian volume obstructed at '+JSON.stringify(hit))
}

function ceiling(triangles,x,z) {
  let nearest=Infinity
  for(const [a,b,c] of triangles) {
    const dx=b[0]-a[0], dz=b[2]-a[2], ex=c[0]-a[0], ez=c[2]-a[2]
    const area=dx*ez-dz*ex
    if(Math.abs(area)<1e-10) continue
    const u=((x-a[0])*ez-(z-a[2])*ex)/area
    const v=((z-a[2])*dx-(x-a[0])*dz)/area
    if(u<0 || v<0 || u+v>1) continue
    const h=(1-u-v)*a[1]+u*b[1]+v*c[1]
    if(h>.11) nearest=Math.min(h,nearest)
  }
  return nearest
}

test('The L-shaped passage and the later opening are both clear under real arches',()=>{
  const {triangles:t,project}=survey(gate)
  clear(t,-1.18,1.18,-17,6.4)
  clear(t,-.8,8.12,5.33,7.25)
  clear(t,-9,-6.2,.25,9.61)
  const [x,z]=project(...delta(turn,origin(gate)))
  assert.ok(Math.abs(x)<.1 && Math.abs(z-6)<.1)
  assert.ok(ceiling(t,x,z)>7 && ceiling(t,x,z)<8)
  assert.ok(Math.abs(ceiling(t,.01,.52)-7.04)<.05)
  assert.ok(Math.abs(ceiling(t,.01,1.63)-4.77)<.05)
  assert.ok(Math.abs(ceiling(t,4.11,6.29)-6.38)<.07)
  assert.equal(ceiling(t,-7.52,6.29),Infinity)
})

test('The pedestrian street stays open under the bridge and into both side paths',()=>{
  const {triangles:t,project}=survey(avenue)
  clear(t,-1.34,1.34,-57.1,57.1)
  for(const junction of [[35.2262645,31.7770899],[35.2266799,31.7767589]]) {
    const [x,z]=project(...delta(junction,origin(avenue)))
    assert.ok(Math.abs(x)<.4)
    clear(t,-17,.23,z-1.41,z+1.41)
  }
  assert.ok(Math.abs(ceiling(t,0,-13.6)-4.495)<.02)
  assert.equal(ceiling(t,.1,-4),Infinity)
})

for(const site of district.landmarks) {
  test(site.id+' has deterministic indexed metre geometry and preserves the parent transform',()=>{
    const m=new MeshBuilder()
    m.material=5
    m.push(32,4,-62)
    site.build(m)
    assert.equal(m.material,5)
    m.pop()
    assert.throws(()=>m.pop(),RangeError)
    const {vertices:v,indices:idx}=m.build()
    const plain=new MeshBuilder()
    site.build(plain)
    const compare=plain.build()
    assert.deepEqual(idx,compare.indices)
    assert.equal(v.length,compare.vertices.length)
    assert.ok(m.vertexCount>4000 && m.vertexCount<=45000)
    assert.ok(idx.length%3===0 && idx.every(i=>i<m.vertexCount))
    const materials=new Set()
    let low=Infinity, high=-Infinity
    const offset=[32,4,-62]
    for(let i=0;i<v.length;i+=VERTEX_STRIDE) {
      const x=v[i]-32,y=v[i+1]-4,z=v[i+2]+62
      assert.ok(Math.hypot(x,z)<=site.clear)
      low=Math.min(low,y)
      high=Math.max(high,y)
      const norm=Math.hypot(v[i+3],v[i+4],v[i+5])
      assert.ok(Math.abs(norm-1)<1e-5)
      for(let k=6;k<=8;k++) assert.ok(v[i+k]>=0 && v[i+k]<=1)
      for(let k=0;k<VERTEX_STRIDE;k++) {
        assert.ok(Math.abs(v[i+k]-(offset[k]??0)-compare.vertices[i+k])<1e-5)
      }
      materials.add(v[i+9])
    }
    assert.ok(low>=-.5 && low<0)
    assert.ok(high>11.5 && high<15)
    assert.deepEqual(materials,new Set([0,7,8,14]))
    for(let i=0;i<idx.length;i+=3) {
      const a=idx[i]*VERTEX_STRIDE,b=idx[i+1]*VERTEX_STRIDE,c=idx[i+2]*VERTEX_STRIDE
      const dx=v[b]-v[a],dy=v[b+1]-v[a+1],dz=v[b+2]-v[a+2]
      const ex=v[c]-v[a],ey=v[c+1]-v[a+1],ez=v[c+2]-v[a+2]
      const area=(dy*ez-dz*ey)*v[a+3]+(dz*ex-dx*ez)*v[a+4]+(dx*ey-dy*ex)*v[a+5]
      assert.ok(area>1e-8,'collapsed or inverted triangle '+(i/3))
    }
  })
}
