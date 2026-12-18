import {WGS84,ecc} from '../earth/geodesy.ts'
import {rad} from '../math.ts'
import {ORIGIN,type Ground} from './types.ts'

interface TerrainRing {
  vertices:Float32Array
  indices:Uint32Array
  /** Square half-widths in east/south tangent metres. */
  inner:number
  outer:number
}

// Each successive grid doubles the spacing. Keep more samples in the city.
// The interior of each hole is omitted from the row-major vertex array.
const radii=[320,800,1600,3840,8000,11520,17920,30720,61440,122880,320000]
const grids=radii.map((outer,level)=>{
  const inner=radii[level-1]??0, step=2.5*2**level
  const r=outer/step,h=inner/step,w=2*r+1,skip=Math.max(0,2*h-1)
  const count=w*w-skip*skip
  function index(i:number,j:number){
    const full=(j+r)*w+i+r
    if(j<=-h)return full
    if(j>=h)return full-skip*skip
    return full-skip*(j+h-1+(i>=h?1:0))
  }
  return {inner,outer,step,r,h,count,index}
})

// Inverse topocentric conversion (EPSG 9837), rotating ECEF so the origin
// meridian is zero. Keep longitude continuous until the texture is sampled.
const sin0=Math.sin(ORIGIN.lat*rad),cos0=Math.cos(ORIGIN.lat*rad)
const nu=WGS84.a/Math.sqrt(1-ecc*sin0*sin0),ratio=1-WGS84.f
const originX=(nu+ORIGIN.height)*cos0,originZ=(nu*(1-ecc)+ORIGIN.height)*sin0

// Both angular offsets here have |tan| < .063, even at the outer corners.
// The first omitted term of atan(t) is below 2e-12 radians.
function degrees(t:number){
  const q=t*t
  return t*(1-q*(1/3-q*(1/5-q/7)))/rad
}

// Supply a local longitude and latitude origin for the GPU survey grid.
// Adding 35 degrees before float conversion would quantize the map by
// ~36 cm, which becomes visible in the lettering of a large-scale plan.
export function writeAngles(vertices:Float32Array,k:number,x:number,y:number,z:number,relative=false){
  const X=originX+z*sin0+y*cos0, Z=originZ-z*cos0+y*sin0
  const p=Math.sqrt(X*X+x*x)
  const scale=1/Math.sqrt(Z*Z+p*p*ratio*ratio)
  const s=Z*scale,c=p*ratio*scale
  const north=Z+ecc*WGS84.a/ratio*s*s*s, horizontal=p-ecc*WGS84.a*c*c*c
  vertices[k]=(relative?0:ORIGIN.lon)+degrees(x/X)
  vertices[k+1]=(relative?0:ORIGIN.lat)+degrees((north*cos0-horizontal*sin0)/(horizontal*cos0+north*sin0))
}

// Side of this cell facing the hole. Its middle vertex is a shared fine
// sample. The four sides are interleaved after the regular grid vertices.
const TOP=0,BOTTOM=1,LEFT=2,RIGHT=3
function split(i:number,j:number,h:number){
  if(i>=-h&&i<h){
    if(j===h)return TOP
    if(j===-h-1)return BOTTOM
  }else if(j>=-h&&j<h){
    if(i===h)return LEFT
    if(i===-h-1)return RIGHT
  }
  return -1
}
// Surface overlays use the very same grid spacing and stitched diagonals.
// Publish only the horizontal layout, independent of the dated heights.
export const surfaceBands=grids.map(({inner,outer,step,r,h})=>({
  inner,outer,step,r,h,stitch:(i:number,j:number)=>split(i,j,h)
}))
export const stitchSide={top:TOP,bottom:BOTTOM,left:LEFT,right:RIGHT} as const

function midpoint(i:number,j:number,side:number,h:number,count:number){
  return count+4*((side<2?i:j)+h)+side
}

function accumulateNormals(v:Float32Array,t:Uint32Array){
  for(let i=0;i<t.length;i+=3){
    const a=t[i]*8,b=t[i+1]*8,c=t[i+2]*8
    const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
    const u=v[c]-v[a],w=v[c+1]-v[a+1],s=v[c+2]-v[a+2]
    const nx=y*s-z*w,ny=z*u-x*s,nz=x*w-y*u
    for(let j=i;j<i+3;j++){
      const k=t[j]*8
      v[k+3]+=nx
      v[k+4]+=ny
      v[k+5]+=nz
    }
  }
}

/** Static, stitched CCW terrain. Vertex data is x,y,z, nx,ny,nz, lon°,lat°.
 * Ground already includes the displacement from the tangent plane. */
