import type { MeshBuilder, V3 } from '../../../mesh.ts'

export const right = Math.PI / 2
export const sides = [-1, 1] as const
export const c = {
  wall: 0xc6ae8a, cream: 0xd7c3a0, honey: 0xc3996d, dark: 0x96806a, trim: 0xe3cfad,
  joint: 0x826b5a, marble: 0xe3d9be, paving: 0xb5a28a, rose: 0xba8570, ochre: 0xc48a4b,
  shade: 0x473c36, timber: 0x714938, cedar: 0x915740, red: 0xa4553d, tile: 0xb1664c,
  ridge: 0xd08a5d, lead: 0x737675, zinc: 0x909694, bronze: 0xa77b47, brass: 0xd7ad62,
  porphyry: 0x974d41, grout: 0x937968, glass: 0x4b5b5b, sea: 0x42716b, earth: 0x9f895f,
}

/** Stone is textured only on the masonry. Restore the caller's material. */
export function stone(m:MeshBuilder, x:number,y:number,z:number, w:number,h:number,d:number, color=c.wall, yaw=0) {
  const old=m.material
  m.material=14
  m.box(x,y,z,w,h,d,color,yaw)
  m.material=old
}

export function base(m:MeshBuilder,w:number,d:number,top=.2,color=c.paving,x=0,z=0) {
  stone(m,x,top/2-1,z,w,top+1.8,d,c.dark)
  m.box(x,top-.07,z,w+.09,.14,d+.09,color)
}

/** A shell for shaft segments or roofs, without hidden caps. Radius is to the corners. */
export function shell(m:MeshBuilder,n:number,r:number,top:number,y:number,h:number,color:number,phase=0) {
  const pt=(i:number,a:number,v:number):V3=>{
    const t=phase+2*Math.PI*(i%n)/n
    return [Math.sin(t)*a,v,Math.cos(t)*a]
  }
  for(let i=0;i<n;i++) {
    if(top) m.quad(pt(i,r,y),pt(i+1,r,y),pt(i+1,top,y+h),pt(i,top,y+h),color)
    else m.tri(pt(i,r,y),pt(i+1,r,y),[0,y+h,0],color)
  }
}

export function shaft(m:MeshBuilder,x:number,z:number,h:number,r:number,color=c.cream,detail=true) {
  m.push(x,0,z)
  const a=r*.9
  const b=h-r*1.9
  m.box(0,a*.25,0,r*2.55,a*.5,r*2.55,c.wall)
  shell(m,8,1.28*r,r,a*.5,a*.5,c.trim)
  shell(m,detail?10:7,r,r*.83,a,b-a,color)
  if(detail) {
    m.cylinder(0,a,0,1.09*r,1.09*r,r*.19,10,c.marble)
    m.cylinder(0,b,0,r,r,r*.23,10,c.trim)
  }
  shell(m,8,r*.83,r*1.37,b,1.45*r,c.cream,Math.PI/8)
  m.box(0,h-r*.225,0,r*2.85,r*.45,r*2.85,c.trim)
  if(detail) for(const s of sides) {
    m.box(s*r,h-r*.79,0,r*.52,r*.56,r*2.37,c.marble)
    m.box(0,h-r*1.28,s*r*.96,r*.64,r*.65,r*.28,c.honey)
  }
  m.pop()
}

