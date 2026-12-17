import {
  arcade, ashlar, chalk, clerestory, cream, cross, dark, dome, honey, lead, light,
  limestone, oak, paving, pi, plinth, portal, ridge, rose, roundel, rubble, sand,
  shade, turn, well
} from './stone.ts'
import type {M} from './stone.ts'

function belfry(m:M,x:number,z:number,w:number,y:number) {
  m.push(x,0,z)
  m.box(0,y/2,0,w,y,w,sand)
  m.box(0,y,0,w+.39,.38,w+.39,cream)
  for(let i=0;i<4;i++) {
    m.push(0,0,0,i*pi/2).push(0,0,w/2+.021)
    for(const s of [-1,1]) light(m,s*w*.18,y-3.91,w*.224,2.09,.78,.16,dark)
    m.pop().pop()
  }
  m.cylinder(0,y+1.16,0,.22,w*.75,2.02,4,lead,pi/4)
  cross(m,y+2.14,.71)
  m.pop()
}

function apse(m:M,x:number,z:number,r:number,y:number) {
  m.push(x,0,z)
  m.cylinder(0,(y-.56)/2,0,r,r,y+.56,10,sand,pi/10)
  m.cylinder(0,y,0,r+.24,r+.24,.37,10,chalk,pi/10)
  m.cylinder(0,y+.94,0,.22,r+.19,1.74,10,ashlar,pi/10)
  m.push(0,0,0,pi/2)
  for(const a of [-pi/10,pi/10]) {
    m.push(0,0,0,a).push(0,0,r*Math.cos(pi/10)+.014)
    light(m,0,y-4.42,r*.4,1.93,.57,.12)
    m.pop().pop()
  }
  m.pop().pop()
}

function cells(m:M,bays:number,length:number,h:number) {
  m.box(0,(h-.62)/2,-4.1,length,h+.62,8.19,ashlar)
  m.box(0,h,-4.1,length+.37,.31,8.57,sand)
  for(let j=0;j<bays;j++) {
    const x=(j-(bays-1)/2)*length/bays
    light(m,x,h-3.11,1.13,1.52,.69,j%2===1?.09:0)
    if(j%3===0&&h>6.15) light(m,x,.13,1.44,2.13,.55,0,oak)
  }
}

function crossing(m:M,x:number,z:number,r:number,y:number,colour:number) {
  m.push(x,0,z)
  m.cylinder(0,y+1.34,0,r,r,2.87,12,honey,pi/12)
  clerestory(m,r*Math.cos(pi/12),6,y+.52,1.06,1.11,.55,.087)
  m.cylinder(0,y+2.88,0,r+.21,r+.21,.35,12,cream,pi/12)
  dome(m,y+3.04,r+.08,r*.7,colour,16)
  cross(m,y+3+r*.7,.84)
  m.pop()
}

export const anne=limestone(m=>{
  m.push(0,0,0,.384)
  plinth(m,-2,-6,46,46,.081)
  m.box(-1.85,4.45,0,29.84,9.6,19.5,sand)
  m.box(-1.85,9.31,0,30.21,.34,19.86,chalk)
  m.box(-1.85,11,0,29.93,4.17,8.43,honey)
  m.push(-1.85,0,0)
  ridge(m,30.18,8.81,13.11,1.64,ashlar)
  m.pop()
  for(const s of [-1,1]) {
    m.push(-1.85,0,s*9.77,s>0?0:pi)
    for(let j=0;j<4;j++) {
      const x=(j-1.5)*7.46
      light(m,x,4.11,1.48,2.27,1.12,.24,shade,true)
      m.box(x-3.59,4.19,.26,.94,8.71,.68,ashlar)
      m.box(x-3.59,8.51,.27,1.09,.33,.87,cream)
    }
    m.pop()
    apse(m,12.92,s*6.76,2.92,8.12)
  }
  apse(m,13.02,0,4.05,11.01)
  crossing(m,7.96,0,4.91,13.63,chalk)
  belfry(m,-13.81,6.96,5.64,14.16)
  m.push(-16.83,0,0,-pi/2)
  portal(m,0,3.34,4.16,true)
  roundel(m,0,9.7,1.56)
  for(const s of [-1,1]) {
    m.box(s*4.15,6.34,.21,.8,12.82,.58,chalk)
    light(m,s*6.76,4.18,1.19,2.14,.91,.14,shade,true)
  }
  m.pop()
  m.push(-2,0,-20)
  cells(m,9,43,7.01)
  m.pop()
  m.push(-2,0,-16.85)
  arcade(m,40.8,9,4.39,.57,.66,true)
  m.box(0,4.61,-1.48,41.97,.34,4.44,paving)
  m.pop()
  well(m,-20,-8.76)
  m.pop()
})

