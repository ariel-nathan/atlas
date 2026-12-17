import type {V3} from '../../../mesh.ts'
import {
  type Mesh, pi,tau,ashlar,buff,sand,lead,slate,joint,cedar,shade,bronze,
  arc,block,course,cupola,face,light,opening,pillar,steps,
} from './stone.ts'

const gold = 0xd2a04a, pale = 0xe5c681, tessera = 0xb99150
const glass = 0x315956, malachite = 0x397660, jasper = 0x713e32
const marble = 0xd9ccb3, vein = 0xbba98e
const radius = 53.75/2, apothem = radius*Math.cos(pi/8)
const width = radius*2*Math.sin(pi/8), bay = width/7

function diamond(m:Mesh,x:number,y:number,w:number,h:number,z:number,color:number) {
  m.quad([x-w,y,z],[x,y-h,z],[x+w,y,z],[x,y+h,z],color)
}

/** Abstract vegetal tesserae. The lost program is not reconstructed literally. */
function palm(m:Mesh,x:number,y:number,z:number,s:number) {
  face(m,x,y,z,.072*s,1.15*s,jasper)
  for (const side of [-1,1]) {
    for (let i=0; i<2; i++) {
      const l = y+s*(i*.34+.12), dx = s*side
      const a:V3=[x,l,z+.012], b:V3=[x+dx*.29,l+.09*s,z+.012]
      const c:V3=[x+dx*.45,l+.47*s,z+.012], d:V3=[x+dx*.13,l+.35*s,z+.012]
      if (side===1) m.quad(a,b,c,d,i?glass:malachite)
      else m.quad(a,d,c,b,i?glass:malachite)
    }
  }
  diamond(m,x,y+s,.16*s,.35*s,z+.018,malachite)
}

/** Window in a golden surround. Roman glazing and later grilles give no exact template. */
function screen(m:Mesh,x:number,y:number,w:number,h:number) {
  const spring = y+h-w/2
  light(m,x,y,.052,w+.27,h+.14,glass,8)
  light(m,x,y+.07,.065,w-.07,h-.15,shade,8)
  m.push(x,spring,.073)
  arc(m,0,w/2-.025,.082,pale,gold,8)
  m.pop()
  for (const side of [-1,1]) {
    face(m,x+w*side*.47,y,.09,.085,h-w/2,vein)
    face(m,x+w*side*.16,y,.08,.065,h-.22,vein)
  }
  for (let i=1; i<5; i++) face(m,x,y+(h-w/2)*i/4,.095,w-.12,.065,marble)
  m.box(x,y-.08,.095,w+.35,.16,.24,marble)
}

/** Shallow timber hoods shelter double doors with bronze strapwork. */
function porch(m:Mesh) {
  block(m,0,1.18,5.2,2.6,.02,.23,marble)
  block(m,0,2.62,5.7,.35,.01,.12,vein)
  face(m,0,.19,.12,3.47,4.6,shade)
  for (const side of [-1,1]) {
    face(m,side*.695,.22,.148,1.35,4.09,cedar)
    for (let k=0; k<3; k++) {
      face(m,side*.695,k*1.2+.53,.16,1.24,1.04,bronze)
      face(m,side*.695,k*1.2+.61,.17,1.06,.88,cedar)
      diamond(m,side*.695,k*1.2+1.05,.32,.32,.18,gold)
    }
    m.box(side*1.68,2.41,.21,.42,4.8,.52,marble)
    for (const z of [1,2.23]) pillar(m,side*2.14,z,4.86,.215,side>0?vein:marble)
  }
  m.box(0,4.66,.3,4.1,.58,.69,marble)
  m.box(0,5,1.24,5.15,.36,2.73,cedar)
  m.box(0,5.26,1.27,5.56,.17,3.15,tessera)
  m.box(0,5.42,1.28,5.6,.19,3.15,slate,0,.09)
}

