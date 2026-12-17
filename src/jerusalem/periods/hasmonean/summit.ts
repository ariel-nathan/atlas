import type { MeshBuilder } from '../../../mesh.ts'
import { summit } from './places.ts'
import { ash, base, beam, block, chalk, cream, doorway, east, gallery, gold, grape,
  honey, night, panel, red, shade, sheet, steps, umber, well, white } from './craft.ts'

const floor = 1.04
const court = 4.32

// Fade the modern hill down behind the masonry. The western and northern
// approaches were higher than the slopes facing the Ophel and Kidron.
export function summitGrade(dx: number,dz: number) {
  const [x,z] = summit.local(dx,dz)
  const edge = Math.max(Math.abs(x-45),Math.abs(z-24))-110
  const drop = 2.42+Math.max(0,x/36)+Math.max(0,z/32)
  return edge<=0 ? 0 : -drop*Math.min(1,edge/10)
}

function gateways(m: MeshBuilder,side: number) {
  const opening = [0,24,45,0][side]
  m.push(45,floor,24,side*east)
  block(m,0,-11.68,124.49,250,23.33,1.06,base)
  // Irregular projecting courses, with a cap at the level of the court.
  for (const y of [-8.66,-4.95,-1.07,-.26]) block(m,0,y,124.72,250,.49,1.02,ash)
  for (const s of [-1,1]) {
    const start = s*(opening+s*5.54)
    const length = 125-start
    const x = s*(125-length/2)
    block(m,x,3.52,124.13,length,7.14,1.69,ash)
    block(m,x,6.96,124.07,length,.48,2.15,cream)
    block(m,x,1.07,124.02,length,.48,2.09,base)
    const bays = Math.round((length-11)/5.1)
    const width = length-11
    gallery(m,x-s*5.44,.05,114.21,width,bays,6.11,.54)
    if (side===1)
      gallery(m,x-s*5.44,.05,106.69,width,bays,6.11,.54)
    const z = side===1 ? 115.47 : 119.22, d = side===1 ? 19.78 : 12.23
    for (let i=0; i<=bays; i++) {
      const u = s*(start+.07+width*i/bays)
      m.box(u,6.95,z,.33,.39,d,beam)
    }
    m.box(x,7.27,z,length,.4,d,cream)
    sheet(m,x,7.49,z,length-.31,d-.27,0xbca485)
    block(m,x,7.62,124.62,length,.36,.85,chalk)
  }
  m.push(opening,0,119.75)
  for (const s of [-1,1]) {
    block(m,s*4.18,4.62,0,2.74,9.23,11.2,cream)
    m.box(s*4.18,1.05,5.64,2.83,1.31,.34,ash)
    panel(m,s*4.18,7.36,5.64,.69,1.32,night)
    block(m,s*2.76,3.09,0,.35,6.22,11.42,chalk)
    panel(m,s*2.01,.04,1.14,1.19,5.94,umber)
    for (let j=0; j<3; j++) m.box(s*2.01,1.1+j*1.95,1.17,1.2,.13,.14,beam)
  }
  block(m,0,7.86,0,5.75,3.18,11,cream)
  m.box(0,6.33,5.55,6.81,.65,.83,white)
  block(m,0,9.38,0,11.66,.54,11.85,chalk)
  block(m,0,9.85,0,12.1,.44,12.08,cream)
  const count = [28,44,14,16][side]
  steps(m,0,.024,5.22,10.84,count,[.217,.21,.197,.21][side],.43,-15)
  m.pop()
  m.pop()
}

