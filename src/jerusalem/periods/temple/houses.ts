import type { MeshBuilder } from '../../../mesh.ts'
import { ash, chamber, column, east, floor, front, lime, marble, ochre, paving, plinth, red,
  shadow, stair, stonework, trim, wood } from './stone.ts'
import { pool } from './basins.ts'

function door(m: MeshBuilder, x: number, z: number, yaw: number, wide = 1.25) {
  m.push(x,0,z,yaw)
  front(m,0,.02,.07,wide+.48,2.56,trim)
  front(m,0,.02,.12,wide,2.38,shadow)
  front(m,0,.07,.13,wide-.19,2.17,wood)
  m.box(0,2.69,.17,wide+.74,.24,.32,lime)
  m.box(0,.1,.26,wide+.61,.23,.61,ash)
  m.pop()
}

function court(m: MeshBuilder, painted: boolean) {
  floor(m,0,.051,0,8,9,marble)
  floor(m,0,.095,0,7.45,8.47,painted ? red : 0x75695c)
  floor(m,0,.127,0,7,8,paving)
  if (painted) {
    m.push(0,0,0,Math.PI/4)
    floor(m,0,.17,0,4.25,4.25,red)
    floor(m,0,.21,0,3.58,3.58,marble)
    m.pop()
    for (let i=0; i<8; i++) {
      m.push(0,.25,0,i*Math.PI/4)
      m.tri([-.34,0,.51],[0,0,1.98],[.34,0,.51],i%2 ? ochre : 0x595f60)
      m.pop()
    }
  }
  for (const sign of [-1,1]) column(m,sign*3.45,0,-3.48,3.82,.26,true)
  m.box(0,3.93,-3.61,9,.25,.71,wood)
  m.box(0,4.2,-4.64,9,.29,3.11,ash)
}

function residence(m: MeshBuilder, x: number, z: number, yaw: number, i: number) {
  const rich = i<3
  const h = rich ? 7.56 : 4.2
  m.push(x,0,z,yaw)
  m.box(0,-1.1,0,22,2.2,24,plinth)
  court(m,rich)
  chamber(m,0,0,-8.98,22,h,6,rich ? lime : ash)
  chamber(m,0,0,8.99,22,4.07,6,trim)
  for (const sign of [-1,1]) {
    const w = sign>0 && rich ? h+1.4 : 4.29
    chamber(m,7.75*sign,0,0,6.5,w,11.97,i%2 ? ash : trim)
    door(m,sign*4.5,.83,-sign*east)
    for (const z of [-4.17,-1.61,1.29,4.15]) {
      m.push(11*sign,0,z,east*sign)
      front(m,0,w-2.28,.05,.82,1.29,shadow)
      m.box(0,w-2.31,.12,1.08,.13,.27,lime)
      m.pop()
    }
    for (let j=0; j<2; j++) {
      const u = sign*(1.94+1.6*j)
      front(m,u,.32,-5.93,1.48,3.12,rich ? red : plinth)
      front(m,u,1.13,-5.87,1.21,2.14,rich ? ochre : ash)
    }
    for (let j=0; j<3; j++) {
      const u = sign*(3.1+2.68*j)
      front(m,u,2.17,12.04,1.05,1.05,shadow)
      front(m,u,2.19,12.09,.12,1.04,wood)
      if (rich) front(m,u,5.21,-5.94,1.26,1.22,shadow)
    }
  }
  door(m,0,-5.93,0,1.91)
  door(m,0,5.93,Math.PI)
  door(m,0,12,0,1.77)
  chamber(m,-5.29,4.38,8.89,5.39,2.24,3.73,ash)
  if (i%2===0) {
    m.box(-4.52,h+.42,-8.82,8.41,.45,3.75,trim)
    for (let j=0; j<9; j++) m.box(-8+.88*j,h+.75,-8.82,.19,.17,4.08,wood)
  } else {
    chamber(m,7.81,h+.36,-8.99,5.41,2.74,4.73,paving)
  }
  m.pop()
}

export const residences = stonework(m => {
  m.push(0,.24,0,.113)
  m.box(0,-2.24,0,77,4.29,53,plinth)
  m.box(0,-.05,0,76.86,.17,52.97,paving)
  let n = 0
  for (const z of [-13.69,13.69]) {
    for (const x of [-25.4,0,25.4]) {
      if (n!==5) residence(m,x,z,z>0 ? Math.PI : 0,n)
      n++
    }
  }
  // A small bath court and two short stair flights occupy the last plot.
  m.push(25.4,0,13.69,Math.PI)
  chamber(m,0,0,-7.5,22,5.28,8.5,trim)
  chamber(m,-7.69,0,4.2,6.5,4.2,14.8,ash)
  chamber(m,7.69,0,4.2,6.5,4.2,14.8,ash)
  door(m,0,-3.19,0)
  m.box(0,.68,7,7.86,1.38,8.98,ash)
  pool(m,0,1.42,7.1,7.18,8.31)
  for (const x of [-3.84,3.84]) m.box(x,1.7,7.22,.56,1.09,8.82,trim)
  m.push(0,0,2.56,Math.PI)
  stair(m,0,1.49,0,7.38,7,.2,.37,-.18)
  m.pop()
  stair(m,0,2.32,2.62,7.36,6,.191,.45,1.32)
  m.pop()
  m.pop()
})
