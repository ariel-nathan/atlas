import type {MeshBuilder, V3} from '../mesh.ts'
import type {Ground, Point, Road} from './types.ts'

type Detail = 0 | 1
// n points to the right of travel. At a join it is the common offset
// vector, scaled so that its projection onto either normal is still one.
interface Section {x:number; z:number; nx:number; nz:number}
interface Run {a:Section; b:Section; length:number; start:number}
interface Band {end:number; color:number; dash?:boolean}
const lift = .08
const lime = 0xc5b8a0, sand = 0xb7a48a, asphalt = 0x777677
const paint = 0xe7e3d6, yellow = 0xd8af50
const stone = [0xcbb89b,0xc5b49c,0xcdbc9f,0xbfaf97,0xc6b59e,0xd1bfa4]

function sample(g:Ground, p:Section, offset:number):V3 {
  const x=p.x+p.nx*offset, z=p.z+p.nz*offset
  return [x,g(x,z)+lift,z]
}

function along({a,b}:Run,t:number):Section {
  if(t===0)return a
  if(t===1)return b
  return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,
    nx:a.nx+(b.nx-a.nx)*t,nz:a.nz+(b.nz-a.nz)*t}
}

// Bound the longest edge as well as the centreline on a bend.
function extent({a,b}:Run,r:number){
  const x=b.x-a.x,z=b.z-a.z, u=(b.nx-a.nx)*r,v=(b.nz-a.nz)*r
  return Math.max(Math.hypot(x+u,z+v),Math.hypot(x-u,z-v))
}

// Cut the original segment before tessellating, including when a gate
// straddles several map nodes or overlaps another cut.
function wallSpans(x:number,z:number,dx:number,dz:number,length:number,openings:Point[]){
  const cuts:Point[]=[]
  for(const [gx,gz] of openings){
    const u=gx-x,v=gz-z, along=u*dx+v*dz
    if(Math.abs(u*dz-v*dx)<8 && along+8>0 && along-8<length)
      cuts.push([along-8,along+8])
  }
  cuts.sort((a,b)=>a[0]-b[0])
  let start=0
  const spans:Point[]=[]
  for(const [a,b] of cuts){
    if(a>start)spans.push([start,a])
    start=Math.max(start,b)
  }
  if(start<length)spans.push([start,length])
  return spans
}

function runs(road:Road,openings:Point[]){
  const pieces:Run[]=[], points=road.points, r=road.width/2
  let start=0, [x,z]=points[0]
  for(let i=1;i<points.length;i++){
    const [x1,z1]=points[i], length=Math.hypot(x1-x,z1-z)
    if(length<.02)continue
    const dx=(x1-x)/length,dz=(z1-z)/length
    const at=(s:number)=>({x:s===length?x1:x+dx*s,z:s===length?z1:z+dz*s,nx:-dz,nz:dx})
    if(road.kind==='city_wall'){
      for(const [lo,hi] of wallSpans(x,z,dx,dz,length,openings)){
        if(hi-lo>=.02)pieces.push({a:at(lo),b:at(hi),length:hi-lo,start:start+lo})
      }
    }else pieces.push({a:at(0),b:at(length),length,start})
    start+=length
    x=x1; z=z1
  }
  for(let i=0;i<pieces.length;i++){
    const prev=pieces[(i+pieces.length-1)%pieces.length], next=pieces[i]
    const a=prev.b,b=next.a
    if(a.x!==b.x||a.z!==b.z)continue
    const divisor=1+a.nx*b.nx+a.nz*b.nz
    // Very sharp or closely spaced bends get separate rounded ends.
    // A long mitre there would fold the inside edge back on itself.
    if(divisor<.55)continue
    const shift=Math.abs(a.nx*b.nz-a.nz*b.nx)*r/divisor
    if(shift>.48*Math.min(prev.length,next.length))continue
    prev.b=next.a={x:a.x,z:a.z,nx:(a.nx+b.nx)/divisor,nz:(a.nz+b.nz)/divisor}
  }
  return pieces
}

