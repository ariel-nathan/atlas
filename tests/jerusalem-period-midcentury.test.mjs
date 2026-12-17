import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {MeshBuilder, VERTEX_STRIDE as stride} from '../src/mesh.ts'
import {ll} from '../src/jerusalem/period.ts'
import period from '../src/jerusalem/periods/midcentury.ts'
import {wallPoint} from '../src/jerusalem/periods/midcentury/core.ts'

const issue=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0019.json',import.meta.url)))
const byId=id=>period.landmarks.find(l=>l.id===id)
const xy=l=>ll(l.lon,l.lat)
const landuse=new Set(['dense','residential','suburb','village','ruin'])
const inside=(p,points)=>{
  let result=false
  for(let i=0;i<points.length;i++){
    const [x,z]=points[i],[u,v]=points[(i+1)%points.length]
    if((z>p[1])!==(v>p[1])&&p[0]<(u-x)*(p[1]-z)/(v-z)+x)result=!result
  }
  return result
}
const det=([x,z],[u,v],[m,n])=>(u-x)*(n-z)-(m-x)*(v-z)
function crosses(a,b){
  for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++){
    const p=a[i],q=a[(i+1)%a.length],s=b[j],t=b[(j+1)%b.length]
    if(det(p,q,s)*det(p,q,t)<-1e-8&&det(s,t,p)*det(s,t,q)<-1e-8)return true
  }
  return false
}
function overlaps(a,b){
  return crosses(a,b)||a.some(p=>inside(p,b))||b.some(p=>inside(p,a))
}
function disjoint(records){
  const collisions=[]
  for(let i=0;i<records.length;i++)for(let j=i+1;j<records.length;j++){
    const a=records[i], b=records[j]
    if(overlaps(a.points,b.points))collisions.push([a.name??i,b.name??j])
  }
  assert.deepEqual(collisions,[])
}
function inBounds([x,z]){
  const [[a,b,c,d]]=issue.bounds
  const [west,south]=ll(a,b),[east,north]=ll(c,d)
  return x>=west&&x<east&&z<=south&&z>north
}

test('the 1965 city belongs to exactly the assigned year and area',()=>{
  assert.equal(period.id,issue.owner)
  assert.equal(period.issue,'ATLAS-0019')
  assert.equal(period.issue,issue.id)
  assert.equal(period.year,1965)
  assert.equal(period.style,'midcentury')
  assert.equal(issue.from,'1965-01-01')
  assert.equal(issue.until,'1966-01-01')
  assert.ok(period.name.length<=30)
  assert.equal(period.changes.length,3)
  assert.equal(new Set(period.landmarks.map(l=>l.id)).size,period.landmarks.length)
  assert.ok(period.landmarks.length>=20)
  for(const l of period.landmarks){
    assert.ok(inBounds(xy(l))&&l.note.length>45&&l.range>l.clear&&Number.isFinite(l.yaw),l.name)
  }
  for(const {name,kind,width,height,points} of period.routes){
    assert.ok(points.length>=2&&width>0&&points.every(inBounds),name)
    assert.ok(kind!=='wall'||height>0)
    for(let i=1;i<points.length;i++)assert.notDeepEqual(points[i],points[i-1],name)
  }
  assert.equal(period.routes.filter(t=>t.kind==='rail').length,1)
  assert.ok(period.routes.some(t=>t.kind==='wall'))
  assert.ok(period.routes.some(t=>t.kind==='lane'))
})

test('all polygons are simple and have physical area',()=>{
  const invalid=[]
  for(const row of [...period.zones,...period.buildings,...period.pads]){
    const p=row.points??row.outline
    const area=p.reduce((sum,q,i)=>sum+det([0,0],q,p[(i+1)%p.length]),0)
    if(p.length<3||!p.every(inBounds)||Math.abs(area)<1||crosses(p,p))invalid.push(row.name??p)
    if(landuse.has(row.use))assert.ok(row.density>0&&row.density<=1&&row.floors>0)
  }
  assert.deepEqual(invalid,[])
})
test('developed zones never overlap',()=>disjoint(period.zones.filter(z=>landuse.has(z.use))))
test('explicit building footprints never overlap',()=>disjoint(period.buildings))
test('separate grading for the lane and the elevated court',()=>{
  disjoint(period.pads.map(p=>({points:p.outline})))
  const grade=p=>period.pads.find(y=>inside(p,y.outline))?.altitude
  assert.equal(grade(xy(byId('dome'))),739)
  assert.equal(grade(xy(byId('aqsa'))),739)
  assert.equal(grade(xy(byId('maghrebi'))),721)
  for(const along of [-13,0,13]){
    assert.equal(grade(wallPoint(-1.9,along)),721)
    assert.equal(grade(wallPoint(7,along)),739)
  }
})

