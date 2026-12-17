import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshBuilder, VERTEX_STRIDE} from '../src/mesh.ts'
import {ll} from '../src/jerusalem/period.ts'
import period from '../src/jerusalem/periods/mandate.ts'
import {city, fourteenC, town} from '../src/jerusalem/periods/mandate/survey.ts'

const claim=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0018.json',import.meta.url)))
const [west,south,east,north]=claim.bounds[0]
const [minX,minZ]=ll(west,north), [maxX,maxZ]=ll(east,south)
const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v)
const loc=l=>ll(l.lon,l.lat)
const landmark=slug=>period.landmarks.find(l=>l.id==='mandate-'+slug)
const line=name=>period.routes.find(t=>t.name===name)
const edges=points=>points.map((p,i)=>[points.at(i-1),p])
const area=points=>Math.abs(edges(points).reduce((s,[[a,b],[c,d]])=>s+a*d-b*c,0)/2)
const turn=([a,b],[c,d],[e,f])=>(c-a)*(f-b)-(d-b)*(e-a)
const crosses=([a,b],[c,d])=>turn(a,b,c)*turn(a,b,d)<0&&turn(c,d,a)*turn(c,d,b)<0
function contains(points,[x,y]) {
  let inside=false
  for(const [[a,b],[c,d]] of edges(points)){
    if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a) inside=!inside
  }
  return inside
}
const overlaps=(p,q)=>edges(p).some(a=>edges(q).some(b=>crosses(a,b)))||
  p.some(a=>contains(q,a))||q.some(b=>contains(p,b))
function pointInClaim([x,z]) {
  assert.ok(Number.isFinite(x)&&x>=minX&&x<maxX)
  assert.ok(Number.isFinite(z)&&z>minZ&&z<=maxZ)
}
function mesh(l) {
  const b=new MeshBuilder()
  l.build(b)
  return b.build()
}

test('1945 is the only year in the mandate assignment',()=>{
  assert.deepEqual([period.issue,period.id,period.style,period.year],['ATLAS-0018','mandate','mandate',1945])
  assert.deepEqual([period.issue,period.id],[claim.id,claim.owner])
  assert.deepEqual([claim.from,claim.until],['1945-01-01','1946-01-01'])
  assert.equal(period.changes.length,3)
  assert.ok(period.name.length<=30)
  assert.match(period.evidence,/1945/)
  assert.equal(new Set(period.landmarks.map(l=>l.id)).size,period.landmarks.length)
  for(const l of period.landmarks) {
    pointInClaim(loc(l))
    assert.ok(l.note.length>40&&l.range>0&&Number.isFinite(l.yaw)&&l.clear>0)
  }
})

test('sheet controls, both levels of the western face, gate gaps and dome locations',()=>{
  // The printed 1945 legend gives easting 172390, northing 131590
  // for al-Kas to the nearest 10 m. Compare the hand-read symbol.
  assert.ok(distance(city(1075,883),[418.9,-.8])<8)
  assert.ok(distance(town(977,717),loc(landmark('rock')))<8)
  const target=[
    ['rock',35.23530,31.77805],['sepulchre',35.22976,31.77848],
    ['jaffa',35.22758,31.77665],['hurva',35.23125,31.77535],
    ['mughrabi',35.23436,31.77679],['ymca',35.2215,31.7744]
  ]
  for(const [name,lon,lat] of target) assert.ok(distance(loc(landmark(name)),ll(lon,lat))<5,name)
  const [court,pavement]=period.pads
  assert.ok(contains(court.outline,loc(landmark('rock'))))
  assert.ok(contains(court.outline,loc(landmark('aqsa'))))
  assert.ok(contains(pavement.outline,loc(landmark('mughrabi'))))
  assert.ok(!overlaps(court.outline,pavement.outline))
  assert.equal(court.altitude,739)
  // Warren & Conder (1884), p. 187, named pavement in feet.
  assert.equal(pavement.altitude,Math.round(2392.5*.3048))
  assert.ok(landmark('hurva').lon<landmark('tiferet').lon)
  assert.ok(landmark('ymca').lon<landmark('king-david').lon)
  for(const slug of ['jaffa','damascus']) {
    const p=loc(landmark(slug))
    for(const wall of period.routes.filter(r=>r.kind==='wall')){
      for(let i=1;i<wall.points.length;i++){
        const a=wall.points[i-1],b=wall.points[i]
        const dx=b[0]-a[0],dz=b[1]-a[1]
        const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz)))
        assert.ok(distance(p,[a[0]+dx*t,a[1]+dz*t])>6,slug)
      }
    }
  }
})

