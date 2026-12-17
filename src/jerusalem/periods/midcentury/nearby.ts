import {arch,ashlar,block,bronze,cap,clay,cypress,disc,dusk,edge,glass,
  light,mason,old,pale,panel,pi,roof,shade,smooth,type M} from './stone.ts'

// The hall and two former school blocks flank a triangular garden. Long
// axis of the hall runs southwest to northeast, with the bell at the SW end.
function school(m:M,x:number,z:number,w:number,d:number,angle:number,h:number,bays:number){
  m.push(x,0,z,angle)
  block(m,0,0,w,d,-1.2,h)
  block(m,0,0,w+.25,d+.25,h-.33,h,pale)
  smooth(m,()=>roof(m,0,0,w+.55,d+.53,h,d*.246,0x985642))
  for(const a of [0,pi]){
    m.push(0,0,0,a)
    for(let i=0;i<bays;i++){
      const u=w*((i+.5)/bays-.5)
      for(const y of [.93,h-2.67]){
        panel(m,u,y,d*.5+.035,1.04,1.78,i%2?dusk:glass)
        panel(m,u,y+1.76,d*.5+.05,1.36,.16,edge)
      }
    }
    m.pop()
    m.push(0,0,0,a+pi*.5)
    for(const u of [-1.5,1.5])light(m,u,h-2.8,w*.5+.05,1,1.23,.57,shade,0,pale,4)
    panel(m,0,.14,w*.5+.05,1.55,2.63,dusk)
    m.pop()
  }
  m.pop()
}

export const colony=mason(m=>{
  m.push(0,0,0,.855)
  block(m,0,0,18,11.94,-1.3,7.7)
  block(m,0,0,18.28,12.18,-.42,.8,old)
  block(m,0,0,18.3,12.24,7.3,7.71,edge)
  smooth(m,()=>roof(m,0,0,18.68,12.72,7.71,3.52,clay))
  for(const a of [0,pi]){
    m.push(0,0,0,a)
    for(const x of [-6.38,-3.19,0,3.19,6.38]){
      light(m,x,1.97,6.015,1.42,3,.76,glass)
      panel(m,x,2.01,6.045,.084,3.61,pale)
      block(m,x,6,1.71,.24,1.8,1.98,pale)
    }
    for(const x of [-8.64,8.64])block(m,x,6,.74,.26,.74,7.33,pale)
    m.pop()
  }
  // The shallow northeastern apse and west door show the orientation
  // even when the roofs are the only features visible at city scale.
  disc(m,8.78,0,2.75,-.71,5.41,pale)
  smooth(m,()=>cap(m,8.78,0,5.41,2.86,1.39,clay))
  m.push(0,0,0,-pi*.5)
  light(m,0,.16,9.18,2.37,2.87,1.21,dusk,.33,pale,8)
  for(const x of [-3.4,3.4])light(m,x,2.27,9.04,1,2.02,.49,glass)
  for(const x of [-1.24,0,1.24])light(m,x,5.74,9.05,.85,1.1,.42,shade,0,pale,4)
  block(m,0,9.72,3.53,1.39,-.23,.21,pale)
  m.pop()
  smooth(m,()=>{
    for(const z of [-.78,.78])block(m,-8.29,z,.67,.22,10.67,12.94,dusk)
    block(m,-8.29,0,.71,1.81,12.82,13.03,dusk)
    m.cylinder(-8.29,12.23,0,.26,.53,1.03,8,bronze)
    roof(m,-8.29,0,1.54,2.41,13.03,.61,clay)
  })
  m.pop()
  school(m,-19.4,25.7,15.3,12.6,.88,8.17,5)
  school(m,5.5,19.85,15.1,6.24,.083,7.43,4)
  m.push(15.03,0,9,.122)
  block(m,0,0,.59,45,-1.2,1.31,old)
  block(m,0,0,.8,45.36,1.31,1.5,pale)
  m.pop()
  for(const [x,z,h] of [[-2.6,-13,8.1],[11.3,-10,6.6],[-7.6,22,9.3]])cypress(m,x,z,0,h)
})

