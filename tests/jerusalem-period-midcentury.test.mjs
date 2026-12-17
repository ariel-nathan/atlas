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
  assert.equal(grade(xy(byId('maghrebi'))),729)
  for(const along of [-13,0,13]){
    assert.equal(grade(wallPoint(-1.9,along)),729)
    assert.equal(grade(wallPoint(8,along)),739)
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

function segmentDistance(p,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1]
  const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)))
  return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t)
}

test('both legs of the Jaffa passage remain open at walking height',()=>{
  const [x,z]=xy(byId('jaffa')), c=Math.cos(.82),s=Math.sin(.82)
  const local=([east,south])=>[(east-x)*c-(south-z)*s,(east-x)*s+(south-z)*c]
  const wall=period.routes.find(r=>r.name.includes('Jaffa to New Gate'))
  const [join,away]=wall.points.map(local)
  assert.ok(join[0]>3.7&&join[0]<5.4&&Math.abs(join[1])<.5,'wall meets corner')
  for(let t=-24;t<=0;t+=.5)assert.ok(segmentDistance([0,t],join,away)>wall.width/2+1.42)
  // Intersect triangles with each horizontal plane and test the cross
  // sections against a corridor through the turn. A vertex-only check
  // misses a solid wall or a face stretched across the entrance.
  const {vertices:v,indices}=meshes.get('jaffa')
  for(const level of [.53,1.72,3.01]){
    const cut=[]
    for(let i=0;i<indices.length;i+=3){
      const hits=[]
      for(let j=0;j<3;j++){
        const a=indices[i+j]*stride,b=indices[i+(j+1)%3]*stride
        if((v[a+1]<level)===(v[b+1]<level))continue
        const u=(level-v[a+1])/(v[b+1]-v[a+1])
        const X=v[a]+(v[b]-v[a])*u,Z=v[a+2]+(v[b+2]-v[a+2])*u
        hits.push([X*c-Z*s,X*s+Z*c])
      }
      if(hits.length===2)cut.push(hits)
    }
    assert.ok(cut.length>0)
    for(let t=-12;t<=14;t+=.25){
      const p=t<=5.4?[0,t]:[t-5.4,5.4]
      for(const [a,b] of cut)if(segmentDistance(p,a,b)<1.44)assert.fail('blocked gate at '+p)
    }
  }
})

test('the railway approaches the western platform and clears the station',()=>{
  const [x,z]=xy(byId('station'))
  assert.ok(Math.hypot(x+617,z-1059)<.25)
  // Centre of the small northern pavilion on the 1935 survey, sheet 14 C.
  assert.ok(Math.hypot(x+615.5,z-1061)<3)
  const pad=period.pads.find(p=>inside([x,z],p.outline))
  assert.ok(Math.abs(pad.altitude-753.814)<.001)
  const rail=period.routes.find(r=>r.kind==='rail')
  const [a,b]=rail.points
  assert.ok(a[1]<z-32&&b[1]>z+71&&a[0]<x&&b[0]<x)
  assert.ok(Math.abs(Math.atan2(b[0]-a[0],b[1]-a[1])-.062)<.001)
  // Check the actual west edge of the mesh against the full track width.
  const v=meshes.get('station').vertices
  let gap=Infinity
  for(let j=0;j<v.length;j+=stride){
    const p=[x+v[j],z+v[j+2]]
    assert.ok(inside(p,pad.outline),'station off its platform')
    gap=Math.min(gap,segmentDistance(p,a,b)-rail.width/2)
  }
  assert.ok(gap>.5&&gap<1.6,'platform and track spacing')
  for(const road of period.routes.filter(r=>r.kind==='street'||r.kind==='lane')){
    for(let j=1;j<road.points.length;j++){
      assert.ok(segmentDistance([x,z],road.points[j-1],road.points[j])>road.width/2+12,road.name)
    }
  }
})

