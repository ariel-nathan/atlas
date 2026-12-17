import type { MeshBuilder, V3 } from '../../../mesh.ts'
import type { Point } from '../../types.ts'
export type M = MeshBuilder
export const pi=Math.PI
export const stone=0xc5ad8e, pale=0xddc9a8, ash=0xb39a7f, ochre=0xa27c5e, shade=0x52483d
export const glass=0x465456, iron=0x48463e, wood=0x77543b, lead=0x686f70, zinc=0x898f8b

/** Local +z is the outward normal of a façade. Heights in this file are
 * measured at the bottom of a part, with cornices projecting beyond it. */
export function block(m:M,x:number,y:number,z:number,w:number,h:number,d:number,color=stone,material=14) {
  m.material=material
  m.box(x,y+h/2,z,w,h,d,color)
}
export function tier(m:M,x:number,y:number,z:number,r:number,h:number,color:number,n=16,top=r,mat=14,yaw=pi/n) {
  m.material=mat
  m.cylinder(x,y+h/2,z,top,r,h,n,color,yaw)
}
export function row(n:number,pitch:number,each:(x:number,i:number)=>void) {
  for(let i=0;i<n;i++) each((i-(n-1)*.5)*pitch,i)
}
export function around(m:M,n:number,r:number,each:(i:number)=>void,start=0) {
  for(let i=0;i<n;i++){
    const a=start+2*pi*i/n
    m.push(r*Math.sin(a),0,r*Math.cos(a),a)
    each(i)
    m.pop()
  }
}
export function facade(m:M,w:number,d:number,each:(width:number,i:number)=>void) {
  around(m,4,0,i=>{
    m.push(0,0,(i%2?w:d)/2)
    each(i%2?d:w,i)
    m.pop()
  })
}

/** A shallow recess with a shadowed soffit and projecting sill. */
export function light(m:M,x:number,y:number,w:number,h:number,col=glass,sill=true,z=.04) {
  m.material=0
  m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],col)
  m.quad([x-w/2,y+h*.92,z+.01],[x+w/2,y+h*.92,z+.01],[x+w/2,y+h,z+.01],[x-w/2,y+h,z+.01],shade)
  if(sill) block(m,x,y-.13,z,w+.22,.15,.24,pale)
}

/** Round or stilted arches, drawn from the springing line. Closed lights
 * use a thin stone archivolt. The openings of arcades remain empty. */
export function windowArch(m:M,x:number,y:number,w:number,h:number,col=glass,rim=pale,z=.06,
                           rise=w*.5,n=6,thickness=.15) {
  const spring=y+h-rise, r=w/2
  light(m,x,y,w,h-rise,col,false,z)
  for (const sign of [-1,1]) {
    const e=x+sign*r
    m.material=14
    m.quad([e-thickness*.5,y,z+.03],[e+thickness*.5,y,z+.03],
           [e+thickness*.5,spring,z+.03],[e-thickness*.5,spring,z+.03],rim)
  }
  function arc(i:number,t:number):V3 {
    return [x+(r+t)*Math.cos(pi*i/n),spring+(rise+t)*Math.sin(pi*i/n),z+(t!==0?.03:0)]
  }
  for(let i=0;i<n;i++){
    m.material=0
    m.tri([x,spring,z],arc(i,0),arc(i+1,0),col)
    m.material=14
    m.quad(arc(i,-thickness/2),arc(i,thickness/2),arc(i+1,thickness/2),arc(i+1,-thickness/2),rim)
  }
}
export function arcade(m:M,n:number,pitch:number,spring:number,rise:number,depth:number,
                       col=stone,pier=.62,steps=6) {
  const r=(pitch-pier)*.5, z=depth*.5, top=spring+rise+.28
  row(n+1,pitch,(x,i)=>{
    const end=i===0||i===n
    if(end) block(m,x,0,0,pier,spring,depth,col)
    else tier(m,x,0,0,pier*.52,spring,pale,7)
    block(m,x,0,0,pier+.2,.34,depth+.16,ash)
    block(m,x,spring-.22,0,pier+.26,.32,depth+.16,pale)
  })
  m.material=14
  row(n,pitch,x=>{
    for (let i=0;i<steps;i++){
      const a=i*pi/steps,b=(i+1)*pi/steps
      const x0=x-r*Math.cos(a), x1=x-r*Math.cos(b)
      const h0=spring+rise*Math.sin(a), h1=spring+rise*Math.sin(b)
      m.quad([x0,h0,z],[x1,h1,z],[x1,top,z],[x0,top,z],col)
       .quad([x1,h1,-z],[x0,h0,-z],[x0,top,-z],[x1,top,-z],col)
       .quad([x0,h0,-z],[x1,h1,-z],[x1,h1,z],[x0,h0,z],ash)
    }
  })
  row(n+1,pitch,x=>block(m,x,spring,0,pier,top-spring,depth,col))
  block(m,0,top,0,n*pitch+pier+.32,.31,depth+.36,pale)
}

