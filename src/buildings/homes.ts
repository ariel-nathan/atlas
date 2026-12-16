import { type Masonry, type Plot, Rng, type V, tone } from './geometry.ts'
import { brace, chimney, door, flag, golden, herbs, opening, roof, walls, windowPane } from './details.ts'
import type { Style } from './style.ts'

export type Smoke = (x: number, y: number, z: number) => void

function hearth(m: Masonry, x: number, z: number, smoke: Smoke) {
  m.drum(x,-.07,z,.54,.15,.42,0x49372d,9)
  for (let i = 0; i < 8; ++i) {
    const a = i * Math.PI / 4
    m.drum(x + Math.cos(a) * .47,-.07,z + Math.sin(a) * .47,.16,.25,.12,0x908476,5)
  }
  m.material = 8
  m.drum(x,.09,z,.22,.35,0,0xffbd60,6,0xc85320)
  m.material = 0
  smoke(x,.24,z)
}

function canopy(m: Masonry, diameter: number, s: Style, r: Rng) {
  const rad = diameter / 2
  const h = Math.min(3.4, rad * 1.17)
  const n = 10, color = s.roof
  m.drum(0,-.27,0,rad + .05,.33,rad,0x6d4f36,n)
  const tie: V = [0, h, -.23]
  let a: V = [0, .02, rad]
  for (let i = 1; i <= n; ++i) {
    const t = 2 * Math.PI * i / n
    const b: V = [rad * Math.sin(t), .02, rad * Math.cos(t)]
    const hide = tone(color, r.range(.89,1.07))
    if (i === 1 || i === n) {
      const post: V = [Math.sign(b[0] + a[0]) * .58, .02, rad * .95]
      const point: V = [0,h * .68,rad * .32 - .23]
      if (i === 1) {
        m.face(post,b,tie,point,hide,tone(hide,.73))
        m.face([-post[0],post[1],post[2]],post,point,null,opening)
      } else m.face(a,post,point,tie,hide,tone(hide,.73))
      m.beam(post,point,.068,s.wood)
    } else m.face(a,b,tie,null,hide,tone(hide,.71))
    if (i % 2 === 1) m.beam(b,[-b[0] * .12,h + .39,-.23 - b[2] * .12],.082,s.wood)
    a = b
  }
  m.drum(0,h - .16,-.23,.18,.18,.11,s.wood,8)
}

function hideLodge(m: Masonry, size: number, s: Style, r: Rng) {
  const half = size * .43, length = size * .48, h = size * .506
  const hide = tone(s.roof,1.07)
  const at = (i: number, z: number): V => {
    const a = Math.PI * i / 8
    return [half * Math.cos(a), Math.sin(a) * h - .08,z]
  }
  m.box(0,-.27,0,half * 2,.33,2 * length,0x80613c)
  for (let i = 0; i < 8; ++i) {
    const a = at(i,length), b = at(i + 1,length)
    const u = at(i,-length), v = at(i + 1,-length)
    m.face(a,u,v,b,tone(hide,r.range(.89,1.07)))
    m.face([0,0,-length],v,u,null,tone(hide,.78))
    m.face([0,0,length],a,b,null,hide,tone(hide,.81))
    m.beam(a,b,.089,s.wood)
    if (i % 2 === 0) m.beam(a,u,.075,tone(s.wood,1.21))
  }
  const doorH = h * .7, z = length + .027
  m.panel(0,.03,z,1.12,doorH,opening)
  for (const a of [-1,1]) m.box(a * .578,0,z,.089,doorH + .12,.126,s.wood)
  m.box(0,doorH,z,1.49,.11,.15,s.wood)
}

