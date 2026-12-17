import type {MeshBuilder as M,V3} from '../../../mesh.ts'
import {
  pi,chalk,almond,sand,cream,amber,lead,pewter,ink,jade,bronze,red,glass,basalt,
  panel,block,arch,light,shade,door,disc,shaft,arcade,dome,lathe,crest,rooms
} from './stone.ts'

const level=4.23
const marble=[0xd6d0b9,0xcac6b4,0xddd0ad,0xd9c6ac,0xcfc0a7]
const mosaic=[0x64725a,0x667a6b,0x8b774a,0x7e845d,0x5b7371]
const band=[0xc6a354,0xb08e4b,0x98733e,0xcba458]

function octagon(m:M) {
  const radius=26.49,front=radius*Math.cos(pi/8),width=radius*2*Math.sin(pi/8)
  m.cylinder(0,.15,0,radius+.51,radius+.8,.32,8,sand,pi/8)
  m.cylinder(0,6.31,0,radius,radius,12.1,8,cream,pi/8)
  for(let j=0;j<8;j++){
    m.push(0,0,0,j*pi/4)
    m.push(0,0,front)
    block(m,0,.31,.019,width,.45,.35,almond)
    for(let i=-3;i<=3;i++){
      const x=i*width/7,w=width/7-.096
      for(let k=0;k<2;k++) {
        const y=.82+2.48*k
        panel(m,x,y,.056,w,2.435,marble[(j+3*i+9+2*k)%5])
        panel(m,x,y+.112,.067,w-.21,2.2,marble[(j+i+6+k)%5])
        // Book-matched marble veins suggested with a pair of stone slivers.
        for(const s of [-1,1]){
          const a=x+s*(w*.5-.15)
          if(s>0)m.quad([x,y+.42,.081],[a,y+1.733,.081],[a,y+1.839,.081],[x,y+.566,.081],0xc2b8a1)
          else m.quad([x,y+.566,.081],[a,y+1.839,.081],[a,y+1.733,.081],[x,y+.42,.081],0xc2b8a1)
        }
      }
      panel(m,x,6.025,.079,width/7,5.93,mosaic[(i*j+26+j)%5])
      shade(m,x,6.26,.102,2.39,3.157,1.29,0x465f53,.13)
      arch(m,x,9.417,.115,2.389,1.29,.157,0,band,0,8,.13)
      for(const s of [-1,1])panel(m,x+s*1.276,6.272,.125,.137,3.176,0xb89c5f)
      if(Math.abs(i)!==3){
        light(m,x,6.581,.127,1.45,3.475,0x242e2c)
        for(const s of [-1,1]){
          panel(m,x+s*.344,6.72,.156,.334,2.294,glass)
          panel(m,x+s*.514,6.69,.171,.05,2.548,bronze)
        }
        for(let q=0;q<3;q++)panel(m,x,7.11+q*.723,.183,1.315,.064,amber)
      }else{
        for(let q=0;q<3;q++)disc(m,x,7.125+q*1.29,.154,.37,bronze,8)
      }
      for(let k=-1;k<=1;k++) {
        const a=x+k*.91
        m.quad([a-.418,11.44,.126],[a,11.104,.126],[a+.418,11.44,.126],[a,11.817,.126],k?bronze:0xc8aa68)
      }
    }
    block(m,0,5.789,.063,width,.25,.253,almond)
    block(m,0,12.01,.045,width,.27,.266,chalk)
    if(j%2===0){
      const d=j===0?4.99:3.555
      // Flat canopies on marble columns at the four entrances.
      block(m,0,.04,d/2,7.76,.219,d+.75,cream)
      block(m,0,.257,d/2,7.479,.157,d+.36,chalk)
      shade(m,0,.423,.217,4.284,4.161,1.738,basalt)
      arch(m,0,4.584,.352,4.284,1.738,.271,.219,[amber,cream],0,10,.35)
      door(m,0,.424,.292,3.608,4.118)
      for(const s of [-1,1]){
        shaft(m,s*2.25,.441,.444,.216,4.065)
        shaft(m,s*2.864,.408,d,.356,5.718)
        block(m,s*3.312,.413,.424,.54,5.72,.767,sand)
      }
      block(m,0,6.137,d/2+.298,7.177,.354,d+.691,cream)
      block(m,0,6.486,d/2+.299,7.624,.159,d+.989,lead)
    }
    m.pop().pop()
  }
  // Exposed lead over the shallow octagonal aisle and the outer wooden shell.
  m.cylinder(0,12.492,0,26.816,26.824,.38,8,lead,pi/8)
  m.cylinder(0,13.878,0,12.159,26.816,2.397,8,0x787e81,pi/8)
  m.cylinder(0,17.545,0,11.885,11.885,5.283,32,0x6f795f,pi/32)
  for(let j=0;j<16;j++){
    m.push(0,0,0,j*pi/8)
    shade(m,0,15.355,11.893,2.94,2.598,1.36,jade,.125)
    arch(m,0,17.953,11.908,2.94,1.36,.213,0,band,0,8,.125)
    light(m,0,15.68,11.975,1.86,3.28,ink)
    for(const s of [-1,1])panel(m,s*1.555,15.36,11.904,.185,2.681,bronze)
    for(let k=-2;k<=2;k++)panel(m,k*.34,15.769,11.999,.085,2.098,0x86734a)
    m.pop()
  }
  for(const h of [15.06,19.69,20.061])m.cylinder(0,h,0,12.12,12.12,.195,32,h===19.69?bronze:almond)
  const profile:[number,number][]=[[11.89,0],[12.026,1.36],[11.96,3.07],[11.636,4.88],
    [11.007,6.499],[10.09,8.11],[8.829,9.58],[7.24,10.893],[5.41,11.89],
    [3.35,12.58],[1.547,12.95],[.37,13.1],[0,13.185]]
  lathe(m,0,20.15,0,profile,48,lead,0x788189)
  for(let j=0;j<24;j++) {
    const p=(i:number,s:number):V3=>{
      const [r,h]=profile[i],a=j*pi/12+s*.056/Math.max(.5,r)
      return [(r+.036)*Math.sin(a),20.18+h,(r+.036)*Math.cos(a)]
    }
    for(let i=0;i<11;i++)m.quad(p(i,-1),p(i,1),p(i+1,1),p(i+1,-1),pewter)
  }
  crest(m,0,33.22,0,1.599)
}