// Open working court on the 14 A / 14 C sheet join. Leave the west gate
// permeable and keep the tree behind the approach from the station road.
export const khan=mason(m=>{
  m.push(-2.6,0,11,-.092)
  block(m,0,0,30.6,14.2,-1.4,7.78,old)
  block(m,0,0,30.8,14.39,7.78,8.07,ashlar)
  for(const side of [0,pi]){
    m.push(0,0,0,side)
    for(let i=0;i<7;i++){
      const x=(i-3)*4.19
      if(side===pi)light(m,x,.1,7.16,3.04,2.79,1.64,i%3?shade:dusk,.27,ashlar,6)
      else{
        panel(m,x,3.6,7.15,1.18,1.02,shade)
        panel(m,x,4.61,7.19,1.62,.23,pale)
      }
      if(i%2===1)panel(m,x,6.27,7.13,.77,.47,dusk)
    }
    m.pop()
  }
  m.push(0,0,0,-pi*.5)
  for(const x of [-4.75,-1.71,1.71,4.75]){
    light(m,x,3.15,15.35,1.24,1.29,.55,shade,0,pale,5)
    for(const u of [-.31,0,.31])panel(m,x+u,3.15,15.38,.065,1.69,old)
  }
  m.pop()
  m.pop()
  m.push(13.58,0,-3.53,-.45)
  block(m,0,0,10.97,18.61,-1.4,6.79)
  block(m,0,0,11.22,18.83,6.79,7.06,pale)
  for(const a of [-pi*.5,pi*.5]){
    m.push(0,0,0,a)
    for(const x of [-5.63,-1.92,1.92,5.63]){
      if(a<0)light(m,x,.08,5.54,2.64,2.86,1.34,dusk)
      else panel(m,x,3.29,5.54,.95,1.47,shade)
    }
    m.pop()
  }
  m.pop()
  block(m,4.2,-8.69,12.3,9.4,-1.5,5.53,old)
  light(m,2.98,.08,-3.92,2.71,2.72,1.22,shade,.32)
  m.push(-2.02,0,-8.41,-pi*.5)
  for(const x of [-2.07,1.77]){
    light(m,x,2.1,.12,1.23,1.37,.57,shade,.19,pale,5)
  }
  m.pop()
  for(const x of [-16.64,-10.38,-4.17,2.56]){
    block(m,x,-23.61,1.2,1.15,-.42,3.13,ashlar)
    block(m,x,-23.61,1.48,1.47,3.13,3.33,pale)
  }
  block(m,4.35,-13.74,8.58,2.3,-1.02,4.93,old)
  // The garden wall turns to meet a freestanding entrance arch.
  block(m,-5.94,-23.61,24.86,.91,-1.13,2.79,old)
  block(m,6.16,-18.04,.76,11.8,-1.2,2.38,old)
  block(m,-18,-20.73,.88,6.08,-1.1,3.17,old)
  block(m,-18,-4.26,.91,16.7,-1.1,3.53,old)
  m.push(-18,0,-15,-pi*.5)
  for(const s of [-1,1]){
    block(m,s*2.57,0,1.32,2.31,-1.04,5.43,ashlar)
    block(m,s*2.57,0,1.54,2.54,2.37,2.74,pale)
  }
  arch(m,0,2.74,0,3.82,1.96,5.43,2.31,ashlar,10)
  block(m,0,0,6.83,2.57,5.43,5.67,pale)
  m.pop()
  smooth(m,()=>{
    m.cylinder(-8,2.1,-8.8,.26,.48,4.53,7,0x6c5140)
    for(const [x,z,h,r,c] of [[-9,-8,5.4,3.2,0x5d693f],[-6,-9,5.6,3.1,0x69764a],
      [-8,-10,7.14,3.35,0x72814c]])m.sphere(x,h,z,r,r*.72,r,c,7)
    for(let i=0;i<5;i++)block(m,-12.19,.28,5.56-i*.1,1.44,.16+i*.19,.32+i*.19,i%2?0x8e6846:0xb48656)
  })
})

