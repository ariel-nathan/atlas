import type { V3 } from '../../../mesh.ts'
import { arch, c, column, drum, flag, half, pave, portico, rosette, slab, stone, type M } from './forms.ts'

function tower(m:M,x:number,z:number) {
  m.push(x,0,z)
  stone(m,0,5.3,0,8.35,12.3,13.5)
  stone(m,0,.34,0,8.82,1.2,14,c.rough)
  m.box(0,.99,0,8.66,.2,13.87,c.cream)
  m.box(0,7.31,0,8.59,.23,13.75,c.lime)
  m.box(0,11.46,0,8.69,.38,13.88,c.lime)
  m.box(0,11.8,0,9,.32,14.1,c.cream)
  m.box(0,11.99,0,8.29,.14,13.3,c.sand)
  for(let k=0;k<4;k++) {
    const w=k%2?13.5:8.35,d=k%2?8.35:13.5,n=k%2?5:3
    m.push(0,0,0,k*half)
    m.box(0,12.39,d/2-.19,w,.9,.38,c.stone)
    m.box(0,12.86,d/2-.19,w+.14,.14,.53,c.cream)
    for(let i=0;i<n;i++) {
      const a=(i-(n-1)/2)*w/(n+.6)
      m.box(a,9.28,d/2,.81,1.57,.09,c.shadow)
      m.box(a,8.46,d/2,1.12,.18,.4,c.cream)
      for(const s of [-1,1])m.box(a+s*.16,9.28,d/2+.056,.057,1.57,.06,c.wood)
    }
    for(let j=0;j<6;j++) for(let i=0;i<(k%2?5:3);i++){
      const step=w/(k%2?5:3)
      const a=-w/2+step*(i+.5)+(j%2?.4:-.4)
      m.box(a,1.66+j*.9,d/2,step-.43,.69,.117,(i+j)%4?c.stone:0xc4ab8b)
    }
    m.pop()
  }
  m.pop()
}

function triple(m:M,main:number,side:number,pier:number,depth:number,h:number,shell=false) {
  const mid=2*main+pier, small=2*side+1.14*pier
  arch(m,0,0,0,main,main+1.1,h,mid,depth,.53,19)
  for(const s of [-1,1]){
    const x=s*(mid+small)/2
    arch(m,x,0,0,side,side+1.85,h,small,depth,.33,11)
    for(const face of [-1,1]){
      const z=face*(depth/2+.083)
      for(const px of [s*(main+pier*.49),s*(mid/2+small-.59)]) {
        m.box(px,(h-.25)*.5,z,.79,h-.25,.4,c.lime)
        m.box(px,h-.45,z,1.11,.42,.64,c.cream)
        m.box(px,.44,z,1.19,.93,.75,c.stone)
      }
      m.box(x,h-1.49,z,2*side+.62,1.16,.22,c.lime)
      if(shell && face===1) {
        // Segmental shell ornament on the west face between the bays.
        const radius=.69,ax=s*(main+pier*.49),ay=h-2.12
        const pt=(i:number):V3=>[ax-radius*Math.cos(i*Math.PI/12),ay+radius*Math.sin(i*Math.PI/12),z+.27]
        for(let i=0;i<12;i++)m.tri([ax,ay,z+.43],pt(i+1),pt(i),i%2?c.rose:c.white)
        m.box(ax,ay-.51,z+.208,1.17,1,.031,c.rough)
        m.box(ax,ay-1.05,z+.243,1.45,.15,.4,c.cream)
      }
    }
  }
  const span=mid+small*2
  m.box(0,h+.51,0,span+.46,.3,depth+.8,c.stone)
  stone(m,0,h+.96,0,span+.06,.66,depth+.07,c.lime)
  m.box(0,h+1.41,0,span+.59,.24,depth+.73,c.cream)
  for(const s of [-1,1]){
    m.box(0,h+.969,s*(depth/2+.12),mid-.45,.59,.18,c.sand)
    for(let j=-3;j<=3;j++)m.box(j*(mid-.95)/7,h+.969,s*(depth/2+.23),.18,.235,.08,c.bronze)
  }
}

