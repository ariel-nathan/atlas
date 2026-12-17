import type {MeshBuilder, V3} from '../../mesh.ts'
import type {District, Point} from '../types.ts'

const {sin, cos, PI} = Math
const DEG = PI / 180
const SIDE = 20.59
const RISE = 4
const IVORY = 0xe2dace, MARBLE = 0xcfc6b8, SAND = 0xc5ae8f, OCHRE = 0xa99173
const INDIGO = 0x203d68, COBALT = 0x29547d, SEA = 0x318e99, SKY = 0x83bcc1
const INK = 0x162838, BRONZE = 0x865632, GOLD = 0xe3a73e
const LEAD = 0x81878a

// Unless noted, a facade is drawn from its local pavement with +z facing out.
function panel(m: MeshBuilder, x: number, y: number, z: number, w: number, h: number, color: number) {
  const a = x - w / 2, b = x + w / 2
  m.quad([a,y,z], [b,y,z], [b,y+h,z], [a,y+h,z], color)
}

function diamond(m: MeshBuilder, x: number, y: number, z: number, w: number, h: number, color: number) {
  m.quad([x-w,y,z], [x,y-h,z], [x+w,y,z], [x,y+h,z], color)
}

// Alternating ceramic star and leaf geometry. All units are metres.
function rosette(m: MeshBuilder, x: number, y: number, z: number, r: number, color: number) {
  const a = r/Math.SQRT2
  panel(m,x,y-a,z,2*a,2*a,color)
  diamond(m,x,y,z+.004,r,r,color)
  diamond(m,x,y,z+.018,.57*r,.57*r,COBALT)
  diamond(m,x,y,z+.032,.25*r,.25*r,0xe1b15a)
}

function polar(r: number, y: number, a: number): V3 {
  return [r*sin(a), y, r*cos(a)]
}

// Revolve adjacent radii without hidden caps. The first edge runs toward +x at the south pole.
function band(m: MeshBuilder, n: number, r: number, y: number, toR: number, toY: number, color: number) {
  for (let i = 0; i < n; i++) {
    const a = 2*PI*i/n, b = 2*PI*((i+1)%n)/n
    m.quad(polar(r,y,a), polar(r,y,b), polar(toR,toY,b), polar(toR,toY,a), color)
  }
}

function column(m: MeshBuilder, x: number, z: number, h: number, r: number, color: number) {
  m.box(x,.15,z, 3*r,.30,3*r, MARBLE)
  m.push(x,0,z)
  band(m, 6, r*1.3,.30, r,.48, IVORY)
  band(m, 6, r,.48, r*.87,h-.56, color)
  band(m, 6, r*.87,h-.56, r*1.45,h-.24, IVORY)
  m.box(0,h-.12,0, 3*r,.24,3*r, MARBLE)
  m.pop()
}

// A free-standing opening. Both faces, the curved soffit and solid spandrels
// are visible when looking back across the court through the columns.
function arcade(m: MeshBuilder, width: number, spring: number, rise: number, top: number, depth: number,
    stone: number, trim: number) {
  const r = width/2, d = depth/2, border = Math.min(.36, .17*r)
  function arch(t: number, z: number, outer = false): V3 {
    const u = outer ? 0 : border
    return [(r-u)*sin(t), spring+(rise-u)*cos(t)*(1-.24*Math.abs(sin(t))), z]
  }
  const blocks = width > 5 ? 14 : 6
  for (let i = 0; i < blocks; i++) {
    const a = i*PI/blocks-PI/2, b = (i+1)*PI/blocks-PI/2
    const color = i%2 ? stone : trim
    const p = arch(a,d), q = arch(b,d), s = arch(a,-d), t = arch(b,-d)
    const op = arch(a,d,true), oq = arch(b,d,true), os = arch(a,-d,true), ot = arch(b,-d,true)
    m.quad(p,q,oq,op,color).quad(t,s,os,ot,color)
    m.quad(op,oq,[oq[0],top,d],[op[0],top,d],stone)
    m.quad(ot,os,[os[0],top,-d],[ot[0],top,-d],stone)
    m.quad(s,t,q,p,OCHRE)
  }
}

// A band of metal panels fitted to an elliptical meridian, with a straight
// skirt and narrow, darker standing joints. The spring and crown are absolute.
function shell(m: MeshBuilder, r: number, spring: number, shoulder: number, crown: number,
    golden: boolean, n: number, courses: number) {
  const seam = golden ? 0xbe8023 : 0x525c65
  const metal = golden ? [0xd89a2d,0xe4a531,0xebb33c,0xf2b941,0xf7bf46,0xfac550,0xfccc60,0xf8ce6a] :
    [0x6f777f,0x757e87,0x7a838c,0x818993,0x858e97,0x8a929c,0x9098a1,0x979fa9]
  band(m,n,r*.97,spring-.22,r+.14,spring,seam)
  band(m,n,r+.14,spring,r,spring+.19,golden ? 0xffcf62 : 0x99a0a5)
  for (let j = 0; j < n; j++) {
    const a = 2*PI*j/n, b = 2*PI*(j+1)/n
    let radius = r, y = spring+.19
    for (let i = 0; i <= courses; i++) {
      const u = i*PI/(2*courses)
      const ny = shoulder+(crown-shoulder)*sin(u), nr = i === courses ? 0 : r*cos(u)
      const shade = Math.floor((i/courses)*5)+(j*7+i*5)%3
      const color = metal[shade]
      const split = j%2 || r < 4 ? a : a+(b-a)*.065
      if (split !== a) m.quad(polar(radius,y,a), polar(radius,y,split), polar(nr,ny,split), polar(nr,ny,a), seam)
      m.quad(polar(radius,y,split), polar(radius,y,b), polar(nr,ny,b), polar(nr,ny,split), color)
      radius = nr
      y = ny
    }
  }
}

function finial(m: MeshBuilder, base: number, scale: number) {
  const s = scale
  m.push(0,base,0,PI/2)
  band(m,12,1.02*s,-.13*s,.27*s,.56*s,0xbd822c)
  m.cylinder(0,2.2*s,0,.07*s,.14*s,3.6*s,8,GOLD)
  const detail = s < .5 ? 5 : 8
  m.sphere(0,1.08*s,0,.59*s,.55*s,.59*s,0xefb34a,detail)
  m.sphere(0,2.31*s,0,.47*s,.73*s,.47*s,GOLD,detail)
  m.sphere(0,3.43*s,0,.32*s,.33*s,.32*s,0xf3c567,6)
  function tip(t: number, inner: boolean, z: number): V3 {
    const r = inner ? .435 : .55
    return [r*s*sin(t), (4.48+(inner ? .105 : 0)-r*cos(t))*s, z*s]
  }
  for (let i = 0; i < 14; i++) {
    const a = (i-7)*PI/7, b = (i-6)*PI/7
    const p = tip(a,false,.069), q = tip(b,false,.069), u = tip(a,true,.069), v = tip(b,true,.069)
    const f = tip(a,false,-.069), g = tip(b,false,-.069), h = tip(a,true,-.069), k = tip(b,true,-.069)
    m.quad(p,q,v,u,GOLD).quad(g,f,h,k,GOLD)
    m.quad(f,g,q,p,0xbf8939).quad(u,v,k,h,0xffce68)
  }
  m.pop()
}


// Each arched light has a dark back, sloped side reveals, a ring of glazed
// tiles and a small screen. The end bays have patterned solid inserts.
function light(m: MeshBuilder, sill: number, spring: number, r: number, blind: boolean, stone = false) {
  const border = stone ? SAND : SKY
  const face = blind ? SEA : INK
  const height = spring-sill
  panel(m,0,sill,.02,2*r,height,face)
  for (const k of [-1,1]) {
    const a = k*r, b = k*(r+.11)
    const p: V3 = [a,sill,.02], q: V3 = [b,sill,.15], u: V3 = [b,spring,.15], v: V3 = [a,spring,.02]
    if (k > 0) m.quad(p,q,u,v,stone ? OCHRE : INDIGO)
    else m.quad(v,u,q,p,stone ? OCHRE : INDIGO)
    panel(m,k*(r+.175),sill,.15,.13,height,border)
    panel(m,k*(r+.275),sill,.14,.07,height,stone ? MARBLE : SEA)
  }
  for (let i = 0; i < 6; i++) {
    const a = (i-3)*PI/6, b = (i-2)*PI/6
    const p = (t: number, add: number, z: number): V3 =>
      [(r+add)*sin(t),spring+(r+add)*1.13*cos(t),z]
    const u = p(a,0,.02), v = p(b,0,.02), w = p(a,.11,.15), t = p(b,.11,.15)
    m.tri([0,spring,.02],v,u,face)
    m.quad(u,v,t,w,stone ? OCHRE : INDIGO)
    m.quad(w,t,p(b,.29,.15),p(a,.29,.15),i%2 ? border : IVORY)
  }
  panel(m,0,sill-.09,.15,2*r+.56,.14,border)
  if (blind) {
    diamond(m,0,sill+height*.64,.04,.91*r,height*.63,SKY)
    diamond(m,0,sill+height*.64,.06,.77*r,height*.52,COBALT)
    rosette(m,0,sill+height*.64,.08,.68*r,IVORY)
  } else {
    const lattice = stone ? 0x6b8378 : 0x88a3a5
    for (const k of [-1,1]) panel(m,k*.37*r,sill,.048,.065,height+.86*r,lattice)
    for (const t of [.32,.66,1]) panel(m,0,sill+t*height,.05,2*r,.068,lattice)
    diamond(m,0,spring+.5*r,.07,.27*r,.35*r,border)
    for (const t of [.16,.49,.83]) {
      diamond(m,0,sill+height*t,.07,.33*r,.26*r,lattice)
      if (!stone) diamond(m,0,sill+height*t,.09,.17*r,.15*r,INDIGO)
    }
  }
}