test('the raised passenger hall is distinct from the broad southern warehouse',()=>{
  const v=meshes.get('station').vertices
  const s=Math.sin(.062),c=Math.cos(.062)
  let top=0,goods=0,canopy=0
  const hall=[],wings=[]
  for(let j=0;j<v.length;j+=stride){
    const along=v[j]*s+v[j+2]*c,west=-v[j]*c+v[j+2]*s,y=v[j+1]
    if(y>8.4)assert.ok(Math.abs(along)<4.6&&Math.abs(west)<4.6,'northern gable')
    if(Math.abs(along)<4.6&&Math.abs(y-8.26)<.001)hall.push([along,west])
    if(along< -10&&Math.abs(y-4.57)<.001)wings.push(west)
    if(y>3.8&&along<20)canopy=Math.max(canopy,west)
    if(along>26&&west< -4)goods=Math.max(goods,y)
    top=Math.max(top,y)
  }
  const span=values=>Math.max(...values)-Math.min(...values)
  const primary=hall.filter(([u,w])=>Math.abs(u)<4.11&&Math.abs(w)<4.16)
  assert.ok(Math.abs(span(primary.map(p=>p[0]))-8.2)<.01)
  assert.ok(Math.abs(span(primary.map(p=>p[1]))-8.3)<.01)
  assert.ok(Math.abs(span(wings)-6.4)<.01)
  assert.ok(canopy-3.2>5&&canopy-3.2<6.1)
  assert.ok(top>9&&top<11&&goods>5&&goods<8)
})

test('retained Old City control points remain on their historic buildings',()=>{
  for(const [id,lon,lat,limit] of [
    ['hurva',35.231377,31.775321,2],['redeemer',35.23056,31.77789,3],
    ['dormition',35.228991,31.772155,2],['damascus',35.230408,31.781619,2],
    ['jaffa',35.2275435,31.7766282,1]
  ]){
    const [x,z]=xy(byId(id)),[u,v]=ll(lon,lat)
    assert.ok(Math.hypot(x-u,z-v)<limit,id)
  }
  const [x,z]=xy(byId('dormition')),[u,w]=ll(35.228662,31.77189)
  const {vertices:v}=meshes.get('dormition')
  let peak=0
  for(let j=0;j<v.length;j+=stride)if(Math.hypot(v[j]+x-u,v[j+2]+z-w)<2)peak=Math.max(peak,v[j+1])
  assert.ok(peak>42,'detached tower southwest of the abbey')
})

const route=name=>{
  const t=period.routes.find(r=>r.name===name)
  assert.ok(t,name)
  return t
}
const linked=(road,p)=>road.points.some(([x,z])=>Math.hypot(x-p[0],z-p[1])<1e-4)

test('station forecourt joins the two forks and the printing office circle',()=>{
  const circle=route('Circle at the printing office'),front=route('Station forecourt')
  assert.deepEqual(circle.points[0],circle.points.at(-1))
  assert.ok(inside([-475,1083],circle.points))
  for(const [name,end] of [['Hebron Road',-1],['Hebron Road south of the circle',0],['East of the station circle',0]]){
    assert.ok(linked(circle,route(name).points.at(end)),name)
  }
  assert.ok(linked(circle,front.points[0]))
  assert.ok(linked(route('Hebron Road'),front.points.at(-1)))
  assert.ok(linked(front,route('Lane to the khan').points[0]))
  const emek=route('Emek Refaim Street'),bethlehem=route('Bethlehem Road')
  assert.ok(linked(emek,route('King David Street').points.at(-1)))
  assert.ok(linked(emek,bethlehem.points[0]))
  assert.ok(linked(emek,route('Lloyd George Street').points[0]))
  assert.ok(linked(bethlehem,route('Lloyd George Street').points.at(-1)))
  assert.ok(linked(emek,route('Northern colony cross street').points[6]))
})

test('garden houses, former printing office and cinema leave the full street widths free',()=>{
  const precinct=period.buildings.filter(b=>b.points.every(([x,z])=>x> -1120&&x< -370&&z>810&&z<1500))
  const colony=precinct.filter(b=>b.kind==='tiled'&&b.points[0][0]< -675)
  assert.ok(precinct.length>=130&&colony.length>=70)
  for(const pt of [[-492,882],[-460,857],[-837,1346],[-522,1093],[-521,1112],[-790,1120],[-569,1055]]){
    assert.ok(precinct.some(b=>inside(pt,b.points)),String(pt))
  }
  // Centerline crossings are tested separately. The minimum between two
  // disjoint segments is attained by an endpoint on at least one of them.
  const streets=period.routes.filter(r=>r.points.some(([x,z])=>x> -1300&&x< -250&&z>650&&z<1650))
  for(const {points:b} of precinct)for(const r of streets){
    for(let j=1;j<r.points.length;j++){
      const a=r.points[j-1],c=r.points[j]
      for(let k=0;k<b.length;k++){
        const s=b[k],t=b[(k+1)%b.length]
        if(Math.min(segmentDistance(a,s,t),segmentDistance(c,s,t),segmentDistance(s,a,c))<=r.width*.5+.4){
          assert.fail(r.name+' near '+s)
        }
      }
    }
  }
})