export function makeTerrain(ground:Ground,limit=320000):TerrainRing[]{
  const rings:TerrainRing[]=[]
  for(const [level,g] of grids.entries()){
    if(g.inner>=limit)break
    const {inner,outer,step,r,h,count,index}=g
    const vertices=new Float32Array((count+8*h)*8)
    const indices=new Uint32Array((4*(r*r-h*h)*2+8*h)*3)
    const fine=rings[level-1]?.vertices
    const shared=new Uint32Array(16*h*2)
    let k=0,n=0,p=0
    function vertex(i:number,j:number){
      if(fine&&Math.max(Math.abs(i),Math.abs(j))===h){
        // Inherit the finer side's accumulated face normals as well as its
        // position. After adding this ring's faces, send the sum back.
        const src=grids[level-1].index(i*2,j*2)*8
        for(let q=0;q<8;q++)vertices[k+q]=fine[src+q]
        shared[p++]=src
        shared[p++]=k
      }else{
        const x=i*step,z=j*step,y=Math.fround(ground(x,z))
        if(!Number.isFinite(y))throw new RangeError(`Invalid terrain height at (${x}, ${z})`)
        vertices[k]=x
        vertices[k+1]=y
        vertices[k+2]=z
        writeAngles(vertices,k+6,x,y,z)
      }
      k+=8
    }
    for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
      if(Math.abs(i)<h&&Math.abs(j)<h)continue
      vertex(i,j)
    }
    for(let i=-h;i<h;i++){
      vertex(i+.5,h)
      vertex(i+.5,-h)
      vertex(h,i+.5)
      vertex(-h,i+.5)
    }
    function triangle(a:number,b:number,c:number){
      indices[n++]=a
      indices[n++]=b
      indices[n++]=c
    }
    for(let j=-r;j<r;j++)for(let i=-r;i<r;i++){
      if(i>=-h&&i<h&&j>=-h&&j<h)continue
      const a=index(i,j),b=a+1,c=index(i,j+1),d=c+1
      const side=split(i,j,h)
      if(side===-1){
        triangle(a,c,b)
        triangle(b,c,d)
        continue
      }
      const m=midpoint(i,j,side,h,count)
      if(side===TOP){triangle(a,c,m);triangle(m,c,b)}
      else if(side===LEFT){triangle(a,m,b);triangle(m,c,b)}
      else triangle(a,c,b)
      if(side===BOTTOM){triangle(b,c,m);triangle(b,m,d)}
      else if(side===RIGHT){triangle(b,c,m);triangle(m,c,d)}
      else triangle(b,c,d)
    }
    accumulateNormals(vertices,indices)
    for(let q=0;q<p;q+=2){
      const a=shared[q],b=shared[q+1]
      for(let t=3;t<6;t++)fine[a+t]=vertices[b+t]
    }
    rings.push({vertices,indices,inner,outer})
  }
  for(const {vertices:v} of rings)for(let i=3;i<v.length;i+=8){
    const x=v[i],y=v[i+1],z=v[i+2],scale=1/Math.sqrt(x*x+y*y+z*z)
    v[i]=x*scale
    v[i+1]=y*scale
    v[i+2]=z*scale
  }
  return rings
}

/** Contact heights on the exact triangle planes. Call before transferring
 * the terrain buffers. Only the elevations need to stay on the CPU. */
export function terrainGround(rings:TerrainRing[]|import('./relief.ts').Relief[]):Ground{
  const heights=rings.map(ring=>{
    if('samples' in ring&&ring.samples)return ring.samples.heights
    const packed='values' in ring
    const vertices=packed?ring.values:ring.vertices
    const stride=packed?2:8,offset=packed?0:1
    const y=new Float32Array(vertices.length/stride)
    for(let i=0;i<y.length;i++)y[i]=vertices[stride*i+offset]
    return y
  })
  return (x,z)=>{
    let level=0
    const extent=Math.max(Math.abs(x),Math.abs(z))
    while(level+1<heights.length&&extent>grids[level].outer)level++
    const {step,r,h,count,index}=grids[level],y=heights[level]
    const u=Math.max(-r,Math.min(r,x/step)),v=Math.max(-r,Math.min(r,z/step))
    const i=Math.min(r-1,Math.floor(u)),j=Math.min(r-1,Math.floor(v))
    const fx=u-i,fz=v-j,a=index(i,j),c=index(i,j+1)
    const side=split(i,j,h)
    const diag=1-fx-fz
    // A split replaces the linear edge midpoint with the fine vertex.
    // Its barycentric weight is twice the smaller endpoint weight.
    if(diag>=0){
      const value=diag*y[a]+fx*y[a+1]+fz*y[c]
      if(side!==TOP&&side!==LEFT)return value
      const m=midpoint(i,j,side,h,count)
      return value+Math.min(diag,side===TOP?fx:fz)*(2*y[m]-y[a]-y[side===TOP?a+1:c])
    }
    const value=-diag*y[c+1]+(1-fz)*y[a+1]+(1-fx)*y[c]
    if(side!==BOTTOM&&side!==RIGHT)return value
    const m=midpoint(i,j,side,h,count)
    return value+Math.min(-diag,side===BOTTOM?1-fx:1-fz)*(2*y[m]-y[c+1]-y[side===BOTTOM?c:a+1])
  }
}
