import type { Instance } from './mesh'

/** Coordinates are in metres. A yaw of zero looks toward +Z. */
export interface PersonView {
  id: number
  born?: number
  x: number
  y: number
  z: number
  yaw: number
  speed: number
  age: number
  sex: 'F' | 'M'
  job: string
  activity: string
  selected?: boolean
  health?: number
  energy?: number
  happiness?: number
  traits?: readonly string[]
  parents?: readonly number[]
}

const TAU = Math.PI * 2
const { sin, cos, abs, sqrt, min, max, atan2 } = Math
const clamp = (n: number) => min(1, max(0, n))
function smooth(n: number) {
  const x = clamp(n)
  return x * x * (3 - 2 * x)
}
function tint(c: number, f: number) {
  return (min(255, (c >>> 16) * f) << 16) |
    (min(255, ((c >>> 8) & 255) * f) << 8) | min(255, (c & 255) * f)
}

// Undyed linen, woad, madder, ochre and wool give way to industrial dyes.
const hides = [0xbf8550, 0xd4ab73, 0x855237, 0x643b2c, 0xae6e42, 0xd0b18b, 0x945331]
const linen = [0xdbbd85, 0xb55e38, 0xab855a, 0x73815b, 0xe2d2ae, 0x9e7042, 0xc68c45, 0x937355]
const dyes = [0xa23d32, 0xd48e37, 0x3a7184, 0x537850, 0xcf7249, 0x3c526f, 0xe7cc98, 0x863c4e, 0x887653, 0x497977, 0x795775]
const modern = [0x38557d, 0x426e70, 0xd67d44, 0xe6d7be, 0xb34939, 0x778456, 0xd99c42, 0x443f56, 0x315272, 0x358586, 0xa3526c]
const riverLinen = [0xeee3c9, 0xdbbe88, 0xded6bc, 0xa56145, 0x5a9995, 0xe0c699, 0xd9d9be]
const indigo = [0x394d75, 0x396784, 0xa14838, 0x5c7974, 0x596d9b, 0x887c68, 0x803f49, 0xded3ad]
const brocade = [0x41587a, 0x9d2e36, 0xdd8b32, 0xb14626, 0x2f7f78, 0x752b44, 0xd7b75b, 0xe4d4b7]
const darks = [0x46424a, 0x50433d, 0x405267, 0x614836, 0x5a3935, 0x363337, 0x494c3c]
const trim = [0xebca82, 0xe9d7b4, 0xc25b35, 0xd79f42, 0x9c4637, 0x5d8477, 0xc59860]
const skins = [0x643c2c, 0x815036, 0x995e3e, 0xb3754e, 0xc5875d, 0xd4996d, 0xe1ac7e, 0xecba8f, 0xf0c5a4]
const hair = [0x271e1a, 0x493023, 0x261c19, 0x684330, 0x39251e, 0x8d5633, 0xa07644, 0xc29863]
const wool = 0xf0dfbf
const leather = 0x583521
const brass = 0xdfad57

type Hat = 'none' | 'wide' | 'rice' | 'coif' | 'wrap' | 'hood' | 'cap' | 'bonnet' | 'hardhat' | 'tall' | 'band'
type Cargo = 'none' | 'bread' | 'grain' | 'crate' | 'book' | 'herbs' | 'bundle' | 'tablet' |
  'fish' | 'ore' | 'timber' | 'jug' | 'fruit'
type Action = 'idle' | 'rest' | 'read' | 'carry' | 'shop' | 'greet' | 'eat' | 'work' | 'gather' | 'play'

function action(text: string): Action {
  if (/^(walk|going|return|seeking)/i.test(text)) return 'idle'
  if (/^(sleep|rest|nap|relax|dream|bed|recover)/i.test(text)) return 'rest'
  if (/^(play|run|dance|explor)/i.test(text)) return 'play'
  if (/^(buy|barter|trad|sell).*(food|provisions)/i.test(text)) return 'shop'
  if (/^(deliver|haul|carr|bring|transport|trad|sell|buy|barter|market|laden|distribut|stock)/i.test(text)) return 'carry'
  if (/^(study|read|learn|teach|record|invent|research|planning|writ|design|school|keeping accounts|inspect|measur)/i.test(text)) return 'read'
  if (/^(eat|drink|dine|breakfast|lunch|dinner|supper)|\bmeal/i.test(text)) return 'eat'
  if (/^(talk|chat|social|greet|visit|meet|discuss|court|marr|celebrat|tell)/i.test(text)) return 'greet'
  if (/^(forag|gather|farm|tend.*field|sow|harvest|cultivat|plant|dig|mining|quarr|pick|wash)/i.test(text)) return 'gather'
  if (/^(work|fish|craft|mine|build|construct|repair|weav|heal|bak|cook|chop|cut|mak|sew|carv|produc|smelt|manufac|sort|prepar|spin|knead|tend|unpack)/i.test(text)) return 'work'
  return 'idle'
}

// Family resemblance comes from both parents' persistent IDs, even if a parent
// has died or is outside the view. A child's own seed still distinguishes siblings.
function feature(p: PersonView, salt: number) {
  function sample(id: number) {
    let v = Math.imul(id ^ salt, 0x7feb352d)
    v = Math.imul(v ^ (v >>> 16), 0x846ca68b)
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296
  }
  const own = sample(p.id)
  const parent = p.parents
  if (!parent?.length) return own
  return own * 0.54 + sample(parent[0]) * 0.23 + sample(parent[1] ?? parent[0]) * 0.23
}

