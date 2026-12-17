import {ll} from '../../period.ts'
import type {Point} from '../../types.ts'

export function offset([x,z]:Point,u:number,v:number,yaw=0):Point {
  return [x+Math.cos(yaw)*u+Math.sin(yaw)*v,z-Math.sin(yaw)*u+Math.cos(yaw)*v]
}
export function rect(p:Point,w:number,d:number,yaw=0):Point[] {
  return [offset(p,-w/2,-d/2,yaw),offset(p,w/2,-d/2,yaw),
    offset(p,w/2,d/2,yaw),offset(p,-w/2,d/2,yaw)]
}

// Survey metres east, south. The local x axis of the causeway follows
// the older cross street. Local z runs down the valley and eastern Cardo.
export const angle=.18
export const valley=(x:number,z:number)=>offset([216,6],x,z,angle)
export const perimeter:Point[]=[valley(100,-312),[557,-352],[620,108],valley(100,171)]
export const platform:Point=[452,-76]
export const summit:Point=[417,-111]
export const bridge=valley(42,0)
export const rooms=valley(44,39)
export const lower=valley(0,57)
export const upper:Point=[-22,-345]
export const arch:Point=[244,-367]
export const west:Point=[-304,55]
export const north:Point=[-42,-503]
export const east:Point=[551,-398]
export const pools:Point=[455,-477]
export const forum:Point=[-76,-45]
export const crossing:Point=[-8,57]
export const baths:Point=[141,135]
export const church:Point=[-75,-160]
export const shrine:Point=[-129,-161]
export const sion:Point=[-147,522]
export const eleona:Point=[1294,-123]
export const kings:Point=[-171,-1278]
export const absalom:Point=[754,5]
export const tombs:Point=[770,73]
export const siloam:Point=[333,680]
export const hollow:Point=[385,723]
export const mansion:Point=[391,240]
export const bethany=ll(35.2559028,31.7716611)
export const rahel=ll(35.2179,31.7403)
