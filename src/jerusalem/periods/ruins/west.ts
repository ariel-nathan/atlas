import type {MeshBuilder} from '../../../mesh.ts'
import {ash,earth,flake,ground,heap,lime,plaster,rampart,rock,sequence,tone,tufts,wall} from './masonry.ts'

export function tower(m:MeshBuilder){
  // The 12 by 8 m exposure in Area W ends well before a complete gate.
  // The turn is integrated once, without a second mass at the junction.
  rampart(m,-6,-2,6,-2,4,[3.15,4.6,5.88,6.55,7.11,6.34],.67,1.52)
  rampart(m,4,0,4,4,4,[6.33,5.93,4.76],.67,1.34)
  ground(m,.31,-6.02,18.24,3.98,.078,0xa17e5a)
  heap(m,-3.77,-4.56,4.31,2.17,.56,33,52,.08,ash,0x937253)
  heap(m,4.87,-4.59,4.42,2.06,1.12,27,39,.08,ash,rock)
  heap(m,4.23,4.48,4.36,3.97,2.05,39,140)
  heap(m,-6.97,-1.49,3.46,3.06,1.29,29,7)
  for(let i=0;i<4;i++)m.box(7.48+i*.79,.43,-1.57+.6*i,1.78,.89,1.03,lime,.51*i,.11,-.09)
  wall(m,-4.71,.96,-4.71,5.24,.83,[1.4,1.18,.36])
  wall(m,-4.29,4.82,-.93,4.82,.84,[.57,.92])
  tufts(m,-.19,5.91,5.9,2.11,12,49)
  tufts(m,-9.78,-2.89,1.4,7.41,10,53)
}

export function broad(m:MeshBuilder){
  // The end points include c. 65 m of alignment. Two sections have
  // largely disappeared. The surviving line retains the old dogleg.
  rampart(m,-26,16.5,-6,16.5,7,[.47,1.65,2.08,1.2,1.68,1.35],.52,1.38)
  m.push(-6,0,16.5,Math.atan2(33.54,30))
  rampart(m,0,0,12.3,0,7,[1.27,2.03,2.79,.96],.59,1.53)
  rampart(m,16.76,0,29.1,0,7,[.27,1.25,2.05,1.56,.5],.57,1.37)
  rampart(m,31.92,0,45,0,7,[.42,1.1,1.93,2.94,2.06],.59,1.54)
  heap(m,14.14,0,4.35,5.41,1.11,54,63)
  heap(m,30.48,1.23,4.47,5.31,.84,43,82)
  heap(m,40.58,3.81,4.12,3.34,1.23,21,57)
  heap(m,7.22,-3.69,4.42,3.72,1.38,33,11)
  tufts(m,22.27,-5.47,25.4,3.62,35,31)
  tufts(m,19.24,5.98,30.2,2.6,24,49)
  m.pop()
  heap(m,-5.43,18.53,4.42,3.44,1.4,27,88)
  heap(m,-18.01,13.12,5.91,2.65,1.23,22,79)
  // Truncated earlier rooms north of the turn.
  for(const x of [-20.2,-15.59,-9.51,-4.23])
    wall(m,x,-3.81,x,11.8,.64,[.69,.88,.21,.54,.36],rock,.36,.91)
  wall(m,-20.5,-4.12,-3.92,-4.12,.62,[1.16,.48,.2,.41,.9],rock,.42,1)
  wall(m,-20.5,2.21,-9.51,2.21,.64,[.31,.67,.21],rock,.37,.9)
  heap(m,-13.87,5.17,3.68,5.31,1.14,18,72,0,earth,rock)
  tufts(m,-7.82,3.74,5.56,9.85,18,54)
}

