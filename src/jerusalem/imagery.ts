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

export async function imagery(device:GPUDevice){
  const format='rgba8unorm'
  const module=device.createShaderModule({code:shrink,label:'Regional image reduction'})
  const pipeline=device.createRenderPipelineAsync({layout:'auto',vertex:{module,entryPoint:'vertex'},
    fragment:{module,entryPoint:'pixel',targets:[{format}]}})
  const manifest:Sheet[]=await (await fetch(path+'manifest.json')).json()
  if(manifest.length!==4)throw Error('The complete four-scale geographic survey is required')
  const sampler=device.createSampler({minFilter:'linear',magFilter:'linear',mipmapFilter:'linear',maxAnisotropy:4})
  const images=manifest.map(async item=>{
    const r=await fetch(path+item.file)
    if(!r.ok)throw Error('Could not load '+item.file)
    return r.blob()
  })
  const atlas=device.createBuffer({size:64,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
  device.queue.writeBuffer(atlas,0,new Float32Array(manifest.flatMap(s=>[s.west,s.north,1/(s.east-s.west),1/(s.south-s.north)])))
  const views:GPUTextureView[]=[]
  const op=await pipeline
  for(const [i,item] of manifest.entries()){
    const bitmap=await createImageBitmap(await images[i],{colorSpaceConversion:'none'})
    const {width,height}=item
    if(width!==bitmap.width||height!==bitmap.height)throw Error('Geographic extent mismatch for '+item.file)
    const tex=uploadImage(device,op,sampler,bitmap,item.file)
    views.push(tex.createView())
  }
  const stage=GPUShaderStage.FRAGMENT
  const layout=device.createBindGroupLayout({entries:[
    {binding:0,visibility:stage,buffer:{type:'uniform'}},
    {binding:1,visibility:stage,sampler:{type:'filtering'}},
    ...views.map((_,i)=>({binding:2+i,visibility:stage,texture:{}}))
  ]})
  const group=device.createBindGroup({layout,entries:[
    {binding:0,resource:{buffer:atlas}},{binding:1,resource:sampler},...views.map((resource,i)=>({binding:2+i,resource}))
  ]})
  // The broad sheet is the full-resolution Blue Marble crop. Share its
  // texture and its manifest transform with the orbital shader.
  const orbit={texture:views[0],transform:atlas}
  return {group,layout,orbit,upload:(bitmap:ImageBitmap,name:string)=>uploadImage(device,op,sampler,bitmap,name)}
}

function uploadImage(device:GPUDevice,op:GPURenderPipeline,sampler:GPUSampler,bitmap:ImageBitmap,name:string){
  const {width,height}=bitmap
  const levels=Math.floor(Math.log2(Math.max(width,height)))+1
  const tex=device.createTexture({label:name,size:[width,height],format:'rgba8unorm',mipLevelCount:levels,
    usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT})
  try{device.queue.copyExternalImageToTexture({source:bitmap},{texture:tex},[width,height])}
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
