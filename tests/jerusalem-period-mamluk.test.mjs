import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshBuilder,VERTEX_STRIDE} from '../src/mesh.ts'
import {ll} from '../src/jerusalem/period.ts'
import p from '../src/jerusalem/periods/mamluk.ts'
import {pick} from '../src/jerusalem/periods/mamluk/survey.ts'
import {cotton} from '../src/jerusalem/periods/mamluk/streets.ts'
import {sepulchre} from '../src/jerusalem/periods/mamluk/sepulchre.ts'
import {upperCourt} from '../src/jerusalem/periods/mamluk/rock.ts'

const claim=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0023.json',import.meta.url)))
const [[w,s,e,n]]=claim.bounds
const [xmin,zmin]=ll(w,n),[xmax,zmax]=ll(e,s)
const within=([x,z])=>x>xmin&&x<xmax&&z>zmin&&z<zmax
const dist=([a,b],[u,v])=>Math.hypot(u-a,v-b)
const sites=new Map(p.landmarks.map(a=>[a.id.slice('mamluk-'.length),a]))
const anchor=id=>ll(sites.get(id).lon,sites.get(id).lat)
const edges=ps=>ps.map((a,i)=>[a,ps[(i+1)%ps.length]])
const signed=([x,z],[a,b],[u,v])=>(a-x)*(v-z)-(b-z)*(u-x)
const area=ps=>edges(ps).reduce((sum,[a,b])=>sum+signed([0,0],a,b)/2,0)

// Winding with shared edges excluded. Two districts can border the same lane.
function interior(pt,ps){
  let wind=0
  for(const [a,b] of edges(ps)){
    const d=signed(a,b,pt)
    if(Math.abs(d)<1e-6&&dist(a,pt)+dist(b,pt)-dist(a,b)<1e-6)return false
    if(a[1]<=pt[1]&&b[1]>pt[1]&&d>0)wind++
    if(a[1]>pt[1]&&b[1]<=pt[1]&&d<0)wind--
  }
  return wind!==0
}
function crosses([a,b],[c,d]){
  const opposite=(a,b,c,d)=>signed(a,b,c)*signed(a,b,d)<-1e-6
  return opposite(a,b,c,d)&&opposite(c,d,a,b)
}
function render(build){
  const m=new MeshBuilder()
  m.material=2
  build(m)
  assert.equal(m.material,2)
  assert.throws(()=>m.pop(),RangeError)
  return m.build()
}

test('The single 1490 date is tied to ATLAS-0023 and the named author',()=>{
  assert.equal(p.issue,'ATLAS-0023')
  assert.equal(p.issue,claim.id)
  assert.equal(p.id,claim.owner)
  assert.equal(p.style,'mamluk')
  assert.equal(p.year,1490)
  assert.equal(claim.from,'1490-01-01')
  assert.equal(claim.until,'1491-01-01')
  assert.ok(p.name.length<=30&&p.evidence.length>60)
  assert.equal(p.changes.length,3)
  assert.equal(sites.size,p.landmarks.length)
  assert.equal(sites.size,29)
  for(const [id,a] of sites){
    assert.equal('mamluk-'+id,a.id)
    assert.ok(a.name&&a.note.length>50&&a.note.length<=240,id)
    assert.ok(a.clear>0&&a.range>a.clear&&Number.isFinite(a.yaw)&&within(anchor(id)),id)
  }
  // Independent controls in geographic degrees. These allow for the width
  // of a building when the anchor is the court rather than the dome.
  for(const [id,lon,lat,r] of [
    ['rock',35.23543,31.778,13],['sepulchre',35.22972,31.77847,10],
    ['jaffa',35.22762,31.77663,8],['damascus',35.23036,31.78162,14],
    ['james',35.22905,31.77459,14],['qibli',35.235644,31.776238,2],
    ['cross',35.20828,31.772073,2]
  ])assert.ok(dist(anchor(id),ll(lon,lat))<r,id)
})

