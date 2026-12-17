import type { MeshBuilder } from '../../../mesh.ts'
import type { Point } from '../../types.ts'
import { survey, relative } from './survey.ts'
import { arcade, arch, ashlar, chalk, column, dome, face, finial, grey, honey, house, lead, mass, minaret,
         panel, pi, red, roof, roundel, sand, seam, shadow, timber, umber, windowBay } from './stone.ts'
import { lower, northeast } from './court.ts'
import { ashrafiyya, basin, qasim, qaytbay, sabil } from './water.ts'

export const qibli = survey(2007,2270)
export const western = survey(1853,2052)
export const cotton = survey(1805,1975)

function prayerHall(m: MeshBuilder) {
  const pitch = 6.69
  // High, seven-aisled hall, with an enlarged central north bay.
  mass(m,0,-1.3,3,52,13.64,74,ashlar)
  mass(m,0,12.27,3,52.41,.32,74.4,honey)
  mass(m,0,12.59,3,52.25,.17,74.29,chalk)
  mass(m,0,12.76,1,12.67,5.71,78,sand)
  roof(m,0,18.47,1,13.28,3.76,78.53,lead)
  for (const side of [-1,1]) {
    m.push(side*26.04,0,3,side*pi/2)
    for (let i = -5; i <= 5; i++) {
      windowBay(m,i*6.51,6.05,0,1.44,3.76,true)
      mass(m,i*6.51+2.83,-.47,.28,.98,11.03,1.08,honey)
    }
    m.pop()
    m.push(side*6.36,0,-6,side*pi/2)
    for (let i = -4; i <= 4; i++) {
      windowBay(m,i*5.47,14.59,0,1.67,2.92,true,0x4b5555)
      mass(m,i*5.47+2.57,12.78,-.02,.38,5.62,.37,chalk)
    }
    m.pop()
    // Mujir al-Din, II, describes three timber roofs, the middle one
    // highest, between four vaulted aisles. Their lead profiles are estimates.
    m.push(side*9.56,0,-4.95)
    mass(m,0,12.74,0,6.72,.54,58.45,ashlar)
    m.box(0,13.94,0,6.95,.27,58.46,lead,0,0,-side*.208)
    for (let j = 0; j < 24; j++) {
      m.box(0,14.11,j*2.47-28.5,6.99,.09,.074,seam,0,0,-side*.208)
    }
    m.pop()
    for (let i = 1; i <= 2; i++) {
      const x = side*(9.29+i*pitch)
      mass(m,x,12.74,-4.95,6.72,.1,58.45,lead)
      for (let j = 0; j < 8; j++) dome(m,x,12.8,-30.42+j*7.26,3.07,.78,lead,10,3)
      mass(m,x+side*3.22,12.77,-4.95,.19,.39,58.45,honey)
      for (const z of [-33.99,24.19]) mass(m,x,12.77,z,6.66,.45,.28,chalk)
    }
    // Peripheral rooms have lower roofs than the hall.
    house(m,side*30.12,12,8.7,9.67,40.1,ashlar)
    for (let i = 0; i < 4; i++) dome(m,side*30.12,9.91,-2.8+i*9.0,3.51,1.37,sand,8,3)
  }
  m.push(0,0,-34,pi)
  for (let i = -3; i <= 3; i++) {
    const x = i ? Math.sign(i)*(9.29+(Math.abs(i)-1)*pitch) : 0
    const span = i ? 2.82 : 4.11
    face(m,x,0,.05,span,4.84,2.14,shadow,.26)
    panel(m,x,.03,.09,span*.9,4.63,timber)
    for (const side of [-1,1]) {
      mass(m,x+side*span*.55,0,.16,.33,4.9,.34,chalk)
      panel(m,x+side*span*.22,.83,.12,span*.39,3.32,umber)
    }
    arch(m,x,4.84,.29,span,2.14,.3,.25,chalk,grey,.16)
    if (i) roundel(m,x,8.26,.06,.57,shadow)
  }
  for (const side of [-1,1]) {
    m.push(side*16.02,0,6.36)
    arcade(m,3,pitch,5.52,3.03,1.01,chalk,ashlar,false)
    m.pop()
    mass(m,side*16.02,9.41,3.1,20.82,1.18,7.74,sand)
    mass(m,side*16.02,10.59,3.1,21.01,.31,7.8,chalk)
    for (let i = 0; i < 4; i++) {
      mass(m,side*(5.98+i*pitch),5.44,3.09,.99,4.02,6.47,ashlar)
    }
  }
  m.push(0,0,6.57)
  arcade(m,1,11.55,6.97,5.24,1.24,ashlar,chalk,false)
  m.pop()
  mass(m,0,13.54,3.03,13.49,.49,8.29,chalk)
  mass(m,0,13.99,3.03,13.36,.63,8.12,honey)
  for (const side of [-1,1]) {
    mass(m,side*5.79,6.59,3.37,1.81,7.42,6.42,sand)
    for (const dx of [2.12,4.04]) windowBay(m,side*dx,15,4.05,1.29,2.75,true)
  }
  roundel(m,0,16.88,4.13,1.17,chalk)
  roundel(m,0,16.88,4.2,.86,shadow)
  m.pop()
  // A transept intersects the pitched roof immediately below the dome.
  mass(m,0,12.73,30.64,51.99,3.29,13.43,ashlar)
  roof(m,0,16.02,30.64,14.21,2.77,52.37,lead,pi/2)
  m.push(0,0,30.64)
  mass(m,0,15.52,0,15.88,5.33,15.88,sand)
  m.cylinder(0,22.89,0,8.48,8.48,4.19,16,honey,pi/16)
  for (let i = 0; i < 16; i++) {
    m.push(0,0,0,i*pi/8)
    windowBay(m,0,21.45,8.35,1.31,2.74,true,0x485359)
    m.pop()
  }
  m.cylinder(0,25.07,0,8.68,8.61,.36,24,chalk)
  dome(m,0,25.25,0,8.32,8.91,seam,28,8,lead)
  finial(m,0,34.05,0,.9)
  m.pop()
}

