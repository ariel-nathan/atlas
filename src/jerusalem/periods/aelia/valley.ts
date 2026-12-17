import type { Point } from '../../types.ts'
import type { V3 } from '../../../mesh.ts'
import { arch, c, column, doorway, flag, half, pave, portico, slab, stone, type M } from './forms.ts'

export const axis=.18
export function valley(x:number,z:number):Point {
  return [216+x*Math.cos(axis)+z*Math.sin(axis),6-x*Math.sin(axis)+z*Math.cos(axis)]
}

// A 6 m orchestra arc and a fragmentary rake rather than rows of finished
// seats. The old structure sits below the wider, easternmost arch.
function steppedBase(m:M) {
  m.push(91.38,0,0)
  slab(m,1.2,0,12.9,14.8,.128,c.sand)
  for(let j=0;j<6;j++) {
    const a=3+.72*j,b=a+.714,h=.49+j*.343
    const p=(r:number,t:number,y:number):V3=>[r*Math.sin(Math.PI*t/18),y,r*Math.cos(Math.PI*t/18)]
    for(let i=j===5?6:0;i<(j===4?14:18);i++) {
      if(j===5&&i>12)break
      m.quad(p(b,i,h),p(b,i+1,h),p(a,i+1,h),p(a,i,h),i%4?c.lime:c.stone)
      m.quad(p(a,i,.11),p(a,i,h),p(a,i+1,h),p(a,i+1,.11),c.rough)
      m.quad(p(b,i+1,.11),p(b,i+1,h),p(b,i,h),p(b,i,.11),c.stone)
      m.quad(p(a,i,.11),p(b,i,.11),p(b,i,h),p(a,i,h),c.stone)
      m.quad(p(a,i+1,h),p(b,i+1,h),p(b,i+1,.11),p(a,i+1,.11),c.rough)
    }
  }
  stone(m,-3.09,.27,0,3,.7,10.5,c.lime)
  for(const side of [-1,1]) {
    stone(m,-2.06,.91,side*4.84,1,1.82,.71,c.stone)
    stone(m,.15,.69,side*3.13,.46,1.38,.37,c.cream)
    for(let i=0;i<5;i++)m.box(.36*i,.16+i*.098,side*5.98,.36,.19+i*.196,.61,c.sand)
  }
  m.pop()
}

export function causeway(m:M) {
  // Foot of the bridge 730.5 m. The deck meets the upper pad at 739 m.
  m.push(0,0,0,axis).push(-42,0,0)
  slab(m,0,0,10,26,.122,c.sand)
  pave(m,0,.149,0,7.97,26,6,13)
  arch(m,0,0,0,4,3.34,7.92,12.11,11.5,.43,17)
  stone(m,-14.43,3.51,0,16.83,9.39,11.02,c.rough)
  // Shorter vaults stand in two rows with mismatched bay widths.
  for(const side of [-1,1]) {
    const count=side<0?12:11
    const w=76.12/count
    for(let j=0;j<count;j++){
      const x=6.03+(j+.5)*w
      arch(m,x,0,side*2.74,w*.37,3.8,7.93,w,5.42,.34,11)
      // The long side walls partially mask the vaults.
      if((j+1)%4===0||j===1)stone(m,x,2.28,side*5.27,w*.77,5.18,.49,c.rough)
      else if(j%3===0)stone(m,x,.34,side*5.28,w*.78,1.11,.51,c.sand)
    }
  }
  stone(m,44.11,3.42,0,76.35,8.64,.58,c.rough)
  stone(m,83.96,3.51,0,4.78,9.37,14.64,c.stone)
  arch(m,92.85,0,0,6.5,.743,7.95,15.87,14.8,.51,21)
  steppedBase(m)
  stone(m,31.35,8.32,0,108.25,.34,11.17,c.lime)
  stone(m,91.36,8.325,0,18.59,.35,14.93,c.lime)
  pave(m,31.17,8.516,0,107.4,9.69,51,6)
  pave(m,92.36,8.523,0,15.97,13.17,9,8)
  for(const s of [-1,1]){
    stone(m,29.85,8.81,5.21*s,105.32,.89,.57,c.sand)
    m.box(29.85,9.29,5.21*s,105.42,.14,.74,c.cream)
    stone(m,91.32,8.82,7.03*s,17.93,.86,.64,c.stone)
    m.box(91.32,9.31,7.03*s,18.07,.16,.77,c.cream)
    for(let i=0;i<=10;i++){
      const x=-22.17+10.38*i
      m.box(x,8.93,5.21*s,.86,1.11,.93,c.lime)
      m.box(x,9.54,5.21*s,1.04,.21,1,c.cream)
    }
  }
  m.pop().pop()
}

