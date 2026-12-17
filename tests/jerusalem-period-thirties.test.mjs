import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshBuilder, VERTEX_STRIDE} from '../src/mesh.ts'
import {ll} from '../src/jerusalem/period.ts'
import period from '../src/jerusalem/periods/thirties.ts'
import {amud,city,fixed,fourteenC,grid,nineD,tenB,tenC,town} from '../src/jerusalem/periods/thirties/survey.ts'

const claim=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0032.json',import.meta.url)))
const [west,south,east,north]=claim.bounds[0]
const [minX,minZ]=ll(west,north), [maxX,maxZ]=ll(east,south)
const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v)
const loc=l=>ll(l.lon,l.lat)
const landmark=slug=>period.landmarks.find(l=>l.id==='thirties-'+slug)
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

test('1935 is the only year in the thirties assignment',()=>{
  assert.deepEqual([period.issue,period.id,period.style,period.year],['ATLAS-0032','thirties','mandate',1935])
  assert.deepEqual([period.issue,period.id],[claim.id,claim.owner])
  assert.deepEqual([claim.from,claim.until],['1935-01-01','1936-01-01'])
  assert.equal(period.changes.length,3)
  assert.ok(period.name.length<=30)
  assert.match(period.evidence,/1935/)
  assert.equal(new Set(period.landmarks.map(l=>l.id)).size,period.landmarks.length)
  for(const l of period.landmarks) {
    pointInClaim(loc(l))
    assert.ok(l.note.length>40&&l.range>0&&Number.isFinite(l.yaw)&&l.clear>0)
  }
})