function marble(m: MeshBuilder, face: number, bay: number, width: number) {
  const stone = (face+2*bay+6)%3
  const inset = [0xc2b7a9,0xd6cfc4,0xcac4bc][stone]
  const frame = face === 7 ? 0x986a52 : 0x76685e
  panel(m,0,.38,.015,width-.032,3.83,inset)
  panel(m,0,.58,.04,width-.38,3.34,frame)
  panel(m,0,.65,.064,width-.52,3.20,IVORY)
  if ((face === 1 || face === 7) && !bay) {
    panel(m,0,1.12,.085,1.69,2.19,BRONZE)
    panel(m,0,1.22,.1,1.45,1.99,INK)
    for (let j = -2; j <= 2; j++) panel(m,j*.27,1.22,.12,.06,1.99,OCHRE)
  } else if (Math.abs(bay) === 2) {
    for (const [r,z,color] of [[.91,.08,frame],[.82,.1,inset]]) {
      const p = (i: number): V3 => [r*sin(i*PI/3),2.04+r*1.24*cos(i*PI/3),z]
      m.quad(p(0),p(5),p(4),p(3),color).quad(p(3),p(2),p(1),p(0),color)
    }
    diamond(m,0,3.42,.08,.20,.19,frame)
  } else {
    panel(m,0,.84,.082,width-.99,2.8,inset)
    // Bookmatched veins change inclination between adjacent slabs.
    const start = 1.14+.41*stone, end = 3.44-.59*stone
    for (const k of [-1,1]) {
      m.tri([0,start,.1],[k*.90,end-.14*k,.1],[k*.90,end+.14*k,.1],0xb7ac9f)
      m.tri([0,start+.53,.11],[k*.83,end+.12-.08*k,.11],[k*.83,end+.12+.08*k,.11],0xddd5c7)
    }
  }
}

function tileBay(m: MeshBuilder, bay: number, width: number) {
  panel(m,0,4.55,.018,width-.13,4.91,bay%2 ? COBALT : 0x33658b)
  for (const k of [-1,1]) {
    panel(m,k*(width/2-.17),4.55,.05,.077,4.94,SEA)
    panel(m,k*1.13,4.71,.06,.086,2.87,SKY)
    diamond(m,k*1.053,8.72,.06,.26,.30,SEA)
    diamond(m,k*1.053,8.72,.08,.13,.15,IVORY)
  }
  light(m,4.97,7.55,.75,Math.abs(bay) === 3)
  panel(m,0,9.14,.04,1.95,.10,SKY)
  diamond(m,0,9.19,.06,.34,.27,INDIGO)
  diamond(m,0,9.19,.08,.18,.16,IVORY)
  // A geometric substitute for the inscribed band. No simulated lettering.
  rosette(m,0,10.99,.06,.41,IVORY)
  for (const k of [-1,1]) {
    const p: V3 = [.22*k,10.94,.05], q: V3 = [.31*k,10.85,.05]
    const u: V3 = [1.27*k,11.04,.05], v: V3 = [.79*k,11.24,.05]
    if (k > 0) m.quad(p,q,u,v,SKY)
    else m.quad(v,u,q,p,SKY)
    diamond(m,k*1.30,10.93,.07,.17,.19,IVORY)
  }
}

function porch(m: MeshBuilder, face: number) {
  const south = face === 0, north = face === 4
  m.box(0,.085,1.48,9.13,.17,3.03,0xa5998c)
  m.box(0,.196,1.44,8.95,.083,2.94,IVORY)
  panel(m,0,.25,.13,3.19,4.48,INK)
  for (const k of [-1,1]) {
    const x = k*.665
    panel(m,x,.26,.15,1.3,4.3,0x664834)
    for (let j = 0; j < 3; j++) {
      panel(m,x,.46+j*1.33,.17,1.04,1.15,0xb58a4e)
      panel(m,x,.53+j*1.33,.19,.90,1,BRONZE)
      diamond(m,x,1.02+j*1.33,.21,.32,.36,0xd9b15f)
    }
    m.box(k*1.63,2.44,.24,.36,4.44,.39,MARBLE)
    for (const side of [1.79,4.15]) column(m,k*side,2.48,5.42,.205,k === 1 ? IVORY : MARBLE)
    if (south) for (const side of [1.79,4.15]) column(m,k*side,.63,5.42,.21,MARBLE)
  }
  m.box(0,4.63,.23,3.62,.25,.41,IVORY)
  if (south) {
    m.box(0,5.53,1.40,9.14,.24,2.96,0x64442f)
    m.box(0,5.83,1.49,9.39,.39,3.11,BRONZE)
    m.box(0,6.104,1.49,9.71,.16,3.22,LEAD)
    for (let i = -7; i <= 7; i++) diamond(m,i*.6,5.84,3.07,.20,.155,0xe0ba77)
  } else {
    // Vaulted middle, with a stone screen to the north.
    for (const k of [-1,1]) {
      m.box(k*3.02,5.66,1.4,2.85,.48,2.86,SAND)
      m.box(k*3.02,5.98,1.4,2.97,.16,2.98,IVORY)
    }
    if (north) {
      m.box(0,2.84,2.36,3.22,5.21,.58,SAND)
      m.push(0,0,2.67)
      light(m,1.04,3.61,.96,false,true)
      m.pop()
    }
    for (let j = -4; j < 4; j++) {
      const p = (n: number, r: number, z: number): V3 => [r*sin(n*PI/8),5.42+r*cos(n*PI/8),z]
      m.quad(p(j,1.85,2.98),p(j+1,1.85,2.98),p(j+1,1.85,0),p(j,1.85,0),LEAD)
      m.quad(p(j,1.49,0),p(j+1,1.49,0),p(j+1,1.49,2.98),p(j,1.49,2.98),COBALT)
      m.quad(p(j,1.49,2.98),p(j+1,1.49,2.98),p(j+1,1.85,2.98),p(j,1.85,2.98),j%2 ? IVORY : SAND)
    }
  }
}

function octagon(m: MeshBuilder) {
  const halfAngle = PI/8, radius = SIDE/(2*sin(halfAngle)), apothem = radius*cos(halfAngle)
  const width = SIDE/7
  m.push(0,0,0,-halfAngle)
  const profile: [number,number,number][] = [
    [radius+.28,0,MARBLE], [radius+.28,.23,OCHRE], [radius,.38,IVORY],
    [radius,4.23,MARBLE], [radius+.23,4.30,IVORY], [radius+.23,4.48,IVORY],
    [radius,4.56,INDIGO], [radius,9.51,COBALT], [radius+.10,9.58,SEA],
    [radius+.10,9.74,SKY], [radius,10.14,COBALT], [radius,10.32,SEA],
    [radius,10.42,IVORY], [radius,11.55,INDIGO], [radius,11.65,IVORY],
    [radius,11.91,SEA], [radius+.14,11.95,MARBLE], [radius+.14,12.1,IVORY],
    [radius-.65,12.1,MARBLE], [radius-.65,10.30,OCHRE],
  ]
  for (let i = 1; i < profile.length; i++) {
    const [r,y] = profile[i-1], [r2,y2,color] = profile[i]
    band(m,8,r,y,r2,y2,color)
  }
  m.pop()
  for (let i = 0; i < 8; i++) {
    m.push(0,0,0,i*PI/4).push(0,0,apothem)
    for (let bay = -3; bay <= 3; bay++) {
      m.push(bay*width,0,0)
      if (i%2 || bay) marble(m,i,bay,width)
      tileBay(m,bay,width)
      if (bay < 3) {
        m.box(width/2,9.94,.25,.30,.27,.67,SKY)
        panel(m,width/2,9.91,.6,.19,.079,INDIGO)
      }
      m.pop()
    }
    if (!(i%2)) porch(m,i)
    // Fold the lead roof from the inside parapet up to the circular drum.
    for (let j = -4; j < 4; j++) {
      const eave = (k: number): V3 => [k*(radius-.65)*sin(halfAngle)/4,10.3,-.65*cos(halfAngle)]
      const crest = (k: number): V3 => [11.15*sin(k*PI/32),13.58,11.15*cos(k*PI/32)-apothem]
      const color = j%2 ? LEAD : 0x8a8e8d
      // The two ends follow different curvatures, so each half has its own normal.
      m.tri(eave(j),eave(j+1),crest(j+1),color).tri(eave(j),crest(j+1),crest(j),color)
    }
    m.pop().pop()
  }
}

function drum(m: MeshBuilder) {
  const r = 11.63
  m.push(0,0,0,-PI/32)
  band(m,32,r,12.8,r,13.96,INDIGO)
  band(m,32,r,13.96,r,14.21,SKY)
  band(m,32,r,14.21,r,18.89,COBALT)
  band(m,32,r,18.89,r,19.02,IVORY)
  band(m,32,r,19.02,r,20.01,INDIGO)
  band(m,32,r,20.01,r+.24,20.24,SKY)
  band(m,32,r+.24,20.24,r+.24,20.44,IVORY)
  m.pop()
  for (let j = 0; j < 32; j++) {
    m.push(0,0,0,j*PI/16).push(0,0,r*cos(PI/32))
    if (j%2 === 0) {
      light(m,14.58,17.32,.76,false)
    } else {
      panel(m,0,14.21,.025,1.94,4.68,SEA)
      for (let i = -1; i <= 1; i++) {
        if (i === 0) rosette(m,0,16.55,.06,.69,IVORY)
        else {
          diamond(m,0,16.55+i*1.4,.05,.82,.82,SKY)
          diamond(m,0,16.55+i*1.4,.07,.61,.65,COBALT)
          diamond(m,0,16.55+i*1.4,.09,.28,.29,IVORY)
        }
      }
    }
    for (const k of [-1,1]) {
      diamond(m,k*.56,19.52,.02,.50,.27,SKY)
      diamond(m,k*.56,19.52,.04,.35,.17,INDIGO)
    }
    m.pop().pop()
  }
  shell(m,12.04,20.53,22.19,35.5,true,48,11)
  finial(m,35.5,1)
}

