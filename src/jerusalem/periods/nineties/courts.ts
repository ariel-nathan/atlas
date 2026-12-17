import type {MeshBuilder as Mesh,V3} from '../../../mesh.ts'
import {arcade,block,flags,glass,green,honey,iron,lead,light,
  masonry,palm,panel,pi,round,shade,shadow,stone,windows} from './stonework.ts'

const red=0xb78067,limestone=0xd6c9b6,dust=0xae9072

function safraPaving(m:Mesh){
  block(m,0,-1.25,0,71,1.48,41,limestone)
  for(let i=-5;i<=5;i++){
    block(m,i*6.76,.228,0,.23,.021,40.76,red)
    for(let j=-3;j<=3;j++)m.box(i*6.76,.265,j*6.64,1.03,.033,1.03,red,pi*.25)
  }
  for(let i=-3;i<=3;i++)block(m,0,.243,i*6.64,70,.017,.23,red)
  // Fan of palms in the triangular entrance. All 48 predate the removal.
  for(let i=0;i<8;i++){
    const x=-68.77+i*4.37,n=[2,3,5,6,7,8,8,9][i]
    const width=4.31*n
    block(m,x,-1.27,0,4.43,1.47,width,flags)
    for(let k=0;k<n;k++){
      const z=(k-(n-1)/2)*4.24
      block(m,x,.17,z,1.6,.21,1.63,honey)
      block(m,x,.34,z,1.19,.08,1.24,shade)
      palm(m,x,.38,z,7.6+((i*7+k*3)%5)*.31)
    }
  }
  round(m,-51.7,-.73,18.43,2.29,1.49,light,26)
  round(m,-51.7,.74,18.43,1.96,.06,0x527e80,26)
  block(m,-41.76,-.88,22.39,19.2,3.91,1.43,honey)
  for(const side of [-1,1])block(m,-41.76,2.99,22.39+side*.77,19.39,.4,.36,light)
  m.beam([-51.7,.84,18.41],[-51.7,3.16,22.38],.2,lead)
  const helix=(t:number):V3=>[-51.7+.34*Math.cos(t*10*pi),.91+2.3*t+.31*Math.sin(t*10*pi),
    18.43+t*3.85-.16*Math.sin(t*10*pi)]
  for(let i=0;i<50;i++)m.beam(helix(i/50),helix((i+1)/50),.14,0x75807b)
}

function hall(m:Mesh){
  block(m,19.7,-2,-37,72.8,23.86,28.28,limestone)
  block(m,19.7,21.79,-37,73.51,.68,28.85,light)
  block(m,24.6,22.41,-38,42.34,3.57,20.15,stone)
  block(m,24.6,25.96,-38,42.66,.55,20.61,light)
  for(const s of [-1,1]){
    m.push(19.7,0,-37,s===1?0:pi)
    const z=14.17
    for(let j=0;j<4;j++){
      const y=5.58+j*3.87
      panel(m,0,y,z,70.94,2.89,0x7e9289)
      windows(m,0,y+.07,z+.05,22,3.14,2.83,2.64,j%2?green:0x576d72)
      block(m,0,y-.19,z+.04,72.28,.29,.42,light)
    }
    for(let j=-11;j<=11;j++)block(m,j*3.14,4.43,z+.34,.42,16.74,.83,flags)
    windows(m,0,.15,z,20,3.44,3.19,4.44,glass)
    block(m,0,4.61,z+.92,72.71,.48,3.14,light)
    for(let j=-5;j<=5;j++)block(m,j*6.68,-.54,z+1.92,.68,5.18,.72,honey)
    m.pop()
    m.push(19.7+s*36.46,0,-37,s*pi/2)
    for(let j=0;j<4;j++)windows(m,0,5.62+j*3.87,0,7,3.68,1.41,2.38,glass)
    m.pop()
  }
  for(const x of [-11.69,12.29,45.8]){
    block(m,x,4.52,-21.68,3.8,17.82,2.6,light)
    panel(m,x,5.64,-20.34,1.4,14.32,glass)
    for(let j=0;j<3;j++)block(m,x,8.52+j*3.89,-20.34,1.7,.19,.31,flags)
  }
}

