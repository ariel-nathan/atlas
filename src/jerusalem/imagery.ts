import {mapBitmap} from '../globe.ts'

type Sheet={file:string,width:number,height:number,west:number,south:number,east:number,north:number}
const path='/survey/jerusalem/imagery/'
const shrink=/* wgsl */ `
@group(0) @binding(0) var image:texture_2d<f32>;
@group(0) @binding(1) var filterMode:sampler;
struct Out{ @builtin(position) p:vec4f, @location(0) uv:vec2f }
@vertex fn vertex(@builtin(vertex_index) k:u32)->Out{
  let uv=vec2f(f32((k<<1u)&2u),f32(k&2u));
  return Out(vec4f(uv*2.-1.,0.,1.),vec2f(uv.x,1.-uv.y));
}
@fragment fn pixel(v:Out)->@location(0) vec4f{
  return textureSample(image,filterMode,v.uv);
}`

export async function imagery(device:GPUDevice,mobile=false){
  const format='rgba8unorm'
  const module=device.createShaderModule({code:shrink,label:'Regional image reduction'})
  const pipeline=device.createRenderPipelineAsync({layout:'auto',vertex:{module,entryPoint:'vertex'},
    fragment:{module,entryPoint:'pixel',targets:[{format}]}})
  const manifest:Sheet[]=await (await fetch(path+'manifest.json')).json()
  if(manifest.length!==4)throw Error('The complete four-scale geographic survey is required')
  const sampler=device.createSampler({minFilter:'linear',magFilter:'linear',mipmapFilter:'linear',maxAnisotropy:mobile?2:4})
  async function fetchImage(item:Sheet,full=false){
    const r=await fetch(full?path+item.file:'/preview/'+item.file.replace('.jpg','.webp'))
    if(!r.ok)throw Error('Could not load '+item.file)
    return r.blob()
  }
  const images=await Promise.all(manifest.map(s=>fetchImage(s)))
  const atlas=device.createBuffer({size:80,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
  device.queue.writeBuffer(atlas,0,new Float32Array(manifest.flatMap(s=>[s.west,s.north,1/(s.east-s.west),1/(s.south-s.north)])))
  const textures:GPUTexture[]=[]
  const views:GPUTextureView[]=[]
  const op=await pipeline
  for(const [i,item] of manifest.entries()){
    // Keep the city sheet sharper than the three distant regional sheets.
    const width=mobile?[768,768,896,1280][i]:undefined
    const bitmap=await mapBitmap(images[i],width,width&&Math.round(width*item.height/item.width))
    if(Math.abs(bitmap.width*item.height/item.width-bitmap.height)>1){
      bitmap.close()
      throw Error('Geographic extent mismatch for '+item.file)
    }
    const tex=uploadImage(device,op,sampler,bitmap,item.file)
    textures.push(tex);views.push(tex.createView())
  }
  const stage=GPUShaderStage.FRAGMENT
  const layout=device.createBindGroupLayout({entries:[
    {binding:0,visibility:stage,buffer:{type:'uniform'}},
    {binding:1,visibility:stage,sampler:{type:'filtering'}},
    ...views.map((_,i)=>({binding:2+i,visibility:stage,texture:{}})),
    {binding:6,visibility:stage,texture:{}}
  ]})
  const bind=(previous=views[0])=>device.createBindGroup({layout,entries:[
    {binding:0,resource:{buffer:atlas}},{binding:1,resource:sampler},...views.map((resource,i)=>({binding:2+i,resource})),
    {binding:6,resource:previous}
  ]})
  let group=bind(),busy=false
  const orbit={get texture(){return views[0]},transform:atlas}
  const upgraded=new Set<number>()
  let transition:{i:number,old:GPUTexture,start:number}|undefined
  // Fetch at most one detailed sheet at a time. A close streetscape is
  // shaded with the land-use mask and does not need a 4K satellite sheet.
  async function refine(d:number){
    if(mobile||busy||transition||d<3300||d>2200000)return
    const i=d>390000?0:d>132000?1:d>39500?2:3
    if(upgraded.has(i))return
    upgraded.add(i);busy=true
    const item=manifest[i]
    try{
      const image=await createImageBitmap(await fetchImage(item,true),{colorSpaceConversion:'none'})
      if(item.width!==image.width||item.height!==image.height){
        image.close()
        throw Error('Geographic extent mismatch for '+item.file)
      }
      const next=uploadImage(device,op,sampler,image,item.file)
      await device.queue.onSubmittedWorkDone()
      const previous=views[i]
      transition={i,old:textures[i],start:performance.now()}
      textures[i]=next;views[i]=next.createView()
      group=bind(previous)
    }catch(error){
      console.warn('Keeping compact survey image',item.file,error)
    }finally{busy=false}
  }
  const weights=new Float32Array(4)
  function fade(){
    if(!transition)return
    const {old,i,start}=transition
    weights[i]=Math.max(0,1-(performance.now()-start)/550)
    device.queue.writeBuffer(atlas,64,weights)
    if(!weights[i]){
      group=bind()
      old.destroy();transition=undefined
    }
  }
  return {get group(){return group},layout,orbit,refine,fade,
    get bytes(){
      const size=(tex:GPUTexture)=>tex.width*tex.height
      return Math.ceil((textures.reduce((n,t)=>n+size(t),0)+(transition?size(transition.old):0))*16/3)
    },
    upload:(bitmap:ImageBitmap,name:string)=>uploadImage(device,op,sampler,bitmap,name)}
}

function uploadImage(device:GPUDevice,op:GPURenderPipeline,sampler:GPUSampler,bitmap:ImageBitmap,name:string){
  const {width,height}=bitmap
  const levels=Math.floor(Math.log2(Math.max(width,height)))+1
  const tex=device.createTexture({label:name,size:[width,height],format:'rgba8unorm',mipLevelCount:levels,
    usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT})
  try{device.queue.copyExternalImageToTexture({source:bitmap},{texture:tex},[width,height])}
  catch(error){tex.destroy();throw error}
  finally{bitmap.close()}
  const cmd=device.createCommandEncoder()
  for(let j=1;j<levels;j++){
    const group=device.createBindGroup({layout:op.getBindGroupLayout(0),entries:[
      {binding:0,resource:tex.createView({baseMipLevel:j-1,mipLevelCount:1})},
      {binding:1,resource:sampler},
    ]})
    const pass=cmd.beginRenderPass({colorAttachments:[{
      view:tex.createView({baseMipLevel:j,mipLevelCount:1}),loadOp:'clear',storeOp:'store',clearValue:[0,0,0,1]}]})
    pass.setPipeline(op);pass.setBindGroup(0,group);pass.draw(3);pass.end()
  }
  device.queue.submit([cmd.finish()])
  return tex
}