test('All polygons are simple and the developed districts have disjoint interiors',()=>{
  const developed=[]
  const errors=[]
  for(const {name,points,density,use,floors} of [
    ...p.zones,...p.pads.map(({outline:points},i)=>({name:'pad '+i,points}))
  ]){
    if(!points.every(within)||!(area(points)>0))errors.push(name+' scope or winding')
    const sides=edges(points)
    if(sides.some(a=>dist(...a)<.05||sides.some(b=>crosses(a,b))))errors.push(name+' geometry')
    if(!['dense','residential','suburb','ruin','village'].includes(use))continue
    assert.ok(density>0&&density<=1&&floors>=1&&floors<3,name)
    for(const b of developed){
      const overlaps=sides.some(a=>edges(b.points).some(c=>crosses(a,c)))||
        points.some(a=>interior(a,b.points))||b.points.some(a=>interior(a,points))
      if(overlaps)errors.push(name+' overlaps '+b.name)
    }
    developed.push({name,points,use})
  }
  assert.deepEqual(errors,[])
  assert.ok(developed.filter(a=>a.use==='village').length>=14)
  assert.ok(developed.some(a=>a.name.includes('Maghariba')&&interior(pick(1750,2265),a.points)))
  const basin=p.zones.find(a=>a.name==='Mamilla Pool')
  assert.ok(interior(ll(35.22062,31.77798),basin.points))
  assert.ok(area(basin.points)>5000&&area(basin.points)<5900)
})

test('A broken town perimeter coexists with the long Haram retaining walls',()=>{
  const [court]=p.pads
  assert.equal(court.altitude,739)
  for(const id of ['rock','qibli','chain','iron','ashrafiyya','qaytbay','northwest','northeast']){
    assert.ok(interior(anchor(id),court.outline),id)
  }
  let long=0,fragments=0
  for(const r of p.routes) {
    assert.ok(r.width>0&&r.points.length>=2&&r.points.every(within),r.name)
    assert.notEqual(r.kind,'rail')
    const lengths=r.points.slice(1).map((a,i)=>dist(a,r.points[i]))
    assert.ok(lengths.every(x=>x>.05),r.name)
    if(r.kind!=='wall')continue
    const length=lengths.reduce((a,b)=>a+b)
    if(r.name.includes('enclosure'))long+=length
    else {
      assert.ok(r.height<=3&&length<136,r.name)
      fragments+=length
    }
  }
  assert.ok(long>759&&long<842)
  assert.ok(fragments>400&&fragments<1100)
  for(const [name,id0,id1] of [['David Street','jaffa','three-lanes'],['Chain Street','three-lanes','chain']]){
    const r=p.routes.find(r=>r.name===name)
    assert.ok(dist(r.points[0],anchor(id0))<(id0==='three-lanes'?77:2))
    assert.ok(dist(r.points.at(-1),anchor(id1))<(id1==='three-lanes'?77:4))
  }
})

// Shortest separation of two closed line segments, including their endpoints.
function toSegment([x,z],[a,b],[c,d]){
  const dx=c-a,dz=d-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  return Math.hypot(x-a-t*dx,z-b-t*dz)
}
function separation([a,b],[c,d]){
  if(crosses([a,b],[c,d]))return 0
  return Math.min(toSegment(a,c,d),toSegment(b,c,d),toSegment(c,a,b),toSegment(d,a,b))
}

test('Land routes including their caps and full width clear every pool rim',()=>{
  const ponds=p.zones.filter(q=>q.use==='water')
  const upper=ponds.find(q=>q.name.includes('Siloam'))
  assert.ok(interior([339,681],upper.points),'small pool at the tunnel outlet')
  assert.ok(!interior([388,717],upper.points),'separate from the lower depression')
  const approach=p.routes.find(q=>q.name==='From the southern entrance to the spring')
  const end=approach.points.at(-1)
  // The walk still reaches the northwest corner within a few paces.
  assert.ok(dist(end,pick(1842,3151))<5)
  const exceptions=[]
  for(const pond of ponds)for(const route of p.routes) {
    const w=route.width/2,cap=Math.min(.18*w,.4)
    // Radius to an outside corner of the draped strip and of the coping.
    const rim=pond.name==='Mamilla Pool'?Math.SQRT2*1.115:Math.hypot(.325,.2)
    const clearance=Math.hypot(w,cap)+rim
    const gap=Math.min(...route.points.slice(1).flatMap((b,i)=>
      edges(pond.points).map(edge=>separation([route.points[i],b],edge))))
    if(gap>=clearance&&!route.points.some(a=>interior(a,pond.points)))continue
    // Only the raised troughs on the Sultan's Pool bridge span the shoreline.
    assert.ok(pond.name.includes('al-Sultan')&&route.kind==='aqueduct'&&route.height>4,
      route.name+' overlaps '+pond.name)
    exceptions.push(route.name)
  }
  assert.deepEqual(exceptions.sort(),['Eastern end of the channel','Western end of the channel'])
})

