import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {earthPosition,geodetic} from '../src/earth/geodesy.ts'
import {add,cross,dot,latlon,look,mm,mul,norm,perspective,sub} from '../src/math.ts'
import {ORIGIN} from '../src/jerusalem/types.ts'
import {checkProjection,checkViewScale,footprintGaps,checkRegistration,checkMap,checkGround,checkElevationSource,
  checkImagery,checkDistricts,inspectSurvey} from '../tools/survey-qa.mjs'

// Exercise the reference numbers using the shared Earth math. No other
// Jerusalem submission is needed to run the author tests.
const up=latlon(ORIGIN.lat,ORIGIN.lon)
const east=norm(cross([0,1,0],up)),south=cross(east,up)
const origin=earthPosition(ORIGIN.lat,ORIGIN.lon,ORIGIN.height)
function project(lon,lat,h=ORIGIN.height){
  const p=sub(earthPosition(lat,lon,h),origin)
  return [dot(p,east),dot(p,up),dot(p,south)]
}
function unproject(x,y,z){
  return geodetic(add(origin,add(mul(east,x),add(mul(up,y),mul(south,z)))))
}
const hash=data=>createHash('sha256').update(data).digest('hex')
const box=(x,z,w=10,h=10)=>[[x,z],[x+w,z],[x+w,z+h],[x,z+h]]