function chain(m: MeshBuilder) {
  const radius = 7.15, r = radius*cos(PI/11)
  m.push(38.6,0,0)
  m.cylinder(0,.108,0,7.74,7.77,.216,11,MARBLE,-PI/11)
  m.push(0,.216,0)
  for (let i = 0; i < 11; i++) {
    m.push(0,0,0,2*i*PI/11)
    column(m,-radius*sin(PI/11),r,3.17,.19,i%2 ? IVORY : MARBLE)
    m.push(0,0,r)
    arcade(m,2*radius*sin(PI/11),3.17,1.66,5.06,.53,SAND,IVORY)
    panel(m,0,4.89,.28,4.02,.22,COBALT)
    m.pop().pop()
  }
  m.push(0,0,0,-PI/11)
  for (let i = 0; i < 11; i++) {
    // Close the exposed outside mitre between adjacent radial arcades.
    m.push(0,0,0,2*PI*i/11)
    panel(m,0,3.17,radius+.265*cos(PI/11),.53*sin(PI/11),1.89,SAND)
    m.pop()
  }
  band(m,11,7.51,5.05,7.59,5.24,IVORY)
  band(m,11,7.59,5.24,2.81,6.09,LEAD)
  band(m,11,3.1,5.85,7.57,4.97,0x846247)
  m.pop()
  for (let i = 0; i < 6; i++) {
    m.push(0,0,0,i*PI/3)
    column(m,-1.53,2.65,4.52,.21,IVORY)
    m.push(0,0,2.65)
    arcade(m,3.06,4.52,1.20,6.08,.57,SEA,SKY)
    panel(m,0,5.96,.31,3.42,1.38,COBALT)
    for (const k of [-1,0,1]) diamond(m,k*1.04,6.61,.34,.45,.53,SKY)
    m.pop().pop()
  }
  m.cylinder(0,6.56,0,3.4,3.4,1.45,6,INDIGO,-PI/6)
  m.cylinder(0,7.34,0,3.7,3.7,.32,6,IVORY,-PI/6)
  shell(m,3.19,7.49,7.87,11.31,false,22,5)
  finial(m,11.31,.32)
  m.pop().pop()
}

// © OpenStreetMap contributors, https://www.openstreetmap.org/copyright (ODbL 1.0).
// Local metres from the shrine anchor. Simplified way 137725307 and eight
// arcade alignments from the 2026-12-15 extract. See docs/research/jerusalem-dome.md.
export const court: Point[] = [
  [83.5,62.1],[63.3,66.8],[62.8,53.5],[50,55.6],[50.3,57.2],[20.5,62.3],
  [20.2,60.6],[6.4,62.9],[6.7,64.6],[-20.7,69.8],[-21.7,64.8],[-43,67.6],
  [-44.9,58],[-47.1,58.4],[-53.8,23],[-33,19.3],[-36.1,4.8],[-56.7,9.2],
  [-74.2,-72.9],[-72.1,-75.1],[-56.4,-77.1],[-58.5,-93.6],[79.1,-111],
  [78.7,-56],[80.1,-56],[80.2,-2],[82.3,-2],
]
const STEPS = 22, TREAD = .36

function flight(edge: number, along: number, width: number, spans: number) {
  const [ax,az] = court[edge], [bx,bz] = court[edge+1]
  const dx = bx-ax, dz = bz-az, yaw = Math.atan2(dz,-dx)
  return {x:ax+dx*along, z:az+dz*along, yaw, width, spans, edge}
}

const flights = [
  flight(2,.5,12.9,3), flight(6,.5,13.95,4), flight(11,.5,9.73,3), flight(15,.5,14.73,4),
  flight(20,.5,16.51,4), flight(21,.353,11.7,3), flight(21,.664,11.7,3), flight(24,.847,16.25,5),
]

/** Local offset for walkers, including the eight flights. Far points are on the lower paving. */
export function courtHeight(x: number, z: number): number {
  if (x < -85 || x > 94 || z < -121 || z > 80) return 0
  let inside = false
  for (let i = 0, j = court.length-1; i < court.length; j = i++) {
    const [ax,az] = court[i], [bx,bz] = court[j]
    if ((az > z) !== (bz > z) && x < ax+(bx-ax)*(z-az)/(bz-az)) inside = !inside
  }
  if (inside) return RISE
  for (const f of flights) {
    const dx = x-f.x, dz = z-f.z, c = cos(f.yaw), s = sin(f.yaw)
    const run = dx*s+dz*c
    if (run >= 0 && run < STEPS*TREAD && Math.abs(dx*c-dz*s) <= f.width/2) {
      return RISE*(1-Math.floor(run/TREAD)/STEPS)
    }
  }
  return 0
}

function courtStair(m: MeshBuilder, f: typeof flights[number]) {
  const half = f.width/2
  m.push(f.x,0,f.z,f.yaw)
  m.material = 14
  for (let j = 0; j < STEPS; j++) {
    const d = j*TREAD, e = d+TREAD, y = RISE*(1-j/STEPS)
    m.quad([-half,y,e],[half,y,e],[half,y,d],[-half,y,d],j%3 ? MARBLE : IVORY)
    panel(m,0,y-RISE/STEPS,e,f.width,RISE/STEPS,SAND)
  }
  for (const k of [-1,1]) {
    m.push(k*(half-.128),0,0)
    m.box(0,RISE/2+.10,STEPS*TREAD/2,.29,.32,Math.hypot(RISE,STEPS*TREAD),MARBLE,
      0,Math.atan2(RISE,STEPS*TREAD))
    const a = k*.143, d = STEPS*TREAD
    const b: V3 = [a,0,0], c: V3 = [a,RISE,0], e: V3 = [a,0,d]
    if (k > 0) m.tri(b,c,e,SAND)
    else m.tri(e,c,b,SAND)
    m.pop()
  }
  const pitch = (f.width-1.48)/f.spans, spring = 3.35
  m.push(0,RISE,-.61)
  for (let i = 0; i < f.spans; i++) {
    m.push((i+.5-f.spans/2)*pitch,0,0)
    arcade(m,pitch,spring,1.94,5.69,.96,0xc5b195,0xe1cfad)
    m.pop()
  }
  for (let i = 0; i <= f.spans; i++) {
    const x = (i-f.spans/2)*pitch
    if (i === 0 || i === f.spans || (f.edge === 20 && i === 2)) {
      m.box(x,spring/2,0,1.33,spring,1.19,SAND)
      m.box(x,spring-.14,0,1.45,.28,1.29,IVORY)
      if (i !== 2) m.box(x+Math.sign(x)*.345,4.52,0,.69,2.34,.96,SAND)
    } else {
      m.material = 0
      column(m,x,0,spring,.235,IVORY)
      m.material = 14
    }
  }
  m.box(0,5.8,0,f.width,.22,1.19,MARBLE)
  if (f.edge === 6) {
    m.box(0,5.65,.61,1.13,1.28,.23,IVORY)
    m.beam([0,5.97,.72],[0,5.57,1.09],.046,BRONZE)
  }
  m.pop().pop()
}

function terrace(m: MeshBuilder) {
  m.material = 14
  const edges = court.map(([x,z],i) => {
    const [a,b] = court[(i+1)%court.length]
    m.quad([a,-1.3,b],[x,-1.3,z],[x,RISE,z],[a,RISE,b],SAND)
    return {z,b,at:(h: number) => x+(h-z)*(a-x)/(b-z)}
  })
  // Cut at every change of direction. A centre fan would bridge the recess
  // in the west edge and leave a shelf floating over the steps.
  const cuts = [...new Set(court.map(p=>p[1]))].sort((a,b) => a-b)
  for (let i = 1; i < cuts.length; i++) {
    const lo = cuts[i-1], hi = cuts[i], z = (lo+hi)/2
    const active = edges.filter(e => (e.z > z) !== (e.b > z)).sort((a,b) => a.at(z)-b.at(z))
    for (let j = 0; j < active.length; j += 2) {
      const left = active[j].at, right = active[j+1].at
      m.quad([left(hi),RISE,hi],[right(hi),RISE,hi],[right(lo),RISE,lo],[left(lo),RISE,lo],0xcec1ad)
    }
  }
  for (const f of flights) courtStair(m,f)
}

// Smaller court monuments share the shrine's local frame. Roof profiles and
// carving are schematic. Keep each support distinct at pedestrian height.
function smallPost(m: MeshBuilder, x: number, z: number, h: number, r: number, color = IVORY) {
  m.push(x,0,z)
  const foot = Math.min(h*.11,1.6*r)
  band(m,6,1.34*r,0,r,foot,MARBLE)
  band(m,6,r,foot,.88*r,h-foot,color)
  band(m,6,.88*r,h-foot,1.43*r,h,MARBLE)
  m.pop()
}

function cap(m: MeshBuilder, r: number, base: number, rise: number, stone = false) {
  const shades = stone ? [SAND,0xcbb89a,0xd3c3a8,0xe2d6c2] : [0x666e75,0x77818a,0x89959c,0x98a3aa]
  for (let i = 0; i < 4; i++) {
    const a = i*PI/8, b = (i+1)*PI/8
    band(m,16,r*cos(a),base+rise*sin(a),i === 3 ? 0 : r*cos(b),base+rise*sin(b),shades[i])
  }
}