// The two arms deliberately leave distinct south and southeast exits.
function crescent(m:M,start:number,end:number,n:number) {
  const p=(i:number,r:number,h:number):V3=> {
    const t=start+(end-start)*i/n
    return [r*Math.sin(t),h,r*Math.cos(t)]
  }
  for(let i=0;i<=n;i++) {
    const [x,,z]=p(i,23.9,0)
    column(m,x,.31,z,4.63,.265,c.white)
    if(i===n) break
    const band=(ri:number,ro:number,hi:number,ho:number,color:number)=>
      m.quad(p(i,ro,ho),p(i+1,ro,ho),p(i+1,ri,hi),p(i,ri,hi),color)
    const face=(r:number,base:number,top:number,color:number)=>
      m.quad(p(i,r,base),p(i,r,top),p(i+1,r,top),p(i+1,r,base),color)
    const tread=(ri:number,ro:number,base:number,top:number,color:number)=>{
      band(ri,ro,top,top,color)
      face(ri,base,top,color)
      face(ro,top,base,color)
      m.quad(p(i,ri,base),p(i+1,ri,base),p(i+1,ro,base),p(i,ro,base),color)
      m.quad(p(i,ri,base),p(i,ro,base),p(i,ro,top),p(i,ri,top),color)
      m.quad(p(i+1,ri,top),p(i+1,ro,top),p(i+1,ro,base),p(i+1,ri,base),color)
    }
    tread(23.2,28.8,-.59,.32,c.lime)
    tread(28.2,28.71,.32,6.16,c.stone)
    tread(23.5,24.3,4.93,5.29,c.cream)
    tread(23.43,24.42,5.29,5.47,c.red)
    tread(23.35,24.52,5.47,5.7,c.white)
    band(23,28.98,5.88,6.53,i%3?c.tile:c.clay)
    face(23,5.62,5.88,c.edge)
    face(28.98,6.53,6.12,c.clay)
    m.quad(p(i,23,5.62),p(i+1,23,5.62),p(i+1,28.98,6.12),p(i,28.98,6.12),c.dark)
    if(i===0)m.quad(p(i,23,5.62),p(i,28.98,6.12),p(i,28.98,6.53),p(i,23,5.88),c.tile)
    if(i===n-1)m.quad(p(n,23,5.88),p(n,28.98,6.53),p(n,28.98,6.12),p(n,23,5.62),c.tile)
    for(const j of i===n-1?[i,i+1]:[i]){
      const [a,,b]=p(j,28.18,0)
      m.box(a,3,b,.56,5.98,.43,c.lime,start+(end-start)*j/n)
    }
  }
}

export function northGate(m:M) {
  // Centre of the square is local z=3. The arch centre lies 29 m north.
  m.push(0,0,-26)
  slab(m,0,0,29,16,.133,c.sand)
  pave(m,0,.152,0,24,15,16,12)
  triple(m,5,1.5,2.64,8.73,11.91)
  for(const s of [-1,1])tower(m,s*16.825,-1.41)
  m.pop()

  m.push(0,0,3)
  m.cylinder(0,-.227,0,27.28,27.3,.77,48,c.walk)
  for(let i=0;i<48;i++) {
    const p=(t:number,r:number):V3=>[r*Math.sin(t*Math.PI/24),.181,r*Math.cos(t*Math.PI/24)]
    for(const r of [7.2,18.1,18.9,22.5])
      m.quad(p(i,r),p(i+1,r),p(i+1,r-.29),p(i,r-.29),r===18.9?c.rose:c.rough)
  }
  crescent(m,-2.45,-.49,12)
  crescent(m,1.315,2.45,7)
  rosette(m,0,.204,0,6.66,16)
  for(let j=0;j<4;j++)m.box(0,.28+j*.25,0,6.48-j*.76,.25,6.48-j*.76,j%2?c.lime:c.stone)
  stone(m,0,2.79,0,3.52,3.48,3.52,c.lime)
  for(let i=0;i<4;i++) {
    m.push(0,0,0,i*half)
    m.box(0,2.81,1.79,2.73,2.54,.14,c.rose)
    m.box(0,2.81,1.88,2.41,2.21,.07,c.cream)
    m.cylinder(0,2.81,1.93,.65,.65,.08,16,c.bronze,0,half)
    m.pop()
  }
  m.box(0,4.59,0,4,.29,4,c.cream)
  column(m,0,4.735,0,14.85,1.07,0xd5b99a,true)
  m.box(0,19.74,0,3.48,.32,3.48,c.white)
  drum(m,0,0,19.9,.48,1.52,1.26,c.bronze,16)
  m.cylinder(0,20.52,0,1.31,1.38,.31,16,c.gold)
  m.pop()
}

