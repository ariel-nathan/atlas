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
function distanceToSegment([x,z],[[a,b],[c,d]]){
  const dx=c-a,dz=d-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  return Math.hypot(x-a-t*dx,z-b-t*dz)
}
function separation(first,second){
  if(crosses(first,second))return 0
  return Math.min(...first.map(p=>distanceToSegment(p,second)),...second.map(p=>distanceToSegment(p,first)))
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

test('the 1865 shorelines follow Wilson’s survey and separate wet and dry basins',()=>{
  const ponds=period.zones.filter(z=>z.use==='water')
  const at=(x,z)=>ponds.find(p=>inside([x,z],p.points))
  const area=points=>Math.abs(edges(points).reduce((sum,[[x,z],[u,v]])=>sum+x*v-u*z,0))/2
  const mamilla=at(-983,-108)
  assert.equal(mamilla?.name,'Mamilla pool')
  assert.ok(Math.abs(area(mamilla.points)-89*59)<100)
  const half=east=>mamilla.points.filter(([x])=>(x>-983)===east)
  const meanZ=ps=>ps.reduce((sum,p)=>sum+p[1],0)/ps.length
  const xMid=mamilla.points.reduce((sum,p)=>sum+p[0],0)/mamilla.points.length
  assert.ok(Math.hypot(xMid+983.5,meanZ(mamilla.points)+108.3)<3)
  const southwardShift=meanZ(half(true))-meanZ(half(false))
  assert.ok(southwardShift>5&&southwardShift<10)
  const upper=at(343,686)
  assert.equal(upper?.name,'Pool of Siloam')
  assert.ok(area(upper.points)>30&&area(upper.points)<50)
  assert.equal(at(595,-479)?.name,'Birket Sitti Maryam')
  assert.equal(at(-699,-542)?.name,'Russian property reservoir')
  assert.equal(at(-190,-32)?.name,'Hezekiah’s Pool')
  for(const [x,z,use] of [[367,737,'garden'],[-444,530,'open'],[488,-379,'open']]){
    assert.equal(at(x,z),undefined)
    assert.ok(period.zones.some(q=>q.use===use&&inside([x,z],q.points)))
  }
  const conflicts=[...buildings,...period.zones.filter(q=>['garden','grove','cemetery'].includes(q.use))]
  for(const p of ponds)assert.ok(!conflicts.some(q=>overlap(p.points,q.points)),p.name)
})

test('every route clears the shoreline and coping across its full width',t=>{
  const failures=[]
  for(const pool of period.zones.filter(p=>p.use==='water')){
    const rim=edges(pool.points)
    // The coping reaches .325 m out and extends .2 m beyond each corner.
    const lip=Math.hypot(.325,.2)
    let gap=Infinity,nearest
    for(const route of period.routes){
      let distance=Infinity
      for(let i=1;i<route.points.length;i++){
        const section=[route.points[i-1],route.points[i]]
        if(section.some(p=>inside(p,pool.points)))distance=0
        for(const e of rim)distance=Math.min(distance,separation(section,e))
      }
      const clearance=distance-route.width/2-lip
      if(clearance<=0)failures.push(route.name+' encroaches on '+pool.name)
      if(clearance<gap){gap=clearance;nearest=route.name}
    }
    t.diagnostic(pool.name+' has '+gap.toFixed(2)+' m clearance from '+nearest)
  }
  assert.deepEqual(failures,[])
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

test('Mamilla keeps the surface separate from the retaining walls, steps and cemetery',()=>{
  const pool=period.zones.find(p=>p.name==='Mamilla pool')
  const grade=period.pads.find(q=>inside(anchor(site('mamilla')),q.outline))
  assert.equal(grade.altitude,770.85)
  assert.ok(pool.points.every(p=>inside(p,grade.outline)))
  assert.ok(!inside(anchor(site('mamilla')),pool.points))
  assert.ok(Math.min(...edges(pool.points).map(e=>distanceToSegment(anchor(site('mamilla')),e)))<5)
  assert.ok(period.pads.some(q=>q.altitude>grade.altitude+3&&inside(anchor(site('kubakiyya')),q.outline)))
  // Walk a ray out of the wet area toward each wall just above the water.
  // Repeat halfway up. A crack or a misplaced bank would leave a ray clear.
  const center=[-983.5,-108]
  for(const y of [.11,1.52]){
    const walls=section(site('mamilla'),y)
    for(const [a,b] of edges(pool.points)){
      for(const t of [.12,.29,.51,.79,.88]){
        const point=a.map((v,j)=>v+(b[j]-v)*t)
        const far=point.map((v,j)=>v+.07*(v-center[j]))
        assert.ok(walls.some(e=>crosses([center,far],e)),String(point))
      }
    }
  }
  const {vertices:v,indices:ix}=mesh(site('mamilla'))
  const [x,z]=anchor(site('mamilla')),west=new Set(),east=new Set()
  for(let i=0;i<ix.length;i+=3){
    const [a,b,c]=[ix[i],ix[i+1],ix[i+2]].map(k=>k*VERTEX_STRIDE)
    assert.notEqual(v[a+9],15,'The shared basin supplies the water')
    if(v[a+4]<.999||v[a+1]<.1||v[a+1]>3.03)continue
    const u=x+v[a],w=z+v[a+2]
    const length=Math.max(...[[a,b],[b,c],[c,a]].map(([m,n])=>Math.hypot(v[m]-v[n],v[m+2]-v[n+2])))
    if(u< -1025&&w> -91&&w< -80&&length>1.51&&length<1.73)west.add(v[a+1])
    if(u> -945&&w> -82&&w< -73&&length>1.97&&length<2.19)east.add(v[a+1])
  }
  assert.ok(west.size>=14&&east.size>=14,'Two worn flights of different widths')
})

test('the complete Mamilla and al-Kubakiyya models clear the approaches',()=>{
  for(const key of ['mamilla','kubakiyya']){
    const s=site(key),[x,z]=anchor(s),v=mesh(s).vertices
    let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity
    for(let i=0;i<v.length;i+=VERTEX_STRIDE){
      minX=Math.min(minX,x+v[i]);maxX=Math.max(maxX,x+v[i])
      minZ=Math.min(minZ,z+v[i+2]);maxZ=Math.max(maxZ,z+v[i+2])
    }
    // Include buried skirts, outlying slabs and the road's full width.
    const box=[[minX,minZ],[maxX,minZ],[maxX,maxZ],[minX,maxZ]]
    for(const r of period.routes){
      assert.ok(!r.points.some(p=>inside(p,box)),r.name)
      for(let j=1;j<r.points.length;j++){
        const line=[r.points[j-1],r.points[j]]
        assert.ok(edges(box).every(e=>separation(line,e)>r.width/2),r.name+' near '+s.name)
      }
    }
  }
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

// Cut vertical lines through the actual faces, using the surveyed route
// for direction and the two independent grade anchors for elevation.
function cottonSection(){
  const road=period.routes.find(r=>r.name==='The cotton portal')
  const [x,z]=road.points.at(-1),[a,b]=road.points[0]
  const length=Math.hypot(x-a,z-b),c=(x-a)/length,s=(b-z)/length
  assert.ok(Math.hypot(x-307.11,z+110.54)<.05)
  assert.ok(Math.abs(length-102.1)<.03)
  const faces=[]
  for(const key of ['cotton','cotton-market']){
    const siteModel=site(key),[dx,dz]=anchor(siteModel)
    const base=period.pads.find(p=>inside([dx,dz],p.outline)).altitude
    const {vertices:v,indices}=mesh(siteModel)
    for(let i=0;i<indices.length;i+=3){
      const p=[]
      for(let j=0;j<3;j++){
        const k=indices[i+j]*VERTEX_STRIDE,u=dx+v[k]-x,w=dz+v[k+2]-z
        p.push([u*c-w*s,u*s+w*c,base+v[k+1]])
      }
      const [[u,w,y],[r,t,h],[f,g,l]]=p
      const d=orientation(...p)
      if(Math.abs(d)<1e-7||Math.min(u,r,f)>11||Math.max(u,r,f)<-100||
        Math.min(w,t,g)>8.2||Math.max(w,t,g)<-8.2)continue
      faces.push({d,p,y,h,l,up:v[indices[i]*VERTEX_STRIDE+4]>.99,
        lo:Math.min(u,r,f),hi:Math.max(u,r,f),left:Math.min(w,t,g),right:Math.max(w,t,g)})
    }
  }
  return (u,w)=>{
    const found=[]
    for(const {d,p,y,h,l,up,lo,hi,left,right} of faces){
      if(u<lo||u>hi||w<left||w>right)continue
      const a=orientation(p[0],[u,w],p[2])/d,b=orientation(p[0],p[1],[u,w])/d
      if(a>=-1e-6&&b>=-1e-6&&a+b<=1.000001)found.push({y:y+a*(h-y)+b*(l-y),up})
    }
    return found
  }
}

test('the covered cotton market climbs in four, ten and ten steps through two open portals',()=>{
  const cut=cottonSection(),datum=feet=>738+(feet-2420.4)*.3048
  const floor=(u,v,y)=>{
    const hits=cut(u,v)
    const feet=hits.filter(h=>h.up&&Math.abs(h.y-y)<.05)
    assert.ok(feet.length,'Missing pavement at '+[u,v])
    assert.ok(!hits.some(h=>h.y>y+.075&&h.y<y+2.3),'Blocked passage at '+[u,v])
    return feet[0].y
  }
  const road=period.routes.find(r=>r.name==='The cotton portal')
  const valley=period.routes.find(r=>r.name==='Valley street')
  assert.ok(valley.points.some(([x,z])=>Math.hypot(x-road.points[0][0],z-road.points[0][1])<.01))
  const west=datum(2399.4),foot=datum(2406.9),sill=(foot+738)*.5
  const anchors=[[-97.76,west+.72],[-50.7,datum(2406.3)],[-35.2,datum(2406.2)],[-15.29,foot]]
  for(const v of [-road.width/2,0,road.width/2]){
    for(let i=0;i<4;i++)floor(-99.02+i*.36,v,west+.18*(i+1))
    for(let i=1;i<anchors.length;i++){
      const [a,y]=anchors[i-1],[b,h]=anchors[i]
      for(let j=0;j<80;j++)floor(a+(b-a)*j/80,v,y+(h-y)*j/80)
    }
    for(let i=0;i<10;i++)floor(-15.025+i*.53,v,foot+(sill-foot)*(i+1)/10)
    for(let j=0;j<110;j++)floor(-10.39+j*.104,v,sill)
    for(let i=0;i<10;i++)floor(1.38+i*.435,v,sill+(738-sill)*(i+1)/10)
  }
  for(const sign of [-1,1])for(let i=0;i<10;i++){
    floor(.62,sign*(4.02+i*.383),sill+(738-sill)*(i+1)/10)
  }
  // Ground-level openings have stone lintels and a roof pierced by light wells.
  assert.ok(cut(-6.5,0).some(h=>h.y>sill+5&&h.y<sill+5.6))
  assert.ok(cut(-98.12,0).some(h=>h.y>west+4&&h.y<west+6))
  let open=0,covered=0
  for(let u=-93;u<-18;u+=.2){
    if(cut(u,0).some(h=>h.y>737))covered++
    else open++
  }
  assert.ok(covered>250&&open>25)
})


test('the al-Wad approaches retain the fall to the market and no wall blocks either doorway',()=>{
  for(const [x,z,feet] of [[185,-225,2406.8],[196,-163,2402.3],[203.55,-114.6,2400],
    [207,-89,2399.4],[216,-40,2403]]){
    const pad=period.pads.find(p=>inside([x,z],p.outline))
    assert.ok(pad&&Math.abs(pad.altitude-738-(feet-2420.4)*.3048)<.16,String([x,z]))
  }
  const road=period.routes.find(r=>r.name==='The cotton portal')
  const [x,z]=road.points.at(-1),[a,b]=road.points[0],len=Math.hypot(x-a,z-b)
  const c=(x-a)/len,s=(b-z)/len
  const point=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
  for(const [key,h,start,end] of [
    ['cotton-market',2.53,-100,-93],
    ['cotton',-.35,-8.2,1.1],
  ]){
    const walls=section(site(key),h)
    for(const v of [-1.36,0,1.36]){
      const line=[point(start,v),point(end,v)]
      assert.ok(!walls.some(edge=>crosses(line,edge)),key+' at '+v)
    }
    const across=[point((start+end)/2,-4.8),point((start+end)/2,4.8)]
    assert.ok(walls.filter(edge=>crosses(across,edge)).length>=2,key)
  }
})

// Wilson city sheet, with the 2473.3-foot jamb mark used as the threshold
// proxy. The 738 m court datum is phased in at the bottom of al-Wad.
test('the 1865 descent follows the survey to both forks and the Cotton opening',()=>{
  const floor=period.grade(()=>17)
  const measured=(x,z)=>period.pads.find(p=>inside([x,z],p.outline))?.altitude??floor(x,z)+750
  for(const [x,z,feet,offset=0] of [
    [-100,-618,2491],[-87,-574,2481],[-92,-554,2479],[-63.1,-517.2,2473.3],
    [-44.3,-509.1,2462],[-21,-477,2449],[-17,-457,2442.1],
    [-24.5,-420,2440],[-20,-359.5,2453],[-16.4,-315,2467],[-11.8,-256,2464.9],
    [39,-396,2429],[50.5,-382,2427],[63,-367,2424],[93,-332,2418],
    [120,-300,2413,.12],[134,-286,2412,.15],[180,-227,2406.8,.262],
    [196,-163,2402.3,.262],[203.55,-114.6,2400,.262],[206.22,-94.85,2399.4,.262],
  ])assert.ok(Math.abs(measured(x,z)-feet*.3048-offset)<.23,'Level at '+[x,z])
  for(const p of [[-340,0],[-983.5,-108],[306,-110],[0,-860],[380,710]])assert.equal(floor(...p),17)
  const path=name=>period.routes.find(r=>r.name===name).points
  const fork=path('Damascus Gate').at(-1)
  for(const name of ['North–south market street','Valley street','Upper cross street']){
    assert.deepEqual(path(name)[0],fork)
  }
  const valley=path('Valley street')
  assert.ok(valley.some(p=>Math.hypot(p[0]-93,p[1]+332)<1))
  assert.ok(valley.some(p=>p.every((v,i)=>v===path('The road to Saint Stephen’s Gate')[0][i])))
  assert.deepEqual(path('Western approach to Damascus Gate').at(-1),path('Damascus Gate')[0])
  for(const name of ['Damascus Gate','Upper lane west of the square','Below the northern rock face',
    'Valley street','North–south market street','Street by the Austrian Hospice','Lane of the Hospice']){
    const road=path(name)
    for(let i=1;i<road.length;i++){
      const [x,z]=road[i-1],[a,b]=road[i],d=Math.hypot(a-x,b-z),n=Math.ceil(d/.25)
      let y=floor(x,z)
      for(let j=1;j<=n;j++){
        const u=x+(a-x)*j/n,v=z+(b-z)*j/n,k=floor(u,v),grade=(k-y)*n/d
        y=k
        if(v> -282||v< -550||u>86)continue
        assert.ok(Math.abs(grade)<.30,name+' grade near '+[u,v])
        if(name==='Damascus Gate'||name==='Valley street')assert.ok(grade<.015,name+' uphill')
      }
    }
  }
})

test('the Damascus Gate chamber blocks a direct crossing and clears both turns at street height',()=>{
  const s=site('damascus'),[x,z]=anchor(s),ground=period.grade(()=>0)
  assert.ok(Math.hypot(x+63.1,z+517.2)<.05)
  const c=Math.cos(.709),sin=Math.sin(.709)
  const local=(u,v)=>[x+c*u+sin*v,z-sin*u+c*v]
  const across=section(s,1.6)
  assert.ok(across.some(e=>crosses(e,[local(0,-2),local(0,12)])))
  for(const name of ['Damascus Gate','Upper lane west of the square','Below the northern rock face']){
    const road=period.routes.find(r=>r.name===name)
    for(let i=1;i<road.points.length;i++){
      const [u,v]=road.points[i-1],[a,b]=road.points[i],d=Math.hypot(a-u,b-v)
      const n=Math.ceil(d/.75)
      for(let j=0;j<=n;j++){
        const px=u+(a-u)*j/n,pz=v+(b-v)*j/n
        if(Math.hypot(px-x,pz-z)>57)continue
        const base=ground(px,pz)-ground(x,z)
        // The ordinary flat landmark bench must not override this fall.
        assert.ok(Math.abs(s.footing(px-x,pz-z)-base)<.012)
        const r=road.width*.5/d,dx=(b-v)*r,dz=(u-a)*r
        const cut=[[px-dx,pz-dz],[px+dx,pz+dz]]
        for(const y of [.55,1.62,2.25]){
          const walls=section(s,base+y)
          assert.ok(!walls.some(e=>crosses(e,cut)),name+' at '+[px,pz,y])
        }
      }
    }
  }
})

test('the hospice, its east return and the smaller block clear the roads around the junction',()=>{
  const near=buildings.filter(b=>b.points.every(([x,z])=>x>45&&x<170&&z> -419&&z< -315))
  assert.equal(near.length,3)
  for(const b of near)for(const road of period.routes)for(let i=1;i<road.points.length;i++){
    const segment=[road.points[i-1],road.points[i]]
    assert.ok(edges(b.points).every(e=>separation(e,segment)>road.width/2+1.5),road.name)
  }
})
