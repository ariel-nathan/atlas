import type {MeshBuilder as M} from '../../../mesh.ts'
import {
  pi,ink,almond,sand,amber,chalk,cream,pewter,lead,glass,stone,
  block,panel,rooms,light,shade,arch,arcade,shaft,dome,door,gable,course
} from './stone.ts'

function drum(m:M,x:number,y:number,z:number,r:number,h:number) {
  m.push(x,y,z)
  m.cylinder(0,h/2,0,r,r,h,12,sand,pi/12)
  for(let j=0;j<12;j++) {
    m.push(0,0,0,j*pi/6)
    if(!(j%2))light(m,0,.19*h,r*.969,r*.22,h*.666,ink)
    else block(m,0,.1,r*.955,r*.137,h-.1,r*.121,almond)
    m.pop()
  }
  m.cylinder(0,h-.1,0,r*1.07,r,.35,12,cream,pi/12)
  dome(m,0,h+.046,0,r*1.018,r*.876,lead,20,5,pewter)
  m.pop()
}

function eastEnd(m:M,x:number,z:number,r:number,h:number) {
  m.push(x,0,z,pi/2)
  m.cylinder(0,h/2-.59,0,r,r,h+1.18,10,sand,pi/10)
  m.cylinder(0,h,0,r*1.05,r*1.022,.278,10,cream,pi/10)
  m.cylinder(0,h+r*.218,0,.052,r*1.061,r*.417,10,pewter,pi/10)
  for(const s of [-1,0,1]){
    m.push(0,0,0,s*pi/5)
    light(m,0,h*.438,r*.96,r*.253,h*.352,ink)
    m.pop()
  }
  m.pop()
}

export function anne(m:M) {
  // Al-Salahiyya. The nave runs west to east. Preserve the school inscription
  // as a framed stone surface, without a fictional text.
  block(m,0,-1,0,29.211,11.368,18.734,almond)
  block(m,.03,10.324,0,29.199,4.271,9.046,cream)
  course(m,-.1,14.372,0,29.351,9.124,.328)
  gable(m,0,14.667,0,9.531,1.315,29.583,sand,pi/2)
  for(const s of [-1,1]){
    m.push(0,0,0,s>0?0:pi)
    m.box(0,10.653,6.94,29.587,.243,5.568,sand,0,.223,0)
    for(const j of [-1.5,-.5,.5,1.5]) {
      const x=j*7.092
      light(m,x,11.535,4.589,1.137,2.31,glass)
      light(m,x,4.766,9.408,1.302,3.392,ink)
    }
    for(let i=-2;i<=2;i++)block(m,i*7.036,-1,9.515,1.072,10.935,1.428,sand)
    m.pop()
    eastEnd(m,14.47,s*6.819,2.611,9.879)
  }
  eastEnd(m,14.43,0,4.511,12.631)
  drum(m,8.927,14.681,0,4.039,2.735)
  m.push(-14.613,0,0,-pi/2)
  for(const s of [-1,1]){
    block(m,s*4.463,-1,.291,1.184,14.358,1.173,sand)
    block(m,s*8.733,-1,.148,1.039,10.791,.913,sand)
    light(m,s*6.763,3.939,.034,1.382,3.359,ink,true)
    light(m,s*1.746,9.015,.039,1.435,3.376,glass,true)
  }
  shade(m,0,.251,.042,3.428,3.062,2.268,ink)
  door(m,0,.194,.071,3.31,3.245)
  panel(m,0,3.47,.126,3.376,.861,cream)
  panel(m,0,3.61,.135,3.127,.573,amber)
  for(let i=0;i<3;i++) {
    const w=3.47+.793*i
    for(const s of [-1,1])shaft(m,s*(w*.5+.191),.027,.243+i*.198,.189,3.286)
    arch(m,0,3.313,.461+i*.198,w,2.252+.407*i,.415,.243,stone)
  }
  m.pop()
  rooms(m,-6.629,-20.411,19.127,8.995,7.369,sand)
  rooms(m,7.568,-16.212,9.438,13.829,6.931,cream)
  m.push(-6.629,0,-13.317)
  arcade(m,3,5.834,3.999,2.415,.858,1.351,stone,7.214)
  block(m,0,7.161,-1.221,18.546,.356,4.27,sand)
  m.pop()
}