/** A hemispherical or flattened shell, with a full-width eaves band and
 * optional radial seams. The last band closes to a single apex. */
export function dome(m:M,x:number,y:number,z:number,r:number,h:number,col:number,n=16,bands=5,
                     rib?:number) {
  const at=(i:number,j:number,extra=0):V3=>{
    const a=2*pi*i/n,b=.5*pi*j/bands
    const radius=(r+extra)*Math.cos(b)
    return [x+radius*Math.sin(a),y+(h+extra)*Math.sin(b),z+radius*Math.cos(a)]
  }
  tier(m,x,y-.22,z,r+.08,.24,col,n,r+.08,0,0)
  m.material=0
  for (let i=0;i<n;i++) {
    for(let j=0;j<bands;j++){
      if(j===bands-1) m.tri(at(i,j),at(i+1,j),[x,y+h,z],col)
      else m.quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),col)
      if(rib!==undefined&&i%2===0) m.beam(at(i,j,.035),at(i,j+1,j===bands-1?-.05:.035),.095,rib)
    }
  }
}

export function cross(m:M,x:number,y:number,z:number,h:number,col=iron) {
  block(m,x,y,z,h*.075,h,h*.08,col,0)
  block(m,x,y+h*.62,z,h*.62,h*.08,h*.08,col,0)
}
export function finial(m:M,x:number,y:number,z:number,h=3) {
  tier(m,x,y,z,.12,h,0x91713c,7,.07,0)
  m.material=0
  for(const q of [.18,.37,.53]) m.sphere(x,y+q*h,z,.32,.31,.32,0xb59954,7)
  const r=h*.23
  for(let i=0;i<8;i++){
    const a=i*pi/8,b=(i+1)*pi/8
    m.beam([x+r*Math.cos(a),y+h-r*Math.sin(a),z],[x+r*Math.cos(b),y+h-r*Math.sin(b),z],.126,0xc6a156)
  }
}
export function cypress(m:M,x:number,y:number,z:number,h:number) {
  tier(m,x,y-.45,z,.21,h*.37,wood,6,.16,0)
  tier(m,x,y+h*.17,z,h*.116,h*.34,0x4c6040,7,h*.131,0)
  tier(m,x,y+h*.51,z,h*.131,h*.49,0x556d46,7,.09,0)
}

/** Convex, clockwise on the map, positive wall batter by extending
 * the bottom edge outwards. No extra footprint top over the datum. */
export function terrace(m:M,points:Point[],bottom:number,y:number,top:number,side=ash) {
  const point=([u,v]:Point,h:number):V3=>[u,h,v]
  m.material=14
  for(let i=1;i<points.length-1;i++)
    m.tri(point(points[0],y),point(points[i+1],y),point(points[i],y),top)
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length]
    m.quad(point(b,bottom),point(a,bottom),point(a,y),point(b,y),side)
  }
}
export function edge(m:M,a:Point,b:Point,draw:(length:number)=>void) {
  m.push((a[0]+b[0])/2,0,(a[1]+b[1])/2,Math.atan2(a[1]-b[1],b[0]-a[0]))
  draw(Math.hypot(a[0]-b[0],a[1]-b[1]))
  m.pop()
}