function brushHut(m: Masonry, size: number, s: Style, r: Rng) {
  const rad = size / 2
  const h = Math.min(2.71,size * .59)
  const color = tone(s.roof,.95)
  m.drum(0,-.27,0,rad + .073,.53,rad,color,10,tone(s.wood,.87))
  for (let j = 0; j < 5; j++) {
    const a = j * Math.PI / 10, b = (j + 1) * Math.PI / 10
    m.drum(0,.23 + h * Math.sin(a),0,rad * Math.cos(a) + .036,h * (Math.sin(b) - Math.sin(a)),
      j === 4 ? 0 : rad * Math.cos(b),tone(color,r.range(.94,1.07)),10,tone(color,.82),1,false)
  }
  const t = h * .71
  m.box(0,.07,rad * .731,1.31,t,rad * .54,s.wood)
  m.panel(0,.11,rad * 1.01,1.07,t - .12,opening)
  m.box(0,t,rad * .807,1.55,.14,rad * .61,color)
}

function dryingRack(m: Masonry, width: number, s: Style, r: Rng) {
  for (const dir of [-1,1]) {
    const x = dir * width * .42
    m.beam([x,-.13,-.48],[x,1.86,.14],.107,s.wood)
    m.beam([x,-.13,.48],[x,1.86,-.14],.096,s.wood)
  }
  m.box(0,1.51,0,width,.109,.128,s.wood)
  for (let i = -2; i <= 2; ++i) {
    const y = r.range(.68,.95)
    m.drum(i * width * .16,y,.076,.118,1.61 - y,.042,r.pick([0x8b702e,0x96704c,0xa06945,0x786a32]),5)
  }
}

export function buildShelter(m: Masonry, p: Plot, s: Style, r: Rng, smoke: Smoke) {
  const d = Math.min(p.w,p.d)
  const communal = p.kind === 'hall' || p.kind === 'temple'
  if (s.era === 0) {
    if (communal || p.kind === 'market') {
      hearth(m,0,0,smoke)
      for (let i = 0; i < 5; ++i) {
        const a = (i + 1) * Math.PI / 3
        m.at(Math.sin(a) * d * .33,0,Math.cos(a) * d * .33,a + Math.PI,() => {
          if (p.kind === 'market' && i !== 2) dryingRack(m,d * .25,s,r)
          else if (p.kind === 'hall' && i === 2) hideLodge(m,d * .39,s,r)
          else if (p.kind === 'temple' && i % 2 === 0) {
            m.taper(0,-.32,0,1.18,.76,2.49,.72,.49,s.stone,tone(s.stone,.71))
            for (let j = 0; j < 3; ++j) m.panel(0,.72 + j * .23,.382,.56 - j * .08,.082,0xb14a2d)
          } else if (i % 2 === 0) canopy(m,Math.min(3.7,d * .31),s,r)
          else m.box(0,-.12,0,d * .2,.52,.44,s.wood)
        })
      }
    } else {
      const size = Math.min(5.5,d * r.range(.665,.775))
      const form = r.next()
      const shelter = form < .38 ? canopy : form < .71 ? brushHut : hideLodge
      m.at(0,0,-d * .083,r.range(-.11,.11),() => shelter(m,size,s,r))
      if (r.next() < .32 || p.kind === 'workshop') hearth(m,-p.w * .29,d * .32,smoke)
      if (p.kind === 'workshop' || p.kind === 'granary') m.at(p.w * .23,0,d * .33,-.13,() => dryingRack(m,2.19,s,r))
    }
    return
  }
  if (s.form === 'thatch' || s.form === 'flat') {
    buildDwelling(m,p,s,r,smoke)
    return
  }
  const felt = s.form === 'felt', rad = d * (felt ? .415 : .379)
  const wall = Math.min(3,rad * .7 + .58), rise = Math.min(3.3,rad * (felt ? .41 : .92))
  const top = wall + rise, sides = 14
  m.drum(0,-.39,0,rad + .19,.52,rad + .07,tone(s.stone,.73),sides)
  m.drum(0,.11,0,rad,wall,rad,s.wall,sides,tone(s.wall,.63))
  const rim = rad + (felt ? .08 : .41)
  for (let i = 0; i < 5; i++) {
    const a = i / 5, b = (i + 1) / 5
    m.drum(0,wall + a * rise,0,rim * (1 - a) + a * .2 + .045,rise / 5,
      rim * (1 - b) + b * .2,tone(s.roof,r.range(.95,1.04)),sides,tone(s.roof,felt ? .95 : .76),1,i === 4)
  }
  m.drum(0,top - .09,0,.24,.24,felt ? .21 : 0,s.wood,8)
  for (const a of [.16,.82,.98]) m.drum(0,a * wall,0,rad + .027,.092,rad + .027,felt ? s.accent : s.wood,sides,s.wood,1,false)
  const doorH = Math.min(1.97,wall - .15)
  m.box(0,.055,rad - .11,1.29,doorH,.42,s.wood)
  m.panel(0,.09,rad + .11,1.04,doorH - .17,felt ? s.shutter : opening)
  m.box(0,doorH,rad,1.56,.15,.85,tone(s.wood,1.07))
  if (felt) {
    m.panel(0,doorH * .69,rad + .13,.92,.095,golden)
    m.panel(0,.3,rad + .13,.92,.095,golden)
    smoke(0,top + .18,0)
  } else {
    for (const dir of [-1,1]) m.at(0,0,0,dir * Math.PI * 3 / 7,() => {
      m.panel(0,wall * .44,rad + .015,.51,.61,opening)
      m.box(0,wall * .44 + .61,rad,.73,.098,.32,s.wood)
    })
    if (r.next() < .25) hearth(m,-p.w * .36,p.d * .35,smoke)
  }
}

