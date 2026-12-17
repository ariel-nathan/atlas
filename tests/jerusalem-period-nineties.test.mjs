import assert from 'node:assert/strict'
import test from 'node:test'
import {MeshBuilder} from '../src/mesh.ts'
import {ll} from '../src/jerusalem/period.ts'
import {core,lanes} from '../src/jerusalem/periods/nineties/plan.ts'
import {districts} from '../src/jerusalem/periods/nineties/districts.ts'

function orient([x,z],[a,b],[c,d]){
  return (a-x)*(d-z)-(b-z)*(c-x)
}
function cuts(a,b,c,d){
  return orient(a,b,c)*orient(a,b,d)<0&&orient(c,d,a)*orient(c,d,b)<0
}
function edges(points){
  return points.map((p,i)=>[p,points[(i+1)%points.length]])
}
function inside([x,z],points){
  let hit=false
  for(const [[a,b],[c,d]] of edges(points)){
    if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))hit=!hit
  }
  return hit
}
function overlaps(a,b){
  return a.some(p=>inside(p,b))||b.some(p=>inside(p,a))||
    edges(a).some(([x,y])=>edges(b).some(([u,v])=>cuts(x,y,u,v)))
}
function disjoint(collection){
  const conflicts=[]
  for(let i=0;i<collection.length;i++){
    const a=collection[i]
    for(const b of collection.slice(i+1)){
      if(overlaps(a.points,b.points))conflicts.push([a.name,b.name])
    }
  }
  assert.deepEqual(conflicts,[])
}
const zones=[...core,...districts]
const developed=zones.filter(z=>['dense','residential','suburb','village','ruin'].includes(z.use))
test('the built envelopes have no common ground',()=>disjoint(developed))
test('districts have positive area and simple outlines',()=>{
  const bad=[]
  for(const {name,points} of zones){
    let area=0
    for(const [a,b] of edges(points)){
      if(edges(points).some(([c,d])=>cuts(a,b,c,d)))bad.push(name)
      area+=orient([0,0],a,b)
    }
    assert.ok(Math.abs(area)>50,name)
  }
  assert.deepEqual(bad,[])
})

import period from '../src/jerusalem/periods/nineties.ts'
import {onPlaza} from '../src/jerusalem/periods/nineties/plaza.ts'
import {readFileSync} from 'node:fs'
const claim=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0033.json',import.meta.url)))
const find=id=>period.landmarks.find(s=>s.id==='nineties-'+id)
const point=s=>ll(s.lon,s.lat)
function drawn(s){
  const m=new MeshBuilder()
  m.material=7
  s.build(m)
  assert.equal(m.material,7,s.id+' restores material')
  assert.throws(()=>m.pop(),RangeError,s.id+' restores transform')
  return m.build()
}

test('the period fits the exclusive ATLAS-0033 bounds and year',()=>{
  assert.deepEqual([period.id,period.issue,period.year,period.style],[claim.owner,claim.id,1995,'contemporary'])
  assert.equal(period.changes.length,3)
  assert.ok(period.name.length<=30)
  assert.equal(new Set(period.landmarks.map(s=>s.id)).size,period.landmarks.length)
  assert.equal(new Set(period.zones.map(s=>s.name)).size,period.zones.length)
  assert.equal(period.zones.length,zones.length)
  assert.ok(period.routes.length>lanes.length)
  const [[west,south,east,north]]=claim.bounds
  for(const l of period.landmarks){
    assert.ok(l.id.startsWith('nineties-'))
    assert.ok(l.lon>west&&l.lon<east&&l.lat>south&&l.lat<north,l.id)
    assert.ok(l.note.length>=60&&l.note.length<=240,l.id)
    assert.ok(l.range>=20&&l.range<=250&&l.clear<l.range&&Number.isFinite(l.yaw),l.id)
  }
  for(const shape of [...zones,...period.routes,...period.buildings]){
    for(const [x,z] of shape.points)assert.ok(Math.abs(x)<8000&&Math.abs(z)<7980,shape.name)
  }
  for(const d of developed)assert.ok(d.density>0&&d.density<=1&&d.floors>=1&&d.floors<=4,d.name)
})

