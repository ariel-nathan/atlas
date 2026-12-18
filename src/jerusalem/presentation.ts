import type {Mask} from './cover.ts'
import type {Anchor} from './registration.ts'
import {locateAnchors} from './anchor-index.ts'
import {modern} from './modern.ts'
import {survey} from './transfer.ts'

const overview=import.meta.env.PROD?
  import.meta.glob<string>('../../.atlas-cache/overview/*.pack',{query:'?url',import:'default',eager:true}):{}
type Presentation={map?:ArrayBuffer,cover?:Mask,sites?:Anchor[]}

async function readOverview(file:string){
  const result=await fetch(file)
  if(!result.ok||!result.body)throw Error('Missing city overview')
  const raw=await new Response(result.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const width=1024,length=width*width*2
  const cover={width,data:new Uint8Array(raw,0,length)}
  const sites=locateAnchors(modern,JSON.parse(new TextDecoder().decode(new Uint8Array(raw,length))))
  return {cover,sites}
}

// Avoid constructing every modern building and street just to color the
// ground before the first historical frame. The full map remains available
// for modern geometry, the locator, development, and a missing overview.
export async function presentation(mobile:boolean,modernFirst:boolean):Promise<Presentation>{
  const file=overview['../../.atlas-cache/overview/city.pack']
  if(!mobile||!file||typeof DecompressionStream==='undefined')return {map:await survey('map')}
  const [data,map]=await Promise.all([
    readOverview(file).catch(()=>undefined),
    modernFirst?survey('map'):undefined
  ])
  if(!data)return {map:map??await survey('map')}
  return {...data,map}
}
