import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshBuilder,VERTEX_STRIDE as stride} from '../src/mesh.ts'
import {ll} from '../src/jerusalem/period.ts'
import city from '../src/jerusalem/periods/constantine.ts'
import {valley,angle as axis} from '../src/jerusalem/periods/constantine/control.ts'

const claim=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0027.json',import.meta.url),'utf8'))
const position=l=>ll(l.lon,l.lat)
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const route=name=>city.routes.find(r=>r.name===name)
const site=id=>city.landmarks.find(l=>l.id==='constantine-'+id)
const developed=city.zones.filter(q=>['dense','residential','suburb','ruin','village'].includes(q.use))
const edges=poly=>poly.map((p,i)=>[p,poly[(i+1)%poly.length]])
const side=([x,z],[a,b],[c,d])=>(a-x)*(d-z)-(b-z)*(c-x)
function inside(pt,poly) {
  let count=0
  for(const [a,b] of edges(poly)){
    if(Math.abs(side(a,b,pt))<1e-7&&distance(a,pt)+distance(pt,b)<distance(a,b)+1e-7)return false
    if((a[1]>pt[1])!==(b[1]>pt[1])&&side(a,b,pt)*(b[1]-a[1])>0)count++
  }
  return count%2===1
}
function crosses(u,v){
  for(const [a,b] of edges(u))for(const [c,d] of edges(v))
    if(side(a,b,c)*side(a,b,d)<-1e-5 && side(c,d,a)*side(c,d,b)<-1e-5)return true
  return false
}
function overlap(u,v){
  const probe=(a,b)=>edges(a).some(([p,q])=>inside(p,b)||inside([(p[0]+q[0])/2,(p[1]+q[1])/2],b))
  return crosses(u,v)||probe(u,v)||probe(v,u)||u.every(p=>v.some(q=>distance(p,q)<1e-6))
}
function mesh(l) {
  const m=new MeshBuilder()
  l.build(m)
  assert.equal(m.material,0)
  assert.throws(()=>m.pop(),RangeError)
  return m.build()
}

test('The changing fourth-century city fits the assigned year and geographic box',()=>{
  assert.deepEqual([city.id,city.issue,city.year,city.style],[claim.owner,claim.id,350,'roman'])
  assert.deepEqual([claim.from,claim.until],['0350-01-01','0351-01-01'])
  assert.equal(city.changes.length,3)
  assert.ok(city.name.length<=30)
  assert.equal(city.landmarks.length,27)
  assert.equal(new Set(city.landmarks.map(l=>l.id)).size,27)
  assert.equal(city.routes.filter(q=>q.kind==='rail').length,0)
  const [[west,south,east,north]]=claim.bounds
  const lo=ll(west,north),hi=ll(east,south)
  const bounded=([x,z])=>x>=lo[0]&&x<hi[0]&&z>lo[1]&&z<=hi[1]&&Math.hypot(x,z)<8000
  for(const q of [...city.routes,...city.zones]) {
    assert.ok(q.points.every(bounded),q.name)
    assert.ok(q.points.every((p,i)=>!i||distance(p,q.points[i-1])>.15),q.name)
    if(q.kind)assert.ok(q.width>0&&q.width<=24&&q.points.length>=2,q.name)
  }
  for(const l of city.landmarks){
    const p=position(l)
    assert.ok(l.id.startsWith('constantine-')&&l.note.length>40&&bounded(p),l.name)
    assert.equal(city.pads.filter(b=>inside(p,b.outline)).length,1,l.name)
    assert.ok(l.clear>0&&l.clear<l.range,l.name)
    const {vertices:v}=mesh(l)
    for(let j=0;j<v.length;j+=stride)assert.ok(bounded([v[j]+p[0],v[j+2]+p[1]]),l.name)
  }
})

test('Districts, courts and grades have simple boundaries and independent ground',()=>{
  for(const q of city.zones) {
    assert.ok(q.points.length>=3&&distance(q.points[0],q.points.at(-1))>.1,q.name)
    assert.ok(!crosses(q.points,q.points),q.name)
    assert.ok(Math.abs(edges(q.points).reduce((a,[p,t])=>a+side([0,0],p,t),0))>75,q.name)
  }
  for(const [idx,q] of developed.entries()){
    assert.ok(q.density>0&&q.density<=1&&q.floors>=1,q.name)
    for(const b of developed.slice(idx+1))assert.ok(!overlap(q.points,b.points),q.name+' / '+b.name)
  }
  for(const [index,p] of city.pads.entries()){
    assert.ok(p.altitude>600&&p.altitude<850)
    for(const [j,q] of city.pads.entries())if(j>index)
      assert.ok(!overlap(p.outline,q.outline),'pads '+index+' and '+j)
  }
})

