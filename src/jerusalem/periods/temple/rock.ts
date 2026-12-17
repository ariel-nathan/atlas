import type { MeshBuilder, V3 } from '../../../mesh.ts'
import { ash, column, east, front, lime, olive, paving, plinth, sand, shaft, shadow,
  stonework, trim, wood } from './stone.ts'

/** Uneven, roughly dressed ledges with a surviving ridge on the upper face. */
function ledge(m: MeshBuilder, x: number, y: number, z: number, w: number, h: number, d: number,
  seed: number) {
  const shift = Math.sin(seed)*Math.min(.43,w*.13)
  const a = w/2, b = d/2, k = Math.min(.84,h*.14)
  const base: V3[] = [[-a,0,b],[a,0,b],[a,0,-b],[-a,0,-b]]
  const top: V3[] = [[-a+shift,h-k,b*.91],[a+shift,h-.6*k,b*.84],[a,h,-b],[-a,h,-b]]
  m.push(x,y,z)
  m.material = 0
  for (let i=0; i<4; i++) m.quad(base[i],base[(i+1)%4],top[(i+1)%4],top[i],
    [0xb49e83,0xc6ac8e,0xc3ab8f,0xad9379][(i+seed)%4])
  m.tri(top[0],top[1],top[2],paving)
  m.tri(top[0],top[2],top[3],trim)
  m.material = 14
  m.pop()
}

function vineyard(m: MeshBuilder, x: number, z: number, width: number, depth: number) {
  m.push(x,0,z)
  m.material = 0
  m.box(0,.32,0,width,.69,depth,0x95704f)
  m.material = 14
  for (const sign of [-1,1]) {
    m.box(0,.52,sign*depth/2,width+.67,1.19,.51,plinth)
    m.box(sign*width/2,.5,0,.67,1.14,depth,ash)
  }
  for (let i=0; i<Math.floor(depth/2.9); i++) {
    const v = 1.66-depth/2+2.94*i
    m.material = 0
    for (let j=0; j<5; j++) {
      const u = (width-2)*(j/4-.5)
      m.box(u,1.27,v,.16,1.65,.16,wood)
      m.sphere(u,1.79,v,.86+.19*Math.sin(j),.67,.89,j%2 ? 0x768043 : 0x8b8a4b,5)
    }
    m.box(0,1.86,v,width-.91,.11,.13,wood)
    m.material = 14
  }
  m.pop()
}

export const cuttings = stonework(m => {
  m.push(0,0,0,.13)
  m.box(0,-1.59,0,57,3.35,47,sand)
  for (let i=0; i<10; i++) {
    const x = -25.93+i*5.71
    ledge(m,x,-1.76,-20.06,5.94,7.3+Math.sin(2*i)*1.21,7.19,i)
    if (i<4 || i>6) ledge(m,x,-1,-14.88,5.66,4.57+i%2,4.95,i+13)
    if (i<3) ledge(m,x,-1.15,-10.02,5.19,2.81,5.26,i+4)
  }
  for (let i=0; i<6; i++) {
    ledge(m,24.8,-1.42,-10.8+i*5.84,7.41,6.35+Math.cos(i),6.22,i+7)
    ledge(m,-26,-1.55,-5+i*5.21,5.52,4.92+Math.sin(i),5.56,i+6)
  }
  // A small cut face in the northern bank. No personal attribution.
  m.box(2.84,1.96,-15.33,8.93,3.82,2.69,ash)
  front(m,2.84,.33,-13.96,2.13,2.43,shadow)
  m.box(2.84,2.99,-13.89,3.29,.49,.64,trim)
  m.box(2.84,.35,-13.47,3.6,.44,1.62,plinth)
  for (let i=0; i<5; i++) {
    ledge(m,15-i*1.64,.07,11+(i%2)*2.72,1.36,1.16,2.28,i)
    m.box(15-i*1.64,1.12,11+(i%2)*2.72,1.07,.26,1.96,trim)
  }
  vineyard(m,-13.8,6.79,15.73,17.4)
  vineyard(m,12.92,-5.59,12.11,9.19)
  for (const [x,z,s] of [[-16,-5,1.48],[-5,-7,1.2],[1,6,1.45],[4,14,1.05],[17,4,1.28],[-6,18,1.21]])
    olive(m,x,.1,z,s,x*1.43)
  m.pop()
})

function monolith(m: MeshBuilder) {
  m.box(0,.28,0,6.84,.66,6.84,plinth)
  m.box(0,.79,0,6.32,.45,6.32,ash)
  m.box(0,1.21,0,5.89,.42,5.89,trim)
  m.box(0,4.47,0,5.41,6.34,5.41,ash)
  for (let i=0; i<4; i++) {
    m.push(0,0,0,i*east)
    for (const sign of [-1,1]) {
      m.box(2.46*sign,4.38,2.67,.57,5.98,.37,trim)
      shaft(m,.92*sign,1.51,2.68,5.41,.34,.24,trim)
      m.box(.92*sign,1.59,2.67,.92,.24,.71,lime)
      m.box(.92*sign,7.15,2.68,.88,.52,.56,trim)
      for (const dir of [-1,1]) m.cylinder(.92*sign+.28*dir,7.18,3,.117,.117,.31,8,lime,0,east)
    }
    m.pop()
  }
  m.box(0,7.78,0,6.16,.51,6.16,lime)
  m.box(0,8.25,0,6.37,.48,6.37,ash)
  m.box(0,8.57,0,6.85,.27,6.85,trim)
  m.cylinder(0,10.98,0,.03,4.66,4.63,4,ash,Math.PI/4)
}

export const cliff = stonework(m => {
  m.push(0,0,0,-east-.09)
  m.box(4.31,-1.69,0,42.31,3.62,22,plinth)
  for (let i=0; i<9; i++) ledge(m,-14+i*4.71,-1,-8.29,4.99,14.76+Math.sin(i)*1.43,6.31,i)
  for (const [x,h] of [[-13.4,11.6],[-8.7,13.6],[6.31,10.74],[20.57,10.37],[24,9.71]])
    ledge(m,x,-1,-.79,4.24,h,9.81,Math.abs(Math.round(x)))
  // The high, west-facing Doric recess and a band of ten triglyphs.
  m.box(-1.24,1.93,-1.66,11.64,3.87,8.6,ash)
  m.box(-1.24,10.42,-1.76,12,3.83,8.95,ash)
  front(m,-1.24,3.71,-4.86,10.27,4.95,shadow)
  for (const sign of [-1,1]) {
    m.box(-1.24+5.01*sign,6.2,-1.86,.99,4.81,8.64,trim)
    column(m,-1.24+1.54*sign,3.86,1.52,4.68,.43,true)
  }
  m.box(-1.24,8.76,2.69,11.67,.54,.49,trim)
  m.box(-1.24,9.44,2.61,11.52,.87,.62,lime)
  for (let i=0; i<10; i++) {
    const x = 1.22*i-6.72
    m.box(x,9.44,2.95,.54,.83,.26,plinth)
    for (const u of [-.17,0,.17]) front(m,x+u,9.08,3.11,.08,.74,trim)
  }
  m.box(-1.24,10.02,2.62,11.9,.37,1.27,trim)
  m.push(12.43,.11,.21)
  monolith(m)
  m.pop()
  m.pop()
})
