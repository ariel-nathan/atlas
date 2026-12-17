import type {MeshBuilder,V3} from '../mesh.ts'
import type {Building,Ground,Point} from './types.ts'

type Detail=0|1|2
const stone=[0xd8c9ac,0xc8b896,0xcabea9,0xd7bfaa,0xe0d3b9,0xccbaa1,0xd5c4a3,0xbeb5a6]
const terrace=[0xb7aa95,0xc3b9ac,0xaea394,0xd2c5b1]
const tile=[0xa05b46,0xb0694a,0x944e40,0xad634e]
const paint=[0x456b61,0x596d76,0x785647,0x656344,0x385552,0x475966]
const glass=[0x394549,0x455861,0x567078,0x35444c,0x605c4f]
const coping=0xe2d2b6, iron=0x3b4140
const at=(p:Point,y:number):V3=>[p[0],y,p[1]]
const length=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function hash(i:number) {
  i=Math.imul(i^(i>>>16),0x7feb352d)
  i=Math.imul(i^(i>>>15),0x846ca68b)
  return (i^(i>>>16))>>>0
}

// Clockwise in the x,z plane puts the exterior on each edge's local +z.
// This also makes the facades around a court face into the opening.
function ring(source:Point[],hole=false) {
  const p:Point[]=[]
  for(const a of source){
    if(!Number.isFinite(a[0])||!Number.isFinite(a[1]))return []
    const b=p[p.length-1]
    if(!b||a[0]!==b[0]||a[1]!==b[1])p.push(a)
  }
  if(p.length>1&&length(p[0],p[p.length-1])===0)p.pop()
  let area=0
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length]
    area+=a[0]*b[1]-b[0]*a[1]
  }
  if(Math.abs(area)<1e-6)return []
  if((area>0)!==hole)p.reverse()
  let first=0
  for(let i=1;i<p.length;i++){
    if(p[i][0]<p[first][0]||(p[i][0]===p[first][0]&&p[i][1]<p[first][1]))first=i
  }
  return first?p.slice(first).concat(p.slice(0,first)):p
}

function cross(a:Point,b:Point,c:Point) {
  return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
}

function convex(p:Point[]) {
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],c=p[(i+2)%p.length]
    if(cross(a,b,c)>=0)return false
  }
  return true
}

// Clip ears on small simple outlines to avoid splitting every long edge
// of a rotated L or U. Leave difficult cases for the sweep below.
function ears(p:Point[]) {
  const loop=p.slice(),out:Point[]=[]
  while(loop.length>3){
    const n=loop.length
    for(let i=0;i<n;i++){
      const a=loop[(i+n-1)%n],b=loop[i],c=loop[(i+1)%n]
      if(cross(a,b,c)>=-1e-9)continue
      if(loop.some(q=>q!==a&&q!==b&&q!==c&&cross(a,b,q)<=1e-9&&
        cross(b,c,q)<=1e-9&&cross(c,a,q)<=1e-9))continue
      out.push(a,b,c)
      loop.splice(i,1)
      break
    }
    if(loop.length===n)return
  }
  if(cross(loop[0],loop[1],loop[2])>=-1e-9)return
  return out.concat(loop)
}

interface Edge {a:Point;b:Point;lowX:number;highX:number}
function xAt({a,b}:Edge,z:number) {
  if(z===a[1])return a[0]
  if(z===b[1])return b[0]
  return a[0]+(b[0]-a[0])*((z-a[1])/(b[1]-a[1]))
}

/** Between consecutive z events the edge order is fixed for simple rings.
 * Fill alternate spans, so courtyards and deep recesses remain open. */
