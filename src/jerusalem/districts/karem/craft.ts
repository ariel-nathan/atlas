import type {MeshBuilder, V3} from '../../../mesh.ts'
import type {Point} from '../../types.ts'

export const {PI, sin, cos} = Math
export const sides = [-1, 1]
export const lime = 0xd6bf9e, pale = 0xead8b9, cream = 0xe2ceaa, buff = 0xbfa381
export const ochre = 0xa68461, mortar = 0xac9378, shadow = 0x665745, deep = 0x382f28
export const iron = 0x414546, glass = 0x405660, bronze = 0x82714a, cedar = 0x734531
export const gold = 0xe6ae45, brick = 0xb06143, pewter = 0x71817c
const stones = [0xd8c3a6, 0xcbb597, 0xd6bc98, 0xdac6ac, 0xceb397, 0xd2bda2]
export function sequence(seed: number) {
  return () => (seed = seed*16807 % 2147483647) / 2147483647
}

// Local façades look towards +Z. A thin inlay does not need a rear face.
export function panel(m: MeshBuilder, x: number, y: number, z: number, w: number, h: number, color: number) {
  const a=x-w/2, b=x+w/2, u=y-h/2, v=y+h/2
  m.quad([a,u,z],[b,u,z],[b,v,z],[a,v,z],color)
}

export function strip(m: MeshBuilder, a: Point, b: Point, z: number, w: number, color: number) {
  const dx=b[0]-a[0], dy=b[1]-a[1], k=w/(2*Math.hypot(dx,dy))
  const p=(v:Point,s:number):V3 => [v[0]-s*dy*k,v[1]+s*dx*k,z]
  m.quad(p(a,-1),p(b,-1),p(b,1),p(a,1),color)
}

export function ring(m:MeshBuilder,x:number,y:number,z:number,r:number,width:number,color:number,n=12) {
  const p=(i:number,a:number):V3=>[x+a*cos(i*2*PI/n),y+a*sin(i*2*PI/n),z]
  for(let i=0;i<n;i++) {
    if (width===r) m.tri([x,y,z],p(i,r),p(i+1,r),color)
    else m.quad(p(i,r),p(i+1,r),p(i+1,r-width),p(i,r-width),color)
  }
}

// Stagger the bed joints and stop with a whole stone at each jamb.
export function courses(m:MeshBuilder,w:number,h:number,seed:number,scale=1,tones=stones) {
  const random=sequence(seed)
  let y=0
  while(h-y>.05) {
    let rise=Math.min(h-y,(.324+.184*random())*scale)
    if(h-y-rise<scale*.19) rise=h-y
    let x=-w/2
    while(w/2-x>.05) {
      let length=Math.min(w/2-x,(.55+.8*random())*scale)
      if(w/2-x-length<scale*.34) length=w/2-x
      const tone=tones[Math.floor(random()*tones.length)]
      panel(m,x+length/2,y+rise/2,.016,length-.018,rise-.014,tone)
      x+=length
    }
    y+=rise
  }
}

export function quoins(m:MeshBuilder,x:number,y:number,z:number,h:number,w:number) {
  const n=Math.ceil(h/.52)
  for(let i=0;i<n;i++) {
    const width=w*(i%2?.74:1)
    panel(m,x,y+(i+.5)*h/n,z,width,h/n-.02,i%3===0?lime:cream)
  }
}

// A circular or elliptical archivolt with a real soffit. A bridge can
// close the space above a walk-through arch or an open belfry.
export function arch(m:MeshBuilder,x:number,y:number,z:number,r:number,rise:number,
    w:number,depth:number,face:number,fill?:number,bridge=0,n=10) {
  const p=(i:number,a:number,d:number):V3=>[x+(r+a)*cos(i*PI/n),y+(rise+a)*sin(i*PI/n),z-d]
  for (let i=0;i<n;i++) {
    const a=p(i,0,0), b=p(i+1,0,0), u=p(i,w,0), v=p(i+1,w,0)
    const c=p(i,0,depth), d=p(i+1,0,depth)
    if(fill!==undefined) m.tri([x,y,z-depth],c,d,fill)
    m.quad(a,u,v,b,i%3===1&&face===cream?lime:face)
    if(depth>0) {
      m.quad(a,b,d,c,buff)
      if(bridge>rise+w) {
        const e:V3=[u[0],y+bridge,z], f:V3=[v[0],y+bridge,z]
        m.quad(u,e,f,v,face)
        m.quad(c,d,[d[0],y+bridge,z-depth],[c[0],y+bridge,z-depth],face)
      } else m.quad(u,p(i,w,depth),p(i+1,w,depth),v,lime)
    }
  }
}