function octagonSide(m:Mesh,door:boolean) {
  m.material = 0
  face(m,0,.36,.012,width,4.18,marble)
  for (let i=-3; i<=3; i++) {
    const x = i*bay
    if (door && !i) {
      porch(m)
      light(m,0,5.3,.031,2.2,3.87,glass)
      light(m,0,5.38,.044,1.97,3.67,tessera)
      palm(m,0,5.68,.066,2.13)
    } else {
      // Pairs of pale book-matched slabs in marble frames.
      for (const s of [-1,1]) {
        const c = x+bay*.24*s
        face(m,c,.58,.025,bay*.44,3.48,vein)
        face(m,c,.69,.036,bay*.375,3.27,i%2?0xd5c0a2:0xd1c6b3)
        const q = .15*s
        m.quad([c-.46,2.05-q,.049],[c+.46,2.05+q,.049],
          [c+.46,2.12+q,.049],[c-.46,2.12-q,.049],vein)
      }
      if (Math.abs(i)===3) {
        light(m,x,4.86,.043,2.14,4.36,glass)
        light(m,x,4.95,.056,1.93,4.16,gold)
        palm(m,x,5.26,.074,1.96)
        diamond(m,x,8.23,.17,.19,.085,jasper)
      } else screen(m,x,4.86,1.86,4.16)
    }
    // Gold-ground vegetal frieze above the arcade. Avoid pseudo-inscriptions.
    diamond(m,x,10.66,.76,.62,.04,glass)
    diamond(m,x,10.66,.54,.43,.06,pale)
    diamond(m,x,10.66,.29,.25,.08,malachite)
    for (const s of [-1,1]) {
      palm(m,x+s*1.03,10.12,.041,.84)
      diamond(m,x+s*1.25,8.99,.16,.29,.039,jasper)
    }
  }
  for (let i=-3; i<3; i++) {
    const x = (i+.5)*bay
    face(m,x,4.73,.034,.15,4.6,glass)
    for (let k=0; k<6; k++) diamond(m,x,k*.73+5.13,.122,.19,.06,pale)
  }
}

function dome(m:Mesh) {
  m.material = 0
  // Hollow courses avoid coplanar cylinder lids protruding through the roof.
  m.cylinder(0,.17,0,radius+.3,radius+.49,.34,8,vein,pi/8)
  course(m,8,radius,.32,radius,11.78,tessera)
  for (let i=0; i<8; i++) {
    m.push(0,0,0,i*pi/4).push(0,0,apothem)
    octagonSide(m,i%2===0)
    m.pop().pop()
  }
  const bands = [
    [.4,.14,marble],[4.32,.17,vein],[4.46,.14,marble],[4.6,.12,glass],
    [9.37,.16,glass],[9.56,.19,pale],[9.81,.29,glass],
    [11.44,.18,pale],[11.69,.35,glass],[12,.25,marble],
  ]
  for (const [y,h,c] of bands) {
    const r = radius+(c===marble?.24:.096)
    course(m,8,r,y-h/2,r,y+h/2,c)
    if (c===marble) course(m,8,r,y+h/2,radius,y+h/2,c)
  }
  course(m,8,radius+.24,12.125,radius-.47,12.125,marble)
  course(m,8,radius-.47,12.125,radius-.47,9.55,ashlar)
  course(m,8,radius,9.58,10.7,13.91,lead)
  // Standing joins follow the eight roof pitches.
  for (let i=0; i<8; i++) {
    m.push(0,0,0,i*pi/4)
    for (let j=-4; j<=4; j++) {
      m.beam([j*2.13,9.78,24.3],[j*1.00,13.66,11.08],.088,slate)
    }
    m.pop()
  }

  const drum = 11.42
  course(m,16,drum,12.77,drum,20.52,tessera)
  for (let i=0; i<16; i++) {
    m.push(0,0,0,i*pi/8).push(0,0,drum*Math.cos(pi/16))
    screen(m,0,14.82,1.59,3.48)
    for (const s of [-1,1]) {
      palm(m,s*1.57,15.37,.06,1.29)
      diamond(m,s*1.57,17.78,.28,.34,.06,glass)
    }
    m.pop().pop()
  }
  for (const y of [14.10,18.61,19.31]) course(m,16,11.51,y,11.51,y+.21,glass)
  m.cylinder(0,19.97,0,11.78,11.45,.88,32,gold)
  m.cylinder(0,20.45,0,11.7,11.91,.32,48,bronze)
  cupola(m,20.58,11.64,11.41,40,11,[0xc48a35,0xd99d3e,0xe1a83e,0xdca442,0xd8a452],.065)
  m.cylinder(0,32.05,0,.57,1.04,.43,16,bronze)
  m.cylinder(0,33.09,0,.028,.19,2.01,10,gold)
  m.sphere(0,32.62,0,.32,.35,.32,pale,10)
  m.sphere(0,33.22,0,.23,.26,.23,gold,8)
}

