import type {MeshBuilder, V3} from '../../../mesh.ts'

export type M = MeshBuilder
export const pi = Math.PI
export const stone = 0xcdb99c, cream = 0xe2cfb0, chalk = 0xe5d9c1
export const ash = 0xa4947b, sand = 0xb7a185, umber = 0x866f55
export const shade = 0x423830, pane = 0x374044, timber = 0x72503c, bronze = 0xa0834d
export const lead = 0x696f74, darkLead = 0x51595e

/** The base is the first vertical coordinate. Only coursed stone uses ID 14. */
export function block(m:M, x:number, base:number, z:number, w:number, h:number, d:number,
                      color=stone, yaw=0) {
  const old = m.material
  m.material = 14
  m.box(x,base+h/2,z,w,h,d,color,yaw)
  m.material = old
}

export function drum(m:M,y:number,h:number,r:number,color:number,n=16,top=r) {
  const old = m.material
  m.material = 14
  m.cylinder(0,y+h/2,0,top,r,h,n,color,pi/n)
  m.material = old
}

/** Stand at successive faces of a regular polygon, looking out along local +Z. */
export function facets(m:M,n:number,apothem:number,draw:(i:number,width:number)=>void) {
  const width = 2 * apothem * Math.tan(pi/n)
  for(let i=0;i<n;i++) {
    const a=i*2*pi/n
    m.push(apothem*Math.sin(a),0,apothem*Math.cos(a),a)
    draw(i,width)
    m.pop()
  }
}

export function faces(m:M,w:number,d:number,draw:(i:number,width:number)=>void) {
  for(let i=0;i<4;i++){
    const a=i*pi/2, offset=(i%2?w:d)/2
    m.push(offset*Math.sin(a),0,offset*Math.cos(a),a)
    draw(i,i%2?d:w)
    m.pop()
  }
}

/** Decoration looking south in local coordinates. */
export function panel(m:M,x:number,base:number,z:number,w:number,h:number,c:number) {
  m.quad([x-w/2,base,z],[x+w/2,base,z],[x+w/2,base+h,z],[x-w/2,base+h,z],c)
}

function arc(t:number,w:number,rise:number,point:number) {
  const a=(t-.5)*pi, sx=Math.sin(a)
  return [w*.5*sx,rise*((1-point)*Math.cos(a)+point*(1-Math.abs(sx)))] as const
}

/** A contrasting recessed head. Use relief for close work and flat shaded
 * openings for small or distant windows. All dimensions include the head. */
export function recess(m:M,x:number,y:number,z:number,w:number,h:number,color=pane,
                       point=.38,rise=Math.min(w*.61,h*.47),n=6) {
  const base=y+h-rise
  panel(m,x,y,z,w,h-rise,color)
  for(let i=0;i<n;i++){
    const [a,b]=arc(i/n,w,rise,point), [u,v]=arc((i+1)/n,w,rise,point)
    m.tri([x,base,z],[x+u,base+v,z],[x+a,base+b,z],color)
  }
}

export function light(m:M,x:number,y:number,z:number,w:number,h:number,trim=cream,
                      color=pane,point=.22,grille=false) {
  recess(m,x,y-.11,z+.026,w+.28,h+.29,trim,point)
  recess(m,x,y,z+.048,w,h,color,point)
  panel(m,x,y-.18,z+.07,w+.48,.13,ash)
  if(grille) {
    for(const i of [-1,0,1])panel(m,x+i*w*.244,y,z+.067,.053,h-w*(i?.34:.09),0x8b8b7b)
    for(let i=1;i<=4;i++)panel(m,x,y+h*i/5,z+.072,w*.94,.053,0x9d9788)
  }
}

/** Voussoir strip facing +Z. y is the spring line, w is the clear span. */
export function ring(m:M,x:number,y:number,z:number,w:number,rise:number,border:number,
                     color:number,other=color,point=.38,n=12) {
  const p=(t:number,d:number):V3=>{
    const [a,b]=arc(t,w+2*d,rise+d,point)
    return [x+a,y+b,z]
  }
  for(let i=0;i<n;i++) {
    const a=i/n, b=(i+1)/n
    m.quad(p(a,0),p(b,0),p(b,border),p(a,border),i%2?other:color)
  }
}

/** Through opening with two spandrels and a shaded intrados. The piers
 * occupy the adjacent spans. This intentionally leaves the opening empty. */
