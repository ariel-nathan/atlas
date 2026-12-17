/** Right-handed geometry, +Y up. Positions are in metres. */
export type V3 = [number, number, number]
export interface MeshData {
  /** xyz, unit normal xyz, sRGB rgb, material ID */
  vertices: Float32Array
  indices: Uint32Array
}
export interface Instance {
  kind: 'box' | 'sphere' | 'cylinder' | 'cone' | 'taper'
  x: number; y: number; z: number
  w: number; h: number; d: number
  color: number
  yaw?: number; rx?: number; rz?: number
  material?: number
}

export const VERTEX_STRIDE = 10
const ringCache = new Map<number, Float64Array>()

/** Reuse exact seam coordinates, including the wraparound vertex. */
function circle(n: number) {
  let ring = ringCache.get(n)
  if (ring) return ring
  ring = new Float64Array((n + 1) * 2)
  for (let i = 0; i < n; i++) {
    const angle = 2 * Math.PI * i / n
    ring[i * 2] = Math.sin(angle)
    ring[i * 2 + 1] = Math.cos(angle)
  }
  ring[n * 2 + 1] = 1
  if (n <= 128) ringCache.set(n, ring)
  return ring
}

/** Indexed, flat-shaded mesh writer. The transform stack contains rigid 3×4
 * row-major matrices, so the rotation also transforms unit normals. */
export class MeshBuilder {
  material = 0
  private vertices = new Float32Array(256 * VERTEX_STRIDE)
  private indices = new Uint32Array(384)
  private nv = 0
  private ni = 0
  private stack = [new Float64Array([1,0,0,0, 0,1,0,0, 0,0,1,0])]
  private level = 0
  private matrix = this.stack[0]
  get vertexCount() { return this.nv }
  get indexCount() { return this.ni }

  /** Local rotation is Ry(yaw) · Rx(rx) · Rz(rz), in radians. */
  push(x: number, y: number, z: number, yaw = 0, rx = 0, rz = 0) {
    const a = this.matrix
    const b = this.stack[++this.level] ??= new Float64Array(12)
    const cy = Math.cos(yaw), sy = Math.sin(yaw)
    const cx = Math.cos(rx), sx = Math.sin(rx)
    const cz = Math.cos(rz), sz = Math.sin(rz)
    const xx = cy*cz + sy*sx*sz, xy = sy*sx*cz - cy*sz, xz = sy*cx
    const yx = cx*sz, yy = cx*cz, yz = -sx
    const zx = cy*sx*sz - sy*cz, zy = cy*sx*cz + sy*sz, zz = cy*cx
    for (let i = 0; i < 12; i += 4) {
      const u = a[i], v = a[i+1], w = a[i+2]
      b[i] = u*xx + v*yx + w*zx
      b[i+1] = u*xy + v*yy + w*zy
      b[i+2] = u*xz + v*yz + w*zz
      b[i+3] = u*x + v*y + w*z + a[i+3]
    }
    this.matrix = b
    return this
  }

  pop() {
    if (this.level === 0) throw new RangeError('MeshBuilder.pop() without a matching push()')
    this.matrix = this.stack[--this.level]
    return this
  }

  private reserve(nv: number, ni: number) {
    const n = (this.nv + nv) * VERTEX_STRIDE
    if (n > this.vertices.length) {
      const buffer = new Float32Array(Math.max(n, this.vertices.length * 2))
      buffer.set(this.vertices)
      this.vertices = buffer
    }
    if (this.ni + ni > this.indices.length) {
      const buffer = new Uint32Array(Math.max(this.ni + ni, this.indices.length * 2))
      buffer.set(this.indices)
      this.indices = buffer
    }
  }

  private vertex(x: number, y: number, z: number, nx: number, ny: number, nz: number,
    r: number, g: number, b: number, material: number) {
    const m = this.matrix, v = this.vertices, i = this.nv++ * VERTEX_STRIDE
    v[i] = m[0]*x + m[1]*y + m[2]*z + m[3]
    v[i+1] = m[4]*x + m[5]*y + m[6]*z + m[7]
    v[i+2] = m[8]*x + m[9]*y + m[10]*z + m[11]
    v[i+3] = nx; v[i+4] = ny; v[i+5] = nz
    v[i+6] = r; v[i+7] = g; v[i+8] = b; v[i+9] = material
  }

