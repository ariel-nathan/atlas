import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshBuilder, VERTEX_STRIDE as stride} from '../src/mesh.ts'
import {ll} from '../src/jerusalem/period.ts'
import period from '../src/jerusalem/periods/medieval.ts'

const claim=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0014.json',import.meta.url)))
const {zones,routes,landmarks,pads}=period
const infill=new Set(['dense','residential','suburb','village','ruin'])
const developed=zones.filter(z=>infill.has(z.use))
const exclusions=zones.filter(z=>!infill.has(z.use))
const roads=routes.filter(r=>r.kind!=='wall')
const centre=l=>ll(l.lon,l.lat)
const inside=([x,z],points)=>{
  let result=false
  for(let i=0,j=points.length-1;i<points.length;j=i++) {
    const [ax,az]=points[j], [bx,bz]=points[i]
    if((az>z)!==(bz>z)&&x<ax+(bx-ax)*(z-az)/(bz-az)) result=!result
  }
  return result
}
const edges=points=>points.map((a,i)=>[a,points[(i+1)%points.length]])
const side=([x,z],[u,v],[s,t])=>(u-x)*(t-z)-(v-z)*(s-x)
const crosses=(a,b,c,d)=>side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0
const [[w,s,e,n]]=claim.bounds
const [minX,minZ]=ll(w,n), [maxX,maxZ]=ll(e,s)
const registered=(x,z)=>x>=minX&&x<maxX&&z>minZ&&z<=maxZ&&Math.hypot(x,z)<8000
const models=landmarks.map(site=>{
  const mesh=new MeshBuilder()
  mesh.material=2
  site.build(mesh)
  assert.equal(mesh.material,2,site.id)
  assert.throws(()=>mesh.pop(),RangeError)
  return {site,...mesh.build()}
})

test('the single 1149 index and plan stay inside the ledger claim',()=>{
  assert.equal(period.id,claim.owner)
  assert.equal(period.issue,claim.id)
  assert.equal(period.year,1149)
  assert.equal(period.style,'medieval')
  assert.deepEqual([claim.from,claim.until],['1149-01-01','1150-01-01'])
  assert.ok(period.name.length<=30)
  assert.equal(period.changes.length,3)
  assert.equal(new Set(landmarks.map(l=>l.id)).size,landmarks.length)
  assert.ok(landmarks.length>=15)
  for(const site of landmarks) {
    assert.ok(registered(...centre(site)),site.name)
    assert.ok(site.clear>10&&site.range>site.clear&&Number.isFinite(site.yaw),site.name)
    assert.ok(site.note.length>36)
  }
  for(const {points} of [...routes,...zones,...pads.map(p=>({points:p.outline}))])
    for(const point of points) assert.ok(registered(...point),String(point))
})

test('settlement polygons are simple, distinct and clear the open courts',()=>{
  assert.ok(developed.filter(z=>z.use==='village').length>=4)
  for(const z of zones) {
    assert.ok(z.points.length>=3)
    const sides=edges(z.points)
    for(const [a,b] of sides) {
      assert.notDeepEqual(a,b,z.name)
      assert.ok(!sides.some(([c,d])=>crosses(a,b,c,d)),z.name)
    }
  }
  for(const a of developed) {
    assert.ok(a.density>0&&a.density<=1)
    for(const b of developed) if(a!==b) {
      const pair=a.name+' and '+b.name
      assert.ok(!a.points.some(p=>inside(p,b.points)),pair)
      for(const [p,q] of edges(a.points))
        assert.ok(!edges(b.points).some(([r,s])=>crosses(p,q,r,s)),pair)
    }
  }
  const plateau=pads.find(p=>p.altitude===739).outline
  for(const id of ['temple','aqsa']) {
    const point=centre(landmarks.find(l=>l.id==='medieval-'+id))
    assert.ok(inside(point,plateau))
    assert.ok(!developed.some(z=>inside(point,z.points)))
  }
})

