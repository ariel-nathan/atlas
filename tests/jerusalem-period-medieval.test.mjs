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
const segments=points=>edges(points).slice(0,-1)
const pointGap=([x,z],[u,v],[s,t])=>{
  const dx=s-u,dz=t-v
  const k=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)))
  return Math.hypot(x-u-k*dx,z-v-k*dz)
}
// Each segment sweeps a capsule, including the width around bends and endpoints.
const clearance=(road,polygon)=>{
  if(road.points.some(p=>inside(p,polygon))) return -road.width/2
  let gap=Infinity
  for(const [a,b] of segments(road.points)) for(const [c,d] of edges(polygon)) {
    if(crosses(a,b,c,d)) return -road.width/2
    gap=Math.min(gap,pointGap(a,c,d),pointGap(b,c,d),pointGap(c,a,b),pointGap(d,a,b))
  }
  return gap-road.width/2
}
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

test('water lies at the western reservoirs and upper Siloam outlet',()=>{
  const water=name=>zones.find(z=>z.name===name&&z.use==='water').points
  const check=(polygon,point)=>{
    assert.ok(inside(point,polygon),String(point))
    for(const i of [0,1]) {
      const mean=polygon.reduce((sum,p)=>sum+p[i],0)/polygon.length
      assert.ok(Math.abs(mean-point[i])<=1,String(point))
    }
  }
  check(water('Pool of the Patriarch'),[-191,-23])
  const mamilla=water('Mamilla reservoir')
  check(mamilla,[-983,-109])
  const [nw,ne,se,sw]=mamilla
  const offset=(ne[1]+se[1]-nw[1]-sw[1])/2
  assert.ok(offset>=6&&offset<=8)
  assert.ok(sw[1]-nw[1]>=57&&sw[1]-nw[1]<=61)
  assert.ok(se[1]-ne[1]>=62&&se[1]-ne[1]<=66)
  assert.ok(ne[0]-nw[0]>=92&&ne[0]-nw[0]<=96)
  const siloam=water('Siloam water')
  check(siloam,[339,687])
  assert.ok(!inside([376,710],siloam))
  assert.ok(siloam.every(([x,z])=>Math.abs(x-339)<5&&Math.abs(z-687)<10))
})

test('the full width of every route clears every pool',()=>{
  const water=zones.filter(z=>z.use==='water')
  assert.equal(water.length,4)
  for(const road of routes) for(const pool of water) {
    const gap=clearance(road,pool.points)
    assert.ok(gap>=.5,road.name+' comes within 0.5 m of '+pool.name)
  }
})

