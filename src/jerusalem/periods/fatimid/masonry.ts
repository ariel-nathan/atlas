import type {MeshBuilder,V3} from '../../../mesh.ts'

export type Mesh=MeshBuilder
export const pi=Math.PI, tau=2*pi
export const stone=0xcab08a, cream=0xe0cbab, pale=0xe3d6bd, rose=0xbf9578, old=0xab9172
export const earth=0x92765a, cedar=0x764b34, brick=0xab5f40, shadow=0x39312c, lime=0xd8bfa0
export const iron=0x514941, lead=0x707984, rim=0x929ca5, grey=0x525b62, sun=0xe5ba5a
export const jade=0x406e60, green=0x548576, glass=0x203c40, gold=0xb28238, blue=0x2a585b

/** A wall, lintel or floor specified by the levels of its lower and upper faces. */
export function slab(m:Mesh,x:number,z:number,w:number,d:number,y:number,top:number,c=stone) {
  m.box(x,(y+top)/2,z,w,top-y,d,c)
}

export function wall(m:Mesh,x:number,z:number,w:number,d:number,y:number,top:number,c=stone) {
  const a=m.material
  m.material=14
  slab(m,x,z,w,d,y,top,c)
  m.material=a
}

export function frame(m:Mesh,x:number,y:number,z:number,angle:number,fn:()=>void) {
  m.push(x,y,z,angle)
  fn()
  m.pop()
}

/** Repeated local south-facing origins on the apothem of a regular polygon. */
export function around(m:Mesh,n:number,r:number,fn:(i:number)=>void,offset=0) {
  for(let i=0;i<n;i++) {
    const a=offset+i*tau/n
    m.push(r*Math.sin(a),0,r*Math.cos(a),a)
    fn(i)
    m.pop()
  }
}

export function panel(m:Mesh,x:number,y:number,z:number,w:number,h:number,c:number) {
  const l=x-w/2,r=x+w/2
  m.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],c)
}

export function jewel(m:Mesh,x:number,y:number,z:number,w:number,h:number,c:number) {
  m.quad([x-w/2,y,z],[x,y-h/2,z],[x+w/2,y,z],[x,y+h/2,z],c)
}

/** Open span. Each stone has a front, a back and a soffit. With a level top
 * they also carry a spandrel. The spring line passes through the local origin. */
export function arch(m:Mesh,r:number,t:number,d:number,c=cream,accent=stone,n=9,level=0,rise=r) {
  const f=d/2
  function edge(i:number,s:number,z:number):V3 {
    const a=pi*i/n
    return [Math.cos(a)*(r+s),Math.sin(a)*(rise+s),z]
  }
  for(let i=0;i<n;i++) {
    const a=edge(i,0,f),b=edge(i,t,f),e=edge(i+1,t,f),j=edge(i+1,0,f)
    const A=edge(i,0,-f),B=edge(i,t,-f),E=edge(i+1,t,-f),J=edge(i+1,0,-f)
    const color=i%2===0?c:accent
    m.quad(a,b,e,j,color).quad(J,E,B,A,color)
    m.quad(A,a,j,J,c)
    if(level>0) {
      m.quad(e,b,[b[0],level,f],[e[0],level,f],c)
      m.quad(B,E,[E[0],level,-f],[B[0],level,-f],c)
    } else m.quad(b,B,E,e,c)
  }
}

/** Round-headed glazed or timber insert on a flat face. */
export function opening(m:Mesh,x:number,y:number,z:number,w:number,h:number,c=shadow,
                        trim=cream,t=.12,n=7) {
  const r=w/2,leg=h-r
  panel(m,x,y,z+.025,w,leg,c)
  for(let j=0;j<n;j++) {
    const a=pi*j/n,b=pi*(j+1)/n
    m.tri([x,y+leg,z+.025],[x+Math.cos(a)*r,y+leg+Math.sin(a)*r,z+.025],
      [x+Math.cos(b)*r,y+leg+Math.sin(b)*r,z+.025],c)
    if(t) m.quad(
      [x+Math.cos(a)*r,y+leg+Math.sin(a)*r,z+.06],
      [x+Math.cos(a)*(r+t),y+leg+Math.sin(a)*(r+t),z+.06],
      [x+Math.cos(b)*(r+t),y+leg+Math.sin(b)*(r+t),z+.06],
      [x+Math.cos(b)*r,y+leg+Math.sin(b)*r,z+.06],trim)
  }
  if(t) {
    for(const sign of [-1,1])panel(m,x+sign*(r+t/2),y,z+.06,t,leg,trim)
    m.box(x,y,z+.035,w+t*3,t,.19,trim)
  }
}

