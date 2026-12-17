import {VERTEX_STRIDE, type MeshBuilder, type V3} from '../../mesh.ts'
import type {District, Landmark, Point} from '../types.ts'

// ATLAS-0034 · see docs/research/jerusalem-library.md for the control network.
// East, up and south in metres, centred on the large glazed field.
const nw:Point=[-66.13,-28.63], sw:Point=[20.84,71.01]
const se:Point=[55.61,70.69], ne:Point=[18,-37.58]
const pi=Math.PI, sin=Math.sin, cos=Math.cos, hypot=Math.hypot
const crop=(x:number)=>Math.max(0,Math.min(1,x))
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const yaw=Math.atan2(nw[1]-sw[1],sw[0]-nw[0])
const ux=cos(yaw), uz=-sin(yaw)
const lower=-2.7, upper=3.2, soffit=6.45
const ink=0x202e33, bronze=0x685443, oak=0xb0855a, sand=0xcdb997
const gold=[0xe3d6bd,0xe3d6bf,0xdecfb4,0xe5d9c2,0xe0d2b9,0xe7dac2,0xdfd0b9]
const limestone=[0xd1bb98,0xc9b392,0xcfbb9e,0xd5c1a1,0xceba9e]
const pick=(colors:number[],i:number)=>colors[Math.abs(i)%colors.length]
const variation=(i:number)=>Math.abs(Math.imul(i^i>>>16,0x45d9f3b))

// Local u follows the long Ruppin chord. v runs uphill towards Kaplan.
// At the far south end the ground falls back to the paved apron.
function fromRoad(u:number,v:number):Point {
  return [nw[0]+ux*u+uz*v,nw[1]+uz*u-ux*v]
}
function footing(x:number,z:number) {
  const v=x*uz-z*ux,u=x*ux+z*uz
  // Allow for the 20 m terrain triangles here. Put the grade change under
  // the opaque plinth and leave both long approaches clear of the slope.
  const sunken=crop((u-42)/12)*crop((24-v)/14)
  const cross=Math.min(v-19*sunken,43-z)
  return Math.min(upper,Math.max(lower,.42*(cross-8)))
}

// Place the plant roots on the triangles that support the park. The atlas
// uses 20 m cells here. Their diagonals run southwest to northeast.
function gardenLevel(x:number,z:number) {
  const i=Math.floor((x-2635.56128)/20)*20+2635.56128
  const j=Math.floor((z+22.42998)/20)*20-22.42998
  const tx=(x-i)/20,tz=(z-j)/20
  const a=footing(i,j),b=footing(i+20,j),c=footing(i,j+20),d=footing(i+20,j+20)
  return tx+tz<1 ? a+(b-a)*tx+(c-a)*tz : d+(c-d)*(1-tx)+(b-d)*(1-tz)
}

type Edge = {
  a:Point, b:Point, count:number, inset:number, from:number, to:number, dip:number
}
// Counterclockwise viewed from above. Heights here start at the soffit.
// The rounded sides pull back inside their chords. The south end is straight.
const edges:Edge[]=[
  {a:nw,b:sw,count:53,inset:5.85,from:23.6,to:13.7,dip:10.55},
  {a:sw,b:se,count:14,inset:0,from:13.7,to:14.1,dip:.55},
  {a:se,b:ne,count:46,inset:5.3,from:14.1,to:23.9,dip:8.6},
  {a:ne,b:nw,count:34,inset:1.96,from:23.9,to:23.6,dip:3.65}
]
function profile(e:Edge,t:number):V3 {
  const dx=e.b[0]-e.a[0], dz=e.b[1]-e.a[1]
  const curve=4*t*(1-t), k=e.inset*curve/hypot(dx,dz)
  return [e.a[0]+dx*t+dz*k,mix(e.from,e.to,t)-e.dip*curve,e.a[1]+dz*t-dx*k]
}