// Stable per identity across job changes, travel, scrubbing, and array reorderings.
function attire(p: PersonView, era: number, region: string) {
  let seed = p.id | 0
  function rand() {
    seed = (seed + 0x6d2b79f5) | 0
    let v = Math.imul(seed ^ (seed >>> 15), seed | 1)
    v ^= v + Math.imul(v ^ (v >>> 7), v | 61)
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296
  }
  const pick = (palette: number[]) => palette[Math.floor(rand() * palette.length)]!
  const job = p.job.toLowerCase()
  const child = p.age < 13
  const woman = p.sex === 'F'
  const east = region === 'china' || region === 'japan'
  const dry = /^(nile|mesopotamia|india|westAfrica|eastAfrica)$/.test(region)
  const americas = /^(andes|mesoamerica|northAmerica)$/.test(region)
  const wraps = region === 'india' || region === 'mesopotamia'
  const cold = region === 'steppe' || region === 'europe' || region === 'andes'
  const skinBias = region === 'europe' ? 6 : /Africa/.test(region) ? 1.5 : dry ? 3.8 : east ? 5.5 : 4.8
  const skin = skins[Math.round(min(8, max(0, skinBias + 4.5 * (rand() + rand() - 1))))]!
  const locks = hair[Math.floor(rand() * (region === 'europe' ? 8 : 4))]!
  const silver = rand() * 20 + 46
  const grey = rand() < 0.55 ? 0xc1b7a4 : 0x837b72
  const hairColor = p.age > silver ? grey : locks
  const height = (woman ? 0.957 : 1.02) + (rand() - 0.5) * 0.14
  const width = (woman ? 0.96 : 1.01) + (rand() - 0.42) * 0.23
  const phase = rand() * TAU
  const longHair = rand() < (woman ? 0.85 : era < 6 ? 0.29 : 0.07)
  const bun = rand() < 0.53
  const beard = rand() < (era < 6 ? 0.55 : 0.27) && !woman && p.age > 20
  const fringe = rand()
  const curious = p.traits?.includes('Curious') || p.traits?.includes('Perceptive')
  const expressive = p.traits?.includes('Sociable') || p.traits?.includes('Cheerful')
  const field = /farmer|fisher|herdsman|gatherer/.test(job)
  const learned = /teacher|scholar|healer|engineer/.test(job)
  const trade = /trader|merchant/.test(job)
  const builder = /builder|miner|engineer/.test(job)
  const craft = /artisan|baker|weaver|woodcutter/.test(job)
  const antique = era >= 2 && era < 4
  const patterned = era >= 2 && era < 6 && (region === 'india' || americas || /Africa/.test(region))
  const fabric = era === 0 ? hides : era === 1 ? linen : era >= 6 ? modern :
    antique && (region === 'nile' || region === 'mediterranean') ? riverLinen : patterned ? brocade : east ? indigo : dyes
  const shirt = job === 'baker' && era >= 2 ? wool : job === 'healer' && era >= 6 ? 0xd4e7de : pick(fabric)
  const accent = pick(era < 2 ? linen : trim)
  const collar = era === 0 ? 0xd0b896 : era >= 6 ? tint(shirt, 0.75) : accent
  const pants = era >= 7 && rand() < 0.5 ? 0x3d5977 : pick(darks)
  const boots = era < 2 ? skin : era < 6 ? 0x553620 : 0x342b2a
  const wrap = era > 0 && era < 6 && (dry || east || (region === 'mediterranean' && era <= 3))
  const robe = !child && era > 0 && era < 7 && (woman || (learned && era < 6) || (wrap && !field))
  const cloak = !child && era < 6 && ((cold && rand() < 0.48) || (americas && rand() < 0.62) || (trade && rand() < 0.54))
  const apron = era > 0 && (craft || (field && woman && era <= 5 && cold))
  const satchel = era >= 1 && (trade || learned || (child && era >= 6) || rand() < 0.13)
  const vest = era === 7 && builder
  const overalls = era === 6 && (builder || field)
  const formal = (era === 6 || era === 7) && !vest && !overalls && (trade || (learned && job !== 'healer'))
  const short = era === 0 || (era < 6 ? !cold && !robe : era === 7 && rand() < 0.55)
  const tights = era < 2 || (era < 6 && !cold && !east && !robe) ? skin : pants
  const cargo: Cargo = learned && job !== 'healer' ? (era === 7 ? 'tablet' : 'book') : job === 'baker' ? 'bread' :
    job === 'healer' ? 'herbs' : job === 'gatherer' || child ? 'fruit' : job === 'fisher' ? 'fish' :
    job === 'miner' ? 'ore' : job === 'woodcutter' ? 'timber' : job === 'herdsman' ? 'jug' :
    field ? 'grain' : (builder || trade) && era >= 2 ? 'crate' : 'bundle'
  let hat: Hat = 'none'
  if (child) {
    if (era > 2 && rand() < 0.25) hat = 'cap'
  } else if (era < 2) {
    if (rand() < 0.28) hat = 'band'
  } else if (era === 7) {
    if (builder) hat = 'hardhat'
    else if (field || rand() < 0.17) hat = 'cap'
  } else if (job === 'baker' && era >= 4) hat = 'bonnet'
  else if (antique && region === 'nile') hat = 'band'
  else if (field && rand() < 0.74) hat = east ? 'rice' : 'wide'
  else if ((wraps || dry) && rand() < 0.63) hat = 'wrap'
  else if (east || americas) hat = rand() < 0.46 ? 'band' : 'none'
  else if (region === 'europe' && era >= 4 && woman && rand() < 0.6) hat = 'coif'
  else if (era === 6 && (trade || learned)) hat = 'tall'
  else if (era >= 4 && (learned || rand() < 0.4)) hat = era === 4 && !trade ? 'hood' : 'cap'
  else if (cold && era < 4 && rand() < 0.4) hat = 'hood'
  const hatColor = hat === 'hardhat' ? 0xe6ad31 : hat === 'wide' || hat === 'rice' ? 0xd5a759 :
    hat === 'coif' || hat === 'bonnet' ? wool : hat === 'tall' ? 0x332d30 : hat === 'wrap' ? accent : tint(shirt, 0.74)
  return {
    era, region, job: p.job, profession: job, age: Math.floor(p.age), sex: p.sex, born: p.born,
    skin, hair: hairColor, longHair, bun, beard, fringe, height, width, phase,
    hat, hatColor, shirt, tights, boots, collar, accent, cloak, short, robe,
    apron, satchel, wrap, cargo, patterned, overalls, formal, vest, east, antique,
    glance: curious ? 0.34 : expressive ? 0.235 : 0.174,
    expression: expressive ? 0.24 : p.traits?.includes('Reserved') ? -0.1 : 0,
    faceWidth: 0.29 + 0.034 * feature(p, 31),
    eyeSpacing: 0.049 + 0.017 * feature(p, 213),
    eyeHeight: (child ? 0.036 : 0.028) + 0.012 * feature(p, 47),
    nose: 0.033 + 0.022 * feature(p, 87),
    brow: 0.01 + 0.01 * feature(p, 23),
    part: feature(p, 100) < 0.46 ? -1 : 1,
    iris: feature(p, 5) < 0.24 ? 0x263b40 : 0x261c19,
    cheeks: tint(skin, 0.72),
    dark: tint(shirt, 0.69), sash: era < 2 ? leather : wrap ? accent : 0x503326,
    apronColor: job === 'baker' ? 0xd5b992 : job === 'artisan' || job === 'woodcutter' ? 0x855032 : 0xe2c496,
    lip: tint(skin, 0.51), lockShadow: tint(hairColor, 0.72),
    outer: era === 0 ? pick(hides) : tint(pick(fabric), 0.79), speed: 0.87 + rand() * 0.23,
  }
}
type Outfit = ReturnType<typeof attire>

