import {profiles,type Relief} from './relief.ts'
import {makeTerrain} from './terrain.ts'
import {decodeDatePlan} from './date-plan.ts'
import type {Period} from './period.ts'
import type {Ground} from './types.ts'

type Connection={saveData?:boolean,effectiveType?:string}
type PeriodKey=Pick<Period,'year'|'style'>
// Keep a small LRU of inputs, never cached mesh results. A delayed or
// missing asset must not stall a seek or prevent offline reconstruction.
export function datePlans(urls:Record<string,string>,limit=8*1024*1024){
  const cache=new Map<number,ArrayBuffer>()
  const loading=new Map<number,{promise:Promise<ArrayBuffer|undefined>,controller:AbortController}>()
  let base:Relief[]|undefined,retained=0,hits=0
  function drop(year:number){
    const item=cache.get(year)
    if(item){retained-=item.byteLength;cache.delete(year)}
  }
  function allowed(){
    const link=(navigator as Navigator&{connection?:Connection}).connection
    return typeof DecompressionStream!=='undefined'&&navigator.onLine!==false&&
      !link?.saveData&&!['slow-2g','2g','3g'].includes(link?.effectiveType??'')
  }
  function fetchYear(year:number,raw:Ground,idle:boolean){
    const item=cache.get(year)
    if(item){cache.delete(year);cache.set(year,item);return Promise.resolve(item)}
    const file=urls['../../.atlas-cache/mobile/date-'+year+'.pack']
    if(!file||!allowed())return
    const existing=loading.get(year)
    if(existing)return existing.promise
    if(idle&&loading.size)return
    // A fast sweep may outlive a download. Keep one active fetch and one
    // previous request, even if the network never answers.
    if(loading.size>=2){
      const [first,prior]=loading.entries().next().value!
      loading.delete(first)
      prior.controller.abort()
    }
    const controller=new AbortController()
    const timer=setTimeout(()=>controller.abort(),4500)
    const promise=fetch(file,{priority:idle?'low':'high',signal:controller.signal}).then(async response=>{
      if(!response.ok||!response.body)return
      const stream=response.body.pipeThrough(new DecompressionStream('gzip'))
      const bytes=await new Response(stream).arrayBuffer()
      if(controller.signal.aborted||bytes.byteLength>limit)return
      base??=profiles(makeTerrain(raw,8000))
      while(cache.size&&retained+bytes.byteLength>limit)drop(cache.keys().next().value!)
      cache.set(year,bytes)
      retained+=bytes.byteLength
      return bytes
    }).catch(()=>undefined).finally(()=>{
      clearTimeout(timer)
      if(loading.get(year)?.controller===controller)loading.delete(year)
    })
    loading.set(year,{promise,controller})
    return promise
  }
  function hint(year:number,raw:Ground){
    if(!cache.has(year))void fetchYear(year,raw,true)
  }
  async function read(period:PeriodKey,raw:Ground){
    const promise=fetchYear(period.year,raw,false)
    if(!promise)return
    let timer:ReturnType<typeof setTimeout>|undefined
    try{
      const deadline=new Promise<undefined>(resolve=>{timer=setTimeout(resolve,85)})
      const bytes=await Promise.race([promise,deadline])
      if(!bytes||!base)return
      const plan=decodeDatePlan(bytes,period.year,period.style,base)
      hits++
      return plan
    }catch{
      drop(period.year)
    }finally{clearTimeout(timer)}
  }
  function suspend(){
    for(const job of loading.values())job.controller.abort()
    loading.clear()
    cache.clear()
    retained=0
    base=undefined
  }
  return {hint,read,suspend,get hits(){return hits},get retained(){return retained}}
}
