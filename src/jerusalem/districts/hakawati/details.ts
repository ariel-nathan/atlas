import type {MeshBuilder, V3} from '../../../mesh.ts'

export const pi = Math.PI, right = pi / 2
export const ashlar = 14, pavers = 7, clay = 10
export const cream = 0xe5d6b9, stone = 0xcbbc9e, shade = 0x98866c, ochre = 0xac9070
export const iron = 0x383c39, bronze = 0x956e3e, reveal = 0x6e604f, glass = 0x40535a
const beds = [0xd8c4a2,0xdbcdb4,0xd5c5aa,0xcab89c,0xd8c6a7,0xcfc3a9,0xe1ceaf,0xd5bea2]

/** Dimensions in metres between faces, so an outer edge can meet a second wing. */
export function mass(m:MeshBuilder, west:number, east:number, north:number, south:number,
  floor:number, roof:number, color:number) {
  m.box((west+east)/2,(floor+roof)/2,(north+south)/2,east-west,roof-floor,south-north,color)
}

export function panel(m:MeshBuilder, x:number, y:number, z:number, w:number, h:number, color:number) {
  const a = x-w/2, b = x+w/2
  m.quad([a,y,z],[b,y,z],[b,y+h,z],[a,y+h,z],color)
}

export function paving(m:MeshBuilder, x:number, y:number, z:number, w:number, d:number, color:number) {
  const a = x-w/2, b = x+w/2, c = z+d/2, e = z-d/2
  m.quad([a,y,c],[b,y,c],[b,y,e],[a,y,e],color)
}

/** Shallow dressed headers catch the light across the closest wall planes. */
export function courses(m:MeshBuilder, left:number, end:number, low:number, high:number, rows:number) {
  const rise = (high-low)/rows
  for(let j=0;j<rows;j++) {
    const y = low+j*rise+.009
    let i = j*5+3, a = left
    while(a<end) {
      const proposed = a+.77+(i*11%17)*.016-(a===left && j%2 ? .38 : 0)
      const b = proposed>end-.26 ? end : proposed
      const r = b-.009, l = a+.009, h = y+rise-.018
      const depth = .019+(i%3)*.004
      const p:V3 = [l+.015,y+.017,depth], q:V3 = [r,y+.017,depth]
      m.quad(p,q,[r,h,depth],[l+.015,h,depth],beds[(i*3+j)%beds.length])
      m.quad([l,y,0],[r,y,0],q,p,0xac987e)
      m.quad([l,y,0],p,[l+.015,h,depth],[l,h,0],0xcbba9d)
      a=b
      i++
    }
  }
}

// Frames face +Z. Depth includes the soffit. A negative back plane recesses
// the glazing behind the wall when the surrounding masonry has a real opening.
export function arch(m:MeshBuilder, x:number, y:number, back:number, r:number, stem:number,
  band:number, depth:number, color:number, count=9, dress=false) {
  const z = back+depth, top = y+stem
  const point = (a:number, radius:number, d:number):V3 =>
    [x-Math.cos(a)*radius,top+Math.sin(a)*radius,d]
  const base:V3 = [x,top,back]
  panel(m,x,y,back,r*2,stem,color)
  for(let i=0;i<count;i++) {
    const a = pi*i/count, b = pi*(i+1)/count
    const key = dress && i===(count-1)/2
    const face = z+(key ? .066 : 0)
    const out = r+band+(key ? .093 : 0)
    const u = point(a,r,face), v = point(b,r,face)
    const p = point(a,out,face), q = point(b,out,face)
    const l = point(a,r,back), h = point(b,r,back)
    m.tri(base,h,l,color)
    m.quad(l,h,v,u,reveal)
    m.quad(u,v,q,p,key ? 0xecdab7 : beds[(i*3+2)%beds.length])
    m.quad(p,q,point(b,out,back),point(a,out,back),shade)
    if(key) {
      m.quad(point(a,r,back),u,p,point(a,out,back),ochre)
      m.quad(v,point(b,r,back),point(b,out,back),q,ochre)
    }
  }
  for(const side of [-1,1]) {
    const jamb = x+side*(r+band/2)
    m.box(jamb,y+stem/2,back+depth/2,band,stem,depth,stone)
    if(dress) {
      m.box(jamb,top-.035,z-.04,band+.105,.115,.18,cream)
      m.box(jamb,y+.075,z-.063,band+.071,.15,.19,ochre)
    }
  }
}