function flatRoof(m:MeshBuilder,rings:Point[][],y:number,color:number) {
  const p=rings[0]
  if(rings.length===1&&convex(p)){
    for(let i=1;i<p.length-1;i+=2){
      if(i+2<p.length)m.quad(at(p[0],y),at(p[i],y),at(p[i+1],y),at(p[i+2],y),color)
      else m.tri(at(p[0],y),at(p[i],y),at(p[i+1],y),color)
    }
    return
  }
  if(rings.length===1&&p.length<=48){
    const tris=ears(p)
    if(tris){
      for(let i=0;i<tris.length;i+=3)m.tri(at(tris[i],y),at(tris[i+1],y),at(tris[i+2],y),color)
      return
    }
  }
  const events=new Set<number>(),edges:Edge[]=[],active:Edge[]=[]
  for(const points of rings)for(let i=0;i<points.length;i++){
    const u=points[i],v=points[(i+1)%points.length]
    if(u[1]===v[1])continue
    events.add(u[1]);events.add(v[1])
    const [a,b]=u[1]<v[1]?[u,v]:[v,u]
    edges.push({a,b,lowX:0,highX:0})
  }
  edges.sort((a,b)=>a.a[1]-b.a[1])
  const z=[...events].sort((a,b)=>a-b)
  let next=0
  for(let i=1;i<z.length;i++){
    const lo=z[i-1],hi=z[i]
    while(next<edges.length&&edges[next].a[1]===lo)active.push(edges[next++])
    for(let j=active.length-1;j>=0;j--){
      const e=active[j]
      if(e.b[1]<=lo){active.splice(j,1);continue}
      e.lowX=xAt(e,lo);e.highX=xAt(e,hi)
    }
    active.sort((a,b)=>(a.lowX+a.highX)-(b.lowX+b.highX))
    for(let j=1;j<active.length;j+=2){
      const a=active[j-1],b=active[j]
      m.quad([a.lowX,y,lo],[a.highX,y,hi],[b.highX,y,hi],[b.lowX,y,lo],color)
    }
  }
}

// Only fit tiled hips to compact, almost rectangular houses. All four
// eaves use the actual corners, even if the outline is slightly skewed.
function canHip(p:Point[]) {
  if(p.length!==4||!convex(p))return false
  for(let i=0;i<4;i++){
    const a=p[i],b=p[(i+1)%4],c=p[(i+2)%4],l=length(a,b)
    const dot=(b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1])
    if(l<4||l>23||Math.abs(dot)>.14*l*length(b,c))return false
  }
  return true
}

function hipRoof(m:MeshBuilder,p:Point[],eave:number,top:number,color:number) {
  const i=length(p[0],p[1])>=length(p[1],p[2])?0:1
  const a=p[i],b=p[i+1],c=p[i+2],d=p[(i+3)%4]
  const ridge=(t:number):V3=>[(a[0]+d[0])*.5*(1-t)+(b[0]+c[0])*.5*t,top,
    (a[1]+d[1])*.5*(1-t)+(b[1]+c[1])*.5*t]
  const t=.39*length(b,c)/length(a,b),u=ridge(t),v=ridge(1-t)
  m.material=10
  m.quad(at(a,eave),at(b,eave),v,u,color)
  m.tri(at(b,eave),at(c,eave),v,color)
  m.quad(at(c,eave),at(d,eave),u,v,color)
  m.tri(at(d,eave),at(a,eave),u,color)
}

// Test a whole clearance disc around a roof fixture. The centroid alone
// can fall in a court, or let a collector hang over the edge of a wing.
function roofSpace(rings:Point[][]) {
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
  for(const [x,z] of rings[0]){
    x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)
  }
  const spot={x:0,z:0,r:0}
  for(const s of [.5,.25,.75])for(const t of [.5,.25,.75]){
    const x=x0+(x1-x0)*s,z=z0+(z1-z0)*t
    let inside=false,d2=Infinity
    for(const p of rings)for(let i=0;i<p.length;i++){
      const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1]
      if((a[1]>z)!==(b[1]>z)&&x<a[0]+dx*(z-a[1])/dz)inside=!inside
      const u=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)))
      d2=Math.min(d2,(x-a[0]-dx*u)**2+(z-a[1]-dz*u)**2)
    }
    if(inside&&d2>spot.r**2){
      spot.x=x;spot.z=z;spot.r=Math.sqrt(d2)
      if(spot.r>=3.2)return spot
    }
  }
  return spot
}

