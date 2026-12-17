import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {MeshBuilder, VERTEX_STRIDE} from '../src/mesh.ts'
import district from '../src/jerusalem/districts/jaffa.ts'
import {dateIndex, validateIssue} from '../tools/claims.mjs'

const issue=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0006.json',import.meta.url)))
const [gate,avenue,ymca,hotel,notreDame]=district.landmarks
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
  assert.equal(district.observations.length,3)
  assert.ok(district.observations.every(detail=>detail.length<80 && detail.endsWith('.')))
  assert.deepEqual(origin(gate),[35.2275435,31.7766282])
  assert.ok(Math.hypot(...delta(origin(avenue),eastEnd.map((v,i)=>(v+westEnd[i])/2)))<.05)
  for(const site of district.landmarks) {
    const [west,south,east,north]=issue.bounds[0]
    assert.ok(site.lon>=west && site.lon<east && site.lat>=south && site.lat<north)
    assert.ok(site.note.length>40 && site.range>0)
  }
})

// Resolve the actual emitted triangles in the separately measured street frame.
function survey(site,axis) {
  const m=new MeshBuilder()
  site.build(m)
  const {vertices:v,indices:idx}=m.build()
  const inward=axis??(site===gate?delta(turn,origin(gate)):delta(eastEnd,westEnd))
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

// Use OSM extreme points for anchor checks and independent outline edges for
// the orientation of each profile. All values are in metres after projection.
const centre=(site,west,south,east,north)=>{
  const residual=delta(origin(site),[(west+east)/2,(south+north)/2])
  assert.ok(Math.hypot(...residual)<.009)
}
function peak(triangles,x,z,r) {
  let top=-Infinity
  for(const t of triangles) for(const p of t) {
    if(Math.hypot(x-p[0],z-p[2])<r) top=Math.max(top,p[1])
  }
  return top
}
function skyline(triangles,y) {
  const xs=[]
  for(const t of triangles) for(const p of t) if(p[1]>y) xs.push(p[0])
  return [Math.min(...xs),Math.max(...xs)]
}

test('The YMCA tower rises above both drums and the central cypress walk',()=>{
  centre(ymca,35.2214788,31.7742229,35.2216258,31.7743537)
  const axis=delta([35.2217647,31.7747745],[35.221442,31.7747495])
  const {triangles:t}=survey(ymca,axis)
  const [x0,x1]=skyline(t,9)
  assert.ok(x0 < -46 && x1 > 51 && x1-x0<100)
  assert.ok(Math.abs(peak(t,0,.84,.12)-46.33)<.01)
  for(const [x,z] of [[-38.11,12.91],[43.56,10.67]]) {
    assert.ok(Math.abs(peak(t,x,z,.25)-16.19)<.02)
  }
  clear(t,-3.48,3.48,9.56,30.45)
  for(const s of [-1,1]) {
    for(let i=0;i<6;i++) assert.ok(peak(t,s*5.31,10.91+i*3.52,.13)>10)
  }
})

test('The hotel has a lower central roof, projecting ends and eleven garden shades',()=>{
  centre(hotel,35.2223488,31.7739521,35.2226828,31.7747643)
  const axis=delta([35.2223488,31.7739542],[35.2226714,31.7739521])
  const {triangles:t}=survey(hotel,axis)
  const [x0,x1]=skyline(t,28)
  assert.ok(x0 < -44 && x1 > 44 && x1-x0<92)
  for(const x of [-37,38]) assert.ok(Math.abs(peak(t,x,0,17)-36.83)<.01)
  assert.ok(Math.abs(peak(t,29,-11,3.3)-35.18)<.02)
  const awnings=new Set()
  for(const tri of t) for(const [x,y,z] of tri) {
    // The chosen end wall is about one degree off the axis of the long wing.
    if(Math.abs(z+16.89)<.68 && y>7.55 && y<7.61) awnings.add(Math.round((x-1)/5.25))
  }
  assert.deepEqual([...awnings].sort((a,b)=>a-b),[-5,-4,-3,-2,-1,0,1,2,3,4,5])
})

test('The full geometry of both buildings leaves King David Street open',()=>{
  const left=[35.2220354,31.7745584], right=[35.2221132,31.7741225]
  const [dx,dz]=delta(right,left), length=Math.hypot(dx,dz)
  const offset=site=>{
    const [x,z]=delta(origin(site),left)
    return (x*dz-z*dx)/length
  }
  const [west,east]=[ymca,hotel].map(site=>{
    const {triangles:t}=survey(site,[dx,dz])
    return skyline(t,-.5).map(x=>x+offset(site))
  })
  assert.ok(west[1]<-17 && east[0]>18.5 && east[0]-west[1]>35.5)
  assert.ok(Math.abs(Math.hypot(...delta(origin(hotel),origin(ymca)))-91.57)<.025)
})

test('The chapel, towers and galleries define three sides of an open court',()=>{
  centre(notreDame,35.2254564,31.7795631,35.2264447,31.7804413)
  const axis=delta([35.226407,31.7797839],[35.2260223,31.7795631])
  const {triangles:t}=survey(notreDame,axis)
  clear(t,-5.06,7.18,-2,25.42)
  assert.equal(ceiling(t,1,2),Infinity)
  for(const [x,z] of [[-5.72,-4.33],[7.78,-4.96]]) {
    assert.ok(Math.abs(peak(t,x,z,2.44)-23.78)<.015)
  }
  assert.ok(Math.abs(peak(t,1.01,-6.14,.72)-25.71)<.015)
  for(const x of [-29.55,30.91]) assert.ok(Math.abs(ceiling(t,x,10)-3.765)<.04)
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
    if(site===ymca) assert.ok(Math.abs(high-46.33)<.01)
    else if(site===hotel) assert.ok(Math.abs(high-36.83)<.01)
    else if(site===notreDame) assert.ok(high>25 && high<33)
    else assert.ok(high>11.5 && high<15)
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
