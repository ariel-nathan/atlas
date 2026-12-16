import { type Masonry, type Plot, type Rng, tone } from './geometry.ts'
import { brace, door, opening, roof, walls } from './details.ts'
import { buildDwelling, type Smoke } from './homes.ts'
import type { Style } from './style.ts'

export interface Windmill { radius: number; height: number; z: number }

function stall(m: Masonry, s: Style, r: Rng, w: number, d: number, c: number) {
  const hw = w / 2, hd = d / 2
  const light = 0xf2e3be, wood = s.wood
  m.box(0,-.21,0,w,.33,d,tone(wood,1.12))
  for (const side of [-1,1]) for (const end of [-1,1]) m.box(
    side * (hw - .17),.1,end * (hd - .21),.112,2.32,.112,wood
  )
  m.box(0,2.858,0,w,.11,.12,wood)
  for (const dir of [-1,1]) for (const end of [-1,1]) {
    const x = dir * (hw - .17)
    m.beam([x,2.35,end * (hd - .19)],[x,2.896,0],.095,wood)
  }
  m.box(0,.12,hd - .7,w - .5,.79,.64,tone(wood,1.2),wood)
  m.box(0,.89,hd - .7,w - .24,.12,.88,tone(wood,1.43))
  const pieces = 7
  for (let i = 0; i < pieces; i++) {
    const l = i / pieces * w - hw, u = (i + 1) / pieces * w - hw
    const color = s.era < 3 ? tone(c,r.range(.92,1.06)) : i % 2 ? light : c
    m.face([l,2.33,hd],[u,2.33,hd],[u,2.98,0],[l,2.98,0],color,tone(color,.93))
    m.face([l,2.98,0],[u,2.98,0],[u,2.33,-hd],[l,2.33,-hd],color,tone(color,.93))
    if (s.era >= 3) {
      m.panel((l + u) / 2,2.09,hd,u - l,.24,color,tone(color,.81))
      m.face([l,2.09,hd],[(u + l) / 2,1.98,hd],[u,2.09,hd],null,tone(color,.82))
    }
  }
  for (let j = -1; j <= 1; ++j) {
    const x = j * w * .254, z = hd - .72
    const goods = r.pick([0xd07d32,0x9aa457,0xbd4428,0xe7b245,0x9b5631])
    m.box(x,1.01,z,w * .23,.19,.68,0x9b6d41)
    for (let k = -1; k <= 1; ++k) m.drum(x + k * w * .065,1.18,z + r.range(-.15,.15),.145,.24,.08,goods,5)
  }
}

function market(m: Masonry, p: Plot, s: Style, r: Rng) {
  const w = p.w, d = p.d
  const colors = s.era < 3 ? [0xaf855b,0xcbab7c,0xa17743] : r.pick([[0xb34329,0x337677,0xdb9a35],[0x466982,0xe1a843,0xb04630],[0xa44a30,0x619072,0xbc742f]])
  if (s.era >= 7) {
    m.box(0,-.36,0,w,.49,d,0x9e978a)
    for (const i of [-1,1]) {
      for (const j of [-1,1]) m.box(i * (w / 2 - .4),0,j * (d / 2 - .4),.23,3.5,.23,0x535f65)
      m.box(i * (w / 2 - .41),3.49,0,.79,.29,d - .12,0xc7c5bd)
      m.box(0,3.52,i * (d / 2 - .44),w - .47,.22,.79,0xc7c5bd)
      for (let j = -2; j <= 2; ++j) m.beam([i * (w / 2 - .36),3.68,j * d * .215],[0,4.25,j * d * .215],.12,0x536266)
    }
    m.box(0,4.15,0,1.46,.18,d - .76,0x68858d)
  }
  m.at(0,0,-d * .296,0,() => stall(m,s,r,w * .38,d * .37,colors[0]))
  for (const dir of [-1,1]) {
    m.at(-dir * w * .34,0,d * .13,dir * Math.PI * .435,() => stall(m,s,r,d * .49,w * .235,colors[dir < 0 ? 1 : 2]))
  }
}

function mill(m: Masonry, p: Plot, s: Style): Windmill {
  const r = Math.min(p.w,p.d) * .33
  const h = r * 2.56, z = r + .41
  m.drum(0,-.4,0,r + .18,.89,r + .08,s.stone,16,tone(s.stone,.65))
  m.drum(0,.44,0,r,h,r * .68,s.wall,16,tone(s.wall,.77))
  m.drum(0,h + .41,0,r * .76,.39,r * .79,s.wood,16)
  m.material = 10
  m.drum(0,h + .78,0,r * .91,r * .91,.07,s.roof,16,tone(s.roof,.7))
  m.material = 0
  m.drum(0,h + .48,0,r * .96,.32,r * .91,tone(s.roof,.84),16)
  m.box(0,.15,r - .29,1.58,2.34,.59,tone(s.stone,1.1))
  m.at(0,0,r,0,() => door(m,s,0,.2))
  for (let i = 0; i < 8; i++) {
    m.at(0,0,0,i * Math.PI / 4,() => {
      const y = 3.64 + i % 2 * 1.41
      const dist = r * (1 - (y - .44) / h * .32)
      m.box(0,y,dist - .04,.73,.98,.29,s.wood)
      m.panel(0,y + .09,dist + .118,.54,.78,opening)
      m.panel(0,y + .44,dist + .129,.57,.08,s.wood)
    })
  }
  const height = h + .6
  m.beam([0,height,0],[0,height,z + .24],.48,s.wood)
  m.box(0,height - .26,z + .22,.52,.52,.14,0x975d34)
  return { radius:r * 2, height, z }
}

