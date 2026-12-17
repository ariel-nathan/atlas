import type {MeshBuilder,V3} from '../../../mesh.ts'

export type M=MeshBuilder
export const pi=Math.PI
export const ivory=0xe2d1ae, ashlar=0xc9b48e, ochre=0xb9a17f, chalk=0xe8dbbe,
  flint=0x958269, lime=0xd7c6a7, shadow=0x403933, cedar=0x765139,
  lead=0x747778, rim=0x9b9c95, red=0x964e38, olive=0x587065, bronze=0x997843

export function structure(m:M,yaw:number,operation:()=>void){
  const old=m.material
  m.push(0,0,0,yaw)
  m.material=14
  operation()
  m.material=old
  m.pop()
}

export function solid(m:M,x:number,z:number,w:number,d:number,base:number,top:number,c=ashlar){
  m.box(x,(base+top)/2,z,w,top-base,d,c)
}
export function room(m:M,x:number,z:number,w:number,d:number,top:number,c=ashlar,base=-1.6){
  solid(m,x,z,w,d,base,top,c)
  solid(m,x,z,w+.22,d+.22,top-.25,top+.06,lime)
  solid(m,x,z,w-.56,d-.56,top+.04,top+.13,ochre)
}

// A panel in the local +z face. Window reveals have three progressively lighter edges.
export function panel(m:M,x:number,y:number,z:number,w:number,h:number,c:number){
  const a=x-w/2,b=x+w/2
  m.quad([a,y,z],[b,y,z],[b,y+h,z],[a,y+h,z],c)
}
export function windowAt(m:M,x:number,y:number,z:number,w:number,h:number,bars=0){
  panel(m,x,y-.13,z+.014,w+.25,h+.25,lime)
  panel(m,x,y-.03,z+.023,w+.09,h+.08,flint)
  panel(m,x,y,z+.031,w,h,shadow)
  for(let i=1;i<=bars;i++)panel(m,x+w*(i/(bars+1)-.5),y,z+.04,.041,h,ochre)
  if(bars)panel(m,x,y+h*.54,z+.044,w,.048,ochre)
}
export function windows(m:M,x:number,y:number,z:number,n:number,pitch:number,w=.67,h=1.3){
  for(let i=0;i<n;i++)windowAt(m,x+pitch*(i-(n-1)/2),y,z,w,h)
}

export function drum(m:M,r:number,y:number,h:number,sides:number,c:number,top=r){
  m.cylinder(0,y+h/2,0,top,r,h,sides,c,pi/sides)
}
export function sides(m:M,r:number,n:number,op:(index:number,width:number)=>void){
  const d=r*Math.cos(pi/n),width=2*r*Math.sin(pi/n)
  for(let i=0;i<n;i++){
    const a=2*pi*i/n
    m.push(d*Math.sin(a),0,d*Math.cos(a),a)
    op(i,width)
    m.pop()
  }
}

/** Join two horizontal rings, preserving an opening if the final radius is positive. */
export function shell(m:M,r:number,y:number,q:number,t:number,n:number,c:number){
  const point=(i:number,k:number,h:number):V3=>{
    const a=(i*2+1)*pi/n
    return [k*Math.sin(a),h,k*Math.cos(a)]
  }
  for(let i=0;i<n;i++){
    const a=point(i,r,y),b=point(i+1,r,y),d=point(i,q,t)
    if(!q)m.tri(a,b,d,c)
    else m.quad(a,b,point(i+1,q,t),d,c)
  }
}
export function dome(m:M,r:number,y:number,h:number,c=lime,n=16,steps=6){
  const a=pi/(2*steps)
  const old=m.material
  if(c===lead)m.material=0
  for(let i=0;i<steps;i++)
    shell(m,r*Math.cos(i*a),y+h*Math.sin(i*a),i===steps-1?0:r*Math.cos((i+1)*a),
      y+h*Math.sin((i+1)*a),n,c)
  m.material=old
}

export function shaft(m:M,x:number,z:number,foot:number,top:number,r=.24,c=ivory){
  const h=r*1.1
  m.box(x,foot+h/2,z,2.78*r,h,2.78*r,ochre)
  m.cylinder(x,(foot+top)/2-.16*r,z,r*.93,r,top-foot-2.48*r,8,c)
  m.cylinder(x,top-.91*r,z,1.5*r,r,.98*r,8,lime)
  m.box(x,top-.22*r,z,3.1*r,.44*r,3.1*r,chalk)
}

