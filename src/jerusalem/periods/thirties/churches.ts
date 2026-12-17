import type { V3 } from '../../../mesh.ts'
import type { M } from './craft.ts'
import { arcade, around, ash, block, cross, dome, facade, finial, glass, iron, lead,
  pale, pi, row, shade, stone, tier, windowArch, wood, zinc } from './craft.ts'

/** Four raking legs, a clear lower doorway at each side, a lattice above.
 * Erected in 1934–35. Arrangement follows the later Matson 03256 (1944). The exact member sizes have been simplified. */
function props(m:M) {
  const at=(i:number,j:number):V3 => {
    const t=j/8
    return [[-4.04,-1.11,1.11,4.04][i]*(1-.13*t),.51+t*12.95,4.52-4.07*t]
  }
  const paint=0x746e62
  for(let i=0;i<4;i++){
    const [x,,z]=at(i,0)
    block(m,x,.07,z,.62,.46,.76,ash)
    m.material=0
    m.beam(at(i,0),at(i,8),.19,paint)
    for(let j=0;j<8;j+=2){
      const [u,h]=at(i,j)
      m.beam([u,h,.21],at(i,j),.12,paint)
    }
  }
  // A temporary, partly decked upper level during the shoring campaign.
  // The date within that campaign and plank spacing are interpretive.
  for(let j=0;j<4;j++)block(m,0,10.18,.45+.27*j,7.92,.096,.25,wood,0)
  for(const x of [-3.39,0,3.39])block(m,x,10.19,1.32,.073,1.1,.08,iron,0)
  block(m,0,11.25,1.32,7.63,.089,.08,wood,0)
  for (let i=0;i<3;i++) for (let j=i===1?0:1;j<7;j++){
    m.beam(at(i,j),at(i+1,j+1),.076,paint)
     .beam(at(i,j+1),at(i+1,j),.076,paint)
     .beam(at(i,j+1),at(i+1,j+1),.115,paint)
  }
}

function churchFront(m:M) {
  block(m,0,-1,-3.1,17.7,18.31,6.2,0xc1a78a)
  for(const y of [7.51,16.97]) block(m,0,y,.05,17.85,.44,.48,pale)
  for(const s of [-1,1]){
    // The eastern door was walled up.
    windowArch(m,s*2.37,.15,4.12,6.78,s===1?stone:wood,pale,.11,2.47,12,.62)
    windowArch(m,s*2.37,.15,3.58,6.51,s===1?0xb49776:shade,ash,.16,2.23,12,.23)
    for(const dx of [-1.91,1.91]){
      tier(m,s*2.37+dx,.17,.36,.16,4.16,pale,8)
      block(m,s*2.37+dx,4.24,.38,.51,.35,.49,stone)
    }
    windowArch(m,s*2.37,9.41,4.11,5.91,ash,pale,.16,2.62,10,.35)
    windowArch(m,s*2.37,9.52,2.06,4.05,s<0?wood:glass,stone,.21,1.29)
    block(m,s*2.37,9.26,.24,2.67,.31,.52,pale)
  }
  for (const x of [-1.03,1.03]) block(m,x,0,.26,1.89,4.27,.17,wood,0)
  m.push(0,0,.19)
  props(m)
  m.pop()
  // Small domed chapel and raised entrance alongside the portal.
  block(m,10.42,.1,2.27,5.46,7.62,5.38,stone)
  tier(m,10.42,7.72,2.27,2.31,1.51,pale,10)
  dome(m,10.42,9.32,2.27,2.41,2.11,lead,12,4,zinc)
  m.push(10.42,0,5)
  windowArch(m,0,.16,2.67,4.56,ash,pale)
  windowArch(m,0,4.92,1.24,1.8,shade,pale)
  m.pop()
  for(let j=0;j<15;j++) block(m,14.29,0,8.48-j*.39,2.24,j*.28+.29,.41,ash)
}

