import type { MeshBuilder, V3 } from '../../../mesh.ts'
import type { Point } from '../../types.ts'
import { bearing, deck, plateau, stoaAt } from './controls.ts'
import { arch, ash, bronze, clay, east, floor, front, lime, marble, paving,
  plinth, red, roof, row, shadow, stair, stonework, trim, wood } from './stone.ts'

/** Against each face of the enclosure +z points into the court. */
function edge(m: MeshBuilder, a: Point, b: Point, index: number) {
  const dx = b[0]-a[0], dz = b[1]-a[1], len = Math.hypot(dx,dz)
  m.push((a[0]+b[0])/2,0,(a[1]+b[1])/2,Math.atan2(-dz,dx))
  const x = len/2
  m.quad([x,-50,0],[-x,-50,0],[-x,deck,0],[x,deck,0],plinth)
  // Long drafted bands at the base and top of the visible wall.
  for (const y of [-26,-19,-12,-6,-1]) m.box(0,y,.18,len,.84,.65,ash)
  m.box(0,deck-.41,.21,len+.33,.87,1.17,lime)
  if (index!==0) {
    m.push(0,0,0,Math.PI)
    // A few picked-out courses leave the deeper joints to the stone shader.
    for (const y of [-17.75,-15.53,-10.83,-9.7,-8.57,-5.05,-3.93,-2.81]) {
      const n = Math.ceil(len/4.55)
      for (let j=0; j<n; j++) {
        const w = len/n
        front(m,w*(j+.5)-x,y,.032,w-.13,1.03,(j+Math.round(y))%4===0 ? trim : ash)
      }
    }
    m.pop()
  }
  if (index!==2) {
    const from = index===3 ? -x+37.3 : -x+14.6
    const to = index===1 ? x-37.3 : x-14.6
    const span = to-from
    m.box(0,deck+5.98,.86,len,12.03,1.75,trim)
    m.box(0,deck+11.95,.82,len+.26,.62,2.79,lime)
    m.box(0,deck+1.48,.79,len,1.33,2.12,ash)
    m.push((from+to)/2,deck,0)
    for (const z of [7.8,14.38]) row(m,0,z,span,Math.round(span/5.1),11.2,.67)
    for (const z of [7.8,14.38]) {
      m.box(0,11.34,z,span+2,.43,1.9,wood)
      m.box(0,11.86,z,span+2,.65,2,lime)
    }
    m.box(0,12.38,8.25,span+1.71,.55,15.55,trim)
    floor(m,0,12.7,8.25,span+1.01,14.3,0xb09981)
    // Exposed cross beams, aligned to the column rhythm.
    const bays = Math.round(span/5.1)
    for (let i=0; i<=bays; i++)
      m.box(span*(i/bays-.5),11.76,8.25,.38,.46,15.57,wood)
    m.pop()
    if (index===0) for (const side of [-1,1])
      m.box(side*(x-7.29),deck+12.25,8,15.3,.75,15.85,paving)
  }
  m.pop()
}

/** The early narrow western crossing. The pattern of the smaller spans is schematic. */
function causeway(m: MeshBuilder) {
  const w = 7.4, n = 6, pitch = 15.47
  m.push(-124.8,deck,91)
  for (let j=0; j<n; j++) {
    m.push(-(j+.5)*pitch,0,0)
    arch(m,13.1,-8.45,w,-.82)
    m.box(-pitch/2,-13.42,0,pitch-13.1,25.21,w+.04,ash)
    m.pop()
  }
  m.box(-46.27,-.44,0,93.9,.9,w+.45,paving)
  for (const sign of [-1,1]) {
    m.box(-46.27,.39,3.64*sign,93.9,.79,.36,ash)
    m.box(-46.27,.88,3.64*sign,93.9,.18,.58,lime)
  }
  m.push(0,0,0,-east)
  front(m,0,0,1.31,7.3,8,shadow)
  for (const i of [-1,1]) {
    front(m,i*1.65,.08,1.35,3.23,7.57,wood)
    m.box(i*4.08,4,1.14,.97,8.1,1.57,lime)
  }
  m.box(0,8.47,1.14,9.88,1,2.18,trim)
  m.pop()
  m.pop()
}

