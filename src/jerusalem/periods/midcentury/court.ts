import {arcade, arch, ashlar, block, bronze, cap, crescent, disc, dusk, edge,
  flight, glass, lead, light, mason, old, pale, panel, pi, roof, shade, smooth, turn} from './stone.ts'
import type {M} from './stone.ts'

const cobalt=0x305475, turquoise=0x42858d, blue=0x386881, marble=0xd7ccb8
const terrace=3.8

function tiledOctagon(m:M){
  const face=24.35, radius=face/Math.cos(pi/8), width=2*face*Math.tan(pi/8)
  disc(m,0,0,radius+.28,-.02,.34,pale,8)
  disc(m,0,0,radius,.34,4.28,marble,8)
  smooth(m,()=>{
    disc(m,0,0,radius,4.28,10.82,blue,8)
    disc(m,0,0,radius+.08,10.82,11.04,marble,8)
    disc(m,0,0,radius,11.04,11.92,cobalt,8)
    disc(m,0,0,radius+.18,11.92,12.13,turquoise,8)
    m.cylinder(0,12.57,0,11.28,radius-.28,.94,8,lead,pi/8)
  })
  for(let k=0;k<8;k++){
    m.push(0,0,0,k*pi/4)
    m.push(0,0,face)
    const door=k%2===0
    for(let i=-3;i<=3;i++){
      const x=i*width/7
      if(!door||i!==0){
        panel(m,x,.39,.019,2.67,3.79,i%2===0 ? marble : 0xcbbb9f)
        panel(m,x,.6,.028,2.39,3.34,i%2===0 ? 0xc9c0ae : 0xd6c9b5)
      }
      smooth(m,()=>{
        light(m,x,4.78,.05,1.97,3.64,1.12,Math.abs(i)<3? glass:cobalt,.185,turquoise)
        if(Math.abs(i)<3){
          // Opaque strips over glazing suggest the colored plaster grilles.
          for(let p=-2;p<=2;p++)panel(m,x+p*.34,4.78,.086,.055,3.76,blue)
          for(let p=1;p<=5;p++)panel(m,x,4.78+p*.59,.089,1.89,.051,cobalt)
        }
        for(let j=-1;j<=1;j++){
          const t=x+j*.78
          m.quad([t,9.94,.033],[t+.31,10.29,.033],[t,10.64,.033],[t-.31,10.29,.033],j ? turquoise : 0xa1c0bc)
        }
      })
    }
    block(m,0,.01,width,.21,4.11,4.36,marble)
    if(door){
      light(m,0,.3,.19,3.28,4.47,1.74,0x51402d,.33,pale)
      block(m,0,.26,.08,.11,.33,4.71,bronze)
      for(const x of [-2.64,2.64]){
        disc(m,x,3.04,.44,0,.62,ashlar)
        disc(m,x,3.04,.31,.62,5.28,marble)
        block(m,x,3.04,.97,.95,5.08,5.55,edge)
      }
      arch(m,0,5.55,3.04,4.62,1.43,7.21,.62,marble)
      for(const x of [-2.68,2.68])block(m,x,3.04,.75,.62,5.55,7.21,marble)
      block(m,0,1.78,6.44,3.68,7.2,7.51,pale)
      smooth(m,()=>block(m,0,1.78,6.87,3.82,7.51,7.68,lead))
      flight(m,5.8,.31,1.65,2)
    }
    m.pop()
    m.pop()
  }
}

