import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {MeshBuilder, VERTEX_STRIDE as stride} from '../src/mesh.ts'
import {ll} from '../src/jerusalem/period.ts'
import period from '../src/jerusalem/periods/umayyad.ts'

const assignment=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0013.json',import.meta.url)))
const [[west,south,east,north]]=assignment.bounds
const [xmin,zmin]=ll(west,north), [xmax,zmax]=ll(east,south)
const center=l=>ll(l.lon,l.lat)
const site=id=>period.landmarks.find(l=>l.id===id)
const limits=([x,z])=>x>=xmin && x<xmax && z>zmin && z<=zmax
function sides(poly) {return poly.map((p,i)=>[p,poly[(i+1)%poly.length]])}
function orient([a,b],[c,d],[x,z]) {return (c-a)*(z-b)-(d-b)*(x-a)}
function crosses([a,b],[c,d]) {
  return orient(a,b,c)*orient(a,b,d)<-1e-7 && orient(c,d,a)*orient(c,d,b)<-1e-7
}
function inside([x,z],poly) {
  let hit=false
  for (const [p,q] of sides(poly)) {
    if (Math.abs(orient(p,q,[x,z]))<1e-6 && (x-p[0])*(x-q[0])<=1e-6 &&
        (z-p[1])*(z-q[1])<=1e-6) return false
    if ((p[1]>z)!==(q[1]>z) && x<p[0]+(q[0]-p[0])*(z-p[1])/(q[1]-p[1])) hit=!hit
  }
  return hit
}

test('740 CE is a single registered period, including its peripheral settlements',()=>{
  assert.deepEqual([period.id,period.issue,period.year,period.style],
    [assignment.owner,assignment.id,740,'umayyad'])
  assert.deepEqual([assignment.from,assignment.until],['0740-01-01','0741-01-01'])
  assert.equal(period.changes.length,3)
  assert.ok(period.name.length<=30)
  assert.equal(new Set(period.landmarks.map(l=>l.id)).size,period.landmarks.length)
  assert.equal(new Set(period.routes.map(r=>r.name)).size,period.routes.length)
  for (const l of period.landmarks) {
    assert.ok(l.range>0 && l.clear>0 && Number.isFinite(l.yaw) && l.note && limits(center(l)),l.id)
  }
  for (const route of period.routes) {
    assert.ok(route.width>0 && route.points.length>=2 && route.points.every(limits),route.name)
    if (route.kind==='wall') assert.ok(route.height>0)
    for (let i=1; i<route.points.length; i++) assert.notDeepEqual(route.points[i-1],route.points[i])
  }
  assert.ok(period.routes.some(r=>r.kind==='wall' && r.points.some(([,z])=>z>710)))
  assert.ok(period.zones.filter(z=>z.use==='village').length>=10)
})

test('land use polygons are simple, developed areas and graded interiors are disjoint',()=>{
  const pads=period.pads.map(p=>({points:p.outline,name:'Grade '+p.altitude}))
  for (const {points,name} of [...period.zones,...pads]) {
    assert.ok(points.length>=3 && points.every(limits),name)
    const edges=sides(points)
    for (const [a,b] of edges) {
      assert.notDeepEqual(a,b)
      assert.ok(!edges.some(e=>crosses([a,b],e)),name)
    }
  }
  for (const group of [period.zones.filter(z=>z.density),pads]) {
    for (const a of group) for (const b of group) {
      if (a===b) continue
      const overlap=a.points.some(p=>inside(p,b.points)) ||
        sides(a.points).some(e=>sides(b.points).some(f=>crosses(e,f)))
      assert.ok(!overlap,a.name+' / '+b.name)
    }
  }
})

test('fields leave room for the farmsteads and routes avoid the pool surfaces',()=>{
  const fields=period.zones.filter(z=>['field','grove','garden'].includes(z.use))
  for (const z of period.zones.filter(z=>z.use==='village')) {
    const c=z.points[0].map((x,i)=>(x+z.points[2][i])/2)
    for (const f of fields) assert.ok(!inside(c,f.points),z.name+' / '+f.name)
  }
  for (const z of period.zones.filter(z=>z.use==='water')) {
    for (const r of period.routes) {
      const line=r.points.slice(1).map((p,i)=>[r.points[i],p])
      assert.ok(!line.some(e=>sides(z.points).some(f=>crosses(e,f))),r.name+' / '+z.name)
    }
  }
  const cardo=period.routes.find(t=>t.name==='Western cardo')
  const [nx,nz]=center(site('nea'))
  assert.ok(cardo.points.some(([x,z])=>x<nx-66 && Math.abs(nz-z)<8))
})

test('the two shrines share a terrace above the palace approach',()=>{
  const grade=id=>period.pads.find(p=>inside(center(site(id)),p.outline))?.altitude
  assert.equal(grade('rock'),739)
  assert.equal(grade('aqsa'),739)
  assert.equal(grade('courts'),722)
  assert.equal(grade('western-court'),730)
  const [x,z]=center(site('rock')), [u,v]=center(site('aqsa'))
  assert.ok(Math.hypot(x-417,z+111)<2)
  assert.ok(u>x && v-z>190 && v-z<215)
  assert.ok(Math.abs(Math.hypot(u-x,v-z)-201)<.1)
  const [sx,sz]=center(site('sepulchre')), [wx,wz]=center(site('west-gate'))
  assert.ok(sx<x-450 && wx<sx-200 && wz>sz+160)
  assert.ok(center(site('ascension'))[0]>x+850)
})

test('meshes have finite registered vertices, valid faces, grade skirts and balanced transforms',()=>{
  let count=0
  for (const l of period.landmarks) {
    const mesh=new MeshBuilder(), [x,z]=center(l)
    mesh.material=5
    mesh.push(x,0,z)
    l.build(mesh)
    mesh.pop()
    assert.equal(mesh.material,5)
    assert.throws(()=>mesh.pop(), RangeError)
    const {vertices:v,indices}=mesh.build()
    let min=Infinity,max=-Infinity
    assert.ok(mesh.vertexCount>800 && indices.length%3===0,l.id)
    count+=mesh.vertexCount
    for (let i=0;i<v.length;i+=stride) {
      min=Math.min(min,v[i+1])
      max=Math.max(max,v[i+1])
      assert.ok(limits([v[i],v[i+2]]),l.id)
      assert.ok(Number.isFinite(v[i+1]))
      assert.ok(Math.abs(Math.hypot(v[i+3],v[i+4],v[i+5])-1)<1e-4,l.id)
      for (let k=6;k<9;k++) assert.ok(v[i+k]>=0 && v[i+k]<=1)
      assert.ok([0,14].includes(v[i+9]),l.id)
    }
    assert.ok(min<0 && max>4,l.id)
    if (l.id==='rock') assert.ok(max>36 && max<40)
    if (l.id==='aqsa') assert.ok(max>24 && max<29)
    if (l.id==='sepulchre') assert.ok(max>30 && max<35)
    for (let i=0;i<indices.length;i+=3) {
      const a=indices[i]*stride,b=indices[i+1]*stride,c=indices[i+2]*stride
      assert.ok(a<v.length && b<v.length && c<v.length)
      const u=v[b]-v[a],s=v[b+1]-v[a+1],j=v[b+2]-v[a+2]
      const r=v[c]-v[a],t=v[c+1]-v[a+1],k=v[c+2]-v[a+2]
      const area=(s*k-j*t)*v[a+3]+(j*r-u*k)*v[a+4]+(u*t-s*r)*v[a+5]
      assert.ok(area>1e-7,l.id+' triangle '+i/3)
    }
  }
  assert.ok(count<300000)
})
