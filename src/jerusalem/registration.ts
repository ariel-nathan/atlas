import {MeshBuilder,type MeshData} from '../mesh.ts'
import {poolCut,margin} from './recess.ts'
import {cotton,passageSupport} from './cotton.ts'
import {gateDatum,northSupport} from './wad.ts'
import {plazaCut} from './approach.ts'
import {mix,smooth} from '../math.ts'
import {project} from './projection.ts'
import type {Point,District,Ground,Landmark,Building,Road} from './types.ts'

export type Anchor=Landmark&{x:number;z:number;y:number;district:District;mesh:MeshData;hull:Point[];reach:number}

export function inside(x:number,z:number,points:Point[]){
  let hit=false
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [a,b]=points[j],[c,d]=points[i]
    if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))hit=!hit
  }
  return hit
}
export function center(poly:Point[]):Point{
  let sum=0,x=0,z=0
  const [x0,z0]=poly[0]
  for(let i=1;i<poly.length-1;i++){
    const [a,b]=poly[i],[c,d]=poly[i+1]
    const s=(a-x0)*(d-z0)-(c-x0)*(b-z0)
    sum+=s;x+=(x0+a+c)*s;z+=(z0+b+d)*s
  }
  return Math.abs(sum)<1e-6?[x0,z0]:[x/(3*sum),z/(3*sum)]
}
function turn(a:Point,b:Point,c:Point){return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])}
export function hull(points:Point[]){
  if(points.length<3)return points
  const unique=points.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  function side(pts:Point[]){
    const stack:Point[]=[]
    for(const p of pts){
      while(stack.length>1&&turn(stack[stack.length-2],stack[stack.length-1],p)<=0)stack.pop()
      stack.push(p)
    }
    stack.pop();return stack
  }
  return [...side(unique),...side(unique.reverse())]
}
// Mobile keeps placement and hulls. Its worker recreates the same authored
// geometry on demand instead of retaining every landmark twice in memory.
export function mark(districts:District[],raw:Ground,retainMeshes=true):Anchor[]{
  const empty={vertices:new Float32Array(),indices:new Uint32Array()}
  const anchors:Anchor[]=[]
  for(const district of districts)for(const l of district.landmarks){
    const [x,,z]=project(l.lon,l.lat)
    const builder=new MeshBuilder()
    l.build(builder)
    const mesh=builder.build()
    const v=mesh.vertices
    const points:Point[]=[]
    let reach=l.clear
    const limit=l.id==='dome-of-the-rock'?6:l.id==='suq-al-qattanin'?5:2
    for(let i=0;i<v.length;i+=10)if(v[i+1]>limit){
      points.push([x+v[i],z+v[i+2]])
      reach=Math.max(reach,Math.hypot(v[i],v[i+2]))
    }
    anchors.push({...l,x,z,y:raw(x,z),reach,district,mesh:retainMeshes?mesh:empty,hull:hull(points)})
  }
  // Use one grade across the adjacent church and garden and across the
  // large platform. The upper stone terrace is a separate modeled surface.
  for(const a of anchors){
    if(a.id==='damascus-gate')a.y=gateDatum
    if(a.id==='sabil-bab-al-nazir')a.y=northSupport(a.x,a.z,a.y)
  }
  const wall=anchors.find(a=>a.id==='western-wall')
  if(wall)wall.y=-22
  const bazaar=anchors.find(a=>a.id==='suq-al-qattanin')
  if(bazaar)bazaar.y=cotton.centre
  const groups:Record<string,string[]>={
    kidron:['church-of-all-nations','gethsemane'],
    jaffa:['jaffa-gate','mamilla-avenue'],
    zion:['dormition-abbey','dormition-tower'],
    dome:[],museum:[]
  }
  for(const [id,ids] of Object.entries(groups)){
    const shared=anchors.filter(a=>a.district.id===id&&(!ids.length||ids.includes(a.id)))
    if(!shared.length)continue
    const elevation=id==='dome'?-11:id==='museum'?25:shared.reduce((sum,p)=>sum+p.y,0)/shared.length
    for(const a of shared)a.y=elevation
  }
  return anchors
}
// Approximate outer grade. The modeled court is higher than this apron.
const plateau:Point[]=[[260,-333],[567,-378],[618,95],[347,149],[331.17,63.88],[320.95,5.59]]
export function edgeDistance(x:number,z:number,poly:Point[]){
  let d=Number.MAX_VALUE
  for(let j=poly.length-1,k=0;k<poly.length;j=k++){
    const [a,b]=poly[j],u=poly[k][0]-a,v=poly[k][1]-b
    const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
    const dx=x-a-u*t,dz=z-b-v*t
    d=Math.min(d,dx*dx+dz*dz)
  }
  return Math.sqrt(d)
}
export function level(anchors:Anchor[],raw:Ground,plaza?:Point[]):Ground{
  // Index the local support by cell so visiting a village west of the
  // city never requires scanning every monument at every DEM sample.
  const grid=(x:number)=>Math.floor(x/256)
  const around=new Map<number,{site:Anchor,apron:number}[]>()
  for(const site of anchors){
    const span=Math.max(Math.abs(site.x),Math.abs(site.z))+site.reach
    // Extend beyond the footprint by the diagonal of one outer cell.
    // In the Old City we have a much denser elevation grid and adjacent
    // buildings with separate grades.
    const apron=span>3840?57:span>1600?29:0
    const r=site.reach+38+apron
    for(let i=grid(site.x-r);i<=grid(site.x+r);i++)for(let j=grid(site.z-r);j<=grid(site.z+r);j++){
      const key=i+j*512
      if(!around.has(key))around.set(key,[])
      around.get(key)!.push({site,apron})
    }
  }
  const north=anchors.some(a=>a.id==='damascus-gate')
  const pool=anchors.find(a=>a.id==='mamilla-pool'),cut=pool&&poolCut(pool)
  // Targets are model support, never corrections to the source DEM.
  const ground:Ground=(x,z)=>{
    const base=north?northSupport(x,z,raw(x,z)):raw(x,z)
    if(Math.max(Math.abs(x),Math.abs(z))>8704)return base
    const local=around.get(grid(x)+grid(z)*512)
    if(!local&&(x<191||x>655||z< -418||z>195))return base
    let best=0,height=base
    if(plaza&&x>191&&x<375&&z> -39&&z<168){
      const cut=plazaCut(x,z,base)
      if(cut!==undefined)return cut
      // The ground grid is 5 m wide at the east edge. Keep the full
      // diagonal of any intersected triangle below the masonry.
      const d=inside(x,z,plaza)?0:edgeDistance(x,z,plaza)
      if(d<7.15)return -22
      if(d<26){
        const behind=x>317.6+.175*z
        return mix(-22,behind?-11:base,smooth(7.15,behind?13:26,d))
      }
    }
    if(x>228&&x<655&&z> -418&&z<195){
      if(inside(x,z,plateau))return -11
      best=1-smooth(1,24,edgeDistance(x,z,plateau))
      height=-11
    }
    if(local)for(const {site:a,apron} of local){
      if((a.id==='western-wall'&&plaza)||a.id==='suq-al-qattanin'||a.id==='damascus-gate')continue
      const dx=x-a.x,dz=z-a.z
      if(Math.max(Math.abs(dx),Math.abs(dz))>a.reach+38+apron)continue
      let distance=Math.sqrt(dx*dx+dz*dz)-a.clear
      if(a===pool&&cut)distance=Math.min(distance,-margin(cut,x,z)-14.2)
      if(distance>0&&a.hull.length>2){
        distance=inside(x,z,a.hull)?0:Math.min(distance,edgeDistance(x,z,a.hull))
      }
      const w=a.id==='sabil-bab-al-nazir'?1-smooth(.8,5,distance):
        1-smooth(2,Math.max(18,Math.min(38,10+a.clear*.53)),distance-apron)
      if(w>best){height=a.y+(a.footing?.(dx,dz)??0);best=w}
    }
    return mix(base,height,best)
  }
  const hall=anchors.find(a=>a.id==='suq-al-qattanin')
  if(!hall)return ground
  return (x,z)=>{
    const h=ground(x,z)
    if(x<120||x>347||z< -190||z> -22)return h
    return passageSupport(x-hall.x,z-hall.z,h)
  }
}

