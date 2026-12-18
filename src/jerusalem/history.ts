import {whenShown} from './foreground'
import {unpackPlan} from './planindex'
import {Batch} from '../surface'
import {smooth} from '../math'
import {canopy} from './canopy'
import {terrainGround} from './terrain'
import {inFrame} from './visibility'
import {bytes,type Region,type Block,type Snapshot} from './reconstruction'
import {createHouseDraw} from './house-draw'
import {cityQueue,Superseded} from './city-queue.ts'
import type {Finished,Work} from './history.worker'
import type {View} from './projection'
import type {Renderer,Objects} from './renderer'
import type {Scene} from './reader'
import type {Entry} from './story'

type Storage=Pick<Batch,'bind'|'destroy'>
interface Piece {data:Storage;paving:number;size:number;start:number;offset:number;count:number}
type Cell=Region&{simple?:Piece,extra?:Piece,id:number,asked:boolean,ready:number,seen:number,retry?:number}
type Visible={piece:Piece,shadow:boolean,mask:number}
const MB=1048576
async function nextSlice(mobile:boolean){
  await new Promise<void>(resolve=>{
    if(document.hidden){setTimeout(resolve,0);return}
    const id=setTimeout(resolve,70)
    requestAnimationFrame(()=>{clearTimeout(id);resolve()})
  })
  if(mobile)await whenShown()
}

// Preserve each culling sphere and paving range. Share bindings across
// neighboring blocks without requiring any device-specific limits.
function arena(device:GPUDevice,blocks:Block[]){
  let vertices=0,indices=0
  for(const b of blocks){vertices+=b.vertices.byteLength;indices+=b.indices.byteLength}
  const alloc=(size:number,usage:number)=>device.createBuffer({size:Math.max(4,size),usage,mappedAtCreation:true,label:'Dated architecture'})
  const v=alloc(vertices,GPUBufferUsage.VERTEX),i=alloc(indices,GPUBufferUsage.INDEX)
  const vs=new Uint8Array(v.getMappedRange()),is=new Uint32Array(i.getMappedRange())
  let a=0,b=0
  return {
    append(m:Block):Piece{
      const offset=a/24,start=b
      vs.set(new Uint8Array(m.vertices.buffer,m.vertices.byteOffset,m.vertices.byteLength),a)
      is.set(m.indices,b)
      a+=m.vertices.byteLength;b+=m.indices.length
      return {start,offset,count:m.indices.length,paving:m.paving,size:bytes(m),data:this}
    },
    finish(){v.unmap();i.unmap()},
    bind(pass:GPURenderPassEncoder){pass.setVertexBuffer(0,v);pass.setIndexBuffer(i,'uint32')},
    destroy(){v.destroy();i.destroy()}
  }
}

