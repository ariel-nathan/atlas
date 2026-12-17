import type { MeshBuilder, V3 } from '../../../mesh.ts'

// Balanced for sunlit and shaded stone. Patterned masonry is material 14.
// All local front elevations face south unless rotated by the caller.
export const ash = 0xcdb798, lime = 0xead9b9, marble = 0xefe4cc, trim = 0xddc8a6
export const plinth = 0xb39b80, paving = 0xd0bea3, clay = 0xa66b4a, sand = 0xb08e66
export const ochre = 0xbb9055, wood = 0x845739, shadow = 0x493c36, red = 0x9b5038
export const gold = 0xe5b550, bronze = 0xa97636, water = 0x498986, white = 0xeadbc6
export const east = Math.PI / 2

export function stonework(draw: (m: MeshBuilder) => void) {
  return (m: MeshBuilder) => {
    const original = m.material
    m.material = 14
    draw(m)
    m.material = original
  }
}

/** Horizontal and vertical coloured inlays. Their adjacent faces supply the depth. */
export function floor(m: MeshBuilder, x: number, y: number, z: number, w: number, d: number, c: number) {
  const a = x-w/2, b = x+w/2, l = z-d/2, h = z+d/2
  m.quad([a,y,h], [b,y,h], [b,y,l], [a,y,l], c)
}

export function front(m: MeshBuilder, x: number, y: number, z: number, w: number, h: number, c: number) {
  const a = x-w/2, b = x+w/2
  m.quad([a,y,z], [b,y,z], [b,y+h,z], [a,y+h,z], c)
}

/** Flat-shaded shaft without end caps, typically seated in a base and neck. */
export function shaft(m: MeshBuilder, x: number, y: number, z: number,
  h: number, base: number, top: number, c: number, sides = 8) {
  const step = 2*Math.PI/sides
  const point = (i: number, r: number, up: number): V3 =>
    [x + Math.sin(step*i)*r, y + up, z + Math.cos(step*i)*r]
  for (let i=0; i<sides; i++)
    m.quad(point(i,base,0),point(i+1,base,0),point(i+1,top,h),point(i,top,h),c)
}

export function column(m: MeshBuilder, x: number, y: number, z: number, h: number,
  r: number, rich = false) {
  const foot = rich ? r*.7 : 0
  if (rich) m.box(x,y+foot/2,z,2.6*r,foot,2.6*r,trim)
  shaft(m,x,y+foot,z,h-1.35*r-foot,r,.8*r,marble,rich ? 8 : 6)
  shaft(m,x,y+h-1.35*r,z,r,.84*r,1.32*r,trim,rich ? 8 : 6)
  m.box(x,y+h-.18*r,z,2.62*r,.36*r,2.62*r,lime)
}

/** One row between two pier centres. */
export function row(m: MeshBuilder, y: number, z: number, w: number, n: number,
  h: number, r: number, rich = false) {
  for (let i=0; i<=n; i++) column(m,w*(i/n-.5),y,z,h,r,rich)
}

/** Shallow two-slope roof with a timber soffit, pale fascia, and a ridge along X. */
export function roof(m: MeshBuilder, x: number, y: number, z: number,
  w: number, d: number, rise: number, c = clay) {
  const a = w/2, b = d/2
  m.push(x,y,z)
  m.box(0,-.27,0,w-.3,.3,d-.3,wood)
  m.box(0,-.1,0,w,.23,d,lime)
  m.material = 0
  for (const sign of [-1,1]) {
    m.push(0,0,0,sign<0 ? Math.PI : 0)
    m.quad([-a,0,b],[a,0,b],[a,rise,0],[-a,rise,0],c)
    m.tri([a,0,b],[a,0,-b],[a,rise,0],trim)
    m.beam([a+.03,.05,b],[a+.03,rise+.07,0],.19,lime)
    m.beam([a+.03,.05,-b],[a+.03,rise+.07,0],.19,lime)
    m.pop()
  }
  m.box(0,rise+.04,0,w+.22,.14,.24,red)
  m.material = 14
  m.pop()
}

/** Stair climbs north from z + run to z. */
export function stair(m: MeshBuilder, x: number, top: number, z: number,
  width: number, count: number, rise: number, run: number, bottom: number) {
  for (let i=0; i<count; i++) {
    const y = top-i*rise
    m.box(x,(y+bottom)/2,z+(i+.5)*run,width,y-bottom,run,i%3===2 ? paving : trim)
  }
}

/** Pier-to-pier arch with a real opening and a narrow stone band on either face. */
export function arch(m: MeshBuilder, span: number, spring: number, depth: number, h: number) {
  const r = span/2, band = Math.min(.62,r*.26), slices = 12
  const point = (i: number, radius: number, z: number): V3 =>
    [radius*Math.cos(i*Math.PI/slices),spring+radius*Math.sin(i*Math.PI/slices),z]
  for (let i=0; i<slices; i++) {
    const a = point(i,r,depth/2), b = point(i+1,r,depth/2)
    const c = point(i,r,-depth/2), d = point(i+1,r,-depth/2)
    m.quad(a,b,d,c,plinth)
    for (const side of [-1,1]) {
      m.push(0,0,0,side===1 ? 0 : Math.PI)
      m.quad(b,a,[a[0],h,a[2]],[b[0],h,b[2]],ash)
      const z = depth/2+.045
      m.quad(point(i+1,r,z),point(i,r,z),point(i,r+band,z),point(i+1,r+band,z),
        i%2===0 ? lime : trim)
      m.pop()
    }
  }
}

export function olive(m: MeshBuilder, x: number, y: number, z: number, s: number, yaw: number) {
  m.push(x,y,z,yaw)
  m.material = 0
  shaft(m,0,0,0,1.75*s,.27*s,.16*s,wood,5)
  for (let k=0; k<3; k++) {
    m.push(0,0,0,k*2.1)
    m.beam([0,1.17*s,0],[1.15*s,2.54*s,0],.2*s,wood)
    m.sphere(s,(2.77+.33*k)*s,0,1.53*s,(1.14+.1*k)*s,1.45*s,
      [0x76804d,0x69774b,0x8d9158][k],5)
    m.pop()
  }
  m.material = 14
  m.pop()
}

/** A flat-topped house or chamber with a recessed roof behind its parapet. */
export function chamber(m: MeshBuilder, x: number, y: number, z: number,
  w: number, h: number, d: number, c: number) {
  m.push(x,y,z)
  m.box(0,h/2,0,w,h,d,c)
  m.box(0,h-.15,0,w+.24,.22,d+.24,trim)
  floor(m,0,h+.025,0,w-.6,d-.6,paving)
  for (const sign of [-1,1]) {
    m.box(0,h+.18,sign*(d-.3)/2,w,.36,.3,c)
    m.box(sign*(w-.3)/2,h+.18,0,.3,.36,d-.6,c)
  }
  m.pop()
}
