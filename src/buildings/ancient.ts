import { type Masonry, type Plot, type Rng, tone } from './geometry.ts'
import { brace, door, golden, opening, roof, walls } from './details.ts'
import type { Smoke } from './homes.ts'
import type { Style } from './style.ts'

/** A ring of timber posts or paired standing stones around a hearth. */
export function circle(m: Masonry, p: Plot, s: Style, r: Rng, smoke: Smoke) {
  const stone = s.region === 'europe' || s.region === 'mediterranean' || s.region === 'andes'
  const rad = Math.min(p.w,p.d) * .38, n = stone ? 12 : 16, arc = Math.PI * 2 / n
  m.drum(0,-.4,0,rad + 1.08,.55,rad + .4,0x977b55,n,0x685337)
  for (let i = 1; i < n; ++i) {
    const a = i * arc, h = stone ? 2.94 : r.range(2.86,3.36)
    m.at(Math.sin(a) * rad,0,Math.cos(a) * rad,a,() => {
      if (stone) {
        const shade = tone(s.stone,r.range(.82,1.12))
        m.taper(0,.14,0,1.13,.95,h,.86,.7,shade,tone(shade,.66))
        if (i < n - 1 && i % 2) m.at(Math.sin(arc) * rad * .5,0,(Math.cos(arc) - 1) * rad * .5,arc / 2,() => {
          m.box(0,3,0,rad * arc + .76,.54,.81,tone(shade,1.06))
        })
      } else {
        m.drum(0,.14,0,.28,h,.21,s.wood,7)
        for (const f of [.47,.66,.79]) m.drum(0,h * f,0,.267,.18,.266,f > .7 ? s.accent : s.wall,7)
        m.drum(0,h,0,.22,.62,0,tone(s.wood,1.13),7)
      }
    })
  }
  m.drum(0,.14,0,1.17,.41,1.07,s.stone,10)
  m.drum(0,.55,0,.84,.08,.78,opening,10)
  m.material = 8
  for (let i = 0; i < 5; i++) m.drum(r.range(-.33,.33),.61,r.range(-.33,.33),.26,r.range(.32,.63),0,0xf7a245,6,0xb94222)
  m.material = 0
  smoke(0,.77,0)
}

/** Communal pitched hall with a protected entrance and exposed trusses. */
export function longhouse(m: Masonry, p: Plot, s: Style, r: Rng, smoke: Smoke) {
  const stilt = s.region === 'oceania', sideOn = p.w > p.d
  const length = Math.max(p.w,p.d) - 1.72, width = Math.min(p.w,p.d) * .68
  const y = stilt ? 1.2 : .22, h = y + 2.68, peak = h + width * .47
  const timber = s.wood, color = tone(timber,1.57)
  const style: Style = {...s,wall:color,form:'thatch',roof:r.pick([0xa77a46,0xb78d55,0x96623d])}
  m.at(0,0,0,sideOn ? Math.PI / 2 : 0,() => {
    if (stilt) {
      for (const dir of [-1,1]) for (let j = -2; j <= 2; j++) {
        m.drum(width * .44 * dir,-.46,j * length * .21,.19,y + .52,.19,timber,6)
      }
    } else m.box(0,-.39,0,width + .16,.58,length + .17,tone(s.stone,.74))
    m.box(0,y - .15,0,width + .42,.27,length + .52,timber)
    m.box(0,y,0,width,h - y,length,color,tone(color,.72))
    walls(m,width,length,(span,side) => {
      const entrance = sideOn ? side === 3 : side === 0
      const n = side % 2 ? 6 : 4
      for (let j = 1; j <= 8; j++) m.panel(0,y + j * .29,.018,span,.037,tone(timber,1.15))
      for (let j = 0; j <= n; j++) {
        if (entrance && j === n / 2) continue
        const x = (j / n - .5) * span
        m.box(x,y,.04,.154,h - y,.19,timber)
        if (j < n && (!entrance || Math.abs(j + .5 - n / 2) > 1)) {
          m.panel(x + span / (2 * n),h - .94,.037,.84,.53,opening)
        }
      }
      if (entrance) {
        m.box(0,y + 2.14,.17,2.51,.22,.38,timber)
        m.panel(0,y,.08,2.18,2.17,opening)
        m.panel(0,y + 2.17,.38,1.78,.13,s.accent)
        if (stilt) for (let j = 0; j < 5; j++) m.box(0,j * .235,1.09 - .207 * j,2.02,.24,.31,color)
      }
    })
    roof(m,style,r,width,length,h,peak - h,0,.58)
    for (const dir of [-1,1]) {
      for (const x of [-1,1]) m.beam(
        [x * (width / 2 + .55),h - .72,dir * (length / 2 + .6)],
        [-x * .54,peak + .63,dir * (length / 2 + .6)],.19,timber
      )
      for (let i = -2; i <= 2; i++) m.beam(
        [dir * (width / 2 + .99),-.16,i * length * .215],
        [dir * (width / 2 + .41),h - .42,i * length * .215],.19,timber
      )
    }
    m.box(0,peak - .18,0,.83,.27,1.86,opening)
    smoke(0,peak + .03,0)
  })
}