function goldShell(m:M){
  const r=11.45
  smooth(m,()=>{
    disc(m,0,0,r,12.3,20.25,cobalt,16)
    for(const y of [12.95,13.22,18.95,19.94])disc(m,0,0,r+.1,y,y+.17,turquoise,16)
    for(let k=0;k<16;k++){
      m.push(0,0,0,k*pi/8)
      const d=r*Math.cos(pi/16)
      light(m,0,13.72,d+.044,2.2,3.23,1.21,glass,.27,turquoise)
      for(let i=-1;i<=1;i++)panel(m,i*.52,13.72,d+.087,.064,3.41,0x8aaba9)
      m.pop()
    }
    disc(m,0,0,11.72,20.22,20.56,0xb89446,40)
    const section:[number,number][]=[[11.25,20.56],[11.3,21.48],[11.05,23.69],[10.36,25.63],
      [9.29,27.47],[7.68,29.16],[5.82,30.47],[3.92,31.43],[1.88,32.12],[.28,32.47],[0,32.49]]
    turn(m,section,48,0xd6ae57,0xddb75e)
    // Thin radial joints give the aluminum skin a different finish to lead.
    for(let i=0;i<24;i++){
      const a=i*pi/12
      m.push(0,0,0,a)
      for(let j=1;j<section.length-1;j++){
        const [u,y]=section[j-1], [v,h]=section[j]
        m.quad([-.041,y,u+.027],[.041,y,u+.027],[.041,h,v+.027],[-.041,h,v+.027],0xb89045)
      }
      m.pop()
    }
    disc(m,0,0,.69,32.28,32.57,bronze,10)
  })
  crescent(m,32.49,3.64)
}

function chain(m:M){
  for(const n of [11,6]){
    const radius=n===11?6.18:3.03, step=pi*2/n
    const span=2*radius*Math.sin(step/2), d=radius*Math.cos(step/2)
    for(let i=0;i<n;i++){
      const a=i*step, x=radius*Math.sin(a), z=radius*Math.cos(a)
      disc(m,x,z,.27,0,.28,pale,8)
      disc(m,x,z,.19,.28,3.26,i%3===1?old:marble,8)
      block(m,x,z,.61,.58,3.1,3.5,edge)
      m.push(0,0,0,a+step*.5)
      arch(m,0,3.49,d,span,1.13,4.88,.43,pale,6)
      m.pop()
    }
  }
  smooth(m,()=>{
    disc(m,0,0,6.6,4.88,5.19,turquoise,11)
    m.cylinder(0,5.51,0,3.14,6.65,.66,11,lead,pi/11)
    disc(m,0,0,3.17,5.7,7.43,blue,6)
    for(let i=0;i<6;i++){
      m.push(0,0,0,i*pi/3)
      for(const x of [-.62,.62])light(m,x,5.92,2.78,.65,.76,.38,glass,.075,turquoise,4)
      m.pop()
    }
    cap(m,0,0,7.43,3.16,2.93,lead,16)
  })
  crescent(m,10.31,1.12)
}

function canopy(m:M,x:number,z:number,r:number,h:number){
  m.push(x,0,z)
  for(let i=0;i<8;i++){
    const a=i*pi/4
    disc(m,Math.sin(a)*r,Math.cos(a)*r,.16,0,h,pale,6)
  }
  disc(m,0,0,r+.33,h-.12,h+.28,pale,8)
  smooth(m,()=>cap(m,0,0,h+.26,r+.17,r*.85,lead))
  m.pop()
}