function smallFinial(m: MeshBuilder, y: number, scale: number) {
  const s = scale
  m.cylinder(0,y+.2*s,0,.03*s,.06*s,.51*s,6,BRONZE)
  m.sphere(0,y+.18*s,0,.11*s,.13*s,.11*s,GOLD,5)
  for (let i = -5; i < 5; i++) {
    function point(k: number, inner: boolean): V3 {
      if (Math.abs(k) === 5) return [Math.sign(k)*s*.103,y+.683*s,0]
      const a = k*(inner ? 2.01 : 2.38)/5, r = (inner ? .114 : .15)*s
      return [r*sin(a),y+s*(inner ? .634 : .574)-r*cos(a),0]
    }
    const a = point(i,false), b = point(i+1,false), c = point(i+1,true), d = point(i,true)
    m.quad(a,b,c,d,GOLD).quad(d,c,b,a,GOLD)
  }
}

// Standing on an open ring of columns, with a pierced arcade and a low
// stone base. The floor markers face the southern side of each pavilion.
function pavilion(m: MeshBuilder, n: number, r: number, h: number, lowWall: number, stone: boolean) {
  const half = PI/n, face = r*cos(half), side = 2*r*sin(half), top = h+.87*side
  m.cylinder(0,.065,0,r+.21,r+.27,.13,n,SAND,-half)
  m.cylinder(0,.154,0,r+.16,r+.17,.06,n,MARBLE,-half)
  m.push(0,.184,0)
  m.box(0,.015,.27,.81,.03,.87,0x975246)
  m.cylinder(0,.017,.71,.405,.405,.035,12,0xa76251)
  for (let i = 0; i < n; i++) {
    m.push(0,0,0,i*2*half)
    smallPost(m,-side/2,face,h,.108,i%3 ? IVORY : 0xc3bdb3)
    if (lowWall && (i === 0 || i === 1 || i === n-1)) {
      m.box(0,lowWall/2,face,side,lowWall,.17,SAND)
      m.box(0,lowWall-.03,face,side,.06,.21,IVORY)
    }
    m.push(0,0,face)
    arcade(m,side,h,side*.72,top,.25,0xd1bfa4,IVORY)
    m.pop().push(0,0,0,-half)
    panel(m,0,h,r+.125*cos(half),.25*sin(half),top-h,SAND)
    m.pop().pop()
  }
  m.cylinder(0,top+.074,0,r+.18,r+.14,.17,n,IVORY,-half)
  m.cylinder(0,top+.24,0,face+.07,face+.14,.19,16,SAND)
  const rise = r*(stone ? .64 : .77)
  cap(m,face+.06,top+.335,rise,stone)
  smallFinial(m,top+.335+rise,.8)
  m.pop()
}

function ascension(m: MeshBuilder) {
  const r = 3.59, half = PI/8, face = 3.26*cos(half)
  m.cylinder(0,.16,0,r+.08,r+.15,.32,8,MARBLE,-half)
  m.cylinder(0,2.28,0,3.26,3.26,3.92,8,0xd6d0c7,-half)
  for (let i = 0; i < 8; i++) {
    m.push(0,0,0,i*PI/4).push(0,0,face)
    // Four shafts per side except for the two on the south.
    for (const k of [-1,1]) {
      m.push(0,.32,0)
      smallPost(m,k*1.09,.14,2.41,.095,MARBLE)
      if (i) smallPost(m,k*.83,.14,2.41,.092)
      m.pop()
      m.box(k*.96,2.79,.15,.58,.14,.41,IVORY)
    }
    const span = 2*r*sin(half)
    m.push(0,0,.135)
    arcade(m,span,2.86,1.21,4.21,.27,0xd2c6b2,IVORY)
    m.pop()
    if (i === 4) {
      panel(m,0,.32,.025,1.43,2.46,0x243736)
      for (const k of [-1,1]) {
        panel(m,.346*k,.34,.041,.66,2.29,0x305e52)
        for (const y of [.56,1.58]) panel(m,k*.346,y,.056,.52,.86,0x224639)
      }
      m.box(0,.09,.32,1.87,.18,.65,SAND)
    } else {
      panel(m,0,.47,.018,1.37,2.05,IVORY)
      for (const y of [.78,2.33]) panel(m,0,y,.027,1.35,.045,0xa49789)
    }
    m.pop().push(0,0,0,-half)
    panel(m,0,2.86,r,.23,1.35,MARBLE)
    m.pop().pop()
  }
  m.cylinder(0,4.32,0,r+.15,r,.21,8,IVORY,-half)
  m.cylinder(0,4.55,0,3.28,3.34,.25,16,SAND)
  cap(m,3.25,4.675,2.94)
  // A tiny open lantern forms a second crown in place of a single spire.
  m.cylinder(0,7.63,0,.76,.84,.25,12,MARBLE)
  m.push(0,7.755,0)
  for (let i = 0; i < 6; i++) {
    m.push(0,0,0,i*PI/3)
    smallPost(m,0,.53,.74,.076)
    m.pop()
  }
  m.cylinder(0,.81,0,.76,.72,.15,12,IVORY)
  cap(m,.737,.885,.80,true)
  m.pop()
}

function khalili(m: MeshBuilder) {
  const w = 8.47, d = 10.31
  m.material = 14
  m.box(0,2.33,0,w,4.66,d,0xc7b194)
  m.box(0,.22,0,w+.26,.44,d+.26,OCHRE)
  m.box(0,4.58,0,w+.24,.17,d+.23,MARBLE)
  m.box(0,4.78,0,w+.012,.24,d+.012,SAND)
  m.material = 0
  for (let i = 0; i < 4; i++) {
    const width = i%2 ? d : w
    m.push(0,0,0,i*PI/2).push(0,0,(i%2 ? w : d)/2)
    for (const k of [-1,1]) {
      const x = k*width*.275
      m.box(x,2.01,.03,1.4,1.98,.16,MARBLE)
      panel(m,x,1.18,.12,1.1,1.69,INK)
      for (let j = -2; j <= 2; j++) panel(m,x+j*.218,1.18,.16,.058,1.69,0x548565)
      for (const y of [1.41,1.99,2.57]) panel(m,x,y,.17,1.11,.066,0x669571)
      m.box(x,1.04,.17,1.56,.16,.33,IVORY)
      m.box(k*(width/2-.27),2.52,.05,.38,3.95,.13,0xd0bd9f)
    }
    if (i === 1) {
      m.box(0,1.34,.1,1.78,2.68,.25,MARBLE)
      panel(m,0,0,.24,1.37,2.44,0x295045)
      for (let j = -3; j <= 3; j++) panel(m,j*.175,.11,.264,.127,2.19,0x38624b)
      m.box(0,3.16,.09,1.6,.68,.21,SAND)
      panel(m,0,2.91,.21,1.36,.5,IVORY)
    }
    m.pop().pop()
  }
  m.cylinder(0,4.998,0,3.73,3.87,.20,16,MARBLE)
  cap(m,3.71,5.098,1.72,true)
  smallFinial(m,6.818,1)
}

function yusuf(m: MeshBuilder) {
  // Two freestanding columns in the north and a full wall to the south.
  m.box(0,.082,0,2.79,.164,2.86,MARBLE)
  m.box(0,1.854,1.158,2.73,3.4,.46,LIMESTONE)
  for (const k of [-1,1]) {
    m.push(0,0,0,k*PI/2).push(0,0,1.14)
    arcade(m,2.32,2.29,1.12,3.55,.42,LIMESTONE,IVORY)
    m.pop().pop()
    smallPost(m,k*1.14,-1.16,2.29,.159)
    m.box(k*1.14,2.225,-1.16,.46,.13,.46,IVORY)
    m.box(k*1.218,2.92,-1.23,.29,1.26,.31,LIMESTONE)
    // The two inscription panels remain blank.
    m.push(0,0,1.158+k*.235,k > 0 ? 0 : PI)
    m.box(0,1.91,.057,1.60,.91,.15,OCHRE)
    panel(m,0,1.55,.15,1.39,.72,MARBLE)
    m.pop()
  }
  m.push(0,0,-1.16,PI)
  arcade(m,2.28,2.29,1.12,3.55,.42,LIMESTONE,IVORY)
  m.pop()
  m.box(0,3.637,0,2.9,.18,2.96,MARBLE)
  m.cylinder(0,3.825,0,1.42,1.47,.21,16,SAND)
  cap(m,1.4,3.93,1.05,true)
  smallFinial(m,4.98,1.41)
}