test('Church forecourts, new valley housing and Roman street alignments coexist',()=>{
  const a=route('Western Cardo'),b=route('Eastern Cardo')
  assert.ok(a.points.every(p=>p[1]<=57))
  assert.ok(distance(a.points.at(-1),position(site('crossing')))<.02)
  assert.ok(distance(b.points[0],a.points[0])<23)
  assert.ok(b.width===24&&b.points.some(p=>distance(p,valley(0,57))<.01))
  assert.ok(route('Decumanus').points.some(p=>distance(p,position(site('crossing')))<.02))
  assert.equal(city.routes.filter(r=>r.kind==='street'&&r.points.some(p=>Math.hypot(...p)>6000)).length,6)
  assert.ok(city.routes.filter(r=>r.kind==='wall').every(r=>r.points.every(([x])=>x<0)))
  assert.ok(!developed.some(q=>inside([417,-111],q.points)))
  assert.ok(developed.some(q=>q.use==='ruin'&&inside([-218,-4341],q.points)))
  assert.ok(developed.some(q=>q.use==='residential'&&inside([391,261],q.points)))
  assert.ok(position(site('sepulchre'))[1]<position(site('forum'))[1])
  assert.match(site('summit').note,/contested/)
  assert.match(site('sepulchre').note,/five aisles/)
  const pad=id=>city.pads.find(p=>inside(position(site(id)),p.outline))
  assert.equal(pad('platform'),pad('summit'))
  assert.equal(pad('sepulchre'),pad('tomb'))
  assert.equal(pad('siloam').altitude,634.25)
  assert.equal(pad('hollow').altitude,630.25)
  assert.equal(route('Street below the great house').width,8)
  assert.match(site('bethesda').note,/fallen/)
  assert.match(site('tomb').note,/open court/)
  assert.equal(pad('lower').altitude,pad('bridge').altitude)
  assert.equal(pad('platform').altitude-pad('bridge').altitude,8.5)
})

test('All meshes are reproducible, bounded and non-degenerate, with correct winding',()=>{
  let total=0
  for(const l of city.landmarks){
    const data=mesh(l)
    assert.deepEqual(mesh(l),data)
    const {vertices:v,indices:k}=data,n=v.length/stride
    total+=n
    assert.ok(n>2000&&n<50000,l.name)
    assert.ok(v.every(Number.isFinite)&&k.every(i=>i<n)&&k.length%3===0,l.name)
    let low=Infinity,high=-Infinity,stone=false
    for(let i=0;i<v.length;i+=stride) {
      low=Math.min(v[i+1],low)
      high=Math.max(v[i+1],high)
      stone ||= v[i+9]===14
      assert.ok(Math.abs(Math.hypot(v[i+3],v[i+4],v[i+5])-1)<1e-5,l.name)
    }
    assert.ok(low<0&&high>1.2&&stone,l.name)
    for(let i=0;i<k.length;i+=3){
      const a=k[i]*stride,b=k[i+1]*stride,d=k[i+2]*stride
      const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
      const u=v[d]-v[a],w=v[d+1]-v[a+1],t=v[d+2]-v[a+2]
      const area=(y*t-z*w)*v[a+3]+(z*u-x*t)*v[a+4]+(x*w-y*u)*v[a+5]
      assert.ok(area>1e-6,l.name+' triangle '+i/3+' area '+area)
    }
  }
  assert.ok(total<300000,total+' vertices')
})

test('All viewpoints fit a 43 degree camera at the shared survey angle',()=>{
  const scale=Math.tan(43*Math.PI/360)
  for(const l of city.landmarks)for(const [pitch,lift] of [[.55,0],[.56,Math.min(l.range*.082,11)]]){
    const tilt=Math.cos(pitch),rise=Math.sin(pitch)
    const {vertices:v}=mesh(l)
    const s=Math.sin(l.yaw),c=Math.cos(l.yaw)
    let occupancy=0
    for(let i=0;i<v.length;i+=stride){
      const z=s*v[i]+c*v[i+2],x=c*v[i]-s*v[i+2]
      const h=v[i+1]-lift,halfHeight=(l.range-z*tilt-h*rise)*scale
      const frac=Math.max(Math.abs(h*tilt-z*rise),Math.abs(x)*.75)/halfHeight
      occupancy=Math.max(occupancy,frac)
    }
    assert.ok(occupancy<1&&occupancy>.45,l.name+' occupies '+occupancy)
  }
})


