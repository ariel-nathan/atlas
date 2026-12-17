import {ll} from '../../period.ts'
import type {Point} from '../../types.ts'
import {valley} from './valley.ts'

/** All points are east and south metres. The capital letter names are
 * modern reference localities, separate from the modelled Roman sites. */
export const gate:Point=[-42,-504]
export const upper:Point=[-22,-349]
export const lower=valley(0,57)
export const bridge=valley(42,0)
export const rooms=valley(44,39)
export const west:Point=[-304,57]
export const centre:Point=[-8,57]
export const baths:Point=[141,135]
export const quarry:Point=[-97,-161]
export const forum:Point=[-76,-45]
export const arch:Point=[244,-367]
export const east:Point=[551,-398]
export const pools:Point=[457,-469]
export const rahel=ll(35.2179,31.7403)

export function offset([x,z]:Point,u:number,v:number,yaw=0):Point {
  return [x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)]
}
export function rect(p:Point,w:number,d:number,yaw=0):Point[] {
  return [offset(p,-w/2,-d/2,yaw),offset(p,w/2,-d/2,yaw),
    offset(p,w/2,d/2,yaw),offset(p,-w/2,d/2,yaw)]
}
