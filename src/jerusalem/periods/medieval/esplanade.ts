import {
  arcade, ashlar, bronze, chalk, clerestory, cream, cross, dome, gold, honey,
  lead, light, limestone, pi, pillar, plinth, portal, ridge, rose, roundel,
  sand, seam, shade, stairs, turn, well
} from './stone.ts'
import type {M} from './stone.ts'

const green=0x526f65, tessera=0x91784e, marble=0xcac0ab
const incline=.14
const upper=4

// Eight facets, with five glazed bays and two blind ends to each side.
function octagon(m:M) {
  const radius=10.3/Math.sin(pi/8), face=radius*Math.cos(pi/8)
  m.cylinder(0,4.73,0,radius,radius,9.54,8,marble,pi/8)
  for(let i=0;i<8;i++) {
    m.push(0,0,0,i*pi/4).push(0,0,face)
    m.box(0,6.95,.022,20.59,4.63,.058,green)
    for(let j=-3;j<=3;j++) {
      const x=j*2.83
      m.push(x,0,.056)
      // Polychrome slabs below the mosaic band.
      if(i%2 || Math.abs(j)>0) {
        m.box(0,2.25,.021,2.51,3.56,.071,j%2?chalk:0xc5b19c)
        m.box(0,2.25,.075,2.18,3.23,.045,j%2?0xb8aca0:marble)
      }
      light(m,0,5.12,1.39,2.24,.87,.18,Math.abs(j)===3?tessera:shade)
      if(Math.abs(j)<3) {
        m.box(0,6.36,.067,.081,2.61,.07,bronze)
        m.box(0,6.98,.066,1.35,.076,.072,bronze)
      }
      m.box(0,8.84,.062,.33,.33,.075,gold,0,0,pi/4)
      m.pop()
    }
    if(i%2===0) {
      portal(m,0,2.72,3.48)
      for(const s of [-1,1]) {
        m.push(s*2.37,.01,2.53)
        pillar(m,0,4.29,.47,rose)
        m.pop()
      }
      m.box(0,4.39,1.72,5.89,.36,3.57,cream)
      m.box(0,4.71,1.72,6.14,.31,3.73,bronze)
      m.box(0,4.92,1.72,6.23,.17,3.82,gold)
    }
    m.pop().pop()
  }
  for(const [h,t,c] of [[.23,.34,ashlar],[4.59,.27,chalk],[9.13,.15,gold],[9.48,.45,sand]]) {
    m.cylinder(0,h,0,radius+.21,radius+.21,t,8,c,pi/8)
  }
  turn(m,8,[[radius+.28,9.69],[12.1,12.04]],lead,pi/8)

  m.cylinder(0,15.38,0,11.31,11.31,7.62,32,green,pi/32)
  m.cylinder(0,12.64,0,11.52,11.52,.56,32,tessera,pi/32)
  m.cylinder(0,13.14,0,11.58,11.58,.25,32,gold,pi/32)
  clerestory(m,11.254,16,13.69,1.63,2.56,1.03,.28)
  for(let i=0;i<16;i++) {
    m.push(0,0,0,(i+.5)*pi/8)
    m.box(0,15.76,11.258,.53,4.96,.24,honey)
    m.box(0,15.86,11.39,.67,.67,.071,gold,0,0,pi/4)
    m.pop()
  }
  m.cylinder(0,18.52,0,11.58,11.53,.54,32,tessera,pi/32)
  m.cylinder(0,19,0,11.89,11.64,.43,32,cream,pi/32)
  m.material=0
  const contour:[number,number][]=[
    [11.9,19.2],[11.68,20.02],[11.51,22.74],[10.91,25.16],[9.87,27.31],
    [8.29,29.26],[6.29,30.85],[3.59,32.04],[1.27,32.59],[0,32.73]
  ]
  turn(m,32,contour,lead)
  for(let i=0;i<16;i++) {
    m.push(0,0,0,i*pi/8)
    for(let j=1;j<contour.length-1;j++) {
      const [r,y]=contour[j-1], [r1,y1]=contour[j]
      m.beam([0,y,r],[0,y1,r1],.082,seam)
    }
    m.pop()
  }
  m.cylinder(0,32.78,0,.61,1.23,.52,16,bronze)
  m.sphere(0,33.27,0,.56,.62,.56,gold,10)
  cross(m,33.57,1.67,gold)
  m.material=14
}

