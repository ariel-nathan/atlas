import type {MeshBuilder as Mesh} from '../../../mesh.ts'
import {arch,block,flags,glass,green,honey,iron,light,masonry,palm,panel,pi,
  round,shade,shadow,shell,shellOf,stone,windows} from './stonework.ts'

const lime=0xc4b8a1,concrete=0x9e9687,parapet=0xd3c9b4

/** Recessed glazing behind a deep rhythm of individual bays. */
function bays(m:Mesh,n:number,levels:number,pitch:number,rise:number){
  const w=n*pitch
  for(let i=0;i<levels;i++){
    const y=i*rise
    panel(m,0,y,.012,w,rise,0x5a5950)
    for(let j=0;j<n;j++){
      const x=(j+.5)*pitch-w/2
      panel(m,x,y+.15,.029,pitch-.56,rise-.34,j%4===0?0x405056:glass)
      panel(m,x+.33,y+.22,.041,.11,rise-.53,honey)
      if((i+3*j)%5===1)panel(m,x-.53,y+.22,.05,.64,rise-.53,0x8b8778)
    }
    block(m,0,y+.04,.65,w+.12,.17,1.59,parapet)
    block(m,0,y+.21,1.41,w+.22,.73,.21,lime)
    panel(m,0,y+.95,1.57,w+.2,.071,iron)
  }
  for(let j=0;j<=n;j++)block(m,j*pitch-w/2,0,.68,.24,levels*rise,1.51,parapet)
}

export const plazaHotel=masonry(m=>{
  block(m,0,-2,0,57,6.69,35.79,honey)
  block(m,0,4.65,0,58.61,.58,36.06,parapet)
  block(m,-10,5.21,-13.43,15.31,4.56,8.45,stone)
  block(m,0,4.84,0,52.7,56.97,22.26,lime)
  for(const s of [-1,1]){
    m.push(0,0,0,s===1?0:pi)
    windows(m,0,.16,17.91,16,3.39,3.18,4.09,glass)
    m.push(0,5.41,11.15)
    bays(m,16,17,3.22,3.28)
    m.pop()
    block(m,0,61.06,11.48,52.64,1.23,2.96,parapet)
    for(const j of [-1,1])block(m,j*25.21,4.98,11.72,2.53,58.05,1.93,lime)
    m.pop()
    m.push(26.37*s,5.23,0,s*pi/2)
    for(let i=0;i<17;i++)windows(m,0,.86+i*3.28,0,4,3.92,1.32,1.97,glass)
    block(m,1.33,0,.28,4.92,59.46,.81,parapet)
    m.pop()
  }
  block(m,0,61.73,0,47.44,3.33,17.81,concrete)
  block(m,0,65,0,47.92,.42,18.64,flags)
  block(m,16.04,65.26,-1.66,9,2.11,11.18,parapet)
  block(m,-11.51,3.83,21.14,23,.57,7.29,parapet)
  for(const x of [-21,-2])block(m,x,-.72,23.22,.51,4.63,.51,honey)
  for(const x of [6,13,21])palm(m,x,0,21.52,x===13?10:9.1)
},.58)

