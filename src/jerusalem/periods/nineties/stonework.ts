import type {MeshBuilder as Mesh,V3} from '../../../mesh.ts'
import type {Point} from '../../types.ts'

export const pi=Math.PI
export const stone=0xc2aa8b, honey=0xbaa181, light=0xd8c7a8, shell=0xe3d4b7
export const ochre=0xac8763, shade=0x8c725a, joint=0x705e50, flags=0xc8b99f
export const shadow=0x423932, glass=0x3d5055, iron=0x4a4a43, bronze=0x84613a
export const lead=0x626974, zinc=0x9cabb0, terracotta=0xa95035, gold=0xd7a948
export const green=0x3e6961, turquoise=0x3f899b, tile=0x315a83, navy=0x2d4965

/** Build with the city's ashlar shader, isolating each visit and transform. */
export function masonry(draw:(m:Mesh)=>void,angle=0){
  return (m:Mesh)=>{
    const previous=m.material
    m.material=14
    m.push(0,0,0,angle)
    draw(m)
    m.pop()
    m.material=previous
  }
}

/** Solid block specified at its foot. */
export function block(m:Mesh,x:number,y:number,z:number,w:number,h:number,d:number,c=stone){
  m.box(x,y+h/2,z,w,h,d,c)
}

export function round(m:Mesh,x:number,y:number,z:number,r:number,h:number,c:number,n=12,rt=r){
  m.cylinder(x,y+h/2,z,rt,r,h,n,c,pi/n)
}

/** Lathed profile of [height, radius]. The last ring may collapse to a point.
 * Stripes are raised seams, following the face angles and the changing radius. */
export function shellOf(m:Mesh,x:number,y:number,z:number,profile:Point[],n:number,c:number,
                        seam?:number,step=2){
  const prior=m.material
  m.material=0
  m.push(x,y,z)
  const at=(i:number,h:number,r:number):V3=>[Math.sin(i*2*pi/n)*r,h,Math.cos(i*2*pi/n)*r]
  for(let j=1;j<profile.length;j++){
    const [h,r]=profile[j-1],[u,s]=profile[j]
    for(let i=0;i<n;i++){
      const a=at(i,h,r),b=at(i+1,h,r)
      if(s===0)m.tri(a,b,[0,u,0],c)
      else m.quad(a,b,at(i+1,u,s),at(i,u,s),c)
      if(seam!==undefined&&i%step===0&&s>.18){
        const q=Math.min(.155,n*.014/(r+s))
        m.quad(at(i-q,h,r+.048),at(i+q,h,r+.048),at(i+q,u,s+.048),at(i-q,u,s+.048),seam)
      }
    }
  }
  m.pop()
  m.material=prior
}

export function cap(m:Mesh,x:number,y:number,z:number,r:number,rise:number,c:number,n=12,
                    seam?:number,stop=0){
  const profile:Point[]=[]
  const bands=Math.max(3,Math.floor(n*.26)),end=Math.acos(stop/r)
  for(let j=0;j<bands;j++){
    const f=j*end/bands
    profile.push([rise*Math.sin(f),r*Math.cos(f)])
  }
  profile.push([rise*Math.sin(end),stop])
  shellOf(m,x,y,z,profile,n,c,seam)
}

/** Flat coloured detail, on a wall facing local +z. */
export function panel(m:Mesh,x:number,y:number,z:number,w:number,h:number,c:number){
  const material=m.material
  m.material=0
  const a=x-w/2,b=x+w/2
  m.quad([a,y,z],[b,y,z],[b,y+h,z],[a,y+h,z],c)
  m.material=material
}

export function lightwell(m:Mesh,x:number,y:number,z:number,w:number,h:number,c=glass,crown=.33){
  const old=m.material
  m.material=0
  const r=w/2,b=y+h-w*crown
  panel(m,x,y,z,w,b-y,c)
  for(let i=0;i<6;i++){
    const a=i*pi/6,t=(i+1)*pi/6
    m.tri([x,b,z],[x+r*Math.cos(a),b+w*crown*Math.sin(a),z],[x+r*Math.cos(t),b+w*crown*Math.sin(t),z],c)
  }
  m.material=old
}

/** A true vaulted opening. Angles parameterize the intrados, leaving the
 * floor and the centre clear. Optional flat crown closes a supporting wall. */