test('The bridge and both channel ends share a support plane',()=>{
  const [x,z]=anchor('bridge'),pad=p.pads.find(p=>interior([x,z],p.outline))
  assert.equal(pad.altitude,732)
  const pool=p.zones.find(z=>z.name.includes('al-Sultan'))
  for(const v of pool.points)assert.ok(interior(v,pad.outline))
  const ends=p.routes.filter(t=>t.kind==='aqueduct'&&t.height>4)
  assert.equal(ends.length,2)
  for(const s of [-1,1]){
    const at=[x+s*28.97*Math.cos(.35),z-s*28.97*Math.sin(.35)]
    assert.ok(interior(at,pad.outline))
    assert.ok(ends.some(t=>t.points.some(v=>dist(v,at)<.5)))
  }
})

test('Meshes restore the drawing state and stay deterministic, finite and within budget',()=>{
  let total=0
  for(const [id,l] of sites) {
    const mesh=render(l.build),{vertices:v,indices:i}=mesh
    assert.deepEqual(mesh,render(l.build),id)
    const count=v.length/VERTEX_STRIDE
    assert.ok(count>500&&Number.isInteger(count)&&i.length%3===0&&i.length>0,id)
    assert.ok(i.every(k=>k<count)&&v.every(Number.isFinite),id)
    let bottom=Infinity,top=-Infinity,stone=0
    const [x,z]=anchor(id)
    for(let k=0;k<v.length;k+=VERTEX_STRIDE){
      assert.ok(within([v[k]+x,v[k+2]+z]),id)
      assert.ok(Math.abs(Math.hypot(v[k+3],v[k+4],v[k+5])-1)<1e-5,id)
      assert.ok(v[k+9]===14||v[k+9]===15,id)
      if(v[k+9]===14)stone++
      bottom=Math.min(bottom,v[k+1])
      top=Math.max(top,v[k+1])
    }
    assert.ok(stone>count*.85&&bottom<0&&bottom>=-6&&top>3&&top<50,id)
    total+=count
  }
  assert.ok(total>250000&&total<300000,String(total))
})

// Intersect vertical rays with the actual triangles. A dark panel drawn on
// top of a solid roof would fail the daylight checks.
function highest(mesh,x,z,below=Infinity) {
  const {vertices:v,indices:i}=mesh
  let y=-Infinity
  for(let j=0;j<i.length;j+=3){
    const a=10*i[j],b=10*i[j+1],c=10*i[j+2]
    const ux=v[b]-v[a],uz=v[b+2]-v[a+2],vx=v[c]-v[a],vz=v[c+2]-v[a+2]
    const d=ux*vz-uz*vx
    if(Math.abs(d)<1e-9)continue
    const A=((x-v[a])*vz-(z-v[a+2])*vx)/d,B=((z-v[a+2])*ux-(x-v[a])*uz)/d
    if(A>=-1e-6&&B>=-1e-6&&A+B<=1.000001){
      const h=v[a+1]+A*(v[b+1]-v[a+1])+B*(v[c+1]-v[a+1])
      if(h<=below)y=Math.max(y,h)
    }
  }
  return y
}
function local(build){
  const m=new MeshBuilder()
  build(m)
  return m.build()
}

