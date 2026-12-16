import { type Masonry, type Plot, type Rng, tone } from './geometry.ts'
import { arch, door, flag, golden, opening, roof, walls, windowPane } from './details.ts'
import type { Style } from './style.ts'

function stairs(m: Masonry, z: number, width: number, h: number, depth: number, c: number) {
  const count = Math.ceil(h / .22)
  for (let j = 0; j < count; ++j) {
    const d = depth * (1 - j / count)
    m.box(0,j * h / count,z + d / 2,width,h / count + .01,d,c,tone(c,.9))
  }
}

function lantern(m: Masonry, x: number, y: number, z: number, c: number) {
  m.drum(x,y,z,.173,.13,.27,0x654836,8)
  m.material = 8
  m.drum(x,y + .12,z,.27,.49,.27,c,8,tone(c,.77))
  m.material = 0
  m.drum(x,y + .61,z,.27,.18,.13,0x654836,8)
}

/** Multi-tiered wooden hall and shrine. Eaves, posts and railings share a
 * local footprint so tiers can taper without changing the facade spacing. */
export function pavilion(m: Masonry, p: Plot, s: Style, r: Rng) {
  const temple = p.kind === 'temple'
  const japan = s.region === 'japan'
  const early = s.era < 4
  const count = temple ? (early ? 2 : japan ? 5 : 4) : (early ? 1 : 2)
  const frame = japan ? 0x743b2b : 0x9e3426, accent = japan ? 0x997647 : 0xd69a41
  const glazed = japan ? 0x435059 : temple ? 0x376563 : 0xb98031
  const style: Style = {...s,form:'eave',wall:0xe9dabc,roof:glazed,wood:frame}
  const width = p.w - (temple ? 4.37 : 3.43), depth = temple ? width : p.d - 4.62
  const z = temple ? -.91 : -.42
  const base = .92
  m.box(0,-.44,z,width + 2.6,base + .25,depth + 2.6,s.stone,tone(s.stone,.64))
  m.box(0,base - .23,z,width + 2.86,.26,depth + 2.86,tone(s.stone,1.13))
  stairs(m,z + depth / 2 + 1.39,3.16,base,1.24,tone(s.stone,1.07))
  let y = base, top = 0
  for (let i = 0; i < count; ++i) {
    const f = 1 - (temple ? .123 : .28) * i
    const w = width * f, d = depth * f, h = i ? 2.91 : 3.68
    const rise = i === count - 1 ? (temple ? 2.75 : 2.52) : 1.75
    m.at(0,y,z,0,() => {
      m.box(0,0,0,w,h,d,style.wall,tone(style.wall,.78))
      if (i) {
        m.box(0,-.14,0,w + 1.38,.29,d + 1.38,frame)
        walls(m,w + 1.1,d + 1.1,span => {
          m.box(0,.76,0,span + .13,.093,.13,frame)
          for (let j = 0; j <= 8; ++j) m.panel((j / 8 - .5) * span,.14,0,.073,.65,frame)
        })
      }
      walls(m,w,d,(span,side) => {
        let n = span > 9 ? 5 : 3
        if (span < 4.8) n = 2
        for (let j = 0; j <= n; ++j) {
          const x = (j / n - .5) * span
          m.box(x,0,.17,.22,h,.23,frame)
          m.box(x,h - .67,.32,.47,.22,.57,accent)
          m.box(x,h - .44,.42,.76,.2,.86,frame)
          if (j < n) {
            if (!i && !side && j === Math.floor(n / 2)) {
              door(m,style,0,.04,1.89,2.54)
              continue
            }
            const center = x + span / n / 2
            windowPane(m,style,center,h * .32,span / n * .69,h * .42,false,r.next() < .25)
            for (const a of [-1,1]) m.panel(center + a * span / n * .19,h * .32,.07,.055,h * .42,frame)
          }
        }
        m.panel(0,.21,.034,span,.16,frame)
        m.box(0,h - .22,.29,span + .58,.23,.62,frame)
      })
      if (!i) for (const side of [-1,1]) lantern(m,side * (w / 2 - .37),h - 1.13,d / 2 + .63,0xc84a2e)
      roof(m,style,r,w + .69,d + .69,h,rise,temple ? (d + .69) / 2 : d * .295,1.02)
    })
    top = y + h + rise
    y += h + .91
  }
  if (temple) {
    m.drum(0,top - .27,z,.31,2.43,.069,accent,8)
    for (let i = 0; i < 5; i++) m.drum(0,top + .36 + i * .33,z,.47 - i * .043,.14,.22,golden,8)
    if (!early && japan) {
      const a = p.d / 2 - .8
      for (const side of [-1,1]) {
        m.drum(side * 2.16,-.46,a,.21,4.89,.18,frame,8)
        m.drum(side * 2.16,-.07,a,.24,.63,.229,s.wood,8)
      }
      m.box(0,3.28,a,5.76,.24,.26,frame)
      m.box(0,4.12,a,6.55,.34,.48,frame)
      m.box(0,4.43,a,6.84,.17,.57,s.wood)
    }
  }
}

