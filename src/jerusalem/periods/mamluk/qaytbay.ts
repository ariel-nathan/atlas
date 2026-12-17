import type {MeshBuilder as M,V3} from '../../../mesh.ts'
import {
  pi,chalk,almond,sand,amber,cream,red,rose,basalt,timber,ink,bronze,jade,striped,
  block,panel,course,rooms,medallion,arch,light,grille,door,cells,portal,
  arcade,lathe,crest,shaft
} from './stone.ts'

// A raised network of intersecting lozenges on a tall stone cap. Offset in
// metres along the profile, so the ornament follows the curve of the dome.
function arabesque(m:M) {
  const rows:[number,number][]=[[1.89,0],[1.93,.53],[1.87,1.13],[1.69,1.75],
    [1.39,2.25],[1.06,2.63],[.63,3.02],[.28,3.29],[.045,3.5]]
  lathe(m,0,9.12,0,rows,36,0xd9bc91)
  for(let j=0;j<12;j++)for(const s of [-1,1]){
    const p=(k:number,side:number):V3=>{
      const [r,h]=rows[k]
      const a=(j+s*k*.25)*pi/6+side*.037/Math.max(r,.35)
      return [(r+.022)*Math.sin(a),9.124+h,(r+.022)*Math.cos(a)]
    }
    for(let k=0;k<7;k++)m.quad(p(k,-1),p(k,1),p(k+1,1),p(k+1,-1),s<0?chalk:0xb28c5f)
  }
}

export function sabil(m:M) {
  block(m,0,-.75,0,8,.86,8,cream)
  block(m,0,.1,0,6.2,.15,6.2,chalk)
  block(m,0,.25,0,5.21,.25,5,amber)
  for(let j=0;j<16;j++)block(m,0,.5+j*.345,0,4.8,.345,4.6,j%2?0xdbbf92:0xb06a52)
  for(let i=0;i<4;i++) {
    m.push(0,0,0,i*pi/2)
    const z=i%2?2.405:2.306
    m.push(0,0,z)
    for(const s of [-1,1]){
      block(m,s*1.36,.55,.064,.148,4.69,.161,cream)
      block(m,s*1.47,.53,.01,.108,4.73,.11,basalt)
    }
    block(m,0,5.18,.075,3.024,.128,.17,cream)
    block(m,0,5.36,.055,3.029,.081,.138,basalt)
    if(i===1) {
      door(m,0,.5,.061,1.53,2.65)
      grille(m,0,3.63,.062,1.32,.76)
      for(let j=0;j<7;j++)block(m,(j-3)*.26,3.14,.11,.26,.32,.23,striped[j%4])
    } else {
      grille(m,0,1.23,.051,2.04,2.63,9)
      block(m,0,.6,.25,2.55,.5,.58,almond)
      block(m,0,1.08,.238,2.69,.15,.72,cream)
      for(let j=0;j<9;j++)block(m,(j-4)*.25,3.86,.084,.25,.31,.211,striped[j%4])
    }
    for(const s of [-1,1])medallion(m,s*.925,4.691,.043,.229,red)
    medallion(m,0,4.719,.06,.414)
    panel(m,0,5.57,.018,3.9,.4,amber)
    for(let j=-7;j<=7;j++){
      const x=j*.244
      m.quad([x-.12,5.76,.027],[x,5.613,.027],[x+.12,5.76,.027],[x,5.91,.027],j%2?chalk:almond)
    }
    m.pop().pop()
  }
  for(const a of [-1,1])for(const b of [-1,1]){
    const x=a*2.32,z=b*2.22
    shaft(m,x,.46,z,.19,5.12,0xe1c29a)
    m.push(x,5.19,z,Math.atan2(x,z))
    cells(m,0,-.31,.124,.63,.191,3)
    m.pop()
    m.cylinder(a*1.916,6.76,b*1.843,.05,.44,.98,4,cream,pi/4)
  }
  course(m,0,6.02,0,4.81,4.6,.22,chalk)
  course(m,0,6.24,0,4.6,4.45,.179,amber)
  m.cylinder(0,6.956,0,2.27,2.49,1.119,8,cream,pi/8)
  m.cylinder(0,7.58,0,2.33,2.37,.21,8,sand,pi/8)
  m.cylinder(0,8.288,0,1.993,2.02,1.23,12,0xc3a17d,pi/12)
  for(let j=0;j<12;j++){
    m.push(0,0,0,j*pi/6)
    light(m,0,7.83,1.97,.42,.94,basalt)
    for(const s of [-1,1])panel(m,.36*s,7.69,1.98,.085,1.21,chalk)
    m.pop()
  }
  m.cylinder(0,8.99,0,2.12,2.05,.29,24,chalk)
  arabesque(m)
  crest(m,0,12.56,0,.55)

  // Naranj pool. The subsequently added Ottoman pavilion is absent.
  block(m,-.88,-.34,11.45,7.55,.66,7.55,almond)
  m.material=15
  block(m,-.88,.30,11.45,6.91,.064,6.91,0x427775)
  m.material=14
  m.push(-.88,0,11.45)
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    block(m,0,.29,3.624,7.584,.26,.368,chalk)
    m.pop()
  }
  m.cylinder(0,.44,0,.93,1.22,.23,8,chalk)
  m.cylinder(0,.76,0,.23,.27,.46,8,amber)
  m.cylinder(0,1,0,.56,.226,.23,12,cream)
  m.pop()
}