export const sion=limestone(m=>{
  m.push(0,0,0,-.12)
  plinth(m,0,-5.51,81,55,.09)
  // Twelve bays with a gallery over the eastern end of the southern aisles.
  const length=66
  m.box(0,5.63,0,length,12.15,36.39,ashlar)
  m.box(0,11.74,0,length+.46,.41,36.88,chalk)
  m.box(0,13.19,0,length,4.71,23.41,sand)
  m.box(0,15.55,0,length+.47,.45,23.81,cream)
  m.box(0,17.83,0,length,4.95,10.27,honey)
  ridge(m,length+.42,11,20.31,2.44)
  for(const s of [-1,1]) {
    m.push(0,0,0,s===1?0:pi)
    m.push(0,0,18.22)
    for(let i=0;i<12;i++) {
      const x=(i-5.5)*5.5
      m.box(x-2.39,5.59,.22,.87,11.49,.79,sand)
      light(m,x,5.72,1.32,2.64,.93,.11,shade,true)
      if(i>7&&s===1) light(m,x,1.56,1.08,1.8,.79,.1)
    }
    m.pop()
    m.push(0,0,5.16)
    for(let i=0;i<12;i++) light(m,(i-5.5)*5.5,16.52,1.42,1.96,.87,.1)
    m.pop().pop()
    apse(m,32.1,s*11.9,4.62,11)
  }
  apse(m,32.21,0,6.17,17.41)
  m.push(-33.03,0,0,-pi/2)
  for(const x of [-10,0,10]) portal(m,x,x?2.58:4.12,x?3.71:5.18,true)
  for(const x of [-7.44,7.44]) light(m,x,9.48,1.84,2.71,1.26,.21,shade,true)
  roundel(m,0,14.12,2.72)
  m.pop()
  m.push(-32.85,22.69,0)
  cross(m,0,1.27)
  m.pop()
  m.push(0,0,-24.56)
  cells(m,12,64.92,7.3)
  m.pop()
  m.pop()
})

export const valley=limestone(m=>{
  m.push(0,0,0,.09)
  plinth(m,0,0,58,54,.07)
  // The southern processional doorway is distinct from the west church front.
  m.box(0,4.11,-4,36.57,9.41,20.23,honey)
  m.box(0,8.91,-4,36.92,.41,20.58,chalk)
  m.box(0,10.12,-4,36.53,4.42,9.32,sand)
  m.push(0,0,-4)
  ridge(m,36.78,9.62,12.34,2.04)
  m.pop()
  belfry(m,-15.27,-11.35,6.19,16.13)
  belfry(m,-15.27,3.35,6.19,16.13)
  apse(m,17.21,-4,5.27,10.12)
  m.push(-18.33,0,-4,-pi/2)
  portal(m,0,3.19,3.64,true)
  roundel(m,0,9.07,1.32)
  m.pop()
  m.push(0,0,6.14)
  for(const j of [-10,-6,6,10,14]) light(m,j,4.17,1.43,2.18,.84,.16)
  m.box(0,3.34,3.96,8.87,7.2,8.11,ashlar)
  m.box(0,6.98,3.98,9.19,.43,8.45,chalk)
  m.push(0,0,8.05)
  portal(m,0,3.68,3.61,true)
  for(const s of [-1,1]) for(let i=0;i<2;i++) {
    m.cylinder(s*(2.53+i*.41),1.81,.21,.138,.16,3.62,8,i?rose:chalk)
    m.box(s*(2.53+i*.41),3.73,.21,.39,.21,.48,cream)
  }
  m.pop().pop()
  m.push(0,0,-18.34)
  cells(m,10,54,6.53)
  m.pop()
  well(m,-21,14)
  m.pop()
})