export function eastGate(m:M) {
  m.push(0,0,0,.149-half)
  slab(m,0,0,29,25,.138,c.sand)
  pave(m,0,.153,0,23,24,13,14)
  triple(m,3.85,1.46,2.31,4.41,10.01)
  for(const i of [-1,1]){
    stone(m,12.43*i,1.6,0,2.15,3.7,3.24,c.rough)
    m.box(i*12.43,3.5,0,2.56,.3,3.61,c.lime)
  }
  m.pop()
}

export function archCourt(m:M) {
  m.push(0,0,0,.159)
  slab(m,0,0,59,43,.12,c.joint)
  pave(m,0,.143,0,58.7,42.8,31,25)
  for(const z of [-9,9])flag(m,0,.165,z,58,.26,c.rose)
  m.push(-18,0,0,-half)
  triple(m,2.88,1.46,2.31,3.41,8.65,true)
  m.pop()
  for(const s of [-1,1]) {
    portico(m,0,.13,s*18,s<0?0:Math.PI,54,13,5.2,4.67,true,c.lime)
    for(const x of [-9,20]) {
      stone(m,x,1,s*10.73,1.81,2,1.81)
      m.box(x,2.04,s*10.73,2,.21,2,c.cream)
      m.box(x,.44,s*10.73,2.12,.41,2.12,c.rough)
    }
  }
  m.pop()
}

export function westApproach(m:M) {
  m.push(0,0,-18,-half)
  slab(m,0,0,23,58,.13,c.stone)
  pave(m,0,.15,0,22.64,57,12,25)
  arch(m,0,0,4,3.78,4.11,9.67,14.71,5.62,.617,17)
  stone(m,0,10.82,4,14.78,1.73,5.66,c.lime)
  m.box(0,11.74,4,15.3,.26,6.14,c.cream)
  for(const sign of [-1,1]) {
    m.push(0,0,4,sign<0?Math.PI:0)
    for(const x of [-6.41,-4.85,4.85,6.41]){
      stone(m,x,.62,2.95,1.48,1.49,1.18)
      column(m,x,1.36,2.95,7.93,.44,c.lime,true)
    }
    m.box(0,9.51,3.09,14.72,.48,1.1,c.cream)
    m.box(0,10.86,2.91,7.42,1.24,.27,c.rose)
    m.box(0,10.86,3.11,7.14,.93,.15,c.lime)
    m.pop()
  }
  m.pop()

  // A surviving rectangular base near the old western palace.
  m.push(7,0,17,.047)
  stone(m,0,5.1,0,20.5,12.1,18.41,c.rough)
  for(let k=0;k<4;k++) {
    const w=k%2?18.41:20.5,d=k%2?20.5:18.41
    m.push(0,0,0,k*half)
    for(let row=0;row<9;row++) {
      const n=row%2?5:6
      for(let i=0;i<n;i++) {
        const x=((i+.5)/n-.5)*w
        m.box(x,.63+row*1.23,d/2,w/n-.027,1.19,.22,(row+i)%4?c.sand:c.stone)
        m.box(x,.63+row*1.23,d/2+.11,w/n-.36,.88,.24,(row+i)%3?c.stone:c.rough)
      }
    }
    m.pop()
  }
  m.box(0,11.2,0,21.18,.39,19.05,c.lime)
  stone(m,0,13.26,0,17.44,3.88,15.7,c.stone)
  m.box(0,15.22,0,17.84,.37,16.18,c.cream)
  for(let i=0;i<4;i++) {
    m.push(0,0,0,i*half)
    for(let j=-2;j<=2;j++) m.box(j*2.71,13.6,i%2?8.71:7.85,.84,1.3,.125,c.dark)
    m.pop()
  }
  m.pop()
  portico(m,16,.03,-2,Math.PI,23,6,4.51,4.31,true)
}
