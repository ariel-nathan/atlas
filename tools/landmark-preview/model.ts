import {MeshBuilder,VERTEX_STRIDE,type V3} from '../../src/mesh.ts'
import {add,sub,mul,rad} from '../../src/math.ts'

export type Model={name:string,year:number,lon:number,lat:number,build:(m:MeshBuilder)=>void}
export function prepare(model:Model){
  if(typeof model?.name!=='string'||!model.name.trim()||typeof model.build!=='function'||
    !Number.isInteger(model.year)||!model.year||!(Math.abs(model.lon)<=180&&Math.abs(model.lat)<=90)||
    !Number.isFinite(model.lon)||!Number.isFinite(model.lat))throw Error('Export a default landmark with name, year, lon, lat and build(mesh).')
  const m=new MeshBuilder()
  model.build(m)
  const {vertices,indices}=m.build()
  if(!vertices.length||!indices.length||!vertices.every(Number.isFinite))throw Error('The model must contain finite geometry.')
  const low:V3=[Infinity,Infinity,Infinity],high:V3=[-Infinity,-Infinity,-Infinity]
  for(let i=0;i<vertices.length;i+=VERTEX_STRIDE)for(let j=0;j<3;j++){
    low[j]=Math.min(low[j],vertices[i+j]);high[j]=Math.max(high[j],vertices[i+j])
  }
  const size=sub(high,low),center=mul(add(low,high),.5),radius=Math.hypot(...size)*.5
  // Grid indices come last so the same buffers can show below-grade foundations.
  const extent=Math.hypot(...center)+radius*8
  const scene=new MeshBuilder().append({vertices,indices})
  scene.material=-1
  scene.quad([-extent,0,-extent],[-extent,0,extent],[extent,0,extent],[extent,0,-extent],0)
  return {size,center,radius,count:indices.length,...scene.build()}
}

export type Pose=[number,number,number,number,number,number] // focus XYZ, range, azimuth and elevation in degrees
export const fov=43*rad
export function fit(center:V3,radius:number,aspect:number):Pose{
  const distance=radius*1.25/Math.sin(Math.atan(Math.tan(fov/2)*Math.min(1,aspect)))
  return [...center,distance,33,22]
}
export function poseFrom(hash:string):Pose|undefined{
  if(!hash.startsWith('#view='))return
  const parts=hash.slice(6).split('&')[0].split(',')
  if(parts.length!==6||parts.some(p=>!p.trim()))return
  const pose=parts.map(Number) as Pose
  if(pose.every(n=>Math.abs(n)<=1e6)&&pose[3]>=.05&&Math.abs(pose[5])<=89)return pose
}
export const encode=(pose:Pose,grid=true)=>'#view='+pose.map(x=>+x.toFixed(5)).join(',')+(grid?'':'&grid=0')
