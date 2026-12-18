import {Batch} from '../surface'
import {smooth} from '../math'
import {canopy} from './canopy'
import {survey} from './transfer'
import {inFrame} from './visibility'
import {QUEUE_LIMIT,fitTiles,tile,urbanCache,type Tile} from './urban-budget'
import type {Anchor} from './registration'
import type {View} from './projection'
import type {Ground,Point} from './types'
import type {makeTerrain} from './terrain'
import type {Grove} from './planting'
import type {CellInfo} from './urban-tiles'
import type {Job,Answer,MobileStart} from './urban.mobile.worker'
import type {Objects} from './renderer'

type Piece={mesh:Batch,paving:number,ready:number,destroy:()=>void}
type Cell=CellInfo&{y:number,levels:Tile[],distance:number,show:boolean,cast:boolean}
type Draw={part:Piece,mask:number,show:boolean,cast:boolean}

// No urban worker or city GPU buffers are needed until 2026 is on screen.
// A tiny elevation profile keeps later activation independent of full
// terrain arrays which the main renderer can discard after its upload.
function inputFor(map:ArrayBuffer,rings:ReturnType<typeof makeTerrain>,sites:Anchor[],ground:Ground):MobileStart{
  const heights=rings.filter(r=>r.inner<=8000).map(({vertices:v})=>{
    const values=new Float32Array(v.length/4)
    for(let j=0;j<v.length;j+=8)values[j/4]=v[j+1]
    return values
  })
  return {map,heights,first:[],
    gates:sites.filter(s=>s.id.includes('gate')).map(s=>[s.x,s.z] as Point),
    sites:sites.map(({id,x,z,clear,hull,reach})=>({id,x,z,clear,hull,reach})),
    anchors:sites.map(({id,x,y,z})=>({id,x,z,y:id==='suq-al-qattanin'||id==='damascus-gate'?y:ground(x,z)}))}
}

