import type { V3 } from '../../../mesh.ts'
import { arch, c, column, doorway, flag, half, pave, portico, roof, rosette, slab, stair, stone, type M } from './forms.ts'

/** Segmented barrel and half-round high lights, open to the central glazing. */
function vaulted(m:M,x:number,z:number,r:number,d:number,sill:number,yaw:number) {
  m.push(x,0,z,yaw)
  stone(m,0,sill/2-.25,0,2*r,sill+.5,d,c.lime)
  const p=(i:number,rad:number,t:number):V3=>[-rad*Math.cos(i*Math.PI/16),sill+rad*Math.sin(i*Math.PI/16),t]
  for(let j=0;j<16;j++) {
    const color=j%4?c.sand:c.cream
    m.quad(p(j,r+.19,d/2),p(j+1,r+.19,d/2),p(j+1,r+.19,-d/2),p(j,r+.19,-d/2),color)
    for(const s of [-1,1]){
      const t=s*d/2,i=s>0?j:j+1,k=s>0?j+1:j
      m.quad(p(i,r*.69,t),p(k,r*.69,t),p(k,r+.19,t),p(i,r+.19,t),c.stone)
      m.tri([0,sill,t],p(k,r*.69,t),p(i,r*.69,t),c.blue)
      if(j%4===0&&j>0)m.beam([0,sill,t],p(j,r*.71,t),.148,c.lime)
    }
  }
  m.box(0,sill-.17,0,2*r+.67,.42,d+.55,c.cream)
  for(const side of [-1,1]){
    const n=Math.round(d/4)
    for(let i=0;i<n;i++){
      const a=d*((i+.5)/n-.5)
      m.box(r*side,sill*.66,a,.17,1.64,1.37,c.shadow)
      m.box((r+.09)*side,sill*.66-.87,a,.32,.17,1.75,c.white)
      m.box(r*side+.17*side,sill*.66,a,.12,1.59,.1,c.wood)
    }
  }
  doorway(m,0,.05,d/2,2.61,3.41,c.green)
  m.pop()
}

/** A low reflecting surface inside the basin, with catches of light that stay
 * fixed to the edge. Water level is illustrative and deliberately low. */
function water(m:M,x:number,z:number,w:number,d:number,h:number) {
  m.box(x,h-.09,z,w,.18,d,c.water)
  for(let j=0;j<Math.floor(w*1.6);j++) {
    const t=2.8*j
    const k=1.07*Math.cos(j)
    flag(m,x+w*.39*Math.sin(t*1.3),h+.013,z+.41*d*Math.sin(t*.91),w*.119+k*.21,.061,
      j%3?0x639796:c.glint)
  }
}

export function baths(m:M) {
  // All dimensions of the pool outside the exposed patch are illustrative.
  slab(m,0,0,11.4,9.8,.174,c.white)
  pave(m,0,.19,0,11.28,9.74,16,13)
  water(m,0,0,10.8,9,.758)
  for(const sign of [-1,1]){
    stone(m,sign*8.64,.79,0,6.49,2.14,21,c.plaster)
    stone(m,0,.75,sign*7.51,10.85,2.22,6.02,c.sand)
    m.box(0,1.95,sign*4.72,11.81,.29,.44,c.white)
    m.box(sign*5.63,1.95,0,.47,.29,9.42,c.white)
    flag(m,sign*6.22,1.887,0,.22,10,c.oxide)
    flag(m,0,1.887,sign*5.42,12.64,.22,c.oxide)
    // Columned walk on the long sides.
    for(let j=-2;j<=2;j++)column(m,sign*7.79,1.86,j*4.29,4.38,.261,c.lime)
    m.box(9.53*sign,6.38,0,4.64,.31,19.11,c.cream)
    m.box(9.53*sign,6.79,0,4.97,.21,19.27,c.clay,0,0,.115*sign)
  }
  // Three 2.4 m bays with an 85 cm seat and the central overflow pipe.
  for(let j=-1;j<=1;j++){
    const x=j*2.67
    m.box(x,.57,4.11,2.4,.88,.85,c.white)
    m.box(x,1.11,4.46,2.4,1.61,.19,c.cream)
  }
  for(let j=-1.5;j<=1.5;j++)m.box(j*2.67,1.01,4.11,.27,1.82,.88,c.lime)
  m.cylinder(0,1.48,4.28,.13,.13,.95,9,c.tile)
  m.cylinder(0,1.97,4.28,.16,.16,.08,9,c.clay)
  m.cylinder(0,2.02,4.28,.103,.103,.039,9,c.deep)
  for(let j=0;j<4;j++)m.box(4.69,.36+.2*j,1.86+j*.72,1.16,.41+.4*j,.73,c.white)
  for(let j=-1;j<=1;j++)rosette(m,j*3.32,1.892,-7.69,1.49,8)
  m.push(0,0,0,Math.PI)
  stair(m,0,.12,10.53,9.86,1.75,10,.41)
  m.pop()
  vaulted(m,-16.32,0,5.21,23.61,7.81,Math.PI)
  vaulted(m,16.36,1.06,4.69,19.8,7.14,Math.PI)
  vaulted(m,1,14.76,4.47,29,7.91,half)
  for(const side of [-1,1]) {
    m.push(16.47*side,0,-13.54)
    stone(m,0,2.21,0,8.67,5.67,6.41,c.stone)
    roof(m,0,5.08,0,9.19,6.66,1.79,c.clay)
    m.pop()
    arch(m,8.74*side,0,-11,1.27,2.79,5.41,5.98,1.82,.31,11)
  }
  m.push(0,0,10.12,Math.PI)
  for(const x of [-6.74,-2.24,2.24,6.74])column(m,x,1.86,0,4.51,.29,c.white,true)
  m.box(0,6.48,0,14.41,.31,1.21,c.lime)
  m.box(0,6.86,0,14.79,.47,1.44,c.rose)
  roof(m,0,7.19,0,15.14,1.96,1.89,c.tile)
  m.pop()
}