function face(m:MeshBuilder,l:number,r:number,b:number,t:number,z:number,c:number) {
  m.quad([l,b,z],[r,b,z],[r,t,z],[l,t,z],c)
}
// A single indexed relief per vertical panel. Sharing the points around
// each curve makes the cuts smooth at close range and keeps the wall light.
class Relief {
  vertices:number[]=[]
  indices:number[]=[]
  block(x:number,y:number,w:number,h:number,seed:number,open:boolean) {
    const v=this.vertices, idx=this.indices, first=v.length/VERTEX_STRIDE
    const mask=open ? [7,13,14,15,11,10,5][seed%7] : [1,2,4,8,5,10,3,12][seed%8]
    const gap=open ? .013 : .006, r=Math.min(w,h)*(open ? .465 : .31+.03*(seed%5))
    const seg=open?3:2, stride=open?3:1
    const color=pick(gold,seed), red=(color>>16)/255,green=((color>>8)&255)/255,blue=(color&255)/255
    for(let k=0;k<4;k++){
      const px=x+(k===1||k===2?w-gap:gap), py=y+(k>1?h-gap:gap)
      const round=mask&(1<<k), sx=k===1||k===2?-1:1, sy=k>1?-1:1
      for(let j=0;j<=(round?seg:0);j++){
        const a=(k+2+(round?j/seg:.5))*pi/2
        const nx=cos(a), ny=sin(a)
        const u=round?px+r*(sx+nx):px, t=round?py+r*(sy+ny):py
        const i=v.length/VERTEX_STRIDE
        v.push(u,t,0,0,0,1,red,green,blue,0)
        if(i>first+stride)idx.push(first,i-stride,i)
        if(open){
          v.push(u,t,0,nx,ny,0,.73,.64,.51,0, u,t,-.32,nx,ny,0,.48,.4,.33,0)
          if(i!==first)idx.push(i-2,i-1,i+2, i-2,i+2,i+1)
        }
      }
    }
    if(open){
      const last=v.length/VERTEX_STRIDE-2
      idx.push(last,last+1,first+2, last,first+2,first+1)
    }
  }
  emit(m:MeshBuilder) {
    m.append({vertices:new Float32Array(this.vertices),indices:new Uint32Array(this.indices)})
  }
}

// The north screen has two high ribbons. The perforations wrap low around
// the south end, where the descending sweep of stone starts to rise again.
function punched(side:number,t:number,row:number) {
  if(side===3)return t>.18&&t<.78&&((row>=10&&row<=12)||(row>=15&&row<=17))
  if(row<2||row>4)return false
  if(side===0)return t>.645
  if(side===1)return true
  return t<.435||t>.765
}

function facade(m:MeshBuilder,a:V3,b:V3,side:number,index:number) {
  const dx=b[0]-a[0],dz=b[2]-a[2],w=hypot(dx,dz)
  m.push(a[0],0,a[2],Math.atan2(-dz,dx))
  // A slight setback for the matrix, and a much deeper shadow behind glass.
  const t=(index+.5)/edges[side].count
  const relief=new Relief()
  let y=0, start=0
  for(let row=0;;row++){
    const h=row%7>=5 ? .6 : .9
    if(y+h>Math.min(a[1],b[1])-.08)break
    const open=punched(side,t,row)
    const s=variation(1+index*31+row*773+side*101)
    // Break the punch band at its head and sill. Cut off side light at jambs.
    if(open){
      if(start<y)face(m,-.006,w+.006,start,y,-.028,0xcebea2)
      face(m,-.006,w+.006,y,y+h,-.315,pick([0x272323,0x302d28,0x262725],s))
      start=y+h
      if(!punched(side,t,row-1))m.quad([0,y,0],[w,y,0],[w,y,-.32],[0,y,-.32],sand)
      if(!punched(side,t,row+1))m.quad([w,y+h,0],[0,y+h,0],[0,y+h,-.32],[w,y+h,-.32],0x8e7b61)
      for(const x of [0,w])if(index===0||index===edges[side].count-1||
        !punched(side,t+(x===0?-1:1)/edges[side].count,row)){
        const l=x===0?y:y+h,r=x===0?y+h:y
        m.quad([x,l,0],[x,l,-.32],[x,r,-.32],[x,r,0],sand)
      }
    }
    const cuts=s%5===0?[0,.37,.625,1]:s%5===1?[0,.26,.64,1]:s%2?[0,.6,1]:[0,.4,1]
    for(let i=1;i<cuts.length;i++){
      const l=cuts[i-1]*w, width=cuts[i]*w-l
      relief.block(l,y,width,h,variation(s+i*593),open)
    }
    y+=h
  }
  if(start<y)face(m,-.006,w+.006,start,y,-.028,0xcebea2)
  relief.emit(m)
  m.quad([0,y,0],[w,y,0],[w,b[1],0],[0,a[1],0],pick(gold,variation(index+61)))
  face(m,0,w,0,.095,.012,0xd1c2a7)
  m.pop()
}