/** Open courts and side rooms, without the later division of court levels. */
function boundary(m: MeshBuilder) {
  for (const s of [-1,1]) {
    block(m,13,1.12,s*39.3,112,2.37,1.39,ash)
    block(m,13,2.38,s*39.3,112,.23,1.51,chalk)
    m.push(13,0,s*33.5,s>0 ? Math.PI : 0)
    for (let j=-5; j<=5; j++) {
      const x = j*9.85
      block(m,x,2.85,0,9.85,5.76,9.48,cream)
      doorway(m,x-1.32,.06,4.74,1.6,2.84,j%3===0)
      panel(m,x+1.93,1.98,4.78,1.26,1.29,shade)
      m.box(x+1.93,3.38,4.74,1.83,.23,.57,beam)
      block(m,x,5.85,0,9.85,.46,10.13,chalk)
      sheet(m,x,6.1,0,9.41,9.46,0xb19a80)
    }
    gallery(m,0,0,10.44,100.91,20,4.97,.49)
    m.box(0,5.89,8,105.11,.53,6.73,cream)
    m.pop()
    block(m,67,1.89,21.5*s,2.36,3.82,32.85,cream)
    m.box(67,3.96,21.5*s,2.63,.33,32.86,chalk)
    block(m,67,3.59,s*6.76,7.14,7.23,3.41,cream)
  }
  block(m,67,7.04,0,7.48,1.68,16.94,chalk)
  block(m,-42,2.62,0,1.46,5.39,78,cream)
  m.push(67,0,0,east)
  steps(m,0,.05,3,17,14,.227,.49,-3.53)
  m.pop()
  m.push(0,floor-court,0)
  // Openings interrupt the low surround on the eastern side.
  for (const side of [-1,1]) {
    for (let i=0; i<=32; i++) block(m,-52+i*4.31,.71,50*side,.4,1.41,.4,cream)
    m.box(16.96,.44,50*side,138.47,.87,.21,ash)
    m.box(16.96,1.18,50*side,138.47,.21,.26,chalk)
    m.box(85.96,.54,29*side,.28,1.08,42,cream)
    m.box(85.96,1.15,29*side,.55,.23,42.29,chalk)
  }
  m.box(-52,.51,0,.33,1.1,100,cream)
  m.pop()
}

function altar(m: MeshBuilder) {
  m.push(45,0,0)
  block(m,0,.46,0,10.4,.97,10.4,cream)
  block(m,0,1.76,0,9.96,1.74,9.96,chalk)
  block(m,0,2.78,0,10.23,.44,10.23,white)
  block(m,0,3.93,0,9.38,1.94,9.38,chalk)
  for (const a of [-1,1]) for (const b of [-1,1])
    block(m,a*4.31,5.07,b*4.31,.69,.56,.69,chalk)
  sheet(m,0,4.92,0,6.86,6.86,0x736356)
  for (const i of [-1,1]) {
    const x = i*2.59
    m.push(0,0,0,i>0 ? 0 : Math.PI)
    if (x>0) m.tri([x,0,5],[x,4.88,5],[x,0,18],cream)
    else m.tri([-x,0,-18],[-x,4.88,-5],[-x,0,-5],cream)
    m.pop()
  }
  m.quad([-2.59,0,18],[2.59,0,18],[2.59,4.88,5],[-2.59,4.88,5],chalk)
  m.pop()
}

