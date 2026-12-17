import type {MeshBuilder as Mesh} from '../../../mesh.ts'
import {arch,arcade,block,cap,flags,glass,green,honey,iron,lead,light,lightwell,
  masonry,ochre,palm,panel,pi,round,shade,shadow,shell,shellOf,stone,terracotta,windows} from './stonework.ts'

function hipped(m:Mesh,x:number,y:number,z:number,w:number,d:number,h:number,c:number){
  const a=w/2,b=d/2,r=(w-d)/2
  m.push(x,y,z)
  for(let k=0;k<2;k++){
    m.push(0,0,0,k*pi)
    m.quad([-a,0,b],[a,0,b],[r,h,0],[-r,h,0],c)
    m.tri([a,0,b],[a,0,-b],[r,h,0],c)
    m.pop()
  }
  m.pop()
}

export const railway=masonry(m=>{
  // Track is on the west. The low wings have the Mandate concrete overskin.
  block(m,0,-1.11,0,54.18,1.53,18.83,honey)
  block(m,0,.4,0,16,8.87,11.28,flags)
  block(m,0,9.19,0,16.59,.36,11.92,light)
  hipped(m,0,9.54,0,16.72,12.01,2.29,0x9f9586)
  for(const e of [-1,1]){
    block(m,16.8*e,.39,0,17.7,5.04,9.94,stone)
    hipped(m,e*16.8,5.38,0,18.12,10.55,1.54,0x9a8d7c)
    m.push(0,0,0,e<0?pi:0)
    block(m,0,4.89,5.78,16.36,.35,.59,light)
    for(let j=-2;j<=2;j++){
      const x=j*3.04
      lightwell(m,x,.41,5.69,1.76,3.68,shadow,.45)
      arch(m,x,3.32,5.84,.88,.77,.26,.33,light,8)
      lightwell(m,x,5.92,5.69,1.64,2.34,glass,.44)
      arch(m,x,7.58,5.84,.84,.68,.24,.34,light,8)
      panel(m,x,.43,5.73,.084,3.5,green)
      panel(m,x,6.05,5.72,.081,2.07,flags)
    }
    for(const s of [-1,1]){
      windows(m,s*16.87,.46,4.98,5,3.37,1.78,3.29,green,true)
      for(let j=0;j<5;j++)arch(m,s*(10.13+j*3.37),3.16,5.08,.93,.68,.2,.27,light,7)
    }
    m.pop()
  }
  block(m,0,3.74,7.26,42.08,.21,3.87,0x726d60)
  for(let j=-4;j<=4;j++){
    block(m,j*5,.43,8.68,.17,3.36,.17,iron)
    m.beam([j*5,3.02,8.68],[j*5,3.86,7.21],.13,iron)
  }
  for(let j=0;j<3;j++)block(m,0,-.43,-6.06-j*.44,10.12,.83-j*.13,.47,light)
  for(const x of [-11,11]){
    block(m,x,.38,7.75,4.46,.33,.73,0x775941)
    for(const s of [-1,1])block(m,x+s*1.68,.39,7.73,.26,.61,.41,iron)
  }
},-pi/2+.047)

export const bus=masonry(m=>{
  // A compact island and detached rows of low sawtooth platform roofs.
  block(m,0,-.8,-3,90,1,49,0x928e82)
  block(m,0,.1,-12,78.65,7.76,15.3,0xb7ac96)
  block(m,0,7.81,-12,80.4,.59,16.8,flags)
  for(const s of [-1,1]){
    m.push(0,0,-12,s<0?pi:0)
    windows(m,0,.32,7.66,20,3.8,3.41,3.19,glass)
    windows(m,0,4.49,7.66,20,3.8,3.22,2.34,green)
    block(m,0,3.65,8.29,79,.29,1.43,light)
    m.pop()
  }
  for(let i=-5;i<=5;i++){
    const x=7.2*i
    for(const z of [1.32,15.06]){
      m.push(x,0,z,-.19)
      block(m,0,.06,0,6.22,.36,4.72,light)
      for(const s of [-1,1]){
        block(m,s*2.56,.42,0,.22,3.23,.33,iron)
        m.box(0,3.82,1.21*s,6.82,.21,2.6,flags,0,-s*.16)
      }
      m.pop()
    }
  }
  block(m,-36.9,8.31,-11.35,5.02,3.21,4.36,honey)
  m.cylinder(-36.9,10.15,-8.99,1.24,1.24,.26,16,shell,0,pi/2)
  m.beam([-36.9,10.15,-8.8],[-36.95,11.12,-8.8],.11,iron)
  m.beam([-36.9,10.15,-8.8],[-36.17,9.78,-8.8],.09,iron)
},.69)

