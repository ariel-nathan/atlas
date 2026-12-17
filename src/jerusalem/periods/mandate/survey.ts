import { ll } from '../../period.ts'
import type { Trace, Zone, Stroke, Use } from '../../period.ts'
import type { Point } from '../../types.ts'

/** Hand readings on Survey of Palestine sheets. The Old City drawing
 * coordinates are 45% of the rectified 3392 × 4096 sheet (1945 edition).
 * The scale is very nearly one metre per drawing unit. */
export type Sheet = (u:number, v:number) => Point

export function surveyLonLat(u:number,v:number): Point {
  return [35.2247464102 + u * (35.2399744177 - 35.2247464102) / (3392 * .45),
          31.7845032079 - v * (31.7845032079 - 31.7687898908) / (4096 * .45)]
}
export const city: Sheet = (u,v) => ll(...surveyLonLat(u,v))

/** Affine approximation to EPSG:28191 → WGS84 about the Atlas origin.
 * Source grids are in kilometres at these scales. See the controls table
 * in docs/research/jerusalem-mandate.md for crop origins and uncertainty. */
function sheet(e170:number, n131:number, ke:number, kn:number, skew=0): Sheet {
  return (u,v) => {
    const east = (u - e170) * 1000 / ke - 1971.187
    const north = (n131 - v + skew * (u - e170)) * 1000 / kn - 589.122
    return [1.0001305 * east + .0002416 * north, .0002464 * east - 1.000102 * north]
  }
}
export const west  = sheet(1540,1001,378,378)
export const town  = sheet(75,984,379.5,378)
export const north = sheet(75,1904,379.5,378)
export const hills = sheet(1074,72,377.5,377)
export const south = sheet(75,45,379.5,377,.0016)

export function grid(easting:number,northing:number):Point {
  const e=easting-171971.187,n=northing-131589.122
  return [1.0001305*e+.0002416*n,.0002464*e-1.000102*n]
}

/** Surveyed urban quarter-sheets measure 625 m on a side. */
function quarter(e:number,n:number,x:number,y:number,width:number,height:number):Sheet {
  return (u,v)=>grid(e+(u-x)*625/width,n-(v-y)*625/height)
}
export const fourteenA=quarter(171250,131250,102,371,1244,1244)
export const fourteenC=quarter(171250,130625,100,368,1249,1253)
export const thirteenD=quarter(170625,130625,100,369,1249,1250)
export const tenB=quarter(171875,132500,104,375,1243,1242)

/** U runs west along the front of Damascus Gate, V out to Nablus Road. */
export const amud:Sheet=(u,v)=>{
  const [x,z]=city(562,336),s=Math.sin(-2.42),c=Math.cos(-2.42)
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
