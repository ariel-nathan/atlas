import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {AMBOISE, geodetic, earthPosition, world, local, geoview, metresAcross, WGS84} from '../src/earth/geodesy.ts'
import {project, add, mul, norm, sub, cross} from '../src/math.ts'
import {Survey, terrainRadius} from '../src/earth/survey.ts'
import {grade, grid, linePoint, streetPlan, stoneCrossing, timberCrossing, oldChannel} from '../src/amboise/plan.ts'
import {buildAmboise, deck} from '../src/amboise/layout.ts'
import {network, hit} from '../src/amboise/streets.ts'
import {Timeline, dayText} from '../src/simulation.ts'
import {amboiseScene, headcount, reconstructionSeed, siteId, year} from '../src/amboise/history.ts'
import {dateMarks,records,sights,sources} from '../src/amboise/notes.ts'
import {encodeDay,decodeDay} from '../src/amboise/codec.ts'
import {anchor, archiveName, archiveStride, firstTime, instant, lastTime, replay, safeTime} from '../src/amboise/quarter.ts'

const file=name=>readFileSync(new URL('../public/survey/amboise/'+name,import.meta.url))
const decode=name=>{const b=file(name+'.bin');return new Int16Array(b.buffer,b.byteOffset,b.byteLength/2)}
const survey=new Survey(decode('height'),decode('ellipsoid'),grade)
const plan=buildAmboise(survey)
const graph=network(streetPlan())
const issue=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0001.json',import.meta.url)))
const newTown=saved=>new Timeline(reconstructionSeed,siteId,year,saved,amboiseScene(plan)).current
const near=(actual,wanted,tolerance=1e-6)=>assert.ok(Math.abs(actual-wanted)<tolerance,`${actual} should be within ${tolerance} of ${wanted}`)

