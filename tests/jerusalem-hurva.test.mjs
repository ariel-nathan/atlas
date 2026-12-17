import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {MeshBuilder, VERTEX_STRIDE as stride} from '../src/mesh.ts'
import {earthPosition} from '../src/earth/geodesy.ts'
import {cross,dot,latlon,norm,sub} from '../src/math.ts'
import {ORIGIN} from '../src/jerusalem/types.ts'
import district,{plaza,plazaAltitude,plazaRise} from '../src/jerusalem/districts/hurva.ts'

const claim=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0004.json',import.meta.url),'utf8'))
const [hurva,cardo,wall]=district.landmarks
const near=(a,b,d=1e-4) => assert.ok(Math.abs(a-b)<d, `${a} differs from ${b}`)
function build(site) {
  const m=new MeshBuilder()
  site.build(m)
  return m.build()
}

// Return coordinates in the principal axes of the building or street.
function local(site,yaw) {
  const {vertices:v,indices}=build(site)
  const vertices=[]
  for (let i=0;i<v.length;i+=stride) {
    vertices.push({
      x:v[i]*Math.cos(yaw)-v[i+2]*Math.sin(yaw),
      y:v[i+1],z:v[i]*Math.sin(yaw)+v[i+2]*Math.cos(yaw),
      ny:v[i+4],color:Math.round(255*v[i+6])*65536+Math.round(255*v[i+7])*256+Math.round(255*v[i+8])
    })
  }
  return {vertices,indices}
}

test('December controls put the open Cardo southwest of the Hurva dome inside the claim',()=>{
  assert.equal(district.id,claim.owner)
  assert.equal(district.issue,claim.id)
  assert.equal(district.landmarks.length,3)
  assert.equal(claim.from,'2026-12-01')
  assert.equal(claim.until,'2027-01-01')
  assert.ok(district.summary.length<=240)
  assert.equal(district.observations.length,3)
  assert.ok(district.observations.every(line=>line.length<100))
  assert.equal(new Set(district.landmarks.map(s=>s.id)).size,3)
  for (const s of district.landmarks) {
    assert.ok(claim.bounds.some(([w,a,e,b])=>w<=s.lon && s.lon<e && a<=s.lat && s.lat<b))
    assert.ok(s.note && s.clear>0 && s.range>s.clear && Number.isFinite(s.yaw))
  }
  near(hurva.lon,35.2313767,.00001)
  near(hurva.lat,31.77532056,.00001)
  near((hurva.lon-cardo.lon)*94720,45.22,.18)
  near((hurva.lat-cardo.lat)*110880,32.37,.18)
})

for (const site of district.landmarks) {
  test(site.name+' has bounded repeatable geometry and preserves the caller’s transform',()=>{
    const mesh=build(site), count=mesh.vertices.length/stride
    assert.ok(count>4000 && count<=45000)
    assert.deepEqual(mesh,build(site))
    const m=new MeshBuilder()
    m.push(35,4,192)
    site.build(m)
    m.pop()
    m.tri([0,0,0],[1,0,0],[0,1,0],0xffffff)
    const {vertices:v,indices:ix}=m.build()
    assert.equal(v.length,(count+3)*stride)
    assert.deepEqual([...v.slice(count*stride,count*stride+3)],[0,0,0])
    assert.equal(ix.length%3,0)
    let low=Infinity
    for (let i=0;i<count*stride;i+=stride) {
      for (let j=0;j<3;j++) {
        near(v[i+j],mesh.vertices[i+j]+[35,4,192][j])
        assert.ok(v[i+6+j]>=0 && v[i+6+j]<=1)
      }
      near(Math.hypot(v[i+3],v[i+4],v[i+5]),1)
      low=Math.min(low,mesh.vertices[i+1])
    }
    assert.ok(low<0 && low> -1.5)
    // Test after Float32 translation. Fine radial tips can collapse even when
    // the original double-precision triangles had nonzero area.
    for (let i=0;i<ix.length-3;i+=3) {
      const a=ix[i]*stride,b=ix[i+1]*stride,c=ix[i+2]*stride
      assert.ok(Math.max(a,b,c)<count*stride)
      const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
      const u=v[c]-v[a],w=v[c+1]-v[a+1],t=v[c+2]-v[a+2]
      const area=(y*t-z*w)*v[a+3]+(z*u-x*t)*v[a+4]+(x*w-y*u)*v[a+5]
      assert.ok(area>1e-7,`collapsed or reversed triangle ${i/3}`)
    }
  })
}

