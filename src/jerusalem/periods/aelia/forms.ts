import type {MeshBuilder, V3} from '../../../mesh.ts'

export const half = Math.PI / 2
export const c = {
  lime: 0xd9c7a5, cream: 0xe2d4b9, white: 0xe9dfc5, stone: 0xc6b491,
  rough: 0xab977c, rose: 0xc59b81, umber: 0x92745e, joint: 0x928370,
  soil: 0xafa078, plaster: 0xdbc7a3, red: 0xa04d35, oxide: 0x873f34,
  shadow: 0x473637, deep: 0x382e2c, water: 0x558785, glint: 0x83aba3,
  green: 0x547773, blue: 0x48636e, wood: 0x84583e, dark: 0x5d4535,
  tile: 0xac5c41, clay: 0xbe724e, edge: 0xda9061, bronze: 0x9c7238,
  gold: 0xd6aa60, paving: 0xcdbda4, walk: 0xd7c5a8, sand: 0xbeab91,
}
export type M = MeshBuilder

/** Dressed stone. Confine material 14 to masonry so it does not run onto paint. */
export function stone(m:M,x:number,y:number,z:number,w:number,h:number,d:number,color=c.stone) {
  const saved=m.material
  m.material=14
  m.box(x,y,z,w,h,d,color)
  m.material=saved
}

export function slab(m:M,x:number,z:number,w:number,d:number,top=.16,color=c.paving) {
  stone(m,x,(top-.67)/2,z,w,top+.67,d,color)
}

// Horizontal faces cost four vertices, allowing long stretches of cut paving.
export function flag(m:M,x:number,y:number,z:number,w:number,d:number,color:number) {
  const a=w/2,b=d/2
  m.quad([x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b],color)
}

export function pave(m:M,x:number,y:number,z:number,w:number,d:number,nx:number,nz:number) {
  const palette=[c.sand,c.paving,c.walk,0xbfae95,0xcfbba0,0xd7c9b5]
  for(let i=0;i<nx;i++) for(let j=0;j<nz;j++)
    flag(m,x+w*((i+.5)/nx-.5),y,z+d*((j+.5)/nz-.5),w/nx-.023,d/nz-.023,
      palette[(i*11+j*7+i*j*3+Math.floor(j/4))%palette.length])
}

/** Geometric stone inlay with a contrasting radial pattern. */
export function rosette(m:M,x:number,y:number,z:number,r:number,n=12) {
  const p=(t:number,s:number):V3=>[x+r*s*Math.sin(t*2*Math.PI/n),y,z+r*s*Math.cos(t*2*Math.PI/n)]
  for(let j=0;j<n;j++) {
    m.quad(p(j,1),p(j+1,1),p(j+1,.89),p(j,.89),j%2?c.oxide:c.white)
    for(const k of [0,.5]) {
      const s=k?.36:.82,t=k?.82:.36
      m.quad(p(j+k,.89),p(j+k+.5,.89),p(j+k+.5,t),p(j+k,s),c.lime)
      m.tri([x,y,z],p(j+k,s),p(j+k+.5,t),k?c.blue:c.oxide)
    }
  }
}

/** Open drum skin. End rings are buried in a plinth or the next moulding. */
export function drum(m:M,x:number,z:number,base:number,h:number,r0:number,r1:number,color:number,n=10) {
  const p=(i:number,y:number,r:number):V3=>{
    const t=i%n*2*Math.PI/n
    return [x+r*Math.sin(t),y,z+r*Math.cos(t)]
  }
  for(let i=0;i<n;i++) m.quad(p(i,base,r0),p(i+1,base,r0),p(i+1,base+h,r1),p(i,base+h,r1),color)
}

