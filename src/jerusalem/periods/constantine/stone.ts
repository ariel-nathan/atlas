import type {MeshBuilder,V3} from '../../../mesh.ts'

export type M=MeshBuilder
export const right=Math.PI/2,turn=2*Math.PI
export const sides=[-1,1]
export const c={
  cream:0xe3d5b9, chalk:0xeadfc8, shell:0xd6baa3, ashlar:0xc7b498, straw:0xb9a47d,
  ledge:0xac9877, cut:0xbfae90, soil:0x9b805e, joint:0x95866f, plaster:0xdfceb0,
  walk:0xcdbea4, sand:0xceaf82, rose:0xb98068, ochre:0xc08a45, rust:0x873e33,
  lead:0x718088, seam:0x9ba6a2, pan:0xba6346, ridge:0xd18865, fired:0xa54d37,
  shadow:0x362f34, oak:0x684435, cedar:0x814f34, soot:0x484144, bronze:0x626b5d,
  indigo:0x435170, blue:0x506e77, green:0x4c7568, gold:0xe6bc65, mint:0xb1c9bb,
  pool:0x457f82,light:0x689596, deep:0x3d696f,
}
export function masonry(m:M,x:number,y:number,z:number,w:number,h:number,d:number,tint=c.ashlar){
  const prev=m.material
  m.material=14
  m.box(x,y,z,w,h,d,tint)
  m.material=prev
}
export function slab(m:M,x:number,z:number,w:number,d:number,top=.16,tint=c.joint){
  masonry(m,x,top/2-.4,z,w,top+.8,d,tint)
}
export function panel(m:M,x:number,y:number,z:number,w:number,h:number,tint:number){
  m.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],tint)
}
export function flag(m:M,x:number,y:number,z:number,w:number,d:number,tint:number){
  m.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],tint)
}
export function pave(m:M,x:number,y:number,z:number,w:number,d:number,nx:number,nz:number,dress=false){
  const colors=dress?[c.chalk,c.plaster,0xe3d3c6,c.cream,0xdac7ac]:[c.walk,c.cut,0xd4c4a9,0xc8b99f,0xbfb69c]
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const k=(7*i+13*j+(i+1)*(j+4)+Math.floor(j/3))%colors.length
    flag(m,x+w*((i+.5)/nx-.5),y,z+d*((j+.5)/nz-.5),w/nx-.022,d/nz-.022,colors[k])
  }
}
export function star(m:M,x:number,y:number,z:number,r:number,n=8) {
  const p=(i:number,rad:number):V3=>[x+rad*r*Math.sin(i*turn/n),y,z+rad*r*Math.cos(i*turn/n)]
  for(let i=0;i<n;i++){
    m.quad(p(i,1),p(i+1,1),p(i+1,.9),p(i,.9),i%2?c.indigo:c.rust)
    m.tri(p(i,.9),p(i+.5,.43),p(i,0),c.rose)
    m.tri(p(i,0),p(i+.5,.43),p(i+1,.9),i%2?c.green:c.indigo)
    m.tri(p(i,.9),p(i+1,.9),p(i+.5,.43),c.chalk)
  }
}
export function steps(m:M,x:number,y:number,z:number,w:number,rise:number,n:number,tread=.365){
  for(let j=0;j<n;j++){
    const h=rise*(n-j)/n
    m.box(x,y+h/2-.09,z+(j+.5)*tread,w,h+.18,tread+.002,j%2?c.cream:c.ashlar)
  }
}