export function james(m:M) {
  block(m,0,-1,0,22.892,12.858,19.619,cream)
  course(m,0,11.786,0,23.273,20.121,.421,almond)
  for(let j=-1;j<=1;j++) {
    const x=j*7.118
    eastEnd(m,10.638,j*6.182,j?2.716:3.504,j?9.086:11.335)
    light(m,x,5.727,9.879,1.419,3.893,glass)
    for(const s of [-1,1])dome(m,x,12.241,s*6.178,3.074,1.566,almond,10,3)
  }
  block(m,0,12.118,0,9.083,2.073,9.449,almond)
  drum(m,0,14.048,0,4.597,4.283)
  m.push(0,0,13.708)
  arcade(m,3,7.154,3.787,3.069,1.318,1.018,stone,7.645)
  block(m,0,7.607,-1.879,23.535,.627,5.011,sand)
  door(m,0,.031,-3.816,2.222,3.418)
  for(const s of [-1,1]) {
    block(m,s*10.799,.062,-2.04,1.188,7.676,4.171,almond)
    panel(m,s*3.581,.784,.524,.91,2.652,amber)
    panel(m,s*3.581,1.052,.537,.201,2.132,chalk)
    panel(m,s*3.581,2.509,.539,.696,.219,chalk)
  }
  m.pop()
  rooms(m,-15.729,1.964,8.552,25.793,8.272,almond)
  rooms(m,-25.385,11.533,11.082,43.438,6.966,cream)
  rooms(m,15.569,2.376,8.658,24.933,8.551,sand)
  rooms(m,2.229,-15.676,37.351,11.372,8.575,almond)
  for(let i=-2;i<=2;i++){
    light(m,2.629+i*6.13,3.614, -9.939,1.173,2.44,ink)
    dome(m,1.983+i*6.764,8.682,-15.536,3.066,1.558,cream,10,3)
    m.push(-19.811,0,17.132+i*5.437,pi/2)
    if(i===2)door(m,0,.104,.056,1.827,2.742)
    else light(m,0,2.11,.055,1.379,2.53,ink)
    m.pop()
  }
  block(m,-.481,-.63,23.027,38.321,.718,18.728,0xcebb9a)
  block(m,-4.156,-.611,32.493,32.637,4.483,1.429,almond)
}

export function zion(m:M) {
  rooms(m,0,0,17.512,11.38,11.671,cream)
  for(let j=-1;j<=1;j++){
    const x=j*5.171
    light(m,x,6.726,5.725,1.533,3.492,glass,true)
    light(m,x,2.675,5.722,.726,1.519)
    block(m,x-2.467,-.499,5.807,.619,11.878,.672,sand)
    for(const s of [-1,1])dome(m,x,11.729,s*2.779,2.534,.777,almond,10,3)
  }
  m.push(-8.813,0,0,-pi/2)
  door(m,1.578,5.746,.045,1.726,2.421)
  arch(m,1.578,8.176,.234,1.926,1.161,.291,.326,stone)
  for(let i=0;i<22;i++){
    const h=5.747-i*.253
    block(m,1.181-i*.401,.01,1.573, .411,h,2.964,cream)
    block(m,1.181-i*.401,h,2.973,.404,.832,.219,sand)
  }
  block(m,2.494,-.567,1.574,2.348,6.291,2.991,almond)
  m.pop()
  rooms(m,13.992,-5.516,10.487,24.544,8.456,almond)
  rooms(m,1.469,-24.398,35.537,8.44,7.736,sand)
  rooms(m,-14.301,-11.763,7.361,20.522,6.932,almond)
  m.push(-.811,0,-17.729)
  arcade(m,4,4.917,3.217,2.289,.759,1.019,stone,6.184,true)
  block(m,0,6.112,-1.238,20.324,.552,3.744,cream)
  m.pop()
  for(let i=0;i<6;i++) {
    const h=[1.711,2.349,4.262,3.778,1.663,.618][i]
    block(m,25.722,-1,-31.231+i*7.071,2.164,h+1,7.075,sand)
    block(m,17.201,-1,-36.311+i*6.945,1.506,h*1.133,1.537,almond)
  }
}

