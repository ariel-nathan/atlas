import {mix,smooth} from '../math.ts'
import type {MeshBuilder} from '../mesh.ts'
import type {Period} from './period.ts'
import type {Ground,Point} from './types.ts'
import {center,inside,edgeDistance} from './registration.ts'
import {horizontalFace} from './architecture.ts'

export interface Basin {
  name:string
  points:Point[]
  west:number
  north:number
  east:number
  south:number
  margin:number
  y:number
  masonry:boolean
}

/** An author's water polygon fixes the shoreline. Elevation and fill are
 * illustrative. Lock each pool to a single plane so water cannot creep up a
 * hillside, even if a ridge in the contemporary DSM cuts across the site. */
export function basins(p:Period,base:Ground){
  const ponds:Basin[]=p.zones.filter(z=>z.use==='water').map(({name,points})=>{
    const [x,z]=center(points)
    const xx=points.map(q=>q[0]),zz=points.map(q=>q[1])
    const west=Math.min(...xx),east=Math.max(...xx),north=Math.min(...zz),south=Math.max(...zz)
    // A diagonal cell is the furthest vertex from a boundary sample.
    const radius=Math.max(east,south,-west,-north)
    const margin=radius<312?3.6:radius<784?7.2:radius<1570?14.2:radius<3780?28.5:57
    const ys=points.map(([a,b])=>base(a,b)).sort((a,b)=>a-b)
    const y=Math.min(base(x,z),ys[Math.floor(ys.length*.5)])
    return {name,points,west,north,east,south,y,margin,masonry:!name.toLowerCase().includes('catchment')}
  })
  const ground:Ground=ponds.length?(x,z)=>{
    let best=0,level=0
    for(const q of ponds){
      const span=q.margin+18
      if(x<q.west-span||x>q.east+span||z<q.north-span||z>q.south+span)continue
      if(inside(x,z,q.points))return q.y
      const d=edgeDistance(x,z,q.points)
      if(d<=q.margin)return q.y
      const weight=1-smooth(q.margin,span,d)
      if(weight>best){best=weight;level=q.y}
    }
    const h=base(x,z)
    return best?mix(h,level,best):h
  }:base
  return {ponds,ground}
}

/** A slender lip gives the pool edge a visible profile against paving.
 * It is an illustration, with no attempt to infer submerged structure. */
export function water(mesh:MeshBuilder,q:Basin,lip=q.masonry){
  const previous=mesh.material
  mesh.material=15
  horizontalFace(mesh,q.points,q.y+.071,q.masonry?0x395d57:0x55634f)
  if(lip){
    mesh.material=14
    for(let i=0,j=q.points.length-1;i<q.points.length;j=i++){
      const [x,z]=q.points[j],[a,b]=q.points[i]
      const w=Math.hypot(a-x,b-z)
      if(w<.001)continue
      mesh.push(.5*(a+x),q.y,.5*(b+z),Math.atan2(z-b,a-x))
      mesh.box(0,.093,0,w+.31,.534,.53,0xa99980)
      mesh.box(0,.416,0,w+.4,.132,.65,0xd4c19e)
      mesh.pop()
    }
  }
  mesh.material=previous
}
