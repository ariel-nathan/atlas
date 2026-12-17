import type {MeshBuilder} from '../../../mesh.ts'
import {arch,block,cap,finial,flags,glass,honey,iron,light,
  lightwell,masonry,ochre,panel,pi,round,shade,shadow,shell,stone,windows} from './workshop.ts'

function sidna(m:MeshBuilder){
  m.push(-5.25,0,17.8,-.14)
  block(m,0,-.52,0,4.17,12.83,4.18,honey)
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    lightwell(m,0,9.22,2.11,.55,1.6,shadow)
    for(let j=-1;j<=1;j++)block(m,j*1.19,11.9,2.26,.58,.59,.58,light)
    block(m,0,12.89,2.25,4.52,.77,.19,stone)
    m.pop()
  }
  block(m,0,12.47,0,4.96,.48,4.96,shell)
  round(m,0,12.62,0,1.52,2.54,flags,8)
  round(m,0,15.11,0,1.72,.25,light,8)
  cap(m,0,15.32,0,1.61,1.61,0xa39982)
  finial(m,0,16.91,0,1.27)
  m.pop()
}

export const hurva=masonry(m=>{
  block(m,3,-.5,3,30,.63,27,flags)
  block(m,0,.1,0,15.28,.12,13.7,0xcab698)
  for(let i=-2;i<=2;i++)block(m,0,.219,i*2.46,15.24,.011,.025,0x9d8971)
  // Incomplete walls retain the empty footprint of the hall.
  for(const end of [-1,1]){
    for(let i=0;i<7;i++){
      const z=-6.41+2.18*i,h=[6.94,5.21,3.45,2.82,3.11,4.14,5.75][i]+end*.42
      block(m,end*8.96,-.4,z,2.37,h+.4,2.23,i%3?stone:honey)
      for(let j=0;j<3;j++)block(m,end*8.97,h,z+(j-1)*.7,2.31,.18+((i+j)%3)*.13,.69,j===1?light:stone)
    }
    block(m,end*8.57,-.53,7.98,3.16,5.56,2.05,stone)
    block(m,end*8.27,-.53,-7.91,3.71,8.59,2.13,honey)
    block(m,end*7.37,6.6,-7.91,1.81,2.37,1.69,light)
    block(m,end*7.21,8.08,-7.91,2.14,.39,2.17,shell)
    block(m,end*7.2,8.47,-7.91,1.78,.39,1.81,flags)
    block(m,end*7.84,8.83,-7.91,2.95,.07,2.07,honey)
  }
  // One arc only, open sky on each face. The outside radius gives a 16 m crown.
  arch(m,0,8.8,-7.91,6.3,6.3,.9,1.54,light,30)
  for(const s of [-1,1]){
    for(let k=0;k<6;k++)block(m,7.2*s,2.39+k*.69,-7.91,1.95,.667,2.16,k%2?light:stone)
    block(m,6.97*s,.07,-7.91,1.32,2.63,2.12,light)
    block(m,6.84*s,2.54,-7.91,1.4,.39,2.24,shell)
  }
  for(const z of [-8.7,-7.12]){
    m.push(0,0,z,z< -8?pi:0)
    // A pronounced keystone band and thin joints break up the new work.
    for(let i=1;i<30;i++){
      const a=pi*i/30
      m.push(6.75*Math.cos(a),8.8+6.75*Math.sin(a),0,0,0,a-pi/2)
      panel(m,0,-.451,.02,i===15?.14:.032,.899,i===15?shell:shade)
      m.pop()
    }
    m.pop()
  }
  // Low triple openings face the square. Leave a passage through the middle.
  for(let j=0;j<4;j++)block(m,(j-1.5)*4.08,-.23,7.93,.91,2.24,2.03,honey)
  for(let i=-1;i<=1;i++){
    arch(m,4.08*i,2,7.93,1.59,1.44,.45,2.02,light,10,4.09)
    block(m,4.08*i,4.085,7.93,4.09,.36,2.12,stone)
    if(i!==0){
      for(const side of [-1,1])block(m,4.08*i+.65*side,4.41,7.9,1.29,.62-.24*i*side,1.92,honey)
    }
  }
  block(m,0,.22,0,2.2,.53,2.2,honey)
  block(m,0,.74,0,2.53,.19,2.54,light)
  for(let j=0;j<36;j++){
    const x=(j%2?1:-1)*(4.9+(j*7%15)*.15)
    m.box(x,.43,5.23-j*17%31*.35,.79,.4+j%3*.14,.53,j%5?stone:ochre,j*.81,j%3*.109)
  }
  block(m,-15.18,-.5,-1.21,8.53,6.16,21.25,honey)
  block(m,-15.18,5.64,-1.21,8.71,.24,21.46,light)
  m.push(-10.91,0,-1.21,pi/2)
  windows(m,0,1.31,0,5,3.65,1.48,2.9,shadow,true)
  m.pop()
  // A short piece of the square, with a shaded stone bench and an old cistern rim.
  block(m,23.42,-.35,7,14,.44,26,flags)
  round(m,15.1,.11,10.1,1.35,1.07,stone,10)
  round(m,15.1,1.17,10.1,1.54,.23,shell,10)
  round(m,15.1,1.395,10.1,.98,.021,shadow,10)
  block(m,18.5,.07,-6.11,1.12,.51,6.11,honey)
  block(m,18.5,.54,-6.11,1.22,.16,6.29,light)
  sidna(m)
},-.018)

