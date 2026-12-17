import {
  arcade, ashlar, chalk, cream, cross, dark, dome, honey, lead,
  light, limestone, oak, paving, pi, plinth, portal, ridge, rose,
  roundel, rubble, sand, stairs, well
} from './stone.ts'
import type {M} from './stone.ts'

function lodgings(m:M,length:number,depth:number,bays:number,height:number) {
  m.box(0,(height-.5)/2,0,length,height+.5,depth,ashlar)
  m.box(0,height+.03,0,length+.52,.34,depth+.42,sand)
  for(const s of [-1,1]) {
    m.box(0,height+.36,s*(depth/2-.14),length,.39,.31,chalk)
    m.box(s*(length/2-.15),height+.36,0,.32,.39,depth-.58,ashlar)
  }
  if(length>20) {
    m.box(-length*.33,height+.91,0,3.45,1.54,4.18,honey)
    m.box(-length*.33,height+1.76,0,3.69,.23,4.42,chalk)
    m.box(-length*.33,height+.85,2.106,1.04,1.35,.06,oak)
  }
  for(const s of [-1,1]) {
    m.push(0,0,s*(depth/2+.014),s>0?0:pi)
    for(let j=0;j<bays;j++) {
      const x=(j-(bays-1)/2)*length/bays
      light(m,x,height-3.43,1.47,1.92,.86,s===1&&j%2?.12:0)
      if(j%3===1) light(m,x,.05,1.73,2.42,.84,0,oak)
    }
    m.pop()
  }
}

/** A civic reading of the western entrance and its open square. */
export const david=limestone(m=>{
  plinth(m,-3,-3,61,36,.09)
  m.push(-35.93,0,-11.61,-pi/2)
  for(const s of [-1,1]) {
    m.box(7.13*s,3.87,0,6.1,9.32,10.3,honey)
    m.box(7.13*s,1.07,0,6.51,2.41,10.73,ashlar)
    m.box(7.13*s,4.13,0,6.42,.39,10.71,cream)
  }
  arcade(m,9.62,1,8.56,1.43,10.33,false,sand,12)
  m.box(0,9.37,0,20.53,1.75,10.43,ashlar)
  m.box(0,10.22,0,20.89,.36,10.83,chalk)
  for(const s of [-1,1]) {
    m.push(0,0,s*5.37,s>0?0:pi)
    for(const x of [-7.1,7.1]) light(m,x,4.72,1.42,1.81,.94,.21)
    m.pop()
  }
  m.pop()
  // Old rectangular masonry survives beneath the later skyline.
  m.push(-5,0,40,.12)
  plinth(m,0,0,35,32)
  m.box(0,8.19,0,28.1,18.37,24.42,ashlar)
  m.box(0,3.72,0,29,8.71,25.33,rubble)
  for(const s of [-1,1]) for(let row=0;row<5;row++) {
    for(let j=-4;j<=4;j++) {
      const x=j*3.16+(row%2?.25:-.21)
      m.box(x,.84+1.61*row,s*12.68,3.09,1.54,.49,(j+row)%3?ashlar:honey)
    }
    for(let j=-3;j<=3;j++) {
      const z=j*3.5+(row%2?.29:-.22)
      m.box(s*14.56,.84+1.61*row,z,.44,1.54,3.4,(j-row)%3?ashlar:rose)
    }
  }
  m.box(0,8.13,0,29.65,.58,25.96,sand)
  m.box(0,17.51,0,28.68,.47,25.03,chalk)
  // Shallow blind arcade above the changes in masonry.
  for(let j=0;j<4;j++) {
    m.push(0,0,0,j*pi/2).push(0,0,j%2?14.06:12.22)
    for(let i=-2;i<=2;i++) light(m,i*4.5,10.24,2.48,3.22,1.27,.19,rubble)
    m.pop().pop()
  }
  m.box(0,16.37,0,28.39,.21,24.77,sand)
  m.pop()
  // Two runs of covered frontages open directly to the market.
  m.push(5,0,-26.5,.08)
  lodgings(m,55,10,10,8.43)
  m.push(0,0,8.17)
  arcade(m,54.2,10,4.61,.71,.84)
  m.box(0,4.87,-1.57,55.45,.44,4.46,sand)
  m.pop()
  m.pop()
  m.push(34,0,11.75,-pi/2)
  lodgings(m,22,8.52,4,7.1)
  m.push(0,0,7.59)
  arcade(m,21.64,4,4.52,.74,.82)
  m.box(0,4.77,-1.54,22.72,.42,4.51,chalk)
  m.pop().pop()
  // Low masonry benches and shade roofs beside the market frontage.
  for(let j=0;j<4;j++) {
    const x=-16.2+j*10
    m.box(x,.34,-14,7.92,.64,1.28,ashlar)
    m.box(x,.69,-14,8.04,.14,1.35,chalk)
    for(const s of [-1,1]) m.box(x+3.58*s,1.46,-13.37,.16,2.96,.16,oak)
    m.box(x,3.05,-15.1,8.35,.116,3.94,j%2?0x9e795e:0xa88b61,0,.088)
  }
  m.push(-8,0,-5)
  for(const z of [-9,9]) {
    m.box(0,.13,z,29.42,.13,.41,ashlar)
    for(const x of [-13,-6.5,0,6.5,13]) m.box(x,.19,z,1.07,.13,.88,chalk)
  }
  m.pop()
  well(m,11,5)
})