/** Paired leaves with stiles, inset panels, strap bands and central bosses. */
export function doors(m:Mesh,w:number,h:number,bronze=false) {
  const leaf=bronze?gold:cedar,frame=bronze?sun:0x9c6a42
  panel(m,0,0,.02,w+.25,h+.15,shadow)
  for(const s of [-1,1]) {
    const x=s*w*.248
    m.box(x,h/2,.067,w*.485,h,.075,leaf)
    for(let i=0;i<3;i++) {
      const y=h*(i+.5)/3
      panel(m,x,y-h*.125,.11,w*.36,h*.25,frame)
      panel(m,x,y-h*.11,.122,w*.31,h*.22,leaf)
      if(bronze) {
        jewel(m,x,y,.135,w*.27,h*.194,sun)
        jewel(m,x,y,.14,w*.16,h*.13,0x9b682c)
        jewel(m,x,y,.15,w*.09,h*.075,pale)
      }
      m.box(x,y-h*.145,.127,w*.44,h*.019,.045,bronze?pale:iron)
    }
    m.cylinder(s*w*.084,h*.45,.164,w*.03,w*.03,.116,8,sun,0,pi/2)
  }
  m.box(0,h+.13,.095,w+.65,.24,.34,cream)
}

export function shaft(m:Mesh,x:number,z:number,h:number,r:number,c=cream,fine=false) {
  const a=Math.min(r*.68,.29)
  m.box(x,a/2,z,r*2.65,a,r*2.65,pale)
  m.cylinder(x,(h-a)*.5,z,r*.89,r,h-a*3,fine?12:7,c)
  if(fine) {
    m.cylinder(x,a*1.21,z,r*1.06,r*1.25,a*.45,12,cream)
    m.cylinder(x,h-2.15*a,z,r,r*.98,a*.34,12,sun)
  }
  m.cylinder(x,h-a*1.5,z,r*1.31,r*.91,a,fine?12:6,cream)
  m.box(x,h-a*.5,z,r*2.78,a,r*2.78,pale)
}

/** A thin lead or tile covering on a rectangular nave whose ridge runs N–S. */
export function pitched(m:Mesh,w:number,d:number,y:number,rise:number,c=lead,edge=rim,panels=0) {
  const span=w*.5,a=Math.atan2(rise,span)
  for(const s of [-1,1]) {
    m.box(s*span/2,y+rise/2,0,Math.hypot(span,rise)+.16,.19,d+.25,c,0,0,-s*a)
    m.box(s*span,y,0,.22,.24,d+.37,edge)
    if(panels)for(let i=1;i<panels;i++) {
      m.box(s*span/2,y+rise/2+.1,d*(i/panels-.5),Math.hypot(span,rise),.062,.065,edge,0,0,-s*a)
    }
    m.tri([-s*span,y,s*d/2],[s*span,y,s*d/2],[0,y+rise,s*d/2],stone)
  }
  m.box(0,y+rise+.06,0,.26,.19,d+.43,edge)
}

/** A turned shell specified by radius and height. Raised seams are narrow
 * strips on the surface so the profile and its highlights follow each other. */
export function shell(m:Mesh,n:number,rings:[number,number][],c:number,seams=0,edge=rim) {
  function at(i:number,r:number,y:number):V3 {
    return [r*Math.sin(tau*i/n),y,r*Math.cos(tau*i/n)]
  }
  for(let k=1;k<rings.length;k++) {
    const [r,y]=rings[k-1],[a,h]=rings[k]
    for(let i=0;i<n;i++) {
      const p=at(i,r,y),q=at(i+1,r,y),u=at(i+1,a,h),v=at(i,a,h)
      if(a===0)m.tri(p,q,v,c)
      else m.quad(p,q,u,v,c)
      if(seams>0&&i%seams===0&&a>.2) {
        const half=Math.min(.24,.042*n/tau/a)
        m.quad(at(i-half,r+.043,y+.035),at(i+half,r+.043,y+.035),
          at(i+half,a+.043,h+.035),at(i-half,a+.043,h+.035),edge)
      }
    }
  }
}

export function dome(m:Mesh,y:number,r:number,h:number,c=lead,n=20) {
  const rings:[number,number][]=[]
  for(let k=0;k<=7;k++) {
    const a=k*pi/14
    rings.push([k===7?0:r*Math.cos(a),y+h*Math.sin(a)])
  }
  shell(m,n,rings,c,n>=24?2:0)
}

export function arcade(m:Mesh,count:number,span:number,h:number,r:number,c=cream) {
  for(let i=0;i<=count;i++) {
    const x=(i-count/2)*span
    shaft(m,x,0,h,r,i%3===0?rose:c)
    if(i===count)continue
    const half=span/2-r*.75
    m.push(x+span/2,h,0)
    arch(m,half,r*.75,2.4*r,lime,cream,7,half+r*.9)
    m.pop()
  }
  m.box(0,h+span/2+r*.15,0,span*count+2.6*r,.28,2.9*r,cream)
}


/** Offset courses of flags. Subtle value changes break up the planes of
 * gates and courts. Units are groups of stones in a common course. */
export function flags(m:Mesh,w:number,d:number,y:number,nx:number,nz:number) {
  const colors=[0xd4c2a5,0xcebc9e,0xd1c0a5,0xd6c1a2]
  for(let j=0;j<nz;j++) {
    const a=(j/nz-.5)*d+.017,b=a+d/nz-.034
    for(let i=0;i<nx+j%2;i++) {
      const x=((i-.5*(j%2))/nx-.5)*w
      const l=Math.max(-w/2,x)+.017,r=Math.min(w/2,x+w/nx)-.017
      m.quad([l,y,b],[r,y,b],[r,y,a],[l,y,a],colors[(i*5+j*7+Math.floor(i*j/3))%4])
    }
  }
}
