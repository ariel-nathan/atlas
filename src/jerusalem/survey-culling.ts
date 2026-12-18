import type {makeTerrain} from './terrain.ts'
import type {View} from './projection.ts'

type Chunk={start:number,count:number,x:number,z:number}

// Reorder whole triangles once per static survey grid. Every date uses the
// same index ranges and original stitched vertices. Each block's first
// vertex lies in its square, and every other corner is at most one grid
// step outside. Grouping consecutive visible blocks limits draw calls.
export function partitionSurvey({outer,vertices,indices}:ReturnType<typeof makeTerrain>[number],step:number){
  const side=12,width=2*outer/side
  const owners=new Uint8Array(indices.length/3)
  const heads=new Uint32Array(side*side)
  const cell=(q:number)=>Math.min(side-1,Math.floor((outer+q)/width))
  for(let i=0;i<owners.length;i++){
    const v=8*indices[i*3]
    const id=side*cell(vertices[v+2])+cell(vertices[v])
    owners[i]=id
    heads[id]+=3
  }
  const chunks:Chunk[]=[]
  let start=0
  for(let i=0;i<heads.length;i++){
    const count=heads[i]
    if(!count)continue
    const x=(i%side+.5)*width-outer,z=(Math.floor(i/side)+.5)*width-outer
    chunks.push({start,count,x,z})
    heads[i]=start
    start+=count
  }
  const sorted=new Uint32Array(indices.length)
  for(let i=0;i<owners.length;i++){
    const id=owners[i],offset=heads[id]
    sorted[offset]=indices[3*i]
    sorted[offset+1]=indices[3*i+1]
    sorted[offset+2]=indices[3*i+2]
    heads[id]+=3
  }
  return {sorted,partition:{chunks,half:width*.5+step}}
}

// Test camera-relative boxes against the exact projection and the visible
// side of a comparison. Conservative support distances include a small
// margin for f32 rounding. No tessellation or world coordinates change.
export function drawSurvey(pass:GPURenderPassEncoder,v:View,base:{count:number,partition?:ReturnType<typeof partitionSurvey>['partition']},
                           ring:{centerY:number,halfY:number},left:number,right:number){
  const group=base.partition
  if(!group){
    pass.drawIndexed(base.count)
    return base.count/3
  }
  const m=v.eyeVP,{half,chunks}=group
  const y=ring.centerY-v.eye[1]
  const radius=(i:number)=>half*(Math.abs(m[i])+Math.abs(m[i+8]))+ring.halfY*Math.abs(m[i+4])+1
  const rx=radius(0),ry=radius(1),rw=radius(3)
  const lo=rx+Math.abs(left)*rw,hi=rx+Math.abs(right)*rw
  let start=0,end=0,submitted=0
  for(const block of chunks){
    const x=block.x-v.eye[0],z=block.z-v.eye[2]
    const w=x*m[3]+y*m[7]+z*m[11]+m[15]
    if(w+rw<0||w-rw>v.far)continue
    const cx=x*m[0]+y*m[4]+z*m[8]+m[12]
    if(cx<left*w-lo||cx>right*w+hi)continue
    const cy=x*m[1]+y*m[5]+z*m[9]+m[13]
    if(Math.abs(cy)>w+rw+ry)continue
    if(block.start!==end){
      if(end>start)pass.drawIndexed(end-start,1,start)
      start=block.start
    }
    end=block.start+block.count
    submitted+=block.count
  }
  if(end>start)pass.drawIndexed(end-start,1,start)
  return submitted/3
}