// 14 A has one arm of the hospice running northwest, the other stepping
// northeast to the apse. Put the tower at the joint rather than in the dome.
export const scots=mason(m=>{
  m.push(0,0,0,.645)
  const stone=0xb8a685
  block(m,-1.4,-4.9,15.2,27.9,-2.15,9.46,stone)
  block(m,-1.4,-4.9,15.55,28.26,9.46,9.78,pale)
  block(m,-5.64,-17.89,6.97,3.56,-1.84,10.63,ashlar)
  block(m,-5.64,-17.89,7.24,3.81,10.63,10.94,pale)
  block(m,4.91,-6.83,6.21,12.65,-1.92,8.1,ashlar)
  block(m,4.91,-6.83,6.47,12.93,8.1,8.44,edge)
  for(const [x,z,a,step,n] of [[-9,-6.55,-pi*.5,3.28,6],[8.035,-6.85,pi*.5,3,4],[-5.64,-19.68,pi,3,2]]){
    m.push(x,0,z,a)
    for(let i=0;i<n;i++){
      const u=(i-(n-1)*.5)*step
      light(m,u,.71,.07,1.46,2.02,.74,shade)
      const paired=a!==pi
      for(const q of paired?[-.58,.58]:[0]){
        light(m,u+q,5.12,.07,.86,1.63,.47,glass)
      }
      block(m,u,.1,paired?2.48:1.55,.28,4.89,5.12,pale)
    }
    m.pop()
  }
  m.push(0,0,-18.92,pi)
  for(const x of [-4.48,-1.95,.59]){
    light(m,x,.72,.08,1.5,2.01,.78,dusk)
    light(m,x,5.04,.08,1.17,1.75,.61,glass)
  }
  m.pop()
  // South elevation and the domed eastern end.
  block(m,6.91,13.71,24.2,11.82,-1.89,10.92,stone)
  block(m,6.91,13.71,24.57,12.13,10.92,11.18,pale)
  block(m,-.4,18.85,8.27,4,-1.57,9.02,ashlar)
  block(m,-.4,18.85,8.6,4.3,9.02,9.31,pale)
  light(m,-.41,.17,20.94,2.58,2.8,1.38,dusk,.41,pale,8)
  block(m,-.41,21.23,4.13,1.03,-.52,.23,old)
  for(const a of [0,pi]){
    m.push(11.5,0,13.71,a)
    for(const x of [-4.84,-1.62,1.62,4.84]){
      light(m,x,3.82,5.99,1.31,3.1,.67,glass)
      panel(m,x,3.91,6.02,.086,3.63,pale)
      block(m,x,5.99,1.73,.33,3.55,3.82,edge)
      panel(m,x,1.24,6.01,1.04,1.22,shade)
    }
    m.pop()
  }
  disc(m,19.05,13.71,4.65,-1.55,8.93,ashlar,16)
  disc(m,19.05,13.71,4.81,8.89,9.22,edge,16)
  for(const a of [pi/4,pi*.5,pi*.75]){
    m.push(19.05,0,13.71,a)
    light(m,0,3.6,4.7,1.27,2.94,.67,glass)
    m.pop()
  }
  disc(m,12.91,13.71,5.61,11.14,12.33,pale,16)
  smooth(m,()=>{
    cap(m,19.05,13.71,9.21,4.67,3.4,0xc7c0b1,16)
    cap(m,12.91,13.71,12.29,5.55,4.38,0xdcd6c3,16)
  })
  m.push(-5.23,0,14.68,-pi*.5)
  for(const x of [-1.57,1.59]){
    light(m,x,3.61,.09,1.33,2.91,.71,glass)
    panel(m,x,1.3,.09,1.02,1.27,shade)
  }
  m.pop()
  // The paired vents are tall and close under a low stone coping.
  m.push(-6.49,0,7.67)
  block(m,0,0,6.42,6.42,-2.14,20.94,ashlar)
  block(m,0,0,6.61,6.61,13.07,13.29,old)
  block(m,0,0,6.79,6.79,20.82,21.13,edge)
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi*.5)
    for(const x of [-1.17,1.17]){
      light(m,x,14.21,3.28,1.46,3.91,.81,shade,.18,pale,6)
      for(let j=0;j<5;j++)panel(m,x,14.53+j*.72,3.34,1.43,.136,dusk)
    }
    panel(m,0,11.17,3.25,.47,1.33,shade)
    block(m,0,3.11,6.67,.38,21.09,21.69,pale)
    block(m,-3.04,3.04,.71,.71,21.64,22.05,ashlar)
    m.pop()
  }
  m.pop()
  for(const x of [-2.75,1.94]){
    light(m,x,6.51,20.94,.84,1.19,.45,glass)
  }
  // Narrow blue ceramic band above the court entrance.
  for(let j=-4;j<=4;j++)panel(m,-.41+j*.39,5.16,20.9,.36,.35,j%2?0x466775:0x758d90)
  cypress(m,-12.4,-6.2,0,8.63)
  cypress(m,-12.07,-13.4,0,6.41)
  m.pop()
})