test('Al-Kubakiyya, its northwest door and the stairways at Mamilla share the survey frame',()=>{
  const tomb=anchor('kubakiyya'),pool=anchor('mamilla')
  assert.ok(dist(tomb,ll(35.2216082,31.7784723))<.1)
  assert.ok(dist(tomb,[-890.85,-164.58])<2,'1865 environs sheet')
  assert.ok(dist(pool,ll(35.22062,31.77798))<.5)
  assert.ok(tomb[0]-pool[0]>90&&pool[1]-tomb[1]>50)
  const grounds=p.zones.find(z=>z.name==='Burial ground of Mamilla')
  assert.ok(interior(tomb,grounds.points)&&interior(pool,grounds.points))
  const q=p.zones.find(z=>z.name==='Mamilla Pool')
  const [nw,ne,se,sw]=q.points
  assert.ok(dist(nw,sw)<60&&dist(ne,se)>63&&dist(nw,ne)>87)
  assert.ok(Math.abs((ne[1]+se[1]-nw[1]-sw[1])/2-7)<.1)
  for(const [pt,h] of [[pool,771.15],[tomb,775.2]]){
    assert.equal(p.pads.find(a=>interior(pt,a.outline)).altitude,h)
  }
  function probe(id,yaw) {
    const mesh=render(sites.get(id).build),s=Math.sin(yaw),c=Math.cos(yaw)
    return (x,z)=>highest(mesh,x*c+z*s,z*c-x*s)
  }
  const chamber=probe('kubakiyya',Math.PI-2.52)
  for(const s of [-1,1]){
    assert.ok(chamber(2.98*s,0)>4.6&&chamber(3.34*s,0)<0)
    assert.ok(chamber(1.57,2.98*s)>4.6&&chamber(1.57,3.34*s)<0)
  }
  assert.ok(chamber(0,-3.57)>4&&chamber(0,3.57)<0,'hood faces northwest')
  const path=p.routes.find(r=>r.name==='Cemetery path by al-Kubakiyya')
  const gap=Math.min(...path.points.slice(1).map((b,i)=>toSegment(tomb,path.points[i],b)))
  assert.ok(gap-path.width/2>4&&gap<6.5)
  const reservoir=probe('mamilla',-Math.atan2(7,87.64))
  assert.equal(reservoir(0,0),-Infinity,'open water')
  for(const s of [-1,1]){
    assert.ok(reservoir(s*44.17,0)>2.6)
    const z=s>0?30.94:28.6
    assert.ok(reservoir(s*43.63,z)>2.6&&reservoir(s*41,z)<1.4)
    assert.ok(reservoir(s*41,z)>.8&&reservoir(s*39,z)<.3)
    assert.equal(reservoir(s*41,-z),-Infinity,'unobstructed north corners')
  }
})

test('The medieval crossing stays over the church and the valley roads stop outside its walls',()=>{
  const [x,z]=anchor('cross')
  // Area centroid of way 20216954 plus the estimated church offset in the
  // exterior study. Reference precision is higher than field accuracy.
  assert.ok(dist([x,z],[-2155.06+2.63,551-4.84])<.5)
  const site=sites.get('cross'),mesh=render(site.build),v=mesh.vertices
  const pad=p.pads.find(a=>interior([x,z],a.outline))
  assert.equal(pad.altitude,749)
  let top=0
  for(let i=0;i<v.length;i+=VERTEX_STRIDE){
    assert.ok(interior([x+v[i],z+v[i+2]],pad.outline),'stonework supported')
    top=Math.max(top,v[i+1])
    if(v[i+1]>16)assert.ok(Math.hypot(v[i],v[i+2])<5.5,'no later belfry')
    if(Math.abs(v[i])>16||Math.abs(v[i+2])>12)assert.ok(v[i+1]<10,'low court ranges')
  }
  assert.ok(top>19&&Math.abs(highest(mesh,0,0)-top)<.01,'dome above the crossing')
  assert.ok(highest(mesh,13.61,0)>9,'east apse')
  assert.ok(highest(mesh,24.51,20.5)>.1&&highest(mesh,24.51,20.5)<.2,'southeast doorstep')
  const [east,south]=['The western monastery road','The way to Ayn Karim'].map(n=>p.routes.find(r=>r.name===n))
  assert.deepEqual(east.points.at(-2),south.points[0])
  assert.ok(dist(east.points.at(-1),[x+24.51,z+20.5])<1.5)
  const walls=[[-30.4,-23],[23.88,-23],[23.88,27.1],[-30.4,27.1]].map(([u,w])=>[x+u,z+w])
  for(const q of [east,south]){
    const r=q.width/2
    for(const [a,b] of q.points.slice(1).map((v,i)=>[q.points[i],v])){
      assert.ok(!interior(a,walls)&&!interior(b,walls))
      for(const edge of edges(walls))assert.ok(separation([a,b],edge)>Math.hypot(r,.18*r),q.name)
    }
  }
})