test('parvis streets clear the Hospital, the Sepulchre and the cardo shops',()=>{
  const streets=['Parvis approach','Goldsmiths’ street','Way around the cloister']
  const approaches=streets.map(name=>roads.find(r=>r.name===name))
  for(const id of ['hospital','sepulchre','cardo']) {
    const {site,vertices:v,indices:ix}=models.find(m=>m.site.id==='medieval-'+id)
    const [x,z]=centre(site)
    const gaps=approaches.map(()=>Infinity)
    for(let i=0;i<ix.length;i+=3) {
      const triangle=[ix[i]*stride,ix[i+1]*stride,ix[i+2]*stride]
      if(triangle.every(j=>v[j+1]<=0)) continue
      const outline=triangle.map(j=>[x+v[j],z+v[j+2]])
      for(const [k,road] of approaches.entries()) gaps[k]=Math.min(gaps[k],clearance(road,outline))
    }
    for(const [k,gap] of gaps.entries())
      assert.ok(Number.isFinite(gap)&&gap>=.5,streets[k]+' at '+site.name+' has '+gap.toFixed(2)+' m of clearance')
  }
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

const model=id=>models.find(m=>m.site.id==='medieval-'+id)
function ceilingAt({vertices:v,indices:ix},x,z){
  let roof=-Infinity
  for(let i=0;i<ix.length;i+=3){
    const a=ix[i]*stride,b=ix[i+1]*stride,c=ix[i+2]*stride
    const u=v[b]-v[a],t=v[b+2]-v[a+2],p=v[c]-v[a],r=v[c+2]-v[a+2]
    const det=u*r-t*p
    if(Math.abs(det)<1e-8)continue
    const s=((x-v[a])*r-(z-v[a+2])*p)/det,f=((z-v[a+2])*u-(x-v[a])*t)/det
    if(s>=0&&f>=0&&s+f<=1)roof=Math.max(roof,v[a+1]+s*(v[b+1]-v[a+1])+f*(v[c+1]-v[a+1]))
  }
  return roof
}

test('surviving roof centres, St Anne and the hilltop church match the survey controls',()=>{
  for(const [id,x,z] of [['temple',407,-113],['aqsa',441,113],['anne',521.8,-489.8]]) {
    const {site,vertices:v}=model(id)
    let peak=0
    for(let i=stride;i<v.length;i+=stride)if(v[i+1]>v[peak+1])peak=i
    const [u,t]=centre(site)
    assert.ok(Math.hypot(u+v[peak]-x,t+v[peak+2]-z)<1,id)
  }
  for(const [id,lon,lat] of [['anne',35.23643,31.78139],['samuel',35.18021,31.83281]]) {
    const [x,z]=centre(model(id).site),[u,t]=ll(lon,lat)
    assert.ok(Math.hypot(x-u,z-t)<1)
    const grade=pads.find(p=>inside([x,z],p.outline)).altitude
    assert.ok(Math.abs(grade-(id==='anne'?739:872))<1)
  }
  const road=roads.find(r=>r.name==='Northwestern ridge road')
  const [x,z]=centre(model('samuel').site),[a,b]=road.points.at(-1)
  assert.ok(Math.hypot(x-a,z-b)<40)
})

test('the transverse roof spans the raised south bay and leaves the lower aisle exposed',()=>{
  const hall=model('aqsa'),[x,z]=centre(hall.site)
  assert.ok(Math.hypot(x-438,z-90)<1)
  const section=(u,t)=>ceilingAt(hall,u*Math.cos(.14)+t*Math.sin(.14),t*Math.cos(.14)-u*Math.sin(.14))
  for(const side of [-1,1]) {
    assert.ok(section(21.28*side,23.15)>14.7)
    assert.ok(section(21.28*side,0)<11)
  }
})

test('the full widths of the revised approaches clear walls and raised masonry',()=>{
  const checks=[
    ['temple','Temple Street','Along the base of the court','Southeast market','Tanners’ lane'],
    ['aqsa','Eastern court and southern return','Lower court approach'],
    ['anne','Northern circuit','Approach to St Anne','East cloister path'],
    ['samuel','Northwestern ridge road'],
    ['cross','Road to the western monastery'],
    ['karem','Road to the western monastery','Western valley path']
  ]
  for(const [id,...names] of checks) {
    const {site,vertices:v,indices:ix}=model(id)
    const [x,z]=centre(site)
    const traces=names.map(name=>routes.find(r=>r.name===name))
    for(let i=0;i<ix.length;i+=3) {
      const tri=[ix[i]*stride,ix[i+1]*stride,ix[i+2]*stride]
      if(tri.every(j=>v[j+1]<.18))continue
      const outline=tri.map(j=>[x+v[j],z+v[j+2]])
      for(const trace of traces)assert.ok(clearance(trace,outline)>.5,trace.name+' / '+id)
    }
  }
  const wall=routes.find(r=>r.name==='Eastern court and southern return')
  const valley=roads.find(r=>r.name==='Kidron valley road')
  for(const [a,b] of segments(wall.points))
    assert.ok(clearance(valley,[a,b])>wall.width/2+15)
})

test('the Georgian church sits over the surveyed core inside low domestic ranges',()=>{
  const church=model('cross'),[x,z]=centre(church.site),v=church.vertices
  const pad=pads.find(p=>inside([x,z],p.outline))
  assert.ok(Math.hypot(x+2155.06,z-551)<.25&&Math.abs(pad.altitude-749)<.5)
  let highest=0
  for(let i=stride;i<v.length;i+=stride) {
    if(v[i+1]>v[highest+1])highest=i
    if(Math.abs(v[i])>16||v[i+2]<-14||v[i+2]>5)
      assert.ok(v[i+1]<7.5,'the surrounding ranges remain low')
  }
  assert.ok(Math.hypot(x+v[highest]+2152.43,z+v[highest+2]-546.15)<.5)
  for(const [u,t] of [[-5.65,-10.1],[-5.65,.42],[8.97,-10.1]]) {
    const cap=ceilingAt(church,u,t)
    assert.ok(cap>10&&cap<11)
  }
  for(const t of [-10.48,-4.84,.8])assert.ok(ceilingAt(church,13.47,t)>7)
  const path=roads.find(r=>r.name==='Road to the western monastery')
  assert.ok(path.points.some(([u,t])=>Math.hypot(u-x+27.2,t-z)<10))
})
