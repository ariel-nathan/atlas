import {E,W,N,band,block,cream,door,flint,jar,pave,plaster,post,roof,room,slot,steps,stone,timber} from './masonry.ts'
import type {Builder} from './masonry.ts'

// Two quite different evidence bases. Here only a literary proportion survives.
// Close the front wall around a recess and continue the porch independently.
function hall(m:Builder){
  const h=14.7,w=10,d=30
  block(m,0,0,-.5,w,h-.24,d-1,plaster)
  for(const sign of [-1,1]){
    block(m,sign*3.38,0,14.5,3.24,5.7,1,plaster)
    band(m,sign*3.38,0,15,3.24,2.35,0,sign+30)
    if(sign<0)band(m,0,0,-15,w,1.57,N,21)
    // Side chambers step down below a band of high windows.
    m.push(sign*6.62,0,-1.46,sign*E)
    block(m,0,0,0,26.85,7.22,3.28,0xc7ad89)
    band(m,0,0,1.64,26.85,1.66,0,sign+80)
    for(let j=0;j<6;j++){
      const x=4.43*(j-2.5)
      block(m,x,1.66,1.69,.36,5.3,.24,cream)
      if(j<5)slot(m,x+2.215,5.24,1.64,.55,.75)
    }
    roof(m,26.85,3.28,7.45,.42,0xbca583)
    m.pop()
    for(let i=0;i<9;i++)slot(m,sign*5,10.53,i*3.17-12.68,.88,1.39,sign*E)
    block(m,sign*4.19,0,17.55,1.62,10.16,5.1,0xd9c5a5)
    band(m,sign*4.19,0,20.1,1.62,2.23,0,sign+90)
    post(m,sign*2.38,0,19.05,.44,9.52,0x80553a)
    for(const y of [.72,8.48,8.72]){
      m.material=0
      m.cylinder(sign*2.38,y,19.05,.475,.475,.158,12,0xb18249)
    }
  }
  block(m,0,5.7,14.5,w,h-5.94,1,plaster)
  m.push(0,0,15)
  door(m,3.52,5.7,.9)
  m.pop()
  for(const side of [-1,1]){
    block(m,side*2.03,.04,15.09,.29,5.99,.32,0x774b32,0,0)
    block(m,side*2.23,.04,15.09,.12,6.3,.23,0xb98a58,0,0)
  }
  block(m,0,6,15.09,4.78,.35,.36,timber,0,0)
  block(m,0,9.47,19.08,9.8,.5,.98,timber,0,0)
  block(m,0,9.99,17.6,10.11,.2,5.23,0xae7550,0,0)
  roof(m,10.2,30,h,.45,0xb49c7d)
  m.push(0,0,17.62)
  roof(m,10.23,5.22,10.47,.43,cream)
  m.pop()
  for(const y of [9.46,12.64,13.97]){
    for(const side of [-1,1])block(m,side*5,y,0,.145,.18,30.13,0xa0805b,0,0)
    block(m,0,y,-15.01,w,.18,.17,0xa0805b,0,0)
    if(y>11)block(m,0,y,15.01,w,.18,.17,0xa0805b,0,0)
  }
  for(const k of [-1,0,1])slot(m,k*2.54,11.34,15,.85,.88)
}

function awning(m:Builder,x:number,y:number,z:number,w:number,d:number,h:number,yaw=0){
  m.push(x,y,z,yaw)
  const n=Math.ceil(w/3.4)
  for(let i=0;i<=n;i++)post(m,(w-.64)*(i/n-.5),0,d/2-.35,.171,h-.45)
  block(m,0,0,-d/2+.21,w,h-.24,.45,0xc6ae91)
  block(m,0,h-.47,d/2-.35,w,.26,.29,timber,0,0)
  roof(m,w,d,h,.14,0xae906b)
  m.pop()
}

// The literary basin, shown after the reported removal of its supports
// in 2 Kings 16. Its lower metal bowl is in contact with a stone pavement.
function basin(m:Builder){
  pave(m,0,0,0,7.26,7.16,91,.94)
  const bands=[
    [1.39,.019],[1.82,.49],[2.19,1.16],[2.36,1.95],[2.35,2.31],
    [2.5,2.45],[2.5,2.53],[2.34,2.53],[2.24,2.41],[2.21,2.19],
    [2.13,1.91]
  ]
  const point=(i:number,[r,y]:number[]):[number,number,number]=>[
    Math.sin(i*N/12)*r,y,Math.cos(i*N/12)*r
  ]
  m.material=0
  for(let i=0;i<24;i++){
    for(let j=1;j<bands.length;j++){
      const a=bands[j-1],b=bands[j]
      m.quad(point(i,a),point(i+1,a),point(i+1,b),point(i,b),
        j===4||j===6||j===7?0xa87a51:j>7?0x655442:0x84705a)
    }
    const angle=i*N/12
    m.sphere(Math.sin(angle)*2.35,2.07,Math.cos(angle)*2.35,.085,.097,.085,0xaf8b5c,5)
  }
  m.material=15
  m.cylinder(0,1.97,0,2.155,2.14,.11,24,0x436561)
}

