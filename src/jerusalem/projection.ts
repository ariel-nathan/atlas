import {earthPosition,geodetic,WGS84} from '../earth/geodesy.ts'
import {add,cross,dot,latlon,mul,norm,sub,mm,perspective,look,rad,smooth} from '../math.ts'
import type {V3} from '../mesh.ts'
import {ORIGIN} from './types.ts'

const origin=earthPosition(ORIGIN.lat,ORIGIN.lon,ORIGIN.height)
const up=latlon(ORIGIN.lat,ORIGIN.lon)
const east=norm(cross([0,1,0],up))
const south=cross(east,up)

export function toLocal(v:V3):V3{return [dot(east,v),dot(up,v),dot(south,v)]}
export function toEcef(v:V3):V3{
  return add(add(mul(east,v[0]),mul(up,v[1])),mul(south,v[2]))
}
export function project(lon:number,lat:number,height:number=ORIGIN.height):V3{
  return toLocal(sub(earthPosition(lat,lon,height),origin))
}
export function unproject(x:number,y:number,z:number){
  return geodetic(add(origin,toEcef([x,y,z])))
}
export const FOV=43*rad
export const EARTH=15_000_000

// Calculate both cameras from one double-precision frame. Near the street
// only differences from the survey origin enter the f32 view transform.
export function viewAt(focus:V3,d:number,yaw:number,pitch:number,aspect:number,lon:number,lat:number){
  const t=smooth(12000,230000,d)
  const phi=ORIGIN.lat+(lat-ORIGIN.lat)*t
  const lambda=ORIGIN.lon+(((lon-ORIGIN.lon+540)%360)-180)*t
  const n=latlon(phi,lambda),e=norm(cross([0,1,0],n)),s=cross(e,n)
  const orient=(v:V3)=>add(mul(e,v[0]),add(mul(n,v[1]),mul(s,v[2])))
  const shift=earthPosition(phi,lambda,ORIGIN.height)
  const aim=add(shift,orient(focus))
  const flat=d*Math.cos(pitch)
  const offset=orient([flat*Math.sin(yaw),d*Math.sin(pitch),flat*Math.cos(yaw)])
  const observer=add(aim,offset)
  const right=norm(cross(n,offset)),vertical=norm(cross(offset,right))
  const eye=toLocal(sub(observer,origin))
  const target=toLocal(sub(aim,origin))
  const near=Math.max(.035,d*Math.min(.13,.002+d*.000005))
  const far=Math.min(52e6,Math.max(5800,d*5.5+8000))
  const vp=mm(perspective(FOV,aspect,near,far),look(eye,target,toLocal(n)))
  const world=(p:V3)=>mul(p,1/WGS84.a)
  const {lat:latitude,lon:longitude}=geodetic(aim)
  return {vp,eye,target,d,yaw,pitch,aspect,near,far,fov:FOV,latitude,longitude,
    planetEye:world(observer),planetTarget:world(aim),planetUp:vertical,
    forward:toLocal(mul(offset,-1/d)),right:toLocal(right),vertical:toLocal(vertical)}
}
export type View=ReturnType<typeof viewAt>
