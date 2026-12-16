import { type Plot, type Rng, tone } from './geometry.ts'

type Roof = 'gable' | 'hip' | 'eave' | 'flat' | 'thatch' | 'round' | 'felt'

interface Palette {
  plaster: number[]
  roof: number[]
  stone: number
  beam: number
  shutters: number[]
  style: Roof
}

const palettes: Record<string, Palette> = {
  europe: {
    plaster: [0xefe0ba, 0xe7d4b1, 0xdebd8d, 0xf4dfbd, 0xf4e7cb, 0xd5b99e],
    roof: [0xac5134, 0xb85e41, 0xc7764d, 0x954931, 0xbd693d, 0x575f69, 0x665e56, 0xb48b53],
    stone: 0xa39783, beam: 0x614534, shutters: [0x466257, 0x7f4430, 0x566878, 0x816043], style: 'gable'
  },
  mediterranean: {
    plaster: [0xf5e3bd, 0xe7c498, 0xf6ebe0, 0xe5bf90, 0xe2a580],
    roof: [0xc7653e, 0xbf5a35, 0xd88455, 0xa7482a],
    stone: 0xc9b398, beam: 0x674532, shutters: [0x2d7489, 0x475d52, 0x3b556b], style: 'hip'
  },
  nile: {
    plaster: [0xefcf99, 0xe3af74, 0xf1ce9d, 0xc89c6e],
    roof: [0xcaa27b, 0xdfb579, 0xd5b598],
    stone: 0xd5b58a, beam: 0x734b31, shutters: [0x18626b, 0xad6236, 0x6c4838], style: 'flat'
  },
  mesopotamia: {
    plaster: [0xe4bf8c, 0xce9f65, 0xd0ac80, 0xe2be8c],
    roof: [0xb57d54, 0xa76640, 0xc89559],
    stone: 0xb39679, beam: 0x623f26, shutters: [0x1f6d82, 0xae5834, 0x40686f], style: 'flat'
  },
  westAfrica: {
    plaster: [0xc77550, 0xb56840, 0xe0a976, 0xd08558],
    roof: [0xb9884a, 0x946339, 0xc39859, 0x9e7644],
    stone: 0x9d6340, beam: 0x653d2d, shutters: [0x674428, 0x3e5365, 0xad4624], style: 'round'
  },
  eastAfrica: {
    plaster: [0xb9825f, 0xe0b288, 0xb46e48, 0xca8255],
    roof: [0xb78c5f, 0x85673b, 0xbd8953, 0xbf8a4d],
    stone: 0x9b8260, beam: 0x624130, shutters: [0x303f48, 0x703722, 0x8e632f], style: 'round'
  },
  andes: {
    plaster: [0xcbaf8b, 0xb59f83, 0xceb89d, 0xc49172],
    roof: [0xb78848, 0xc89d5f, 0x9a703b],
    stone: 0x94887c, beam: 0x714d38, shutters: [0x953123, 0x735741, 0x3c665e], style: 'thatch'
  },
  mesoamerica: {
    plaster: [0xe9d1b2, 0xe5bb99, 0xe8c799, 0xd98463],
    roof: [0xb68c5f, 0xa47745, 0xba934e],
    stone: 0xb7a28b, beam: 0x634632, shutters: [0x347872, 0xb04731, 0x745730], style: 'thatch'
  },
  northAmerica: {
    plaster: [0xb8855c, 0xb56840, 0xddb786, 0xab7b54],
    roof: [0x90603f, 0x957348, 0x8e6e51],
    stone: 0x99836d, beam: 0x693d28, shutters: [0x925535, 0x7d4a2a, 0xa34126], style: 'thatch'
  },
  china: {
    plaster: [0xeee0c1, 0xe5ceae, 0xf2e5cd, 0xc5936d],
    roof: [0x404951, 0x535b64, 0x585957, 0x46605f],
    stone: 0xa39a8e, beam: 0x783e2d, shutters: [0x965138, 0x594a41, 0x366261], style: 'eave'
  },
  japan: {
    plaster: [0xf5e8d4, 0xece1cc, 0xe5ceaa, 0xd4b68f],
    roof: [0x3b4857, 0x575755, 0x4d585d, 0x68706e],
    stone: 0x958f80, beam: 0x553b2e, shutters: [0x734f37, 0x463a32, 0x79462f], style: 'eave'
  },
  india: {
    plaster: [0xe8b483, 0xf4d4a6, 0xe3ad95, 0xd2c1a1],
    roof: [0xbd6234, 0xaf5738, 0xc1804a],
    stone: 0xbc9872, beam: 0x6e3e24, shutters: [0x44756a, 0x944734, 0x626879], style: 'hip'
  },
  oceania: {
    plaster: [0xd7b479, 0xc6a576, 0xd8a36a],
    roof: [0x946538, 0xb5814c, 0xc09852, 0xb08a4a],
    stone: 0x978975, beam: 0x715139, shutters: [0xb5552c, 0x735741, 0x3c665e], style: 'thatch'
  },
  steppe: {
    plaster: [0xece1c8, 0xe6d5bb, 0xddcbb5],
    roof: [0xe2c9b0, 0xd9c2ab, 0xeee7db],
    stone: 0xa09889, beam: 0x784729, shutters: [0x953123, 0x28666a, 0x4a5562], style: 'felt'
  }
}