async function graphic(device:GPUDevice,renderer:Renderer,s:Snapshot,ask:(ids:number[])=>void,mobile:boolean,needed:()=>boolean){
  const {year,plan,districts}=s
  const ground=terrainGround(s.land)
  const layer=renderer.layer(s.year,s.land,s.mask)
  const cells:Cell[]=[]
  const groups=new Map<number,Cell>()
  let grove:ReturnType<typeof canopy>|undefined
  let homes:ReturnType<typeof createHouseDraw>|undefined
  const pools:ReturnType<typeof arena>[]=[]
  let time=0,disposed=false,extraBytes=0,baseBytes=0,inboxBytes=0,inFlight=0
  const showing:Visible[]=[]
  const arrive:Block[]=[]
  const landBytes=s.land.reduce((n,t)=>n+t.values.byteLength,0)
  const fixedBytes=landBytes+s.mask.data.byteLength+(mobile?landBytes/2+plan.footprints.byteLength:0)
  const stats={houses:s.houses,trees:s.grove.order?s.grove.order.poses.length/5:s.grove.items.length/8,sites:s.sites,visible:0,
    get bytes(){return fixedBytes+baseBytes+extraBytes+inboxBytes+(homes?.bytes??0)+(grove?.bytes??0)}}
  function upload(m:Block):Piece{
    return {size:bytes(m),paving:m.paving,count:m.indices.length,start:0,offset:0,data:new Batch(device,m,'Jerusalem '+year+' · architecture')}
  }
  function add(area:Region,id:number,simple?:Piece){
    const {x,y,z,r}=area
    const c:Cell={x,y,z,r,id,simple,ready:0,asked:false,seen:0}
    cells.push(c)
    if(id>=0)groups.set(id,c)
  }
  function release(){
    if(disposed)return
    disposed=true
    prune(true)
    for(const pool of pools)pool.destroy()
    pools.length=0
    grove?.dispose();homes?.dispose();layer.dispose()
    groups.clear();cells.length=showing.length=0
  }
  function check(){if(!needed())throw new Superseded()}
  try{
    await nextSlice(mobile)
    check()
    grove=canopy(device,s.grove,mobile)
    if(districts){
      homes=createHouseDraw(device,districts.instances)
      const v=districts.regions
      for(let i=0;i<v.length;i+=4)add({x:v[i],y:v[i+1],z:v[i+2],r:v[i+3]},i/4)
    }
    if(mobile){await nextSlice(mobile);check()}
    let started=performance.now()
    // Bound mapped memory and the time spent copying between yields.
    // Desktop has far more distant house cells and uses multiple arenas.
    const limit=(mobile?24:12)*MB
    for(let from=0;from<s.blocks.length;){
      let to=from,size=0
      while(to<s.blocks.length&&(to===from||size+bytes(s.blocks[to])<=limit))size+=bytes(s.blocks[to++])
      const pool=arena(device,s.blocks.slice(from,to))
      pools.push(pool)
      while(from<to){
        const b=s.blocks[from++]
        const piece=pool.append(b)
        baseBytes+=piece.size
        add(b,b.details,piece)
        if(performance.now()-started>(mobile?2.5:1.7)){
          await nextSlice(mobile)
          check()
          started=performance.now()
        }
      }
      pool.finish()
    }
  }catch(e){release();throw e}
  function consume(detail:Block[]){
    if(disposed)return
    inFlight=Math.max(0,inFlight-detail.length)
    for(const item of detail){
      const cell=groups.get(item.details)
      if(!cell?.asked||cell.extra)continue
      arrive.push(item)
      inboxBytes+=bytes(item)
    }
  }
  function failed(ids:number[]){
    inFlight=Math.max(0,inFlight-ids.length)
    // Keep the base geometry, release the request slot and back off.
    for(const id of ids){
      const c=groups.get(id)
      if(c){c.asked=false;c.retry=time+5}
    }
  }
  function prune(all=false){
    if(all){
      arrive.length=0
      inboxBytes=0
      if(mobile)grove?.suspend()
    }
    for(const c of groups.values()){
      if(all)c.asked=false
      if(!c.extra||!all&&time-c.seen<(mobile?.65:4))continue
      extraBytes-=c.extra.size
      c.extra.data.destroy()
      c.extra=undefined
      c.asked=false
    }
  }
  const near:{id:number,d:number}[]=[]
  let lastPrune=0
  function update(v:View,now:number){
    if(now-time>5)prune(true)
    time=now
    showing.length=0
    let budget=mobile?1_300_000:3_200_000
    while(arrive.length&&budget>0){
      const item=arrive.shift()!
      const cell=groups.get(item.details)!
      inboxBytes-=bytes(item)
      if(cell.extra||!cell.asked)continue
      cell.extra=upload(item)
      extraBytes+=cell.extra.size
      cell.ready=now;cell.seen=now
      budget-=cell.extra.size
    }
    grove!.update(v)
    homes?.begin()
    if(v.d>15600){homes?.commit();return}
    near.length=0
    const [ex,ey,ez]=v.eye,[x,,z]=v.target
    const radius=Math.max(125,Math.min(v.d*1.59,1770))
    const distance=Math.max(2300,Math.min(v.d*2.65,15600))
    for(const c of cells){
      const d2=(ex-c.x)**2+(ey-c.y)**2+(ez-c.z)**2
      if(d2>(distance+c.r)**2)continue
      const shadow=(x-c.x)**2+(z-c.z)**2<(radius+c.r)**2
      if(!shadow&&!inFrame(v,c.x,c.y,c.z,c.r))continue
      if(!c.simple){
        if(c.extra&&d2<330**2){
          c.seen=now;showing.push({piece:c.extra,shadow,mask:0})
        }else{
          homes!.add(c.id,shadow,d2)
          if(!c.asked&&(!c.retry||time>=c.retry)&&d2<290**2&&v.d<560)near.push({id:c.id,d:d2})
        }
        continue
      }
      if(c.id>=0&&d2<570**2&&!c.asked&&(!c.retry||time>=c.retry)&&near.length<6)near.push({id:c.id,d:d2})
      if(c.extra&&d2<485**2){
        c.seen=now
        const fade=Math.round(255*(1-smooth(328,485,Math.sqrt(d2)))*smooth(0,.25,now-c.ready))
        if(fade>0)showing.push({piece:c.extra,shadow:shadow&&fade>127,mask:fade===255?0:256|fade})
        if(fade<255)showing.push({piece:c.simple,shadow:shadow&&fade<=127,mask:fade})
      }else showing.push({piece:c.simple,shadow,mask:0})
    }
    homes?.commit()
    if(mobile&&now-lastPrune>.4){lastPrune=now;prune()}
    if(near.length&&(!mobile||inFlight<2&&arrive.length<2&&extraBytes<13*MB)){
      const ids=mobile?near.sort((a,b)=>a.d-b.d).slice(0,2-inFlight).map(h=>h.id):near.map(h=>h.id)
      for(const id of ids)groups.get(id)!.asked=true
      inFlight+=ids.length
      ask(ids)
    }
    if(!mobile&&stats.bytes>90*MB)prune()
    stats.visible=showing.length
  }
  const draw:Objects=(pass,pipes,depth)=>{
    let bound:Storage|undefined
    function bind(data:Storage){if(data!==bound){data.bind(pass);bound=data}}
    pass.setPipeline(pipes.block)
    for(const {piece,shadow,mask} of showing){
      if((depth&&!shadow)||!piece.paving)continue
      bind(piece.data)
      pass.drawIndexed(piece.paving,1,piece.start,piece.offset,mask)
    }
    if(!depth){
      pass.setPipeline(pipes.pavement)
      for(const {piece,mask} of showing){
        const count=piece.count-piece.paving
        if(!count)continue
        bind(piece.data)
        pass.drawIndexed(count,1,piece.start+piece.paving,piece.offset,mask)
      }
    }
    homes?.draw(pass,pipes,depth)
    grove!.draw(pass,pipes,depth)
  }
  let decoded:ReturnType<typeof unpackPlan>|undefined
  const scene:Scene={layer,draw,ground,get plan(){return decoded??=unpackPlan(plan)},update,stats,dispose(){
    decoded=undefined
    release()
  }}
  return {scene,consume,prune,failed}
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

/** Bound the work crossing into the worker, not just the number of
 * finished scenes in the cache. A stale result never starts a GPU upload. */
export function historyWorker(worker:Worker,device:GPUDevice,renderer:Renderer,mobile=false){
  const scenes=new Map<number,Awaited<ReturnType<typeof graphic>>>()
  function request(work:Work){worker.postMessage(work)}
  const queue=cityQueue<Scene>(year=>{
    request({year,mobile})
  })
  let workerError:Error|undefined,accelerated=0
  // The city worker deduplicates concurrent requests. Decode its optional
  // street data in this already-running worker, away from the gesture.
  let mapRequest:((data:ArrayBuffer|Error)=>void)|undefined
  function modernMap(){
    if(workerError)return Promise.reject<ArrayBuffer>(workerError)
    return new Promise<ArrayBuffer>((resolve,reject)=>{
      mapRequest=data=>{
        mapRequest=undefined
        if(data instanceof Error)reject(data)
        else resolve(data)
      }
      request({year:2026,modern:true})
    })
  }
  function hint(year:number){
    if(mobile&&!workerError&&!scenes.has(year))request({year,hint:true})
  }
  function suspend(){
    if(mobile&&!workerError)request({year:0,suspend:true})
  }
  function load(entry:Entry){
    if(workerError)return Promise.reject(workerError)
    return queue.load(entry.year)
  }
  worker.onerror=e=>{
    workerError=new Error(e.message||'Reconstruction worker stopped')
    queue.fail(workerError)
    mapRequest?.(workerError)
    console.error('Reconstruction worker',e.message)
  }
  worker.onmessage=async({data}:{data:Finished})=>{
    const {year,scene,detail,error}=data
    if(data.map!==undefined){mapRequest?.(data.map??new Error(error));return}
    if(error){
      if(!scenes.has(year))queue.finish(year,new Error(error))
      else {
        scenes.get(year)?.failed(data.failedIds??[])
        console.error('Detail unavailable',year,error)
      }
      return
    }
    if(detail){scenes.get(year)?.consume(detail);return}
    if(!scene)return
    accelerated=data.accelerated??0
    try{
      if(mobile)await whenShown()
      const needed=()=>queue.active(year)
      if(!needed())throw new Superseded()
      const item=await graphic(device,renderer,scene,ids=>request({year,ids}),mobile,needed)
      scenes.set(year,item)
      const dispose=item.scene.dispose
      item.scene.dispose=()=>{dispose?.();scenes.delete(year);request({year,drop:true})}
      queue.finish(year,item.scene)
    }catch(e){
      request({year,drop:true})
      queue.finish(year,e instanceof Error?e:new Error(String(e)))
    }
  }
  function trim(visible:Scene[]){
    for(const entry of scenes.values())if(!visible.includes(entry.scene))entry.prune(true)
  }
  return {load,trim,hint,suspend,modernMap,get accelerated(){return accelerated},focus:queue.focus,counts:queue.counts,get queued(){return queue.queued}}
}
