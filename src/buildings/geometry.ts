import type { MeshData } from '../mesh.ts'

export type V = readonly [number, number, number]

export interface Plot {
  x: number
  y: number
  z: number
  yaw: number
  w: number
  d: number
  kind: string
  id: number
}

export interface LightAnchor { x: number; y: number; z: number; plot: number }

export class Rng {
  state: number
  constructor(seed: number) { this.state = seed | 0 }
  next() {
    let a = this.state = (this.state + 0x6d2b79f5) | 0
    a = Math.imul(a ^ (a >>> 15), 1 | a)
    a ^= a + Math.imul(a ^ (a >>> 7), 61 | a)
    return ((a ^ (a >>> 14)) >>> 0) / 4294967296
  }
  range(a: number, b: number) { return a + (b - a) * this.next() }
  pick<T>(values: readonly T[]) { return values[Math.floor(this.next() * values.length)] }
}

export function tone(c: number, f: number) {
  return (Math.min(255, (c >>> 16) * f) << 16) |
    (Math.min(255, ((c >>> 8) & 255) * f) << 8) | Math.min(255, (c & 255) * f)
}

// A flat-shaded mesh writer. Primitives share one set of vertex and index
// buffers. The ten floats are XYZ, unit normal, sRGB and material index.
export class Masonry {
  count = 0
  used = 0
  material = 0
  plot = 0
  lights: LightAnchor[] = []
  private vertices: Float32Array
  ix: Uint32Array
  private x = 0
  private y = 0
  private z = 0
  private sin = 0
  private cos = 1

  constructor(capacity = 16384) {
    this.vertices = new Float32Array(capacity * 10)
    this.ix = new Uint32Array(Math.ceil(capacity * 1.5))
  }

  private grow() {
    const p = new Float32Array(this.vertices.length * 2)
    const ix = new Uint32Array(this.ix.length * 2)
    p.set(this.vertices); ix.set(this.ix)
    this.vertices = p; this.ix = ix
  }

  at(x: number, y: number, z: number, yaw: number, draw: () => void) {
    const x0 = this.x, y0 = this.y, z0 = this.z, s = this.sin, c = this.cos
    this.x += c * x + s * z
    this.z += c * z - s * x
    this.y += y
    this.sin = s * Math.cos(yaw) + c * Math.sin(yaw)
    this.cos = c * Math.cos(yaw) - s * Math.sin(yaw)
    draw()
    this.x = x0; this.y = y0; this.z = z0; this.sin = s; this.cos = c
  }

  light(x: number, y: number, z: number) {
    if (this.lights.at(-1)?.plot === this.plot) return
    this.lights.push({
      x: this.x + x * this.cos + z * this.sin, y: this.y + y,
      z: this.z + z * this.cos - x * this.sin, plot:this.plot
    })
  }

  private vertex(a: V, nx: number, ny: number, nz: number, col: number) {
    const i = this.count * 10, out = this.vertices
    out[i] = this.x + a[0] * this.cos + a[2] * this.sin
    out[i + 1] = this.y + a[1]
    out[i + 2] = this.z + a[2] * this.cos - a[0] * this.sin
    out[i + 3] = nx; out[i + 4] = ny; out[i + 5] = nz
    out[i + 6] = (col >>> 16) / 255
    out[i + 7] = ((col >>> 8) & 255) / 255
    out[i + 8] = (col & 255) / 255
    out[i + 9] = this.material
    this.count++
  }

