import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {MeshBuilder, VERTEX_STRIDE} from '../src/mesh.ts'
import {ll} from '../src/jerusalem/period.ts'
import period from '../src/jerusalem/periods/wilson.ts'

const issue=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0016.json',import.meta.url)))
const [[west,south,east,north]]=issue.bounds
const lo=ll(west,south),hi=ll(east,north)
const developed=new Set(['dense','residential','village','suburb','ruin'])
const buildings=period.buildings
const landmarks=period.landmarks
const anchor=s=>ll(s.lon,s.lat)
const site=key=>landmarks.find(m=>m.id==='wilson-'+key)

function inBounds([x,z]){
  return x>=lo[0]&&x<=hi[0]&&z<=lo[1]&&z>=hi[1]
}

function orientation(a,b,c){
  return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
}

function crosses([a,b],[c,d]){
  return orientation(a,b,c)*orientation(a,b,d)<0 && orientation(c,d,a)*orientation(c,d,b)<0
}
function edges(points){
  return points.map((p,i)=>[p,points[(i+1)%points.length]])
}
function inside(p,points){
  let yes=false
  for(const [a,b] of edges(points)){
    const cross=orientation(a,b,p)
    if(Math.abs(cross)<1e-7&&p.every((v,i)=>(v-a[i])*(v-b[i])<=0))return false
    if((a[1]>p[1])!==(b[1]>p[1])&&cross*(b[1]-a[1])>0)yes=!yes
  }
  return yes
}
function overlap(a,b){
  return edges(a).some(e=>edges(b).some(f=>crosses(e,f))) ||
    [a,b].some(one=>edges(one).some(([u,v])=>{
      const other=one===a?b:a
      return inside(u,other)||inside([(u[0]+v[0])/2,(u[1]+v[1])/2],other)
    }))
}

function mesh(s){
  const m=new MeshBuilder()
  s.build(m)
  assert.equal(m.material,0,s.id)
  // MeshBuilder refuses an extra pop at the origin. A successful pop
  // here would mean that the site leaked a local transform.
  assert.throws(()=>m.pop(),RangeError,s.id)
  return m.build()
}

test('1865 is one annual slice under the assigned claim',()=>{
  assert.equal(period.issue,issue.id)
  assert.equal(period.id,issue.owner)
  assert.equal(period.style,'ottoman')
  assert.equal(period.year,1865)
  assert.equal(issue.from,'1865-01-01')
  assert.equal(issue.until,'1866-01-01')
  assert.equal(period.changes.length,3)
  assert.ok(period.name.length<=30)
  assert.ok(landmarks.length>=16)
  assert.equal(new Set(landmarks.map(m=>m.id)).size,landmarks.length)
  for(const s of landmarks){
    assert.ok(inBounds(anchor(s)),s.name)
    assert.ok(s.note.length>25&&s.range>20&&s.clear>0&&Number.isFinite(s.yaw),s.id)
  }
  assert.ok(period.zones.filter(z=>z.use==='village').length>=20)
  assert.ok(period.routes.filter(r=>r.kind==='lane').length>=55)
  assert.ok(period.routes.every(r=>r.kind!=='rail'))
})

test('all polygons are simple, all routes are bounded and no competing infill overlaps',()=>{
  for(const shape of [...period.zones,...buildings,...period.pads]){
    const points=shape.points??shape.outline
    assert.ok(points.length>=3&&points.every(inBounds),shape.name)
    const list=edges(points)
    assert.ok(list.every(([a,b])=>a[0]!==b[0]||a[1]!==b[1]),shape.name)
    assert.ok(Math.abs(list.reduce((s,[a,b])=>s+a[0]*b[1]-a[1]*b[0],0))>2,shape.name)
    assert.ok(!list.some(e=>list.some(f=>crosses(e,f))),shape.name)
  }
  for(const group of [period.zones.filter(z=>developed.has(z.use)),buildings,period.pads]){
    for(const [i,item] of group.entries())for(const [j,other] of group.slice(0,i).entries()){
      assert.ok(!overlap(item.points??item.outline,other.points??other.outline),
        (item.name??i)+' intersects '+(other.name??j))
    }
  }
  for(const r of period.routes){
    assert.ok(r.width>0&&r.points.length>=2&&r.points.every(inBounds),r.name)
    if(r.kind==='wall')assert.ok(r.height>0&&r.height<18,r.name)
    for(let i=1;i<r.points.length;i++){
      const edge=[r.points[i-1],r.points[i]]
      assert.notDeepEqual(...edge)
      // Surveyed footprints can abut but should never straddle a street.
      assert.ok(!buildings.some(b=>edges(b.points).some(e=>crosses(e,edge))||inside(edge[1],b.points)),r.name)
    }
  }
})