export const ascent=limestone(m=>{
  m.push(0,0,0,.11)
  // Nested octagons. The central opening and the treatment of both roofs are inferred.
  m.cylinder(0,-.71,0,20.53,21.77,2.01,8,rubble,pi/8)
  m.cylinder(0,.41,0,20.36,20.36,.5,8,paving,pi/8)
  const apothem=18.27, w=apothem*2*Math.tan(pi/8)
  for(let i=0;i<8;i++) {
    m.push(0,0,0,i*pi/4).push(0,.64,apothem)
    if(i===6) {
      for(const s of [-1,1]) m.box(s*(w/4+1.46),4.99,0,w/2-2.92,10.04,.94,sand)
      m.push(0,0,0)
      arcade(m,6.39,1,7.14,.76,1.12,true)
      m.box(0,8.62,0,6.14,2.86,1.07,honey)
      m.pop()
    } else {
      m.box(0,4.98,0,w+.43,10.06,.96,sand)
      m.push(0,0,.49)
      for(const x of [-3.33,3.33]) light(m,x,4.89,1.43,2.54,.93,.17,shade,true)
      m.pop()
    }
    m.box(0,10.05,0,w+.71,.37,1.35,chalk)
    m.push(0,0,-9.01)
    arcade(m,7.68,2,7.16,.84,.82,true,rose,6,true)
    m.box(0,8.21,0,7.81,2.02,.83,honey)
    m.pop().pop().pop()
  }
  turn(m,8,[[20.31,10.84],[10.45,12.47],[9.55,12.47],[9.55,9.46]],lead,pi/8)
  turn(m,8,[[9.55,9.46],[19.71,9.73]],ashlar,pi/8)
  m.cylinder(0,.78,0,4.72,5.21,.29,8,chalk,pi/8)
  for(let i=0;i<8;i++) {
    m.push(0,.94,0,i*pi/4).push(0,0,3.62)
    arcade(m,3,1,4.04,.35,.43,true,cream,6,true)
    m.pop().pop()
  }
  turn(m,8,[[4.29,5.13],[1.14,7.72],[.91,7.72],[.91,6.88]],sand,pi/8)
  m.box(0,1.11,0,1.65,.52,1.11,cream)
  m.pop()
})

export const james=limestone(m=>{
  m.push(0,0,0,-.11)
  plinth(m,0,0,49,42,.11)
  // Low massing leaves the progress of the Armenian rebuilding deliberately open.
  m.box(0,4.21,0,26.29,9.24,23.22,ashlar)
  m.box(0,8.86,0,26.45,.32,23.63,chalk)
  for(const s of [-1,1]) {
    m.push(0,0,s*11.64,s===1?0:pi)
    for(let j=-2;j<=2;j++) light(m,j*4.91,4.61,1.27,2.04,.81,.15)
    m.pop()
    m.push(0,0,s*17.34,s===1?pi:0)
    cells(m,8,42,6.52)
    m.pop()
  }
  m.push(-13.17,0,0,-pi/2)
  portal(m,0,3,3.49,true)
  m.push(0,0,3.73)
  arcade(m,20,5,5.37,.7,.85,true)
  m.box(0,5.51,-1.71,20.83,.35,4.91,sand)
  m.pop().pop()
  m.push(0,8.97,0)
  for(let i=0;i<4;i++) {
    m.push(0,0,0,i*pi/2)
    m.box(0,.94,5.31,11.83,2.12,1.23,sand)
    m.pop()
  }
  m.pop()
  well(m,-20,5)
  m.pop()
})

