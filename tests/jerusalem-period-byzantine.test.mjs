import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MeshBuilder, VERTEX_STRIDE } from '../src/mesh.ts'
import { ll } from '../src/jerusalem/period.ts'
import city from '../src/jerusalem/periods/byzantine.ts'

const issue=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0012.json',import.meta.url),'utf8'))
const point=l=>ll(l.lon,l.lat)
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const turn=([u,v],[x,y],[w,z])=>(x-u)*(z-v)-(y-v)*(w-u)
const edges=p=>p.map((a,i)=>[a,p[(i+1)%p.length]])
const cross=(a,b,c,d)=>turn(a,b,c)*turn(a,b,d)<-1e-6 && turn(c,d,a)*turn(c,d,b)<-1e-6
function inside(p,polygon){
  let hit=false
  for(const [a,b] of edges(polygon)) {
    if(Math.abs(turn(a,b,p))<1e-6 && dist(a,p)+dist(p,b)<dist(a,b)+1e-6) return false
    if((a[1]>p[1])!==(b[1]>p[1]) && turn(a,b,p)*(b[1]-a[1])>0) hit=!hit
  }
  return hit
}
function overlap(p,q) {
  return p.some(a=>inside(a,q)) || q.some(a=>inside(a,p)) ||
    edges(p).some(([a,b])=>edges(q).some(([c,d])=>cross(a,b,c,d)))
}
function named(id){
  const site=city.landmarks.find(item=>item.id==='byzantine-'+id)
  assert.ok(site,id)
  return site
}
function build(site) {
  const mesh=new MeshBuilder()
  site.build(mesh)
  assert.equal(mesh.material,0)
  assert.throws(()=>mesh.pop(),RangeError)
  return mesh.build()
}

test('one claimed year, bounded geography and distinct camera stops',()=>{
  assert.equal(city.id,issue.owner)
  assert.equal(city.issue,issue.id)
  assert.equal(city.style,'byzantine')
  assert.equal(city.year,570)
  assert.equal(issue.from,'0570-01-01')
  assert.equal(issue.until,'0571-01-01')
  assert.equal(city.changes.length,3)
  assert.ok(city.name.length<=30)
  assert.ok(city.landmarks.length>=16)
  assert.equal(new Set(city.landmarks.map(l=>l.id)).size,city.landmarks.length)
  assert.equal(city.pads.length,city.landmarks.length)
  const [[west,south,east,north]]=issue.bounds
  const [minX,minZ]=ll(west,north),[maxX,maxZ]=ll(east,south)
  const bounded=([x,z])=>x>=minX && x<maxX && z>minZ && z<=maxZ && Math.hypot(x,z)<8000
  for(const owner of [...city.zones,...city.routes]){
    assert.ok(owner.points.every(bounded),owner.name)
    assert.ok(owner.points.every((p,i)=>!i||dist(p,owner.points[i-1])>.1),owner.name)
  }
  for(const site of city.landmarks){
    assert.ok(bounded(point(site)),site.name)
    assert.ok(site.clear>0 && site.clear<site.range)
    assert.ok(site.note.length>30)
    const pads=city.pads.filter(item=>inside(point(site),item.outline))
    assert.equal(pads.length,1,site.name)
    assert.ok(pads[0].altitude>600 && pads[0].altitude<870)
  }
})

test('simple boundaries, separate developed districts and flat foundations',()=>{
  for(const {name,points} of city.zones) {
    assert.ok(points.length>=3 && dist(points[0],points.at(-1))>.1,name)
    const area=Math.abs(edges(points).reduce((sum,[a,b])=>sum+turn([0,0],a,b),0))/2
    assert.ok(area>50,name)
    assert.ok(!edges(points).some(([a,b])=>edges(points).some(([c,d])=>cross(a,b,c,d))),name)
  }
  const built=city.zones.filter(z=>['village','residential','suburb','dense','ruin'].includes(z.use))
  for(const [i,z] of built.entries()){
    assert.ok(z.density>0 && z.density<=1)
    for(const b of built.slice(i+1)) assert.ok(!overlap(z.points,b.points),z.name+' / '+b.name)
  }
  for(const [i,pad] of city.pads.entries()) for(const b of city.pads.slice(i+1))
    assert.ok(!overlap(pad.outline,b.outline),city.landmarks[i].name)
  assert.ok(built.some(z=>inside([346,614],z.points)),'southeastern ridge occupied')
  assert.ok(built.some(z=>inside([2944,558],z.points)),'Bethany')
  assert.ok(!built.some(z=>inside([417,-111],z.points)),'no houses at the old summit')
})

