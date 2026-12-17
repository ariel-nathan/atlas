import type { MeshBuilder } from '../../../mesh.ts'
import { arcade, arch, ashlar, chalk, column, dome, face, finial, grey, honey, house, lead, mass,
         panel, pi, roof, roundel, sand, seam, shadow, timber, windowBay } from './stone.ts'

function wing(m: MeshBuilder, x: number, z: number, width: number, d: number, height: number,
              yaw: number, door = false) {
  m.push(x,0,z,yaw)
  house(m,0,0,width,height,d,ashlar,0,2.5)
  const n = Math.floor(width/8)
  for (let j = -n; j <= n; j++) {
    const a = j*width/(2*n+1)
    if (door && j === 0) windowBay(m,0,.04,d/2+.04,1.68,3.33,false,timber,.2)
    else windowBay(m,a,1.59,d/2+.04,1.02,1.86,true)
    if (height > 6) windowBay(m,a,height-2.68,d/2+.04,.98,1.74)
  }
  m.pop()
}

function panelCross(m: MeshBuilder, x: number, z: number) {
  panel(m,x,1.22,z,1.21,1.94,honey)
  panel(m,x,1.32,z+.02,1.06,1.73,sand)
  panel(m,x,1.52,z+.04,.13,1.22,brownStone)
  panel(m,x,2.21,z+.04,.73,.13,brownStone)
}
const brownStone = 0x967a56

export function james(m: MeshBuilder) {
  // Medieval Armenian church. The outer envelope and convent cells
  // suggest the plan without reconstructing later furnishings.
  house(m,0,0,24.01,11.95,18.28,sand)
  house(m,1.05,0,24.64,13.78,9.26,ashlar)
  mass(m,.75,13.78,0,11.86,1.82,11.86,chalk)
  m.cylinder(.75,17.31,0,5.97,5.97,3.58,12,ashlar,pi/12)
  for (let j = 0; j < 12; j++) {
    m.push(.75,0,0,j*pi/6)
    windowBay(m,0,16.13,5.81,1.06,2.38)
    mass(m,1.56,15.69,5.72,.27,3.31,.38,honey)
    m.pop()
  }
  m.cylinder(.75,19.22,0,6.13,6.11,.33,12,chalk,pi/12)
  dome(m,.75,19.36,0,5.87,4.29,lead,24,6,seam)
  m.cylinder(.75,23.77,0,.98,1.12,.69,8,ashlar)
  dome(m,.75,24.08,0,.96,.51,lead,8,3)
  for (const s of [-1,1]) {
    m.push(0,0,s*9.19,s === 1 ? 0 : pi)
    for (let j = -2; j <= 2; j++) {
      windowBay(m,j*4.17,7.5,0,1.42,2.91,true)
      mass(m,j*4.17+2.01,-.5,.11,.51,12.25,.52,ashlar)
    }
    m.pop()
  }
  m.push(-12.06,0,0,-pi/2)
  for (const x of [-6.94,-4.73,4.73,6.94]) panelCross(m,x,.08)
  face(m,0,.04,.09,2.21,3.05,1.09,timber)
  arch(m,0,3.09,.21,2.21,1.09,.21,.15,chalk,honey,0)
  m.push(0,0,3.06)
  arcade(m,3,4.97,3.84,2.25,.81,chalk,honey,true,true)
  m.pop()
  mass(m,0,6.96,1.58,16.23,.44,4.29,ashlar)
  for (const x of [-4.3,0,4.3]) windowBay(m,x,8.14,0,1.67,2.84,true)
  m.pop()
  for (let j = -1; j <= 1; j++) {
    const r = j ? 2.48 : 4.02
    m.cylinder(11.58,5.36,j*6.31,r,r,12.57,12,ashlar)
    dome(m,11.58,11.62,j*6.31,r,1.33,ashlar,12,4)
  }
  mass(m,-21.84,-.4,0,15.61,.44,22.31,0xbda98b)
  wing(m,-12.52,-14,36,6.53,7.84,0,true)
  wing(m,-11.21,14.56,29.97,7.07,7.31,pi,true)
  wing(m,-30.4,4.11,14.33,6.47,8.55,pi/2)
  for (const x of [-24.25,-14.43,-4.61]) dome(m,x,8.08,-14,3.05,1.23,sand,10,3)
}

