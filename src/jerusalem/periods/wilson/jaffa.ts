import {
  type M, pi, stone, cream, ash, sand, shade, timber, umber,
  bay, block, faces, merlons, panel, recess, ring
} from './masonry.ts'

/** One face of the gatehouse, around its open centre. The lower part of
 * the outside portal is square under a dressed pointed relieving arch. */
function portal(m:M,w:number,shift:number,outer:boolean) {
  const span=outer?4.05:4.65, spring=3.43, rise=outer?2.37:2.71, depth=1.92
  for(const side of [-1,1]){
    const width=(w-span)*.5-side*shift
    block(m,shift+side*(span+width)*.5,-2,-depth/2,width,8.65,depth,stone)
  }
  m.push(shift,0,0)
  m.push(0,0,-depth/2)
  bay(m,span,spring,rise,6.65,depth,stone,.48,16)
  m.pop()
  for(const sign of [-1,1]) {
    const x=sign*(span/2+.15)
    block(m,x,-.65,.046,.32,4.08,.19,cream)
    block(m,x,.03,.09,.54,.49,.36,sand)
    m.box(x,3.39,.089,.45,.135,.32,cream)
  }
  ring(m,0,spring,.092,span,rise,.34,cream,sand,.48,18)
  ring(m,0,spring,.11,span+.68,rise+.34,.105,umber,umber,.48,18)
  if(outer) {
    // Pierotti II, pl. V. A recessed lintel below the pointed surround.
    m.push(0,0,-.58)
    for(const sign of [-1,1]) {
      block(m,sign*1.79,-1.05,0,.49,4.45,.5,sand)
      block(m,sign*1.6,3.03,0,.42,.34,.5,cream)
    }
    block(m,0,3.32,0,4.05,.56,.52,cream)
    recess(m,0,3.86,.11,4.05,2.08,sand,.48,1.94,16)
    ring(m,0,3.89,.145,3.75,1.47,.17,umber,cream,.45,18)
    panel(m,0,4.05,.18,1.93,.68,stone)
    m.pop()
    m.box(0,7.74,.18,2.08,1.14,.41,sand)
    panel(m,0,7.41,.395,1.64,.72,ash)
    for(const x of [-.84,0,.84]){
      block(m,x,7,.19,.26,.31,.28,umber)
      block(m,x,6.79,.11,.2,.22,.19,ash)
    }
    m.box(0,8.36,.23,2.27,.15,.57,cream)
    for(const side of [-1,1]){
      m.push(side*2.37,4.8,.04)
      m.box(0,0,0,.5,.51,.09,ash,0,0,pi/4)
      m.box(0,0,.05,.31,.32,.1,cream,0,0,pi/4)
      m.pop()
    }
  }
  m.pop()
}

/** Bab al-Khalil in 1865. The model includes the turn, excludes the
 * detached exterior arcade and has neither clock nor neighbouring breach.
 * World centre (-322.8, 39.9), northwest entrance, northeast exit. */
export function jaffaGate(m:M) {
  m.push(0,0,0,pi/4)
  m.push(0,0,-5.05,pi)
  portal(m,12.6,.72,true)
  m.pop()
  m.push(6.3,0,.96,pi/2)
  portal(m,8.18,.96,false)
  m.pop()

  block(m,-5.09,-2,.96,2.42,8.65,8.18,sand)
  block(m,.25,-2,3.91,8.26,8.65,2.28,stone)
  block(m,0,6.65,0,12.6,4.34,10.1,stone)
  m.box(0,10.99,0,12.72,.16,10.22,cream)
  // A deep turn, with open timber leaves flat against the inside jambs.
  for(const side of [-1,1]){
    m.box(-.72+side*1.6,1.57,-2.95,.13,3.15,1.44,timber)
    for(const y of [.39,1.56,2.73])m.box(-.72+side*1.52,y,-2.95,.08,.116,1.38,shade)
  }
  m.push(0,0,2.756,pi)
  for(const x of [-2.2,1.6]) {
    recess(m,x,.27,.021,1.65,3.27,ash)
    recess(m,x,.37,.037,1.31,2.91,umber)
    block(m,x,.03,.36,2.05,.44,.74,sand)
  }
  m.pop()
  // Leave a flat, low parapet, with larger gaps between its courses.
  faces(m,12.6,10.1,(_,w)=>{
    block(m,0,11.06,-.32,w,.49,.65,sand)
    for(let i=0;i<5;i++){
      const x=w*((i+.5)/5-.5)
      block(m,x,11.54,-.32,w*.151,.39,.65,stone)
      m.box(x,11.965,-.32,w*.16,.085,.72,cream)
    }
    for(const side of [-1,1]){
      for(let i=0;i<8;i++) {
        const bw=i%2?.75:1.09
        block(m,side*(w-bw)/2,6.65+i*.514,.024,bw,.487,.093,i%3?stone:cream)
      }
    }
  })
  m.pop()
}