// A concave pane field sits below a rim of cut stone. The rim height
// changes around the disk. The outer roof meets the four exact wall curves.
const radius=23.25
function glassY(x:number,z:number) {
  return 8.55+.075*x-.158*z+.0034*(x*x+z*z)
}
function roofPoint(p:V3,t:number):V3 {
  const r=hypot(p[0],p[2]),x=p[0]/r,z=p[2]/r
  const start=glassY(x*radius,z*radius)+.22
  // Directional curvature of a quadratic fitted to the four edge sweeps
  // and the glazing perimeter, anchored to both exact heights on each ray.
  const k=.00232*x*x-.00184*x*z+.00368*z*z
  const y=mix(start,p[1],t)-k*(r-radius)**2*t*(1-t)
  const d=mix(radius,r,t)
  return [x*d,y,z*d]
}
function diskPoint(p:V3,r:number):V3 {
  const k=r/hypot(p[0],p[2]),x=p[0]*k,z=p[2]*k
  return [x,glassY(x,z)-.095,z]
}
function roofSlice(m:MeshBuilder,a:V3,b:V3) {
  const ra=roofPoint(a,0), rb=roofPoint(b,0)
  m.quad(ra,rb,diskPoint(b,radius-.08),diskPoint(a,radius-.08),0x746451)
  const n=10
  for(let i=0;i<n;i++){
    const l=i/n,r=(i+1)/n
    m.quad(roofPoint(a,l),roofPoint(a,r),roofPoint(b,r),roofPoint(b,l),
      i===0?0xe6dac2:0xe4d7bf)
  }
  // The substrate shows in the joints of the photovoltaic panels above it.
  for(let i=0;i<4;i++){
    const l=(radius-.08)*i/4,r=(radius-.08)*(i+1)/4
    m.quad(diskPoint(a,l),diskPoint(a,r),diskPoint(b,r),diskPoint(b,l),0x111f29)
  }
  m.tri([0,0,0],[b[0],0,b[2]],[a[0],0,a[2]],0xb9a484)
}

function pane(u:number,v:number):V3 {
  const x=ux*u+uz*v,z=uz*u-ux*v
  return [x,glassY(x,z),z]
}

function glazing(m:MeshBuilder) {
  // Long rectangular cells span the centre. Shorten the edge panes to the
  // clear radius so they cannot cross the lifting stone lip.
  const rv=radius-.28
  const extent=(v:number)=>Math.sqrt(Math.max(0,rv*rv-v*v))
  for(let j=-17;j<17;j++){
    const v=j*1.35+.03,w=(j+1)*1.35-.03
    for(let i=-13;i<13;i++){
      const u=i*1.8+.03,x=(i+1)*1.8-.03
      if(Math.max(Math.abs(u),Math.abs(x))-1.74>Math.max(extent(v),extent(w)))continue
      const limit=(a:number,b:number)=>Math.max(-extent(b),Math.min(a,extent(b)))
      const seed=variation((i+13)*73+(j+17)*127)
      const d=hypot(u+.87,v+.645)
      const tint=d<11.8 ? pick([0x273e49,0x29404b,0x283e48,0x283c46],seed)
        :seed%9===0 ? 0x293b46 : pick([0x182c36,0x1b2e39,0x1c2f39,0x1b2b36],seed)
      m.quad(pane(limit(u,v),v),pane(limit(x,v),v),pane(limit(x,w),w),pane(limit(u,w),w),tint)
    }
  }
}