function easternOlives(m: MeshBuilder) {
  // The eastern stair descended towards olives, according to Mujir al-Din.
  // This scattering is illustrative, with no claim for any individual tree.
  const locations = [
    [2118,1724], [2159,1746], [2180,1722], [2163,1780],
    [2127,1794], [2102,1811], [2146,1829], [2184,1830],
    [2121,1849], [2156,1864], [2198,1860], [2134,1892], [2186,1894],
    [2118,1923], [2157,1912], [2177,1939], [2204,1922],
    [2200,1977], [2149,1984], [2117,1993], [2176,2010],
    [2221,2001], [2162,2039], [2127,2030], [2197,2053], [2218,2075],
    [2204,2114], [2141,2138], [2179,2156], [2224,2161], [2156,2190], [2212,2214]
  ]
  const leaves = [0x767c51,0x5d704f,0x797f5f,0x636949,0x7d8464]
  const saved = m.material
  m.material = 0
  for (const [u,v] of locations) {
    const k = u*43 + v*31
    const size = .67+(k%61)*.01
    relative(m,qibli,u,v,k%349*pi/180)
    m.cylinder(0,.012,0,2.67*size,2.85*size,.062,9,0x9b8d65)
    m.cylinder(0,.53,0,.39*size,.62*size,1.91,6,0x6e553e,0,.1)
    for (let j = 0; j < 3; j++) {
      m.push(0,0,0,j*pi*2/3)
      m.beam([0,1.21,.08],[.28,1.84,1.1*size],.48*size,0x785d42)
      m.beam([.28,1.76,1.04*size],[.14,1.41+2.21*size,1.74*size],.35*size,0x715237)
      const h = 1.54 + (2.45+j*.44)*size
      m.sphere(.27,h,1.65*size,2.16*size,1.68*size,2.4*size,leaves[(k+j)%5],6)
      m.pop()
    }
    m.sphere(.15,1.54+3.85*size,0,2.78*size,1.46*size,2.51*size,leaves[(k+3)%5],7)
    m.pop()
  }
  m.material = saved
}

