import {type Masonry,tone,type Rng} from '../buildings/geometry.ts'
import {arch,roof,walls,door,chimney} from '../buildings/details.ts'
import type {Style} from '../buildings/style.ts'

export const chalk=0xddd1b4,white=0xf1e5c9,slate=0x455264,glass=0x293435
export const oak=0x72513a,pale=0xad865a,old=0xa59477,iron=0x433d36
export const royal:Style={wall:chalk,wood:oak,roof:slate,stone:0xbdaa89,shutter:0x465650,accent:0x775034,framed:false,form:'gable',region:'europe',era:4}

// Dressed limestone gets a course pattern in lighting.wgsl, with the same
// metric pitch on an apse, a round tower or the face of a bridge.
export function block(m:Masonry,x:number,y:number,z:number,w:number,h:number,d:number,color=chalk,dark=tone(color,.78)){
  const material=m.material;m.material=14
  m.box(x,y,z,w,h,d,color,dark);m.material=material
}
export function pinnacle(m:Masonry,x:number,y:number,z:number,h:number,r:number,col=white){
  m.drum(x,y,z,r,h*.46,r*.84,col,6,tone(col,.78))
  m.drum(x,y+h*.44,z,r*1.21,h*.052,r*1.12,col,6)
  m.drum(x,y+h*.48,z,r*1.38,h*.52,.022,col,6,tone(col,.76))
  m.drum(x,y+h,z,.07,.18,0,0xae8640,5)
}
export function spire(m:Masonry,x:number,y:number,z:number,r:number,h:number,sides=12){
  m.drum(x,y-.24,z,r*.97,.27,r,white,sides,old)
  m.material=10
  m.drum(x,y,z,r*1.05,h*.17,r*.73,slate,sides,tone(slate,.73))
  m.drum(x,y+h*.17,z,r*.73,h*.83,.035,tone(slate,1.1),sides,tone(slate,.93))
  m.material=0
  m.drum(x,y+h,z,.04,.76,.025,iron,6)
  m.drum(x,y+h+.52,z,.13,.26,.03,0xc8a25d,6)
}
export function lancet(m:Masonry,x:number,y:number,width:number,h:number,dim=false){
  const trim=dim?old:white
  arch(m,x,y-.18,.037,width+.55,h+.54,trim,true)
  arch(m,x,y-.09,.059,width+.29,h+.28,0x897d67,true)
  arch(m,x,y,.077,width,h,glass,true)
  if(width>1.32){
    const k=width*.4
    for(const s of [-1,1]){
      arch(m,x+s*k*.55,y,.1,k,h-k*1.35,tone(trim,.88),true)
      arch(m,x+s*k*.55,y+.02,.11,k-.14,h-k*1.35-.18,0x324048,true)
    }
    m.panel(x,y,.13,.098,h*.83,trim)
    m.panel(x,y+h*.37,.14,width,.085,tone(trim,.84))
    m.panel(x,y+h*.64,.14,width*.96,.075,tone(trim,.84))
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4, b=(i+1)*Math.PI/4
      const cx=x,cy=y+h-width*.61,r=width*.155
      m.beam([cx+r*Math.cos(a),cy+r*Math.sin(a),.139],[cx+r*Math.cos(b),cy+r*Math.sin(b),.139],.072,trim)
    }
  }
  m.box(x,y-.2,.105,width+.64,.15,.34,trim,tone(trim,.83))
}
export function casement(m:Masonry,x:number,y:number,w:number,h:number,trim=white){
  m.panel(x,y-.14,.028,w+.4,h+.34,tone(trim,.74))
  m.panel(x,y-.11,.044,w+.32,h+.28,trim)
  m.panel(x,y,.065,w,h,0x263033,0x5e6052)
  m.panel(x,y,.095,.115,h,trim)
  m.panel(x,y+h*.63,.106,w,.135,trim)
  for(const shift of [-.25,.25])m.panel(x+shift*w,y,.079,.031,h,0x928872)
  m.box(x,y-.22,.115,w+.58,.16,.31,trim,tone(trim,.8))
  m.box(x,y+h+.16,.104,w+.56,.13,.28,trim,tone(trim,.73))
}
export function lucarne(m:Masonry,x:number,y:number,z:number,w:number,rich:boolean){
  const h=w*1.02,bright=rich?white:chalk
  block(m,x,y,z-1.18,w,h,2.4,bright)
  m.at(x,y,z+.04,0,()=>{
    casement(m,0,.24,w*.61,h*.72,rich?white:oak)
    m.face([-w*.5,h,0],[w*.5,h,0],[0,h+w*.69,0],null,bright,old)
    for(const s of [-1,1]){
      m.material=10
      m.face([0,h+w*.75,.08],[s*w*.56,h-.075,.08],[s*w*.56,h-.075,-3],[0,h+w*.75,-3],slate)
      m.material=0
      m.beam([0,h+w*.75,.11],[s*w*.56,h-.075,.11],w*.09,rich?white:oak)
      if(rich)pinnacle(m,s*w*.49,h-.12,.08,1.54,.145)
    }
    if(rich)pinnacle(m,0,h+w*.66,.07,1.25,.115)
  })
}
export function palace(m:Masonry,r:Rng,w:number,d:number,h:number,rise:number,theme:Style=royal,rich=true,cover=true){
  block(m,0,-1.35,0,w,h+1.35,d,theme.wall)
  const levels=h>9.2?2:1
  for(let i=0;i<=levels;i++){
    const t=i*h/levels
    block(m,0,t-.08,0,w+.31,.23,d+.31,white)
  }
  block(m,0,h-.58,0,w+.4,.15,d+.4,white)
  walls(m,w,d,(length,side)=>{
    const bays=Math.max(1,Math.round(length/(rich?5.4:4.3)))
    for(let i=0;i<bays;i++){
      const x=(i+.5-bays*.5)*length/bays
      if(side===0&&i===Math.floor(bays*.5)){
        door(m,theme,x,0,1.66,3.04,true)
        arch(m,x,3.33,.053,1.1,1.15,tone(theme.stone,1.08),true)
      }else casement(m,x,1.1,1.35,Math.min(2.2,h/levels-1.9))
      if(levels>1)casement(m,x,h*.5+1,rich?1.96:1.53,rich?3.33:2.35)
      if(cover&&side%2===0&&rich&&i%2===0)lucarne(m,x,h-.44,.12,2.32,true)
      if(rich&&side%2===0){
        for(const dx of [-1,1])m.box(x+dx*(length/bays*.5-.15),h*.51,.085,.19,h*.49,.24,white,old)
      }
    }
  })
  if(cover){
    m.at(0,0,0,Math.PI*.5,()=>roof(m,theme,r,d,w,h+.12,rise,Math.min(w*.18,d*.48),.34))
    for(let x=-w/2+2.35;x<w*.5-1;x+=9.95){
      chimney(m,x,h+rise*.45,1.45,rise*.65+1.22,1.14,rich?0x996048:old)
      pinnacle(m,x,h+rise+.25,0,.92,.12)
    }
  }else{
    // The Sept Vertus account records roofing in the following quarter.
    for(let x=-w*.5;x<=w*.5;x+=2.38){
      m.beam([x,h,-d*.5],[x,h,d*.5],.20,oak)
      if(x<w*.17){
        for(const s of [-1,1])m.beam([x,h,s*d*.54],[x,h+rise,0],.21,pale)
        m.beam([x,h,0],[x,h+rise,0],.19,oak)
        m.beam([x,h+rise*.47,-d*.28],[x,h+rise*.47,d*.28],.16,pale)
      }
    }
    m.beam([-w*.5,h+rise,0],[w*.16,h+rise,0],.22,oak)
    m.box(0,h+.013,0,w-.88,.05,d-.88,0x645340)
  }
}
// A real open soffit. Both the camera and a walker pass under the arch.
export function archBay(m:Masonry,span:number,base:number,rise:number,top:number,depth:number,n=13){
  const hw=span/2,hz=depth/2
  for(let j=0;j<n;j++){
    const a=j*Math.PI/n,b=(j+1)*Math.PI/n
    const x=hw*Math.cos(a),u=hw*Math.cos(b),y=base+rise*Math.sin(a),v=base+rise*Math.sin(b)
    const toneA=j%3===0?old:tone(chalk,.82)
    m.face([x,y,hz],[x,y,-hz],[u,v,-hz],[u,v,hz],0x8d7e67,0x786952)
    for(const f of [-1,1]){
      const front=f*hz,detail=f*(hz+.047)
      m.material=14
      m.face([u*f,v,front],[x*f,y,front],[x*f,top,front],[u*f,top,front],chalk,0xae9b7b)
      m.material=0
      m.face([u*f,v,detail],[x*f,y,detail],[(hw+.38)*Math.cos(a)*f,y+.48*Math.sin(a),detail],[(hw+.38)*Math.cos(b)*f,v+.48*Math.sin(b),detail],j%2?white:chalk,toneA)
    }
  }
  m.face([-hw,top,hz],[hw,top,hz],[hw,top,-hz],[-hw,top,-hz],old)
}
export function scaffold(m:Masonry,width:number,h:number,depth=1.17){
  const frames=Math.max(1,Math.ceil(width/2.77))
  for(let i=0;i<=frames;i++){
    const x=width*(i/frames-.5)
    for(const z of [0,depth])m.box(x,0,z,.115,h+.8,.115,oak)
    for(let y=1.7;y<h+.6;y+=2.62){
      m.box(x,y-.19,depth*.5,.14,.14,depth+.43,pale)
      if(i===frames)continue
      const right=x+width/frames
      if(i%2===0)m.beam([x,y-.23,depth+.08],[right,y+2.31,depth+.08],.105,oak)
    }
  }
  for(let y=1.7;y<h+.6;y+=2.62){
    for(const z of [.13,.4,.67,.94])m.box(0,y-.08,z*depth,width+.33,.085,depth*.234,pale,oak)
    m.box(0,y+.64,depth,width+.24,.085,.09,oak)
  }
  for(const x of [width*.5-.81,width*.5-.22])m.beam([x,0,depth+1.56],[x,h+.95,depth],.094,pale)
  for(let y=.25;y<h+.86;y+=.35)m.box(width*.5-.51,y,depth+1.56*(1-y/(h+.95)),.64,.063,.074,oak)
}