test('Jaffa Gate wall joins the north corner and clears the entire portal',()=>{
  const gate=landmark('jaffa'), [x,z]=loc(gate)
  const wall=line('Jaffa Gate to New Gate')
  const yaw=-2.37,c=Math.cos(yaw),s=Math.sin(yaw)
  // At the front of the gate the two roundels extend to 3.56 m from
  // the centre. Check the full wall width in the gate's local frame.
  const [[u,v],[a,b]]=wall.points.slice(0,2).map(([e,f])=>[(e-x)*c-(f-z)*s,(e-x)*s+(f-z)*c])
  const face=11.61/2, slope=(a-u)/(b-v)
  const edge=u+(face-v)*slope+wall.width*.5*Math.hypot(1,slope)
  assert.ok(v<face&&b>face&&u<0&&Math.abs(u)<12.93/2,'wall must meet the stone corner')
  assert.ok(edge < -3.56,'arch and both roundels must remain clear')
  assert.ok(gate.yaw>yaw+.3&&gate.yaw<yaw+.6,'camera on open side of approach')
})

test('the exposed retaining masonry has six large courses above lane grade',()=>{
  const [court,pavement]=period.pads
  const [x,z]=loc(landmark('mughrabi')), [e,f]=loc(landmark('rock'))
  const {vertices:v,indices}=mesh(landmark('rock'))
  const yaw=Math.atan(87/478),c=Math.cos(yaw),s=Math.sin(yaw)
  const courses=new Set()
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i]*VERTEX_STRIDE, dx=e-x+v[a], dz=f-z+v[a+2]
    const offset=dx*c-dz*s
    if(Math.abs(dx*s+dz*c)>14||offset<1.6||offset>1.9||v[a+3]>-.95) continue
    const ys=[0,1,2].map(k=>v[indices[i+k]*VERTEX_STRIDE+1]+court.altitude-pavement.altitude)
    const bottom=Math.min(...ys)
    if(Math.max(...ys)-bottom>1&&bottom>-.4) courses.add(Math.round(bottom*100))
  }
  assert.equal(courses.size,6)
  assert.ok(Math.min(...courses)<0&&Math.max(...courses)>500)
})

test('developed areas never overlap, all plan features remain in bounds',()=>{
  assert.ok(period.zones.length>120&&period.buildings.length>=50)
  const built=period.zones.filter(z=>['dense','residential','suburb','village','ruin'].includes(z.use))
  for(const polygon of [...period.zones,...period.buildings,...period.pads]){
    const p=polygon.points??polygon.outline
    assert.ok(p.length>=3&&area(p)>5,polygon.name)
    p.forEach(pointInClaim)
    for(const e of edges(p)){
      assert.ok(distance(...e)>.05,polygon.name)
      assert.ok(!edges(p).some(q=>crosses(e,q)),polygon.name)
    }
  }
  for(const [i,a] of built.entries()){
    assert.ok(a.density>0&&a.density<=1&&a.floors>0)
    for(const b of built.slice(i+1)) assert.ok(!overlaps(a.points,b.points),a.name+' / '+b.name)
  }
  for(const name of ['Mughrabi','Talbiya','Qatamon','Lifta','Rehavia','Silwan','Baq’a','Shu’fat']){
    assert.ok(built.some(z=>z.name.includes(name)),name)
  }
})

test('street, path and rail traces have real segments and cross-sheet joins',()=>{
  assert.ok(period.routes.length>90)
  for(const r of period.routes) {
    assert.ok(r.width>0&&r.points.length>1)
    if(r.kind==='wall') assert.ok(r.height>=8&&r.height<20)
    r.points.forEach(pointInClaim)
    for(let i=1;i<r.points.length;i++) assert.ok(distance(r.points[i-1],r.points[i])>.1,r.name)
  }
  const join=(a,b)=>assert.ok(distance(line(a).points.at(-1),line(b).points[0])<1,a)
  join('Jaffa highway · western bends','Jaffa Road')
  join('Jaffa–Jerusalem railway · valley section','Jaffa–Jerusalem railway · station curve')
  join('Mount Scopus Road','Ridge road to at-Tur')
  join('Julian’s Way','Julian’s Way · south')
  join('Road west to Ein Karim','Ein Karim road')
  assert.equal(period.routes.filter(r=>r.kind==='rail').length,9)
})

