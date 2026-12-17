import type { MeshBuilder, V3 } from '../../../mesh.ts'

export const east = Math.PI/2
export const chalk = 0xe6d6ba, cream = 0xd9c8ad, ash = 0xc8b395, base = 0xad9679
export const honey = 0xd9b06a, gold = 0xdca743, white = 0xeee2c7, shade = 0x473932
export const earth = 0xaa875f, dust = 0xc0a67f, umber = 0x78513b, beam = 0x90613f
export const rust = 0xa75942, red = 0x8b3e32, night = 0x55433a, grape = 0x713f4b

/** Apply stone grain to masonry and leave plaster, soil and timber unpatterned. */
export function block(m: MeshBuilder,x: number,y: number,z: number,w: number,h: number,
  d: number,c: number,yaw=0) {
  const saved = m.material
  m.material = 14
  m.box(x,y,z,w,h,d,c,yaw)
  m.material = saved
}

export function sheet(m: MeshBuilder,x: number,y: number,z: number,w: number,d: number,c: number) {
  const a = w*.5, b = d*.5
  m.quad([x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b],c)
}

export function panel(m: MeshBuilder,x: number,y: number,z: number,w: number,h: number,c: number) {
  m.quad([x-w*.5,y,z],[x+w*.5,y,z],[x+w*.5,y+h,z],[x-w*.5,y+h,z],c)
}

export function doorway(m: MeshBuilder,x: number,y: number,z: number,w: number,h: number,
  closed=false) {
  panel(m,x,y,z+.025,w,h,shade)
  if (closed) {
    for (const s of [-1,1]) panel(m,x+s*w*.242,y,z+.048,w*.466,h-.08,umber)
    for (const v of [.19,.79]) m.box(x,y+h*v,z+.069,w*.94,.14,.09,beam)
  }
  for (const s of [-1,1]) m.box(x+s*(w+.24)/2,y+h/2,z+.035,.24,h,.27,cream)
  m.box(x,y+h+.155,z+.062,w+.92,.31,.35,chalk)
  m.box(x,y+.005,z+.19,w+.55,.16,.55,ash)
}

export function leaf(m: MeshBuilder,x: number,y: number,z: number,w: number,h: number) {
  panel(m,x,y,z+.03,w,h,night)
  m.box(x,y-.065,z+.09,w+.34,.145,.23,cream)
  m.box(x,y+h+.07,z+.04,w+.37,.14,.19,beam)
}

export function house(m: MeshBuilder,x: number,y: number,z: number,w: number,d: number,
  h: number,yaw: number,wall=ash,closed=false) {
  m.push(x,y,z,yaw)
  block(m,0,(h-1.3)/2,0,w,h+1.3,d,wall)
  block(m,0,-.29,0,w+.24,1.22,d+.18,base)
  for (const side of [-1,1]) {
    m.box(0,h-.095,side*d/2,w,.27,.26,umber)
    block(m,0,h+.21,side*(d-.32)/2,w,.42,.32,wall)
    block(m,side*(w-.32)/2,h+.185,0,.32,.37,d-.63,wall)
  }
  sheet(m,0,h+.027,0,w-.56,d-.56,dust)
  for (let k=1; k<w/1.08; k++) m.box(k*1.08-w/2,h-.23,d/2+.07,.15,.19,.27,beam)
  doorway(m,-.11*w,.06,d/2,Math.min(1.47,w*.26),2.03,closed)
  if (w>5.3) leaf(m,w*.276,1.47,d/2,.86,.79)
  if (h>5.2) for (let k=-1; k<=1; k++) leaf(m,k*w*.315,h-2.13,d/2,.91,1.22)
  m.pop()
}

export function steps(m: MeshBuilder,x: number,y: number,z: number,w: number,
  n: number,drop: number,run: number,bottom: number) {
  for (let i=0; i<n; i++) {
    const top = y-i*drop
    m.box(x,(top+bottom)/2,z+run*(i+.5),w,top-bottom,run,i%2===0 ? cream : chalk)
  }
}