export function southCourt(m: MeshBuilder) {
  lower(m,qibli)
  easternOlives(m)
  m.push(0,0,0,.158)
  prayerHall(m)
  m.pop()
  relative(m,qibli,1989,2149)
  basin(m)
  m.pop()
  // The long women's hall and the conspicuous southwest minaret.
  relative(m,qibli,1921,2334,.16)
  house(m,0,0,59.6,9.3,15.92)
  m.push(0,0,-8.02,pi)
  for (let i = -5; i <= 5; i++) windowBay(m,i*5.09,1.63,0,1.74,4.03,true)
  m.pop()
  for (let i = -4; i <= 4; i++) dome(m,i*6.18,9.54,0,3,1.08,sand,8,3)
  m.pop()
  relative(m,qibli,1873,2341,.16)
  minaret(m,0,0,23,3.73,false,false)
  m.pop()
  relative(m,qibli,2080,2224,.16)
  house(m,0,0,34.8,8.67,22.9,ashlar)
  for (let j = -1; j <= 1; j++) dome(m,j*10,8.93,0,4.86,2.6,ashlar,10,4)
  m.pop()
}

// Wall-side porticoes on a single graded court. Outside faces are kept
// plain as the domestic roofscape runs up against much of their length.
function portico(m: MeshBuilder, a: Point, b: Point, n: number) {
  const x = b[0]-a[0], z = b[1]-a[1], w = Math.hypot(x,z)
  m.push((a[0]+b[0])/2-western[0],0,(a[1]+b[1])/2-western[1],-Math.atan2(z,x))
  mass(m,0,-3.18,-5.19,w,10.39,1.1,ashlar)
  mass(m,0,7.21,-2.35,w,.66,7.61,sand)
  mass(m,0,7.87,-2.35,w+.22,.24,7.75,chalk)
  const pitch = w/n
  arcade(m,n,pitch,3.7,3.08-.08*pitch,.87,sand,ashlar)
  for (let i = 0; i < n; i++) {
    const u = pitch*(i+.5)-w/2
    if (i%3 === 0) face(m,u,0,-4.62,1.37,2.04,.8,timber,.21)
    else panel(m,u,1.65,-4.62,1.09,1.61,shadow)
  }
  m.pop()
}

function suleimanDome(m: MeshBuilder) {
  // A smaller, much older namesake of the Ottoman fountain nearby.
  m.cylinder(0,2.1,0,4.29,4.29,5.26,8,sand,pi/8)
  m.cylinder(0,4.84,0,4.69,4.5,.26,8,chalk,pi/8)
  for (let i = 0; i < 8; i++) {
    m.push(0,0,0,i*pi/4)
    windowBay(m,0,i === 4 ? .04 : 1.26,3.99,1.81,i === 4 ? 3.46 : 2.37,false,i === 4 ? timber : honey,.12)
    for (const dx of [-1.29,1.29]) column(m,dx,4.04,3.21,.13)
    column(m,-1.66,3.96,3.21,.16,ashlar)
    arch(m,0,3.2,4.19,2.34,1.23,.19,.18,chalk,honey,.12,0,8)
    m.pop()
  }
  dome(m,0,4.96,0,3.94,3.78,sand,12,5)
  finial(m,0,8.68,0,.51)
}

