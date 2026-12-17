import type { MeshBuilder, V3 } from '../../../mesh.ts'
import { bearing, deck } from './controls.ts'
import { ash, bronze, column, east, floor, front, gold, lime, marble, ochre, paving,
  plinth, row, shadow, stair, stonework, trim } from './stone.ts'

/** Porch elevation. The recess has a folded hanging well back from its bright frame. */
function porch(m: MeshBuilder) {
  const aperture = 12.5, shoulder = (50-aperture)/2
  for (const sign of [-1,1]) {
    const x = (25-shoulder/2)*sign
    m.box(x,24.45,0,shoulder,48.9,7,marble)
    m.box(x,.93,0,shoulder+.22,1.86,7.65,trim)
    m.box(x,2.09,0,shoulder+.35,.44,7.9,lime)
    m.box(x,34.45,0,shoulder+.22,.7,7.6,lime)
    for (const offset of [7.8,15.45,22.95]) {
      const px = offset*sign
      m.box(px,18.4,3.61,1.94,32.24,.5,lime)
      m.box(px,3.2,3.83,2.4,1.66,.82,trim)
      m.box(px,32.9,3.83,2.5,1.82,.82,trim)
      front(m,px,4.47,3.885,.52,26.83,gold)
      for (const u of [-.67,.67]) front(m,px+u,4.47,3.89,.13,26.83,ochre)
    }
    for (const u of [11.7,19.2]) {
      front(m,u*sign,8,3.55,4,19,trim)
      front(m,u*sign,8.35,3.58,3.35,18.3,marble)
      for (const y of [10,17.5,25])
        m.box(u*sign,y,3.67,1.48,1.48,.25,gold,0,0,Math.PI/4)
    }
  }
  m.box(0,41.95,0,aperture,13.9,7,marble)
  m.box(0,35.58,3.45,14.15,1.16,1.34,gold)
  m.box(0,36.57,3.42,15.6,.82,1.6,bronze)
  m.box(0,37.22,3.53,16.25,.48,1.73,lime)
  for (const sign of [-1,1]) m.box(6.215*sign,17.5,.18,.38,35,7.57,gold)

  m.material = 0
  front(m,0,0,-3.42,12.5,35,shadow)
  front(m,0,0,-3.35,10.75,31,bronze)
  for (let i=0; i<16; i++) {
    const a = -4.4+i*.55, z = i%2===0 ? -2.65 : -2.95
    const next = i%2===0 ? -2.95 : -2.65
    const c = [0x743349,0x933f45,0x5c455c,0x40536b][i%4]
    m.quad([a,0,z],[a+.55,0,next],[a+.55,27.4,next],[a,27.4,z],c)
  }
  for (const y of [.9,1.55,25.5,26.2]) front(m,0,y,-2.57,8.85,.14,gold)
  for (let i=-4; i<=4; i++) {
    const y = 31.9 + Math.cos(i*1.5)*.55, x = 1.19*i
    m.beam([x-.61,y-.38,-2.2],[x,y,-2.2],.17,gold)
    m.beam([x,y,-2.2],[x+.61,y-.38,-2.2],.17,gold)
    m.cylinder(x,y-1.04,-2.12,.44,.15,1.6,6,gold)
  }
  m.material = 14

  // Projecting courses and a geometric frieze above the shoulders.
  m.box(0,38,0,50.95,.84,7.95,lime)
  m.box(0,41.89,3.55,49.92,5.88,.28,trim)
  for (let i=-7; i<=7; i++) {
    m.box(i*3.3,41.79,3.79,1.88,1.88,.42,bronze,0,0,Math.PI/4)
    m.box(i*3.3,41.79,4,1.2,1.2,.25,gold,0,0,Math.PI/4)
  }
  for (const [y,h,w,c] of [[45.34,1,50.7,lime],[46.16,.64,51,bronze],
    [47.23,1.5,51.6,marble],[48.57,1.18,52.3,gold],[49.61,.9,51.6,lime]]) {
    m.box(0,y,0,w,h,w-42,c)
  }
  for (let i=-16; i<=16; i++) m.box(i*1.51,46.65,4.59,.72,.91,.5,lime)
}

function holyHouse(m: MeshBuilder) {
  m.push(0,10.1,0,east)
  m.box(0,-1.58,9.2,52.5,3.16,51.2,ash)
  stair(m,0,0,34.8,32,12,.25,.51,-3.04)
  // Local Z in this frame runs east. The rear flanks step down below the upper room.
  m.box(0,24.45,4.85,18.5,48.9,40.5,lime)
  m.box(0,14.4,4.85,30,28.8,40.5,marble)
  for (const sign of [-1,1]) {
    m.push(15*sign,0,5.8,sign*east)
    for (let i=-4; i<=4; i++) {
      m.box(i*4.53,14,.09,.58,27.9,.56,trim)
      for (const y of [8,17,24]) {
        front(m,i*4.53+1.5,y,.08,.94,2.26,plinth)
        front(m,i*4.53+1.5,y+.18,.12,.62,1.95,shadow)
      }
    }
    m.pop()
    m.push(9.25*sign,0,5.8,sign*east)
    for (let i=-4; i<=4; i++) {
      front(m,i*4.25,36,.045,1.79,6.8,trim)
      front(m,i*4.25,36.48,.09,1.08,5.84,bronze)
    }
    m.pop()
  }
  m.box(0,1.26,5.8,31.25,2.52,43.25,trim)
  m.box(0,28.8,5.8,30.82,.9,43.03,lime)
  m.box(0,29.55,5.8,31.41,.6,43.44,trim)
  m.box(0,47.71,5.8,19.76,1.08,43.9,trim)
  m.box(0,49.12,5.8,20,1.74,44.22,marble)
  floor(m,0,50.045,5.8,18.45,41.3,paving)
  m.push(0,0,28.9)
  porch(m)
  m.pop()
  m.pop()
}