export const curia=limestone(m=>{
  m.push(0,0,0,.145)
  plinth(m,0,0,64,61,.11)
  // High hall above a shaded walk facing the court.
  m.box(-3,6.36,16.2,46,13.44,16.46,honey)
  for(const end of [-1,1]) {
    m.push(-3,0,16.2+end*8.25,end>0?0:pi)
    for(let i=-2;i<=2;i++) {
      for(const s of [-1,1]) light(m,i*6+s*.97,7.22,1.36,2.62,.89,.19,dark,true)
      m.box(6*i,7.06,.11,4.25,.29,.37,cream)
    }
    m.box(0,11.77,.1,46.4,.31,.4,sand)
    m.pop()
  }
  m.push(0,0,16.2)
  ridge(m,37.1,16.51,13.08,2.18)
  m.pop()
  m.push(-3,.08,4.11,pi)
  arcade(m,44.18,8,5.7,.93,1.2,true,rose)
  m.box(0,5.84,-1.86,45.52,.31,5.36,chalk)
  m.pop()
  for(const s of [-1,1]) {
    m.push(s*24.6,0,-5.96,-s*pi/2)
    lodgings(m,28.71,10.4,5,s>0?8.34:10.2)
    m.pop()
    m.push(s*24.46,0,17.34)
    m.box(0,7.4,0,11.8,15.87,15.47,sand)
    m.box(0,15.37,0,12.39,.57,16.08,chalk)
    m.push(0,0,-7.77,pi)
    for(const i of [-3,0,3]) light(m,i,9.71,1.41,2.61,.81,.24)
    m.pop().pop()
  }
  m.push(16.11,0,4.41,pi)
  stairs(m,3.51,11.21,5.97,30)
  m.pop()
  m.push(0,0,-22.71)
  arcade(m,50.23,9,4.88,.71,1.02,true)
  m.pop()
  well(m,-6,-9)
  m.pop()
})

function stalls(m:M,bays:number,phase:number) {
  const pitch=5.2, length=bays*pitch
  m.box(0,2.18,-4.7,length,5.1,9.42,honey)
  m.box(0,4.74,-4.7,length+.27,.31,9.73,chalk)
  m.push(0,0,2.19)
  arcade(m,length,bays,4.31,.63,.79)
  m.box(0,4.57,-1.15,length+.49,.35,3.55,sand)
  m.pop()
  for(let j=0;j<bays;j++) {
    const x=(j-(bays-1)/2)*pitch
    const variation=(phase+j*7)%11
    const h=variation<=2?7.31:8.41
    light(m,x,.12,3.19,2.11,1.09,.11,j%3?dark:oak)
    m.box(x,.64,.52,3.83,.19,1.13,ashlar)
    if(variation%3===1) {
      m.box(x,2.84,.76,3.95,.082,1.54,variation===1?0x995f4e:0x6a7b6c,0,.22)
      m.box(x,2.62,1.48,3.95,.28,.074,variation===1?0xad745c:0x828d78)
    } else if(variation===2||variation===6) {
      m.box(x,1.62,.09,3.15,1.91,.12,oak)
      for(const h of [1.04,2.32]) m.box(x,h,.164,3.14,.1,.063,rubble)
    }
    for(const s of [-1,1]) m.box(x+s*1.63,1.27,.19,.27,2.26,.42,oak)
    if(variation===2||variation===6) continue
    m.box(x,(h+4.79)/2,-4.67,pitch-.012,h-4.79,9.31,j%2?ashlar:sand)
    m.box(x,h+.036,-4.65,pitch+.007,.29,9.63,chalk)
    m.box(x,h+.31,-.27,pitch-.02,.37,.47,ashlar)
    if(variation%2) {
      m.box(x-1,h+.36,-5.91,1.81,.5,2.17,honey)
      m.box(x-1,h+.62,-5.91,1.31,.056,1.62,oak)
    }
    m.push(x,0,-9.36,pi)
    light(m,0,h-2.72,1.04,1.29,.56,0)
    m.pop()
    for(const s of [-1,1]) light(m,x+s*.85,h-2.81,.89,1.24,.51,j%3?0:.095)
  }
}

