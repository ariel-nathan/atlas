import type { MeshBuilder, V3 } from '../../../mesh.ts'
import { arcade, arch, ashlar, chalk, column, dome, face, grey, honey, house, lead, mass,
         minaret, panel, pi, roof, roundel, sand, seam, shadow, timber, umber, windowBay } from './stone.ts'

const brown = 0x9d856a, cream = 0xdacfb7, porphyry = 0x646956

// Two nested, hollow surfaces leave a real oculus above the rotunda.
function anastasis(m: MeshBuilder) {
  m.push(-16.1,0,-4.19)
  m.cylinder(0,5.62,0,19.22,19.3,14.22,32,ashlar)
  m.cylinder(0,12.78,0,19.52,19.4,.41,32,chalk)
  // The edge of the gallery remains visible above the surrounding rooms.
  for (let i = -12; i <= -1; i++) {
    m.push(0,0,0,(i+.5)*pi/16)
    mass(m,0,1.12,19.12,.48,11.55,.61,honey)
    mass(m,1.82,8.68,19.11,1.17,2.31,.47,brown)
    panel(m,1.82,8.98,19.356,.84,1.89,honey)
    mass(m,1.82,8.47,19.15,3.81,.24,.57,ashlar)
    m.pop()
  }
  m.cylinder(0,13.94,0,12.89,19.45,2.01,32,0xb3a188)
  m.cylinder(0,18.3,0,12.96,12.96,7.67,24,sand,pi/24)
  for (let i = 0; i < 24; i++) {
    m.push(0,0,0,i*pi/12)
    windowBay(m,0,15.68,12.9,1.53,4.62,false,i%4 ? shadow : brown)
    mass(m,1.68,14.93,12.84,.42,6.54,.44,honey)
    m.pop()
  }
  m.cylinder(0,21.49,0,13.19,13.12,.31,32,brown)
  m.cylinder(0,21.87,0,13.42,13.18,.43,32,cream)
  m.cylinder(0,22.11,0,12.78,12.96,.11,32,shadow)
  const n = 32
  for (let j = 0; j < n; j++) {
    const v = (i: number,y: number,r: number): V3 => {
      const a = i*2*pi/n
      return [r*Math.sin(a),y,r*Math.cos(a)]
    }
    const a = v(j,22.07,13.34), b = v(j+1,22.07,13.34)
    const c = v(j+1,32.34,2.67), d = v(j,32.34,2.67)
    m.quad(a,b,c,d,j%4 === 0 ? 0x6e6963 : 0x776f65)
    m.quad(v(j,32.11,2.67),v(j+1,32.11,2.67),v(j+1,21.84,13.34),v(j,21.84,13.34),umber)
    m.quad(a,v(j,21.84,13.34),v(j+1,21.84,13.34),b,brown)
    m.quad(d,c,v(j+1,32.47,2.4),v(j,32.47,2.4),seam)
    m.quad(v(j,32.47,2.4),v(j+1,32.47,2.4),v(j+1,31.67,2.4),v(j,31.67,2.4),timber)
    m.beam(a,d,.115,seam)
    if (j%2 === 0) {
      m.beam(v(j,22,12.91),v(j,31.96,2.48),.23,timber)
      m.beam(v(j,29.84,3.51),v(j+2,29.84,3.51),.16,umber)
    }
  }
  m.pop()
}

function belfry(m: MeshBuilder) {
  m.push(-3.25,0,17.05)
  house(m,0,0,8.76,16.71,9.05,honey)
  for (let i = 0; i < 4; i++) {
    m.push(0,0,0,pi*i/2)
    for (const x of [-1.79,1.79]) windowBay(m,x,10.37,4.57,1.75,4.56,false,shadow)
    for (const sign of [-1,1]) mass(m,sign*3.72,0,4.42,.69,16.72,.75,ashlar)
    m.pop()
  }
  // The 1719 reduction left a broken summit. Just one upper stage is
  // suggested. Broken tooth heights are conjectural.
  for (let side = 0; side < 4; side++) {
    m.push(0,16.97,0,pi*side/2).push(0,0,3.93)
    arcade(m,2,3.91,3.18,1.68,.86,cream,honey,true,true)
    for (const x of [-3.89,3.89]) mass(m,x,.1,0,.72,5.53,.84,sand)
    for (let j = -4; j <= 4; j++) {
      const k = (j*11 + side*5 + 48)%7
      mass(m,j*.92,5.58,0,.92,.044+.12*k,.92,k%3 ? ashlar : honey)
      if (k > 4) mass(m,j*.92+.13,5.6+.12*k,0,.68,.27,.71,brown)
    }
    m.pop().pop()
  }
  mass(m,0,17.18,0,8.96,.34,8.96,brown)
  mass(m,0,17.52,0,7.56,.04,7.56,shadow)
  m.pop()
}