export function arch(m:Mesh,x:number,spring:number,z:number,r:number,rise:number,ring:number,
                     depth:number,c=light,n=12,top?:number,point=0){
  const front=z+depth/2,back=z-depth/2
  const p=(i:number,border:number,plane:number):V3=>{
    const a=pi*i/n,k=Math.cos(a)
    return [x+(r+border)*k,spring+(rise+border)*Math.sin(a)*(1-point*Math.abs(k)),plane]
  }
  for(let i=0;i<n;i++){
    const a=p(i,0,front),b=p(i+1,0,front),u=p(i,ring,front),v=p(i+1,ring,front)
    const A=p(i,0,back),B=p(i+1,0,back),U=p(i,ring,back),V=p(i+1,ring,back)
    const tint=i%5===2?stone:i%5===3?shell:c
    m.quad(u,v,b,a,tint).quad(V,U,A,B,tint)
    m.quad(a,b,B,A,honey)
    if(top!=null){
      m.quad(u,[u[0],top,front],[v[0],top,front],v,stone)
      m.quad(V,[V[0],top,back],[U[0],top,back],U,stone)
    }else m.quad(U,V,v,u,c)
  }
  if(top!=null){
    const x0=x-r-ring,x1=x+r+ring
    m.quad([x0,top,front],[x1,top,front],[x1,top,back],[x0,top,back],light)
  }
}

export function arcade(m:Mesh,x:number,y:number,z:number,count:number,pitch:number,spring:number,
                       depth:number,rise=pitch*.39,pier=.55,point=0){
  const start=x-pitch*count/2
  for(let i=0;i<=count;i++){
    const a=start+i*pitch
    block(m,a,y,z,pier,spring,depth,honey)
    block(m,a,y+spring-.23,z,pier+.26,.23,depth+.17,light)
    if(i<count)arch(m,a+pitch/2,y+spring,z,(pitch-pier)/2,rise,pier/2,depth,light,8,
      y+spring+rise+pier*.5+.27,point)
  }
}

/** Repeating frontage, with dark reveals and a continuous sill. */
export function windows(m:Mesh,x:number,y:number,z:number,num:number,pitch:number,w:number,h:number,
                        c=glass,arched=false){
  for(let i=0;i<num;i++){
    const a=x+(i-(num-1)*.5)*pitch
    if(arched)lightwell(m,a,y,z+.028,w,h,c)
    else panel(m,a,y,z+.028,w,h,c)
    panel(m,a,y,z+.043,w,.12,light)
    panel(m,a-w/2,y,z+.043,.093,arched?h*.69:h,joint)
  }
}

export function cross(m:Mesh,x:number,y:number,z:number,h:number){
  const prev=m.material
  m.material=0
  block(m,x,y,z,h*.066,h,h*.065,bronze)
  block(m,x,y+h*.61,z,h*.58,h*.07,h*.07,gold)
  m.material=prev
}

export function finial(m:Mesh,x:number,y:number,z:number,h:number,angle=.6){
  const prev=m.material
  m.material=0
  m.push(x,y,z,angle)
  round(m,0,-.06,0,h*.036,h*.89,bronze,7,h*.012)
  for(const f of [.17,.37,.55])m.sphere(0,f*h,0,(.109-.081*f)*h,h*.093,(.109-.081*f)*h,gold,8)
  for(let i=0;i<12;i++){
    const a=pi*(i+6)/8,b=pi*(i+7)/8
    const cut=(t:number,v:number):V3=>[Math.cos(t)*h*(.122-v),h*(.88+v*.69+Math.sin(t)*(.122-v)),0]
    const q=cut(a,0),w=cut(b,0),s=cut(b,.033),t=cut(a,.033)
    m.quad(q,w,s,t,gold).quad(t,s,w,q,gold)
  }
  m.pop()
  m.material=prev
}

/** Low stepped parapet on freestanding masonry. */
export function crown(m:Mesh,x:number,y:number,z:number,w:number,d:number){
  block(m,x,y,z,w+.24,.27,d+.24,light)
  for(const dir of [-1,1])for(const swap of [true,false]){
    m.push(x,y+.26,z,(swap?pi/2:0)+(dir<0?pi:0))
    const span=swap?d:w,line=((swap?w:d)-.54)/2,count=Math.ceil(span/2.15)
    block(m,0,0,line,span,.56,.59,stone)
    for(let j=0;j<count;j++)block(m,span*((j+.5)/count-.5),.56,line,.56*span/count,.74,.58,honey)
    m.pop()
  }
}

export function palm(m:Mesh,x:number,y:number,z:number,h:number){
  const old=m.material
  m.material=0
  round(m,x,y-.27,z,.31,h+.27,0x816044,7,.24)
  for(let i=0;i<12;i++){
    const a=i*2.4,r=h*(.32+.064*(i%3)),rise=2-(i%3)
    m.push(x,y+h,z,a)
    const root:V3=[0,0,0],tip:V3=[0,rise-1.5,r],left:V3=[-.48,rise,r*.56],right:V3=[.48,rise,r*.56]
    const c=i%3===1?0x65804a:0x526b3f
    m.tri(root,left,right,c).tri(right,left,tip,c)
    m.tri(right,left,root,c).tri(tip,left,right,c)
    m.pop()
  }
  m.material=old
}
