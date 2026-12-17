import {smooth} from '../math.ts'
import {ORIGIN,type Ground} from './types.ts'
import {project} from './projection.ts'

const [springX,,springZ]=project(35.236572,31.773246)
const outlet=635-ORIGIN.height

/** A local, explicitly inferred ancient surface for the views through 30 CE.
 * The spring cave floor is measured, the intervening rock contours are not.
 * The public DEM is a modern top surface. Lowering only the spring would
 * leave a 22 m deep hole with no downhill outlet. Move a strip of valley
 * floor, keeping the adjacent walls together. See the integration study. */
export function earlyKidron(ground:Ground):Ground{
  const excess=ground(springX,springZ)-outlet
  if(excess<=0||excess>32)return ground
  return (x,z)=>{
    const y=ground(x,z)
    if(z<=125||z>=1190||x<=162||x>=999)return y
    // Approximate axis of the low points in the DEM, east of the ridge.
    const axis=542+.5*Math.max(0,420-z)-.27*Math.max(0,Math.min(440,z-580))
    const delta=Math.abs(x-axis)
    const shoulders=1-smooth(48,202,delta)
    const depth=smooth(125,380,z)*(1-smooth(460,1190,z))
    return y-excess*shoulders*depth
  }
}
