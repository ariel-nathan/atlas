import type { MeshBuilder } from '../../../mesh.ts'
import type { Point } from '../../types.ts'
import { relative } from './survey.ts'
import { arch, ashlar, chalk, column, dome, face, finial, honey, house, lead, mass,
         panel, pi, sand, shaft, timber, windowBay } from './stone.ts'

export function northeast(m: MeshBuilder) {
  // The replacement shaft of 1599 was round. The later balcony and crown
  // give poor evidence of their appearance around 1800.
  house(m,0,0,5.76,10.94,5.76,ashlar)
  m.push(0,11.21,0)
  shaft(m,17.41,3.85,13.61)
  m.pop()
}

function chamber(m: MeshBuilder, w: number, height: number, depth: number) {
  house(m,0,0,w,height,depth,sand)
  const r = Math.min(...[w,depth])*.411
  m.cylinder(0,height+.46,0,r+.08,r+.28,.39,12,honey)
  dome(m,0,height+.64,0,r,r*.75,ashlar,12,4)
  for (const s of [-1,1]) {
    windowBay(m,s*w*.324,1.19,depth*.5+.03,.94,1.85,true)
    m.push(w*.5*s,0,0,s*pi/2)
    windowBay(m,0,1.26,.03,1.06,1.95,true)
    m.pop()
  }
  windowBay(m,0,0,depth*.5+.031,1.43,2.83,false,timber,.13)
  mass(m,0,3.12,depth*.5,1.59,.41,.17,chalk)
}

export function elevated(m: MeshBuilder, origin: Point) {
  // These cells straddle the edge of the terrace. Their lower, court-side
  // stone bases run down to the 739 m platform.
  for (const [u,v,w] of [[1872,1831,10],[1914,1826,10],[1958,1821,9.3],[1983,1818,10.1],[2055,1809,9.7]]) {
    relative(m,origin,u,v,.12)
    mass(m,0,-.53,0,w,4.56,6.67,honey)
    m.push(0,4,0)
    chamber(m,w,4.05,6.67)
    m.pop().pop()
  }
  relative(m,origin,1879,1907,.18)
  m.push(0,4,0)
  chamber(m,8.52,4.9,8.16)
  m.pop().pop()

  // Qubbat al-Arwah on eight light shafts.
  relative(m,origin,1906,1893,.14)
  m.push(0,4,0)
  m.cylinder(0,.065,0,2.21,2.31,.17,8,chalk,pi/8)
  for (let i = 0; i < 8; i++) {
    m.push(0,.13,0,i*pi/4)
    column(m,.71,1.71,1.91,.13)
    arch(m,0,1.91,1.85,1.14,.53,.142,.28,chalk,ashlar,.05,2.68,6)
    m.pop()
  }
  m.cylinder(0,2.99,0,2.04,2.11,.42,8,chalk,pi/8)
  dome(m,0,3.18,0,1.88,1.43,ashlar,12,4)
  finial(m,0,4.57,0,.19)
  m.pop().pop()

  // Low prayer niche alone. The extra octagonal canopy described in
  // Guide no. 11 belongs to a later reign.
  relative(m,origin,1913,1937,.14)
  mass(m,0,3.96,0,3.45,.18,3.32,chalk)
  for (let i = 0; i < 9; i++) {
    m.push(0,4.12,0,(i-4)*pi/9)
    mass(m,0,0,1.04,.391,.32,.26,ashlar)
    m.pop()
  }
  m.pop()

  // Qubbat Yusuf, two inscriptions in its solid south wall. Panels only.
  relative(m,origin,1944,2063,.14)
  m.push(0,4,0)
  mass(m,0,-.22,1.31,3.71,4.31,.67,sand)
  m.push(0,0,1.31,pi)
  for (const s of [-1,1]) {
    panel(m,.81*s,1.71,.359,1.34,.72,honey)
    panel(m,.81*s,1.8,.369,1.17,.53,chalk)
  }
  m.pop()
  for (const s of [-1,1]) {
    column(m,1.43*s,-1.33,2.46,.188)
    m.push(1.43*s,0,0,s*pi/2)
    arch(m,0,2.46,.21,2.29,1.07,.21,.42,chalk,ashlar,.14,4.08,8)
    m.pop()
  }
  arch(m,0,2.46,-1.12,2.44,1.1,.21,.42,chalk,ashlar,.14,4.08)
  mass(m,0,4.06,0,3.83,.26,3.59,chalk)
  dome(m,0,4.32,0,1.61,1.67,lead,12,4)
  finial(m,0,5.95,0,.23)
  m.pop().pop()
}

export function lower(m: MeshBuilder, origin: Point) {
  relative(m,origin,1920,2217,pi+.16)
  chamber(m,7.21,4.78,6.54)
  m.pop()

  // The prayer terrace at Sha'lan and its small western fountain.
  relative(m,origin,1825,1927,.18)
  mass(m,0,-.27,0,14.45,.62,10.91,sand)
  mass(m,0,.35,0,14.67,.21,11.05,chalk)
  mass(m,0,.47,5.09,2.56,2.71,.56,honey)
  m.push(0,.56,4.79,pi)
  face(m,0,0,0,1.49,1.45,.76,sand,.13)
  arch(m,0,1.45,.09,1.49,.76,.18,.14,chalk,ashlar,.13)
  m.pop()
  house(m,-6.33,-4.83,2.52,3.33,2.56,ashlar)
  m.push(-6.33,0,-6.14,pi)
  windowBay(m,0,.75,0,1.59,2.19)
  mass(m,0,.07,.29,1.92,.63,.66,honey)
  m.pop()
  m.pop()
}