// The little oval seen in oblique views is a second circular light at the
// shallow southern lip. Sample the same surface to keep its curb attached.
function smallLight(m:MeshBuilder,outline:V3[]) {
  function surface(x:number,z:number) {
    for(let i=0;i<outline.length;i++){
      const a=outline[i],b=outline[(i+1)%outline.length]
      const da=x*a[2]-z*a[0], db=x*b[2]-z*b[0]
      if(da<0||db>0)continue
      const f=da/(da-db)
      const end:V3=[mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)]
      const t=(hypot(x,z)-radius)/(hypot(end[0],end[2])-radius)
      return roofPoint(end,t)[1]
    }
    return 0
  }
  function point(i:number,r:number,dy:number):V3 {
    const a=i*pi/16,x=34+sin(a)*r,z=62+cos(a)*r
    return [x,surface(x,z)+dy,z]
  }
  const center=point(0,0,.24)
  for(let i=0;i<32;i++){
    const a=point(i,3.65,.44),b=point(i+1,3.65,.44)
    const c=point(i,3.15,.34),d=point(i+1,3.15,.34)
    m.quad(a,point(i,3.65,-.19),point(i+1,3.65,-.19),b,sand)
    m.quad(c,a,b,d,0xeadfc8)
    m.tri(center,c,d,0x394548)
  }
}

function shell(m:MeshBuilder) {
  m.push(0,soffit,0)
  const outline:V3[]=[]
  for(let i=0;i<edges.length;i++){
    const e=edges[i]
    for(let j=0;j<e.count;j++){
      const a=profile(e,j/e.count),b=profile(e,(j+1)/e.count)
      outline.push(a)
      facade(m,a,b,i,j)
      roofSlice(m,a,b)
    }
  }
  glazing(m)
  smallLight(m,outline)
  m.pop()
}

// Front elevations face local +z. The lower and upper glazing meet a
// bronze rail. Timber fins project beyond the reflected sky and the lintel.
function windowWall(m:MeshBuilder,width:number,bottom:number,top:number,door:boolean) {
  const n=Math.max(2,Math.round(width/2.08)), pitch=width/n
  const rail=bottom+.45*(top-bottom)
  const tints=[0x445353,0x405257,0x46585a,0x3c4e52,0x495858]
  const lights=[0x625847,0x544d40,0x4e514b,0x50514b,0x565347]
  const start=-width/2
  for(let i=0;i<n;i++){
    const l=start+i*pitch,r=l+pitch,k=variation(i+13*n)
    const high=top-.14*(top-bottom)
    face(m,l,r,bottom,rail,.024,pick(lights,k))
    face(m,l,r,rail,high,.024,pick(tints,k))
    face(m,l,r,high,top,.024,0x273336)
    // Soft reflected highlights are broken at the glass joints.
    if(k%3!==0)m.quad([l,high-.61,.03],[r,high-1.02,.03],[r,high-.79,.03],[l,high-.38,.03],0x4e5f5e)
  }
  for(let i=0;i<=n;i++){
    const x=start+i*pitch
    m.box(x,(bottom+top)/2,.075,.13,top-bottom,.19,bronze)
    face(m,x-.05,x+.05,bottom,top,.172,oak)
  }
  for(const y of [bottom+.12,rail,top-.09])m.box(0,y,.085,width,.145,.15,0x956e48)
  if(door){
    const span=Math.min(4.2,width-.26)
    face(m,-span/2,span/2,bottom,bottom+3.26,.19,0x223235)
    for(const x of [-span/2,0,span/2])m.box(x,bottom+1.63,.23,.085,3.26,.14,bronze)
    for(const x of [-.18,.18])m.box(x,bottom+1.15,.33,.04,.82,.07,0xd4b484)
    m.box(0,bottom+3.26,.25,span,.12,.34,0x997550)
    m.box(0,bottom+.055,.42,span+.35,.11,.86,0xd6c7af)
  }
}

function pier(m:MeshBuilder,x:number,width:number,y:number,h:number,wood:boolean) {
  m.box(x,y+h*.5-.55,.18,width,h+1.1,.54,0xc3b298)
  const w=width*.5
  for(let j=0;j<5;j++){
    face(m,x-w+.01,x+w-.01,y+j*h/5,y+(j+1)*h/5-.025,.46,pick(limestone,j))
  }
  if(wood){
    // Slatted sun screens sit inside the stone returns of the legs.
    const b=y+.18,t=y+h-.35
    face(m,x-.33*width,x+.33*width,b,t,.48,0x826348)
    const n=Math.round(h*4.7)
    for(let i=0;i<n;i++){
      const y=mix(b,t,i/n)
      face(m,x-.33*width,x+.33*width,y,y+.89*(t-b)/n,.51,
        pick([0xb58962,0xb88c60,0xc2966a,0xad825c],variation(i+138)))
    }
    for(const offset of [-.11,.11])face(m,x+offset*width-.018,x+offset*width+.018,b,t,.53,bronze)
    face(m,x-.33*width,x+.33*width,y+h*.45-.038,y+h*.45+.038,.54,bronze)
  }
}