export function courts(m: MeshBuilder) {
  qaytbay(m)
  relative(m,western,1832,2068,pi/2+.185)
  ashrafiyya(m)
  m.pop()
  relative(m,western,1862,2095)
  qasim(m)
  m.pop()
  relative(m,western,1854,2126,.18)
  // The Dome of Moses and the raised paving below it.
  mass(m,0,-.21,0,14.9,.43,15.17,ashlar)
  house(m,0,0,7.7,5.6,7.2)
  dome(m,0,5.85,0,3.42,3.48,lead,12,5)
  face(m,0,.17,3.63,2.3,2.8,1.11,shadow,.14)
  m.pop()
  relative(m,western,1816,2099,.17)
  minaret(m,0,0,29.85,4.19)
  m.pop()
  relative(m,western,1807,2093,.24)
  house(m,-.98,-3.83,7.18,6.68,7.56,ashlar,0,3.1)
  sabil(m,'silsila')
  m.pop()
  relative(m,western,1878,1653,.07)
  sabil(m,'atm')
  m.pop()
  relative(m,western,1830,1692,.13)
  suleimanDome(m)
  m.pop()
  relative(m,western,1749,1659,.13)
  minaret(m,0,0,38.5,5.24,true)
  m.pop()
  relative(m,western,2190,1615,.085)
  northeast(m)
  m.pop()
  for (const [u,v,t,b,n] of [
    [1748,1652,1854,1643,10], [1875,1642,1991,1630,12],
    [2015,1628,2193,1612,18], [1802,1961,1748,1669,29],
    [1818,2051,1807,1989,6], [1859,2257,1829,2111,14]
  ]) portico(m,survey(u,v),survey(t,b),n)

  // The older twin-arched eastern facade, seen from the valley.
  relative(m,western,2220,1812,pi/2-.11)
  house(m,0,0,21,13.41,16.43,sand)
  for (const x of [-4.15,4.15]) {
    face(m,x,.24,8.24,6.73,6.7,3.36,0x99866a)
    arch(m,x,6.94,8.36,6.73,3.36,.81,.13,chalk,ashlar,0)
    for (const side of [-1,1]) mass(m,x+side*3.73,-.27,8.29,.81,7.22,.68,honey)
    dome(m,x,13.66,0,3.99,1.89,sand,10,3)
  }
  m.pop()
}

function portal(m: MeshBuilder, eastern: boolean) {
  const height = eastern ? 15.3 : 10.7
  const depth = eastern ? 7.56 : 4.27, z = 2.13-depth/2
  for (const sign of [-1,1]) {
    mass(m,sign*5.37,-3.67,z,5.09,height+3.67,depth,sand)
    mass(m,sign*2.96,-.85,2.19,.45,6.1,.47,chalk)
    for (let j = 0; j < 9; j++) {
      mass(m,sign*3.37,j*.56,2.25,.49,.53,.51,j%2 ? red : chalk)
    }
    if (eastern) for (let j = 1; j < 7; j++) {
      panel(m,sign*5.89,.77+j*1.69,2.18,3.87,.44,j%3 ? red : grey)
    }
  }
  arch(m,0,5.05,2.13,5.65,2.33,.83,depth,grey,chalk,.23,height-.2,12)
  mass(m,0,height-.3,z,16.19,.5,depth+.26,chalk)
  if (eastern) {
    arch(m,0,7.22,2.52,10.21,5.82,.64,0,red,chalk,.26,0,16)
    for (const side of [-1,1]) {
      mass(m,side*5.38,-.55,2.34,.58,7.86,.56,ashlar)
      roundel(m,side*6.43,12.42,2.18,.73,honey)
      roundel(m,side*6.43,12.42,2.27,.51,chalk)
    }
    // Receding facets suggest the deeply carved portal hood.
    for (let j = 0; j < 7; j++) {
      for (let i = j-7; i <= 7-j; i++) {
        m.cylinder(i*.58,8.33+j*.62,2.13+.09*j,.41,.12,.73,6,(j+i)%3 ? chalk : honey)
      }
    }
    panel(m,0,13.92,2.16,8.47,.77,ashlar)
  } else {
    roundel(m,0,9.04,2.18,.88,chalk)
    roundel(m,0,9.04,2.27,.61,shadow)
    arch(m,0,5.05,2.32,8.36,4.7,.34,0,grey,chalk,.12)
  }
}

// The 1:500 Wilson sheet places a 2420.4 ft point on the court and
// a 2399.4 ft point on al-Wad. Use that difference with the project datum.
const skew = .158, rise = .205
const courtLevel = 739, eastSill = courtLevel-10*rise, upperHall = eastSill-10*rise
const midHall = 734.67, wadLevel = 732.6, westSill = wadLevel+4*.18
const datum = eastSill-.12
const start = 13.6, mid = 50.5, finish = 92.67

