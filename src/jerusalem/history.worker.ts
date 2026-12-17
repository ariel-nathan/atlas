import {periods} from './registry'
import {loadElevation} from './elevation'
import {createSpatial} from './spatial'
import {reconstruct,buildGroup,type Group,type Block,type Snapshot} from './reconstruction'

export type Work={year:number,ids?:number[],drop?:boolean}
export type Finished={year:number,scene?:Snapshot,error?:string,detail?:Block[]}
const context=Promise.all([loadElevation(),createSpatial()])
const stored=new Map<number,Group[]>()
const reply=(message:Finished,transfer:Transferable[]=[])=>self.postMessage(message,{transfer})
self.onmessage=async({data:{year,ids,drop}}:{data:Work})=>{
  if(drop){stored.delete(year);return}
  try{
    const [ground,spatial]=await context
    const p=periods.find(p=>p.year===year)
    if(!p)throw Error('Unknown reconstruction '+year)
    if(ids){
      const groups=stored.get(year)
      if(!groups)throw Error('Plan unavailable '+year)
      const detail=ids.map(index=>buildGroup(groups[index],index,1))
      reply({year,detail},detail.flatMap(b=>[b.vertices.buffer,b.indices.buffer]))
      return
    }
    const {snapshot,groups}=reconstruct(p,ground,spatial)
    stored.set(year,groups)
    reply({year,scene:snapshot},[snapshot.grove.items.buffer,snapshot.mask.data.buffer,snapshot.plan.footprints.buffer,
      ...snapshot.land.map(r=>r.values.buffer),...snapshot.blocks.flatMap(b=>[b.vertices.buffer,b.indices.buffer])])
  }catch(e){
    reply({year,error:e instanceof Error?e.message:String(e)})
  }
}