test('sheet controls, both levels of the western face, gate gaps and dome locations',()=>{
  // The revised 1945 legend gives easting 172390, northing 131590
  // for al-Kas to the nearest 10 m. Compare the hand-read symbol.
  assert.ok(distance(fixed(1075,883),[418.9,-.8])<8)
  assert.ok(distance(town(1814,1147),loc(landmark('rock')))<8)
  const target=[
    ['rock',35.23530,31.77805],['sepulchre',35.22976,31.77848],
    ['jaffa',35.22758,31.77665],['hurva',35.23125,31.77535],
    ['mughrabi',35.23436,31.77679],['ymca',35.22141,31.77433],
    ['station',35.22449,31.76745],['library',35.24477,31.79249]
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
  assert.ok(period.zones.length>200&&period.buildings.length>=160)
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
  join('Jaffa highway','Jaffa approach · Romema')
  join('Jaffa approach · Romema','Jaffa Road')
  join('Jaffa Road','Jaffa Road · shops to gate')
  join('Jaffa Road · shops to gate','Hinnom valley road')
  join('Railway · valley','Railway · station curve')
  join('From Sheikh Jarrah to Scopus','Mount Scopus to the Olivet ridge')
  join('Julian’s Way','Julian’s Way · south')
  join('Julian’s Way · south','Bethlehem road')
  join('Western road from Romema','Ein Karim road')
  join('Bethlehem road','Talpiyot to the Bethlehem road')
  join('Nablus road · upper bends','Jerusalem to Nablus')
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
    height[l.id.slice('thirties-'.length)]=max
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
  assert.ok(vertices<445000)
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


test('independent map readings fix the old town, Allenby Square and station',()=>{
  assert.ok(distance(city(990,810),[418.9,-.8])<1)
  assert.ok(distance(grid(171971.187,131589.122),[0,0])<1e-6)
  assert.ok(distance(fourteenC(312,562),loc(landmark('station')))<4)
  assert.ok(distance(fourteenC(224,448),loc(landmark('yard')))<1)
  assert.ok(distance(tenC(402,466),loc(landmark('clock')))<1)
  assert.ok(distance(nineD(973,1539),loc(landmark('ymca')))<1)
  assert.ok(distance(loc(landmark('clock')),loc(landmark('jaffa')))>365)
  assert.ok(distance(loc(landmark('clock')),loc(landmark('town-hall')))<25)
  assert.ok(distance(loc(landmark('generali')),loc(landmark('clock')))>310)
  assert.ok(distance(loc(landmark('library')),loc(landmark('theatre')))<220)
  assert.equal(period.landmarks.length,38)
  assert.match(landmark('clock').note,/May 1935/)
  assert.match(landmark('museum').note,/1938/)
  assert.match(landmark('salvador').note,/1932/)
  assert.ok(!period.landmarks.some(l=>l.name.includes('Hadassah')))
  assert.deepEqual(period.zones.filter(z=>z.use==='water').map(z=>z.name).sort(),
    ['Hezekiah’s Pool','Mamilla Pool'])
  const reg=period.zones.find(z=>z.name.includes('Birkat Isra'))
  assert.equal(reg.use,'open')
  assert.equal(period.zones.find(z=>z.name.includes('Sultan’s Pool')).use,'open')
})

test('two directions of clock faces above a low arcade and a gable over the station pavilion',()=>{
  const clock=mesh(landmark('clock')).vertices
  const directions=new Set()
  let arches=0
  for(let i=0;i<clock.length;i+=VERTEX_STRIDE){
    const h=clock[i+1]
    if(h>11&&h<14&&clock[i+6]>.88&&Math.abs(clock[i+4])<.01)
      directions.add(Math.round(Math.atan2(clock[i+3],clock[i+5])*100))
    if(h>2.1&&h<4&&Math.hypot(clock[i],clock[i+2])>4)arches++
  }
  for(const angle of [-.552,Math.PI/2-.552])
    assert.ok(directions.has(Math.round(100*angle)))
  assert.ok(arches>250)
  const hall=mesh(landmark('station')).vertices
  let red=0,apex=0,platform=0
  const angle=-Math.PI/2+.062
  for(let i=0;i<hall.length;i+=VERTEX_STRIDE){
    const x=hall[i]*Math.cos(angle)-hall[i+2]*Math.sin(angle)
    const z=hall[i]*Math.sin(angle)+hall[i+2]*Math.cos(angle)
    if(hall[i+1]>9&&hall[i+6]>hall[i+8]+.28)red++
    if(hall[i+1]>11&&Math.abs(x)<.3)apex++
    if(z>=8&&hall[i+1]>4&&hall[i+1]<5)platform++
    if(Math.abs(x)>4.7)assert.ok(hall[i+1]<7,'wings lower than central pavilion')
  }
  assert.ok(red>60&&apex>10&&platform>20)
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

test('street widths clear separate institutions, dry courtyards survive, water excludes roofs',()=>{
  const buildings=period.buildings.map((b,i)=>({name:'#'+i,points:b.points}))
  const stops=period.landmarks.map(l=>({name:l.id.slice(9),points:outline(l)}))
  const shapes=[...buildings,...period.zones.filter(z=>z.use==='water'),...stops]
  for(const [i,a] of shapes.entries()){
    for(const b of shapes.slice(i+1)){
      // The sanctuary terrace surrounds the hall and meets the lower
      // houses along the retaining masonry, checked separately above.
      if(a.name==='rock'&&['aqsa','mughrabi'].includes(b.name))continue
      assert.ok(!overlaps(a.points,b.points),a.name+' / '+b.name)
    }
    if(['rock','aqsa','mughrabi','jaffa','damascus'].includes(a.name))continue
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
      const partial=['thirties-rock','thirties-mughrabi'].includes(l.id)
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

test('the four roads meet above the gate and the two western entrances share a continuous square',()=>{
  const forecourt=line('Damascus Gate · forecourt'),stairs=line('Damascus Gate · steps and portal')
  const approaches=['Street of the Prophets','Road along the northern wall',
    'Nablus Road · towards the wall','Road to St Stephen’s']
  for(const name of approaches){
    assert.ok(line(name).points.some(p=>distance(p,forecourt.points[0])<.01),name)
  }
  assert.deepEqual(forecourt.points.at(-1),stairs.points[0])
  assert.ok(forecourt.width>10&&stairs.width<4)
  assert.ok(distance(stairs.points[2],loc(landmark('damascus')))<.05)
  const descent=line('Valley Street')
  assert.deepEqual(descent.points[0],stairs.points.at(-1))
  assert.ok(descent.points.some(p=>distance(p,line('Three souqs').points.at(-1))<.01))
  const carriage=line('Jaffa Gate · carriage opening'),arch=line('Jaffa Gate · pedestrian opening')
  const jaffa=line('Jaffa Road · shops to gate')
  assert.deepEqual(line('Jaffa Road').points.at(-1),jaffa.points[0])
  const wallRoad=line('Road along the northern wall'),entry=line('Lane to New Gate')
  assert.ok(jaffa.points.some(p=>distance(p,wallRoad.points[0])<.01))
  assert.ok(wallRoad.points.some(p=>distance(p,entry.points[0])<.01))
  assert.deepEqual(entry.points.at(-1),line('Franciscan Street').points[0])
  const left=line('Jaffa Gate to New Gate').points.at(-1),right=line('New Gate to Damascus Gate').points[0]
  assert.ok(entry.points.some(p=>distance(p,[(left[0]+right[0])/2,(left[1]+right[1])/2])<.1))
  assert.deepEqual(jaffa.points.at(-1),carriage.points[0])
  assert.deepEqual(line('Hinnom valley road').points[0],carriage.points[0])
  assert.deepEqual(line('David Street').points[0],carriage.points.at(-1))
  assert.ok(jaffa.points.some(p=>distance(p,line('Mamilla Road').points.at(-1))<.01))
  assert.ok(jaffa.points.some(p=>distance(p,arch.points[0])<.01))
  assert.ok(distance(arch.points[3],loc(landmark('jaffa')))<.05)
  assert.ok(carriage.width>=8&&arch.width<4)
  // Test the full-width carriage route against the upper stonework.
  const upper=outline(landmark('jaffa'))
  for(const [a,b] of edges(carriage.points).slice(1)){
    const steps=Math.ceil(3*distance(a,b))
    for(let i=0;i<=steps;i++){
      const x=a[0]+(b[0]-a[0])*i/steps,z=a[1]+(b[1]-a[1])*i/steps
      assert.ok(!contains(upper,[x,z]))
      for(const [[u,v],[e,f]] of edges(upper)){
        const t=Math.min(1,Math.max(0,((x-u)*(e-u)+(z-v)*(f-v))/((e-u)**2+(f-v)**2)))
        assert.ok(Math.hypot(x-u-t*(e-u),z-v-t*(f-v))>carriage.width/2)
      }
    }
  }
})

test('the measured jamb, uphill levels, curved steps and surveyed frontage survive at Bab al-Amud',()=>{
  const surface=(x,z)=>period.pads.find(p=>contains(p.outline,[x,z]))?.altitude
  const d=landmark('damascus'),{vertices:v}=mesh(d)
  assert.equal(surface(...amud(-2,12)),754.02)
  assert.ok(Math.abs(period.grade(()=>0)(...loc(d))+750-754.02)<.01)
  assert.ok(distance(tenB(174,1147),loc(d))<9)
  assert.ok(Math.abs(surface(-86,-574)-2481*.3048)<.1)
  assert.ok(Math.abs(surface(-101,-615)-2491*.3048)<.1)
  for(const name of ['Jaffa Gate · carriage opening','Jaffa Gate · pedestrian opening']){
    for(const pt of line(name).points)assert.equal(surface(...pt),770.75)
  }
  const c=Math.cos(-2.42),s=Math.sin(-2.42),steps=new Set()
  let west=0,east=0,upper=0
  for(let i=0;i<v.length;i+=VERTEX_STRIDE){
    const u=-2+c*v[i]-s*v[i+2],z=5.9+s*v[i]+c*v[i+2],h=v[i+1]
    if(v[i+9]===14&&v[i+4]>.95&&z>=10&&z<=21&&Math.abs(u)<5&&h>.2&&h<2)
      steps.add(Math.round(h*1000))
    if(z>24&&z<61&&h>5.2){
      if(u>7)west++
      if(u< -17)east++
      assert.ok(Math.abs(u+8)>9,'the middle of the street must remain clear')
    }
    if(z>28&&z<48&&u< -21&&h>3&&h<4)upper++
  }
  assert.deepEqual([...steps].sort((a,b)=>a-b),Array.from({length:10},(_,i)=>335+170*i))
  assert.ok(west>100&&east>100,'both 1935 market wings are present')
  assert.ok(upper>0,'openings face the approach')
  assert.ok(distance(loc(landmark('junction')),[-112,-592])<.1)
  assert.equal(period.buildings.some(b=>contains(b.points,[-373,-3])),true,
    'check the wall-side interval outside Jaffa Gate against this edition')
})

test('al-Wad descends to the Cotton turn and connects the side lanes on both banks',()=>{
  const base=(x,z)=>8+.01*x-.02*z,g=period.grade(base)
  for(const pt of [[-190,-223],[5,-630],[455,-296],[100,83],[-617,1059]])
    assert.equal(g(...pt),base(...pt))
  const street=line('Valley Street').points,alt=pt=>g(...pt)+750
  const end=street.findIndex(([x,z])=>x===207.5&&z===-89)
  assert.ok(end>=15)
  for(const [x,z,feet] of [[-17,-457,2442.1],[50.5,-382,2427],[93,-332,2418],
      [120,-300,2413],[134,-286,2412]])assert.ok(Math.abs(alt([x,z])-feet*.3048)<.05)
  assert.ok(Math.abs(alt([135,-382])-750)<.15)
  assert.ok(Math.abs(alt([194,-286])-740)<.15)
  assert.ok(Math.abs(739-alt(street[end])-(2420.4-2399)*.3048)<.01)
  // Wilson’s two spots south of Cotton support a climb to the upper crossing.
  const chain=line('Chain Street').points
  assert.deepEqual(chain[0],line('David Street').points.at(-1))
  assert.ok(chain.some(pt=>distance(pt,street[end+3])<.01))
  assert.ok(Math.abs(alt(street[end+1])-734)<.02)
  assert.ok(Math.abs(alt(street[end+3])-739.79)<.02)
  for(let i=end;i<end+3;i++){
    const a=street[i],b=street[i+1],rise=alt(b)-alt(a)
    assert.ok(rise>0&&rise/distance(a,b)<.22)
  }
  const main=street.slice(0,end+1)
  for(let i=1;i<main.length;i++){
    const a=main[i-1],b=main[i],fall=alt(a)-alt(b)
    assert.ok(fall>0&&fall/distance(a,b)<.22)
  }
  for(const name of ['Bab an-Nadhir','Bab al-Hadid','Cotton merchants’ street']){
    const lane=line(name).points
    const i=lane.findIndex(pt=>main.some(r=>distance(pt,r)<.02))
    assert.ok(i>=0&&i<lane.length-1)
    assert.ok(alt(lane.at(-1))>alt(lane[i]))
    if(i>0)assert.ok(alt(lane[0])>alt(lane[i]))
  }
})

test('Damascus Gate has two sheltered turns and opens between the inner fronts',()=>{
  const d=landmark('damascus'),[x,z]=loc(d)
  const {vertices:v,indices}=mesh(d)
  const c=Math.cos(-2.42),s=Math.sin(-2.42)
  const limit=line('Damascus Gate · steps and portal')
  const path=[[-2,5.9],[-2,-1.7],[-10,-1.7],[-10,-13.5]]
  const way=path.map(t=>amud(...t))
  assert.deepEqual(limit.points.slice(2),way)
  assert.ok(distance([x,z],way[0])<.01)
  assert.ok(distance(way.at(-1),[-45,-511])<.5)
  const lane=period.routes.find(r=>r.name==='Valley Street'||r.name==='From Damascus Gate to the Valley')
  assert.deepEqual(lane.points[0],way.at(-1))
  const floor=(u,w)=>{
    const [a,b]=amud(u,w)
    return d.footing(a-x,b-z)
  }
  assert.ok(Math.abs(floor(-10,-13.5)+3.6)<.01)
  // Intersect the actual masonry triangles rather than testing only
  // the nominal widths of the doors. Work in the gate's local axes.
  const sub=([a,b,c],[x,y,z])=>[a-x,b-y,c-z]
  const dot=([a,b,c],[x,y,z])=>a*x+b*y+c*z
  const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
  const points=[],faces=[]
  let east=0,west=0
  for(let i=0;i<v.length;i+=VERTEX_STRIDE){
    const u=-2+c*v[i]-s*v[i+2],w=5.9+s*v[i]+c*v[i+2],h=v[i+1]
    points.push([u,h,w])
    if(w< -14&&w> -42&&h>0){
      if(u< -11)east++
      if(u> -3)west++
    }
  }
  assert.ok(east>100&&west>100,'both ranges below the inner door have upper floors')
  for(let i=0;i<indices.length;i+=3){
    const p=points[indices[i]],q=points[indices[i+1]],r=points[indices[i+2]]
    const a=[p,q,r]
    if(a.every(([u])=>u< -12)||a.every(([u])=>u>.1))continue
    if(a.every(([,,w])=>w< -13.6)||a.every(([,,w])=>w>6))continue
    if(a.every(([,h])=>h< -4)||a.every(([,h])=>h>9))continue
    faces.push([p,sub(q,p),sub(r,p)])
  }
  function blocked(a,b){
    const dir=sub(b,a)
    return faces.some(([p,u,v])=>{
      const n=cross(dir,v),det=dot(u,n)
      if(Math.abs(det)<1e-8)return false
      const delta=sub(a,p),m=dot(delta,n)/det
      if(m< -1e-6||m>1.000001)return false
      const g=cross(delta,u),l=dot(dir,g)/det,t=dot(v,g)/det
      return l>=-1e-6&&m+l<=1.000001&&t>=0&&t<=1
    })
  }
  for(let j=1;j<path.length;j++){
    const [a,b]=path[j-1],[u,w]=path[j],length=Math.hypot(u-a,w-b)
    for(let i=.5;i<18;i++){
      const at=r=>[a+(u-a)*i/18+r*(w-b)/length,b+(w-b)*i/18-r*(u-a)/length]
      const side=sign=>{
        const [x,z]=at(sign*limit.width/2)
        return [x,floor(x,z)+1.7,z]
      }
      assert.ok(!blocked(side(-1),side(1)),'side walls leave the street clear')
      for(let k=-3;k<=3;k++){
        const [x,z]=at(k*limit.width/6),y=floor(x,z)+.065
        assert.ok(!blocked([x,y+.12,z],[x,y+2.5,z]),'clear headroom')
        assert.ok(blocked([x,y+2.5,z],[x,y+9,z]),'overhead masonry')
      }
    }
  }
  // A direct ray from one door to the other must hit the wall.
  for(const u of [-1.8,0,1.8])for(const v of [-1.8,0,1.8])
    for(const h of [1.6,3.8])for(const k of [1.6,3.8])
      assert.ok(blocked([-2+u,h,5.89],[-10+v,k-3.6,-13.47]))
})
