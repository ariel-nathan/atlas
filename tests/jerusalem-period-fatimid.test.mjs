import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {MeshBuilder,VERTEX_STRIDE as stride} from '../src/mesh.ts'
import {ll} from '../src/jerusalem/period.ts'
import p from '../src/jerusalem/periods/fatimid.ts'
import {ascents} from '../src/jerusalem/periods/fatimid/courts.ts'
import {azimuth,byTomb,court,deck,shift,upper} from '../src/jerusalem/periods/fatimid/controls.ts'

const issue=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0028.json',import.meta.url)))
const [[west,south,east,north]]=issue.bounds
const [xmin,zmin]=ll(west,north),[xmax,zmax]=ll(east,south)
function inBounds([x,z]) {return x>=xmin&&x<xmax&&z>zmin&&z<=zmax}
function centre(s) {return ll(s.lon,s.lat)}
function site(key) {return p.landmarks.find(s=>s.id==='fatimid-'+key)}
function route(name) {return p.routes.find(r=>r.name===name)}
function zone(name) {return p.zones.find(s=>s.name===name)}
function near(a,b,r=.02) {return Math.hypot(a[0]-b[0],a[1]-b[1])<r}
function edges(q) {return q.map((a,i)=>[a,q[(i+1)%q.length]])}
function orient([a,b],[c,d],[x,z]) {return (c-a)*(z-b)-(d-b)*(x-a)}
function cross([a,b],[c,d]) {
  return orient(a,b,c)*orient(a,b,d)<-1e-7&&orient(c,d,a)*orient(c,d,b)<-1e-7
}
function inside([x,z],q) {
  let hit=false
  for(let i=0,j=q.length-1;i<q.length;j=i++) {
    const [a,b]=q[i],[c,d]=q[j]
    if(Math.abs(orient(q[i],q[j],[x,z]))<1e-7&&(a-x)*(c-x)<=1e-7&&(b-z)*(d-z)<=1e-7)return false
    if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))hit=!hit
  }
  return hit
}
function overlap(q,t) {
  return q.some(a=>inside(a,t))||t.some(a=>inside(a,q))||edges(q).some(e=>edges(t).some(f=>cross(e,f)))
}

// Full draped widths with the same end overlaps as streets.ts. A separate
// margin can be included for coping and registration uncertainty.
function strips(r,margin=0) {
  return r.points.slice(1).map(([u,v],i)=>{
    const [x,z]=r.points[i],len=Math.hypot(u-x,v-z)
    const dx=(u-x)/len,dz=(v-z)/len
    const cap=(r.kind==='wall'?.038:Math.min(.4,r.width*.09))+margin
    const w=r.width/2+(r.kind==='wall'?.035:0)+margin
    const at=(a,b)=>[x+dx*a+dz*b,z+dz*a-dx*b]
    const points=[at(-cap,-w),at(len+cap,-w),at(len+cap,w),at(-cap,w)]
    return {name:r.name,points,edges:edges(points),
      left:Math.min(...points.map(q=>q[0])),right:Math.max(...points.map(q=>q[0])),
      top:Math.min(...points.map(q=>q[1])),bottom:Math.max(...points.map(q=>q[1]))}
  })
}
const models=p.landmarks.map(s=>{
  const m=new MeshBuilder()
  m.material=9
  s.build(m)
  assert.equal(m.material,9,s.id)
  const data=m.build()
  m.box(0,0,0,1,1,1,0)
  const v=m.build().vertices
  assert.equal(v[data.vertices.length],-.5,s.id)
  assert.equal(v[data.vertices.length+1],-.5,s.id)
  assert.equal(v[data.vertices.length+2],.5,s.id)
  return {...data,id:s.id,centre:centre(s)}
})

test('1055 uses its accepted one-year scope and unique place names',()=>{
  assert.deepEqual([p.id,p.issue,p.year,p.style],[issue.owner,issue.id,1055,'umayyad'])
  assert.deepEqual([issue.from,issue.until],['1055-01-01','1056-01-01'])
  assert.equal(p.changes.length,3)
  assert.ok(p.name.length<=30)
  for(const [list,field] of [[p.landmarks,'id'],[p.zones,'name'],[p.routes,'name']]) {
    assert.equal(new Set(list.map(x=>x[field])).size,list.length)
  }
  for(const s of p.landmarks) {
    assert.ok(s.id.startsWith('fatimid-')&&inBounds(centre(s))&&s.note&&s.range>s.clear&&s.clear>0&&Number.isFinite(s.yaw),s.id)
  }
  for(const r of p.routes) {
    assert.ok(r.points.length>=2&&r.points.every(inBounds)&&r.width>0,r.name)
    if(r.kind==='wall')assert.ok(r.height>0)
    for(let i=1;i<r.points.length;i++)assert.ok(!near(r.points[i],r.points[i-1]),r.name)
  }
})

