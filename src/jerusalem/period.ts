import type {Point,Landmark,Ground} from './types.ts'

/** Survey tangent metres. x is east, z is south from lon 35.231, lat 31.777.
 * Useful over the central city. For survey material use the measured transform.
 */
export function ll(lon:number,lat:number):Point{
  return [(lon-35.231)*94735,(31.777-lat)*110896]
}
export type Style='bronze'|'iron'|'hasmonean'|'roman'|'mamluk'|'contemporary'|'herodian'|'byzantine'|'umayyad'|'medieval'|'ottoman'|'late-ottoman'|'mandate'|'midcentury'
export type Use='dense'|'residential'|'suburb'|'village'|'grove'|'field'|'garden'|'cemetery'|'square'|'ruin'|'water'|'open'
export type Stroke='lane'|'street'|'path'|'rail'|'wall'|'aqueduct'
/** No overlapping development polygons. Open, water, square and garden
 * polygons may overlap built-up areas and will prevent infill inside them. */
export interface Zone {
  name:string
  use:Use
  points:Point[]
  /** Fraction 0–1, relative to a dense 10–14 m courtyard grid. */
  density?:number
  /** Rotation of roof alignment, radians east of south. */
  yaw?:number
  /** Approximate number of storeys. */
  floors?:number
}
export interface Trace {
  name:string
  kind:Stroke
  points:Point[]
  width:number
  /** Only used on heritage masonry, in metres. */
  height?:number
}
export interface Period {
  /** The owner slug and exact issue id. */
  id:string
  issue:string
  /** Historical civil numbering. −701 represents 701 BCE. No year zero. */
  year:number
  style:Style
  /** Short geographic title in English, up to 30 characters. */
  name:string
  /** Describe the place in this year in 1–2 concrete sentences. */
  summary:string
  /** Distinguish uncertainty and sources from geographic facts. */
  evidence:string
  /** Three short, specific observations about visible differences. */
  changes:string[]
  /** All placement is original work in the historical frame. */
  landmarks:Landmark[]
  zones:Zone[]
  routes:Trace[]
  /** Additional individually surveyed or explicit footprint masses. */
  buildings?:{points:Point[];height:number;kind?:string}[]
  /** Reconstruct a local sloping surface from street or hillside surveys.
   * Both functions return metres relative to ORIGIN.height. The callback
   * runs once before anchoring buildings and applying the flat pads. */
  grade?:(base:Ground)=>Ground
  /** Flat area under a large podium, in metres above sea level. */
  pads?:{outline:Point[];altitude:number}[]
}