// Keep every instance stable in memory. Only the populated prefix is sent to the GPU.
class Parts {
  pool: Instance[] = []
  output: Instance[] = []
  cursor = 0
  put(kind: Instance['kind'], color: number, x: number, y: number, z: number,
    w: number, h: number, d: number, yaw: number, rx: number, rz: number) {
    const i = this.cursor++
    let part = this.pool[i]
    if (part) {
      part.kind = kind; part.color = color; part.x = x; part.y = y; part.z = z
      part.w = w; part.h = h; part.d = d; part.yaw = yaw; part.rx = rx; part.rz = rz
    } else {
      this.pool[i] = part = { kind, color, x, y, z, w, h, d, yaw, rx, rz, material: 9 }
    }
    if (i >= this.output.length) this.output.push(part)
  }
  finish() {
    this.output.length = this.cursor
    return this.output
  }
}

// Local frames use the renderer's YXZ Euler order. The root, spine, and neck
// articulate independently, so head turns stay anchored to the moving torso.
class Frame {
  parts: Parts
  x = 0; y = 0; z = 0; size = 1
  yaw = 0; pitch = 0; cy = 1; sy = 0; cx = 1; sx = 0
  constructor(parts: Parts) { this.parts = parts }
  set(x: number, y: number, z: number, size: number, yaw: number, pitch = 0) {
    this.x = x; this.y = y; this.z = z; this.size = size
    this.yaw = yaw; this.pitch = pitch
    this.cy = cos(yaw); this.sy = sin(yaw); this.cx = cos(pitch); this.sx = sin(pitch)
  }
  mount(f: Frame, x: number, y: number, z: number, yaw = 0, pitch = 0, scale = 1) {
    const dz = f.sx * y + f.cx * z
    this.set(f.x + f.size * (f.cy * x + f.sy * dz), f.y + f.size * (f.cx * y - f.sx * z),
      f.z + f.size * (f.cy * dz - f.sy * x), f.size * scale, f.yaw + yaw, f.pitch + pitch)
  }
  draw(kind: Instance['kind'], color: number, x: number, y: number, z: number,
    w: number, h: number, d: number, pitch = 0, roll = 0, yaw = 0) {
    const dz = this.sx * y + this.cx * z
    const s = this.size
    this.parts.put(kind, color, this.x + s * (this.cy * x + this.sy * dz),
      this.y + s * (this.cx * y - this.sx * z), this.z + s * (this.cy * dz - this.sy * x),
      s * w, s * h, s * d, this.yaw + yaw, this.pitch + pitch, roll)
  }
  bone(color: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, width: number) {
    const dx = ax - bx, dy = ay - by, dz = az - bz
    const planar = dy * dy + dz * dz
    this.draw('taper', color, (ax + bx) * 0.5, (ay + by) * 0.5, (az + bz) * 0.5,
      width, sqrt(planar + dx * dx) + 0.043, width, atan2(dz, dy), -atan2(dx, sqrt(planar)))
  }
}

