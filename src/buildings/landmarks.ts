import { type Masonry, type Plot, type Rng, type V, tone } from './geometry.ts'
import { arch, brace, chimney, door, flag, golden, opening, roof, walls, windowPane } from './details.ts'
import { buildShelter, type Smoke } from './homes.ts'
import { circle, forum, longhouse, pylon, terraces } from './ancient.ts'
import { civicTower, courtyard, earthwork, pavilion, shikhara } from './regional.ts'
import type { Style } from './style.ts'

function lancet(m: Masonry, y: number, x: number, w: number, h: number, s: Style) {
  arch(m,x,y,.035,w + .4,h + .26,tone(s.stone,1.16),true)
  arch(m,x,y + .1,.047,w + .11,h,0x453c35,true)
  arch(m,x,y + .19,.063,w - .14,h - .24,0x425668,true)
  m.panel(x,y + .19,.079,.098,h - .32,s.stone)
  m.panel(x,y + h * .58,.08,w - .09,.09,s.stone)
  m.box(x,y - .03,.13,w + .58,.15,.32,tone(s.stone,1.18))
}

function rosette(m: Masonry, y: number, radius: number, s: Style) {
  const pieces = 16
  const point = (i: number, f: number, z: number): V => {
    const a = Math.PI * 2 * i / pieces
    return [Math.cos(a) * radius * f,y + Math.sin(a) * radius * f,z]
  }
  for (let j = 0; j < pieces; ++j) {
    m.face(point(j,1,.06),point(j + 1,1,.06),point(j + 1,.83,.06),point(j,.83,.06),tone(s.stone,1.15))
    m.face([0,y,.05],point(j,.85,.05),point(j + 1,.85,.05),null,j % 2 ? 0x4b6573 : 0x7e4943)
    if (j % 2 === 0) m.beam(point(j,.08,.088),point(j,.85,.088),.07,tone(s.stone,1.08))
    m.material = 8
    m.face([0,y,.15],point(j,.22,.15),point(j + 1,.22,.15),null,golden)
    m.material = 0
  }
}

