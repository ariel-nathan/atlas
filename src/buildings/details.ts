import { type Masonry, type Rng, type V, tone } from './geometry.ts'
import type { Style } from './style.ts'

const halfPi = Math.PI / 2
export const golden = 0xeabd57
export const opening = 0x302820

// Run facade details in the local coordinates of a wall with its front at Z=0.
export function walls(m: Masonry, w: number, d: number, draw: (span: number, side: number) => void) {
  m.at(0, 0, d / 2, 0, () => draw(w, 0))
  m.at(w / 2, 0, 0, halfPi, () => draw(d, 1))
  m.at(0, 0, -d / 2, Math.PI, () => draw(w, 2))
  m.at(-w / 2, 0, 0, -halfPi, () => draw(d, 3))
}

export function brace(m: Masonry, x: number, y: number, u: number, v: number, z: number, w: number, c: number) {
  const f = w * .5 / Math.max(.001, Math.hypot(u - x, v - y))
  const a = (v - y) * f, b = (x - u) * f
  m.face([x + a, y + b, z], [u + a, v + b, z], [u - a, v - b, z], [x - a, y - b, z], c)
}

export function arch(m: Masonry, x: number, y: number, z: number, w: number, h: number, c: number, pointed = false) {
  const r = w / 2, rise = Math.min(h * .48, pointed ? r * 1.75 : r)
  const t = y + h - rise
  m.panel(x, y, z, w, t - y, c)
  const origin: V = [x, t, z]
  let a: V = [x + r, t, z]
  for (let j = 1; j <= 8; ++j) {
    const u = j * Math.PI / 8
    const b: V = [x + Math.cos(u) * r, t + (Math.sin(u) - (pointed ? .16 * Math.sin(2 * u) ** 2 : 0)) * rise, z]
    m.face(origin, a, b, null, c)
    a = b
  }
}

export function door(m: Masonry, s: Style, x: number, y: number, w = 1.12, h = 2.02, ornate = false) {
  const round = ornate || (s.era >= 3 && s.era < 6 && s.form !== 'eave' && s.form !== 'felt')
  const frame = ornate ? tone(s.stone, 1.17) : s.wood
  const wood = s.era >= 7 ? 0x426170 : tone(s.wood, .74)
  if (round) {
    arch(m,x,y,.034,w + .45,h + .26,frame,ornate)
    arch(m,x,y,.054,w + .1,h + .1,opening,ornate)
    arch(m,x,y,.069,w,h,wood,ornate)
  } else {
    m.panel(x,y,.04,w + .3,h + .16,frame)
    m.panel(x,y,.06,w,h,wood)
    m.box(x,y + h,.11,w + .48,.16,.23,frame)
  }
  if (s.era < 7) {
    const boards = Math.max(4, Math.floor(w / .24))
    for (let i = 1; i < boards; ++i) {
      m.panel(x + (i / boards - .5) * w, y, .083, .022, h * (round ? .75 : 1), tone(wood, .7))
    }
    if (ornate) {
      m.panel(x, y, .09, .05, h, opening)
      for (const side of [-1,1]) for (const t of [.24, .59]) m.panel(x + side * w * .32, y + t * h, .1, .36 * w, .085, 0x372d26)
    }
    m.panel(x + w * (ornate ? .09 : .32), y + h * .4, .1, .09, .1, golden)
  } else {
    m.panel(x,y + h * .15,.09,w * .68,h * .73,0x94b0b6,0x4b6975)
    m.panel(x + w * .27,y + .7,.1,.038,.65,0xe4dbce)
  }
  m.box(x,y - .2,.24,w + .6,.21,.6,s.stone)
}

