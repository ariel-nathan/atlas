import type { Trace } from '../../period.ts'
import { ORIGIN, type Ground, type Point } from '../../types.ts'
import { survey } from './survey.ts'

// +u runs east along the façade, +v leads into the city.
// The origin is the centre of the outer arch, not the roof.
export const threshold: Point = [-63.1,-517.2]
export const bearing = 40.7*Math.PI/180
const c = Math.cos(bearing), s = Math.sin(bearing)
const fromGate = (u: number,v: number): Point =>
  [threshold[0]+u*c+v*s,threshold[1]-u*s+v*c]
const first = fromGate(0,-3.2), exit = fromGate(8.57,19.18)
const fork: Point = [-17.9,-457.2]

export const northWays: Trace[] = [
  { name: 'Bab al-Amud and the fork', kind: 'street', width: 2.73, points: [
    first,threshold,fromGate(0,6.015),fromGate(8.57,6.015),exit
  ] },
  { name: 'Descent to the two markets', kind: 'street', width: 4.05, points: [
    exit,[-38.4,-502.8],[-31.9,-495],[-23.2,-476.8],[-21.6,-466.2],fork
  ] },
  { name: 'Approach to Lu’lu’iyya', kind: 'lane', width: 2.08, points: [
    [-38.4,-502.8],[-36.45,-507.81],[-32.71,-509.64]
  ] },
  { name: 'West lane below Bab al-Amud', kind: 'lane', width: 2.08, points: [
    [-38.4,-502.8],[-48.67,-503.27],[-58.72,-501.76],[-58.03,-496.04],
    [-56.81,-487.43],[-48.42,-480.73],[-43.67,-469.74],[-43.07,-458.96]
  ] },
  { name: 'Nablus road above the gate', kind: 'street', width: 4.8, points: [
    first,fromGate(0,-12.7),[-87.5,-548.9],survey(1212,1280),[-90.6,-597.3],
    [-101,-615.4],survey(1130,1094),survey(1054,908),survey(1048,744),survey(952,542),
    survey(972,310),survey(1010,209)
  ] }
]

// The jamb benchmark records the stone, a little above the paving.
// At the two turns the transverse slope also contributes to the descent.
const sill = 753.5
const limit = (t: number) => Math.max(0,Math.min(1,t))
function smooth(t: number) {
  const f = limit(t)
  return f*f*(3-2*f)
}
export function gateFooting(x: number,z: number) {
  const u = x*c-z*s, v = x*s+z*c
  const bank = Math.max(0,Math.abs(u)-5.2)*.203*smooth((4.3-v)/10.3)
  const hall = -.108*Math.max(v,0)-1.019*limit(u/8.57)*smooth(v/5.9)
  return hall+bank-.05*Math.min(v,0)
}

type Level = [number,number,number]
// Width here is the lateral reach of the slope correction on each bank.
// Only the centre 5.5 m on either side are fully weighted.
type Section = { width:number, points:Level[] }

// Elevations in metres. The 1865 spot heights give a relative profile.
// Bring it gradually onto the 739 m court datum as al-Wad nears the
// market, where the independent gate and paving meshes set the levels.
function wad(x: number,z: number,ft: number): Level {
  const offset = 739-2420.4*.3048
  return [x,z,ft*.3048+offset*limit((z+457)/361)]
}
const descent: Section[] = [
  { width: 65, points: [
    [-125,-673,765.2],[-101,-615.4,759.26],[-90.6,-597.3,758.1],[-86.9,-571.6,756.2],
    [-87.5,-548.9,755.55],[-71.4,-526.8,754.13],[...threshold,sill],
    [...exit,750.42],[-38.4,-502.8,749.58],[-31.9,-495,748.42],
    [-23.2,-476.8,746.46],[-21.6,-466.2,745.29],[...fork,744.35],
    wad(39,-396,2429),wad(50.5,-382,2427),wad(63,-367,2424),
    wad(93,-332,2418),wad(120,-300,2413),wad(134,-286,2412),[164,-265,735.19],[186,-253,734.94],
    wad(189,-231,2407),wad(197,-156,2402),wad(203.5,-115,2400),[206,-96,732.6],
    [205.5,-79,732.65],wad(215,-34,2404),wad(234,-3,2423)
  ] },
  // The profiles meeting the valley blend into the surrounding ridges.
  // Only their junctions and some intermediate heights are surveyed.
  // The upper group leads to Khan al-Zayt, the western ridge and the
  // streets on either side of the fork.
  { width: 68, points: [[...fork,744.35],[-25,-453,744.28],wad(-24,-417,2440),
    [-19.5,-360,747.45],wad(-16,-310,2457),[-14,-253,751.9],[-9,-198,754.95],
    [-9,-124,755.15],[-11,-81,758.6]] },
  { width: 55, points: [[...fork,744.35],[-33,-456,745.82],[-61,-459,751.1],
    [-79,-462,755.3],[-108,-453,760.8]] },
  { width: 58, points: [[...fork,744.35],[-3,-468,745.86],[56,-454,751.2],
    [101,-433,757.9],[127,-429,760.7]] },
  { width: 55, points: [[-3,-468,745.86],[21,-495,754.1],[40,-517,761.9],[61,-509,766.7],[88,-499,765.8]] },
  { width: 50, points: [wad(39,-396,2429),[27,-375,744],[9,-356,746.8],[-17,-348,747.97],
    [-66,-355,756.7],[-111,-355,766.9]] },
  { width: 55, points: [wad(50.5,-382,2427),[61,-394,742.1],[69,-396,743.73],[106,-384,752.11],[163,-372,754.3],
    [238,-388,757.1],[238,-365,753.9]] },

  // Sitti Maryam, the lane toward the schools, and the crossing below it.
  { width: 58, points: [wad(93,-332,2418),wad(130,-343,2428),[165,-350,747.32],
    [203,-359,750.1],[238,-365,753.9]] },
  { width: 60, points: [wad(134,-286,2412),[149,-318,739.2],[165,-305,738.5],
    wad(199,-295,2418),[235,-299,738.63],[264,-295,739]] },
  { width: 55, points: [wad(134,-286,2412),wad(77,-271,2421),wad(28,-262,2447),[-14,-253,751.9],
    [-62,-242,760.2],[-95,-234,767]] },

  // The lane of Bab al-Nazir and the shelf above the valley.
  { width: 40, points: [wad(189,-231,2407),[178,-236,734.56],[172,-239,734.59]] },
  { width: 53, points: [wad(189,-231,2407),[213,-233,735.6],[258,-235,738.1],[274,-237,739]] },
  { width: 55, points: [wad(180,-227,2407),[166,-222,735.06],wad(140,-217,2422),
    [114,-212,740.18],wad(76,-210,2436.8),[46,-205,749],[-9,-198,754.95]] },
  { width: 71, points: [[110,-212,740.31],[130,-181,739.72],[152,-146,739.81],wad(163,-109,2422)] },
  { width: 53, points: [wad(197,-156,2402),[225,-159,734.9],[253,-143,736.4],[288,-154,739]] },
  { width: 55, points: [[206,-96,732.6],[196,-92,733.58],[169,-86,738.6],
    [152,-146,739.81],[109,-140,741.95],[68,-134,746.7],[29,-133,751.2],[-9,-124,755.15]] }
]