function bands(road:Road,detail:Detail,scale:number){
  const {kind,width,oneway}=road, r=width/2
  const walk=kind==='footway'||kind==='pedestrian'||kind==='living_street'||kind==='steps'
  const earth=kind==='track'||kind==='path'||kind==='bridleway'
  const base=walk?lime:earth?sand:kind==='cycleway'?0x86817b:kind==='service'?0x83807b:asphalt
  const strips:Band[]=[]
  let edge=-r
  function fill(end:number,color:number,dash=false){
    const n=Math.ceil((end-edge)*scale/(detail?2.5:20))
    const from=edge
    for(let i=1;i<=n;i++)strips.push({end:i===n?end:from+(end-from)*i/n,color,dash})
    edge=end
  }
  if(!detail||earth)fill(r,base)
  else if(walk){
    if(width>=2.2&&kind!=='steps'){
      fill(.19-r,0xb3a58e)
      fill(r-.19,base)
      fill(r,0xb3a58e)
    }else fill(r,base)
  }else{
    const route=kind.endsWith('_link')?kind.slice(0,-5):kind
    const fast=route==='motorway'||route==='trunk'
    const major=fast||route==='primary'||route==='secondary'||route==='tertiary'
    // Lane count and the presence of kerbs are illustrative in this schema.
    const lanes=major&&width>=5.8?Math.min(4,Math.max(2,Math.round(width/3.35))):1
    const border=width>=3&&kind!=='service'
    const kerb=0xb0a99c
    if(border)fill(.1-r,fast&&!oneway?yellow:kerb)
    for(let i=1;i<lanes;i++){
      const centre=width*i/lanes-r
      if(lanes===4&&i===2&&!oneway){
        fill(centre-.15,base)
        fill(centre-.05,paint)
        fill(centre+.05,base)
        fill(centre+.15,paint)
      }else{
        fill(centre-.05,base)
        fill(centre+.05,base,true)
      }
    }
    if(border){
      fill(r-.1,base)
      fill(r,fast?yellow:kerb)
    }else fill(r,base)
  }
  return {strips,base,walk,dashed:strips.some(b=>b.dash)}
}

function cap(m:MeshBuilder,g:Ground,p:Section,dir:number,row:V3[],r:number,strips:Band[],color:number){
  // Shallow round ends close joins between ways the caller emits separately.
  const tip=(offset:number):V3=>{
    const extension=dir*Math.min(2,.65*r)*(1-(offset/r)**2)
    return sample(g,{...p,x:p.x+p.nz*extension,z:p.z-p.nx*extension},offset)
  }
  if(strips.length===1){
    if(dir>0)m.tri(row[0],row[1],tip(0),color)
    else m.tri(row[1],row[0],tip(0),color)
    return
  }
  let left=row[0]
  for(let i=0;i<strips.length;i++){
    const right=i===strips.length-1?row[i+1]:tip(strips[i].end)
    if(dir>0)m.quad(row[i],row[i+1],right,left,color)
    else m.quad(left,right,row[i+1],row[i],color)
    left=right
  }
}

function interpolate(a:V3,b:V3,f:number):V3{
  return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]
}

// A few larger and smaller slabs break up the continuous paving field.
// Interpolate shared edges so that staggered joints cannot open up on a hill.
function flags(m:MeshBuilder,a:V3,b:V3,c:V3,d:V3,seed:number){
  const color=stone[seed%stone.length]
  const u=interpolate(a,d,.018), v=interpolate(b,c,.018)
  m.quad(a,b,v,u,0xa99c88)
  if((seed&3)===0){
    const f=.38+(seed%23)*.01
    const p=interpolate(u,v,f),q=interpolate(d,c,f)
    m.quad(u,p,q,d,color).quad(p,v,c,q,stone[(seed+3)%stone.length])
  }else m.quad(u,v,c,d,color)
}