function chain(m:M) {
  m.push(39.46,0,.24)
  m.cylinder(0,.076,0,8.456,8.811,.21,11,cream,pi/11)
  // Eleven on the outer ring, six beneath the little dome, then a niche pair.
  for(const [r,n,h] of [[7.414,11,3.624],[3.613,6,4.886]]){
    for(let i=0;i<n;i++){
      m.push(0,0,0,i*2*pi/n)
      const w=r*2*Math.sin(pi/n)
      const z=r*Math.cos(pi/n)
      shaft(m,w*.5,.166,z,.246,h,i%2?chalk:almond)
      arch(m,0,h+.16,z+.229,w-.483,1.368,.256,.479,[cream,sand],h+2,8,.31)
      block(m,0,h+1.931,z,w+.18,.299,.683,cream)
      if(i===0&&n===11) {
        block(m,0,.096,z,2.36,3.273,.599,almond)
        shade(m,0,.31,z-.327,1.52,1.77,.884,amber)
        for(const s of [-1,1])shaft(m,s*.818,.18,z-.421,.145,2.296)
      }
      m.pop()
    }
    m.cylinder(0,h+2.333,0,r+.56,r+.62,.31,n,lead,pi/n)
    if(n===11)m.cylinder(0,6.594,0,3.991,r+.56,1.071,n,pewter,pi/n)
  }
  m.cylinder(0,8.146,0,3.336,3.487,1.966,12,0x9b9463,pi/12)
  for(let i=0;i<12;i++){
    m.push(0,0,0,i*pi/6)
    light(m,0,7.682,3.347,.628,1.228)
    m.pop()
  }
  dome(m,0,9.114,0,3.493,3.56,lead,18,6,pewter)
  crest(m,0,12.642,0,.523)
  m.pop()
}

