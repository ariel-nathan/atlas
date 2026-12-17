import { ll } from '../../period.ts'
import type { Trace, Zone, Stroke, Use } from '../../period.ts'
import type { Point } from '../../types.ts'

export type Sheet = (u:number, v:number) => Point

/** Local approximation about 35.231 E, 31.777 N, in metres.
 * Palestine 1923 / Palestine Grid, EPSG 28191, datum operation 1074. */
export function grid(easting:number,northing:number):Point {
  const e=easting-171971.187,n=northing-131589.122
  return [1.0001305*e+.0002416*n,.0002464*e-1.000102*n]
}

/** Old City sheet, 1936. One unit is one metre from the printed NW cross. */
export const city:Sheet=(u,v)=>grid(171400+u,132400-v)
/** 1937 small scale comparison. Two metres per unit from the NW frame. */
export const town:Sheet=(u,v)=>grid(168750+2*u,134000-2*v)
/** 1935 Jerusalem West. Regional controls only. See brief for crop. */
export const region:Sheet=(u,v)=>[407+(u-690)*11.39,-116+(v-485)*11.39]

/** Keep the local dimensions of stable structures in the Old City.
 * This architect's working frame was measured on a later revision of
 * the same 1936 sheet. Its controls are checked against the original. */
export const fixed:Sheet=(u,v)=>ll(
  35.2247464102 + u*(35.2399744177-35.2247464102)/(3392*.45),
  31.7845032079 - v*(31.7845032079-31.7687898908)/(4096*.45))

/** Surveyed urban quarter-sheets measure 625 m on a side. */
function quarter(e:number,n:number,x:number,y:number,width:number,height:number):Sheet {
  return (u,v)=>grid(e+(u-x)*625/width,n-(v-y)*625/height)
}
export const nineB=quarter(170625,132500,98,370,1244,1244)
export const tenA=quarter(171250,132500,105,374,1243,1242)
export const nineD=quarter(170625,131875,99,378,1247,1246)
export const tenC=quarter(171250,131875,104,381,1235,1233)
export const fourteenA=quarter(171250,131250,102,371,1244,1244)
export const fourteenC=quarter(171250,130625,100,368,1249,1253)
export const thirteenB=quarter(170625,131250,100,375,1249,1249)
export const thirteenD=quarter(170625,130625,100,369,1249,1250)
export const tenB=quarter(171875,132500,104,375,1243,1242)

/** U runs west along the front of Damascus Gate, V out to Nablus Road. */
export const amud:Sheet=(u,v)=>{
  const [x,z]=fixed(562,336),s=Math.sin(-2.42),c=Math.cos(-2.42)
  return [x+c*u+s*v,z-s*u+c*v]
}

export function metres(x:number,z:number):Point{return [x,z]}
export function read(project:Sheet, uv:number[]):Point[] {
  const points:Point[] = []
  for (let i=0; i<uv.length; i+=2) points.push(project(uv[i],uv[i+1]))
  return points
}

type Built = 'dense'|'residential'|'suburb'|'village'
export function plot(project:Sheet, zones:Zone[], routes:Trace[]) {
  const points = (uv:number[]) => read(project,uv)
  return {
    land(name:string, use:Exclude<Use, Built | 'ruin'>, ...uv:number[]) {
      zones.push({name,use,points:points(uv)})
    },
    homes(name:string, use:Built, density:number, floors:number, yaw:number, ...uv:number[]) {
      zones.push({name,use,density,floors,yaw,points:points(uv)})
    },
    line(name:string, kind:Exclude<Stroke,'wall'>, width:number, ...uv:number[]) {
      routes.push({name,kind,width,points:points(uv)})
    },
    wall(name:string, width:number, height:number, ...uv:number[]) {
      routes.push({name,kind:'wall',width,height,points:points(uv)})
    }
  }
}
export const west:Sheet=(x,y)=>town(500+x,200+y)
export const ridge:Sheet=(x,y)=>town(1300+x/.89,y/.89)
export const south:Sheet=(x,y)=>town(200+x/.7,1300+y/.7)
