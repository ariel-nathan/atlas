import {MeshBuilder,type MeshData} from '../mesh.ts'
import {type Building,type Ground,type Point,type Road} from './types.ts'
import {alignMarket,covered,center,upperCourt,type Footprint} from './registration.ts'
import {emitBuilding} from './architecture.ts'
import {emitRoad} from './paving.ts'
import {gateRoad} from './wad.ts'
import {raisedFloor} from './approach.ts'
import {terrainGround} from './terrain.ts'
import {treeBuffers} from './grove-layout.ts'
import {planting} from './planting.ts'
import {compressed} from './pack.ts'
import {decodePlan} from './map.ts'

export type Layer=0|1|2
export type CellInfo={x:number,z:number,radius:number}
export type Contents={buildings:Building[],roads:Road[]}
type Block=CellInfo&Contents
export type Request={id:number,level:Layer}
export type Start={map:ArrayBuffer,heights:Float32Array[],sites:Footprint[],gates:Point[]}
export type Result=Request&MeshData&{paving:number}

let blocks:(Contents|Compact)[]=[]
let ground:Ground
let openings:Point[]=[]
export const emit=(message:unknown,transfers:Transferable[]=[])=>self.postMessage(message,{transfer:transfers})

// Keep the interpolator in a separate scope. Capturing it in init would
// also keep that function's grouped source arrays alive in JS engines
// which share a closure environment with the temporary cell builder.
const floor=(base:Ground):Ground=>(x,z)=>raisedFloor(x,z,base(x,z))

export function init(input:Start,mobile=false){
  const grouped:Block[]=[]
  const plan=decodePlan(input.map)
  // A mobile viewer can defer opening this worker until the modern date is
  // selected. Keep only its elevations in the same layout as dated terrain.
  const base=mobile?terrainGround(input.heights.map(values=>({values,inner:0,outer:0}))):
    terrainGround(input.heights.map(vertices=>({vertices,indices:new Uint32Array(),inner:0,outer:0})))
  ground=floor(base)
  openings=input.gates
  alignMarket(plan.roads)
  const groups=new Map<number,Block>()
  function cell(x:number,z:number,points:Point[]){
    const size=Math.max(Math.abs(x),Math.abs(z))<2400?160:400
    const i=Math.floor(x/size),j=Math.floor(z/size)
    const key=i+j*256+(size===400?65536:0)
    let b=groups.get(key)
    if(!b){
      b={x:(i+.5)*size,z:(j+.5)*size,radius:size*.72,buildings:[],roads:[]}
      groups.set(key,b);grouped.push(b)
    }
    let d=0
    for(const [px,pz] of points)d=Math.max(d,(px-b.x)**2+(pz-b.z)**2)
    b.radius=Math.max(b.radius,Math.sqrt(d)+20)
    return b
  }
  for(const b of plan.buildings){
    const [cx,cz]=center(b.points)
    if(!covered(b,input.sites,cx,cz))cell(cx,cz,b.points).buildings.push(b)
  }
  for(const way of plan.roads){
    // Separate geometry for the elevated route. The short plaza path runs across finished paving.
    if(way.id===277508271||way.id===748953237||way.id===394161636)continue
    // The covered passage, stairs through the wall and return stairs have their own stone paving.
    if(way.id===291837739||way.id===291837738||way.id===723954927)continue
    if(!gateRoad(way))continue
    const points=way.points
    const p=points[points.length>>1]
    cell(p[0],p[1],points).roads.push(way)
  }
  emit(grouped.map(({x,z,radius})=>({x,z,radius})))
  const grove=planting(plan,input.sites,ground)
  emit(grove,treeBuffers(grove,mobile))
  blocks=mobile?grouped.map(compact):grouped
}

export function generate({id,level}:Request){
  const saved=blocks[id]
  const block='coordinates' in saved?expand(saved):saved
  const m=new MeshBuilder()
  for(const b of block.buildings){
    if(upperCourt(b.id))emitBuilding(m,b,(x,z)=>ground(x,z)+4,0)
    else emitBuilding(m,b,ground,level)
  }
  const paving=m.indexCount
  for(const r of block.roads)emitRoad(m,r,ground,level?1:0,openings)
  const mesh=m.build()
  const vertices=compressed(mesh.vertices)
  const result:Result={id,level,vertices,indices:mesh.indices,paving}
  emit(result,[vertices.buffer,mesh.indices.buffer])
}

// Keep the few strings per cell and one typed array instead of a JS object
// for every vertex of the 8 km extract. Coordinates stay double precision,
// including the adjusted market paths which are not on the source grid.
type Compact={coordinates:Float64Array,kinds:(string|undefined)[]}
export function compact(block:Contents):Compact{
  const values=[block.buildings.length],kinds:(string|undefined)[]=[]
  function add(points:Point[]){
    values.push(points.length)
    for(const [x,z] of points)values.push(x,z)
  }
  for(const b of block.buildings){
    kinds.push(b.kind)
    values.push(b.id,b.height,b.holes?.length??0)
    add(b.points)
    if(b.holes)for(const h of b.holes)add(h)
  }
  for(const r of block.roads){
    kinds.push(r.kind)
    values.push(r.id,r.width,r.oneway?1:0)
    add(r.points)
  }
  return {coordinates:Float64Array.from(values),kinds}
}
export function expand({coordinates:v,kinds}:Compact):Contents{
  const buildings:Building[]=[],roads:Road[]=[]
  let i=1
  function points(){
    const p=new Array<Point>(v[i++])
    for(let j=0;j<p.length;j++)p[j]=[v[i++],v[i++]]
    return p
  }
  for(let j=0;j<v[0];j++){
    const id=v[i++],height=v[i++],n=v[i++],outline=points()
    const holes=n?Array.from({length:n},points):undefined
    buildings.push({id,height,kind:kinds[j],points:outline,holes})
  }
  for(let j=v[0];j<kinds.length;j++){
    const id=v[i++],width=v[i++],oneway=!!v[i++]
    roads.push({id,width,kind:kinds[j]!,points:points(),oneway})
  }
  return {buildings,roads}
}