/** The flight across Robinson's Arch turns south at the landing. */
function southWestStair(m: MeshBuilder) {
  m.push(-120,deck,252)
  m.push(-6.03,0,0)
  arch(m,12.4,-8.63,15.5,-1.77)
  m.pop()
  m.box(-18.58,-14.89,0,12.75,29.77,15.5,ash)
  m.box(-5.98,-.83,0,12.62,1.7,15.7,paving)
  for (const i of [-1,1]) {
    m.box(-12.5,.42,i*7.57,25.12,.9,.54,lime)
    m.box(-12.5,-1.08,i*7.82,25.12,.47,.64,trim)
  }
  m.box(-24.6,.42,0,.58,.9,15,trim)
  for (let i=0; i<5; i++) {
    m.push(-18.6,-3.38*i,7.75+8.89*i)
    stair(m,0,0,0,12.69,17,.199,.523,-5.58)
    m.push(0,0,4.445,-east)
    arch(m,6.34,-9.26,12.61,-5.57)
    m.box(-3.805,-13.09,0,1.27,15.05,12.63,ash)
    m.box(3.805,-13.09,0,1.27,15.05,12.63,ash)
    m.pop()
    for (const x of [-6.14,6.14])
      m.beam([x,.55,0],[x,-2.83,8.89],.55,lime,1.07)
    m.pop()
  }
  m.pop()
}

// The ground drops inside the retaining face so the southern thresholds
// and their steps are clear of the modern surface. Keep the court level.
export function porticoGrade(east: number, south: number) {
  const outward = east*Math.sin(bearing)+south*Math.cos(bearing)
  return outward<=4 ? 0 : -18*Math.min(1,(outward-4)/10)
}

function thresholds(m: MeshBuilder) {
  // Two double openings are a choice between competing reconstructions.
  for (const x of [-18,51]) {
    m.push(x,deck-12,271.1)
    for (const sign of [-1,1]) {
      front(m,3.18*sign,0,.12,5.48,6.18,shadow)
      for (const p of [-1,1])
        front(m,3.18*sign+1.33*p,0,.16,2.59,5.87,wood)
      for (const y of [.52,2.95,5.24]) m.box(sign*3.18,y,.23,5.31,.22,.21,bronze)
    }
    for (const px of [-6.4,0,6.4]) m.box(px,3.16,.34,1.11,6.33,.68,trim)
    m.box(0,6.81,.47,14.89,1.01,1.03,lime)
    m.box(0,7.59,.54,15.55,.59,1.27,ash)
    const w = x<0 ? 62 : 27
    m.box(0,-6.22,3.74,w,12.45,7.58,paving)
    // Alternating broad treads and short treads.
    for (let i=0; i<15; i++) {
      const y = -.36*i
      m.box(0,y-5,8.06+i*1.31,w,10,1.01,i%2===0 ? trim : paving)
      m.box(0,y-5.18,8.72+i*1.31,w,10,.31,lime)
    }
    m.pop()
  }
}

/** A cross street at the foot of the southern steps. Its western end meets
 * the landing below the turn of Robinson's stair. The lower flights bridge
 * the difference between the reconstructed level and the modern slope. */
function ophel(m: MeshBuilder) {
  const top = deck-17.43, level = 301.37
  m.box(-32.1,top-8,level,209.8,16,6.62,ash)
  m.box(-32.1,top-.23,level,210.22,.49,6.86,paving)
  for (let x=-130; x<73; x+=3.46)
    floor(m,x,top+.045,level,3.39,6.38,x<-70 ? paving : trim)
  for (const [x,n,w] of [[-18,43,18.45],[51,58,12.12]]) {
    stair(m,x,top,304.76,w,n,.221,.36,top-17.5)
    for (const sign of [-1,1]) {
      const u = x+sign*w/2
      m.beam([u,top+.49,304.76],[u,top+.49-.221*n,304.76+.36*n],.48,lime,.94)
    }
  }
  for (const [x,n] of [[-70,7],[-2,9],[62,3]]) {
    for (let i=0; i<n; i++) {
      const u = x+i*4.47
      front(m,u,top-5.66,304.75,2.72,3.95,wood)
      front(m,u,top-5.66,304.81,2.32,3.51,shadow)
      m.box(u,top-1.4,304.88,3.31,.43,.53,trim)
    }
  }
  for (const [x,width] of [[-82.5,110], [18,52], [64.8,15.4]]) {
    m.box(x,top+.35,304.45,width,.71,.57,ash)
    m.box(x,top+.76,304.45,width,.17,.84,lime)
  }
}

