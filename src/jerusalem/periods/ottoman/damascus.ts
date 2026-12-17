import type { MeshBuilder, V3 } from '../../../mesh.ts'
import { arch, ashlar, chalk, face, honey, mass, panel, pi, sand, shadow } from './stone.ts'

// The Ottoman front looks along -v. The measured width between the
// angled returns is 19.95 m. A separate width controls each splay.
const half = 19.95/2, reach = 41.85/2, top = 16.8, bottom = -5.4
const angle = 20*pi/180
const relief = 0xc4a980

// Perspective study of Pierotti pl. VII and McDonald, 1865.
// The little stone discs have schematic floral infill.
function disc(m: MeshBuilder, u: number, y: number, z: number, r: number) {
  const pt = (j: number, f: number, depth: number): V3 => [
    u+r*f*Math.sin(j*pi/5), y+r*f*Math.cos(j*pi/5), z+depth
  ]
  for (let i = 0; i < 10; i++) {
    m.quad(pt(i,.83,.084),pt(i+1,.83,.084),pt(i+1,1,.015),pt(i,1,.015),i%3 ? honey : sand)
    m.tri(pt(i+1,.83,.084),pt(i,.83,.084),[u,y,z+.085],relief)
    if (!(i%2)) m.tri(pt(i,.74,.097),pt(i-1,.38,.097),pt(i+1,.38,.097),chalk)
  }
}

// Broken joints and restrained tonal changes along one plane of the wall.
function coursing(m: MeshBuilder, a: number, b: number, depth: number, low: number, high: number) {
  const n = Math.ceil((b-a)/1.31), width = (b-a)/n
  for (let j = low; j < high; j++) {
    const shift = (j%2)*.44
    for (let i = 0; i < n-(j%2); i++) {
      const k = (11*i+7*j+i*j*3)%17
      if (k > 5) continue
      panel(m,a+(i+.5+shift)*width,.71*j+.022,depth+.012,width-.028,.677,
        k<2 ? 0xd3bd9e : k<5 ? 0xcdb796 : 0xc2ac8d)
    }
  }
}

function shoulder(m: MeshBuilder, side: number) {
  const length = side < 0 ? 6.15 : 6.27
  const edge = half+Math.sin(angle)*length, forward = Math.cos(angle)*length
  const u = (edge+reach)/2, w = reach-edge, high = top+.62
  const block = (x: number, v: number, width: number, depth: number) => {
    mass(m,side*x,bottom,v,width,high-bottom,depth,ashlar)
  }
  block(u,-forward/2,w,forward)
  block((half+reach)/2,1.95,reach-half,3.9)
  // Mitred return from the façade to the projecting shoulder.
  const a = side*half, b = side*edge
  const face = (y: number): [V3,V3,V3] => [[a,y,0],[b,y,-forward],[b,y,0]]
  const [p,q,r] = face(bottom), [s,t,v] = face(high)
  if (side > 0) {
    m.quad(p,s,t,q,ashlar)
    m.tri(s,v,t,sand)
    m.tri(p,q,r,honey)
  } else {
    m.quad(q,t,s,p,ashlar)
    m.tri(t,v,s,sand)
    m.tri(r,q,p,honey)
  }
  m.push(side*(half+edge)/2,0,-forward/2,-side*(pi/2+angle))
  coursing(m,-length/2,length/2,0,3,23)
  disc(m,0,8.8,.016,.39)
  m.pop()
  // Facing stone, moulded cornice, and the small stepped silhouettes.
  m.push(side*u,0,-forward,pi)
  coursing(m,-w/2,w/2,0,4,24)
  for (const x of [-w*.264,w*.264]) {
    disc(m,x,8.88,0,.386)
    disc(m,x,13.71,0,.307)
  }
  for (let j = 0; j < 5; j++) {
    const x = (j-2)*(w-1.5)/4
    mass(m,x,high-.025,-.42,1.47,1.09,.86,ashlar)
    mass(m,x,high+1.04,-.42,.97,.32,.79,sand)
    if (!(j%2)) mass(m,x,high+1.35,-.42,.51,.56,.59,sand)
  }
  mass(m,0,high-.28,-.42,w+.08,.18,1.04,honey)
  m.pop()
  m.push(side*u,0,0,0)
  for (let i = 0; i < 4; i++) {
    mass(m,side*(w/2-.42),high-.012,-forward+2.35+1.96*i,.84,1.07,1.37,ashlar)
  }
  m.pop()
}