// A solid interior colour behind the two-height glazing gives the exterior
// depth even at very oblique angles. Sides are framed independently.
function vitrine(m:MeshBuilder,w:number,d:number,pierW:number,wood:boolean,door:boolean) {
  const h=soffit-lower
  m.box(0,(soffit+lower)/2-.65,-d/2,w,h+1.3,d,ink)
  for(const s of [-1,1]){
    m.push(0,0,s<0?-d:0,s<0?pi:0)
    for(const i of [-1,1])pier(m,i*(w-pierW)/2,pierW,lower,h,wood&&(s===1||i<0))
    windowWall(m,w-2*pierW,lower,soffit,door&&s===1)
    m.pop()
    m.push(s*w/2,0,-d/2,s*pi/2)
    windowWall(m,d-.06,lower,soffit,false)
    m.pop()
  }
}

// From Kaplan the glass is recessed behind two curved outer shoulders
// and a thin, lower canopy. Carry the arc through the depth of each reveal.
function entrance(m:MeshBuilder) {
  const cap=4.42, depth=6.56
  m.box(-3.25,-1.18,-15.6,9.55,11.46,8.6,0xcfbda2)
  m.push(-3.25,.1,-11.28)
  windowWall(m,9.52,0,4.36,true)
  m.pop()
  m.push(-8.04,.1,-14.82,-pi/2)
  windowWall(m,7,0,4.36,false)
  m.pop()
  m.box(-3.24,-1.5,-9.55,9.62,3.25,8,0xd6c7af)
  m.box(-3.25,4.41,-8.35,9.62,.2,10.48,0xe7d9bd)
  for(const side of [-1,1]){
    const width=side===1?2.42:2.9, r=1.92, end=r+width, height=5.9
    m.push(-side*8.05,0,0)
    m.box(side*width/2,(cap-1.3)/2,-depth/2,width,cap+1.3,depth,0xcfbca0)
    m.box(side*3.28,(cap+height)/2,-depth/2,6.56,height-cap,depth,0xd7c5aa)
    for(let i=0;i<20;i++){
      const y=.3+i*.201
      face(m,Math.min(0,side*width),Math.max(0,side*width),y,y+.015,.012,0xc0ad90)
    }
    for(let i=0;i<7;i++)face(m,Math.min(0,side*6.56),Math.max(0,side*6.56),
      cap+.12+i*.205,cap+.14+i*.205,.012,0xcdba9b)
    const arc=(i:number,z:number):V3=>{
      const a=i*pi/24
      return [side*(end-r*cos(a)),cap-r+r*sin(a),z]
    }
    for(let i=0;i<12;i++){
      const a=arc(i,0), b=arc(i+1,0), c=arc(i+1,-depth), d=arc(i,-depth)
      const front:V3=[side*width,cap,0], rear:V3=[side*width,cap,-depth]
      if(side===1){
        m.tri(front,a,b,0xcfbca0)
        m.tri(rear,c,d,0xc4b093)
        m.quad(a,d,c,b,0xb9a383)
      }else{
        m.tri(front,b,a,0xcfbca0)
        m.tri(rear,d,c,0xc4b093)
        m.quad(a,b,c,d,0xb9a383)
      }
    }
    // Recessed pale returns under the canopy.
    const offset=(6.56+width)/2
    m.box(side*offset,(cap-.72)/2,-depth+.64,6.56-width,cap+.72,1.29,0xbdac91)
    m.pop()
  }
}

