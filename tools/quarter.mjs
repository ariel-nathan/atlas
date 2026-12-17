// Rebuild after changing settlement geometry, resident logic or the economic model.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {Survey} from '../src/earth/survey.ts'
import {grade} from '../src/amboise/plan.ts'
import {buildAmboise} from '../src/amboise/layout.ts'
import {amboiseScene,siteId,reconstructionSeed,year} from '../src/amboise/history.ts'
import {firstTime,lastTime,archiveStride,archiveName,replay} from '../src/amboise/quarter.ts'
import {encodeDay,decodeDay} from '../src/amboise/codec.ts'
import {Timeline,dayText} from '../src/simulation.ts'

const folder='public/survey/amboise/'
const read=name=>new Int16Array(new Uint8Array(readFileSync(folder+name+'.bin')).buffer)
const plan=buildAmboise(new Survey(read('height'),read('ellipsoid'),grade))
const t=new Timeline(reconstructionSeed,siteId,year,undefined,amboiseScene(plan)).current
mkdirSync(folder+'quarter',{recursive:true})
const opening=t.snapshot()
writeFileSync(folder+'quarter/'+archiveName(firstTime),gzipSync(JSON.stringify(opening)))
for(let at=firstTime+archiveStride*1440;at<=lastTime;at+=archiveStride*1440){
  replay(t,at)
  const snapshot=t.snapshot()
  const data=encodeDay(snapshot,opening)
  const restored=decodeDay(data,opening)
  if(JSON.stringify(restored)!==JSON.stringify(snapshot))throw Error('Round trip failed at '+at)
  const packed=gzipSync(data,{level:6})
  writeFileSync(folder+'quarter/'+archiveName(at),packed)
  console.log(dayText(t.day),t.people.length,t.people.filter(p=>p.speed>.25).length+' walkers',Math.round(packed.length/1024)+' KiB')
}