test('local, non-degenerate and consistently wound geometry within the mesh budget',()=>{
  let count=0
  for(const s of period.landmarks){
    const {vertices:v,indices:i}=drawn(s)
    assert.ok(v.length>7500&&v.length<=450000&&v.length%10===0,s.id)
    count+=v.length/10
    assert.ok(i.length>1000&&i.length%3===0,s.id)
    assert.ok(v.every(Number.isFinite),s.id)
    let bottom=Infinity,top=-Infinity
    for(let k=0;k<v.length;k+=10){
      bottom=Math.min(bottom,v[k+1])
      top=Math.max(top,v[k+1])
      if(Math.hypot(v[k],v[k+2])>190)assert.fail(s.id+' outlying vertex')
      if(v[k+9]!==14&&v[k+9]!==0)assert.fail(s.id+' unexpected material')
      if(Math.abs(Math.hypot(v[k+3],v[k+4],v[k+5])-1)>1e-4)assert.fail(s.id+' invalid normal')
    }
    assert.ok(bottom<0&&bottom>=-4&&top>4&&top<75,s.id)
    for(let k=0;k<i.length;k+=3){
      const a=i[k]*10,b=i[k+1]*10,c=i[k+2]*10
      const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
      const u=v[c]-v[a],w=v[c+1]-v[a+1],t=v[c+2]-v[a+2]
      const area=(y*t-z*w)*v[a+3]+(z*u-x*t)*v[a+4]+(x*w-y*u)*v[a+5]
      if(!(area>1e-8))assert.fail(s.id+' bad triangle '+k/3)
    }
  }
  assert.ok(count<460000)
})

function distance([x,z],[a,b],[c,d]){
  const dx=c-a,dz=d-b
  const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  return Math.hypot(x-a-t*dx,z-b-t*dz)
}
test('individual masses avoid one another and all historical streets',()=>{
  const blocks=period.buildings.map((b,i)=>({...b,name:'building '+i}))
  disjoint(blocks)
  for(const r of period.routes){
    for(let i=1;i<r.points.length;i++){
      const a=r.points[i-1],b=r.points[i]
      assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])>1,r.name)
      for(const {name,points} of blocks){
        const radius=r.width*.5
        if(inside(a,points)||inside(b,points)||edges(points).some(([c,d])=>
          cuts(a,b,c,d)||distance(c,a,b)<radius||distance(a,c,d)<radius||distance(b,c,d)<radius)){
          assert.fail(name+' obstructs '+r.name)
        }
      }
    }
  }
})

