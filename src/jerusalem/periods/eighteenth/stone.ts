import type { MeshBuilder, V3 } from '../../../mesh.ts'

// Local facades look south (+z). The vertical argument is the base, in metres.
export const pi = Math.PI
export const ashlar = 0xc8b496, chalk = 0xe1cfad, honey = 0xb49a77, sand = 0xd1ba96
export const umber = 0x806149, shadow = 0x433c36, timber = 0x795039, iron = 0x423c35
export const red = 0xa4644d, grey = 0x817568, lead = 0x737b7d, seam = 0x525e62
export const water = 0x548487, limestone = 14

export function mass(m: MeshBuilder, x: number, y: number, z: number, w: number, h: number,
                     d: number, c = ashlar, yaw = 0) {
  m.box(x, y + h * .5, z, w, h, d, c, yaw)
}

export function panel(m: MeshBuilder, x: number, y: number, z: number, w: number, h: number, c: number) {
  m.quad([x-w/2, y, z], [x+w/2, y, z], [x+w/2, y+h, z], [x-w/2, y+h, z], c)
}

export function roundel(m: MeshBuilder, x: number, y: number, z: number, r: number, c: number, n = 12) {
  m.cylinder(x, y, z, r, r, .09, n, c, 0, pi/2)
}

export function face(m: MeshBuilder, x: number, y: number, z: number, w: number, h: number,
                     rise: number, c: number, point = 0) {
  panel(m, x, y, z, w, h, c)
  for (let i = 0; i < 8; i++) {
    const sample = (j: number): V3 => {
      const a = pi*(j/8 - .5)
      return [x + w*.5*Math.sin(a), y+h+rise*Math.cos(a)*(1-point*Math.abs(Math.sin(a))), z]
    }
    m.tri([x,y+h,z], sample(i+1), sample(i), c)
  }
}

// Cut a genuine opening in free-standing stonework. Each voussoir has its
// own two faces and soffit. A zero depth gives a thin, wall-backed moulding.
export function arch(m: MeshBuilder, x: number, spring: number, z: number, span: number,
                     rise: number, rim: number, depth: number, c = chalk, alt = c,
                     point = .15, crown = 0, segments = 10) {
  const sample = (i: number, t: number, back = 0): V3 => {
    const a = pi*(i/segments-.5), s = Math.sin(a)
    return [x+(span*.5+t)*s, spring+(rise+t)*Math.cos(a)*(1-point*Math.abs(s)), z-back]
  }
  for (let i = 0; i < segments; i++) {
    const a = sample(i,0), b = sample(i+1,0), e = sample(i,rim), f = sample(i+1,rim)
    const tint = i%2 ? alt : c
    m.quad(a,b,f,e,tint)
    if (depth) {
      const ab = sample(i,0,depth), bb = sample(i+1,0,depth)
      const eb = sample(i,rim,depth), fb = sample(i+1,rim,depth)
      m.quad(ab,eb,fb,bb,tint)
      m.quad(ab,bb,b,a,honey)
      if (!crown) m.quad(e,f,fb,eb,tint)
      else {
        m.quad(e,f,[f[0],crown,z],[e[0],crown,z],ashlar)
        m.quad(fb,eb,[eb[0],crown,z-depth],[fb[0],crown,z-depth],ashlar)
      }
    }
  }
}

export function column(m: MeshBuilder, x: number, z: number, h: number, r: number, c = chalk) {
  const cap = Math.min(.25*h, .9*r)
  mass(m,x,-.12,z,2.8*r,cap+.12,2.8*r,ashlar)
  m.cylinder(x,h/2,z,.87*r,r,h-2*cap,8,c)
  m.cylinder(x,h-cap*.64,z,1.5*r,.91*r,.72*cap,8,ashlar,pi/8)
  mass(m,x,h-.29*cap,z,2.9*r,.3*cap,2.9*r,chalk)
}

