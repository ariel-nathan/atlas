import {smooth} from '../math.ts'
import type {Ground,Point} from './types.ts'
import {ORIGIN} from './types.ts'
import {inside} from './registration.ts'

// The small upper pool is by the tunnel outlet. The larger southern
// depression and its excavated flight of steps lie farther downstream.
// Their shared modern raster is a smoothed surface above the older floors.
// Dated models without a basin in this valley retain their own terrain.
export function lowerValley(ground:Ground,year:number):Ground{
  if(year< -100||year>1912)return ground
  return (x,z)=>{
    const y=ground(x,z)
    if(x<115||x>650||z<380||z>974)return y
    const axis=339+.10*Math.min(z-682,0)+.54*Math.max(0,z-682)
    const cross=Math.abs(x-axis)
    if(cross>154)return y
    const run=smooth(380,630,z)*(1-smooth(776,974,z))
    const shoulder=1-smooth(12,154,cross)
    const floor=634.28+.142*Math.max(0,682-z)-.052*Math.max(0,z-682)
    const target=floor+.12*Math.max(0,cross-10)-ORIGIN.height
    // Do not raise low ground at the confluence or change either ridge.
    return y-Math.min(26,Math.max(0,y-target))*run*shoulder
  }
}

export function poolSupport(year:number,outline:Point[],altitude:number){
  // The finished landing stands 1.69 m above the origin of the 30 CE
  // assembly. Align that tread to the excavated 630.25 m datum. The
  // later church has a separate base, just under the upper pool level.
  if(year===30&&inside(388,717,outline))return 630.25-1.69
  if(year===570&&inside(333,680,outline))return 634.25
  return altitude
}

// The top of the paired approach stairs lies almost eight metres above
// the level of the south hollow. Carry the hillside as far as the tread,
// leaving the stone steps themselves visible on the inside.
export function poolApproach(year:number,ground:Ground,sites:{id:string,x:number,z:number,y:number}[]):Ground{
  if(year!==30)return ground
  const site=sites.find(s=>s.id==='temple-siloam')
  if(!site)return ground
  const c=Math.cos(.085),s=Math.sin(.085),top=site.y+7.98
  return (x,z)=>{
    const y=ground(x,z)
    const a=x-site.x,b=z-site.z
    if(a< -57||a>48||b< -110||b> -25)return y
    const u=a*c-b*s,v=a*s+b*c
    const edge=smooth(-43,-32,u)*(1-smooth(14,28,u))
    const nearStairs=Math.min(Math.max(0,u+22.38),Math.abs(u-5.41))
    const north=1-smooth(-47,-42,v)
    const ramp=(1-smooth(4.9,8.2,nearStairs))*(1-smooth(-42,-30,v))
    const w=edge*smooth(-100,-62,v)*Math.max(north,ramp)
    const rise=.105*(-47.2-v)+Math.max(0,-v-52.5)*.22
    const approach=top+rise-.068
    return y+(approach-y)*w
  }
}
