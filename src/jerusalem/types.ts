import type {MeshBuilder} from '../mesh.ts'

/** A geographic anchor owns a landmark. The lead supplies terrain elevation
 * and centre translation. Model geometry is in metres, east, up, south. */
export interface Landmark {
  id: string
  name: string
  lon: number
  lat: number
  /** Horizontal radius in metres for replacing approximate map buildings. */
  clear: number
  /** Camera distance for a view of this landmark. */
  range: number
  /** Radians from south towards east, location of camera relative to subject. */
  yaw?: number
  /** A public-facing observation, with any material uncertainty made clear. */
  note: string
  /** Optional vertical ground offset relative to this anchor in local metres.
   * The supplied coordinates are world-aligned east and south offsets. */
  footing?(east:number,south:number):number
  /** Model at local origin, bottom y=0. Include a short below-grade skirt. */
  build(mesh:MeshBuilder): void
}

export interface District {
  id: string
  name: string
  issue: string
  /** Human-readable account of the modeled district, at most 240 characters. */
  summary: string
  /** Plausible, simulated daily activities with local context. */
  activities: string[]
  landmarks: Landmark[]
}

export const ORIGIN={lon:35.231,lat:31.777,height:750} as const
/** Geometry exchange in tangent metres east, south. Heights use local metres
 * above the tangent plane through ORIGIN, incorporating the curvature term. */
export type Point=[x:number,z:number]
export type Ground=(x:number,z:number)=>number
export interface Building {points:Point[];height:number;id:number;kind?:string;holes?:Point[][]}
export interface Road {points:Point[];width:number;kind:string;id:number;oneway?:boolean}
export interface Area {points:Point[];kind:string;id:number}
export interface Plan {buildings:Building[];roads:Road[];areas:Area[];trees:Point[]}
