import type {MeshBuilder as Mesh,V3} from '../../../mesh.ts'
import type {Point} from '../../types.ts'
import {block,pi,stone} from './stonework.ts'

/** Walks, seats and battered edges. Points are local east, south in metres. */
export function edge(m:Mesh,[x,z]:Point,[u,v]:Point,w:number,foot:number,top:number,c=stone){
  m.push((x+u)*.5,0,(z+v)*.5,Math.atan2(z-v,u-x))
  block(m,0,foot,0,Math.hypot(u-x,v-z),top-foot,w,c)
  m.pop()
}

/** Clockwise convex outline in plan. Keep the upper surface independent
 * of the shading of the vertical, often rougher, retaining wall. */
export function terrace(m:Mesh,points:Point[],low:number,high:number,cap:number,wall=stone,smoothTop=false){
  const n=points.length,x=points.reduce((s,p)=>s+p[0],0)/n,z=points.reduce((s,p)=>s+p[1],0)/n
  for(let i=0;i<n;i++){
    const [a,b]=points[i],[c,d]=points[(i+1)%n]
    m.quad([a,low,b],[a,high,b],[c,high,d],[c,low,d],wall)
    const previous=m.material
    if(smoothTop)m.material=0
    m.tri([a,high,b],[x,high,z],[c,high,d],cap)
    m.material=previous
  }
}

/** Narrow spires and broad, uneven olive crowns. Illustrative planting
 * deliberately grouped in beds and clear of paving and building faces. */
export function tree(m:Mesh,x:number,y:number,z:number,h:number,r:number){
  const old=m.material
  m.material=0
  const narrow=r<h*.21
  const n=narrow?6:8
  const phase=x*.37+z*.16
  const side=narrow?0x465742:0x798056
  const light=narrow?0x5a6847:0x929458
  const trunk=narrow?.21:.43
  m.cylinder(x,y+h*trunk*.5,z,.122,.213,h*trunk,5,0x675142)
  function node(i:number,t:number,scale:number):V3{
    const a=phase+i*2*pi/n,rr=r*scale*(.96+.12*Math.cos(a*3))
    return [x+Math.sin(a)*rr,y+h*(t+.048*Math.cos(a*2)),z+Math.cos(a)*rr*.89]
  }
  for(let i=0;i<n;i++){
    const a=node(i,trunk+.04,1),b=node(i+1,trunk+.04,1)
    const c=node(i+1,.76,narrow?.71:.9),d=node(i,.76,narrow?.71:.9)
    m.tri([x,y+h*(trunk-.15),z],b,a,0x3e4e39)
    m.quad(a,b,c,d,side)
    m.tri(d,c,[x+.18*r,y+h,z],light)
  }
  m.material=old
}