  /** Emit one face without allocating point or normal arrays. */
  private face(ax: number, ay: number, az: number, bx: number, by: number, bz: number,
    cx: number, cy: number, cz: number, color: number,
    dx?: number, dy = 0, dz = 0) {
    const ux = bx-ax, uy = by-ay, uz = bz-az
    const vx = cx-ax, vy = cy-ay, vz = cz-az
    const x = uy*vz - uz*vy, y = uz*vx - ux*vz, z = ux*vy - uy*vx
    const len = Math.sqrt(x*x + y*y + z*z)
    if (len === 0) {
      // Tapered paths and roof ridges can collapse a quad edge to one point.
      if (dx !== undefined) this.face(ax,ay,az,cx,cy,cz,dx,dy,dz,color)
      return
    }
    if (dx !== undefined && ((ax === dx && ay === dy && az === dz) ||
      (cx === dx && cy === dy && cz === dz))) dx = undefined
    const m = this.matrix
    const nx = (m[0]*x+m[1]*y+m[2]*z)/len
    const ny = (m[4]*x+m[5]*y+m[6]*z)/len
    const nz = (m[8]*x+m[9]*y+m[10]*z)/len
    const r = (color>>>16 & 255)/255, g = (color>>>8 & 255)/255, b = (color & 255)/255
    this.reserve(dx === undefined ? 3 : 4, dx === undefined ? 3 : 6)
    const base = this.nv, idx = this.indices, mat = this.material
    this.vertex(ax,ay,az,nx,ny,nz,r,g,b,mat)
    this.vertex(bx,by,bz,nx,ny,nz,r,g,b,mat)
    this.vertex(cx,cy,cz,nx,ny,nz,r,g,b,mat)
    idx[this.ni++] = base; idx[this.ni++] = base+1; idx[this.ni++] = base+2
    if (dx !== undefined) {
      this.vertex(dx,dy,dz,nx,ny,nz,r,g,b,mat)
      idx[this.ni++] = base; idx[this.ni++] = base+2; idx[this.ni++] = base+3
    }
  }

  tri(a: V3, b: V3, c: V3, color: number) {
    this.face(a[0],a[1],a[2], b[0],b[1],b[2], c[0],c[1],c[2], color)
    return this
  }

  quad(a: V3, b: V3, c: V3, d: V3, color: number) {
    this.face(a[0],a[1],a[2], b[0],b[1],b[2], c[0],c[1],c[2], color, d[0],d[1],d[2])
    return this
  }

  box(x: number, y: number, z: number, w: number, h: number, d: number,
    color: number, yaw = 0, rx = 0, rz = 0) {
    this.push(x,y,z,yaw,rx,rz)
    const a = w/2, b = h/2, c = d/2
    this.face(-a,-b,c, a,-b,c, a,b,c, color, -a,b,c)
    this.face(a,-b,-c, -a,-b,-c, -a,b,-c, color, a,b,-c)
    this.face(a,-b,c, a,-b,-c, a,b,-c, color, a,b,c)
    this.face(-a,-b,-c, -a,-b,c, -a,b,c, color, -a,b,-c)
    this.face(-a,b,c, a,b,c, a,b,-c, color, -a,b,-c)
    this.face(-a,-b,-c, a,-b,-c, a,-b,c, color, -a,-b,c)
    return this.pop()
  }

  beam(a: V3, b: V3, width: number, color: number, depth = width) {
    const x = b[0]-a[0], y = b[1]-a[1], z = b[2]-a[2]
    const length = Math.sqrt(x*x + y*y + z*z)
    if (!length) return this
    return this.box(a[0]+x/2, a[1]+y/2, a[2]+z/2, width, length, depth,
      color, Math.atan2(x,z), Math.atan2(Math.sqrt(x*x+z*z),y))
  }

  /** Reuse each cap's center and perimeter vertices across the triangle fan.
   * The side vertices stay separate because their normals differ. */
  private cap(ring: Float64Array, n: number, radius: number, y: number, sign: number, color: number) {
    const m = this.matrix, nx = m[1]*sign, ny = m[5]*sign, nz = m[9]*sign
    const r = (color>>>16 & 255)/255, g = (color>>>8 & 255)/255, b = (color & 255)/255
    this.reserve(n+1, n*3)
    const center = this.nv, idx = this.indices
    this.vertex(0,y,0,nx,ny,nz,r,g,b,this.material)
    for (let i = 0; i < n; i++) {
      const a = this.nv, next = i+1 < n ? a+1 : center+1
      this.vertex(ring[i*2]*radius,y,ring[i*2+1]*radius,nx,ny,nz,r,g,b,this.material)
      idx[this.ni++] = center
      idx[this.ni++] = sign > 0 ? a : next
      idx[this.ni++] = sign > 0 ? next : a
    }
  }