function meshOf(l){
  const m=new MeshBuilder()
  m.material=7
  l.build(m)
  assert.equal(m.material,7,l.id)
  assert.throws(()=>m.pop(),RangeError,l.id)
  return m.build()
}
const meshes=new Map(period.landmarks.map(l=>[l.id,meshOf(l)]))
test('finite, correctly wound masonry with positive area and below-grade skirts',()=>{
  let total=0
  for(const [id,{vertices:v,indices:idx}] of meshes){
    assert.ok(idx.length>1500&&idx.length%3===0,id)
    const count=v.length/stride
    total+=count
    assert.ok(count<=45000,id)
    let low=Infinity,high=-Infinity,stone=false
    for(let i=0;i<v.length;i+=stride){
      low=Math.min(low,v[i+1]);high=Math.max(high,v[i+1])
      if(v[i+9]===14)stone=true
      if(![0,14].includes(v[i+9]))assert.fail(id+' unexpected material')
      if(Math.abs(Math.hypot(v[i+3],v[i+4],v[i+5])-1)>1e-5)assert.fail(id+' non-unit normal')
      for(let c=6;c<9;c++)if(v[i+c]<0||v[i+c]>1)assert.fail(id+' color')
    }
    assert.ok(v.every(Number.isFinite)&&stone&&low<0&&high>4,id)
    for(let i=0;i<idx.length;i+=3){
      const a=idx[i]*stride,b=idx[i+1]*stride,c=idx[i+2]*stride
      const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
      const r=v[c]-v[a],s=v[c+1]-v[a+1],t=v[c+2]-v[a+2]
      const sign=(y*t-z*s)*v[a+3]+(z*r-x*t)*v[a+4]+(x*s-y*r)*v[a+5]
      if(!(sign>1e-8))assert.fail(id+' collapsed triangle or invalid index at '+i)
    }
  }
  assert.ok(total<=300000,'vertex count '+total)
})

test('the Maghrebi lane at human scale and absence of both later synagogue roofs',()=>{
  // Sample the open strip in coordinates normal and parallel to the masonry.
  const {vertices:v}=meshes.get('maghrebi'),c=Math.cos(.153),s=Math.sin(.153)
  for(let i=0;i<v.length;i+=stride){
    const x=v[i]*c-v[i+2]*s-42,z=v[i]*s+v[i+2]*c+18
    if(Math.abs(z)<13.99&&v[i+1]>.1)assert.ok(x<=-3.72||x>=-.12,'pavement obstruction')
  }
  const h=meshes.get('hurva').vertices
  let peak=0
  for(let i=0;i<h.length;i+=stride)if(Math.hypot(h[i],h[i+2])<15)peak=Math.max(peak,h[i+1])
  assert.ok(peak>5&&peak<12)
  assert.ok(period.zones.some(z=>z.use==='ruin'&&z.name.includes('Tiferet')))
})

test('dated silhouettes, separated use areas and repeatable generation',()=>{
  function top(id){
    const {vertices:v}=meshes.get(id)
    let high=0
    for(let i=0;i<v.length;i+=stride)high=Math.max(high,v[i+1])
    return high
  }
  assert.ok(top('dome')>top('aqsa'))
  assert.ok(top('shrine')>9&&top('shrine')<14)
  assert.ok(top('intercontinental')<14)
  assert.ok(Math.abs(top('ascension')-64)<1)
  assert.ok(Math.abs(top('ymca')-46.3)<1)
  assert.ok(byId('intercontinental').lon>byId('dome').lon)
  assert.ok(byId('shrine').lon<byId('jaffa').lon)
  assert.ok(byId('nayot').lat<byId('museum').lat)
  assert.ok(period.buildings.filter(b=>b.kind==='apartments').length>=100)
  for(const l of period.landmarks)assert.deepEqual(meshOf(l),meshes.get(l.id),l.name)
})

test('public street centerlines avoid explicit building interiors',()=>{
  for(const {name,points} of period.routes)for(let j=1;j<points.length;j++){
    const s=points[j-1],t=points[j]
    for(const {points:poly} of period.buildings){
      if(inside(s,poly)||inside(t,poly))assert.fail(name)
      for(let i=0;i<poly.length;i++){
        const a=poly[i],b=poly[(i+1)%poly.length]
        if(det(a,b,s)*det(a,b,t)<0&&det(s,t,a)*det(s,t,b)<0)assert.fail(name)
      }
    }
  }
})

test('the 1965 hill suburbs and two Shu’fat settlements are geographically distinct',()=>{
  const zones=period.zones.filter(z=>z.name.includes('Shu’fat'))
  assert.equal(zones.length,2)
  assert.equal(zones.find(z=>z.name.includes('camp')).floors,1)
  assert.ok(zones.find(z=>z.name.includes('village')).points.every(([x])=>x<0))
  assert.ok(zones.find(z=>z.name.includes('camp')).points.every(([x])=>x>0))
  const housing=period.buildings.filter(b=>b.kind==='apartments')
  assert.ok(housing.some(b=>b.points.every(([x,z])=>x< -4800&&z>1000)))
  assert.ok(period.zones.some(z=>z.name.includes('Silwan')&&z.use==='village'))
  assert.ok(period.routes.some(t=>t.name.includes('Salah al-Din')))
})
