import type {MeshBuilder as Mesh,V3} from '../../../mesh.ts'
import {arch,arcade,block,bronze,cap,cross,finial,flags,glass,gold,green,honey,iron,lead,light,
  lightwell,masonry,ochre,palm,panel,pi,round,shade,shadow,shell,shellOf,stone,terracotta,tile,windows,zinc} from './stonework.ts'

function belfry(m:Mesh,x:number,z:number,w:number,y:number,stories:number){
  block(m,x,-.8,z,w,y+.8,w,stone)
  for(let k=0;k<stories;k++){
    const h=y+k*.66*w
    block(m,x,h,z,w+.55,.37,w+.55,light)
    for(let i=0;i<4;i++){
      m.push(x,h,z,i*pi/2)
      arcade(m,0,.36,w*.45,2,w*.44,w*.328,w*.138,w*.184,w*.087)
      for(const end of [-1,1])block(m,end*w*.467,.15,w*.454,w*.106,w*.642,w*.131,stone)
      m.pop()
    }
  }
  const h=y+stories*.66*w
  block(m,x,h,z,w+.61,.49,w+.61,shell)
  return h+.46
}

function clerestory(m:Mesh,x:number,z:number,y:number,r:number,h:number,n:number){
  round(m,x,y,z,r,h,flags,n*2)
  round(m,x,y+h-.38,z,r+.33,.38,light,n*2)
  round(m,x,y+.08,z,r+.13,.32,honey,n*2)
  for(let i=0;i<n;i++){
    const width=2*r*Math.sin(pi/n)*.45
    m.push(x,y,z,i*2*pi/n)
    lightwell(m,0,.87,r+.022,width,h-1.87,shade)
    lightwell(m,0,.98,r+.053,width-.35,h-2.24,glass)
    panel(m,0,.96,r+.069,.12,h-2.42,light)
    m.pop()
  }
}

function doubleDoor(m:Mesh){
  // The paired portals differ intentionally. The east opening was filled in.
  for(const s of [-1,1]){
    m.push(s*2.75,0,0)
    const west=s<0
    lightwell(m,0,0,.053,3.18,5.36,west?shadow:stone,.5)
    if(west){
      panel(m,-.64,.13,.071,1.4,3.45,0x5c432e)
      for(let i=0;i<9;i++)panel(m,-.64,.36+.346*i,.081,1.32,.033,bronze)
      panel(m,.68,.21,.074,.75,3.39,0x2a2724)
    }else{
      for(let i=0;i<9;i++)panel(m,0,.26+.466*i,.072,2.96,.027,shade)
    }
    block(m,0,3.77,.2,3.65,.49,.49,light)
    for(let ring=0;ring<3;ring++){
      const r=1.61+.264*ring
      arch(m,0,4.26,.24+ring*.11,r,r+.52,.264,.59,ring%2?honey:shell,12,undefined,.14)
      for(const dir of [-1,1]){
        const x=dir*(r+.12)
        round(m,x,0,.48+.078*ring,.152,4.23,ring===1?stone:light,7)
        block(m,x,3.94,.45+.069*ring,.4,.35,.62,shell)
        block(m,x,0,.41,.39,.45,.82,light)
      }
    }
    lightwell(m,0,8.51,.06,3.13,4.53,glass,.47)
    arch(m,0,11.56,.22,1.57,1.59,.32,.52,light,12,undefined,.18)
    for(const a of [-1,1]){
      block(m,a*1.74,8.43,.26,.33,3.16,.53,light)
      panel(m,a*.54,8.58,.102,.12,4.12,iron)
    }
    for(let j=0;j<6;j++)panel(m,0,8.81+.56*j,.108,3,.06,iron)
    m.pop()
  }
  block(m,0,7.17,.21,12.34,.35,.82,flags)
  block(m,0,7.53,.31,12.51,.24,1.13,shell)
  // Small fixed ladder between the ledge and the eastern window.
  for(const s of [-1,1])m.beam([3.27+.21*s,7.76,.81],[3.27+.21*s,9.59,.29],.061,ochre)
  for(let i=0;i<7;i++)block(m,3.27,7.89+.24*i,.78-.068*i,.51,.056,.056,bronze)
}

