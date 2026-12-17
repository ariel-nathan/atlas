import type { MeshBuilder } from '../../../mesh.ts'
import { arcade, arch, ashlar, chalk, dome, face, honey, house, lead, mass, panel,
         pi, roof, sand, shadow, shaft, timber, umber, windowBay } from './stone.ts'
import { cypress, range } from './precincts.ts'

function olive(m: MeshBuilder, x: number, z: number, k: number) {
  m.push(x,0,z,k)
  const save = m.material
  m.material = 0
  m.cylinder(0,.4,0,.27,.48,1.94,7,umber)
  for (let i = 0; i < 3; i++) {
    m.push(0,0,0,i*2*pi/3)
    m.beam([0,1.22,0],[.22,3.14+.43*i,1.41],.34,timber)
    m.sphere(.22,3.21+.52*i,1.43,2.24,1.87,2.17,[0x728055,0x5e7348,0x838562][i],6)
    m.pop()
  }
  m.material = save
  m.pop()
}

export function orchard(m: MeshBuilder) {
  // Wilson's isolated two-part rectangle in the orchard, with an attached
  // yard to the east. Pitch and opening pattern are estimates.
  range(m,-5.28,0,0,14.82,15.22,9.07,3,sand)
  house(m,5.17,-4.51,6.21,4.08,6.21,honey)
  dome(m,5.17,4.32,-4.51,2.83,1.37,sand,10,4)
  mass(m,7.53,-1.51,1.39,10.87,1.57,12.48,0xb6a37d)
  for (const dz of [-7.43,7.43]) mass(m,7.51,-2.44,dz,11.02,4.61,.66,honey)
  mass(m,12.64,-2.44,-2.46,.68,4.6,9.67,ashlar)
  mass(m,12.64,-2.44,6.37,.68,4.61,1.66,ashlar)
  arch(m,9.96,2.22,7.8,2.19,.94,.29,.73,chalk,honey)
  for (const x of [8.73,11.19]) mass(m,x,.17,7.42,.37,2.08,.74,chalk)
  m.push(2.16,0,0,pi/2)
  windowBay(m,-2.63,.04,0,2.05,3.16,false,timber)
  for (const x of [-4.41,-1.32,2.01,5.06]) windowBay(m,x,5.88,0,1.33,2.14,true)
  m.pop()
  m.push(-12.73,0,0,-pi/2)
  for (const x of [-4.48,0,4.48]) windowBay(m,x,5.31,0,1.42,2.67,true)
  m.pop()
  // A court cistern mouth and roof parapets.
  m.cylinder(6.8,.36,1.44,.77,.84,.72,9,honey)
  m.cylinder(6.8,.74,1.44,.83,.83,.14,9,chalk)
  m.cylinder(6.8,.814,1.44,.53,.53,.021,9,shadow)
  for (const side of [-1,1]) {
    mass(m,-5.28+side*7.24,9.27,0,.31,.65,15.21,ashlar)
    mass(m,-5.28,9.27,side*7.44,14.88,.65,.33,ashlar)
  }
  for (const x of [-10.27,-5.34,-.41]) {
    for (const z of [-4.23,4.12]) dome(m,x,9.31,z,2.42,.71,ashlar,8,3)
  }
  // The tradition of a pine at Karm al-Khalili is commemorated by a
  // single umbrella crown. Its age and exact location are unknown.
  m.cylinder(-16.59,3.22,8.11,.23,.47,8.12,8,umber)
  for (let i = 0; i < 6; i++) {
    m.push(-16.59,6.33,8.11,i*pi/3)
    m.beam([0,-.3,0],[0,2,2.84],.36,umber)
    m.sphere(0,2.11+(i%3)*.34,2.33,2.41,1.34,2.79,i%2 ? 0x475f43 : 0x516543,7)
    m.pop()
  }
  m.sphere(-16.59,9.57,8.11,3.16,1.22,3.12,0x526943,7)
  for (const [x,z] of [[-17.23,-6.18],[-10.4,-13.04],[2.18,-13.61],[13.24,-11.38],[16.91,-1.56],[13.69,12.86]]) {
    olive(m,x,z,x+z)
  }
  // Grapevine arbor sheltering the south side of the upper house.
  for (const z of [8.03,11.99]) {
    for (const x of [-11.71,-5.44,.83]) mass(m,x,-.67,z,.15,4.41,.15,timber)
    mass(m,-5.44,3.68,z,12.95,.24,.17,umber)
  }
  for (let i = 0; i < 9; i++) {
    const x = -11.68+i*1.56
    mass(m,x,3.88,10.17,.12,.12,4.74,timber)
    m.sphere(x,4.02,10.44+Math.sin(i)*.46,1.55,.47,2.19,i%2 ? 0x717543 : 0x7c813e,5)
  }
}