test('St Andrew’s tower, the chapel bell and both lower school roofs hold their relative positions',()=>{
  const peak=(id,dx,dz,r)=>{
    let top=0
    const v=meshes.get(id).vertices
    for(let j=0;j<v.length;j+=stride)if(Math.hypot(v[j]-dx,v[j+2]-dz)<r)top=Math.max(top,v[j+1])
    return top
  }
  const [sx,sz]=xy(byId('scots')),[cx,cz]=xy(byId('colony'))
  assert.ok(Math.hypot(sx+546,sz-892)<1)
  assert.ok(Math.hypot(cx+708,cz-1095)<1)
  const tower=peak('scots',-.58,10,5.3),dome=peak('scots',18.56,3.2,4)
  assert.ok(tower>20&&dome>14&&dome<tower-4)
  const bell=peak('colony',-5.4,6.24,2)
  assert.ok(bell>12&&bell<15)
  for(const [x,z] of [[5.5,19.85],[-19.4,25.7]]){
    const school=peak('colony',x,z,10)
    assert.ok(school>8&&school<bell-1)
  }
})

test('the entire lane fits through the khan arch at walking height',()=>{
  const lane=route('Lane to the khan'),[x,z]=xy(byId('khan'))
  const {vertices:v,indices}=meshes.get('khan')
  const a=lane.points[0],b=lane.points.at(-1)
  assert.ok(a[0]<x-20&&b[0]>x-17&&lane.width>=2.8)
  assert.ok(Math.abs(a[1]-z+15)<.1&&b[1]===a[1])
  // Clip every face to horizontal sections. A low lintel or a solid
  // infill across the opening would block the center even with clear corners.
  for(const h of [.32,1.66,2.4]){
    let min=Infinity
    for(let j=0;j<indices.length;j+=3){
      const cut=[]
      for(let k=0;k<3;k++){
        const s=indices[j+k]*stride,t=indices[j+(k+1)%3]*stride
        if((v[s+1]<h)===(v[t+1]<h))continue
        const f=(h-v[s+1])/(v[t+1]-v[s+1])
        cut.push([x+v[s]+(v[t]-v[s])*f,z+v[s+2]+(v[t+2]-v[s+2])*f])
      }
      if(cut.length!==2)continue
      const [u,w]=cut
      for(let i=0;i<=32;i++)min=Math.min(min,segmentDistance([a[0]+(b[0]-a[0])*i/32,a[1]],u,w))
    }
    assert.ok(min>lane.width*.5+.18&&min<2.1)
  }
})

// Compare the mesh in the survey axes of the lid. XYZ offsets are the
// difference of the two projected sites and their individual support grades.
function campusVertices(id){
  const [dx,dy,dz]=id==='museum'?[117.3045,5.9,143.4291]:[0,0,0]
  const {vertices:v}=meshes.get(id), pts=[]
  for(let i=0;i<v.length;i+=stride)pts.push([dx+v[i],dy+v[i+1],dz+v[i+2]])
  return pts
}

test('the lid, flared opening, opposing wall and recessed stair use the 1965 dimensions',()=>{
  const lid=byId('shrine'), pts=campusVertices('shrine')
  assert.ok(Math.abs(lid.lon-35.2029114)<1e-7&&Math.abs(lid.lat-31.7734431)<1e-7)
  const ring=(r,h)=>pts.filter(([x,y,z])=>Math.abs(Math.hypot(x,z)-r)<.001&&Math.abs(y-h)<.001)
  assert.ok(ring(10.78,1.86).length>=44)
  assert.ok(ring(.9525,9.12).length>=44)
  for(const x of [21.945,23.775])for(const y of [-4.14,8.05])for(const z of [-9.1,9.1]){
    assert.ok(pts.some(([a,b,c])=>Math.hypot(a-x,b-y,c-z)<.001))
  }
  const stair=pts.filter(([x,,z])=>Math.abs(x-25.055)<.001&&z>=6&&z<=16)
  const levels=new Set(stair.map(([,y])=>y.toFixed(3)))
  assert.equal(levels.size,26)
  assert.ok(levels.has('-4.140')&&levels.has('0.300'))
})

