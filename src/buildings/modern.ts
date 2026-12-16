import { type Masonry, type Plot, type Rng, type V, tone } from './geometry.ts'
import { door, opening, walls, windowPane } from './details.ts'
import type { Smoke } from './homes.ts'
import type { Style } from './style.ts'

const steel = 0x596369, bright = 0xc4c8c3, zinc = 0x929995

function loadingDoor(m: Masonry, x: number, z: number, color: number) {
  m.panel(x,.24,z + .025,2.99,2.96,steel)
  m.panel(x,.26,z + .044,2.73,2.73,color,tone(color,.72))
  for (let i = 1; i <= 10; ++i) m.panel(x,.27 + i * .245,z + .059,2.71,.024,tone(color,.59))
  m.box(x,3.16,z + .23,3.29,.13,.58,steel)
  m.box(x,.06,z + .2,3.49,.21,.58,zinc)
}

function stack(m: Masonry, x: number, z: number, h: number, recent: boolean, smoke: Smoke) {
  const stone = recent ? 0xa4998d : 0xa05338
  m.drum(x,.19,z,.78,h - .2,.418,stone,12,tone(stone,.71))
  m.drum(x,h - .46,z,.51,.48,.49,tone(stone,1.17),12)
  m.drum(x,h + .019,z,.34,.027,.34,opening,12)
  if (recent) {
    for (let i = 0; i < 4; ++i) {
      const y = h - 4 + i
      const paint = i % 2 ? 0xb04635 : 0xe2dfd2
      m.drum(x,y,z,.545 - i * .028,1,.52 - i * .028,paint,12,paint,1,false)
    }
  } else for (const i of [.48,.64,.84]) {
    const radius = .821 - .36 * i
    m.drum(x,i * h,z,radius,.125,radius,steel,12,steel,1,false)
  }
  smoke(x,h + .09,z)
}

export function factory(m: Masonry, p: Plot, s: Style, r: Rng, smoke: Smoke) {
  const recent = s.era >= 7, w = p.w - .81, d = p.d - .97
  const wall = recent ? 0xbfbfb6 : 0xaa6343, color = recent ? 0x346077 : 0x5a5a58
  const h = p.kind === 'mill' ? 7.24 : 4.83
  m.box(0,-.42,0,w + .31,.69,d + .36,tone(s.stone,.64))
  m.box(0,.27,0,w,h - .27,d,wall,tone(wall,.79))
  m.box(0,h - .17,0,w + .22,.27,d + .22,color)
  m.box(0,3.39,0,w + .14,.18,d + .14,tone(wall,1.13))
  walls(m,w,d,(span,side) => {
    const bays = 4
    for (let i = 0; i < bays; ++i) {
      const x = span * ((i + .5) / bays - .5)
      if (side) windowPane(m,s,x,1.16,span / bays * .65,1.86,false,r.next() < .23)
      windowPane(m,s,x,3.82,span / bays * .71,h - 4.36,false,r.next() < .25)
    }
    for (let i = 0; i <= bays; i++) {
      if (!side && i > 0 && i < bays) continue
      m.box(span * (i / bays - .5),.28,0,.17,h - .45,.19,tone(wall,1.11))
    }
  })
  loadingDoor(m,-1.51,d / 2,color)
  m.at(1.57,0,d / 2,0,() => door(m,s,0,.25,1.29,2.28))
  m.box(1.62,2.91,d / 2 + .17,1.76,.27,.23,recent ? 0xb9853f : 0x60412c)
  // Sawtooth northlights with a glazed vertical face on each ridge.
  const n = 3, rise = recent ? .74 : 1.34, half = w / 2 + .13
  for (let i = 0; i < n; i++) {
    const z = d / 2 - i * d / n, back = z - d / n
    m.face([-half,h,z],[half,h,z],[half,h + rise,back],[-half,h + rise,back],steel,tone(steel,.82))
    m.at(0,0,back,Math.PI,() => {
      m.panel(0,h,0,w + .26,rise,0xa3bec3,0x537486)
      for (let j = 0; j <= 7; j++) m.panel((j / 7 - .5) * w,h,.025,.071,rise,steel)
    })
    for (const dir of [-1,1]) {
      const x = dir * half, a: V = [x,h,z], b: V = [x,h,back], c: V = [x,h + rise,back]
      m.face(a,dir > 0 ? b : c,dir > 0 ? c : b,null,wall,tone(wall,.76))
    }
  }
  if (!recent || p.kind === 'mill') stack(m,-w * .355,-d * .336,h + r.range(5.31,8.12),recent,smoke)
  else {
    for (let i = -1; i <= 1; ++i) {
      m.drum(i * 1.11,h,.65,.37,1.21,.37,zinc,8)
      m.drum(i * 1.11,h + 1.11,.65,.47,.27,.26,steel,8)
    }
  }
}

