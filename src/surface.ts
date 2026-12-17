import { type Instance, type MeshData, primitive } from './mesh'
import roofShader from './roofs.wgsl?raw'
import ground from './earth/ground.wgsl?raw'
import {surveyMaterial} from './earth/surface'
import type {AmboiseLayout} from './amboise/layout'
import lighting from './lighting.wgsl?raw'
import { skyHorizonWGSL } from './sky'
import type { BuildingRange } from './buildings'

const geometry:GPUVertexBufferLayout={arrayStride:40,attributes:[
  {shaderLocation:0,offset:0,format:'float32x3'},
  {shaderLocation:1,offset:12,format:'float32x3'},
  {shaderLocation:2,offset:24,format:'float32x3'},
  {shaderLocation:3,offset:36,format:'float32'},
]}
const transforms:GPUVertexBufferLayout={arrayStride:64,stepMode:'instance',attributes:[
  {shaderLocation:4,offset:0,format:'float32x4'},
  {shaderLocation:5,offset:16,format:'float32x4'},
  {shaderLocation:6,offset:32,format:'float32x4'},
  {shaderLocation:7,offset:48,format:'float32x4'}
]}
export class Batch {
  v:GPUBuffer
  i:GPUBuffer
  count:number
  constructor(device:GPUDevice,data:MeshData,label:string){
    const upload=(data:Float32Array|Uint32Array,usage:number)=>{
      const buffer=device.createBuffer({size:Math.max(4,data.byteLength),usage,mappedAtCreation:true,label})
      new Uint8Array(buffer.getMappedRange()).set(new Uint8Array(data.buffer,data.byteOffset,data.byteLength))
      buffer.unmap()
      return buffer
    }
    this.v=upload(data.vertices,GPUBufferUsage.VERTEX)
    this.i=upload(data.indices,GPUBufferUsage.INDEX)
    this.count=data.indices.length
  }
  bind(pass:GPURenderPassEncoder){
    pass.setVertexBuffer(0,this.v)
    pass.setIndexBuffer(this.i,'uint32')
  }
  destroy(){ this.v.destroy();this.i.destroy() }
}
export interface SceneBuffers {
  relief?:Batch[]; land:Batch[]; town:Batch; ranges:BuildingRange[]
}
const kinds:Instance['kind'][]=['box','sphere','cylinder','taper','cone']
class Parts {
  gpu:GPUBuffer
  array:Float32Array
  count=0
  base:Batch
  constructor(private device:GPUDevice,kind:Instance['kind']){
    this.base=new Batch(device,primitive(kind),kind)
    this.array=new Float32Array(16*1024)
    this.gpu=this.allocate()
  }
  private allocate(){return this.device.createBuffer({size:this.array.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})}
  reserve(count:number){
    if(count*16<=this.array.length)return
    this.array=new Float32Array(16*2**Math.ceil(Math.log2(count)))
    this.gpu.destroy()
    this.gpu=this.allocate()
  }
  add(part:Instance){
    const n=16*this.count++
    if(n===this.array.length){
      const tmp=new Float32Array(n*2);tmp.set(this.array)
      this.array=tmp
      this.gpu.destroy();this.gpu=this.allocate()
    }
    const d=this.array,rx=part.rx||0,ry=part.yaw||0,rz=part.rz||0
    const sx=Math.sin(rx),cx=Math.cos(rx),sy=Math.sin(ry),cy=Math.cos(ry),sz=Math.sin(rz),cz=Math.cos(rz)
    const {w,h,d:l,color}=part
    d[n]=(cy*cz+sy*sx*sz)*w; d[n+1]=(sy*sx*cz-cy*sz)*h; d[n+2]=sy*cx*l; d[n+3]=part.x
    d[n+4]=cx*sz*w; d[n+5]=cx*cz*h; d[n+6]=-sx*l; d[n+7]=part.y
    d[n+8]=(cy*sx*sz-sy*cz)*w; d[n+9]=(cy*sx*cz+sy*sz)*h; d[n+10]=cy*cx*l; d[n+11]=part.z
    d[n+12]=(color>>16&255)/255; d[n+13]=(color>>8&255)/255; d[n+14]=(color&255)/255; d[n+15]=part.material||0
  }
  upload(){ if(this.count)this.device.queue.writeBuffer(this.gpu,0,this.array.buffer as ArrayBuffer,0,this.count*64) }
  draw(pass:GPURenderPassEncoder){
    if(!this.count)return
    this.base.bind(pass);pass.setVertexBuffer(1,this.gpu)
    pass.drawIndexed(this.base.count,this.count)
  }
}
export async function createSurface(device:GPUDevice,format:GPUTextureFormat,sampleCount:number,shadowSize:number,site?:AmboiseLayout){
  const shader=device.createShaderModule({label:'Directional lighting and surface materials',code:skyHorizonWGSL+'\n'+roofShader+'\n'+lighting+(site?'\n'+ground:'')})
  const issues=(await shader.getCompilationInfo()).messages
  for(const issue of issues)if(issue.type==='error')throw Error('Lighting WGSL line '+issue.lineNum+' '+issue.message)
  const uniforms=device.createBuffer({label:'Lighting',size:256,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
  const frameLayout=device.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:'uniform'}}]})
  const frame=device.createBindGroup({layout:frameLayout,entries:[{binding:0,resource:{buffer:uniforms}}]})
  const shadowLayout=device.createBindGroupLayout({entries:[
    {binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:'depth'}},
    {binding:1,visibility:GPUShaderStage.FRAGMENT,sampler:{type:'comparison'}}
  ]})
  const shadow=device.createTexture({label:'Sun shadow map',size:[shadowSize,shadowSize],format:'depth32float',usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING})
  const shadowView=shadow.createView()
  const visibility=device.createBindGroup({layout:shadowLayout,entries:[
    {binding:0,resource:shadowView},
    {binding:1,resource:device.createSampler({magFilter:'linear',minFilter:'linear',compare:'less-equal'})}
  ]})
  const make=(cast:boolean,animated:boolean)=>device.createRenderPipelineAsync({
    label:cast?'Shadow':'Village',
    layout:device.createPipelineLayout({bindGroupLayouts:cast?[frameLayout]:[frameLayout,shadowLayout]}),
    vertex:{module:shader,entryPoint:cast?(animated?'castInstance':'sunDepth'):(animated?'instance':'terrain'),buffers:animated?[geometry,transforms]:[geometry]},
    fragment:cast?undefined:{module:shader,entryPoint:'light',targets:[{format}]},
    primitive:{topology:'triangle-list',cullMode:'none'},
    multisample:{count:cast?1:sampleCount},
    depthStencil:{format:'depth32float',depthWriteEnabled:true,depthCompare:'less',depthBias:cast?3:0,depthBiasSlopeScale:cast?1.45:0}
  })
  const [terrain,props,occluders,moving]=await Promise.all([make(false,false),make(false,true),make(true,false),make(true,true)])
  const survey=site?await surveyMaterial(device,site,frameLayout,shadowLayout,shader,geometry,format,sampleCount):undefined
  let range=0
  const parts=Object.fromEntries(kinds.map(kind=>[kind,new Parts(device,kind)])) as Record<Instance['kind'],Parts>
  const collection=Object.values(parts)
  const render=(pass:GPURenderPassEncoder,scene:SceneBuffers,progress:number[],cast:boolean)=>{
    pass.setPipeline(cast?occluders:terrain)
    pass.setBindGroup(0,frame)
    if(!cast)pass.setBindGroup(1,visibility)
    if(survey&&scene.relief){
      if(!cast){
        pass.setPipeline(survey.pipeline)
        pass.setBindGroup(2,survey.group)
      }
      for(let i=0;i<scene.relief.length;i++){
        const radius=128<<i
        if(cast?radius>2048:radius>Math.max(4500,range*12))break
        const batch=scene.relief[i]
        batch.bind(pass)
        pass.drawIndexed(batch.count)
      }
      if(range>15600)return
      pass.setPipeline(cast?occluders:terrain)
    }
    for(const batch of scene.land){
      if(!batch.count)continue
      batch.bind(pass)
      pass.drawIndexed(batch.count)
    }
    scene.town.bind(pass)
    let start=0,end=0
    for(const range of scene.ranges){
      if(progress[range.plot]<1){
        if(end>start)pass.drawIndexed(end-start,1,start)
        start=end=range.firstIndex+range.indexCount
      }else end=range.firstIndex+range.indexCount
    }
    if(end>start)pass.drawIndexed(end-start,1,start)
    pass.setPipeline(cast?moving:props)
    for(const p of collection)p.draw(pass)
  }
  return {
    reserve(group:Instance[]){
      const counts={box:0,sphere:0,cylinder:0,taper:0,cone:0}
      for(const part of group)counts[part.kind]++
      for(const kind of kinds)parts[kind].reserve(counts[kind]*1.15+512)
    },
    update(data:Float32Array,groups:Instance[][]){
      range=data[46]
      device.queue.writeBuffer(uniforms,0,data.buffer as ArrayBuffer,data.byteOffset,data.byteLength)
      for(const p of collection)p.count=0
      for(const group of groups)for(let i=0;i<group.length;i++)parts[group[i].kind].add(group[i])
      for(const p of collection)p.upload()
    },
    shadows(cmd:GPUCommandEncoder,scene:SceneBuffers,progress:number[]){
      const pass=cmd.beginRenderPass({label:'Sun visibility',colorAttachments:[],depthStencilAttachment:{
        view:shadowView,depthLoadOp:'clear',depthStoreOp:'store',depthClearValue:1
      }})
      render(pass,scene,progress,true)
      pass.end()
    },
    draw(pass:GPURenderPassEncoder,scene:SceneBuffers,progress:number[]){
      render(pass,scene,progress,false)
    }
  }
}