export function arcade(m: MeshBuilder, count: number, pitch: number, shaft: number, rise: number,
                       depth: number, c = chalk, alt = honey, round = false, columns = false) {
  const rim = pitch*.08, crown = shaft+rise+rim+.22
  for (let i = 0; i <= count; i++) {
    const x = pitch*(i-count/2)
    if (columns && i && i < count) column(m,x,0,shaft,rim)
    else {
      mass(m,x,-.62,0,2*rim,shaft+.62,depth,c)
      mass(m,x,shaft-.19,0,2*rim+.16,.19,depth+.16,chalk)
    }
    if (i) arch(m,x-pitch/2,shaft,depth/2,pitch-2*rim,rise,rim,depth,c,alt,round ? 0 : .2,crown,8)
  }
  mass(m,0,crown-.06,0,count*pitch+2*rim+.14,.31,depth+.22,chalk)
}

export function windowBay(m: MeshBuilder, x: number, base: number, z: number, w: number,
                          h: number, bars = false, color = shadow, point = 0) {
  const rise = w*.57
  face(m,x,base,z,w,h-rise,rise,color,point)
  arch(m,x,base+h-rise,z+.022,w,rise,w*.11,0,chalk,sand,point,0,8)
  for (const j of [-1,1]) panel(m,x+j*w*.55,base,z+.023,w*.1,h-rise,chalk)
  panel(m,x,base-.1,z+.025,w*1.33,.12,honey)
  if (bars) {
    for (const j of [-1,0,1]) panel(m,x+j*w*.24,base,z+.04,w*.046,h-rise*.38,grey)
    for (const j of [.24,.54,.77]) panel(m,x,base+j*(h-rise*.33),z+.046,w,.046*w,grey)
  }
}

export function dome(m: MeshBuilder, x: number, y: number, z: number, r: number, h: number,
                     c: number, n = 16, bands = 5, ribs?: number) {
  const saved = m.material
  if (c === lead || c === seam) m.material = 0
  const sample = (i: number, j: number, edge = 0): V3 => {
    const angle = 2*pi*(i%n)/n+edge
    const b = pi*.5*j/bands, d = r*Math.cos(b)
    return [x+d*Math.sin(angle), y+h*Math.sin(b), z+d*Math.cos(angle)]
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < bands; j++) {
      const a = sample(i,j), b = sample(i+1,j)
      if (j === bands-1) m.tri(a,b,[x,y+h,z],c)
      else m.quad(a,b,sample(i+1,j+1),sample(i,j+1),c)
      if (ribs !== undefined && j < bands-1) {
        const raised = (k: number, delta: number): V3 => {
          const t = sample(i,k,delta)
          return [x+(t[0]-x)*1.004,t[1]+.03,z+(t[2]-z)*1.004]
        }
        const a0 = .047/r
        m.quad(raised(j,-a0),raised(j,a0),raised(j+1,a0),raised(j+1,-a0),ribs)
      }
    }
  }
  m.material = saved
}

export function finial(m: MeshBuilder, x: number, y: number, z: number, scale = 1) {
  const saved = m.material
  m.material = 0
  const brass = 0xaf8844
  m.cylinder(x,y+.84*scale,z,.045*scale,.115*scale,2*scale,8,brass)
  for (let i = 0; i < 3; i++) {
    const r = (.27-.058*i)*scale
    m.sphere(x,y+(.3+i*.52)*scale,z,r,r*1.18,r,brass,8)
  }
  m.push(x,y+2.09*scale,z,pi*.18)
  for (let i = 0; i < 12; i++) {
    const p = (j: number, inner: boolean): V3 => {
      const a = (j/12-.5)*pi*1.59
      return [.37*scale*Math.sin(a),scale*(-.37*Math.cos(a)+(inner ? .145*Math.sin(pi*j/12) : 0)),0]
    }
    const a = p(i,false), b = p(i+1,false), c = p(i+1,true), d = p(i,true)
    m.quad(a,b,c,d,brass).quad(d,c,b,a,brass)
  }
  m.pop()
  m.material = saved
}

export function roof(m: MeshBuilder, x: number, y: number, z: number,
                     w: number, h: number, d: number, c: number, yaw = 0) {
  m.push(x,y,z,yaw)
  const a = w/2, b = d/2
  m.quad([0,h,b],[a,0,b],[a,0,-b],[0,h,-b],c)
  m.quad([-a,0,b],[0,h,b],[0,h,-b],[-a,0,-b],c)
  m.tri([-a,0,b],[a,0,b],[0,h,b],ashlar)
  m.tri([a,0,-b],[-a,0,-b],[0,h,-b],ashlar)
  mass(m,0,h-.08,0,.24,.15,d+.05,c)
  m.pop()
}

