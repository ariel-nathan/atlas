import type { MeshBuilder, V3 } from '../../../mesh.ts'
import type { Point } from '../../types.ts'
import { elevated } from './court.ts'
import { survey, relative } from './survey.ts'
import { arcade, arch, ashlar, chalk, column, dome, face, finial, honey, lead, mass, panel,
         pi, sand, seam, shadow, timber, umber, windowBay } from './stone.ts'

export const rock = survey(1961,1974)
const marble = 0xd6cfbc, jasper = 0x8c796b, ivory = 0xe4e3c7, turquoise = 0x3c9896
const blue = 0x284877, indigo = 0x2e4574
const tiles = [0x30688d,0x315a88,0x31658d,0x2e628d,0x31668c,0x315c8d,0x356785]

// The 1545–62 revetments had undergone several renewals. A lozenge and
// small four-point blossoms stand for the glazed fields at this scale.
function floret(m: MeshBuilder, x: number, y: number, z: number, c: number) {
  m.quad([x,y-.31,z],[x+.34,y,z],[x,y+.31,z],[x-.34,y,z],c)
  for (const dx of [-.15,.15]) {
    m.quad([x+dx,y-.14,z+.005],[x+dx+.12,y,z+.005],
      [x+dx,y+.14,z+.005],[x+dx-.12,y,z+.005],blue)
  }
  panel(m,x,y-.064,z+.012,.128,.128,0xe5be68)
}

function octagon(m: MeshBuilder) {
  const radius = 26.1, distance = radius*Math.cos(pi/8), width = 2*radius*Math.sin(pi/8)
  const band = (y: number, h: number, r: number, c: number) =>
    m.cylinder(0,y+h/2,0,r,r,h,8,c,pi/8)
  band(-.4,12.2,radius,marble)
  band(.02,.34,radius+.32,ashlar)
  band(.36,.21,radius+.21,chalk)
  band(4.32,.21,radius+.21,jasper)
  band(4.53,.18,radius+.25,chalk)
  band(11.8,.24,radius+.31,honey)
  band(12.04,.25,radius+.45,chalk)
  m.cylinder(0,12.97,0,11.54,radius-.36,1.54,8,lead,pi/8)
  for (let j = 0; j < 8; j++) {
    m.push(0,0,0,pi*j/4).push(0,0,distance+.018)
    const phase = j%2 === 0
    for (let i = -3; i <= 3; i++) {
      const x = i*width/7, g = tiles[(i+j*3+3)%7]
      m.material = 0
      panel(m,x,4.71,0,width/7,7.09,g)
      m.material = 14
      if (!(phase && i === 0)) {
        for (const s of [-1,1]) {
          panel(m,x+s*.67,.71,.02,1.29,3.41,(j+i+s)%2 ? 0xbdb39f : 0xc7bea9)
          panel(m,x+s*.67,.85,.04,1.07,3.13,marble)
        }
      }
      // Two blind end bays frame five openings on each side.
      const end = Math.abs(i) === 3
      if (!(phase && i === 0)) {
        face(m,x,5.24,.04,2.25,2.44,1.25,end ? 0x3d7d97 : 0x2b5384)
        arch(m,x,7.68,.08,2.25,1.25,.16,0,ivory,turquoise,0,0,8)
        windowBay(m,x,5.46,.12,1.57,3.08,!end,end ? indigo : 0x243644)
        for (const s of [-1,1]) {
          panel(m,x+s*1.23,5.14,.085,.09,2.57,ivory)
          panel(m,x+s*1.34,5.14,.087,.11,3.75,turquoise)
        }
        if (end) for (const k of [-1,0,1]) floret(m,x,6.79+k*.79,.19,k ? turquoise : ivory)
      }
      panel(m,x,9.18,.049,width/7,.87,blue)
      for (const s of [-1,0,1]) {
        floret(m,x+s*.89,9.61,.085,s ? turquoise : ivory)
        panel(m,x+s*.89,9.23,.086,.62,.056,turquoise)
      }
      panel(m,x,10.13,.051,width/7,1.43,indigo)
      for (const s of [-1,0,1]) {
        const t = x+s*.85
        face(m,t,10.45,.08,.63,.62,.32,turquoise)
        panel(m,t,10.58,.12,.31,.42,ivory)
      }
    }
    for (const y of [5.05,10.13,11.56]) {
      panel(m,0,y,.13,width,.14,turquoise)
      panel(m,0,y+.14,.13,width,.065,ivory)
    }
    if (phase) {
      face(m,0,.03,.17,3.26,5.03,1.73,shadow)
      panel(m,0,.07,.21,2.7,4.53,timber)
      for (const side of [-1,1]) {
        const x = side*.69
        for (const y of [.34,2.45]) {
          panel(m,x,y,.23,1.13,1.87,umber)
          panel(m,x,y+.12,.26,.92,1.63,timber)
        }
        mass(m,side*1.8,0,.15,.4,5.08,.35,chalk)
      }
      arch(m,0,5.06,.38,3.23,1.73,.37,.18,chalk,honey,.1)
      mass(m,0,4.56,.31,3.41,.26,.35,jasper)
      const south = j === 0, d = south ? 4.7 : 2.7
      m.push(0,0,d)
      arcade(m,1,south ? 5.5 : 4.75,4.47,2.63,.64,chalk,ashlar,true)
      m.pop()
      for (const s of [-1,1]) {
        column(m,(south ? 2.75 : 2.375)*s,d*.31,4.47,.32)
        mass(m,(south ? 2.75 : 2.375)*s,4.43,d*.5,.5,3.34,d,marble)
      }
      mass(m,0,south ? 7.7 : 7.65,d*.5, south ? 6.66 : 5.93,.4,d+1,lead)
      if (south) dome(m,0,8.09,d*.48,2.26,1.8,lead,16,4,seam)
    }
    m.pop().pop()
  }
}

