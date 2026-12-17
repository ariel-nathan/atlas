import type {Cut} from './recess'
import {archive as plates} from './story'
import {ORIGIN} from './types'
import {Batch} from '../surface'
import {gridCoordinates,type Relief} from './relief'
import type {Mask} from './cover'
import type {makeTerrain} from './terrain'

export type Extent={width:number,height:number,file:string,title:string,source:string,attribution:string,errorMetres:number,west:number,east:number,north:number,south:number}
export type Surface={inner:number,outer:number,grade:GPUBuffer}
export function coordinates(device:GPUDevice,rings:ReturnType<typeof makeTerrain>){
  return rings.map(({outer,vertices,indices})=>
    new Batch(device,{vertices:gridCoordinates(vertices),indices},'Survey grid '+outer))
}
export function levelLayout(device:GPUDevice){
  const visibility=GPUShaderStage.FRAGMENT
  return device.createBindGroupLayout({entries:[
    {binding:0,visibility,buffer:{type:'uniform'}},
    {binding:1,visibility,texture:{viewDimension:'2d-array'}},{binding:2,visibility,texture:{}},{binding:3,visibility,texture:{}}
  ]})
}
export function geography(device:GPUDevice,layout:GPUBindGroupLayout,year:number,rings:Relief[],base:Batch[],upload:(bitmap:ImageBitmap,name:string)=>GPUTexture,field?:Mask){
  const surface:Surface[]=rings.map(({inner,outer,values},i)=>{
    if(base[i].v.size!==values.byteLength*2)throw Error('Unexpected elevation grid')
    const grade=device.createBuffer({label:'Ground elevation '+year+' · '+outer,size:values.byteLength,usage:GPUBufferUsage.VERTEX,mappedAtCreation:true})
    new Uint8Array(grade.getMappedRange()).set(new Uint8Array(values.buffer,values.byteOffset,values.byteLength))
    grade.unmap()
    return {inner,outer,grade}
  })
  const info=device.createBuffer({size:128,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
  const data=new Float32Array(32)
  data.set([year,0,ORIGIN.lon,ORIGIN.lat,0,0,1,1,2,2,1,1])
  device.queue.writeBuffer(info,0,data)
  const texture=(w:number,h:number)=>device.createTexture({label:'Land use · '+year,size:[w,h],format:'rgba8unorm',
    usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT})
  const w=field?.width??1
  const cover=device.createTexture({label:'Ground classes '+year,size:[w,w,2],format:'r8unorm',
    usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.TEXTURE_BINDING})
  if(field)device.queue.writeTexture({texture:cover},field.data as Uint8Array<ArrayBuffer>,{bytesPerRow:w,rowsPerImage:w},[w,w,2])
  const empty=texture(1,1)
  const sheets:GPUTexture[]=[]
  let bytes=0
  const group=()=>device.createBindGroup({layout,entries:[
    {binding:0,resource:{buffer:info}},{binding:1,resource:cover.createView()},{binding:2,resource:(sheets[0]??empty).createView()},
    {binding:3,resource:(sheets[1]??empty).createView()}
  ]})
  let bind=group(),record:Extent|undefined,loading:Promise<Extent>|undefined
  function archive(){
    return loading??=load().catch(error=>{loading=undefined;throw error})
  }
  async function sheet(id:string){
    const url='/survey/jerusalem/archive/'+id
    const [meta,plate]=await Promise.all([fetch(url+'.json'),fetch(url+'.jpg')])
    if(!meta.ok||!plate.ok)throw Error('Failed to fetch survey '+id)
    const entry=await meta.json() as Extent
    const {west,east,north,south}=entry
    if(!(east>west&&north>south)||entry.file!==id+'.jpg')throw Error('Invalid bounds for '+id)
    const image=await createImageBitmap(await plate.blob(),{colorSpaceConversion:'none'})
    if(entry.width!==image.width||entry.height!==image.height){
      image.close()
      throw Error('Mismatched survey dimensions for '+id)
    }
    return {entry,image,uv:[west-ORIGIN.lon,north-ORIGIN.lat,1/(east-west),1/(south-north)]}
  }
  async function load(){
    if(record)return record
    const plate=plates[year]
    if(!plate)throw Error('No historical map is available for this date')
    const list=await Promise.allSettled([sheet(String(year)),...plate.environs?[sheet(year+'-wide')]:[]])
    try{
      for(const [i,item] of list.entries()){
        if(item.status==='rejected')throw item.reason
        const {entry,image,uv}=item.value
        const tile=upload(image,entry.title)
        sheets.push(tile)
        for(let k=0;k<tile.mipLevelCount;k++)bytes+=4*Math.max(1,tile.width>>k)*Math.max(1,tile.height>>k)
        data.set(uv,4+i*4)
        if(!i)record=entry
      }
      bind=group()
      device.queue.writeBuffer(info,0,data)
      return record!
    }catch(error){
      for(const item of list)if(item.status==='fulfilled')item.value.image.close()
      for(const image of sheets.splice(0))image.destroy()
      record=undefined
      bytes=0
      throw error
    }
  }
  function opacity(v:number,which:'auto'|'city'|'wide'='auto'){
    const city=+(sheets.length===1||which==='city'),wide=+(sheets.length>1&&which==='wide')
    if(data[1]===Math.fround(v)&&data[12]===city&&data[13]===wide)return
    data[1]=v
    data[12]=city
    data[13]=wide
    device.queue.writeBuffer(info,0,data)
  }
  function recess(pool:Cut,gate:Cut){
    for(const [i,r] of [pool,gate].entries())data.set([r.x,r.z,r.c,r.s,r.w,r.d],16+i*8)
    device.queue.writeBuffer(info,0,data)
  }
  return {year,surface,archive,opacity,recess,get bind(){return bind},get record(){return record},get bytes(){return bytes},
    dispose(){
      surface.forEach(s=>s.grade.destroy());cover.destroy();empty.destroy();info.destroy()
      for(const image of sheets)image.destroy()
    }}
}
export type Layer=ReturnType<typeof geography>
