import type {MeshData} from '../mesh.ts'
import {clamp} from '../math.ts'

const R=128, W=2*R+1, SIZE=W*W, LEVELS=12
export const terrainRadius=R*2**(LEVELS-1)
export type Grade=(x:number,z:number,raw:number)=>number
export const surveyPath='/survey/amboise/'
export async function readSurvey(edit?:Grade) {
  const data=await Promise.all(['height.bin','ellipsoid.bin'].map(async file=>{
    const r=await fetch(surveyPath+file)
    if(!r.ok)throw new Error('Missing survey asset '+file)
    return new Int16Array(await r.arrayBuffer())
  }))
  return new Survey(data[0],data[1],edit)
}

function shiftAt(deltas:Int16Array,level:number,u:number,v:number,component:number){
  const base=((level-5)*129*129+(v>>1)*129+(u>>1))*3+component
  const bx=(u&1)*3,by=(v&1)*387
  return (deltas[base]+deltas[base+bx]+deltas[base+by]+deltas[base+bx+by])/(level===11?100:400)
}

// Collapse the odd outside vertices onto the matching 2 m, 4 m, ... edge.
// This is a static stitched surface. No camera-distance swap or skirts.
export function indicesForRing(solid:boolean) {
  const ids=new Uint32Array((W-1)*(W-1)*6)
  const index=(u:number,v:number)=>{
    if(v===0||v===W-1)u&=~1
    if(u===0||u===W-1)v&=~1
    return u+v*W
  }
  let n=0
  for(let v=0;v<W-1;v++)for(let u=0;u<W-1;u++){
    if(!solid&&u>=R/2&&u<3*R/2&&v>=R/2&&v<3*R/2)continue
    const a=index(u,v),b=index(u+1,v),c=index(u,v+1),d=index(u+1,v+1)
    ids[n++]=a;ids[n++]=c;ids[n++]=b
    ids[n++]=b;ids[n++]=c;ids[n++]=d
  }
  return ids.slice(0,n)
}

export class Survey {
  values:Float32Array
  corrections:Int16Array
  constructor(raw:Int16Array,corrections:Int16Array,edit?:Grade) {
    if(raw.length!==SIZE*LEVELS||corrections.length!==129*129*7*3)throw Error('Incomplete Amboise survey')
    this.corrections=corrections
    this.values=new Float32Array(raw.length)
    for(let l=LEVELS-1;l>=0;l--){
      const step=2**l, unit=l>8?.1:.01
      for(let v=0;v<W;v++)for(let u=0;u<W;u++){
        const i=l*SIZE+v*W+u
        let h=raw[i]*unit-52
        if(edit&&l<4)h=edit((u-R)*step,(v-R)*step,h)
        // Match coarser boundary samples, including relief and sub-centimetre edits.
        if(l<LEVELS-1&&(u===0||u===2*R||v===0||v===2*R)){
          const base=(l+1)*SIZE+(R/2+(v>>1))*W+R/2+(u>>1)
          h=(this.values[base]+this.values[base+(u&1)+(v&1)*W])*.5
        }
        this.values[i]=h
      }
    }
  }
  // Triangle interpolation agrees with the same diagonal as the index buffer.
  height=(x:number,z:number)=>{
    const extent=Math.max(Math.abs(x),Math.abs(z))
    const level=extent<=R?0:clamp(Math.ceil(Math.log2(extent/R)),0,LEVELS-1)
    const step=1<<level
    const u=clamp(x/step+R,0,2*R-1e-7),v=clamp(z/step+R,0,2*R-1e-7)
    const a=u|0,b=v|0,ix=u-a,iz=v-b,i=level*SIZE+b*W+a,h=this.values
    const value=ix+iz<=1?h[i]*(1-ix-iz)+ix*h[i+1]+iz*h[i+W]:
      h[i+W+1]*(ix+iz-1)+(1-iz)*h[i+1]+(1-ix)*h[i+W]
    return value-(x*x+z*z)/12750000
  }
  position(level:number,u:number,v:number){
    const spacing=2**level
    const x=(u-R)*spacing,z=(v-R)*spacing
    const h=this.values[SIZE*level+v*W+u]
    let px=x,py=h-(x*x+z*z)/12750000,pz=z
    if(level>=5){
      px+=shiftAt(this.corrections,level,u,v,0)+h*x/6380000
      py+=shiftAt(this.corrections,level,u,v,1)-h*(x*x+z*z)/(2*6380000**2)
      pz+=shiftAt(this.corrections,level,u,v,2)+h*z/6380000
    }
    return [px,py,pz] as const
  }
  meshes():MeshData[] {
    const meshes:MeshData[]=[]
    const solid=indicesForRing(true),ring=indicesForRing(false)
    for(let l=0;l<LEVELS;l++){
      const step=2**l,vertices=new Float32Array(SIZE*10)
      const last=meshes[l-1]?.vertices
      for(let v=0;v<W;v++)for(let u=0;u<W;u++){
        const j=v*W+u,idx=j*10
        const x=(u-R)*step,z=(v-R)*step
        const [gx,gy,gz]=this.position(l,u,v)
        const left=this.height(x-step,z),right=this.height(x+step,z)
        const front=this.height(x,z+step),back=this.height(x,z-step)
        const dx=left-right,dz=back-front,k=1/Math.hypot(dx,step*2,dz)
        vertices[idx]=gx;vertices[idx+1]=gy;vertices[idx+2]=gz
        vertices[idx+3]=dx*k;vertices[idx+4]=step*2*k;vertices[idx+5]=dz*k
        vertices[idx+6]=x;vertices[idx+7]=this.values[l*SIZE+j];vertices[idx+8]=z
        vertices[idx+9]=13
        // Copy shared vertices byte-for-byte, including normals and GIS deltas.
        if(last&&Math.max(Math.abs(u-R),Math.abs(v-R))===R/2){
          const from=((2*v-R)*W+2*u-R)*10
          for(let k=0;k<10;k++)last[from+k]=vertices[idx+k]
        }
      }
      meshes.push({vertices,indices:l===0?solid:ring})
    }
    return meshes
  }
}