function doubleDoor(m: MeshBuilder) {
  m.push(9.48,0,15.64)
  mass(m,0,-1.31,-1.37,16.81,17.78,2.69,ashlar)
  for (const sign of [-1,1]) {
    const x = 3.38*sign
    face(m,x,.01,.017,4.56,4.96,2.42,sign < 0 ? shadow : brown)
    if (sign < 0) {
      for (const dx of [-1.03,1.03]) {
        panel(m,x+dx,0,.066,2.02,4.38,timber)
        for (let j = 0; j < 6; j++) panel(m,x+dx+(j-2.5)*.33,.11,.085,.027,4.19,umber)
        for (let j = 0; j < 4; j++) panel(m,x+dx,.46+j*1.14,.098,2.02,.091,shadow)
      }
    } else {
      for (let j = 0; j < 8; j++) panel(m,x,.11+.55*j,.08,4.36,.51,j%3 ? honey : sand)
    }
    for (let j = 0; j < 3; j++) {
      arch(m,x,4.97,.17+j*.19,4.54+j*.52,2.42+.26*j,.27,.17,
        j%2 ? sand : cream,j === 2 ? honey : ashlar,0,0,16)
    }
    mass(m,x,4.38,.15,4.82,.54,.44,cream)
    for (let j = -5; j <= 5; j++) roundel(m,x+j*.391,4.65,.392,.133,j%2 ? honey : ashlar,8)
    windowBay(m,x,9.76,.05,3.69,5.35,true,shadow)
    arch(m,x,13.01,.13,4.14,2.41,.35,.12,cream,honey,0,0,14)
    mass(m,x,9.36,.16,5.11,.33,.47,cream)
  }
  for (const x of [-6.72,0,6.72]) {
    for (let j = -1; j <= 1; j++) {
      column(m,x+j*.43,.31,4.98,.183,j ? cream : porphyry)
    }
    mass(m,x,4.77,.3,1.59,.28,.82,chalk)
    mass(m,x,9.31,.06,.62,6.88,.34,sand)
  }
  mass(m,0,8.69,.17,16.92,.4,.65,cream)
  mass(m,0,16.21,.08,17.02,.36,.52,chalk)
  for (let j = -9; j <= 9; j++) mass(m,j*.85,8.36,.18,.31,.4,.41,honey)
  m.pop()
}

function choir(m: MeshBuilder) {
  house(m,13,-3.1,31.4,14.91,34.31)
  m.cylinder(29.51,6.68,-3.1,13.93,13.93,16.31,24,sand)
  m.cylinder(29.51,15.31,-3.1,11,14.09,1.12,24,honey)
  m.cylinder(29.51,16.22,-3.1,8.03,8.03,5.72,18,ashlar)
  dome(m,29.51,19.01,-3.1,8.17,3.57,lead,18,5)
  for (const a of [-.91,0,.91]) {
    m.push(29.5,0,-3.1,a+pi/2)
    m.cylinder(0,5.68,13.61,4.02,4.02,14.13,12,ashlar)
    dome(m,0,12.72,13.61,4.21,1.93,sand,12,4)
    windowBay(m,0,5.82,17.64,1.57,4.43)
    m.pop()
  }
  for (const s of [-1,1]) roof(m,14,15.17,-3.1+s*10.01,11.94,3.26,17.87,lead)
  m.push(15.48,0,-4.14)
  mass(m,0,15,0,18.72,5.03,18.72,sand)
  m.cylinder(0,21.33,0,9.54,9.54,5.58,12,honey,pi/12)
  for (let j = 0; j < 12; j++) {
    m.push(0,0,0,j*pi/6)
    windowBay(m,0,20.52,9.24,1.57,2.85)
    m.pop()
  }
  m.cylinder(0,24.19,0,9.82,9.82,.45,16,chalk)
  dome(m,0,24.37,0,9.43,7.96,lead,24,8,seam)
  m.pop()
}

