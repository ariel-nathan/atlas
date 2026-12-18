// These optional, content-addressed assets accelerate mobile seeks. Vite
// fingerprints each file and includes its URL in the history worker only.
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,readdirSync,renameSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {footprints,locateAnchors} from '../src/jerusalem/anchor-index.ts'
import {modern} from '../src/jerusalem/modern.ts'
import {mark} from '../src/jerusalem/registration.ts'
import {modernCover} from '../src/jerusalem/cover.ts'
import {decodePlan} from '../src/jerusalem/map.ts'
import {stamp} from './edition-index.mjs'
import {createSpatial} from '../src/jerusalem/spatial.ts'
import {decodeElevation} from '../src/jerusalem/elevation.ts'
import {reconstruct} from '../src/jerusalem/reconstruction.ts'
import {encodeDatePlan,decodeDatePlan} from '../src/jerusalem/date-plan.ts'
import {replant} from '../src/jerusalem/planting.ts'
import {makeTerrain,terrainGround} from '../src/jerusalem/terrain.ts'
import {profiles} from '../src/jerusalem/relief.ts'
import {packHouses} from '../src/jerusalem/house-instances.ts'

// The modern geometry is still streamed only for 2026. The historic
// reader needs just the color mask and survey registration at launch.
function overview(){
  const dem=readFileSync('public/survey/jerusalem/dem.bin')
  const floor=decodeElevation(dem.buffer.slice(dem.byteOffset,dem.byteOffset+dem.length))
  const map=readFileSync('public/survey/jerusalem/map.bin')
  const cover=modernCover(decodePlan(map.buffer.slice(map.byteOffset,map.byteOffset+map.length)),1024)
  const records=footprints(mark(modern,floor,false))
  const output=gzipSync(Buffer.concat([cover.data,Buffer.from(JSON.stringify(records))]),{level:7})
  const buffer=gunzipSync(output)
  const restored=locateAnchors(modern,JSON.parse(buffer.subarray(cover.data.length).toString()))
  assert.deepEqual(footprints(restored),records)
  assert.ok(buffer.subarray(0,cover.data.length).equals(cover.data))
  mkdirSync('.atlas-cache/overview',{recursive:true})
  writeFileSync('.atlas-cache/overview/city.pack',output)
  console.log('Mobile overview:',output.length,'bytes')
}
overview()

const dir='.atlas-cache/mobile'
mkdirSync(dir,{recursive:true})
const inputs=createHash('sha256').update(readFileSync(new URL(import.meta.url))).update(readFileSync('src/jerusalem/date-plan.ts'))
  .update(readFileSync('src/jerusalem/house-recipes.ts')).digest('hex')
function digest(buf){return createHash('sha256').update(buf).digest('hex')}
function ready(file,version){
  try{
    const [prior,hash]=readFileSync(file+'.stamp','utf8').split(' ')
    if(version!==prior)return 0
    const data=readFileSync(file)
    return digest(data)===hash?data.length:0
  }catch{return 0}
}

let spatial,ground,base,generated=0,total=0,cached=0
for(const file of readdirSync('src/jerusalem/periods').filter(f=>f.endsWith('.ts'))){
  const {default:period}=await import('../src/jerusalem/periods/'+file)
  const {year,id}=period
  assert.equal(id+'.ts',file)
  const version=inputs+stamp(id)
  const path=dir+'/date-'+year+'.pack'
  const size=ready(path,version)
  if(size){cached++;total+=size;continue}
  if(!spatial){
    const dem=readFileSync('public/survey/jerusalem/dem.bin')
    ground=decodeElevation(dem.buffer.slice(dem.byteOffset,dem.byteOffset+dem.length))
    base=profiles(makeTerrain(ground,8000))
    spatial=await createSpatial(readFileSync('public/engine/geography.wasm'))
  }
  const record={plants:[],sites:[]}
  const {snapshot,groups}=reconstruct(period,ground,spatial,true,undefined,record)
  const bytes=encodeDatePlan(year,base,{groups,land:snapshot.land,plants:Uint32Array.from(record.plants),sites:record.sites})
  const gzip=gzipSync(bytes,{level:7})
  const raw=gunzipSync(gzip)
  const verified=decodeDatePlan(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),year,period.style,base)
  const compare=(a,b,label)=>assert.ok(Buffer.from(a.buffer,a.byteOffset,a.byteLength)
    .equals(Buffer.from(b.buffer,b.byteOffset,b.byteLength)),label+' mismatch in '+year)
  for(const [i,r] of verified.land.entries())compare(r.values,snapshot.land[i].values,'Terrain')
  assert.deepEqual(verified.sites,record.sites)
  const houses=packHouses(verified.groups)
  compare(houses.data,snapshot.districts.instances.data,'Houses')
  compare(houses.offsets,snapshot.districts.instances.offsets,'Districts')
  compare(replant(verified.plants,terrainGround(verified.land)).items,snapshot.grove.items,'Planting')
  assert.equal(version,inputs+stamp(id),'Inputs changed during build')
  const tmp=path+'.'+process.pid+'.partial'
  writeFileSync(tmp,gzip)
  renameSync(tmp,path)
  writeFileSync(path+'.stamp',version+' '+digest(gzip))
  total+=gzip.length
  generated++
}
console.log('Mobile plans:',generated,'generated,',cached,'current,',(total/1e6).toFixed(2)+' MB across all dates')