test('simple land polygons, disjoint developed areas and disjoint graded interiors',()=>{
  const pads=p.pads.map(a=>({points:a.outline,name:'pad at '+a.altitude}))
  const errors=[]
  for(const {name,points} of [...p.zones,...pads]) {
    assert.ok(points.length>=3&&points.every(inBounds),name)
    const e=edges(points)
    for(const [a,b] of e) {
      assert.ok(!near(a,b))
      if(e.some(q=>cross(q,[a,b])))errors.push('self-crossing '+name)
    }
  }
  for(const group of [pads,p.zones.filter(z=>z.density)]) {
    group.forEach(({points,name},i)=>{
      for(const other of group.slice(i+1))if(overlap(points,other.points))errors.push(name+' / '+other.name)
    })
  }
  assert.deepEqual(errors,[])
})

test('every street, wall and path leaves the shore and the lower hollow clear',()=>{
  const pools=p.zones.filter(q=>q.use==='water')
  assert.equal(pools.length,3)
  assert.ok(inside([339,685],zone('Upper pool at Siloam').points))
  assert.ok(!inside([380,741],zone('Upper pool at Siloam').points))
  assert.ok(inside([-982,-110],zone('Mamilla seasonal water').points))
  const b=zone('Mamilla basin').points
  assert.deepEqual([b[1][0]-b[0][0],b[3][1]-b[0][1],b[2][1]-b[1][1]],[96,61,66])
  assert.equal((b[2][1]+b[1][1]-b[0][1]-b[3][1])/2,7)
  const at=q=>p.pads.find(a=>inside(q,a.outline))?.altitude
  assert.ok(at([-982,-110])>at([-190,-23]))
  const obstacles=[...pools,zone('Lower Siloam hollow'),zone('Pool north of the sanctuary'),zone('Court and terraces')]
  const conflicts=[]
  for(const r of p.routes)for(const {points} of strips(r,.5))for(const obstacle of obstacles) {
    if(obstacle.name==='Court and terraces'&&r.kind==='wall')continue
    if(overlap(points,obstacle.points))conflicts.push(r.name+' / '+obstacle.name)
  }
  assert.deepEqual(conflicts,[])
})

test('paving meets the parvis and the two sanctuary approaches without crossing the circuit',()=>{
  assert.ok(near(route('To the parvis').points.at(-1),byTomb(24.8,40.41)))
  assert.ok(near(route('To the western sanctuary entrance').points.at(-1),court(-106.8,65)))
  assert.ok(near(route('Spring courtyard').points.at(-1),shift(centre(site('siloam')),.22,10.1,0)))
  const walls=p.routes.filter(q=>q.kind==='wall').flatMap(q=>strips(q))
  const conflicts=[]
  for(const q of p.routes.filter(q=>q.kind!=='wall'))for(const a of strips(q)) {
    for(const b of walls)if(overlap(a.points,b.points))conflicts.push(q.name+' / '+b.name)
  }
  assert.deepEqual(conflicts,[])
  assert.ok(walls.every(b=>b.bottom<456))
  for(const key of ['sion','siloam'])assert.ok(centre(site(key))[1]>500)
})

// Horizontal sections around knee and head height include columns, projecting
// shopfronts and arch jambs while allowing an unobstructed passage below a roof.
test('the entire paved width clears the raised parts of every landmark',()=>{
  const cuts=p.routes.filter(r=>r.kind!=='wall').flatMap(r=>strips(r,.08))
  const hits=new Map()
  for(const {vertices:v,indices:f,centre:[x,z],id} of models) {
    for(let i=0;i<f.length;i+=3) {
      const a=f[i]*stride,b=f[i+1]*stride,c=f[i+2]*stride
      const low=Math.min(v[a+1],v[b+1],v[c+1]),high=Math.max(v[a+1],v[b+1],v[c+1])
      if(low>1.63||high<.54)continue
      for(const h of [.54,1.63]) {
        if(h<low||h>high)continue
        const cut=[]
        for(const [j,k] of [[a,b],[b,c],[c,a]]) {
          if((v[j+1]>h)===(v[k+1]>h))continue
          const t=(h-v[j+1])/(v[k+1]-v[j+1])
          cut.push([x+v[j]+(v[k]-v[j])*t,z+v[j+2]+(v[k+2]-v[j+2])*t])
        }
        if(cut.length!==2)continue
        const [[x1,z1],[x2,z2]]=cut
        for(const strip of cuts) {
          if(strip.left>Math.max(x1,x2)||strip.right<Math.min(x1,x2)||
             strip.top>Math.max(z1,z2)||strip.bottom<Math.min(z1,z2))continue
          if(cut.some(pt=>inside(pt,strip.points))||strip.edges.some(e=>cross(e,cut))) {
            hits.set(strip.name+' / '+id,[Math.round(x1),Math.round(z1)])
          }
        }
      }
    }
  }
  assert.deepEqual([...hits],[])
})