export const clal=masonry(m=>{
  // Pedestal and upper slab form two very different parts of the street edge.
  block(m,0,-1.59,0,84.4,14.3,85.79,stone)
  block(m,0,12.62,0,84.74,.69,86.21,parapet)
  for(let k=0;k<4;k++){
    const side=k%2?42.24:42.92
    m.push(0,0,0,k*pi/2)
    windows(m,0,.11,side,18,4.62,4.26,3.9,glass)
    block(m,0,4.04,side+.42,83,.44,4.04,flags)
    for(let j=0;j<2;j++){
      panel(m,0,5.52+j*3.53,side+.011,81,2.06,shadow)
      windows(m,0,5.67+j*3.53,side+.04,29,2.75,2.52,1.79,green)
    }
    for(let j=-7;j<=7;j++)block(m,j*5.62,4.41,side+.14,.48,8.64,.78,light)
    m.pop()
  }
  block(m,6.66,13.29,7.64,35.48,2.42,27,lime)
  for(let i=0;i<3;i++){
    block(m,6.7,15.69,7.73+(i-1)*8,31.12,.55,6.12,glass)
    for(let j=-3;j<=3;j++)block(m,6.69+j*4.68,15.74,7.68+(i-1)*8,.29,.64,6.44,flags)
  }
  block(m,0,13.26,-24.6,53.12,51.2,23.78,concrete)
  for(const s of [-1,1]){
    m.push(0,13.26,-24.6,s>0?0:pi)
    for(let j=0;j<15;j++){
      panel(m,0,1.03+j*3.33,11.95,51.71,2.2,glass)
      windows(m,0,1.09+j*3.33,11.98,18,2.85,2.61,2.02,j%3?0x4b5250:green)
      block(m,0,.22+j*3.33,12.06,53.72,.64,.87,flags)
    }
    for(let i=-9;i<=9;i++)block(m,i*2.855,.1,12.17,.19,50.79,.72,light)
    block(m,0,50.31,12.12,53.91,1.24,1.38,parapet)
    m.pop()
    block(m,s*26.26,13.12,-24.6,2.13,52.36,25.51,lime)
  }
  block(m,-13.46,64.4,-24.06,18.4,2.55,14.42,stone)
  block(m,12.69,64.43,-24.34,17.02,1.82,8.67,flags)
  // Preserved Alliance school entrance near the new building.
  m.push(57,-.53,-33,pi)
  for(const s of [-1,1]){
    block(m,s*2.14,0,0,1.14,3.31,1.04,honey)
    block(m,s*2.14,3.14,0,1.55,.38,1.38,light)
  }
  arch(m,0,3.5,0,1.56,1.46,.72,.94,stone,12,5.91)
  block(m,0,5.82,0,5.94,.27,1.22,light)
  m.pop()
},-.63)

export const theatre=masonry(m=>{
  // Sherover auditorium with a stepped forecourt and a recessed lobby.
  block(m,0,-2,-8.69,46.24,20.12,42.55,stone)
  block(m,0,18.03,-8.72,46.91,.49,43.15,flags)
  block(m,0,18.37,-21.72,35.21,7.04,16.1,honey)
  block(m,0,25.31,-21.79,36.15,.61,16.94,flags)
  block(m,0,1.42,15.01,47.86,7.32,9.64,glass)
  block(m,0,8.67,17.64,54.41,5.32,11.86,light)
  for(let j=-8;j<=8;j++)block(m,j*2.89,1.41,19.97,.16,7.42,.41,iron)
  for(let j=-2;j<=2;j++)block(m,j*10.19,1.47,21.67,.82,7.44,1.05,flags)
  for(let j=0;j<9;j++){
    block(m,0,-1,31.69-j*.59,52.27,1.26+j*.159,.64,flags)
  }
  block(m,0,-1.12,22.81,52.27,2.67,7.78,parapet)
  for(const s of [-1,1]){
    block(m,s*24.61,-1,1.62,4.41,16.04,42.67,stone)
    m.push(s*26.86,0,0,s*pi/2)
    windows(m,0,4.33,0,10,3.37,1.34,5.01,glass)
    m.pop()
  }
  // The 1986 extension. A lower circulation wing wraps the second tall
  // hall, and opens through narrow full-height windows onto the forecourt.
  block(m,-38.48,-2,-3.74,24.42,19.4,49.13,honey)
  block(m,-38.48,17.37,-3.74,24.91,.46,49.57,light)
  block(m,-39.58,17.79,-4.73,17.32,4.72,32.59,stone)
  block(m,-39.58,22.47,-4.73,17.81,.52,32.98,flags)
  block(m,-30.09,-1.7,27.48,30.14,11.31,13.71,stone)
  block(m,-30.09,9.55,27.48,30.64,.57,14.14,light)
  block(m,-35.37,1.22,34.43,19.34,6.46,.24,glass)
  for(let j=0;j<11;j++)block(m,-44.74+j*1.87,1.21,34.61,.31,6.62,.44,iron)
  for(let j=0;j<5;j++)block(m,-34.27,-.56,35.02+j*.51,21.84,2.03-j*.29,.56,flags)
  m.push(-50.7,0,-3.7,-pi/2)
  windows(m,0,3.44,0,12,3.92,1.62,7.91,glass)
  for(let j=-5;j<=5;j++)block(m,j*3.92,.12,.23,.62,15.98,1.17,light)
  m.pop()
  // Abstract relief, without reproducing the façade sculpture.
  for(let j=-18;j<=18;j++){
    const y=11.33+Math.sin(j*.54)*.98
    block(m,j*1.32,y-.92,23.59,1.11,1.86+j*j%5*.17,.4,stone)
    block(m,j*1.32-.31,y-.48,23.83,.26,1.32,.27,honey)
  }
},-1.22)

