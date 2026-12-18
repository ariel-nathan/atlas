import {generate,init,emit,type Start,type Request} from './urban-tiles.ts'
import {MeshBuilder,type MeshData} from '../mesh.ts'
import {modern} from './modern.ts'
import {renderRiwaq} from './riwaq.ts'
import {renderApproach} from './approach.ts'
import {compressed} from './pack.ts'

export type Site={id:string,x:number,y:number,z:number}
export type MobileStart=Start&{anchors:Site[],first:number[]}
export type Job=Request|{id:number,level:3}
export type Answer=Job&MeshData&{paving:number}
const source=new Map(modern.flatMap(d=>d.landmarks).map(site=>[site.id,site]))
let anchors:Site[]

// Construct authored meshes only at visible anchors. Add placement to the
// stored local float coordinates, just like the desktop MeshBuilder.append.
export function landmark({x,y,z,id}:Site){
  const m=new MeshBuilder()
  source.get(id)!.build(m)
  const local=m.vertexCount
  m.material=0
  if(id==='western-wall')renderApproach(m)
  if(id==='suq-al-qattanin')renderRiwaq(m,x,z)
  const {vertices:raw,indices}=m.build()
  const vertices=compressed(raw)
  for(let k=0;k<local*6;k+=6){
    vertices[k]+=x;vertices[k+1]+=y;vertices[k+2]+=z
  }
  return {vertices,indices,paving:indices.length}
}
function site(id:number){
  const mesh=landmark(anchors[id])
  emit({id,level:3,...mesh},[mesh.vertices.buffer,mesh.indices.buffer])
}

self.onmessage=({data}:{data:MobileStart|Job[]})=>{
  if(Array.isArray(data)){
    for(const job of data)job.level===3?site(job.id):generate(job)
  }else{
    anchors=data.anchors
    // Show the nearest landmark while preparing the survey tile index.
    for(const id of data.first)site(id)
    init(data,true)
  }
}