function lantern(m:M) {
  block(m,1.65,17.51,-.65,9.4,1.85,8.3,timber)
  for(let j=0;j<4;j++){
    const n=j%2?7:8,z=j%2?4.71:4.16
    m.push(1.65,0,-.65,j*pi/2)
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*1.125
      panel(m,x,17.84,z,.905,1.29,ink)
      panel(m,x,17.83,z+.032,.065,1.31,bronze)
      panel(m,x,18.64,z+.04,.91,.064,bronze)
    }
    m.pop()
  }
  block(m,1.65,19.32,-.65,10.13,.23,9.08,amber)
  block(m,1.65,19.55,-.65,9.72,.12,8.62,chalk)
}

// The eastern elevation of the restored upper hall was asymmetrical. Walls
// figs. 1, 5 and 9, and Archnet 1757. Our +x points towards the north.
export function ashrafiyya(m:M) {
  rooms(m,0,-9,32,7.8,10.6,sand)
  block(m,3.55,-1.2,-.53,22.9,9.2,16.66,cream)
  block(m,-11.45,-1,-3.91,7.1,9,9.9,almond)
  block(m,-11.45,-.24,4.42,7.1,.426,7.02,cream)
  // Porch open to south and east, with a ribbed polychrome soffit.
  m.push(-11.45,.17,1.052)
  portal(m,0,0,0,5.46,6.25,3)
  m.pop()
  m.push(-11.45,0,7.28)
  arcade(m,1,6.12,3.89,3.27,.97,1.09,striped,7.9)
  m.pop()
  m.push(-14.52,0,4.27,-pi/2)
  arcade(m,1,6.1,3.89,3.27,.97,1.07,striped,7.9)
  m.pop()
  for(let j=0;j<24;j++) {
    const edge=(i:number):V3=>{
      const a=i*pi/12,k=2.985/Math.max(Math.abs(Math.sin(a)),Math.abs(Math.cos(a)))
      return [-11.45+k*Math.sin(a),7.012,4.22+k*Math.cos(a)]
    }
    m.tri([-11.45,7.855,4.22],edge(j+1),edge(j),j%2?chalk:red)
  }
  block(m,0,7.77,-.44,30.2,.4,16.78,chalk)
  for(let j=0;j<12;j++) {
    panel(m,3.58,1+j*.54,7.818,22.83,.257,j%2?rose:almond)
  }
  for(const x of [-4.662,2.58,9.86]){
    if(x===2.58)door(m,x,.21,7.871,2.71,4.18)
    else grille(m,x,.95,7.877,2.8,3.43,8)
    for(let j=0;j<9;j++)block(m,x+(j-4)*.399,4.389,7.88,.399,.42,.27,striped[j%4])
    medallion(m,x,5.854,7.86,.79,red)
    arch(m,x,4.866,7.992,4.38,2.13,.313,.225,striped)
    for(const s of [-1,1])block(m,x+s*2.341,0,7.881,.284,4.92,.29,chalk)
  }
  // Leave the full-width east loggia open in front of the high central hall.
  block(m,-9.2,8.14,-.62,11.6,9.39,16.85,almond)
  block(m,11.45,8.14,-.62,7.1,9.39,16.85,almond)
  block(m,2.25,8.14,-6.952,11.3,9.39,4.191,sand)
  for(const x of [-1.3,2.25,5.8])light(m,x,10.4,-4.831,1.8,4.82,jade,true)
  for(const x of [-13.03,-9.15,-5.34,9.7,13.23]){
    grille(m,x,8.95,7.84,1.68,3.16)
    for(const s of [-1,1])light(m,x+.52*s,13.06,7.879,.72,1.98,ink,true)
    medallion(m,x,15.67,7.844,.5)
    arch(m,x,12.6,8.021,2.69,1.97,.197,.31,striped)
  }
  for(const [z,d] of [[7.29,1.03],[3.43,.655]]){
    m.push(2.25,8.18,z)
    arcade(m,3,3.53,5.32,2.311,.692,d,striped,8.97,true)
    m.pop()
  }
  block(m,2.25,8.28,7.31,11.41,.869,.41,amber)
  for(let i=-5;i<=5;i++)medallion(m,2.25+i*.94,8.72,7.57,.33,red)
  block(m,0,17.142,-.58,30.27,.456,17.12,chalk)
  for(const s of [-1,1]){
    m.push(s*15.017,0,-.664,s*pi/2)
    for(let j=-2;j<=2;j++)light(m,j*3.19,10.56,.02,1.45,3.47,glassColor(j),true)
    block(m,0,16.93,0,17.1,.23,.31,amber)
    m.pop()
  }
  for(const b of [7.46,8.173,16.65]){
    block(m,0,b,7.88,30.31,.19,.343,basalt)
    for(let j=0;j<38;j++)panel(m,(j-18.5)*.78,b,8.061,.39,.19,cream)
  }
  for(let i=0;i<30;i++){
    block(m,i-14.5,17.59,7.747,.656,.47,.45,cream)
    block(m,i-14.5,18.06,7.747,.328,.24,.389,cream)
  }
  lantern(m)
}
function glassColor(i:number) {
  return i%2?jade:ink
}
