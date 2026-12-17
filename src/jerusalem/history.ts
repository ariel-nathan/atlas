import {unpackPlan} from './planindex'
import {Batch} from '../surface'
import {smooth} from '../math'
import {canopy} from './canopy'
import {terrainGround} from './terrain'
import {inFrame} from './visibility'
import {bytes,type Region,type Block,type Snapshot} from './reconstruction'
import type {Finished,Work} from './history.worker'
import type {View} from './projection'
import type {Renderer,Objects} from './renderer'
import type {Scene} from './reader'
import type {Entry} from './story'

interface Piece {data:Batch;paving:number;size:number}
type Cell=Region&{simple:Piece,extra?:Piece,id:number,asked:boolean,ready:number,seen:number}
type Visible={piece:Piece,shadow:boolean,mask:number}
// Yield after a short upload slice. Large twentieth-century plans can
// contain over 1,000 GPU buffers. Keep the old date drawing until the
// entire requested view is ready, including when a tab is in the background.
function nextSlice(){
  return new Promise<void>(resolve=>{
    if(document.hidden){setTimeout(resolve,0);return}
    const id=setTimeout(resolve,70)
    requestAnimationFrame(()=>{clearTimeout(id);resolve()})
  })
}
async function graphic(device:GPUDevice,renderer:Renderer,s:Snapshot,ask:(ids:number[])=>void){
  const {year,plan}=s
  const ground=terrainGround(s.land)
  const layer=renderer.layer(s.year,s.land,s.mask)
  await nextSlice()
  const grove=canopy(device,s.grove)
  let time=0
  const stats={houses:s.houses,trees:grove.count,sites:s.sites,visible:0,bytes:s.land.reduce((n,t)=>n+t.values.byteLength,0)+s.mask.data.byteLength}
  function upload(m:Block):Piece{
    const size=bytes(m)
    stats.bytes+=size
    return {size,paving:m.paving,data:new Batch(device,m,'Jerusalem '+year+' · architecture')}
  }
  const cells:Cell[]=[]
  let started=performance.now()
  for(const b of s.blocks){
    const {x,y,z,r,details}=b
    cells.push({x,y,z,r,id:details,simple:upload(b),ready:0,asked:false,seen:0})
    if(performance.now()-started>1.7){
      await nextSlice()
      started=performance.now()
    }
  }
  const groups=new Map(cells.filter(c=>c.id>=0).map(c=>[c.id,c]))
  const showing:Visible[]=[]
  const arrive:Block[]=[]
  function consume(detail:Block[]){arrive.push(...detail)}
  function prune(all=false){
    if(all){
      for(const item of arrive)groups.get(item.details)!.asked=false
      arrive.length=0
    }
    for(const c of groups.values()){
      if(!c.extra||!all&&time-c.seen<4)continue
      stats.bytes-=c.extra.size
      c.extra.data.destroy()
      c.extra=undefined
      c.asked=false
    }
  }
  function update(v:View,now:number){
    if(now-time>5)prune(true)
    time=now
    showing.length=0
    let budget=3200000
    while(arrive.length&&budget>0){
      const item=arrive.shift()!
      const cell=groups.get(item.details)!
      cell.extra=upload(item)
      cell.ready=now;cell.seen=now
      budget-=cell.extra.size
    }
    grove.update(v)
    if(v.d>15600)return
    const queue:number[]=[]
    const [ex,ey,ez]=v.eye,[x,,z]=v.target
    const radius=Math.max(125,Math.min(v.d*1.59,1770))
    const distance=Math.max(2300,Math.min(v.d*2.65,15600))
    for(const c of cells){
      const d2=(ex-c.x)**2+(ey-c.y)**2+(ez-c.z)**2
      if(d2>(distance+c.r)**2)continue
      if(c.id>=0&&d2<570**2&&!c.asked&&queue.length<6){
        queue.push(c.id)
        c.asked=true
      }
      const shadow=(x-c.x)**2+(z-c.z)**2<(radius+c.r+36)**2
      if(!shadow&&!inFrame(v,c.x,c.y,c.z,c.r))continue
      if(c.extra&&d2<485**2){
        c.seen=now
        const fade=Math.round(255*(1-smooth(328,485,Math.sqrt(d2)))*smooth(0,.25,now-c.ready))
        if(fade>0)showing.push({piece:c.extra,shadow:shadow&&fade>127,mask:fade===255?0:256|fade})
        if(fade<255)showing.push({piece:c.simple,shadow:shadow&&fade<=127,mask:fade})
      }else showing.push({piece:c.simple,shadow,mask:0})
    }
    if(queue.length)ask(queue)
    if(stats.bytes>90*1024*1024)prune()
    stats.visible=showing.length
  }
  const draw:Objects=(pass,pipes,depth)=>{
    pass.setPipeline(pipes.block)
    for(const {piece,shadow,mask} of showing){
      if((depth&&!shadow)||!piece.paving)continue
      piece.data.bind(pass)
      pass.drawIndexed(piece.paving,1,0,0,mask)
    }
    // Horizontal paths never contribute to the shadow map.
    if(!depth){
      pass.setPipeline(pipes.pavement)
      for(const {piece,mask} of showing){
        const count=piece.data.count-piece.paving
        if(!count)continue
        piece.data.bind(pass)
        pass.drawIndexed(count,1,piece.paving,0,mask)
      }
    }
    grove.draw(pass,pipes,depth)
  }
  // Keep one immutable plan per loaded scene once its local map has been
  // opened. Repeated opens can reuse both the arrays and their spatial index.
  let decoded:ReturnType<typeof unpackPlan>|undefined
  const scene:Scene={layer,draw,ground,get plan(){return decoded??=unpackPlan(plan)},update,stats,dispose(){
    decoded=undefined
    prune(true)
    cells.forEach(c=>c.simple.data.destroy())
    grove.dispose();layer.dispose()
  }}
  return {scene,consume,prune}
}