export const ymca=masonry(m=>{
  block(m,0,-1.37,-3.2,42,16.78,21.26,stone)
  block(m,0,15.33,-3.2,42.42,.72,21.73,light)
  for(const s of [-1,1]){
    m.push(41.25*s,0,-.42)
    block(m,0,-1.37,0,25.42,15.69,31.03,honey)
    block(m,0,14.21,0,26,.52,31.6,light)
    round(m,0,14.72,0,11.76,2.19,stone,20)
    cap(m,0,16.81,0,11.76,6.48,0x927452,22,0xb09b73)
    for(const j of [0,1,2,3]){
      m.push(0,0,0,j*pi/2)
      const z=j%2?12.72:15.53
      windows(m,0,6.22,z,5,4.34,2.03,5.47,glass,true)
      windows(m,0,1.1,z,7,3.35,1.7,2.84,shadow,true)
      m.pop()
    }
    m.pop()
    block(m,24.2*s,-1.22,-4.34,9.26,11,15.37,stone)
    arcade(m,17.46*s,0,10,6,3.68,4.25,1.76,1.62,.67,.2)
    block(m,s*17.4,6.39,5.21,23.2,.56,10.92,light)
    windows(m,s*13.62,9.44,7.47,4,3.22,1.73,4.27,glass,true)
  }
  block(m,0,0,3.91,12.64,30.66,12.64,flags)
  block(m,0,30.38,3.91,13.43,.67,13.43,light)
  round(m,0,30.93,3.91,7.22,9.65,honey,8)
  for(let i=0;i<4;i++){
    m.push(0,0,3.91,i*pi/2)
    lightwell(m,0,17,6.35,2.13,10.39,shade)
    for(let j=-1;j<=1;j++){
      panel(m,j*.52,17.21,6.38,.26,9.19,glass)
      lightwell(m,j*1.54,32.05,6.73,1.22,6.77,shadow)
    }
    for(const x of [-5.56,5.56])block(m,x,14.36,6.26,.62,16.01,.45,light)
    m.pop()
  }
  round(m,0,40.51,3.91,7.48,.65,shell,8)
  cap(m,0,41.09,3.91,6.91,5.22,0x847662,16,0xa89878)
  arcade(m,0,.62,11.11,3,3.98,5.11,1.4,2.01,.62,.14)
  for(let i=-1;i<=1;i++)lightwell(m,i*3.95,.66,10.27,2.96,6.81,shadow)
  for(let j=0;j<4;j++)block(m,0,-.29,14.27-j*.69,17,.5+.16*j,.76,light)
  palm(m,23.31,.02,17,9.4)
  palm(m,-23.31,.02,17,9.1)
},1.52)

export const kingDavid=masonry(m=>{
  block(m,0,-1.21,-3.1,65,30.79,21.61,0xb79072)
  for(const e of [-1,1]){
    block(m,e*38,-1.19,0,14.91,32.82,31.69,0xb99678)
    block(m,e*38,31.54,0,15.24,.58,32.18,light)
    block(m,e*38,32,0,12.59,2.28,24.7,honey)
  }
  block(m,0,29.51,-3.1,66,.63,22.16,flags)
  block(m,0,30,-3.1,49.13,2.96,15.86,stone)
  for(const s of [-1,1]){
    m.push(0,0,0,s<0?pi:0)
    const wall=s===1?7.73:13.93
    for(let j=0;j<7;j++){
      windows(m,0,4.69+3.52*j,wall,17,3.46,1.87,2.18,j%3?0x504b45:glass)
      for(const side of [-1,1])windows(m,side*38,5.62+3.57*j,15.87,4,3.1,1.73,2.28,glass)
    }
    block(m,0,3.88,wall+.31,64,.43,1.12,honey)
    arcade(m,0,-.18,wall+.42,11,5.51,1.69,1.27,1.97,.72)
    windows(m,0,.12,wall+.06,11,5.51,4.08,3.19,shadow,true)
    block(m,0,28.34,wall+.19,63.86,.29,.65,flags)
    m.pop()
    m.push(45.48*s,0,0,pi*s/2)
    for(let j=0;j<7;j++)windows(m,0,5.6+j*3.57,0,7,4.35,1.86,2.19,glass)
    m.pop()
  }
  block(m,0,-.37,16,65,.54,16,flags)
  for(const x of [-24,-16,16,24])palm(m,x,0,24,8+Math.abs(x)*.13)
},1.557)

