import {mobileUrban} from './urban-mobile'
import {renderRiwaq} from './riwaq'
import {renderApproach} from './approach'
import {canopy} from './canopy'
import {inFrame} from './visibility'
import type {Grove} from './planting'
import {Batch} from '../surface'
import {MeshBuilder} from '../mesh'
import {smooth} from '../math'
import type {Anchor} from './registration'
import type {View} from './projection'
import type {Ground,Point} from './types'
import type {makeTerrain} from './terrain'
import type {Layer,CellInfo,Result,Request,Start} from './urban.worker'
import type {Objects} from './renderer'

type Piece={mesh:Batch,paving:number,bytes:number,ready:number,recent:number}
type Cell=CellInfo&{id:number;y:number;levels:Array<Piece|undefined>;loading:number}
type RenderItem={part:Piece;code:number;casts:boolean}
const sq=(x:number)=>x*x
export function createUrban(device:GPUDevice,bytes:ArrayBuffer|undefined,rings:ReturnType<typeof makeTerrain>,sites:Anchor[],ground:Ground,mobile=false,modernMap?:()=>Promise<ArrayBuffer>){
  if(mobile)return mobileUrban(device,bytes,rings,sites,ground,modernMap)
  if(!bytes)throw Error('Missing city map')
  const worker=new Worker(new URL('./urban.worker.ts',import.meta.url),{type:'module'})
  const gates:Point[]=sites.filter(s=>s.id.includes('gate')).map(s=>[s.x,s.z])
  const heights=rings.map(r=>r.vertices)
  const input:Start={map:bytes,heights,sites:sites.map(({id,x,z,clear,hull,reach})=>({id,x,z,clear,hull,reach})),gates}
  worker.postMessage(input,[bytes,...heights.map(h=>h.buffer)])
  const blocks:Cell[]=[]
  let growth:ReturnType<typeof canopy>|undefined
  const status={trees:0,recorded:0,inView:0,ready:0,total:0,bytes:0,visible:0,queued:0,outstanding:0,error:''}
  const inbox:Result[]=[]
  const showing:RenderItem[]=[]
  const landmarks=sites.map(site=>{
    const m=new MeshBuilder()
    const hall=site.id==='suq-al-qattanin'
    // The reference pins fall inside an inclined hall. Their authored
    // datums are independent of the ground below the passage.
    const y=hall||site.id==='damascus-gate'?site.y:ground(site.x,site.z)
    m.push(site.x,y,site.z).append(site.mesh).pop()
    const wall=site.id==='western-wall'
    if(wall)renderApproach(m)
    if(hall)renderRiwaq(m,site.x,site.z)
    return {mesh:new Batch(device,m.build(),site.name),site,reach:wall?135:hall?145:site.reach,show:false,cast:false}
  })
  worker.onerror=e=>{status.error=e.message;console.error('City worker',e.message)}
  worker.onmessage=({data}:{data:CellInfo[]|Result|Grove})=>{
    if(Array.isArray(data)){
      for(const info of data)blocks.push({...info,id:blocks.length,levels:[],loading:0,y:ground(info.x,info.z)+13})
      status.total=blocks.length
    }else if('items' in data){
      growth=canopy(device,data)
      status.trees=growth.count;status.recorded=growth.observed
    }else{inbox.push(data);status.outstanding--}
  }
  function receive(now:number){
    let budget=3900*1024
    const t=performance.now()
    while(inbox.length&&budget>0){
      const d=inbox.shift()!
      const cell=blocks[d.id]
      cell.loading&=~(1<<d.level)
      const size=d.vertices.byteLength+d.indices.byteLength
      cell.levels[d.level]={mesh:new Batch(device,d,'Buildings '+d.id+' · '+d.level),paving:d.paving,bytes:size,ready:now,recent:now}
      status.bytes+=size;budget-=size
      if(d.level===0)status.ready++
      if(performance.now()-t>1.65)break
    }
    status.queued=inbox.length
  }
  function request(now:number,v:View,background=false){
    const free=80-status.outstanding-inbox.length
    if(free<12)return
    const todo:Array<Request&{rank:number}>=[]
    const [x,,z]=v.target
    for(const c of blocks){
      // Keep building while the globe is visible. Only detailed cells are
      // evictable. The city silhouette always stays resident once uploaded.
      const planar=v.d>11000?Math.hypot(c.x,c.z):Math.hypot(c.x-x,c.z-z)
      for(let j=0;j<(background?1:3);j++){
        const level=j as Layer
        const limit=level===1?920:level===2?330:Infinity
        if(planar>limit){
          const item=c.levels[level]
          if(item&&now-item.recent>2&&planar>limit+460&&status.bytes>185*1024*1024){
            item.mesh.destroy();status.bytes-=item.bytes;c.levels[level]=undefined
          }
        }else if(!c.levels[level]&&!(c.loading&(1<<level))){
          todo.push({id:c.id,level,rank:planar*(1+level*.3)+level*140})
        }
      }
    }
    todo.sort((a,b)=>a.rank-b.rank)
    const list=todo.slice(0,free)
    if(!list.length)return
    for(const e of list)blocks[e.id].loading|=1<<e.level
    worker.postMessage(list);status.outstanding+=list.length
  }
  let frame=0
  function prime(v:View,t:number){
    if(!blocks.length||status.ready>=Math.min(240,blocks.length))return
    receive(t)
    if(status.outstanding<8)request(t,v,true)
  }
  function update(view:View,now:number){
    receive(now)
    if(blocks.length&&(frame++%5===0||status.outstanding<8&&status.ready<blocks.length))request(now,view)
    showing.length=0
    if(view.d>15600)return
    if(growth){growth.update(view);status.inView=growth.visible}
    const [x,y,z]=view.eye,[tx,,tz]=view.target
    const shadowRadius=Math.min(1670,Math.max(75,view.d*1.55))
    for(const item of landmarks){
      const a=item.site
      item.show=inFrame(view,a.x,a.y+16,a.z,Math.max(59,item.reach+19))
      item.cast=Math.hypot(a.x-tx,a.z-tz)<shadowRadius+item.reach+65
    }
    const maxRange=Math.min(15100,Math.max(1850,view.d*2.45))
    for(const c of blocks){
      const far=sq(c.x-x)+sq(c.z-z)
      if(far>sq(maxRange+c.radius))continue
      const casts=sq(c.x-tx)+sq(c.z-tz)<sq(shadowRadius+c.radius+38)
      if(!casts&&!inFrame(view,c.x,c.y,c.z,c.radius+35))continue
      const d=Math.sqrt(far+sq(y-c.y))
      const near=c.levels[2],mid=c.levels[1],base=c.levels[0]
      let hi:Piece|undefined,lo=base
      let k=0
      if(near&&d<245){
        hi=near;lo=mid??base
        k=(1-smooth(162,245,d))*smooth(0,.24,now-hi.ready)
      }else if(mid&&d<739){
        hi=mid
        k=(1-smooth(475,739,d))*smooth(0,.27,now-hi.ready)
      }
      if(!lo){lo=hi;k=0}
      const gate=Math.round(k*255)
      if(hi&&gate>0){
        hi.recent=now
        showing.push({part:hi,code:gate===255?0:gate|256,casts:casts&&gate>127})
      }
      if(lo&&gate<255){
        lo.recent=now;showing.push({part:lo,code:gate,casts:casts&&gate<=127})
      }
    }
    status.visible=showing.length
  }
  const draw:Objects=(p,pipes,shadow)=>{
    p.setPipeline(pipes.block)
    for(const {part,code,casts} of showing){
      if((shadow&&!casts)||!part.paving)continue
      part.mesh.bind(p)
      p.drawIndexed(part.paving,1,0,0,code)
    }
    p.setPipeline(pipes.pavement)
    for(const {part,code,casts} of showing){
      if(shadow&&!casts)continue
      const count=part.mesh.count-part.paving
      if(!count)continue
      part.mesh.bind(p)
      p.drawIndexed(count,1,part.paving,0,code)
    }
    growth?.draw(p,pipes,shadow)
    p.setPipeline(pipes.solid)
    for(const {mesh,show,cast} of landmarks)if(shadow?cast:show){mesh.bind(p);p.drawIndexed(mesh.count)}
  }
  return {update,draw,status,prime,suspend(){},plan:()=>undefined}
}
