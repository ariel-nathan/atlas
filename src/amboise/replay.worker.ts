import {decodeDay} from './codec.ts'
import {Timeline,type Snapshot} from '../simulation.ts'
import {readSurvey,surveyPath} from '../earth/survey.ts'
import {buildAmboise} from './layout.ts'
import {amboiseScene,siteId,year,reconstructionSeed} from './history.ts'
import {grade} from './plan.ts'
import {anchor,archiveName,firstTime,instant,replay} from './quarter.ts'

const scene=readSurvey(grade).then(s=>amboiseScene(buildAmboise(s)))
const recent=new Map<number,Snapshot>()
function remember(key:number,save:Snapshot){
  recent.delete(key)
  recent.set(key,save)
  while(recent.size>8)recent.delete(recent.keys().next().value!)
}
async function read(start:number){
  const res=await fetch(surveyPath+'quarter/'+archiveName(start))
  if(!res.ok||!res.body)throw Error('Could not read the requested checkpoint')
  return new Response(res.body.pipeThrough(new DecompressionStream('gzip')))
}
function validate(data:Snapshot,start:number){
  if(data.year!==year||data.siteId!==siteId||data.seed!==reconstructionSeed||
      data.day*1440+data.minutes!==start)throw Error('Mismatched quarter data')
  return data
}
const opening=read(firstTime).then(res=>res.json()).then(s=>validate(s,firstTime))
const loading=new Map<number,Promise<Snapshot>>()
async function load(start:number){
  if(start===firstTime)return opening
  const pending=loading.get(start)
  if(pending)return pending
  const task=Promise.all([read(start).then(res=>res.arrayBuffer()),opening]).then(([data,initial])=>{
    const snapshot=validate(decodeDay(new Uint8Array(data),initial),start)
    remember(start,snapshot)
    return snapshot
  })
  loading.set(start,task)
  try{return await task}finally{loading.delete(start)}
}
let token=0
onmessage=async({data}:{data:{minute:number;id:number}})=>{
  const {minute,id}=data
  token=id
  try{
    const start=anchor(minute)
    let best=start
    for(const tick of recent.keys())if(tick>best&&tick<=minute)best=tick
    const save=recent.get(best)??await load(best)
    if(id!==token)return
    if(minute===best){
      postMessage({id,minute,snapshot:save})
      return
    }
    const region=await scene
    if(id!==token)return
    const t=new Timeline(reconstructionSeed,siteId,year,save,region).current
    // Cache half-day boundaries. These are multiples of the fixed 90 min
    // replay step, so seeking in any order uses the same decision sequence.
    while(minute-instant(t)>=720){
      replay(t,instant(t)+720)
      remember(instant(t),t.snapshot())
      await new Promise(r=>setTimeout(r,0))
      if(id!==token)return
    }
    replay(t,minute)
    postMessage({id,minute,snapshot:t.snapshot()})
  }catch(e){postMessage({id,message:String(e)})}
}