function copingStrip(m:MeshBuilder,p:Point[],top:number,deck:number) {
  // Mitre the top edge. Limit the inset on tiny edges and acute corners.
  const inset=p.map((b,i):Point=>{
    const a=p[(i+p.length-1)%p.length],c=p[(i+1)%p.length]
    const l=length(a,b),r=length(b,c)
    const x=(b[1]-a[1])/l+(c[1]-b[1])/r,z=(a[0]-b[0])/l+(b[0]-c[0])/r
    const k=Math.min(.15,l*.2,r*.2)/Math.max(1,(x*x+z*z)*.5)
    return [b[0]+x*k,b[1]+z*k]
  })
  for(let i=0;i<p.length;i++){
    const j=(i+1)%p.length,a=inset[i],b=inset[j]
    m.quad(at(p[i],top),at(p[j],top),at(b,top),at(a,top),coping)
    m.quad(at(a,top),at(b,top),at(b,deck),at(a,deck),0xaca18f)
  }
}

function panel(m:MeshBuilder,x:number,y:number,z:number,w:number,h:number,color:number) {
  m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],color)
}

// Local +z is south on the roof, out toward the street on a facade.
function collector(m:MeshBuilder) {
  m.cylinder(.17,.715,-.77,.295,.295,1.43,6,0xe5e1d4)
  m.quad([-.62,.12,.98],[.62,.12,.98],[.62,1.24,-.42],[-.62,1.24,-.42],0x314454)
  for(const x of [-.52,.52]){
    m.quad([x,0,-.40],[x,0,-.34],[x,1.18,-.34],[x,1.22,-.40],iron)
    m.quad([x,0,.89],[x,0,.95],[x,.12,.95],[x,.175,.89],iron)
  }
}

function vent(m:MeshBuilder) {
  m.box(0,.35,0,1.67,.70,1.43,0xb0a997)
  m.box(0,.73,0,1.84,.105,1.56,0xdacdb8)
  for(let i=0;i<4;i++)panel(m,0,.12+.128*i,.72,1.29,.076,0x555b5a)
}

function collectorTrim(m:MeshBuilder) {
  const trim=0xacb7b4
  for(const x of [-.60,0,.60])
    m.quad([x-.02,.134,.98],[x+.02,.134,.98],[x+.02,1.254,-.42],[x-.02,1.254,-.42],trim)
  panel(m,0,.065,.98,1.24,.067,trim)
  panel(m,0,1.19,-.42,1.24,.062,trim)
  m.cylinder(.17,1.43,-.77,.305,.305,.065,6,0x8d928c)
}

interface Facade {
  a:Point
  length:number
  yaw:number
  bays:number
  windows:Opening[]
}
interface Opening {
  x:number
  y:number
  w:number
  h:number
  seed:number
  kind:'door'|'balcony'|'shop'|'window'|'ribbon'
  mid?:boolean
}