export function salahiyya(m: MeshBuilder) {
  // A school occupying a medieval church, before the nineteenth-century
  // restoration. No later bell turret or externally applied decoration.
  house(m,-1,0,31.2,10.58,18.22,ashlar)
  house(m,-1,0,31.18,14.71,8.51,sand)
  roof(m,-1,14.98,0,8.95,2.02,31.82,0xb19c7b,pi/2)
  house(m,6.98,0,9.28,15.04,19.2,sand)
  m.cylinder(6.98,16.28,0,5.51,5.62,3.02,8,honey,pi/8)
  m.cylinder(6.98,17.83,0,5.67,5.6,.28,8,chalk,pi/8)
  dome(m,6.98,17.92,0,5.09,3.19,ashlar,16,5)
  for (const s of [-1,1]) {
    m.push(0,0,9.14*s,s === 1 ? 0 : pi)
    for (let j = 0; j < 5; j++) {
      const x = s*(.91-j*3.69)
      windowBay(m,x,6.61,0,.98,2.67,false,shadow,.13)
      windowBay(m,x,11.24,-4.85,1.27,2.79)
      mass(m,x-1.68*s,-1,.19,.66,11.54,.64,honey)
    }
    windowBay(m,7.01*s,8.77,.5,1.55,3.09,true)
    m.pop()
  }
  for (let j = -1; j <= 1; j++) {
    const r = j ? 2.51 : 4.01
    m.cylinder(14.26,5.31,j*6.42,r,r,12.81,12,sand)
    dome(m,14.26,11.71,j*6.42,r,2.12,honey,12,4)
  }
  m.push(-16.65,0,0,-pi/2)
  face(m,0,.09,.02,2.91,3.73,1.49,timber,.18)
  for (const side of [-1,1]) {
    windowBay(m,side*5.67,4.11,.02,1.22,3.78,true)
    mass(m,side*3.93,-.58,.21,.78,12.63,.84,honey)
  }
  for (let j = 0; j < 3; j++) arch(m,0,3.82,.19+j*.12,2.91+j*.42,1.49+j*.21,.21,.13,chalk,honey,.18)
  panel(m,0,4.01,.17,2.1,.55,ashlar)
  windowBay(m,0,8.48,0,1.81,4.05,true)
  m.pop()
  wing(m,-8.84,-17.98,22.63,5.91,5.22,0)
  m.push(-8.83,0,-13.26)
  arcade(m,5,4.48,2.92,1.55,.78,sand,ashlar)
  m.pop()
  mass(m,-8.83,5.2,-14.34,23.08,.26,3.48,honey)
}

export function prayerHall(m: MeshBuilder) {
  // The low double-aisled hall associated with the Ramban. Two adjoining
  // shallow vaults keep this roof below neighbouring upper rooms.
  mass(m,0,-1.17,0,15.7,5.66,8.9,honey)
  for (const side of [-1,1]) {
    m.push(0,0,side*2.21)
    m.cylinder(0,4.38,0,2.14,2.14,15.72,12,sand,0,0,pi/2)
    m.pop()
  }
  for (const z of [-4.48,4.48]) {
    mass(m,0,4.23,z,15.91,.78,.34,chalk)
    m.push(0,0,z,z < 0 ? pi : 0)
    for (const dx of [-5.63,-2.41,.81,4.03]) {
      windowBay(m,dx,2.3,.03,.91,1.42,true)
    }
    m.pop()
  }
  m.push(-7.9,0,0,-pi/2)
  windowBay(m,-2.21,.06,0,1.32,2.4,false,timber)
  windowBay(m,2.21,2.26,0,.86,1.42,true)
  for (const side of [-1,1]) roundel(m,side*2.21,4.72,.05,.34,shadow)
  m.pop()
  mass(m,-11.73,-.21,0,7.62,.25,10.27,0xc9b394)
  wing(m,-7.21,-8.01,16.32,5.78,6.4,0,true)
  wing(m,-11.91,8.36,10.08,5.97,5.12,pi)
  mass(m,-15.22,-1.3,2.12,.59,3.51,6.12,sand)
  for (let i = 0; i < 5; i++) mass(m,-14.92+i*.42,-.36,-2.56,.44,.97-i*.17,2.18,ashlar)
}

export function nabiDaud(m: MeshBuilder) {
  // The vaulted upper room stands beside the earlier mosque. The smaller
  // seventeenth-century domed addition is deliberately absent.
  house(m,3.8,-5.42,18.47,11.36,11.31,ashlar)
  for (let i = -1; i <= 1; i++) {
    for (const z of [-8.12,-2.72]) dome(m,3.8+i*5.81,11.58,z,2.58,.9,sand,10,4)
    windowBay(m,3.8+i*5.81,6.95,.26,1.45,3.39,true)
    windowBay(m,3.8+i*5.81,.32,.26,1.84,3.73,false,timber,.19)
  }
  wing(m,-11.92,-5.23,12.53,12.06,10.39,0,true)
  m.push(-9.54,10.48,-6.72)
  mass(m,0,0,0,4.51,2.08,4.51,honey)
  m.cylinder(0,6.95,0,1.14,1.57,9.81,14,ashlar)
  for (const y of [2.32,10.91]) m.cylinder(0,y,0,1.62,1.67,.29,14,chalk)
  m.cylinder(0,11.87,0,2.24,1.43,1.16,14,honey)
  m.cylinder(0,12.54,0,2.3,2.23,.26,14,chalk)
  for (let i = 0; i < 14; i++) {
    m.push(0,0,0,i*pi/7)
    mass(m,0,12.58,2.12,.12,1.04,.13,timber)
    mass(m,0,13.59,2.12,.99,.13,.12,timber)
    m.pop()
  }
  m.cylinder(0,13.77,0,1.11,1.22,2.73,14,sand)
  m.cylinder(0,17.83,0,.05,1.29,5.52,14,honey)
  finial(m,0,20.53,0,.39)
  m.pop()
  m.push(4,0,2.48)
  arcade(m,4,4.34,3.17,1.79,.9,chalk,ashlar)
  m.pop()
  mass(m,4,5.5,1.51,18.39,.42,3.29,ashlar)
  wing(m,-14.02,11.54,22.11,7.85,7.34,pi/2)
  wing(m,12.2,16.81,14.51,7.05,6.79,-pi/2,true)
  wing(m,-1.24,23.55,18.23,7.34,6.31,pi)
  mass(m,-.91,-.62,12.16,18.21,.66,20.63,sand)
}

