import type {MeshBuilder, V3} from '../../../mesh.ts'

// Faces built in the local x/y plane look south. Positive rotations turn them east.
export const pi = Math.PI
export const ashlar = 0xb99e7d, honey = 0xc5a47b, chalk = 0xdac5a4, cream = 0xead6b4
export const rose = 0xb48b72, sand = 0xcfb793, rubble = 0x93775f, paving = 0xc0ab8f
export const lead = 0x66767c, seam = 0x849092, reed = 0xa77c54, oak = 0x73513b
export const bronze = 0x685442, dark = 0x483e37, shade = 0x393839, gold = 0xd1a851
export type M = MeshBuilder

/** Leave the caller's transform and surface setting intact. */
export function limestone(build:(m:M)=>void) {
  return (m:M) => {
    const previous = m.material
    m.material = 14
    build(m)
    m.material = previous
  }
}

export function plinth(m:M, x:number, z:number, w:number, d:number, y=.16, depth=2.4) {
  m.box(x, (y-depth-.12)/2, z, w, y+depth-.12, d, rubble)
  m.box(x, y-.1, z, w+.08, .2, d+.08, paving)
}

export function cross(m:M, y:number, scale=1, colour=bronze) {
  const old=m.material
  m.material=0
  m.box(0,y+1.08*scale,0,.19*scale,2.16*scale,.16*scale,colour)
  m.box(0,y+1.5*scale,0,1.32*scale,.18*scale,.165*scale,colour)
  m.cylinder(0,y+.06*scale,0,.21*scale,.4*scale,.4*scale,8,colour)
  m.material=old
}

/** Outward-facing surface of revolution. An open mouth leaves a genuine oculus. */
export function turn(m:M, n:number, profile:[radius:number,y:number][], colour:number, yaw=0) {
  const point=(i:number,[r,y]:[number,number]):V3=>{
    const a=2*pi*(i%n)/n+yaw
    return [r*Math.sin(a),y,r*Math.cos(a)]
  }
  for (let j=1;j<profile.length;j++) for (let i=0;i<n;i++) {
    const low=profile[j-1], high=profile[j]
    const a=point(i,low), b=point(i+1,low), c=point(i+1,high)
    if (!high[0]) m.tri(a,b,c,colour)
    else m.quad(a,b,c,point(i,high),colour)
  }
}

export function dome(m:M, y:number, r:number, rise:number, colour:number, n=20) {
  const profile:[number,number][]=[[r,y]]
  for(let j=1;j<6;j++) profile.push([r*Math.cos(j*pi/12),y+rise*Math.sin(j*pi/12)])
  profile.push([0,y+rise])
  turn(m,n,profile,colour)
}

export function stairs(m:M, width:number, run:number, height:number, count:number) {
  const step=run/count
  for(let i=0;i<count;i++) {
    const h=height*(1-i/count)
    m.box(0,h/2,(i+.5)*step,width,h,step,i%3===1?chalk:sand)
  }
}

// The small cusp distinguishes pointed lights from round Romanesque heads.
function arc(i:number,n:number,r:number,h:number,z:number,pointed:boolean):V3 {
  const a=pi*i/n
  const x=-Math.cos(a)
  return [r*x,h*Math.sin(a)*(pointed?1-.25*Math.abs(x):1),z]
}

/** Shaded aperture with projected arch stones, springers and inner reveal. */
export function light(m:M, x:number, y:number, width:number, jamb:number, rise:number,
                      edging=.14, fill=shade, pointed=false, n=6) {
  const r=width/2, t=edging
  m.push(x,y,0)
  m.quad([-r,0,.022],[r,0,.022],[r,jamb,.022],[-r,jamb,.022],fill)
  if(t>0) {
    for (const s of [-1,1]) m.box(s*(r+t/2),jamb/2,.056,t,jamb,.125,chalk)
    m.box(0,.008,.066,width+2.6*t,t*.85,.17,sand)
  }
  m.push(0,jamb,0)
  for (let i=0;i<n;i++) {
    const p=(k:number,outer:number,z:number)=>arc(k,n,r+outer,rise+outer,z,pointed)
    m.tri([0,0,.022],p(i+1,0,.022),p(i,0,.022),fill)
    if(t>0) {
      const a=p(i,0,.126), b=p(i+1,0,.126), c=p(i+1,t,.126), d=p(i,t,.126)
      m.quad(a,b,c,d,i%2?chalk:sand)
      m.quad(a,p(i,0,0),p(i+1,0,0),b,rubble)
      m.quad(d,c,p(i+1,t,0),p(i,t,0),honey)
    }
  }
  m.pop().pop()
}