export const gilo=masonry(m=>{
  // A type study. Four banks of terraces reach six storeys at the low end.
  for(let k=0;k<4;k++){
    m.push((k-1.5)*13,0,(k%3)*3.8)
    for(let j=0;j<6;j++){
      const y=j*3.17,front=15.74-j*3.26,back=-14.82
      block(m,0,j?y:-1,(back+front)/2,12.89,j?3.17:4.17,front-back,k%2?lime:stone)
      block(m,0,y+3.07,(back+front)/2,12.96,.2,front-back+.41,flags)
      block(m,0,y+.11,front+1.46,12.73,.41,3.09,light)
      block(m,0,y+.48,front+2.93,12.76,.85,.29,lime)
      windows(m,.14,y+.36,front+.02,3,3.57,2.66,2.24,glass)
      for(const s of [-1,1]){
        block(m,s*6.21,y+.54,front+1.51,.34,.77,3.12,honey)
        m.push(6.46*s,y,-8.63,s*pi/2)
        windows(m,0,.92,0,3,3.75,1.49,1.53,shade)
        m.pop()
      }
      m.push(0,y,back-.02,pi)
      windows(m,0,1.02,0,4,2.91,1.61,1.68,glass)
      m.pop()
    }
    block(m,-2.44,19.1,-8.92,5.74,1.28,6.53,flags)
    m.pop()
  }
  // Flights and shared landings follow a stepped end wall.
  for(let j=0;j<6;j++){
    m.push(-27.24,3.17*j,9.87-j*4.78)
    for(let i=0;i<17;i++)block(m,0,i*.186,-.28*i,2.45,.2,.31,parapet)
    m.beam([-1.14,1.06,0],[-1.14,4.21,-4.78],.11,iron)
    for(let i=0;i<6;i++)block(m,-1.14,i*.529,-i*.8,.093,1.11,.095,iron)
    block(m,0,-1-j*3.17,-2.42,2.26,1+j*3.17,4.76,stone)
    block(m,0,3.01,-4.79,2.46,.19,.5,light)
    m.pop()
  }
},-.44)