function facades(rings:Point[][],base:number,eave:number,ground:Ground,
  seed:number,residential:boolean,shops:boolean) {
  const sides:Facade[]=[]
  const floors=Math.max(1,Math.min(48,Math.round((eave-base)/3.16)))
  const storey=(eave-base)/floors
  const width=residential?3.24:3.7
  for(const p of rings)for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],l=length(a,b)
    if(l<2.15)continue
    const yaw=Math.atan2(a[1]-b[1],b[0]-a[0])
    sides.push({a,length:l,yaw,bays:Math.min(16,Math.max(1,Math.round(l/width))),windows:[]})
  }
  sides.sort((a,b)=>b.length-a.length)
  const ribbons=floors*sides.reduce((n,f)=>n+f.bays,0)>95
  let count=0,entrance=false
  for(const [i,f] of sides.entries()){
    const dx=Math.cos(f.yaw),dz=-Math.sin(f.yaw),span=f.length/f.bays
    const mid=Math.floor((f.bays-1)/2),levels=hash(seed+i)
    const balcony=residential&&f.length>5.1&&(i===0||i===1&&seed%4===1)&&levels%7!==0
    const storefront=shops&&i<2&&f.length>=(residential?9.5:4)
    // The map supplies no entrance position. Prefer a long front with
    // room for a full doorway above the local pavement.
    const grade=(x:number)=>ground(f.a[0]+x*dx,f.a[1]+x*dz)
    for(let j=0;j<f.bays;j++){
      const x=(j+.5)*span,g=grade(x),id=hash(levels+j)
      if(!Number.isFinite(g))continue
      const door=!entrance&&j===mid&&eave-g>2.64
      const shop=storefront&&!door&&eave-g>2.74
      if(door||shop){
        if(door)entrance=true
        f.windows.push({x,y:g+(door ? .09 : .22),w:door?1.23:Math.min(span*.79,3.65),
          h:door?2.14:2.06,seed:id,kind:door?'door':'shop'})
        count++
      }
      if(ribbons&&j!==mid)continue
      const margin=ribbons?Math.min(2,span*.35):0
      for(let k=0;k<floors&&count<220;k++){
        const sill=eave-storey*(k+1)
        const porch=!ribbons&&balcony&&j===mid&&k>=floors-3&&sill>g+2.4
        const y=sill+(porch ? .05 : storey*.266)
        if(y<g+(door||shop?2.75:.33))break
        const w=ribbons?f.length-2*margin:Math.min(span*(residential ? .47 : .63),porch?1.7:2.36)
        f.windows.push({x:ribbons?f.length*.5:x,y,w,h:sill+storey*.746-y,
          seed:hash(id+701*k),kind:porch?'balcony':ribbons?'ribbon':'window'})
        count++
      }
    }
  }
  return {sides,count}
}

function entry(m:MeshBuilder,w:number,h:number,accent:number,arched:boolean) {
  const r=w*.5
  // A stone surround projects beyond a shadowed reveal and paired doors.
  for(const sign of [-1,1]){
    const x=sign*r
    panel(m,x+sign*.102,-.09,.16,.20,h+.09,coping)
    m.quad([x,0,.039],[x,0,.16],[x,h,.16],[x,h,.039],0x80715a)
    const outside=x+sign*.201
    m.quad([outside,0,0],[outside,0,.16],[outside,h,.16],[outside,h,0],0xbba98d)
    panel(m,sign*.289,.025,.05,.554,h-.405,accent)
    panel(m,sign*.289,.15,.062,.422,.45,0x523e33)
    panel(m,sign*.289,.68,.062,.422,.92,0x374345)
    panel(m,sign*.071,.91,.085,.037,.21,0xd3ae63)
  }
  panel(m,0,h-.39,.065,w,.063,coping)
  panel(m,0,h-.33,.06,.045,.33,iron)
  if(arched){
    const edge=(i:number,radius:number,z:number):V3=>
      [radius*Math.cos(i*Math.PI/7),h+.57*radius*Math.sin(i*Math.PI/7),z]
    for(let i=0;i<7;i++){
      m.tri([0,h,.039],edge(i,r,.039),edge(i+1,r,.039),0x304145)
      m.quad(edge(i,r,.16),edge(i,r+.20,.16),edge(i+1,r+.20,.16),edge(i+1,r,.16),
        i===3?0xc99c81:i%2?0xcbb998:coping)
      m.quad(edge(i,r,.039),edge(i,r,.16),edge(i+1,r,.16),edge(i+1,r,.039),0x827363)
    }
  }else{
    m.box(0,h+.095,.10,w+.52,.19,.21,coping)
  }
  m.box(0,-.16,.225,w+.38,.32,.48,0xb7ab96)
}

function shade(m:MeshBuilder,w:number,y:number,color:number) {
  const r=w*.5
  for(let i=0;i<7;i++){
    const a=-r+w*i/7,b=-r+w*(i+1)/7,c=i%2?color:0xead7af
    m.quad([a,y-.34,1.04],[b,y-.34,1.04],[b,y,0],[a,y,0],c)
    panel(m,(a+b)/2,y-.51,1.04,b-a,.17,c)
  }
  for(const x of [-r,r])m.tri([x,y,0],[x,y-.34,0],[x,y-.34,1.04],color)
}

