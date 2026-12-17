import {ll, type Period, type Use} from './period.ts'
import type {Point} from './types.ts'

/** Centre in tangent metres. Depth points along [sin(yaw), cos(yaw)].
 * The planner reserves an additional 35 cm on each side for eaves. */
export type PackedHouse={
  x:number
  z:number
  yaw:number
  w:number
  d:number
  floors:number
  seed:number
  use:Use
}

type Spatial={plan:(p:Period)=>PackedHouse[]}
type Geography=WebAssembly.Exports & {
  memory:WebAssembly.Memory
  geo_prepare:(count:number)=>number
  geo_plan:()=>number
  geo_output:()=>number
}

const built:Use[]=['dense','residential','suburb','village','ruin']
const density=[.92,.78,.53,.65,.34]
const floors=[2,2,2,1,1]

/** Native replay consists of the same doubles that are passed to WebAssembly.
 * Tags, lengths and measurements deliberately share one simple word format. */
export function encodeSpatial(p:Period):Float64Array {
  const words=[1]
  function path(points:Point[]){
    words.push(points.length)
    for(const [x,z] of points) words.push(x,z)
  }
  for(const zone of p.zones){
    const i=built.indexOf(zone.use)
    if(i<0) words.push(6)
    else words.push(i+1,zone.density??density[i],zone.yaw??-1000,zone.floors??floors[i])
    path(zone.points)
  }
  for(const b of p.buildings??[]){
    words.push(6)
    path(b.points)
  }
  for(const site of p.landmarks){
    const [x,z]=ll(site.lon,site.lat)
    words.push(7,x,z,site.clear)
  }
  for(const line of p.routes){
    const frontage=line.kind==='street'||line.kind==='lane'||line.kind==='path'
    words.push(frontage?8:9,line.width)
    path(line.points)
  }
  // Pads describe terrain elevations. Their open ground is authored as zones.
  return new Float64Array(words)
}

export async function createSpatial(bytes?:BufferSource):Promise<Spatial>{
  if(!bytes){
    const response=await fetch('/engine/geography.wasm')
    if(!response.ok) throw new Error(`Could not load historical geometry (${response.status})`)
    bytes=await response.arrayBuffer()
  }
  const {instance}=await WebAssembly.instantiate(bytes,{})
  const api=instance.exports as Geography
  return {
    plan(p){
      // A surveyed scene can supply a large footprint list without any infill.
      if(!p.zones.some(zone=>built.includes(zone.use) && zone.density!==0)) return []
      const input=encodeSpatial(p)
      const address=api.geo_prepare(input.length)
      new Float64Array(api.memory.buffer,address,input.length).set(input)
      const length=api.geo_plan()
      if(length<0||length%8!==0) throw new Error(`Invalid spatial geometry for ${p.id}`)
      // Planning can grow linear memory. Always take a fresh view afterwards,
      // and return plain values that will survive the next scene switch.
      const out=new Float64Array(api.memory.buffer,api.geo_output(),length)
      const houses:PackedHouse[]=[]
      for(let i=0;i<length;i+=8){
        houses.push({
          x:out[i],z:out[i+1],yaw:out[i+2],w:out[i+3],d:out[i+4],
          floors:out[i+5],seed:out[i+6],use:built[out[i+7]-1]
        })
      }
      return houses
    }
  }
}