function extent(id,filter=()=>true){
  const {vertices:v}=drawn(find(id))
  const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity]
  for(let k=0;k<v.length;k+=10)if(filter(v[k],v[k+1],v[k+2])){
    for(let j=0;j<3;j++){
      low[j]=Math.min(low[j],v[k+j])
      high[j]=Math.max(high[j],v[k+j])
    }
  }
  return {low,high}
}
test('the Hurva is a ruin spanned by one high open arch',()=>{
  const strip=extent('hurva',(x,y,z)=>Math.abs(x)<10&&z<0)
  assert.ok(Math.abs(strip.high[1]-16)<.05)
  const centre=extent('hurva',(x,y,z)=>Math.abs(x)<2&&z< -5&&y>1)
  assert.ok(centre.low[1]>14&&centre.low[1]<15.5)
  const empty=extent('hurva',(x,y,z)=>Math.abs(x)<4&&Math.abs(z)<4)
  assert.ok(empty.high[1]<1)
  assert.ok(find('hurva').note.includes('16 m'))
})
test('lower prayer area, higher terrace and upper sanctuary have separate grades',()=>{
  const grade=p=>period.pads.find(a=>inside(p,a.outline))?.altitude
  assert.equal(grade(point(find('plaza'))),729)
  assert.equal(grade([303,28]),729)
  assert.equal(grade(onPlaza(-46,9)),731)
  for(const id of ['dome','scales','qaytbay','riwaq','aqsa'])assert.equal(grade(point(find(id))),739,id)
  assert.equal(grade(point(find('robinson'))),724)
  assert.equal(grade(point(find('excavations'))),719)
  assert.ok(extent('plaza').high[1]>18)
  assert.ok(extent('dome').high[1]>40)
  assert.ok(extent('aqsa').high[1]<31)
  assert.ok(zones.some(s=>s.use==='square'&&inside(onPlaza(-35,8),s.points)))
})
test('the railway terminates west of the station and the original bus terminal stays low',()=>{
  const tracks=period.routes.filter(r=>r.kind==='rail')
  assert.equal(tracks.length,2)
  const [a,b]=tracks[0].points
  const position=point(find('station'))
  assert.ok(a[0]<position[0]&&distance(position,a,b)<16&&distance(position,a,b)>12)
  assert.ok(tracks[0].points.at(-1)[0]< -7500)
  assert.ok(extent('bus').high[1]<13)
  assert.ok(extent('clal').high[1]>60)
  assert.ok(extent('plaza-hotel').high[1]>60)
  assert.ok(extent('theatre').high[1]<30)
})
test('the basin, detached hillside housing and village belt retain their own geography',()=>{
  const basin=point(find('mamilla'))
  assert.ok(Math.hypot(basin[0]+983,basin[1]+109)<.1)
  const {low,high}=extent('mamilla')
  assert.ok(high[0]-low[0]>88&&high[2]-low[2]<71)
  const which=p=>developed.find(d=>inside(p,d.points))?.name
  assert.match(which(point(find('gilo'))),/Gilo/)
  assert.match(which([1100,-6850]),/Neve Yaakov/)
  assert.match(which([1860,-2480]),/Isawiya/)
  assert.match(which([3090,1610]),/Abu Dis/)
  assert.match(which([-373, -4031])??which([-255,-4251]),/Shu‘fat/)
  assert.match(which([1150,-5300]),/Pisgat/)
  assert.match(which([-5368,-900]),/Har Nof/)
  assert.match(which([-2492,3023]),/Beit Safafa/)
  assert.match(which([-3043,3972]),/Sharafat/)
  assert.equal(which([-442,5580]),undefined)
})

// Undo the site's yaw so plan dimensions can be checked in metres.
function local(id,yaw){
  const v=drawn(find(id)).vertices,c=Math.cos(yaw),s=Math.sin(yaw),points=[]
  for(let i=0;i<v.length;i+=10){
    const rgb=Math.round(255*v[i+6])*65536+Math.round(255*v[i+7])*256+Math.round(255*v[i+8])
    points.push({x:v[i]*c-v[i+2]*s,y:v[i+1],z:v[i]*s+v[i+2]*c,rgb})
  }
  return points
}
function groups(points,key){
  return new Set(points.map(p=>Math.round(p[key]*10)/10)).size
}

test('Safra Square retains all 48 palms and its grid of pale and red stone',()=>{
  const v=local('safra',.515)
  const trunks=v.filter(p=>p.rgb===0x816044&&p.y<1)
  // Each seven-sided trunk has one distinct centre on the lower cap.
  const bases=trunks.filter(p=>Math.abs((p.x+68.77)/4.37-Math.round((p.x+68.77)/4.37))<.0001&&
      Math.abs(p.z/2.12-Math.round(p.z/2.12))<.0001)
  assert.equal(new Set(bases.map(p=>[p.x,p.z].map(x=>Math.round(x*100)).join(','))).size,48)
  const grid=v.filter(p=>p.rgb===0xb78067)
  assert.ok(Math.abs(Math.max(...grid.map(p=>p.x))-35)<.05)
  assert.ok(Math.abs(Math.max(...grid.map(p=>p.z))-20.65)<.05)
})

test('works outside Jaffa Gate stop at the supports before a continuous span',()=>{
  const v=local('mamilla-works',-.72)
  const high=v.filter(p=>p.y>2)
  assert.ok(high.some(p=>p.y>6))
  assert.ok(high.every(p=>Math.abs(p.x)>2))
  assert.ok(high.every(p=>Math.abs(p.x)<14&&Math.abs(p.z)<5))
  assert.ok(inside(point(find('village')),zones.find(z=>z.name==='South Mamilla terraces').points))
})