function balcony(m:MeshBuilder,width:number,substantial:boolean) {
  const r=width*.5,z=1.065
  m.box(0,-.096,.56,width,.192,1.12,coping)
  // Thin wrought rails can share the renderer's two-sided faces.
  for(const y of [.12,.93])panel(m,0,y,z,width,.063,iron)
  for(const x of [-r,r]){
    for(const y of [.12,.93])
      m.quad([x,y,0],[x,y,z],[x,y+.063,z],[x,y+.063,0],iron)
    for(const t of [.355,.71])
      m.quad([x,0,t],[x,0,t+.035],[x,.95,t+.035],[x,.95,t],iron)
  }
  if(substantial){
    panel(m,0,.015,z-.015,width,.59,0xbfae8f)
    for(const x of [-r,r]){
      m.quad([x,0,0],[x,0,z],[x,.606,z],[x,.606,0],0xc6b496)
      for(const side of [-.077,.077]){
        const u=x*.77+side
        m.tri([u,-.59,0],[u,-.19,.84],[u,-.19,0],0xcfbda0)
      }
      m.quad([x*.77-.077,-.59,0],[x*.77+.077,-.59,0],[x*.77+.077,-.19,.84],[x*.77-.077,-.19,.84],0xb8a88d)
    }
  }
  const n=substantial?4:8
  for(let i=0;i<=n;i++)panel(m,-r+width*i/n,.001,z+.006,i%2 ? .045 : .064,.98,iron)
}

function planter(m:MeshBuilder) {
  m.box(.43,.885,.966,.96,.215,.264,0xaa6344)
  for(let i=0;i<6;i++){
    const x=.036+i*.152,y=1.16+(i%3)*.082
    m.tri([x-.11,.976,.99],[x+.09,.976,1.02],[x+.04,y,.963],i%2?0x536842:0x718049)
    if(i%2)m.tri([x-.038,y-.10,1.024],[x+.056,y-.09,1.032],[x+.01,y+.01,1.033],0xc45646)
  }
}

function windowDetail(m:MeshBuilder,o:Opening,span:number,accent:number,budget:number) {
  const {w,h,kind,seed}=o
  panel(m,0,0,.054,.074,h,coping)
  if(kind==='shop'||kind==='balcony'){
    panel(m,0,h*.69,.065,w,.055,0xb9b5a5)
    return
  }
  const r=w*.5+.095
  if(budget>=8)panel(m,0,-.102,.18,2*r,.10,coping)
  if(budget>=12)m.quad([-r,0,.18],[r,0,.18],[r,.015,0],[-r,.015,0],coping)
  if(budget>=16)panel(m,0,h*.69,.065,w,.055,0xb9b5a5)
  if(budget>=24&&seed%5<2&&w+.83<span){
    for(const side of [-1,1])panel(m,side*(w*.5+.191),0,.073,.311,h,accent)
  }else if(budget>=20){
    panel(m,0,h+.023,.057,w+.24,.113,seed%4?coping:0xc29b84)
  }
  if(budget>=32){
    for(const side of [-1,1])panel(m,side*(w*.5+.047),0,.056,.094,h,coping)
  }
}

// Prefer whole columns, carrying unused space around the perimeter.
function selectWindows(sides:Facade[],count:number,limit:number) {
  if(!count)return
  let quota=0,left=limit
  for(const f of sides){
    if(!f.windows.length)continue
    quota+=f.windows.length*limit/count
    if(f.windows.some(o=>o.kind==='ribbon')){
      const n=Math.min(left,f.windows.length,Math.max(0,Math.round(quota)))
      for(let i=0;i<n;i++)f.windows[Math.floor((i+.5)*f.windows.length/n)].mid=true
      left-=n
      quota-=n
      continue
    }
    const columns=new Map<number,Opening[]>()
    for(const o of f.windows){
      if(!columns.has(o.x))columns.set(o.x,[])
      columns.get(o.x)!.push(o)
    }
    const bays=[...columns.values()]
    const n=Math.min(bays.length,Math.round(quota*bays.length/f.windows.length))
    for(let j=0;j<n;j++){
      const column=bays[Math.floor((j+.5)*bays.length/n)]
      if(column.length>left)continue
      for(const o of column)o.mid=true
      quota-=column.length
      left-=column.length
    }
  }
}