test('the five flights reach the upper plaza and the original roof grid retains its surveyed offsets',()=>{
  const pts=campusVertices('museum'), [x,z]=xy(byId('museum'))
  assert.ok(Math.hypot(x+2543.69,z-537.53)<.5)
  const edge=pts.filter(([x,y,z])=>Math.abs(x-85.9)<.001&&y>0&&z>=32&&z<144)
  const levels=new Set(edge.map(([,y])=>y.toFixed(3)))
  assert.ok(levels.has('0.300')&&levels.has('6.400')&&levels.size===36)
  // Eight facets drain to a common support. Check both ranges and the
  // three retained roofs on the archaeology wing at 11.2 m spacing.
  for(const [a,b] of [[99.8,60.8],[111,72],[138.1,94.4],[143.7,105.6],
                      [132.5,111.2],[121.3,184],[132.5,195.2],[132.5,262.4]]){
    const drain=pts.filter(([x,y,z])=>y>8.9&&Math.hypot(a-x,b-z)<.01)
    assert.equal(drain.length,8,'support '+a+','+b)
  }
  assert.ok(pts.every(([,y,z])=>y<8.9||z<269))
})

test('the lower plaza and patio retain distinct levels and the roads stay clear of both roof groups',()=>{
  const grade=(x,z)=>period.pads.find(q=>inside([x,z],q.outline))?.altitude
  for(const x of [-2640,-2620]){
    for(const z of [380,400])assert.equal(grade(x,z),774.51)
    assert.equal(grade(x,420),779)
  }
  assert.equal(grade(...xy(byId('shrine'))),779)
  assert.equal(grade(...xy(byId('museum'))),784.9)
  assert.ok(linked(route('Givat Ram and the museum approach'),route('Museum boulevard').points[0]))
  assert.ok(linked(route('Museum boulevard'),route('Approach to the lower museum terrace').points[0]))
  assert.ok(linked(route('Museum boulevard'),route('Gallery hillside path').points[0]))
  const paths=period.routes.filter(r=>r.points.some(([x,z])=>x> -2750&&x< -2400&&z>250&&z<710))
  for(const id of ['museum','shrine'])for(const [x,y,z] of campusVertices(id)){
    if(y<(id==='museum'?8:1.05))continue
    for(const {points,width,name} of paths)for(let j=1;j<points.length;j++){
      const d=segmentDistance([x-2661,z+394.102],points[j-1],points[j])
      if(d<width*.5+5)assert.fail(name+' near '+id)
    }
  }
})

// Cut a section across the actual triangles. Start at the western toe,
// then follow only surfaces with a shared position AND height. A detached
// platform or missing uphill return breaks the chain.
const gardenMesh=campusVertices('museum')
function hillSlice(z,walkX){
  const {indices,vertices}=meshes.get('museum'),pieces=[]
  let meetsWalk=false
  for(let i=0;i<indices.length;i+=3){
    if(vertices[indices[i]*stride+4]<=0)continue
    const p=gardenMesh[indices[i]],q=gardenMesh[indices[i+1]],r=gardenMesh[indices[i+2]]
    if(Math.min(p[0],q[0],r[0])>73||Math.min(p[2],q[2],r[2])>z||Math.max(p[2],q[2],r[2])<=z)continue
    const ends=[]
    for(const [a,b] of [[p,q],[q,r],[r,p]]){
      if((a[2]>z)===(b[2]>z))continue
      const t=(z-a[2])/(b[2]-a[2])
      ends.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])
    }
    ends.sort((a,b)=>a[0]-b[0])
    if(walkX!==undefined&&ends[0][0]<=walkX&&walkX<=ends[1][0]){
      const color=indices[i]*stride+6
      if([214,201,175].every((c,k)=>Math.round(vertices[color+k]*255)===c))meetsWalk=true
    }
    if(ends[1][0]-ends[0][0]>1e-5)pieces.push(ends)
  }
  if(walkX!==undefined)assert.ok(meetsWalk,'approach misses the gravel walk at '+walkX+','+z)
  pieces.sort(([a],[b])=>a[0]-b[0])
  const walk=[pieces[0][0]]
  for(const [a,b] of pieces){
    const [x,y]=walk.at(-1)
    if(Math.hypot(a[0]-x,a[1]-y)<.0001)walk.push(b)
  }
  return walk
}