function church(m: Masonry, p: Plot, s: Style, r: Rng) {
  const w = p.w - 1.18, d = p.d - 1.18, nave = w * .57, wall = 7.68
  const stone = tone(s.stone,1.18), edge = tone(s.stone,1.31), slate = r.pick([0x4a535c,0x53606a,0x495561])
  const style: Style = {...s,roof:slate,wall:stone,framed:false,form:'gable'}
  m.box(0,-.46,0,w + .4,.74,d + .24,tone(s.stone,.71))
  m.box(0,.25,0,w + .17,.33,d + .09,s.stone)
  m.at(0,0,-1.02,0,() => {
    const l = d - 2.14
    m.box(0,.5,0,nave,wall - .5,l,stone,tone(stone,.83))
    m.box(0,wall - .435,0,nave + .29,.21,l + .28,edge)
    roof(m,style,r,nave,l,wall,4.53,0,.249)
    for (const dir of [-1,1]) m.at(0,0,0,dir * Math.PI / 2,() => {
      const n = nave / 2, side = w / 2, a = side - n
      m.box(0,.53,n + a / 2,l,3.42,a,stone,tone(stone,.87))
      m.box(0,3.73,n + a / 2,l + .25,.29,a + .28,edge)
      m.material = 10
      m.face([-l / 2 - .15,4,side + .17],[l / 2 + .15,4,side + .17],[l / 2 + .15,5.4,n],[-l / 2 - .15,5.4,n],slate,tone(slate,.78))
      m.material = 0
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * l / 5
        m.at(x,0,side,0,() => lancet(m,1.16,0,.98,2.13,s))
        m.at(x,0,n,0,() => lancet(m,5.7,0,.84,1.37,s))
      }
      for (let i = 0; i <= 5; i++) {
        const x = (i - 2.5) * l / 5
        m.box(x,.45,side,.43,3.47,.73,tone(stone,.93))
        m.box(x,3.77,side,.53,.23,.83,edge)
        m.box(x,.5,side,.58,.68,.83,s.stone)
        m.box(x,5.17,n,.34,2.12,.41,tone(stone,.91))
      }
    })
    for (const side of [-1,1]) m.at(0,0,l * side / 2,side > 0 ? 0 : Math.PI,() => {
      for (const dir of [-1,1]) {
        m.face([dir * nave / 2,3.92,0],[dir * w / 2,3.92,0],[dir * nave / 2,5.4,0],null,stone)
        lancet(m,1.19,dir * (nave + w) / 4,1.04,2.09,s)
      }
      if (side < 0) rosette(m,5.7,1.62,s)
    })
  })
  const tw = 4.92, h = 13.79, z = d / 2 - tw / 2 - .04
  m.at(0,0,z,0,() => {
    m.box(0,.25,0,tw,h,tw,stone,tone(stone,.84))
    for (const y of [.22,4.3,8.66,9.08,h - .57,h + .06]) m.box(0,y,0,tw + .34,.23,tw + .34,edge)
    for (const x of [-1,1]) for (const z of [-1,1]) {
      m.box(x * tw / 2,.38,z * tw / 2,.46,h - .39,.46,edge)
      m.box(x * tw / 2,h - .06,z * tw / 2,.69,.45,.69,edge)
      m.drum(x * tw / 2,h + .38,z * tw / 2,.37,1.72,0,slate,6)
    }
    walls(m,tw,tw,(_,side) => {
      for (const sign of [-1,1]) for (let j = 0; j < 21; ++j) {
        const col = tone(stone,j % 2 ? 1.08 : 1.15)
        m.panel(sign * (tw / 2 - .19),.54 + .62 * j,.249,j % 2 ? .68 : .79,.587,col)
      }
      if (!side) {
        door(m,{...style,era:4},0,.48,2.31,3.17,true)
        rosette(m,6.56,1.47,s)
      } else if (side !== 2) lancet(m,4.99,1.25,.73,2.72,s)
      for (const x of [-.77,.77]) {
        arch(m,x,9.87,.045,1.38,2.98,edge,true)
        arch(m,x,9.87,.066,1.09,2.79,opening,true)
        for (let i = 1; i <= 6; ++i) m.panel(x,9.92 + i * .246,.085,1.04,.09,s.wood)
      }
    })
    m.material = 10
    m.drum(0,h + .23,0,tw * .69,1.37,tw * .408,slate,8,tone(slate,.77))
    m.drum(0,h + 1.55,0,tw * .419,6.39,.057,tone(slate,1.05),8,slate)
    m.material = 0
    m.drum(0,h + 7.82,0,.14,.51,.08,golden,8)
    m.box(0,h + 8.16,0,.105,1.09,.105,0x8f6534)
    m.box(0,h + 8.83,0,.78,.104,.104,golden)
  })
}