function stair(m:M,x:number,z:number,yaw:number,n:number,pitch:number) {
  const w=pitch*n+1
  m.push(x,0,z,yaw)
  for(let j=0;j<21;j++)block(m,0,-.23,(j+.455)*.49,w,level+.23-(j+1)*level/21,.51,j%2?cream:chalk)
  for(const s of [-1,1])for(let j=0;j<7;j++){
    block(m,s*(w*.5+.113),-.419,(j+.5)*1.469,.671,level+.86-j*level/7,1.475,almond)
  }
  m.push(0,level,-.641)
  arcade(m,n,pitch,3.147,1.967,.809,.944,[chalk,cream],5.767,true)
  m.pop().pop()
}

function summerPulpit(m:M) {
  m.push(-10.351,0,57.11)
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    m.push(0,0,1.228)
    arcade(m,1,2.455,1.51,1.034,.523,.529,[chalk],2.91)
    m.pop().pop()
  }
  block(m,0,2.877,0,3.29,.214,3.29,chalk)
  for(let j=0;j<6;j++){
    m.push(0,0,0,j*pi/3)
    shaft(m,0,3.06,1.283,.122,1.907)
    m.pop()
  }
  m.cylinder(0,5.091,0,1.63,1.65,.324,6,chalk)
  dome(m,0,5.22,0,1.362,1.279,cream)
  for(let i=0;i<14;i++){
    const h=3.085-i*.209
    block(m,0,0,-1.75-i*.312,1.81,h,.316,chalk)
    for(const s of [-1,1])block(m,.839*s,h,-1.75-i*.312,.208,.597,.32,sand)
  }
  m.pop()
}

export function upperCourt(m:M) {
  // The platform is wider at its northern end. Each stair is aligned with
  // its own edge, independently of the axial doors of the octagon.
  const corners:[number,number][]=[[-73.6,-102],[92,-100.6],[73.6,65.5],[-60.7,63.6]]
  const p=(i:number,y=level):V3=>[corners[i%4][0],y,corners[i%4][1]]
  m.quad(p(0),p(3),p(2),p(1),0xd8cdb7)
  for(let j=0;j<4;j++){
    m.quad(p(j,-.68),p(j),p(j+1),p(j+1,-.68),almond)
    m.beam(p(j,level-.186),p(j+1,level-.186),.36,chalk)
  }
  for(const [x,z,a,n,w] of [
    [0,64.46,-.014,4,3.867],[52,65.2,-.014,3,3.362],[0,-101.372,pi-.009,3,3.8],
    [48,-100.975,pi-.009,3,3.45],[80.83,0,pi/2-.11,5,3.111],
    [-71.2,-70.6,-pi/2+.078,4,3.258],[-65.73,-.5,-pi/2+.078,4,3.681],
    [-61.21,57,-pi/2+.078,3,3.253]
  ])stair(m,x,z,a,n,w)
  m.push(0,level,0)
  octagon(m)
  chain(m)
  summerPulpit(m)
  // The small Ascension dome and the long school by the southwest stair.
  m.push(-39.12,0,-35.79)
  m.cylinder(0,2.504,0,4.245,4.245,5.14,8,almond,pi/8)
  for(let i=0;i<8;i++) {
    m.push(0,0,0,i*pi/4)
    shade(m,0,.163,3.939,2.08,2.634,1.208,i===0?ink:amber)
    arch(m,0,2.797,4.11,2.08,1.208,.227,.243)
    shaft(m,1.475,0,3.872,.133,3.513)
    m.pop()
  }
  dome(m,0,5.046,0,3.57,3.161,chalk,16)
  crest(m,0,8.186,0,.429)
  m.pop()
  m.cylinder(-45,.023,-29,1.37,1.37,.039,20,red)
  m.cylinder(-45,.046,-29,1.22,1.22,.035,20,cream)
  rooms(m,-51,40.74,8.674,24.74,5.667,cream)
  for(const z of [32.68,48.71])dome(m,-51,5.731,z,3.671,3.136,lead,12)
  m.push(-46.63,0,40.74,pi/2)
  for(let j=-3;j<=3;j++)light(m,j*3.261,j?.86:.11,.07,j?1.14:1.82,j?2.014:3.18,basalt)
  m.pop()
  m.pop()
}