test('five retaining fronts descend westward and the gravel continues into the hill',()=>{
  const bows=[[-47.8,103.2],[-16.9,147.1],[26.9,167.1],[-61.8,182.2],[-3.6,270.2]]
  for(const [x,z] of bows){
    const chain=hillSlice(z)
    // The retaining face climbs steeply eastwards to the crest. Short
    // intermediate points come from the diagonal of the triangulation.
    assert.ok(chain.some(([u,v],i)=>i&&Math.abs(u-x)<.35&&v-chain[i-1][1]>u-chain[i-1][0]),'bow near '+x+','+z)
  }
  for(let z=71.3;z<299;z++){
    const line=hillSlice(z)
    assert.ok(line.at(-1)[0]>69,'open terrace at '+z)
    for(let i=1;i<line.length;i++){
      const [x,y]=line[i],[u,h]=line[i-1]
      assert.ok(y-h>-(x-u)*.6-.001,'uphill cliff at '+x+','+z)
    }
  }
  // The shared terrain engine samples points above two metres as part
  // of the building. The plantings must stay out of the gallery hull.
  assert.ok(gardenMesh.every(([x,y,z])=>x>72||z<65||y<7.9))
})

test('garden paths reach both ends of the gravel walks and join the court at its paving',()=>{
  for(const [name,link] of [
    ['Walk above the sculpture garden','Garden path south of the Shrine'],
    ['Walk to the western terraces','Garden path south of the Shrine'],
    ['Walk around the south garden','Gallery hillside path'],
    ['Return to the upper terraces','Walk around the south garden']
  ]){
    const path=route(name),[u,v]=path.points.at(-1)
    assert.ok(linked(route(link),path.points[0]))
    const x=u+2661,z=v-394.102,line=hillSlice(z,x)
    assert.ok(line[0][0]<x&&line.at(-1)[0]>x,name)
  }
  for(const [x,z,level] of [[61.7,117.8,5.29],[71.45,157.5,6.4],[66.5,171.3,6.53],[71.45,179.5,6.4]]){
    const line=hillSlice(z),j=line.findIndex(([u])=>u>=x)
    assert.ok(j>0)
    const [a,b]=line[j-1],[c,d]=line[j]
    assert.ok(Math.abs(b+(d-b)*(x-a)/(c-a)-level)<.1,'garden link at '+z)
  }
})

const gateAngle=40.7*Math.PI/180
const gateLocal=([x,z])=>[
  (x+63.1)*Math.cos(gateAngle)-(z+517.2)*Math.sin(gateAngle),
  (x+63.1)*Math.sin(gateAngle)+(z+517.2)*Math.cos(gateAngle)
]

function gateSection(y){
  const {vertices:v,indices}=meshes.get('damascus')
  const [east,south]=xy(byId('damascus')),cuts=[]
  for(let i=0;i<indices.length;i+=3){
    const hits=[]
    for(let j=0;j<3;j++){
      const a=stride*indices[i+j],b=stride*indices[i+(j+1)%3]
      if((v[a+1]<y)===(v[b+1]<y))continue
      const t=(y-v[a+1])/(v[b+1]-v[a+1])
      hits.push(gateLocal([east+v[a]+(v[b]-v[a])*t,south+v[a+2]+(v[b+2]-v[a+2])*t]))
    }
    if(hits.length===2)cuts.push(hits)
  }
  return cuts
}

test('Damascus Gate joins both wall ends at the recessed 41.85 m front',()=>{
  const [left,right]=[route('Northwest wall').points.at(-1),
    route('Northern wall · east of Damascus Gate').points[0]].map(gateLocal)
  assert.ok(left[0]< -19&&left[0]> -20.93&&left[1]>0&&left[1]<3.9)
  assert.ok(right[0]>19&&right[0]<20.93&&right[1]>0&&right[1]<3.9)
  const cuts=gateSection(2.1)
  const near=p=>cuts.some(([a,b])=>segmentDistance(p,a,b)<.03)
  assert.ok(near([-20.93,-5.78])&&near([20.93,-5.88]))
  assert.ok(near([-1.95,0])&&near([2.18,0]))
  assert.ok(near([6.99,17.04])&&near([10.13,17.04]))
  assert.ok(near([0,9.55]),'wall at the back of the cross hall')
})

