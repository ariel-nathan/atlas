import type {MeshBuilder as Mesh,V3} from '../../../mesh.ts'
import {arch,block,cap,flags,glass,green,honey,iron,light,masonry,panel,pi,round,shadow,shell,stone,windows} from './stonework.ts'

const turf=0x647e46,cream=0xe3dfc2,cement=0xa19d91,steel=0x748184

function field(m:Mesh){
  const material=m.material
  m.material=0
  block(m,0,-.98,0,159,1.02,139.61,cement)
  block(m,0,.04,0,84,.17,129,turf)
  for(let i=0;i<11;i+=2)block(m,0,.209,-47.7+i*9.54,68,.018,9.49,0x71894f)
  for(const s of [-1,1]){
    block(m,s*34,.227,0,.15,.028,105,cream)
    block(m,0,.227,s*52.5,68,.026,.15,cream)
    block(m,0,.227,s*36,40.32,.026,.15,cream)
    block(m,0,.227,s*47,18.32,.025,.15,cream)
    for(const side of [-1,1]){
      block(m,side*20.16,.228,s*44.25,.15,.028,16.5,cream)
      block(m,side*9.16,.228,s*49.75,.15,.028,5.5,cream)
      block(m,side*3.66,.229,s*52.5,.15,2.44,.15,cream)
      m.beam([side*3.66,2.64,s*52.54],[side*3.66,.25,s*54.58],.076,cream)
    }
    block(m,0,2.59,s*52.5,7.46,.14,.15,cream)
  }
  block(m,0,.228,0,68,.03,.15,cream)
  const ring=(i:number,r:number):V3=>[r*Math.sin(i*pi/18),.254,r*Math.cos(i*pi/18)]
  for(let i=0;i<36;i++)m.quad(ring(i,9.14),ring(i,9.3),ring(i+1,9.3),ring(i+1,9.14),cream)
  m.material=material
}

function grandstand(m:Mesh){
  // A rake of 34 steps. Slender passages divide the seat rows.
  block(m,0,-.51,26.41,110,17.31,8.14,stone)
  for(let j=0;j<34;j++){
    const z=.83*j,y=1.57+j*.456
    const w=109.7+Math.sin(j*pi/33)*3
    block(m,0,.04,z,w,y,.84,cement)
    for(let i=0;i<8;i++){
      const x=((i+.5)/8-.5)*w
      if((j>10&&j<14)&&(i===1||i===6))continue
      const c=j%5===0?0xa0adb0:i%3===1?0x5e8295:0x506d86
      block(m,x,y,z,w/8-.86,.31,.48,c)
    }
  }
  for(let i=-5;i<=5;i++){
    const x=i*10.4
    block(m,x,-.34,30.23,.89,18.02,1.51,light)
    m.beam([x,17.45,28.15],[x,22.33,31.62],.57,steel)
    m.beam([x,22.33,31.62],[x,24.71,15.62],.43,steel)
    m.beam([x,17.44,28.15],[x,24.71,15.62],.31,steel)
    block(m,x,16.79,29.96,.47,5.19,.49,iron)
  }
  for(const s of [-1,1]){
    block(m,s*50.67,.36,32.57,6.01,13.18,5.43,stone)
    block(m,s*50.67,13.51,32.57,6.36,.55,5.64,light)
  }
  windows(m,0,3.14,30.54,19,5.1,3.78,4.24,shadow)
  windows(m,0,10.17,30.54,23,4.21,3.42,3.18,glass)
  // Partial lightweight cover with open ends.
  m.box(0,23.79,23.24,110.5,.26,16.84,0xafb4b0,0,.147)
  for(let i=0;i<9;i++)block(m,0,24.99-.303*i,15.4+i*1.94,110.56,.14,.16,flags)
}

export const stadium=masonry(m=>{
  field(m)
  for(const s of [-1,1]){
    m.push(s*42.44,0,0,s*pi/2)
    grandstand(m)
    m.pop()
  }
},-.174)

function lantern(m:Mesh,x:number,r:number){
  round(m,x,15.67,0,r+.52,2.12,light,24)
  round(m,x,17.67,0,r,1.48,0x53797a,24)
  cap(m,x,19,0,r,4.68,0x76969a,24,0xb7c1b6)
  for(let j=0;j<24;j++){
    m.push(x,0,0,j*pi/12)
    block(m,0,17.63,r,.26,1.63,.34,flags)
    m.pop()
  }
}

export const malha=masonry(m=>{
  block(m,0,-1.67,0,183,17.74,90.77,stone)
  block(m,0,15.93,0,183.5,.76,91.36,light)
  block(m,0,16.69,0,145.58,1.42,10.84,green)
  for(let i=-16;i<=16;i++)block(m,i*4.24,18.09,0,.27,.14,10.97,flags)
  lantern(m,0,15.22)
  for(const s of [-1,1]){
    lantern(m,s*57.84,9.91)
    m.push(0,0,0,s===1?0:pi)
    for(const j of [-1,1]){
      block(m,j*67,-1.72,43.92,38.37,18.85,8.98,honey)
      block(m,j*67,16.95,43.92,39.16,.77,9.52,shell)
      for(let i=0;i<3;i++)panel(m,j*67,4.21+i*4.2,48.49,30,.46,0xba8f6f)
    }
    block(m,0,-1.64,46.98,34.44,19.57,9.91,light)
    block(m,0,17.85,46.98,35.13,.61,10.38,flags)
    windows(m,0,.23,51.99,5,5.68,4.94,9.26,glass,true)
    for(let j=-2;j<=2;j++)arch(m,j*5.68,7.83,52.31,2.48,1.72,.34,.47,honey,8)
    block(m,0,5.14,55.8,33.35,.46,7.68,steel)
    for(let j=-2;j<=2;j++)block(m,j*6.07,-.21,58.3,.4,5.43,.51,cement)
    m.pop()
  }
  block(m,27.74,15.84,20.61,23,19.61,20.69,light)
  for(let j=0;j<4;j++){
    m.push(27.74,0,20.61,j*pi/2)
    for(let i=0;i<5;i++)windows(m,0,17.74+i*3.44,j%2?11.53:10.41,6,3.26,2.18,2.26,glass)
    m.pop()
  }
  block(m,27.74,35.41,20.61,23.53,.55,21.14,flags)
},-.36)