export function cross(m:M) {
  // The crossing is the registration point. Three apses close the east end.
  // No school floors or bell tower. The low court wings are conjectural.
  rooms(m,-1.46,0,24.059,18.743,10.219,almond)
  drum(m,0,10.342,0,4.914,5.478)
  for(const [x,z] of [[6.833,5.886],[-7.833,5.886],[-7.833,-5.886]]){
    m.cylinder(x,11.341,z,2.989,2.989,2.296,8,cream,pi/8)
    dome(m,x,12.469,z,3.026,2.557,lead,12,4)
  }
  for(let j=-1;j<=1;j++){
    eastEnd(m,10.288,5.893*j,j?2.458:3.631,j?8.273:10.254)
    light(m,j*6.619-1.46,4.798,9.406,1.328,3.121)
  }
  m.push(-13.53,0,0,-pi/2)
  door(m,0,0,0,1.845,2.676)
  block(m,0,2.712,.039,2.258,.345,.231,cream)
  m.pop()
  rooms(m,-25.724,2.753,9.021,48.195,9.458,sand)
  rooms(m,-2.682,-17.452,37.25,10.685,8.187,almond)
  rooms(m,19.371,.349,8.364,45.656,8.167,cream)
  rooms(m,-2.241,21.735,42.492,10.261,7.638,almond)
  for(let j=-3;j<=3;j++)light(m,-1.715+j*5.938,3.559,26.916,1.082,2.214,ink)
  // The east approach and small gate continue the broad arrangement seen
  // much later. The threshold here is south of the central church.
  m.push(23.585,0,20.5,pi/2)
  block(m,0,-.56,.607,2.441,.718,1.478,sand)
  door(m,0,.148,0,1.644,2.014)
  shade(m,0,2.125,.023,1.645,.032,.863,amber,.45,8)
  block(m,0,2.037,.092,1.926,.156,.273,cream)
  for(const s of [-1,1])block(m,s*.968,-.25,.029,.296,2.409,.41,almond)
  arch(m,0,2.153,.231,1.638,.861,.298,.409,stone,0,8)
  for(let j=1;j<=7;j++){
    panel(m,j*5.364,4.571,.015,.496,1.352,ink)
    panel(m,j*5.364,5.924,.026,.843,.187,sand)
  }
  m.pop()
}

export function mary(m:M) {
  // A portal to the underground church. A stepped paving marks the descent.
  rooms(m,0,-4.854,19.743,9.823,6.887,sand)
  block(m,0,-.558,.279,10.226,9.229,2.511,almond)
  shade(m,0,0,1.581,4.058,3.447,2.876,ink)
  for(let j=0;j<4;j++) {
    const w=4.042+j*.744
    arch(m,0,3.492,1.967+j*.255,w,2.867+j*.412,.396,.307,j%2?[chalk]:stone)
    for(const s of [-1,1])shaft(m,s*(w/2+.195),0,1.769+j*.269,.201,3.492,cream)
  }
  for(let i=0;i<6;i++)block(m,0,0,1.872+.386*i,3.847,.135+i*.126,.391,i%2?sand:almond)
  for(const s of [-1,1]){
    block(m,5.053*s,-.326,1.29,1.346,8.965,2.013,cream)
    block(m,6.502*s,-1,7.782,1.038,4.217,14.777,almond)
  }
  for(let i=0;i<7;i++)block(m,0,0,4.242+.472*i,11.974,.789-i*.102,.476,cream)
  block(m,0,8.539,1.237,11.814,.446,2.46,chalk)
}

export function ascent(m:M) {
  // Open octagonal shrine before the seventeenth-century alterations.
  m.cylinder(0,.081,0,4.959,4.962,.45,8,cream,pi/8)
  for(let j=0;j<8;j++) {
    m.push(0,0,0,j*pi/4)
    m.push(0,.268,3.213)
    arcade(m,1,2.672,3.242,1.347,.454,.656,stone,5.082)
    for(const s of [-1,1])shaft(m,s*1.129,0,.414,.116,3.242,cream)
    block(m,0,5.048,0,2.829,.263,.911,cream)
    m.pop()
    if(j!==6){
      const h=[1.117,1.372,3.312,2.774,1.53,1.522,0,2.023][j]
      block(m,0,-.532,16.547,13.762,h+.532,1.534,sand)
      block(m,-6.453,-.533,16.234,2.543,h+1.547,2.471,almond)
    }
    m.pop()
  }
  block(m,-.674,.328,-.789,1.224,.327,.976,amber)
}
