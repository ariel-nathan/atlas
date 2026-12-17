import type {Plan,Point} from './types.ts'
import type {Zone} from './period.ts'

export const EXTENT=8192
export interface Mask {width:number;rgba:Uint8Array}

/** Generate a compact land-use field directly from survey polygons.
 * The channels control stone, vegetation, worked fields and a spare byte. Water uses a mesh. */
export function field(width=2048){
  const rgba=new Uint8Array(width*width*4)
  const factor=width/(2*EXTENT)
  const pixel=(v:number)=>v*factor+width/2
  function paint(poly:Point[],r:number,g:number,b=0,a=0){
    let low=width,high=0
    for(const [,z] of poly){const py=pixel(z);low=Math.min(low,py);high=Math.max(high,py)}
    const xs:number[]=[]
    const argb=(a<<24)|(b<<16)|(g<<8)|r
    const words=new Uint32Array(rgba.buffer)
    for(let row=Math.max(0,Math.ceil(low-.5));row<Math.min(width,high-.5);row++){
      xs.length=0
      const z=(row+.5-width/2)/factor
      for(let i=0,j=poly.length-1;i<poly.length;j=i++){
        const [u,v]=poly[j],[x,w]=poly[i]
        if((w>z)!==(v>z))xs.push(Math.ceil(pixel(u+(x-u)*(z-v)/(w-v))-.5))
      }
      xs.sort((x,y)=>x-y)
      for(let j=1;j<xs.length;j+=2){
        words.fill(argb,row*width+Math.max(0,Math.min(width,xs[j-1])),row*width+Math.max(0,Math.min(width,xs[j])))
      }
    }
  }
  return {width,rgba,paint}
}

export function modernCover(plan:Plan):Mask{
  const {paint,width,rgba}=field()
  for(const b of plan.buildings)paint(b.points,213,0)
  for(const a of plan.areas){
    const kind=a.kind
    if(kind==='plaza')paint(a.points,255,0)
    else if(kind==='grass'||kind==='garden'||kind==='park'||kind==='grassland'||kind==='meadow')paint(a.points,0,174)
    else if(kind==='scrub'||kind==='forest'||kind==='wood'||kind==='orchard')paint(a.points,0,237)
    else paint(a.points,0,95,88)
  }
  return {width,rgba}
}

export function pastCover(zones:Zone[]):Mask{
  const {paint,width,rgba}=field()
  for(const z of zones){
    switch(z.use){
      case 'dense':paint(z.points,225,0);break
      case 'residential':case 'suburb':case 'village':paint(z.points,167,46);break
      case 'ruin':paint(z.points,164,0);break
    }
  }
  for(const z of zones){
    switch(z.use){
      case 'grove':paint(z.points,0,209);break
      case 'garden':paint(z.points,0,163);break
      case 'cemetery':paint(z.points,108,28);break
      case 'field':paint(z.points,0,45,234);break
      case 'open':paint(z.points,33,0);break
      case 'square':paint(z.points,255,0);break
      case 'water':paint(z.points,71,32);break
    }
  }
  return {width,rgba}
}