function glazing(m:MeshBuilder,sides:Facade[],near:boolean) {
  for(const f of sides){
    m.push(f.a[0],0,f.a[1],f.yaw)
    for(const o of f.windows){
      if(Boolean(o.mid)===near)continue
      const door=o.kind==='door'
      m.material=!door&&o.kind!=='ribbon'&&o.seed%6===0?8:0
      panel(m,o.x,o.y,.033,o.w,o.h,door?0x302d29:glass[(o.seed>>>8)%glass.length])
    }
    m.pop()
  }
  m.material=0
}

function decorate(m:MeshBuilder,sides:Facade[],base:number,eave:number,seed:number,end:number) {
  const accent=paint[(seed>>>8)%paint.length]
  const cloth=[0xa14b36,0x456d69,0x8d683d,0x667350][seed%4]
  let shades=0,planted=false
  for(const f of sides){
    if(!f.windows.length)continue
    m.push(f.a[0],0,f.a[1],f.yaw)
    const span=f.length/f.bays
    if(m.vertexCount+16<end){
      panel(m,f.length*.5,base-.55,.012,f.length,.89,0xb19d82)
      panel(m,f.length*.5,eave-.21,.021,f.length,.087,0xa9957a)
      panel(m,f.length*.5,eave-.123,.062,f.length,.118,coping)
      m.quad([0,eave-.123,0],[f.length,eave-.123,0],[f.length,eave-.123,.062],[0,eave-.123,.062],0xb8a586)
    }
    for(const o of f.windows){
      m.push(o.x,o.y,0)
      if(o.kind==='door'){
        entry(m,o.w,o.h,accent,eave-o.y>2.7&&seed%3!==0)
      }else if(o.kind==='balcony'&&m.vertexCount+131<=end){
        balcony(m,Math.min(3.18,span*.86),seed%3===0)
        if(!planted&&seed%5<3&&m.vertexCount+50<end){
          planter(m)
          planted=true
        }
      }else if(o.kind==='shop'&&shades<3&&m.vertexCount+66<=end){
        shade(m,Math.min(o.w+.42,span-.09),o.h+.25,cloth)
        shades++
      }
      m.pop()
    }
    m.pop()
  }
  // Give ordinary windows on all sides the same level of trim.
  let ordinary=0,other=0
  for(const f of sides)for(const o of f.windows){
    if(o.kind==='window')ordinary++
    if(o.kind==='shop'||o.kind==='balcony')other++
  }
  const budget=(end-m.vertexCount-8*other)/Math.max(1,ordinary)
  for(const f of sides){
    if(!f.windows.length)continue
    m.push(f.a[0],0,f.a[1],f.yaw)
    const span=f.length/f.bays
    if(f.windows.some(o=>o.kind==='ribbon')){
      const bottom=Math.min(...f.windows.filter(o=>o.kind==='ribbon').map(o=>o.y))
      for(let j=1;j<f.bays&&m.vertexCount+4<=end;j++)
        panel(m,span*j,bottom,.05,.20,eave-bottom,0xd5c4a8)
    }
    for(const o of f.windows){
      if(o.kind==='door'||o.kind==='ribbon')continue
      if(o.kind==='window'&&budget<4)continue
      m.push(o.x,o.y,0)
      windowDetail(m,o,span,accent,budget)
      m.pop()
    }
    m.pop()
  }
}