test('the spherical cap rises over twelve recessed lights and the high iron balcony',()=>{
  const {vertices:p}=local(hurva,-.018)
  const floor=.33
  near(Math.max(...p.map(v=>v.y))-floor,24.45)
  const cap=p.filter(v=>v.y>floor+18.45)
  const R=(7.87**2+6.05**2)/(2*6.05)
  for (const {x,y,z} of cap) near(Math.hypot(x,y-floor-24.45+R,z),R)
  const balcony=p.filter(v=>Math.abs(v.y-floor-15.2)<.001 && Math.abs(Math.hypot(v.x,v.z)-9.13)<.001)
  assert.ok(balcony.length>=48)
  const glass=p.filter(v=>v.color===0x344457 && v.y>floor+15.5 && v.y<floor+17.9)
  const bays=new Set(glass.map(({x,z})=>(Math.round(Math.atan2(x,z)*6/Math.PI)+12)%12))
  assert.equal(bays.size,12)
  for (const {x,z} of glass) assert.ok(Math.hypot(x,z)<7.91)
})

// Orthographic sample from the south. A drum or backing wall projecting over
// one of the glass panes would still pass a simple vertex-count assertion.
function visibleDepth({vertices:p,indices},x,y,observer=Infinity) {
  let depth=-Infinity
  for (let j=0;j<indices.length;j+=3) {
    const a=p[indices[j]],b=p[indices[j+1]],c=p[indices[j+2]]
    const i=b.x-a.x, k=b.y-a.y, u=c.x-a.x, v=c.y-a.y, d=i*v-k*u
    if (Math.abs(d)<1e-7) continue
    const s=((x-a.x)*v-(y-a.y)*u)/d, t=((y-a.y)*i-(x-a.x)*k)/d
    const z=(1-s-t)*a.z+s*b.z+t*c.z
    if (s>=0 && t>=0 && s+t<=1 && z<observer) depth=Math.max(depth,z)
  }
  return depth
}

test('the double course of south windows has clear reveals behind the limestone',()=>{
  const mesh=local(hurva,-.018)
  for (const y of [4.42,8.99]) {
    for (const x of [-3.89,0,3.89]) near(visibleDepth(mesh,x+.09,y),8.17,.003)
    near(visibleDepth(mesh,2.25,y),8.41,.015)
  }
})

test('the open southern exposure has five full capitals on the raised western kerb',()=>{
  const {vertices:p}=local(cardo,-.07)
  const capitals=p.filter(v=>v.ny>.99 && Math.abs(v.y-.259-5.06)<.001)
  assert.equal(capitals.length,20)
  for (let j=-2;j<=2;j++) {
    const top=capitals.filter(v=>Math.abs(v.z-j*3.15)<.5)
    assert.equal(top.length,4)
    near(top.reduce((s,v)=>s+v.x,0)/4,.22)
    near(top.reduce((s,v)=>s+v.z,0)/4,j*3.15)
  }
  assert.ok(p.some(v=>v.x< -5 && v.y>6 && v.y<6.4))
  assert.ok(p.some(v=>v.x>4 && v.y>0 && v.y<.13))
})

// Reproject the two mapped endpoints independently of the mesh controls.
function tangent(lon,lat) {
  const u=latlon(ORIGIN.lat,ORIGIN.lon), e=norm(cross([0,1,0],u))
  const d=sub(earthPosition(lat,lon,728),earthPosition(ORIGIN.lat,ORIGIN.lon,ORIGIN.height))
  return [dot(d,e),dot(d,cross(e,u))]
}
const north=tangent(35.2343641,31.776946), south=tangent(35.2344719,31.7764203)
const yaw=Math.atan2(south[0]-north[0],south[1]-north[1])
const midpoint=north.map((n,i)=>(n+south[i])/2)
const at=(s,w)=>[
  midpoint[0]+s*Math.sin(yaw)-w*Math.cos(yaw),
  midpoint[1]+s*Math.cos(yaw)+w*Math.sin(yaw)
]