export function mobileUrban(device:GPUDevice,bytes:ArrayBuffer|undefined,rings:ReturnType<typeof makeTerrain>,sites:Anchor[],ground:Ground,modernMap=()=>survey('map')){
  let initial:MobileStart|undefined=inputFor(bytes??new ArrayBuffer(0),rings,sites,ground)
  const landmarks:Cell[]=sites.map((s,id)=>({
    x:s.x,y:s.y+16,z:s.z,radius:s.id==='western-wall'?135:s.id==='suq-al-qattanin'?145:s.reach,
    levels:[tile({id,level:3})],distance:0,show:false,cast:false
  }))
  const blocks:Cell[]=[]
  const cache=urbanCache<Piece>()
  const inbox:Answer[]=[]
  const ranked:Tile[]=[],visible:Cell[]=[],showing:Draw[]=[]
  const status={trees:0,recorded:0,inView:0,ready:0,total:0,bytes:0,visible:0,queued:0,outstanding:0,error:''}
  let worker:Worker|undefined,grove:Grove|undefined,growth:ReturnType<typeof canopy>|undefined
  let active=false,previous:View|undefined,dirty=true,animateUntil=0
  let fetching:Promise<void>|undefined
  function ensure(){
    if(bytes)return
    return fetching??=modernMap().then(map=>{
      bytes=map
      initial!.map=map
    }).finally(()=>{fetching=undefined})
  }
  function plan(){return bytes}
  function find(data:Job){
    return data.level===3?landmarks[data.id].levels[0]:blocks[data.id].levels[data.level]
  }
  function start(){
    const input=initial!
    initial=undefined
    worker=new Worker(new URL('./urban.mobile.worker.ts',import.meta.url),{type:'module'})
    worker.onerror=e=>{status.error=e.message;console.error('City worker',e.message)}
    worker.onmessage=({data}:{data:CellInfo[]|Answer|Grove})=>{
      if(Array.isArray(data)){
        for(const info of data){
          const id=blocks.length
          blocks.push({...info,y:ground(info.x,info.z)+13,distance:0,show:false,cast:false,
            levels:([0,1,2] as const).map(level=>tile({id,level}))})
        }
        status.total=blocks.length
        previous=undefined
      }else if('items' in data)grove=data
      else{
        status.outstanding--
        const t=find(data)
        t.bytes=data.vertices.byteLength+data.indices.byteLength
        if(active)dirty=true
        if(active&&t.wanted)inbox.push(data)
        else t.sent=false
        status.queued=inbox.length
      }
    }
    for(const t of ranked.slice(0,2)){
      input.first.push(t.job.id)
      t.sent=true;status.outstanding++
    }
    // Keep the original 4.5 MB binary for the on-demand locator instead
    // of keeping a second permanent copy as hundreds of thousands of arrays.
    worker.postMessage(input,input.heights.map(h=>h.buffer))
  }
  function request(){
    const free=QUEUE_LIMIT-status.outstanding-inbox.length
    if(free<=0||status.error)return
    const jobs:Job[]=[]
    for(const t of ranked){
      if(!t.wanted||t.sent||cache.live.has(t))continue
      jobs.push(t.job);t.sent=true
      if(jobs.length>=free)break
    }
    if(!jobs.length)return
    status.outstanding+=jobs.length
    worker!.postMessage(jobs)
  }
  function receive(now:number){
    const slice=1350*1024
    let allowance=slice
    const start=performance.now()
    while(inbox.length&&allowance>0){
      const d=inbox[0],t=find(d)
      if(t.wanted&&t.bytes>allowance&&allowance<slice)break
      inbox.shift();t.sent=false
      if(!t.wanted)continue
      cache.insert(t,()=>{
        const mesh=new Batch(device,d,'City '+d.id+' · '+d.level)
        return {mesh,paving:d.paving,ready:now,destroy:()=>mesh.destroy()}
      })
      allowance-=t.bytes
      if(performance.now()-start>.95)break
    }
    status.ready=cache.base;status.bytes=cache.bytes;status.queued=inbox.length
  }

  function select(v:View){
    previous=v
    for(const t of ranked)t.wanted=false
    ranked.length=visible.length=0
    function include(t:Tile,rank:number){
      t.rank=rank
      ranked.push(t)
    }
    const [x,y,z]=v.eye,[tx,,tz]=v.target
    const radius=v.d<4900?Math.min(1300,Math.max(80,v.d*1.2)):0
    const span=Math.min(3220,Math.max(1700,1.75*v.d))
    // Use the eye at street scale and the target for a city overview.
    const f=smooth(240,1450,v.d),u=x+(tx-x)*f,w=z+(tz-z)*f
    for(const c of landmarks){
      const center=Math.hypot(c.x-tx,c.z-tz)
      c.distance=Math.hypot(x-c.x,y-c.y,z-c.z)
      if(c.distance>=5700)continue
      c.show=inFrame(v,c.x,c.y,c.z,Math.max(59,c.radius+19))
      c.cast=radius>0&&center<radius+c.radius+65
      if(!c.show&&!c.cast)continue
      visible.push(c)
      include(c.levels[0],Math.max(0,center-c.radius)*.74+(c.show?0:410))
    }
    for(const c of blocks){
      const dx=c.x-u,dz=c.z-w,r=span+c.radius
      if(dx*dx+dz*dz>r*r)continue
      const d=c.distance=Math.hypot(x-c.x,y-c.y,z-c.z)
      if(d>=5700)continue
      c.show=inFrame(v,c.x,c.y,c.z,c.radius+35)
      c.cast=radius>0&&(c.x-tx)**2+(c.z-tz)**2<(radius+c.radius+38)**2
      if(!c.show&&!c.cast)continue
      visible.push(c)
      const flat=Math.sqrt(dx*dx+dz*dz)
      include(c.levels[0],flat+(c.show?0:460))
      if(!c.show)continue
      if(d<490)include(c.levels[1],d*1.28+175)
      if(d<190)include(c.levels[2],d*1.6+245)
    }
    ranked.sort((a,b)=>a.rank-b.rank)
    dirty=true
  }
  function suspend(){
    if(!active)return
    active=false;previous=undefined
    for(const t of ranked)t.wanted=false
    for(const data of inbox)find(data).sent=false
    showing.length=inbox.length=visible.length=ranked.length=0
    cache.clear()
    growth?.suspend()
    status.bytes=status.ready=status.queued=status.inView=status.visible=0
  }
  function update(v:View,now:number){
    if(v.d>=8750){suspend();return}
    active=true
    const p=previous
    if(!p||p.aspect!==v.aspect||Math.abs(p.yaw-v.yaw)>.018||Math.abs(p.pitch-v.pitch)>.018||
      Math.abs(p.d-v.d)>v.d*.018||Math.hypot(p.target[0]-v.target[0],p.target[2]-v.target[2])>Math.max(1,v.d*.02))select(v)
    if(dirty||inbox.length){
      if(!ranked.length&&v.d>5700)cache.clear()
      fitTiles(ranked);dirty=false
      if(!worker)start()
      receive(now)
      request()
      animateUntil=now+.27
    }
    if(grove){
      growth=canopy(device,grove,true);grove=undefined
      status.trees=growth.count;status.recorded=growth.observed
    }
    if(growth){growth.update(v);status.inView=growth.visible}
    // The GPU keeps drawing the settled view. Only rebuild the submission
    // list while moving, receiving requested geometry or cross-fading it.
    if(!animateUntil)return
    // A dropped frame may skip the end of a fade. Always submit one
    // settled list before reusing it, even after returning from background.
    if(now>=animateUntil)animateUntil=0
    showing.length=0
    for(const {levels,distance:d,show,cast} of visible){
      const base=cache.live.get(levels[0])
      if(!base)continue
      // Fade into the survey at the distance where the modern terrain
      // reaches full satellite coverage. Reuse the existing dither mask.
      if(d>3750){
        const fade=Math.round(255*(1-smooth(3750,5700,d)))
        if(fade)showing.push({part:base,mask:fade===255?0:fade|256,cast,show})
        continue
      }
      const mid=levels[1]&&cache.live.get(levels[1]),near=levels[2]&&cache.live.get(levels[2])
      let hi:Piece|undefined,lo=base,k=0
      if(near&&d<190){
        hi=near;lo=mid??base
        k=(1-smooth(123,190,d))*smooth(0,.23,now-hi.ready)
      }else if(mid&&d<490){
        hi=mid
        k=(1-smooth(290,490,d))*smooth(0,.24,now-hi.ready)
      }
      const gate=Math.round(k*255)
      if(hi&&gate>0)showing.push({part:hi,mask:gate===255?0:gate|256,cast:cast&&gate>127,show})
      if(gate<255)showing.push({part:lo,mask:gate,cast:cast&&gate<=127,show})
    }
    status.visible=showing.length
  }
  const draw:Objects=(pass,pipes,shadow)=>{
    pass.setPipeline(pipes.block)
    for(const {part,mask,cast,show} of showing){
      if(!(shadow?cast:show)||!part.paving)continue
      part.mesh.bind(pass)
      pass.drawIndexed(part.paving,1,0,0,mask)
    }
    if(!shadow){
      pass.setPipeline(pipes.pavement)
      for(const {part,mask,show} of showing){
        if(!show)continue
        const n=part.mesh.count-part.paving
        if(!n)continue
        part.mesh.bind(pass)
        pass.drawIndexed(n,1,part.paving,0,mask)
      }
    }
    growth?.draw(pass,pipes,shadow)
  }
  return {update,draw,status,prime(){},suspend,plan,ensure,ready:()=>!!bytes&&!!worker}
}
