import {periods} from './registry'
import {passage} from './story'
import {decodeEdition} from './edition'
import {loadElevation,decodeElevation} from './elevation'
import {createSpatial} from './spatial'
import {reconstruct,buildGroup,type Group,type Block,type Snapshot} from './reconstruction'

export type Work={year:number,ids?:number[],drop?:boolean}
export type Finished={year:number,scene?:Snapshot,error?:string,detail?:Block[]}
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
  const {year,ids,drop}=data
  if(drop){stored.delete(year);return}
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
    if(import.meta.env.DEV&&await cached(year))return
    const [ground,spatial]=await (shared??=resources())
    const {snapshot,groups}=reconstruct(p,ground,spatial)
    stored.set(year,read(groups))
    reply({year,scene:snapshot},[snapshot.grove.items.buffer,snapshot.mask.data.buffer,snapshot.plan.footprints.buffer,
      ...snapshot.land.map(r=>r.values.buffer),...snapshot.blocks.flatMap(b=>[b.vertices.buffer,b.indices.buffer])])
  }catch(e){
    reply({year,error:e instanceof Error?e.message:String(e)})
  }
}
