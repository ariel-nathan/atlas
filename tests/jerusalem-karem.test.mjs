import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {MeshBuilder,VERTEX_STRIDE as stride} from '../src/mesh.ts'
import {earthPosition} from '../src/earth/geodesy.ts'
import {latlon,cross,dot,sub,norm} from '../src/math.ts'
import {decodeElevation} from '../src/jerusalem/elevation.ts'
import {decodePlan} from '../src/jerusalem/map.ts'
import {ORIGIN} from '../src/jerusalem/types.ts'
import district from '../src/jerusalem/districts/karem.ts'

const read=file=>readFileSync(new URL('../'+file,import.meta.url))
const issue=JSON.parse(read('docs/issues/ATLAS-0039.json'))
const survey='public/survey/jerusalem/'
const manifest=JSON.parse(read(survey+'map.json'))
const terrain=decodeElevation(read(survey+'dem.bin').buffer)
const plan=decodePlan(read(survey+'map.bin').buffer)
const up=latlon(ORIGIN.lat,ORIGIN.lon),east=norm(cross([0,1,0],up)),south=cross(east,up)
const origin=earthPosition(ORIGIN.lat,ORIGIN.lon,ORIGIN.height)
const {PI,cos,sin,hypot}=Math
const near=(a,b,t)=>assert.ok(Math.abs(a-b)<t,a+' differs from '+b+' by at least '+t)
const controls=[
  // OSM way, E / S, ground Y, estimated crown, front bearing, pitch, camera lift
  [227990949,-6607.5,1301.9,-119,20.07,358,.38,4.7],
  [227867312,-6427.4,1010.4,-102.1,34.96,291,.39,9],
  [254157058,-6932.9,1389.3,-88,30.55,302,.34,9],
  [254153415,-6946.5,1530.3,-44.6,37.79,270,.49,13]
]
function build(site) {
  const m=new MeshBuilder()
  site.build(m)
  return m.build()
}
function project({lat,lon}) {
  const d=sub(earthPosition(lat,lon,ORIGIN.height),origin)
  return [dot(d,east),dot(d,south)]
}
function center(points) {
  let x=0,z=0,sum=0
  for(let i=0;i<points.length;i++) {
    const [a,b]=points[i],[c,d]=points[(i+1)%points.length]
    const w=a*d-b*c
    x+=(a+c)*w
    z+=(b+d)*w
    sum+=w
  }
  return [x/(3*sum),z/(3*sum)]
}
const sites=district.landmarks.map((site,i)=>{
  const mesh=build(site)
  const [x,z]=project(site)
  const [way,ex,ez,level,tip,bearing,pitch,lift]=controls[i]
  const points=plan.buildings.find(b=>b.id===way).points
  // Approximate bearing is documented to one degree. Recover façade axes
  // from long mapped edges to check the alignment independently.
  const [j,k]=[[2,1],[8,9],[3,4],[0,1]][i]
  const dx=points[k][0]-points[j][0],dz=points[k][1]-points[j][1]
  const dir=bearing*PI/180
  const axis=[-PI+.041,-PI/2-.366,-PI/2-.562,-PI/2+.006][i]
  return {site,mesh,x,z,way,points,ex,ez,level,tip,pitch,lift,axis,dir,dx,dz}
})