export function forum(m: Masonry, p: Plot, s: Style, r: Rng) {
  const civic = p.kind === 'hall'
  const w = p.w - 2.4, d = p.d - 2.36, base = 1.06, height = civic ? 5.1 : 6.49, h = base + height
  const wall = 0xe5d5b4, edge = 0xf6e6c9, red = 0x9b492f
  m.box(0,-.48,0,w + 2.14,.73,d + 2.14,tone(s.stone,.83))
  for (let i = 0; i < 4; i++) m.box(0,.25 + .203 * i,0,w + 1.78 - .43 * i,.216,d + 1.78 - .43 * i,wall)
  m.box(0,base,0,w - 3.62,height,d - 4.19,tone(wall,.91),tone(wall,.73))
  m.at(0,0,d / 2 - 2.095,0,() => {
    m.box(0,base + 3.69,.09,3.12,.39,.36,s.stone)
    m.panel(0,base,.035,2.74,3.69,s.wood)
    m.panel(0,base,.062,.07,3.65,golden)
    for (const i of [-1,1]) for (const y of [base + .97,base + 2.61]) {
      m.panel(i * .61,y,.074,.16,.16,golden)
    }
  })
  const column = (x: number,z: number) => {
    m.box(x,base,z,.93,.24,.93,edge)
    m.drum(x,base + .2,z,.444,.235,.431,edge,10)
    m.drum(x,base + .42,z,.352,height - .86,.284,wall,10,tone(wall,.88))
    m.drum(x,h - .54,z,.28,.32,.46,edge,10)
    m.box(x,h - .25,z,.95,.26,.95,edge)
  }
  const cols = civic ? 8 : 6, rows = civic ? 4 : 8
  for (const side of [-1,1]) {
    for (let j = 0; j < cols; j++) column((j / (cols - 1) - .5) * (w - .74),side * (d - .74) / 2)
    for (let j = 1; j < rows - 1; j++) column(side * (w - .74) / 2,(j / (rows - 1) - .5) * (d - .74))
  }
  m.box(0,h,0,w + .42,.38,d + .42,edge)
  m.box(0,h + .38,0,w + .2,.55,d + .2,red)
  walls(m,w + .2,d + .2,span => {
    const n = Math.round(span / .82)
    for (let j = 0; j < n; ++j) m.panel(((j + .5) / n - .5) * span,h + .4,.02,.21,.51,edge)
  })
  m.box(0,h + .91,0,w + .69,.35,d + .69,edge)
  const y = h + 1.24, rise = w * .208
  roof(m,{...s,form:'gable',roof:0xb5623e,wood:edge,wall},r,w + .49,d + .49,y,rise,0,.29)
  for (const dir of [0,Math.PI]) m.at(0,0,0,dir,() => {
    const z = d / 2 + .38
    m.face([-w * .39,y + .095,z],[w * .39,y + .095,z],[0,y + rise * .81,z],null,0xc5ae89)
    for (const side of [-1,1]) brace(m,side * w * .39,y + .095,0,y + rise * .81,z + .02,.13,edge)
    for (let i = -2; i <= 2; i++) {
      const t = rise * (.42 - Math.abs(i) * .113)
      m.panel(i * 1.12,y + .16,z + .027,.43,t,golden)
    }
  })
}

