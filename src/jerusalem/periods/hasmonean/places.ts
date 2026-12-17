import { ll } from '../../period.ts'
import type { Point } from '../../types.ts'

function point(lon: number, lat: number, yaw: number) {
  const [cx,cz] = ll(lon,lat)
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const at = (x: number,z: number): Point => [cx+c*x+s*z,cz+c*z-s*x]
  const local = (dx: number,dz: number): Point => [dx*c-dz*s,dz*c+dx*s]
  const rect = (x: number,z: number,w: number,d: number) =>
    [at(x-w,z-d),at(x+w,z-d),at(x+w,z+d),at(x-w,z+d)]
  return {lon,lat,yaw,at,local,rect}
}

export type Place = ReturnType<typeof point>

// Short offsets from the project origin in the Israeli TM grid.
function grid(e: number,n: number,yaw: number) {
  return point(35.231+(e-221972)/94735,31.777+(n-631591)/110896,yaw)
}

export const summit = point(35.2354,31.778,.15)
export const baris = point(35.23417,31.77934,.15)
export const corner = point(35.22813,31.77622,.034)
export const palace = point(35.23217,31.77610,.106)
export const houses = grid(221882,631399,0)
export const givati = grid(222340,631280,.16)
export const quarry = point(35.22967,31.77836,.125)
export const gihon = point(35.236572,31.773246,-.22)
export const siloam = point(35.2351,31.77053,.085)
export const kidron = point(35.23915,31.77633,-1.66)
export const jason = point(35.21315,31.77315,-Math.PI/9)
export const channel = grid(222620,632240,-Math.PI/2)
export const pottery = grid(219340,632446,.094)

export const zion = grid(221791,630753,.094)