function guildhall(m: Masonry, p: Plot, s: Style, r: Rng, smoke: Smoke) {
  const width = p.w - 1.6, depth = p.d - 2.6, high = 6.71
  const wall = tone(s.stone,1.15), slate = 0x495762
  const tile = {...s,roof:0x9e472d,form:'gable' as const}
  m.box(0,-.48,0,width + .84,.95,depth + .86,tone(s.stone,.79))
  m.box(0,.42,0,width + .26,3.13,depth + .25,wall,s.stone)
  m.box(0,3.48,0,width + .71,.31,depth + .71,s.wood)
  m.box(0,3.72,0,width + .45,high - 3.72,depth + .45,s.wall,tone(s.wall,.88))
  m.box(0,high - .37,0,width + .72,.21,depth + .72,s.wood)
  walls(m,width + .45,depth + .45,(span,side) => {
    const bays = side % 2 === 0 ? 7 : 5
    const pitch = span / bays
    for (let i = 0; i < bays; ++i) {
      const x = pitch * (i - (bays - 1) / 2)
      if (side || i !== Math.floor(bays / 2)) {
        m.at(0,0,-.105,0,() => {
          arch(m,x,.93,.03,1.3,2.13,tone(s.stone,1.36))
          arch(m,x,1.04,.047,1.08,1.91,0x43494b)
          m.panel(x,1.04,.06,.078,1.87,s.wood)
          m.panel(x,2.09,.06,1.03,.078,s.wood)
        })
      }
      m.panel(x - pitch / 2,3.64,.027,.148,high - 3.81,s.wood)
      windowPane(m,s,x,4.56,1.17,1.46,false,i % 3 === 1)
      for (const dir of [-1,1]) brace(m,x,3.76,x + dir * pitch * .5,4.4,.056,.11,s.wood)
    }
    m.panel(span / 2,3.64,.027,.148,high - 3.81,s.wood)
    m.panel(0,4.34,.029,span,.14,s.wood)
    m.panel(0,6.17,.029,span,.14,s.wood)
  })
  m.at(0,0,0,Math.PI / 2,() => roof(m,tile,r,depth + .45,width + .45,high,4.93,0,.46))
  for (const x of [-1,1]) {
    chimney(m,x * width * .38,high,-1.61,4.78,.86,0xa55e48)
    smoke(x * width * .38,high + 4.86,-1.61)
    m.at(x * width * .294,0,depth * .34,0,() => {
      m.box(0,high,0,1.99,2.38,2.25,s.wall)
      m.at(0,0,1.13,0,() => windowPane(m,s,0,high + .62,.93,1.15,false,true))
      roof(m,{...tile,roof:slate},r,1.99,2.25,high + 2.38,1.18,0,.19,false)
    })
  }
  const tw = 3.84, h = 11.92
  m.at(0,0,depth / 2 - 1.09,0,() => {
    m.box(0,.24,0,tw,h - .24,tw,wall,s.stone)
    for (const y of [.17,3.87,7.36,h - .26]) m.box(0,y,0,tw + .36,.27,tw + .36,tone(s.stone,1.25))
    walls(m,tw,tw,(_,side) => {
      if (!side) {
        door(m,s,0,.47,2.13,2.87,true)
        rosette(m,5.67,1.03,s)
      }
      for (const x of [-.64,.64]) lancet(m,8.23,x,.74,2.24,s)
    })
    m.box(0,h,0,tw + .52,.31,tw + .52,s.wood)
    roof(m,{...tile,roof:slate},r,tw,tw,h + .36,4.3,tw / 2,.37)
    flag(m,0,h + 4.57,0,1.61,0xa63826)
  })
}

export function buildLandmark(m: Masonry, p: Plot, s: Style, r: Rng, smoke: Smoke) {
  const temple = p.kind === 'temple'
  if (s.era >= 7 && !temple) return civicTower(m,p,s,r)
  if (s.era === 1 || (s.era === 2 && s.region === 'europe')) {
    return temple ? circle(m,p,s,r,smoke) : longhouse(m,p,s,r,smoke)
  }
  switch (s.region) {
    case 'china':
    case 'japan': return pavilion(m,p,s,r)
    case 'india':
      if (s.era >= 3 && temple) return shikhara(m,p,s)
      return s.era < 3 ? terraces(m,p,s) : courtyard(m,p,s)
    case 'andes':
    case 'mesoamerica': return terraces(m,p,s)
    case 'westAfrica':
      if (s.era >= 3) return earthwork(m,p,s)
      return buildShelter(m,p,{...s,form:'round'},r,smoke)
    case 'eastAfrica':
      if (s.era >= 4 && temple) return courtyard(m,p,s)
      return buildShelter(m,p,{...s,form:'round'},r,smoke)
    case 'nile': return s.era <= 3 ? pylon(m,p,s) : courtyard(m,p,s)
    case 'mesopotamia': return s.era <= 3 ? terraces(m,p,s) : courtyard(m,p,s)
    case 'steppe':
      if (s.era >= 4 && temple) return pavilion(m,p,s,r)
      return buildShelter(m,p,{...s,form:'felt'},r,smoke)
    case 'oceania':
      return temple && s.era < 3 ? circle(m,p,s,r,smoke) : longhouse(m,p,s,r,smoke)
    case 'northAmerica':
      if (s.era < 5) return temple ? circle(m,p,s,r,smoke) : longhouse(m,p,s,r,smoke)
  }
  if (s.era < 4) return forum(m,p,s,r)
  return temple ? church(m,p,s,r) : guildhall(m,p,s,r,smoke)
}