test('civic courts have five separate roof lights and a copper pyramid',()=>{
  const court=local('court',-.27)
  assert.equal(groups(court.filter(p=>p.rgb===0x7a8b88&&p.y>19),'x'),10)
  const apex=court.filter(p=>p.rgb===0x789087&&p.y>23)
  assert.ok(apex.length>=4)
  assert.ok(apex.every(p=>Math.abs(p.x+40)<.1))
})

test('Teddy Stadium has only the two facing stands and a full-size pitch',()=>{
  const v=local('stadium',-.174)
  assert.ok(v.some(p=>p.y>23&&p.x< -40))
  assert.ok(v.some(p=>p.y>23&&p.x>40))
  assert.ok(v.every(p=>Math.abs(p.x)>40||p.y<2.8))
  const marking=v.filter(p=>p.rgb===0xe3dfc2&&p.y<.28&&Math.abs(p.x)>5)
  assert.ok(Math.abs(Math.max(...marking.map(p=>p.x))-34)<.1)
  assert.ok(Math.abs(Math.max(...marking.map(p=>p.z))-52.5)<.1)
  const lanterns=local('malha',-.36).filter(p=>p.rgb===0x76969a&&p.y>23.66)
  assert.equal(groups(lanterns,'x'),3)
})

test('restored Cardo and gilded dome',()=>{
  const pillars=local('cardo',-.069)
  const capitals=pillars.filter(p=>Math.abs(p.y-5.72)<.01&&Math.abs(p.x+6.54)<.8&&p.z>0)
  assert.equal(groups(capitals,'z'),12)
  assert.ok(local('dome',0).filter(p=>p.rgb===0xf0b32f).length>1500)
})

test('paired cultural venues, enlarged theatre and separate freight yard',()=>{
  const sep=(a,b)=>{
    const [x,z]=point(find(a)),[u,v]=point(find(b))
    return Math.hypot(x-u,z-v)
  }
  assert.ok(sep('hakawati','orient')>50&&sep('hakawati','orient')<60)
  assert.ok(sep('khan','station')>100&&sep('khan','station')<110)
  assert.ok(local('theatre',0).some(p=>p.x< -45&&p.y>16))
  assert.ok(local('scopus',-.6).some(p=>p.y>30))
  const [x,z]=point(find('station'))
  assert.ok(Math.hypot(x+618,z-1057.2)<.02)
  assert.ok(period.routes.filter(r=>r.kind==='rail').every(r=>r.points[0][0]<x-11))
})

test('approach roads leave room for the principal new landmarks',()=>{
  for(const [id,radius] of [['safra',36],['hakawati',11],['orient',10],['mamilla-works',11],
    ['court',44],['khan',21],['village',34],['scopus',35],['amphitheatre',32],
    ['stadium',78],['malha',82],['station',10]]){
    const site=point(find(id))
    for(const road of period.routes){
      if(!['street','rail'].includes(road.kind))continue
      for(let i=1;i<road.points.length;i++){
        assert.ok(distance(site,road.points[i-1],road.points[i])>radius+road.width*.5,id+' / '+road.name)
      }
    }
  }
})

test('the Shrine of the Book has a square fountain with its basalt plane to the east',()=>{
  const fountain=local('shrine',0)
  const surface=fountain.filter(p=>p.rgb===0x609497)
  assert.equal(groups(surface,'x'),2)
  assert.equal(groups(surface,'z'),2)
  assert.ok(surface.every(p=>Math.abs(Math.abs(p.x)-14.36)<.01&&Math.abs(Math.abs(p.z)-14.36)<.01))
  const wall=fountain.filter(p=>p.rgb===0x31302e)
  assert.ok(wall.length>=24&&wall.every(p=>p.x>21.9&&p.x<23.8&&Math.abs(p.z)<9.11))
  const xs=wall.map(p=>p.x)
  assert.ok(Math.abs((Math.min(...xs)+Math.max(...xs))*.5-22.86)<.01)
  assert.ok(Math.abs(extent('shrine').high[1]-9.42)<.05)
  const mouth=fountain.filter(p=>p.y>9.41)
  assert.ok(mouth.length>40&&mouth.every(p=>Math.abs(Math.hypot(p.x,p.z)-.9525)<.06))
})
test('the Khan and St Andrew’s are distinct buildings across the railway approach',()=>{
  const [x,z]=point(find('andrew'))
  const [a,b]=point(find('khan'))
  assert.ok(x>a&&z<b&&Math.hypot(a-x,b-z)>65)
  const bell=extent('andrew')
  assert.ok(bell.high[1]>20&&bell.high[1]<26)
  assert.ok(bell.high[0]-bell.low[0]>58&&bell.high[0]-bell.low[0]<65)
})