export function church(m: MeshBuilder) {
  anastasis(m)
  choir(m)
  doubleDoor(m)
  belfry(m)
  // The open parvis, flanking chapels and the surviving stair porch.
  mass(m,10.1,-.39,26.45,17.49,.43,21.6,0xc9b79d)
  for (let i = 0; i < 3; i++) {
    const z = 25.11+5.26*i
    house(m,-3.5,z,9.85,9.38,5.25,ashlar)
    dome(m,-3.51,9.62,z,2.57,1.42,sand,10,4)
    m.push(1.45,0,z,pi/2)
    windowBay(m,0,.28,0,1.78,3.98,false,timber)
    windowBay(m,0,5.46,0,1.34,2.49)
    m.pop()
    m.push(-8.46,0,z,-pi/2)
    windowBay(m,0,3.84,0,1.31,2.96,false,shadow)
    m.pop()
  }
  house(m,23.88,20.27,8.86,12.34,14.08,honey)
  house(m,17.71,17.14,5.48,6.27,4.53,sand)
  m.push(17.71,6.47,18.94)
  arcade(m,1,4.59,2.34,2.04,.53,chalk,honey,true)
  m.pop()
  mass(m,17.71,11.26,17.4,5.74,.39,4.86,sand)
  dome(m,17.71,11.61,17.4,2.46,1.81,lead,12,4)
  for (let i = 0; i < 20; i++) mass(m,17.92,-.21,19.6+i*.36,3.26,6.66-i*.32,.37,ashlar)
  m.box(16.26,3.73,23.04,.29,.54,9.7,chalk,0,.724)
  // The later court-side frontage has yet to be built.
  mass(m,19.64,-2,31.91,1.01,5.44,10.21,honey)
  mass(m,19.64,3.43,31.91,1.11,.31,10.34,sand)
  house(m,-18.79,19.58,18.56,9.72,10.27,honey)
  house(m,-1.99,-24.91,31.5,9.67,9.74)
  house(m,22.16,-24.54,16.72,8.42,8.5,honey)
  for (const x of [21.73,25.93]) {
    windowBay(m,x,8.68,27.34,1.37,2.46,true)
    roundel(m,x,5.99,27.38,.52,shadow)
  }
  m.push(19.08,0,31.91,-pi/2)
  windowBay(m,0,.04,0,2.11,3.15,false,timber)
  arch(m,0,1.98,.12,2.26,1.18,.22,.14,cream,sand)
  m.pop()
  for (const x of [-25.37,-21.28,-17.19,-13.1]) {
    windowBay(m,x,5.08,24.74,1.42,2.37,true)
    if (x > -19) windowBay(m,x,.07,24.74,1.96,3.67,false,timber)
  }
  for (let i = 0; i < 4; i++) {
    m.push(-25.54+i*4.48,0,15.32,pi)
    windowBay(m,0,3.17,0,1.29,3.11)
    m.pop()
  }
  dome(m,-22.1,9.95,19.54,3.97,1.74,sand,10,4)
  m.push(0,0,-29.82,pi)
  for (let j = -3; j <= 3; j++) {
    windowBay(m,j*4.48,4.68,0,1.57,2.84,true)
  }
  m.pop()
  // Two older minarets frame the church and its court.
  house(m,4.08,41.97,14.12,6.14,7.61,ashlar)
  face(m,4.13,.11,45.81,2.54,2.61,1.24,timber,.21)
  arch(m,4.13,2.72,45.93,2.54,1.24,.32,.18,cream,ashlar,.21)
  for (const x of [-.27,8.24]) windowBay(m,x,1.62,45.81,1.46,2.61,true)
  minaret(m,7.41,40.16,19.71,3.51)
  minaret(m,-3.51,-29.51,24.6,3.72)
}

export function muristan(m: MeshBuilder) {
  // Remnants of the hospital quarter occupy only parts of the ground.
  // No complete hospital plan can be recovered for the chosen date.
  m.push(-12,0,-15,.13)
  arcade(m,5,4.86,3.38,2.19,1.1,honey,ashlar)
  mass(m,-2.37,-2,6.84,22.43,6.43,1.28,honey)
  mass(m,10.89,-2,4.6,1.13,6.83,8.95,ashlar)
  for (const dx of [-9.23,-4.57,.12]) {
    m.cylinder(dx,3.76,3.28,2.37,2.37,6.79,10,honey,0,pi/2)
  }
  m.pop()
  m.push(27,0,4,-pi/2-.06)
  arcade(m,3,4.88,3.12,2.14,1.26,sand,ashlar,true)
  mass(m,7.31,-1.33,-3.17,1.3,6.52,6.63,honey)
  m.pop()
  for (const [x,z,w,d,h] of [
    [-29,12,1.2,29,2.31],[-20,25,18,1.33,2.85],[4,26,14,1.41,1.18],
    [14,21,1.71,9,3.85],[-37,-3,1.28,20,1.53],[8,-21,13,1.31,2.91],
    [10,-17,1.62,7.7,1.78],[-22,5,14,1.55,1.27],[36,-13,11,1.11,3.23]
  ]) {
    mass(m,x,-1.98,z,w,h+1.98,d,honey)
    mass(m,x-w*.17,h,z+d*.13,.57*w,.35,.69*d,ashlar)
  }
  for (let i = 0; i < 6; i++) {
    const x = i%3*10.6-10.65, z = i < 3 ? 6 : 15
    mass(m,x,-1.88,z,2.58,3.14+i%3*.74,2.58,ashlar)
    m.cylinder(x,1.68+i%3*.74,z,.71,.76,.87+i%2*.55,10,grey)
  }
  for (let i = 0; i < 57; i++) {
    const a = i*1.73
    mass(m,18.2*Math.sin(a)+1.7*i%5,-.6,16.13*Math.cos(a)+(i%3)*4.71,1.11,.79+i%5*.08,.67,
      i%3 ? honey : ashlar,a)
  }
  house(m,-40,16.11,8.45,6.47,13.21,sand,.17,2.8)
  dome(m,-39.94,6.7,16.23,3.54,1.72,sand,10,3)
}