export const notreDame=masonry(m=>{
  block(m,0,-1.66,0,92,17.67,17.08,stone)
  block(m,0,15.89,0,92.81,.58,17.91,light)
  for(const s of [-1,1]){
    block(m,39*s,-.71,-17.81,13.99,15.67,21.91,honey)
    m.push(39*s,14.92,-17.81,pi/2)
    hipped(m,0,0,0,22.84,14.46,2.37,terracotta)
    m.pop()
    for(let j=0;j<3;j++)windows(m,s*29.46,1.08+4.73*j,8.57,9,3.4,1.45,2.94,glass,true)
    round(m,9.55*s,0,8.14,4.45,23.18,flags,12)
    round(m,9.55*s,19.67,8.14,4.69,.43,shell,12)
    for(let j=0;j<12;j++){
      m.push(9.55*s,0,8.14,j*pi/6)
      lightwell(m,0,15.22,4.37,1.5,3.52,shadow)
      block(m,0,23.11,4.27,1.06,1.08,.63,flags)
      m.pop()
    }
  }
  block(m,0,0,8.25,16.5,19.75,5.44,stone)
  arcade(m,0,-.13,11.38,3,4.11,3.53,1.42,2.21,.69,.19)
  windows(m,0,9.13,11.01,3,3.99,2.12,5.72,glass,true)
  block(m,0,19.65,8.54,5.14,2.12,4.23,light)
},.52)

export const rockefeller=masonry(m=>{
  block(m,0,-.77,0,90,1.02,44.25,flags)
  block(m,0,.24,0,35,.21,8.83,light)
  block(m,0,.45,0,33.67,.041,7.96,0x5e9194)
  for(const s of [-1,1]){
    block(m,35.86*s,0,0,17.35,11.68,44.13,stone)
    block(m,35.86*s,11.59,0,17.65,.68,44.51,light)
    block(m,0,-.32,s*18.67,54.55,10.31,9.12,honey)
    block(m,0,9.92,s*18.67,55.31,.51,9.51,shell)
    m.push(0,0,10.91*s,s===1?pi:0)
    arcade(m,0,.21,0,11,4.63,3.31,1.21,1.97,.56,.1)
    block(m,0,5.91,-2.4,52.72,.77,5.84,light)
    m.pop()
    m.push(0,0,s*23.25,s===1?0:pi)
    windows(m,0,4.13,0,11,4.45,1.61,2.84,glass,true)
    m.pop()
  }
  round(m,-35.88,10,0,9.98,14.77,flags,8)
  for(let j=0;j<8;j++){
    m.push(-35.88,0,0,j*pi/4)
    lightwell(m,0,15.7,9.27,3.54,6.12,glass)
    windows(m,0,21.97,9.29,3,1.77,.87,1.82,shadow,true)
    m.pop()
  }
  round(m,-35.88,24.69,0,10.57,.68,light,8)
  round(m,-35.88,25.32,0,10.04,1.09,lead,8,4.66)
},-.28)