function chain(m:M) {
  m.push(39.86,0,.64)
  // Use the 1047 account of eight columns and six piers, before later rebuilding.
  const n=8, r=6.63, pitch=2*r*Math.sin(pi/n)
  for(let i=0;i<n;i++) {
    const a=i*2*pi/n
    m.push(0,0,0,a).push(0,0,r*Math.cos(pi/n))
    arcade(m,pitch,1,5.31,.5,.54,true,i%2?chalk:rose,6,true)
    m.box(0,3.59,0,pitch+.02,.104,.146,bronze)
    m.pop().pop()
  }
  for(let i=0;i<6;i++) {
    m.push(0,0,0,i*pi/3).push(0,0,3.38)
    pillar(m,0,5.91,.62,marble,false)
    m.pop().pop()
  }
  m.cylinder(0,5.87,0,3.72,7.04,.79,n,lead,pi/n)
  m.cylinder(0,7,0,3.7,3.7,1.72,6,green,pi/6)
  clerestory(m,3.21,6,6.43,.81,.69,.38,.08)
  m.cylinder(0,7.91,0,3.83,3.83,.26,6,cream,pi/6)
  dome(m,8.02,3.65,3.08,lead,18)
  cross(m,11.08,.67,gold)
  m.pop()
}

function ascent(m:M,x:number,z:number,yaw:number,bays:number,colour:number) {
  m.push(x,0,z,yaw)
  const width=bays*3.83
  stairs(m,width+1.42,10.17,upper,22)
  for(const s of [-1,1]) {
    m.beam([s*(width/2+.75),upper+.22,-.46],[s*(width/2+.75),.27,10.26],.49,chalk,.55)
  }
  m.push(0,upper,-1.21)
  arcade(m,width,bays,6.16,.69,.86,true,colour,8)
  m.pop().pop()
}

function chapter(m:M) {
  // The canons' ranges lie north of the upper court. Their extent is inferred.
  m.push(-17.1,0,-124.5)
  plinth(m,0,0,69,43)
  m.box(0,3.97,-16.53,66.4,8.1,9.58,sand)
  m.box(0,8.06,-16.53,66.68,.38,9.91,chalk)
  for(const s of [-1,1]) {
    m.box(s*28.8,4.42,4.53,9.05,8.93,33.23,honey)
    m.box(s*28.8,8.91,4.53,9.51,.35,33.67,chalk)
    m.push(s*24.26,0,4.53,-s*pi/2)
    for(let j=-3;j<=3;j++) light(m,j*4.63,4.12,1.27,1.99,.69,.11)
    portal(m,0,2.22,2.61)
    m.pop()
  }
  m.push(0,.16,19)
  arcade(m,48,10,5.16,.68,.92,false)
  m.box(0,5.38,-1.71,48.33,.38,4.76,sand)
  m.pop()
  m.push(0,0,-11.71)
  for(let j=-4;j<=4;j++) light(m,j*5.31,3.78,1.43,1.98,.92,.14)
  m.pop()
  well(m,-4,-2)
  m.pop()
}

export const temple=limestone(m=>{
  m.push(0,0,0,incline)
  plinth(m,0,-8,154,151,upper,1.22)
  m.box(0,upper-.26,-8,154.67,.41,151.66,sand)
  // Broad slab margins around the upper court, with inlaid bands on both axes.
  for(const side of [-1,1]) {
    m.box(5.42*side,upper+.028,-8,.48,.051,150.16,ashlar)
    m.box(0,upper+.078,5.12*side,153.26,.028,.47,ashlar)
    for(let j=0;j<24;j++) {
      m.box(75.91*side,upper+.042,-79.9+j*6.25,2.04,.079,6.13,j%2?sand:chalk)
      m.box(-71.9+j*6.25,upper+.047,-8+74.1*side,6.14,.088,2.01,j%2?sand:chalk)
    }
  }
  // Changes in paving follow the principal axes. The plateau itself is grade 739.
  m.box(0,upper+.018,-8,10.1,.034,150.2,0xcfbca1)
  m.box(0,upper+.04,0,153.12,.037,9.25,0xd3bda0)
  ascent(m,1.5,67.5,0,3,green)
  ascent(m,-50,67.5,0,4,rose)
  ascent(m,-77,25,-pi/2,3,marble)
  ascent(m,-77,-41,-pi/2,3,rose)
  ascent(m,77,0,pi/2,3,marble)
  ascent(m,0,-83.5,pi,5,marble)
  m.push(0,upper,0)
  octagon(m)
  chain(m)
  m.pop()
  chapter(m)
  m.pop()
  // Fragments of the earlier marble colonnades. The central street enters in the gap.
  // These ranges follow the lower western edge, independently of the upper court axis.
  for(const [x,z,bays] of [[-123.1,-86.9,29],[-72.1,108.1,31]]) {
    m.push(x,0,z,pi/2+.266)
    arcade(m,5.12*bays,bays,5.33,.72,.93,true,marble)
    m.box(0,5.57,-3.37,5.12*bays+.92,.48,8.02,sand)
    m.box(0,2.46,-6.95,5.12*bays+.57,5.99,.94,ashlar)
    m.pop()
  }
})

