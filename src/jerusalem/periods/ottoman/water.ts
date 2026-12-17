import type { MeshBuilder } from '../../../mesh.ts'
import { arcade, arch, ashlar, chalk, column, dome, face, finial, grey, honey, house,
         iron, mass, panel, pi, red, roundel, sand, shadow, timber, umber, water, windowBay } from './stone.ts'

type Sabil = 'sultan'|'wad'|'nazir'|'atm'|'maryam'|'silsila'

// A carved street fountain, in front of its own recessed wall. The plaques
// model the physical stones, with no invented script or translated text.
export function sabil(m: MeshBuilder, kind: Sabil) {
  const plain = kind === 'maryam', round = kind === 'nazir'
  const w = round ? 3.6 : plain ? 3.72 : 3.7
  const h = round ? 3.91 : plain ? 4.72 : 4.62
  const z = kind === 'sultan' ? .75 : .57
  const rise = round ? .84 : 1.14, spring = h-.66-rise
  mass(m,0,-.48,-.35,w,h+.46,2*z-.7,ashlar)
  for (const sign of [-1,1]) {
    const x = sign*(w+1.9)/4
    mass(m,x,-.42,.33,(w-1.9)/2,h+.42,.72,sand)
    mass(m,sign*(w/2-.16),0,.69,.1,h,.11,chalk)
    mass(m,sign*(w/2-.29),0,.7,.052,h,.07,honey)
    mass(m,x,.09,.36,(w-1.82)/2,.36,.78,ashlar)
    mass(m,x,spring-.14,.35,(w-1.8)/2,.14,.82,chalk)
    if (!plain) {
      roundel(m,sign*1.22,h-.92,.755,.205,honey)
      roundel(m,sign*1.22,h-.92,.825,.147,chalk)
    }
    mass(m,sign*.993,.25,.7,.076,spring-.25,.096,chalk)
  }
  arch(m,0,spring,.7,1.90,rise,.65,.73,sand,sand,round ? 0 : .21,h)
  arch(m,0,spring,.734,1.9,rise,.21,0,chalk,plain ? chalk : honey,round ? 0 : .21,0,14)
  arch(m,0,spring,.751,2.30,rise+.21,.051,0,honey,honey,round ? 0 : .21,0,14)
  mass(m,0,h-.1,.09,w+.16,.15,2*z+.16,chalk)
  mass(m,0,h+.05,.09,w+.28,.14,2*z+.24,sand)
  // Backing slab, water outlet, inset inscription stone and basin.
  const back = z-.68
  mass(m,0,.37,back,1.87,spring-.36,.14,ashlar)
  panel(m,0,.48,back+.09,1.51,.88,0xd4c8b5)
  panel(m,0,1.53,back+.095,1.68,.76,honey)
  panel(m,0,1.57,back+.11,1.58,.68,0xd6cfb9)
  roundel(m,0,.865,back+.13,.129,grey)
  roundel(m,0,.865,back+.19,.061,iron)
  if (!plain && !round) {
    for (let j = 0; j < 3; j++) {
      for (let i = j-3; i <= 3-j; i++) {
        const tint = (i+j)%2 ? ashlar : chalk
        m.cylinder(.24*i,2.5+.22*j,back+.13+.06*j,.156,.056,.22,6,tint)
      }
    }
    for (let i = -4; i <= 4; i++) {
      const a = i*.266
      m.beam([0,3.04,back+.23],[.53*Math.sin(a),3.1+.46*Math.cos(a),back+.15],.078,chalk)
    }
  } else face(m,0,2.34,back+.12,1.13,.07,round ? .48 : .91,honey,.2)
  mass(m,0,-.3,.63,2.02,.55,.98,chalk)
  mass(m,0,.25,1.08,2.02,.26,.12,ashlar)
  for (const s of [-1,1]) mass(m,s*.95,.25,.65,.12,.26,.89,ashlar)
  mass(m,0,.24,.59,1.8,.18,.85,water)
}

export function southernFountain(m: MeshBuilder) {
  sabil(m,'sultan')
  for (const s of [-1,1]) {
    mass(m,s*4.82,-1.22,-.47,5.95,1.95,.64,honey)
    mass(m,s*4.82,.68,-.47,5.95,.17,.71,chalk)
  }
  for (let i = -3; i <= 3; i++) mass(m,.72*i,-.2,1.47,.7,.23,.65,i%3 ? ashlar : chalk)
}

export function nazir(m: MeshBuilder) {
  // The fountain marks a turn in al-Wad near the 1540 ribat.
  house(m,0,-3.85,12.8,6.94,7.26)
  sabil(m,'nazir')
  for (const dx of [-3.88,3.88]) {
    windowBay(m,dx,.62,-.18,1.67,2.24,true)
    windowBay(m,dx,4.4,-.18,1.48,1.86,true)
  }
  dome(m,2,-.02+7.28,-3.99,2.95,1.49,ashlar,12,4)
  house(m,-8.64,1.75,4.53,7.13,12.8,ashlar)
  m.push(-6.36,0,2,pi/2)
  for (const x of [-3.8,3.8]) windowBay(m,x,3.2,.08,1.22,2.61,true)
  face(m,0,0,.04,2.68,2.87,1.51,shadow,.18)
  arch(m,0,2.87,.07,2.68,1.51,.32,0,red,chalk,.18)
  m.pop()
}