export function windowPane(m: Masonry, s: Style, x: number, y: number, w: number, h: number, trim: boolean, lit: boolean) {
  const color = lit ? 0xc69556 : s.era >= 7 ? 0x7896a4 : s.form === 'eave' ? 0xc6b28e : 0x3b4546
  const frame = s.era >= 6 ? tone(s.stone, 1.15) : s.wood
  m.panel(x, y - .08, .023, w + .17, h + .17, frame)
  if (lit) {
    m.material = 8
    m.light(x,y + h / 2,.18)
  }
  m.panel(x, y, .04, w, h, tone(color, .75), color)
  m.material = 0
  if (s.era >= 3) {
    m.panel(x,y,.053,.053,h,frame)
    if (s.era < 7) m.panel(x,y + h * .6,.055,w,.054,frame)
  }
  if (trim) {
    m.box(x,y - .13,.07,w + .36,.105,.24,tone(frame,1.2))
    if (s.era >= 3 && s.era < 6 && s.form !== 'eave' && s.form !== 'flat') {
      for (const side of [-1,1]) {
        const t = x + side * (w * .7 + .09)
        m.panel(t,y - .035,.042,w * .36,h + .08,s.shutter,tone(s.shutter,.78))
        for (const v of [.14,.83]) m.panel(t,y + h * v,.055,w * .36,.064,tone(s.shutter,.68))
      }
    }
  }
}

// Tiled, hipped and curved-eave roofs use the same ridge-and-eaves layout.
// hip is the inset of each ridge end from the front/rear wall.
export function roof(m: Masonry, s: Style, r: Rng, w: number, d: number, base: number,
    rise: number, hip = 0, overhang = .36, rich = true) {
  const eave = s.form === 'eave', straw = s.form === 'thatch'
  const hw = w / 2, hd = d / 2
  const x = hw + overhang, z = hd + overhang
  const gutter = eave ? base + .04 : base - overhang * rise / Math.max(hw,hip)
  const peak = base + rise
  const rz = hip ? Math.max(0, hd - hip) : z
  const lip = straw ? .24 : .15
  const dark = tone(s.roof,.61), ridge = tone(s.roof,1.13)
  const strips = rich ? Math.max(5, Math.min(12, Math.round(Math.hypot(rise,hw) / (straw ? .65 : .42)))) : 3
  const panel = (a: V, b: V, c: V, f: V) => {
    const curved = eave && rich
    const pt = (u: number, t: number): V => {
      const bottomX = a[0] + (b[0] - a[0]) * u, bottomZ = a[2] + (b[2] - a[2]) * u
      const topX = f[0] + (c[0] - f[0]) * u, topZ = f[2] + (c[2] - f[2]) * u
      const curl = curved ? (.48 * (u * 2 - 1) ** 4 * (1 - t) ** 3 - .42 * Math.sin(t * Math.PI)) : 0
      return [bottomX + (topX - bottomX) * t, gutter + (peak - gutter) * t + curl, bottomZ + (topZ - bottomZ) * t]
    }
    const cols = curved ? 5 : 1
    for (let u = 0; u < cols; ++u) {
      let l = pt(u / cols,0), b0 = pt((u + 1) / cols,0)
      const bl: V = [l[0],l[1] - lip,l[2]], br: V = [b0[0],b0[1] - lip,b0[2]]
      m.face(bl,br,b0,l,dark,tone(dark,.75))
      m.face(br,bl,[0,gutter - lip,0],null,s.wood)
      m.material = straw ? 0 : 10
      for (let j = 1; j <= strips; j++) {
        const left = pt(u / cols,j / strips), right = pt((u + 1) / cols,j / strips)
        const hue = tone(s.roof, r.range(.955,1.04))
        m.face(l,b0,right,j === strips && c === f ? null : left,hue,tone(hue,straw ? .86 : .92))
        l = left; b0 = right
      }
      m.material = 0
    }
  }
  const A: V = [-x,gutter,z], B: V = [x,gutter,z]
  const C: V = [x,gutter,-z], D: V = [-x,gutter,-z]
  const F: V = [0,peak,rz], R: V = rz === 0 ? F : [0,peak,-rz]
  panel(B,C,R,F)
  panel(D,A,F,R)
  if (hip) {
    panel(A,B,F,F)
    panel(C,D,R,R)
    if (!eave) {
      m.beam(A,F,.108,ridge); m.beam(B,F,.108,ridge)
      m.beam(C,R,.108,ridge); m.beam(D,R,.108,ridge)
    }
  } else {
    for (const dir of [0, Math.PI]) m.at(0,0,0,dir,() => {
      m.face([-hw,base - .015,hd],[hw,base - .015,hd],[0,peak,hd],null,s.wall,tone(s.wall,.87))
      for (const side of [-1,1]) {
        m.beam([side * x,gutter - lip / 2,z],[0,peak - lip / 2,z],lip,s.wood,lip)
        m.face([side * x,gutter - lip,z],[side * hw,base - lip,hd],
          [0,peak - lip,hd],[0,peak - lip,z],tone(s.wood,.77))
      }
      if (s.framed || s.form === 'thatch') {
        m.panel(0,base - .1,hd + .02,w,.17,s.wood)
        m.panel(0,base,hd + .025,.14,rise - .06,s.wood)
        for (const side of [-1,1]) {
          brace(m,side * hw * .84,base,0,base + rise * .67,hd + .035,.115,s.wood)
          m.panel(side * hw * .46,base,hd + .03,.107,.53 * rise,s.wood)
        }
      }
      if (rise > 1.5 && w > 3) {
        m.panel(0,base + .26,hd + .052,.78,.69,s.wood)
        m.panel(0,base + .33,hd + .063,.63,.54,opening)
        if (s.era >= 4) m.panel(0,base + .33,hd + .073,.055,.54,s.wood)
      }
    })
  }
  if (rz > 0) m.box(0,peak - .10,0,straw ? .34 : .22,.22,rz * 2 + .18,ridge)
  if (eave) for (const side of [-1,1]) m.beam([0,peak,rz * side],[0,peak + .31,(rz + .63) * side],.18,ridge)
}