function hall(m:M) {
  plinth(m,0,-1,58.5,68.5)
  m.box(0,4.93,0,58,10.24,65,ashlar)
  m.box(0,10.01,0,58.56,.46,65.42,chalk)
  // Six low aisle roofs and the higher nave are legible from above.
  for(const s of [-1,1]) for(let i=0;i<3;i++) {
    const x=s*(10.12+i*7.53)
    m.push(x,0,-5.28,pi/2)
    ridge(m,54.19,7.23,10.22,.91,i%2?sand:0xbaa68e)
    m.pop()
  }
  m.box(0,12.16,-5,12.74,6.54,55.18,sand)
  m.push(0,0,-5,pi/2)
  ridge(m,55.59,12.8,15.44,2.23)
  m.pop()
  for(const s of [-1,1]) {
    m.push(s*6.38,0,-5,s*pi/2)
    for(let j=-4;j<=4;j++) light(m,j*5.52,11.73,1.51,1.81,.79,.15,shade,true)
    m.pop()
    m.push(s*29.02,0,0,s*pi/2)
    for(let j=-5;j<=5;j++) light(m,j*5.46,5.31,1.79,2.31,1.01,.18)
    m.pop()
  }
  m.box(0,11.52,23.15,58.02,3.14,18.62,honey)
  m.push(0,0,23.15)
  ridge(m,58.36,18.67,13.1,1.59)
  m.pop()
  m.push(0,0,22.62)
  m.cylinder(0,16.69,0,9.01,9.01,5.91,16,ashlar,pi/16)
  clerestory(m,8.846,16,16.27,1.33,1.74,.69,.15)
  m.cylinder(0,19.72,0,9.33,9.31,.35,16,chalk,pi/16)
  dome(m,19.89,9.29,7.94,0x596a71,24)
  m.pop()
  m.push(0,0,-32.54,pi)
  for(let j=-3;j<=3;j++) {
    const x=j===0?0:Math.sign(j)*(10.12+(Math.abs(j)-1)*7.53)
    portal(m,x,j===0?4.35:2.84,3.65,true)
    if(j!==0) light(m,x,6.96,1.47,1.56,.77,.14)
  }
  roundel(m,0,11.69,1.97)
  m.pop()
  m.push(0,0,-37.46,pi)
  arcade(m,22.8,3,8.27,.97,1.17,true,rose,10)
  m.box(0,8.49,-2.14,24.51,.38,5.97,sand)
  m.pop()
  m.push(0,0,32.53)
  for(let j=-5;j<=5;j++) light(m,j*5.24,5.84,1.88,2.79,1.02,.19)
  m.pop()
}

export const southern=limestone(m=>{
  m.push(0,0,0,incline)
  hall(m)
  // Older eastern court, and modest domestic wings to the west.
  m.push(57,0,0)
  plinth(m,0,0,55,57,.12)
  for(const s of [-1,1]) {
    m.box(0,3.45,s*23.41,53.62,7.12,9.76,sand)
    m.box(0,7.13,s*23.41,54,.36,10.16,chalk)
    m.push(0,0,s*18.51,s>0?pi:0)
    for(let j=-5;j<=5;j++) light(m,j*4.65,3.27,1.22,1.78,.72,.1)
    m.pop()
  }
  m.box(22.66,3.98,0,8.28,8.07,37.16,ashlar)
  m.box(22.66,8.17,0,8.61,.45,37.49,sand)
  m.push(16.14,0,0,-pi/2)
  arcade(m,36.42,8,4.71,.68,.88,true)
  m.box(0,4.94,-1.54,37.18,.41,4.53,sand)
  m.pop()
  m.push(0,0,-28.31,pi)
  for(let j=-5;j<=5;j++) if(j) light(m,j*4.63,3.63,1.17,1.71,.61,.1)
  portal(m,0,2.51,3.11)
  m.pop()
  well(m,-5.81,8.1)
  m.pop()
  m.box(-46.89,3.56,20.25,35.56,7.62,11.31,ashlar)
  m.box(-46.89,7.47,20.25,35.87,.36,11.72,chalk)
  m.push(-46.89,0,14.56,pi)
  for(const x of [-13,-9,-5,5,9,13]) light(m,x,3.19,1.24,2.11,.78,.18)
  portal(m,0,2.83,3.19)
  m.pop()
  m.pop()
})