function tread(m:MeshBuilder,a:V3,b:V3,c:V3,d:V3,color:number,left:boolean,right:boolean){
  // Keep each side level in the direction of travel, retaining the local
  // crossfall. A rising run puts the riser at the start, a falling one at the end.
  const l=Math.max(a[1],d[1]),r=Math.max(b[1],c[1])
  // Sub-millimetre risers can collapse when packed as GPU floats.
  const up=(p:V3,y:number):V3=>y-p[1]<.001?p:[p[0],y,p[2]]
  const u=up(a,l),v=up(b,r),w=up(c,r),q=up(d,l)
  const f=a[1]+b[1]<=c[1]+d[1] ? .085 : .915
  const s=interpolate(u,q,f), t=interpolate(v,w,f)
  m.quad(u,v,t,s,f<.5?0x82786b:color)
  m.quad(s,t,w,q,f<.5?color:0x82786b)
  m.quad(a,b,v,u,0xa69783).quad(q,w,c,d,0xa69783)
  if(left)m.quad(a,u,q,d,0xaa9980)
  if(right)m.quad(b,c,w,v,0xaa9980)
}

function street(m:MeshBuilder,road:Road,g:Ground,detail:Detail,pieces:Run[]){
  let scale=1
  for(const {a} of pieces)scale=Math.max(scale,Math.hypot(a.nx,a.nz))
  const {strips,base,walk,dashed}=bands(road,detail,scale)
  const steps=detail&&road.kind==='steps', r=road.width/2
  const paved=detail&&road.kind==='pedestrian'
  const spacing=!detail?20:steps ? .36 : paved ? .91 : walk?1.65:2.5
  m.material=steps||paved?0:walk?7:2
  let prev:V3[]=[],next:V3[]=[],course=road.id>>>0
  function section(p:Section,row:V3[]){
    row[0]=sample(g,p,-r)
    for(let i=0;i<strips.length;i++)row[i+1]=sample(g,p,strips[i].end)
  }
  for(let k=0;k<pieces.length;k++){
    const e=pieces[k], length=e.length, limit=spacing*length/extent(e,r)
    const first=pieces[(k+pieces.length-1)%pieces.length].b!==e.a
    const last=pieces[(k+1)%pieces.length].a!==e.b
    if(!k||first)section(e.a,prev)
    if(first&&(detail||k>0))cap(m,g,e.a,-1,prev,r,strips,base)
    let s=0
    while(s<length){
      // Keep the paint phase continuous across all vertices of the way.
      const mark=3*Math.floor((s+e.start+2.002)/3)-2-e.start
      const painted=dashed&&s<mark+.998
      let end=dashed?Math.min(length,mark+(painted?1:3)):length
      if(length-end<.002)end=length
      const n=Math.ceil((end-s)/limit)
      for(let j=1;j<=n;j++){
        const t=j===n?end:s+(end-s)*j/n
        section(along(e,t/length),next)
        course=(Math.imul(course,1664525)+1013904223)>>>0
        for(let i=0;i<strips.length;i++){
          const {color,dash}=strips[i]
          const a=prev[i],b=prev[i+1],c=next[i+1],d=next[i]
          if(steps)tread(m,a,b,c,d,stone[(course>>>16)%stone.length],!i,i===strips.length-1)
          else if(paved&&color===base)flags(m,a,b,c,d,(course>>>9)+5*i)
          else m.quad(a,b,c,d,dash&&painted?paint:color)
        }
        const swap=prev; prev=next; next=swap
      }
      s=end
    }
    if(last&&(detail||k<pieces.length-1))cap(m,g,e.b,1,prev,r,strips,base)
  }
}