export const dome=mason(m=>{
  m.push(0,0,0,.146)
  // Upper paving is part of this model. The map grades only the lower court.
  // The 1945 survey shows an asymmetric trapezoid, wider along the north.
  const top=terrace
  m.quad([-55,top,60],[74,top,60],[95,top,-105],[-70,top,-105],0xcdbc9f)
  for(const [a,b,c,d] of [[-55,60,74,60],[74,60,95,-105],[95,-105,-70,-105],[-70,-105,-55,60]]){
    m.quad([a,-.89,b],[c,-.89,d],[c,top,d],[a,top,b],ashlar)
    m.beam([a,top-.16,b],[c,top-.16,d],.43,pale,.38)
  }
  // Narrow changes of tone in the paved surface retain a sense of scale
  // without drawing a grid of joints across the whole hill.
  for(let k=0;k<8;k++){
    m.push(0,top+.027,0,k*pi/4)
    for(const [inner,outer,tone] of [[25.03,25.79,old],[25.79,28.37,pale],[28.37,28.6,old]]){
      const a=inner*Math.tan(pi/8), b=outer*Math.tan(pi/8)
      m.quad([-b,0,outer],[b,0,outer],[a,0,inner],[-a,0,inner],tone)
    }
    m.pop()
  }
  for(const [x,z,w,d] of [[1,-65,10,74],[2,44,12,31],[-42,3,30,10],[60,0,38,13]]){
    block(m,x,z,w,d,top,top+.016,0xd1c0a5)
  }
  for(const [x,w] of [[-33,58],[25.5,22],[68,29]])block(m,x,-103.54,w,1.43,top,top+.37,pale)
  for(const [x,z,a,count] of [
    [2,59.2,0,4],[42,59.2,0,3],[81.1,0,pi/2-.127,5],[-59.5,3,-pi/2+.091,4],
    [-66.8,-79,-pi/2+.091,3],[-55.3,47,-pi/2+.091,3],[6,-104.2,pi,3],[45,-104.2,pi,3]
  ]){
    m.push(x,0,z,a)
    arcade(m,count,4.05,terrace,terrace+4.41,1.93,.83,.57)
    m.push(0,0,1.08)
    flight(m,count*4.05+1.18,terrace,9.52,20)
    for(const dir of [-1,1]){
      const q=dir*(count*2.025+.84)
      m.beam([q,terrace+.37,0],[q,.37,9.52],.48,pale,.69)
    }
    m.pop()
    m.pop()
  }
  m.push(0,terrace,0)
  tiledOctagon(m)
  goldShell(m)
  m.push(36.6,0,0)
  chain(m)
  m.pop()
  canopy(m,-46,-51,1.86,3)
  canopy(m,-34,-16,2.4,3.65)
  canopy(m,-47,14,1.72,3.14)
  // The southwest school occupies two levels at the edge of the court.
  block(m,-39,54,21,11,-terrace,4.59,pale)
  block(m,-39,54,21.33,11.34,4.59,4.84,edge)
  for(const x of [-46,-32])cap(m,x,54,4.84,3.35,2.76,old)
  for(let i=0;i<5;i++)light(m,-46+i*3.47,.5,59.58,1.34,1.86,.76,dusk,.15,pale)
  m.pop()
  m.pop()
})

function qibliPorch(m:M){
  m.push(0,0,-33,pi)
  for(let i=-3;i<=3;i++){
    const center=i===0
    const x=center ? 0 : Math.sign(i)*(8.53+(Math.abs(i)-1)*6.56)
    light(m,x,.17,.072,center?4:2.61,4.52,1.33,dusk,.31,pale)
    for(const part of [-1,1])panel(m,x+part*.67,.22,.119,.91,4.35,0x644e39)
    const w=center ? 9.13:5.42
    const crown=center?10.12:8.6
    arch(m,x,5.59,6.15,w,center?3.84:2.42,crown,1.08,pale,10)
    block(m,x,3.34,center?10.5:6.56,6.99,crown,crown+.3,edge)
    for(const side of [-1,1]){
      const post=x+side*(w*.5+.282)
      block(m,post,6.15,.574,1.08,0,crown,pale)
      disc(m,x+side*(w*.5+.19),6.77,.219,.3,5.61,old,8)
      block(m,post,6.42,.86,1.65,5.24,5.61,edge)
    }
    if(!center)block(m,x,3.08,6.43,6.12,8.69,9.49,pale)
  }
  block(m,0,3.06,10.44,6.22,10.42,12.48,ashlar)
  light(m,0,10.61,6.21,1.66,.45,.8,glass,.12,pale)
  m.pop()
}

