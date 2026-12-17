import {MeshBuilder,type MeshData} from '../mesh.ts'
import {type Building,type Ground,type Point,type Road} from './types.ts'
import {alignMarket,covered,center,upperCourt,type Footprint} from './registration.ts'
import {emitBuilding} from './architecture.ts'
import {emitRoad} from './paving.ts'
import {gateRoad} from './wad.ts'
import {raisedFloor} from './approach.ts'
import {terrainGround} from './terrain.ts'
import {planting} from './planting.ts'
import {compressed} from './pack.ts'
import {decodePlan} from './map.ts'

export type Layer=0|1|2
export type CellInfo={x:number,z:number,radius:number}
type Block=CellInfo&{buildings:Building[],roads:Road[]}
export type Request={id:number,level:Layer}
export type Start={map:ArrayBuffer,heights:Float32Array[],sites:Footprint[],gates:Point[]}
export type Result=Request&MeshData&{paving:number}

const blocks:Block[]=[]
let ground:Ground
let openings:Point[]=[]
const emit=(message:unknown,transfers:Transferable[]=[])=>self.postMessage(message,{transfer:transfers})

function init(input:Start){
  const plan=decodePlan(input.map)
  const base=terrainGround(input.heights.map(vertices=>({vertices,indices:new Uint32Array(),inner:0,outer:0})))
  ground=(x,z)=>raisedFloor(x,z,base(x,z))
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
      groups.set(key,b);blocks.push(b)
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
  emit(blocks.map(({x,z,radius})=>({x,z,radius})))
  const grove=planting(plan,input.sites,ground)
  emit(grove,[grove.items.buffer])
}

function generate({id,level}:Request){
  const block=blocks[id]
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
self.onmessage=({data}:{data:Start|Request[]})=>{
  if(Array.isArray(data))for(const r of data)generate(r)
  else init(data)
}