test('the passage at Bab al-Amud leaves the full lane open at both turns',()=>{
  const path=route('Passage of Bab al-Amud'),[start,bend,east,exit]=path.points.map(gateLocal)
  assert.ok(Math.abs(start[0])<.01&&Math.abs(start[1]+3.06)<.01)
  assert.ok(Math.abs(bend[1]-6)<.1&&Math.abs(east[1]-bend[1])<.01&&Math.abs(east[0]-8.54)<.01)
  assert.ok(Math.abs(exit[0]-east[0])<.01&&exit[1]>17)
  // Intersect each horizontal slice with the actual triangles. Check
  // ankles through head height as the floor drops through the building.
  // The first sample's clearance circle touches the foot of the stair.
  const toe=[0,start[1]+path.width/2]
  for(const [a,b,floor] of [[toe,bend,1.61],[bend,east,.3],[east,exit,-.54]]){
    for(const height of [.25,1.19,2.06]){
      const cuts=gateSection(floor+height)
      assert.ok(cuts.length>0)
      for(let k=0;k<=70;k++){
        const p=a.map((v,i)=>v+(b[i]-v)*k/70)
        for(const [s,t] of cuts)if(segmentDistance(p,s,t)<path.width/2)assert.fail('blocked bend at '+p)
      }
    }
  }
})

test('the shops clear both branches and their common descent to the fork',()=>{
  const passage=route('Passage of Bab al-Amud'),lane=route('Descent to the market fork')
  const west=route('Khan al-Zeit'),east=route('Al-Wad')
  assert.deepEqual(lane.points[0],passage.points.at(-1))
  assert.deepEqual(lane.points.at(-1),[-17,-457])
  assert.deepEqual(lane.points.at(-1),west.points[0])
  assert.deepEqual(lane.points.at(-1),east.points[0])
  for(const [name,k] of [['Cotton merchants',0],['Iron Gate street',0],['Northern hara road',0],
    ['The tanners’ lane',-1],['Bazaar steps',-1],['Street of the Hospice',-1],['Via Dolorosa',6]]){
    assert.ok(linked(east,route(name).points.at(k)),name)
  }
  const fronts=period.buildings.filter(b=>b.points.every(([x,z])=>x> -79&&x<12&&z> -530&&z< -437))
  assert.ok(fronts.length>=16)
  for(const r of [passage,lane,west,east]){
    for(let i=1;i<r.points.length;i++){
      const a=r.points[i-1],b=r.points[i]
      for(const {points} of fronts)for(let j=0;j<points.length;j++){
        const u=points[j],v=points[(j+1)%points.length]
        assert.ok(Math.min(segmentDistance(a,u,v),segmentDistance(b,u,v),
          segmentDistance(u,a,b),segmentDistance(v,a,b))>=r.width/2,r.name+' near '+u)
      }
    }
  }
})

test('the lower doorway, fork, al-Wad and Cotton junction follow the measured descent',()=>{
  const entrance=period.pads.find(p=>inside([-63.1,-517.2],p.outline))
  assert.equal(entrance.altitude,753.72)
  const mark=byId('damascus'),[x,z]=xy(mark)
  const middle=period.pads.find(p=>inside([x,z],p.outline)).altitude
  assert.equal(middle,752.25)
  const support=([u,v])=>middle+mark.footing(u-x,v-z)
  assert.ok(Math.abs(support([-63.1,-517.2])-753.72)<.01)
  assert.ok(Math.abs(support(route('Passage of Bab al-Amud').points[3])-750.58)<.02)
  const ground=period.grade(()=>12)
  for(const [u,v,ft] of [[-21,-477,2449],[-17,-457,2442.1],[50.5,-382,2427],
    [93,-332,2418],[120,-300,2413],[180,-227,2407],[203.5,-115,2400],
    [-22.7,-417,2440],[-21.2,-359,2453],[-16,-309,2457]]){
    assert.ok(Math.abs(750+ground(u,v)-ft*.3048)<.13,'level near '+u+','+v)
  }
  let last=750.58
  for(const r of [route('Descent to the market fork'),route('Al-Wad')]){
    for(let i=1;i<r.points.length;i++){
      const [x,z]=r.points[i-1],[u,v]=r.points[i]
      const n=Math.ceil(2*Math.hypot(x-u,z-v))
      for(let k=1;k<=n;k++){
        const h=750+ground(x+(u-x)*k/n,z+(v-z)*k/n)
        assert.ok(h<=last+.001,r.name+' rose at segment '+i)
        last=h
      }
    }
  }
  assert.ok(Math.abs(last-729)<.1)
  for(const p of [[-2661,394],[-617,1059],[-300,-28],[420,110],[0,-640]]){
    assert.equal(ground(...p),12)
  }
})
