import type { MeshBuilder } from '../../../mesh.ts'
import { arcade, arch, ashlar, chalk, dome, face, honey, house, mass, panel,
         pi, sand, shadow, timber, umber, windowBay } from './stone.ts'

// Approximate reconstruction before the school additions. X east, Z south.
// The stable reference is the church crossing. The enclosure and path are
// estimated separately from the later plans. See the brief for controls.
const cloister = 0xbca482, mortar = 0xbdb298

function wing(m: MeshBuilder, x: number, z: number, yaw: number,
              length: number, height: number, bays: number, tint: number) {
  m.push(x,0,z,yaw)
  house(m,0,0,length,height,6.75,tint,0,3.72)
  for (let j = 0; j < bays; j++) {
    const along = length*((j+.5)/bays-.5)
    // A succession of smaller lights opens onto the valley.
    m.push(along,0,-3.402,pi)
    face(m,0,height-2.7,0,.65,1.18,.34,shadow)
    panel(m,0,height-2.82,.021,.89,.16,chalk)
    if (j%3 === 1) {
      mass(m,1.73,-2.8,.33,1.28,height-1.19,.98,cloister)
      mass(m,1.73,height-4.07,.18,1.09,1.1,.55,tint)
    }
    m.pop()
    if (j%2 === 1) {
      mass(m,along-.36,height+.17,3.68,.37,.19,.93,chalk)
      mass(m,along-.36,height+.345,3.7,.12,.02,.85,cloister)
    }
    if (j%3 === 0) {
      face(m,along,.05,3.402,1.18,1.88,.59,timber)
      arch(m,along,1.93,3.44,1.18,.59,.21,0,honey,chalk,0,0,6)
    } else {
      panel(m,along,1.42,3.402,.81,1.21,shadow)
      panel(m,along,2.62,3.432,1.13,.18,honey)
    }
    if (height > 7) windowBay(m,along,height-3.17,3.401,.91,1.83)
  }
  mass(m,0,height+.21,-3.22,length,.46,.31,honey)
  m.pop()
}

function catholicon(m: MeshBuilder) {
  // About 27.5 m from the west front to the tip of the central apse.
  // The Georgian account gives 15.2 m across. Allow for side walls.
  m.push(0,0,-4.85)
  house(m,.425,0,24.25,9.92,17.6,sand,0,3.43)
  for (const side of [-1,1]) {
    m.push(.42,0,8.831*side,side > 0 ? 0 : pi)
    for (const x of [-9.43,-4.78,-.15,4.62,9.31]) {
      windowBay(m,x,5.27,0,.99,2.33)
      if (Math.abs(x) > 7) mass(m,x+.96,-1.73,.12,.75,7.89,.46,ashlar)
    }
    m.pop()
  }
  // Three eastern apses. The 1493 graffito was on the central one.
  for (const k of [-1,0,1]) {
    const r = k ? 2.15 : 3.25, h = k ? 7.93 : 9.07
    m.push(12.55,0,5.64*k)
    m.cylinder(0,h*.5-1.52,0,r,r,h+3.04,12,ashlar)
    m.cylinder(0,h,0,r+.14,r+.06,.24,12,chalk)
    dome(m,0,h+.12,0,r,.45*r,mortar,12,4)
    m.push(0,0,0,pi/2)
    windowBay(m,0,4.32,r+.013,.66,1.85)
    m.pop().pop()
  }
  m.push(-11.72,0,0,-pi/2)
  face(m,0,.42,0,2.01,2.34,.97,timber)
  arch(m,0,2.76,.19,2.01,.97,.37,.18,ashlar,chalk,0)
  for (const side of [-1,1]) {
    mass(m,side*1.23,.3,.09,.41,2.46,.24,chalk)
    windowBay(m,side*5.61,5.24,0,1.13,2.4)
    // A pair of panels recalls the 1643–44 inscriptions. No invented text.
    panel(m,side*2.74,2.37,.04,1.94,1.01,honey)
    panel(m,side*2.74,2.48,.06,1.72,.81,chalk)
  }
  windowBay(m,0,5.84,0,1.47,2.14)
  for (let j = 0; j < 3; j++) mass(m,0,.05+.14*j,1.24-j*.44,3.79,.15,.46,chalk)
  m.pop()
  // Three subsidiary caps are described but lack firm early coordinates.
  for (const [x,z] of [[-5.88,-5.48],[-5.88,5.48],[9.32,-5.48]]) {
    m.cylinder(x,10.34,z,2.17,2.31,.51,12,ashlar)
    dome(m,x,10.58,z,2.17,1.44,mortar,12,4)
  }
  // The renewed sanctuary and dome. The profile and seams are estimates.
  m.push(2.63,0,0)
  m.cylinder(0,12.71,0,4.83,4.94,5.18,12,sand,pi/12)
  for (let j = 0; j < 12; j++) {
    m.push(0,0,0,j*pi/6)
    windowBay(m,0,11.23,4.77,.91,2.72)
    m.pop()
  }
  m.cylinder(0,10.27,0,5.17,5.24,.34,12,honey,pi/12)
  m.cylinder(0,15.19,0,5.21,4.89,.42,12,chalk,pi/12)
  dome(m,0,15.39,0,4.99,4.21,0x988776,20,6,0xb2a08a)
  mass(m,0,19.48,0,.15,1.49,.13,umber)
  mass(m,0,20.41,0,1.03,.13,.13,umber)
  m.pop().pop()
}