export function silos(m: Masonry, p: Plot, s: Style) {
  const w = p.w - .5, d = p.d - .51, rad = Math.min(w / 5.04,d / 4.59), height = s.era >= 7 ? 8.42 : 6.46
  m.box(0,-.53,0,w,.86,d,zinc)
  const color = s.era >= 7 ? 0xc6c3b4 : 0x9f805d
  for (const x of [-1,1]) for (const z of [-1,1]) {
    const a = x * w * .274, b = z * d * .237
    m.drum(a,.29,b,rad,height,rad,color,14,tone(color,.68))
    for (let i = 1; i <= 7; ++i) m.drum(a,i * height / 7,b,rad + .025,.074,rad + .025,steel,14,steel,1,false)
    m.drum(a,height + .27,b,rad + .17,.97,.21,steel,14,tone(steel,.81))
    m.beam([a,height + 1.16,b],[0,height + 2.42,0],.18,zinc)
  }
  m.box(0,.36,0,1.02,height + 2.23,1.46,steel)
  m.box(0,height + 2.47,0,1.46,1.18,1.84,color)
  m.box(0,height + 3.6,0,1.63,.21,2.01,steel)
  m.box(0,.29,d * .35,1.53,2.37,1.43,steel)
  m.panel(0,.31,d * .35 + .732,1.13,1.99,opening)
}

export function greenhouse(m: Masonry, p: Plot) {
  const w = p.w - .73, d = p.d - .74, h = 2.28
  m.box(0,-.46,0,w + .27,.84,d + .24,zinc)
  m.box(0,.37,0,w,h - .37,d,0x99b5a6,0x507865)
  for (const dir of [-1,1]) {
    const l = dir * w / 2, z = d / 2
    const a: V = [l,h,z], b: V = [l,h,-z], c: V = [0,h + 1.3,-z], e: V = [0,h + 1.3,z]
    if (dir > 0) m.face(a,b,c,e,0xaec8c9,0x679696)
    else m.face(b,a,e,c,0xaec8c9,0x679696)
    m.box(l,h - .05,0,.095,.13,d + .09,bright)
    for (let i = 0; i <= 6; ++i) {
      const t = (i / 6 - .5) * d
      m.box(l,.36,t,.084,h - .36,.084,bright)
      m.beam([l,h,t],[0,h + 1.31,t],.079,bright)
    }
    m.at(0,0,z * dir,dir < 0 ? Math.PI : 0,() => {
      m.face([-w / 2,h,0],[w / 2,h,0],[0,h + 1.29,0],null,0xa4bcac)
      m.panel(0,.36,.022,1.34,1.87,steel)
      m.panel(0,.41,.049,1.12,1.69,0x4f7f74)
      for (let i = 0; i <= 6; i++) m.panel(w * (i / 6 - .5),.36,.064,.063,h - .36 + 1.31 * (1 - Math.abs(i - 3) / 3),bright)
    })
  }
  m.box(0,h + 1.26,0,.13,.13,d + .09,bright)
}

export function cargoDock(m: Masonry, p: Plot) {
  const w = p.w - .49, d = p.d - .34
  m.box(0,-1.04,0,w,1.45,d,zinc,0x4a514f)
  const paint = 0xd39833, trim = 0x605039
  for (const side of [-1,1]) m.box(1.63 + side * 1.49,.39,-.19,.46,5.6,1.89,paint)
  m.box(1.63,5.68,0,4.13,.51,d,paint)
  m.box(1.63,6.17,0,.33,.46,d + .52,trim)
  for (const side of [-1,1]) {
    const x = 1.63 + side * 1.49
    m.box(x,.3,-.19,.71,.51,2.39,steel)
    m.beam([x,1.12,-.19],[x,5.69,2.36],.18,paint)
    m.beam([x,1.12,-.19],[x,5.69,-2.39],.18,paint)
    m.box(1.57 + side * .85,6.46,0,.081,.29,d + .29,paint)
    m.box(1.57 + side * .85,7.35,0,.065,.074,d + .29,paint)
    for (let i = -3; i <= 3; ++i) m.box(1.57 + side * .85,6.71,i * d / 6,.058,.66,.058,paint)
  }
  m.box(1.63,5.02,1.67,.84,.68,.95,trim)
  for (const side of [-1,1]) m.box(1.63 + side * .29,2.64,1.67,.051,2.41,.051,steel)
  m.box(1.63,2.46,1.67,1.34,.23,.47,paint)
  m.box(.19,4.17,.86,1.46,1.62,1.56,paint)
  m.panel(.19,4.59,1.66,1.28,.95,0x416575)
  for (let j = 0; j < 3; j++) {
    const y = j * 1.26 + .41, shade = [0xcd673d,0x4e7f88,0xb69854][j]
    m.box(-2.12,y,0,2.78,1.23,d - .72,shade,tone(shade,.74))
    for (let i = -3; i <= 3; i++) m.panel(-2.12 + i * .38,y + .08,(d - .72) / 2 + .021,.076,1.09,tone(shade,.76))
  }
}
