import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshBuilder,VERTEX_STRIDE as stride} from '../src/mesh.ts'
import {ll} from '../src/jerusalem/period.ts'
import period from '../src/jerusalem/periods/ayyubid.ts'

const claim=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0029.json',import.meta.url)))
const {zones,landmarks,routes,pads}=period
const developed=zones.filter(p=>['dense','residential','village','ruin','suburb'].includes(p.use))
const water=zones.filter(p=>p.use==='water')
const roads=routes.filter(r=>r.kind!=='wall')
const walls=routes.filter(r=>r.kind==='wall')
const anchors=landmarks.map(site=>{
  const mesh=new MeshBuilder()
  mesh.material=3
  site.build(mesh)
  assert.equal(mesh.material,3)
  assert.throws(()=>mesh.pop(),RangeError)
  const [x,z]=ll(site.lon,site.lat)
  return {site,x,z,...mesh.build()}
})
const find=suffix=>anchors.find(m=>m.site.id==='ayyubid-'+suffix)
const edges=ps=>ps.map((p,i)=>[p,ps[(i+1)%ps.length]])
const inside=([x,z],ps)=>{
  let bit=false
  for(const [[u,v],[a,b]] of edges(ps))
    if((v>z)!==(b>z)&&x<u+(a-u)*(z-v)/(b-v))bit=!bit
  return bit
}
const distance=([x,z],[a,b],[c,d])=>{
  const s=c-a,t=d-b
  const f=Math.min(1,Math.max(0,((x-a)*s+(z-b)*t)/(s*s+t*t||1)))
  return Math.hypot(x-a-s*f,z-b-t*f)
}
const side=([x,z],[u,v],[a,b])=>(u-x)*(b-z)-(v-z)*(a-x)
const crosses=(a,b,c,d)=>side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0
function gap(a,b,points){
  if(inside(a,points)||inside(b,points))return 0
  let g=Infinity
  for(const [c,d] of edges(points)){
    if(crosses(a,b,c,d))return 0
    g=Math.min(g,distance(a,c,d),distance(b,c,d),distance(c,a,b),distance(d,a,b))
  }
  return g
}
const segments=r=>edges(r.points).slice(0,-1)
const [[west,south,east,north]]=claim.bounds
const [left,top]=ll(west,north),[right,bottom]=ll(east,south)
const claimed=([x,z])=>x>=left&&x<right&&z>top&&z<=bottom&&Math.hypot(x,z)<8000

test('civil year, owner and all geographic coordinates agree with the claim',()=>{
  assert.deepEqual([period.id,period.issue,period.year],[claim.owner,claim.id,1250])
  assert.deepEqual([claim.from,claim.until],['1250-01-01','1251-01-01'])
  assert.ok(period.name.length<=30)
  assert.equal(period.changes.length,3)
  assert.equal(new Set(landmarks.map(l=>l.id)).size,landmarks.length)
  assert.ok(landmarks.length>=30)
  for(const {site,x,z} of anchors){
    assert.ok(site.id.startsWith(claim.owner+'-')&&claimed([x,z]),site.id)
    assert.ok(site.note.length>47&&site.yaw!==undefined,site.id)
    assert.ok(site.clear>2&&site.range>site.clear&&site.range<=180,site.id)
  }
  for(const poly of [...zones,...routes,...pads.map(p=>({points:p.outline}))])
    for(const p of poly.points) assert.ok(claimed(p),String(p))
})

test('land-use polygons are simple and developed blocks are disjoint',()=>{
  assert.ok(developed.filter(b=>b.use==='village').length>=8)
  const errors=new Set()
  for(const zone of zones){
    assert.ok(zone.points.length>=3)
    for(const [a,b] of edges(zone.points)){
      assert.notDeepEqual(a,b)
      if(edges(zone.points).some(([c,d])=>crosses(a,b,c,d)))errors.add(zone.name)
    }
  }
  for(const a of developed){
    assert.ok(a.density>0&&a.density<=1&&a.floors>=1)
    for(const b of developed)if(a!==b){
      if(a.points.some(p=>inside(p,b.points))||
        edges(a.points).some(([p,q])=>edges(b.points).some(([c,d])=>crosses(p,q,c,d))))
        errors.add([a.name,b.name].sort().join(' / '))
    }
  }
  assert.deepEqual([...errors],[])
})