function dome(m: Masonry, x: number, y: number, z: number, rad: number, color: number) {
  const levels = [1,1.023,.955,.764,.493,.202,.04]
  const height = rad * .2
  for (let j = 0; j < levels.length - 1; ++j) {
    m.drum(x,y + j * height,z,rad * levels[j],height,rad * levels[j + 1],color,16,tone(color,j === 0 ? .72 : .96),1,false)
  }
  m.drum(x,y + height * 6,z,.093,rad * .39,.049,golden,8)
}

export function courtyard(m: Masonry, p: Plot, s: Style) {
  const temple = p.kind === 'temple'
  const w = p.w - 1.82, d = p.d - 2.78, h = temple ? 6.87 : 5.87
  const stone = tone(s.stone,1.17), accent = s.region === 'nile' ? 0x30706b : 0x317383
  m.box(0,-.46,0,w + 1.19,.87,d + 1.28,tone(s.stone,.79))
  m.box(0,.41,0,w,h,d,s.wall,tone(s.wall,.79))
  m.box(0,h + .23,0,w + .56,.38,d + .56,stone)
  m.box(0,h + .59,0,w + .28,.48,d + .28,tone(s.stone,.85))
  walls(m,w,d,(span,side) => {
    const n = span > 12 ? 7 : 5
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * span / n
      if (!side && Math.abs(x) < 2) continue
      arch(m,x,.72,.041,1.63,3.83,stone,true)
      arch(m,x,.79,.064,1.29,3.49,0x614231,true)
      m.panel(x,.92,.084,1.07,2.07,s.shutter)
      for (let j = 0; j < 6; ++j) m.panel(x,1.04 + .32 * j,.094,1.09,.057,s.wood)
      m.taper(x,h + 1.02,0,.63,.58,.67,.27,.29,stone)
    }
    m.panel(0,h - .53,.032,span,.23,accent)
  })
  const front = d / 2
  m.box(0,.44,front,4.48,h + .95,1.46,stone)
  m.panel(0,.47,front + .746,3.91,h + .53,accent)
  arch(m,0,.46,front + .76,3.41,h - .08,s.wall,true)
  arch(m,0,.46,front + .78,2.69,h - .65,opening,true)
  m.box(0,h + 1.38,front,4.81,.38,1.81,s.stone)
  stairs(m,front + .69,3.56,.48,.64,s.stone)
  if (temple) {
    const rad = w * .34
    m.drum(0,h + 1,-.7,rad,.89,rad,accent,16)
    dome(m,0,h + 1.86,-.7,rad,0x3f9189)
    for (const sign of [-1,1]) {
      const x = sign * (w / 2 - .26), z = front - 1.19
      m.drum(x,.37,z,.99,10.47,.82,stone,10,tone(s.stone,.83))
      m.drum(x,10.74,z,1.18,.47,1.1,accent,10)
      m.drum(x,11.2,z,.77,2.78,.71,s.wall,10)
      m.drum(x,13.95,z,.9,.24,.91,accent,10)
      m.drum(x,14.18,z,.97,2.37,.06,0x439186,10)
      m.drum(x,16.5,z,.13,.57,.026,golden,7)
    }
  } else {
    m.box(0,h + 1.06,-d * .17,w * .59,2.63,d * .49,s.wall)
    m.box(0,h + 3.59,-d * .17,w * .59 + .47,.33,d * .49 + .47,accent)
    for (let j = -2; j <= 2; ++j) arch(m,j * w * .104,h + 1.34,d * .075 + .03,.95,1.96,s.wood,true)
    flag(m,0,h + 3.85,-d * .17,1.43,s.accent)
  }
}

