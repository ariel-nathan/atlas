import type { MeshBuilder, V3 } from '../../../mesh.ts'
import type { Point } from '../../types.ts'
import { channel, gihon, siloam } from './places.ts'
import { ash, base, block, chalk, cream, dust, earth, panel, shade, sheet, tree } from './craft.ts'

const clamp = (v: number) => Math.min(1,Math.max(0,v))

/** A short stretch of the Kidron bank, upstream of the Area D plots. */
const slope = (u: number) => -.375*u+.24*Math.max(0,u-5)+.13*Math.max(0,u-11)
  +.076*Math.max(0,-u-6)
export function springGrade(dx: number,dz: number) {
  const [u,v] = gihon.local(dx,dz)
  return slope(u)-.036*v
}

function terrace(m: MeshBuilder,x: number,z: number,w: number,d: number,green: boolean,top?: number) {
  const y = top ?? slope(x-.5*w)+.09
  m.box(x,y-1.76,z,w,3.52,d,green ? 0xa08855 : earth)
  const front = x+.5*w
  for (let j=0; j<5; j++) {
    const n = Math.ceil(d/.95)+j%3
    for (let k=0; k<n; k++) {
      const s = Math.sin(j*3+k)
      m.box(front+.082*j,y-j*.412-.135,z+d*((k+.5)/n-.5),
        .58,.445,d/n+.014,k%3 ? base : ash,s*.14,s*.065)
    }
  }
  // Ragged ends of the stone lines continue into the earth.
  for (const sign of [-1,1]) {
    const a = front-.27, b = x-w/2, v = z+sign*d/2
    const p: V3 = [a,y,v], q: V3 = [b,y,v], r: V3 = [a,top ? -.18 : slope(a)-.18,v+sign*2.61]
    if (sign>0) m.tri(p,q,r,earth)
    else m.tri(q,p,r,earth)
    for (let k=0; k<7; k++) {
      const h = y-.33*k
      m.box(a,h-.49,v+sign*(.24+k*.36),.68,1.31,.57,k%3 ? ash : base,k*.11)
    }
  }
  if (green) {
    for (let i=0; i<3; i++) {
      const u = x+(i-1)*w/3.5
      sheet(m,u,y+.033,z,w*.21,d-.61,0x846740)
      for (let k=0; k<d-1; k++) if ((i+k)%6)
        m.sphere(u+.11*Math.cos(k),y+.21,z-d/2+.8+k,.48,.53,.6,
          i%2===0 ? 0x758040 : 0x808c4d,5)
    }
  } else {
    tree(m,x-.26,y,z-2.3,1,.83)
    tree(m,x+.38,y,z+2.38,2,1.1)
  }
}

export function spring(m: MeshBuilder) {
  m.push(0,0,0,0,Math.atan(.036))
  terrace(m,-14.04,-4.12,5.36,14.7,false)
  terrace(m,-14.51,10.39,5.25,10.71,true)
  terrace(m,-8.17,-7,5.25,13.13,true)
  terrace(m,-8.51,6.97,5.25,10.8,false)
  terrace(m,-2.48,10.05,4.93,9.27,true)
  // Older fallen stone on the bank. The break between rocks is illustrative.
  for (const sign of [-1,1]) {
    for (let i=0; i<26; i++) {
      const x = -2.12+4.86*Math.sin(i*7.31)
      const z = sign*(2.45+1.17*Math.cos(i)+.098*i)
      const size = .63+.73*Math.abs(Math.cos(i*1.74))
      m.box(x,slope(x)+Math.abs(Math.cos(i*9))*.58,z,1.25*size,1.35*size,size,
        i%3===0 ? ash : base,.38*Math.sin(i),.16*Math.cos(i),-.29)
    }
  }
  block(m,-2.74,.78,0,2.67,2.22,3.6,base)
  m.push(-1.39,.16,0,Math.PI/2)
  panel(m,0,0,0,1.75,1.1,shade)
  m.pop()
  m.box(-1.81,1.53,0,2.71,.62,3.53,ash,-.21,.14,-.21)
  m.cylinder(-.22,.18,0,.92,.94,.14,12,0x506e62)
  for (let i=0; i<61; i++) {
    const x = 2.02+7.11*Math.abs(Math.sin(i*3.91)), z = 14.66*Math.sin(i*1.63)
    const c = i%4 ? 0x919353 : ash
    m.sphere(x,slope(x)+.11,z,.42,.39+.22*Math.cos(i),.47,c,5)
  }
  m.pop()
}

export const basinLevel = 629.85

/** Carry the higher collection point down into the lower hollow.
 * Heights refer to the mesh support. Both visible surfaces are higher. */
export function basinGrade(dx: number,dz: number) {
  const [u,v] = siloam.local(dx,dz)
  const upper = Math.max(clamp((-u-32)/10),clamp((-v-11)/16))
  return upper*4.1-.31*Math.max(0,u-4)*clamp((v+20)/45)
}

function pool(m: MeshBuilder,x: number,y: number,z: number,margin: Point[],weight: number) {
  m.push(x,y,z)
  const wet = (p: Point): V3 => [p[0],0,p[1]]
  const inset = ([u,v]: Point): V3 => [.89*u,0,.89*v]
  m.material = 15
  for (let i=0; i<margin.length; i++) {
    const a = margin[i], b = margin[(i+1)%margin.length]
    m.quad(wet(b),wet(a),inset(a),inset(b),0x425e52)
    m.tri([0,0,0],inset(b),inset(a),0x527d70)
  }
  m.material = 0
  for (let i=0; i<margin.length; i++) {
    const a = margin[i], b = margin[(i+1)%margin.length]
    const dx = b[0]-a[0], dz = b[1]-a[1], n = Math.ceil(Math.hypot(dx,dz)/1.24)
    const yaw = Math.atan2(-dz,dx)
    for (let j=0; j<n; j++) {
      const t = (j+.5)/n
      const h = .24+weight+.13*Math.cos(5*j+i)
      m.box(a[0]+dx*t,h*.5-1,a[1]+dz*t,Math.hypot(dx,dz)/n+.045,
        2+h,weight+.52,j%3 ? ash : base,yaw)
    }
  }
  m.pop()
}