test('the routes meet at actual junctions and the wall circuit is interrupted',()=>{
  const visited=new Set([roads[0]])
  for(const a of visited)
    for(const b of roads)if(a.points.some(([x,z])=>b.points.some(([u,v])=>x===u&&z===v)))visited.add(b)
  assert.deepEqual(roads.filter(r=>!visited.has(r)).map(r=>r.name),[])
  assert.ok(roads.length>=94)
  for(const r of routes){
    assert.ok(r.width>=2&&r.points.length>=2)
    for(const [p,q] of segments(r))assert.notDeepEqual(p,q,r.name)
  }
  const stretches=walls.map(r=>segments(r).reduce((n,[[a,b],[x,z]])=>n+Math.hypot(a-x,b-z),0))
  assert.ok(stretches.length>=16&&walls.every(r=>r.height>0&&r.height<=4))
  assert.ok(stretches.reduce((s,v)=>s+v,0)<1850)
  assert.ok(stretches.filter(x=>x<70).length>12)
})

test('every route clears all the water polygons over its entire width',()=>{
  assert.equal(water.length,5)
  const reservoir=water.find(p=>p.name==='Mamilla reservoir').points
  assert.ok(inside([-983,-109],reservoir))
  const [nw,ne,se,sw]=reservoir
  assert.ok((ne[1]+se[1]-nw[1]-sw[1])/2===7)
  const pool=water.find(p=>p.name==='Upper Siloam pool').points
  assert.ok(inside([339,687],pool)&&!inside([376,710],pool))
  const failures=[]
  for(const r of routes)for(const [a,b] of segments(r))for(const w of water)
    if(gap(a,b,w.points)<r.width/2+.5)failures.push([r.name,w.name,a,b])
  assert.deepEqual(failures,[])
})

// Clip each raised triangle to a standing visitor's height range before projection.
// This admits open arches above a street and catches foundations at either road edge.
function clip(points,h,direction){
  const result=[]
  for(const [a,b] of edges(points)){
    const u=(a[1]-h)*direction,v=(b[1]-h)*direction
    if(u>=0)result.push(a)
    if(u*v<0)result.push(a.map((x,k)=>x+(b[k]-x)*u/(u-v)))
  }
  return result
}
function* footprints({x,z,vertices:v,indices:ix}){
  for(let i=0;i<ix.length;i+=3){
    const offsets=[ix[i]*stride,ix[i+1]*stride,ix[i+2]*stride]
    if(offsets.every(j=>v[j+1]>2.35||!Number.isFinite(v[j+1]))||offsets.every(j=>v[j+1]<.14))continue
    const tri=offsets.map(j=>[x+v[j],v[j+1],z+v[j+2]])
    const poly=clip(clip(tri,.14,1),2.35,-1)
    if(poly.length)yield poly.map(([x,,z])=>[x,z])
  }
}
test('the full street width passes the masonry and fits beneath the market vaults',()=>{
  const failures=new Set()
  const lines=roads.flatMap(r=>segments(r).map(([a,b])=>({r,a,b})))
  for(const m of anchors){
    const local=lines.filter(({a,b})=>distance([m.x,m.z],a,b)<m.site.range*1.6)
    for(const poly of footprints(m)){
      const [x,z]=poly[0]
      const radius=Math.max(...poly.map(([u,v])=>Math.hypot(x-u,z-v)))
      for(const {r,a,b} of local){
        if(distance([x,z],a,b)>radius+r.width/2+.13)continue
        if(gap(a,b,poly)<r.width/2+.12)failures.add(m.site.id+' / '+r.name+' at '+a)
      }
    }
  }
  assert.deepEqual([...failures],[])
})

