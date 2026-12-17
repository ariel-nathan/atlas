import type {MeshBuilder,V3} from '../mesh.ts'
import type {Ground,Point} from './types.ts'
import {surfaceBands,stitchSide} from './terrain.ts'

// Intersect a convex, clockwise outline with ax + bz <= c. The untouched
// half-plane fast path also preserves existing edge coordinates exactly.
function clip(poly:Point[],a:number,b:number,c:number){
  let outside=0
  for(const p of poly)if(p[0]*a+p[1]*b>c)outside++
  if(!outside)return poly
  const out:Point[]=[]
  if(outside===poly.length)return out
  let p=poly[poly.length-1],d=p[0]*a+p[1]*b-c
  for(const q of poly){
    const e=q[0]*a+q[1]*b-c
    if((d<0&&e>0)||(d>0&&e<0)){
      const t=d/(d-e)
      out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])
    }
    if(e<=0)out.push(q)
    p=q;d=e
  }
  return out
}

/** Keep each road face on a single terrain triangle. Sampling ground
 * just at the kerbs can lose the entire middle of a lane at a ridge.
 * Scan by rows so an oblique road costs only the cells it crosses. */
export function drape(m:MeshBuilder,outline:Point[],ground:Ground,lift:number,color:number){
  let north=Infinity,south=-Infinity,west=Infinity,east=-Infinity
  for(const [x,z] of outline){
    north=Math.min(north,z);south=Math.max(south,z)
    west=Math.min(west,x);east=Math.max(east,x)
  }
  const nearest=Math.max(0,north,-south,west,-east)
  const furthest=Math.max(-north,south,-west,east)
  function face(poly:Point[]){
    if(poly.length<3)return
    const v:V3[]=[]
    for(const p of poly){
      // Canonicalize tiny corner cuts to the coordinates the GPU receives.
      const x=Math.fround(p[0]),z=Math.fround(p[1])
      const prev=v[v.length-1]
      if(!prev||prev[0]!==x||prev[2]!==z)v.push([x,ground(x,z)+lift,z])
    }
    if(v.length<3)return
    if(v[0][0]===v[v.length-1][0]&&v[0][2]===v[v.length-1][2])v.pop()
    const a=v[0]
    for(let i=1;i<v.length-1;i++){
      const b=v[i],c=v[i+1]
      if((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])<=1e-9)continue
      if(i+2<v.length){
        const d=v[i+2]
        if((c[2]-a[2])*(d[0]-a[0])-(c[0]-a[0])*(d[2]-a[2])>1e-9){
          m.quad(a,b,c,d,color);i++;continue
        }
      }
      m.tri(a,b,c,color)
    }
  }
  for(const band of surfaceBands){
    const {inner,outer,step,h,r}=band
    if(nearest>=outer)continue
    if(furthest<=inner)break
    const lastRow=Math.min(r,Math.ceil(south/step))
    for(let j=Math.max(-r,Math.floor(north/step));j<lastRow;j++){
      const z=j*step
      const row=clip(clip(outline,0,1,z+step),0,-1,-z)
      if(row.length<3)continue
      let x0=Infinity,x1=-Infinity
      for(const p of row){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0])}
      const end=Math.min(r,Math.ceil(x1/step))
      for(let i=Math.max(-r,Math.floor(x0/step));i<end;i++){
        if(i>=-h&&i<h&&j>=-h&&j<h)continue
        const x=i*step
        const poly=clip(clip(row,1,0,x+step),-1,0,-x)
        if(poly.length<3)continue
        const side=band.stitch(i,j),diag=x+z+step
        const a=clip(poly,1,1,diag),b=clip(poly,-1,-1,-diag)
        if(side<0){face(a);face(b);continue}
        // The four transition edges connect a midpoint on the fine
        // grid to the opposite vertex on the coarse triangle.
        const nx=side===stitchSide.top||side===stitchSide.bottom?2:1
        const nz=3-nx,low=side===stitchSide.top||side===stitchSide.left
        const c=x*nx+z*nz+(low?step:2*step)
        const half=low?a:b
        face(low?b:a)
        face(clip(half,nx,nz,c))
        face(clip(half,-nx,-nz,-c))
      }
    }
  }
}