export function sepulchre(m:M) {
  m.push(0,0,0,.074)
  block(m,5,-1.62,16,33,1.74,27,0xc8b7a0)
  block(m,3,-1.4,-4,38,16.98,29,stone)
  block(m,16,-.9,-5,19,15.3,32,ash)
  block(m,3,15.58,-4,38.66,.5,29.29,pale)
  tier(m,21,0,-4,10.11,12.7,stone,16)
  // Anastasis, clerestory, tall grey dome and glazed crown.
  m.push(-21.42,0,-.5)
  tier(m,0,-1.2,0,16.75,15.98,ash,24)
  tier(m,0,14.78,0,16.98,.47,pale,24)
  tier(m,0,15.25,0,16.78,2.28,zinc,24,11.91,0)
  tier(m,0,17.53,0,12.07,4.19,stone,24)
  around(m,24,11.98,()=>{
    windowArch(m,0,18.14,1.4,2.94,glass,pale)
    block(m,1.46,17.6,-.06,.31,4.09,.3,ash)
  })
  tier(m,0,21.72,0,12.38,.52,pale,24)
  dome(m,0,22.32,0,12.41,9.61,0x737978,28,6,0x939491)
  tier(m,0,31.32,0,2.6,.43,zinc,16,2.6,0)
  tier(m,0,31.75,0,2.37,1.69,glass,16,2.37,0)
  around(m,12,2.36,()=>block(m,0,31.64,0,.12,1.89,.12,iron,0))
  tier(m,0,33.44,0,2.6,.92,lead,16,.26,0)
  cross(m,0,34.35,0,1.83)
  m.pop()
  // Katholikon, rebuilt before this view.
  m.push(5.91,0,-3.45)
  tier(m,0,15.9,0,8.67,6.74,stone,12)
  around(m,12,8.39,()=>{
    windowArch(m,0,17.35,1.85,4.26,glass,pale)
    block(m,1.95,16.47,0,.63,5.76,.45,ash)
  })
  tier(m,0,22.64,0,8.9,.72,pale,12)
  dome(m,0,23.44,0,8.52,6.27,lead,24,6,zinc)
  cross(m,0,29.71,0,2.21)
  m.pop()
  m.push(7,0,15.62)
  churchFront(m)
  m.pop()
  // Truncated campanile west of the double door.
  m.push(-7.07,0,16.34)
  block(m,0,-.8,0,10.95,24.6,11.4,ash)
  for(const y of [6.11,12.94,18.16,23.8]) block(m,0,y,0,11.38,.48,11.86,pale)
  facade(m,10.95,11.4,()=>{
    row(2,3.04,x=>windowArch(m,x,8.03,1.78,4.08,shade,pale))
    for(const y of [14.43,19.38]) row(3,2.63,x=>windowArch(m,x,y,1.73,3.23,shade,stone))
    for(const s of [-1,1]) block(m,s*4.91,6.56,0,.67,17.02,.41,stone)
  })
  m.pop()
  // Adjoining chapels and low roofs east of the church.
  block(m,32,-1.4,2,14.61,10.2,23.1,0xcab498)
  dome(m,32,8.89,.27,5.09,3.78,pale,16)
  block(m,28,-1.4,17,16.81,10.5,9.1,stone)
  row(3,4.05,x=>dome(m,28+x,9.12,17,1.98,.93,pale,9,3))
  block(m,-20,-1,21,14.85,13,8.46,stone)
  m.push(-20,0,25.24)
  row(3,3.82,x=>{
    windowArch(m,x,.18,2.38,4.82,wood,pale)
    windowArch(m,x,6.96,1.23,2.97,shade,pale)
  })
  block(m,0,5.76,0,15,.39,.62,pale)
  m.pop()
  m.push(28,0,21.56)
  row(4,3.66,x=>windowArch(m,x,4.8,1.53,2.82,glass,stone))
  windowArch(m,3.77,.16,2.33,3.47,wood,pale)
  m.pop()
  m.pop()
}

function belfry(m:M,h:number,w:number,conical:boolean) {
  block(m,0,-1,0,w,h+1,w,stone)
  for(const y of [h*.4,h*.66,h*.82,h]) block(m,0,y,0,w+.59,.49,w+.59,pale)
  facade(m,w,w,()=>{
    for(const sign of [-1,1]) block(m,sign*(w/2-.45),0,.07,.54,h,.34,ash)
    windowArch(m,0,h*.44,1.2,h*.15,shade,pale)
    for(const y of [h*.683,h*.85]) row(2,w*.29,x=>windowArch(m,x,y,w*.204,h*.122,shade,pale))
  })
  if(conical) tier(m,0,h+.49,0,w*.77,w*1.33,lead,4,.08,0)
  else{
    tier(m,0,h+.49,0,w*.56,2.35,ash,8)
    dome(m,0,h+2.87,0,w*.64,w*.61,lead,12,4,zinc)
  }
  cross(m,0,h+(conical?w*1.33+.49:2.87+w*.61),0,2.17)
}

