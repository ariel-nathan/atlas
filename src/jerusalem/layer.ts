import {Superseded} from './city-queue'
import {whenShown} from './foreground'
import {mapBitmap} from '../globe.ts'
import type {Cut} from './recess'
import {archive as plates} from './story'
import {ORIGIN} from './types'
import {Batch} from '../surface'
import {gridCoordinates,type Relief} from './relief'
import type {Mask} from './cover'
import {surfaceBands,type makeTerrain} from './terrain'
import {partitionSurvey} from './survey-culling'

export type Extent={width:number,height:number,file:string,title:string,source:string,attribution:string,errorMetres:number,west:number,east:number,north:number,south:number}
export type Surface={inner:number,outer:number,grade:GPUBuffer,centerY:number,halfY:number}
export function coordinates(device:GPUDevice,rings:ReturnType<typeof makeTerrain>,mobile=false){
  return rings.map((ring,i)=>{
    const grouped=mobile?partitionSurvey(ring,surfaceBands[i].step):undefined
    const batch=new Batch(device,{vertices:gridCoordinates(ring.vertices),indices:grouped?.sorted??ring.indices},'Survey grid '+ring.outer)
    return Object.assign(batch,{partition:grouped?.partition})
  })
}

export function levelLayout(device:GPUDevice){
  const visibility=GPUShaderStage.FRAGMENT
  return device.createBindGroupLayout({entries:[
    {binding:0,visibility,buffer:{type:'uniform'}},
    {binding:1,visibility,texture:{viewDimension:'2d-array'}},{binding:2,visibility,texture:{}},{binding:3,visibility,texture:{}}
  ]})
}
// Simultaneous comparisons may request up to four scans. Limit mobile
// decoding and mip upload to one bitmap per GPU across all dated layers.
const scanQueues=new WeakMap<GPUDevice,Promise<void>>()
function queueScan<T>(device:GPUDevice,task:()=>Promise<T>){
  const queued=(scanQueues.get(device)??Promise.resolve()).then(task)
  scanQueues.set(device,queued.then(()=>{},()=>{}))
  return queued
}

export function geography(device:GPUDevice,layout:GPUBindGroupLayout,year:number,rings:Relief[],base:Batch[],upload:(bitmap:ImageBitmap,name:string)=>GPUTexture,field?:Mask,mobile=false){
  const surface:Surface[]=rings.map(({inner,outer,values,samples},i)=>{
    if(base[i].v.size!==values.byteLength*2)throw Error('Unexpected elevation grid')
    const grade=device.createBuffer({label:'Ground elevation '+year+' · '+outer,size:values.byteLength,usage:GPUBufferUsage.VERTEX,mappedAtCreation:true})
    new Uint8Array(grade.getMappedRange()).set(new Uint8Array(values.buffer,values.byteOffset,values.byteLength))
    grade.unmap()
    let low=samples?.low??values[0],high=samples?.high??values[0]
    if(mobile&&!samples)for(let j=2;j<values.length;j+=2){
      low=Math.min(low,values[j]);high=Math.max(high,values[j])
    }
    return {inner,outer,grade,centerY:(low+high)*.5,halfY:(high-low)*.5}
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
  function archive(wanted:()=>boolean=()=>true){
    return loading??=load(wanted).catch(error=>{loading=undefined;throw error})
  }
  async function sheet(id:string){
    const url='/survey/jerusalem/archive/'+id
    const image=mobile?'/preview/survey-'+id+'.webp':url+'.jpg'
    const [meta,plate]=await Promise.all([fetch(url+'.json'),fetch(image)])
    if(!meta.ok||!plate.ok)throw Error('Failed to fetch survey '+id)
    const entry=await meta.json() as Extent
    const {west,east,north,south}=entry
    if(!(east>west&&north>south)||entry.file!==id+'.jpg')throw Error('Invalid bounds for '+id)
    return {entry,blob:await plate.blob(),uv:[west-ORIGIN.lon,north-ORIGIN.lat,1/(east-west),1/(south-north)]}
  }
  async function load(wanted:()=>boolean){
    if(record)return record
    const plate=plates[year]
    if(!plate)throw Error('No historical map is available for this date')
    const ids=plate.environs?[String(year),year+'-wide']:[String(year)]
    async function check(){
      if(!mobile)return
      await whenShown()
      if(!wanted())throw new Superseded()
    }
    async function uploadSheet(id:string,i:number):Promise<void>{
      await check()
      const {entry,blob,uv}=await sheet(id)
      await check()
      const scale=mobile?Math.min(1,(i?1536:2048)/Math.max(entry.width,entry.height)):1
      const width=Math.round(entry.width*scale),height=Math.round(entry.height*scale)
      const image=await mapBitmap(blob)
      if(width!==image.width||height!==image.height){
        image.close()
        throw Error('Mismatched survey dimensions for '+entry.file)
      }
      if(mobile&&(document.hidden||!wanted())){
        image.close()
        if(wanted())return uploadSheet(id,i)
        throw new Superseded()
      }
      const tile=upload(image,entry.title)
      sheets[i]=tile
      if(!i)record=entry
      for(let k=0;k<tile.mipLevelCount;k++)bytes+=4*Math.max(1,tile.width>>k)*Math.max(1,tile.height>>k)
      data.set(uv,4+i*4)
      if(mobile)await device.queue.onSubmittedWorkDone()
    }
    try{
      if(mobile){
        // Scope the entire fetch/decode/upload to one sheet at a time, so
        // even two comparisons never retain four compressed maps and bitmaps.
        for(const [i,id] of ids.entries())await queueScan(device,()=>uploadSheet(id,i))
      }else{
        const uploads=await Promise.allSettled(ids.map(uploadSheet))
        for(const task of uploads)if(task.status==='rejected')throw task.reason
      }
      await check()
      bind=group()
      device.queue.writeBuffer(info,0,data)
      return record!
    }catch(error){
      for(const image of sheets.splice(0))image?.destroy()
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