export function pillar(m:M, x:number, h:number, w:number, colour=chalk, round=true) {
  if(round) m.cylinder(x,h/2,0,w*.42,w*.49,h,8,colour)
  else m.box(x,h/2,0,w,h,w,colour)
  m.box(x,.125,0,w*1.26,.25,w*1.26,ashlar)
  m.box(x,h-.14,0,w*1.32,.28,w*1.32,sand)
}

/** Free-standing open arches with two finished faces and an intrados. */
export function arcade(m:M, length:number, bays:number, h:number, w=.61, depth=.82,
                       round=false, colour=chalk, n=6, closedLoop=false) {
  const pitch=length/bays, spring=h-pitch*.47-.28, rise=h-spring-.25
  const z=depth/2
  for(let i=0;i<=bays;i++) {
    const x=-length/2+i*pitch
    if(closedLoop&&i===bays) continue
    pillar(m,x,spring,w,colour,round)
    m.box(x,(h+spring)/2,0,w,h-spring,depth,sand)
    if(i===bays) continue
    m.push(x+pitch/2,spring,0)
    for(let j=0;j<n;j++) {
      const r=(pitch-w)/2
      const a=arc(j,n,r,rise,z,false), b=arc(j+1,n,r,rise,z,false)
      const c=arc(j,n,r,rise,-z,false), d=arc(j+1,n,r,rise,-z,false)
      const top=h-spring
      m.quad(a,b,[b[0],top,z],[a[0],top,z],j%2?ashlar:sand)
      m.quad(d,c,[c[0],top,-z],[d[0],top,-z],ashlar)
      m.quad(a,c,d,b,rubble)
    }
    m.pop()
  }
  m.box(0,h+.075,0,length+w+.15,.19,depth+.28,colour)
}

export function portal(m:M, x:number, width:number, height:number, pointed=false) {
  const r=width/2
  m.push(x,0,0)
  light(m,0,0,width,height,r,.32,dark,pointed,10)
  const old=m.material
  m.material=0
  for(const s of [-1,1]) {
    m.box(s*width*.247,height/2,.055,width*.474,height,.06,oak)
    for(const f of [.25,.72]) m.box(s*width*.25,height*f,.102,width*.44,.074,.046,bronze)
    m.box(s*.127,height*.5,.109,.068,.24,.064,gold)
  }
  m.material=old
  m.box(0,height-.033,.136,width+.8,.24,.35,cream)
  for(const s of [-1,1]) {
    m.push(s*(r+.25),0,.22)
    pillar(m,0,height,.38)
    m.pop()
  }
  m.pop()
}

export function roundel(m:M, x:number, y:number, r:number) {
  m.push(x,y,.03,0,pi/2)
  m.cylinder(0,.04,0,r,r,.09,16,chalk)
  m.cylinder(0,.1,0,r*.8,r*.8,.08,16,shade)
  for(let i=0;i<4;i++) m.box(0,.168,0,.09*r,.07,1.63*r,ashlar,i*pi/4)
  m.cylinder(0,.2,0,r*.18,r*.18,.065,8,cream)
  m.pop()
}

/** Drip courses and shallow pitched roof. The ridge runs along X. */
export function ridge(m:M, length:number, width:number, y:number, h:number, colour=lead) {
  const a=width/2, b=length/2
  m.tri([b,y,a],[b,y,-a],[b,y+h,0],sand)
  m.tri([-b,y,-a],[-b,y,a],[-b,y+h,0],sand)
  for(const s of [-1,1]) {
    m.box(0,y+h/2,s*a/2,length+.4,.17,Math.hypot(a,h)+.34,colour,0,s*Math.atan2(h,a))
  }
  m.box(0,y+h+.055,0,length+.48,.18,.25,seam)
}

/** A ring of wall openings. Radius is the apothem of the supporting polygon. */
export function clerestory(m:M, radius:number, count:number, bottom:number,
                           width:number, h:number, rise:number, edge=0) {
  for(let i=0;i<count;i++) {
    m.push(0,bottom,0,2*pi*i/count).push(0,0,radius)
    light(m,0,0,width,h,rise,edge,shade)
    m.pop().pop()
  }
}

export function well(m:M,x:number,z:number) {
  m.push(x,0,z)
  m.cylinder(0,.37,0,1.07,1.17,.74,10,sand)
  m.cylinder(0,.77,0,1.16,1.16,.15,10,chalk)
  m.cylinder(0,.854,0,.89,.89,.018,10,dark)
  m.pop()
}
