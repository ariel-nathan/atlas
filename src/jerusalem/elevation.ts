import {WGS84, ecc} from '../earth/geodesy.ts'
import {mix, rad, smooth} from '../math.ts'
import {ORIGIN, type Ground} from './types.ts'

// JDE1. Each grid has an extra margin for the four-tap interpolator.
const grids = [
  {step:30, half:400, fade:10_000, edge:11_940},
  {step:120, half:512, fade:50_000, edge:61_200},
  {step:480, half:672, fade:300_000, edge:320_000}
]
const size = (half:number) => 2 * (2*half + 1)**2
const total = grids.reduce((n, grid) => n + size(grid.half), 16)

const sin = Math.sin(ORIGIN.lat * rad), cos = Math.cos(ORIGIN.lat * rad)
const n = WGS84.a / Math.sqrt(1 - ecc*sin*sin)
const k = ecc / (1 - ecc)
const up = 1 + k*sin*sin, south = 1 + k*cos*cos, cross = k*sin*cos

// Intersect the local up line with the WGS84 ellipsoid in the east/south
// frame. Rationalizing the near root preserves small drops close to town.
function drop(x:number, z:number) {
  const b = n - cross*z, c = x*x + south*z*z
  return c / (b + Math.sqrt(Math.max(0, b*b - up*c)))
}

// Shape-preserving cubic Hermite interpolation. Horizontal water and local
// maxima stay within their sampled bounds, even next to a steep slope.
function slope(a:number, b:number) {
  return a*b > 0 ? 2*a*b / (a+b) : 0
}

function cubic(a:number, b:number, c:number, d:number, t:number) {
  const delta = c - b
  const m0 = slope(b-a, delta), m1 = slope(delta, d-c)
  return b + t*(m0 + t*(3*delta - 2*m0 - m1 + t*(m0 + m1 - 2*delta)))
}

function row(h:DataView, i:number, t:number) {
  return cubic(h.getInt16(i-2,true), h.getInt16(i,true),
               h.getInt16(i+2,true), h.getInt16(i+4,true), t)
}

function layer(data:DataView, grid:typeof grids[number], outer:Ground):Ground {
  const {step, half, fade, edge} = grid
  const stride = (2*half + 1) * 2
  return (x,z) => {
    const ax = Math.abs(x), az = Math.abs(z)
    if (ax >= edge || az >= edge) return outer(x,z)
    const u = x/step + half, v = z/step + half
    const ix = Math.floor(u), iz = Math.floor(v), t = u - ix
    const i = stride*iz + 2*ix
    const h = cubic(row(data,i-stride,t), row(data,i,t), row(data,i+stride,t),
                    row(data,i+2*stride,t), v-iz) * .1
    if (ax <= fade && az <= fade) return h
    // Separable weights avoid a diagonal crease in the corners of each ring.
    const weight = smooth(edge,fade,ax) * smooth(edge,fade,az)
    return mix(outer(x,z), h, weight)
  }
}

/** Filtered EGM2008 relief in metres above the local tangent plane.
 * Outside the survey, follow the same ellipsoid at sea level. */
export function decodeElevation(bytes:ArrayBuffer):Ground {
  const header = new DataView(bytes)
  if (bytes.byteLength !== total || header.getUint32(0) !== 0x4a444531 ||
      header.getInt32(4,true) !== Math.round(ORIGIN.lon * 1e6) ||
      header.getInt32(8,true) !== Math.round(ORIGIN.lat * 1e6) ||
      header.getInt32(12,true) !== ORIGIN.height) {
    throw new Error('Invalid Jerusalem elevation grid or origin')
  }
  let offset = total
  const relief = grids.reduceRight<Ground>((outer, grid) => {
    offset -= size(grid.half)
    return layer(new DataView(bytes, offset, size(grid.half)), grid, outer)
  }, () => 0)
  return (x,z) => relief(x,z) - ORIGIN.height - drop(x,z)
}

export async function loadElevation():Promise<Ground> {
  const response = await fetch('/survey/jerusalem/dem.bin')
  if (!response.ok) throw new Error(`Jerusalem elevation unavailable (HTTP ${response.status})`)
  return decodeElevation(await response.arrayBuffer())
}