test('The Cotton Gate has two ten-step flights, side returns and four steps up from al-Wad',()=>{
  const gate=anchor('cotton'),[court]=p.pads
  assert.ok(dist(gate,[307.1,-110.54])<.1)
  const at=(x,z)=>[gate[0]-x*Math.sin(.106)+z*Math.cos(.106),gate[1]-x*Math.cos(.106)-z*Math.sin(.106)]
  assert.ok(!interior(gate,court.outline)&&interior(at(0,8),court.outline))
  const support=p.pads.find(q=>interior(gate,q.outline))
  assert.equal(support.altitude,736.67)
  const hall=local(cotton)
  // Vertical rays stop below the vault. Probe the actual mesh on both
  // sides of the passage as well as down its axis.
  const check=(x,z,expected)=>{
    const ground=expected-support.altitude
    assert.ok(Math.abs(highest(hall,x,z,ground+1.7)-ground)<.003,'paving at '+x+', '+z)
  }
  for(const x of [-2.1,0,2.1]){
    for(let i=0;i<4;i++)check(x,-98.14+(i+.5)*.36,732.92+.18*(i+1))
    check(x,-95,733.64)
    for(let i=0;i<65;i++){
      const t=i/65
      check(x,-94.2+79.35*t,733.64+1.26*t)
    }
    for(let i=0;i<10;i++){
      check(x,-14.85+(i+.5)*.48,734.9+.205*(i+1))
      check(x,1.21+(i+.5)*.44,736.95+.205*(i+1))
    }
    check(x,-9,736.95)
    check(x,.52,736.95)
    check(x,8,739.048)
  }
  for(const side of [-1,1])for(let i=0;i<10;i++){
    check(side*(3.845+(i+.5)*.385),1.12,736.95+.205*(i+1))
  }
  const road=p.routes.find(q=>q.name==='Al-Wad'),west=p.routes.find(q=>q.name==='The cotton passage')
  assert.ok(road.points.some(point=>dist(point,west.points[0])<.01))
  assert.ok(dist(west.points[0],[206.4,-99.8])<.2)
  assert.equal(p.pads.find(q=>interior(west.points[0],q.outline)).altitude,732.92)
  assert.ok(dist(west.points[1],at(0,-98.14))<.31)
  assert.deepEqual(west.points.at(-1),p.routes.find(q=>q.name==='From Bab al-Qattanin').points[0])
})

test('The thirty roof lights, the open Anastasis cone and raised court are physical geometry',()=>{
  const hall=local(cotton)
  for(let i=0;i<30;i++){
    const z=-14.85-(i+.5)*79.35/30,ground=734.9-(i+.5)*1.26/30-736.67
    assert.ok(Math.abs(highest(hall,.05,z)-ground)<.003,'roof light '+i)
    assert.ok(highest(hall,.05,z-.816)>ground+7.1,'vault '+i)
  }
  const church=local(sepulchre)
  assert.ok(highest(church,-16.43,-.42)<22.5)
  assert.ok(highest(church,-11.43,-.42)>31)
  assert.ok(highest(church,-1.72,19.16)>44)
  const court=local(upperCourt)
  assert.ok(Math.abs(highest(court,31.53,25.14)-4.23)<.001)
  assert.ok(highest(court,0,0)>37)
  assert.ok(highest(court,39.46,.24)>16)
})