export type Footprint=Pick<Anchor,'x'|'z'|'clear'|'reach'|'hull'>&{id?:string}
// These small extensions share party walls with the northern row. Their
// floors sit on the raised terrace, above the base topography.
export const upperCourt=(id:number)=>id===748953242||id===748953247
export function covered(b:Building,sites:Footprint[],cx:number,cz:number){
  // Preserve the two small court extensions, the north-west annex
  // and the separate structure beside al-Kubakiyya.
  if(upperCourt(b.id)||b.id===291836730||b.id===158080740)return false
  // The detailed west terrace now supplies these masses, including
  // the two whose map centroids are outside the model's clear radius.
  if(b.id===137729566||b.id===291836680||b.id===291836681||
     b.id===291836713||b.id===291836786||b.id===291841772)return true
  // The plaza extension supplies these four mapped masses.
  if(b.id===499210296||b.id===291836691||b.id===394161626||b.id===394161625)return true
  if(b.id===161058989||b.id===744676490||b.id===1393158495||b.id===126812003)return false
  if(b.id===-136164||b.id===1392276721||b.id===1393158496||
    b.id===44169052||b.id===546089880||b.id===38548747||b.id===55496091)return true
  // The mall includes a pedestrian passage. Two shop polygons intersect
  // the reconstructed vault edge even though their centroids lie outside.
  if(b.id===158063849||b.id===1393394550||b.id===1393395790)return true
  for(const s of sites){
    const dx=cx-s.x,dz=cz-s.z
    if(Math.max(Math.abs(dx),Math.abs(dz))>s.reach+290)continue
    if(dx*dx+dz*dz<s.clear*s.clear||inside(cx,cz,s.hull))return true
    if(inside(s.x,s.z,b.points)&&!b.holes?.some(h=>inside(s.x,s.z,h)))return true
  }
  return false
}

/** Keep the survey’s junction topology, including lanes touching the bazaar.
 * The two portal observations define a straight centreline under the vault. */
export function alignMarket(roads:Road[]){
  // The first seven segments of the northern part of this way appear
  // in the detailed museum exterior. Keep the continuation and second part.
  const court=roads.find(r=>r.id===511655207&&r.points.length>8&&r.points[0][0] < -300)
  if(court&&Math.hypot(court.points[7][0]+297.75,court.points[7][1]-161.9)<.5){
    court.points=court.points.slice(7)
  }
  const way=roads.find(r=>r.id===291837739&&r.points.length>=2)
  if(!way)return
  const [a,b]=way.points[0],[c,d]=way.points.at(-1)!
  const dx=c-a,dz=d-b
  const byPoint=new Map<string,Point>()
  for(const [x,z] of way.points.slice(1,-1)){
    const t=((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)
    byPoint.set(x+','+z,[a+t*dx,b+t*dz])
  }
  for(const road of roads)for(let i=0;i<road.points.length;i++){
    const [x,z]=road.points[i]
    if(x<200||x>310||z< -140||z> -75)continue
    const p=byPoint.get(x+','+z)
    if(p)road.points[i]=p
  }
}
