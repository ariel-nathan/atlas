import {readFileSync,readdirSync,writeFileSync,renameSync} from 'node:fs'
import {fileOf,recordOf,stamp,current,prepareFolder} from './edition-index.mjs'
import {createSpatial} from '../src/jerusalem/spatial.ts'
import {decodeElevation} from '../src/jerusalem/elevation.ts'
import {reconstruct} from '../src/jerusalem/reconstruction.ts'
import {decodeEdition,encodeEdition} from '../src/jerusalem/edition.ts'

const requested=process.argv.slice(2)
const bytes=readFileSync('public/survey/jerusalem/dem.bin')
const ground=decodeElevation(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
const spatial=await createSpatial(readFileSync('public/engine/geography.wasm'))
let sum=0,baked=0,loaded=0
prepareFolder()
for(const file of readdirSync('src/jerusalem/periods').filter(name=>name.endsWith('.ts'))){
  const owner=file.slice(0,-3)
  const {default:period}=await import('../src/jerusalem/periods/'+file)
  const {year}=period
  if(requested.length&&!requested.includes(String(year))&&!requested.includes(owner))continue
  if(period.id!==owner)throw Error('Owner mismatch '+owner)
  const record=current(year)
  if(record?.owner===owner){loaded++;sum+=record.bytes;continue}
  const hash=stamp(owner)
  const start=performance.now()
  const built=reconstruct(period,ground,spatial)
  const out=encodeEdition(built)
  const decoded=decodeEdition(out.buffer,year)
  if(decoded.snapshot.blocks.length!==built.snapshot.blocks.length)throw Error('Incomplete city '+year)
  if(stamp(owner)!==hash)throw Error('Inputs changed while building '+year+'. Run again.')
  const tmp=fileOf(year)+'.'+process.pid+'.partial'
  writeFileSync(tmp,out)
  renameSync(tmp,fileOf(year))
  writeFileSync(recordOf(year),JSON.stringify({owner,year,hash,bytes:out.byteLength})+'\n')
  baked++;sum+=out.byteLength
  console.log(year,(out.byteLength/1048576).toFixed(1)+' MiB',Math.round(performance.now()-start)+' ms')
}
if(!baked&&!loaded)throw Error('No matching dates')
console.log(baked+' generated, '+loaded+' current, '+(sum/1048576).toFixed(1)+' MiB on disk')