// Smaller religious houses along the western and eastern country roads.
export const georgian=limestone(m=>{
  // The later compound centroid is the common reference. Low ranges are conjectural.
  plinth(m,0,0,55,49,.16)
  for(const s of [-1,1]) {
    m.push(0,0,-s*16.8,s===1?0:pi)
    cells(m,10,54.13,s===1?7.11:6.57)
    m.pop()
    m.push(s*18.97,0,0,-s*pi/2)
    cells(m,6,33.47,6.84)
    m.pop()
    m.push(0,0,s*25,s===1?0:pi)
    const h=s===1?6.57:7.11
    m.box(0,h-.58,0,54.28,.17,.28,honey)
    for(const x of [-21.4,-14.8,-9.67,1.87,8.14,20.81])
      light(m,x,3.96,.76,1.08,.38,.11)
    for(const x of [-25.4,-6.21,12.67,25.38]) {
      m.box(x,2.45,.24,1.28,5.21,.61,honey)
      m.box(x,5.12,.21,1.45,.22,.76,sand)
    }
    m.pop()
  }
  // Crossing above the earlier church. The three small caps flank its drum.
  m.push(0,0,-4.84)
  m.box(1,4.1,0,22.38,8.81,15.8,honey)
  m.box(1,8.52,0,22.64,.38,16.31,sand)
  m.push(-10.21,0,0,-pi/2)
  portal(m,0,2.19,3.04)
  for(const x of [-5,5]) light(m,x,3.71,1.19,1.86,.71,.14)
  m.pop()
  for(const s of [-1,1]) {
    m.push(1,0,s*7.93,s>0?0:pi)
    for(let i=-2;i<=2;i++) light(m,i*4.15,3.74,1.17,1.88,.77,.12)
    m.pop()
  }
  crossing(m,2.63,0,4.92,8.41,0xa78063)
  for(const [x,z] of [[-5.65,-5.26],[-5.65,5.26],[8.97,-5.26]]) {
    m.push(x,8.69,z)
    m.cylinder(0,.21,0,2.24,2.28,.48,12,cream)
    dome(m,.44,2.21,1.56,sand,12)
    m.pop()
  }
  apse(m,12.01,0,3.08,7.21)
  for(const s of [-1,1])apse(m,12.01,s*5.64,2.02,6.41)
  m.pop()
  m.push(-27.2,0,0,-pi/2)
  portal(m,0,2.37,2.9)
  for(const s of [-1,1]) light(m,10.33*s,3.46,1.18,1.51,.63,.12)
  m.pop()
  m.push(27.19,0,0,pi/2)
  for(const x of [-12.35,-6.42,6.42,12.35])light(m,x,4.21,.77,1.18,.39,.1)
  m.pop()
  well(m,-13,10.51)
})

export const bethany=limestone(m=>{
  m.push(0,0,0,.22)
  plinth(m,-5,3,61,56,.12)
  // A renewed basilica in the east, a smaller sanctuary over the western tomb.
  m.box(2.7,4.61,-7,24.73,9.77,16.98,honey)
  m.box(2.7,9.6,-7,25.04,.35,17.44,chalk)
  m.box(2.7,10.77,-7,24.77,2.62,7.67,sand)
  m.push(2.7,0,-7)
  ridge(m,24.92,8.02,12.08,1.65,ashlar)
  m.pop()
  m.push(-9.7,0,-7,-pi/2)
  portal(m,0,2.89,3.17,true)
  roundel(m,0,8.61,1.37)
  m.pop()
  apse(m,14.61,-7,4.17,8.89)
  m.push(2.7,0,1.51)
  for(let i=-2;i<=2;i++) light(m,i*4.36,4.07,1.44,2.24,.94,.16)
  m.pop()
  m.push(-25,0,-6.29)
  m.box(0,3.95,0,13.1,8.44,13.82,sand)
  m.box(0,8.14,0,13.55,.36,14.14,chalk)
  crossing(m,0,0,4.27,8.33,ashlar)
  m.push(0,0,6.96)
  portal(m,0,2.17,2.97)
  m.pop().pop()
  m.push(0,0,22.29,pi)
  cells(m,9,46.56,6.43)
  m.pop()
  m.push(0,0,19,pi)
  arcade(m,42,9,4.33,.72,.8)
  m.box(0,4.51,-1.56,42.79,.32,4.33,chalk)
  m.pop()
  m.push(0,0,30.51)
  for(const x of [-18,-12,-6,0,6,12,18]) light(m,x,3.23,1.21,1.78,.64,.13)
  m.pop()
  well(m,-14,9.68)
  m.pop()
})