function plinth(m:MeshBuilder) {
  m.push(nw[0],0,nw[1],yaw)
  for(const [left,right,v,d] of [[18.8,43.1,9.2,12.6],[44.8,82.8,8.6,37.1],[92.2,125.4,8.9,20.2]]){
    m.push((left+right)/2,0,-v)
    vitrine(m,right-left,d,6.35,true,false)
    m.pop()
  }
  // Recessed street glazing opposite the end of the Ruppin approach.
  m.push(87.5,0,-12.2)
  m.box(0,(soffit+lower)/2-.5,-10,10,soffit-lower+1,20,ink)
  windowWall(m,9.2,lower,soffit,true)
  m.pop()
  // The projecting OSM pair are the outer corners of the approach.
  m.push(88.05,upper,-62.7,pi)
  entrance(m)
  m.pop()
  m.pop()
  // The south room stands square to the short, nearly east-west end.
  m.push(37.9,0,65.25,.0093)
  vitrine(m,23.6,8.5,3.95,false,true)
  m.pop()
}

const green=[0x72804b,0x717d53,0x666e42,0x82915e,0x5c703e,0x718257]

function tree(m:MeshBuilder,x:number,z:number,s:number,seed:number) {
  m.push(x,gardenLevel(x,z),z,seed*2.4)
  m.cylinder(0,1.27*s,0,.097*s,.194*s,3.35*s,7,0x766149)
  for(let i=0;i<3;i++){
    const a=i*2*pi/3,dx=cos(a)*s,dz=sin(a)*s
    m.beam([0,(1.64+i*.18)*s,0],[dx,3.55*s,dz],.113*s,0x785d42)
    m.material=6
    m.sphere(dx*.93,(3.9+.38*sin(i*4+seed))*s,dz*.93,
      1.62*s,(1.21+.23*i)*s,1.53*s,pick(green,seed+i),6)
    m.material=0
  }
  m.material=6
  m.sphere(0,4.78*s,0,1.58*s,1.43*s,1.69*s,pick(green,seed+3),6)
  m.material=0
  m.pop()
}

function shrub(m:MeshBuilder,x:number,z:number,s:number,seed:number) {
  const y=gardenLevel(x,z)
  m.material=6
  m.sphere(x,y+.27*s,z,1.12*s,.67*s,.93*s,pick(green,seed),6)
  m.sphere(x+.47*s,y+.54*s,z+.28*s,.74*s,.58*s,.72*s,pick(green,seed+3),6)
  if(s>1)for(let i=0;i<7;i++){
    const a=seed*1.7+i*2.4,h=.44+.18*sin(seed+3*i)
    const u=x-cos(seed)*s*.84,w=z+sin(seed)*s*.84,b=gardenLevel(u,w)
    const l:V3=[u-.1*cos(a),b,w-.1*sin(a)],r:V3=[u+.1*cos(a),b,w+.1*sin(a)]
    const tip:V3=[u+.52*sin(a),b+h*s,w-.52*cos(a)]
    m.tri(l,r,tip,0x9a9b5b)
    m.tri(r,l,tip,0x777e49)
  }
  m.material=0
}

function pavement(m:MeshBuilder) {
  m.push(nw[0],0,nw[1],yaw)
  m.box(70,lower-.42,-4.2,132,1,17.6,0xa4947d)
  // Broad cut slabs under the Ruppin windows, with a darker band of paving
  // under the projecting stone. Keep the paving clear of the carriageway.
  for(let i=0;i<60;i++){
    const l=4+i*2.2,r=l+2.18,y=lower+.106
    for(let j=0;j<8;j++){
      const z=4.6-j*2.2
      const color=j>=5?pick([0xc0b096,0xbfaf96,0xc4b49a],i+j*7):pick(gold,i+j*13)
      m.quad([l,y,z],[r,y,z],[r,y,z-2.18],[l,y,z-2.18],color)
    }
  }
  m.box(70,lower+.09,4.53,132,.15,.18,0xd1bf9d)
  for(let i=0;i<14;i++){
    const u=13+8.95*i
    if(Math.abs(u-90)<4.5)continue
    m.box(u,lower+.115,2.93,2.54,.09,2.56,0xb7a586)
    m.box(u,lower+.15,2.93,2.14,.05,2.17,0x796443)
  }
  // Raised court on Kaplan. The mapped approach passes its outer edge.
  m.material=7
  m.box(88.1,upper-1.42,-62.55,22.8,3.04,11.7,0xdbcbb2)
  m.material=0
  for(const u of [77.2,99])m.box(u,upper+.12,-63.3,.55,.64,10.1,sand)
  for(const u of [78.85,97.29]){
    m.box(u,upper-.6,-57.6,2.84,1.67,8.15,0xccbda4)
    m.box(u,upper+.24,-57.6,2.34,.075,7.63,0x866847)
  }
  m.pop()
  // The entrance apron stops where the mapped southern plaza begins.
  m.material=7
  m.box(37.6,lower-.34,65.43,32.1,.99,11.58,0xdac9ad,.0093)
  m.material=0
  for(let i=0;i<14;i++){
    const u=13+8.95*i
    if(Math.abs(u-90)<4.5)continue
    const [x,z]=fromRoad(u,-2.93)
    tree(m,x,z,.87+.12*cos(i*11),i)
    for(let j=0;j<3;j++){
      const [a,b]=fromRoad(u+1.91+j*1.49,-3.42)
      if(Math.abs(u+1.91+j*1.49-90)>2)shrub(m,a,b,.59+.11*sin(i+j),i+j)
    }
  }
}