export function pylon(m: Masonry, p: Plot, s: Style) {
  const w = p.w - .87, d = p.d - .91, high = p.kind === 'temple' ? 9.43 : 6.91
  const sand = 0xe6c38b, paint = 0x2c686b, ochre = 0xb15b2f
  m.box(0,-.5,0,w,.98,d,tone(s.stone,.85))
  m.box(0,.44,-1.7,w - .72,high * .6,d - 4.11,sand,tone(sand,.79))
  m.box(0,high * .6 + .41,-1.7,w - .51,.29,d - 3.92,paint)
  m.box(0,high * .6 + .69,-1.7,w - .39,.37,d - 3.77,tone(sand,1.04))
  const width = (w - 3.61) / 2
  for (const side of [-1,1]) m.at(side * (width + 2.64) / 2,0,d / 2 - 2.46,0,() => {
    m.taper(0,.4,0,width,3.65,high - .4,width - .86,2.69,sand,tone(sand,.78))
    m.box(0,high,0,width - .66,.25,2.87,paint)
    m.taper(0,high + .24,0,width - .66,2.87,.61,width - .19,3.29,sand,ochre)
    for (const j of [-1,1]) {
      const x = j * width * .18
      m.beam([x,.49,1.91],[x,high,1.46],.089,ochre)
      for (let i = 0; i < 5; i++) {
        const y = high * (.31 + i * .086)
        m.panel(x,y,1.859 - y / high * .45,.57,.12,i % 2 ? paint : ochre)
      }
    }
    const ox = side * width * .27
    m.taper(ox,.42,2.14,.73,.73,high * .92,.45,.45,tone(sand,.87),tone(sand,.68))
    m.taper(ox,.42 + high * .92,2.14,.46,.46,.69,0,0,golden)
  })
  m.box(0,.4,d / 2 - 2.47,3.17,high * .57,2.91,sand)
  m.panel(0,.45,d / 2 - .981,2.36,high * .49,opening)
  m.box(0,.28 + high * .57,d / 2 - 2.41,3.66,.39,3.31,paint)
  m.drum(0,.64 + high * .57,d / 2 - 2.41,.43,.36,.43,golden,8)
}

export function terraces(m: Masonry, p: Plot, s: Style) {
  const meso = s.region === 'mesoamerica', ziggurat = s.region === 'mesopotamia', temple = p.kind === 'temple'
  const w = p.w - 1.1, d = p.d - 2.19, n = temple ? (meso ? 7 : 5) : 3
  const stone = ziggurat ? 0xc29461 : s.stone, trim = tone(stone,1.2)
  const accent = ziggurat ? 0x2b6a81 : meso ? 0xb84930 : 0x9b6237
  const h = temple ? (meso ? 1.14 : 1.39) : .91, top = n * h + .26, z = -.88
  const dx = (w - (temple ? 4.98 : 8.48)) / n, dz = (d - (temple ? 4.7 : 4.21)) / n
  m.box(0,-.47,z,w + .5,.78,d + .5,tone(stone,.84))
  for (let j = 0; j < n; j++) {
    const a = w - dx * j, b = d - dz * j
    m.taper(0,.26 + j * h,z,a,b,h,a - dx * .56,b - dz * .56,stone,tone(stone,.78))
    m.box(0,.09 + (j + 1) * h,z,a - dx * .36,.21,b - dz * .36,trim)
  }
  const tz = z + (d - dz * n) / 2, start = p.d * .5 - .14, length = start - tz
  const riseCount = Math.ceil(top / .32)
  for (let i = 0; i < riseCount; i++) {
    const depth = length * (1 - i / riseCount)
    m.box(0,i * top / riseCount,tz + depth / 2,2.46,top / riseCount + .02,depth,trim)
  }
  for (const dir of [-1,1]) m.beam([dir * 1.34,.21,start],[dir * 1.34,top + .36,tz],.29,stone,.52)
  const a = w - n * dx, b = d - n * dz, height = temple ? 3.2 : 3.77
  m.box(0,top,z,a,height,b,meso ? 0xe4c8a3 : stone,stone)
  m.box(0,top + height - .48,z,a + .36,.45,b + .36,accent)
  m.box(0,top + height - .02,z,a + .57,.23,b + .57,trim)
  m.box(0,top + height + .19,z,a - .13,.48,b - .13,stone)
  m.at(0,0,tz,0,() => door(m,{...s,form:'felt'},0,top,1.66,2.28))
  if (meso) {
    m.box(0,top + height + .56,z - .65,a * .68,1.43,.66,accent)
    for (let j = -1; j <= 1; j++) m.panel(j * .87,top + height + .89,z - .29,.57,.72,stone)
  }
}