export function summit(m:Builder){
  block(m,0,-1.6,0,68,1.98,45,0xb9a180)
  // Broken ground and a second smaller court at the west end keep the summit
  // mass modest. No late rectangular platform spans the ridge.
  block(m,-12,-1.62,0,39,2.7,23,0xa58d71)
  for(const side of [-1,1]){
    band(m,-12,.39,side*11.5,39,.69,side<0?N:0,19+side)
    block(m,0,.38,side*22.01,68,2.15,1.05,0xc8b398)
    block(m,0,2.53,side*22.01,68.1,.24,1.18,0xd6c1a0)
    block(m,33.5,.38,side*12.1,1.02,2.17,18.92,0xcab598)
    band(m,34.01,.38,side*12.1,18.92,1.07,E,87+side)
    block(m,33.5,2.55,side*12.1,1.13,.23,18.93,0xd9c7a3)
    block(m,32.55,.38,side*3.3,3.6,3.9,1.54,0xc9ac89)
    block(m,32.55,4.28,side*3.3,3.78,.27,1.66,cream)
    steps(m,-11,.38,side*11.5,5.8,.7,4,.38,side<0?N:0)
  }
  block(m,-33.51,.38,0,1.04,2.5,43,0xcdb396)
  block(m,-33.51,2.88,0,1.13,.19,43,cream)
  block(m,32.6,3.97,0,.77,.29,6.5,timber,0,0)
  steps(m,34.02,0,0,5.12,.38,2,.42,E)
  for(const side of [-1,1])band(m,7.51,.38,side*8.7,5.5,.69,E,89+side)
  steps(m,7.46,.38,0,11.7,.7,4,.48,E)
  m.push(14.64,.38,10.36)
  basin(m)
  m.pop()
  pave(m,20.21,.38,0,20.93,4,45,1.27)
  pave(m,4.2,1.08,0,6.4,9.26,82,.97)
  m.push(-15.96,1.08,0,E)
  hall(m)
  m.pop()
  awning(m,-9.2,.38,-19.15,35.8,4.15,3.81)
  for(let i=0;i<3;i++)room(m,-25.3+i*7.86,.38,18.71,7.67,5.48,3.66,N,stone[i],18+i)
  room(m,23.37,.38,-17.98,13.24,6.59,4.32,0,0xc2a58a,68)
  awning(m,26.82,.38,13.07,13.46,4.28,3.55,W)
  for(let i=0;i<4;i++)jar(m,-21.27+i*.65,.38,15.26,.97+i*.08)
}

// A compound on the Ophel. The varying heights and stepped southern apron
// suggest a public building without assigning an excavated palace or gate.
export function ophel(m:Builder){
  m.push(0,0,0,.136)
  block(m,0,-1.64,0,39.5,2.26,29.2,0xa38c6f)
  band(m,0,-.04,14.6,39.5,.65,0,7)
  block(m,-8.8,.62,-4.15,19.46,.8,17.5,0xba9f7e)
  band(m,-8.8,.62,4.6,19.46,.8,0,2)
  room(m,-10.84,1.42,-6.98,14.59,11.14,6.92,0,0xcdb595,37)
  for(const side of [-1,1]){
    for(let j=0;j<3;j++)slot(m,-10.84+side*7.295,5.45,-10.51+j*3.1,.58,.88,side*E)
    band(m,-10.84+side*7.295,1.42,-6.98,11.14,1.42,side*E,51+side)
    block(m,-10.84+side*6.59,1.42,-.52,1.32,5.64,2.75,stone[2])
    band(m,-10.84+side*6.59,1.42,.855,1.32,3.49,0,25+side)
  }
  for(let i=-2;i<=2;i++)slot(m,-10.84+i*2.48,5.76,-1.41,.65,.95)
  steps(m,-10.84,.62,4.61,8.6,.8,4,.46)
  steps(m,-10.84,0,14.65,5.9,.62,3,.45)
  // The back part of the stair and its flanking masonry form a single apron.
  pave(m,-10.84,.62,10.5,5.25,7.94,22)
  block(m,-16.85,.62,14.02,5.9,2.24,1.1,stone[4])
  block(m,5.75,.62,14.02,27.55,2.24,1.1,stone[4])
  band(m,-16.85,.62,14.57,5.9,2.24,0,12)
  band(m,5.75,.62,14.57,27.55,2.24,0,29)
  for(const side of [-1,1])block(m,side*19.19,.62,0,1.15,2.6,27.09,stone[3])
  block(m,0,.62,-14.07,39.5,3.45,1.09,0xb69a79)
  room(m,4.74,.62,-8.89,12.45,8.6,4.49,0,0xd0b295,38)
  room(m,14.72,.62,-8.92,6.94,8.66,5.97,0,0xba9f7e,73)
  for(let i=0;i<2;i++)room(m,14.99,.62,.01+i*8.57,8.29,6.64,3.92,W,stone[1+i],46+i)
  awning(m,3.48,.62,10.6,13.47,5.3,3.68,N)
  for(let i=0;i<5;i++)jar(m,9.24,.62,-3.55+i*.63,.96+i*.11)
  pave(m,4.9,.62,-2.63,5.75,3.2,70)
  m.pop()
}

