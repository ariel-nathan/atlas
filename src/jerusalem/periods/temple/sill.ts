import type { MeshBuilder } from '../../../mesh.ts'
import { arch, ash, chamber, east, floor, front, lime, olive, paving, plinth, sand, shadow,
  stair, stonework, trim, water, wood } from './stone.ts'
import { streetAxis } from './controls.ts'

// A local surface for the roadway. The rise is fitted to the slope. It
// remains unknown how much of the visible paving had been laid by 30 CE.
const rise = .221
export function streetGrade(eastward: number,southward: number) {
  if (eastward===0 && southward===0) return 0
  const c = Math.cos(streetAxis),s = Math.sin(streetAxis)
  const x = eastward*c-southward*s
  const z = eastward*s+southward*c
  const flank = Math.max(-15,Math.min(15,Math.sign(x)*Math.max(0,Math.abs(x)-6)))
  const outer = Math.max(0,Math.min(25,z)-8)
  return -rise*Math.min(27,Math.max(-40,z))-.108*flank-.012*outer*outer
}

function pavement(m: MeshBuilder) {
  // Separate the measured 6.7 m street from the narrower threshold.
  const rx = Math.atan(rise)
  const run = 1/Math.cos(rx)
  m.push(0,.117,0,0,rx)
  m.box(0,-.33,-18.2*run,6.7,.59,31.6*run,plinth)
  const step = 31.6*run/25
  for (let i=0; i<25; i++) {
    const z = -2.4*run-step*(i+.5)
    m.box(0,-.12,z,1.32,.24,step-.025,i%3===0 ? lime : trim)
    for (const s of [-1,1]) {
      const w = 1.34+.37*Math.sin(i*32.81+s)
      m.box(s*(.68+w/2),-.12,z,w,.24,step-.023,(i+s)%3===1 ? trim : paving)
      m.box(s*(2.03+w/2),-.12,z,2.64-w,.24,step-.027,i%3 ? ash : trim)
      m.box(s*3.53,-.23,z,.36,.67,step-.015,plinth)
    }
  }
  m.box(0,-.242,0,2.67,.53,4.81*run,lime)
  for (let k=0; k<5; k++) {
    const w = 2.67+.25*k
    m.box(0,-.276,(2.96+1.12*k)*run,w,.55,1.12*run,k%2 ? trim : ash)
  }
  m.pop()
}

function turn(m: MeshBuilder) {
  for (const s of [-1,1]) {
    const w = 19-1.335
    const x = s*(19-w/2)
    const top = 8.38-.48*s
    m.box(x,(top-6.8)/2,0,w,top+6.8,4.8,ash)
    m.box(x,top+.13,0,w,.35,5.02,trim)
    for (let j=0; j<17; j++) {
      const blocks = 10+j%2
      for (let k=0; k<blocks; k++) {
        const u = s*(1.335+(k+.5)*w/blocks)
        const y = top-.64*(j+1)
        if (j<12 && Math.abs(u)>5.0) {
          m.push(u,y,-2.408,Math.PI)
          front(m,0,0,0,w/blocks-.04,.61,k%3===0 ? 0xc6b299 : 0xd4be9e)
          m.pop()
        }
        front(m,u,y,2.418,w/blocks-.046,.612,(j+k)%4 ? 0xc3ad8f : 0xb79d7e)
        m.box(u,y+.304,2.44,w/blocks-.33,.427,.124,(j+k)%4 ? ash : trim)
      }
    }
    // Two piers and a restrained, conjectural head over the earliest sill.
    for (const face of [-1,1]) {
      m.box(s*1.71,.9,face*2.49,.74,5.8,.47,trim)
      m.box(s*1.76,3.51,face*2.53,.85,.46,.62,lime)
      m.box(s*1.83,3.2,face*2.52,.94,.18,.68,lime)
    }
    m.box(s*3.04,5.67,0,3.41,4.17,5.49,trim)
    m.box(s*3.06,5.86,2.71,3.37,.38,.41,lime)
  }
  arch(m,2.67,3.44,5.15,7.76)
  m.box(0,7.85,0,9.62,.38,5.73,lime)
  m.box(0,8.36,0,9.15,.73,5.24,ash)
  m.box(0,8.84,0,9.42,.27,5.55,trim)
  m.box(0,5.86,2.67,2.74,.38,.44,lime)
  // Masonry survives on the southeast side. Its full height is unknown.
  m.box(10.48,1.44,2.12,7.83,15.18,8.61,plinth)
  m.box(10.48,9.01,2.12,8.29,.48,9.02,lime)
  floor(m,10.48,9.28,2.12,7.74,8.36,sand)
  for (let j=0; j<18; j++) for (let i=0; i<5; i++) {
    const x = 10.48+(i-2)*1.57
    const y = 8.37-.657*j
    m.box(x,y,6.45,1.551,.63,.19,(i+j)%3===0 ? ash : 0xc3ab8c)
    m.box(x,y,6.53,1.31,.43,.21,(i+j)%3===1 ? trim : ash)
  }
}

