import type {M} from './stone.ts'
import {arcade, arch, ashlar, block, cap, disc, dusk, edge, flight, glass,
  light, mason, old, pale, panel, pi, shade, turn} from './stone.ts'
import {minaret} from './court.ts'

const stones=[0xbea686,ashlar,0xb49e80,0xcab697,pale,0xc5ac8b,0xbca483]
const shutters=[0x51594d,0x564839,0x5c716e,glass]

// The old pavement ends at cross walls. The retaining face runs north and
// south beyond the lane, disappearing behind the adjacent houses.
function retaining(m:M){
  // The ground behind the exposed stone is 10 m above the pavement.
  // Keep the greater height at the old lane, with lower parapets farther
  // south. Extend the base through the terrain transition under the wall.
  block(m,3.8,41,7.6,176,-3.6,11.87,0x988366)
  // Paired portals at the upper end of Street of the Chain. The adjoining
  // four bays close the short space to the long western colonnade.
  block(m,2.7,-66.1,10.41,38.2,-3.6,10.035,old)
  m.push(3.8,10,-54,pi/2)
  arcade(m,2,5.98,-.19,3.54,2.01,7.6,1.41,pale)
  block(m,0,0,14,7.63,5.83,7.52,ashlar)
  block(m,0,0,14.28,7.86,7.52,7.86,pale)
  for(const side of [-1,1]){
    m.push(0,0,0,side<0?pi:0)
    for(let j=-3;j<4;j++)light(m,j*1.92,6.04,3.84,.74,.69,.38,glass,.12,edge)
    m.pop()
  }
  m.pop()
  m.push(5.17,10,-73.22,pi/2)
  block(m,0,-4.67,24.44,4.6,-.36,8.19,old)
  arcade(m,4,5.79,-.16,4.46,2.29,1.07,1.16,ashlar)
  block(m,0,-2.03,24.47,5.9,7.33,7.57,edge)
  block(m,0,-3.71,22.4,6.55,7.57,12.34,ashlar)
  for(let j=-2;j<=2;j++)light(m,j*4.21,8.6,-.39,1.34,1.88,.64,glass,.19,pale)
  m.pop()
  for(const [start,end,top] of [[-47,-21,15.76],[-21,21,17.33],[21,35,14.26],[35,129,11.87]]){
    if(top>11.87)block(m,3.8,(start+end)*.5,7.6,end-start,11.86,top,old)
    block(m,3.8,(start+end)*.5,7.75,end-start,top,top+.36,ashlar)
  }
  m.push(0,0,0,-pi/2)
  let y=.02
  for(let row=0;row<22;row++){
    const height=row<6?1.067:row<10?1.04:.56
    let x=-21
    for(let i=0;x<21;i++){
      const w=Math.min(21-x,(row<6 ? 3.18 : row<10?2.3:1.08)+((i*5+row*3)%7)*.137)
      if(w>.074){
        const skin=.065+((row+i*7)%4)*.009
        panel(m,x+w*.5,y,skin,w-.035,height-.039,stones[(i+2*row)%7])
        if(row<6)panel(m,x+w*.5,y+.093,skin+.023,w-.24,height-.205,stones[(i+2*row+2)%7])
      }
      x+=w
    }
    y+=height
  }
  // The upper ranges have smaller stones with fewer changes in color.
  for(const [left,right,rows] of [[-47,-21,9],[21,35,6],[35,129,2]]){
    for(let j=0;j<rows;j++){
      const width=(right-left)/Math.ceil((right-left)/3.5)
      for(let x=left;x<right-.1;x+=width)panel(m,x+width*.5,10.89+j*.52,.04,width-.04,.49,stones[(j+2)%5])
    }
  }
  m.pop()
  // 28 by 3.6 m clear strip, offset from the furthest ashlar projection.
  block(m,-2,0,3.83,28,-.64,.08,0xd4c6ac)
  for(let i=0;i<14;i++)block(m,-2,-13+i*2,3.82,.032,.079,.093,old)
  block(m,-4.25,0,.72,28,-.63,3.66,old)
  block(m,-4.25,0,.85,28,3.66,3.85,pale)
  block(m,-3.28,14.41,6.61,.82,-.78,4.74,ashlar)
  block(m,-1.22,-14.38,2.51,.76,-.74,4.16,ashlar)
  m.push(-3.85,0,0,pi/2)
  for(const x of [-8.32,4.61])light(m,x,.09,.019,1.24,1.67,.64,dusk,.12,pale)
  m.pop()
}