function shrine(m: MeshBuilder) {
  m.push(0,0,0,east)
  // The porch gives a broad face to a considerably narrower hall.
  block(m,0,1,0,26.1,2.06,38.4,ash)
  block(m,0,2.21,0,26.77,.41,39.09,white)
  block(m,0,1.19,14.37,30.6,2.42,10.28,chalk)
  steps(m,0,2.45,19.51,24.5,11,.22,.52,-.11)
  block(m,0,13.87,-3.16,19.64,23.03,27.84,chalk)
  block(m,0,25.38,-3.16,20.71,.88,28.43,cream)
  m.box(0,25.92,-3.13,21.49,.46,28.84,white)
  sheet(m,0,26.17,-3.13,20.82,28.36,0xc29c74)
  for (const s of [-1,1]) {
    block(m,s*10.26,14.68,14.31,9.48,24.52,9.86,chalk)
    block(m,s*11.23,7.71,-3.95,4.27,10.78,28.3,cream)
    block(m,s*11.23,13.33,-3.95,4.76,.56,28.75,white)
    for (let j=0; j<6; j++) {
      m.push(s*13.34,0,j*4.4-15.1,s*east)
      block(m,0,7.81,0,.77,10.85,.58,chalk)
      m.box(0,12.8,0,1.21,.59,.76,cream)
      m.pop()
      m.push(9.84*s,0,-14.97+4.69*j,s*east)
      panel(m,0,18.41,.04,1.06,3.66,shade)
      m.box(0,22.25,.11,1.63,.38,.46,cream)
      m.pop()
    }
    for (const offset of [6.19,13.92]) {
      block(m,s*offset,13.13,19.45,1.55,20.64,1.1,white)
      m.box(s*offset,3.26,19.71,1.97,1.17,1.37,honey)
      m.box(s*offset,23.57,19.71,2.31,1.08,1.38,honey)
    }
    for (const y of [5.35,18.3]) m.box(s*10.04,y,19.29,5.31,.32,.33,gold)
    for (const x of [8.49,10.04,11.59])
      panel(m,s*x,7.58,19.3,.39,8.81,cream)
  }
  block(m,0,23.48,14.32,11.35,7.01,9.84,white)
  // Ribs and woven colour at the opening, inspired by Aristeas 85–86.
  panel(m,0,2.31,10.82,10.97,18.7,shade)
  for (let i=-9; i<=9; i++) {
    const x = .51*i
    const v = 13.92+.16*(i%2)
    panel(m,x,2.46,v,.53,16.85,i%2===0 ? grape : 0x915060)
    for (const y of [3.16,3.59,17.94]) panel(m,x,y,v+.03,.53,.22,honey)
  }
  for (const y of [20.2,24.35,26.9,28.4]) {
    m.box(0,y,19.36,y===20.2 ? 13.99 : 30.23,.43,.63,gold)
    m.box(0,y+.39,19.28,y===20.2 ? 14.47 : 30.73,.33,.98,white)
  }
  for (let i=-5; i<=5; i++) {
    m.push(i*2.4,25.87,19.36,0,0,.7854)
    m.box(0,0,0,1.11,1.11,.22,gold)
    m.box(0,0,.14,.56,.56,.13,red)
    m.pop()
  }
  block(m,0,27.67,14.47,30,1.65,9.65,cream)
  block(m,0,29.19,14.47,31.39,.89,11.02,chalk)
  m.box(0,29.81,14.47,31.74,.44,11.32,honey)
  sheet(m,0,30.05,14.47,30.63,10.3,0xc7ac88)
  m.pop()
}

export function precinct(m: MeshBuilder) {
  // Slight changes of tone break up the expanse of paving.
  block(m,45,floor-.54,24,249.44,1.02,249.44,ash)
  for (let j=0; j<50; j++) for (let i=0; i<50; i++)
    sheet(m,-77.5+5*i,floor,-98.5+5*j,5,5,
      [0xccb89b,0xcbb79b,0xcdb99c,0xc9b699][Math.floor(1117*Math.abs(Math.sin(j*38.11+i*9.37)))%4])
  for (let i=0; i<4; i++) gateways(m,i)
  block(m,14,(court+floor)/2,0,113.16,court-floor,79.12,ash)
  sheet(m,14,court+.013,0,112.83,78.76,0xdbc8a7)
  m.push(0,court,0)
  boundary(m)
  altar(m)
  shrine(m)
  m.pop()
  for (const [x,z] of [[-31,-67],[66,-69],[-47,78],[99,75],[135,43],[130,-31]])
    well(m,x,floor+.04,z)
  for (const side of [-1,1]) {
    for (const z of [-60,61]) {
      sheet(m,side*23+16,floor+.061,z,43,.57,base)
      sheet(m,side*23+16,floor+.066,z+.61,43,.25,cream)
    }
  }
}
