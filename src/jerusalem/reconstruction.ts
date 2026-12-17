import {MeshBuilder,type MeshData} from '../mesh.ts'
import {basins,water} from './basins.ts'
import {gradePeriod} from './grading.ts'
import {pastCover,type Mask} from './cover.ts'
import {packPlan,type PlanIndex} from './planindex.ts'
import {profiles,type Relief} from './relief.ts'
import {makeTerrain,terrainGround} from './terrain.ts'
import {fitHouse} from './siting.ts'
import {planting,type Grove} from './planting.ts'
import {trace,connection} from './streets.ts'
import {compressed} from './pack.ts'
import {emitHouse,type House} from './fabric.ts'
import {emitBuilding} from './architecture.ts'
import type {createSpatial} from './spatial.ts'
import type {Period,Style} from './period.ts'
import type {Ground,Plan,Point} from './types.ts'

type Spatial=Awaited<ReturnType<typeof createSpatial>>
export type Region={x:number,y:number,z:number,r:number}
export type Block=MeshData&Region&{paving:number,details:number}
export type Snapshot={
  year:number,land:Relief[],mask:Mask,grove:Grove,
  blocks:Block[],houses:number,sites:number,plan:PlanIndex
}
export type Group={area:Region,houses:House[],style:Style}
export type Built={snapshot:Snapshot,groups:Group[]}

function packet(m:MeshBuilder,area:Region,paving=m.indexCount,details=-1):Block{
  const {vertices,indices}=m.build()
  return {...area,paving,details,vertices:compressed(vertices),indices}
}

function parcel(h:House):Point[]{
  const w=h.w*.5,d=h.d*.5,cos=Math.cos(h.yaw),sin=Math.sin(h.yaw)
  return [[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,z])=>[h.x+x*cos+z*sin,h.z+z*cos-x*sin])
}
function prepareHouses(houses:House[],style:Style,ground:Ground){
  const cells=new Map<number,Group>()
  for(const h of houses){
    const size=175
    const i=Math.floor(h.x/size),j=Math.floor(h.z/size)
    const key=i+256*j
    let group=cells.get(key)
    if(!group){
      const x=(i+.5)*size,z=(j+.5)*size
      group={area:{x,z,y:ground(x,z)+6,r:135},style,houses:[]}
      cells.set(key,group)
    }
    group.houses.push(h)
    const {area}=group
    area.r=Math.max(area.r,Math.hypot(h.x-area.x,h.y-area.y,h.z-area.z)+25)
  }
  return [...cells.values()]
}
export function buildGroup(group:Group,id:number,level:0|1){
  const m=new MeshBuilder()
  for(const h of group.houses)emitHouse(m,h,group.style,level)
  return packet(m,group.area,m.indexCount,id)
}

/** The same routine is exercised by the browser worker and offline QA.
 * Live resources stay in the worker until a whole date is ready for display. */
export function reconstruct(p:Period,raw:Ground,spatial:Spatial):Built{
  const {level,sites}=gradePeriod(p,raw)
  const pools=basins(p,level)
  const land=makeTerrain(pools.ground,8000)
  const ground=terrainGround(land)
  const mask=pastCover(p.zones)
  // In addition to each author's reservation circle, avoid the raised
  // silhouette of large compounds. Ornament and below-grade skirts do
  // not change the planner's input.
  const reservations=sites.filter(s=>s.hull.length>2&&s.reach>s.clear)
    .map(s=>({name:s.name,use:'open' as const,points:s.hull}))
  const houses=spatial.plan({...p,zones:[...p.zones,...reservations]})
    .map(h=>fitHouse(h,p.style,ground)).filter((h):h is House=>h!==undefined)
  const groups=prepareHouses(houses,p.style,ground)
  const blocks:Block[]=[]
  const plan:Plan={
    buildings:(p.buildings??[]).map((b,i)=>({...b,id:i,kind:'stone'})),
    roads:p.routes.map((r,i)=>({id:i,points:r.points,width:r.width,
      kind:r.kind==='wall'?'city_wall':r.kind==='path'?'path':r.kind==='lane'?'footway':'residential'})),
    areas:p.zones.map((s,i)=>({id:i,points:s.points,kind:s.use==='square'?'plaza':s.use})),
    trees:[]
  }
  for(const a of sites){
    const y=ground(a.x,a.z)
    const m=new MeshBuilder()
    m.push(a.x,y,a.z).append(a.mesh).pop()
    const extent=Math.max(a.reach,a.clear)
    blocks.push(packet(m,{x:a.x,y:y+15,z:a.z,r:Math.max(62,extent+24)}))
  }
  function common(m:MeshBuilder,paving=m.indexCount){
    if(!m.indexCount)return
    const {vertices}=m.build()
    let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
    for(let i=0;i<vertices.length;i+=10){
      x0=Math.min(x0,vertices[i]);x1=Math.max(x1,vertices[i])
      y0=Math.min(y0,vertices[i+1]);y1=Math.max(y1,vertices[i+1])
      z0=Math.min(z0,vertices[i+2]);z1=Math.max(z1,vertices[i+2])
    }
    blocks.push(packet(m,{x:(x0+x1)*.5,y:(y0+y1)*.5,z:(z0+z1)*.5,r:Math.hypot(x1-x0,y1-y0,z1-z0)*.5+3},paving))
  }
  for(const pond of pools.ponds){
    const m=new MeshBuilder()
    const custom=pond.name.toLowerCase()==='mamilla pool'&&
      p.landmarks.some(s=>s.id==='wilson-mamilla'||s.id==='mamluk-mamilla')
    water(m,pond,pond.masonry&&!custom)
    common(m)
  }
  if(p.buildings){
    let m=new MeshBuilder()
    for(const [i,b] of p.buildings.entries()){
      emitBuilding(m,{...b,id:i+304,kind:b.kind==='tiled'?'house':'stone'},ground,0)
      if(m.vertexCount>85000){common(m);m=new MeshBuilder()}
    }
    common(m)
  }
  const bridge=sites.find(site=>site.id==='ottoman-bridge'||site.id==='eighteenth-bridge')
  for(const q of p.routes){
    const m=new MeshBuilder()
    const route=connection(q,ground,bridge)
    trace(m,route.q,route.ground,p.year)
    common(m,q.kind==='wall'||q.kind==='aqueduct'?m.indexCount:0)
  }
  for(const [i,g] of groups.entries())blocks.push(buildGroup(g,i,0))
  // Build the locator and vegetation from this date alone. The locator
  // is a schematic index of the reconstruction, never a modern overlay.
  for(const [i,h] of houses.entries())plan.buildings.push({id:-1-i,height:h.floors*3,points:parcel(h)})
  const grove=planting(plan,sites,ground,true)
  for(const a of sites)if(a.hull.length>2)plan.buildings.push({id:plan.buildings.length,points:a.hull,height:14})
  return {groups,snapshot:{year:p.year,blocks,mask,grove,plan:packPlan(plan),land:profiles(land),houses:houses.length,sites:sites.length}}
}

export function bytes(data:MeshData):number{return data.vertices.byteLength+data.indices.byteLength}
