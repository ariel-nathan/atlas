import {geography,levelLayout,coordinates,type Layer} from './layer'
import {drawSurvey} from './survey-culling'
import type {Mask} from './cover'
import {createGlobe} from '../globe'
import {createSky,skyHorizonWGSL} from '../sky'
import {profiles,type Relief} from './relief'
import type {Engine} from '../device'
import type {V3} from '../mesh'
import {add,clamp,mul,norm,look,mm,ortho} from '../math'
import lighting from '../lighting.wgsl?raw'
import roofs from '../roofs.wgsl?raw'
import land from './land.wgsl?raw'
import ridge from './ridge.wgsl?raw'
import houses from './houses.wgsl?raw'
import composite from '../composite.wgsl?raw'
import {imagery} from './imagery'
import {toEcef,type View} from './projection'
import {sunlight} from './solar'
import type {makeTerrain} from './terrain'

const samplesFor=(mobile:boolean)=>mobile?1:4
const loc=(shaderLocation:number,offset:number,format:GPUVertexFormat='float32x3')=>({shaderLocation,offset,format})
const solid:GPUVertexBufferLayout={arrayStride:40,attributes:[loc(0,0),loc(1,12),loc(2,24),loc(3,36,'float32')]}
const packed:GPUVertexBufferLayout={arrayStride:24,attributes:[loc(0,0),loc(1,12,'snorm8x4'),loc(2,16,'unorm8x4'),loc(3,20,'float32')]}
const earth:GPUVertexBufferLayout={arrayStride:16,attributes:[loc(0,0,'float32x4')]}
const heightField:GPUVertexBufferLayout={arrayStride:8,attributes:[loc(1,0,'float32'),loc(2,4,'snorm8x4')]}
const pose:GPUVertexBufferLayout={arrayStride:32,stepMode:'instance',attributes:[loc(4,0,'float32x4'),loc(5,16,'float32x4')]}
const next:GPUVertexBufferLayout={arrayStride:40,attributes:[loc(6,0),loc(7,12)]}
const home:GPUVertexBufferLayout={arrayStride:48,stepMode:'instance',attributes:[
  loc(0,0,'float32x4'),loc(1,16,'float32x4'),loc(2,32,'unorm8x4'),
  loc(3,36,'unorm8x4'),loc(4,40,'unorm8x4'),loc(5,44,'unorm8x4')
]}
export interface Pipelines {solid:GPURenderPipeline;road:GPURenderPipeline;model:GPURenderPipeline;block:GPURenderPipeline;pavement:GPURenderPipeline;house?:GPURenderPipeline}
export type Objects=(pass:GPURenderPassEncoder,tech:Pipelines,shadow:boolean)=>void