// The later court at Tel Moẓa. The earlier altar and standing stones have
// already been sealed by a new floor here. +X in hall coordinates is north.
export function moza(m:Builder){
  block(m,0,-1.3,0,35.8,1.6,18.94,0xb09b7e)
  block(m,8.12,.3,.34,17.88,.095,14.47,plaster)
  block(m,-7.21,.3,0,18.65,.82,13.36,flint[4])
  band(m,2.115,.3,0,13.36,.82,E,79)
  steps(m,2.12,.395,0,5.88,.725,4,.371,E)
  m.push(-7.51,1.12,0,E)
  // The two-metre northern wall stands against the rise of the hill.
  block(m,4.63,0,-.29,1.92,5.8,17.42,0xbfa487)
  block(m,-4.17,0,-.29,1.01,5.8,17.42,0xcdba98)
  block(m,0,0,-8.43,7.36,5.86,1.14,0xbba287)
  block(m,0,0,-5.19,7.35,.2,5.37,0xc7b398)
  block(m,0,0,.9,7.35,.041,6.8,0xd9c9ad)
  for(const s of [-1,1]){
    block(m,s*2.238,0,4.86,2.875,5.86,1.16,0xd1ba98)
    block(m,s*4.08,0,8.16,1.47,5.95,1.67,0xc6af8b)
    band(m,s*4.08,0,8.995,1.47,5.81,0,22+s)
    post(m,s*1.95,0,7.8,.235,5.59)
    for(let i=0;i<3;i++)slot(m,s>0?5.59:-4.675,4.34,-6.8+i*4.66,.56,.63,s*E)
  }
  block(m,0,2.91,4.86,1.61,2.95,1.16,0xd1ba98)
  m.push(0,0,5.44)
  door(m,1.6,2.91,.68)
  m.pop()
  block(m,0,5.54,7.8,9.44,.28,.53,timber,0,0)
  m.push(.47,0,0)
  roof(m,10.31,18,6.08,.32,0xb6a07e)
  m.pop()
  pave(m,0,0,7.18,6.36,3.47,38,.67)
  m.pop()
  // Narrow northwestern room and a southern court wall with an attached range.
  room(m,-12.51,.3,-7.63,6.81,2.91,3.91,N,stone[3],42)
  block(m,9.65,.3,-7.05,16.3,1.66,.8,stone[0])
  band(m,9.65,.395,-6.65,16.3,1.56,0,21)
  block(m,9.72,.3,7.5,16.19,2.57,.92,stone[3])
  block(m,8.5,-1.42,10.7,18.89,1.72,6.2,flint[3])
  room(m,4.2,.3,10.52,8.1,5.94,3.42,N,0xbfa07c,35)
  room(m,12.54,.3,10.52,8.1,5.94,3.26,N,0xd0b996,3)
  for(const s of [-1,1]){
    block(m,17.31,.3,s*4.5+.1,.85,1.31,5.59,stone[1])
    steps(m,17.9,0,s*.62,1.23,.3,2,.35,E)
  }
  block(m,12.93,.395,-4.74,.58,.82,3.91,stone[2])
  block(m,15.05,.395,-2.99,4.45,.82,.63,stone[2])
  for(const [x,z] of [[5.4,-5.14],[7.8,-5.46],[8.18,4.94]]){
    m.material=14
    m.cylinder(x,.54,z,.72,.78,.32,10,0xb59b76)
    m.material=0
    m.cylinder(x,.712,z,.52,.52,.036,10,0x62533e)
  }
  for(let i=0;i<3;i++)jar(m,11.79,.395,5.66-i*.65,1.08)
}