export function basin(m: MeshBuilder) {
  m.cylinder(0,.05,0,5.7,5.7,.46,24,ashlar)
  m.cylinder(0,.35,0,4.4,4.56,.26,24,honey)
  m.cylinder(0,.79,0,3.88,3.38,.81,24,chalk)
  m.cylinder(0,1.19,0,3.94,3.87,.13,24,sand)
  m.cylinder(0,1.26,0,3.66,3.66,.024,24,water)
  m.cylinder(0,1.55,0,.33,.54,.57,10,chalk)
  m.cylinder(0,1.96,0,1.05,.28,.35,12,ashlar)
  for (let i = 0; i < 16; i++) {
    m.push(0,0,0,i*pi/8)
    mass(m,0,.26,4.94,.74,.48,.68,sand)
    m.pop()
  }
}

export function qaytbay(m: MeshBuilder) {
  mass(m,0,-.81,0,5.7,1.23,5.52,honey)
  mass(m,0,.42,0,4.8,6.42,4.6,ashlar)
  for (let i = 0; i < 4; i++) {
    m.push(0,0,0,i*pi/2)
    const d = i%2 ? 2.42 : 2.32
    for (const h of [1.35,4.51,5.23,6.2]) panel(m,0,h,d,4.55,.19,red)
    panel(m,0,5.48,d,4.29,.46,chalk)
    const door = i === 1
    windowBay(m,0,door ? .45 : 1.31,d+.04,1.98,door ? 4.52 : 3.66,!door,door ? timber : shadow,.2)
    if (!door) {
      mass(m,0,.34,d+.28,2.45,.68,.62,sand)
      mass(m,0,1.02,d+.3,2.44,.09,.71,chalk)
    }
    m.push(2.28,.34,2.28)
    column(m,0,0,6.08,.25,chalk)
    m.pop().pop()
  }
  mass(m,0,6.54,0,5.11,.38,4.94,chalk)
  m.cylinder(0,7.69,0,2.38,2.55,1.57,8,sand,pi/8)
  m.cylinder(0,8.58,0,2.45,2.46,.23,16,honey)
  dome(m,0,8.66,0,2.23,3.82,chalk,16,6,honey)
  finial(m,0,12.22,0,.39)
}

export function qasim(m: MeshBuilder) {
  m.cylinder(0,.08,0,3.78,3.86,.46,8,honey,pi/8)
  m.cylinder(0,1.39,0,2.21,2.39,2.45,8,sand,pi/8)
  for (let i = 0; i < 8; i++) {
    m.push(0,0,0,i*pi/4)
    for (const s of [-1,1]) roundel(m,.46*s,1.04,2.24,.083,umber)
    mass(m,0,.28,2.37,1.87,.35,.57,chalk)
    mass(m,0,.62,2.43,1.72,.03,.39,water)
    m.pop()
  }
  m.cylinder(0,2.67,0,3.49,3.52,.17,8,timber,pi/8)
  m.cylinder(0,3.29,0,.22,3.5,1.11,8,umber,pi/8)
  finial(m,0,3.79,0,.26)
}

export function ashrafiyya(m: MeshBuilder) {
  house(m,0,-6.1,23.7,13.75,12.2)
  for (let i = 0; i < 11; i++) panel(m,0,1.35+i*.95,.034,23.6,.19,i%3 ? red : honey)
  for (const x of [-8.5,-5,5,8.5]) {
    windowBay(m,x,1.6,.09,1.54,3.5,true,shadow,.24)
    windowBay(m,x,8.1,.09,1.54,3.92,true,shadow,.24)
  }
  face(m,0,0,.12,3.4,3.38,1.69,shadow,.25)
  m.push(0,0,2.7)
  arcade(m,1,6.1,4.34,2.56,.94,chalk,red)
  m.pop()
  mass(m,0,7.77,1.39,7.38,.39,4.01,chalk)
  for (const side of [-1,1]) mass(m,side*3.05,4.24,1.38,.93,3.59,2.48,sand)
  for (const dx of [-1.26,0,1.26]) windowBay(m,dx,8.5,.1,.89,3.89,true,shadow,.2)
  for (let i = 0; i < 7; i++) mass(m,(i-3)*3.54,13.95,0,2.55,.53,.52,honey)
  dome(m,5.82,14.01,-6.12,4.62,2.94,sand,12,4)
}

export function aqueductBridge(m: MeshBuilder) {
  // Nine openings recalled by Schick. The IAA exposed one complete 2.5 m
  // span and parts of three more. The grade and other bays are inferred.
  for (let i = -4; i <= 4; i++) {
    arch(m,i*3.75,2.31,.94,2.5,1.55,.625,1.88,chalk,ashlar,.06,4.79)
  }
  for (let i = -4.5; i < 5; i++) {
    mass(m,i*3.75,-3.21,0,1.25,5.53,1.88,honey)
    mass(m,i*3.75,2.1,0,1.34,.22,2.01,ashlar)
  }
  for (const side of [-1,1]) {
    mass(m,side*23.84,-3.66,0,13.29,8.45,1.88,ashlar)
    mass(m,0,4.82,side*.51,60.97,.44,.41,sand)
  }
  mass(m,0,4.77,0,61.01,.15,1.96,honey)
  mass(m,0,4.91,0,60.97,.14,.59,water)
}