export const mill=masonry(m=>{
  round(m,0,-.61,0,3.48,11.73,flags,18,2.58)
  round(m,0,10.99,0,2.86,.53,honey,16)
  shellOf(m,0,0,0,[[11.46,2.82],[12.04,2.96],[12.89,2.27],[13.67,.31],[13.77,0]],16,0x6a6459)
  m.push(0,11.96,3.02,.09)
  m.cylinder(0,0,0,.54,.54,1.71,12,shade,0,pi/2)
  for(let j=0;j<4;j++){
    m.push(0,0,.79,0,0,pi*j/2+.44)
    block(m,0,-.38,0,.21,6.86,.27,ochre)
    block(m,.96,1.93,0,.095,4.42,.18,ochre)
    for(let k=0;k<11;k++)block(m,.46,1.99+k*.423,0,1.09,.086,.081,0x9d805b)
    m.pop()
  }
  m.pop()
  lightwell(m,0,0,3.48,1.58,2.71,green)
  for(let j=0;j<12;j++){
    m.push(0,0,0,j*pi/6)
    block(m,0,4,3.55,2.17,.16,1.21,stone)
    block(m,0,4.12,4.11,.072,1.17,.069,iron)
    block(m,0,5.23,4.11,2.22,.11,.081,iron)
    m.pop()
  }
  for(let j=0;j<5;j++)block(m,.08,-.33,5.78+j*.43,5.57,.39-j*.061,.49,flags)
},1.22)

export const mamilla=masonry(m=>{
  // The stone lip is conspicuous even when seasonal runoff is shallow.
  block(m,0,-1.44,0,87.48,1.51,61.64,0xa59a77)
  for(const s of [-1,1]){
    block(m,0,-1.51,30.73*s,88.23,4.13,1.36,honey)
    block(m,0,2.53,30.73*s,88.48,.39,1.63,flags)
    block(m,s*43.36,-1.48,0,1.41,4.11,60.56,honey)
    block(m,s*43.36,2.54,0,1.66,.39,60.28,light)
    m.push(0,0,30.03*s,s===1?pi:0)
    for(let j=0;j<4;j++){
      for(let i=0;i<22;i++)
        panel(m,-40.96+i*3.9,.13+j*.59,.012,3.87,.565,(i+j)%4?stone:shade)
    }
    m.pop()
  }
  for(let j=0;j<17;j++)block(m,-39.1,.035,-23.32-j*.4,6.95,.19+.167*j,.44,light)
  block(m,39.48,-.61,27.11,5.87,6.71,5.78,light)
  block(m,39.48,6,27.11,6.21,.34,6.17,flags)
  // Seasonal wet patches. Their outlines carry no claim about rainfall.
  const prev=m.material
  m.material=0
  for(const [x,z,rx,rz] of [[-7,2,28,17],[26,6,7,11],[-29,16,9,6],[12,-15,7,4]]){
    const q=(i:number):[number,number,number]=>{
      const a=i*pi/10,r=.94+.05*Math.sin(3*a)+.09*Math.cos(7*a)
      return [x+rx*r*Math.sin(a),.091,z+rz*r*Math.cos(a)]
    }
    for(let i=0;i<20;i++)m.tri([x,.091,z],q(i),q(i+1),0x598079)
  }
  m.material=prev
},-.079)

/** Separate freight range beyond the passenger pavilion. The 1945–46 map
 * and the conservation section put a pitched roof parallel to the rails. */
export const freight=masonry(m=>{
  block(m,0,-1,0,27.48,1.77,54.12,honey)
  block(m,0,.73,0,22.32,5.57,53.78,stone)
  const old=m.material
  m.material=0
  for(const s of [-1,1]){
    m.push(0,0,0,s>0?0:pi)
    m.quad([0,9.91,27.54],[12.81,6.09,27.54],[12.81,6.09,-27.54],[0,9.91,-27.54],0x8b8b82)
    m.tri([-11.18,6.28,26.96],[11.18,6.28,26.96],[0,9.89,26.96],flags)
    windows(m,0,2.54,26.94,5,4.06,1.95,1.72,glass)
    panel(m,0,6.79,26.98,2.12,1.26,shadow)
    m.pop()
    m.push(11.2*s,0,0,s*pi/2)
    for(let j=-3;j<=3;j++){
      const x=j*7.42
      panel(m,x,.79,.05,4.48,3.81,green)
      panel(m,x,.81,.072,.1,3.75,iron)
      block(m,x,4.64,.17,4.96,.26,.61,light)
      block(m,x+2.71,.67,.14,.47,5.57,.58,honey)
    }
    block(m,0,5.04,1.24,53.77,.24,2.58,0xa19f91)
    m.pop()
  }
  m.material=old
},.045)