/** Full cumulative mesh in map metres. No map data is changed or cached. */
export function emitBuilding(mesh:MeshBuilder,b:Building,ground:Ground,detail:Detail):void {
  const p=ring(b.points)
  if(!p.length||!Number.isFinite(b.height)||b.height<=0)return
  const rings=[p]
  for(const source of b.holes??[]){
    const h=ring(source,true)
    if(h.length)rings.push(h)
  }
  let base=Infinity,high=-Infinity
  for(const points of rings)for(let i=0;i<points.length;i++){
    const a=points[i],c=points[(i+1)%points.length]
    const n=Math.max(1,Math.ceil(length(a,c)/7))
    for(let j=0;j<n;j++){
      const h=ground(a[0]+(c[0]-a[0])*j/n,a[1]+(c[1]-a[1])*j/n)
      if(!Number.isFinite(h))return
      base=Math.min(base,h);high=Math.max(high,h)
    }
  }
  const seed=hash(b.id),kind=b.kind??'yes'
  const residential=/^(yes|house|residential|apartments|detached|semidetached_house|terrace|dormitory|hotel)$/.test(kind)
  const shops=/^(retail|commercial|shop|kiosk|supermarket)$/.test(kind)||
    (kind==='yes'&&b.height>=5.6&&seed%11===3)
  const plain=/^(garage|garages|roof|carport|shed|hut|service|greenhouse|storage_tank)$/.test(kind)
  const height=b.height,top=Math.max(base+height,high+Math.min(.75,height))
  const pitched=rings.length===1&&residential&&height>4&&height<12&&
    seed%(/^(detached|house)$/.test(kind)?3:7)===0&&high-base<height*.44&&canHip(p)
  const rise=pitched?Math.min(2.3,height*.27,.21*length(p[0],p[1]),.21*length(p[1],p[2])):0
  const eave=top-rise,deck=pitched?eave:eave-Math.min(.39,height*.09)
  const old=mesh.material,start=mesh.vertexCount
  try{
    mesh.material=14
    for(const points of rings)for(let i=0;i<points.length;i++){
      const a=points[i],c=points[(i+1)%points.length]
      mesh.quad(at(a,base-1.15),at(c,base-1.15),at(c,eave),at(a,eave),stone[seed%stone.length])
    }
    if(pitched)hipRoof(mesh,p,eave,top,tile[(seed>>>6)%tile.length])
    else flatRoof(mesh,rings,deck,terrace[(seed>>>11)%terrace.length])
    if(detail===0||plain||height<2.5)return

    mesh.material=0
    const solar=residential&&height<35&&seed%5!==1
    const room=start+200-mesh.vertexCount
    const spot=!pitched&&room>=64&&(solar||height>=10)?roofSpace(rings):undefined
    if(spot&&spot.r>1.49){
      mesh.push(spot.x,deck,spot.z)
      if(solar)collector(mesh)
      else vent(mesh)
      mesh.pop()
    }
    const {sides,count}=facades(rings,base,deck,ground,seed,residential,shops)
    const mid=Math.max(0,Math.min(count,Math.floor((start+200-mesh.vertexCount)/4)))
    selectWindows(sides,count,mid)
    glazing(mesh,sides,false)
    if(detail===1)return

    glazing(mesh,sides,true)
    if(!pitched)for(const points of rings){
      if(mesh.vertexCount-start+points.length*8<=1190)copingStrip(mesh,points,top,deck)
    }
    if(spot&&spot.r>1.49&&solar){
      mesh.push(spot.x,deck,spot.z)
      collectorTrim(mesh)
      if(spot.r>2.93&&height>7&&seed%3!==0){
        mesh.push(-1.68,0,0)
        collector(mesh)
        mesh.pop()
      }
      mesh.pop()
    }
    decorate(mesh,sides,base,deck,seed,start+1480)
  }finally{
    mesh.material=old
  }
}

// Use the same validated winding and tessellation for a ground feature.
export function horizontalFace(m:MeshBuilder,outline:Point[],y:number,color:number){
  const points=ring(outline)
  if(points.length>=3)flatRoof(m,[points],y,color)
}