  cylinder(x: number, y: number, z: number, topRadius: number, bottomRadius: number,
    height: number, sides: number, color: number, yaw = 0, rx = 0, rz = 0,
    caps: 'both'|'top'|'bottom'|'none' = 'both') {
    this.push(x,y,z,yaw,rx,rz)
    const n = Math.max(3, sides | 0), ring = circle(n)
    const h = height/2, a = topRadius, b = bottomRadius
    // Rings stacked on a common edge need only the visible end faces.
    if (b && (caps==='both'||caps==='bottom')) this.cap(ring,n,b,-h,-1,color)
    if (a && (caps==='both'||caps==='top')) this.cap(ring,n,a,h,1,color)
    for (let j = 0; j < n*2; j += 2) {
      const u = ring[j], v = ring[j+1], s = ring[j+2], t = ring[j+3]
      if (!a) this.face(b*u,-h,b*v, b*s,-h,b*t, 0,h,0, color)
      else if (!b) this.face(0,-h,0, a*s,h,a*t, a*u,h,a*v, color)
      else this.face(b*u,-h,b*v, b*s,-h,b*t, a*s,h,a*t, color, a*u,h,a*v)
    }
    return this.pop()
  }

  sphere(x: number, y: number, z: number, rx: number, ry: number, rz: number,
    color: number, detail = 6) {
    const n = Math.max(3, detail | 0), ring = circle(n)
    const bands = Math.max(2, Math.round(n / 4) * 2)
    this.push(x,y,z)
    let bottom = -ry, r0 = 0
    for (let i = 1; i <= bands; i++) {
      const angle = i*Math.PI/bands
      const top = -ry*Math.cos(angle), r1 = i === bands ? 0 : Math.sin(angle)
      for (let j = 0; j < 2*n; j += 2) {
        const u = rx*ring[j], v = rz*ring[j+1], s = rx*ring[j+2], t = rz*ring[j+3]
        if (i === 1) this.face(0,bottom,0, s*r1,top,t*r1, u*r1,top,v*r1, color)
        else if (i === bands) this.face(u*r0,bottom,v*r0, s*r0,bottom,t*r0, 0,top,0, color)
        else this.face(u*r0,bottom,v*r0, s*r0,bottom,t*r0, s*r1,top,t*r1, color, u*r1,top,v*r1)
      }
      bottom = top; r0 = r1
    }
    return this.pop()
  }

  /** Apply the current transform, preserving source vertex colors and materials. */
  append(data: MeshData) {
    const v = data.vertices, idx = data.indices
    if (v.length % VERTEX_STRIDE) throw new RangeError('Invalid mesh vertex stride')
    const count = v.length / VERTEX_STRIDE, offset = this.nv
    this.reserve(count, idx.length)
    if (this.level === 0) {
      this.vertices.set(v, offset*VERTEX_STRIDE)
      this.nv += count
    } else {
      const m = this.matrix
      for (let i = 0; i < v.length; i += VERTEX_STRIDE) {
        const x = v[i+3], y = v[i+4], z = v[i+5]
        this.vertex(v[i], v[i+1], v[i+2], m[0]*x + m[1]*y + m[2]*z,
          m[4]*x + m[5]*y + m[6]*z, m[8]*x + m[9]*y + m[10]*z,
          v[i+6], v[i+7], v[i+8], v[i+9])
      }
    }
    for (let i = 0; i < idx.length; i++) this.indices[this.ni++] = offset + idx[i]
    return this
  }

  build(): MeshData {
    return { vertices: this.vertices.slice(0,this.nv*VERTEX_STRIDE), indices: this.indices.slice(0,this.ni) }
  }
}

/** Unit-size white geometry for GPU instancing. */
export function primitive(kind: Instance['kind']): MeshData {
  const m = new MeshBuilder(), white = 0xffffff
  switch (kind) {
    case 'box': return m.box(0,0,0,1,1,1,white).build()
    case 'sphere': return m.sphere(0,0,0,.5,.5,.5,white,8).build()
    case 'cylinder': return m.cylinder(0,0,0,.5,.5,1,8,white).build()
    case 'cone': return m.cylinder(0,0,0,0,.5,1,8,white).build()
    case 'taper': return m.cylinder(0,0,0,.5,.38,1,8,white).build()
  }
}