test('city streets, village roads and pilgrimage paths form one connected network',()=>{
  assert.equal(routes.filter(r=>r.kind==='wall').length,6)
  assert.ok(roads.length>=75)
  for(const road of routes) {
    assert.ok(road.width>0&&road.points.length>=2)
    assert.ok(['wall','path','street','lane'].includes(road.kind))
    for(let i=1;i<road.points.length;i++) assert.notDeepEqual(road.points[i],road.points[i-1])
  }
  const reached=new Set([roads.find(r=>r.name==='David Street')])
  for(const a of reached)
    for(const b of roads) if(a.points.some(([x,z])=>b.points.some(([u,v])=>x===u&&z===v))) reached.add(b)
  assert.equal(reached.size,roads.length)
})

test('authored masonry has consistent winding, unit normals, skirts and a bounded footprint',()=>{
  let count=0
  for(const {site,vertices:v,indices:ix} of models) {
    const [cx,cz]=centre(site)
    const pad=pads.find(p=>inside([cx,cz],p.outline))
    let bottom=Infinity,top=-Infinity,stone=0
    count+=v.length/stride
    assert.equal(v.length%stride,0)
    assert.equal(ix.length%3,0)
    for(let i=0;i<v.length;i+=stride) {
      const x=cx+v[i],y=v[i+1],z=cz+v[i+2]
      assert.ok(registered(x,z)&&Number.isFinite(y),site.id)
      if(pad) assert.ok(inside([x,z],pad.outline),site.id)
      if(y>0&&Math.hypot(v[i],v[i+2])>site.clear&&developed.some(a=>inside([x,z],a.points)))
        assert.ok(exclusions.some(a=>inside([x,z],a.points)),site.id)
      bottom=Math.min(y,bottom)
      top=Math.max(y,top)
      assert.ok(Math.abs(Math.hypot(v[i+3],v[i+4],v[i+5])-1)<1e-5)
      for(let j=6;j<=8;j++) assert.ok(v[i+j]>0&&v[i+j]<=1)
      if(v[i+9]===14) stone++
    }
    assert.ok(stone>500&&bottom<0&&top>6&&top<44,site.id)
    for(let i=0;i<ix.length;i+=3) {
      const a=ix[i]*stride,b=ix[i+1]*stride,c=ix[i+2]*stride
      assert.ok(Math.max(a,b,c)<v.length)
      const ax=v[b]-v[a],ay=v[b+1]-v[a+1],az=v[b+2]-v[a+2]
      const bx=v[c]-v[a],by=v[c+1]-v[a+1],bz=v[c+2]-v[a+2]
      const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx
      const length=Math.hypot(nx,ny,nz)
      assert.ok(length>1e-7&&nx*v[a+3]+ny*v[a+4]+nz*v[a+5]>.97*length,site.id)
    }
  }
  assert.ok(count<300000,'combined landmark vertex budget')
})

test('public road centrelines clear the landmark walls at 1.71 metres',()=>{
  const lines=roads.flatMap(r=>r.points.slice(1).map((p,i)=>[r.points[i],p,r.name]))
  for(const {site,vertices:v,indices:ix} of models) {
    const [cx,cz]=centre(site)
    for(let i=0;i<ix.length;i+=3) {
      const slice=[]
      for(let j=0;j<3;j++) {
        const a=ix[i+j]*stride, b=ix[i+(j+1)%3]*stride
        const t=(1.71-v[a+1])/(v[b+1]-v[a+1])
        if(t>=0&&t<=1) slice.push([cx+v[a]+t*(v[b]-v[a]),cz+v[a+2]+t*(v[b+2]-v[a+2])])
      }
      if(slice.length!==2) continue
      for(const [a,b,name] of lines) if(crosses(a,b,...slice)) assert.fail(name+' enters '+site.name)
    }
  }
})