export interface Style {
  region: string
  era: number
  form: Roof
  wall: number
  stone: number
  wood: number
  shutter: number
  roof: number
  accent: number
  framed: boolean
}

export function styleOf(p: Plot, era: number, region: string, rand: Rng): Style {
  const swatch = palettes[region] ?? palettes.europe
  let form = swatch.style, wall = rand.pick(swatch.plaster), roof = rand.pick(swatch.roof)
  const civic = p.kind === 'hall' || p.kind === 'temple' || p.kind === 'school'
  if (era === 0) {
    form = 'felt'
    roof = rand.pick([0xac8059, 0xc59767, 0x94603d, 0xb2a086])
  } else if (era === 1 || (era === 2 && (region === 'europe' || region === 'northAmerica'))) {
    if (form !== 'flat' && form !== 'felt') {
      form = form === 'round' || rand.next() < .48 ? 'round' : 'thatch'
      roof = rand.pick([0xc0924b, 0xbd9158, 0xa47341, 0xc39d66, 0x906a4c])
    }
  } else if (era === 3 && region === 'europe') {
    form = 'hip'
    roof = rand.pick(palettes.mediterranean.roof)
  } else if (era === 4 && region === 'europe' && !civic && (p.kind === 'farm' || rand.next() < .2)) {
    form = 'thatch'
    roof = rand.pick([0xbd9458, 0xa78152, 0xc49a56, 0x9f7845])
  } else if (era === 6) {
    if (form === 'round' || form === 'felt' || form === 'thatch') form = 'gable'
    if (region === 'europe' || region === 'northAmerica' || p.kind === 'workshop') {
      wall = rand.pick([0xa65e40, 0xb97a59, 0x9e573a, 0xc78e67, 0xb36847])
      roof = rand.pick([0x535c62, 0x5e5f5e, 0x725a51])
    }
  } else if (era >= 7) {
    const flatChance = form === 'felt' || form === 'round' ? .68 : .46
    if (p.kind !== 'temple' && (p.kind !== 'home' || rand.next() < flatChance)) {
      form = 'flat'
      roof = rand.pick([0x858681, 0x929c9f, 0xb5b5ae, 0x626c74])
      wall = rand.pick([0xe9e7dd, 0xcfc8bb, 0xc7b096, 0xb7b7b2, 0xe6dbc9])
    } else if (form === 'thatch' || form === 'round' || form === 'felt') {
      form = 'hip'
      roof = rand.pick([0x8c503b,0x5a6064,0xb05f40])
    }
  }
  const framed = region === 'europe' && era >= 4 && era <= 5 && (era === 4 || rand.next() < .5)
  return {
    region, era, form, wall, roof, framed,
    wood: tone(swatch.beam, rand.range(.94, 1.08)),
    stone: tone(swatch.stone, rand.range(.95, 1.06)),
    shutter: rand.pick(swatch.shutters),
    accent: ['china', 'japan'].includes(region) ? 0xb03924 : rand.pick([0x9d3426, 0x34766f, 0x476578, 0xbe7823])
  }
}
