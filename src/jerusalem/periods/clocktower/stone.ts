import type {MeshBuilder,V3} from '../../../mesh.ts'
import type {Landmark} from '../../types.ts'

export type M=MeshBuilder
export const pi=Math.PI, tau=2*pi
export const lime=0xd7c29d, buff=0xc3aa85, ashlar=0xb59e7e, honey=0xcdb18a, bone=0xe3d0ac
export const cool=0xadb2ab, lead=0x667582, zinc=0x88939a, red=0xa3583d, tile=0xba724c
export const ebony=0x393430, glass=0x3d4850, cedar=0x734d34, iron=0x474745, brass=0xb8904b
export const sides=[-1,1]

/** Place each model independently. The plan and all shared edges use local east and south metres. */
export function at(id:string,name:string,x:number,z:number,clear:number,range:number,yaw:number,
  note:string,build:Landmark['build']):Landmark{
  return {id:'clocktower-'+id,name,lon:35.231+x/94735,lat:31.777-z/110896,clear,range,yaw,note,build}
}

/** Masonry alone takes the viewer's block texture. Arguments specify lower and upper courses. */
export function stone(m:M,x:number,z:number,bottom:number,top:number,w:number,d:number,c=lime){
  const prev=m.material
  m.material=14
  m.box(x,(top+bottom)/2,z,w,top-bottom,d,c)
  m.material=prev
}
export function body(m:M,x:number,z:number,y:number,w:number,d:number,c=lime,foot=-3){
  stone(m,x,z,foot,y,w,d,c)
  m.box(x,y-.26,z,w+.3,.23,d+.3,bone)
  m.box(x,y+.05,z,w+.16,.16,d+.16,buff)
}

/** Front of a facade is +z. The other three facades turn about the centre. */
export function facades(m:M,w:number,d:number,draw:(width:number,i:number)=>void){
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2).push(0,0,(i%2?w:d)/2)
    draw(i%2?d:w,i)
    m.pop().pop()
  }
}
export function panel(m:M,x:number,y:number,z:number,w:number,h:number,c:number){
  m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],c)
}

/** A circular arch or two intersecting arcs. Samples go from left spring to right spring. */
function arch(r:number,h:number,pointed:boolean,n:number,i:number):[number,number]{
  if(i===0||i===n)return [i?r:-r,0]
  if(i===n/2)return [0,h]
  const a=pointed ? .45 : 0
  const angle=Math.acos(a/(1+a))*2*Math.min(i,n-i)/n
  return [(i<n/2?-1:1)*r*((1+a)*Math.cos(angle)-a),
    h*Math.sin(angle)/Math.sin(Math.acos(a/(1+a)))]
}

/** Blind or glazed arcade with a coloured ring of voussoirs, for an existing wall. */
export function windowBay(m:M,x:number,b:number,z:number,w:number,spring:number,h:number,
  trim=.15,pane=glass,pointed=false,edge=bone,n=6){
  const y=b+spring,r=w/2
  panel(m,x,b,z+.02,w+trim*2,spring,edge)
  panel(m,x,b,z+.035,w,spring,pane)
  for(let i=0;i<n;i++){
    const [ax,ay]=arch(r,h,pointed,n,i),[bx,by]=arch(r,h,pointed,n,i+1)
    const [cx,cy]=arch(r+trim,h+trim,pointed,n,i+1),[dx,dy]=arch(r+trim,h+trim,pointed,n,i)
    m.tri([x,y,z+.035],[x+bx,y+by,z+.035],[x+ax,y+ay,z+.035],pane)
    m.quad([x+ax,y+ay,z+.04],[x+bx,y+by,z+.04],[x+cx,y+cy,z+.04],[x+dx,y+dy,z+.04],i%2?edge:lime)
  }
}