function trench(a: number, b: number, w: number, altitude: number) {
  const point = (run: number, side: number): Point => [
    cotton[0]-run*Math.cos(skew)+side*Math.sin(skew),
    cotton[1]+run*Math.sin(skew)+side*Math.cos(skew)
  ]
  return { outline: [point(a,-w),point(a,w),point(b,w),point(b,-w)], altitude }
}

// Recess the 2.5 m ground grid beneath the individual stone treads.
// These short pads take precedence over the broad eastern court.
export const cottonPads = [
  trench(-6.68,-4.91,8.16,738.05),
  trench(-4.91,2.73,5.97,datum),
  trench(-4.91,2.73,8.16,737.27),
  trench(2.73,8.28,5.46,datum),
  trench(8.28,10.94,5.46,735.92),
  trench(10.94,12.2,5.46,735.08),
  trench(12.2,23.5,5.46,734.56)
]

// The roadbed sits just below the modeled floor. Leave the fountain on
// the same grade as al-Wad, four risers below the western sill.
export function cottonFooting(east: number, south: number) {
  const run = south*Math.sin(skew)-east*Math.cos(skew)
  const side = Math.abs(east*Math.sin(skew)+south*Math.cos(skew))
  const part = (a: number, b: number) => Math.min(1,Math.max(0,(run-a)/(b-a)))
  if (run < -2.22) return (courtLevel-datum)*(1-part(-6.22,-2.22))
  if (run <= start) return (upperHall-eastSill)*part(8.75,start)
  const grade = upperHall + (midHall-upperHall)*part(start,mid) + (westSill-midHall)*part(mid,finish)
  const low = Math.max(part(88,finish),Math.min(1,Math.max(0,(side-7)/2)))
  return grade-.12-datum + low*(wadLevel-westSill+.12)
}

function stairs(m: MeshBuilder) {
  function paving(a: number, b: number, top: number, width: number, color: number, x = 0) {
    const floor = Math.min(top-1.23,733.87)
    mass(m,x,floor-datum,-(a+b)/2,width,top-floor,b-a,color)
  }
  // Three-sided treads around a low forecourt. In plan the outermost
  // tread spans about 14.6 m. The turn on each side leads to a bench.
  for (const side of [-1,1]) {
    paving(-6.22,-1.02,courtLevel+.04,3.48,ashlar,side*9.04)
    mass(m,side*7.95,2.2,2.98,1.26,.46,3.72,honey)
    mass(m,side*7.95,2.63,2.98,1.35,.11,3.88,chalk)
  }
  paving(-9.31,-6.22,courtLevel+.04,18.08,chalk)
  for (let i = 0; i < 10; i++) {
    const run = -6.22+.4*i, half = 7.3-.345*i, y = courtLevel-(i+1)*rise
    const tint = i%2 ? ashlar : chalk
    paving(run,run+.4,y,half*2,tint)
    for (const side of [-1,1]) paving(run+.4,-1.02,y,.345,tint,(half-.1725)*side)
  }
  paving(-2.22,-1.02,eastSill,7.7,sand)
  paving(-1.02,8.75,eastSill,5.65,sand)
  for (let i = 0; i < 10; i++) {
    paving(8.75+.485*i,8.75+.485*(i+1),eastSill-(i+1)*rise,5.64,i%2 ? ashlar : chalk)
  }
  paving(finish,96.94,westSill,5.65,sand)
  for (let i = 0; i < 4; i++) {
    paving(96.94+i*.36,96.94+(i+1)*.36,westSill-i*.18,5.27,i%2 ? ashlar : chalk)
  }
}

// Close the gap above each vaulted arch at the change of section.
function spandrel(m: MeshBuilder, length: number, cap: number) {
  const x = (i: number) => 2.82*Math.sin(pi*(i/10-.5))
  const y = (i: number) => 3.52+3.51*Math.sin(pi*i/10)
  for (let j = 0; j < 10; j++) {
    const u = x(j), v = x(j+1)
    m.quad([u,y(j),length],[v,y(j+1),length],[v,cap,length],[u,cap,length],ashlar)
    m.quad([u,cap,length],[v,cap,length],[v,y(j+1),length],[u,y(j),length],sand)
  }
}