export function chimney(m: Masonry, x: number, y: number, z: number, h: number, w: number, color: number) {
  m.box(x,y,z,w,h,w,color,tone(color,.82))
  m.box(x,y + h - .37,z,w + .063,.09,w + .063,tone(color,.76))
  m.box(x,y + h - .21,z,w + .16,.2,w + .16,tone(color,1.13))
  m.box(x,y + h - .04,z,w * .69,.052,w * .69,opening)
}

export function herbs(m: Masonry, x: number, y: number, w: number, color: number) {
  m.taper(x,y - .21,.22,w,.25,.21,w + .12,.39,color,tone(color,.72))
  for (let i = -2; i <= 2; ++i) {
    const a = x + i * w * .161, b = y + .18 + .035 * (i % 2)
    m.face([a - .11,y,.31],[a + .11,y,.32],[a + .07,b,.25],[a - .04,b + .05,.29],0x849549,0x526e38)
    m.face([a - .096,y,.29],[a + .06,y,.37],[a - .16,b + .055,.48],null,0x768642,0x3f6333)
    if (i % 2 === 0) m.panel(a,b,.37,.087,.089,0xd97549)
  }
}

export function flag(m: Masonry, x: number, y: number, z: number, size: number, c: number) {
  m.box(x,y,z,.078,size * 1.85,.078,0x65442e)
  m.drum(x,y + size * 1.85,z,.105,.19,0,golden,6)
  const a: V = [x,y + size,z], b: V = [x + size * .78,y + size * 1.08,z + .22]
  const u: V = [x,y + size * 1.76,z], v: V = [x + size * .78,y + size * 1.84,z + .22]
  const tip: V = [x + size * 1.64,y + size * 1.28,z - .08]
  m.material = 6.1
  m.face(a,b,v,u,c,tone(c,.85)); m.face(b,tip,v,null,tone(c,.86))
  m.material = 0
}