// Project to nearby segments on each approach. Where roads meet,
// combine their levels before blending the banks into the source DEM.
export function valleyGrade(base: Ground): Ground {
  const spans = descent.map(({width,points}) => {
    const xs = points.map(q=>q[0]), zs = points.map(q=>q[1])
    const lines = points.slice(1).map(([x,z,y],i)=>{
      const [a,b,h] = points[i], dx = x-a, dz = z-b
      return {a,b,h,dx,dz,dy:y-h,n:1/(dx*dx+dz*dz)}
    })
    return {width,lines,west:Math.min(...xs)-width,east:Math.max(...xs)+width,
      north:Math.min(...zs)-width,south:Math.max(...zs)+width}
  })
  const x0 = Math.min(...spans.map(q=>q.west)), x1 = Math.max(...spans.map(q=>q.east))
  const z0 = Math.min(...spans.map(q=>q.north)), z1 = Math.max(...spans.map(q=>q.south))
  return (x,z) => {
    const raw = base(x,z)
    if (x < x0 || x > x1 || z < z0 || z > z1) return raw
    const dx = x-threshold[0], dz = z-threshold[1], r = Math.hypot(dx,dz)
    const local = sill-ORIGIN.height+gateFooting(dx,dz)
    if (r < 19) return local
    let sum = 0, weight = 0, influence = 0, priority = 0, mainHeight = 0
    for (const street of spans) {
      const {west,east,north,south,width,lines} = street
      if (x < west || x > east || z < north || z > south) continue
      let d = width*width, y = 0
      for (const l of lines) {
        const a = x-l.a, b = z-l.b, t = limit((a*l.dx+b*l.dz)*l.n)
        const q = (a-t*l.dx)**2+(b-t*l.dz)**2
        if (q >= width*width) continue
        const amount = 1-smooth((Math.sqrt(q)-5.5)/(width-5.5))
        // Soften inverse distance weighting at the scale of one shop.
        const w = amount/(q+14)**1.55
        const h = l.h+t*l.dy
        sum += (h-ORIGIN.height)*w
        weight += w
        influence = Math.max(influence,amount)
        if (q < d) { d=q; y=h }
      }
      if (d >= width*width) continue
      // Keep the cross section of the main street below the lateral
      // climbs at each fork even on the coarser 5 m terrain grid.
      if (street === spans[0]) {
        priority = 1-smooth((Math.sqrt(d)-2.8)/9.1)
        mainHeight = y-ORIGIN.height
      }
    }
    const ground = weight ? raw+(sum/weight-raw)*influence : raw
    const street = ground+priority*(mainHeight-ground)
    return r >= 33 ? street : local+(street-local)*smooth((r-19)/14)
  }
}

// The upper and lower courtyards are clear of the connecting street.
// Blend their margins through the same cross-slope beyond the masonry.
// Local offsets refer to the site origins on the two different terraces.
export function imaretEdge(dx: number,dz: number) {
  return -5.12*limit((dx-.13*dz-23.96)/19.3)
}
export function nazirEdge(dx: number,dz: number) {
  return 5.12*limit((.13*dz-dx-12.32)/19.3)*smooth((dz+20)/14)
}
export function shurbajiEdge(_dx: number,dz: number) {
  return .41*smooth((-dz-3)/8)
}

// Keep the fountain floor level as the stepped lane climbs beside it.
export function khalidiEdge(dx: number,dz: number) {
  const end = -dx+.236*dz, front = Math.abs(dz+.236*dx)
  const along = .52*dx+.85*dz
  return .161*along*smooth((Math.max(end,front)-2.35)/3.6)
}