export function redeemer(m:M) {
  m.push(0,0,0,.048)
  block(m,0,-1.1,0,35.6,14.28,18.5,stone)
  tier(m,17.8,0,0,6.31,12.54,stone,16)
  tier(m,17.8,12.54,0,6.6,2.8,lead,16,.13,0)
  for(const s of [-1,1]){
    m.push(0,0,9.25*s,s===1?0:pi)
    row(7,4.23,x=>windowArch(m,x,6.41,2.04,4.74,glass,pale))
    block(m,0,12.8,0,36.11,.59,.56,pale)
    m.pop()
    m.material=0
    m.box(0,14.7,4.73*s,36.31,.41,10.24,0x7b7c76,0,s*.366)
  }
  m.push(-17.8,0,0,-pi/2)
  windowArch(m,0,.22,6.85,9.66,ash,pale,.18,3.59,12,.56)
  windowArch(m,0,.2,4.87,8.33,wood,stone,.28,2.82,12,.54)
  m.pop()
  tier(m,12,13.09,0,6.61,5.03,stone,12)
  dome(m,12,18.25,0,6.78,5.44,lead,16,5,zinc)
  cross(m,12,23.69,0,2)
  block(m,0,-1,18,38,1.18,18,0xbfa98a)
  for(const x of [-15,15]) block(m,x,0,17,5.3,7.7,16,ash)
  m.push(0,.17,24.22)
  arcade(m,8,4.14,3.86,1.88,1,stone)
  m.pop()
  m.push(-14.2,0,10.1)
  belfry(m,32.66,7.52,true)
  m.pop()
  m.pop()
}

export function dormition(m:M) {
  m.push(0,0,0,-.025)
  tier(m,0,-1.7,0,14.24,22.42,stone,20)
  tier(m,0,20.72,0,14.56,.63,pale,20)
  around(m,20,14.11,()=>{
    windowArch(m,0,14,1.38,5.16,glass,pale)
    block(m,2,10.41,0,.53,10.29,.43,ash)
  })
  tier(m,0,21.35,0,15.02,3.7,zinc,24,11.78,0)
  tier(m,0,25.05,0,11.78,9.58,lead,24,1.11,0)
  tier(m,0,34.63,0,1.11,1.46,ash,12)
  dome(m,0,36.12,0,1.21,1.25,zinc,10,3)
  cross(m,0,37.37,0,2.51)
  around(m,4,14.1,()=>{
    tier(m,0,-1,0,2.82,24.79,pale,12)
    tier(m,0,23.79,0,3.21,.5,ash,12)
    tier(m,0,24.29,0,3.21,6.51,lead,12,.1,0)
    around(m,8,2.8,()=>windowArch(m,0,19.54,.88,3.09,shade,stone))
  },pi/4)
  around(m,4,12.68,()=>{
    tier(m,0,0,0,5.01,9.04,ash,12)
    tier(m,0,9.04,0,5.4,2.93,zinc,12,.1,0)
  })
  block(m,2,-1,20,29,11.05,11.72,stone)
  block(m,-11,-1,34,9,11,26,ash)
  block(m,4,-1,46,37,11.1,8.56,stone)
  m.push(4,0,50.28)
  row(12,2.79,x=>windowArch(m,x,4.69,1.26,3.02,shade,pale))
  m.pop()
  m.push(-15.51,0,34,-pi/2)
  row(6,3.58,x=>windowArch(m,x,4.69,1.47,3.22,shade,pale))
  m.pop()
  m.push(19,0,29)
  belfry(m,32.77,8.27,true)
  around(m,4,4.23,()=>{
    m.material=0
    m.cylinder(0,17.33,0,1.86,1.86,.28,20,pale,0,pi/2)
    m.beam([0,17.33,.21],[.17,18.65,.21],.12,iron)
     .beam([0,17.33,.21],[-.81,17.22,.21],.13,iron)
  })
  m.pop()
  m.pop()
}

export function sanSalvador(m:M) {
  block(m,0,-1,0,33,13,13,stone)
  block(m,0,12,0,34,.66,14,pale)
  for(const s of [-1,1]){
    m.push(0,0,s*6.5,s>0?0:pi)
    row(7,4.12,x=>windowArch(m,x,4.39,1.89,5.33,glass,pale))
    m.pop()
    m.material=0
    m.box(0,13.74,s*3.4,34,.41,7.41,0x996c50,0,s*.338)
  }
  m.push(11,0,8)
  belfry(m,32.7,6.44,false)
  m.pop()
}

export function omar(m:M) {
  block(m,0,-.86,0,15,8.41,12,stone)
  dome(m,-3,7.61,0,3.91,2.23,pale,12)
  m.push(0,0,6.05)
  windowArch(m,0,.07,3.77,5.84,wood,pale)
  for(const s of [-1,1]) windowArch(m,s*4.84,2.47,1.16,2.89,shade,pale)
  m.pop()
  block(m,0,7.22,0,15.48,.45,12.49,pale)
  m.push(4.2,0,-2)
  block(m,0,7.46,0,4.94,13.15,4.94,ash)
  block(m,0,13.23,0,5.08,.34,5.08,pale)
  facade(m,4.94,4.94,()=>windowArch(m,0,16.09,.95,2.48,shade,pale))
  tier(m,0,20.61,0,2.69,1.33,stone,12,3.47)
  tier(m,0,21.94,0,3.48,1.08,pale,12)
  tier(m,0,23.02,0,1.65,2.9,stone,10)
  dome(m,0,26,0,1.91,1.91,lead,10,3)
  finial(m,0,27.91,0,1.85)
  m.pop()
}