function drum(m: MeshBuilder) {
  const r = 11.68, w = 2*r*Math.sin(pi/16)
  m.cylinder(0,16.73,0,r,r,7.16,16,tiles[1],pi/16)
  for (let i = 0; i < 16; i++) {
    m.push(0,0,0,i*pi/8).push(0,0,r*Math.cos(pi/16)+.015)
    panel(m,0,13.75,0,w,6.49,tiles[(2*i+3)%7])
    face(m,0,14.44,.03,2.32,2.65,1.25,indigo)
    windowBay(m,0,14.66,.07,1.77,3.33,true,0x3b4b4a)
    arch(m,0,17.09,.13,2.32,1.25,.2,0,ivory,turquoise,0,0,8)
    for (const side of [-1,1]) {
      panel(m,side*1.77,14.3,.08,.18,4.33,turquoise)
      floret(m,side*1.65,18.64,.18,ivory)
    }
    for (let j = -2; j <= 2; j++) floret(m,.82*j,19.47,.12,j%2 ? ivory : turquoise)
    m.pop().pop()
  }
  for (const y of [14.17,19.06,19.98]) m.cylinder(0,y,0,11.8,11.82,.15,16,turquoise,pi/16)
  m.cylinder(0,20.28,0,11.93,11.82,.23,32,chalk)
  m.cylinder(0,20.53,0,11.65,11.93,.31,32,seam)
  dome(m,0,20.66,0,11.61,12.62,lead,40,10,seam)
  finial(m,0,33.05,0,1.4)
}