function rowHouse(m: MeshBuilder,side: number,z: number,w: number,h: number,end=false) {
  m.push(7.76*side,-z*rise,z,-side*east)
  chamber(m,0,-3.21,0,w,h+3.21,7.91,side>0 ? trim : ash)
  front(m,0,.41,3.99,1.42,2.53,shadow)
  front(m,0,.45,4.01,1.27,2.36,wood)
  m.box(0,3.08,4,2.05,.29,.42,lime)
  m.box(0,-.17,4.02,1.89,1.28,.35,trim)
  for (const s of [-1,1]) {
    const x = s*w*.315
    front(m,x,2.66,3.98,.8,.87,shadow)
    m.box(x,2.59,4.04,1.03,.13,.31,plinth)
    if (h>6) front(m,x,5.26,3.98,.82,1.07,wood)
  }
  // The short end of each row receives light from above the slope.
  if (end) {
    m.push(-side*(w/2+.03),0,0,-side*east)
    for (const u of [-1.41,1.41]) {
      front(m,u,h-1.91,0,.83,.99,shadow)
      m.box(u,h-1.94,.08,1.11,.16,.37,lime)
    }
    m.pop()
  }
  m.push(0,0,0,Math.PI)
  for (let k=-1; k<=1; k++) front(m,k*1.54,h-1.42,3.98,.44,.57,shadow)
  m.pop()
  m.pop()
}

function basin(m: MeshBuilder) {
  // An eastward flight, following the reported direction. The low court
  // around it and the amount of visible water are illustrative.
  m.push(10.84,7.54,-25.56,east-streetAxis)
  m.box(0,-3.49,0,7.18,3.07,8.29,plinth)
  // The edge of the rock shelf recedes from the worked faces.
  for (let k=0; k<7; k++) {
    const z = (k-3)*1.09
    for (const s of [-1,1]) {
      const top = -.39+.19*Math.cos(k+s)
      m.box(3.96*s,top-1.67,z,1.12,3.34,1.13,ash,.12*Math.sin(k))
      m.box(4.74*s,top-2.33,z,.94,3.4,1.17,plinth,.14*Math.cos(k))
    }
    m.box((k-3)*1.04,-2.01,4.61,1.14,3.27,1.33,k%3 ? ash : plinth,.1*k)
  }
  for (const s of [-1,1]) {
    m.box(s*3.47,.44,0,.26,1,8.38,ash)
    m.box(s*3.47,.98,0,.35,.16,8.51,lime)
    m.box(s*2.27,.41,-4.02,2.46,.97,.28,ash)
    m.box(s*2.27,.96,-4.02,2.57,.17,.36,trim)
    m.box(s*2.55,-1.04,0,2.13,2.03,8.32,trim)
    m.box(0,-1.04,s*3.36,3.01,2.03,1.61,trim)
    m.box(s*1.61,.12,0,.31,.39,5.62,lime)
  }
  m.box(0,.43,4.04,7.05,1.05,.26,ash)
  m.box(0,.98,4.04,7.11,.16,.37,trim)
  // Short approach from the pavement up to the level of the rock shelf.
  m.push(0,0,0,Math.PI)
  stair(m,0,-.022,4.15,1.76,14,.211,.285,-4.78)
  m.pop()
  stair(m,0,-.4,-2.56,2.97,4,.4,.69,-2.04)
  m.material = 15
  floor(m,0,-1.67,1.35,2.97,2.36,water)
  m.material = 14
  m.pop()
}

export const mountZionStreet = stonework(m=>{
  m.push(0,0,0,streetAxis)
  pavement(m)
  turn(m)
  rowHouse(m,-1,-10.21,9.71,5.09)
  rowHouse(m,-1,-19.88,9.45,7.02)
  rowHouse(m,-1,-28.69,7.96,4.74,true)
  rowHouse(m,1,-9.06,7.32,6.94)
  rowHouse(m,1,-16.08,6.41,4.53,true)
  basin(m)
  olive(m,-13.6,4.62,-18.51,.94,.33)
  olive(m,14.12,5.95,-31.7,.87,.71)
  m.pop()
})