function wall(m:MeshBuilder,road:Road,g:Ground,detail:Detail,pieces:Run[]){
  // The tangent origin lies inside the Old City. Use the whole way to
  // choose the outer face so that a notch cannot reverse the parapet.
  let facing=0
  for(const {a,b} of pieces)facing+=b.z*a.x-b.x*a.z
  const outer=facing>0?-1:1
  const r=road.width/2, rail=Math.min(.62,r), deck=10.2, coping=11.07
  const left=outer<0?-r:r-rail, right=outer<0?rail-r:r
  m.material=14
  for(let k=0;k<pieces.length;k++){
    const run=pieces[k], prev=pieces[(k+pieces.length-1)%pieces.length].b
    const next=pieces[(k+1)%pieces.length].a
    const n=detail?Math.max(Math.round(run.length/1.92),Math.ceil(extent(run,r)/2.5)):Math.ceil(extent(run,r)/20)
    let a=run.a, ya=g(a.x,a.z)+lift
    if(prev!==a&&prev.x===a.x&&prev.z===a.z){
      // Round off only the unmitred, very tight changes of direction.
      m.cylinder(a.x,ya+4.5,a.z,r,r,11.4,10,0xbead94)
    }
    for(let i=0;i<n;i++){
      const b=along(run,(i+1)/n), yb=g(b.x,b.z)+lift
      const first=!i&&a!==prev,last=i===n-1&&b!==next
      function v(t:number,offset:number,h:number):V3{
        const x=a.x+a.nx*offset,z=a.z+a.nz*offset
        return [x+(b.x+b.nx*offset-x)*t,ya+(yb-ya)*t+h,z+(b.z+b.nz*offset-z)*t]
      }
      // A course has no buried underside. Close the exposed ends at a
      // gate, the end of a way, and the returns of each separate merlon.
      function course(l:number,u:number,low:number,high:number,color:number,top=0,s=0,t=1){
        const al=v(s,l,low),au=v(s,u,low),bl=v(t,l,low),bu=v(t,u,low)
        const cl=v(s,l,high),cu=v(s,u,high),dl=v(t,l,high),du=v(t,u,high)
        m.quad(al,cl,dl,bl,color).quad(au,bu,du,cu,color)
        if(top)m.quad(cl,cu,du,dl,top)
        if(first||s>0)m.quad(al,au,cu,cl,color)
        if(last||t<1)m.quad(bl,dl,du,bu,color)
      }
      if(!detail)course(-r,r,-1.4,coping,0xc4b399,0xd0c0a5)
      else{
        course(-r,r,-1.4,1.52,0xb6a489)
        course(-r,r,1.52,9.8,0xc6b499)
        course(-r,r,9.8,9.95,0xb19f85)
        course(-r,r,9.95,deck,0xcdbb9e,0xc3b296)
        course(left,right,deck,coping,0xc8b79a,0xd6c6aa)
        if(run.length/n>.85){
          const color=stone[Math.abs(road.id+Math.round(run.start)+i*5)%stone.length]
          course(left,right,coping,coping+.79,color,0,.19,.81)
          course(left,right,coping+.79,coping+.91,0xd1c0a6,0xd8c7ac,.19,.81)
        }
      }
      a=b; ya=yb
    }
  }
}

/** Draw one public way in tangent metres, preserving the caller's material.
 * Detail 0 is the distant silhouette. Detail 1 includes the walking surface,
 * painted lanes, articulated stairs and the Old City wall's stone skyline. */
export function emitRoad(m:MeshBuilder,road:Road,ground:Ground,detail:Detail,openings:Point[]):void{
  if(road.points.length<2||!Number.isFinite(road.width)||road.width<=0)return
  for(const [x,z] of road.points)if(!Number.isFinite(x)||!Number.isFinite(z))return
  const pieces=runs(road,openings), material=m.material
  try{
    if(road.kind==='city_wall')wall(m,road,ground,detail,pieces)
    else street(m,road,ground,detail,pieces)
  }finally{m.material=material}
}