// Uncapped courses can meet the next stone inside a moulding.
export function taper(m:M,x:number,y:number,z:number,r0:number,r1:number,h:number,
    tint:number,n=10){
  const p=(i:number,r:number,k:number):V3=>[x+r*Math.sin(i*turn/n),k,z+r*Math.cos(i*turn/n)]
  for(let i=0;i<n;i++)m.quad(p(i,r0,y),p(i+1,r0,y),p(i+1,r1,y+h),p(i,r1,y+h),tint)
}
export function shaft(m:M,x:number,y:number,z:number,h:number,r:number,body=c.chalk,detail=false) {
  const n=detail?12:7
  m.box(x,y+h*.025,z,r*2.95,h*.05,r*2.95,c.ashlar)
  taper(m,x,y+h*.05,z,r*1.37,r,h*.048,c.cream,n)
  taper(m,x,y+h*.098,z,r,r*.886,h*.757,body,n)
  taper(m,x,y+h*.855,z,r*.895,r*1.45,h*.098,c.plaster,n)
  m.box(x,y+h*.9765,z,r*3.11,h*.047,r*3.11,c.chalk)
  if(!detail)return
  for(const dy of [.1,.85])taper(m,x,y+h*(dy-.017),z,r*1.1,r*1.12,h*.028,c.cream,n)
  for(const sign of sides)for(const face of sides){
    m.box(x+sign*r*.88,y+.92*h,z+face*r*.86,r*.66,h*.075,r*.68,c.chalk,Math.PI/4)
  }
}
export function lintel(m:M,x:number,y:number,z:number,w:number,h:number,color=c.cedar){
  panel(m,x,y+h/2,z+.011,w+.16,h,c.shadow)
  for(const s of sides) {
    panel(m,x+s*w*.244,y+h*.483,z+.024,w*.462,h*.955,color)
    m.box(x+s*(w/2+.123),y+h/2,z,.246,h,.39,c.cream)
    panel(m,x+s*w*.063,y+h*.45,z+.033,.078,.142,c.gold)
  }
  m.box(x,y+h+.132,z,w+.69,.265,.52,c.chalk)
}

// A recessed round-headed light, seen from +z.
export function light(m:M,x:number,y:number,z:number,w:number,h:number,fill=c.shadow){
  const r=w/2,b=y+h-r
  panel(m,x,(y+b)/2,z+.015,w,h-r,fill)
  const p=(i:number,t:number):V3=>[x-t*Math.cos(i*Math.PI/8),b+t*Math.sin(i*Math.PI/8),z+.015]
  for(let i=0;i<8;i++){
    m.tri(p(i,r),p(i+1,r),[x,b,z+.015],fill)
    m.quad(p(i,r),p(i+1,r),p(i+1,r+.14),p(i,r+.14),i%2?c.cream:c.chalk)
  }
  panel(m,x,y+h*.464,z+.029,.095,h*.93,c.ashlar)
  panel(m,x,b,z+.034,w,.1,c.ashlar)
  for(const s of sides)panel(m,x+s*(r+.07),(y+b)/2,z+.015,.14,b-y,c.cream)
  m.box(x,y-.063,z,w+.43,.126,.37,c.cream)
}

// Ridge parallel to local x. The eaves overhang, with returns at both gables.
export function gable(m:M,x:number,y:number,z:number,length:number,width:number,
    rise:number,metal=false,seams=0){
  m.push(x,y,z)
  const slope=Math.atan2(2*rise,width),run=Math.hypot(width/2,rise)
  const top=metal?c.lead:c.pan,trim=metal?c.seam:c.ridge
  for(const s of sides){
    m.push(0,rise/2,s*width/4,0,s*slope)
    m.box(0,0,0,length,.25,run+.16,top)
    for(let j=1;j<seams;j++) {
      const t=length*(j/seams-.5)
      m.box(t,.143,0,.059,.065,run+.12,trim)
    }
    m.pop()
    m.box(0,0,s*width/2,length+.26,.26,.23,trim)
    m.push(s*length/2,0,0,s*right)
    m.tri([-width/2,0,0],[width/2,0,0],[0,rise,0],c.plaster)
    for(const side of sides)m.box(side*width/4,rise/2-.052,.074,run+.25,.27,.34,c.cream,0,0,-side*slope)
    m.box(0,-.136,.011,width+.21,.28,.39,c.chalk)
    m.pop()
  }
  m.box(0,rise+.129,0,length+.19,.21,.32,trim)
  m.pop()
}

/** A portico facing +z. Pass -1 for an open second row of piers, 0 to
 * lean on existing masonry or 1 for a rear wall with doorways. */