function entrance(m: MeshBuilder) {
  m.push(24.26,0,12.5,pi/2)
  // The arch is pierced all the way into the court.
  arch(m,0,2.67,.04,3.08,1.54,.39,6.84,chalk,honey,0,5.03,12)
  for (const side of [-1,1]) mass(m,side*1.73,-.49,.02,.38,3.16,.41,chalk)
  for (const side of [-1,1]) {
    for (let j = 0; j < 6; j++) {
      mass(m,side*2.24,.11+j*.426,.074,.51+(j%2)*.31,.407,.217,j%2 ? ashlar : honey)
    }
    mass(m,side*1.84,2.51,.19,.87,.19,.34,chalk)
    mass(m,side*1.34,.05,-3.47,.18,.06,6.37,honey)
  }
  mass(m,0,4.97,-3.36,3.97,.4,7.15,sand)
  mass(m,0,-1.32,.97,3.45,1.38,2.39,ashlar)
  m.pop()
}

function terraces(m: MeshBuilder) {
  // Low vault caps and a stair shelter. Their positions are uncertain.
  for (const x of [-6.35,.12]) {
    m.cylinder(x,9.54,-23.82,2.51,2.67,.43,10,ashlar)
    dome(m,x,9.75,-23.82,2.5,.88,mortar,10,3)
  }
  m.push(-20.87,8.82,-11.05,pi/2)
  house(m,0,0,6.65,2.68,4.88,cloister,0,.12)
  face(m,-1.58,.05,2.47,1.24,1.56,.53,timber)
  panel(m,1.13,1.34,2.47,.71,.63,shadow)
  for (let j = 0; j < 2; j++) {
    m.push(-.94+j*1.86,0,-2.47,pi)
    panel(m,0,1.16,0,.41,.75,shadow)
    m.pop()
  }
  m.pop()
}

function olive(m: MeshBuilder, x: number, z: number) {
  m.push(x,0,z)
  m.cylinder(0,1.41,0,.19,.31,4.22,7,umber)
  const previous = m.material
  m.material = 0
  for (let j = 0; j < 4; j++) {
    m.push(0,0,0,j*pi/2)
    m.beam([0,1.86,0],[0,3.84+.17*j,1.42],.27,timber)
    m.sphere(0,4.2+j*.21,1.39,1.77,1.63,1.75,j%2 ? 0x61724e : 0x7a8059,6)
    m.pop()
  }
  m.material = previous
  m.pop()
}

export function cross(m: MeshBuilder) {
  // Keep the church floor, entrance and wings together on the valley slope.
  mass(m,0,-3.89,-2.88,48.48,3.94,48.49,0xc4b496)
  wing(m,-20.875,-2.88,pi/2,48.5,8.54,8,ashlar)
  wing(m,20.875,-8.085,-pi/2,38.09,7.34,7,honey)
  wing(m,20.875,17.705,-pi/2,7.33,7.34,1,sand)
  wing(m,0,-23.755,0,35,9.07,6,cloister)
  wing(m,0,17.995,pi,35,6.78,6,sand)
  entrance(m)
  catholicon(m)
  m.push(-2.6,0,10.41,pi)
  arcade(m,5,5.28,2.78,1.93,.91,honey,chalk,true)
  mass(m,0,5.32,-1.83,27.49,.31,4.8,sand)
  m.pop()
  // A cistern curb and a small tree in the open court.
  m.cylinder(12.26,.51,6.51,1.11,1.16,1.03,10,ashlar)
  m.cylinder(12.26,1.09,6.51,1.25,1.25,.22,10,chalk)
  m.cylinder(12.26,1.21,6.51,.87,.87,.05,10,shadow)
  olive(m,-13.47,6.97)
  olive(m,28.51,4.16)
  olive(m,28.82,-18.85)
  olive(m,-27.64,20.16)
  terraces(m)
}