export function ascent(m: MeshBuilder) {
  // The freestanding hilltop shrine and a worn octagonal enclosure.
  m.cylinder(0,2.08,0,4.09,4.09,5.93,8,sand,pi/8)
  for (let j = 0; j < 8; j++) {
    m.push(0,0,0,j*pi/4)
    for (const s of [-1,1]) column(m,1.33*s,3.84,2.94,.13,grey)
    arch(m,0,2.94,3.99,2.56,1.27,.26,.18,chalk,honey,.11)
    if (j === 6) windowBay(m,0,0,3.84,1.42,2.4,false,timber)
    if (j%2) windowBay(m,0,2.37,3.84,.59,1.44)
    if (j === 6) {
      for (const side of [-1,1]) mass(m,4.74*side,-2.2,19.68,6.87,5.46,.95,honey)
    } else mass(m,0,-2.2,19.68,16.64,5.6-.44*(j%3),.97,ashlar)
    m.pop()
  }
  m.cylinder(0,5.14,0,4.36,4.3,.27,8,chalk,pi/8)
  m.cylinder(0,5.84,0,3.49,3.49,1.28,12,ashlar)
  dome(m,0,6.38,0,3.47,3.17,ashlar,16,6)
}

export function mary(m: MeshBuilder) {
  // Only the stair portal and remnants above the crypt survived here.
  house(m,0,-2.31,12.61,7.91,5.07,ashlar)
  face(m,0,.06,.25,3.41,3.28,1.98,shadow,.22)
  for (let j = 0; j < 3; j++) {
    const w = 3.45+.64*j
    arch(m,0,3.34,.41+.19*j,w,1.98+.32*j,.31,.18,chalk,honey,.22)
    for (const s of [-1,1]) column(m,(w/2+.15)*s,.31+.19*j,3.32,.143,j === 1 ? grey : chalk)
  }
  arch(m,0,3.34,1.01,7.85,3.98,.38,.69,ashlar,honey,.21)
  for (const s of [-1,1]) {
    column(m,s*4.1,.76,3.38,.24)
    mass(m,s*7.86,-3.74,6.07,.87,6.68,16.44,ashlar)
  }
  mass(m,0,-.51,7.65,15.42,.56,14.94,0xbba688)
  for (let i = 0; i < 7; i++) mass(m,0,-1.22,11.65+i*.49,14.94,1.39+i*.22,.49,sand)
}

export function kidron(m: MeshBuilder) {
  for (const j of [-1,1]) {
    m.push(j === -1 ? 2.2 : -2.2,0,j*33.03,.13)
    const w = j === -1 ? 6.92 : 5.91
    mass(m,0,-3.31,0,w+.42,5.7,w+.42,honey)
    mass(m,0,2.37,0,w,4.31,w,ashlar)
    mass(m,0,6.68,0,w+.58,.46,w+.58,sand)
    mass(m,0,7.14,0,w+.82,.4,w+.82,honey)
    for (let i = 0; i < 4; i++) {
      m.push(0,0,0,i*pi/2).push(0,2.38,w*.5)
      for (const x of [-w*.37,-w*.15,w*.15,w*.37]) column(m,x,0,4.27,.24,sand)
      m.pop().pop()
    }
    if (j === -1) {
      m.cylinder(0,9.16,0,3.02,3.43,3.42,18,sand)
      m.cylinder(0,11.13,0,3.62,3.29,.54,18,honey)
      m.cylinder(0,12.91,0,1.43,3.31,3.11,18,ashlar)
      m.cylinder(0,15.49,0,.79,1.43,2.12,18,ashlar)
      m.cylinder(0,17.47,0,.67,.79,1.84,18,sand)
      m.cylinder(0,18.61,0,.96,.64,.52,12,honey)
    } else m.cylinder(0,9.73,0,0,4.94,4.41,4,ashlar,pi/4)
    m.pop()
  }
}