function front(m: MeshBuilder) {
  // The squared inner head sits back from the tall, moulded pointed arch.
  // The foundation panel is shown blank. Its frame measures 1.80 × 0.60 m.
  m.push(0,0,0,pi)
  for (const side of [-1,1]) {
    mass(m,side*(half+2.92)/2,bottom,-.715,half-2.92,top-bottom,1.43,ashlar)
    mass(m,side*(half+2.06)/2,bottom,-2.665,half-2.06,top-bottom,2.47,sand)
    coursing(m,side<0?-half:2.94,side<0?-2.94:half,0,1,23)
    for (const u of [4.84,8.41]) {
      disc(m,side*u,8.86,0,.39)
      disc(m,side*(u-.63),13.85,0,.364)
    }
    mass(m,side*2.14,5.84,-1.61,.43,.29,.39,honey)
    mass(m,side*.93,11.12,.07,.21,2.88,.27,chalk)
    mass(m,side*1.22,11.09,.053,.23,2.98,.19,honey)
  }
  arch(m,0,6.17,0,5.84,3.49,.49,1.43,ashlar,honey,.36,top,18)
  arch(m,0,6.17,.095,5.87,3.51,.165,.12,chalk,sand,.36,0,24)
  arch(m,0,6.17,.08,6.53,3.84,.134,.11,sand,honey,.36,0,24)
  mass(m,0,6.08,-2.66,4.12,top-6.08,2.48,ashlar)
  mass(m,0,6.13,-1.41,4.11,.16,.24,honey)
  for (let i = -3; i <= 3; i++) {
    const u = .55*i
    mass(m,u,6.32,-1.393,.535,.85,.11,i%2 ? honey : ashlar)
  }
  mass(m,0,7.26,-1.341,2.07,.83,.22,honey)
  mass(m,0,7.375,-1.222,1.80,.60,.082,chalk)
  arch(m,0,7.2,-1.33,3.94,1.11,.24,.15,honey,sand,.49)
  panel(m,0,11.31,.049,1.43,2.43,shadow)
  for (const y of [11.02,13.89]) mass(m,0,y,.085,2.63,.26,.37,chalk)
  // Projecting courses above the portal surround.
  for (const x of [-4.95,0,4.95]) {
    const y = x === 0 ? 15.06 : 14.66
    const w = x === 0 ? 1.88 : 1.26
    for (const sign of [-1,1]) {
      mass(m,x+sign*w*.32,y-.55,.18,.21,.66,.43,honey)
      mass(m,x+sign*w*.32,y-.27,.37,.26,.36,.52,ashlar)
    }
    mass(m,x,y,.39,w,1.06,.83,sand)
    mass(m,x,y+1,.39,w+.16,.19,1,honey)
  }
  mass(m,0,top-.36,-.52,2*half,.19,1.17,honey)
  for (let i = -5; i <= 5; i++) {
    mass(m,i*1.82,top-.016,-.41,1.22,1.04,.84,ashlar)
    const dx = i === 0 ? 0 : .344
    for (const side of dx ? [-1,1] : [1]) {
      mass(m,i*1.82+side*dx,top+1.018,-.41,dx ? .33 : .97,.37,.59,sand)
    }
  }
  m.pop()
}

