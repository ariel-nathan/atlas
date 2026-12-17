import {surveyPath} from './survey.ts'
import {maskSize,streetMask} from '../amboise/ground.ts'
import type {AmboiseLayout} from '../amboise/layout.ts'

export async function surveyMaterial(device:GPUDevice,site:AmboiseLayout,frame:GPUBindGroupLayout,
  visibility:GPUBindGroupLayout,shader:GPUShaderModule,geometry:GPUVertexBufferLayout,format:GPUTextureFormat,samples:number){
  const images=Promise.all(Array.from({length:5},async (_,i)=>{
    const r=await fetch(surveyPath+'cover'+i+'.png')
    if(!r.ok)throw Error('Missing IGN cover layer '+i)
    return createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'})
  }))
  const layout=device.createBindGroupLayout({entries:[
    {binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{viewDimension:'2d-array'}},
    {binding:1,visibility:GPUShaderStage.FRAGMENT,texture:{}},
    {binding:2,visibility:GPUShaderStage.FRAGMENT,sampler:{}}
  ]})
  const pipeline=device.createRenderPipelineAsync({
    label:'Ellipsoidal terrain and survey materials',
    layout:device.createPipelineLayout({bindGroupLayouts:[frame,visibility,layout]}),
    vertex:{module:shader,entryPoint:'terrain',buffers:[geometry]},
    fragment:{module:shader,entryPoint:'ground',targets:[{format,blend:{
      color:{operation:'add',srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},
      alpha:{operation:'add',srcFactor:'one',dstFactor:'one-minus-src-alpha'}
    }}]},
    depthStencil:{format:'depth32float',depthWriteEnabled:true,depthCompare:'less'},
    multisample:{count:samples}
  })
  const cover=device.createTexture({label:'IGN forest and river masks',size:[1024,1024,5],format:'rgba8unorm',
    usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT})
  const district=device.createTexture({label:'Amboise streets, water and parcels',size:[maskSize,maskSize],mipLevelCount:9,format:'rgba8unorm',
    usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST})
  // Each RGBA channel is coverage of a different feature. Downsample
  // independently so the occlusion mask cannot darken narrow streets at range.
  let data=streetMask(site)
  for(let level=0;level<9;level++){
    const n=maskSize>>level
    device.queue.writeTexture({texture:district,mipLevel:level},data,{bytesPerRow:n*4},[n,n])
    if(level===8)break
    const next=new Uint8Array(n*n),stride=n*4
    for(let y=0;y<n;y+=2)for(let x=0;x<n;x+=2){
      const a=(y*n+x)*4,b=y*n+x*2
      for(let i=0;i<4;i++)next[b+i]=(data[a+i]+data[a+4+i]+data[a+stride+i]+data[a+stride+4+i]+2)>>2
    }
    data=next
  }
  const maps=await images
  for(let i=0;i<maps.length;i++){
    device.queue.copyExternalImageToTexture({source:maps[i]},{texture:cover,origin:[0,0,i]},[1024,1024])
    maps[i].close()
  }
  const group=device.createBindGroup({layout,entries:[
    {binding:0,resource:cover.createView({dimension:'2d-array'})},
    {binding:1,resource:district.createView()},
    {binding:2,resource:device.createSampler({minFilter:'linear',magFilter:'linear',mipmapFilter:'linear'})}
  ]})
  return {pipeline:await pipeline,group}
}