test('ATLAS-0039 holds one exclusive December interval and four surveyed anchors',()=>{
  assert.equal(district.id,issue.owner)
  assert.equal(district.issue,issue.id)
  assert.equal(issue.brief,'docs/research/jerusalem-karem.md')
  assert.ok(district.summary.length<=240)
  assert.equal(district.observations.length,3)
  assert.deepEqual(district.landmarks.map(s=>s.id),[
    'ein-karem','st-john-in-the-mountains','church-of-the-visitation','gorny-cathedral'
  ])
  assert.deepEqual([issue.from,issue.until],['2026-12-01','2027-01-01'])
  const active=d=>d>=issue.from&&d<issue.until
  assert.deepEqual(['2026-11-30','2026-12-01','2026-12-31','2027-01-01'].map(active),
    [false,true,true,false])
  assert.equal(manifest.source.timestamp,'2026-12-15T21:21:14Z')
  assert.match(manifest.source.url,/israel-and-palestine-261215\.osm\.pbf$/)
  assert.match(manifest.license,/ODbL/)
  const [west,s,eastEdge,n]=issue.bounds[0]
  for(const {site,x,z,ex,ez,level,points,dir,axis} of sites) {
    assert.ok(site.lon>=west&&site.lon<eastEdge&&site.lat>=s&&site.lat<n)
    const [cx,cz]=center(points)
    near(x,ex,.18)
    near(z,ez,.18)
    near(hypot(x-cx,z-cz),0,.2)
    near(terrain(x,z),level,.12)
    near(sin(dir),sin(axis),.012)
    near(cos(dir),-cos(axis),.012)
    assert.ok(site.note.length>=40&&site.note.length<=195)
  }
  near(hypot(sites[2].x-sites[3].x,sites[2].z-sites[3].z),141.7,.15)
  near(sites[3].level-sites[2].level,43.4,.15)
})

test('wall lengths, orientations and overlapping convent wing match the December map',()=>{
  for(const [i,{dx,dz,axis}] of sites.entries()) {
    near(hypot(dx,dz),[35.9,38.4,17.6,22][i],.16)
    // John’s control is a longitudinal wall. The other three are transverse.
    near(i===1?dx*cos(axis)-dz*sin(axis):dx*sin(axis)+dz*cos(axis),0,.22)
  }
  const mask=[]
  for(const {id,points} of plan.buildings) {
    if(points[0][0]>-6250||points[0][0]<-7150)continue
    const [x,z]=center(points)
    if(sites.some(s=>hypot(x-s.x,z-s.z)<s.site.clear))mask.push(id)
  }
  assert.deepEqual(mask.sort((a,b)=>a-b),[227867312,227990949,254153415,254157058,550508378])
  const wing=plan.buildings.find(b=>b.id===550508378).points
  const measure=(i,j)=>hypot(wing[i][0]-wing[j][0],wing[i][1]-wing[j][1])
  near(measure(0,1),41.5,.12)
  near(measure(1,2),16.4,.12)
  const keep=[253613069,253469106,254156502,254154112]
  for(const [i,{x,z,mesh}] of sites.entries()) {
    const {vertices:v}=mesh
    const pts=plan.buildings.find(b=>b.id===keep[i]).points
    let min=Infinity
    for(let k=0;k<v.length;k+=stride) {
      let inside=false
      for(let n=0;n<pts.length;n++) {
        const [a,b]=pts[n],[c,d]=pts[(n+1)%pts.length]
        const X=x+v[k],Z=z+v[k+2],dx=c-a,dz=d-b
        if((b>Z)!==(d>Z)&&X<a+dx*(Z-b)/dz)inside=!inside
        const t=Math.max(0,Math.min(1,((X-a)*dx+(Z-b)*dz)/(dx*dx+dz*dz)))
        min=Math.min(min,Math.hypot(X-a-t*dx,Z-b-t*dz))
      }
      assert.equal(inside,false)
    }
    assert.ok(min>[1.35,10,4.3,6.8][i])
  }
})

for(const {site,mesh,tip,pitch,lift} of sites) {
  test(site.id+' has a solid skirt, finite outward faces and a clear skyline',()=>{
    const {vertices:v,indices:I}=mesh
    assert.deepEqual(build(site),mesh)
    assert.ok(v.length/stride>20000&&v.length/stride<65536)
    assert.ok(I.length%3===0&&I.length/3<31000)
    assert.ok(v.every(Number.isFinite))
    let lo=Infinity,hi=-Infinity
    const colors=new Set()
    const horizontal=sin(site.yaw),vertical=cos(site.yaw)
    const radius=Math.tan(43*PI/360)
    for(let i=0;i<v.length;i+=stride) {
      const x=v[i],y=v[i+1]-lift,z=v[i+2]
      lo=Math.min(lo,v[i+1])
      hi=Math.max(hi,v[i+1])
      near(hypot(v[i+3],v[i+4],v[i+5]),1,1e-5)
      const rgb=6+i
      colors.add(v[rgb]+256*v[rgb+1]+65536*v[rgb+2])
      // All vertices, including the outer skirt, fit the recommended 4:3 orbit.
      const across=x*vertical-z*horizontal,toward=x*horizontal+z*vertical
      const depth=site.range-toward*cos(pitch)-y*sin(pitch)
      assert.ok(Math.abs(across)<depth*radius*4/3)
      assert.ok(Math.abs(y*cos(pitch)-toward*sin(pitch))<depth*radius)
    }
    assert.ok(lo<-.9&&lo> -1.3)
    near(hi,tip,.021)
    assert.ok(colors.size>60)
    for(let j=0;j<I.length;j+=3) {
      const a=I[j]*stride,b=I[j+1]*stride,c=I[j+2]*stride
      const u=[v[b]-v[a],v[b+1]-v[a+1],v[b+2]-v[a+2]]
      const w=[v[c]-v[a],v[c+1]-v[a+1],v[c+2]-v[a+2]]
      assert.ok(dot(cross(u,w),[v[a+3],v[a+4],v[a+5]])>1e-6)
    }
  })
}