export function damascus(m: MeshBuilder) {
  for (const side of [-1,1]) shoulder(m,side)
  front(m)
  // One transverse hall and the narrower market-side return. The three
  // openings are at different elevations above the falling pavement.
  function pier(a: number,b: number,v: number,w: number,h: number) {
    mass(m,(a+b)/2,bottom,(v+w)/2,b-a,h-bottom,w-v,sand)
  }
  pier(-5.52,-3.7,3.9,8.13,7.94)
  pier(-5.52,-1.92,8.13,9.58,7.94)
  pier(2.88,7,8.13,9.58,7.94)
  pier(-5.52,7,9.58,12.47,7.94)
  pier(4.61,7,12.47,15.56,5.94)
  pier(10.14,12.57,3.9,8.13,7.94)
  pier(10.14,12.57,8.13,15.56,5.94)
  mass(m,8.57,5.94,10.3,3.14,2,4.34,ashlar)
  pier(4.61,6.27,15.56,16.94,5.94)
  pier(10.87,12.57,15.56,16.94,5.94)
  mass(m,-3.28,-1.05,6.03,.84,.82,4.24,honey)
  mass(m,.48,-1.7,9.21,4.81,1.13,.73,honey)
  arch(m,.48,3.77,9.58,4.8,2.37,.52,1.45,sand,ashlar,.16,7.94)
  m.push(-3.7,0,6.015,-pi/2)
  arch(m,0,3.83,0,4.23,2.29,.36,13.84,ashlar,sand,.16,7.94)
  m.pop()

  // Continue the joints at the ends of both covered stretches.
  m.push(.48,-.91,9.575,pi)
  coursing(m,-2.4,2.4,0,1,8)
  m.pop()
  m.push(10.125,-1.35,6.015,-pi/2)
  coursing(m,-2.08,2.08,0,0,7)
  m.pop()
  for (const side of [-1,1]) {
    m.push(8.57+1.56*side,-2.24,11.845,-side*pi/2)
    coursing(m,-3.69,3.69,0,1,5)
    m.pop()
  }

  // Salzmann's 1854 photograph shows a disc above two nested arch heads
  // on the city side. The upper recesses are shallow.
  arch(m,8.57,1.43,15.56,3.14,1.76,.43,7.43,sand,ashlar,.23,5.94)
  arch(m,8.57,1.43,15.69,3.16,1.78,.29,.17,chalk,honey,.27)
  arch(m,8.57,1.62,16.94,4.6,2.52,.42,1.38,sand,ashlar,.26,5.94,14)
  disc(m,8.57,5.16,16.97,.29)
  mass(m,0,top-.13,1.95,2*half,.14,3.91,ashlar)
  mass(m,2.31,7.82,6.015,15.66,.17,4.26,ashlar)
  mass(m,.48,7.82,8.84,4.82,.17,1.46,ashlar)
  mass(m,8.57,5.8,12.535,3.18,.16,8.82,ashlar)
  mass(m,8.57,5.74,16.82,8.04,.26,.46,honey)
  coursing(m,4.66,6.21,16.94,0,8)
  coursing(m,10.92,12.51,16.94,0,8)
  coursing(m,-5.52,4.62,12.47,0,11)
  mass(m,.1,7.68,12.34,11.32,.24,.45,honey)
  coursing(m,-reach,-5.52,3.9,1,23)
  coursing(m,12.57,reach,3.9,1,23)
  coursing(m,-5.52,9.95,3.9,12,23)
  mass(m,0,16.36,3.91,2*reach,.18,.32,honey)
  // Recessed western range behind the flank, visible in the 1854 view.
  // It is represented in relief. The adjoining roof heights are inferred.
  for (const y of [.98,5.88]) {
    face(m,-15.65,y,3.946,3.79,2.34,1.86,0x897456,.23)
    arch(m,-15.65,y+2.34,4.02,3.79,1.86,.32,.19,sand,honey,.23,0,10)
    for (const side of [-1,1]) mass(m,-15.65+side*2.05,y-.15,3.97,.32,2.55,.24,honey)
    mass(m,-15.65,y-.22,4,6.88,.27,.36,ashlar)
  }
  for (const u of [-15.96,-9.34,-4.86,0,4.86,15.96]) {
    const span = u===0 ? 4.67 : 1.48
    const h = u===0 ? 9.27 : 11.73, rise = span*.54
    face(m,u,h,3.935,span,2.26,rise,shadow,.21)
    arch(m,u,h+2.26,3.977,span,rise,.21,.12,ashlar,sand,.21)
    mass(m,u,h-.17,4.014,span+.47,.21,.32,honey)
    if (u===0) {
      panel(m,0,11.03,3.98,.92,1.94,honey)
      mass(m,0,9.02,4.24,5.75,.3,.83,ashlar)
    } else panel(m,u,h+.12,3.972,.84,1.69,0x6e5e49)
  }
}
