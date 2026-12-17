import {Batch} from '../surface'
import {gridCoordinates,type Relief} from './relief'
import type {Mask} from './cover'
import type {makeTerrain} from './terrain'

export type Extent={file:string,title:string,source:string,attribution:string,errorMetres:number,west:number,east:number,north:number,south:number}
export type Surface={inner:number,outer:number,grade:GPUBuffer}
export function coordinates(device:GPUDevice,rings:ReturnType<typeof makeTerrain>){
  return rings.map(({outer,vertices,indices})=>
    new Batch(device,{vertices:gridCoordinates(vertices),indices},'Survey grid '+outer))
}
export function levelLayout(device:GPUDevice){
  const visibility=GPUShaderStage.FRAGMENT
  return device.createBindGroupLayout({entries:[
    {binding:0,visibility,buffer:{type:'uniform'}},
    {binding:1,visibility,texture:{viewDimension:'2d-array'}},{binding:2,visibility,texture:{}}
  ]})
}
export function geography(device:GPUDevice,layout:GPUBindGroupLayout,year:number,rings:Relief[],base:Batch[],upload:(bitmap:ImageBitmap,name:string)=>GPUTexture,field?:Mask){
  const surface:Surface[]=rings.map(({inner,outer,values},i)=>{
    if(base[i].v.size!==values.byteLength*2)throw Error('Unexpected elevation grid')
    const grade=device.createBuffer({label:'Ground elevation '+year+' · '+outer,size:values.byteLength,usage:GPUBufferUsage.VERTEX,mappedAtCreation:true})
    new Uint8Array(grade.getMappedRange()).set(new Uint8Array(values.buffer))
    grade.unmap()
    return {inner,outer,grade}
  })
  const info=device.createBuffer({size:32,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
  const data=new Float32Array([year,0,0,0,0,0,1,1])
  device.queue.writeBuffer(info,0,data)
  const texture=(w:number,h:number)=>device.createTexture({label:'Land use · '+year,size:[w,h],format:'rgba8unorm',
    usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT})
  const w=field?.width??1
  const cover=device.createTexture({label:'Ground classes '+year,size:[w,w,2],format:'r8unorm',
    usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.TEXTURE_BINDING})
  if(field)device.queue.writeTexture({texture:cover},field.data as Uint8Array<ArrayBuffer>,{bytesPerRow:w,rowsPerImage:w},[w,w,2])
  let atlas=texture(1,1)
  const group=()=>device.createBindGroup({layout,entries:[
    {binding:0,resource:{buffer:info}},{binding:1,resource:cover.createView()},{binding:2,resource:atlas.createView()}
  ]})
  let bind=group(),record:Extent|undefined,loading:Promise<Extent>|undefined
  function archive(){
    return loading??=load().catch(error=>{loading=undefined;throw error})
  }
  async function load(){
    if(record)return record
    if(year!==1865&&year!==1945)throw Error('No survey plate is available for this date')
    const url='/survey/jerusalem/archive/'+year
    const [metadata,image]=await Promise.all([fetch(url+'.json').then(r=>r.json() as Promise<Extent>),
      fetch(url+'.jpg').then(r=>r.blob()).then(b=>createImageBitmap(b,{colorSpaceConversion:'none'}))])
    const old=atlas
    atlas=upload(image,'Survey '+year)
    old.destroy()
    const {west,east,north,south}=metadata
    data.set([west,north,1/(east-west),1/(south-north)],4)
    record=metadata
    bind=group()
    device.queue.writeBuffer(info,0,data)
    return record
  }
  function opacity(v:number){
    if(data[1]===Math.fround(v))return
    data[1]=v
    device.queue.writeBuffer(info,0,data)
  }
  return {year,surface,archive,opacity,get bind(){return bind},get record(){return record},
    dispose(){
      surface.forEach(s=>s.grade.destroy());cover.destroy();atlas.destroy();info.destroy()
    }}
}
export type Layer=ReturnType<typeof geography>