test('every preprocessed survey input matches the submitted SHA-256 manifest',()=>{
  const {derived,wfs,wms}=JSON.parse(file('survey.json'))
  assert.equal(Object.keys(derived).length,7)
  assert.ok(wfs['river16400.json']&&wfs['streams4100.json']&&wms['e0.bil']&&wms['e9.bil'])
  for(const [name,expected] of Object.entries(derived)){
    assert.equal(createHash('sha256').update(file(name)).digest('hex'),expected,name)
  }
  assert.throws(()=>new Survey(new Int16Array(0),new Int16Array(0)),/Incomplete/)
})
test('Earth coordinates round-trip across poles, hemispheres, dateline and altitudes',()=>{
  for(const lat of [-90,-73.31,0,47.41258,87.4,90])for(const lon of [-180,-178,0,.984,105,179.99])for(const h of [-400,0,51.36,3000,15e6]){
    const a=earthPosition(lat,lon,h),point=geodetic(a),b=world(local(a))
    near(point.lat,lat,1e-8)
    if(Math.abs(lat)<90)near(point.lon,lon,1e-8)
    near(point.height,h,1e-5)
    for(let i=0;i<3;i++)near(b[i],a[i],1e-7)
  }
  near(Math.hypot(...earthPosition(0,0)),6378137)
  near(Math.hypot(...earthPosition(90,90)),6356752.314245,1e-5)
})
test('Saint-Hubert and Minimes agree with independent Lambert-93 controls to one centimetre',()=>{
  // Reference positions from EPSG:2154 -> 4326 and inverse geodesics via PROJ.
  // This measures numerical registration, not the accuracy of a historical plan.
  for(const [name,x,z,lat,lon,d] of [
    ['chapel',129,-33,47.41290933019632,.9857282385989636,133.26428715],
    ['minimes',169,-133,47.4138184163502,.9862247129969349,215.23615604]
  ]){
    const obj=plan.plots.find(p=>plan.historical.sights[p.id]===name)
    assert.deepEqual([obj.x,obj.z],grid(x,z))
    const q=local(earthPosition(lat,lon,AMBOISE.elevation))
    near(Math.hypot(obj.x-q[0],obj.z-q[2]),0,.01)
    near(Math.hypot(obj.x,obj.z),d,.01)
  }
  const [[west,south,east,north]]=issue.bounds
  for(const [x,z] of [...graph.nodes,...plan.plots.map(p=>[p.x,p.z]),...plan.historical.timber]){
    const point=geodetic(world([x,0,z]))
    assert.ok(point.lon>=west&&point.lon<east&&point.lat>=south&&point.lat<north)
  }
})
test('orbit, survey and street projections track one target and physical scale across 512 ranges',()=>{
  const w=1600,h=900,fov=.79,aim=[129.11,33,-33.02]
  for(let i=0;i<=511;i++){
    const d=2.75*(28e6/2.75)**(i/511)
    const pitch=.28+Math.min(1,Math.log(d/2.75)/9)*1.29
    const eye=add(aim,mul([0,Math.sin(pitch),Math.cos(pitch)],d))
    const v=geoview(eye,aim,AMBOISE.lat,AMBOISE.lon,d,fov,w/h)
    const right=norm(cross(sub(aim,eye),[0,1,0]))
    const pt=add(aim,mul(right,metresAcross(d,fov,h,150)))
    const a=project(v.vp,...aim,w,h),b=project(v.vp,...pt,w,h)
    near(a.x,w/2,.01);near(a.y,h/2,.01)
    near(b.x-a.x,150,.003)
    assert.ok(a.depth>v.geographic.near&&a.depth<v.geographic.far)
    if(d>=13500){
      const globe=project(v.planetVP,...mul(world(pt),1/WGS84.a),w,h)
      near(globe.x,b.x,.12);near(globe.y,b.y,.12)
    }
  }
})
test('terrain ring edges share every rendered vertex and normal without holes',()=>{
  const levels=survey.meshes()
  assert.equal(terrainRadius,262144)
  assert.equal(levels.length,12)
  for(const l of [0,1]){
    const {indices}=levels[l]
    let area=0
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i],b=indices[i+1],c=indices[i+2]
      const area2=((b/257|0)-(a/257|0))*(c%257-a%257)-((c/257|0)-(a/257|0))*(b%257-a%257)
      assert.ok(area2>=0)
      area+=area2*.5
    }
    assert.equal(area,256**2-(l?128**2:0))
  }
  for(let i=1;i<levels.length;i++){
    const p=levels[i-1].vertices,q=levels[i].vertices
    for(let t=0;t<=256;t+=2)for(const [x,z] of [[t,0],[t,256],[0,t],[256,t]]){
      const a=(257*z+x)*10,b=(257*(64+z/2)+64+x/2)*10
      for(let j=0;j<10;j++)assert.equal(p[a+j],q[b+j])
    }
  }
})
test('the inhabited lots clear the street graph and the castle is reachable via the eastern gate',()=>{
  assert.ok(graph.nodes.length>200)
  const homes=plan.plots.filter(p=>p.kind==='home')
  assert.ok(homes.length>=400)
  for(const h of homes){
    assert.ok(!graph.edges.some(e=>hit(h,e.bounds,.19)))
    assert.ok(!homes.some(other=>other.id!==h.id&&hit(h,other)))
  }
  const {stops,sights}=plan.historical
  for(const [i,key] of Object.entries(sights)){
    if(!['hall','virtues','garden'].includes(key))continue
    const path=plan.route(stops[2],stops[i])
    assert.ok(path.some(([x,z])=>Math.hypot(x-313,z+78)<1))
    assert.deepEqual(path.at(-1),stops[i])
  }
  const [mx,mz]=stops[7]
  assert.ok(oldChannel(mx,mz)>1.5)
  for(const line of [stoneCrossing,timberCrossing]){
    const [a,b]=line
    for(let j=1;j<10;j++){
      const x=a[0]+(b[0]-a[0])*j/10,z=a[1]+(b[1]-a[1])*j/10
      const {t}=linePoint(x,z,a,b)
      assert.ok(plan.walkHeight(x,z)>=deck(line,t))
    }
  }
})