// Four horseshoe openings under the square roof. Above them the drum
// narrows to six tiny trefoils, each carried on a separate marble shaft.
function pulpitTier(m: MeshBuilder, n: 4 | 6, r: number, h: number, rise: number) {
  const w = r*sin(PI/n), z = r*cos(PI/n)
  const d = n === 4 ? .109 : .073
  const outline = n === 4
    ? [[-.72,0],[-.91,.32],[-.79,.6],[-.43,.77],[0,.84],[.43,.77],[.79,.6],[.91,.32],[.72,0]]
    : [[-.77,0],[-.85,.33],[-.63,.51],[-.42,.45],[-.41,.7],[0,.88],
       [.41,.7],[.42,.45],[.63,.51],[.85,.33],[.77,0]]
  const frame = n === 4
    ? [[-1,0],[-1,.34],[-1,1],[-.52,1],[0,1],[.52,1],[1,1],[1,.34],[1,0]]
    : [[-1,0],[-1,.33],[-1,.67],[-1,1],[-.41,1],[0,1],[.41,1],[1,1],[1,.67],[1,.33],[1,0]]
  for (let i = 0; i < n; i++) {
    m.push(0,0,0,i*2*PI/n)
    smallPost(m,-w,z,h,d)
    m.box(-w,h*.963,z,2.7*d,h*.09,2.7*d,IVORY)
    for (let j = 1; j < outline.length; j++) {
      const [x,y] = outline[j-1], [u,v] = outline[j]
      const a: V3 = [w*x,h+rise*y,z+d], b: V3 = [w*u,h+rise*v,z+d]
      const c: V3 = [w*x,a[1],z-d], e: V3 = [w*u,b[1],z-d]
      // Fit each voussoir to the frame, including the recurved edges.
      const rim = (k: number, dz: number): V3 => [w*frame[k][0],h+rise*frame[k][1],z+dz]
      m.quad(a,b,rim(j,d),rim(j-1,d),j%2 ? MARBLE : IVORY)
      m.quad(e,c,rim(j-1,-d),rim(j,-d),SAND)
      m.quad(c,e,b,a,OCHRE)
    }
    m.push(0,0,0,-PI/n)
    panel(m,0,h,r+d*cos(PI/n),2*d*sin(PI/n),rise,LIMESTONE)
    m.pop().pop()
  }
}

function minbar(m: MeshBuilder) {
  const south = flights[1]
  m.push(south.x,0,south.z,south.yaw).push(-8.12,0,-1.26)
  m.box(0,.96,0,1.84,1.92,1.86,0xd1c3ad)
  m.box(0,2.01,0,1.96,.18,1.95,IVORY)
  for (let j = 0; j < 9; j++) {
    const h = 2.10*(j+1)/9
    m.box(0,h/2,-3.25+(j+.5)*.26,1.42,h,.261,j%3 ? MARBLE : IVORY)
  }
  for (const k of [-1,1]) {
    const x = k*.73
    m.push(x,0,-3.43)
    smallPost(m,0,0,2.18,.144)
    m.box(0,2.14,0,.39,.17,.39,IVORY)
    m.pop()
    m.push(0,0,0,k*PI/2)
    const a: V3 = [k*.9,0,.81], b: V3 = [k*3.33,0,.81], c: V3 = [k*.9,2.31,.81]
    if (k > 0) m.tri(a,b,c,MARBLE)
    else m.tri(b,a,c,MARBLE)
    m.beam([k*3.31,.19,.755],[k*.87,2.43,.755],.17,IVORY,.18)
    m.beam([k*2.79,.16,.82],[k*1.1,1.76,.82],.065,OCHRE)
    m.box(k*1.89,.132,.78,1.94,.14,.17,SAND)
    diamond(m,k*1.49,.54,.833,.39,.39,IVORY)
    diamond(m,k*1.49,.54,.839,.21,.21,0x96775f)
    m.push(0,0,.92)
    panel(m,0,.18,.035,.80,.93,0x998171)
    for (const edge of [-1,1]) {
      m.box(edge*.47,.672,.036,.13,1.01,.15,MARBLE)
      m.beam([edge*.47,1.15,.059],[0,1.73,.059],.127,MARBLE)
    }
    m.tri([-.40,1.11,.035],[.40,1.11,.035],[0,1.63,.035],0x998171)
    for (const y of [.38,1.03]) diamond(m,0,y,.047,.17,.14,IVORY)
    m.pop().pop()
  }
  m.box(0,2.34,-3.43,1.98,.24,.35,IVORY)
  m.box(0,2.64,-3.43,1.59,.37,.28,MARBLE)
  m.cylinder(0,2.85,-3.43,.56,.56,.23,12,SAND,0,PI/2)
  m.push(0,0,-3.589,PI)
  panel(m,0,2.49,0,1.3,.25,IVORY)
  diamond(m,0,3.04,.01,.24,.19,MARBLE)
  m.pop()
  m.push(0,2.10,0)
  pulpitTier(m,4,1.005,1.35,.93)
  m.box(0,2.342,0,1.81,.14,1.81,SAND)
  m.pop().push(0,4.512,0)
  pulpitTier(m,6,.71,.49,.48)
  m.cylinder(0,1.032,0,.818,.807,.133,6,MARBLE,-PI/6)
  for (let i = 0; i < 24; i++) {
    const a = i*PI/12, b = (i+1)*PI/12
    const r = i%2 ? .74 : .66, t = 1.4-r
    const p = polar(r,1.09,a), q = polar(t,1.09,b)
    const u = polar(.84*r,1.43,a), v = polar(.84*t,1.43,b)
    m.quad(p,q,v,u,i%2 ? IVORY : LIMESTONE)
    m.tri(u,v,[0,1.83,0],i%2 ? MARBLE : IVORY)
  }
  smallFinial(m,1.83,.7)
  m.pop().pop().pop()
}

// The Dome of Grammar straddles the two terraces. Four openings and
// projecting buttresses face the lower court. The north arches are filled.
function lowerSchool(m: MeshBuilder) {
  m.push(0,-RISE,0)
  m.box(0,1.53,.97,20.94,5.06,1.28,0xa39278)
  m.box(7.97,1.52,3.01,5.28,5.04,5.53,LIMESTONE)
  m.box(0,3.906,2.87,21.12,.23,5.91,MARBLE)
  const piers = [-10.15,-5.29,-1.72,1.85,5.42]
  for (let i = 0; i < piers.length; i++) {
    const x = piers[i]
    m.box(x,1.39,5.52,.62,4.52,1.14,LIMESTONE)
    m.box(x,3.59,5.52,.74,.16,1.23,MARBLE)
    if (!i) continue
    const width = x-piers[i-1]
    m.push(x-width/2,0,5.34)
    arcade(m,width,1.48,2.21,3.80,.84,LIMESTONE,MARBLE)
    m.pop()
  }
  m.push(-10.09,0,2.99,-PI/2)
  arcade(m,4.79,1.48,2.21,3.80,.78,LIMESTONE,MARBLE)
  m.box(-2.1,1.44,0,.74,4.72,.86,LIMESTONE)
  m.pop().pop()
}

function tripleWindows(m: MeshBuilder, blocked: boolean) {
  for (const i of [-1,0,1]) {
    const x = i*1.21, w = i ? .6 : .9, h = i ? .8 : 1.2, sill = i ? 1.38 : 2.25
    m.box(x,sill+h/2,.04,w+.26,h+.26,.08,MARBLE)
    panel(m,x,sill,.095,w,h,blocked ? 0xaf9b80 : INK)
    panel(m,x,sill+h+.04,.102,w+.37,.11,OCHRE)
    for (const k of [-1,0,1]) diamond(m,x+k*.3,sill+h+.09,.11,.09,.065,IVORY)
    if (!blocked) panel(m,x,sill,.10,.063,h,VERDIGRIS)
  }
}

// Interwoven shafts flank the nineteenth-century north portal.
function ropePortal(m: MeshBuilder) {
  m.box(0,1.52,.105,2.09,3.04,.22,MARBLE)
  panel(m,0,0,.23,1.63,2.79,0x1f423b)
  for (let i = -3; i <= 3; i++) panel(m,i*.214,.06,.244,.167,2.62,0x36574b)
  for (const k of [-1,1]) {
    const x = 1.31*k
    m.box(x,.337,.32,.56,.674,.61,IVORY)
    for (const phase of [0,PI]) {
      function strand(i: number): V3 {
        const a = phase+i*PI/3
        return [x+.126*cos(a),.66+i*.205,.33+.126*sin(a)]
      }
      for (let i = 0; i < 12; i++) {
        m.beam(strand(i),strand(i+1),.17,phase ? MARBLE : IVORY)
      }
    }
    m.box(x,3.196,.32,.46,.26,.45,LIMESTONE)
    m.box(x,3.354,.32,.61,.12,.56,IVORY)
    m.box(k*.99,3.96,.19,.74,.88,.34,MARBLE)
    diamond(m,k*.99,3.96,.37,.29,.33,OCHRE)
    diamond(m,k*.99,3.96,.38,.21,.23,IVORY)
  }
  m.box(0,3.48,.29,3.27,.18,.65,LIMESTONE)
  m.box(0,4.43,.29,3.36,.19,.68,IVORY)
}

function grammarSchool(m: MeshBuilder) {
  m.material = 14
  m.push(-32.3,0,66.1,.19)
  lowerSchool(m)
  m.box(-7.91,2.21,2.75,5.30,4.42,6.04,0xcebea4)
  m.box(2.65,2.21,3.14,15.82,4.42,5.26,0xd6c9b2)
  m.box(-7.91,4.48,2.75,5.49,.15,6.23,MARBLE)
  m.box(2.72,4.48,3.14,15.85,.15,5.44,IVORY)
  m.material = 0
  m.push(-7.91,0,-.27,PI)
  tripleWindows(m,true)
  m.pop().push(-7.91,0,5.77)
  tripleWindows(m,false)
  m.pop().push(-10.56,0,2.75,-PI/2)
  tripleWindows(m,false)
  m.pop()
  for (let i = -1; i <= 1; i++) {
    m.push(.06+i*3.57,0,.51,PI)
    m.push(0,0,.056)
    arcade(m,3.57,2.22,1.98,4.33,.125,0xd2bfa4,MARBLE)
    m.pop()
    if (i) light(m,1.03,2.25,.57,false,true)
    else ropePortal(m)
    m.pop().push(.06+i*3.57,0,5.77)
    light(m,.89,2.71,.54,false,true)
    m.pop()
  }
  m.push(-7.91,0,2.73)
  m.cylinder(0,5.032,0,2.48,2.52,.96,16,LIMESTONE)
  for (let i = 0; i < 16; i++) {
    m.push(0,0,0,(i+.5)*PI/8)
    m.box(0,5.35,2.52,.23,.35,.37,IVORY)
    m.pop()
  }
  m.cylinder(0,5.60,0,2.81,2.72,.18,16,MARBLE)
  cap(m,2.64,5.69,2.41)
  m.cylinder(0,8.30,0,.086,.19,.46,8,LIMESTONE)
  m.sphere(0,8.55,0,.14,.16,.14,IVORY,6)
  m.pop().push(8,0,3.14)
  m.cylinder(0,4.64,0,2.34,2.4,.18,16,LIMESTONE)
  cap(m,2.33,4.73,1.13,true)
  m.pop().pop()
}