export const cardo=masonry(m=>{
  block(m,0,-.79,0,23,1,47,0xb39a78)
  for(let i=0;i<20;i++){
    const n=i<14?6:3+(i%3)
    for(let j=0;j<n;j++){
      const h=.29-.02*((i+2*j)%4)
      block(m,(j-2.5)*1.99,.2,20.72-i*2.21,1.94,h,2.18,(i*7+j)%3?flags:light)
    }
  }
  for(const [x,z,h] of [[-6.88,-9,1.29],[-6.88,-5.78,1.72],[-6.88,-2.56,.69],[-6.88,.66,.61],[-6.88,3.88,.97],
    [6.94,-12,.51],[6.94,-8.78,.81],[6.94,-5.56,1.22]]){
    block(m,x,.17,z,1.38,.59,1.38,honey)
    round(m,x,.76,z,.72,.31,light,8,.53)
    round(m,x,1.07,z,.43,h,stone,10,.39)
  }
  for(let j=0;j<3;j++)m.cylinder(7.72,.68,3.51+j*2.21,.44,.45,1.78,8,stone,.12,pi/2)
  for(let j=0;j<10;j++){
    block(m,-10.53,-.73,j*4.5-20,2.16,4.54+j%4*.62,4.58,j%3?stone:honey)
    block(m,10.64,-.73,j*4.5-20,1.94,4.93+j%2*.21,4.53,shade)
  }
  for(let s=0;s<12;s++)block(m,7.81,.21,11.6+s*.52,3.38,.26+s*.29,.56,light)
  // Concrete spanning a bare opening marks the construction sequence seen by Krendel.
  block(m,0,4.96,-16.47,24.7,.87,14.24,0xac9e89)
  for(const side of [-1,1]){
    block(m,side*8.96,.21,-16.4,1.11,4.85,12.69,0xab9c84)
    block(m,side*6.15,5.79,-16.4,11.93,6+side*.53,13.91,stone)
    block(m,side*6.15,11.75+side*.53,-16.4,12.1,.38,14.1,light)
    windows(m,side*6.15,7.84,-9.43,3,3.47,1.46,2.13,glass)
    block(m,side*6.15,7,-9.27,10.77,.21,1.12,shell)
  }
  for(let i=0;i<7;i++)block(m,-9+i*3,5.77,-9.11,.22,1.24,.23,iron)
  block(m,0,6.88,-9.11,18.31,.12,.15,iron)
},-.069)