// Orthographic depth at a façade sample. This checks the actual visible
// relief, not just the existence of vertices behind an opaque wall.
function depthProbe({mesh:{vertices:v,indices:I},axis}) {
  const p=[]
  for(let i=0;i<v.length;i+=stride)
    p.push([v[i]*cos(axis)-v[i+2]*sin(axis),v[i+1],v[i]*sin(axis)+v[i+2]*cos(axis)])
  return (X,Y)=>{
    let front=-Infinity
    for(let i=0;i<I.length;i+=3) {
      const [a,b,c]=p[I[i]],[d,e,f]=p[I[i+1]],[g,h,l]=p[I[i+2]]
      const u=d-a,w=e-b,m=g-a,n=h-b,det=u*n-w*m
      if(det<=1e-7)continue
      const s=((X-a)*n-(Y-b)*m)/det,t=(u*(Y-b)-w*(X-a))/det
      if(s>=0&&t>=0&&s+t<=1)front=Math.max(front,c+(f-c)*s+(l-c)*t)
    }
    return front
  }
}

test('three spring outlets project above a continuous basin',()=>{
  const depth=depthProbe(sites[0])
  for(const x of [6.193,8.54,10.887]) {
    near(depth(x,1.051),6.35,.061)
    near(depth(x+.338,1.051),5.71,.055)
    near(depth(x,.683),7.087,.046)
  }
  near(depth(8.54,.55),10.358,.032)
})

test('the clock, west portal and three clear portico bays face their courts',()=>{
  const church=depthProbe(sites[1])
  near(church(-15.965,3.251),27.663,.083)
  near(church(-5.616,19.351),25.258,.114)
  const visit=depthProbe(sites[2])
  for(const x of [-8.424,-3.196,2.032]) {
    near(visit(x,3.103),13.737,.18)
    near(visit(x,6.383),17.464,.06)
  }
  near(visit(-3.196,13.163),17.251,.09)
})

test('five separate roofs rise over four glazed drums and one bell chamber',()=>{
  const {mesh:{vertices:v},axis}=sites[3]
  const centers=[[0,0],[1,1],[1,-1],[-1,1],[-1,-1]]
  for(const [a,b] of centers) {
    let peak=0,glazing=0,bells=0
    for(let j=0;j<v.length;j+=stride) {
      const x=v[j]*cos(axis)-v[j+2]*sin(axis)-7.767*a
      const z=v[j]*sin(axis)+v[j+2]*cos(axis)-9.694*b
      if(hypot(x,z)>(a===0?5.411:2.679))continue
      peak=Math.max(peak,v[j+1])
      if(v[j+1]<13.7)continue
      const rgb=(Math.round(v[j+6]*255)<<16)|(Math.round(v[j+7]*255)<<8)|Math.round(v[j+8]*255)
      if(rgb===0x405660)glazing++
      if(rgb===0x82714a)bells++
    }
    near(peak,a===0?37.79:25.97,.13)
    if(a===1&&b===-1) {
      assert.equal(glazing,0)
      assert.ok(bells>100)
    } else {
      assert.ok(glazing>100)
      assert.equal(bells,0)
    }
  }
})
