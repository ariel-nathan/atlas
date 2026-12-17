import type {MeshBuilder, V3} from '../../../mesh.ts'

export type M = MeshBuilder
export const pi = Math.PI
export const ashlar = 0xc4af90, pale = 0xd4c3a6, edge = 0xe1cfaf, clay = 0xa1654e
export const old = 0xaf9879, dusk = 0x574e47, shade = 0x3b3e3d, glass = 0x4d6468
export const lead = 0x686f75, bronze = 0x8b7147

// Only masonry takes the engine's stone finish. Keep metal, glass and paint smooth.
export function mason(draw:(m:M)=>void){
  return (m:M)=>{
    const saved=m.material
    m.material=14
    draw(m)
    m.material=saved
  }
}
export function smooth(m:M,draw:()=>void){
  const saved=m.material
  m.material=0
  draw()
  m.material=saved
}

export function block(m:M,x:number,z:number,w:number,d:number,base:number,top:number,color=ashlar){
  m.box(x,(base+top)*.5,z,w,top-base,d,color)
}
export function panel(m:M,x:number,y:number,z:number,w:number,h:number,color=shade){
  const a=x-w*.5, b=x+w*.5
  m.quad([a,y,z],[b,y,z],[b,y+h,z],[a,y+h,z],color)
}
export function disc(m:M,x:number,z:number,r:number,low:number,top:number,color:number,n=12){
  m.cylinder(x,(low+top)*.5,z,r,r,top-low,n,color,pi/n)
}

// Revolve a section drawn in radius, height order. Varying the profile gives
// separate roof treatments to the lead domes, aluminum skins and ceramic lid.
export function turn(m:M,section:[number,number][],n:number,color:number,accent=color){
  for(let k=0;k<n;k++){
    const a=2*pi*k/n, b=2*pi*((k+1)%n)/n
    const c=k%2===0 ? color : accent
    const left=(r:number,y:number):V3=>[r*Math.sin(a),y,r*Math.cos(a)]
    const right=(r:number,y:number):V3=>[r*Math.sin(b),y,r*Math.cos(b)]
    for(let j=1;j<section.length;j++){
      const [r0,y0]=section[j-1], [r1,y1]=section[j]
      if(r1===0)m.tri(left(r0,y0),right(r0,y0),[0,y1,0],c)
      else m.quad(left(r0,y0),right(r0,y0),right(r1,y1),left(r1,y1),c)
    }
  }
}
export function cap(m:M,x:number,z:number,y:number,r:number,h:number,c:number,n=12){
  m.push(x,y,z)
  turn(m,[[r,0],[r*.94,h*.35],[r*.72,h*.69],[r*.39,h*.91],[0,h]],n,c)
  m.pop()
}

export function cross(m:M,y:number,h:number){
  m.box(0,y+h*.5,0,h*.09,h,h*.09,bronze)
  m.box(0,y+h*.65,0,h*.55,h*.09,h*.09,bronze)
}
export function crescent(m:M,y:number,h:number){
  smooth(m,()=>{
    m.cylinder(0,y+h*.34,0,h*.018,h*.037,h*.68,8,bronze)
    for(const p of [.14,.36,.56]){
      const r=h*(.106-p*.083)
      m.sphere(0,y+p*h,0,r,r*1.22,r,0xc59a47,8)
    }
    const point=(i:number):V3=>[h*.17*Math.sin(i*.5),y+h*(.84-.17*Math.cos(i*.5)),0]
    for(let i=-5;i<5;i++)m.beam(point(i),point(i+1),h*(.04-.004*Math.abs(i+.5)),0xc89f4b)
  })
}

// Cut a round-headed opening into a flat backing. A raised ring of alternating
// voussoirs catches the sun along the edge. All façade helpers face local +z.
export function light(m:M,x:number,y:number,z:number,w:number,jamb:number,rise:number,
                      inset=shade,rim=0,tone=pale,n=6){
  const r=w*.5, s=y+jamb
  if(jamb>0)panel(m,x,y,z,w,jamb,inset)
  const p=(i:number,t:number,d:number):V3=>[x-(r+t)*Math.cos(i*pi/n),s+(rise+t)*Math.sin(i*pi/n),d]
  const f=z+.09
  if(rim>0&&jamb>0){
    for(const side of [-1,1])block(m,x+side*(r+rim*.5),z,rim,.18,y,s,tone)
  }
  for(let i=0;i<n;i++){
    m.tri([x,s,z],p(i+1,0,z),p(i,0,z),inset)
    if(rim>0){
      m.quad(p(i,0,f),p(i+1,0,f),p(i+1,rim,f),p(i,rim,f),i%2 ? tone : edge)
      m.quad(p(i,0,z),p(i+1,0,z),p(i+1,0,f),p(i,0,f),old)
    }
  }
}

// Freestanding arch, with soffit and both faces. Width is clear span.
export function arch(m:M,x:number,spring:number,z:number,w:number,rise:number,
                     top:number,depth:number,color=ashlar,n=8){
  const a=z+depth*.5, b=z-depth*.5
  const p=(i:number,d:number):V3=>[x-.5*w*Math.cos(i*pi/n),spring+rise*Math.sin(i*pi/n),d]
  for(let i=0;i<n;i++){
    const l=p(i,a), r=p(i+1,a), u=p(i,b), v=p(i+1,b)
    m.quad(l,r,[r[0],top,a],[l[0],top,a],color)
    m.quad(v,u,[u[0],top,b],[v[0],top,b],color)
    m.quad(u,v,r,l,i%2 ? old : ashlar)
  }
  m.quad([x-w*.5,top,a],[x+w*.5,top,a],[x+w*.5,top,b],[x-w*.5,top,b],pale)
}

export function arcade(m:M,count:number,step:number,base:number,spring:number,rise:number,
                       depth:number,pier:number,tone=pale){
  const top=spring+rise+.36, left=-count*step*.5
  for(let i=0;i<=count;i++){
    const x=left+step*i
    block(m,x,0,pier,depth,base,spring,tone)
    block(m,x,0,pier+.22,depth+.18,spring-.3,spring,tone)
    block(m,x,0,pier,depth,spring,top,tone)
    if(i<count)arch(m,x+step*.5,spring,0,step-pier,rise,top,depth,tone)
  }
  block(m,0,0,step*count+pier+.33,depth+.26,top,top+.22,edge)
}
export function flight(m:M,w:number,y:number,d:number,steps:number,base=0){
  const run=d/steps
  for(let i=0;i<steps;i++){
    block(m,0,run*(i+.5),w,run+.015,base-.22,base+y*(1-i/steps),i%2 ? pale : ashlar)
  }
}
export function roof(m:M,x:number,z:number,w:number,d:number,y:number,up:number,finish=clay){
  const a=x-w*.5,b=x+w*.5,f=z+d*.5,r=z-d*.5
  m.quad([a,y,f],[b,y,f],[b,y+up,z],[a,y+up,z],finish)
  m.quad([b,y,r],[a,y,r],[a,y+up,z],[b,y+up,z],finish)
  m.tri([a,y,r],[a,y,f],[a,y+up,z],ashlar)
  m.tri([b,y,f],[b,y,r],[b,y+up,z],ashlar)
}
export function cypress(m:M,x:number,z:number,base:number,h:number){
  smooth(m,()=>{
    m.cylinder(x,base+h*.14,z,.1,.15,h*.32,5,0x655441)
    m.push(x,base,z)
    turn(m,[[.04,h*.15],[h*.103,h*.26],[h*.1,h*.58],[h*.06,h*.81],[0,h]],7,0x44563a,0x4f603e)
    m.pop()
  })
}