function portrait(f: Frame, a: Outfit, t: number, rest: boolean, mood: number, detail: number, face: number, posed = false) {
  const { hat, hatColor: hatDye, skin, hair: locks } = a
  const covered = hat === 'coif' || hat === 'hood' || hat === 'wrap'
  const hood = hat === 'hood' || hat === 'coif'
  f.draw('taper', skin, 0, -0.014, 0, a.faceWidth, 0.252, 0.291)
  f.draw('sphere', covered ? hatDye : locks, 0, 0.091, -0.018, 0.369, 0.225, 0.366)
  if (a.longHair || hood || detail > 0) {
    const long = a.longHair && !a.bun
    const rear = a.longHair || hood ? 1 : detail
    f.draw('sphere', hood ? hatDye : locks, 0, long || hood ? -0.062 : 0.009, -0.077 * rear,
      (hood || long ? 0.357 : 0.324) * rear, (long || hood ? 0.458 : 0.291) * rear, 0.243 * rear)
    if (a.longHair && !covered && a.bun) {
      f.draw('sphere', locks, 0, 0.046, -0.182, 0.175, 0.161, 0.153)
      if (detail) f.draw('cylinder', a.accent, 0, 0.042, -0.147, 0.143, 0.037, 0.147, 1.31)
    }
  }
  if (a.beard) {
    const short = a.fringe < 0.31
    f.draw('sphere', locks, 0, -0.097, 0.035, short ? 0.252 : 0.283, short ? 0.147 : a.age > 49 ? 0.234 : 0.176, 0.231)
    if (face) f.draw('sphere', a.lockShadow, 0, -0.056, 0.128, 0.15 * face, 0.043, 0.044)
  }
  if (detail) {
    const blink = posed ? 1 : rest ? 0 : smooth((sin(t * 1.85 + a.phase) + 0.991) * 85)
    const eyeZ = 0.133 - 0.119 * a.eyeSpacing / a.faceWidth
    for (let side = -1; side <= 1; side += 2) {
      if (!hood) {
        f.draw('sphere', skin, 0.134 * side, -0.028, -0.006, 0.067 * detail, 0.087, 0.057)
        f.draw('box', locks, 0.131 * side, 0.043, -0.001, 0.043, 0.132 * detail, 0.112)
      }
      f.draw('sphere', a.iris, a.eyeSpacing * side, 0.004, eyeZ, 0.033 * detail, 0.012 + a.eyeHeight * blink, 0.027 * detail)
      if (face) {
        f.draw('box', a.lockShadow, (a.eyeSpacing + 0.002) * side, 0.044, eyeZ + 0.003,
          0.052 * face, a.brow, 0.012, 0, side * (0.041 - a.fringe * 0.17 + mood * 0.165), side * 0.39)
        if (blink > 0.5) f.draw('sphere', wool, a.eyeSpacing * side - 0.003, 0.013, eyeZ + 0.013, 0.011 * face, 0.011, 0.007)
        if (a.age > 56) f.draw('box', a.cheeks, (a.eyeSpacing + 0.009) * side, -0.024, eyeZ - 0.008,
          0.037 * face, 0.006, 0.009, 0, side * 0.12, side * 0.39)
        if (!a.beard) f.draw('box', a.lip, 0.016 * side, -0.08, 0.115, 0.037 * face, 0.012, 0.011, 0,
          side * mood * 0.38, side * 0.34)
      }
    }
    if (!covered && a.fringe > 0.31) {
      f.draw('sphere', locks, -0.055 * a.part, 0.093, 0.079, 0.209 * detail, 0.104, 0.135, 0, 0.245 * a.part)
    }
    f.draw('taper', skin, 0, -0.026, 0.138, a.nose * detail, 0.057, a.nose, 0, Math.PI)
    if (face && !a.beard) f.draw('sphere', skin, 0, -0.115, 0.009, 0.216 * face, 0.086, 0.19)
  }
  switch (hat) {
    case 'wide':
    case 'rice':
      if (hat === 'rice') f.draw('cone', hatDye, 0, 0.191, 0, 0.608, 0.193, 0.608, -0.07)
      else {
        f.draw('cylinder', hatDye, 0, 0.103, 0, 0.569, 0.035, 0.555, -0.07)
        f.draw('taper', hatDye, 0, 0.171, 0, 0.346, 0.158, 0.344, -0.07, Math.PI)
        if (detail) f.draw('cylinder', leather, 0, 0.136, -0.001, 0.34, 0.032 * detail, 0.344, -0.07)
      }
      break
    case 'bonnet':
      f.draw('sphere', hatDye, 0, 0.177, -0.025, 0.405, 0.236, 0.391)
      if (detail) f.draw('cylinder', a.apronColor, 0, 0.099, 0, 0.353, 0.059 * detail, 0.352)
      break
    case 'wrap':
      f.draw('sphere', hatDye, 0, 0.135, -0.013, 0.412, 0.246, 0.427)
      if (detail) f.draw('cylinder', tint(hatDye, 0.82), 0, 0.129, -0.001, 0.404, 0.058 * detail, 0.406, 0, 0.19)
      break
    case 'hood':
    case 'coif':
      f.draw('sphere', hatDye, 0, 0.083, -0.037, 0.411, 0.322, 0.399)
      if (detail) for (let side = -1; side <= 1; side += 2) {
        f.draw('taper', hatDye, 0.151 * side, -0.049, -0.011, 0.091, 0.282 * detail, 0.211, 0, Math.PI + 0.08 * side)
      }
      break
    case 'hardhat':
    case 'cap':
      f.draw('sphere', hatDye, 0, 0.123, -0.01, 0.394, 0.218, 0.394, 0, hat === 'hardhat' ? 0 : 0.18)
      f.draw('cylinder', hatDye, 0, 0.088, a.era >= 6 ? 0.072 : 0, 0.357, 0.033, a.era >= 6 ? 0.386 : 0.363)
      break
    case 'tall':
      f.draw('cylinder', hatDye, 0, 0.112, 0, 0.469, 0.037, 0.476)
      f.draw('cylinder', hatDye, 0, 0.211, 0, 0.315, 0.191, 0.313)
      if (detail) f.draw('cylinder', a.shirt, 0, 0.156, 0, 0.322, 0.046 * detail, 0.322)
      break
    case 'band':
      f.draw('cylinder', a.accent, 0, 0.086, -0.015, 0.38, 0.052, 0.378, 0.08)
      break
  }
}

// Both knees use the same moving hem as their upper clipping plane. A long
// robe swings over the shins instead of exposing legs through its fabric.
class Garment extends Frame {
  hemY = 0
  hemZ = 0
  fit(base: Frame, a: Outfit, hip: number, sway: number, lean: number,
    walk: number, wave: number, crouch: number, mid: number, detail: number) {
    const tunic = a.era < 6
    const length = a.robe ? 0.689 - crouch * 0.81 : tunic ? 0.298 - crouch * 0.46 : 0.194
    const w = (a.robe ? 0.531 : tunic ? 0.465 : 0.411) * a.width
    const d = a.robe ? 0.393 + 0.049 * walk : 0.344
    const pitch = -0.064 * wave - 0.045 * walk - (a.robe ? 0.38 : 1.32) * crouch
    const topY = hip + 0.121 * cos(lean), topZ = 0.121 * sin(lean)
    this.mount(base, sway, topY, topZ, 0, pitch)
    this.hemY = topY - this.cx * length
    this.hemZ = topZ - this.sx * length
    this.draw('taper', tunic || a.robe ? a.shirt : a.tights, 0, -length * 0.5, 0, w, length, d, 0, Math.PI)
    if (tunic && detail) {
      this.draw('cylinder', a.collar, 0, 0.017 - length, 0, w + 0.007, 0.035 * detail, d + 0.007)
      if (a.patterned || (a.antique && a.wrap)) {
        this.draw('cylinder', a.dark, 0, 0.054 - length, 0, w - 0.001, 0.021 * detail, d)
      }
    }
    if (mid && a.apron) {
      this.draw('box', a.apronColor, 0, -length * 0.478, 0.44 * d + 0.009,
        0.229 * a.width * mid, length * 0.915, 0.026, -atan2(0.12 * d, length))
    }
  }
}