export type Plane={layer:Layer,draw:Objects,west:number,east:number,opacity?:number,orbitYear?:number,sheet?:'auto'|'city'|'wide'}
export function prepareMaps({device,format,mobile}:Engine){
  const sheets=imagery(device,mobile)
  const globe=createGlobe(device,format,samplesFor(mobile),sheets.then(t=>t.orbit),mobile)
  return Promise.all([sheets,globe])
}
export async function makeRenderer(engine:Engine,rings:ReturnType<typeof makeTerrain>,mask:Mask,prepared:Awaited<ReturnType<typeof prepareMaps>>){
  const {device,context,canvas,format,mobile}=engine
  const samples=samplesFor(mobile)
  const geoLayout=levelLayout(device)
  const [tiles,globe]=prepared
  const sky=createSky(device,format,samples,mobile)
  const light=device.createShaderModule({label:'Jerusalem light and materials',code:[skyHorizonWGSL,roofs,lighting,land,ridge,mobile?houses:''].join('\n')})
  const postShader=device.createShaderModule({label:'Contact shadows',code:composite})
  const finishing=device.createRenderPipelineAsync({layout:'auto',label:'Color grade',
    vertex:{module:postShader,entryPoint:'screen'},fragment:{module:postShader,entryPoint:mobile?'finishMobile':'finish',targets:[{format}]}})
  const params=new Float32Array(64)
  const uniform=(size:number)=>device.createBuffer({size,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
  const frame=uniform(params.byteLength)
  const frameLayout=device.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT|GPUShaderStage.VERTEX,buffer:{type:'uniform'}}]})
  const globals=device.createBindGroup({layout:frameLayout,entries:[{binding:0,resource:{buffer:frame}}]})
  const sunSize=mobile||engine.adapter.info?.isFallbackAdapter?1024:3072
  const shLayout=device.createBindGroupLayout({entries:[
    {binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:'depth'}},
    {binding:1,visibility:GPUShaderStage.FRAGMENT,sampler:{type:'comparison'}}
  ]})
  const shadowSampler=device.createSampler({compare:'less-equal',minFilter:'linear',magFilter:'linear'})
  function sunMap(){
    const texture=device.createTexture({label:'Sun visibility',size:[sunSize,sunSize],format:'depth32float',
      usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT})
    const view=texture.createView()
    const bind=device.createBindGroup({layout:shLayout,entries:[{binding:0,resource:view},{binding:1,resource:shadowSampler}]})
    return {texture,view,bind,last:-Infinity,year:undefined as number|null|undefined,matrix:new Float32Array(16)}
  }
  const suns=[sunMap()]
  const transparency:GPUBlendState={
    color:{operation:'add',srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},
    alpha:{operation:'add',srcFactor:'one',dstFactor:'one-minus-src-alpha'}
  }
  function pipe(name:string,vs:string,buffers:GPUVertexBufferLayout[],fragment:string|undefined,tiles?:GPUBindGroupLayout,bias=0){
    const layouts=fragment?[frameLayout,shLayout]:[frameLayout]
    if(tiles)layouts.push(tiles,geoLayout)
    return device.createRenderPipelineAsync({label:name,layout:device.createPipelineLayout({bindGroupLayouts:layouts}),
      vertex:{module:light,entryPoint:vs,buffers},
      fragment:fragment?{module:light,entryPoint:fragment,constants:{compactLight:Number(mobile)},targets:[{format,blend:tiles?transparency:undefined}]}:undefined,
      primitive:{topology:'triangle-list',cullMode:tiles||buffers[0]===home?'back':'none'},
      multisample:{count:fragment?samples:1},
      // Only the perspective pass is reversed. Orthographic sun depth
      // keeps its normal clear value, comparison sampler and caster bias.
      depthStencil:{format:'depth32float',depthWriteEnabled:true,depthCompare:fragment?'greater-equal':'less-equal',
        depthBias:fragment?bias:2,depthBiasSlopeScale:fragment ? (bias ? .6 : 0) : 1.1}
    })
  }
  const [post,city,roads,model,depth,modelDepth,block,pavement,blocksDepth,house,houseDepth]=await Promise.all([
    finishing,
    pipe('Architecture','architecture',[solid],'light'),
    pipe('Paving','architecture',[solid],'light',undefined,6),
    pipe('Instanced details','model',[solid,pose,next],'light'),
    pipe('Building shadows','sunDepth',[solid],undefined),
    pipe('Moving shadows','modelDepth',[solid,pose,next],undefined),
    pipe('Masonry','footprint',[packed],'district'),
    pipe('Streets','footprint',[packed],'district',undefined,6),
    pipe('Block shadows','footprintDepth',[packed],undefined),
    mobile?pipe('Historical houses','house',[home],'district'):undefined,
    mobile?pipe('House shadows','houseDepth',[home],undefined):undefined
  ])
  const survey=await pipe('Geographic surface','land',[earth,heightField],'landscape',tiles.layout)
  const base=coordinates(device,rings,mobile)
  const layer=(year:number,land:Relief[],field?:Mask)=>geography(device,geoLayout,year,land,base,tiles.upload,field,mobile)
  const today=layer(2026,profiles(rings),mask)
  const colorPass={solid:city,road:roads,model,block,pavement,house}
  const depthPass={solid:depth,road:depth,model:modelDepth,block:blocksDepth,pavement:blocksDepth,house:houseDepth}
  const exposure=uniform(32)
  const tone=new Float32Array(8)
  let width=0,height=0,allocated:GPUTexture[]=[]
  let sceneView:GPUTextureView,depthView:GPUTextureView,target:GPUTextureView,screen:GPUBindGroup
  // Approximate GPU payload for the permanent scenery and render targets.
  // Dated layers, surveyed paper maps and modern city meshes count separately.
  const gridBytes=base.reduce((n,r)=>n+r.v.size+r.i.size,0)+mask.data.byteLength+
    today.surface.reduce((n,r)=>n+r.grade.size,0)
  const metrics={
    samples,sunSize,gridBytes,shadowPasses:0,terrainTriangles:0,
    get frameBytes(){return width*height*(mobile?8:36)},
    get shadowBytes(){return 4*sunSize*sunSize*suns.length},
    get imageBytes(){return globe.bytes+tiles.bytes},
    get bytes(){return this.frameBytes+this.shadowBytes+this.imageBytes+gridBytes+64*64*64*4}
  }
  function resize(){
    width=canvas.width;height=canvas.height
    allocated.forEach(t=>t.destroy());allocated=[]
    const view=(name:string,samples:number,fmt:GPUTextureFormat,read=true)=>{
      const tex=device.createTexture({label:name,size:[width,height],format:fmt,sampleCount:samples,
        usage:GPUTextureUsage.RENDER_ATTACHMENT|(read?GPUTextureUsage.TEXTURE_BINDING:0)})
      allocated.push(tex)
      return tex.createView()
    }
    target=view('Scene color',1,format)
    sceneView=mobile?target:view('Four-sample city',samples,format,false)
    depthView=view('Street depth',samples,'depth32float',!mobile)
    const entries:GPUBindGroupEntry[]=[{binding:0,resource:{buffer:exposure}},{binding:1,resource:target}]
    if(!mobile)entries.push({binding:2,resource:target},{binding:3,resource:depthView})
    screen=device.createBindGroup({layout:post.getBindGroupLayout(0),entries})
  }
  function render(v:View,elapsed:number,seconds:number,draw:Objects,layers?:Plane[]){
    tiles.fade();globe.fade()
    if(width!==canvas.width||height!==canvas.height)resize()
    const {eye,target:aim,d,aspect,fov}=v
    const {sun,daylight}=sunlight(seconds)
    const lightDir=sun[1]>.14?sun:norm([sun[0],.14,sun[2]])
    const span=clamp(d*1.94,57,2320)
    const sunView=look(add(aim,mul(lightDir,2260)),aim)
    const texel=span/sunSize
    sunView[12]=Math.round(sunView[12]/texel)*texel
    sunView[13]=Math.round(sunView[13]/texel)*texel
    const shadow=mm(ortho(span/2,.5,4650),sunView)
    params.set(v.eyeVP)
    params.set(shadow,16)
    params.set(eye,32);params[35]=elapsed%65536
    params.set(sun,36);params[39]=daylight
    params.set([.22,.014,.32,0,span,0,d,1],40)
    params[51]=0
    params[52]=0
    device.queue.writeBuffer(frame,0,params)
    const cmd=device.createCommandEncoder({label:'Atlas · Jerusalem'})
    metrics.shadowPasses=0
    metrics.terrainTriangles=0
    const planes:Plane[]=layers?.length?layers:[{layer:today,draw,west:0,east:1}]
    // At altitude both sides use the same orbital draw. The fragment
    // shader selects the lighting year at the comparison divider.
    const count=d>=860000?1:planes.length
    function shade(plane:Plane,map:ReturnType<typeof sunMap>){
      if(d>=860000||mobile&&(daylight<=.01||d>=1900))return
      const cast=daylight>.01&&d<4900&&(!plane.layer.record||(plane.opacity??0)<.96)
      const year=cast?plane.layer.year:null
      // While the camera and sun are still, reuse a date's shadow map.
      // Refresh periodically for streamed details and swaying vegetation.
      if(mobile&&year===map.year&&(!cast||elapsed-map.last<.12&&elapsed>=map.last&&
        map.matrix.every((q,i)=>q===shadow[i])))return
      const pass=cmd.beginRenderPass({colorAttachments:[],depthStencilAttachment:{
        view:map.view,depthLoadOp:'clear',depthStoreOp:'store',depthClearValue:1}})
      if(cast){
        pass.setBindGroup(0,globals)
        plane.draw(pass,depthPass,true)
      }
      pass.end()
      metrics.shadowPasses++
      if(mobile){map.last=elapsed;map.year=year;map.matrix.set(shadow)}
    }
    // Keep phone color and depth tile-local during a comparison. Two small
    // independent shadow maps let its scissored halves share one render pass.
    if(mobile){
      if(count>1&&suns.length<2)suns.push(sunMap())
      if(count===1&&suns.length>1)suns.pop()!.texture.destroy()
      for(let i=0;i<count;i++)shade(planes[i],suns[i])
    }
    // Direct the eight-step phone sky only into uncovered pixels. In the
    // outer terrain fade (land.wgsl) we still need a background first.
    const lateSky=mobile&&d<16500&&Math.max(Math.abs(eye[0]),Math.abs(eye[2]))+
      v.far*Math.hypot(1,Math.tan(fov*.5)*Math.hypot(aspect,1))<226000
    let current:GPURenderPassEncoder|undefined
    for(let side=0;side<count;side++){
      const plane=planes[side],first=side===0,last=side===count-1
      const {layer:sheet}=plane
      const opacity=sheet.record?(plane.opacity??0):0
      sheet.opacity(opacity,plane.sheet)
      // Desktop resolves the multisample target after the last slice.
      if(!mobile)shade(plane,suns[0])
      const pass:GPURenderPassEncoder=current??cmd.beginRenderPass({colorAttachments:[{
        view:sceneView,resolveTarget:last&&!mobile?target:undefined,
        loadOp:first?'clear':'load',storeOp:last&&!mobile?'discard':'store',clearValue:[.03,.06,.1,1]}],
        depthStencilAttachment:{view:depthView,depthLoadOp:first?'clear':'load',
          depthStoreOp:mobile?'discard':'store',depthClearValue:0}})
      if(first){
        if(d>=16500)globe.draw(pass,elapsed,v.planetEye,v.planetTarget,v.planetUp,fov,aspect,toEcef(sun),plane.orbitYear??sheet.year,
          v.screenShift,planes[1]?.orbitYear??planes[1]?.layer.year,plane.east)
        else if(!lateSky)sky.draw(pass,eye,aim,fov,aspect,elapsed,sun,daylight,.22,.014,.32)
      }
      const left=Math.round(width*plane.west)
      const right=Math.round(width*plane.east)
      if(d<860000&&right>left){
        pass.setScissorRect(left,0,right-left,height)
        pass.setPipeline(survey)
        pass.setBindGroup(0,globals);pass.setBindGroup(1,suns[mobile?side:0].bind)
        pass.setBindGroup(2,tiles.group);pass.setBindGroup(3,sheet.bind)
        for(let j=0;j<today.surface.length;j++){
          const ring=sheet.surface[j]??today.surface[j]
          if(ring.inner>Math.max(Math.abs(eye[0]),Math.abs(eye[2]))+v.far+120)break
          pass.setVertexBuffer(0,base[j].v)
          pass.setVertexBuffer(1,ring.grade)
          pass.setIndexBuffer(base[j].i,'uint32')
          metrics.terrainTriangles+=drawSurvey(pass,v,base[j],ring,2*left/width-1,2*right/width-1)
        }
        if(d<15600&&opacity<.96)plane.draw(pass,colorPass,false)
      }
      if(lateSky&&last){
        pass.setScissorRect(0,0,width,height)
        sky.draw(pass,eye,aim,fov,aspect,elapsed,sun,daylight,.22,.014,.32)
      }
      if(mobile&&!last)current=pass
      else pass.end()
    }
    tone.set([0,elapsed%256,daylight,aspect,v.far,v.near,d,height])
    device.queue.writeBuffer(exposure,0,tone)
    const output=cmd.beginRenderPass({colorAttachments:[{view:context.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store',clearValue:[0,0,0,1]}]})
    output.setPipeline(post);output.setBindGroup(0,screen);output.draw(3);output.end()
    device.queue.submit([cmd.finish()])
  }
  function refine(d:number){
    if(mobile)return
    if(d>2200000)void globe.refine()
    else void tiles.refine(d)
  }
  return {render,globe,layer,today,refine,metrics}
}
export type Renderer=Awaited<ReturnType<typeof makeRenderer>>