test('the northern station pavilion stands up the line from a separate freight building',()=>{
  const [x,z]=point(find('station'))
  assert.ok(Math.hypot(x+618,z-1057.2)<.02)
  const [a,b]=point(find('rail-shed'))
  assert.ok(Math.hypot(a+610,b-1116)<.02)
  const shed=extent('rail-shed')
  assert.ok(z+extent('station').high[2]<b+shed.low[2])
  assert.ok(shed.high[1]>9&&shed.high[1]<11)
  const track=period.routes.find(r=>r.kind==='rail')
  const side=period.routes.find(r=>r.name==='Terminus siding')
  assert.ok(track.points[0][0]<x-11&&side.points[0][0]<track.points[0][0]-5)
  assert.ok(track.points.some(([a,b])=>a===side.points.at(-1)[0]&&b===side.points.at(-1)[1]))
  const west=period.routes.find(r=>r.name==='West side of the station yard')
  assert.ok(west.points.some(([x,z])=>x===-691&&z===1059))
  assert.ok(west.points.some(([x,z])=>x===-674&&z===1178))
  for(const [id,radius] of [['station',10],['khan',21],['andrew',13]]){
    const site=point(find(id))
    for(const road of period.routes){
      if(!['street','rail'].includes(road.kind))continue
      for(let i=1;i<road.points.length;i++){
        assert.ok(distance(site,road.points[i-1],road.points[i])>radius+road.width*.5,id+' / '+road.name)
      }
    }
  }
})

test('the Sherover doors face the square and the Marcus Street flight descends east',()=>{
  const theatre=find('theatre')
  const [x,z]=point(theatre)
  assert.ok(Math.hypot(x+1459,z-898)<.01)
  assert.ok(theatre.yaw>.39&&theatre.yaw<.7)
  const a=.641,c=Math.cos(a),s=Math.sin(a)
  const lobby=local('theatre',a).filter(p=>p.rgb===0x2e4247)
  const front=Math.max(...lobby.map(p=>p.z))
  const xs=lobby.map(p=>p.x)
  assert.ok(Math.abs(Math.max(...xs)-Math.min(...xs)-16.72)<.01)
  const mid=(Math.max(...xs)+Math.min(...xs))/2
  assert.ok(Math.abs(c*mid+s*(front+.935)-36.5)<.015)
  assert.ok(Math.abs(c*(front+.935)-s*mid-13.35)<.015)
  const model=local('theatre',0)
  const steps=model.filter(p=>p.rgb===0xc8b99f&&p.x>88.9&&p.x<94.8&&p.y>0&&p.y<1.5)
  assert.equal(groups(steps,'y'),10)
  assert.ok(steps.some(p=>p.x>94&&p.y<.15))
  assert.ok(steps.some(p=>p.x<89.1&&p.y>1.48))
  assert.ok(model.some(p=>p.z< -19&&p.y>26))
  assert.ok(period.routes.some(r=>r.name==='Leidesdorf garden walk'&&r.points.length>=6))
  assert.ok(period.zones.some(q=>q.name==='Moon Grove'&&q.use==='garden'))
  const wing=model.filter(p=>p.rgb===0x2e444a)
  assert.ok(wing.some(p=>p.x< -18&&p.z>17&&p.y>12))
  assert.ok(period.zones.some(q=>q.name==='Surface parking opposite the theatre'&&q.use==='square'))
})

