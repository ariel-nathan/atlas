import type {Job} from './urban.mobile.worker.ts'

export const CITY_BUDGET=64*1024*1024
export const QUEUE_LIMIT=6
export type Tile={job:Job,rank:number,bytes:number,wanted:boolean,sent:boolean}
export function tile(job:Job):Tile{
  return {job,rank:Infinity,bytes:0,wanted:false,sent:false}
}

// Costs are learned the first time a mesh arrives. Keep them when that
// mesh leaves. A fixed camera must not keep rebuilding an evicted tile.
// Reserve a typical cost up front, so a wide view won't commission
// hundreds of distant meshes before learning that the cache is full.
const estimate=[28,390,3400,1200].map(kib=>kib*1024)
export function fitTiles(ranked:Tile[],budget=CITY_BUDGET){
  for(const t of ranked){
    const cost=t.bytes||estimate[t.job.level]
    t.wanted=cost<=budget
    if(t.wanted)budget-=cost
  }
}

// Upload only admitted meshes. Use the warm, invisible parts of the cache
// first, and destroy their buffers before allocating the replacements.
export function urbanCache<T extends {destroy:()=>void}>(limit=CITY_BUDGET){
  const live=new Map<Tile,T>()
  let bytes=0,base=0
  function release(t:Tile,p:T){
    live.delete(t)
    bytes-=t.bytes
    if(t.job.level===0)base--
    p.destroy()
  }
  function insert(t:Tile,make:()=>T){
    if(!t.wanted||live.has(t)||t.bytes>limit)return
    if(bytes+t.bytes>limit)for(const [other,p] of live){
      if(!other.wanted)release(other,p)
      if(bytes+t.bytes<=limit)break
    }
    if(bytes+t.bytes>limit)return
    live.set(t,make());bytes+=t.bytes
    if(t.job.level===0)base++
  }
  function clear(){for(const [t,p] of live)release(t,p)}
  return {live,insert,clear,get bytes(){return bytes},get base(){return base}}
}
