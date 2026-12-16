import type {V3} from './mesh'
export const PI=Math.PI, rad=PI/180, tau=2*PI
export const clamp=(n:number,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n))
export const mix=(a:number,b:number,t:number)=>a+(b-a)*t
export function smooth(a:number,b:number,v:number){const x=clamp((v-a)/(b-a));return x*x*(3-2*x)}
export function add(a:V3,b:V3):V3 {return [a[0]+b[0],a[1]+b[1],a[2]+b[2]]}
export function sub(a:V3,b:V3):V3 {return [a[0]-b[0],a[1]-b[1],a[2]-b[2]]}
export function mul(a:V3,k:number):V3 {return [a[0]*k,a[1]*k,a[2]*k]}
export function dot(a:V3,b:V3) {return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
export function norm(a:V3):V3 {return mul(a,1/Math.max(1e-9,Math.hypot(...a)))}
export function cross(a:V3,b:V3):V3 {return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
export function latlon(lat:number,lon:number):V3 {
  return [Math.sin(lon*rad)*Math.cos(lat*rad),Math.sin(lat*rad),Math.cos(lon*rad)*Math.cos(lat*rad)]
}
export function look(eye:V3,at:V3,up:V3=[0,1,0]){
  const z=norm(sub(eye,at)), x=norm(cross(up,z)), y=cross(z,x)
  return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])
}
export function perspective(fov:number,aspect:number,near:number,far:number){
  const v=1/Math.tan(fov/2),z=far/(near-far)
  return new Float32Array([v/aspect,0,0,0, 0,v,0,0, 0,0,z,-1, 0,0,z*near,0])
}
export function ortho(half:number,near:number,far:number){
  const d=1/(near-far)
  return new Float32Array([1/half,0,0,0, 0,1/half,0,0, 0,0,d,0, 0,0,near*d,1])
}
export function mm(a:Float32Array,b:Float32Array){
  const m=new Float32Array(16)
  for(let j=0;j<16;j+=4)for(let i=0;i<4;i++)
    m[j+i]=a[i]*b[j]+a[i+4]*b[j+1]+a[i+8]*b[j+2]+a[i+12]*b[j+3]
  return m
}
export function project(m:Float32Array,x:number,y:number,z:number,w=innerWidth,h=innerHeight){
  const q=m[3]*x+m[7]*y+m[11]*z+m[15]
  return {x:(1+(m[0]*x+m[4]*y+m[8]*z+m[12])/q)*w*.5,
    y:(1-(m[1]*x+m[5]*y+m[9]*z+m[13])/q)*h*.5,depth:q}
}