function dwelling(m:M,x:number,z:number,w:number,d:number,h:number,key:number,base:number,yaw=0){
  m.push(x,base,z,yaw)
  block(m,0,0,w,d,-base-1.5,h,stones[key%7])
  block(m,0,0,w+.14,d+.16,h,h+.19,stones[(key+3)%7])
  const f=d*.5
  block(m,0,f-.13,w,.29,h+.19,h+.47,old)
  block(m,-w*.5+.16,0,.3,d-.28,h+.19,h+.52,pale)
  const entrance=key%2 ? -.18*w:.11*w
  light(m,entrance,0,f+.04,1.12,1.69,.53,dusk)
  panel(m,entrance-.14,.04,f+.075,.64,1.59,0x695342)
  if(h>5){
    for(let i=0;i<2;i++){
      const slot=(i-.5)*Math.min(2.14,w*.37)
      panel(m,slot,h-2.51,f+.028,.99,1.43,shade)
      panel(m,slot+.13,h-2.38,f+.044,.61,1.25,shutters[(key+i)%4])
      panel(m,slot,h-2.59,f+.059,1.2,.09,pale)
    }
  }
  for(const side of [1,-1]){
    m.push(side*w*.5,0,0,side*pi/2)
    for(const t of [-.18,.2]){
      panel(m,d*t,h-2.62,.031,.75,1.24,shade)
      panel(m,d*t,h-2.69,.043,.92,.09,pale)
    }
    m.pop()
  }
  m.push(0,0,-f,pi)
  for(const t of [-.22,.22]){
    panel(m,t*w,h-2.4,.033,.94,1.25,dusk)
    panel(m,t*w+.12,h-2.37,.046,.63,1.11,shutters[key%4])
  }
  m.pop()
  if(key%13===0)cap(m,.2,-.3,h+.19,Math.min(w,d)*.38,1.09,ashlar,10)
  else if(key%4===0)block(m,-w*.24,-d*.27,2.61,2.87,h+.19,h+2.13,pale)
  m.pop()
}

function school(m:M){
  m.push(-74,.93,12,-.041)
  block(m,0,0,12,12,-2.24,8.54,pale)
  block(m,0,0,12.5,12.5,8.54,8.91,edge)
  for(let k=0;k<4;k++){
    m.push(0,0,0,k*pi/2)
    for(const x of [-3.43,0,3.43])light(m,x,4.39,6.09,1.41,1.91,.75,dusk,.21,ashlar)
    m.pop()
  }
  m.push(0,0,8.84)
  arcade(m,3,3.74,-.58,2.7,1.36,.81,.69)
  block(m,0,-1.41,12.3,3.92,4.62,4.93,pale)
  m.pop()
  disc(m,0,0,5.63,8.91,10.32,old,8)
  turn(m,[[4.86,10.32],[4.76,11.89],[3.83,13.69],[2.35,14.97],[0,15.97]],16,0xbbab94,ashlar)
  m.pop()
}

export const maghrebi=mason(m=>{
  m.push(0,0,0,.153)
  m.push(42,0,-18)
  block(m,-52,24,104,119,-2.1,.01,0xc6b698)
  retaining(m)
  // Short, uneven ranks of rooms turn in towards shared courts. Leave the
  // east side of the alley entirely clear and keep the entrance at the north.
  for(const [i,z] of [-10.46,-3.55,3.36,10.42].entries()){
    dwelling(m,-9.59,z,6.81,8.51,4.37+i%3*.93,13+i,0,pi/2)
  }
  for(const [i,z] of [-30,-21,20.6,30,39.5,50,59.7,69.48,78].entries()){
    dwelling(m,-6.17,z,11.73,8.19,5.01+(i*7)%4,27+i,.11)
  }
  // East–west openings between each pair of ranks, narrow north–south seams
  // between courts. These are architectural approximations, not parcel data.
  const cols=[[-99,-85],[-81,-65],[-61,-42],[-39,-17]]
  const rows=[[-34,-13],[-9,1],[5,23],[27,45],[49,62],[66,82]]
  for(const [i,[left,right]] of cols.entries()){
    const base=.16+(3-i)*.41
    block(m,(left+right)*.5,24.16,right-left+1,117,-.72,base,0xc0af93)
    for(const [j,[lo,hi]] of rows.entries()){
      if(i===1&&j===2)continue
      const key=11*i+3*j
      const split=left+(right-left)*(.38+(key%3)*.086)
      const depth=Math.min(7.4,(hi-lo)*.46)
      const a=lo+depth*.5+Math.sin(i*1.7+j)*1.19, b=hi-depth*.5+Math.cos(i*2.3+j*.89)*.83
      dwelling(m,(left+split)*.5,a,split-left-.12,depth,4.18+(key*2)%4,key,base,Math.sin(key)*.048)
      dwelling(m,(right+split)*.5,a+.42,right-split-.13,depth+.66,5.18+(key*7)%4,key+1,base,Math.cos(key)*.058)
      if(hi-lo>11){
        dwelling(m,left+(right-left)*.34,b,(right-left)*.68,depth,3.96+key%4,key+2,base,pi+Math.sin(key)*.074)
        if(key%4!==1)dwelling(m,right-(right-left)*.15,b+.22,(right-left)*.295,depth-.72,4.77,key+5,base,pi)
        else block(m,right-(right-left)*.15,hi-.22,(right-left)*.31,.37,base,base+1.9,old)
      }else dwelling(m,(right+left)*.5,b,right-left-.11,depth,5.1+key%3,key+3,base,pi)
    }
  }
  school(m)
  for(const [x,z] of [[-40.39,-15.36],[-63.1,36],[-83.4,-24],[-14.74,55]]){
    for(const s of [-1,1])block(m,x+s*2.43,z,.44,3.7,0,5.1,old)
    arch(m,x,3.65,z,4.66,1.19,5.28,3.71,old)
    block(m,x,z,5.27,3.81,5.28,6.02,pale)
  }
  m.push(-74,0,82.48)
  flight(m,6,1.16,3.1,7)
  m.pop()
  m.pop()
  m.pop()
})