/** Window or inset double door, looking at the facade along -z. */
export function opening(m:MeshBuilder,x:number,y:number,z:number,w:number,h:number,
    door=false,angled=0,rich=false) {
  m.push(x,y,z,angled)
  const r=w/2, t=Math.min(.23,w*.12), s=h-r, n=rich?10:6
  const face=door?c.timber:c.glass
  // Deep surround, glazed segment and alternating keystones.
  m.quad([-r,0,.028],[r,0,.028],[r,s,.028],[-r,s,.028],face)
  for(const sign of sides) m.box(sign*(r+t/2),s/2,.075,t,s,.2,c.trim)
  for(let i=0;i<n;i++) {
    const p=(j:number,rad:number,d:number):V3=>[rad*Math.cos(j*Math.PI/n),s+rad*Math.sin(j*Math.PI/n),d]
    m.tri([0,s,.028],p(i,r,.028),p(i+1,r,.028),door?c.shade:face)
    m.quad(p(i,r,.155),p(i,r+t,.155),p(i+1,r+t,.155),p(i+1,r,.155),i%3?c.cream:c.marble)
    m.quad(p(i,r,.155),p(i+1,r,.155),p(i+1,r,.01),p(i,r,.01),c.dark)
  }
  if(door) {
    m.box(0,s,.12,w+.58,t+.09,.33,c.honey)
    for(const sign of sides) {
      const a=sign*r*.51
      m.box(a,s/2,.075,r*.93,s-.14,.072,c.cedar)
      if(rich) for(const k of [.25,.74]) {
        m.box(a,s*k,.121,r*.74,s*.34,.043,c.timber)
        m.box(a,s*k,.15,r*.61,s*.29,.038,c.cedar)
      }
      m.box(sign*.19,s*.47,.165,.1,.29,.09,c.brass)
    }
  } else {
    m.box(0,-.02,.12,w+t*3,t+.01,.31,c.trim)
    m.box(0,s*.5,.09,t*.52,s,.085,c.cream)
    if(rich) m.box(0,s,.08,w,.11,.09,c.honey)
  }
  m.pop()
}

/** Load-bearing masonry above an unobstructed passage. The arch has real depth.
 * Width and height refer to the clear opening and its spring line. */
export function arch(m:MeshBuilder,x:number,z:number,w:number,spring:number,depth:number,
    thick:number, angle=0, ornate=false) {
  m.push(x,0,z,angle)
  const r=w/2,h=spring+r+thick,f=depth/2,n=ornate?14:8
  const p=(i:number,rad:number,d:number):V3=>[rad*Math.cos(i*Math.PI/n),spring+rad*Math.sin(i*Math.PI/n),d]
  for(const side of sides) {
    stone(m,side*(r+thick/2),h/2,0,thick,h,depth)
    m.box(side*(r+thick/2),spring-.08,0,thick+.2,.24,depth+.32,c.trim)
    m.box(side*(r+thick/2),.22,0,thick+.14,.48,depth+.24,c.dark)
  }
  for(let i=0;i<n;i++) {
    const a=p(i,r,f), b=p(i+1,r,f), backA=p(i,r,-f), backB=p(i+1,r,-f)
    m.quad(a,b,backB,backA,c.dark)
    m.quad(a,[a[0],h,f],[b[0],h,f],b,c.wall)
    m.quad(backB,[b[0],h,-f],[a[0],h,-f],backA,c.wall)
    const R=r+thick*.72
    const color=i%3?c.trim:c.cream
    m.quad(p(i,r,f+.035),p(i,R,f+.035),p(i+1,R,f+.035),p(i+1,r,f+.035),color)
    m.quad(p(i+1,r,-f-.035),p(i+1,R,-f-.035),p(i,R,-f-.035),p(i,r,-f-.035),color)
    if(ornate) {
      m.quad(p(i,R,f+.04),p(i,R+.08,f+.04),p(i+1,R+.08,f+.04),p(i+1,R,f+.04),c.ochre)
    }
  }
  m.box(0,h,0,w+thick*2+.14,.25,depth+.23,c.trim)
  m.pop()
}

/** Stone circle with an equal-armed relief cross. */
export function roundel(m:MeshBuilder,x:number,y:number,z:number,r:number,yaw=0) {
  m.push(x,y,z,yaw)
  m.cylinder(0,0,.08,r,r,.16,14,c.honey,0,right)
  m.cylinder(0,0,.17,r*.85,r*.85,.11,14,c.marble,0,right)
  m.box(0,0,.24,r*.25,1.32*r,.08,c.bronze)
  m.box(0,0,.244,1.32*r,.25*r,.08,c.bronze)
  m.pop()
}

/** Flush inlay on a horizontal surface. */
export function lozenge(m:MeshBuilder,x:number,y:number,z:number,w:number,d:number,color:number) {
  m.quad([x-w/2,y,z],[x,y,z+d/2],[x+w/2,y,z],[x,y,z-d/2],color)
}