test('geometry has finite stone and roof surfaces, valid indices, grade contact and consistent placement',()=>{
  let vertices=0,triangles=0
  const height={}
  for(const l of period.landmarks) {
    const {vertices:v,indices}=mesh(l)
    const count=v.length/VERTEX_STRIDE
    vertices+=count
    triangles+=indices.length/3
    assert.ok(count>=1200&&Number.isInteger(count)&&indices.length%3===0,l.id)
    assert.ok(indices.every(i=>i<count)&&v.every(Number.isFinite),l.id)
    let min=Infinity,max=-Infinity,limestone=false,roof=false
    const [x,z]=loc(l)
    for(let i=0;i<v.length;i+=VERTEX_STRIDE) {
      pointInClaim([x+v[i],z+v[i+2]])
      min=Math.min(min,v[i+1])
      max=Math.max(max,v[i+1])
      assert.ok(Math.abs(Math.hypot(v[i+3],v[i+4],v[i+5])-1)<1e-5)
      if(v[i+9]===14) limestone=true
      if(v[i+4]>.5) roof=true
    }
    assert.ok(min<0&&max>=6&&max<60&&limestone&&roof,l.id)
    height[l.id.slice('mandate-'.length)]=max
    const check=new MeshBuilder()
    check.push(7,3,2)
    l.build(check)
    check.pop()
    check.box(0,0,0,2,2,2,0xcccccc)
    assert.deepEqual([...check.build().vertices.slice(v.length,v.length+3)],[-1,-1,1],l.id)
  }
  assert.ok(Math.abs(height.ymca-46.33)<.05)
  assert.ok(height.hurva>23&&height.hurva<25&&height.tiferet<22)
  assert.ok(height.augusta>50)
  assert.ok(height.jaffa<14&&height.citadel>34)
  assert.ok(vertices<350000)
  console.log(period.landmarks.length+' landmarks, '+vertices+' vertices, '+triangles+' triangles')
})

test('lead roof and close-set houses predate the modern gilding and plaza',()=>{
  const rock=mesh(landmark('rock')).vertices
  const colors=[]
  for(let i=0;i<rock.length;i+=VERTEX_STRIDE) {
    if(Math.hypot(rock[i],rock[i+2])<13&&rock[i+1]>24&&rock[i+1]<32) colors.push(rock[i+8]-rock[i+6])
  }
  assert.ok(colors.length>100&&colors.every(c=>Math.abs(c)<.08))
  const homes=mesh(landmark('mughrabi')).vertices
  const a=Math.atan(87/478)
  let close=0
  for(let i=0;i<homes.length;i+=VERTEX_STRIDE){
    const x=homes[i]*Math.cos(a)-homes[i+2]*Math.sin(a)
    const z=homes[i]*Math.sin(a)+homes[i+2]*Math.cos(a)
    if(Math.abs(z)<=14.5&&homes[i+1]>.3){
      assert.ok(x<=-2,'pavement should remain clear of housing')
      if(x>-3.5) close++
    }
  }
  assert.ok(close>50)
})

test('the passenger pavilion has its wartime roof and the line meets all six sidings',()=>{
  assert.ok(distance(fourteenC(312,562),loc(landmark('station')))<4)
  assert.ok(distance(fourteenC(224,448),loc(landmark('yard')))<1)
  assert.ok(distance(fourteenC(497,627),loc(landmark('press')))<2)
  const hall=mesh(landmark('station')).vertices
  let lid=0,canopy=0,hi=0
  for(let i=0;i<hall.length;i+=VERTEX_STRIDE){
    hi=Math.max(hi,hall[i+1])
    if(Math.abs(hall[i+1]-9.83)<.01&&hall[i+4]>.95)lid++
    if(hall[i+1]>4.5&&hall[i+1]<4.9&&hall[i]<-7)canopy++
  }
  assert.ok(Math.abs(hi-10)<.01&&lid>=4&&canopy>=4)

  const station=loc(landmark('station')),customs=loc(landmark('customs'))
  assert.deepEqual(station.map(Math.round),[-617,1059])
  assert.ok(customs[1]-station[1]>55)
  assert.ok(landmark('station').yaw>1,'view the entrance from the forecourt')
  const pad=period.pads.find(p=>p.altitude===752.35)
  assert.ok(contains(pad.outline,loc(landmark('yard'))))
  assert.ok(!contains(pad.outline,station))
  const connections=period.routes.filter(r=>r.kind==='rail'&&r.points[0][1]===1067)
  assert.equal(connections.length,6)
  const [tx,tz]=loc(landmark('yard'))
  for(const [i,s] of connections.entries()){
    const dx=[-11.6,-5.49,0,6.3,12.51,16.9][i]
    assert.ok(distance(s.points[0],[tx+dx,tz+63])<.01)
    assert.ok(period.routes.some(r=>r!==s&&r.kind==='rail'&&
      r.points.some(pt=>distance(pt,s.points.at(-1))<.5)),s.name)
  }
})

