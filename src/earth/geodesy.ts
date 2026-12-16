import {add, cross, dot, latlon, look, mm, mul, norm, perspective, rad, smooth, sub} from '../math.ts'
import type {V3} from '../mesh.ts'

/**
 * The survey and the simulation share metres. The local frame follows the
 * Lambert-93 grid at the town gate. Our Earth axes are (ECEF Y, Z, X), to put
 * north on +Y. Only differences from the survey origin go into ground buffers.
 */
export const WGS84 = {a:6378137, f:1/298.257223563}
export const AMBOISE = {
  lat:47.41258273029909, lon:.9840292208700206, elevation:52,
  easting:548000, northing:6703300, scale:.9991727192826644,
  convergence:-1.462804051451499*rad
}
export const ORBIT = 15_000_000
export const maxRange = 28_000_000
export const regionRange = 28_000
export const groundScale = 1/AMBOISE.scale
export const ecc = WGS84.f*(2-WGS84.f)
export function earthPosition(lat:number,lon:number,altitude=0):V3 {
  const n=latlon(lat,lon)
  const r=WGS84.a/Math.sqrt(1-ecc*n[1]*n[1])
  return [n[0]*(r+altitude),n[1]*(r*(1-ecc)+altitude),n[2]*(r+altitude)]
}
const origin=earthPosition(AMBOISE.lat,AMBOISE.lon,AMBOISE.elevation)
const up=latlon(AMBOISE.lat,AMBOISE.lon)
const east=norm(cross([0,1,0],up)),north=cross(up,east)
const c=Math.cos(AMBOISE.convergence),s=Math.sin(AMBOISE.convergence)
const xAxis=add(mul(east,c),mul(north,-s))
const zAxis=add(mul(north,-c),mul(east,-s))
export function localDirection(p:V3):V3 {return [dot(xAxis,p),dot(up,p),dot(zAxis,p)]}
export function earthDirection(p:V3):V3 {
  return add(mul(xAxis,p[0]),add(mul(up,p[1]),mul(zAxis,p[2])))
}
export function world(p:V3):V3 {return add(origin,earthDirection(p))}
export function local(p:V3):V3 {return localDirection(sub(p,origin))}
export function geodetic(p:V3) {
  const dist=Math.hypot(p[0],p[2])
  let lat=Math.atan2(p[1],dist*(1-ecc))
  for(let i=0;i<5;i++){
    const sn=Math.sin(lat)
    lat=Math.atan2(p[1]+WGS84.a*ecc*sn/Math.sqrt(1-ecc*sn*sn),dist)
  }
  // Project onto the geodetic normal. Stable at either pole.
  const h=dist*Math.cos(lat)+p[1]*Math.sin(lat)-WGS84.a*Math.sqrt(1-ecc*Math.sin(lat)**2)
  return {lat:lat/rad,lon:Math.atan2(p[0],p[2])/rad,height:h}
}
/** Orthonormal local axes, transported with the orbit. */
export function geoview(eye:V3, target:V3, anchorLat:number, anchorLon:number, distance:number, fov:number, aspect:number){
  // A user can drag the Earth in orbit. The geographic focus is constrained
  // to the researched settlement as the final approach begins.
  const freedom=smooth(14000,180000,distance)
  const lat=AMBOISE.lat+(anchorLat-AMBOISE.lat)*freedom
  const lon=AMBOISE.lon+(((anchorLon-AMBOISE.lon+180)%360+360)%360-180)*freedom
  const n=latlon(lat,lon), e=norm(cross([0,1,0],n)), k=cross(n,e)
  const shift=local(earthPosition(lat,lon,AMBOISE.elevation))
  const transform=(v:V3)=>add(shift,localDirection(add(mul(n,v[1]),add(mul(e,c*v[0]-s*v[2]),mul(k,-s*v[0]-c*v[2])))))
  const localEye=transform(eye), aim=transform(target)
  const vertical=localDirection(n)
  // Near and far only control depth precision. The focal length, world units
  // and view transform are shared by ray/ellipsoid, terrain and street draws.
  const near=Math.max(.055,distance*Math.min(.18,.004+distance*.000012))
  const far=Math.max(5100,Math.min(48e6,distance*5+2.1e3))
  const proj=perspective(fov,aspect,near,far)
  const vp=mm(proj,look(localEye,aim,vertical))
  const forward=norm(sub(aim,localEye)),right=norm(cross(forward,vertical))
  const screenUp=earthDirection(cross(right,forward))
  const planetEye=mul(world(localEye),1/WGS84.a)
  const globeTarget=mul(world(aim),1/WGS84.a)
  const planetVP=mm(perspective(fov,aspect,near/WGS84.a,Math.max(4,far/WGS84.a)),look(planetEye,globeTarget,n))
  const sun=norm(add(mul(n,.79),add(mul(e,-.77),mul(k,.57))))
  return {eye:localEye, target:aim, vp, planetEye, planetVP, sun, fov, aspect, distance,
    geographic:{near,far,globeTarget,up:screenUp,focus:geodetic(world(aim))}}
}
export type GeoView=ReturnType<typeof geoview>['geographic']
export function metresAcross(d:number, fov:number, heightPixels:number, pixels:number){
  return d*2*Math.tan(fov*.5)*pixels/heightPixels
}