/** Glazed fan with slender radial bars. Foreground details use shallow quads. */
export function fan(m:MeshBuilder, x:number, y:number, z:number, r:number, n:number,
  color:number, inner=0) {
  for(let i=1;i<n;i++) {
    const a = pi*i/n, u = Math.cos(a), v = Math.sin(a), k = .022
    const p = (distance:number, side:number):V3 =>
      [x+distance*u+side*v*k,y+distance*v-side*u*k,z]
    m.quad(p(inner,-1),p(inner,1),p(r,1),p(r,-1),color)
  }
}

export function light(m:MeshBuilder,x:number,y:number,z:number,r:number,stem:number,
  trim:number, frame:number, dress=false) {
  arch(m,x,y,z,r,stem,trim,.15,glass,dress?13:9,dress)
  panel(m,x,y,z+.018,.053,stem,frame)
  panel(m,x,y+stem-.035,z+.026,2*r,.07,frame)
  for(const f of [.34,.69]) panel(m,x,y+stem*f,z+.013,2*r,.035,frame)
  fan(m,x,y+stem,z+.021,r,4,frame)
  m.box(x,y-.06,z+.063,2*r+trim*2+.112,.132,.279,cream)
}

export function rail(m:MeshBuilder, x:number, y:number, z:number, width:number, n:number,
  h=.89, color=iron) {
  m.box(x,y+h,z,width+.055,.069,.072,color)
  m.box(x,y+.14,z,width,.044,.05,color)
  for(let i=0;i<=n;i++) {
    const rod = i===0 || i===n || i%5===0 ? .048 : .027
    m.box(x-width/2+width*i/n,y+h/2,z,rod,h,rod,color)
  }
}

export function lantern(m:MeshBuilder, x:number, y:number, z:number) {
  m.cylinder(x,y+.02,z,.15,.12,.32,6,0xe6be7d)
  m.cylinder(x,y+.243,z,.039,.196,.13,6,iron)
  m.cylinder(x,y-.19,z,.155,.072,.092,6,iron)
  for(const i of [-1,1]) m.box(x+.102*i,y+.02,z+.081,.024,.333,.026,iron)
  m.cylinder(x,y+.35,z,.046,.034,.12,6,bronze)
}

const greens = [0x617846,0x768550,0x536638,0x95975d,0x65743f,0x424f32]
export function pot(m:MeshBuilder,x:number,y:number,z:number,size:number) {
  m.cylinder(x,y+.291*size,z,.38*size,.24*size,.575*size,9,0xb06442)
  m.cylinder(x,y+.526*size,z,.416*size,.408*size,.112*size,9,0xd18c5c)
  m.cylinder(x,y+.585*size,z,.353*size,.353*size,.024*size,9,0x554238)
  for(let i=0;i<7;i++) {
    const a=i*2.4
    m.sphere(x+Math.cos(a)*.24*size,y+(.79+.091*(i%4))*size,z+Math.sin(a)*.237*size,
      .219*size,(.263+.07*(i%3))*size,.204*size,greens[i%6],5)
  }
}

export function tree(m:MeshBuilder,x:number,y:number,z:number,size:number,open=false) {
  m.push(x,y,z)
  const bark = 0x67523d
  const elbow:V3 = [-.18*size,1.67*size,.09*size]
  m.cylinder(0,.17*size,0,.21*size,.36*size,.34*size,8,bark)
  m.beam([0,0,0],elbow,.37*size,bark)
  for(let i=0;i<7;i++) {
    const a = 2.4*i, u = Math.cos(a), v = Math.sin(a)
    const fork:V3 = [u*.83*size,(2.4+i*.132)*size,v*.85*size]
    m.beam(elbow,fork,size*.157,bark)
    for(const side of [-1,1]) {
      const b:V3 = [(u*1.58+side*v*.38)*size,(3.43+i*.22+.27*side)*size,
        (v*1.68-side*u*.44)*size]
      m.beam(fork,b,.084*size,bark)
      const tip:V3 = [b[0]+u*.39*size,b[1]+size*.58,b[2]+v*.61*size]
      m.beam(b,tip,.043*size,bark)
      if(open && i%2 && side<0) continue
      const r = (open ? .68 : 1.11)*size
      m.sphere(b[0],b[1]+.2*size,b[2],r,r*.82,r*.89,greens[(i*2+side+3)%6],6)
      m.sphere(tip[0],tip[1],tip[2],r*.65,r*.56,r*.73,greens[(i+side+2)%5],5)
    }
  }
  if(!open) m.sphere(0,4.64*size,0,1.72*size,1.49*size,1.58*size,greens[1],7)
  m.pop()
}