function parapet(m: Masonry, s: Style, w: number, d: number, top: number, r: Rng) {
  m.box(0,top - .09,0,w + .32,.22,d + .32,s.roof)
  walls(m,w,d,(span,side) => {
    m.box(0,top + .1,0,span + .14,s.era >= 7 ? .32 : .49,.19,tone(s.wall,.93))
    if (s.era < 6) {
      for (let i = -2; i <= 2; ++i) m.box(i * span * .184,top - .32,.11,.19,.19,.42,s.wood)
    } else if (side === 0) m.panel(0,top + .14,.1,span,.054,0x817e76)
  })
  if (s.era >= 7) {
    const x = (r.next() < .5 ? -1 : 1) * w * .24, z = -d * .21
    m.box(x,top + .13,z,1.55,.87,1.28,0xc9c7bb)
    m.drum(x,top + 1,z,.43,.03,.43,0x4d555c,10)
    for (let j = 0; j < 5; ++j) m.panel(x,top + .26 + j * .135,z + .655,1.26,.058,0x636862)
    const rooftop = r.next()
    if (rooftop < .42) {
      for (let i = 0; i < 3; i++) {
        const l = i * .96 - 1.41
        m.face([l,top + .4,d * .34],[l + .91,top + .4,d * .34],[l + .91,top + .97,d * .07],[l,top + .97,d * .07],0x385570,0x233e5c)
        m.box(l + .45,top + .13,d * .097,.064,.78,.064,0x686f73)
      }
    } else if (rooftop < .68) {
      m.box(-x,top + .13,z,1.51,1.82,1.53,tone(s.wall,.93))
      m.box(-x,top + 1.92,z,1.69,.17,1.71,0x7e807b)
      m.panel(-x,top + .14,z + .776,.86,1.64,0x555754)
      for (const dir of [-1,1]) {
        const tx = dir * w * .24, tz = d * .264
        m.box(tx,top + .13,tz,w * .342,.38,.86,0xa5886e)
        for (let j = -1; j <= 1; j++) {
          m.drum(tx + j * w * .095,top + .47,tz,.32,r.range(.48,.79),.19,r.pick([0x708345,0x506c3b,0x71884b]),6)
        }
      }
    } else if (rooftop < .82) {
      m.drum(-x,top + .13,0,.79,1.72,.79,0x6b7275,10)
      for (const h of [.28,1.52]) m.drum(-x,top + h,0,.82,.08,.82,0x464c52,10,0x464c52,1,false)
      m.drum(-x,top + 1.85,0,.84,.25,.19,0x505962,10)
    }
  } else {
    m.box(-w * .21,top + .1,-d * .18,w * .37,1.52,d * .41,tone(s.wall,.96))
    m.box(-w * .21,top + 1.61,-d * .18,w * .37 + .25,.17,d * .41 + .24,s.roof)
    m.panel(-w * .21,top + .12,d * .025 + .02,.94,1.39,s.wood)
    if (r.next() < .56) {
      const x = w * .23, z = d * .21
      m.drum(x,top + .12,z,.27,.47,.39,0xab5e39,8,0x8f4a2e)
      m.drum(x,top + .59,z,.39,.32,.15,0xc0764a,8)
      m.drum(x,top + .91,z,.15,.17,.21,0xb5653e,8)
      m.drum(x,top + 1.08,z,.17,.019,.17,opening,8)
    }
  }
}