function chain(m: MeshBuilder) {
  const r = 6.41
  for (let i = 0; i < 11; i++) {
    m.push(0,0,0,i*2*pi/11)
    column(m,0,r,3.13,.21,i%3 ? marble : jasper)
    m.push(0,0,0,pi/11)
    const span = r*2*Math.sin(pi/11)
    const z = r*Math.cos(pi/11)+.2
    arch(m,0,3.13,z,span-.43,1.28,.215,.4,turquoise,ivory,.12,4.84,8)
    panel(m,0,4.63,z+.012,span,.21,blue)
    for (const side of [-1,1]) {
      panel(m,1.45*side,4.2,z+.02,.68,.62,blue)
      floret(m,1.45*side,4.5,z+.034,ivory)
    }
    m.pop().pop()
  }
  for (let i = 0; i < 6; i++) {
    const a = i*pi/3
    column(m,2.73*Math.sin(a),2.73*Math.cos(a),4.9,.245,marble)
  }
  m.cylinder(0,4.95,0,r+.5,r+.5,.28,11,sand)
  m.cylinder(0,5.38,0,3.16,r+.74,.65,11,lead)
  m.cylinder(0,6.58,0,3.36,3.36,1.97,6,honey,pi/6)
  for (let i = 0; i < 6; i++) {
    m.push(0,0,0,i*pi/3)
    windowBay(m,0,5.9,2.93,.76,1.23)
    for (const side of [-1,1]) floret(m,1.01*side,6.55,2.97,turquoise)
    m.pop()
  }
  m.cylinder(0,7.56,0,3.52,3.6,.22,6,chalk,pi/6)
  dome(m,0,7.66,0,3.08,3.34,lead,18,6,seam)
  finial(m,0,10.96,0,.49)
  mass(m,0,0,5.98,2.4,3.42,.75,ashlar)
  face(m,0,.35,6.38,1.44,1.7,.9,honey,.2)
}

function stair(m: MeshBuilder, u: number, v: number, yaw: number, count: number) {
  relative(m,rock,u,v,yaw)
  const width = count*3.88 + 1
  for (let i = 0; i < 18; i++) {
    mass(m,0,-.49,(i+.5)*.55,width,4.49-i*4/18,.56,i%3 ? sand : ashlar)
  }
  for (const side of [-1,1]) {
    m.box(side*(width*.5+.08),2.31,4.82,.46,.53,10.7,honey,0,.38)
  }
  m.push(0,4,-.09)
  arcade(m,count,3.88,4.09,2.12,.77,chalk,sand,true,true)
  m.pop().pop()
}

function minbar(m: MeshBuilder) {
  // 1309 outdoor pulpit, immediately west of the southern arcade.
  relative(m,rock,1964,2061,.14)
  m.push(0,4,0)
  mass(m,0,-.08,0,2.03,2.64,2.15,marble)
  for (let i = 0; i < 12; i++) {
    mass(m,0,0,-1.2-i*.31,1.76,2.56*(1-i/12),.32,i%2 ? marble : chalk)
  }
  for (const side of [-1,1]) {
    m.box(side*.81,2.08,-2.91,.16,.41,4.58,marble,0,-.599)
    column(m,side*.78,-4.68,1.88,.14)
    mass(m,side*.8,2.55,0,.19,.53,2.13,chalk)
    for (const z of [-.82,.82]) {
      m.push(side*.81,2.54,z)
      column(m,0,0,1.92,.12,marble)
      m.pop()
    }
  }
  arch(m,0,1.88,-4.54,1.29,.67,.14,.27,chalk,marble,.27)
  for (let i = 0; i < 4; i++) {
    m.push(0,0,0,i*pi/2)
    arch(m,0,4.43,.95,1.35,.64,.14,.26,marble,chalk,.18,5.28,8)
    if (i < 2) {
      windowBay(m,0,.03,i ? 1.03 : 1.094,1.06,1.95,false,jasper,.23)
      face(m,0,.16,i ? 1.05 : 1.114,.81,1.07,.45,ashlar,.23)
    }
    m.pop()
  }
  mass(m,0,5.26,0,2.08,.16,2.11,chalk)
  dome(m,0,5.42,0,.98,1.09,sand,12,4)
  finial(m,0,6.47,0,.33)
  m.pop().pop()
}