/** Clip each rotated paving stone to the raised kerbs. */
function diagonal(m:M) {
  const colors=[c.walk,c.paving,c.sand,0xc9b89f,0xc4af95,0xd7bea5]
  const p=(u:number,v:number):Point=>[(u+v)*Math.SQRT1_2,(v-u)*Math.SQRT1_2]
  for(let i=-16;i<=16;i++)for(let j=-28;j<=28;j++){
    const u=i*2.05+(j%2)*1.025,v=j*1.18
    const [x,z]=p(u,v)
    if(Math.abs(x)>5.2||Math.abs(z)>42)continue
    let pts=[p(u-1.01,v+.578),p(u+1.01,v+.578),p(u+1.01,v-.578),p(u-1.01,v-.578)]
    for(const [idx,limit] of [[0,4],[0,-4],[1,39],[1,-39]]) {
      const q:Point[]=[]
      for(let k=0;k<pts.length;k++) {
        const a=pts[k],b=pts[(k+1)%pts.length]
        const da=(a[idx]-limit)*Math.sign(limit),db=(b[idx]-limit)*Math.sign(limit)
        if(da<=0)q.push(a)
        if(da*db<0){
          const f=da/(da-db)
          q.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])
        }
      }
      pts=q
    }
    const vertex=([x,z]:Point):V3=>[x,.148,z]
    for(let k=2;k<pts.length;k++)m.tri(vertex(pts[0]),vertex(pts[k-1]),vertex(pts[k]),colors[Math.abs(5*i+7*j)%6])
  }
}

function eastFront(m:M) {
  // The propylaeum stops at the envelope of the street. Beyond it, the
  // plan of any building serviced by the entrance remains unknown.
  m.push(13.28,0,0,-half)
  for(const s of [-1,1]) {
    stone(m,s*7.24,3.16,-1.61,9.64,7.41,3.04,c.lime)
    m.box(7.24*s,6.99,-1.61,9.72,.46,3.27,c.cream)
    for(const x of [4.53,7.32,10.11]) m.box(s*x,3.6,-.03,1.61,3.71,.16,c.rose)
    stone(m,s*3.66,.73,.21,1.74,1.21,1.68)
    column(m,s*3.66,1.33,.2,6.48,.426,c.white,true)
  }
  m.box(0,8.02,0,9.42,.53,1.74,c.cream)
  m.box(0,8.41,0,9.75,.28,1.85,c.red)
  m.box(0,8.71,0,10.02,.33,2.12,c.white)
  m.pop()
}

export function valleyStreet(m:M) {
  m.push(0,0,0,axis)
  slab(m,0,0,24,78,.127,c.joint)
  diagonal(m)
  for(const s of [-1,1]) {
    stone(m,4.75*s,-.02,0,1.5,.76,78,c.walk)
    pave(m,4.75*s,.375,0,1.48,78,1,42)
    for(let k=0;k<26;k++)flag(m,4.096*s,.391,3*k-37.5,.184,2.976,c.cream)
  }
  // Rock face behind the west cells. Each deep opening has side reveals.
  stone(m,-17.86,5.11,0,3.67,11.39,78.72,c.rough)
  stone(m,-14.89,8.02,0,4.96,5.71,78.7,c.sand)
  for(let i=0;i<13;i++) {
    const a=i*6-36
    stone(m,-14.16,2.43,a-2.75,4.53,5.88,.58,c.stone)
    m.push(-16,0,a,half)
    doorway(m,0,.53,0,3.06,3.45,i%2?c.wood:c.dark)
    m.pop()
    m.box(-14.18,.2,a,4.57,.68,5.97,c.rough)
    m.box(-12.18,4.51,a,.75,1.11,6,c.lime)
    m.box(-13.72,8.46,a,3.34,4.18,5.88,i%4?c.stone:c.rough)
  }
  stone(m,-14.16,2.43,38.79,4.53,5.88,.58,c.stone)
  portico(m,-8.75,.36,0,half,77,19,6.5,4.98,false)
  for(const s of [-1,1]){
    portico(m,8.75,.36,27.8*s,-half,21,5,6.5,4.98,true,c.lime)
    slab(m,14,14.92*s,16.98,4.01,.34,c.walk)
    pave(m,14,.36,14.92*s,16.7,3.91,9,3)
  }
  portico(m,8.75,.36,0,-half,24,6,6.5,4.98)
  eastFront(m)
  m.pop()
}

