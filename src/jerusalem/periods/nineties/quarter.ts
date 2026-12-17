import type {MeshBuilder} from '../../../mesh.ts'
import {arch,block,cap,finial,flags,glass,honey,iron,light,
  lightwell,masonry,ochre,panel,pi,round,shade,shadow,shell,stone,windows} from './stonework.ts'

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
  // Paving and steps continue in front of the ruined south wall.
  for(let j=0;j<4;j++)block(m,.1,0,9.28+.47*j,11.11,.29-j*.05,.5,flags)
  for(const s of [-1,1]){
    block(m,s*6.43,.1,11.24,3.57,.45,.77,stone)
    block(m,s*6.43,.54,11.24,3.7,.13,.83,light)
  }
  sidna(m)
},-.018)

export const cardo=masonry(m=>{
  block(m,0,-.79,0,22.5,1,47,0xb39a78)
  // A twelve metre carriageway, with a raised kerb on either side.
  for(let i=0;i<21;i++)for(let j=0;j<6;j++){
    block(m,(j-2.5)*2,.2,22-i*2.21,1.974,.18-.012*((i+2*j)%4),2.184,(i*7+j)%3?flags:light)
  }
  for(const s of [-1,1]){
    block(m,s*8.58,.18,0,5.16,.46,46.83,flags)
    block(m,s*6.43,.32,0,.88,.34,46.87,light)
  }
  // Rosovsky (1992) reports six exposed pillars at the south end. Height
  // is 16.6 ft including the plinth and capital. The carving is schematic.
  for(let i=0;i<6;i++){
    const z=17.13-i*3.15
    m.push(-6.54,.66,z)
    block(m,0,0,0,1.16,.24,1.16,light)
    round(m,0,.24,0,.58,.21,flags,10,.44)
    round(m,0,.45,0,.46,.19,light,10)
    round(m,0,.64,0,.413,3.63,i%3===1?honey:stone,12,.346)
    round(m,0,4.27,0,.4,.1,flags,10)
    round(m,0,4.37,0,.37,.49,light,10,.546)
    for(let k=0;k<8;k++){
      const a=k*pi*.25
      m.box(.41*Math.sin(a),4.57,.41*Math.cos(a),.22,.39,.18,shell,a,-.29)
    }
    block(m,0,4.86,0,1.17,.2,1.17,flags)
    m.pop()
  }
  for(let j=0;j<10;j++){
    const z=j*4.58-20.53
    block(m,-10.83,-.73,z,1.32,6.49,4.59,j%3?stone:honey)
    block(m,10.78,-.73,z,1.41,6.49,4.59,stone)
    if(j<4||j>7)continue
    m.push(-10.11,.64,z,pi/2)
    lightwell(m,0,0,.02,2.35,3.19,shadow)
    arch(m,0,2.41,.09,1.175,.78,.4,.37,flags)
    for(const s of [-1,1])block(m,s*1.36,0,.08,.38,2.41,.38,light)
    m.pop()
  }
  for(const s of [-1,1]){
    block(m,10.74*s,5.72,0,1.83,.38,46.68,light)
    block(m,10*s,7.11,0,.09,.08,46.7,iron)
    for(let k=-8;k<9;k++)block(m,10*s,6.09,k*2.91,.1,1.08,.09,iron)
  }
  for(let s=0;s<18;s++)block(m,8.17,.61,10.11+s*.61,3.51,.3+s*.297,.65,light)
  // Covered northern approach below the rebuilt two-storey school.
  block(m,0,5.42,-16.47,24.7,.84,14.24,flags)
  for(const side of [-1,1]){
    block(m,side*8.96,.21,-16.4,1.11,5.36,12.69,stone)
    block(m,side*6.15,6.17,-16.4,11.93,7.26+side*.53,13.91,stone)
    block(m,side*6.15,13.4+side*.53,-16.4,12.1,.38,14.1,light)
    for(const y of [6.93,10.24]){
      windows(m,side*6.15,y,-9.43,3,3.47,1.46,2.13,glass,true)
      block(m,side*6.15,y-.2,-9.27,10.77,.21,1.12,shell)
    }
  }
  for(let i=0;i<7;i++)block(m,-9+i*3,6.24,-9.11,.22,1.24,.23,iron)
  block(m,0,7.41,-9.11,18.31,.12,.15,iron)
},-.069)
