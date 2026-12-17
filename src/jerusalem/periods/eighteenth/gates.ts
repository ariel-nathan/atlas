import type { MeshBuilder } from '../../../mesh.ts'
import { arcade, arch, ashlar, chalk, dome, face, grey, honey, house, mass, panel, pi,
         roundel, sand, shaft, shadow, timber, umber, windowBay } from './stone.ts'
import { sabil } from './water.ts'

type Gate = 'khalil' | 'amud' | 'asbat' | 'zion' | 'maghariba'

function medallion(m: MeshBuilder, x: number, y: number, z: number, r: number) {
  roundel(m,x,y,z,r,honey)
  roundel(m,x,y,z+.09,r*.82,chalk)
  for (let j = 0; j < 8; j++) {
    const angle = j*pi/4
    m.box(x+.42*r*Math.sin(angle),y+.42*r*Math.cos(angle),z+.16,.11*r,.58*r,.07,sand,0,0,-angle)
  }
  roundel(m,x,y,z+.18,r*.21,honey)
}

function ashlarBays(m: MeshBuilder, x: number, z: number, w: number, h: number) {
  for (let j = 0; j < h; j++) {
    const width = w/Math.ceil(w/1.45)
    for (let i = 0; i < Math.ceil(w/width-.0001); i++) {
      const k = (7*j + i*23 + 3*i*j)%13
      if (k > 3) continue
      panel(m,x-w/2+width*(i+.5),j+.11,z,width-.032,.83,k === 0 ? 0xc59f72 : 0xd0bc9b)
    }
  }
}

function carving(m: MeshBuilder, x: number, y: number, orientation: number) {
  // A restrained stone relief on the eastern facade.
  m.push(x,y,0,orientation === -1 ? pi : 0)
  const c = 0xbda57e
  m.sphere(0,0,0,.68,.24,.095,c,8)
  m.sphere(.57,.21,0,.26,.24,.113,c,6)
  for (const d of [-.38,.43]) m.beam([d,0,0],[d+.13,-.39,0],.112,c)
  m.beam([-.49,0,0],[-.87,.37,0],.08,c)
  m.beam([-.87,.37,0],[-.5,.57,0],.08,c)
  m.pop()
}

// Civic arch and inscription panel. Dimensions are visual approximations
// to the masonry silhouette and the broad differences between the streets.
function gate(m: MeshBuilder, kind: Gate) {
  const small = kind === 'maghariba'
  const broad = kind === 'amud', bent = kind === 'khalil'
  const span = small ? 2.29 : broad ? 5.19 : 4.26
  const h = small ? 11.9 : broad ? 15.91 : bent ? 13.96 : 13.23
  const w = small ? 8.08 : broad ? 14.08 : bent ? 13.82 : 13.27
  const d = small ? 6.45 : bent ? 12.21 : 8.43
  const rise = small ? 1.2 : 2.33, spring = small ? 2.83 : 4.28
  const z = d*.5, q = (w+span)*.25, pier = (w-span)*.5
  for (const side of [-1,1]) {
    if (bent && side < 0) {
      mass(m,-q,-1.78,z-1.17,pier,h+1.78,2.34,ashlar)
      mass(m,-q,spring+rise,-1.16,pier,h-spring-rise,d-2.34,sand)
    } else mass(m,q*side,-2.15,0,pier,h+2.15,d,ashlar)
    ashlarBays(m,q*side,z+.026,pier,h-1)
    mass(m,(span/2+.15)*side,-.44,z+.07,.39,spring+.45,.39,honey)
    mass(m,(span/2+.21)*side,spring-.24,z+.09,.61,.24,.55,chalk)
  }
  arch(m,0,spring,z,span,rise,.74,d,ashlar,honey,.14,h,14)
  arch(m,0,spring,z+.16,span,rise,.48,.21,chalk,ashlar,.14,0,14)
  if (bent) {
    mass(m,0,-1.7,-z+.91,w,h+1.7,1.82,sand)
    m.push(-w/2-.05,0,-.37,-pi/2)
    arch(m,0,4.22,0,5.11,2.4,.51,.58,ashlar,honey,.14,7.36)
    for (const side of [-1,1]) mass(m,side*2.84,-1.38,-.21,.54,5.65,.61,sand)
    m.pop()
  }
  const high = spring+rise+.84
  mass(m,0,high,z+.083,span+.88,1.17,.25,honey)
  panel(m,0,high+.12,z+.228,span+.61,.92,chalk)
  mass(m,0,high+1.16,z+.16,span+1.02,.17,.35,sand)
  if (!small) {
    arch(m,0,spring+.31,z+.086,span+3.61,rise+3.61,.31,.12,honey,sand,.3,0,20)
    for (const side of [-1,1]) {
      mass(m,(span/2+1.96)*side,.49,z+.049,.31,spring-.1,.23,honey)
      medallion(m,(span/2+2.09)*side,high+.25,z+.132,.61)
      if (kind === 'asbat') for (const a of [3.21,5.21]) {
        m.push(0,0,z+.19)
        carving(m,side*a,high-1.37,-side)
        m.pop()
      }
    }
    medallion(m,0,h-1.65,z+.18,.51)
  }
  mass(m,0,h-.45,0,w+.21,.26,d+.16,honey)
  mass(m,0,h-.19,0,w+.28,.24,d+.28,sand)
  // The covered street remains lower than the broad masonry crown.
  mass(m,0,h-.13,0,w-.09,.14,d-.13,ashlar)
  if (broad) {
    for (const side of [-1,1]) {
      house(m,side*11.52,.93,9.34,16.97,12.34,sand)
      ashlarBays(m,side*11.52,7.124,9.3,16)
      for (let i = -1; i <= 1; i++) {
        medallion(m,side*11.52+2.6*i,11.9+(i === 0 ? 1.3 : 0),7.22,.46)
      }
      for (const a of [9.28,14.82]) mass(m,side*11.52,a,.93,9.56,.23,12.68,chalk)
      for (const edge of [-1,1]) mass(m,side*11.52+edge*4.18,.17,7.18,.35,14.59,.29,honey)
    }
    for (let i = 0; i < 9; i++) {
      m.box((i-4)*.97,12.29,z+.17,.61,.61,.16,honey,0,0,pi/4)
      m.box((i-4)*.97,12.29,z+.27,.42,.42,.14,chalk,0,0,pi/4)
    }
  }
}