test('Open passages at eye level, with distinct roads below and over the arch',()=>{
  // Project each triangle onto a plane normal to the sight line. Intersect
  // it at the camera height and reject hits beyond either end of the ray.
  function blocked(id,x,y,z,span,yaw=0) {
    const {vertices:v,indices:k}=mesh(site(id))
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const local=i=>[v[i*stride]*c-v[i*stride+2]*s-x,v[i*stride+1]-y,
      v[i*stride]*s+v[i*stride+2]*c-z]
    for(let j=0;j<k.length;j+=3){
      const a=local(k[j]),b=local(k[j+1]),d=local(k[j+2])
      const area=side(a,b,d)
      if(Math.abs(area)<1e-8)continue
      const u=side([0,0],b,d)/area,w=side([0,0],d,a)/area,t=1-u-w
      if(Math.min(u,w,t)<-1e-7)continue
      if(Math.abs(a[2]*u+b[2]*w+d[2]*t)<=span/2)return true
    }
    return false
  }
  // Look in from the high street, across the forecourt and into all
  // three aligned passages. The colonnade leaves an east-facing bay.
  for(const z of [0,-10.29,10.29]) {
    assert.ok(!blocked('sepulchre',z,2.29,42,34,Math.PI/2))
  }
  assert.ok(!blocked('sepulchre',0,2.29,29,57,Math.PI/2))
  assert.ok(blocked('sepulchre',0,2.29,-13,8,Math.PI/2))
  assert.ok(!blocked('tomb',0,2.23,8,10,Math.PI/2))
  assert.ok(blocked('tomb',0,2.23,0,6,Math.PI/2))
  for(const x of [0,-9.725,9.725])assert.ok(!blocked('north',x,1.82,-27,20))
  assert.ok(blocked('north',0,1.82,2,13))
  assert.ok(!blocked('bridge',-42,1.9,0,22,axis))
  assert.ok(blocked('bridge',-42,8.3,0,22,axis))
  assert.ok(!blocked('bridge',0,10.3,-3,115,axis+Math.PI/2))
  assert.ok(!blocked('lower',0,1.9,0,74,axis))
  assert.ok(!blocked('upper',0,1.9,0,74,.093))
  assert.ok(!blocked('forum',68,1.9,0,86))
  assert.ok(!blocked('forum',0,1.9,46,35,Math.PI/2))
  assert.ok(!blocked('west',16,1.9,0,52,Math.PI/2))
  assert.ok(!blocked('mansion',-8.75,5.63,15,15,.08))
  assert.ok(!blocked('east',0,1.9,0,23,.149-Math.PI/2))
  assert.ok(!blocked('court',0,1.9,0,55,.159-Math.PI/2))
})

test('The open shrine, stair fronts, elevations and water levels distinguish 350',()=>{
  const bounds=(id,material)=>{
    const {vertices:v}=mesh(site(id))
    const xyz=[[],[],[]]
    for(let i=0;i<v.length;i+=stride){
      if(material!==undefined&&v[i+9]!==material)continue
      xyz.forEach((a,j)=>a.push(v[i+j]))
    }
    return xyz.map(a=>[Math.min(...a),Math.max(...a)])
  }
  const height=id=>bounds(id)[1][1]
  assert.ok(height('tomb')<8)
  assert.ok(height('sepulchre')>26&&height('sepulchre')<27)
  assert.ok(height('eleona')>18&&height('eleona')<21)
  assert.ok(height('sion')<13)
  assert.ok(height('platform')<3&&height('summit')<5)
  assert.ok(height('absalom')>19&&height('absalom')<21)
  assert.ok(height('kings')>8.5&&height('kings')<10)
  assert.ok(height('mansion')>10&&height('mansion')<13)
  assert.ok(distance(position(site('tomb')),[-129,-161])<.1)
  assert.ok(distance(position(site('eleona')),[1294,-123])<.1)
  assert.ok(distance(position(site('bethany')),[2358,592])<2)
  const [bathX,bathY,bathZ]=bounds('baths',15)
  assert.deepEqual(bathX,[-6,6])
  assert.deepEqual(bathZ,[-4.5,4.5])
  assert.ok(bathY[0]>.65&&bathY[1]<.9)
  assert.ok(Math.abs(bounds('siloam',15)[1][0]+634.25-634.4)<.001)
  const [x,,z]=bounds('bethesda',15)
  assert.ok(x[1]-x[0]>53&&z[1]-z[0]>93)
})
