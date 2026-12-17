import type { MeshBuilder } from '../../../mesh.ts'
import { royal } from './controls.ts'
import { ash, chamber, clay, east, floor, front, lime, marble, ochre, olive, paving,
  plinth, red, roof, row, shadow, shaft, stair, stonework, trim, water, wood } from './stone.ts'

function windows(m: MeshBuilder, x: number, y: number, z: number, yaw: number,
  count: number, spacing: number) {
  m.push(x,y,z,yaw)
  for (let i=0; i<count; i++) {
    const u = (i-(count-1)/2)*spacing
    front(m,u,0,.04,1.77,2.75,plinth)
    front(m,u,.21,.076,1.38,2.18,shadow)
    front(m,u,.2,.11,.14,2.25,wood)
    m.box(u,.045,.19,2.03,.21,.5,lime)
  }
  m.pop()
}

function tower(m: MeshBuilder, x: number, z: number, w: number, h: number, gallery: boolean) {
  m.push(x,0,z)
  const base = h*(gallery ? .55 : .62), upper = gallery ? base+5.53 : base
  const side = gallery ? w-4.43 : w-.84
  m.box(0,base/2,0,w,base,w,ash)
  m.box(0,.84,0,w+.98,1.75,w+.98,plinth)
  m.box(0,base-.75,0,w+.82,1.6,w+.82,trim)
  if (gallery) {
    m.box(0,base+2.62,0,side-2.31,5.42,side-2.31,paving)
    for (let i=0; i<4; i++) {
      m.push(0,base,0,i*east)
      row(m,0,w/2-.55,w-2.89,5,5.11,.38)
      m.box(0,5.33,w/2-.55,w+.12,.56,1.48,lime)
      m.pop()
    }
    m.box(0,upper+.32,0,w+.43,.7,w+.43,marble)
  }
  chamber(m,0,upper,0,side,h-upper-.49,side,lime)
  for (let i=0; i<4; i++) {
    m.push(0,0,0,i*east)
    windows(m,0,h-5.21,side/2,0,3,side/4)
    windows(m,0,h-9,side/2,0,3,side/4)
    m.box(0,h-1.18,side/2,.96*side,.29,.38,ochre)
    m.pop()
  }
  m.box(0,h-.45,0,side+1.65,.65,side+1.65,trim)
  chamber(m,0,h-.13,0,side*.67,2.36,side*.67,paving)
  m.pop()
}

/** Repeated painted panels in the garden porticoes. */
function loggia(m: MeshBuilder, x: number, z: number, yaw: number, width: number, bays: number) {
  m.push(x,0,z,yaw)
  m.box(0,3.9,-5.15,width+1.32,7.84,.86,ash)
  row(m,0,.02,width,bays,7.29,.48)
  m.box(0,7.56,.05,width+1.39,.56,1.42,lime)
  m.box(0,8.06,-2.54,width+1.67,.57,6.92,trim)
  for (let i=0; i<bays; i++) {
    const p = width*((i+.5)/bays-.5)
    front(m,p,.68,-4.68,2.66,4.68,red)
    front(m,p,1.61,-4.64,2.35,3.54,i%2===0 ? lime : ochre)
  }
  m.pop()
}

function audienceHall(m: MeshBuilder, z: number, yaw: number) {
  m.push(0,0,z,yaw)
  m.box(0,.73,0,45,1.46,29.7,plinth)
  stair(m,0,1.48,14.86,31,7,.219,.47,-.17)
  m.box(0,6.94,-3.67,40.21,11,20.65,lime)
  m.box(0,11.75,-3.67,41.46,.69,21.76,trim)
  for (const sign of [-1,1]) {
    windows(m,20.12*sign,7,-3.77,east*sign,4,4.22)
    for (const x of [6,14]) {
      front(m,x*sign,1.5,6.73,4.71,8.2,red)
      front(m,x*sign,3.34,6.77,4.1,5.53,ochre)
    }
  }
  front(m,0,1.5,6.73,5,7.98,wood)
  for (const sign of [-1,1]) front(m,sign*1.13,1.68,6.77,1.96,7.55,shadow)
  row(m,1.46,12.8,40,9,10.55,.73,true)
  m.box(0,12.44,12.8,42.1,.88,2.13,marble)
  roof(m,0,13.04,-.14,43.09,29.11,3.88,clay)
  m.pop()
}