function innerVault(m: MeshBuilder) {
  // At the back of the seven-and-a-half metre portal the passage
  // narrows. A groin vault covers the second flight to the market.
  m.push(0,eastSill-datum,-6.54)
  for (const side of [-1,1]) mass(m,side*2.36,-.94,.91,1.03,5.39,1.84,sand)
  arch(m,0,4.45,1.83,3.69,1.61,.36,1.84,chalk,honey,.13,7.62,10)
  m.pop()
  m.push(0,upperHall-datum,-6.54)
  for (const side of [-1,1]) mass(m,side*5.5,-3.12,-3.53,5.36,10.34,7.06,sand)
  const arc = (i: number) => Math.sin(pi*(i/10-.5))
  const p = (i: number,j: number): [number,number,number] =>
    [2.82*arc(i),3.52+3.51*Math.max(Math.sin(pi*i/10),Math.sin(pi*j/10)),-3.53*(1+arc(j))]
  for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) {
    const a=p(i,j), b=p(i+1,j), c=p(i+1,j+1), d=p(i,j+1)
    m.quad(a,b,c,d,sand)
    m.quad(d,c,b,a,honey)
  }
  spandrel(m,0,9.56)
  m.pop()
}

function coveredStreet(m: MeshBuilder, a: number, b: number, high: number, low: number, count: number) {
  const span = Math.hypot(b-a,high-low), pitch = span/count
  m.push(0,high-datum,-a,0,-Math.atan2(high-low,b-a))
  for (const side of [-1,1]) {
    mass(m,side*5.52,-4.8,-span/2,5.64,10.24,span,ashlar)
    mass(m,side*5.52,5.4,-span/2,5.86,.26,span,sand)
  }
  mass(m,0,-.93,-span/2,5.61,.93,span,ashlar)
  for (let j = 0; j < count; j++) {
    m.push(0,0,-(j+.5)*pitch)
    for (const side of [-1,1]) {
      m.push(2.667*side,0,0,-side*pi/2)
      face(m,0,.16,0,2.24,2.32,.89,j%3 ? timber : shadow,.14)
      arch(m,0,2.48,.05,2.24,.89,.15,0,chalk,ashlar,.19,0,6)
      m.pop()
    }
    // The longitudinal barrel is punctured at every bay.
    for (let i = 0; i < 10; i++) {
      const x = (k: number) => 2.82*Math.sin(pi*(k/10-.5))
      const y = (k: number) => 3.52+3.51*Math.sin(pi*k/10)
      const spans = i === 4 || i === 5 ? [[-pitch/2,-.44],[.44,pitch/2]] : [[-pitch/2,pitch/2]]
      for (const [a,b] of spans) {
        m.quad([x(i),y(i),b],[x(i+1),y(i+1),b],[x(i+1),y(i+1),a],[x(i),y(i),a],sand)
        m.quad([x(i),y(i),a],[x(i+1),y(i+1),a],[x(i+1),y(i+1),b],[x(i),y(i),b],honey)
      }
    }
    for (const edge of [-.5,.5]) mass(m,0,7.01,edge,1.91,.16,.13,chalk)
    for (const side of [-1,1]) mass(m,.89*side,6.82,0,.14,.35,.92,chalk)
    m.pop()
  }
  m.pop()
}

export function cottonHall(m: MeshBuilder) {
  m.push(0,0,0,pi/2+skew)
  stairs(m)
  m.push(0,eastSill-datum,-1.11)
  portal(m,true)
  m.pop()
  innerVault(m)
  coveredStreet(m,start,mid,upperHall,midHall,14)
  coveredStreet(m,mid,finish,midHall,westSill,16)
  m.push(0,westSill-datum,-94.81,pi)
  portal(m,false)
  spandrel(m,-2.14,7.6)
  m.push(-12.4,wadLevel-westSill,1.91)
  house(m,0,-4.88,8.6,6.3,9.37)
  dome(m,0,6.56,-4.83,3.77,2.5,sand,12,4)
  sabil(m,'wad')
  m.pop().pop().pop()
}
