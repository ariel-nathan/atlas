import type {Plan,Point} from './types.ts'
import type {Zone} from './period.ts'

export const EXTENT=8192
export interface Mask {width:number;data:Uint8Array}

/** Rasterize the same outlines at two scales. One 8-bit land class per
 * cell, and a new 1 m grid in the Old City. The shader interpolates class
 * colours after the lookup so a border never introduces a third land use. */
export function field(width=2048,extent=EXTENT,grid=new Uint8Array(width*width)){
  const factor=width/(2*extent)
  const pixel=(v:number)=>v*factor+width/2
  function paint(poly:Point[],id:number){
    let low=width,high=0,min=width,max=0
    for(const [x,z] of poly){
      const px=pixel(x),py=pixel(z)
      low=Math.min(low,py);high=Math.max(high,py)
      min=Math.min(min,px);max=Math.max(max,px)
    }
    if(high<=0||low>=width||min>=width||max<=0)return
    const xs:number[]=[]
    for(let row=Math.max(0,Math.ceil(low-.5));row<Math.min(width,high-.5);row++){
      xs.length=0
      const z=(row+.5-width/2)/factor
      for(let i=0,j=poly.length-1;i<poly.length;j=i++){
        const [u,v]=poly[j],[x,w]=poly[i]
        if((w>z)!==(v>z))xs.push(Math.ceil(pixel(u+(x-u)*(z-v)/(w-v))-.5))
      }
      xs.sort((x,y)=>x-y)
      for(let j=1;j<xs.length;j+=2){
        grid.fill(id,row*width+Math.max(0,Math.min(width,xs[j-1])),row*width+Math.max(0,Math.min(width,xs[j])))
      }
    }
  }
  return {width,grid,paint}
}
// R3 G3 B2. Quantise before rasterisation and decode the gathered
// texels with integer shifts. No per-fragment palette storage.
const colors=[
  [0,0,0],[213,0,0],[255,0,0],[0,174,0],[0,237,0],
  [0,95,88],[225,0,0],[167,46,0],[164,0,0],[0,209,0],
  [0,163,0],[108,28,0],[0,45,234],[33,0,0],[71,32,0]
].map(([r,g,b])=>Math.round(r*7/255)|(Math.round(g*7/255)<<3)|(Math.round(b*3/255)<<6))
function survey(width=2048){
  const size=width*width
  const data=new Uint8Array(2*size)
  const outline=field(width,EXTENT,data.subarray(0,size))
  const detail=field(width,1024,data.subarray(size))
  const paint=(p:Point[],id:number)=>{outline.paint(p,colors[id]);detail.paint(p,colors[id])}
  return {width,data,paint}
}
export function modernCover(plan:Plan,resolution=2048):Mask{
  const {paint,width,data}=survey(resolution)
  for(const b of plan.buildings)paint(b.points,1)
  for(const a of plan.areas){
    const kind=a.kind
    if(kind==='plaza')paint(a.points,2)
    else if(kind==='grass'||kind==='garden'||kind==='park'||kind==='grassland'||kind==='meadow')paint(a.points,3)
    else if(kind==='scrub'||kind==='forest'||kind==='wood'||kind==='orchard')paint(a.points,4)
    else paint(a.points,5)
  }
  return {width,data}
}
export function pastCover(zones:Zone[],resolution=2048):Mask{
  const {paint,width,data}=survey(resolution)
  for(const z of zones){
    switch(z.use){
      case 'dense':paint(z.points,6);break
      case 'residential':case 'suburb':case 'village':paint(z.points,7);break
      case 'ruin':paint(z.points,8);break
    }
  }
  for(const z of zones){
    switch(z.use){
      case 'grove':paint(z.points,9);break
      case 'garden':paint(z.points,10);break
      case 'cemetery':paint(z.points,11);break
      case 'field':paint(z.points,12);break
      case 'open':paint(z.points,13);break
      case 'square':paint(z.points,2);break
      case 'water':paint(z.points,14);break
    }
  }
  return {width,data}
}