/** The eleven sides of the outer ring do not align with the six inner supports. */
function chain(m:Mesh) {
  m.cylinder(0,.11,0,7.05,7.21,.22,11,vein)
  for (const [sides,r,h] of [[11,6.47,3.05],[6,2.98,4.61]]) {
    const pitch = pi/sides
    for (let i=0; i<sides; i++) {
      const a = i*2*pitch
      pillar(m,r*Math.sin(a+pitch),r*Math.cos(a+pitch),h,.21,i%3 ? marble : 0xb37f68)
      block(m,r*Math.sin(a+pitch),r*Math.cos(a+pitch),.3,.3,h,h+1.71,vein)
      m.push(0,0,0,a).push(0,0,r*Math.cos(pitch))
      opening(m,r*2*Math.sin(pitch),h,.44,marble,8,1.46)
      m.push(0,h,.24)
      arc(m,0,r*Math.sin(pitch),.18,tessera,jasper,8,1.46)
      m.pop().pop().pop()
    }
  }
  course(m,11,6.8,4.71,6.8,5.13,glass)
  course(m,11,6.04,4.71,6.8,4.71,glass)
  course(m,11,6.04,5.34,6.04,4.71,tessera)
  course(m,11,2.5,5.88,6.99,4.9,cedar)
  course(m,11,6.98,4.9,6.98,5.04,bronze)
  course(m,11,6.98,5.04,2.45,6.03,lead)
  course(m,6,3.31,5.72,3.31,6.71,gold)
  m.cylinder(0,6.52,0,3.22,3.22,.4,6,cedar,pi/6)
  for (let i=0; i<6; i++) {
    m.push(0,0,0,i*tau/6)
    light(m,0,6.08,2.88,.61,.57,joint)
    m.pop()
  }
  m.cylinder(0,6.86,0,2.93,3.32,.35,12,marble)
  cupola(m,7,2.85,2.69,16,6,[slate,lead,0x797b7b],0)
  m.cylinder(0,9.82,0,.07,.27,.69,8,gold)
}

/** One platform and one grade for the paired shrines. Local z leads to the hall. */
export function rockAndChain(m:Mesh) {
  const h = 4.32
  m.material = 14
  const outline = [[-43,-45],[55,-51],[54,45],[-43,45]]
  for (let i=0; i<4; i++) {
    const [x,z] = outline[i], [u,v] = outline[(i+1)%4]
    m.quad([x,-1,z],[x,h,z],[u,h,v],[u,-1,v],buff)
    m.tri([x,h,z],[0,h,0],[u,h,v],0xc8b596)
  }
  for (const [x,z,yaw,w] of [[0,45,0,16],[54,0,pi/2,13],[-43,0,-pi/2,13],[0,-47,pi,14]]) {
    m.push(x,0,z,yaw)
    steps(m,w,h,24,.39)
    m.pop()
  }
  m.push(0,h,0)
  // Inlaid paving intervals and radiating axes.
  m.material = 0
  for (let i=0; i<8; i++) {
    m.push(0,0,0,i*pi/4)
    for (const s of [-1,1]) {
      const len = i%2===0?13:20
      m.box(s*3.27,.017,26+len/2,.25,.04,len,vein)
    }
    m.pop()
  }
  course(m,8,34,.025,32.92,.025,sand)
  course(m,8,32.8,.028,32.43,.028,vein)
  dome(m)
  m.push(40.1,0,.65)
  chain(m)
  m.pop().pop()
}
