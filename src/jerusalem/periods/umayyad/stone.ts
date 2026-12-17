import type {MeshBuilder, V3} from '../../../mesh.ts'

export type Mesh = MeshBuilder
export const pi = Math.PI
export const tau = 2 * pi
export const ashlar = 0xb99c79, buff = 0xcfb28c, chalk = 0xd9c6a4
export const marl = 0x9e836b, lime = 0xd8bc97, sand = 0xc4a684
export const lead = 0x6d7275, slate = 0x575c62, joint = 0x443f39
export const cedar = 0x6b4531, shade = 0x392f2a, bronze = 0x926032
export const clay = 0xa65f42, darkTile = 0x8d5039, capTile = 0xc18158

/** Lay a block between two levels, rather than placing it by the centroid. */
export function block(m:Mesh, x:number,z:number,w:number,d:number,
                      base:number, top:number,color:number) {
  m.box(x,(base+top)/2,z,w,top-base,d,color)
}

export function sill(m:Mesh, w:number,d:number,top=.24,color=buff) {
  block(m,0,0,w,d,-1.45,top,color)
}

export function face(m:Mesh, x:number,y:number,z:number,w:number,h:number,c:number) {
  const l = x-w/2, r = x+w/2
  m.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],c)
}

/** An arched recess or screen set against a wall facing local south. */
export function light(m:Mesh,x:number,y:number,z:number,w:number,h:number,c:number,n=6) {
  const r = w/2, cy = y+h-r
  face(m,x,y,z,w,h-r,c)
  for (let i=0; i<n; i++) {
    const a = i*pi/n, b = (i+1)*pi/n
    m.tri([x,cy,z],[x+r*Math.cos(a),cy+r*Math.sin(a),z],
      [x+r*Math.cos(b),cy+r*Math.sin(b),z],c)
  }
}

/** Voussoirs around an opening. Local origin at its springing. */
export function arc(m:Mesh,z:number,r:number,t:number,color:number,accent=color,n=10,rise=r) {
  function point(i:number,rad:number):V3 {
    return [Math.cos(i*pi/n)*rad,Math.sin(i*pi/n)*(rise+rad-r),z]
  }
  for (let i=0; i<n; i++) {
    m.quad(point(i,r),point(i,r+t),point(i+1,r+t),point(i+1,r),i%2?accent:color)
  }
}

/** Actual open arcade with stone soffits, solid spandrels and both elevations. */
export function opening(m:Mesh, span:number, spring:number, depth:number,
                        color=buff, n=8, rise=span/2) {
  const r = span/2, d = depth/2, top = spring+rise+.29
  for (let i=0; i<n; i++) {
    const a = i*pi/n, b = (i+1)*pi/n
    const x = r*Math.cos(a), y = spring+rise*Math.sin(a)
    const u = r*Math.cos(b), v = spring+rise*Math.sin(b)
    m.quad([x,y,d],[x,top,d],[u,top,d],[u,v,d],color)
    m.quad([x,y,-d],[u,v,-d],[u,top,-d],[x,top,-d],color)
    m.quad([x,y,d],[u,v,d],[u,v,-d],[x,y,-d],ashlar)
  }
}

/** A gently tapered shaft, block abacus and flared capital. */
export function pillar(m:Mesh,x:number,z:number,h:number,r=.25,stone=chalk,full=true) {
  block(m,x,z,2.9*r,2.9*r,-.04,.27,ashlar)
  m.cylinder(x,h/2-.07,z,r*.86,r,h-.63,full?10:7,stone)
  if (full) {
    m.cylinder(x,.32,z,r*1.04,r*1.37,.16,8,buff)
    m.cylinder(x,h-.31,z,r*1.55,r*.90,.34,8,buff)
  }
  block(m,x,z,3.3*r,3.3*r,h-(full?.17:.39),h+.02,full?chalk:buff)
}