function grammarSchool(m: MeshBuilder) {
  relative(m,rock,1899,2067,.14)
  m.push(0,4,0,pi)
  mass(m,0,-.26,0,20.46,5.57,7.98,sand)
  mass(m,0,5.31,0,20.81,.28,8.27,chalk)
  for (const side of [-1,1]) {
    const x = side*6.54, r = side > 0 ? 3.61 : 2.89
    m.cylinder(x,5.83,0,r+.15,r+.19,.51,12,honey)
    dome(m,x,6.08,0,r,r*.98,lead,14,5)
    for (const dx of [-1.83,1.83]) windowBay(m,x+dx,1.18,4.02,1.34,2.56,true)
    column(m,side*1.27,4.26,2.79,.19,marble)
  }
  face(m,0,0,4.03,2.13,2.76,1.16,timber,.17)
  arch(m,0,2.76,4.52,2.13,1.16,.34,.54,chalk,honey,.17)
  m.pop().pop()
}

function platform(m: MeshBuilder) {
  const offsets: Point[] = [[1832,1835],[2077,1806],[2085,2051],[1880,2079],[1860,1979]]
  const ring = offsets.map(([u,v]): V3 => {
    const p = survey(u,v)
    return [p[0]-rock[0],4,p[1]-rock[1]]
  })
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i+1)%ring.length]
    m.tri([0,4,0],b,a,0xd7cbb4)
    m.quad([b[0],-.78,b[2]],[a[0],-.78,a[2]],a,b,ashlar)
    const dx = b[0]-a[0], dz = b[2]-a[2]
    mass(m,(a[0]+b[0])/2,3.76,(a[2]+b[2])/2,Math.hypot(dx,dz),.26,.53,honey,-Math.atan2(dz,dx))
  }
  stair(m,1981,2065,.14,4)
  stair(m,2083,1955,pi/2-.035,5)
  stair(m,1862,1992,-pi/2+.2,4)
  stair(m,1834,1850,-pi/2+.19,3)
  stair(m,1937,1823,pi+.12,3)
  stair(m,2027,1812,pi+.12,3)
  stair(m,1876,2055,-pi/2+.2,3)
  stair(m,2040,2057,.14,3)
}

export function shrine(m: MeshBuilder) {
  platform(m)
  elevated(m,rock)
  minbar(m)
  grammarSchool(m)
  m.push(0,4,0,.135)
  // An inlaid border and strips of paving lead to four of the arcades.
  for (const [u,v] of [[1981,2065],[2083,1955],[1937,1823],[1862,1992]]) {
    const [x,z] = survey(u,v), dx = x-rock[0], dz = z-rock[1]
    const run = Math.hypot(dx,dz)-25
    m.push(0,0,0,Math.atan2(dx,dz)-.135)
    mass(m,0,-.05,25+run*.5,4.22,.072,run,0xc1b299)
    for (const s of [-1,1]) mass(m,2.16*s,-.052,25+run*.5,.14,.08,run,jasper)
    m.pop()
  }
  for (let i = 0; i < 8; i++) {
    m.push(0,0,0,i*pi/4)
    for (const d of [29.1,30.17]) mass(m,0,-.06,d,d*.828,.085,.27,jasper)
    m.pop()
  }
  octagon(m)
  drum(m)
  m.pop()
  relative(m,rock,2019,1966,.14)
  m.push(0,4,0)
  chain(m)
  m.pop().pop()
  // The smaller Dome of the Ascension northwest of the shrine.
  relative(m,rock,1894,1906)
  m.cylinder(0,6.38,0,3.86,3.86,4.96,8,ashlar,pi/8)
  for (let i = 0; i < 8; i++) {
    m.push(0,4,0,i*pi/4)
    windowBay(m,0,i === 0 ? .05 : 1.32,3.59,1.41,i === 0 ? 3.58 : 2.3,false,i === 0 ? timber : honey)
    m.pop()
  }
  m.cylinder(0,8.94,0,4.1,4.05,.29,8,chalk,pi/8)
  dome(m,0,9.05,0,3.54,3.15,sand,12,4)
  finial(m,0,12.11,0,.51)
  m.pop()
}