export const aqsa=mason(m=>{
  m.push(0,0,0,.156)
  block(m,0,3.45,50.1,72.9,-1.37,9.17,ashlar)
  block(m,0,3.45,50.73,73.52,9.17,9.54,edge)
  block(m,0,3,12,72,9.54,15.97,pale)
  block(m,0,29.4,50,20.9,9.54,13.14,pale)
  for(const side of [-1,1]){
    block(m,side*34.42,25.6,18.91,28.51,-1.45,8.54,old)
    block(m,side*34.42,25.6,19.45,28.8,8.54,8.88,pale)
    for(let j=0;j<4;j++){
      const x=side*(28+j*4.14)
      light(m,x,2.44,39.91,1.67,2.63,.92,shade,.17,pale)
      cap(m,x,27,8.88,1.97,1.09,ashlar)
    }
    m.push(side*34.42,0,11.29,pi)
    for(const x of [-5.65,-2.64,2.64,5.65])light(m,x,2.64,.07,1.68,2.31,.91,glass,.185,pale)
    light(m,0,0,.07,2.3,2.52,1.23,dusk,.18,ashlar)
    m.pop()
    m.push(0,0,0,side*pi/2)
    for(let i=0;i<5;i++)light(m,-side*(14.73+5.3*i),2.89,43.94,1.89,2.46,.96,glass,.22,pale)
    for(let i=0;i<9;i++){
      const x=side*(28.8-i*5.08)
      light(m,x,2.58,25.112,1.92,3.95,.91,glass,.16,pale)
      for(const dx of [-.48,.48])light(m,x+dx,10.78,6.06,.78,2.83,.45,glass,.081,ashlar,4)
    }
    m.pop()
  }
  block(m,-61.31,31.62,35.47,16.13,-1.47,6.23,ashlar)
  block(m,-61.31,31.62,35.96,16.56,6.23,6.53,pale)
  m.push(-61.31,0,23.49,pi)
  for(let i=-3;i<=3;i++)light(m,i*4.48,.19,0,2.16,2.91,1.24,dusk,.22,pale)
  m.pop()
  qibliPorch(m)
  smooth(m,()=>{
    m.push(0,0,-6,pi/2)
    roof(m,0,0,55,13.12,15.92,2.56,lead)
    m.pop()
    roof(m,0,29.35,50.34,21.37,13.14,3.34,0x757d83)
    for(let i=-3;i<=3;i++){
      if(i===0)continue
      m.push((Math.abs(i)*6.18+3.21)*Math.sign(i),0,-7.1,pi/2)
      roof(m,0,0,50.5,6.18,9.56,.54,0x989799)
      m.pop()
    }
  })
  block(m,0,-32.95,11.98,.3,11.94,16.22,ashlar)
  m.push(0,0,-33.17,pi)
  for(const i of [-1,0,1])light(m,i*2.26,12.9,.054,1.57,1.92,.84,glass,.16,pale)
  m.pop()
  m.push(0,0,27.47)
  disc(m,0,0,8.19,13.18,19.78,pale,16)
  for(let i=0;i<16;i++){
    m.push(0,0,0,i*pi/8)
    light(m,0,16.51,8.096,1.52,1.9,.79,shade,.145,ashlar)
    m.pop()
  }
  smooth(m,()=>{
    disc(m,0,0,8.37,19.71,20.17,0x9e9da0,32)
    const section:[number,number][]=[[8.21,20.16],[8.33,21.65],[8.06,23.32],[7.34,24.84],
      [6.14,26.37],[4.37,27.58],[2,28.51],[0,28.85]]
    turn(m,section,40,0xc2c6c5,0xcbd0cd)
    for(let i=0;i<20;i++){
      m.push(0,0,0,i*pi/10)
      for(let j=1;j<section.length;j++){
        const [r,y]=section[j-1], [s,h]=section[j]
        m.quad([-.076,y+.034,r+.032],[.076,y+.034,r+.032],[.076,h+.034,s+.032],[-.076,h+.034,s+.032],0x969da0)
      }
      m.pop()
    }
  })
  crescent(m,28.71,2.86)
  m.pop()
  // Al-Kas. The low circular rim is set inside a wider ring of stone seats.
  m.push(0,0,-71)
  disc(m,0,0,8.71,-.45,.12,pale,24)
  disc(m,0,0,4.41,.12,.97,ashlar,24)
  smooth(m,()=>disc(m,0,0,4.14,.97,1.01,0x6b9290,24))
  disc(m,0,0,.32,.99,1.96,pale,10)
  m.cylinder(0,2.11,0,.89,.23,.35,12,pale)
  for(let k=0;k<24;k++){
    const a=k*pi/12
    m.box(Math.sin(a)*5.6,.36,Math.cos(a)*5.6,.73,.48,.5,old,a)
  }
  m.pop()
  m.pop()
})

