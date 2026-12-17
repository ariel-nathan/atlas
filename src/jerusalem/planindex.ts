import type {Plan,Point,Building} from './types.ts'

/** Transferring thousands of little JS arrays between threads caused a
 * pause when the last few dates arrived. Retain an unboxed footprint index
 * for the locator. It only expands when somebody opens the local map. */
export type PlanIndex=Omit<Plan,'buildings'>&{footprints:Float32Array}
export function packPlan(p:Plan):PlanIndex{
  const {buildings,...rest}=p
  let count=0
  for(const b of buildings)count+=b.points.length*2+2
  const footprints=new Float32Array(count)
  let i=0
  for(const b of buildings){
    footprints[i++]=b.points.length
    footprints[i++]=b.height
    for(const [x,z] of b.points){
      footprints[i++]=x;footprints[i++]=z
    }
  }
  return {...rest,footprints}
}

export function unpackPlan(p:PlanIndex):Plan{
  const {footprints:f,...rest}=p
  const buildings:Building[]=[]
  let i=0
  while(i<f.length){
    const n=f[i++],height=f[i++]
    const points=new Array<Point>(n)
    for(let j=0;j<n;j++)points[j]=[f[i++],f[i++]]
    buildings.push({id:buildings.length,height,points})
  }
  return {...rest,buildings}
}