export function walk(m:M,x:number,y:number,z:number,yaw:number,w:number,d:number,
    h:number,n:number,back=0,metal=false,tint=c.chalk) {
  m.push(x,y,z,yaw)
  const pitch=w/n,front=d/2-.35
  masonry(m,0,-.02,0,w+.75,.36,d+.15,c.walk)
  for(let i=0;i<=n;i++) {
    const X=i*pitch-w/2
    shaft(m,X,.16,front,h,h*.055,tint)
    if(back<0)m.box(X,h*.54+.23,.25-d/2,.47,h*1.08+.32,.51,c.ashlar)
  }
  if(back>0) {
    masonry(m,0,h*.56,-d/2,w+.74,h*1.28+.9,.47,c.plaster)
    for(let i=0;i<n;i++)lintel(m,(i+.5)*pitch-w/2,.17,.235-d/2,pitch*.47,h*.52,i%3?c.oak:c.green)
  }
  m.box(0,h+.326,front,w+.8,.35,.76,c.ashlar)
  m.box(0,h+.58,front,w+.9,.17,.87,c.rust)
  m.box(0,h+.773,front,w+1,.23,1,c.cream)
  if(back<0)m.box(0,h+1.23,.25-d/2,w+.79,.56,.67,c.ashlar)
  m.box(0,h+1.31,0,w+1.13,.23,Math.hypot(d,.72)+.72,metal?c.lead:c.pan,0,Math.atan2(.72,d))
  m.box(0,h+.9,d/2+.24,w+1.15,.23,.33,metal?c.seam:c.ridge)
  m.pop()
}

/** A semicircular opening through a rectangular wall. Return the +z and
 * -z facades to the same intrados so it remains open at pedestrian scale. */
export function passage(m:M,x:number,y:number,z:number,width:number,depth:number,
    rise:number,r:number,spring:number,band=.39,n=13) {
  m.push(x,y,z)
  const pier=width/2-r
  for(const s of sides){
    masonry(m,s*(r+pier/2),rise/2-.33,0,pier,rise+.66,depth)
    m.box(s*(r+pier/2),spring-.136,0,pier+.12,.272,depth+.28,c.cream)
    m.box(s*(r+pier/2),.32,0,pier+.13,.73,depth+.22,c.cut)
  }
  const p=(i:number,t:number,b:number):V3=>[-t*Math.cos(i*Math.PI/n),spring+t*Math.sin(i*Math.PI/n),b]
  const d=depth/2
  for(let i=0;i<n;i++){
    m.quad(p(i,r,-d),p(i+1,r,-d),p(i+1,r,d),p(i,r,d),i%2?c.ledge:c.cut)
    for (const s of sides) {
      const j=s>0?i:i+1,k=s>0?i+1:i
      const key=i*2===n-1,v=s*d,w=v+s*(key?.21:.115)
      const a=p(j,r,v),b=p(k,r,v),A=p(j,r,w),B=p(k,r,w),u=p(j,r+band,w),t=p(k,r+band,w)
      m.quad(a,b,[b[0],rise,v],[a[0],rise,v],c.ashlar)
      m.quad(A,B,t,u,key?c.chalk:i%2?c.cream:c.shell)
      m.quad(a,b,B,A,c.cut)
      m.quad(u,t,p(k,r+band,v),p(j,r+band,v),c.cream)
      if(key){
        m.quad(A,u,p(j,r+band,v),a,c.cream)
        m.quad(t,B,b,p(k,r+band,v),c.cream)
      }
    }
  }
  m.box(0,rise+.13,0,width+.06,.26,depth+.26,c.cream)
  m.pop()
}
export function rock(m:M,x:number,z:number,w:number,d:number,h:number,seed:number){
  const p=(i:number,j:number):V3=>{
    const a=i%11,t=turn*a/11,k=seed+2.34*a
    const r=1-.134*j+.108*Math.cos(k)
    return [x+Math.sin(t)*r*w/2,h*j/3+(j?Math.min(.21,h*.135)*Math.sin(k+j):-.58),z+Math.cos(t)*r*d/2]
  }
  for(let i=0;i<11;i++){
    for(let j=0;j<3;j++)m.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),j===0?c.ledge:i%2?c.cut:c.ashlar)
    m.tri(p(i,3),p(i+1,3),[x,h+.28,z],c.cream)
  }
}
export function well(m:M,x:number,y:number,z:number,r=.7){
  m.cylinder(x,y+.13,z,r*1.23,r*1.23,.27,10,c.ashlar)
  m.cylinder(x,y+.47,z,r,r,.52,10,c.cut)
  m.cylinder(x,y+.79,z,r*1.13,r*1.13,.16,10,c.cream)
  m.cylinder(x,y+.877,z,r*.79,r*.79,.022,10,c.shadow)
}