// A few broken walls still give the footprint. The large gap through the
// center is essential here. The high memorial arch would belong to the 1970s.
function fragment(m:M,x:number,z:number,steps:number[],yaw:number,step=1.43){
  m.push(x,0,z,yaw)
  for(const [i,h] of steps.entries()){
    const a=i*step
    block(m,a,0,step,1.22,-1.54,h,stones[(i*3)%7])
    for(let j=0;j<3;j++){
      const top=h+.08+((j*4+i*3)%5)*.114
      block(m,a+step*(j-1)/3,0,step*.321,1.18,h,top,stones[(i+j+4)%7])
    }
    for(let j=1;j<=Math.floor(h/1.13);j++){
      panel(m,a,j*1.13-.16,.63,step-.03,.077,old)
    }
  }
  m.pop()
}
export const hurva=mason(m=>{
  m.push(0,0,0,.147)
  block(m,0,0,24,23,-1.5,.15,0xb49f82)
  fragment(m,-10.71,-10.27,[6,5.4,4.53,2.1,2.42,2,1.5,1.24,1.53,2.46,4.24,5.3,6.83,7.71,7.24,8.52],0)
  fragment(m,10.64,-9.11,[8.13,7.92,6.5,2.38,2.11,3.12,5.44,5,6.49,7.92,7.14,4.6,3.07,2.42],-pi/2)
  fragment(m,-10.72,-9,[5.2,4,3.1,1.36,.86,.55,1.66,2.7,4.13,4.35,3.09,2.88,2.21,2.48],-pi/2)
  fragment(m,-10.62,10.51,[2.4,3.24,2.61,2.9,1.1,1.4,.62,.46,.67,.73,1.4,1.72,2.7,2.97,2.38,2.22],0)
  for(const side of [-1,1]){
    block(m,side*7.93,-8.23,3.39,3.22,-1.11,side===1?7.82:4.58,ashlar)
    block(m,side*7.93,-8.23,3.69,3.52,2.31,2.81,pale)
    block(m,side*7.93,8.83,3.21,2.46,-1.15,2.06,old)
  }
  for(let i=0;i<154;i++){
    const a=i*2.39996, r=Math.sqrt((i*41%157)/157)*10.27
    const x=r*Math.sin(a), z=r*Math.cos(a), y=.31+(10.31-r)*.102
    m.box(x,y,z,.68+(i*5%7)*.16,.48+(i*7%11)*.057,.61+i%5*.17,stones[i%7],a,Math.sin(a)*.28,.16*Math.cos(i))
  }
  // Collapsed stone and dust under the individual fragments.
  m.cylinder(0,.56,0,4.12,10.53,1.12,13,old)
  dwelling(m,-17.64,4,10.42,13.8,7.6,53,.05,pi/2)
  dwelling(m,-17.93,-8.17,9.45,10.31,5.3,44,.03,pi/2)
  dwelling(m,5.11,17.21,12.6,9.18,6.47,41,.12,pi)
  minaret(m,-5.13,17.52,16.7)
  m.pop()
})