test('plaza perimeter, western-wall target and WGS 84 control line agree',()=>{
  assert.equal(wall.id,'western-wall')
  assert.equal(plazaAltitude,728)
  for (const [source,target] of [[north,plaza[0]],[south,plaza.at(-1)],[at(0,16),tangent(wall.lon,wall.lat)]]) {
    near(source[0],target[0],.002)
    near(source[1],target[1],.002)
  }
  const {vertices:v}=build(wall), [x,z]=tangent(wall.lon,wall.lat)
  let area=0
  for (let j=0;j<plaza.length;j++) {
    const [u,w]=plaza[j], [a,b]=plaza[(j+1)%plaza.length]
    area+=(u*b-w*a)/2
    // Polygon corners must also be real pavement or skirt vertices.
    let found=false
    for (let i=0;i<v.length;i+=stride) {
      if (Math.hypot(v[i]+x-u,v[i+2]+z-w)<.002 && v[i+1]<=3.11) {
        found=true
        break
      }
    }
    assert.ok(found,'paving does not reach corner '+j)
  }
  near(Math.abs(area),5342,2)
})

test('the 19 m masonry front has seven large, four plain and seventeen smaller courses',()=>{
  const mesh=local(wall,yaw-Math.PI/2)
  const peak=Math.max(...mesh.vertices.map(p=>p.y))
  near(peak-plazaRise(...midpoint),19)
  // Rearward core seams at the two end faces provide the course boundaries.
  const rows=new Set(mesh.vertices.filter(v=>Math.abs(v.x-29.59275)<.001 &&
    v.z< -18 && v.y>0).map(v=>+v.y.toFixed(4)))
  const levels=[.05,...[...rows].sort((a,b)=>a-b)]
  assert.equal(rows.size,28)
  for (let i=0;i<28;i++) {
    const height=levels[i+1]-levels[i]
    assert.ok(i<11 ? height>.8 && height<1.4 : height>.29 && height<.42)
    const h=(levels[i]+levels[i+1])/2
    // Observe from the lower plaza so the upper pavement cannot obscure the base.
    for (const s of [-28.5,-7.2,1.72,28.5]) {
      near(visibleDepth(mesh,s,h,0),-16,.57)
    }
  }
  // The drafted lower courses have real relief. The small upper facing is flat.
  const relief=i=>{
    const y=(levels[i]+levels[i+1])/2
    const d=Array.from({length:33},(_,j)=>visibleDepth(mesh,-15+j*.2,y,0))
    return Math.max(...d)-Math.min(...d)
  }
  assert.ok(relief(0)>.05 && relief(6)>.05 && relief(11)<.03)
})

test('camera surface follows the lower apron, all treads and the sloping upper pavement',()=>{
  const {vertices:v,indices}=local(wall,yaw-Math.PI/2)
  const plan={vertices:v.map(({x,y,z})=>({x,y:z+16,z:y})),indices}
  const distances=[2.43,18.2,27.8,...Array.from({length:10},(_,i)=>28.26+i*.6),34.25,42.83,60.7,80.35,85.15]
  const elevations=distances.map(w=>plazaRise(...at(0,w)))
  near(elevations[0],.05)
  for (let i=3;i<13;i++) near(elevations[i]-elevations[i-1],.15)
  near(elevations[13],1.70,.01)
  near(elevations.at(-1),3.1,.015)
  for (const s of [-12.29,-1.1,16.44]) for (const w of distances) {
    const seat=w>84 && Math.abs(s)>10
    // A sample on a recessed joint can be 17 mm below the walking surface.
    near(visibleDepth(plan,s,w),plazaRise(...at(s,w))+(seat ? .74 : 0),.02)
  }
})