function shrine(m: MeshBuilder) {
  const material = m.material
  terrace(m)
  m.material = 0
  m.push(0,RISE,0,9*DEG)
  octagon(m)
  drum(m)
  chain(m)
  m.pop()
  m.push(0,RISE,0)
  m.push(-40.09,0,-24.22,9*DEG)
  ascension(m)
  m.pop().push(-24.88,0,-20.73,5*DEG)
  pavilion(m,8,1.43,1.93,.70,false)
  m.pop().push(-43.44,0,-82.42,21*DEG)
  pavilion(m,8,1.77,2.31,.27,false)
  m.pop().push(-70,0,-70,9*DEG)
  pavilion(m,6,1.33,1.99,0,true)
  m.pop().push(-49.76,0,-42.16,10.55*DEG)
  khalili(m)
  m.pop().push(-8.91,0,65.84,10.9*DEG)
  yusuf(m)
  m.pop()
  minbar(m)
  grammarSchool(m)
  m.pop()
  m.material = material
}

function moulding(m: MeshBuilder) {
  // Chevron relief encircling the large central opening in the northern porch.
  const point = (j: number, r: number, z: number): V3 => {
    const t = j*PI/52-PI/2
    return [(4.81+r)*sin(t),5.7+(3.85+r)*cos(t)*(1-.24*Math.abs(sin(t))),z]
  }
  for (let j = 0; j < 52; j++) {
    const u = j%2 ? .39 : .19, v = .58-u
    const a = point(j,0,.72), b = point(j+1,0,.72)
    const p = point(j,u,.79), q = point(j+1,v,.79)
    const c = point(j,.58,.73), d = point(j+1,.58,.73)
    m.tri(a,b,q,MARBLE).tri(a,q,p,MARBLE)
    m.tri(p,q,d,0xbfa98c).tri(p,d,c,0xbfa98c)
    m.quad(point(j,.58,.73),point(j+1,.58,.73),point(j+1,.66,.79),point(j,.66,.79),IVORY)
  }
  for (const k of [-1,1]) {
    m.box(k*5.13,5.57,.92,1.19,.26,.72,MARBLE)
    for (const x of [4.87,5.38]) column(m,k*x,.87,5.5,.19,IVORY)
  }
}

function hallPorch(m: MeshBuilder) {
  // Work facing out of the north elevation, with a shaded 7 m porch.
  m.push(0,0,-33,PI)
  const bays = [-26.76,-19.55,-12.34,-5.13,5.13,12.34,19.55,26.76]
  m.box(0,.115,3.53,55,.23,7.16,MARBLE)
  m.box(0,9.25,3.52,55,.52,7.06,0xbda585)
  for (let i = 0; i < bays.length; i++) {
    const x = bays[i]
    m.box(x,2.86,6.32,1.3,5.72,1.49,0xc4af96)
    m.box(x,.5,6.32,1.55,.59,1.65,OCHRE)
    m.box(x,5.43,6.32,1.57,.58,1.71,MARBLE)
    m.box(x,5.02,6.32,1.42,.22,1.55,0x9a8067)
    if (i+1 === bays.length) continue
    const width = bays[i+1]-x, middle = i === 3
    m.push(x+width/2,0,middle ? 6.99 : 6.32)
    arcade(m,width,5.7,middle ? 4.18 : 3.04,middle ? 10.38 : 9.15,1.38,0xc4ad92,MARBLE)
    if (middle) {
      m.box(0,10.56,0,width+.4,.36,1.65,MARBLE)
      m.box(0,.10,.58,width+1.8,.20,1.29,MARBLE)
      m.material = 0
      moulding(m)
      m.material = 14
    }
    m.pop()
    m.push(x+width/2,0,0)
    m.material = 0
    const door = middle ? 3.3 : 2.54
    panel(m,0,.22,.028,door+.40,4.38,0x574d40)
    for (const k of [-1,1]) {
      panel(m,k*door*.25,.25,.071,door*.48,4.11,0x32574d)
      for (let j = 0; j < 3; j++) {
        panel(m,k*door*.25,.47+j*1.25,.10,door*.37,1.09,0x193b35)
        diamond(m,k*door*.25,1+j*1.25,.118,.26,.34,0x4c6e62)
      }
      panel(m,k*door*.095,1.91,.132,.07,.48,0xc69952)
    }
    light(m,4.84,6.69,middle ? 1.23 : .86,false,true)
    m.material = 14
    m.pop()
  }
  for (let j = -23; j <= 23; j++) {
    const y = Math.abs(j) <= 4 ? 10.73 : 10.43
    m.box(j*1.154,y+.14,6.62,.72,.31,.51,SAND)
    m.box(j*1.154,y+.365,6.62,.42,.15,.44,MARBLE)
  }
  for (const k of [-1,1]) {
    m.push(k*26.82,0,3.19,k*PI/2)
    arcade(m,6.38,5.7,2.78,9.15,1.32,SAND,IVORY)
    m.pop()
  }
  m.pop()
}

function nave(m: MeshBuilder) {
  m.box(0,11.04,-6.0,11.97,3.48,55.69,0xd1b897)
  for (const k of [-1,1]) {
    m.push(k*5.985,0,-6,k*PI/2)
    for (let i = -3; i <= 3; i++) {
      for (const j of [-1,1]) {
        m.push(7.49*i+j*1.29,0,0)
        light(m,10.13,11.46,.48,false,true)
        m.pop()
      }
    }
    m.pop()
    m.box(k*3.10,13.36,-6,6.49,.19,56.02,LEAD,0,0,-k*.225)
  }
  m.push(0,0,-33.85,PI)
  m.tri([-6.06,12.72,0],[6.06,12.72,0],[0,14.12,0],SAND)
  for (let j = -2; j <= 2; j++) {
    m.push(j*2,0,0)
    light(m,10.01,11.92-.24*Math.abs(j),.51,false,true)
    m.pop()
  }
  m.pop()
}

function crossing(m: MeshBuilder) {
  m.push(0,0,29.4)
  m.box(0,10.75,0,16.23,3.45,16.66,0xc6ad90)
  m.box(0,12.43,0,16.42,.28,16.85,IVORY)
  m.material = 0
  m.push(0,0,0,-PI/24)
  band(m,24,6.34,12.56,6.0,12.95,LEAD)
  band(m,24,6.0,12.95,6.0,16.64,0xa8967d)
  band(m,24,6.0,16.64,6.20,16.91,MARBLE)
  m.pop()
  for (let i = 0; i < 12; i++) {
    m.push(0,0,0,i*PI/6).push(0,0,6*cos(PI/24))
    light(m,13.37,15.17,.48,false,true)
    m.pop().pop()
  }
  shell(m,6.25,17,18.61,26.5,false,36,9)
  finial(m,26.5,3.25/5.03)
  m.pop()
}

function alQibli(m: MeshBuilder) {
  const material = m.material
  m.material = 14
  m.push(0,0,0,9.7*DEG)
  m.box(0,4.03,3.5,55,10.90,73,0xc9b497)
  m.box(0,.33,3.5,55.46,.66,73.44,0xb29b7c)
  hallPorch(m)
  m.box(0,9.52,0,55.41,.23,80.42,MARBLE)
  for (const k of [-1,1]) {
    // The narrower, lower aisles flank the raised clerestory.
    for (let j = 0; j < 3; j++) {
      const x = k*(9.48+7.11*j)
      m.box(x,9.77,0,7.09,.27,78.57,j%2 ? 0xaba89e : 0xb1aea3)
      for (let i = -5; i <= 5; i++) {
        m.box(x,9.91,7.0*i,6.9,.14,.29,MARBLE)
      }
    }
    m.box(k*27.32,9.94,0,.59,.92,80,SAND)
    m.box(k*27.32,10.43,0,.75,.16,80.2,IVORY)
    m.box(0,9.92,k*39.63,54.1,.80,.63,SAND)
    m.box(0,10.35,k*39.63,54.32,.16,.74,IVORY)
    for (let j = 0; j < 11; j++) {
      const z = -29.6+j*6.21
      m.push(k*27.5,0,z,k*PI/2)
      if (j < 8) {
        panel(m,0,1.12,.03,1.81,2.82,OCHRE)
        panel(m,0,1.26,.07,1.55,2.53,0x345447)
        for (let i = -2; i <= 2; i++) panel(m,i*.31,1.26,.09,.062,2.53,0x59816d)
      }
      light(m,5.87,7.35,.63,false,true)
      m.box(-3,4.86,.16,.71,8.43,.5,0xc5ac8c)
      m.pop()
    }
  }
  for (let j = -5; j <= 5; j++) {
    m.push(j*4.81,0,40)
    light(m,5.64,7.42,.63,false,true)
    m.pop()
  }
  // Low connected rooms along the southern wall, simplified to their roof masses.
  for (const [x,z,w,d] of [[-46.7,30.55,38.6,18.9],[39.86,35.52,24.79,8.96],[31.28,22.99,7.65,16.24]]) {
    m.box(x,3.41,z,w,9.02,d,SAND)
    m.box(x,7.95,z,w+.23,.25,d+.22,MARBLE)
    for (const k of [-1,1]) {
      m.box(x,8.22,z+k*(d/2-.23),w,.46,.46,SAND)
      m.box(x+k*(w/2-.23),8.22,z,.46,.46,d-.92,SAND)
    }
    for (let j = 0; j < Math.floor(w/5); j++) {
      m.push(x-w/2+2.75+j*5,0,z-d/2,PI)
      light(m,3.41,5.19,.54,false,true)
      m.pop()
    }
  }
  nave(m)
  crossing(m)
  m.pop()
  m.material = material
}