  face(a: V, b: V, c: V, d: V | null, col: number, lower = col) {
    const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2]
    const u = c[0] - a[0], v = c[1] - a[1], w = c[2] - a[2]
    const nx = y * w - z * v, ny = z * u - x * w, nz = x * v - y * u
    const den = Math.sqrt(nx * nx + ny * ny + nz * nz)
    if (den < 1e-8) return
    const i = this.count
    if ((i + 4) * 10 > this.vertices.length) this.grow()
    const dx = (nx * this.cos + nz * this.sin) / den
    const dy = ny / den
    const dz = (nz * this.cos - nx * this.sin) / den
    this.vertex(a, dx, dy, dz, lower)
    this.vertex(b, dx, dy, dz, lower)
    this.vertex(c, dx, dy, dz, col)
    this.ix[this.used++] = i; this.ix[this.used++] = i + 1; this.ix[this.used++] = i + 2
    if (d) {
      this.vertex(d, dx, dy, dz, col)
      this.ix[this.used++] = i; this.ix[this.used++] = i + 2; this.ix[this.used++] = i + 3
    }
  }

  // Origin is the centre of the footprint at the base of the box.
  box(x: number, y: number, z: number, w: number, h: number, d: number, col: number, lower = col) {
    const l = x - w / 2, r = x + w / 2, f = z + d / 2, b = z - d / 2, t = y + h
    const a: V = [l,y,f], j: V = [r,y,f], k: V = [r,y,b], m: V = [l,y,b]
    const A: V = [l,t,f], J: V = [r,t,f], K: V = [r,t,b], M: V = [l,t,b]
    this.face(a,j,J,A,col,lower); this.face(j,k,K,J,col,lower)
    this.face(k,m,M,K,col,lower); this.face(m,a,A,M,col,lower)
    this.face(A,J,K,M,col); this.face(m,k,j,a,lower)
  }

  taper(x: number, y: number, z: number, w: number, d: number, h: number, tw: number, td: number, col: number, lower = col) {
    const l = x - w / 2, r = x + w / 2, f = z + d / 2, b = z - d / 2, t = y + h
    const u = x - tw / 2, v = x + tw / 2, p = z + td / 2, q = z - td / 2
    const a: V = [l,y,f], j: V = [r,y,f], k: V = [r,y,b], m: V = [l,y,b]
    const A: V = [u,t,p], J: V = [v,t,p], K: V = [v,t,q], M: V = [u,t,q]
    this.face(a,j,J,tw ? A : null,col,lower); this.face(j,k,K,td ? J : null,col,lower)
    this.face(k,m,M,tw ? K : null,col,lower); this.face(m,a,A,td ? M : null,col,lower)
    if (tw && td) this.face(A,J,K,M,col)
  }

  // A front-facing decal, for inset windows, plaques and details on walls.
  panel(x: number, y: number, z: number, w: number, h: number, col: number, lower = col) {
    const l = x - w / 2, r = x + w / 2, t = y + h
    this.face([l,y,z],[r,y,z],[r,t,z],[l,t,z],col,lower)
  }

  beam(a: V, b: V, width: number, col: number, depth = width) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]
    const len = Math.sqrt(dx * dx + dy * dy + dz * dz)
    if (len < 1e-5) return
    const l = Math.sqrt(dx * dx + dz * dz)
    const ux = l > 1e-6 ? dz / l : 1, uz = l > 1e-6 ? -dx / l : 0
    const vx = dy * uz / len, vy = (dz * ux - dx * uz) / len, vz = -dy * ux / len
    const p = (v: V, s: number, t: number): V => [
      v[0] + s * ux * width * .5 + t * vx * depth * .5,
      v[1] + t * vy * depth * .5,
      v[2] + s * uz * width * .5 + t * vz * depth * .5
    ]
    const A = p(a,1,1), B = p(a,-1,1), C = p(a,-1,-1), D = p(a,1,-1)
    const E = p(b,1,1), F = p(b,-1,1), G = p(b,-1,-1), H = p(b,1,-1)
    this.face(A,B,F,E,col); this.face(B,C,G,F,col)
    this.face(C,D,H,G,col); this.face(D,A,E,H,col)
    this.face(D,C,B,A,col); this.face(E,F,G,H,col)
  }

  drum(x: number, y: number, z: number, r: number, h: number, top: number,
      col: number, sides = 10, lower = col, ratio = 1, cap = true) {
    const t = y + h
    let a: V = [x,y,z + r * ratio], b: V = [x,t,z + top * ratio]
    for (let i = 1; i <= sides; i++) {
      const theta = i * 2 * Math.PI / sides
      const s = Math.sin(theta), c = Math.cos(theta) * ratio
      const A: V = [x + r * s, y, z + r * c], B: V = [x + top * s,t,z + top * c]
      this.face(a,A,B,top === 0 ? null : b,col,lower)
      if (cap && top > 0) this.face(b,B,[x,t,z],null,col)
      a = A; b = B
    }
  }

  build(): MeshData {
    return {
      vertices: this.vertices.subarray(0, this.count * 10),
      indices: this.ix.subarray(0, this.used)
    }
  }

}
