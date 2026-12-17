import {grow} from './amboise/vegetation'
import {civilWorks} from './amboise/structures'
import type {AmboiseLayout} from './amboise/layout'
import {createGlobe} from './globe'
import {createRoutes} from './routes'
import {createSky} from './sky'
import {createEffects,waterLevel} from './effects'
import {createPeople,type PersonView} from './people'
import {Batch,createSurface,type SceneBuffers} from './surface'
import {createBuildings} from './buildings'
import {createTransport,createLoireTransport} from './transport'
import {add,clamp,look,mm,mul,norm,ortho,project} from './math'
import type {Engine} from './device'
import type {View, Pick} from './camera'
import type {MeshData,V3} from './mesh'
import type {Conditions} from './climate'
import type {Layout} from './layout'
import type {Site,WorldState} from './history'
import type {Request} from './terrain.worker'
import composite from './composite.wgsl?raw'

export type Inhabitant=Omit<PersonView,'selected'>
export type Environment={site:Site;dayOfYear?:number;market?:{works?:import('./amboise/works').WorksAccount};world?:WorldState;layout:Layout;climate:Conditions;progress:number[];people:Inhabitant[];seconds:number;year:number;trade:number}
interface Settlement extends SceneBuffers {
  key:string
  pick:ReturnType<typeof createBuildings>['pick']
  layout:Layout
  lights:ReturnType<typeof createBuildings>['lights']
  chimneys:ReturnType<typeof createBuildings>['chimneys']
  update:ReturnType<typeof createBuildings>['update']
  transport:ReturnType<typeof createTransport>
  dispose:()=>void
}
const SAMPLES=4
export const geometryKey=(env:Environment)=>[env.site.id,env.site.seed,env.site.era,env.layout.historical?0:env.climate.season,env.layout.plots.length].join('-')
export async function createRenderer(engine:Engine,plan?:AmboiseLayout){
  const {device,format,context,canvas}=engine
  const ground=new Worker(new URL('./terrain.worker.ts',import.meta.url),{type:'module'})
  const routes=createRoutes(device,format)
  const people=createPeople()
  const sky=createSky(device,format,SAMPLES)
  const effects=createEffects(device,format,SAMPLES)
  const finishing=device.createShaderModule({label:'Composite and contact shadows',code:composite})
  const [surface,globe,post]=await Promise.all([
    createSurface(device,format,SAMPLES,engine.adapter.info?.isFallbackAdapter?1024:3072,plan),
    createGlobe(device,format,plan?SAMPLES:1),
    device.createRenderPipelineAsync({layout:'auto',label:'Tone and atmosphere',
      vertex:{module:finishing,entryPoint:'screen'},fragment:{module:finishing,entryPoint:'finish',targets:[{format}]}})
  ])
  const frame=new Float32Array(64)
  const exposure=device.createBuffer({size:32,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
  const exposureData=new Float32Array(8)
  const cache:Map<string,Settlement>=new Map()
  const pending=new Map<number,{accept:(meshes:MeshData[])=>void,reject:(reason:unknown)=>void}>()
  let serial=0
  let current:Settlement|undefined
  let requestKey=''
  ground.onmessage=e=>{
    const {id,meshes}=e.data
    pending.get(id)?.accept(meshes)
    pending.delete(id)
  }
  ground.onerror=e=>{
    for(const p of pending.values())p.reject(new Error(e.message))
    pending.clear()
  }
  async function build(env:Environment):Promise<Settlement>{
    const {site,layout,climate}=env
    const {region,era,seed}=site
    const key=geometryKey(env)
    requestKey=key
    if(cache.has(key)){
      const hit=cache.get(key)!
      cache.delete(key);cache.set(key,hit)
      return hit
    }
    const id=++serial
    const data:MeshData[]=plan?[civilWorks(plan),grow(plan)]:await new Promise<MeshData[]>((accept,reject)=>{
      pending.set(id,{accept,reject})
      const request:Request={id,seed,count:layout.plots.length,era,region,season:climate.season}
      ground.postMessage(request)
    })
    if(requestKey!==key)throw new DOMException('Superseded terrain request','AbortError')
    if(cache.has(key))return cache.get(key)!
    const relief=plan?.survey.meshes().map((d,i)=>new Batch(device,d,'IGN terrain '+(2**i)+' m'))
    const land=data.map((d,i)=>new Batch(device,d,['Valley','Fields','Woodland'][i]))
    const {mesh,update,chimneys,ranges,lights,pick}=createBuildings(layout.plots,era,region,seed,plan?.historical.sights)
    if(!plan)lights.unshift(...((data[1] as MeshData & {lights?:typeof lights}).lights??[]))
    const town=new Batch(device,mesh,'Town')
    const transport=plan?createLoireTransport(layout):createTransport(layout,seed,era,region)
    const scene={key,layout,relief,land,town,ranges,update,chimneys,lights,pick,transport,dispose(){
      for(const b of relief??[])b.destroy()
      for(const b of land)b.destroy()
      town.destroy()
    }}
    cache.set(key,scene)
    if(cache.size>3){
      const inactive=[...cache.values()].find(s=>s!==current&&s!==scene)
      if(inactive){inactive.dispose();cache.delete(inactive.key)}
    }
    return scene
  }
  let textures:GPUTexture[]=[]
  let w=0,h=0
  let terrainView:GPUTextureView,orbitView:GPUTextureView,depthView:GPUTextureView,colorView:GPUTextureView
  let screen:GPUBindGroup
  function resize(){
    w=canvas.width;h=canvas.height
    for(const texture of textures)texture.destroy()
    textures=[]
    const make=(name:string,samples:number,fmt:GPUTextureFormat,read=true)=>{
      const t=device.createTexture({label:name,size:[w,h],format:fmt,sampleCount:samples,
        usage:GPUTextureUsage.RENDER_ATTACHMENT|(read?GPUTextureUsage.TEXTURE_BINDING:0)})
      textures.push(t);return t.createView()
    }
    colorView=make('MSAA color',SAMPLES,format,false)
    depthView=make('View depth',SAMPLES,'depth32float')
    terrainView=make('Landscape',1,format)
    orbitView=make('Planet',1,format)
    screen=device.createBindGroup({layout:post.getBindGroupLayout(0),entries:[
      {binding:0,resource:{buffer:exposure}},{binding:1,resource:terrainView},{binding:2,resource:orbitView},{binding:3,resource:depthView}
    ]})
  }
  const visible:PersonView[]=[]
  type PickPixel={x:number;y:number;d:number;id:number}
  const pixels:PickPixel[]=[],pixelPool:PickPixel[]=[]
  function activate(scene:Settlement,initial?:Environment){
    if(scene!==current)people.dispose()
    current=scene
    if(plan&&initial){
      // Keep outfit selection and dynamic buffer growth out of the
      // descent. Plan these once from the opening population, before orbit.
      const {people:locals,site,seconds}=initial
      const parts=people.update(locals,seconds,site.era,site.region,[0,1400,0])
      surface.reserve(parts)
      for(let i=pixelPool.length;i<locals.length;i++)pixelPool.push({x:0,y:0,d:0,id:0})
    }
  }
  function render(env:Environment,view:View,selected?:Pick&{id:number},showAll=false,light?:Conditions,offscreen=false){
    if(w!==canvas.width||h!==canvas.height)resize()
    const cmd=device.createCommandEncoder({label:'Atlas frame'})
    const {eye,target,vp,aspect,fov,distance}=view
    const {year,site,seconds,progress}=env,at=light??env.climate
    const geo=view.geographic
    const blend=geo?0:current?view.mix:1
    const background=(output:GPUTextureView)=>cmd.beginRenderPass({colorAttachments:[{view:output,loadOp:'clear',storeOp:'store',clearValue:[0,0,0,1]}]})
    if(blend>0){
      const pass=background(orbitView)
      globe.draw(pass,seconds,view.planetEye,[0,0,0],[0,1,0],fov,aspect,view.sun,year)
      if(env.world)routes.draw(pass,env.world,site.id,view.planetVP,view.planetEye,seconds,w,h,showAll)
      pass.end()
    }
    visible.length=0
    pixels.length=0
    if(current&&blend<1){
      const scene=current
      const sun=at.sun
      const lightDir:V3=sun[1]>.12?sun:norm([sun[0],.12,sun[2]])
      const span=clamp(distance*(geo?1.87:2.07),44,geo?1100:460)
      const sunView=look(add(target,mul(lightDir,geo?985:384)),target,Math.abs(lightDir[1])>.995?[0,0,1]:[0,1,0])
      // Anchor to whole texels so shallow roof shadows remain still while panning.
      const texel=span/3072
      sunView[12]=Math.round(sunView[12]/texel)*texel
      sunView[13]=Math.round(sunView[13]/texel)*texel
      const shadow=mm(ortho(span/2,.5,geo?2000:900),sunView)
      frame.set(vp);frame.set(shadow,16)
      frame.set(eye,32);frame[35]=seconds%65536
      frame.set(sun,36);frame[39]=at.daylight
      frame.set([at.cloud,at.fog,at.wind,at.precipitation,span,at.weather==='Snow'?at.precipitation:0,distance,geo?1:0],40)
      frame[52]=geo?clamp(((env.dayOfYear??273)-273)/91):0
      if(selected)frame.set([selected.x,selected.y,selected.z,1],48)
      else frame[51]=0
      const screenW=innerWidth,screenH=innerHeight
      const localView=distance<5100
      if(localView)for(const p of env.people){
        const q=project(vp,p.x,p.y+.93,p.z,screenW,screenH)
        const border=clamp(3*screenH/q.depth,35,screenH)
        if(q.depth<.1||q.x<-border||q.x>screenW+border||q.y<-border||q.y>screenH+border)continue
        visible.push(p)
        const pixel=pixelPool[pixels.length]??(pixelPool[pixels.length]={x:0,y:0,d:0,id:0})
        pixel.x=q.x;pixel.y=q.y;pixel.d=q.depth;pixel.id=p.id
        pixels.push(pixel)
      }
      const population=localView?people.update(visible,seconds,site.era,site.region,eye,selected?.id):[]
      const traffic=scene.transport.update(seconds,env.trade,eye,vp,waterLevel(at.disaster,seconds),env.market?.works)
      const buildings=scene.update(seconds,progress)
      surface.update(frame,[population,traffic,buildings])
      const nearEffects=!geo||distance<1270
      if(nearEffects)effects.prepare(cmd,vp,eye,seconds,at.weather,at.wind,at.daylight,scene.layout,site.era,scene.chimneys,progress,at,scene.lights)
      if(!geo||distance<5000)surface.shadows(cmd,scene,progress)
      const pass=cmd.beginRenderPass({label:'Valley and residents',colorAttachments:[
        {view:colorView,resolveTarget:terrainView,loadOp:'clear',storeOp:'discard',clearValue:[.56,.75,.93,1]}
      ],depthStencilAttachment:{view:depthView,depthLoadOp:'clear',depthStoreOp:'store',depthClearValue:1}})
      if(geo&&distance>13500){
        globe.draw(pass,seconds,view.planetEye,geo.globeTarget,geo.up,fov,aspect,view.sun,year)
      }else sky.draw(pass,eye,target,fov,aspect,seconds,sun,at.daylight,at.cloud,at.fog,at.wind)
      if(!geo||distance<684000)surface.draw(pass,scene,progress)
      if(nearEffects)effects.draw(pass)
      pass.end()
    }
    // Preflight uses these same terrain, light and weather passes. Never
    // present its texture, even if the browser composites between calls.
    if(offscreen){device.queue.submit([cmd.finish()]);return}
    // The sandbox's transition mist follows the same display clock as orbit.
    exposureData.set([blend,globe.cloudSeconds,at.daylight,aspect,geo?.near??clamp(distance*.004,.065,1.5),geo?.far??2600,distance,h])
    device.queue.writeBuffer(exposure,0,exposureData)
    const output=background(context.getCurrentTexture().createView())
    output.setPipeline(post);output.setBindGroup(0,screen);output.draw(3);output.end()
    device.queue.submit([cmd.finish()])
  }
  function personAt(x:number,y:number){
    let best=1,id:number|undefined
    for(const p of pixels){
      const height=innerHeight/Math.max(p.d,.1)
      const dx=(p.x-x)/Math.max(10,.48*height)
      const dy=(p.y-y)/Math.max(12,1.1*height)
      const score=dx*dx+dy*dy
      if(score<best){best=score;id=p.id}
    }
    return id
  }
  return {render,build,pixels,personAt,
    activate,
    pickBuilding(eye:V3,ray:V3,progress:number[]){
      return current?.pick(eye,ray,progress)??{index:-1,depth:Infinity}
    },
    plotHeight(index:number){return current?.ranges[index]?.height??6},
    get active(){return current?.key}
  }
}
export type Renderer=Awaited<ReturnType<typeof createRenderer>>