function hull(p) {
  const side=points=>{
    const result=[]
    for(const a of points){
      while(result.length>1&&turn(result.at(-2),result.at(-1),a)<=0) result.pop()
      result.push(a)
    }
    result.pop()
    return result
  }
  p.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  return [...side(p),...side(p.reverse())]
}

function outline(l){
  const [x,z]=loc(l),v=mesh(l).vertices,pts=[]
  for(let i=0;i<v.length;i+=VERTEX_STRIDE){
    if(v[i+1]>1.2)pts.push([x+v[i],z+v[i+2]])
  }
  return hull(pts)
}

test('station and hotel buildings clear adjacent roofs and streets at their full width',()=>{
  // The first 57 volumes include joined wings of larger compounds.
  const buildings=period.buildings.slice(57).map((b,i)=>({name:'#'+(57+i),points:b.points}))
  const stops=period.landmarks.filter(l=>/station|yard|customs|khan|scots|assembly|press|imperial/.test(l.id))
    .map(l=>({name:l.id.slice(8),points:outline(l)}))
  const shapes=[...buildings,...stops]
  for(const [i,a] of shapes.entries()){
    for(const b of shapes.slice(i+1)){
      assert.ok(!overlaps(a.points,b.points),a.name+' / '+b.name)
    }
    const xs=a.points.map(p=>p[0]),zs=a.points.map(p=>p[1])
    const x0=Math.min(...xs)-10,x1=Math.max(...xs)+10,z0=Math.min(...zs)-10,z1=Math.max(...zs)+10
    for(const r of period.routes){
      for(const [u,v] of edges(r.points).slice(1)){
        if(Math.max(u[0],v[0])<x0||Math.min(u[0],v[0])>x1||
           Math.max(u[1],v[1])<z0||Math.min(u[1],v[1])>z1) continue
        const steps=Math.ceil(distance(u,v))
        for(let j=0;j<=steps;j++){
          const x=u[0]+j*(v[0]-u[0])/steps, z=u[1]+j*(v[1]-u[1])/steps
          if(x<x0||x>x1||z<z0||z>z1)continue
          assert.ok(!contains(a.points,[x,z]),r.name+' through '+a.name)
          for(const [[e,f],[g,h]] of edges(a.points)){
            const dx=g-e,dz=h-f
            const t=Math.max(0,Math.min(1,((x-e)*dx+(z-f)*dz)/(dx*dx+dz*dz)))
            assert.ok(Math.hypot(e+t*dx-x,f+t*dz-z)>=r.width/2-.01,r.name+' at '+a.name)
          }
        }
      }
    }
  }
})

test('each stop projects visible architecture at its initial distance and at an aerial overview',()=>{
  for(const l of period.landmarks){
    const m=mesh(l).vertices
    for(const [range,pitch] of [[l.range,.56],[780,1.4]]){
      const lift=Math.min(11,range*.082),f=Math.tan(43*Math.PI/360)
      let n=0,inFrame=0
      for(let i=0;i<m.length;i+=VERTEX_STRIDE){
        if(m[i+1]<2)continue
        n++
        const x=m[i]*Math.cos(l.yaw)-m[i+2]*Math.sin(l.yaw)
        const z=m[i]*Math.sin(l.yaw)+m[i+2]*Math.cos(l.yaw)
        const y=m[i+1]-lift
        const depth=range-z*Math.cos(pitch)-y*Math.sin(pitch)
        const rise=y*Math.cos(pitch)-z*Math.sin(pitch)
        if(Math.abs(x)<depth*f*1.5&&Math.abs(rise)<depth*f)inFrame++
      }
      // The two close cameras frame the octagon and the lane. Each
      // model extends into adjacent terraces or a group of houses.
      const partial=['mandate-rock','mandate-mughrabi'].includes(l.id)
      assert.ok(inFrame>130&&inFrame/n>(partial ? .55 : .88),l.id)
    }
  }
})