function drum(m: MeshBuilder,x: number,y: number,z: number,low: number,high: number,
  height: number,c: number) {
  const p = (i: number,r: number,v: number): V3 =>
    [x+r*Math.sin(i*Math.PI/4),y+v,z+r*Math.cos(i*Math.PI/4)]
  for (let i=0; i<8; i++) m.quad(p(i,low,0),p(i+1,low,0),p(i+1,high,height),p(i,high,height),c)
}

/** Plain shaft, necking rings, echinus and square abacus. */
export function doric(m: MeshBuilder,x: number,y: number,z: number,h: number,r: number) {
  drum(m,x,y,z,r,r*.79,h-.89*r,cream)
  drum(m,x,y+h-r*.89,z,.88*r,.88*r,.13*r,chalk)
  drum(m,x,y+h-r*.76,z,.83*r,1.27*r,.45*r,chalk)
  m.box(x,y+h-r*.155,z,r*2.62,r*.31,r*2.62,white)
}

export function gallery(m: MeshBuilder,x: number,y: number,z: number,w: number,
  count: number,h: number,r: number,rich=false) {
  for (let i=0; i<=count; i++) doric(m,x+w*(i/count-.5),y,z,h,r)
  m.box(x,y+h+.28,z,w+2.44*r,.56,2.27*r,cream)
  m.box(x,y+h+.66,z,w+2.68*r,.21,2.7*r,chalk)
  if (!rich) return
  m.box(x,y+h+1.07,z,w+2.53*r,.62,2.23*r,ash)
  for (let j=0; j<=count*2; j++) {
    const u = x+w*(j/(2*count)-.5)
    m.box(u,y+h+1.07,z+1.15*r,.58,.63,.15,chalk)
    for (const s of [-1,1]) panel(m,u+s*.133,y+h+.79,z+1.15*r+.078,.067,.54,base)
  }
  m.box(x,y+h+1.5,z,w+2.92*r,.25,r*2.86,white)
}

export function awning(m: MeshBuilder,x: number,y: number,z: number,w: number,d: number,
  yaw=0) {
  m.push(x,y,z,yaw)
  for (const s of [-1,1]) {
    for (const k of [-1,1]) m.box(s*(w-.62)/2,1.23,k*(d-.54)/2,.17,2.64,.17,umber)
    m.box(0,2.59,s*(d-.54)/2,w,.2,.21,beam)
  }
  const n = Math.ceil(w/.38)
  for (let i=0; i<n; i++)
    m.box(w*((i+.5)/n-.5),2.77,0,w/n-.063,.15,d+.24,i%3===2 ? earth : dust)
  m.pop()
}

export function tree(m: MeshBuilder,x: number,y: number,z: number,k: number,scale=1) {
  m.push(x,y,z,k*.99)
  m.cylinder(0,.87*scale,0,.19*scale,.32*scale,2.27*scale,6,umber)
  for (let i=0; i<3; i++) {
    m.push(0,0,0,2.09*i)
    m.beam([0,1.13*scale,0],[1.36*scale,2.39*scale,0],.24*scale,umber)
    m.sphere(1.17*scale,(3.13+i*.29)*scale,0,scale*1.59,scale*1.3,scale*1.62,
      [0x777e45,0x838b54,0x696f40][(k+i)%3],6)
    m.pop()
  }
  m.pop()
}

export function jar(m: MeshBuilder,x: number,y: number,z: number,s: number,c=rust) {
  m.cylinder(x,y+.34*s,z,.41*s,.24*s,.68*s,9,c)
  m.cylinder(x,y+.78*s,z,.19*s,.41*s,.22*s,9,c)
  m.cylinder(x,y+.93*s,z,.23*s,.17*s,.095*s,9,0xc17952)
  m.cylinder(x,y+.981*s,z,.156*s,.156*s,.018*s,9,shade)
}

export function well(m: MeshBuilder,x: number,y: number,z: number) {
  m.cylinder(x,y+.19,z,1.11,1.16,.45,12,ash)
  m.cylinder(x,y+.58,z,.88,.96,.53,12,cream)
  m.cylinder(x,y+.857,z,.61,.62,.035,12,shade)
}