const VERDIGRIS = 0x326454, LIMESTONE = 0xd3bf9f

// A short section of the northern portico on either side of the tower.
// Real depth between the piers and the back wall keeps the openings in shadow.
function northPortico(m: MeshBuilder) {
  const span = 6.86, count = 6, width = span*count
  for (const sign of [-1,1]) {
    const x = sign*(2.25+width/2)
    m.box(x,2.54,-1.94,width,7.28,1.08,0xb39e80)
    m.box(x,-.31,.01,width,1,5.70,0xc7bca9)
    m.box(x,6.14,-.10,width,.34,4.83,LIMESTONE)
    m.box(x,6.38,-.10,width,.15,5.05,IVORY)
    m.box(x,6.64,1.88,width,.4,.46,SAND)
    m.box(x,6.88,1.88,width,.09,.55,MARBLE)
    for (let i = 0; i < count; i++) {
      const centre = sign*(2.25+span*(i+.5))
      m.push(centre,0,1.38)
      arcade(m,span,2.94,2.72,6.01,1.48,(i+sign)%3 ? LIMESTONE : SAND,MARBLE)
      for (const dx of [-1,1]) {
        m.box(dx*3.19,1.52,0,.48,2.78,1.48,SAND)
      }
      m.box(sign*3.19,1.54,0,.85,2.74,1.72,LIMESTONE)
      m.box(sign*3.19,2.86,0,1.12,.2,1.92,MARBLE)
      m.box(sign*3.19,.36,0,1.08,.36,1.89,OCHRE)
      m.pop()
      m.push(centre,0,-1.4)
      const tall = (i+sign)%3 === 0, bottom = tall ? .19 : 1.14
      light(m,bottom,2.72,.9,false,true)
      m.material = 0
      for (const k of [-1,1]) {
        panel(m,k*.43,bottom+.03,.043,.82,2.67-bottom,VERDIGRIS)
        panel(m,k*.43,bottom+.14,.052,.64,2.42-bottom,0x214940)
        for (const y of [bottom+.26,2.39]) panel(m,k*.43,y,.06,.72,.08,0x658373)
      }
      m.material = 14
      m.box(0,bottom-.07,.12,2.42,.14,.42,MARBLE)
      m.pop()
    }
  }
}

// The lower square ends in eight facets. Dividing the sides into triangles
// keeps the light and dark faces of the sloping transition distinct.
function towerBase(m: MeshBuilder) {
  m.box(0,2.90,0,4.5,8.2,4.5,LIMESTONE)
  m.box(0,6.99,0,4.78,.23,4.78,MARBLE)
  m.box(0,7.19,0,4.59,.17,4.59,SAND)
  for (let i = 0; i < 5; i++) {
    m.box(0,.16*i,2.45+.33*(4-i),2.82,.32,.36,i%2 ? MARBLE : LIMESTONE)
  }
  m.push(0,0,2.25)
  light(m,.8,3.10,.76,false,true)
  panel(m,0,.80,.04,1.48,2.28,0x2a5241)
  panel(m,0,.8,.05,.04,2.28,0x172d2a)
  for (const k of [-1,1]) {
    for (let i = 0; i < 3; i++) panel(m,k*.37,1.03+i*.64,.057,.51,.48,VERDIGRIS)
    m.box(k*1.19,2.26,.085,.22,3.35,.25,SAND)
  }
  m.box(0,4.48,.1,2.95,.2,.36,MARBLE)
  m.box(0,5.27,.04,2.5,1.04,.12,SAND)
  panel(m,0,4.85,.117,2.28,.85,MARBLE)
  m.pop()
  for (let i = 0; i < 4; i++) {
    m.push(0,0,0,i*PI/2)
    const a: V3 = [-2.25,7.27,2.25], b: V3 = [2.25,7.27,2.25]
    const p = polar(1.81,8.65,-PI/8), q = polar(1.81,8.65,PI/8)
    const centre: V3 = [0,7.27,2.25]
    m.tri(a,centre,p,LIMESTONE).tri(centre,q,p,MARBLE).tri(centre,b,q,LIMESTONE)
    m.tri(b,polar(1.81,8.65,3*PI/8),q,SAND)
    m.pop()
  }
  m.cylinder(0,8.72,0,1.68,1.87,.20,8,MARBLE,PI/8)
}

function minaret(m: MeshBuilder) {
  const material = m.material
  m.material = 14
  m.push(0,0,0,6*DEG)
  northPortico(m)
  towerBase(m)
  band(m,24,1.50,8.82,1.50,18.92,LIMESTONE)
  for (const y of [9.18,11.9,15.10,18.3]) {
    band(m,24,1.50,y-.13,1.57,y,SAND)
    band(m,24,1.57,y,1.57,y+.11,IVORY)
    band(m,24,1.57,y+.11,1.50,y+.15,MARBLE)
  }
  for (let i = 0; i < 6; i++) {
    m.push(0,10.33+i*1.35,0,i*PI/2+PI/24)
    m.cylinder(0,0,1.50,.25,.29,.075,12,MARBLE,0,PI/2)
    m.cylinder(0,0,1.54,.16,.19,.031,12,INK,0,PI/2)
    m.pop()
  }
  // Stepped corbels and a rhythm of open balusters above the single gallery.
  band(m,24,1.5,18.84,2.15,19.82,SAND)
  for (let i = 0; i < 24; i++) {
    m.push(0,0,0,i*PI/12)
    m.box(0,19.33,1.84,.29,1.03,.27,LIMESTONE,0,.57)
    m.box(0,19.74,2.11,.43,.24,.33,MARBLE)
    m.box(0,20.58,2.14,.13,.91,.17,IVORY)
    for (const k of [-1,1]) {
      m.box(k*.18,20.62,2.14,.075,.73,.1,LIMESTONE,0,0,k*.14)
    }
    m.box(0,21.05,2.14,.58,.15,.21,MARBLE)
    m.pop()
  }
  m.cylinder(0,19.98,0,2.34,2.26,.28,24,MARBLE)
  m.cylinder(0,20.21,0,2.21,2.3,.18,24,LIMESTONE)
  band(m,24,1.15,20.29,1.07,24.72,0xd8c7a7)
  for (let i = 0; i < 4; i++) {
    m.push(0,0,0,i*PI/2)
    panel(m,0,21.33,1.15,.32,.96,INK)
    m.box(0,22.32,1.12,.52,.08,.19,IVORY)
    m.pop()
  }
  m.cylinder(0,24.58,0,1.26,1.10,.26,24,MARBLE)
  m.material = 0
  band(m,24,1.25,24.71,1.40,25.23,0x555e64)
  band(m,24,1.40,25.23,1.33,25.78,0x69747b)
  band(m,24,1.33,25.78,1.05,26.23,LEAD)
  band(m,24,1.05,26.23,.47,26.79,0x8b949b)
  band(m,24,.47,26.79,0,27.15,0x949ea4)
  finial(m,27.15,1.35/5.03)
  m.pop()
  m.material = material
}

// Unequal forks and spreading limbs give the olive trees their broad crowns.
// Each branch is a tapered log with a horizontal cross-section and bark facets.
function olive(m: MeshBuilder, x: number, y: number, z: number, size: number, seed: number) {
  let state = seed
  const random = () => {
    state = (Math.imul(1664525,state)+1013904223) >>> 0
    return state/4294967296
  }
  const s = size
  m.push(x,y,z,random()*2*PI)
  const bark = [0x675544,0x504536,0x86705a,0x6c5d4d,0x514639,0x75634e]
  function log(a: V3, b: V3, r: number, toR: number) {
    const edge = ([x,y,z]: V3, r: number, k: number): V3 =>
      [(x+r*sin(k*PI/3))*s,y*s,(z+r*cos(k*PI/3))*s]
    for (let i = 0; i < 6; i++) {
      m.quad(edge(a,r,i),edge(a,r,i+1),edge(b,toR,i+1),edge(b,toR,i),bark[i])
    }
  }
  const foot: V3 = [0,.19,0], crook: V3 = [-.12-.13*random(),1.11,.12]
  const fork: V3 = [.17,1.54+.54*random(),.31*random()]
  log([0,-.52,0],foot,.58,.43)
  log(foot,crook,.43,.36)
  log(crook,fork,.36,.28)
  for (let i = 0; i < 4; i++) {
    const a = i*PI/2+.52*random()
    log(polar(.56,-.08,a),[-.1,.71,.04],.31,.26)
    const knee = polar(.76+.35*random(),2.22+random()*.52,a)
    const high = 3.29+1.43*random()
    log(i%2 ? crook : fork,knee,.22,.16)
    for (const k of [-1,1]) {
      const branch = polar(1.31+random()*.98,high+.54*random(),a+k*.32)
      log(knee,branch,.134,.058)
      // Different silhouettes on the lower and upper tiers break up the outline.
      const [dx,h,dz] = branch
      m.push(dx*s,h*s,dz*s,a+.15*random(),.13*random(),.29*(random()-.5))
      const greens = [0x5e6c48,0x65764f,0x728058,0x627251,0x808b65,0x818c62]
      const c = Math.floor(random()*4)
      m.sphere(0,0,0,1.42*s,(.83+random()*.29)*s,1.52*s,greens[c],5)
      m.sphere(.19*s,.51*s,.27*s,1.12*s,.83*s,1.18*s,greens[c+2],6)
      m.pop()
    }
  }
  m.pop()
}