/** A gilded lintel and panelled double doors either side of the approach. */
function gate(m: MeshBuilder, x: number, y: number, z: number, yaw: number, tall = false) {
  const h = tall ? 18 : 13, w = tall ? 15 : 11, d = 5
  m.push(x,y,z,yaw)
  m.box(0,h/2,0,w,h,d,trim)
  m.box(0,h-.75,0,w+.7,1.5,d+.83,lime)
  m.box(0,h+.23,0,w+1,.52,d+1.14,ochre)
  for (const side of [0,Math.PI]) {
    m.push(0,0,0,side)
    front(m,0,0,2.55,6,h*.78,shadow)
    for (const sign of [-1,1]) {
      m.box(sign*1.32,h*.36,2.57,2.57,h*.72,.14,bronze)
      for (let i=0; i<3; i++) front(m,sign*1.32,.43+h*.235*i,2.68,2.04,h*.193,ochre)
      column(m,sign*3.78,0,2.67,h*.79,.53,true)
    }
    m.box(0,h*.79+.32,2.67,9.38,.72,1.71,gold)
    m.pop()
  }
  m.pop()
}

function curvedSteps(m: MeshBuilder) {
  const arc = (i: number, r: number, y: number): V3 => {
    const a = (i/20-.5)*Math.PI
    return [78.5+r*Math.cos(a),y,r*Math.sin(a)]
  }
  // The innermost landing terminates against the raised gate.
  for (let j=0; j<15; j++) {
    const r = 5+j*.42, h = 7.1-j*.25, inner = j===0 ? 0 : r-.42
    for (let i=0; i<20; i++) {
      m.quad(arc(i,inner,h),arc(i+1,inner,h),arc(i+1,r,h),arc(i,r,h),j%3===0 ? lime : paving)
      m.quad(arc(i,r,h),arc(i+1,r,h),arc(i+1,r,h-.25),arc(i,r,h-.25),ash)
    }
  }
}

function courts(m: MeshBuilder) {
  m.box(62.5,1.25,0,162,4.2,71,trim)
  m.box(29,5.22,0,95,3.76,71,ash)
  floor(m,29,7.15,0,90,66,paving)
  floor(m,109,3.39,0,62,66,paving)
  for (const sign of [-1,1]) {
    m.box(28.5,12.2,sign*32,96,10.6,7,lime)
    m.box(28.5,17.62,sign*32,97,.65,7.61,trim)
    m.box(109,7.48,sign*33,66,8.49,5,trim)
    m.box(109,11.94,sign*33,66,.54,5.6,lime)
    for (const x of [7,29,55]) {
      const yaw = sign>0 ? 0 : Math.PI
      gate(m,x,7.1,sign*34,yaw)
      m.push(x,0,sign*36.63,yaw)
      stair(m,0,7.1,0,11.84,27,.25,.36,.24)
      m.pop()
    }
    gate(m,110,3.35,sign*34,sign>0 ? 0 : Math.PI)
    m.push(110,3.35,36*sign,sign>0 ? 0 : Math.PI)
    stair(m,0,0,0,13.6,12,.247,.41,-3.2)
    m.pop()
    // Roofless rooms at the four corners of the eastern court.
    for (const x of [88,129]) {
      m.push(x,3.35,21*sign)
      for (const side of [-1,1]) {
        m.box(side*9.34,2.6,0,.75,5.2,19,ash)
        m.box(side*9.34,5.32,0,1,.24,19.3,lime)
      }
      m.box(0,2.6,-9.13*sign,18.1,5.2,.79,trim)
      m.box(0,5.32,-9.13*sign,18.65,.24,1,lime)
      m.pop()
    }
    m.push(110,3.35,10.31*sign)
    row(m,0,0,60,16,5.35,.34)
    m.box(0,5.57,sign*.55,62,.46,2.43,lime)
    m.pop()
  }
  m.box(-17.1,12,0,4.8,10.7,63,trim)
  m.box(76,11.76,0,4.84,16.85,65,trim)
  m.box(141,7.55,0,4.23,8.56,69,lime)
  gate(m,76,7.1,0,east,true)
  gate(m,141,3.35,0,east)
  m.push(144,3.35,0,east)
  stair(m,0,0,0,12.6,12,.247,.36,-3.2)
  m.pop()
  curvedSteps(m)
  // A stepped square altar in front of the porch, and its southern ramp.
  m.box(55,7.74,0,16,1.29,16,plinth)
  m.box(55,9.87,0,15,3.02,15,marble)
  m.box(55,11.43,0,14.28,.65,14.28,trim)
  for (const x of [-1,1]) for (const z of [-1,1])
    m.box(55+x*6.62,11.95,z*6.62,.68,.63,.68,lime)
  m.box(55,9.09,15,7.9,.68,15.92,ash,0,.28)
}

export const sanctuary = stonework(m => {
  m.push(0,0,0,bearing)
  courts(m)
  holyHouse(m)
  // The low stone partition is interrupted at the approaches.
  for (const sign of [-1,1]) {
    for (const [start,end] of [[-27,0],[14,22],[36,48],[62,102],[118,151]]) {
      m.box((start+end)/2,deck+.59,sign*43,end-start,1.18,.48,trim)
      m.box((start+end)/2,deck+1.27,sign*43,end-start,.18,.75,lime)
    }
    m.box(151,deck+.62,sign*25,.54,1.26,36,trim)
  }
  m.box(-27,deck+.62,0,.54,1.26,86,trim)
  m.pop()
})