const fingerprint=s=>createHash('sha256').update(JSON.stringify(s)).digest('hex')
const opening=JSON.parse(gunzipSync(file('quarter/'+archiveName(firstTime))))
const unpack=at=>at===firstTime?opening:decodeDay(gunzipSync(file('quarter/'+archiveName(at))),opening)
function reconcile(works){
  near(works.arrived,works.rough+works.dressed+works.used,1e-5)
  near(works.arrived,Object.values(works.from).reduce((sum,q)=>sum+q,0),1e-5)
  near(works.opening,works.funds+works.freight+works.supplies+works.payroll,1e-5)
  for(const amount of Object.values(works))if(typeof amount==='number')assert.ok(amount>=0)
}

test('an hour is 3,600 seconds and real walking respects the channel and dry banks',()=>{
  const t=newTown()
  assert.equal(t.people.length,headcount)
  assert.equal(new Set(t.people.map(p=>p.id)).size,headcount)
  const opening=t.people.map(p=>[p.x,p.z])
  for(let i=0;i<82;i++){
    t.step(1/180)
    for(const p of t.people){
      assert.ok(Number.isFinite(p.x+p.y+p.z))
      assert.ok(plan.historical.dry(p.x,p.z))
    }
  }
  const moved=t.people.map((p,i)=>Math.hypot(p.x-opening[i][0],p.z-opening[i][1]))
  assert.ok(moved.filter(d=>d>=4).length>450)
  assert.ok(moved.filter(d=>d>t.seconds*2.5).length<3)
  t.step(60-82/180)
  near(t.seconds,3600)
})

test('weather, market and real labor gate the delivered stone and royal pay',()=>{
  const m=newTown().market
  const event=()=>{}
  const context={day:273,hour:15,year,season:2,population:headcount,event,weather:'Storm'}
  m.step(120,context)
  assert.equal(m.works.calls,0)
  m.work('Builder',120,60,'hall')
  assert.equal(m.works.used,0)
  m.step(45,{...context,weather:'Clear'})
  const arrived=m.works.arrived
  assert.ok(arrived>0)
  assert.equal(m.works.dressed,0)
  assert.equal(m.works.rough,arrived)
  const funds=m.works.funds,wood=m.stock.wood,tools=m.stock.tools
  const pay=m.work('Miner',90,60,'stone')+m.work('Builder',60,60,'garden')
  assert.ok(m.works.dressed>0&&m.works.used>0)
  assert.ok(m.works.funds<funds&&pay>0&&m.stock.wood<wood&&m.stock.tools<tools)
  reconcile(m.works)
  const stock=m.snapshot()
  stock.stock.wood=0
  m.restore(stock)
  m.work('Builder',600,90,'virtues')
  assert.equal(m.works.used,stock.works.used)
  reconcile(m.works)
})