test('street openings, districts and grades are specific to the Wilson sheet',()=>{
  const placed=(key,x,z)=>{
    const [u,v]=anchor(site(key))
    assert.ok(Math.hypot(x-u,z-v)<.01,key)
  }
  placed('jaffa',-322.8,39.9)
  placed('rock',410.3,-112)
  placed('hurva',29,185.5)
  placed('sepulchre',-117,-167)
  placed('mill',-646.6,608)
  placed('cottages',-571.5,666)
  const match=(point,filter)=>period.zones.find(z=>filter(z)&&inside(point,z.points))
  assert.ok(match([295,44],z=>z.name==='Maghrebi quarter'))
  assert.ok(match([-87,-56],z=>z.name.includes('Muristan')&&z.use==='open'))
  assert.ok(match([-190,-32],z=>z.use==='water'))
  assert.ok(match([-253,273],z=>z.name==='Armenian gardens'))
  assert.ok(period.routes.some(r=>r.kind==='wall'&&r.name.includes('return')&&r.points[0][0]<-320))
  const grade=key=>period.pads.find(p=>inside(anchor(site(key)),p.outline))?.altitude
  assert.equal(grade('western-lane'),729.4)
  assert.equal(grade('rock'),738)
  assert.equal(grade('aqsa'),738)
  assert.ok(grade('jaffa')>grade('western-lane')+30)
  assert.ok(grade('mill')>grade('cottages'))
})

test('landmarks are deterministic, have skirts and valid indexed triangles',t=>{
  let total=0,triangles=0
  for(const s of landmarks){
    const data=mesh(s),v=data.vertices,ix=data.indices,n=v.length/VERTEX_STRIDE
    assert.deepEqual(mesh(s),data,s.id)
    assert.ok(n>1000&&ix.length%3===0&&v.every(Number.isFinite),s.id)
    let min=Infinity,max=-Infinity,masonry=false
    for(let i=0;i<v.length;i+=VERTEX_STRIDE){
      min=Math.min(min,v[i+1])
      max=Math.max(max,v[i+1])
      masonry||=v[i+9]===14
      assert.ok(Math.abs(Math.hypot(v[i+3],v[i+4],v[i+5])-1)<1e-5,s.id)
    }
    assert.ok(min<0&&min>-10&&max>4&&max<50&&masonry,s.id)
    for(let i=0;i<ix.length;i+=3){
      const a=ix[i]*VERTEX_STRIDE,b=ix[i+1]*VERTEX_STRIDE,c=ix[i+2]*VERTEX_STRIDE
      const u=v[b]-v[a],w=v[b+1]-v[a+1],x=v[b+2]-v[a+2]
      const d=v[c]-v[a],e=v[c+1]-v[a+1],f=v[c+2]-v[a+2]
      assert.ok(Math.hypot(w*f-x*e,x*d-u*f,u*e-w*d)>1e-6,s.id)
    }
    total+=n
    triangles+=ix.length/3
  }
  assert.ok(total<300000)
  t.diagnostic([landmarks.length+' sites',total+' vertices',triangles+' triangles',
    buildings.length+' masses',period.zones.length+' zones',period.routes.length+' traces'].join(', '))
})

// Intersect the actual transformed triangles with a horizontal section.
// Compare a straight line into the far wall with the turned street.
function section(s,y){
  const [x,z]=anchor(s)
  const {vertices:v,indices:ix}=mesh(s),segments=[]
  for(let i=0;i<ix.length;i+=3){
    const line=[]
    for(let j=0;j<3;j++){
      const a=ix[i+j]*VERTEX_STRIDE,b=ix[i+(j+1)%3]*VERTEX_STRIDE
      if((v[a+1]>y)===(v[b+1]>y))continue
      const t=(y-v[a+1])/(v[b+1]-v[a+1])
      line.push([x+v[a]+t*(v[b]-v[a]),z+v[a+2]+t*(v[b+2]-v[a+2])])
    }
    if(line.length===2)segments.push(line)
  }
  return segments
}

test('Bab al-Khalil retains its turn through both doors',()=>{
  const road=period.routes.find(r=>r.name==='Bab al-Khalil')
  for(const height of [1.51,2.42]){
    const lines=section(site('jaffa'),height)
    for(let i=1;i<road.points.length;i++){
      assert.ok(!lines.some(e=>crosses([road.points[i-1],road.points[i]],e)),String(i))
    }
    assert.ok(lines.some(e=>crosses([[-327,36.5],[-317,46.5]],e)))
  }
})


test('the other open gates agree with their approach streets',()=>{
  for(const [key,name] of [
    ['damascus','Damascus Gate'],
    ['dung','Path down to the Dung Gate'],
    ['zion','Street of the Armenians'],
    ['lions','The road to Saint Stephen’s Gate'],
  ]){
    const lines=section(site(key),1.64)
    const road=period.routes.find(r=>r.name===name)
    assert.ok(lines.length>0,key)
    for(let i=1;i<road.points.length;i++){
      assert.ok(!lines.some(e=>crosses([road.points[i-1],road.points[i]],e)),key+' '+i)
    }
  }
})