export function samwil(m: MeshBuilder) {
  // The three bays which span the main hall meet an entrance chamber
  // on the east. The second hall is immediately to its south.
  house(m,-4.41,0,23.61,10.48,13.65,sand,0,4.12)
  for (const side of [-1,1]) {
    m.push(-4.41,0,6.86*side,side === 1 ? 0 : pi)
    for (let i = -1; i <= 1; i++) {
      windowBay(m,i*7.22,6.09,0,1.69,3.19,true)
      windowBay(m,i*7.22,1.02,0,.92,1.61,false,honey)
    }
    for (const x of [-10.94,-3.69,3.69,10.94]) mass(m,x,-2.4,0,.97,12.67,1.27,honey)
    m.pop()
  }
  for (let i = -1; i <= 1; i++) dome(m,-4.41+7.56*i,10.73,0,3.44,1.51,ashlar,10,3)
  house(m,11.43,-2.44,8.34,9.36,8.74,ashlar)
  house(m,11.76,6.58,9.27,8.73,9.44,honey)
  dome(m,11.76,8.99,6.58,4.12,1.64,sand,10,4)
  m.push(15.63,0,-2.4,pi/2)
  windowBay(m,0,.1,0,2.84,4.34,false,timber,.2)
  for (let j = 0; j < 2; j++) arch(m,0,2.83,.25+j*.12,3.24+j*.61,1.75+j*.28,.32,.21,chalk,honey,.23)
  panel(m,0,5.74,.11,2.8,.72,chalk)
  m.pop()
  m.push(13.56,9.62,.28)
  shaft(m,13.16,2.68,10.05)
  m.pop()
  range(m,-4.36,11.11,pi,21.88,6.67,6.27,5)
  range(m,-11.21,-11.12,0,11.36,6.39,5.41,3,honey)
  for (let i = 0; i < 3; i++) dome(m,-11.61+i*7.31,6.53,11.09,3.08,1.31,sand,10,3)
}

function chapel(m: MeshBuilder, d: number) {
  house(m,0,0,20.08,6.28,d,ashlar)
  house(m,0,0,20.07,9.06,d*.44,sand)
  roof(m,0,9.31,0,d*.48,1.51,20.63,lead,pi/2)
  for (const sign of [-1,1]) {
    m.push(0,0,d*.5*sign,sign < 0 ? pi : 0)
    for (const dx of [-7.62,-2.07,3.15,7.93]) windowBay(m,dx,2.67,.04,1.04,2.51)
    m.pop()
  }
  m.push(-10.08,0,0,-pi/2)
  face(m,0,.02,0,2.31,2.49,1.29,timber)
  arch(m,0,2.51,.23,2.31,1.29,.34,.27,chalk,ashlar,0)
  windowBay(m,0,5.82,0,1.46,2.58)
  m.pop()
}

export function cross(m: MeshBuilder) {
  mass(m,0,-2.89,0,46.6,2.91,38.42,0xc4b496)
  range(m,-19.88,0,pi/2,39.62,7.48,9.27,7)
  range(m,19.88,0,-pi/2,39.62,7.48,7.72,7,honey)
  range(m,0,-16.15,0,32.49,7.38,10.19,6)
  range(m,0,16.15,pi,32.49,7.38,8.28,6,sand)
  m.push(1.72,0,-.53)
  chapel(m,13.32)
  for (const j of [-1,0,1]) {
    const r = j ? 1.79 : 2.87
    m.cylinder(9.8,3.42,j*4.67,r,r,8.08,10,sand)
    dome(m,9.8,7.43,j*4.67,r,1.6,lead,10,3)
  }
  house(m,3.07,0,6.83,10.53,13.68,ashlar)
  m.cylinder(3.07,12.03,0,3.71,3.89,2.61,12,honey,pi/12)
  for (let j = 0; j < 12; j++) {
    m.push(3.07,0,0,j*pi/6)
    face(m,0,11.24,3.7,.67,1.18,.38,shadow)
    m.pop()
  }
  m.cylinder(3.07,13.42,0,3.98,3.98,.21,12,chalk,pi/12)
  dome(m,3.07,13.51,0,3.87,3.87,lead,16,6)
  m.pop()
  m.push(0,0,9.26,pi)
  arcade(m,5,5.48,3.01,1.93,1.09,honey,chalk,true)
  mass(m,0,5.68,-1.63,28.68,.48,4.82,sand)
  m.pop()
  cypress(m,-12.42,-8.51,9.25)
  cypress(m,12.43,-8.63,11.79)
}

export function elias(m: MeshBuilder) {
  mass(m,0,-2.14,0,38.8,2.2,34.56,0xc4b595)
  range(m,-16.43,0,pi/2,34.92,6.16,8.32,6)
  range(m,16.43,0,-pi/2,34.92,6.16,7.17,6,honey)
  range(m,0,-14.73,0,26.82,6.17,7.83,5)
  range(m,0,14.73,pi,26.82,6.17,6.24,5,sand)
  m.push(0,0,-5.38)
  chapel(m,9.25)
  m.cylinder(9.8,3.25,0,2.41,2.41,7.83,10,sand)
  dome(m,9.8,7.15,0,2.42,1.41,lead,10,4)
  m.pop()
  m.push(-19.56,0,4.86,-pi/2)
  windowBay(m,0,.01,0,2.21,3.26,false,timber,.13)
  arch(m,0,1.99,.13,2.52,1.42,.28,.22,chalk,honey,.13)
  m.pop()
  olive(m,-8.83,4.92,.6)
  olive(m,8.83,7.12,.4)
  m.cylinder(0,.39,5.46,.93,1.11,.81,10,honey)
  m.cylinder(0,.81,5.46,1.04,1.04,.14,10,chalk)
  m.cylinder(0,.888,5.46,.74,.74,.016,10,shadow)
}