/** Start authors' modules alongside the initial survey fetch. Only the
 * worker imports the historical models. UI entries are plain data. */
export function openLibrary(){
  const worker=new Worker(new URL('./history.worker.ts',import.meta.url),{type:'module'})
  return new Promise<{worker:Worker,entries:Entry[]}>((resolve,reject)=>{
    worker.onerror=e=>{worker.terminate();reject(new Error(e.message||'Unable to open the historical library'))}
    worker.onmessage=({data:entries}:{data:Entry[]})=>{
      worker.onmessage=null
      resolve({worker,entries})
    }
  })
}

/** One deterministic WASM context per worker. Geometry requests contain
 * only the requested year or a small list of visible cells. */
export function historyWorker(worker:Worker,device:GPUDevice,renderer:Renderer){
  const scenes=new Map<number,Awaited<ReturnType<typeof graphic>>>()
  const pending=new Map<number,{resolve:(s:Scene)=>void,reject:(e:Error)=>void}>()
  function request(work:Work){worker.postMessage(work)}
  function load(entry:Entry){
    const year=entry.year
    return new Promise<Scene>((resolve,reject)=>{
      pending.set(year,{resolve,reject})
      request({year})
    })
  }
  worker.onerror=e=>{
    for(const req of pending.values())req.reject(new Error(e.message))
    pending.clear()
    console.error('Reconstruction worker',e.message)
  }
  worker.onmessage=async({data}:{data:Finished})=>{
    const {year,scene,detail,error}=data
    const req=pending.get(year)
    if(error){
      if(req)req.reject(new Error(error))
      else console.error('Detail unavailable',year,error)
      pending.delete(year)
      return
    }
    if(detail){scenes.get(year)?.consume(detail);return}
    if(!req||!scene)return
    try{
      const item=await graphic(device,renderer,scene,ids=>request({year,ids}))
      scenes.set(year,item)
      const dispose=item.scene.dispose
      item.scene.dispose=()=>{dispose?.();scenes.delete(year);request({year,drop:true})}
      req.resolve(item.scene)
    }catch(e){req.reject(e instanceof Error?e:new Error(String(e)))}
    pending.delete(year)
  }
  function trim(visible:Scene[]){
    for(const entry of scenes.values())if(!visible.includes(entry.scene))entry.prune(true)
  }
  return {load,trim}
}