function awning(m: Masonry, s: Style, x: number, y: number, z: number, width: number, depth: number) {
  const l = x - width / 2, r = x + width / 2
  m.face([l,y,z + depth],[r,y,z + depth],[r,y + .33,z],[l,y + .33,z],s.shutter,tone(s.shutter,1.16))
  m.box(x,y - .15,z + depth,width,.15,.08,s.wood)
  for (const a of [l + .09,r - .09]) {
    m.box(a,0,z + depth,.104,y,.104,s.wood)
    m.beam([a,y - .43,z + depth],[a,y + .18,z],.079,s.wood)
  }
}

function modernBalcony(m: Masonry, w: number, y: number, z: number) {
  const span = w * .73
  m.box(0,y,z + .35,span,.16,.7,0xdbd8cc)
  m.box(0,y + .85,z + .66,span,.09,.08,0x56616a)
  for (let j = 0; j <= 8; ++j) m.panel(span * (j / 8 - .5),y + .16,z + .66,.05,.73,0x586269)
}

function glazing(m: Masonry, span: number, y: number, height: number, r: Rng, color: number) {
  const bays = Math.max(3, Math.round(span / 1.49)), pitch = span / bays
  m.panel(0,y + .29,.016,span,height - .49,0x384a50)
  for (let j = 0; j < bays; ++j) {
    const x = (j + .5 - bays / 2) * pitch
    const lit = r.next() < .13
    if (lit) {
      m.material = 8
      m.light(x,y + height / 2,.18)
    }
    m.panel(x,y + .35,.033,pitch - .09,height - .6,lit ? 0xaeac97 : color,tone(color,.64))
    m.material = 0
  }
  m.panel(0,y + .92,.045,span,.061,0x4f616b)
}

function dormer(m: Masonry, s: Style, r: Rng, half: number, top: number, rise: number, sideways: boolean) {
  const depth = 1.63 * half / rise + .19
  const x = half * .77 - depth / 2, y = top + rise * .23, offset = r.range(-.53,.53)
  m.at(sideways ? offset : x,y,sideways ? x : offset,sideways ? 0 : Math.PI / 2,() => {
    m.box(0,-.18,0,1.38,1.26,depth,s.wall,tone(s.wall,.78))
    m.at(0,0,depth / 2,0,() => {
      windowPane(m,s,0,.21,.68,.64,false,r.next() < .34)
      for (const side of [-1,1]) m.panel(side * .626,0,.024,.093,1.08,s.wood)
    })
    roof(m,{...s,framed:false,roof:tone(s.roof,.88)},r,1.38,depth,1.08,.56,0,.12,false)
  })
}