function clothing(f: Frame, a: Outfit, detail: number, mid: number, walk: number, wave: number) {
  const { width: b, shirt, era } = a
  const shoulder = (1 - mid) * 0.086
  f.draw('taper', shirt, 0, 0.27 + shoulder * 0.5, 0, 0.44 * b, 0.395 + shoulder, 0.287)
  if (mid) {
    f.draw('sphere', shirt, 0, 0.436, 0, 0.494 * b, 0.144 * mid, 0.291)
    f.draw('cylinder', a.sash, 0, 0.132, 0, 0.389 * b, 0.067 * mid, 0.311)
    f.draw('cylinder', a.skin, 0, 0.546, 0.003, 0.143, 0.174, 0.146)
    if (a.apron && detail) f.draw('box', a.apronColor, 0, 0.265, 0.136, 0.194 * b * detail, 0.23, 0.028, 0.082)
    if (a.cloak) {
      const drape = 0.125 + 0.102 * walk + 0.055 * wave
      f.draw('taper', a.outer, 0, 0.174, -0.153, 0.531 * b * mid, 0.609, 0.138, drape, Math.PI)
      if (detail) f.draw('cylinder', a.collar, 0, 0.174 - 0.273 * cos(drape), -0.153 - 0.273 * sin(drape),
        0.531 * b, 0.029 * detail, 0.143, drape)
    }
    if (a.hat === 'hood' || a.cloak) {
      f.draw('taper', a.hat === 'hood' ? a.hatColor : a.outer, 0, 0.467, -0.018, 0.537 * b * mid, 0.168 * mid, 0.366 * mid, 0, Math.PI)
    } else if (a.antique && a.region === 'nile') {
      f.draw('taper', 0x327f85, 0, 0.46, 0.019, 0.39, 0.128 * mid, 0.291, 0, Math.PI)
      if (detail) f.draw('cylinder', brass, 0, 0.429, 0.024, 0.375, 0.027 * detail, 0.285)
    } else if (era === 5 && a.region === 'europe') {
      f.draw('taper', wool, 0, 0.502, 0.003, 0.333, 0.076 * mid, 0.257)
    } else if (era === 0) {
      f.draw('taper', a.collar, 0, 0.462, 0.003, 0.398 * b, 0.121 * mid, 0.306, 0, Math.PI)
    } else f.draw('cylinder', a.collar, 0, 0.491, 0.002, 0.265, 0.044 * mid, 0.219)
    if (a.satchel) {
      f.draw('box', leather, 0.203 * b, 0.055, 0.079, 0.161 * mid, 0.177, 0.114, 0, 0.119)
      if (detail) {
        f.draw('box', 0x875035, 0.203 * b, 0.089, 0.138, 0.165 * detail, 0.095, 0.02, 0, 0.119)
        f.draw('box', brass, 0.197 * b, 0.066, 0.151, 0.027 * detail, 0.031, 0.01)
      }
    }
    if (!a.formal && !a.vest && (a.satchel || (!a.apron && a.wrap) || era === 0)) {
      f.draw('box', a.satchel ? leather : a.collar, 0.013, 0.303, a.apron ? 0.154 : 0.127,
        (a.satchel ? 0.043 : 0.079) * mid, 0.516, 0.025, 0.051, 0.75)
      if (detail && !a.satchel && a.east) f.draw('box', a.collar, 0.082, 0.405, 0.127, 0.065 * detail, 0.225, 0.029, 0.05, -0.63)
    }
    if (a.vest || a.overalls) {
      const cloth = a.vest ? 0xff9b34 : a.tights
      f.draw('taper', cloth, 0, 0.224, 0, 0.437 * b, 0.269 * mid, 0.292)
      for (let side = -1; side <= 1; side += 2) {
        f.draw('box', cloth, side * 0.119 * b, 0.425, 0, (a.vest ? 0.107 : 0.058) * mid, 0.159, 0.23, 0, -side * 0.164)
      }
      if (a.vest && detail) f.draw('cylinder', 0xe7f5c3, 0, 0.287, 0, 0.427 * b, 0.053 * detail, 0.291)
    }
    if (a.formal) {
      f.draw('cone', wool, 0, 0.38, 0.122, 0.243 * mid, 0.19, 0.076, 0.081, Math.PI)
      f.draw('taper', a.accent, 0, 0.357, 0.153, 0.047 * mid, 0.223, 0.028, 0.075, Math.PI)
      if (detail) f.draw('box', a.accent, 0, 0.468, 0.158, 0.039 * detail, 0.04, 0.03, 0, 0.78)
    }
  }
  if (detail) {
    if (era >= 2 && !a.wrap) f.draw('box', brass, 0, 0.141, 0.157, 0.059 * detail, 0.038, 0.014)
    if (a.cloak) f.draw('sphere', brass, -0.085, 0.462, 0.14, 0.058 * detail, 0.058, 0.03)
    else if (a.era >= 6 && !a.apron && !a.satchel && !a.vest && !a.overalls) {
      for (let i = 0; i < 3; i++) f.draw('sphere', a.collar, 0, 0.415 - 0.092 * i, 0.142 - i * 0.007, 0.022 * detail, 0.021, 0.015)
    }
  }
}