export const sepulchre=masonry(m=>{
  block(m,0,-.67,0,53,13.23,25,stone)
  block(m,4,12.51,-1,39,3.77,19,honey)
  block(m,1,16.25,-1,45.22,.45,20.03,light)
  round(m,-18,0,-1,16.36,14.28,honey,24)
  round(m,22,0,-1,10.62,14.32,stone,18)
  round(m,-18,14.22,-1,16.55,1.3,lead,24,12.91)
  clerestory(m,-18,-1,15.46,12.67,7.34,18)
  cap(m,-18,22.78,-1,12.4,11.86,0x73818a,36,0x95a2a9,1.79)
  // Open-crowned lead roof with lantern. The interior decoration came later.
  round(m,-18,34.43,-1,2.03,.6,lead,16,1.92)
  round(m,-18,35.01,-1,1.74,1.42,glass,16)
  for(let i=0;i<10;i++){
    m.push(-18,35,-1,i*pi/5)
    block(m,0,0,1.73,.12,1.43,.12,light)
    m.pop()
  }
  cap(m,-18,36.34,-1,2.13,.78,lead)
  cross(m,-18,36.98,-1,2.24)
  block(m,4,16.38,-1,16.49,3.17,15.61,flags)
  clerestory(m,4,-1,19.51,7.29,7.73,12)
  cap(m,4,27.17,-1,7.17,8.48,0x565e65,24,0x757e88)
  cross(m,4,35.51,-1,2.66)
  const tip=belfry(m,-7.73,17,9.94,16.81,2)
  m.cylinder(-7.73,tip+.67,17,.06,7.73,1.52,4,terracotta,pi/4)
  cross(m,-7.73,tip+1.42,17,1.79)
  block(m,3.84,-.5,12.52,13.34,15.31,4.55,honey)
  block(m,3.84,14.79,12.52,13.88,.46,5.11,light)
  m.push(3.84,0,14.82)
  doubleDoor(m)
  m.pop()
  // A small chapel projects over the east steps.
  block(m,13,-.5,16.5,6.19,7.24,8.6,stone)
  block(m,13,6.67,16.5,6.61,.42,8.83,light)
  cap(m,13,7.09,17.7,2.55,2.42,flags)
  for(const x of [11.3,13,14.7])lightwell(m,x,3.4,20.83,1.09,2.54,0x774632,.44)
  for(let i=0;i<12;i++)block(m,10.34,0,25.29-i*.376,2.6,.29*(i+1),.4,light)
  block(m,4.31,-.45,27.37,19,.56,25.04,flags)
  for(let j=0;j<7;j++)block(m,3.27,.11,17.37+3.11*j,11.52,.014,.041,honey)
  for(const [x,z,w,d,h] of [[-12.33,29.73,15.33,15.51,11.4],[18.67,29.57,11.6,18.11,9.23],
    [-1.1,-18.84,41,13,10],[23.31,-15.23,12,11.63,11.23],[1.08,-11.41,17,4.2,15.68]]){
    block(m,x,-.45,z,w,h+.45,d,stone)
    block(m,x,h,z,w+.32,.36,d+.29,light)
    windows(m,x,h-3.51,z+d/2,3,w*.25,1.26,2.09,glass,true)
  }
  for(const d of [-1,1]){
    m.push(d===1?-4.65:12.88,0,29.55,d*pi/2)
    for(let j=-1;j<=1;j++)lightwell(m,4.12*j,1,.08,2.75,4.74,shadow)
    windows(m,0,6.07,0,5,2.65,1.15,1.76,green)
    m.pop()
  }
  for(let i=0;i<4;i++)block(m,5.56,-.11,40.05+i*.44,15.18,.38+.17*i,.47,light)
},-.042)

export const omar=masonry(m=>{
  block(m,0,-.53,0,9.76,7.07,10.2,stone)
  block(m,0,6.51,0,10.1,.32,10.56,light)
  block(m,-.3,6.7,0,3.65,12.69,3.65,honey)
  for(let i=0;i<4;i++){
    m.push(-.3,0,0,i*pi/2)
    windows(m,0,2.19,5.13,3,2.39,1.3,2.69,shadow,true)
    lightwell(m,0,15.82,1.86,.94,2.56,glass)
    for(let j=-2;j<=2;j++)block(m,.79*j,18.95,2,.26,.49,.52,light)
    block(m,0,19.7,2.13,4.25,.71,.19,flags)
    m.pop()
  }
  block(m,-.3,19.35,0,4.42,.45,4.45,light)
  round(m,-.3,19.72,0,1.35,2.89,flags,8)
  cap(m,-.3,22.57,0,1.55,1.62,lead)
  finial(m,-.3,24.12,0,2.2)
  palm(m,5.44,0,1.11,8.39)
})