function cypress(m: MeshBuilder, x: number, z: number, h: number) {
  m.material = 0
  shaft(m,x,.04,z,h*.42,.22,.17,wood,5)
  m.cylinder(x,.4*h,z,1.41,1.16,.45*h,6,0x4c613e)
  m.cylinder(x,.84*h,z,.18,1.41,.44*h,6,0x566e42)
  m.material = 14
}

function canal(m: MeshBuilder) {
  m.box(0,.2,0,11.48,.4,104.55,trim)
  m.box(0,.42,0,10.41,.14,103.4,plinth)
  m.material = 0
  floor(m,0,.54,0,9.82,102.81,water)
  for (const z of [-45,0,45]) {
    m.cylinder(0,.85,z,3,3.43,.7,12,lime)
    m.cylinder(0,1.25,z,2.72,2.72,.14,12,water)
    m.cylinder(0,1.76,z,.71,1,.95,8,ash)
    m.cylinder(0,2.32,z,1.5,.73,.32,12,ochre)
  }
  m.material = 14
  for (const sign of [-1,1]) {
    m.box(5.45*sign,.56,0,.52,.36,104.66,lime)
    for (let i=0; i<5; i++) {
      const z = 19.6*(i-2)
      m.box(20.6*sign,.18,z,17.32,.38,16.13,plinth)
      m.material = 0
      floor(m,20.6*sign,.407,z,16.57,15.4,0x9a975b)
      m.material = 14
      for (const p of [-1,1]) {
        olive(m,23*sign,.43,z+3.86*p,1.36,i+p)
        cypress(m,14.76*sign,z+4.5*p,8.52+(i%3)*.97)
      }
    }
  }
  for (const z of [-30,30]) m.box(0,.61,z,12.1,.37,3.2,trim)
}

export const gardens = stonework(m => {
  m.push(0,0,0,royal)
  m.box(0,-5.1,0,117,16.38,304,plinth)
  m.box(0,3.27,0,117.5,.72,304.4,trim)
  m.push(0,3.63,0)
  m.box(0,.025,0,115,.085,302,paving)
  for (const sign of [-1,1]) {
    // Colonnaded walks face the planted centre.
    loggia(m,36*sign,0,-sign*east,114,26)
    for (let i=-2; i<=2; i++) {
      const z = 22.85*i
      chamber(m,49*sign,0,z,13,8+(i%2===0 ? 1.67 : 0),22.66,ash)
      windows(m,55.52*sign,3,z,east*sign,4,4.34)
    }
    for (const end of [-1,1]) {
      const z = end*81.22
      chamber(m,40.13*sign,0,z,31,12.26,41.51,trim)
      chamber(m,39.53*sign,12.61,z-4.7*end,20.82,3.85,24.42,lime)
      windows(m,55.67*sign,6,z,east*sign,8,4.8)
      windows(m,40.13*sign,5.67,z-20.77*end,end===1 ? Math.PI : 0,6,4.41)
    }
    m.box(57.26*sign,2.52,0,2.28,5.05,302,ash)
    m.box(57.26*sign,5.22,0,2.68,.54,302,lime)
    chamber(m,40.4*sign,0,125,28.6,7.59,39.7,paving)
  }
  loggia(m,0,107.17,Math.PI,46,10)
  loggia(m,0,138,0,46,10)
  for (const z of [-151,151]) m.box(0,2.52,z,115,5.05,2.14,ash)
  tower(m,-43,-132,13,36,false)
  tower(m,-8,-135,20,41,true)
  tower(m,33,-131,14,26,false)
  for (const x of [-26,13,49]) chamber(m,x,0,-132,16,9,17,ash)
  loggia(m,0,-108,0,102,21)
  audienceHall(m,-73,0)
  audienceHall(m,73,Math.PI)
  canal(m)
  m.box(0,.21,122,13.4,.37,14.9,trim)
  floor(m,0,.44,122,12.25,13.94,water)
  for (let i=0; i<4; i++) {
    olive(m,-16,.11,112+7.1*i,1.02,i)
    olive(m,16,.11,112+7.1*i,1.02,-i)
  }
  m.pop()
  m.pop()
})