// © OpenStreetMap contributors, ODbL. Way 291836818 constrains the grove.
// Positions within the tree cover are illustrative, in metres along the plot.
function grove(m: MeshBuilder) {
  const material = m.material
  m.material = 0
  m.push(0,0,0,.09)
  const planting = [
    [-10,-29,1.13],[-2,-27,.91],[7.6,-27,1.25],
    [-12,-19,.89],[-3,-18,1.31],[6.5,-18,.83],
    [-9,-10,1.21],[1,-12,.85],[10,-9,1.09],
    [-11,.5,1.03],[-2,-.5,1.26],[10,1,1.13],
    [-8,9,1.21],[2,8,1.06],[10,12,.84],
    [-12,18,1.08],[-3,20,.89],[7,19,1.2],
    [-9,28,1.09],[1,27,1.26],[11,26,.9],
  ]
  planting.forEach(([x,z,s],i) => olive(m,x,0,z,s,3503+i*617))
  m.pop()
  m.material = material
}

// Modern appearance of the basin on the axis of the southern hall.
// © OpenStreetMap contributors, ODbL. Radius from way 291836683.
function marbleBasin(m: MeshBuilder) {
  m.material = 14
  const n = 40
  m.cylinder(0,-.31,0,6.16,6.22,.86,n,SAND)
  m.cylinder(0,.14,0,5.68,5.74,.1,n,MARBLE)
  band(m,n,5.30,.19,5.21,.31,0xbdb5a7)
  band(m,n,5.21,.31,4.72,.31,MARBLE)
  band(m,n,4.72,.31,4.70,.25,0xbcb2a3)
  for (let i = 0; i < n; i++) {
    const a = i*2*PI/n, b = (i+1)*2*PI/n
    const ring = (r: number, y: number, toR: number, toY: number, color: number) =>
      m.quad(polar(r,y,a),polar(r,y,b),polar(toR,toY,b),polar(toR,toY,a),color)
    ring(4.70,.25,3.36,.25,i%3 ? 0xd5c8b5 : 0xcbbead)
    ring(2.7,.25,2.7,1.04,[0xd0c8b9,0xbcb7ad,0xc9c2b7,0xddd5ca][i%4])
    ring(2.78,1.11,2.39,1.11,i%3 ? IVORY : MARBLE)
  }
  band(m,n,3.36,.25,2.7,.25,0x8c8b81)
  band(m,n,2.80,.25,2.75,.42,MARBLE)
  band(m,n,2.75,.42,2.70,.45,IVORY)
  band(m,n,2.70,.91,2.78,1.01,SAND)
  band(m,n,2.78,1.01,2.78,1.11,MARBLE)
  band(m,n,2.39,1.11,2.39,.83,0xaba89f)
  m.material = 0
  band(m,n,2.39,.86,.36,.86,0x619895)
  // The central cup is visible through the ironwork from ground level.
  band(m,20,.48,.85,.21,1.08,0x87643d)
  band(m,20,.21,1.08,.16,1.54,0xab8757)
  band(m,20,.16,1.54,.71,1.86,BRONZE)
  band(m,20,.71,1.86,.78,2.05,0xa27a49)
  band(m,20,.78,2.05,.82,2.10,0xc49c60)
  band(m,20,.82,2.10,.82,2.16,0x916840)
  band(m,20,.82,2.16,.70,2.16,0xd0a971)
  band(m,20,.70,2.16,.68,2.09,0x755633)
  band(m,20,.68,2.09,0,2.09,0x699999)
}

// One sector contains a seat, a brass tap and a pair of iron loops.
function fitting(m: MeshBuilder) {
  m.material = 14
  m.box(0,.40,3.65,.42,.31,.35,0xae9f88)
  m.box(0,.63,3.65,.56,.16,.48,MARBLE)
  m.material = 0
  m.cylinder(0,.752,2.71,.11,.12,.092,8,BRONZE,0,PI/2)
  m.cylinder(0,.752,2.85,.043,.059,.245,8,0xbd934d,0,PI/2)
  m.cylinder(0,.7,2.95,.046,.04,.152,8,0xa67c3e)
  m.cylinder(0,.805,2.82,.032,.035,.11,6,BRONZE)
  m.box(0,.88,2.82,.145,.034,.044,GOLD)

  const iron = 0x24564b, r = 2.56, half = r*Math.tan(PI/20)
  m.box(-half,1.58,r,.046,.97,.046,iron)
  m.box(0,1.61,r,.036,1,.036,VERDIGRIS)
  m.cylinder(0,2.14,r,0,.058,.153,6,GOLD)
  for (const y of [1.18,1.88]) m.box(0,y,r,2*half,.053,.056,iron)
  for (const sign of [-1,1]) {
    function loop(a: number): V3 {
      return [sign*(.19+.164*sin(a)),1.54+.329*cos(a),r]
    }
    for (let i = 0; i < 8; i++) m.beam(loop(i*PI/4),loop((i+1)*PI/4),.026,VERDIGRIS)
    m.box(sign*.19,1.94,r,.101,.101,.031,0xe2b560,0,0,PI/4)
  }
}

function shadeTerrace(m: MeshBuilder, x: number) {
  m.push(x,0,0)
  m.material = 14
  m.box(0,-.21,0,11.7,.99,13.5,SAND)
  m.box(0,.34,0,11.94,.14,13.74,MARBLE)
  for (let i = 0; i < 7; i++) {
    m.box(0,.426,(i-3)*1.86,11.25,.038,1.836,i%3 ? 0xd1c4af : 0xd7cbb8)
  }
  m.box(0,.11,7.07,4.71,.22,.45,LIMESTONE)
  m.material = 0
  for (const k of [-1,1]) {
    m.box(k*.88,1.28,5.28,.065,1.76,.065,VERDIGRIS)
    m.beam([k*.88,2.15,5.28],[0,2.84,5.28],.07,VERDIGRIS)
  }
  if (x < 0) {
    for (const k of [-1,1]) {
      m.push(k*3.68,.44,-2.1,k*.4)
      m.cylinder(0,2.51,0,.17,.28,5.14,7,0x64543e)
      m.sphere(0,5.02,0,1.35,3.12,1.28,0x3b5438,8)
      m.sphere(0,6.7,0,1.03,3.4+k*.35,1.11,0x455e44,8)
      m.pop()
    }
    olive(m,2.53,.445,2.15,1.02,7649)
  } else {
    olive(m,.76,.445,-.68,1.42,1202)
  }
  m.pop()
}

function fountain(m: MeshBuilder) {
  const material = m.material
  m.push(0,0,0,9.7*DEG)
  marbleBasin(m)
  for (let i = 0; i < 20; i++) {
    m.push(0,0,0,(i+.5)*PI/10)
    fitting(m)
    m.pop()
  }
  shadeTerrace(m,-14)
  shadeTerrace(m,14)
  m.pop()
  m.material = material
}

const district: District = {
  id: 'dome',
  issue: 'ATLAS-0010',
  name: 'Haram al-Sharif / Temple Mount',
  summary: 'The Dome of the Rock rises between the northern portico and the lead-covered dome of al-Qibli. To the east, two paths skirt an olive grove.',
  observations: [
    'Eight stone arcades frame the raised court.',
    'A round shaft rises above the square base of the north minaret.',
    'Twenty stone stools surround the marble pool at Al-Kas.',
  ],
  landmarks: [
    {
      id: 'dome-of-the-rock', name: 'Dome of the Rock',
      lon: 35.235297, lat: 31.778018, clear: 47, range: 116, yaw: .62,
      note: 'The Dome of the Chain stands east of the gilded octagon. The Ascension dome to the northwest bears a tiny second dome. Tile patterns, stair heights and al-Khidr’s position are approximate.',
      build: shrine,
    },
    {
      id: 'al-qibli', name: 'Al-Qibli Mosque',
      lon: 35.235620, lat: 31.776190, clear: 32, range: 123, yaw: 2.51,
      note: 'Seven arches face the court at this congregational prayer hall of Al-Aqsa. Its silver-grey outer dome is clad in lead. The adjoining rooms are simplified.',
      build: alQibli,
    },
    {
      id: 'bab-al-asbat', name: 'Bab al-Asbat Minaret',
      lon: 35.236411, lat: 31.780219, clear: 6, range: 57, yaw: .53,
      note: 'The square base rises above the northern portico. Its round shaft took shape in the Ottoman period. The arrangement of the adjoining arches is approximate.',
      build: minaret,
    },
    {
      id: 'eastern-olive-grove', name: 'Eastern olive grove',
      lon: 35.237030, lat: 31.778494, clear: 14, range: 53, yaw: -1.32,
      note: 'Olives grow near the al-Ghazali platform in the east. The paths and grove follow the map. The number and spacing of trees are estimates.',
      build: grove,
    },
    {
      id: 'al-kas', name: 'Al-Kas Fountain',
      lon: 35.235502, lat: 31.776941, clear: 7, range: 18, yaw: -.35,
      note: 'A cup rises above the round marble pool between the two main domes. Twenty stone stools encircle it. The heights of the steps and flanking terraces are estimates.',
      build: fountain,
    },
  ],
}

export default district