export const redeemer=masonry(m=>{
  block(m,0,-.71,0,34.5,11.39,18.8,flags)
  block(m,0,10.61,0,34.74,.42,19.2,light)
  block(m,0,10.92,0,29.39,4.54,10.5,stone)
  for(const s of [-1,1]){
    m.push(0,0,0,s>0?0:pi)
    windows(m,0,3.02,9.43,9,3.53,1.46,4.62,glass,true)
    windows(m,0,11.61,5.26,7,3.76,1.12,2.82,glass,true)
    m.box(0,16.12,2.76,30,.58,5.96,terracotta,0,.32)
    m.pop()
  }
  m.push(-17.24,0,0,-pi/2)
  m.tri([-9.4,10.58,.02],[9.4,10.58,.02],[0,17.92,.02],light)
  lightwell(m,0,0,.07,3.4,5.83,shadow)
  arch(m,0,4.13,.31,1.7,1.7,.46,.61)
  m.cylinder(0,10.71,.13,2.27,2.27,.18,16,glass,0,pi/2)
  for(let i=0;i<12;i++){
    const a=i*pi/6
    m.beam([0,10.71,.28],[Math.sin(a)*2.29,10.71+Math.cos(a)*2.29,.28],.121,light)
  }
  m.pop()
  round(m,7.32,13.22,0,6.62,4.99,light,8)
  cap(m,7.32,18.16,0,6.38,4.75,lead,16,zinc)
  cross(m,7.32,22.84,0,2.13)
  const x=-11.8,z=-8.9
  const h=belfry(m,x,z,6.68,30.71,2)
  for(let i=0;i<4;i++){
    m.push(x,0,z,i*pi/2)
    lightwell(m,0,23.24,3.39,1.25,5.11,shadow)
    block(m,0,22.04,3.41,6.88,.31,.39,light)
    m.pop()
  }
  m.cylinder(x,h+2.95,z,.26,5.03,6,4,0x687478,pi/4)
  cross(m,x,h+5.94,z,1.8)
},.08)

export const dormition=masonry(m=>{
  round(m,0,-.97,0,12.76,19.71,stone,16)
  round(m,0,18.63,0,13.04,.65,light,16)
  round(m,0,19.26,0,11.58,4.86,honey,16)
  for(let i=0;i<16;i++){
    m.push(0,0,0,i*pi/8)
    lightwell(m,0,11.8,12.64,2.31,5.59,glass,.44)
    windows(m,0,20.44,11.47,2,1.95,1.24,2.63,shadow,true)
    if(i%2===1){
      round(m,0,0,12,3.8,9.44,flags,10)
      cap(m,0,9.39,12,4,2.32,lead,10)
    }
    if(i%4===0){
      round(m,0,15.88,11.43,2.12,12,light,8)
      round(m,0,27.64,11.43,2.32,.49,stone,8)
      round(m,0,28.09,11.43,2.3,4.58,flags,8,.22)
      lightwell(m,0,23.75,13.48,1.07,2.47,glass,.45)
    }
    m.pop()
  }
  shellOf(m,0,0,0,[[23.9,12.36],[24.63,12.03],[36.6,1.71],[37.04,1.33],[38.46,.49]],24,0x56636b,zinc)
  cross(m,0,38.23,0,2.01)
  const x=-31.17,z=29.41
  block(m,-11.56,-.45,22.21,34,12.41,8.4,stone)
  windows(m,-10,5.16,26.43,8,3.18,1.42,4.57,glass,true)
  block(m,-28.67,-.54,6.61,9.44,14.18,36.28,honey)
  m.push(-33.4,0,6.61,-pi/2)
  windows(m,0,4.1,0,9,3.67,1.34,3.72,glass,true)
  windows(m,0,9.39,0,8,4.11,1.28,2.81,green)
  m.pop()
  const y=belfry(m,x,z,7.74,32.06,1)
  for(let i=0;i<4;i++){
    m.push(x,0,z,i*pi/2)
    windows(m,0,23.7,3.91,2,2.55,1.36,6.67,shadow,true)
    m.tri([-4.21,y,.01+3.84],[4.21,y,3.85],[0,y+4.1,3.85],light)
    m.cylinder(0,y+1.33,3.91,1.16,1.16,.16,12,shell,0,pi/2)
    m.beam([0,y+1.31,4.04],[.73,y+1.64,4.04],.12,iron)
    m.pop()
  }
  round(m,x,y,z,3.91,3.43,stone,12)
  cap(m,x,y+3.21,z,3.83,3.35,flags)
  cross(m,x,y+6.45,z,2.68)
})