export function buildDwelling(m: Masonry, p: Plot, s: Style, r: Rng, smoke: Smoke) {
  const school = p.kind === 'school', shop = p.kind === 'workshop', barn = p.kind === 'farm'
  const thatch = s.form === 'thatch', east = s.form === 'eave', modern = s.era >= 7
  const loire = s.region === 'touraine'
  const w = p.w - (loire ? .32 : east ? 1.66 : 1.1), d = p.d - (loire ? .53 : east ? 1.69 : 1.23)
  const height = modern ? 3.04 : s.era < 3 ? 2.34 : school ? 3.15 : r.range(2.60,2.88)
  let floors = s.era < 3 || barn ? 1 : school ? 2 : r.next() < .45 ? 2 : 1
  if (modern && s.form === 'flat' && !school) floors = r.pick([2,3,3,4,5,6])
  if (loire && !barn) floors = r.next() < (Math.hypot(p.x,p.z)<214 ? .87 : .45) ? (r.next()<.11 ? 3 : 2) : 1
  const detail = new Rng(r.state ^ 0x72a94b53)
  const facade = modern && s.form === 'flat' && !school ? detail.pick(['glass','balconies','brick','plaster']) : 'plaster'
  const glass = facade === 'glass' ? detail.pick([0x799caa,0x8fa9a8,0x718d9b]) : 0
  const brick = facade === 'brick' ? detail.pick([0xb38068,0xb98f75,0xb47359]) : 0
  const base = .22, top = base + height * floors, over = s.framed && floors > 1 ? .14 : 0
  m.box(0,loire ? -2.1 : -.45,0,w + .3,loire ? 2.18 : .52,d + .3,tone(s.stone,.69))
  m.box(0,.06,0,w + .25,.29,d + .25,s.stone,tone(s.stone,.77))
  for (let f = 0; f < floors; ++f) {
    const y = base + f * height
    const spanX = w + (f ? over * 2 : 0), spanZ = d + (f ? over * 2 : 0)
    const paint = brick || (f ? s.wall : s.framed && floors > 1 && r.next() < .37 ? tone(s.stone,1.08) : s.wall)
    m.box(0,y,0,spanX,height,spanZ,paint,tone(paint,f ? .90 : .78))
    if (s.framed || east || f > 0) {
      const frame = s.framed || east ? s.wood : tone(s.stone,1.19)
      m.box(0,y - .015,0,spanX + .12,.18,spanZ + .12,frame)
    }
    walls(m,spanX,spanZ,(span,side) => {
      const front = side === 0
      if (f && glass) {
        glazing(m,span,y,height,r,glass)
        return
      }
      if (f && brick) {
        for (const sign of [-1,1]) m.box(sign * (span / 2 - .18),y,.041,.33,height,.12,tone(brick,.72))
      }
      let bays = Math.max(2, Math.round(span / (modern ? 2.05 : 2.64)))
      if (front) bays = span > 8.6 ? 5 : 3
      const pitch = span / bays
      if (s.framed || east) {
        for (let j = 0; j <= bays; ++j) m.panel((j - bays / 2) * pitch,y,.019,.14,height - .108,s.wood)
        if (s.framed) {
          for (const sign of [-1,1]) {
            const x = sign * (span / 2 - .04)
            brace(m,x,y + height - .76,x - sign * pitch * .36,y + height - .15,.037,.12,s.wood)
          }
        }
      }
      if (front && f === 0) door(m,s,0,y,shop || school ? 1.55 : 1.03,Math.min(2.15,height - .46),school)
      for (let j = 0; j < bays; j++) {
        if (front && f === 0 && j === Math.floor(bays / 2)) continue
        const x = (j + .5 - bays / 2) * pitch
        if (!front && !modern && (s.era < 2 || r.next() < .27)) {
          if (s.framed && j === Math.floor(bays / 2)) {
            brace(m,x - pitch * .43,y + .17,x + pitch * .43,y + height - .13,.028,.13,s.wood)
            brace(m,x + pitch * .43,y + .17,x - pitch * .43,y + height - .13,.029,.13,s.wood)
          }
          continue
        }
        const winW = Math.min(modern ? 1.65 : .92, pitch * (modern ? .76 : .48))
        const winH = height * (modern ? .55 : s.era < 3 ? .25 : .39)
        windowPane(m,s,x,y + height * (modern ? .27 : .37),winW,winH,
          front && !modern && !east && (f === 0 || r.next() < .69),r.next() < .17)
        if (front && f === 0 && !modern && s.era >= 3 && !shop && detail.next() < .28) {
          herbs(m,x,y + height * .37 - .069,winW,0x955333)
        }
      }
    })
    if (modern && f && !glass && (floors <= 4 || facade === 'balconies')) modernBalcony(m,w,y,d / 2)
  }
  if (modern && s.form === 'flat') {
    m.box(0,2.71,d / 2 + .24,school ? 3.69 : 2.15,.14,.68,school ? 0xc98342 : 0x536875)
    for (const sign of [-1,1]) m.box(sign * (school ? 1.64 : .98),.16,d / 2 + .5,.085,2.57,.085,0x536875)
    if (school) flag(m,w * .36,top + .16,d * .25,1.17,s.accent)
  }
  const sw = w + 2 * over, sd = d + 2 * over
  m.box(0,top - .26,0,sw + .14,.159,sd + .14,s.form === 'flat' ? s.stone : s.wood)
  if (s.form === 'flat') parapet(m,s,sw,sd,top,r)
  else {
    const rise = loire ? Math.min(sw*.61,4.68) : Math.min(4.5,sw * (thatch ? .47 : s.form === 'hip' || east || modern ? .25 : r.range(.34,.44)))
    const hip = s.form === 'hip' || east || (thatch && s.region !== 'europe') ? sd * .31 : 0
    const sideways = loire ? (sd<10.2 && detail.next()<.49) : sw > sd * 1.06 && (!s.framed || detail.next() < .62)
    if (sideways) m.at(0,0,0,Math.PI / 2,() => roof(m,s,r,sd,sw,top,rise,hip,east ? .68 : .38))
    else roof(m,s,r,sw,sd,top,rise,hip,loire ? .18 : east ? .68 : .38)
    if (s.form === 'gable' && !school && s.era >= 4 && rise > 2.47 && detail.next() < .37) {
      dormer(m,s,detail,(sideways ? sd : sw) / 2,top,rise,sideways)
    }
    if ((shop || r.next() < .59) && s.era >= 3 && !modern && !east && s.region !== 'oceania') {
      const x = sw * (sideways ? -.24 : -.19), z = sd * (sideways ? -.13 : -.22)
      const h = rise + (shop ? 1.86 : .74)
      chimney(m,x,top,z,h,shop ? .92 : .62,s.era === 6 ? 0x8d4c39 : tone(s.stone,1.04))
      smoke(x,top + h + .08,z)
    }
    if (school && s.era >= 3) {
      const y = top + rise
      m.box(0,y - 1.28,0,1.72,2.1,1.72,s.wall)
      walls(m,1.72,1.72,() => m.panel(0,y + .02,.025,.86,.62,opening))
      m.drum(0,y + .82,0,1.48,1.62,0,tone(s.roof,.74),4)
      flag(m,0,y + 2.32,0,.86,s.accent)
    }
  }
  if ((shop || barn || school) && !modern) {
    awning(m,s,0,Math.min(2.48,height - .14),d / 2 + .03,Math.min(w * .71,shop ? 3.65 : 2.47),.54)
    if (shop && s.era >= 3) {
      m.box(w * .28,1.96,d / 2 + .31,.094,.12,.61,s.wood)
      m.box(w * .28,1.39,d / 2 + .37,.103,.57,.47,s.shutter)
      for (const dir of [-1,1]) m.at(w * .28,0,d / 2 + .37,dir * Math.PI / 2,() => {
        m.face([0,1.47,.059],[.17,1.65,.059],[0,1.84,.059],[-.17,1.65,.059],golden)
        m.panel(0,1.6,.068,.1,.11,s.shutter)
      })
    }
  }
}