/** Exterior arcade visible at left in Pierotti V, before later construction. */
export function customsArcade(m:M) {
  m.push(-23.4,0,-24.9,-.72)
  block(m,0,-3,-.92,15,7.48,4.13,sand)
  for(let i=-1;i<=1;i++) {
    m.push(i*4.47,0,4.18)
    bay(m,3.59,1.83,1.99,4.45,1.21,stone,.29)
    ring(m,0,1.83,.644,3.59,1.99,.25,cream,sand)
    recess(m,0,.05,-3.01,1.33,2.74,shade)
    m.pop()
  }
  for(const x of [-6.705,-2.235,2.235,6.705])block(m,x,-3,4.18,.88,7.45,1.21,stone)
  for(const side of [-1,1])block(m,7.04*side,-3,2.39,.92,7.45,2.58,stone)
  m.box(0,4.5,.89,15.3,.31,8.02,cream)
  m.pop()
}

/** Aerial massing around the surviving north-east tower. Public exterior
 * tones and silhouette from Wilson pl. III and photos 19, 20a, 21a. */
export function citadel(m:M) {
  // Local coordinates follow the Wilson plan in world metres.
  m.push(282,0,-97)
  m.push(-246,0,66,.37)
  block(m,0,-5.5,0,22,13.62,18.06,ash)
  m.box(0,8.17,0,22.42,.3,18.52,cream)
  block(m,0,8.29,0,21.42,9.24,17.68,stone)
  faces(m,22,18.06,(_,w)=>{
    for(let i=0;i<7;i++){
      const n=i%2?8:9
      for(let j=0;j<n;j++) {
        const x=((j+.5)/n-.5)*w
        panel(m,x,i*1.1+.44,.055,w/n-.15,.996,(i+j)%4?0xc0ac8e:0xb2a086)
      }
    }
    for(const x of [-w*.34,-w*.15,w*.17,w*.35])recess(m,x,14.12,-.152,.44,.81,shade,.27,.22)
  })
  merlons(m,21.42,17.68,17.51,3.01,.69)
  m.pop()
  // The upper and lower roofs follow a crooked court. Omit interiors.
  for(const [x,z,w,d,a,h] of [
    [-277,51,51,8.7,.346,9.3],[-307,64,21,12,-.61,10.54],[-252,49,6,19,.37,8.84],
    [-303,94,7.2,48,.12,10.95],[-316,136,10,28,.06,10.43],
    [-310,145,21,9,-.12,10.6],[-289,133,30,8,-.14,8.5],[-302,136,6,12,.11,8.71],
    [-305,150,10,8,.06,8.9],[-271,140,10,10,.14,10.42],
    [-270,112,8,39,.129,11.7],[-260,106,13,12,-.058,14.25],
    [-257,85,12,23,.38,9.6],[-242,105,20,3,-.05,4.57],
    [-236,91,4,30,.03,5.82],[-246,98,11,8,.12,7.23]
  ]){
    m.push(x,0,z,a)
    block(m,0,-6.2,0,w,h+6.2,d,sand)
    m.box(0,h+.08,0,w+.16,.18,d+.16,cream)
    const big=w>17||d>20
    if(big||h>12)merlons(m,w,d,h+.14,2.9,.66)
    faces(m,w,d,(_,span)=>{
      for(let i=3;i<span-1;i+=5.07)panel(m,i-span/2,h*.57,.025,.53,.97,shade)
    })
    m.pop()
  }
  m.push(-233,0,84,pi/2)
  block(m,0,-6,-2,8.2,14.18,4,sand)
  merlons(m,8.03,3.81,8.17,1.64)
  recess(m,0,-.14,.04,4.8,6.94,shade,.4,2.84)
  ring(m,0,3.96,.08,4.8,2.84,.34,cream,stone)
  block(m,0,-4.42,7,4,4.45,14,ash)
  for(const sign of [-1,1])block(m,sign*1.92,0,7,.31,.67,14,stone)
  block(m,0,8.08,-2,8.28,.24,4.22,cream)
  m.pop()
  // Elevated terrace and tall cylindrical minaret on the southwest skyline.
  block(m,-311,-6.8,106,19,12.22,81,ash,.145)
  m.push(-303,0,153)
  block(m,0,-5,0,7.82,17.4,7.63,stone,-.1)
  merlons(m,7.8,7.6,12.38,2.04)
  for(const y of [12.9,13.44,19,22.5,26])m.cylinder(0,y,0,1.89,1.94,.22,16,cream)
  m.cylinder(0,14.08,0,1.78,2.48,3.44,16,sand)
  m.cylinder(0,20.97,0,1.78,1.78,10.56,16,stone)
  m.cylinder(0,26.61,0,2.08,1.79,1.06,16,sand)
  m.cylinder(0,27.39,0,2.06,2.06,.49,16,cream)
  m.cylinder(0,28.57,0,1.02,1.08,2.28,12,stone)
  m.cylinder(0,30.44,0,.21,1.06,1.72,12,ash)
  m.cylinder(0,31.53,0,.035,.082,.63,6,umber)
  m.pop()
  m.pop()
}
