import {threshold,type House} from './fabric.ts'
import type {PackedHouse} from './spatial.ts'
import type {Style} from './period.ts'
import type {Ground} from './types.ts'

/** The geographic planner only knows the horizontal plan. Test candidate
 * infill against the triangle surface of this year, after all pads have
 * been graded. Do not alter the relief to make a hypothetical house fit.
 * The structural walls run 3.15 m below the floor. Leave some overlap. */
export function fitHouse(h:PackedHouse,style:Style,ground:Ground):House|undefined{
  const fit=place(h,style,ground)
  if(fit)return fit
  if(h.use==='ruin')return
  // A side entrance is preferable to a doorway half buried in a bank.
  // Rotate the plan with its dimensions swapped, so the footprint cannot
  // reach a neighbour, path or excavation. A final smaller plan tucks
  // the walls further into the reserved parcel.
  for(const scale of [1,.76]){
    const w=Math.min(h.w,Math.max(5.2,h.w*scale))
    const d=Math.min(h.d,Math.max(6.2,h.d*scale))
    if(scale!==1){
      const inset=place({...h,w,d},style,ground)
      if(inset)return inset
    }
    if(w>=6&&d<=17){
      for(const direction of [1,-1]){
        const side=place({...h,w:d,d:w,yaw:h.yaw+direction*Math.PI/2},style,ground)
        if(side)return side
      }
    }
    const rear=place({...h,w,d,yaw:h.yaw+Math.PI},style,ground)
    if(rear)return rear
  }
}
function place(h:PackedHouse,style:Style,ground:Ground):House|undefined{
  const {x,z}=h,c=Math.cos(h.yaw),s=Math.sin(h.yaw),a=h.w/2,b=h.d/2
  const sample=(u:number,v:number)=>ground(x+c*u+s*v,z+c*v-s*u)
  const centre=ground(x,z)
  let high=centre,low=centre
  function visit(height:number){
    high=Math.max(high,height)
    low=Math.min(low,height)
  }
  const edge=(n:number)=>{
    for(let i=0;i<n;i++){
      const f=i*2/n-1
      visit(sample(a*f,-b));visit(sample(a,b*f))
      visit(sample(-a*f,b));visit(sample(-a,-b*f))
    }
  }
  edge(2)
  // In the steepest part of the city or at a pad edge, a corner test can
  // miss a bank. Refine until samples are less than a metre apart.
  if(high-low>1.75)edge(2*Math.ceil(Math.max(a,b)))
  const ruin=h.use==='ruin'
  const door=ruin?0:threshold(h,style)
  const front=ruin?centre:sample(door,b+.19)
  const bottom=Math.max(high-(ruin?1.08:1.36),front-.075,centre-.84)
  const top=Math.min(low+2.84,front+.67,centre+.86)
  if(!(bottom<=top))return
  const y=Math.max(bottom,Math.min(top,.3*centre+.7*front+.055))
  const landing=ruin?0:Math.max(0,y-front)
  return {...h,y,landing}
}