export function reservoirs(m: MeshBuilder) {
  // The upper water level is illustrative. There is no later colonnade.
  block(m,-52,1.61,-37,24.74,5.11,19.88,ash)
  sheet(m,-52,4.21,-37,24.59,19.75,dust)
  pool(m,-52,4.55,-37,[[-9,-6],[7,-6],[9,-3],[9,5],[6,6],[-9,6]],.46)
  block(m,-53,5.02,-45,14.81,2.25,2.32,base)
  block(m,-53,6.21,-45,15.34,.46,2.65,ash)
  panel(m,-53,4.61,-43.79,1.58,1.23,shade)
  tree(m,-42.16,4.19,-43.39,2)
  tree(m,-62.48,4.19,-30.11,1,.78)
  // Lower margins describe bank and silt, without the much later stairs.
  pool(m,-15,.4,10,[[-17,-14],[-12,-20],[3,-21],[14,-16],[15,-8],[15,19],
    [8,23],[-9,24],[-16,18],[-19,6]],.25)
  for (let i=0; i<8; i++) {
    const v = i*4.82-6.2
    const top = 2.66-.084*i
    block(m,4.73,top-5.5,v,10.12,11,4.87,base)
    block(m,.031,top-.54,v,1.19,1.23,4.85,ash)
    m.box(4.71,top+.07,v,8,.19,4.82,dust)
    for (let j=0; j<5; j++) {
      const u = 9.68+.72*j
      block(m,u,top-1.81-j*1.57,v,1.78,3.61,4.82,j%2 ? base : ash)
    }
    for (let j=0; j<4; j++) m.box(1.45+j*1.86,top+.19,v+.86*Math.cos(j),1.52,
      .26,1.08,j%2 ? ash : base,.24*Math.sin(i+j))
  }
  // Pockets of reeds and loose stone along the side where silt collects.
  for (let k=0; k<9; k++) {
    const a = -12.3+11.44*Math.sin(k*1.42), b = 34.69+.81*Math.cos(k*3.4)
    for (let i=0; i<11; i++) {
      const x = a+1.78*Math.cos(i*3.77+k), z = b+.83*Math.sin(i*11.12-k)
      const h = .42+.34*Math.sin(i*6.61+k)
      if (i%3===0) {
        m.box(x,.06,z,.61,.4,.42,i%2 ? ash : base,i*.304,.36)
      } else {
        for (let j=-1; j<=1; j++)
          m.box(x,.27+h*.5,z,.146,h+.86,.18,k%3 ? 0x878b49 : 0x9f924c,0,.34*j,.26*j)
      }
    }
  }
  // A rough bank on the west. The walk down to the lower basin comes
  // through the gap at its northern end.
  for (let i=0; i<25; i++) {
    const x = -43.1+.71*Math.sin(4.11+i*.34), z = 2.34+1.32*i
    const top = 2.66+.16*Math.sin(i*7.42)
    block(m,x-2.9,top-2.1,z,5.88,4.19,1.39,earth)
    for (let j=0; j<6; j++) {
      const u = x+.19*j+.09*Math.cos(i)
      m.box(u,top-.24-j*.43,z,.93,.51,1.34,
        (i+j)%4 ? ash : base,.14*Math.sin(i+j))
    }
  }
  tree(m,-45.64,2.51,6.21,1,.94)
  tree(m,-45.14,2.51,27.8,2,1.18)
  tree(m,-47.02,2.51,19.51,3,.72)
  for (let i=0; i<17; i++) {
    const x = -38.92+.47*Math.cos(i*3.53), z = 4.36+1.54*i
    m.sphere(x,.13,z,.82,.78,.94,i%4 ? 0x919650 : earth,5)
  }
}

/** The plaster channel and a small possible plot on the eastern slope. */
export function runnelGrade(dx: number,dz: number) {
  const [x,z] = channel.local(dx,dz)
  return z*.027-.21*Math.max(0,x-3)+.18*Math.max(0,-x-4)
}

export function runnel(m: MeshBuilder) {
  m.push(0,0,0,0,-Math.atan(.027))
  for (let i=-8; i<=8; i++) {
    const v = i*1.77
    block(m,0,-.34,v,1.93,1.12,1.77,base)
    sheet(m,0,.228,v,.52,1.77,chalk)
    for (const s of [-1,1]) {
      block(m,s*.649,.46,v,.58,.53,1.77,ash)
      m.box(s*.35,.475,v,.094,.537,1.77,chalk,0,0,-s*.192)
      m.box(s*.63,.73,v,.55,.106,1.76,cream)
    }
  }
  terrace(m,-5,1,4.12,12.37,false,1.08)
  tree(m,-1.92,-.14,-8,3,.93)
  for (let i=0; i<3; i++) {
    const x = 3.64+2.07*i, top = .28-.37*i
    m.box(x,top-.91,1,1.99,1.82,19.76-i*2,dust)
    for (let j=0; j<9-i; j++)
      m.sphere(x,top+.16,2*j-7+i,.67,.44,.84,i%2 ? 0x7b7c3f : 0x8f8a4a,5)
  }
  m.pop()
}