test('triangles have consistent front faces, normals and physical dimensions',()=>{
  let vertices=0,triangles=0
  const errors=new Set()
  for(const {site,x,z,vertices:v,indices:ix} of anchors){
    vertices+=v.length/stride
    triangles+=ix.length/3
    const second=new MeshBuilder()
    second.material=3
    site.build(second)
    assert.deepEqual(second.build().vertices,v)
    let high=-Infinity,low=Infinity,stone=0
    for(let j=0;j<v.length;j+=stride){
      assert.ok(claimed([x+v[j],z+v[j+2]])&&Number.isFinite(v[j+1]),site.id)
      if(v[j+9]===14)stone++
      high=Math.max(high,v[j+1])
      low=Math.min(low,v[j+1])
      assert.ok(Math.abs(Math.hypot(v[j+3],v[j+4],v[j+5])-1)<1e-5)
      for(let k=6;k<9;k++)assert.ok(v[j+k]>0&&v[j+k]<=1)
    }
    assert.ok(high>1.8&&high<48&&stone>500,site.id)
    assert.ok(low<0||site.id==='ayyubid-grammar',site.id)
    for(let j=0;j<ix.length;j+=3){
      const a=ix[j]*stride,b=ix[j+1]*stride,c=ix[j+2]*stride
      assert.ok(Math.max(a,b,c)<v.length)
      const u=v[b]-v[a],w=v[b+1]-v[a+1],t=v[b+2]-v[a+2]
      const p=v[c]-v[a],q=v[c+1]-v[a+1],r=v[c+2]-v[a+2]
      const nx=w*r-t*q,ny=t*p-u*r,nz=u*q-w*p,n=Math.hypot(nx,ny,nz)
      if(n<1e-7||nx*v[a+3]+ny*v[a+4]+nz*v[a+5]<n*.98)errors.add(site.id)
    }
  }
  assert.deepEqual([...errors],[])
  assert.ok(vertices<330000&&triangles<175000)
})

test('the dated pavilion, early school and low court share the 739 m base',()=>{
  const level=pads.find(p=>p.altitude===739).outline
  for(const id of ['rock','musa','grammar','chain','cup','qibli','mercy','north-portico','solomon']){
    const {site,x,z,vertices:v}=find(id)
    assert.ok(inside([x,z],level),site.id)
    for(let j=0;j<v.length;j+=stride)
      assert.ok(inside([x+v[j],z+v[j+2]],level),site.id+' '+(x+v[j])+','+(z+v[j+2]))
  }
  assert.ok(Math.abs(find('musa').x-340)<1&&Math.abs(find('musa').z+31)<1)
  assert.ok(find('musa').x>find('chain').x&&find('musa').x<find('grammar').x)
  const tower=find('grammar').vertices
  let base=Infinity
  for(let j=1;j<tower.length;j+=stride)base=Math.min(tower[j],base)
  assert.ok(Math.abs(base-4)<.01)
})

test('the former circuit leaves the roads open and stands clear of the other sites',()=>{
  const near=[]
  for(const wall of walls)for(const [p,q] of segments(wall)){
    for(const road of roads)for(const [a,b] of segments(road)){
      if(gap(a,b,[p,q])<(road.width+wall.width)/2+.12)near.push([road.name,wall.name])
    }
    for(const site of anchors){
      if(distance([site.x,site.z],p,q)>site.site.range*1.5)continue
      for(const poly of footprints(site))
        if(gap(p,q,poly)<wall.width/2+.1){near.push([site.site.id,wall.name]);break}
    }
  }
  assert.deepEqual(near,[])
})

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
test('the rotunda crown and all three vaults have actual openings to the sky',()=>{
  const local=(model,yaw,x,z)=>ceilingAt(model,x*Math.cos(yaw)+z*Math.sin(yaw),z*Math.cos(yaw)-x*Math.sin(yaw))
  const church=find('sepulchre')
  const shrine=local(church,.066,-17.2,-.54)
  assert.ok(shrine>7.1&&shrine<7.4)
  assert.ok(local(church,.066,-22.3,-.54)>29)
  const shop=find('three-lanes')
  for(const x of [-7.43,0,7.43])for(const z of [-39,0,39]){
    assert.equal(local(shop,.045,x,z),-Infinity)
    assert.ok(local(shop,.045,x,z+1.1)>5)
  }
  assert.ok(ceilingAt(find('ascent'),.12,.086)<.3)
})

test('the school stands on the terrace and distinct above-grade landmarks stay separate',()=>{
  const bounds=[]
  const checked=new Set()
  for(const a of anchors){
    let x1=Infinity,x2=-Infinity,z1=Infinity,z2=-Infinity
    for(let j=0;j<a.vertices.length;j+=stride){
      const x=a.x+a.vertices[j],z=a.z+a.vertices[j+2]
      if(a.vertices[j+1]<=0)continue
      x1=Math.min(x1,x);x2=Math.max(x2,x);z1=Math.min(z1,z);z2=Math.max(z2,z)
      if(a===find('grammar')&&!checked.has(x+','+z)){
        checked.add(x+','+z)
        const r=find('rock')
        assert.ok(ceilingAt(r,x-r.x,z-r.z)>=4)
      }
    }
    bounds.push({x1,x2,z1,z2,a})
  }
  for(const [i,b] of bounds.entries())for(const c of bounds.slice(i+1)){
    if(b.x1>c.x2||b.x2<c.x1||b.z1>c.z2||b.z2<c.z1)continue
    const pair=[b.a,c.a]
    assert.ok(pair.includes(find('rock')))
    const neighbour=pair.find(m=>m!==find('rock'))
    if(neighbour===find('grammar'))continue
    const r=find('rock')
    for(let j=0;j<neighbour.vertices.length;j+=stride){
      const x=neighbour.vertices[j]+neighbour.x,z=neighbour.vertices[j+2]+neighbour.z
      if(checked.has(x+','+z))continue
      checked.add(x+','+z)
      assert.ok(ceilingAt(r,x-r.x,z-r.z)<0)
    }
  }
})