export function windowBay(m:MeshBuilder,x:number,y:number,z:number,r:number,h:number,
                          door=false,tint=glass) {
  m.push(x,y,z)
  panel(m,0,h/2,.038,2*r,h,door?cedar:tint)
  const t=Math.min(.219,r*.31)
  arch(m,0,h,.183,r,r,t,.145,cream,door?deep:tint,0,8)
  m.box(0,-.014,.086,2*r+t*2+.13,.115,.29,buff)
  for (const s of sides) {
    m.box(s*(r+t/2),h/2,.091,t,h,.176,pale)
    panel(m,s*(r-.037),h/2,.055,.064,h,shadow)
    if(door) {
      for (let j=0;j<3;j++) {
        const mid=(j+.5)*h/3
        panel(m,s*r*.496,mid,.063,r*.79,h*.271,0x4a3228)
        panel(m,s*r*.496,mid,.071,r*.663,h*.231,0x81543a)
      }
      ring(m,s*.159,h*.48,.093,.082,.033,bronze,8)
    }
  }
  panel(m,0,h/2,.081,.045,h,door?deep:buff)
  for(let i=1;i<=3;i++) {
    strip(m,[0,h],[r*cos(i*PI/4),h+r*sin(i*PI/4)],.076,.043,buff)
    if(!door||i===3) panel(m,0,h*i/3,.09,r*2,.051,buff)
  }
  m.pop()
}

// Walkable upper face with counterclockwise outline as viewed from above.
export function terrace(m:MeshBuilder,outline:Point[],lo:number,y:number,
                        floor:number,wall:number) {
  const at=(i:number,h:number):V3=>[outline[i][0],h,outline[i][1]]
  const n=outline.length
  for(let i=0;i<n;i++) {
    const j=(i+1)%n
    if(i&&j) m.tri(at(0,y),at(i,y),at(j,y),floor)
    m.quad(at(i,lo),at(j,lo),at(j,y),at(i,y),wall)
  }
}

// Parallel courses of cut stone or metal joining concentric profiles.
// Each element gives a height, a radius at that height and the band below.
export type Profile = Array<[height:number,radius:number,color:number]>
export function lathe(m:MeshBuilder,profile:Profile,count:number,phase=0) {
  for(let i=0;i<count;i++) {
    const p=(j:number,k:number):V3=>{
      const [y,r]=profile[j],angle=phase+k*2*PI/count
      return [r*sin(angle),y,r*cos(angle)]
    }
    for(let j=1;j<profile.length;j++) {
      const color=profile[j][2]
      if(profile[j][1]===0) m.tri(p(j-1,i),p(j-1,i+1),p(j,i),color)
      else m.quad(p(j-1,i),p(j-1,i+1),p(j,i+1),p(j,i),color)
    }
  }
}

export function cross(m:MeshBuilder,x:number,y:number,z:number,height:number,tint=bronze) {
  const t=.064*height
  m.box(x,y+height/2,z,t,height,t,tint)
  m.box(x,y+height*.66,z,height*.637,t,t,tint)
}

export function hipRoof(m:MeshBuilder,x:number,y:number,z:number,w:number,d:number,
                        h:number,tint=brick) {
  const a=w/2,b=d/2,neck=Math.min(w,d)*.295
  const c=a-neck,k=b-neck
  m.push(x,y,z)
  m.box(0,0,0,w,.234,d,ochre)
  const y0=.11
  for(let i=0;i<4;i++) {
    const [r,t,u,v]=i%2?[b,a,k,c]:[a,b,c,k]
    m.push(0,0,0,i*PI/2)
    m.quad([-r,y0,t],[r,y0,t],[u,h,v],[-u,h,v],tint)
    const bands=Math.max(4,Math.round(h/.419))
    for(let j=1;j<bands;j++) {
      const s=j/bands,l=r-s*neck,f=t-s*neck,a=y0+(h-y0)*s
      m.quad([-l,a,f+.038],[l,a,f+.038],[l,a+.059,f+.029],
        [-l,a+.059,f+.029],tint===brick?0xcb7552:0x82949a)
    }
    m.beam([r,y0,t],[u,h,v],.133,tint===brick?0xda8961:0x879792)
    m.pop()
  }
  m.box(0,h,0,2*c,.078,2*k,tint)
  m.pop()
}