test('the two streets align with the courts, the older esplanade and the southern pools',()=>{
  const route=name=>city.routes.find(r=>r.name===name)
  const upper=route('Western Cardo'),eastern=route('Eastern Cardo')
  assert.equal(upper.width,22.5)
  assert.equal(eastern.width,23.5)
  assert.ok(dist(upper.points[0],point(named('column')))<25)
  assert.ok(dist(eastern.points[0],point(named('column')))<25)
  assert.ok(dist(upper.points.find(p=>p[1]===218),point(named('cardo')))<.1)
  assert.ok(dist(eastern.points.find(p=>p[1]===25),point(named('valley')))<.1)
  assert.ok(point(named('anastasis'))[0]<-10 && point(named('nea'))[0]>10)
  assert.ok(point(named('anastasis'))[1]<point(named('nea'))[1])
  const branchA=route('Northern paving to the terrace'),branchB=route('Southern paving to the terrace')
  assert.ok(Math.abs(dist(branchA.points[0],branchB.points[0])-28)<.001)
  const south=Math.max(...city.routes.filter(r=>r.kind==='wall').flatMap(r=>r.points.map(p=>p[1])))
  assert.ok(south>point(named('siloam'))[1]+65)
  for(const r of city.routes){
    assert.ok(r.points.length>1 && r.width>0 && r.width<=24,r.name)
    if(r.kind==='wall') assert.ok(r.height>0 && r.height<15)
    assert.ok(!['rail','aqueduct'].includes(r.kind))
  }
})

test('finite, correctly wound deterministic meshes and complete 43 degree camera views',()=>{
  let total=0
  for(const lm of city.landmarks){
    const {vertices:v,indices}=build(lm)
    assert.deepEqual(build(lm),{vertices:v,indices})
    const count=v.length/VERTEX_STRIDE
    total+=count
    assert.ok(count>3500 && count<60000,lm.name)
    assert.equal(indices.length%3,0)
    assert.ok(indices.every(i=>i<count))
    assert.ok(v.every(Number.isFinite))
    const sn=Math.sin(lm.yaw),cs=Math.cos(lm.yaw),sin=Math.sin(.55),cos=Math.cos(.55)
    let min=Infinity,max=-Infinity,stone=false
    for(let i=0;i<v.length;i+=VERTEX_STRIDE) {
      min=Math.min(min,v[i+1])
      max=Math.max(max,v[i+1])
      stone ||= v[i+9]===14
      assert.ok(Math.abs(Math.hypot(v[i+3],v[i+4],v[i+5])-1)<1e-4,lm.name)
      const ahead=sn*v[i]+cs*v[i+2]
      const extent=(lm.range-ahead*cos-v[i+1]*sin)*Math.tan(43*Math.PI/360)
      assert.ok(Math.abs(cs*v[i]-sn*v[i+2])<extent*4/3 && Math.abs(cos*v[i+1]-sin*ahead)<extent,lm.name)
    }
    assert.ok(min<0 && max>1 && stone,lm.name)
    if(lm===named('platform')) assert.ok(max<3,'sparse above-ground masonry')
    if(lm===named('anastasis') || lm===named('nea')) assert.ok(max>26 && max<36)
    for(let j=0;j<indices.length;j+=3) {
      const i=indices[j]*VERTEX_STRIDE,b=indices[j+1]*VERTEX_STRIDE,c=indices[j+2]*VERTEX_STRIDE
      const x=v[b]-v[i],y=v[b+1]-v[i+1],z=v[b+2]-v[i+2]
      const u=v[c]-v[i],w=v[c+1]-v[i+1],t=v[c+2]-v[i+2]
      assert.ok((y*t-z*w)*v[i+3]+(z*u-x*t)*v[i+4]+(x*w-y*u)*v[i+5]>1e-6,lm.name)
    }
  }
  assert.ok(total<300000,'custom geometry budget')
})

/** Check actual apertures with horizontal line segments in model coordinates.
 * Project each triangle onto the plane perpendicular to the opening. */
function freePassage(site,x,y,z,length,bearing) {
  const {vertices:v,indices}=build(site)
  const cs=Math.cos(bearing),sn=Math.sin(bearing)
  const coords=i=>{
    const j=indices[i]*VERTEX_STRIDE
    const a=v[j]-x,b=v[j+2]-z
    return [a*cs-b*sn,v[j+1]-y,a*sn+b*cs]
  }
  for(let j=0;j<indices.length;j+=3) {
    const a=coords(j),b=coords(j+1),c=coords(j+2)
    const area=turn(a,b,c)
    if(Math.abs(area)<1e-7) continue
    const p=[0,0]
    const u=turn(p,b,c)/area,w=turn(a,p,c)/area,t=1-u-w
    if(Math.min(u,w,t)<-1e-5) continue
    const distance=u*a[2]+w*b[2]+t*c[2]
    assert.ok(distance<0 || distance>length,site.name+' blocked after '+distance+' m')
  }
}

test('street views stay open through the two gates, three colonnades and church approaches',()=>{
  freePassage(named('david'),-35,1.85,0,70,Math.PI/2)
  freePassage(named('column'),0,1.85,-33,19,0)
  freePassage(named('cardo'),0,1.85,-55,110,0)
  freePassage(named('upper-cardo'),-69*Math.sin(.096),1.85,-69*Math.cos(.096),138,.096)
  freePassage(named('valley'),-29*Math.sin(.187),1.85,-29*Math.cos(.187),58,.187)
  for(const z of [-14,14])
    freePassage(named('valley'),z*Math.sin(.187),1.85,z*Math.cos(.187),21,.187+Math.PI/2)
  freePassage(named('anastasis'),60,2.31,0,25,-Math.PI/2)
  freePassage(named('nea'),-75,2.85,0,48,Math.PI/2)
})