export const magdalene=masonry(m=>{
  block(m,0,-.43,0,15.8,9.47,16,flags)
  block(m,0,9,0,16.2,.53,16.36,shell)
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    windows(m,0,2.11,8.04,4,3.72,1.59,4.39,glass,true)
    for(let j=-1;j<=1;j++){
      lightwell(m,4.69*j,8.12,8.19,4.25,3.24,stone,.57)
      arch(m,j*4.69,8.89,8.07,1.95,2.31,.37,.4,shell,8,undefined,.36)
    }
    m.pop()
  }
  const crowns:V3[]=[[0,11.31,0],[-5.35,9.36,-5.38],[5.35,9.36,-5.38],
    [5.35,9.36,5.38],[-5.35,9.36,5.38],[0,9.4,-6],[0,9.4,6]]
  for(const [x,y,z] of crowns){
    const r=x||z?1.77:3.19
    round(m,x,y-2,z,r,2+r*1.65,light,12)
    round(m,x,y+r*1.59,z,r*1.14,.32,honey,12)
    for(let k=0;k<8;k++){
      m.push(x,y,z,k*pi/4)
      lightwell(m,0,.17,r+.014,.5*r,1.22*r,shadow)
      m.pop()
    }
    const base=y+r*1.69
    shellOf(m,x,base,z,[[0,r*.8],[r*.5,r*1.13],[r*.97,r*1.1],[r*1.41,r*.65],[r*1.69,r*.28],[r*2.03,.13]],12,0xc99a40,gold)
    cross(m,x,base+2*r,z,r*1.19)
  }
},-.08)

export const nations=masonry(m=>{
  block(m,0,-.65,-1.5,20.53,10.67,28.54,honey)
  for(let i=-1;i<=1;i++)for(let j=0;j<4;j++){
    round(m,6.62*i,9.91,-12+j*6.91,3.34,.64,light,12)
    cap(m,6.62*i,10.47,-12+j*6.91,3.28,1.66,lead,12)
  }
  for(const d of [-1,1]){
    m.push(10.29*d,0,-1.52,d*pi/2)
    windows(m,0,2.76,0,4,6.8,3.28,5.1,0x615065,true)
    m.pop()
  }
  for(let i=-1;i<=1;i++)lightwell(m,i*6.25,.83,12.8,4.5,7,shadow,.43)
  arcade(m,0,.16,15.2,3,6.29,5.82,1.1,3.06,.92)
  for(const x of [-9.435,-3.145,3.145,9.435]){
    round(m,x,.2,15.99,.59,6.61,flags,10,.4)
    block(m,x,6.71,15.98,1.17,.74,1.05,shell)
  }
  block(m,0,9.65,14.16,20.47,1.36,4.39,light)
  for(const d of [13,16.23])m.tri([-10,11,d],[10,11,d],[0,15.66,d],d===13?stone:0xb48d46)
  for(let i=-4;i<=4;i++){
    const x=i*1.69,rise=3.6-Math.abs(i)*.63
    m.tri([x-.81,11.17,16.27],[x+.81,11.17,16.27],[x,11.17+rise,16.27],i%2?tile:0x935b4a)
  }
  for(const d of [-1,1])m.box(d*5.19,13.2,14.38,11.67,.41,4.42,shell,0,0,-d*.429)
  cross(m,0,15.49,14.37,1.65)
  for(let j=0;j<6;j++)block(m,0,-.74,19.41-j*.61,20.56,.79+.112*j,.66,flags)
},-1.37)

export const ascension=masonry(m=>{
  block(m,0,-.85,0,12,10.21,12,honey)
  const y=belfry(m,0,0,8.36,39.18,2)
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    lightwell(m,0,1.37,6.03,3.61,5.41,shadow)
    for(const side of [-1,1])block(m,side*3.92,9.05,4.14,.66,30.2,.43,light)
    for(let j=0;j<3;j++){
      block(m,0,9.22+10.09*j,4.08,8.95,.62,.92,shell)
      lightwell(m,0,11.12+10.11*j,4.2,2.51,6.75,glass)
      arch(m,0,16.63+10.11*j,4.32,1.24,1.22,.21,.23)
    }
    m.pop()
  }
  round(m,0,y,0,4.57,9.22,0x758884,8,.44)
  cap(m,0,y+9.1,0,.76,.93,gold,8)
  cross(m,0,y+9.93,0,3.02)
})