test('the two roof centres and the hilltop church register on their survey controls',()=>{
  // The southern dome stands above the end bay, some 25 m south of the hall centre.
  for(const [id,cx,cz] of [['rock',407,-113],['qibli',441,113]]){
    const {x,z,vertices:v}=find(id)
    let peak=0
    for(let i=stride;i<v.length;i+=stride)if(v[i+1]>v[peak+1])peak=i
    assert.ok(Math.hypot(x+v[peak]-cx,z+v[peak+2]-cz)<1)
  }
  const hall=find('qibli')
  assert.ok(Math.hypot(hall.x-438,hall.z-90)<3)
  const church=find('samwil'),[x,z]=ll(35.18021,31.83281)
  assert.ok(Math.hypot(church.x-x,church.z-z)<2)
  assert.ok(ceilingAt(church,x-church.x,z-church.z)>7)
  const pad=pads.find(p=>inside([x,z],p.outline))
  assert.ok(pad&&pad.altitude>868&&pad.altitude<875)
})

test('St Anne follows the surviving nave axis clear of the eastern wall',()=>{
  const church=find('salahiyya'),[x,z]=ll(35.23643,31.78139),wall=find('eastern')
  assert.ok(Math.hypot(church.x-x,church.z-z)<1)
  let top=0
  const v=church.vertices
  for(let i=stride;i<v.length;i+=stride)if(v[i+1]>v[top+1])top=i
  // The dome is over the eastern crossing. Its bearing checks the church rotation.
  const angle=Math.atan2(-v[top+2],v[top])*180/Math.PI
  assert.ok(Math.abs(angle-22)<1&&v[top+1]>20)
  assert.ok(Math.hypot(wall.x-555,wall.z+569)<2)
  const lower=pads.find(p=>inside([x,z],p.outline))
  const upper=pads.find(p=>inside([wall.x,wall.z],p.outline))
  assert.ok(upper.altitude-lower.altitude>=7)
  assert.ok(Math.max(...upper.outline.map(p=>p[1]))<Math.min(...lower.outline.map(p=>p[1])))
})

test('the western monastery retains its eastern apses and a clear valley approach',()=>{
  const church=find('cross'),{x,z,vertices:v,indices:ix}=church
  const pad=pads.find(p=>inside([x,z],p.outline))
  assert.ok(pad&&Math.abs(pad.altitude-749)<.5)
  let top=0
  for(let j=stride;j<v.length;j+=stride){
    if(v[j+1]>v[top+1])top=j
    if(Math.abs(v[j])>15||Math.abs(v[j+2])>10)
      assert.ok(v[j+1]<8.5,'keep the surrounding ranges low')
  }
  assert.ok(Math.hypot(x+v[top]+2152.43,z+v[top+2]-546.15)<.5)
  for(const t of [-5.76,0,5.76])assert.ok(ceilingAt(church,11.9,t)>8)
  for(const [u,t] of [[7.16,-5.81],[-8.2,-5.81],[-8.2,5.81]]){
    const height=ceilingAt(church,u,t)
    assert.ok(height>11&&height<13)
  }
  const road=roads.find(r=>r.name==='Road beside the western monastery')
  const near=segments(road).filter(([a,b])=>distance([x,z],a,b)<60)
  assert.ok(road.points.some(([a,b])=>Math.hypot(a-x+25.62,b-z+3)<10))
  for(let i=0;i<ix.length;i+=3){
    const outline=[ix[i],ix[i+1],ix[i+2]].map(j=>[x+v[j*stride],z+v[j*stride+2]])
    for(const [a,b] of near)assert.ok(gap(a,b,outline)>road.width/2+4)
  }
})