export function house(m: MeshBuilder, x: number, z: number, w: number, h: number, d: number,
                      c = sand, yaw = 0, skirt = 1.4) {
  mass(m,x,-skirt,z,w,h+skirt,d,c,yaw)
  mass(m,x,h-.16,z,w+.3,.25,d+.3,honey,yaw)
  mass(m,x,h+.09,z,w+.16,.19,d+.16,chalk,yaw)
}

export function minaret(m: MeshBuilder, x: number, z: number, h: number, w: number,
                        ornate = false, top = true) {
  m.push(x,0,z)
  const cornice = h-w*1.65
  house(m,0,0,w+.72,Math.min(7,h*.27),w+.72,ashlar)
  mass(m,0,0,0,w,cornice,w,sand)
  for (let j = 0; j < 4; j++) {
    m.push(0,0,0,pi*.5*j)
    windowBay(m,0,cornice-4.8,w/2+.024,.82,2.1,false,shadow,.14)
    if (ornate) {
      for (const dx of [-w*.22,w*.22]) windowBay(m,dx,cornice-11,w/2+.024,1.03,3.15,true)
      for (const dx of [-w*.38,w*.38]) panel(m,dx,9,w/2+.04,.16,cornice-11,chalk)
    }
    for (const k of [-2,-1,0,1,2]) mass(m,k*w*.19,cornice-.6,w/2+.18,.26,.68,.65,honey)
    m.pop()
  }
  for (const a of [.44,.71]) mass(m,0,a*cornice,0,w+.21,.24,w+.21,honey)
  mass(m,0,cornice,0,w+1.3,.38,w+1.3,chalk)
  mass(m,0,cornice+.38,0,w+1.16,.74,w+1.16,ashlar)
  mass(m,0,cornice+1.12,0,w+1.26,.16,w+1.26,chalk)
  mass(m,0,cornice+.2,0,w*.55,w*1.14,w*.55,sand)
  for (let i = 0; i < 4; i++) {
    m.push(0,0,0,pi*.5*i)
    for (const dx of [-.42,0,.42]) mass(m,dx*w,cornice+.4,w/2,.12,2.85,.12,timber)
    m.pop()
  }
  mass(m,0,cornice+3.18,0,w+1.28,.17,w+1.28,timber)
  const y = cornice+w*1.14
  if (top) dome(m,0,y,0,w*.34,h-y,lead,10,4)
  else m.cylinder(0,y+(h-y)*.4,0,.12,w*.43,.84*(h-y),8,chalk)
  m.pop()
}

// Heights here run from the plinth on the roof to the cap. Zohar et al.,
// table 1, compare 12.75 m at al-Qal'a with a proposed 9.5–10.2 m at Zion.
export function shaft(m: MeshBuilder, h: number, dia: number, gallery: number) {
  const r = dia/2, cap = h-gallery
  const ring = (y: number, ht: number, a: number, b: number, c: number) =>
    m.cylinder(0,y+ht*.5,0,a*r,b*r,ht,16,c,pi/16)
  mass(m,0,-.19,0,2.48*r,h*.115+.19,2.48*r,honey)
  ring(.1*h,h*.101,1,1.27,sand)
  ring(.2*h,gallery-.2*h,.92,1,ashlar)
  for (const y of [.199*h,gallery-.85,gallery-.68]) ring(y,.128,1.066,1.066,chalk)
  ring(gallery-.56,.44,1.36,1,honey)
  ring(gallery-.12,.2,1.41,1.4,chalk)
  ring(gallery,cap*.52,.7,.71,sand)
  for (let j = 0; j < 16; j++) {
    m.push(0,0,0,j*pi/8)
    if (j%4 === 0) {
      panel(m,0,gallery-1.84,r*.96,.22,.63,shadow)
      panel(m,0,gallery+.15,r*.71,.44,.89,timber)
    }
    mass(m,0,gallery+.06,r*1.29,.084,.79,.084,umber)
    mass(m,0,gallery+.77,r*1.29,.521*r,.094,.087,timber)
    m.pop()
  }
  ring(gallery+cap*.48,.11,.77,.79,chalk)
  ring(gallery+cap*.5,cap*.51,.09,.76,lead)
  finial(m,0,h-.03,0,.25)
}