// Pointed and round heads share a spring line. Each side follows its own circular arc.
function key(f:number,r:number,rise:number){
  const shift=Math.max(0,(rise*rise-r*r)/(2*r))
  const theta=Math.acos(shift/(r+shift))*(1-Math.abs(f))
  return [(f<0?-1:1)*((r+shift)*Math.cos(theta)-shift),rise*Math.sin(theta)/Math.sin(Math.acos(shift/(r+shift)))]
}
export function lancet(m:M,x:number,spring:number,z:number,w:number,h:number,c=shadow,shaftHeight=1){
  panel(m,x,spring-shaftHeight,z,w,shaftHeight,c)
  for(let i=0;i<8;i++){
    const [a,b]=key(i/4-1,w/2,h),[u,v]=key((i+1)/4-1,w/2,h)
    m.tri([x,spring,z],[x+u,spring+v,z],[x+a,spring+b,z],c)
  }
}
export function frame(m:M,x:number,spring:number,z:number,w:number,h:number,thick:number,
                      c=ivory,tone=ashlar,n=12){
  for(let i=0;i<n;i++){
    const a=i*2/n-1,b=(i+1)*2/n-1
    const pt=(u:number,k:number):V3=>{
      const [px,py]=key(u,w/2,h)
      return [x+px*(1+k*thick/(w/2)),spring+py*(1+k*thick/h),z]
    }
    m.quad(pt(a,0),pt(b,0),pt(b,1),pt(a,1),i%2?c:tone)
  }
}
export function arch(m:M,x:number,spring:number,z:number,w:number,rise:number,top:number,d:number,
                     c=ashlar,thick=.25,tone=ivory){
  const front=z+d/2,back=z-d/2,n=12
  for(let i=0;i<n;i++){
    const [a,b]=key(i*2/n-1,w/2,rise),[u,v]=key((i+1)*2/n-1,w/2,rise)
    const l=x+a,r=x+u,lo=spring+b,hi=spring+v
    m.quad([l,lo,front],[r,hi,front],[r,top,front],[l,top,front],c)
    m.quad([l,lo,back],[l,top,back],[r,top,back],[r,hi,back],c)
    m.quad([l,lo,back],[r,hi,back],[r,hi,front],[l,lo,front],ochre)
  }
  m.quad([x-w/2,top,back],[x-w/2,top,front],[x+w/2,top,front],[x+w/2,top,back],lime)
  if(thick>0)frame(m,x,spring,front+.013,w,rise,thick,tone,lime,n)
}
export function walk(m:M,n:number,pitch:number,foot:number,spring:number,rise:number,
                     d:number,shaftWidth:number,c=ashlar){
  const h=spring+rise+.55
  for(let i=0;i<=n;i++){
    const x=(i-n/2)*pitch
    solid(m,x,0,shaftWidth,d,foot,h,c)
    solid(m,x,0,shaftWidth+.2,d+.2,spring-.17,spring+.035,ivory)
    if(i<n)arch(m,x+pitch/2,spring,0,pitch-shaftWidth,rise,h,d,c,.19)
  }
  solid(m,0,0,n*pitch+shaftWidth+.14,d+.21,h-.03,h+.19,lime)
}

export function gate(m:M,x:number,y:number,z:number,w:number,h:number,c=ivory){
  const spring=y+h*.69,rise=h*.31
  lancet(m,x,spring,z+.014,w,rise,shadow,h*.69)
  frame(m,x,spring,z+.034,w,rise,w*.145,c,ochre)
  for(const s of [-1,1]){
    panel(m,x+s*w*.568,y,z+.034,w*.136,h*.69,c)
    panel(m,x+s*w*.228,y,z+.024,w*.44,h*.661,cedar)
    for(let j=0;j<3;j++)panel(m,x+s*w*.29,y+.26+h*j*.23,z+.029,w*.285,.067,shadow)
  }
}
export function steps(m:M,w:number,n:number,start:number,end:number,run:number){
  for(let i=0;i<n;i++)solid(m,0,(i+.5)*run/n,w,run/n+.008,start-.18,end-(end-start)*i/n,
    i%3===0?ivory:lime)
}
export function pitched(m:M,x:number,z:number,width:number,d:number,y:number,h:number,c=lead){
  const w=width/2,a=z-d/2,b=z+d/2
  const old=m.material
  if(c===lead)m.material=0
  m.quad([x-w,y,b],[x,y+h,b],[x,y+h,a],[x-w,y,a],c)
  m.quad([x,y+h,b],[x+w,y,b],[x+w,y,a],[x,y+h,a],c)
  m.tri([x-w,y,b],[x+w,y,b],[x,y+h,b],lime)
  m.tri([x+w,y,a],[x-w,y,a],[x,y+h,a],lime)
  m.material=old
}

// Split faces and contrasting drafted margins suggest re-used and freshly cut blocks.
export function courses(m:M,w:number,y:number,z:number,rows:number,pitch:number,h:number){
  const shades=[ochre,ashlar,lime,ashlar,ochre,ivory,ashlar]
  for(let r=0;r<rows;r++)for(let k=0;k<Math.ceil(w/pitch)+1;k++){
    const a=Math.max(0,(k-(r%2)*.5)*pitch),b=Math.min(w,(k+1-(r%2)*.5)*pitch)
    if(b-a<.18)continue
    panel(m,(a+b-w)/2,y+h*r+.025,z+.016,b-a-.042,h-.05,shades[(k*11+r*3)%7])
  }
}
export function fragments(m:M,x:number,z:number,n:number,span:number,depth:number,size=1){
  for(let i=0;i<n;i++){
    const a=((i*37+11)%53)/53,b=((i*71+29)%89)/89
    const w=size*(.31+a*.8),h=size*(.16+b*.64)
    m.box(x+span*(a-.5),h*.32,z+depth*(b-.5),w,h,w*.7,i%4===0?flint:i%3?ochre:lime,i*.91,b-.5,a-.45)
  }
}