function granary(m: Masonry, p: Plot, s: Style, r: Rng) {
  const w = p.w - 1.12, d = p.d - 1.44
  const wood = s.wood, floor = .91, h = 2.96
  for (const x of [-1,0,1]) for (const z of [-1,1]) {
    m.box(x * w * .39,-.46,z * d * .38,.48,1.22,.48,s.stone)
    m.box(x * w * .39,.7,z * d * .38,.85,.18,.85,tone(s.stone,1.08))
  }
  m.box(0,.82,0,w + .28,.23,d + .25,wood)
  m.box(0,floor,0,w,h,d,tone(wood,1.42),wood)
  walls(m,w,d,(span,side) => {
    for (let i = 1; i <= 10; ++i) m.panel(0,floor + i * h / 11,.012,span,.032,wood)
    for (const i of [-1,1]) {
      const x = i * span * .49
      m.panel(x,floor,.03,.17,h - .06,wood)
      brace(m,x,floor,i * span * .16,floor + h - .108,.03,.148,wood)
      m.panel(i * span * .29,floor + h * .72,.042,.79,.34,opening)
    }
    if (side === 0) door(m,s,0,floor,1.49,2.13)
  })
  for (let i = 0; i < 3; ++i) m.box(0,.13 + i * .21,d / 2 + .73 - i * .18,1.54,.16,.29,tone(wood,1.14))
  roof(m,s,r,w,d,floor + h,w * .35,s.form === 'gable' ? 0 : d * .29)
}

function dock(m: Masonry, p: Plot, s: Style, r: Rng) {
  const w = p.w * .97, d = p.d * .95
  m.box(0,-.51,0,w,.74,d,tone(s.wood,.85))
  for (let i = 0; i < 15; ++i) m.box(0,.22,(i / 15 - 7 / 15) * d,w,.12,d / 15 - .025,tone(s.wood,r.range(1.09,1.38)))
  for (const x of [-1,0,1]) for (const z of [-1,1]) m.drum(w * x * .47,-.87,z * d * .46,.156,1.72,.188,s.wood,7)
  const width = w * .57, depth = d * .71
  m.at(-w * .14,0,0,0,() => {
    for (const i of [-1,1]) for (const j of [-1,1]) m.box(i * width * .48,.34,j * depth * .48,.16,2.62,.16,s.wood)
    roof(m,s,r,width,depth,2.94,1.38,depth * .26)
    m.box(0,.35,-depth * .41,width,1.25,.14,s.wood)
  })
  for (let i = 0; i < 4; i++) {
    const x = w * .29, z = i - 1.6
    m.drum(x,.34,z,.39,1.02,.39,0xa57b48,8)
    for (const y of [.49,1.08]) m.drum(x,y,z,.415,.09,.415,0x544939,8)
  }
}

function mine(m: Masonry, p: Plot, s: Style, r: Rng) {
  if (s.era < 4) {
    m.drum(0,-.38,0,p.w * .455,.62,p.w * .42,tone(s.stone,.8),10,0x765c43,.76)
    for (let j = 1; j <= 8; ++j) {
      const a = j * Math.PI * 2 / 9, h = r.range(.8,2.67), rad = r.range(.67,1.08)
      const x = Math.sin(a) * p.w * .306, z = Math.cos(a) * p.d * .304
      m.drum(x,.16,z,rad,h,rad * .62,tone(s.stone,r.range(.79,1.12)),6,tone(s.stone,.64))
      if (j % 2 === 1) m.drum(x,h + .13,z,.31,.35,.16,0x926344,5)
    }
    m.box(0,.24,.59,1.57,.51,1.27,tone(s.stone,1.04))
    for (let i = -1; i <= 1; i++) m.drum(i * .43,.73,.68,.24,.29,.14,0x925738,5)
    return
  }
  const w = p.w * .72, d = p.d * .65, h = s.era >= 6 ? 8.54 : 4.29
  const strut = s.era >= 6 ? 0x615951 : s.wood
  m.box(0,-.48,0,w + .56,.9,d + .56,s.stone)
  m.box(0,.4,0,w,.12,d,opening)
  for (const end of [-1,1]) {
    const z = end * d / 2
    for (const side of [-1,1]) {
      m.beam([side * w / 2,.47,z],[side * w * .27,h,z],.28,strut)
      m.beam([side * w / 2,.47,z],[-side * w * .27,h,z],.149,strut)
    }
    m.box(0,h * .5,z,w * .84,.16,.24,strut)
  }
  m.box(0,h,0,w * .74,.24,d + .48,strut)
  if (s.era >= 6) {
    m.box(0,h + .24,0,w * .59,1.8,d - .23,0x9a553a)
    m.panel(0,h + .86,d / 2 - .095,w * .47,.8,opening)
    roof(m,s,r,w * .62,d,h + 2.04,1.04)
  }
}

export function buildIndustry(m: Masonry, p: Plot, s: Style, r: Rng, smoke: Smoke): Windmill | undefined {
  switch (p.kind) {
    case 'market': market(m,p,s,r); break
    case 'mill':
      if (s.era >= 4 && s.era <= 6 && ['europe','mediterranean','northAmerica','mesopotamia'].includes(s.region)) return mill(m,p,s)
      buildDwelling(m,{...p,kind:'workshop'},s,r,smoke); break
    case 'granary': granary(m,p,s,r); break
    case 'dock': dock(m,p,s,r); break
    case 'mine': mine(m,p,s,r); break
  }
}