export const shrine=masonry(m=>{
  // The corner stones and water belong to a square basin. A separate
  // stair descends on its east side, in front of the high black wall.
  block(m,8.4,-1.46,0,63.6,1.86,46.83,flags)
  block(m,0,.34,0,37.64,.51,37.64,light)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      block(m,s*18.13,.81,t*18.13,2.27,1.06,2.27,stone)
      block(m,s*18.13,1.84,t*18.13,1.91,.21,1.91,light)
    }
    for(let k=-2;k<=2;k++){
      block(m,s*21.32,.4,k*8.81,.04,.015,8.81,honey)
      block(m,k*8.81,.4,s*21.31,8.81,.015,.04,honey)
    }
  }
  const old=m.material
  m.material=0
  block(m,0,.822,0,36.44,.066,36.44,0x609497)
  shellOf(m,0,0,0,[[.86,12.36],[1.64,13.02],[2.71,13.46],[3.62,13.32],[4.52,12.72],
    [5.58,11.31],[6.41,9.64],[7.31,6.74],[7.95,4.58],[8.44,3.13],[9.17,2.34],
    [9.78,2.11],[10.49,2.29],[10.92,2.73],[11.23,2.8],[11.49,2.63],[11.52,1.84]],
    48,0xe8e5d7,0xd3d3c9,2)
  round(m,0,11.24,0,1.96,.26,glass,24)
  for(let k=0;k<12;k++){
    m.push(0,0,0,k*pi/6)
    // Low jets curve back onto the ceramic covering.
    for(let j=0;j<5;j++){
      const jet=(t:number):[number,number,number]=>[0,.93+3.68*t-.53*t*t,15.49-2.56*t]
      m.beam(jet(j/5),jet((j+1)/5),.055,0xbbd3cc)
    }
    m.pop()
  }
  block(m,35.12,.37,0,2.14,7.87,21.21,0x31302e)
  for(const side of [-1,1]){
    m.push(35.12+side*1.09,0,0,side*pi/2)
    for(let j=-5;j<=5;j++)for(let k=0;k<5;k++){
      panel(m,j*1.91,.44+k*1.54,.01,1.87,1.51,(j*k)%3===0?0x393738:0x363536)
    }
    m.pop()
  }
  m.material=old
  block(m,27.13,.36,0,6.51,.091,22.4,shade)
  for(let j=0;j<12;j++){
    block(m,27.13,.403,-10.62+.72*j,6.42,.61-.047*j,.75,flags)
    for(const s of [-1,1]){
      block(m,27.13+3.35*s,.39,-10.39+j*1.73,.62,.79+j*.17,1.57,light)
    }
  }
  block(m,27.13,.41,9.74,6.53,3.06,1.49,light)
  m.push(27.13,.46,8.97,pi)
  panel(m,0,0,0,5.65,2.69,shadow)
  m.pop()
},.225)

export const museum=masonry(m=>{
  // 12 m grid. Paired and quadruple modules climb towards the inner halls.
  const halls=[
    [-4,-4,2,2,8.2],[-2,-4,2,2,9.6],[0,-4,2,2,12.9],[2,-4,2,2,10.8],
    [-4,-2,2,2,9.8],[-1,-2,2,2,14.5],[1,-2,2,2,12.3],[3,-2,1,2,8.3],
    [-4,0,2,2,11.5],[-2,0,1,2,8.7],[0,0,2,2,10.6],[2,0,2,2,11.5],
    [-2,2,2,2,8.7],[0,2,2,2,9.4],[2,2,1,1,6.5],[-3,2,1,1,6.5]]
  for(const [i,j,w,d,h] of halls){
    m.push(12*i+6*w,0,12*j+6*d)
    block(m,0,-1,0,w*12-.77,h-.5,d*12-.77,lime)
    block(m,0,h-1.54,0,w*12-1.04,1.41,d*12-1.04,glass)
    block(m,0,h-.16,0,w*12-.19,.52,d*12-.19,parapet)
    for(let k=0;k<4;k++){
      const side=k%2?w:d,wide=k%2?d:w
      m.push(0,0,0,k*pi/2)
      block(m,0,h+.36,6*side-.22,wide*12-.36,.42,.17,shell)
      for(let l=0;l<wide*4;l++)
        block(m,3*l+1.5-6*wide,h-1.58,6*side-.51,.09,1.49,.08,iron)
      m.pop()
    }
    if(w===2&&d===2){
      block(m,0,h+.29,0,9.41,.6,9.41,concrete)
      block(m,0,h+.82,0,8.79,.13,8.79,green)
      for(let k=-3;k<=3;k++)block(m,k*1.29,h+.95,0,.17,.1,8.81,light)
    }
    m.pop()
  }
  // Two low edge walls along an ascending outdoor walk.
  for(const s of [-1,1])block(m,54.31+4.42*s,-.82,0,.81,1.72,95.38,stone)
  for(let i=0;i<32;i++)block(m,54.31,-1,45-i*2.85,8.11,1.12+.073*i,2.94,light)
},.62)