export const cityHall=masonry(m=>{
  safraPaving(m)
  hall(m)
  // Roofed platform closes the short side. The opposite arcade has open bays.
  m.push(36.4,0,0,-pi*.5)
  for(let j=0;j<4;j++)block(m,0,.12,j*.68,25.25,1.16-j*.25,.76,flags)
  block(m,0,-1,-4.82,26.18,2.27,9.17,flags)
  for(const x of [-12,-6,0,6,12])block(m,x,1.22,-8.26,.48,6.51,.55,honey)
  for(const x of [-12,12])block(m,x,1.22,-.64,.48,6.51,.55,honey)
  block(m,0,7.51,-4.32,27.67,.75,11,light)
  block(m,0,8.21,-4.32,26.82,.24,10.73,lead)
  m.pop()
  m.push(.54,0,26.15,pi)
  block(m,0,-.78,0,61,1.04,11,flags)
  arcade(m,0,.21,4.92,12,4.92,3.59,1.26,1.77,.63)
  block(m,0,6.41,0,60.68,.61,11.5,light)
  block(m,0,-1,-6.67,59.3,11.39,5.86,stone)
  windows(m,0,.26,-3.67,12,4.92,2.77,4.32,shadow)
  block(m,-19.37,6.96,.44,19.87,6.94,9.82,light)
  windows(m,-19.37,8.35,5.39,6,3.1,1.54,3.58,glass,true)
  m.pop()
},.515)

/** Concrete supports under construction above the former Mamilla bathhouse. */
export const bridge=masonry(m=>{
  block(m,0,-.68,0,38.71,.86,27.51,dust)
  for(let j=0;j<4;j++){
    const x=11.59-7.74*j,h=5.82-.56*j
    for(const z of [-3.04,3.04]){
      round(m,x,.15,z,1.08,h,0xa8a497,12)
      round(m,x,h+.09,z,1.21,.29,0xc2b8ac,12)
      if(j>=2)for(let k=0;k<5;k++)
        block(m,x+.67*Math.sin(2*pi*k/5),h+.34,z+.67*Math.cos(2*pi*k/5),.06,1.13,.06,iron)
    }
    if(j<2)block(m,x,h+.32,0,2.78,1.05,9.83,0xb3ae9f)
  }
  for(let j=0;j<7;j++)block(m,14.5-j*4.58,.13,-10.8,4.59,.62+j%2*.37,2.63,j%3?honey:stone)
  for(let j=0;j<12;j++)m.box(-14.3+j%4*1.75,.75+.44*Math.floor(j/4),10.4,1.66,.43,1.96,flags,j%2*.1)
  for(let j=0;j<3;j++)block(m,7,.18+j*.42,8.4,12.8,.4,1.25,0x9e8f77)
},-.72)

function terraceHome(m:Mesh,h:number,c:number){
  block(m,0,-1.82,0,16.07,h+1.82,15.1,c)
  block(m,0,h-.06,0,16.44,.57,15.54,light)
  block(m,-3.3,h+.47,-.83,8.33,2.27,8.87,stone)
  block(m,-3.3,h+2.68,-.83,8.67,.36,9.32,light)
  for(let side=0;side<4;side++){
    m.push(0,0,0,side*pi/2)
    const z=side%2?8.06:7.58
    for(let j=0;j<Math.round(h/3.5);j++){
      const y=j*3.5+.83
      windows(m,0,y,z,4,3.34,1.72,2.17,glass,!j)
      if(j>0&&side%2===0){
        block(m,1.74,y-.5,z+.86,7.08,.31,1.95,flags)
        block(m,1.74,y-.23,z+1.76,7.12,.72,.28,light)
        for(const e of [-1,1])block(m,1.74+e*3.45,y-.23,z+.87,.22,.74,1.82,stone)
      }
    }
    m.pop()
  }
}

export const village=masonry(m=>{
  block(m,0,-1.32,0,69.66,1.51,71.7,flags)
  for(const side of [-1,1]){
    for(let j=-1;j<=1;j++){
      m.push(side*17.38,0,22.68*j,side<0?pi:0)
      if(side>0&&j===-1){
        // An unfinished edge with exposed landings and an open structural frame.
        for(let i=0;i<3;i++){
          block(m,0,.21+i*3.44,0,16.14,.45,15.19,0xb6aba0)
          for(const x of [-6.71,0,6.71])for(const z of [-6,6])
            block(m,x,.62+i*3.44,z,.66,3.04,.67,0xc2b7aa)
        }
        block(m,0,0,-3.94,5.19,10.99,5.68,stone)
      }else terraceHome(m,j<0?14:10.51,j?stone:limestone)
      m.pop()
    }
    for(let j=-2;j<=2;j++){
      round(m,side*5.06,.11,j*12.86,1.42,.71,honey,8)
      palm(m,side*5.06,.48,j*12.86,5.42+(j%2)*.64)
    }
  }
  for(const z of [-4,22.63]){
    block(m,0,5.66,z,19.22,3.57,8.65,light)
    block(m,0,9.14,z,19.76,.44,9.01,flags)
    for(const side of [-1,1]){
      m.push(0,0,z,side<0?pi:0)
      windows(m,0,6.42,4.37,5,3.07,1.49,2.14,glass)
      m.pop()
    }
  }
  for(let j=0;j<8;j++)block(m,0,-.57,-35.86-j*.36,14.13,.74-.074*j,.4,light)
},-.68)