// Analytic two-link leg. A planted foot travels linearly backwards relative to
// the hips, then lifts through a smooth arc for the returning half of the step.
function leg(f: Frame, a: Outfit, cloth: Garment, side: number, hip: number, sway: number, stride: number,
  cycle: number, crouch: number, mid: number, detail: number) {
  const phase = (cycle + (side > 0 ? Math.PI : 0)) % TAU
  const x = 0.104 * side * a.width
  const swing = max(0, -sin(phase))
  const travel = phase < Math.PI ? 1 - 2 * phase / Math.PI : cos(phase)
  const z = stride * 0.299 * travel + 0.022 * side * (1 - stride) + crouch * 0.52
  const pitch = -stride * (0.205 * travel - 0.194 * swing)
  const ankle = 0.078 + stride * (0.135 * swing * swing + 0.013 * abs(travel))
  const dy = ankle - hip
  const d2 = dy * dy + z * z
  const bend = sqrt(max(0, 0.389 * 0.389 / d2 - 0.25)) * mid
  const kneeY = (hip + ankle) * 0.5 + z * bend
  const kneeZ = z * 0.5 - dy * bend
  const topY = cloth.hemY + 0.035
  const topZ = cloth.hemZ
  if (mid) {
    let kx = x + sway * 0.43 + side * crouch * 0.135
    let ky = kneeY, kz = kneeZ
    if (a.robe) {
      kx = x + sway * 0.82
      ky = topY + (z - topZ) * -cloth.pitch
      kz = topZ + min(0.063, max(-0.063, 0.38 * (z - topZ)))
    } else {
      const projected = kneeZ * max(0, hip - topY) / max(0.05, hip - kneeY)
      const tz = min(topZ + 0.047, max(topZ - 0.047, projected))
      f.bone(a.tights, x * 0.93 + sway, topY, tz, kx, ky, kz, 0.156 * a.width)
    }
    f.bone(a.tights, kx, ky, kz, x, ankle, z, 0.132 * a.width)
    if (detail && a.tights !== a.skin && a.era < 7) {
      const boot = min(0.87, 0.149 / max(0.05, ky - ankle))
      f.bone(a.boots, x + boot * (kx - x), ankle + boot * (ky - ankle),
        z + boot * (kz - z), x, ankle, z, 0.137 * detail)
    }
    f.draw('sphere', a.boots, x, ankle - 0.006, z + 0.046 * mid, 0.158 * mid, 0.144 * mid, 0.28 * mid, pitch, 0, 0.08 * side)
    if (detail && a.era >= 2) {
      f.draw('cylinder', 0x38251e, x, ankle - 0.056, z + 0.049, 0.143 * detail, 0.027, 0.237, pitch * 0.6, 0, 0.08 * side)
    }
  } else {
    f.bone(a.tights, x + sway, topY, topZ, x, ankle - 0.049, z, 0.149 * a.width)
  }
}

function arm(f: Frame, a: Outfit, side: number, step: number, mode: Action, cargo: Cargo,
  t: number, effort: number, mid: number, detail: number) {
  const shoulderX = side * 0.213 * a.width
  const shoulderY = 0.428
  let x = 0.259 * side * a.width, y = -0.116 + abs(step) * 0.099, z = 0.061 + 0.296 * step
  if (cargo !== 'none') {
    const book = cargo === 'book' || cargo === 'tablet'
    x = side * (book ? 0.143 : 0.199)
    y = (book ? 0.279 : 0.129) + effort * 0.017
    z = book ? 0.367 : 0.365
  } else if (mode === 'greet') {
    const gesture = smooth((sin(t * 1.67 + side * 1.13) + 0.31) * 0.91)
    const wave = side > 0 ? smooth((cos(t * 0.887) - 0.55) * 2.2) : 0
    x = side * (0.259 + 0.052 * gesture) + wave * (0.13 + 0.088 * sin(t * 5.86))
    y = -0.112 + 0.349 * gesture + wave * (0.531 - 0.186 * gesture)
    z = 0.065 + 0.251 * gesture + wave * (0.155 - 0.187 * gesture)
  } else if (mode === 'gather' || mode === 'work') {
    const swing = side > 0 ? effort : sin(t * 3.64 + 1.4) * 0.73
    x = side * (0.123 + 0.066 * cos(t * 3.64))
    y = mode === 'gather' ? 0.219 - 0.043 * swing : 0.218 + 0.161 * swing
    z = mode === 'gather' ? 0.448 + 0.081 * swing : 0.368 - 0.079 * swing
  } else if (mode === 'eat') {
    x = side * 0.093
    y = side < 0 ? 0.253 : 0.434 + 0.136 * sin(t * 2.74)
    z = 0.284 - 0.077 * sin(t * 2.74)
  } else if (mode === 'rest') {
    x = 0.141 * side; y = 0.111; z = 0.286
  } else if (mode === 'play') {
    x = side * 0.424; y = 0.215 + 0.189 * sin(t * 4.63 + side); z = 0.235 + step * 0.166
  }
  if (!mid) {
    f.bone(a.shirt, shoulderX, shoulderY, 0, x, y, z, 0.143 * a.width)
    return
  }
  const dy = y - shoulderY
  const len = dy * dy + z * z
  const bend = sqrt(max(0, (0.283 * 0.283 - (x - shoulderX) ** 2 * 0.25) / len - 0.25)) * mid
  const ex = (shoulderX + x) * 0.5 + side * (0.034 * mid + 0.104 * min(1, bend))
  const ey = (shoulderY + y) * 0.5 - z * bend
  const ez = z * 0.5 + dy * bend
  const puff = a.era === 5 && a.region === 'europe' && a.age >= 13
  f.bone(a.shirt, shoulderX, shoulderY, 0, ex, ey, ez, (puff ? 0.18 : 0.151) * a.width)
  f.bone(a.short ? a.skin : a.shirt, ex, ey, ez, x, y, z, 0.119 * a.width)
  f.draw('sphere', a.skin, x, y, z, 0.12 * mid, 0.147 * mid, 0.115 * mid)
  if (detail) {
    const sleeve = puff ? 0.227 : 0.162
    f.draw('sphere', a.shirt, shoulderX, shoulderY - (puff ? 0.042 : 0), 0, sleeve * a.width * detail, sleeve, sleeve)
    if (!a.short) {
      f.bone(a.collar, x + 0.323 * (ex - x), y + 0.323 * (ey - y), z + 0.323 * (ez - z),
        x + 0.258 * (ex - x), y + 0.258 * (ey - y), z + 0.258 * (ez - z), 0.114 * a.width * detail)
    }
    if (mode === 'eat' && side > 0) {
      f.draw('sphere', a.era < 2 ? 0xae432c : 0xdca85a, x, y + 0.038, z - 0.019, 0.093 * detail, 0.079, 0.084)
    }
    if (mode === 'work' && side < 0) {
      const job = a.profession
      if (job === 'weaver') {
        f.draw('cylinder', a.accent, x + 0.052, y, z, 0.104 * detail, 0.149, 0.104, 0.269)
      } else if (job === 'builder' || job === 'woodcutter') {
        f.draw('box', 0xb98655, x + 0.089, y, z + 0.023, 0.287 * detail, 0.064, 0.077, 0, effort * 0.21)
      } else if (job !== 'fisher') {
        const color = job === 'baker' ? 0xe0be86 : job === 'healer' ? 0x7d9649 : job === 'miner' ? 0x737478 : 0xb57047
        f.draw('sphere', color, x + 0.054, y, z, 0.137 * detail, 0.112, 0.133)
      }
    }
  }
}