export function column(m:M,x:number,y:number,z:number,h:number,r:number,color=c.cream,rich=false) {
  const f=rich?14:9
  m.box(x,y+.022*h,z,3*r,.044*h,3*r,c.stone)
  drum(m,x,z,y+.044*h,h*.044,1.4*r,r,c.white,f)
  drum(m,x,z,y+.088*h,h*.794,r,.84*r,color,f)
  drum(m,x,z,y+.882*h,h*.07,.87*r,r*1.43,c.lime,f)
  m.box(x,y+.976*h,z,2.98*r,.048*h,2.98*r,c.cream)
  if(!rich)return
  m.cylinder(x,y+.104*h,z,1.12*r,1.12*r,.028*h,f,c.lime)
  m.cylinder(x,y+.864*h,z,.96*r,.96*r,.026*h,f,c.white)
  for(let i=0;i<8;i++) {
    const t=i*Math.PI/4
    m.push(x,y+.939*h,z,t)
    m.box(0,0,1.17*r,.54*r,.61*r,.36*r,c.white,0,.5)
    m.pop()
  }
}

/** Steps rise from the +z side. The given point is the top edge of the flight. */
export function stair(m:M,x:number,y:number,z:number,w:number,h:number,n:number,run=.37) {
  for(let i=0;i<n;i++) {
    const rise=h*(1-i/n)
    m.box(x,y+(rise-.19)/2,z+(i+.5)*run,w,rise+.19,run+.003,i%3?c.lime:c.cream)
  }
}

/** A full-depth vault through a rectangular mass. The spandrels stop at the
 * curved intrados, with a projecting stepped outer ring on each face. */
export function arch(m:M,x:number,y:number,z:number,r:number,spring:number,
    h:number,w:number,d:number,trim=.36,segments=15) {
  m.push(x,y,z)
  const wing=(w/2-r)/2
  for(const side of [-1,1]) {
    stone(m,side*(r+wing),(h-.62)/2,0,wing*2,h+.62,d,c.stone)
    m.box(side*(r+wing),spring-.11,0,wing*2+.17,.22,d+.37,c.cream)
    stone(m,side*(r+wing),.22,0,wing*2+.16,.55,d+.23,c.lime)
  }
  const p=(i:number,s:number,b:number):V3=>{
    const t=Math.PI*i/segments
    return [-s*Math.cos(t),spring+s*Math.sin(t),b]
  }
  for(let i=0;i<segments;i++){
    const a=p(i,r,d/2),b=p(i+1,r,d/2),u=p(i,r,-d/2),v=p(i+1,r,-d/2)
    m.quad(u,v,b,a,i%3?c.rough:c.umber)
    m.quad(a,b,[b[0],h,d/2],[a[0],h,d/2],c.stone)
    m.quad(v,u,[a[0],h,-d/2],[b[0],h,-d/2],c.stone)
    const key=i===(segments-1)/2
    const width=r+trim*(key?1.28:1),lip=key?.27:.13
    for(const side of [-1,1]){
      const t=side*d/2,k=t+side*lip
      const l=side===1?i:i+1,j=side===1?i+1:i
      const A=p(l,r,k),B=p(j,r,k),C=p(j,width,k),D=p(l,width,k)
      m.quad(A,B,C,D,key?c.white:i%3?c.lime:c.cream)
      m.quad(p(l,r,t),p(j,r,t),B,A,c.rough)
      m.quad(D,C,p(j,width,t),p(l,width,t),c.cream)
      if(key) {
        m.quad(A,D,p(l,width,t),p(l,r,t),c.stone)
        m.quad(C,B,p(j,r,t),p(j,width,t),c.stone)
      }
    }
  }
  m.box(0,h+.1,0,w+.12,.22,d+.22,c.lime)
  m.box(0,h+.28,0,w+.46,.19,d+.65,c.cream)
  m.pop()
}