export function shikhara(m: Masonry, p: Plot, s: Style) {
  const w = p.w - 1.54, d = p.d - 2.42, stone = 0xc18a5b, edge = 0xe2ae76
  const z = -d * .19
  m.box(0,-.46,0,w,.82,d,stone)
  m.box(0,.34,0,w - .36,.73,d - .29,edge)
  stairs(m,d / 2 - .12,3.97,1.07,1.18,edge)
  const shrine = (x: number, z: number, width: number, levels: number, height: number) => {
    m.box(x,1,z,width,3.72,width,stone,tone(stone,.77))
    m.at(x,0,z,0,() => walls(m,width,width,span => {
      for (const sign of [-1,1]) {
        m.box(sign * span * .45,1,.085,.31,3.72,.21,edge)
        m.panel(sign * span * .29,1.89,.056,.36,1.93,tone(stone,.61))
      }
    }))
    for (let i = 0; i < levels; i++) {
      const y = 4.68 + i * height
      const b = width * (1 - (i / levels) ** 1.47 * .78)
      m.taper(x,y,z,b,b,height,b * .83,b * .83,stone,tone(stone,.76))
      m.box(x,y,z,b + .36,.18,b + .36,edge)
      m.box(x,y + .19,z,b + .11,.085,b + .11,tone(stone,.71))
      for (const sign of [-1,1]) m.drum(x + sign * b * .47,y + .12,z + b * .47,b * .083,height * .67,0,edge,6)
    }
    const y = 4.68 + levels * height
    m.drum(x,y,z,width * .19,.4,width * .24,edge,12)
    m.drum(x,y + .37,z,width * .22,1.33,.08,golden,10)
  }
  shrine(0,z,6.72,9,1.06)
  for (const side of [-1,1]) shrine(side * 3.57,2.26,2.76,4,.87)
  m.box(0,1,2.71,4.01,3.45,4.69,tone(stone,.84))
  m.box(0,4.42,3.54,5.04,.48,6.76,edge)
  for (const dir of [-1,1]) for (let i = 0; i < 3; ++i) m.drum(dir * 1.98,1.05,4.56 + i * .94,.25,3.39,.22,edge,8)
  m.panel(0,1.08,5.07,1.94,2.92,opening)
  m.box(0,3.98,5.1,2.57,.25,.43,golden)
  for (const side of [-1,1]) m.panel(side * 1.28,1.19,5.075,.21,2.74,s.accent)
}