/** A deep collapse in one room, a largely empty chalk floor in another. */
export function plaza(m:MeshBuilder){
  m.push(0,0,0,.14)
  ground(m,0,0,13,15,.17,0xc2ad88)
  ground(m,-7.72,-1.67,2.42,18.04,.84,0x9c8262)
  ground(m,-9.75,-2.12,1.64,16.69,2.19,rock)
  ground(m,-2.7,-8.31,9.63,1.57,1.59,rock)
  wall(m,-6.05,-7.5,-6.05,7.5,.9,[5.04,4.89,3.79,3.19,2.36],rock,.49,1.1)
  wall(m,6.05,-7.5,6.05,7.5,.9,[3.52,2.46,1.49,1.63,1.38],rock,.48,.99)
  wall(m,-5.6,-7.04,5.6,-7.04,.92,[4.93,4.65,3.73,3.27],rock,.48,1.23)
  for(const x of [-1.97,2.01]){
    wall(m,x,-6.57,x,-3.91,.72,[3.24,2.28],rock,.43,.85)
    wall(m,x,-2.91,x,6.63,.72,[2.71,1.41,2.27,.63],rock,.45,.92)
  }
  for(let i=0;i<3;i++){
    const x=-5.6+3.95*i
    wall(m,x,-3.51,x+2.59,-3.51,.79,[2.95-i*.37,2.18-i*.22],lime,.45,.89)
    wall(m,x,7.06,x+2.55,7.06,.88,[1.82-i*.31,1.42-i*.28],rock,.44,.93)
  }
  // A patched western wall, an exposed threshold, and a tumble in Room 2.
  wall(m,-5.49,.65,-5.49,3.35,.33,[1.13,1.56,1.13],lime,.34,.58)
  ground(m,-2.51,-3.52,1.04,.85,.29,plaster)
  heap(m,.08,-5.24,1.84,1.61,1.27,27,69,.17,earth,rock)
  heap(m,.06,1.22,2,4.41,1.24,26,49,.18,earth,lime)
  heap(m,-4.34,-.82,1.44,2.31,.65,8,26,.17,earth,rock)
  heap(m,3.92,5.01,1.78,2.92,.82,11,5,.17)
  heap(m,6.21,-5.43,3.28,3.28,1.18,22,71)
  tufts(m,7.27,1.61,1.31,5.67,13,2)
  m.pop()
}

export function west(m:MeshBuilder){
  // West face with three worn projections. Long axis north–south.
  rampart(m,-1.83,-7.5,-1.83,7.5,2.82,[1.6,2.84,2.94,1.76,2.41,.95],.55,1.26)
  for(const z of [-5.8,-.44,5.42])
    wall(m,-4.64,z,-3.25,z,1.93,[1.64,2.29],rock,.49,.9)
  heap(m,-4.12,5.94,3.18,3.96,1.51,24,42)
  heap(m,-4.74,-3.1,2.9,2.93,.79,20,21)
  heap(m,-1.85,-7.53,3.24,2.38,.98,19,62)
  wall(m,1.73,-6.37,1.73,5.13,.73,[1.35,1.51,.59,1.15],rock)
  wall(m,2.09,-6,10.8,-6,.74,[1.47,1.04,.32],rock)
  wall(m,2.09,-.95,6.68,-.95,.74,[1.14,.62],rock)
  wall(m,2.09,4.75,8.83,4.75,.76,[.74,1.41,.33],rock)
  ground(m,4.23,1.99,4.24,4.94,.18,0xb99f7a)
  heap(m,8.66,-.44,3.54,5.29,1.13,21,5)
  tufts(m,4.91,-3.84,4.3,2.68,17,14)
  tufts(m,-6.22,1.04,3.59,1.91,12,29)
}

export function quarry(m:MeshBuilder){
  m.push(0,0,0,.58)
  const random=sequence(22)
  // Broad rock shelves with split faces and interrupted extraction slots.
  for(let i=0;i<8;i++){
    const x=-8.75+i*2.5
    const n=[2,3,2,1,2,2,3,3][i]
    for(let j=0;j<n;j++){
      const z=-6.12+j*3.07
      const h=.66+(n-j)*1.07+random()*.26
      ground(m,x,z,2.494,3.059,h,tone(rock,random()*21-10))
      m.box(x,h-.31,z+1.53,2.47,.37,.11,0xc6a87f)
      if((i+j)%3===0)continue
      for(let k=0;k<5;k++){
        const a=x-1.03+.42*k
        m.box(a,h-.067,z+1.34,.102,.15,.42,0x7e6244,.063)
      }
    }
  }
  for(let i=0;i<4;i++)ground(m,-9.18+i*.84,4.45,.83,5.56,1.17-.24*i,lime)
  heap(m,7.63,2.18,4.85,3.52,1.27,29,19)
  heap(m,-3.84,1.19,3.86,4.82,.88,23,20)
  heap(m,.75,6.96,4.34,1.89,.41,15,4,0,earth,rock)
  for(let i=0;i<10;i++)flake(m,1.58+random()*3.98,-.07,random()*4.68,.94,.72,.54,lime,i)
  tufts(m,-3.07,5.61,4.37,3.48,18,97)
  tufts(m,5.69,7.76,6.31,3.01,29,94)
  tufts(m,-9.06,1.17,1.73,.84,9,99)
  m.pop()
}