/** Round opening inside a square parapet, spanning the four wings. */
function libraryCourt(m:Mesh){
  const ring=(j:number,h:number,square:boolean):V3=>{
    const x=Math.sin(j*pi/16),z=Math.cos(j*pi/16)
    const r=square?25.14/Math.max(Math.abs(x),Math.abs(z)):15.78
    return [r*x,h,r*z]
  }
  for(let j=0;j<32;j++){
    const a=ring(j,16,true),b=ring(j+1,16,true),c=ring(j+1,16,false),d=ring(j,16,false)
    m.quad(a,b,c,d,light)
    m.quad(ring(j,-1.16,true),ring(j+1,-1.16,true),b,a,limestone)
    m.quad(ring(j+1,0,false),ring(j,0,false),d,c,honey)
    m.push(0,0,0,(j+.5)*pi/16)
    for(let i=0;i<3;i++){
      m.push(0,i*4.4,15.64,pi)
      panel(m,0,1.35,.023,1.46,3.11,glass)
      m.pop()
    }
    m.pop()
  }
  round(m,0,-.77,0,15.97,.92,flags,32)
  for(let j=0;j<4;j++){
    m.push(0,0,0,j*pi/2)
    block(m,0,15.87,25.21,50.83,.6,.56,flags)
    for(let k=0;k<3;k++)windows(m,0,1.42+k*4.35,25.18,13,3.54,1.64,3.12,glass)
    block(m,0,0,10.22,20.46,5.31,.81,stone)
    const copper=0x789087
    m.tri([-10.6,5.19,10.6],[10.6,5.19,10.6],[0,23.64,0],copper)
    for(let i=-3;i<=3;i++){
      m.beam([i*2.64,5.2,10.62],[0,23.65,0],.08,0x506e68)
    }
    m.cylinder(0,10.27,7.74,1.58,1.58,.12,16,0x8da59a,0,1.051)
    m.cylinder(0,10.31,7.8,1.26,1.26,.12,16,shadow,0,1.051)
    m.pop()
  }
}

export const justice=masonry(m=>{
  block(m,0,-1.46,0,137,1.64,86,flags)
  m.push(-40,.16,-5.78)
  libraryCourt(m)
  m.pop()
  // Five tall, separately roofed volumes along a low central gallery.
  block(m,13,-1,-9.72,113,14.27,15.86,stone)
  block(m,13,13.17,-9.72,113.7,.51,16.55,light)
  for(let j=0;j<5;j++){
    const x=-5.48+j*16.82,w=16.55-j*.42,d=17.2+(4-j)*1.77
    block(m,x,-1,-17.66-d/2,w,19.04,d,limestone)
    block(m,x,18,-17.66-d/2,w+.14,.38,d+.26,flags)
    block(m,x,18.38,-21.23-d*.26,w*.63,1.29,8,0x7a8b88)
    m.push(x,0,-17.7-d,pi)
    for(const s of [-1,1])panel(m,s*w*.33,4.15,.04,1.19,10.34,glass)
    m.pop()
  }
  m.push(24.83,0,19.56)
  for(const s of [-1,1]){
    block(m,35.67*s,.02,0,10.19,12.32,42.36,stone)
    block(m,35.67*s,12.31,0,10.62,.49,42.78,light)
    m.push(s*40.83,.1,0,s*pi/2)
    for(let k=0;k<3;k++)windows(m,0,.99+k*3.76,0,9,4.33,1.63,2.94,glass)
    m.pop()
    m.push(0,.16,s*16.54,s>0?0:pi)
    block(m,0,0,0,61.82,12.19,9.51,light)
    for(let k=0;k<3;k++)windows(m,0,.96+k*3.74,4.8,17,3.51,1.68,2.7,glass)
    block(m,0,12.16,0,62.02,.49,10.03,flags)
    m.push(0,0,-8.05,pi)
    arcade(m,0,0,0,13,4.59,3.61,.96,1.62,.56)
    block(m,0,5.74,-1.62,60.91,.47,4.82,flags)
    m.pop().pop()
  }
  block(m,0,.11,0,54,.21,3.4,light)
  block(m,0,.32,0,53.18,.038,2.67,0x547f7b)
  m.pop()
},-.27)
