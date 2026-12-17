import { ll } from '../../period.ts'
import type { Point } from '../../types.ts'

export const rock = { lon: 35.2354, lat: 31.778 }
export const palace = { lon: 35.22825, lat: 31.77518 }
export const bethesda = { lon: 35.23583, lat: 31.78139 }
export const siloam = { lon: 35.23510, lat: 31.77053 }
export const quarry = { lon: 35.22967, lat: 31.77836 }
export const houses = { lon: 35.23211, lat: 31.77523 }
export const gihon = { lon: 35.236572, lat: 31.773246 }
export const kidron = { lon: 35.23915, lat: 31.77633 }

export const bearing = .18
export const royal = .048
export const poolAxis = -.073
export const deck = .38

// Horizontal rotation in the same convention as MeshBuilder.push.
export function frame(anchor: typeof rock, yaw = 0) {
  const [cx,cz] = ll(anchor.lon,anchor.lat)
  const c = Math.cos(yaw), s = Math.sin(yaw)
  return (x: number, z: number): Point => [cx + x*c + z*s, cz - x*s + z*c]
}

export const mount = frame(rock,bearing)
export const west = frame(palace,royal)
export const northPool = frame(bethesda,poolAxis)
export const southAxis = .085
export const southPool = frame(siloam,southAxis)
export const stairHeads = { ridge: 5.41, valley: -22.38, z: -47, top: 7.98 }
export const plateau: Point[] = [[-138,-214],[177,-199],[162,271],[-118,271]]
export const stoaAt: Point = [22,252]
const [x,z] = mount(...stoaAt)
export const portico = { lon: 35.231+x/94735, lat: 31.777-z/110896 }

// General excavation area on the southwest face of Mount Zion.
// The pavement runs northeast into the town, across the fall of the ridge.
export const southernSill = { lon: 35.228477, lat: 31.770102 }
export const streetAxis = -.63
export const southwest = frame(southernSill,streetAxis)