/** A row of covered bays. The front columns run along z=0 and the roof goes north. */
export function walk(m:Mesh,span:number,depth:number,bays:number,h:number,roof:number,arched=false) {
  const dx = span/bays
  block(m,0,-depth/2,span+.76,depth+1,-.35,.12,ashlar)
  for (let i=0; i<=bays; i++) {
    const x = i*dx-span/2
    pillar(m,x,0,h,.24,[chalk,0xc1ab91,0xdac3a5][i%3],false)
    if (i<bays && arched) {
      m.push(x+dx/2,0,0)
      opening(m,dx,h,.64,buff,6,dx*.38)
      m.pop()
    }
  }
  const beam = h+(arched?dx*.38+.29:0)
  block(m,0,0,span+.7,.73,beam,beam+.27,cedar)
  block(m,0,-depth,span+.76,.76,.1,beam+1.2,buff)
  block(m,0,-depth,span+.97,.88,beam+1.2,beam+1.4,chalk)
  m.box(0,beam+.61,-depth/2,span+1,.25,depth+.95,roof,0,Math.atan(.8/depth))
}

/** Symmetrical two-slope tiled or sheet roof with a raised ridge, along local z. */
export function pitch(m:Mesh,w:number,d:number,eave:number,rise:number,
                      tile=clay,cap=capTile,stone=buff) {
  const r = w/2, end = d/2
  m.tri([-r,eave,end],[r,eave,end],[0,eave+rise,end],stone)
  m.tri([r,eave,-end],[-r,eave,-end],[0,eave+rise,-end],stone)
  for (const side of [-1,1]) {
    m.box(side*r/2,eave+rise/2,0,Math.hypot(r,rise)+.45,.24,d+.66,
      tile,0,0,-side*Math.atan2(rise,r))
  }
  m.box(0,eave+rise+.12,0,.33,.24,d+.8,cap)
}

/** One hollow course. Works for a wall, a conical roof or a level annulus. */
export function course(m:Mesh,sides:number,r0:number,y0:number,r1:number,y1:number,
                       color:number,offset=pi/sides) {
  function pt(i:number,r:number,y:number):V3 {
    const a = i*tau/sides+offset
    return [r*Math.sin(a),y,r*Math.cos(a)]
  }
  for (let i=0; i<sides; i++) {
    m.quad(pt(i,r0,y0),pt(i+1,r0,y0),pt(i+1,r1,y1),pt(i,r1,y1),color)
  }
}

/** Faceted meridians with a subtle rolled seam between sheets. */
export function cupola(m:Mesh,y:number,r:number,rise:number,
                       panels:number,rings:number,colors:number[],seam:number) {
  function pt(i:number,edge:number,j:number):V3 {
    const a = tau*(i+edge)/panels, t = j*pi/(2*rings)
    const radius = (r+(edge===0 || edge===1 ? seam : 0))*Math.cos(t)
    return [radius*Math.sin(a),y+rise*Math.sin(t),radius*Math.cos(a)]
  }
  for (let i=0; i<panels; i++) {
    const cuts = seam ? [0,.08,.92,1] : [0,1]
    for (let k=1; k<cuts.length; k++) {
      const a = cuts[k-1], b = cuts[k]
      const color = seam && k!==2 ? colors[0] : colors[(i*13+2)%colors.length]
      for (let j=0; j<rings; j++) {
        const l=pt(i,a,j), r0=pt(i,b,j)
        if (j===rings-1) m.tri(l,r0,[0,y+rise,0],color)
        else m.quad(l,r0,pt(i,b,j+1),pt(i,a,j+1),color)
      }
    }
  }
}

/** Stair width runs along x. Rise toward north, top edge at z=0. */
export function steps(m:Mesh,w:number,h:number,n:number,run=.36) {
  for (let i=0; i<n; i++) {
    block(m,0,(i+.5)*run,w,run+.012,-.18,h*(n-i)/n,i%2 ? buff : lime)
  }
}