function carried(f: Frame, a: Outfit, cargo: Cargo, motion: number, mid: number, detail: number) {
  const y = 0.139 + motion
  if (cargo === 'book' || cargo === 'tablet') {
    const ancient = a.era < 3
    const tablet = cargo === 'tablet'
    const back = tablet ? 0x23343f : ancient ? 0xb78661 : 0x763b2e
    f.draw('box', back, 0, y + 0.169, 0.381, 0.291, 0.045, 0.206, 0.69)
    if (mid) f.draw('box', tablet ? 0xa4d6d5 : ancient ? 0xd9b98c : wool, 0, y + 0.19, 0.392, 0.267 * mid, 0.024, 0.183, 0.69)
    if (detail && !tablet) f.draw('box', back, 0, y + 0.202, 0.401, 0.011 * detail, 0.011, 0.194, 0.69)
  } else if (cargo === 'crate') {
    f.draw('box', 0x975c32, 0, y, 0.349, 0.384, 0.277, 0.295)
    if (mid) {
      f.draw('box', 0xcd9453, 0, y + 0.084, 0.349, 0.401, 0.051 * mid, 0.31)
      f.draw('box', 0xcd9453, 0, y - 0.084, 0.349, 0.401, 0.051 * mid, 0.31)
    }
  } else if (cargo === 'bundle') {
    f.draw('sphere', a.accent, 0, y + 0.034, 0.338, 0.428, 0.311, 0.346)
    if (mid) f.draw('cylinder', leather, 0, y + 0.034, 0.338, 0.312, 0.041 * mid, 0.346, 0, Math.PI / 2)
  } else if (cargo === 'timber') {
    f.draw('cylinder', 0x744328, 0, y, 0.351, 0.166, 0.626, 0.166, 0, Math.PI / 2)
    if (mid) {
      f.draw('cylinder', 0x996039, 0, y + 0.116, 0.289, 0.126 * mid, 0.528, 0.138, 0, Math.PI / 2)
      f.draw('cylinder', 0x674128, 0, y + 0.11, 0.405, 0.109 * mid, 0.585, 0.114, 0, Math.PI / 2)
    }
    if (detail) for (let side = -1; side <= 1; side += 2) {
      f.draw('cylinder', 0xd9ac6d, 0.314 * side, y, 0.351, 0.135 * detail, 0.006, 0.135, 0, Math.PI / 2)
      f.draw('cylinder', 0xcba672, 0.115 * side, y + 0.057, 0.35, 0.265, 0.027 * detail, 0.235, 0, Math.PI / 2)
    }
  } else if (cargo === 'jug') {
    const clay = a.era < 6 ? 0xad5c39 : 0x9caaa9
    f.draw('sphere', clay, 0, y, 0.351, 0.365, 0.383, 0.315)
    if (mid) f.draw('cylinder', clay, 0, y + 0.177, 0.351, 0.177 * mid, 0.115, 0.166)
    if (detail) f.draw('cylinder', 0x89603a, 0, y + 0.215, 0.351, 0.205 * detail, 0.051, 0.197)
  } else {
    f.draw('taper', 0xb47f45, 0, y - 0.005, 0.343, 0.391, 0.205, 0.326)
    if (mid) {
      f.draw('cylinder', 0x7c4d2c, 0, y + 0.089, 0.343, 0.399, 0.035 * mid, 0.334)
      for (let i = -1; i <= 1; i++) {
        const shade = cargo === 'herbs' ? (i ? 0x54843b : 0x89a74f) :
          cargo === 'fish' ? (i ? 0x648089 : 0xa9bbbe) : cargo === 'ore' ? (i ? 0x807267 : 0x5d5f5a) :
          cargo === 'grain' ? (i ? 0xd9a746 : 0xe7c877) : cargo === 'bread' ? (i ? 0xd9933e : 0xffcb71) :
          (i ? 0xb94b29 : 0x98ac49)
        f.draw(cargo === 'grain' ? 'taper' : 'sphere', shade, 0.105 * i, y + 0.112, 0.342, 0.128 * mid,
          cargo === 'herbs' || cargo === 'grain' ? 0.243 : 0.136,
          cargo === 'bread' || cargo === 'fish' ? 0.265 : 0.161, -0.085, -0.265 * i)
      }
    }
    if (detail) f.draw('cylinder', 0xe3b464, 0, y - 0.014, 0.343, 0.356, 0.021 * detail, 0.296)
  }
}

interface Resident {
  outfit: Outfit
  activity: string
  mode: Action
  x: number
  z: number
  last: number
  cycle: number
  stride: number
  seen: number
}

