import {
  type Mesh, pi,ashlar,buff,chalk,lime,marl,sand,darkTile,capTile,shade,bronze,cedar,
  arc,block,face,light,opening,walk,
} from './stone.ts'

/** Low inherited doorway and adjacent civic facades. South faces into the town. */
function gate(m:Mesh,span:number,depth:number,wing:number) {
  const x=span/2, end=x+wing, spring=4.47, over=spring+x+.28
  opening(m,span,spring,depth,ashlar,12)
  for (const s of [-1,1]) {
    block(m,s*(x+wing/2),0,wing,depth,-1.47,over,buff)
    block(m,s*(x+wing/2),0,wing+.18,depth+.48,-1.52,.55,marl)
    block(m,s*(x+wing/2),0,wing+.19,depth+.35,spring-.36,spring+.04,chalk)
  }
  block(m,0,0,end*2,depth,over,over+1.61,ashlar)
  block(m,0,0,end*2+.36,depth+.49,over+1.61,over+1.93,chalk)
  block(m,0,0,end*2+.17,depth+.23,over+1.93,over+2.19,sand)
  for (const yaw of [0,pi]) {
    m.push(0,0,0,yaw).push(0,0,depth/2)
    m.push(0,spring,.076)
    arc(m,0,x,.66,chalk,lime,13)
    arc(m,.022,x+.66,.14,marl,marl,13)
    m.pop()
    for (const s of [-1,1]) {
      for (let i=0; i<6; i++) {
        const c=s*(x+.36)
        block(m,c,.16,.71,.49,i*.68,(i+1)*.68-.03,i%2===0?buff:lime)
      }
      const c=s*(x+wing*.52)
      light(m,c,1.24,.036,2.01,2.34,ashlar)
      light(m,c,1.41,.065,1.68,2.01,marl)
      m.box(c,1.26,.128,2.21,.19,.38,chalk)
      m.box(c,over+.03,.11,wing-.9,.18,.35,marl)
    }
    m.box(0,over+.98,.11,2.54,.89,.27,buff)
    m.box(0,over+.97,.23,2.19,.6,.14,0xcbb48e)
    m.pop().pop()
  }
}

function portico(m:Mesh,n:number,span:number) {
  walk(m,span,4.5,n,4.24,darkTile)
  for (let i=0; i<n; i++) {
    const x=span*((i+.5)/n-.5)
    if (i%3===1) {
      face(m,x,.14,-4.03,2.51,3.04,shade)
      face(m,x,.14,-4.01,2.24,2.86,cedar)
      m.box(x,3.26,-4.01,2.97,.22,.45,ashlar)
    } else {
      light(m,x,.17,-4.03,2.84,3.29,marl)
      light(m,x,.21,-3.99,2.49,3.07,shade)
      block(m,x,-3.72,2.44,.88,.17,1.04,sand)
      block(m,x,-3.72,2.61,.94,1.04,1.17,chalk)
    }
  }
  m.box(0,4.41,.34,span+.7,.14,.17,capTile)
}

export function dawud(m:Mesh) {
  m.material=14
  m.push(0,0,0,pi/2)
  gate(m,6.76,6.04,8.1)
  m.pop()
  // Retained fragments of the older paved east–west stoa.
  for (const s of [-1,1]) {
    m.push(s===1 ? 28.5 : 22.57,0,s*6.91,s===1 ? pi : 0)
    portico(m,s===1 ? 11 : 8,s===1 ? 46 : 33)
    m.pop()
  }
  for (let i=0; i<4; i++) {
    m.box(2.95+i*1.25,.043,0,1.23,.087,10.2,i%2===1?0xc4ad8f:sand)
  }
}

export function columnPlaza(m:Mesh) {
  m.material=14
  m.push(0,0,-21)
  gate(m,7.13,6.38,9.56)
  m.pop()
  for (const s of [-1,1]) {
    block(m,s*15.1,-21,9.47,9.17,-1.3,12.1,ashlar)
    block(m,s*15.1,-21,9.91,9.6,12.1,12.47,chalk)
    block(m,s*15.1,-21,9.68,9.35,12.47,13.28,buff)
    for (const side of [-1,1]) {
      m.push(s*15.1,0,-21+side*4.61,side<0?pi:0)
      for (const x of [-2,0,2]) light(m,x,8.58,.056,1.05,2.2,marl)
      m.pop()
    }
    m.push(s*19.9,0,-4,-s*pi/2)
    portico(m,5,21)
    m.pop()
  }
  block(m,0,0,4.78,4.78,-.58,.31,buff)
  block(m,0,0,3.68,3.68,.28,.81,chalk)
  block(m,0,0,2.43,2.43,.8,2.03,ashlar)
  m.cylinder(0,2.27,0,1.09,1.38,.56,12,chalk)
  m.cylinder(0,7.36,0,.69,.9,9.72,12,0xb37559)
  m.cylinder(0,12.6,0,1.11,.7,.8,12,lime)
  m.box(0,13.16,0,2.44,.39,2.44,buff)
  m.cylinder(0,13.53,0,.61,.86,.44,8,bronze)
}

/** The paved strip is provided by the shared street surface. */
export function cardo(m:Mesh) {
  m.material=14
  for (const s of [-1,1]) {
    m.push(s*6.07,0,s*3,-s*pi/2)
    portico(m,s===1?17:15,s===1?73.1:64.5)
    m.pop()
  }
}
