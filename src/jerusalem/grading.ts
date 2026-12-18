import {mix,smooth} from '../math.ts'
import {lowerValley,poolSupport,poolApproach} from './siloam.ts'
import {earlyKidron} from './kidron.ts'
import {inside,edgeDistance,mark,type Anchor} from './registration.ts'
import {locateAnchors,type Siting} from './anchor-index.ts'
import type {Period} from './period.ts'
import {ORIGIN,type Ground,type Point} from './types.ts'

function bounds(poly:Point[],margin:number){
  let west=Infinity,north=Infinity,east=-Infinity,south=-Infinity
  for(const [x,z] of poly){
    west=Math.min(west,x-margin);east=Math.max(east,x+margin)
    north=Math.min(north,z-margin);south=Math.max(south,z+margin)
  }
  return {west,east,north,south}
}

/** A platform belongs to its date. No present-day terraces are inherited.
 * The source DEM is never edited. Use exact level floors inside a pad and
 * blend the taper with close neighbours to avoid a jump at the bisector. */
export function gradePeriod(p:Period,source:Ground,known?:Siting[]){
  const valley=lowerValley(p.year<=30?earlyKidron(source):source,p.year)
  const raw=p.grade?p.grade(valley):valley
  const pads=(p.pads??[]).map(({outline,altitude})=>({
    ...bounds(outline,12),outline,y:poolSupport(p.year,outline,altitude)-ORIGIN.height
  }))
  const districts=[{...p,id:'date-'+p.id,observations:[]}]
  const sites=known?locateAnchors(districts,known):mark(districts,raw)
  const lookup=new Map<number,{pads:typeof pads,buildings:Anchor[]}>()
  function cell(i:number,j:number){
    const k=i+j*512
    let q=lookup.get(k)
    if(!q){q={pads:[],buildings:[]};lookup.set(k,q)}
    return q
  }
  const grid=(x:number)=>Math.floor(x/128)
  for(const b of pads){
    for(let j=grid(b.north);j<=grid(b.south);j++){
      for(let i=grid(b.west);i<=grid(b.east);i++)cell(i,j).pads.push(b)
    }
  }
  for(const s of sites){
    const r=s.reach+24
    for(let j=grid(s.z-r);j<=grid(s.z+r);j++){
      for(let i=grid(s.x-r);i<=grid(s.x+r);i++)cell(i,j).buildings.push(s)
    }
    const own=pads.find(q=>inside(s.x,s.z,q.outline)||edgeDistance(s.x,s.z,q.outline)<.02)
    if(own)s.y=own.y
  }
  // Until the widening of the plaza, the lower lane met the vertical
  // masonry of the western court. Keep the 5 m grid's diagonal completely
  // under that masonry. Interpolation here used to push triangles through
  // the stonework and across the four metre wide pavement.
  const lane=pads.find(q=>q.y < -15 && inside(303,28,q.outline))
  const level:Ground=(x,z)=>{
    const targets=lookup.get(grid(x)+512*grid(z))
    if(!targets)return raw(x,z)
    if(lane&&x>280&&x<359&&z>lane.north&&z<lane.south){
      const boundary=(p.year===1945||p.year===1935?316.45+.181*z:321+.155*z)
      if(x>boundary-24&&x<boundary+7.2&&z>lane.north+12&&z<lane.south-12)return lane.y
    }
    let weighted=0,weight=0,taper=0
    for(const pad of targets.pads){
      const {north,south,west,east,outline,y}=pad
      if(x<west||x>east||z<north||z>south)continue
      if(inside(x,z,outline))return y
      const d=edgeDistance(x,z,outline)
      if(d<1e-5)return y
      if(d>=12)continue
      const strength=1-smooth(.1,12,d)
      const w=strength/(d*d)
      weighted+=y*w;weight+=w
      taper=Math.max(taper,strength)
    }
    let base=raw(x,z),best=0,height=base
    for(const s of targets.buildings){
      const dx=x-s.x,dz=z-s.z
      if(Math.abs(dx)>s.reach+24||Math.abs(dz)>s.reach+24)continue
      let distance=Math.hypot(dx,dz)-s.clear
      if(distance>0&&s.hull.length>2){
        if(inside(x,z,s.hull))distance=0
        else distance=Math.min(distance,edgeDistance(x,z,s.hull))
      }
      const w=1-smooth(1,Math.min(23,9+s.clear*.39),distance)
      if(w>best){height=s.y+(s.footing?.(dx,dz)??0);best=w}
    }
    base=mix(base,height,best)
    return weight>0?mix(base,weighted/weight,taper):base
  }
  return {sites,level:poolApproach(p.year,level,sites)}
}