export function minaret(m:M,x:number,z:number,h:number,round=false){
  m.push(x,0,z)
  block(m,0,0,4.84,4.84,-1.14,h*.33,old)
  if(round)disc(m,0,0,1.85,h*.33,h*.73,ashlar,12)
  else{
    block(m,0,0,3.75,3.75,h*.33,h*.74,ashlar)
    for(let i=0;i<4;i++){
      m.push(0,0,0,i*pi/2)
      light(m,0,h*.53,1.915,.71,1.27,.36,dusk,.097,pale)
      block(m,0,1.94,3.7,.19,h*.704,h*.711,edge)
      m.pop()
    }
  }
  const n=round ? 12:8
  m.cylinder(0,h*.743,0,2.89,2.07,h*.05,n,pale,pi/n)
  disc(m,0,0,2.91,h*.768,h*.8,pale,n)
  disc(m,0,0,1.29,h*.8,h*.91,ashlar,n)
  for(let i=0;i<n;i++){
    const a=i*pi*2/n
    disc(m,Math.sin(a)*2.45,Math.cos(a)*2.45,.085,h*.8,h*.895,old,6)
  }
  m.cylinder(0,h*.91,0,1.26,2.89,h*.04,n,lead,pi/n)
  cap(m,0,0,h*.928,1.22,h*.072,pale,n)
  crescent(m,h,1.28)
  m.pop()
}

// Courtyard frontage only. Public arcades and the capped fountain break up
// the edge of the open paving without turning the entire precinct into a block.
export const walk=mason(m=>{
  m.push(0,0,0,.153)
  m.push(0,0,0,pi/2)
  block(m,0,-4.7,186,4.62,-.92,8.21,old)
  arcade(m,32,5.73,-.63,4.46,2.29,1.07,1.16,ashlar)
  block(m,0,-2.03,184.9,5.9,7.33,7.57,edge)
  for(let i=-14;i<=14;i++){
    const x=i*5.73+2.86
    light(m,x,.21,-2.33,1.76,2.68,.99,dusk)
  }
  for(const [x,w,h] of [[-73,21,13],[-41,32,10.7],[-5,23,15],[40,29,12.84],[79,21,11.84]]){
    block(m,x,-3.71,w,6.61,7.57,h,pale)
    block(m,x,-3.71,w+.35,6.96,h,h+.35,edge)
    for(let i=-2;i<=2;i++)light(m,x+i*w*.179,8.26,-.31,1.61,1.27,.75,glass,.13,ashlar)
    if(h>12.3)cap(m,x,-3.6,h+.35,3.26,1.6,ashlar)
  }
  m.pop()
  m.push(-.32,0,-122,pi/2)
  arcade(m,10,5.74,-.74,4.22,2.47,1.04,1.19,pale)
  block(m,0,-2.51,57.88,6.11,7.24,7.54,pale)
  block(m,0,-5.19,58,2.88,-1.13,7.24,ashlar)
  m.pop()
  m.push(65,0,-157,-.062)
  arcade(m,23,5.82,-.56,4.09,2.43,1.11,1.13,pale)
  block(m,0,-2.91,135.16,6.91,7.06,7.45,pale)
  block(m,0,-5.48,135.08,2.61,-1.15,7.06,ashlar)
  m.pop()
  minaret(m,-3,-155,35.3)
  // Sabil Qaytbay
  m.push(19.1,0,94)
  block(m,0,0,5.44,5.44,-.68,6.87,ashlar)
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    light(m,0,1.13,2.785,2.3,2.37,1.49,shade,.32,pale)
    for(let j=0;j<9;j++)panel(m,(j-4)*.24,1.15,2.817,.052,2.49,bronze)
    block(m,0,2.89,3.14,.61,.56,.94,pale)
    m.pop()
  }
  block(m,0,0,5.92,5.92,6.87,7.29,edge)
  disc(m,0,0,2.73,7.29,8.32,old,8)
  turn(m,[[2.46,8.32],[2.42,9.52],[2.04,10.45],[1.32,11.37],[0,12.34]],16,ashlar,pale)
  crescent(m,12.3,1.12)
  m.pop()
  m.pop()
})
