import {clamp,smooth} from '../math.ts'
import type {Point} from '../layout.ts'
import {amasse,outerWater,linePoint,castle,inside,stoneCrossing,timberCrossing} from './plan.ts'
import type {AmboiseLayout} from './layout.ts'

// A metric surface mask. Intersections are unions, so no intersecting road
// polygons, overdraw, floating cobblestones or z-fighting on the riverbanks.
export const maskSize=2048
export const maskWidth=1536
export function streetMask(layout:AmboiseLayout){
  const n=maskSize,r=n/maskWidth
  const data=new Uint8Array(n*n*4)
  type Paint=(x:number,z:number)=>number
  function brush(x:number,z:number,rx:number,rz:number,ch:number,paint:Paint){
    const left=clamp(Math.floor(n*.5+(x-rx)*r),0,n),right=clamp(Math.ceil(n*.5+(x+rx)*r),0,n)
    const top=clamp(Math.floor(n*.5+(z-rz)*r),0,n),bottom=clamp(Math.ceil(n*.5+(z+rz)*r),0,n)
    for(let j=top;j<bottom;j++)for(let i=left;i<right;i++){
      const idx=(j*n+i)*4+ch
      const sample=paint((i+.5-n*.5)/r,(j+.5-n*.5)/r)
      data[idx]=Math.max(data[idx],Math.round(clamp(sample)*255))
    }
  }
  function path(line:Point[],width:number,ch:number,value=1){
    for(let j=1;j<line.length;j++){
      const a=line[j-1],b=line[j],w=width*.5
      brush((a[0]+b[0])*.5,(a[1]+b[1])*.5,Math.abs(a[0]-b[0])*.5+w+2,Math.abs(a[1]-b[1])*.5+w+2,ch,
        (x,z)=>value*(1-smooth(w-.5,w+.8,Math.sqrt(linePoint(x,z,a,b).d))))
    }
  }
  function area(x:number,z:number,w:number,d:number,yaw:number,ch:number,fade:number,value:number){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    brush(x,z,(w+d)*.5+fade,(w+d)*.5+fade,ch,(u,v)=>{
      const dx=u-x,dz=v-z
      const edge=Math.max(Math.abs(dx*c-dz*s)-w*.5,Math.abs(dx*s+dz*c)-d*.5)
      return value*(1-smooth(-.27,fade,edge))
    })
  }
  for(const {points,width,bridge} of layout.streets){
    if(bridge)continue
    path(points,width,0)
    path(points,width+3.4,1,.3)
  }
  for(const p of layout.plots){
    area(p.x,p.z,p.w+1,p.d+1,p.yaw,1,4,.96)
    area(p.x,p.z,p.w,p.d,p.yaw,3,2.4,.8)
  }
  for(const {x,z,w,d,yaw} of layout.fields)area(x,z,w,d,yaw,1,1.1,.46)
  path(amasse,5.1,2)
  path(outerWater,4,2)
  area(51,-34,63,14,-.14,0,1.9,.95)
  area(132,-29,118,11,-.156,0,2.2,.86)
  area(110,-157,64,19,.5,1,4,.87)
  area(164,-141,45,15,.55,1,2,.95)
  brush(212,-90,165,106,1,(x,z)=>inside(x,z,castle)?.87:0)
  for(const b of [stoneCrossing,timberCrossing])for(const p of b)area(...p,7,8,.44,0,2,1)
  return data
}