function gardens(m:MeshBuilder) {
  for(const u of [78.85,97.29]){
    for(let j=0;j<5;j++){
      const [x,z]=fromRoad(u+.4*sin(j),54.6+j*1.58)
      shrub(m,x,z,1.25+.25*sin(u+j),j)
    }
    const [x,z]=fromRoad(u,59.59)
    tree(m,x,z,1.05,Math.floor(u))
  }
  // Low sinuous stone retaining edges and planted terraces above the slope.
  for(let k=0;k<2;k++){
    const p=(i:number):Point=>[-58+i*3.2,-42-7.9*k+2.1*sin(i*.41+k)-i*.13]
    for(let i=0;i<26;i++){
      const a=p(i),b=p(i+1)
      const point=([x,z]:Point,y:number,d:number):V3=>[x,gardenLevel(x,z+d)+y,z+d]
      const top=.56+.1*k
      m.quad(point(a,-.54,0),point(b,-.54,0),point(b,top,0),point(a,top,0),pick(limestone,i))
      m.quad(point(b,-.54,-.5),point(a,-.54,-.5),point(a,top,-.5),point(b,top,-.5),sand)
      m.quad(point(a,top,0),point(b,top,0),point(b,top,-.5),point(a,top,-.5),pick(gold,i))
      shrub(m,a[0],a[1]+1.7,1.34+.26*cos(i),i+9*k)
      if(i%4===k)tree(m,a[0]+.86,a[1]-2.91,1.12+.17*sin(i*3.2),i+11*k)
    }
  }
  for(let i=0;i<13;i++){
    const x=43+1.27*i+1.95*sin(.32*i)+1.25*cos(i*2.36),z=20+i*4.02+.7*sin(i*4.2)
    shrub(m,x,z,1.88+.24*cos(i),i)
    if(i%3===1)tree(m,x+2.53,z+1.74,1.07+.15*sin(i),i+5)
    if(i<8)shrub(m,32+i*1.16+1.3*cos(i*2.34),-34+i*2.92+.58*sin(i),1.46+.23*sin(i),i+7)
  }
}

function build(m:MeshBuilder) {
  const saved=m.material
  m.material=0
  shell(m)
  plinth(m)
  pavement(m)
  gardens(m)
  m.material=saved
}

const library:Landmark & {footing:typeof footing}={
  id:'national-library',name:'National Library of Israel',
  lon:35.2031789,lat:31.7767947,clear:36,range:192,yaw:-.70,
  note:'The library moved here from Givat Ram in 2023. A circle of photovoltaic panels surrounds the skylight above the reading halls. The roof curve and glazing pattern are estimates from photographs.',
  build,footing
}
const district:District={
  id:'library',name:'National Library of Israel',issue:'ATLAS-0034',
  summary:'A deep curve of pale limestone hangs above the glazing along Ruppin Road. On the higher side of the site, two curved supports frame the entrance from Kaplan Street.',
  observations:[
    'Rounded stones frame small openings in the façade.',
    'Tall timber frames divide the glass below the overhang.',
    'A dark circle interrupts the pale roof above the reading halls.'
  ],
  landmarks:[library]
}
export default district