test('the registered controls agree with the later measured plans',()=>{
  for(const [id,x,z,tolerance] of [['rock',407,-113,.1],['aqsa',438,90,1],['portal',314,-35,3],
    ['sepulchre',-137,-166,1],['john',-127,-4,1],['absalom',741,-24,1],['tombs',752,44,1],
    ['north-gate',-53,-516,1],['cross',-2156,547,1]]) {
    assert.ok(near(centre(site(id)),[x,z],tolerance),id)
  }
  const grade=key=>p.pads.find(a=>inside(centre(site(key)),a.outline))?.altitude
  for(const id of ['rock','portal','aqsa','mercy'])assert.equal(grade(id),739)
  assert.ok(grade('courts')<grade('rock'))
  assert.deepEqual(ascents.map(row=>row.length),[1,1,2,2])
  assert.equal(ascents.flat().filter(x=>x[3]).length,1)
  assert.ok(ascents[0][0][1]>Math.max(...ascents.slice(1).flat().map(x=>x[1])))
  for(const q of [[0,0],[37.47,0],[-37,-31],[-37,-20]])assert.ok(inside(q,deck))
  const nave=models.find(m=>m.id==='fatimid-aqsa').vertices
  const e=[],n=[]
  for(let j=0;j<nave.length;j+=stride) {
    const [x,z]=shift([0,0],-azimuth,nave[j],nave[j+2])
    e.push(x)
    n.push(z)
  }
  const width=Math.max(...e)-Math.min(...e),length=Math.max(...n)-Math.min(...n)
  assert.ok(width>=52&&width<55&&length>=73&&length<76)
})

test('the western monastery aligns its crossing, court floor and valley paths',()=>{
  const {centre:[x,z],vertices:v}=models.find(m=>m.id==='fatimid-cross')
  const court=zone('Court of the Cross').points
  let peak=-Infinity,crown=[]
  for(let i=0;i<v.length;i+=stride) {
    const q=[x+v[i],z+v[i+2]]
    if(v[i+1]>peak) {
      peak=v[i+1]
      crown=q
    }
    assert.ok(inside(q,court))
  }
  // This comparison locates the surviving church within the larger enclosure.
  // The spacing of the surrounding ranges in 1055 is conjectural.
  assert.ok(near(crown,[-2152.43,546.15],1.5))
  assert.ok(peak>16&&peak<18)
  const pad=p.pads.find(a=>inside([x,z],a.outline))
  assert.equal(pad.altitude,749)
  // On the 20 m terrain grid the court needs all sixteen adjacent posts.
  for(let a=-2180;a<=-2120;a+=20)for(let b=520;b<=580;b+=20) {
    assert.ok(inside([a,b],pad.outline))
  }
  const approach=route('Monastery court')
  assert.ok(near(approach.points[0],route('To the monastery valley').points.at(-1)))
  assert.ok(near(approach.points[0],route('Beyond the monastery valley').points[0]))
  assert.ok(near(approach.points.at(-1),[x-20.54,z]))
  for(const r of p.routes.filter(t=>t!==approach)) {
    for(const strip of strips(r))assert.ok(!overlap(strip.points,court),r.name)
  }
  assert.ok(!overlap(zone('Monastery fields').points,court))
})

test('finite indexed geometry, unit normals, skirts, distinctive heights and bounded mesh cost',()=>{
  let faces=0
  const heights={}
  for(const {id,vertices:v,indices:f,centre:[x,z]} of models) {
    assert.ok(v.length>300&&f.length>30&&v.every(Number.isFinite),id)
    assert.ok(f.length%3===0&&f.every(i=>i*stride<v.length))
    let lo=Infinity,hi=-Infinity
    for(let i=0;i<v.length;i+=stride) {
      assert.ok(inBounds([x+v[i],z+v[i+2]]),id)
      lo=Math.min(lo,v[i+1])
      hi=Math.max(hi,v[i+1])
      assert.ok(Math.abs(Math.hypot(v[i+3],v[i+4],v[i+5])-1)<1e-5,id)
    }
    for(let j=0;j<f.length;j+=3) {
      const a=f[j]*stride,b=f[j+1]*stride,c=f[j+2]*stride
      const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
      const u=v[c]-v[a],w=v[c+1]-v[a+1],d=v[c+2]-v[a+2]
      assert.ok(Math.hypot(y*d-z*w,z*u-x*d,x*w-y*u)>1e-7,id+' face '+j/3)
    }
    heights[id.slice(8)]=hi
    assert.ok(lo<0&&hi>.5,id)
    faces+=f.length/3
  }
  assert.ok(heights.rock>upper+33&&heights.rock<upper+37)
  assert.ok(heights.sepulchre>28&&heights.sepulchre<33)
  assert.ok(heights.aqsa>26&&heights.aqsa<31)
  assert.ok(heights.absalom>19&&heights.absalom<21)
  assert.ok(heights.sion<6&&heights.courts<6)
  assert.ok(faces<300000)
})