export function earthwork(m: Masonry, p: Plot, s: Style) {
  const temple = p.kind === 'temple'
  const w = p.w - 1.4, d = p.d - 1.39, h = temple ? 6.37 : 4.85
  const color = tone(s.wall,1.04), edge = tone(color,1.11)
  m.box(0,-.42,0,w + .47,.82,d + .47,tone(s.stone,.84))
  m.box(0,.36,0,w,h,d,color,tone(color,.78))
  m.box(0,h + .25,0,w + .19,.31,d + .19,edge)
  walls(m,w,d,(span,side) => {
    const n = Math.round(span / 1.68)
    for (let i = 0; i <= n; i++) {
      const x = (i / n - .5) * span
      if (side === 0 && Math.abs(x) < 1.5) continue
      m.taper(x,.4,0,.78,.89,h + .93,.37,.49,edge,color)
      for (let j = 1; j <= 4; j++) m.box(x,h * j / 5 + .8,.36,.13,.16,.77,s.wood)
      if (i < n) m.panel(x + span / n / 2,1.86,.04,.42,1.45,opening)
    }
  })
  for (let i = -1; i <= 1; i++) {
    const x = i * w * .336, y = h + (i ? 3.66 : 6.14), z = d / 2 - .77
    m.taper(x,.36,z,3.02,2.69,y,1.91,1.81,color,tone(color,.87))
    m.box(x,y + .27,z,2.16,.36,2.01,edge)
    m.taper(x,y + .59,z,1.83,1.83,1.24,.17,.17,edge,color)
    m.drum(x,y + 1.8,z,.14,.28,.1,golden,7)
    for (let j = 0; j < 5; ++j) {
      const yy = y * (.39 + j * .127)
      for (const side of [-1,1]) m.box(x + side * .72,yy,z + 1.24 - yy / y * .37,.12,.14,.87,s.wood)
    }
  }
  arch(m,0,.38,d / 2 + .63,1.8,3.17,opening,true)
}

/** A glazed office tower with two setbacks, vertical fins and a public podium. */
export function civicTower(m: Masonry, p: Plot, s: Style, r: Rng) {
  const w = p.w - .92, d = p.d - 1.17
  const frame = r.pick([0xe3e0d4,0xc9c9c1,0xd7d0bb]), glass = r.pick([0x698c9c,0x588694,0x587485])
  const steel = 0x56636c
  m.box(0,-.56,0,w,.95,d,tone(frame,.68))
  m.box(0,.36,0,w - 1.96,3.82,d - 1.44,glass,tone(glass,.52))
  m.box(0,4.14,0,w,.54,d,frame)
  for (let j = -3; j <= 3; j++) m.box(j * w * .148,.37,d * .466,.25,3.8,.31,frame)
  const floors = r.pick([8,9,10])
  let y = 4.68
  for (let i = 0; i < floors; ++i) {
    const f = i < 2 ? .96 : i < floors - 2 ? .75 : .58
    const a = w * f, b = d * f, h = 2.97
    m.box(0,y,0,a,h,b,tone(glass,1 + i * .024),tone(glass,.69 + i * .018))
    m.box(0,y + h - .45,0,a + .29,.45,b + .29,i < 2 ? frame : steel)
    walls(m,a,b,span => {
      const bays = Math.round(span / 1.79)
      for (let j = 0; j <= bays; ++j) {
        const x = span * (j / bays - .5)
        if (j % 3 === 0 || j === bays) m.box(x,y,.075,.139,h,.178,frame)
        else m.panel(x,y,.034,.069,h,steel)
        if (j < bays && r.next() < .14) {
          m.material = 8
          m.panel(x + span / (2 * bays),y + .16,.016,span / bays - .18,2.17,0x8ca1a5)
          m.light(x + span / (2 * bays),y + 1.17,.13)
          m.material = 0
        }
      }
    })
    y += h
  }
  m.box(0,y,0,w * .46,1.37,d * .38,frame)
  m.box(0,y + 1.36,0,w * .37,.47,d * .32,steel)
  m.drum(.93,y + 1.83,-.96,.119,3.71,.063,steel,6)
  m.material = 8
  m.drum(.93,y + 5.51,-.96,.14,.19,.11,0xb5302a,6)
  m.material = 0
  m.at(0,0,(d - 1.44) / 2,0,() => door(m,s,0,.39,2.74,2.76))
  stairs(m,d / 2 - .39,4.35,.36,.87,frame)
}
