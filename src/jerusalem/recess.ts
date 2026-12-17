import type {Ground} from './types.ts'
import {smooth} from '../math.ts'

/** Some structures descend below the continuous elevation grid. The rim
 * and bed belong to the model. Clip the ground in the fragment shader so
 * a straight edge does not acquire a staircase at 10 m cell spacing. */
export type Cut={x:number,z:number,c:number,s:number,w:number,d:number,drop:number}
export function poolCut(site:{x:number,z:number}):Cut{
  const yaw=-.0807
  return {x:site.x,z:site.z,c:Math.cos(yaw),s:Math.sin(yaw),w:43.82,d:30.75,drop:6.48}
}
export function margin(r:Cut,x:number,z:number){
  const dx=x-r.x,dz=z-r.z
  const u=dx*r.c-dz*r.s,v=dx*r.s+dz*r.c
  return Math.min(r.w-Math.abs(u),r.d-Math.abs(v))
}
export function lower(r:Cut,base:Ground):Ground{
  const bed=base(r.x,r.z)-r.drop
  return (x,z)=>{
    // Keep the eye above the rim on approach. Interpolate across the
    // inside face to avoid a single large camera step while dragging.
    const h=base(x,z),m=margin(r,x,z)
    if(m<=1)return h
    return h+(bed-h)*smooth(1,3.5,m)
  }
}
