import {survey} from './transfer'
import {periods} from './registry'
import {datePlans} from './date-plans'
import {treeBuffers} from './grove-layout.ts'
import {passage} from './story'
import {decodeEdition} from './edition'
import {loadElevation,decodeElevation} from './elevation'
import {createSpatial} from './spatial'
import {reconstruct,buildGroup,type Group,type Block,type Snapshot} from './reconstruction'

const plans=datePlans(import.meta.env.PROD?
  import.meta.glob<string>('../../.atlas-cache/mobile/*.pack',{eager:true,query:'?url',import:'default'}):{})

export type Work={year:number,ids?:number[],drop?:boolean,mobile?:boolean,hint?:boolean,suspend?:boolean,modern?:boolean}
export type Finished={year:number,scene?:Snapshot,error?:string,detail?:Block[],accelerated?:number,failedIds?:number[],map?:ArrayBuffer|null}
// The first message is the entire lightweight, cloneable index.
self.postMessage(periods.map(passage))
let terrain:ArrayBuffer|undefined
const resources=()=>Promise.all([terrain?decodeElevation(terrain):loadElevation(),createSpatial()])
let shared:ReturnType<typeof resources>|undefined
const stored=new Map<number,(index:number)=>Group>()
const read=(groups:Group[])=>(i:number)=>groups[i]
async function cached(year:number){
  if(!import.meta.env.DEV||!['127.0.0.1','localhost','[::1]'].includes(location.hostname))return
  try{
    const response=await fetch('/_atlas/dates/'+year+'.bin')
    if(response.status!==200||response.headers.get('Content-Type')!=='application/octet-stream')return
    const buffer=await response.arrayBuffer()
    const {snapshot,group}=decodeEdition(buffer,year)
    stored.set(year,group)
    reply({year,scene:snapshot},[buffer,snapshot.plan.footprints.buffer])
    return true
  }catch{
    // A local development cache is optional, including on a partial rebuild.
    return false
  }
}
const reply=(message:Finished,transfer:Transferable[]=[])=>self.postMessage(message,{transfer})
self.onmessage=async({data}:{data:Work|ArrayBuffer})=>{
  // Reuse the main thread's decoded survey bytes without a second request.
  if(data instanceof ArrayBuffer){
    terrain=data
    return
  }
  const {year,ids,drop,mobile}=data
  if(data.modern){
    try{
      const map=await survey('map')
      reply({year,map},[map])
    }catch(e){reply({year,map:null,error:e instanceof Error?e.message:String(e)})}
    return
  }
  if(drop){stored.delete(year);return}
  if(data.suspend){plans.suspend();return}
  if(data.hint){
    if(shared)plans.hint(year,(await shared)[0])
    return
  }
  try{
    const p=periods.find(p=>p.year===year)
    if(!p)throw Error('Unknown reconstruction '+year)
    if(ids){
      const groups=stored.get(year)
      if(!groups)throw Error('Plan unavailable '+year)
      const detail=ids.map(index=>buildGroup(groups(index),index,1))
      reply({year,detail},detail.flatMap(b=>[b.vertices.buffer,b.indices.buffer]))
      return
    }
    if(!mobile&&import.meta.env.DEV&&await cached(year))return
    const [ground,spatial]=await (shared??=resources())
    const prepared=await plans.read(p,ground)
    let built
    try{built=reconstruct(p,ground,spatial,mobile,prepared)}
    catch(error){
      if(!prepared)throw error
      built=reconstruct(p,ground,spatial,mobile)
    }
    const {snapshot,groups}=built
    stored.set(year,read(groups))
    reply({year,scene:snapshot,accelerated:plans.hits},[...treeBuffers(snapshot.grove,!!mobile),snapshot.mask.data.buffer,snapshot.plan.footprints.buffer,
      ...snapshot.districts?[snapshot.districts.regions.buffer,snapshot.districts.instances.data.buffer,snapshot.districts.instances.offsets.buffer]:[],
      ...snapshot.land.flatMap(r=>r.samples?[r.values.buffer,r.samples.heights.buffer]:[r.values.buffer]),...snapshot.blocks.flatMap(b=>[b.vertices.buffer,b.indices.buffer])])
  }catch(e){
    reply({year,error:e instanceof Error?e.message:String(e),failedIds:ids})
  }
}