export function createPeople() {
  const parts = new Parts()
  const base = new Frame(parts), spine = new Frame(parts), head = new Frame(parts)
  const cloth = new Garment(parts)
  const cache = new Map<number, Resident>()
  let frame = 0
  return {
    /** A still pose in head-relative coordinates for the inspector's own rig. */
    bust(p: PersonView, era: number, region: string): Instance[] {
      parts.cursor = 0
      const a = attire(p, era, region)
      const mood = min(1, max(-1, ((p.happiness ?? 65) - 46) / 44 + a.expression))
      spine.set(-0.016, -0.691, 0, 1, 0.53)
      head.mount(spine, 0, 0.691, 0.014, -0.155, 0.012 - mood * 0.037, 1 + 0.215 * clamp(1 - p.age / 14))
      clothing(spine, a, 1, 1, 0, 0)
      for (let side = -1; side <= 1; side += 2) arm(spine, a, side, 0, 'idle', 'none', 0, 0, 1, 1)
      portrait(head, a, 0, false, mood, 1, 1, true)
      return parts.finish()
    },
    update(people: readonly PersonView[], seconds: number, era: number, region: string,
      cameraPosition: readonly [number, number, number], selectedId?: number | null): Instance[] {
      parts.cursor = 0
      frame++
      for (const p of people) {
        let resident = cache.get(p.id)
        const old = resident?.outfit
        if (!resident || !old || old.region !== region || old.sex !== p.sex || old.born !== p.born) {
          const outfit = attire(p, era, region)
          resident = { outfit, activity: p.activity, mode: action(p.activity), x: p.x, z: p.z,
            last: seconds, cycle: abs(((seconds * outfit.speed + outfit.phase) * 5.9) % TAU), stride: clamp(p.speed / 0.78), seen: frame }
          cache.set(p.id, resident)
        } else if (old.era !== era || old.job !== p.job || old.age !== Math.floor(p.age)) {
          resident.outfit = attire(p, era, region)
        }
        if (resident.activity !== p.activity) {
          resident.activity = p.activity
          resident.mode = action(p.activity)
        }
        resident.seen = frame
        const a = resident.outfit
        const size = a.height * (0.344 + 0.656 * Math.pow(clamp(p.age / 17), 0.683)) * (1 - 0.052 * clamp((p.age - 60) / 25))
        const dx = cameraPosition[0] - p.x, dy = cameraPosition[1] - p.y, dz = cameraPosition[2] - p.z
        const distance = p.selected || p.id === selectedId ? 0 : sqrt(dx * dx + dy * dy + dz * dz) / size
        const mid = smooth((129 - distance) / 57)
        const detail = smooth((53 - distance) / 23)
        const face = smooth((25 - distance) / 12)
        const t = seconds * a.speed + a.phase
        const dt = seconds - resident.last
        const tx = p.x - resident.x, tz = p.z - resident.z
        const travelled = sqrt(tx * tx + tz * tz)
        const goal = clamp(p.speed / 0.78)
        if (dt < 0 || dt > 0.62 || travelled > 1.35 * size) {
          // Seeking through history must not interpolate across a lifetime.
          resident.cycle = abs((t * 5.9) % TAU)
          resident.stride = goal
        } else if (dt > 0) {
          const travel = travelled > 0.00001 ? travelled : p.speed * dt
          resident.cycle = (resident.cycle + Math.PI * travel / (0.598 * size * max(0.5, goal))) % TAU
          resident.stride += (goal - resident.stride) * min(1, 13 * dt)
        }
        resident.x = p.x; resident.z = p.z; resident.last = seconds
        const stride = resident.stride
        const phase = resident.cycle
        const step = cos(phase) * stride
        const mode = stride > 0.25 && resident.mode !== 'carry' && resident.mode !== 'play' ? 'idle' :
          era < 2 && resident.mode === 'read' ? 'greet' : resident.mode
        const cargo: Cargo = mode === 'read' ? (era === 7 ? 'tablet' : 'book') :
          mode === 'shop' ? (era < 2 ? 'fruit' : 'bread') : mode === 'carry' ? a.cargo : 'none'
        const effort = sin(t * 3.64)
        const rest = mode === 'rest'
        const tired = clamp((45 - min(p.health ?? 100, p.energy ?? 100)) / 44)
        const mood = min(1, max(-1, ((p.happiness ?? 61) - 51) / 45 + a.expression - 0.23 * tired))
        const crouch = rest ? 0.312 : mode === 'gather' ? 0.305 + 0.079 * effort : 0
        const sway = 0.028 * sin(phase) * stride + 0.007 * cos(1.86 * t)
        const hip = 0.852 - crouch - stride * (0.021 + 0.021 * cos(phase * 2)) + 0.004 * sin(t * 3.17)
        const lean = 0.057 * stride + 0.137 * clamp((p.age - 57) / 28) + tired * 0.126 +
          (mode === 'work' ? 0.147 - 0.115 * effort : mode === 'gather' ? 0.735 + 0.154 * effort :
            rest ? 0.251 : mode === 'read' ? 0.083 : mode === 'carry' ? -0.059 : 0.022 * sin(1.99 * t))
        const turn = step * 0.142 + 0.031 * sin(t * 2.41) + (mode === 'work' ? 0.087 * effort : 0)
        const look = a.glance * (1 - stride * 0.68) * sin(t * 0.97) + 0.053 * sin(t * 3.28) - turn * 0.79
        const tilt = (mode === 'read' ? 0.47 : mode === 'gather' ? 0.891 : mode === 'work' ? 0.328 :
          rest ? 0.409 : mode === 'carry' ? 0.093 : 0.037 * sin(t * 2.103)) - lean * 0.81 + tired * 0.174 - 0.049 * mood
        base.set(p.x, p.y, p.z, size, p.yaw)
        spine.mount(base, sway, hip, 0, turn, lean)
        head.mount(spine, 0, 0.691, 0.014, look, tilt, 1 + 0.215 * clamp(1 - p.age / 14))
        cloth.fit(base, a, hip, sway, lean, stride, step, crouch, mid, detail)
        for (let side = -1; side <= 1; side += 2) {
          leg(base, a, cloth, side, hip, sway, stride, phase, crouch, mid, detail)
          arm(spine, a, side, side * step, mode, cargo, t, effort, mid, detail)
        }
        clothing(spine, a, detail, mid, stride, step)
        portrait(head, a, t, rest, mood, detail, face)
        if (cargo !== 'none') carried(spine, a, cargo, 0.017 * effort, mid, detail)
      }
      if (frame % 64 === 0 && cache.size > people.length) {
        for (const [id, state] of cache) if (frame - state.seen >= 64) cache.delete(id)
      }
      return parts.finish()
    },
    dispose() {
      cache.clear()
      parts.output.length = parts.pool.length = 0
    },
  }
}