export const cardo=limestone(m=>{
  m.push(0,0,0,.135)
  plinth(m,0,0,27.52,98.2,.081)
  for(const s of [-1,1]) for(const end of [-1,1]) {
    m.push(4.6*s,0,25.3*end,-s*pi/2)
    stalls(m,9,4+2*s+end)
    m.pop()
  }
  for(const s of [-1,1]) for(const side of [-1,1]) {
    m.push(side*9.24,0,s*48.73,s>0?0:pi)
    for(const x of [-2.14,2.14]) light(m,x,1.69,1.21,1.41,.78,.15)
    m.pop()
  }
  // Short stone spans leave the middle of the older cardo exposed.
  for(const z of [-37,-23.6,21,34.4]) {
    m.push(0,0,z)
    arcade(m,5.74,1,6.14,.63,2.86,false,chalk,8)
    m.pop()
  }
  m.pop()
})

function basilica(m:M,length:number,width:number,h:number) {
  m.box(0,h*.38,0,length,h*.79,width,sand)
  m.box(0,h*.77,0,length+.43,.4,width+.44,chalk)
  m.box(0,h*.87,0,length,h*.27,width*.45,honey)
  ridge(m,length+.22,width*.47,h,1.82)
  m.push(length/2-.11,0,0)
  m.cylinder(0,h*.387,0,width*.213,width*.213,h*.8,12,ashlar,pi/12)
  dome(m,h*.79,width*.22,2.3,sand,12)
  m.pop()
  for(const s of [-1,1]) {
    m.push(0,0,s*(width/2+.02),s>0?0:pi)
    for(let j=-2;j<=2;j++) light(m,j*length*.19,h*.39,1.3,h*.17,.82,.12)
    m.pop()
  }
  m.push(-length/2-.03,0,0,-pi/2)
  portal(m,0,2.47,3.15,true)
  roundel(m,0,h*.69,1.44)
  m.pop()
  m.push(-length/2+.35,h+1.79,0)
  cross(m,0,.78)
  m.pop()
}

export const hospital=limestone(m=>{
  m.push(0,0,0,.10)
  plinth(m,0,0,128,108,.12)
  // The two Benedictine houses occupy the east, with their own courts.
  m.push(33.3,0,-39.75)
  basilica(m,35.6,19.95,13.71)
  m.pop()
  m.push(-13.25,0,-40.78)
  basilica(m,30.3,15.41,11.14)
  m.pop()
  m.push(32.77,0,-26.9)
  arcade(m,33.6,8,4.56,.57,.76,true)
  m.box(0,4.79,-1.46,34.61,.29,4.02,chalk)
  m.pop()
  m.push(53.6,0,-11.51,-pi/2)
  lodgings(m,36.89,11,7,8.47)
  m.pop()
  m.push(32,0,11.22,pi)
  lodgings(m,54.41,12.21,9,8.93)
  m.pop()
  m.push(9.95,0,-12.06,pi/2)
  lodgings(m,33.95,9.28,6,7.23)
  m.pop()
  well(m,31,-9)
  m.push(-12.3,0,-25.65)
  arcade(m,33.27,6,5.02,.74,.91,true)
  m.box(0,5.27,-1.51,34.26,.38,5.11,paving)
  m.pop()
  // Northern hall and the older domed chapel of St John further south.
  m.push(-46,0,-29.83,pi/2)
  lodgings(m,42.8,23.64,9,10.38)
  m.pop()
  m.push(-45,0,7.11)
  m.box(0,3.81,0,23.51,8.16,19.64,honey)
  m.box(0,7.91,0,23.93,.47,20.14,sand)
  for(const s of [-1,0,1]) {
    m.cylinder(11.44,3.24,s*6.12,3.05,3.05,6.72,10,ashlar)
    m.cylinder(11.44,6.82,s*6.12,.36,3.27,1.36,10,chalk)
  }
  m.cylinder(0,9.48,0,5.89,5.89,3.1,12,sand,pi/12)
  dome(m,10.97,6.05,4.17,lead,16)
  cross(m,15.12,.86)
  m.pop()
  // Long street frontage articulated by the piers of the halls.
  m.push(0,0,38)
  lodgings(m,118.91,25.42,18,10.66)
  for(let j=-4;j<=4;j++) {
    m.box(j*11.34,11.03,4.54,3.65,.5,2.73,honey)
    m.box(j*11.34,11.32,4.54,3.04,.11,2.16,rubble)
  }
  m.push(0,0,13.33)
  for(let j=0;j<=18;j++) {
    const x=(j-9)*6.52
    m.box(x,3.09,0,.91,6.4,1.64,ashlar)
    m.box(x,6.19,0,1.15,.43,1.89,chalk)
  }
  m.box(0,6.63,0,119.28,.51,2.05,sand)
  for(let i=-8;i<=8;i++) {
    m.push(i*6.52+3.26,0,-.55)
    light(m,0,1.52,2.85,2.51,1.36,.12,rubble)
    m.pop()
  }
  m.pop().pop()
  m.push(-15,0,10.14,pi)
  lodgings(m,27.2,18.39,5,8.17)
  m.pop()
  well(m,-18,-12)
  m.pop()
})
