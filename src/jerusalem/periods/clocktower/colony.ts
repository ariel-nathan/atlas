import type {M} from './stone.ts'
import {arcade,ashlar,at,body,bone,brass,buff,cedar,dome,ebony,facades,
  glass,hip,honey,iron,lime,pi,red,sides,stone,tile,windowBay} from './stone.ts'

// Three surviving buildings on the wedge between the Rephaim and Bethlehem roads.
// The hall's long axis runs NE–SW. The larger school faces the Rephaim street.
function school(m:M,x:number,z:number,w:number,d:number,yaw:number,n:number){
  m.push(x,0,z,yaw)
  body(m,0,0,8.41,w,d,buff)
  stone(m,0,0,-1,.97,w+.38,d+.38,ashlar)
  m.box(0,4.51,0,w+.27,.19,d+.27,bone)
  facades(m,w,d,(width,i)=>{
    const bays=i%2?3:n
    for(let k=0;k<bays;k++){
      const u=(k-(bays-1)/2)*width/bays
      const door=k===(bays-1)/2&&i===2
      windowBay(m,u,door?.61:1.58,.03,door?1.79:1.29,door?2.34:1.61,.53,.17,door?cedar:glass)
      if(door)for(let j=0;j<4;j++)stone(m,u,.26+j*.31,-.56,.62-.15*j,2.47,.35,lime)
      windowBay(m,u,5.01,.03,1.32,1.93,.48,.17,glass)
      for(const s of sides){
        m.box(u+s*.947,6.02,.103,.447,2.02,.103,0x53605b)
        if(!door)m.box(u+s*.946,2.39,.103,.447,1.72,.103,0x53605b)
      }
    }
  })
  hip(m,0,0,8.53,w+.73,d+.74,d*.235,tile,.96)
  for(const s of sides)stone(m,s*w*.32,.33,9.31,12.04,.67,.76,honey)
  m.pop()
}

function assembly(m:M){
  m.push(0,0,0,-.686)
  body(m,0,0,7.71,13.28,22.76,honey)
  stone(m,0,0,-1,.66,13.69,23.17,ashlar)
  const ridge=11.58
  for(const s of sides){
    m.push(6.68*s,0,0,s*pi/2)
    for(const i of [-2,-1,0,1,2]){
      const x=i*4.31
      windowBay(m,x,1.76,0,1.81,3.11,.97,.28,glass)
      m.box(x,3.29,.078,.081,3.16,.084,cedar)
      m.box(x,4.85,.083,1.87,.064,.09,lime)
      m.box(x,1.61,.142,2.47,.26,.48,bone)
    }
    for(const x of [-10.96,10.96])stone(m,x,0,.62,7.73,.81,.53,lime)
    m.pop()
    m.push(0,0,11.4*s,s>0?0:pi)
    m.tri([-6.64,7.64,0],[6.64,7.64,0],[0,ridge,0],honey)
    for(const side of sides){
      windowBay(m,side*4.27,1.79,.016,1.49,3.05,.83,.21,glass)
      m.beam([0,ridge,.11],[side*6.71,7.64,.11],.21,bone)
    }
    m.cylinder(0,8.98,.031,.798,.798,.25,16,lime,0,pi/2)
    m.cylinder(0,8.98,.21,.624,.624,.151,16,glass,0,pi/2)
    for(const d of [-1,0,1])m.box(0,8.98,.31,.056,1.24,.06,buff,0,0,d*pi/3)
    if(s===-1){
      // Projecting gable and a modest open bell frame on the ridge.
      body(m,0,.35,4.83,4.65,1.02,bone)
      m.tri([-2.31,4.79,.894],[2.31,4.79,.894],[0,6.29,.894],lime)
      for(const d of sides)m.beam([0,6.37,.44],[d*2.68,4.71,.44],.217,red,1.18)
      for(let i=0;i<3;i++)windowBay(m,0,.64,.9+i*.088,3.27-.36*i,2.47,1.56-i*.18,.178,i===2?cedar:buff)
      m.box(0,2.01,1.13,.052,2.73,.06,iron)
      for(let j=0;j<4;j++)stone(m,0,1.23+j*.368,-.96,.66-.168*j,3.82,.391,bone)
      for(const d of sides)stone(m,d*1.84,.92,.59,4.62,.39,.42,lime)
    }else windowBay(m,0,1.8,.03,1.81,3.09,.92,.23,glass)
    m.pop()
    m.box(s*3.419,9.6,0,8.02,.255,23.84,red,0,0,-s*.536)
  }
  m.box(0,11.681,0,.31,.28,23.99,tile)
  m.push(0,0,-9.23)
  m.box(0,11.57,0,2.19,.52,2.19,cedar)
  for(const a of sides)for(const b of sides)m.box(a*.77,12.61,b*.77,.183,2.48,.183,cedar)
  m.box(0,13.74,0,2.12,.26,2.12,cedar)
  m.cylinder(0,12.82,0,.229,.522,.82,10,brass)
  m.cylinder(0,12.42,0,.531,.59,.16,10,brass)
  hip(m,0,0,13.89,2.74,2.74,1.96,0x596469,0)
  m.cylinder(0,16.06,0,.013,.039,.63,7,iron)
  m.pop().pop()
  school(m,-21.8,24.5,20.28,13.47,-.686,5)
  school(m,6.3,18.4,15.52,10.64,.059,3)
  m.push(22,0,9,.136)
  stone(m,0,0,-1.41,1.19,.71,55.11,buff)
  m.box(0,1.26,0,.91,.19,55.24,lime)
  for(let i=-3;i<=3;i++)stone(m,0,i*8.94,-1.07,1.61,.99,.96,honey)
  m.pop()
}