test('Hotel Citadel sits above the shop passage between the two survey lanes',()=>{
  const hotel=landmark('imperial'),q=loc(hotel)
  assert.match(hotel.name,/Hotel Citadel/)
  assert.ok(distance(q,ll(35.228065,31.776820))<1)
  assert.ok(distance(q,loc(landmark('jaffa')))<53)
  const [west,east]=['Latin','Greek Catholic'].map(s=>line(s+' Patriarchate lane'))
  assert.ok(west.points.at(-1)[0]<q[0]&&east.points.at(-1)[0]>q[0])
  const {vertices:v,indices}=mesh(hotel),c=Math.cos(.09),s=Math.sin(.09)
  const strip=[],side=new Set()
  for(let k=0;k<indices.length;k+=3){
    const tri=[]
    for(let j=0;j<3;j++){
      const i=indices[k+j]*VERTEX_STRIDE
      const x=c*v[i]-s*v[i+2],z=s*v[i]+c*v[i+2],h=v[i+1]
      if(z>4.6&&h>2&&h<3.8)side.add(Math.round(x/3.7))
      tri.push([x,h,z])
    }
    if(tri.every(([,h,z])=>h<=.15||z<-3.75)||tri.every(([,h])=>h>3.8))continue
    if(tri.some(([,h])=>h>.15))strip.push(tri)
  }
  assert.ok(strip.length>100)
  assert.ok(side.has(-2)&&side.has(-1)&&side.has(1)&&side.has(2))
  for(const tri of strip){
    assert.ok(tri.every(([x])=>x>1.1)||tri.every(([x])=>x< -1.1),'keep the central passage clear')
  }
})

test('the gate and the hotel share the measured court, with the two lanes rising behind it',()=>{
  const surface=(x,z)=>period.pads.find(p=>contains(p.outline,[x,z]))?.altitude
  for(const [i,a] of period.pads.entries())for(const b of period.pads.slice(i+1)){
    assert.ok(!overlaps(a.outline,b.outline),a.altitude+' and '+b.altitude)
  }
  for(const slug of ['jaffa','imperial']) assert.equal(surface(...loc(landmark(slug))),770.75)
  assert.ok(Math.abs(surface(-259,28)-2528*.3048)<.25)
  assert.ok(Math.abs(surface(-266,-11)-2537*.3048)<.02)
  assert.ok(Math.abs(surface(-287,-42)-2540*.3048)<.02)
  assert.ok(Math.abs(surface(-315,-11)-2544*.3048)<.02)
})

test('freight and passenger ranges share grade, and rail tops meet the outgoing tracks',()=>{
  const level=(x,z)=>period.pads.find(p=>contains(p.outline,[x,z]))?.altitude
  for(const slug of ['station','customs'])assert.equal(level(...loc(landmark(slug))),753.814)
  assert.equal(level(-669,1030),752.35)
  const west=[-11.6,-5.49,0,6.3,12.51,16.9]
  const turntable=mesh(landmark('yard')).vertices
  for(const dx of west){
    const rails=new Set()
    for(let i=0;i<turntable.length;i+=VERTEX_STRIDE){
      if(Math.abs(turntable[i+1]-.215)>.001||Math.abs(turntable[i+2]-63)>.001) continue
      const offset=turntable[i]-dx
      if(Math.abs(offset)<.9)rails.add(Math.round(offset*10000)/10000)
    }
    assert.deepEqual([...rails].sort((a,b)=>a-b),[-.7835,-.7175,.7175,.7835])
    for(const offset of rails)assert.equal(level(-659+dx+offset,1067),752.35)
  }
  const samples=[[-659,1067],[-655,1090],[-655,1120],[-651,1150],[-649,1176],[-645,1200]]
  const heights=samples.map(([x,z])=>level(x,z))
  for(let i=1;i<samples.length;i++){
    const rise=heights[i]-heights[i-1]
    assert.ok(rise>0&&rise/distance(samples[i],samples[i-1])<.01)
  }
})