/** Closely spaced old basins with a later, much smaller complex to the
 * east. The conjectural domestic ranges avoid restoring five whole stoas. */
export function bethesda(m:M) {
  m.push(-10,0,0,-.071)
  for(const side of [-1,1]){
    const z=side<0?-20.35:22.4,d=side<0?34.24:38.31
    water(m,0,z,46.6,d,side<0?.44:.242)
    stone(m,0,1.09,side<0?-39.24:43.31,53.6,3.45,3.58,c.rough)
    m.box(0,2.83,side<0?-39.24:43.31,53.86,.38,3.79,c.stone)
    for(let i=0;i<3;i++) {
      const step=side<0?-37.07:41.09
      stone(m,0,.81-i*.28,step-i*side*.59,46.67,2.19-i*.49,.61,c.sand)
    }
    stone(m,side*25.07,1.04,2.01,3.77,3.54,79.27,c.stone)
    m.box(side*25.07,2.86,2.01,4,.33,79.36,c.cream)
    for(let j=0;j<15;j++) {
      const a=j*5.17-34.26
      m.box(side*23.12,1.49,a,.61,2.13,1.36,c.rough)
      m.box(side*26.45,3.31,a,.68,.81,1.87,c.sand)
    }
  }
  stone(m,0,1.04,0,47.31,3.62,6.5,c.sand)
  pave(m,0,2.872,0,46.48,6.46,25,4)
  for(const side of [-1,1])m.box(0,3.09,3.02*side,46.37,.51,.46,c.cream)
  for(let i=0;i<8;i++)stone(m,-22.51+i*.76,.69-i*.106,22.61,.78,3.83-.417*i,31.34,c.lime)

  // A broken line of lower supports, with no claim for their date of loss.
  for(let i=0;i<9;i++){
    const z=-32.36+i*6.09
    m.box(-25.11,3.12,z,1.44,.28,1.37,c.lime)
    const h=.48+.54*Math.cos(i*.719)+.58
    m.cylinder(-25.11,3.24+h/2,z,.36,.41,h,9,c.stone)
  }
  m.push(40.24,0,-1.4)
  slab(m,0,0,27,48.11,1.23,c.sand)
  pave(m,0,1.248,0,26.88,48.02,14,22)
  portico(m,4.32,1.18,-.04,-half,34.71,8,5.02,4.63,true,c.cream)
  for(const side of [-1,1]) {
    vaulted(m,0,19.71*side,3.79,18.74,5.41,half)
    for(let i=0;i<2;i++){
      const z=side*(4.76+i*6.81)
      m.box(-4.76,1.51,z,8.61,.54,5.12,c.white)
      water(m,-4.76,z,7.65,4.21,1.816)
      for(const t of [-1,1])m.box(-4.76+4.07*t,1.81,z,.47,.42,5.13,c.lime)
      for(const t of [-1,1])m.box(-4.76,1.81,z+2.33*t,8.17,.42,.47,c.lime)
    }
  }
  m.push(-13.45,0,0,half)
  stair(m,0,1.241,0,5.4,1.759,9,.373)
  m.pop()
  m.pop().pop()
}

export function villa(m:M) {
  // The bathhouse reads as a separate mass about 30 m east of the court.
  m.push(-11,0,0,-.085)
  slab(m,0,0,39.1,35,.125,c.sand)
  pave(m,0,.145,0,18.13,16.83,14,12)
  rosette(m,0,.18,0,5.91,12)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      stone(m,s*14.31,2.4,t*7.92,9.61,5.61,15.84,c.plaster)
      roof(m,s*14.31,5.36,t*7.92,10.03,15.83,1.76,t===1?c.clay:c.tile)
      for(let j=0;j<4;j++)m.box(s*19.12,3.42,t*(j*3.71+1.71),.11,1.15,1.04,c.deep)
    }
    stone(m,0,2.16,s*13.41,18.86,5.28,6.71,c.plaster)
    m.push(0,0,13.41*s,half)
    roof(m,0,5.01,0,7.61,19.3,1.27,c.clay)
    m.pop()
    for(const [x,z,a] of [[7.74*s,0,-half*s],[0,7.61*s,s===1?Math.PI:0]]) {
      m.push(x,0,z,a)
      for(let j=-2;j<=2;j++)column(m,j*2.77,.13,1.67,3.93,.221,c.white)
      m.box(0,4.24,1.67,13.21,.4,.62,c.rose)
      m.box(0,4.51,-.34,13.64,.28,5.17,c.tile,0,.081)
      doorway(m,0,.16,-2.24,2.17,2.77,c.wood)
      m.pop()
    }
  }
  doorway(m,0,.19,16.81,2.34,3.02,c.green)
  m.box(0,.42,0,4.17,.52,4.16,c.lime)
  water(m,0,0,3.61,3.61,.719)
  m.push(31,0,0)
  slab(m,0,0,15.5,19,.176,c.lime)
  vaulted(m,3.41,-1.11,3.81,14.12,4.73,0)
  stone(m,-3.96,2.17,-4.43,7.12,5.19,7.3,c.stone)
  roof(m,-3.96,4.89,-4.43,7.74,7.81,1.41)
  m.box(-3.83,.41,3.41,5.49,.47,6.73,c.cream)
  water(m,-3.83,3.41,4.86,6.11,.682)
  for(const x of [-5.81,-3.39,-.97])column(m,x,.18,8.41,3.4,.24)
  m.box(-3.37,3.78,8.41,6.21,.43,1.11,c.stone)
  m.pop().pop()
}