function pavingInlay(m: MeshBuilder) {
  m.material = 0
  for (const [x,z,w,d] of [[-68,13,66,382],[27,-111,109,105],[26,131,111,129]]) {
    for (const sign of [-1,1]) {
      floor(m,x+sign*w/2,deck+.04,z,.83,d,plinth)
      floor(m,x,deck+.04,z+sign*d/2,w,.83,plinth)
    }
  }
  // Coloured stone inlays under the portico and around the eastern approach.
  for (const [u,v,bays,yaw] of [[-108,225,43,0],[102,59,7,0],[102,-59,7,0],[-50,-177,27,0],
    [-77,59,11,0],[-77,-59,11,0],[-45,-115,41,-east]]) {
    m.push(u,deck+.055,v,yaw)
    for (let i=0; i<bays; i++) {
      const x = i*6.05, c = i%2===0 ? 0x8a7565 : 0xa37457
      floor(m,x,0,0,6.05,4.21,c)
      floor(m,x,.028,0,5.51,3.66,trim)
      for (const s of [-1,1]) {
        m.tri([x-2.65*s,.064,s*1.57],[x-1.27*s,.064,s*1.57],[x-2.65*s,.064,0],c)
        m.tri([x+2.65*s,.064,s*1.57],[x+2.65*s,.064,0],[x+1.27*s,.064,s*1.57],0xb79672)
      }
      m.quad([x-1.42,.072,0],[x,.072,1.53],[x+1.42,.072,0],[x,.072,-1.53],c)
      floor(m,x,.1,0,.96,.96,i%2 ? red : 0x958d73)
    }
    m.pop()
  }
  m.material = 14
}

/** Bilinear courses follow the slight taper of the court. Small differences in
 * tone break up the broad surface without speculating about a pavement plan. */
function flags(m: MeshBuilder) {
  const [nw,ne,se,sw] = plateau, nx = 60, nz = 99
  const edgePoint = (a: Point,b: Point,u: number) => [a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])] as Point
  const position = (i: number, j: number): V3 => {
    const left = edgePoint(nw,sw,j/nz), right = edgePoint(ne,se,j/nz)
    const [x,z] = edgePoint(left,right,i/nx)
    return [x,deck,z]
  }
  const shades = [paving,0xd2c0a6,0xcdbb9f,0xd5c4a9,0xd3c1a7]
  for (let j=0; j<nz; j++) for (let i=0; i<nx; i++) {
    const n = Math.floor(Math.abs(Math.sin(57.2*i+25.4*j))*997)%shades.length
    m.quad(position(i,j+1),position(i+1,j+1),position(i+1,j),position(i,j),shades[n])
  }
}

/** The retainer and porticoes share one frame with the sanctuary. */
export const enclosure = stonework(m => {
  m.push(-stoaAt[0]*Math.cos(bearing)-stoaAt[1]*Math.sin(bearing),0,
    stoaAt[0]*Math.sin(bearing)-stoaAt[1]*Math.cos(bearing),bearing)
  flags(m)
  for (let i=0; i<4; i++) edge(m,plateau[i],plateau[(i+1)%4],i)
  causeway(m)
  southWestStair(m)
  thresholds(m)
  ophel(m)
  pavingInlay(m)
  m.pop()
  m.push(0,deck,0,bearing)
  royalPortico(m)
  m.pop()
})

function royalPortico(m: MeshBuilder) {
  const length = 274, bays = 53
  m.box(0,.13,0,278,.26,36.6,trim)
  m.box(0,6.46,17.89,279,12.93,2.18,ash)
  m.box(0,1.4,18.57,279,2.31,1.14,lime)
  m.box(0,11.21,18.57,279,1.63,1.51,trim)
  for (let i=0; i<=bays; i++) {
    const x = length*(i/bays-.5)
    m.box(x,6.48,18.99,1.15,8.13,.48,lime)
    m.box(x,10.48,19.24,1.69,.62,.76,trim)
  }
  // Three open ranks and a fourth expressed as engaged pilasters.
  for (const z of [-16.66,-7,7]) {
    row(m,.26,z,length,bays,10.52,.78,z===-16.66)
    m.box(0,11.24,z,276,.93,2.34,trim)
    m.box(0,11.92,z,276.88,.51,2.65,lime)
  }
  for (const sign of [-1,1]) {
    const z = 7.16*sign
    m.box(0,16.26,z,276,8.34,.94,trim)
    m.box(0,13.77,z,277,.76,1.23,lime)
    m.box(0,19.78,z,277,.75,1.48,marble)
    for (let j=0; j<bays; j++) {
      const x = length*((j+.5)/bays-.5)
      m.push(x,0,z+.54*sign,sign===1 ? 0 : Math.PI)
      front(m,0,14.9,.045,3.35,3.97,wood)
      front(m,0,15.06,.088,3,3.68,shadow)
      m.box(0,16.89,.13,.28,3.8,.26,lime)
      m.box(0,14.86,.12,3.79,.22,.41,lime)
      m.pop()
    }
    m.box(138.09*sign,16.28,0,1.03,8.39,14.48,ash)
    roof(m,0,12.57,12.92*sign,279,12.91,1.36,clay)
  }
  roof(m,0,20.54,0,279.3,16.9,3.13,0xa05f45)
  for (let i=0; i<=bays; i++) {
    const x = length*(i/bays-.5)
    m.box(x,12,-.07,.51,.31,36.51,wood)
    m.box(x,20.04,0,.44,.35,15.83,wood)
  }
}