/** Building E, before the enlargement of the later third century. An
 * exploratory exterior around a space of at least 20 by 8.5 metres. */
export function civicRooms(m:M) {
  m.push(0,0,0,axis)
  // A hypothetical open forecourt behind the propylaeum. Keep both
  // eastbound passages and the approach to the northern hall clear.
  slab(m,-1.15,18,53.5,25,.162,c.joint)
  pave(m,-1.15,.184,18,53.32,24.81,28,15)
  for(const s of [-1,1]) {
    flag(m,-1,.204,18+s*9.5,46,.36,c.rose)
    flag(m,-1+s*23,.204,18,.36,19.36,c.rose)
    for(const x of [-22,-14,7,21]){
      const z=18+s*8.23
      m.box(x,.36,z,1.33,.34,1.33,c.lime)
      stone(m,x,.94,z,1.09,.87,1.09,c.stone)
      m.box(x,1.42,z,1.24,.19,1.24,c.cream)
    }
  }
  // Interrupted masonry in the western part of the complex. The date of
  // its full enclosure and its relationship to the eastern hall are open.
  m.push(-16,0,-13)
  slab(m,0,0,21.51,18.5,.19,c.sand)
  portico(m,0,.16,6.15,0,19,5,4.92,4.3,false,c.lime)
  for(const s of [-1,1]){
    stone(m,s*9,.98,-1.67,1.56,2.99,13.49,c.rough)
    stone(m,s*9,2.94,-4.15,1.53,1.34,8.5,c.stone)
    stone(m,s*9,4.48,-6.1,1.53,1.94,4.55,c.lime)
    stone(m,s*6.86,2.29,-7.21,4.46,6.05,2.31,c.stone)
  }
  arch(m,0,0,-7.21,2.44,2.81,6.14,9.41,2.31,.42,13)
  m.pop()
  m.push(15,0,-15)
  slab(m,0,6,38.2,24,.152,c.sand)
  pave(m,0,.168,10,37.85,14.6,22,9)
  stone(m,0,5.04,0,22.41,11.09,10.91,c.lime)
  m.box(0,5.62,0,22.89,.28,11.3,c.sand)
  m.box(0,10.73,0,22.93,.35,11.61,c.cream)
  m.box(0,11.13,0,22.71,.47,11.31,c.stone)
  for(const side of [-1,1]){
    m.push(0,0,0,side<0?Math.PI:0)
    for(let i=-2;i<=2;i++) {
      const x=i*4.17
      m.box(x,8.13,5.51,1.67,2.79,.12,c.shadow)
      m.box(x,8.13,5.615,.11,2.79,.115,c.bronze)
      m.box(x,6.71,5.55,1.92,.25,.47,c.white)
      m.box(x,9.61,5.55,1.92,.25,.47,c.white)
      if(!i&&side===1)doorway(m,0,.17,5.47,2.15,3.72,c.green)
      else m.box(x,3.49,5.51,1.31,1.93,.11,c.dark)
    }
    for(let i=-2.5;i<=2.5;i++)m.box(i*4.18,5.51,5.51,.69,10.34,.5,c.stone)
    for(let i=-1;i<=1;i++) {
      m.box(11.27,8.13,3.17*i,.12,2.79,1.41,c.deep)
      m.box(11.3,6.74,3.17*i,.39,.23,1.81,c.cream)
    }
    m.box(0,11.53,5.32,22.44,.57,.43,c.cream)
    m.box(11.02,11.53,0,.43,.57,10.68,c.cream)
    m.pop()
  }
  for(const s of [-1,1]) {
    portico(m,s*15.12,.12,5.91,-s*half,21.48,5,5.72,4.6,true,c.lime)
    for(let i=-2;i<=2;i++) {
      const x=2.57*i+s*6.33
      if(Math.abs(x)>2.1)column(m,x,.17,8.57,4.26,.262,c.cream)
    }
  }
  m.box(0,4.69,8.57,24,.53,.89,c.cream)
  m.box(0,5.34,7.21,24.54,.32,3.98,c.clay,0,.136)
  m.pop().pop()
}