export const village=limestone(m=>{
  m.push(0,0,0,.09)
  plinth(m,-2,2,40,33,.12)
  m.box(-2,3.56,0,22.21,7.9,15.26,ashlar)
  m.box(-2,7.64,0,22.51,.39,15.63,chalk)
  m.box(-2,8.92,0,22.17,2.47,7.03,sand)
  m.push(-2,0,0)
  ridge(m,22.45,7.12,10.13,1.66,ashlar)
  m.pop()
  apse(m,8.65,0,3.44,8.13)
  for(const s of [-1,1]) {
    apse(m,8.58,5.34*s,2.04,6.49)
    m.push(-2,0,s*7.65,s===1?0:pi)
    for(let j=-2;j<=2;j++) light(m,j*4.06,3.25,1.33,1.83,.61,.15)
    m.pop()
  }
  m.push(-13.14,0,0,-pi/2)
  portal(m,0,2.29,3.13,true)
  roundel(m,0,7.48,1.03)
  m.pop()
  m.push(-13.06,11.76,0)
  cross(m,0,.77)
  m.pop()
  well(m,-10,12)
  m.pop()
})

export const samuel=limestone(m=>{
  m.push(0,0,0,.27)
  plinth(m,0,0,51,44,.11)
  // A low, open nave acknowledges the gap between foundation and attestation.
  m.box(-.1,1.22,9.86,34.79,2.79,1.58,honey)
  m.box(-.1,1.83,-5.12,34.79,3.94,1.58,ashlar)
  for(const s of [-1,1]) {
    m.push(0,0,s*3.67+2.11)
    for(let j=0;j<6;j++) {
      const h=1.41+.69*j
      m.box(-14.37+j*5.73,h/2,0,1.37,h,1.26,chalk)
      m.box(-14.37+j*5.73,.21,0,1.74,.42,1.59,ashlar)
    }
    m.pop()
  }
  m.push(16.07,0,2.23)
  for(let i=-3;i<=3;i++) {
    m.push(0,0,0,pi*.5+i*pi/7)
    m.box(0,2.7,7.11,3.26,5.77,1.43,sand)
    m.pop()
  }
  m.pop()
  m.push(0,0,-12.44)
  cells(m,8,42.73,6.66)
  m.pop()
  well(m,-18.64,-8.77)
  m.pop()
})

export const stephen=limestone(m=>{
  m.push(0,0,0,.177)
  plinth(m,0,0,29.1,29,.11)
  arcade(m,7.66,1,8.13,1.46,8.94,false,sand,12)
  for(const s of [-1,1]) {
    m.box(s*9.02,4.41,0,10.17,9.27,9.07,ashlar)
    m.box(s*9.02,9.06,0,10.64,.46,9.51,chalk)
    m.push(s*9,0,4.57)
    for(const x of [-2.12,2.12]) light(m,x,3.72,1.21,2.01,.77,.17)
    m.pop()
  }
  m.box(-9.13,2.98,-9.71,9.57,6.34,10.54,honey)
  m.push(-9.13,0,-9.71)
  ridge(m,10.16,10.87,6.14,1.44)
  m.push(4.81,0,0,pi/2)
  portal(m,0,1.96,2.61,true)
  m.pop().pop()
  m.pop()
})