export function rosette(m:MeshBuilder,x:number,y:number,z:number,r:number) {
  m.push(x,y,z)
  lozenge(m,0,0,0,r*2.4,r*2.4,c.porphyry)
  lozenge(m,0,.007,0,r*2.14,r*2.14,c.marble)
  for(let j=0;j<4;j++) {
    m.push(0,0,0,j*right)
    lozenge(m,0,.012,r*.53,r*.54,r*.85,j%2?c.sea:c.ochre)
    m.pop()
  }
  lozenge(m,0,.015,0,r*.44,r*.44,c.porphyry)
  m.pop()
}

/** Free-standing cloister walk parallel to x, with a sloping roof.
 * Positive z faces the court. The back wall may be omitted at a street. */
export function loggia(m:MeshBuilder,width:number,depth:number,bays:number,h:number,
    shaftColor=c.cream,roof=c.tile,wall=true,passage=0) {
  const r=h*.061
  if(wall) stone(m,0,h*.57,-depth+.25,width,h*1.14,.5,c.cream)
  for(let i=0;i<=bays;i++) {
    const x=(i/bays-.5)*(width-2*r-.2)
    if(Math.abs(x)<passage/2) continue
    shaft(m,x,0,h,r,shaftColor,false)
    if(!wall && i%2===0) stone(m,x,h*.55,-depth+.25,2.6*r,h*1.1,2.6*r)
  }
  m.box(0,h+.15,0,width,.34,.55,c.timber)
  const dy=depth*.19
  m.box(0,h+.49+dy/2,-depth/2,width+.18,.27,Math.hypot(depth,dy)+.8,roof,0,Math.atan(.19))
  m.box(0,h+.44,.33,width+.25,.19,.2,roof===c.lead?c.zinc:c.ridge)
  m.box(0,h+.12,-depth+.24,width,.33,.68,c.timber)
  if(!wall) m.box(0,h+.26+dy*.5,-depth+.24,width,dy,.52,c.cedar)
}

/** Double-pitched tiled roof with modeled gable ends, fascia and seams. */
export function roof(m:MeshBuilder,w:number,d:number,y:number,rise:number,
    skin=c.tile,rich=false) {
  const half=w/2,ridge=skin===c.lead?c.zinc:c.ridge
  for(const sign of sides) {
    const end=d*sign/2
    m.tri([-sign*half,y,end],[sign*half,y,end],[0,y+rise,end],c.cream)
    const rz=-sign*Math.atan2(rise,half)
    m.box(sign*w/4,y+rise/2+.075,0,Math.hypot(half,rise)+.68,.28,d+.8,skin,0,0,rz)
    m.box(sign*(half+.17),y+.06,0,.38,.3,d+.91,ridge)
    if(rich) {
      const n=Math.round(d/(skin===c.lead?2.35:3.65))
      for(let i=0;i<n;i++)
        m.box(sign*w/4,y+rise/2+.235,(i-(n-1)/2)*d/n,
          Math.hypot(half,rise)+.4,.065,.085,ridge,0,0,rz)
    }
  }
  m.box(0,y+rise+.26,0,.42,.31,d+.98,ridge)
}

/** East end (-z locally). Only the outer half projects beyond the church. */
export function apse(m:MeshBuilder,r:number,h:number,z:number,skin:number,n=12) {
  m.push(0,0,z)
  const yaw=Math.PI/n
  const old=m.material
  m.material=14
  shell(m,n,r,r,0,h,c.cream,yaw)
  m.material=old
  m.cylinder(0,h,0,r+.28,r+.09,.45,n,c.trim,yaw)
  m.cylinder(0,h+.16+r*.2,0,.13,r+.38,r*.4,n,skin,yaw)
  for(let i=-1;i<=1;i++) {
    const t=Math.PI+i*2*yaw
    const d=r*Math.cos(yaw)
    opening(m,d*Math.sin(t),h*.47,d*Math.cos(t),Math.min(r*.28,1.5),h*.3,false,t)
  }
  m.pop()
}
