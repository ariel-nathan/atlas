import {type makeTerrain,writeAngles} from './terrain.ts'

type Rings=ReturnType<typeof makeTerrain>
export interface Relief {
  inner:number
  outer:number
  /** F32 heights and 4 signed normal bytes interleaved, eight bytes per vertex. */
  values:Float32Array
  samples?:{heights:Float32Array,low:number,high:number}
}

/** Mobile passes the picking heights it already needs for placement to
 * the renderer. Compute the culling bounds in that same linear pass. */
export function prepareSamples(rings:Relief[]){
  for(const ring of rings){
    const v=ring.values,heights=new Float32Array(v.length/2)
    let low=v[0],high=v[0]
    for(let i=0;i<heights.length;i++){
      const h=heights[i]=v[i*2]
      low=Math.min(low,h);high=Math.max(high,h)
    }
    ring.samples={heights,low,high}
  }
}

/** All years share the same horizontal grid and stitches. The camera uses
 * the same full-precision elevation uploaded to the GPU. The compressed
 * component here affects lighting only. */
export function profiles(rings:Rings):Relief[]{
  return rings.map(({inner,outer,vertices:v})=>{
    const values=new Float32Array(v.length/4)
    const b=new Int8Array(values.buffer)
    for(let i=0,k=0;i<v.length;i+=8,k+=2){
      values[k]=v[i+1]
      b[i+4]=Math.round(v[i+3]*127)
      b[i+5]=Math.round(v[i+4]*127)
      b[i+6]=Math.round(v[i+5]*127)
    }
    return {inner,outer,values}
  })
}

/** Survey texture coordinates are fixed across dates so a retaining wall
 * or a change of terrace height cannot move a printed landmark sideways. */
export function gridCoordinates(v:Float32Array){
  const xy=new Float32Array(v.length/2)
  for(let i=0,j=0;i<v.length;i+=8,j+=4){
    xy[j]=v[i];xy[j+1]=v[i+2]
    writeAngles(xy,j+2,v[i],v[i+1],v[i+2],true)
  }
  return xy
}
