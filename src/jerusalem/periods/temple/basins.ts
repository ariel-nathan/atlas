import type { MeshBuilder } from '../../../mesh.ts'
import { poolAxis, southAxis, stairHeads } from './controls.ts'
import { ash, east, floor, front, lime, olive, paving, plinth, roof, row, sand, shadow,
  stair, stonework, trim, water, wood } from './stone.ts'

/** Darker masonry reflections at the edges, fine highlights toward the centre. */
export function pool(m: MeshBuilder, x: number, y: number, z: number, w: number, d: number) {
  m.push(x,y,z)
  m.material = 0
  floor(m,0,0,0,w,d,0x416967)
  floor(m,0,.028,0,w-.87,d-.87,0x3f7976)
  floor(m,0,.055,0,w-1.43,d-1.43,water)
  const n = Math.ceil(w*d/19)
  for (let i=1; i<=n; i++) {
    const u = Math.sin(i*5.209)*.44*(w-2), v = ((i*.618)%1-.5)*(d-2)
    floor(m,u,.087,v,1+.77*Math.cos(i),.08,i%3===0 ? 0x93b5a3 : 0x67a199)
  }
  m.material = 14
  m.pop()
}

function shelter(m: MeshBuilder, x: number, z: number, yaw: number, len: number, bays: number) {
  m.push(x,3.23,z,yaw)
  for (const sign of [-1,1]) {
    row(m,0,sign*2.32,len,bays,4.84,.34)
    m.box(0,4.99,2.32*sign,len+.97,.32,.84,wood)
    m.box(0,5.21,2.32*sign,len+1.11,.19,.97,lime)
    m.box(0,.12,2.32*sign,len+.92,.27,.84,trim)
  }
  for (let i=0; i<=bays; i++) m.box(len*(i/bays-.5),5.22,0,.29,.26,6.51,wood)
  roof(m,0,5.65,0,len+1.48,6.94,.97,0xae7857)
  m.pop()
}

/** Two catchments separated by a single 6.5 m crosswalk. */
export const twins = stonework(m => {
  m.push(0,0,0,poolAxis)
  m.box(0,-3.21,0,67,6.74,112,plinth)
  for (const sign of [-1,1]) {
    m.box(29.49*sign,1.72,0,8.02,3.02,112,ash)
    m.box(0,1.72,sign*51.98,51,3.02,8.08,ash)
    m.box(29.49*sign,3.19,0,8.32,.22,112,paving)
    m.box(0,3.18,sign*51.98,51,.24,8.45,paving)
    m.box(0,3.36,55.53*sign,67,.51,.66,lime)
    m.box(33.14*sign,3.36,0,.63,.52,111,lime)
    shelter(m,29.42*sign,0,east,109,25)
    shelter(m,0,51.98*sign,0,51.43,12)
  }
  m.box(0,1.73,0,51,3,6.5,trim)
  shelter(m,0,0,0,51.57,12)
  pool(m,0,1.49,-25.6,51,44.71)
  pool(m,0,.88,25.6,51,44.71)
  m.push(-25.55,0,25.58,east)
  stair(m,0,3.22,0,44.65,13,.211,.53,.12)
  m.pop()
  for (let i=0; i<12; i++) {
    const x = (i-5.5)*4.3
    m.box(x,1.71,-47.87,.78,3.02,.42,trim)
    m.box(x,2.1,47.87,.67,2.21,.51,trim)
  }
  m.pop()
})

/** Short lateral returns at the northern bank. The lowermost group has six steps. */
function broadSteps(m: MeshBuilder) {
  let depth = 0
  for (let i=0; i<21; i++) {
    const tread = i===4 || i===9 || i===14 ? 1.59 : .54
    const y = 6.23-.216*i
    const w = 54.51-2*depth
    const c = i%5===4 ? lime : trim
    m.box(0,(y-1)/2,depth+tread/2,w,y+1,tread,c)
    const d = 16-depth-tread
    for (const sign of [-1,1])
      m.box((w-tread)/2*sign,(y-1)/2,16-d/2,tread,y+1,d,c)
    depth+=tread
  }
  m.box(0,.52,depth+.75,54.53,2.34,1.53,paving)
  front(m,0,.25,depth+1.56,54.5,1.46,0xbcaf96)
}

export const lowerWater = stonework(m => {
  m.push(0,0,0,southAxis)
  m.box(0,-4.53,0,68,9.47,94,plinth)
  m.box(0,-1.1,28,66,2.76,37,sand)
  // A low, open hollow beyond the excavated landing.
  for (const sign of [-1,1]) {
    m.box(31*sign,1.62,19,6.16,5.54,55,plinth)
    m.box(31*sign,4.49,19,6.54,.32,55,paving)
    m.box(30*sign,3.35,-27.6,7.85,6.21,39.23,ash)
    m.box(30*sign,6.56,-27.6,7.97,.37,39.29,paving)
  }
  m.push(0,0,-7.41)
  broadSteps(m)
  m.pop()
  m.box(0,3.1,-14.81,56,6.22,14.89,paving)
  row(m,6.21,-14.5,51.94,13,4.47,.43,true)
  m.box(0,10.87,-14.5,53.53,.4,1.31,wood)
  m.box(0,11.18,-14.5,54.71,.35,1.64,lime)
  // A short, separate basin near the outlet and a landing between the two streets.
  m.box(0,2.14,-34.58,56,4.87,24.87,ash)
  pool(m,-9,4.69,-34.97,15.93,19.35)
  for (const sign of [-1,1]) m.box(-9+8.49*sign,5.4,-35,1.17,2.24,21.45,trim)
  m.box(-9,5.56,-24.92,17.77,2.56,1.37,trim)
  m.box(-9,6.11,-45.33,17.9,3.33,2.94,ash)
  front(m,-9,4.72,-43.8,2.23,2.03,shadow)
  m.push(-9,0,-43.93)
  stair(m,0,6.77,0,14.61,11,.218,.38,4.48)
  m.pop()
  for (const x of [stairHeads.valley,stairHeads.ridge]) {
    stair(m,x,stairHeads.top,stairHeads.z,9.77,11,.152,2.19,4.5)
  }
  // Short unfinished stretches of pavement. Loose blocks are illustration.
  m.box(18.92,5.17,-34.51,17.54,1.54,24.87,sand)
  for (let i=0; i<7; i++) for (let k=0; k<(i%3)+1; k++)
    m.box(13+i*1.64,6.22+k*.46,-27-i*1.79,1.38,.46,1.65,trim,.05*(i-2))
  for (let i=0; i<4; i++) olive(m,31,4.66,12+10*i,1.12,i)
  m.pop()
})