export function jaffa(m: MeshBuilder) { gate(m,'khalil') }
export function damascus(m: MeshBuilder) { gate(m,'amud') }
export function zion(m: MeshBuilder) { gate(m,'zion') }
export function sahira(m: MeshBuilder) {
  house(m,0,0,8.31,11.3,8.94,ashlar,0,3)
  ashlarBays(m,0,4.488,8.31,11)
  m.push(-4.18,0,2.55,-pi/2)
  face(m,0,0,0,2.19,2.48,1.3,timber,.18)
  for (const dir of [-1,1]) {
    panel(m,dir*.52,.02,.01,.99,2.37,umber)
    mass(m,dir*1.28,-.55,.04,.37,3.04,.34,honey)
  }
  arch(m,0,2.48,.18,2.19,1.3,.43,.26,chalk,honey,.18)
  mass(m,0,4.44,.09,2.32,.89,.28,honey)
  panel(m,0,4.56,.24,1.99,.65,chalk)
  m.pop()
  m.push(0,0,-4.51,pi)
  windowBay(m,0,.04,0,2.09,3.78,false,timber,.18)
  m.pop()
}
export function southOpening(m: MeshBuilder) { gate(m,'maghariba') }

export function eastern(m: MeshBuilder) {
  m.push(0,0,0,pi/2-.08)
  gate(m,'asbat')
  m.pop()
  m.push(-12.86,0,-2.28,.15)
  house(m,-1.85,-4.43,11.37,5.77,8.58,ashlar)
  dome(m,-1.95,6.02,-4.47,3.65,1.84,ashlar,12,4)
  sabil(m,'maryam')
  windowBay(m,-4.61,1.74,-.11,1.07,2.58,true)
  m.pop()
}