test('the first four days can be replayed from minute one and survive a round trip',()=>{
  const t=newTown(),at=firstTime+4*1440
  assert.equal(fingerprint(t.snapshot()),fingerprint(opening))
  assert.equal(instant(t),firstTime)
  replay(t,at)
  const copy=unpack(at)
  assert.equal(fingerprint(t.snapshot()),fingerprint(copy))
  const u=newTown(copy)
  const later=at+232
  replay(t,later);replay(u,later)
  assert.equal(fingerprint(u.snapshot()),fingerprint(t.snapshot()))
  assert.throws(()=>replay(t,firstTime),/later checkpoint/)
  const future=t.snapshot(),data=encodeDay(future,opening)
  assert.equal(fingerprint(decodeDay(data,opening)),fingerprint(future))
  data[0]=0
  assert.throws(()=>decodeDay(data,opening),/Unknown reconstruction/)
})
test('all daily archives cover the claimed quarter, preserve identity and balance materials',()=>{
  const t=newTown(),person=t.village.getPerson(151)
  assert.equal(issue.from,'1495-10-01')
  assert.equal(issue.until,'1496-01-01')
  assert.equal(dayText(t.day),'1 Oct')
  assert.equal(safeTime(0),firstTime)
  assert.equal(safeTime(1e9),lastTime)
  assert.equal(dayText(Math.floor(lastTime/1440)),'31 Dec')
  const stride=archiveStride*1440
  let prior=0,count=0
  for(let at=firstTime+stride;at<=lastTime;at+=stride){
    const s=unpack(at)
    assert.equal(s.day*1440+s.minutes,at)
    assert.equal(s.siteId,siteId)
    assert.equal(s.year,1495)
    assert.equal(s.seed,reconstructionSeed)
    assert.equal(s.count,plan.plots.length)
    const residents=[...s.village.people,...s.village.dead,...s.village.emigrants]
    const q=residents.find(p=>p.id===151)
    assert.equal(q.name,person.name)
    assert.equal(q.born,person.born)
    assert.ok(s.village.people.length>1800)
    assert.equal(new Set(residents.map(q=>q.id)).size,residents.length)
    assert.ok(s.village.people.every(q=>plan.plots[q.home]?.kind==='home'))
    assert.ok(Object.values(s.economy.stock).every(q=>Number.isFinite(q)&&q>=0))
    reconcile(s.economy.works)
    assert.ok(s.economy.works.used>prior)
    prior=s.economy.works.used
    count++
  }
  assert.equal(count,91)
  const u=newTown(unpack(anchor(lastTime)))
  replay(u,lastTime)
  assert.equal(u.year,1495)
  assert.equal(instant(u),lastTime)
  assert.deepEqual(Object.keys(u.market.works.from).sort(),amboiseScene(plan).partners.map(p=>p.name).sort())
  reconcile(u.market.works)
})

test('historical records keep their date precision, primary references and site links',()=>{
  const brief=readFileSync(new URL('../'+issue.brief,import.meta.url),'utf8')
  const book=file('brief.html').toString()
  const sites=Object.values(plan.historical.sights)
  assert.equal(sites.length,Object.keys(sights).length)
  for(const site of sites){
    assert.ok(sights[site]?.note&&sources[sights[site].source],site)
  }
  for(const r of records){
    const url=sources[r.source][1]
    assert.equal(new URL(url).protocol,'https:')
    assert.ok(brief.includes(url),r.title)
    assert.ok(book.includes(url.replaceAll('&','&amp;')),r.title)
    if(r.site)assert.ok(sites.includes(r.site))
    assert.ok(r.from<=r.through&&r.from>=273&&r.through<=364)
  }
  const covers=(id,day)=>records.some(r=>r.source===id&&r.from<=day&&r.through>=day)
  assert.ok(covers('painting',273)&&covers('painting',315)&&!covers('painting',316))
  assert.ok(covers('wood',303)&&!covers('wood',304)&&covers('wood',334)&&covers('wood',364))
  assert.deepEqual(Object.keys(dateMarks).map(d=>dayText(+d)),['1 Oct','12 Nov','13 Nov','16 Dec'])
  assert.ok(covers('receipts',316)&&!covers('receipts',317))
  assert.ok(!covers('prince',348)&&covers('prince',349)&&!covers('prince',350))
  assert.equal(sights.lodge.attested||sights.yard.attested,false)
})


test('claimed coverage contains every corner of every plot and both Loire bridges',()=>{
  function check(x,y,z) {
    const {lon,lat}=geodetic(world([x,y,z]))
    assert.ok(issue.bounds.some(([west,south,east,north])=>
      west<=lon&&lon<east&&south<=lat&&lat<north),lon+', '+lat)
  }
  for(const p of plan.plots){
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    for(const i of [-.5,.5])for(const j of [-.5,.5]){
      check(p.x+i*c*p.w+j*s*p.d,p.y,p.z-i*s*p.w+j*c*p.d)
    }
  }
  for(const [x,z] of [...stoneCrossing,...timberCrossing])check(x,plan.walkHeight(x,z),z)
  const market=plan.plots[2]
  const [x,z]=grid(34.5,-35.2)
  const d=Math.hypot(market.x-x,market.z-z)
  assert.ok(d>10&&d<11)
})