test('independent metre controls reject axis, scale, height and inverse errors',()=>{
  const result=checkProjection({project,unproject})
  assert.equal(result.controls,11)
  assert.ok(result.maxForwardMetres<1e-5&&result.maxInverseMetres<1e-5)
  const flip=(...args)=>{const [x,y,z]=project(...args);return [x,y,-z]}
  assert.throws(()=>checkProjection({project:flip,unproject:(x,y,z)=>unproject(x,y,-z)}),/project\(/)
  assert.throws(()=>checkProjection({project:(...p)=>project(...p).map(v=>v*.999),unproject}),/project\(/)
  assert.throws(()=>checkProjection({project:(lon,lat)=>project(lon,lat),unproject}),/project\(/)
  assert.throws(()=>checkProjection({project,unproject:(x,y,z)=>unproject(x,y+1,z)}),/unproject/)
})

test('metres on the focal plane hold their screen scale from street to orbit',()=>{
  function camera(focus,d,yaw,pitch,aspect){
    const fov=.75,near=.05*d,far=d*4
    const h=d*Math.cos(pitch)
    const eye=add(focus,[h*Math.sin(yaw),d*Math.sin(pitch),h*Math.cos(yaw)])
    return {vp:mm(perspective(fov,aspect,near,far),look(eye,focus,[0,1,0])),fov,near,far}
  }
  assert.equal(checkViewScale(camera).views,258)
  assert.throws(()=>checkViewScale((...args)=>({...camera(...args),fov:.74})),/scale/)
  assert.throws(()=>checkViewScale((...args)=>({...camera(...args),near:3})),/Invalid view/)
})

test('gaps respect courtyards, ring edges, repeated vertices and other footprints',()=>{
  const house={points:[...box(0,0),[0,0]],holes:[box(3,3,4,4).reverse()]}
  const anchors=[[0,0],[1,1],[5,5],[11,5],[13,14],[20,2]].map(([x,z])=>({x,z}))
  assert.deepEqual(footprintGaps([house,{points:box(20,0)}],anchors),[0,0,2,1,5,0])
})

test('named OSM controls require correct identity, exact endpoints and nearby public footprints',()=>{
  // Simplified synthetic rings at independently projected OSM controls.
  const buildings=[
    {id:158934535,points:box(-2664.7,384,18,21)},
    {id:44285817,points:box(-1485,863,80,70)},
    {id:137729554,points:box(811.7,-263,38,20)},
    {id:1,points:box(-650,608)},
    {id:2,points:box(-1730,925)},
    {id:3,points:box(450,-830)}
  ]
  const way={id:291837739,points:[[206.47,-99.79],[299.64,-109.19]]}
  const run=()=>checkRegistration({buildings,roads:[way]})
  assert.ok(run().marketEndpointErrorMetres<=.01)
  way.points[0][0]+=1
  assert.throws(run,/endpoint error/)
  way.points[0][0]-=1
  buildings[0].id=99
  assert.throws(run,/158934535/)
  buildings[0].id=158934535
  buildings[0].points=box(-2660,384)
  assert.throws(run,/edge error/)
  buildings[0].points=box(-2664.7,384,18,21)
  buildings.length=3
  assert.throws(run,/cultural points/)
})

test('plan checksums, source information, counts, road coverage and geometry are checked independently',()=>{
  const bytes=Buffer.from('packed map')
  const plan={buildings:[{id:1,points:box(0,0),height:12}],
    roads:[{id:2,points:[[-7950,-7999],[7998,7960]],width:6}],
    areas:[{id:3,points:box(5,5)}],trees:[[0,0]]}
  const meta={counts:{buildings:1,roads:1,areas:1,trees:1},attribution:'© OpenStreetMap contributors',license:'ODbL 1.0',
    copyright:'https://www.openstreetmap.org/copyright',licenseUrl:'https://opendatacommons.org/licenses/odbl/1-0/',
    projection:{radius:8000,origin:ORIGIN,unitsPerMetre:20},courtyards:0,
    heightSource:{credit:'GHS-OBAT Overture',license:'ODbL',source:'https://data.jrc.ec.europa.eu/',
      files:[1,2].map(i=>({url:'https://jeodpp.jrc.ec.europa.eu/'+i,sha256:hash(String(i))}))},
    sha256:hash(bytes),source:{url:'https://download.geofabrik.de/asia/israel-and-palestine.html',
      timestamp:'2026-12-15T21:21:14Z',sha256:'0630a7d4e06b855d91036ec5b9f8e0ff5b7db36a051fa4a74a54895ce3734002'}}
  assert.deepEqual(checkMap(plan,meta,bytes).counts,meta.counts)
  assert.throws(()=>checkMap(plan,meta,Buffer.from('changed')),/SHA-256/)
  assert.throws(()=>checkMap(plan,{...meta,license:''},bytes),/ODbL/)
  assert.throws(()=>checkMap(plan,{...meta,source:{}},bytes),/source PBF/)
  assert.throws(()=>checkMap(plan,{...meta,projection:{}},bytes),/origin/)
  assert.throws(()=>checkMap(plan,{...meta,heightSource:{}},bytes),/height sources/)
  assert.throws(()=>checkMap(plan,{...meta,courtyards:2},bytes),/Courtyard/)
  assert.throws(()=>checkMap({...plan,areas:[{id:3,points:[[1,1],[2,2],[3,3]]}]},meta,bytes),/Zero-area/)
  assert.throws(()=>checkMap({...plan,trees:[]},meta,bytes),/trees count/)
  assert.throws(()=>checkMap({...plan,trees:[[NaN,0]]},meta,bytes),/tree coordinate/)
  plan.roads[0].points[0]=[0,0]
  assert.throws(()=>checkMap(plan,meta,bytes),/extents/)
})

function modelGround(x,z){
  if(x>5000)return -260
  if(x>=525&&x<=975)return -70
  if(x>=1100&&x<=1900)return 50
  if(x===0&&z>=750&&z<=1200)return -100
  if(x===0&&z>=1650&&z<=2200)return -120
  if(x<-2500)return 20
  if(x<-500)return 45
  return 10
}

test('survey stations and two crossing profiles reject reflected, shifted and nonfinite terrain',()=>{
  assert.equal(checkGround(modelGround).sectionMetres.city,760)
  assert.throws(()=>checkGround((x,z)=>modelGround(-x,z)),/Jerusalem Centre/)
  assert.throws(()=>checkGround((x,z)=>modelGround(x,-z)),/north to south/)
  assert.throws(()=>checkGround((x,z)=>modelGround(x,z)+80),/Givat Ram/)
  assert.throws(()=>checkGround((x,z)=>z===0?0:modelGround(x,z)),/Kidron/)
  assert.throws(()=>checkGround((x,z)=>x===8000?NaN:modelGround(x,z)),/surface/)
})

test('terrain credits, packaged size, hash and both source grids are present',()=>{
  const b=Buffer.from('grid'),sha256=hash(b)
  const sourceSHA256=Object.fromEntries([10,30].map(c=>[`Copernicus_DSM_COG_${c}_N31_00_E035_00_DEM.tif`,sha256]))
  const meta={'dem.bin':{bytes:b.length,sha256},sourceSHA256}
  const credits='Copernicus WorldDEM-30 WorldDEM™-90 DLR Airbus https://dataspace.copernicus.eu/'
  assert.equal(checkElevationSource(meta,b,credits).sha256,sha256)
  assert.throws(()=>checkElevationSource(meta,b,''),/source credits/)
  assert.throws(()=>checkElevationSource(meta,Buffer.from('edit'),credits),/SHA-256/)
  assert.throws(()=>checkElevationSource({...meta,sourceSHA256:{}},b,credits),/source tile/)
})

// Synthetic header fragments exercise the frame reader without packaging pixels.
function header(comment){
  const credit=Buffer.from(comment)
  return Buffer.concat([Buffer.from([255,216,255,254,0,credit.length+2]),credit,
    Buffer.from([255,192,0,11,8,8,0,8,0,1,1,17,0,255,218,0,8,1,1,0,0,63,0,7,255,217])])
}
test('imagery must be nested, centred, full resolution, credited and untruncated',()=>{
  const outer={file:'context.jpg',west:31.231,east:39.231,south:27.777,north:35.777,width:2048,height:2048}
  const inner={file:'city.jpg',west:35.131,east:35.331,south:31.677,north:31.877,width:2048,height:2048}
  const credits='NASA Blue Marble and Sentinel https://science.nasa.gov/'
  const read=file=>header(file===outer.file?'NASA Earth Observatory':'Contains modified Copernicus Sentinel data 2026')
  const run=(change={},load=read)=>checkImagery([outer,{...inner,...change}],load,credits)
  assert.ok(run()[1].pixelMetres<11)
  assert.throws(()=>run({file:'../city.jpg'}),/name/)
  assert.throws(()=>run({north:31.778}),/coverage/)
  assert.throws(()=>run({west:35.13}),/centre/)
  assert.throws(()=>run({east:35.431,west:35.031}),/15 m/)
  assert.throws(()=>run({width:4096}),/dimensions/)
  assert.throws(()=>run({},file=>read(file).subarray(0,-1)),/JPEG/)
  assert.throws(()=>run({},()=>header('NASA Earth Observatory')),/source credit/)
})

test('district anchors obey exclusive bounds and dates, with warnings for open sites',()=>{
  const issue={id:'ATLAS-0002',owner:'demo',bounds:[[35.231,31.777,35.24,31.79]],from:'2026-12-01',until:'2027-01-01'}
  const landmark={id:'demo-1',lon:35.231,lat:31.777,clear:12,range:60}
  const district={id:'demo',issue:issue.id,landmarks:[landmark]}
  const run=()=>checkDistricts([{issue,district}],project,modelGround,{buildings:[{points:box(100,100)}],areas:[],roads:[]})
  assert.match(run().warnings[0],/open site/)
  landmark.lon=35.24
  assert.throws(run,/outside ATLAS/)
  landmark.lon=35.231;landmark.lat=31.79
  assert.throws(run,/outside ATLAS/)
  landmark.lat=31.777
  issue.until='2026-12-31'
  assert.throws(run,/December/)
  issue.until='2027-01-01'
  district.landmarks.push({...landmark})
  assert.throws(run,/Duplicate/)
})

test('a landmark can be in its correct district and still miss the intended cultural building',()=>{
  const issue={id:'ATLAS-0004',owner:'hurva',bounds:[[35.23065,31.7737,35.2348,31.77705]],from:'2026-12-01',until:'2027-01-01'}
  const landmark={id:'hurva-synagogue',lon:35.231377,lat:31.775321,clear:16,range:60}
  const district={id:'hurva',issue:issue.id,landmarks:[landmark]}
  const plan={buildings:[{id:45081545,points:box(20,175,100,30)}],areas:[],roads:[]}
  const run=()=>checkDistricts([{issue,district}],project,modelGround,plan)
  assert.equal(run().landmarks[0].offsetMetres,3.55)
  assert.equal(run().landmarks[0].wayGapMetres,0)
  landmark.lon+=.0005
  assert.throws(run,/way 45081545/)
  landmark.lon-=.0005
  plan.buildings[0].points=box(80,175)
  assert.throws(run,/decoded way 45081545/)
})

test('the complete review never silently passes an absent layer',async()=>{
  const report=await inspectSurvey(resolve(import.meta.dirname,'absent-survey-fixture'))
  assert.deepEqual(Object.keys(report.checks),[])
  assert.deepEqual(report.errors.map(e=>e.split(' — ')[0]),
    ['projection','map','elevationSource','terrain','imagery','districts'])
})