export function westCourt(m: MeshBuilder) {
  // Only the public skyline and courtyard masses of the historic complex
  // beside the gate. The minaret stands on its southwest corner.
  mass(m,0,-3.68,0,66.5,4.19,69.8,0xb69e78)
  house(m,-29.1,2.8,11.2,13.27,68.9,ashlar,.12,4.72)
  house(m,1.77,-31.02,58.81,12.26,9.48,honey,-.18,4.63)
  house(m,27.64,1.92,11.66,11.53,66.76,sand,-.07,3.92)
  house(m,-9.22,30.52,44.28,10.88,8.22,honey,-.03,4.12)
  house(m,17.15,23.59,24.84,10.47,10.16,ashlar,.58)
  house(m,-25.55,27.11,15.57,16.42,17.23,sand,.1,4.89)
  m.push(-26.13,16.68,28.77)
  shaft(m,12.75,2.95,10)
  m.pop()
  house(m,-19.88,-33.31,16.21,15.7,15.19,sand,-.24)
  house(m,28.61,23.11,15.88,14.07,18.17,ashlar,.1)
  house(m,30.4,-5.5,16.16,14.76,15.47,honey)
  house(m,4.34,-13.41,27.01,8.68,10.01,sand)
  house(m,-13.47,7.61,15.02,7.32,22.48,sand,.26)
  dome(m,-13.61,7.58,10.95,5.27,2.63,ashlar,14,5)
  m.push(0,0,-7.14)
  arcade(m,5,4.31,4.77,2.19,1.38,chalk,sand)
  m.pop()
  for (const x of [-5,4,12]) dome(m,x,8.93,-13.51,3.82,2.19,ashlar,10,4)

  // Joint lines, banded stone and a small gallery facing into the court.
  for (const [x,z,depth,angle,w,h] of [
    [-29.1,2.8,5.6,.12-pi/2,68.9,13.27], [1.77,-31.02,4.74,pi-.18,58.81,12.26],
    [27.64,1.92,5.83,pi/2-.07,66.76,11.53], [-9.22,30.52,4.11,-.03,44.28,10.88],
    [-19.88,-33.31,7.59,pi-.24,16.21,15.7], [30.4,-5.5,8.08,pi/2,15.47,14.76],
    [-25.55,27.11,8.61,.1,15.57,16.42], [28.61,23.11,9.09,.1,15.88,14.07]
  ]) {
    m.push(x,0,z,angle)
    ashlarBays(m,0,depth+.018,w,h-1.5)
    for (const y of [h*.3,h-.96]) mass(m,0,y,depth,w+.14,.22,.38,sand)
    for (let j = -2; j <= 2; j++) {
      panel(m,w*.16*j,h-1.83,depth+.052,.39,.36,chalk)
    }
    m.pop()
  }
  m.push(20.62,.56,-4.02,-pi/2-.07)
  arcade(m,5,4.16,3.48,1.98,1.23,sand,honey)
  mass(m,0,6.22,-1.19,21.51,.89,4.12,ashlar)
  mass(m,0,7.11,-1.21,21.68,.24,4.22,chalk)
  for (let j = -2; j <= 2; j++) windowBay(m,4.16*j,7.77,-1.46,1.46,2.27,false,shadow,.21)
  m.pop()
  m.push(-6.18,.55,25.67,pi-.03)
  for (let j = -3; j <= 3; j++) {
    windowBay(m,j*4.34,6.08,-.44,1.41,2.31,true,shadow,.16)
    if (j%2) windowBay(m,j*4.34,.07,-.43,2.17,4.03,false,timber,.2)
  }
  m.pop()
  m.push(23.21,0,-25.49,-.31)
  house(m,0,0,24.96,23.2,23.74,0xb59b74,0,3)
  for (let i = 0; i < 4; i++) {
    m.push(0,0,0,i*pi/2)
    const d = i%2 ? 12.51 : 11.9
    for (let j = 0; j < 7; j++) {
      for (let k = -4; k <= 4; k++) {
        mass(m,k*2.54,j*1.27+.15,d,2.51,1.23,.27,(k+j)%3 ? honey : ashlar)
      }
    }
    for (let j = -2; j <= 2; j++) {
      windowBay(m,j*4.21,16.32,d+.04,1.91,3.21,false,shadow,.12)
    }
    for (const y of [9.36,15.41,20.68]) mass(m,0,y,d,23.17,.35,.4,ashlar)
    m.pop()
  }
  house(m,0,0,14.79,25.79,14.37,ashlar)
  m.pop()
  m.push(34.37,0,7.4,pi/2)
  face(m,0,.22,.18,4.11,4.27,2.19,timber,.21)
  arch(m,0,4.49,.27,4.11,2.19,.44,.16,chalk,grey,.21)
  mass(m,0,7.33,.09,4.41,.97,.29,chalk)
  m.pop()
}