export function bay(m:M,w:number,spring:number,rise:number,top:number,depth:number,
                    color=stone,point=.4,n=10) {
  const f=depth/2
  for(let j=0;j<n;j++){
    const [x,a]=arc(j/n,w,rise,point),[u,b]=arc((j+1)/n,w,rise,point)
    const y=spring+a,v=spring+b
    m.quad([x,y,f],[x,y,-f],[u,v,-f],[u,v,f],0x978167)
    const old=m.material
    m.material=14
    m.quad([x,y,f],[u,v,f],[u,top,f],[x,top,f],color)
    m.quad([u,v,-f],[x,y,-f],[x,top,-f],[u,top,-f],color)
    m.material=old
  }
  m.quad([-w/2,top,f],[w/2,top,f],[w/2,top,-f],[-w/2,top,-f],color)
}

export function column(m:M,x:number,y:number,z:number,h:number,r:number,color=cream) {
  m.cylinder(x,y+h*.49,z,r*.87,r,h*.95,8,color)
  m.box(x,y+r*.46,z,r*2.56,r*.94,r*2.56,sand)
  m.cylinder(x,y+h-r*.83,z,r*1.43,r*.9,r*1.23,8,chalk)
  m.box(x,y+h-r*.2,z,r*2.91,r*.48,r*2.91,cream)
}

/** Elliptical sheet roof, with its visible exterior only. The optional
 * painter addresses each band from the rim upward and each meridian
 * from south through east. */
export function dome(m:M,y:number,r:number,h:number,color:number,n=24,bands=6,
                     paint?:(i:number,j:number)=>number,oculus=0) {
  const point=(i:number,j:number):V3=>{
    const a=i%n*2*pi/n, v=Math.acos(oculus/r)*j/bands
    const radius=j===bands ? oculus : r*Math.cos(v)
    return [Math.sin(a)*radius,y+h*Math.sin(v),Math.cos(a)*radius]
  }
  for(let j=0;j<bands;j++)for(let i=0;i<n;i++) {
    const c=paint?paint(i,j):color
    const a=point(i,j), b=point(i+1,j), d=point(i,j+1)
    if(!oculus&&j===bands-1)m.tri(a,b,d,c)
    else m.quad(a,b,point(i+1,j+1),d,c)
  }
}

/** Narrow folded seams along the meridians of a segmented sheet roof.
 * Match the dome's band count to avoid floating above the curved surface. */
export function seams(m:M,y:number,r:number,h:number,n:number,bands:number,oculus=0) {
  for(let i=0;i<n;i++){
    m.push(0,y,0,i*2*pi/n)
    for(let j=0;j<bands;j++){
      const point=(k:number,s:number):V3=>{
        const angle=Math.acos(oculus/r)*k/bands
        return [s*.042,(h+.046)*Math.sin(angle),(r+.046)*Math.cos(angle)]
      }
      m.quad(point(j,-1),point(j,1),point(j+1,1),point(j+1,-1),i%4?0x7a8082:0x818486)
    }
    m.pop()
  }
}

export function finial(m:M,y:number,s=1) {
  m.cylinder(0,y+.8*s,0,.045*s,.08*s,s*1.8,6,bronze)
  for(let i=0;i<3;i++){
    const r=(.18-i*.038)*s
    m.sphere(0,y+s*(.28+i*.46),0,r,r*1.4,r,bronze,6)
  }
  m.push(0,y+1.89*s,0,.55)
  for(const face of [0,pi]){
    m.push(0,0,0,face)
    for(const sign of [-1,1]){
      m.push(0,0,0,0,0,sign<0?pi:0)
      ring(m,0,0,.014*s,.4*s,.22*s,.075*s,bronze,bronze,0,6)
      m.pop()
    }
    m.pop()
  }
  m.pop()
}

export function cross(m:M,y:number,h:number) {
  m.box(0,y+h/2,0,h*.077,h,h*.077,bronze)
  m.box(0,y+h*.7,0,h*.61,h*.078,h*.095,bronze)
}

export function merlons(m:M,w:number,d:number,y:number,spacing:number,h=.74) {
  faces(m,w-.54,d-.54,(_,length)=>{
    const n=Math.max(1,Math.round(length/spacing))
    for(let i=0;i<n;i++)block(m,((i+.5)/n-.5)*length,y,0,length*.66/n,h,.56,stone)
  })
}

export function hip(m:M,y:number,w:number,d:number,rise:number,color:number) {
  const a=w/2,b=d/2,c=Math.max(0,b-a)
  for(const sign of [1,-1]){
    m.tri([-a*sign,y,b*sign],[a*sign,y,b*sign],[0,y+rise,c*sign],color)
    const left:V3=[a*sign,y,b*sign],right:V3=[a*sign,y,-b*sign],peak:V3=[0,y+rise,-c*sign]
    if(c)m.quad(left,right,peak,[0,y+rise,c*sign],color)
    else m.tri(left,right,peak,color)
  }
}