test('the Shrine lawn, resting stones and five bowed garden walls clear the paths',()=>{
  const model=local('shrine',0)
  const stones=model.filter(p=>p.rgb===0xc0ad91)
  assert.equal(stones.length,4*24)
  for(const p of stones){
    const r=Math.hypot(p.x+1,p.z-44)
    assert.ok(r>5&&r<5.9&&p.y>=.49&&p.y<1)
  }
  const walls=model.filter(p=>p.rgb===0xb3926f&&p.y>0)
  assert.equal(groups(walls,'y'),5)
  const low=walls.filter(p=>p.y<1)
  assert.ok(low.some(p=>p.x< -34.9&&p.z>120&&p.z<134))
  assert.ok(low.some(p=>p.x> -24&&p.z<80))
  const reserve=period.zones.find(q=>q.name==='Shrine and upper garden walks')
  assert.equal(reserve.use,'open')
  for(const p of [[-2580,375],[-2580,420],[-2584,532],[-2662,438],[-2690,498]]){
    assert.ok(inside(p,reserve.points))
  }
})

test('outdoor stair meets the west side of the gallery court on an 11.2 m grid',()=>{
  const lid=point(find('shrine')),halls=point(find('museum'))
  const grade=p=>period.pads.find(a=>inside(p,a.outline)).altitude
  const walk=local('shrine',0)
  const flights=walk.filter(p=>p.rgb===0xd8c7a8&&Math.abs(p.x-68.6)<.01&&p.z>40&&p.y>.5)
  assert.equal(groups(flights,'y'),30)
  const top=walk.find(p=>Math.abs(p.x-86.28)<.01&&p.z>145&&p.y>5)
  const gallery=local('museum',0)
  const court=gallery.find(p=>Math.abs(p.x+32.725)<.01&&p.z>10&&p.y>0)
  assert.ok(Math.abs(lid[0]+top.x-halls[0]-court.x)<.01)
  assert.ok(Math.abs(grade(lid)+top.y-grade(halls)-court.y)<.01)
  const lights=gallery.filter(p=>p.rgb===0x66818b)
  assert.equal(new Set(lights.map(p=>Math.round(p.z*100))).size,16)
  assert.ok(lights.every(p=>p.z>47&&p.z<63&&p.y>10))
  const centres=new Set()
  for(const {x,z,rgb} of gallery){
    if(rgb!==0xd3c9b4)continue
    const a=x/11.2-.5,b=z/11.2-.5
    if(Math.abs(a-Math.round(a))<1e-5&&Math.abs(b-Math.round(b))<1e-5){
      centres.add([Math.round(a),Math.round(b)].join(','))
    }
  }
  assert.equal(centres.size,76)
  assert.equal(centres.has('-2,10'),true)
})

test('the two civic approaches leave the nearby streets unobstructed',()=>{
  for(const name of ['theatre','shrine','museum']){
    const [x,z]=point(find(name))
    const nearby=[]
    for(const r of period.routes.filter(r=>r.kind==='street')){
      for(let i=1;i<r.points.length;i++){
        if(distance([x,z],r.points[i-1],r.points[i])<230)nearby.push([r,i])
      }
    }
    assert.ok(nearby.length>0)
    for(const p of local(name,0)){
      for(const [r,i] of nearby){
        if(distance([x+p.x,z+p.z],r.points[i-1],r.points[i])<r.width*.5){
          assert.fail(name+' overlaps '+r.name)
        }
      }
    }
  }
})

function gateFrame(){
  const [x,z]=point(find('damascus')),a=40.7*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
  return local('damascus',a).map(p=>({...p,x:p.x+(x+63.1)*c-(z+517.2)*s,z:p.z+(x+63.1)*s+(z+517.2)*c}))
}