/** Roof ridge along local z, pediment at +z. */
export function roof(m:M,x:number,y:number,z:number,w:number,d:number,rise:number,color=c.tile,ornate=false) {
  m.push(x,y,z)
  const h=Math.hypot(w/2,rise)
  for(const side of [-1,1]) {
    const angle=-side*Math.atan2(rise,w/2)
    m.box(side*w/4,rise/2,0,h+.22,.27,d+.34,color,0,0,angle)
    m.box(side*w/2,-.035,0,.2,.28,d+.41,c.edge)
    m.push(0,0,side*d/2,side<0?Math.PI:0)
    m.tri([-w/2,0,0],[w/2,0,0],[0,rise,0],ornate?c.rose:c.lime)
    for(const sign of [-1,1])
      m.box(sign*w/4,rise/2-.09,.155,h+.29,.27,.34,c.cream,0,0,-sign*Math.atan2(rise,w/2))
    m.box(0,-.08,.045,w+.35,.32,.54,c.white)
    if(ornate) {
      m.cylinder(0,rise*.38,.1,rise*.235,rise*.235,.18,14,c.gold,0,half)
      for(let i=-6;i<=6;i++)m.box(i*w/14,-.31,.13,.21,.19,.32,c.lime)
    }
    m.pop()
  }
  m.box(0,rise+.108,0,.38,.3,d+.73,c.clay)
  if(ornate)for(let i=1;i<Math.floor(d/1.09);i++)
    for(const sign of [-1,1])m.box(sign*w/4,rise/2+.14,i*d/Math.floor(d/1.09)-d/2,h,.07,.08,c.clay,0,0,-sign*Math.atan2(rise,w/2))
  m.pop()
}

export function doorway(m:M,x:number,y:number,z:number,w:number,h:number,paint=c.wood) {
  m.box(x,y+h/2,z,w+.23,h,.21,c.shadow)
  for(const sign of [-1,1]){
    m.box(x+sign*w*.247,y+h*.47,z+.113,w*.475,.94*h,.046,paint)
    m.box(x+sign*(w/2+.16),y+h/2,z+.065,.15,h,.32,c.lime)
    m.box(x+sign*.14,y+h*.48,z+.155,.08,.16,.06,c.gold)
  }
  m.box(x,y+h+.125,z+.08,w+.61,.25,.39,c.cream)
}

// A sheltered walk opens to +z. Open-backed instances leave a view across
// the court. Closed-backed walks have actual depth between door and column.
export function portico(m:M,x:number,y:number,z:number,yaw:number,length:number,bays:number,
    depth:number,height:number,back=false,color=c.cream) {
  m.push(x,y,z,yaw)
  const step=length/bays,r=height*.055
  stone(m,0,.01,0,length+.8,.32,depth+.4,c.walk)
  for(let i=0;i<=bays;i++)column(m,i*step-length/2,.17,depth/2-.35,height,r,color)
  const top=height+.17
  m.box(0,top+.15,depth/2-.35,length+.81,.34,.81,c.lime)
  m.box(0,top+.39,depth/2-.35,length+.88,.14,.88,c.red)
  m.box(0,top+.56,depth/2-.35,length+1,.21,1,c.cream)
  if(back){
    stone(m,0,top/2+.41,-depth/2,length+.8,top+1.68,.46,c.plaster)
    for(let i=0;i<bays;i++)doorway(m,(i+.5)*step-length/2,.18,-depth/2+.23,step*.48,2.65,i%3===1?c.green:c.wood)
  }else{
    for(let i=0;i<=bays;i++)m.box(i*step-length/2,(top+1.24)/2,-depth/2+.24,.48,top+1.24,.51,c.stone)
    m.box(0,top+1.16,-depth/2+.24,length+.9,.28,.68,c.dark)
  }
  const slope=Math.atan(.68/depth)
  m.box(0,top+1.03,0,length+1.16,.27,Math.hypot(depth,.68)+.61,c.tile,0,slope)
  m.box(0,top+.704,depth/2+.25,length+1.21,.24,.23,c.clay)
  m.pop()
}