/** Khan at Ra’s ed-Dabbus. Schick draws a long western arm, a small east
 * return and a court open to the north. The 1865 sheet already shows the bend. */
function khan(m:M){
  m.push(-17.85,0,-6,.054)
  body(m,0,0,5.24,9.32,48.37,buff,-4.2)
  m.push(4.91,0,-2,pi/2)
  arcade(m,7,5.48,-1.77,2.31,4.85,1.96,1.06,1.66,true,honey)
  for(let i=-3;i<=3;i++){
    const x=i*5.48
    windowBay(m,x,-.14,-.18,1.44,2.05,.86,.25,i===-1?ebony:cedar,true)
    if(i%2)dome(m,x, -5,5.31,2.69,.81,buff,8)
  }
  m.pop()
  m.push(-4.72,0,0,-pi/2)
  for(let i=-4;i<=4;i++){
    const x=i*5.26
    if(i===1)windowBay(m,x,-.11,.01,2.39,2.24,1.38,.33,ebony,true)
    else windowBay(m,x,2.79,.013,.93,.91,.44,.13,glass)
  }
  m.pop().pop()
  m.push(-10,0,19.26,.07)
  body(m,0,0,5.97,20.71,12.75,honey,-4.42)
  body(m,-2.91,8.36,5.4,10.22,4.39,buff)
  m.push(0,0,-6.76,pi)
  arcade(m,3,5.41,-1.87,2.38,5.18,2.08,1.17,1.47,true,buff)
  m.pop()
  for(const i of [-1,0,1])dome(m,i*5.62,0,6.06,2.79,1.05,ashlar,10)
  m.pop()
  m.push(5.02,0,12.21,-.803)
  body(m,0,0,5.57,10.44,25.81,buff,-4.73)
  m.push(5.29,0,0,pi/2)
  for(let j=-2;j<=2;j++)windowBay(m,j*4.84,2.32,0,1.08,1.31,.69,.18,glass,true)
  m.pop().pop()
  m.push(5.94,0,-3,-.36)
  body(m,0,0,5.33,16,6.68,honey)
  for(const x of [-5,0,5])windowBay(m,x,.11,3.38,1.57,2.31,.96,.28,cedar,true)
  m.pop()
  // A low parapet around the empty courtyard, punctuated at the northern mouth.
  stone(m,-8.94,-26.47,-3.52,1.52,6.01,1.03,ashlar)
  stone(m,-6.18,-26.47,-3.52,2.33,1.23,1.27,buff)
  for(const i of [-1,0,1])windowBay(m,i*2.29-17.79,1.59,-30.12,1.04,1.79,.59,.21,glass)
}

export const colony=[
  at('khan','Khan by the station',-585,950,19,96,2.84,
    'A roadside courtyard and long western range were already here in 1865. Their irregular footprint follows the surveys. The vaults and doorways are estimates.',khan),
  at('assembly','German Colony meeting house',-706.1,1101.2,14,71,2.41,
    'A tiled hall with a bell over its gable dates to 1882. Beside it two school buildings occupy the fork between the old roads.',assembly)
]

/** A street house, short service range and smaller front dwelling.
 * The arrangement comes from the early survey, the facade rhythm is inferred. */
function houses(m:M){
  m.push(0,0,0,-.684)
  body(m,0,0,8.39,17.1,14.43,honey,-4.11)
  m.box(0,4.48,0,17.41,.22,14.61,bone)
  hip(m,0,0,8.55,17.93,15.13,3.89,tile,.948)
  stone(m,-5.23,-1.48,10.57,13.41,.77,.71,buff)
  stone(m,5.77,1.02,10.57,13.1,.69,.71,buff)
  for(const s of sides){
    m.push(0,0,7.246*s,s<0?pi:0)
    for(let i=-2;i<=2;i++){
      const x=i*3.164
      windowBay(m,x,i?1.4:.47,0,i?1.26:1.71,i?1.81:2.44,.72,.197,i?glass:cedar)
      windowBay(m,x,5.36,0,1.33,1.79,.57,.18,glass)
      for(const j of sides)m.box(x+j*1.02,6.27,.122,.42,1.97,.15,0x4d645b)
    }
    m.box(0,4.17,.17,2.39,.42,.28,lime)
    for(let j=0;j<4;j++)stone(m,0,.19+.337*j,-1.49,.48-.14*j,2.49,.37,bone)
    m.pop()
    m.push(8.584*s,0,0,s*pi/2)
    for(const x of [-4.89,0,4.89]){
      windowBay(m,x,1.57,.012,1.29,1.89,.65,.21,glass)
      windowBay(m,x,5.25,.012,1.29,1.89,.65,.21,glass)
    }
    m.pop()
  }
  m.pop()
  m.push(-27,0,-20,.829)
  body(m,0,0,4.62,23.12,4.71,buff)
  hip(m,0,0,4.77,24.08,5.47,1.64,red,.98)
  for(const i of [-2,-1,0,1,2])windowBay(m,i*4.37,.18,2.41,1.61,2.07,.69,.21,cedar)
  m.pop()
  m.push(13,0,29,-.692)
  body(m,0,0,4.65,12.1,13.31,lime)
  hip(m,0,0,4.83,13.04,14.16,3.15,red,.94)
  for(const s of sides){
    m.push(0,0,s*6.71,s<0?pi:0)
    for(const i of [-1,0,1])windowBay(m,i*3.49,i?.95:.17,0,1.41,i?1.78:2.38,.89,.19,i?glass:cedar)
    m.pop()
  }
  m.pop()
}

colony.push(at('houses','Houses along the Rephaim road',-805,1093,13,68,.63,
  'Detached stone houses with red roofs stand in enclosed gardens. The street pattern and spacing come from the survey. These façades are illustrative.',houses))