test('Bab al-Amud has a clear double turn and a closed back to its recess',()=>{
  const points=gateFrame(),indices=drawn(find('damascus')).indices
  const front=points.filter(p=>p.z< -5.6&&p.z> -6&&p.y< -3.6)
  const width=Math.max(...front.map(p=>p.x))-Math.min(...front.map(p=>p.x))
  assert.ok(Math.abs(width-41.85)<.015)
  // Intersect the actual triangles with a sightline at head height.
  function hits(direction,lateral,height){
    const other=direction==='z'?'x':'z',d=[]
    for(let j=0;j<indices.length;j+=3){
      const a=points[indices[j]],b=points[indices[j+1]],c=points[indices[j+2]]
      const u=b[other]-a[other],v=c[other]-a[other],r=b.y-a.y,s=c.y-a.y
      const det=u*s-v*r
      if(Math.abs(det)<1e-7)continue
      const x=lateral-a[other],y=height-a.y,k=(s*x-v*y)/det,m=(u*y-r*x)/det
      if(k<0||m<0||k+m>1)continue
      d.push(a[direction]+k*(b[direction]-a[direction])+m*(c[direction]-a[direction]))
    }
    return d
  }
  for(const edge of [-.88,0,.88]){
    const entrance=hits('z',edge,2.13)
    assert.ok(entrance.every(v=>v< -6||v>6.7))
    assert.ok(entrance.some(v=>Math.abs(v-9.56)<.02))
    assert.ok(hits('x',6+edge,1.6).every(u=>u< -.98||u>9.53))
    assert.ok(hits('z',8.56+edge,1.27).every(v=>v<5.06||v>18))
  }
  assert.ok(hits('z',.1,5.55).some(v=>v>0&&v<1))
  assert.ok(hits('z',.1,11.08).some(v=>v<.4&&v>-.4))
})

test('the gate and both branches of the lane keep the surveyed fall',()=>{
  const [x,z]=point(find('damascus'))
  assert.ok(Math.hypot(x+56.083,z+512.229)<.002)
  const surface=period.grade(()=>12.4)
  const h=(x,z)=>750+surface(x,z)
  const a=find('damascus')
  assert.ok(Math.abs(a.footing(0,0))<1e-8)
  assert.ok(Math.abs(h(x,z)-753)<.001)
  assert.ok(Math.abs(h(-63.1,-517.2)-754)<.15)
  const route=name=>period.routes.find(r=>r.name===name).points
  const west=route('Khan al-Zayt'),east=route('Al-Wad')
  assert.deepEqual(west[4],east[0])
  assert.deepEqual(east[0],[-17,-457])
  assert.ok(Math.hypot(west[0][0]+45.48,west[0][1]+509.9)<.17)
  assert.ok(Math.abs(h(...west[0])-750.42)<.22)
  for(const [x,z,height] of [[-21,-477,746.46],[-17,-457,744.35],[-24,-421,743.71],
    [39,-396,740.57],[93,-332,737.44],[134,-286,735.77],[180,-227,734.38],
    [197,-156,733.25],[207.5,-89,732.60]])assert.ok(Math.abs(h(x,z)-height)<.04,x+','+z)
  for(const name of ['Via Dolorosa','Toward Bab al-Nazir','Iron Gate street','Cotton arcade']){
    assert.ok(route(name).some(([x,z])=>east.some(([u,v])=>x===u&&z===v)),name)
  }
  const fall=[...west.slice(0,4),...east]
  for(let i=1;i<fall.length;i++){
    const [x,z]=fall[i-1],[u,v]=fall[i]
    assert.ok(h(u,v)<h(x,z),x+','+z)
    assert.ok((h(x,z)-h(u,v))/Math.hypot(x-u,z-v)<.17)
  }
  assert.equal(surface(410,-194),12.4)
  assert.equal(surface(-251,-522),12.4)
})

test('the reopened lower court and all three stairways frame the 1995 square',()=>{
  const v=gateFrame()
  for(const a of [-7,0,7]){
    const treads=v.filter(p=>p.y>1&&p.y<3.43&&p.z< -24&&
      Math.abs(Math.atan2(p.x,-24.5-p.z)-a*Math.PI/24)<.15)
    assert.ok(groups(treads,'y')>=18)
  }
  assert.ok(!v.some(p=>p.rgb===0x9d7956||p.rgb===0xaf905c))
  const roman=v.filter(p=>p.x>7&&p.x<11&&p.z< -2&&p.z> -3&&p.y<.32&&p.rgb===0x423932)
  assert.ok(roman.length>10)
  const flight=v.filter(p=>Math.abs(p.x-7.49)<.01&&p.z> -20.5&&p.z< -12&&p.y> -2.6)
  assert.ok(groups(flight,'y')>=24)
  assert.ok(v.some(p=>Math.hypot(p.x,p.z+24.5)<.68&&p.y>1.92))
})
