import type { Instance, MeshData, V3 } from '../mesh.ts'
import type { BuildingRange } from '../buildings.ts'
import type { Plot } from './geometry.ts'

interface Bounds {
  x0: number; y0: number; z0: number
  x1: number; y1: number; z1: number
}

interface Geometry {
  positions: Float32Array
  indices: Uint32Array
  bounds: Bounds[]
}

/** Keep only XYZ and connectivity after GPU upload. No normals, colors, or
 * references to the large interleaved staging buffer survive in the picker. */
export function compactGeometry(plots: Plot[], mesh: MeshData, ranges: BuildingRange[]): Geometry {
  const src = mesh.vertices
  const positions = new Float32Array(src.length / 10 * 3)
  const indices = mesh.indices.slice()
  const bounds: Bounds[] = []
  for (let i = 0; i < ranges.length; ++i) {
    const range = ranges[i]
    const first = indices[range.firstIndex]
    // The mesh writer emits consecutive vertices for each plot, in index order.
    const end = indices[range.firstIndex + range.indexCount] ?? src.length / 10
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity
    for (let k = first; k < end; k++) {
      const x = src[k * 10], y = src[k * 10 + 1], z = src[k * 10 + 2]
      positions[k * 3] = x; positions[k * 3 + 1] = y; positions[k * 3 + 2] = z
      x0 = Math.min(x0,x); y0 = Math.min(y0,y); z0 = Math.min(z0,z)
      x1 = Math.max(x1,x); y1 = Math.max(y1,y); z1 = Math.max(z1,z)
    }
    range.height = Math.max(0,y1 - plots[range.plot].y)
    bounds.push({ x0,y0,z0,x1,y1,z1 })
  }
  return { positions, indices, bounds }
}

/** Ray parameter at entry, including zero for a ray starting inside a box.
 * Explicit parallel tests avoid infinity times zero on the boundary. */
function slab(x: number, y: number, z: number, dx: number, dy: number, dz: number,
  x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, stop: number) {
  let lo = 0, hi = stop
  if (dx === 0) {
    if (x < x0 || x > x1) return Infinity
  } else {
    const a = (x0 - x) / dx, b = (x1 - x) / dx
    lo = Math.max(lo,Math.min(a,b)); hi = Math.min(hi,Math.max(a,b))
    if (lo > hi) return Infinity
  }
  if (dy === 0) {
    if (y < y0 || y > y1) return Infinity
  } else {
    const a = (y0 - y) / dy, b = (y1 - y) / dy
    lo = Math.max(lo,Math.min(a,b)); hi = Math.min(hi,Math.max(a,b))
    if (lo > hi) return Infinity
  }
  if (dz === 0) {
    if (z < z0 || z > z1) return Infinity
  } else {
    const a = (z0 - z) / dz, b = (z1 - z) / dz
    lo = Math.max(lo,Math.min(a,b)); hi = Math.min(hi,Math.max(a,b))
  }
  return lo <= hi ? lo : Infinity
}

// The dynamic assemblies use boxes transformed by Ry(yaw) * Rz(roll).
// Transforming the ray by the inverse preserves the original depth parameter.
function movingHit(eye: V3, ray: V3, part: Instance, stop: number) {
  const yaw = part.yaw ?? 0, roll = part.rz ?? 0
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cr = Math.cos(roll), sr = Math.sin(roll)
  const x = eye[0] - part.x, y = eye[1] - part.y, z = eye[2] - part.z
  const u = x * cy - z * sy, du = ray[0] * cy - ray[2] * sy
  const w = part.w / 2, h = part.h / 2, d = part.d / 2
  return slab(u * cr + y * sr,y * cr - u * sr,x * sy + z * cy,
    du * cr + ray[1] * sr,ray[1] * cr - du * sr,ray[0] * sy + ray[2] * cy,
    -w,-h,-d,w,h,d,stop)
}

export function buildingPicker(geometry: Geometry, ranges: BuildingRange[],
    dynamic: (plot: number, progress: number, parts: Instance[]) => void) {
  const { positions: pos, indices: ix, bounds } = geometry
  return (eye: V3, ray: V3, progress: number[] = []) => {
    let index = -1, depth = Infinity
    const [x,y,z] = eye, [dx,dy,dz] = ray
    if (dx === 0 && dy === 0 && dz === 0) return { index,depth }
    const parts: Instance[] = []
    for (let i = 0; i < ranges.length; ++i) {
      const range = ranges[i], plot = range.plot
      const f = progress[plot] ?? 1
      if (f <= 0) continue
      parts.length = 0
      dynamic(plot,f,parts)
      for (const part of parts) {
        const t = movingHit(eye,ray,part,depth)
        if (t < depth) { depth = t; index = plot }
      }
      if (f < 1) continue
      const box = bounds[i]
      if (slab(x,y,z,dx,dy,dz,box.x0,box.y0,box.z0,box.x1,box.y1,box.z1,depth) >= depth) continue
      const end = range.firstIndex + range.indexCount
      // Two-sided triangle intersection. Unnormalised rays return a parameter
      // comparable to projected person depth, including off-center clicks.
      for (let j = range.firstIndex; j < end; j += 3) {
        const a = ix[j] * 3, b = ix[j + 1] * 3, c = ix[j + 2] * 3
        const ax = pos[a], ay = pos[a + 1], az = pos[a + 2]
        const ux = pos[b] - ax, uy = pos[b + 1] - ay, uz = pos[b + 2] - az
        const vx = pos[c] - ax, vy = pos[c + 1] - ay, vz = pos[c + 2] - az
        const px = dy * vz - dz * vy, py = dz * vx - dx * vz, pz = dx * vy - dy * vx
        const det = ux * px + uy * py + uz * pz
        if (Math.abs(det) < 1e-11) continue
        const tx = x - ax, ty = y - ay, tz = z - az
        const u = (tx * px + ty * py + tz * pz) / det
        if (u < -1e-8 || u > 1.00000001) continue
        const qx = ty * uz - tz * uy, qy = tz * ux - tx * uz, qz = tx * uy - ty * ux
        const v = (dx * qx + dy * qy + dz * qz) / det
        if (v < -1e-8 || u + v > 1.00000001) continue
        const t = (vx * qx + vy * qy + vz * qz) / det
        if (t >= 0 && t < depth) { depth = t; index = plot }
      }
    }
    return { index,depth }
  }
}