/** Open arches. The piers, intrados and rear face are visible from the other side. */
export function arcade(m:M,count:number,pitch:number,foot:number,spring:number,top:number,
  rise:number,pier:number,depth:number,pointed=false,c=lime,n=8){
  const r=(pitch-pier)/2,z=depth/2,edge=-count*pitch/2
  for(let k=0;k<=count;k++){
    const x=edge+k*pitch
    stone(m,x,0,foot,top,pier,depth,c)
    m.box(x,spring-.11,0,pier+.2,.22,depth+.16,bone)
    m.box(x,foot+.14,0,pier+.16,.28,depth+.12,buff)
  }
  for(let k=0;k<count;k++){
    const x=edge+(k+.5)*pitch
    for(let i=0;i<n;i++){
      const [ax,a]=arch(r,rise,pointed,n,i),[bx,b]=arch(r,rise,pointed,n,i+1)
      const x0=x+ax,x1=x+bx,y0=spring+a,y1=spring+b
      m.quad([x0,y0,z],[x1,y1,z],[x1,top,z],[x0,top,z],c)
      m.quad([x1,y1,-z],[x0,y0,-z],[x0,top,-z],[x1,top,-z],c)
      m.quad([x0,y0,-z],[x1,y1,-z],[x1,y1,z],[x0,y0,z],ashlar)
      const [cx,cy]=arch(r+.15,rise+.15,pointed,n,i+1),[dx,dy]=arch(r+.15,rise+.15,pointed,n,i)
      m.quad([x0,y0,z+.02],[x1,y1,z+.02],[x+cx,spring+cy,z+.02],[x+dx,spring+dy,z+.02],i%2?bone:honey)
    }
  }
  m.box(0,top+.06,0,pitch*count+pier+.18,.18,depth+.18,bone)
}

/** Faceted lathe. Profile is a sequence of [height, radius] pairs from the base upward. */
export function turn(m:M,x:number,z:number,profile:[number,number][],n:number,c:number){
  for(let i=0;i<n;i++){
    const a=tau*i/n,b=tau*(i+1)/n
    const pt=(j:number,t:number):V3=>[x+profile[j][1]*Math.sin(t),profile[j][0],z+profile[j][1]*Math.cos(t)]
    for(let k=1;k<profile.length;k++){
      m.quad(pt(k-1,a),pt(k-1,b),pt(k,b),pt(k,a),c)
    }
  }
}
export function dome(m:M,x:number,z:number,y:number,r:number,h:number,c=lead,n=16){
  turn(m,x,z,[[y,r],[y+h*.34,r*.95],[y+h*.65,r*.78],[y+h*.87,r*.51],
    [y+h*.98,r*.2],[y+h,0]],n,c)
}
export function drum(m:M,x:number,z:number,b:number,h:number,r:number,c=lime,n=12,openings=1){
  m.push(x,b,z)
  m.cylinder(0,h/2,0,r,r,h,n,c,pi/n)
  m.cylinder(0,h,0,r+.15,r+.16,.23,n,bone,pi/n)
  const pitch=2*r*Math.sin(pi/n)/Math.max(1,openings)
  for(let i=0;i<n;i++){
    m.push(0,0,0,tau*i/n)
    for(let k=0;k<openings;k++){
      const w=Math.min(h*.29,pitch*.46)
      windowBay(m,(k-(openings-1)/2)*pitch,h*.18,r*Math.cos(pi/n),w,h*.55,w*.52,.12,glass,false,bone,4)
    }
    m.pop()
  }
  m.pop()
}
export function hip(m:M,x:number,z:number,y:number,w:number,d:number,h:number,c=red,ridge=.65){
  const a=w/2,b=d/2,k=a*ridge
  m.push(x,y,z)
  const sw:V3=[-a,0,b],se:V3=[a,0,b],ne:V3=[a,0,-b],nw:V3=[-a,0,-b]
  const e:V3=[k,h,0],u:V3=[-k,h,0]
  m.quad(sw,se,e,u,c).quad(ne,nw,u,e,c)
  m.tri(se,ne,e,c).tri(nw,sw,u,c)
  m.box(0,-.06,0,w,.12,d,cedar)
  if(k>0)m.box(0,h,0,2*k,.15,.18,c)
  m.pop()
}
export function cross(m:M,x:number,z:number,b:number,h:number,metal=iron){
  m.box(x,b+h*.46,z,.068*h,1.08*h,.068*h,metal)
  m.box(x,b+h*.67,z,.63*h,.063*h,.068*h,metal)
  m.box(x,b+h*.67,z,.068*h,.063*h,.48*h,metal)
}
export function crown(m:M,x:number,z:number,b:number,h:number){
  m.cylinder(x,b+.36*h,z,.024*h,.041*h,.81*h,7,brass)
  for(const [u,r] of [[.16,.105],[.4,.077],[.59,.052]])m.sphere(x,b+h*u,z,h*r,h*r,h*r,brass,7)
  for(const dir of sides){
    let p:V3=[x,b+.76*h,z]
    for(const [u,v] of [[.1,.8],[.13,.91],[.083,1.02]]){
      const q:V3=[x+u*h*dir,b+v*h,z]
      m.beam(p,q,h*.033,brass)
      p=q
    }
  }
}
