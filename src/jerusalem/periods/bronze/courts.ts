import type { MeshBuilder } from '../../../mesh.ts'
import { bench, dark, fieldstone, ledge, limestone, reed, scrub, timber, workshop, type Shop } from './stone.ts'

const clay = [0xb98563, 0xb97c54, 0xaa6c49, 0x994f36, 0xb8784a]
const plaster = [0xc8aa81, 0xd0b58e, 0xc9a67e, 0xb69370, 0xd7bd96]

/** Handmade jar with a narrow neck, a rolled lip and a pair of handles. */
function jar(s: Shop, x: number, z: number, h: number) {
  const { m } = s
  const body = s.pick(clay)
  m.push(x, 0, z, s.vary(2))
  m.cylinder(0, h * .24, 0, h * .304, h * .12, h * .48, 9, body)
    .cylinder(0, h * .59, 0, h * .29, h * .304, h * .22, 9, body)
    .cylinder(0, h * .79, 0, h * .11, h * .29, h * .18, 9, body)
    .cylinder(0, h * .91, 0, h * .115, h * .11, h * .06, 9, body)
    .cylinder(0, h * .97, 0, h * .14, h * .15, h * .06, 9, body)
    .cylinder(0, h, 0, h * .09, h * .09, h * .008, 9, dark)
  for (const sign of [-1, 1]) {
    const p = h * sign
    m.beam([p * .15, h * .83, 0], [p * .34, h * .81, 0], h * .048, body)
      .beam([p * .34, h * .81, 0], [p * .3, h * .59, 0], h * .048, body)
  }
  m.pop()
}

function ladder(s: Shop, x: number, z: number, height: number, yaw = 0) {
  const { m } = s
  m.push(x, 0, z, yaw, -.23)
  for (const a of [-.26, .26]) m.cylinder(a, height * .52, 0, .046, .052, height * 1.06, 6, timber)
  for (let y = .24; y < height; y += .305) {
    m.cylinder(0, y, -.038, .035, .039, .68, 6, 0x8e6a47, 0, 0, Math.PI / 2)
  }
  m.pop()
}

/** A compact broad room. The doorway is an actual opening through the wall.
 * Roof logs span the shorter dimension above an inner coat of dark earth. */
function room(s: Shop, x: number, z: number, w: number, d: number, h: number,
  yaw = 0, door = 0, rockWalls = false) {
  const { m } = s
  const a = w / 2, b = d / 2, thickness = .47, face = s.pick(plaster)
  const left = a + door - .475, right = a - door - .475
  m.push(x, 0, z, yaw)
  s.earth()
  m.box(0, .003, 0, w - .25, .029, d - .25, 0x8e7352)
  function wall(cx: number, cz: number, len: number, angle: number) {
    m.push(cx, 0, cz, angle)
    s.stone()
    m.box(0, .15, 0, len, .52, thickness, 0x937c60)
    s.course(0, -.025, 0, len, .43, thickness + .095, Math.ceil(len / .68))
    if (rockWalls) {
      m.box(0, (h + .36) / 2, 0, len, h - .36, thickness * .94, 0x806950)
      const rows = Math.floor(h / .38)
      const rise = (h - .37) / rows
      for (let i = 0; i < rows; i++) {
        s.course(0, .38 + i * rise, 0, len, rise + .01, thickness + .025,
          Math.max(1, Math.ceil(len / .77) - i % 2), i % 3 === 0 ? limestone : fieldstone)
      }
    } else {
      s.earth()
      m.box(0, h * .5 + .19, 0, len, h - .38, thickness, face)
      // Small breaks in the lime-coloured skin reveal darker earth brick.
      if (len > 1.5) {
        const p = s.vary(len - 1.3)
        for (let i = 0; i < 3; i++) {
          const n = 3 - i
          for (let j = 0; j < n; j++) {
            m.box(p + (j - (n - 1) / 2) * .345, .47 + i * .124, thickness / 2,
              .332, .113, .037, i % 2 ? 0xb68f66 : 0xbda17d)
          }
        }
      }
    }
    s.earth()
    m.pop()
  }
  wall(-a + left / 2, b - thickness / 2, left, 0)
  wall(a - right / 2, b - thickness / 2, right, 0)
  wall(0, -b + thickness / 2, w, Math.PI)
  wall(-a + thickness / 2, 0, d - thickness * 2, -Math.PI / 2)
  wall(a - thickness / 2, 0, d - thickness * 2, Math.PI / 2)

  m.box(door, (h + 1.77) / 2, b - thickness / 2, .95, h - 1.77, thickness, face)
    .box(door, 1.79, b - .213, 1.34, .19, .51, timber)
    .box(door, .055, b - .04, 1.12, .11, .78, 0xac9677)
    .box(door, .88, b - .86, 1.32, 1.76, .08, dark)
  for (const sign of [-1, 1]) {
    m.box(door + sign * .454, .884, b - .3, .065, 1.68, .11, 0x76563e)
  }
  // A timber leaf left ajar, with two cross rails and pegged joints.
  m.push(door - .44, .11, b - .31, 1.05)
  for (let j = 0; j < 5; j++) {
    m.box(.088 + .173 * j, .766, 0, .168, 1.51, .061, j % 2 ? 0x866143 : timber)
  }
  for (const y of [.25, 1.21]) {
    m.box(.425, y, .046, .84, .113, .05, 0x654930)
    for (const p of [.112, .75]) m.cylinder(p, y, .075, .022, .022, .024, 6, dark, 0, Math.PI / 2)
  }
  m.pop()
  const ventX = door < 0 ? (a + door + .44) / 2 : (-a + door - .44) / 2
  if (w > 3.4) {
    m.box(ventX, h - .64, b + .003, .61, .34, .029, 0x594630)
      .box(ventX, h - .438, b + .016, .84, .098, .12, 0x89694b)
      .box(ventX, h - .83, b + .046, .71, .076, .2, 0xbda37e)
    for (const p of [-.17, .036, .20]) m.box(ventX + p, h - .64, b + .028, .036, .34, .04, timber)
  }

  const n = Math.max(4, Math.floor(w / .61))
  m.box(0, h + .03, 0, w + .09, .09, d + .12, dark)
  for (let i = 0; i < n; i++) {
    const p = (i + .5) * w / n - a, end = d + .41 + s.vary(.18)
    m.cylinder(p, h + .062, 0, .087, .104, end, 7, timber, 0, Math.PI / 2)
      .cylinder(p, h + .062, end / 2, .057, .057, .018, 7, 0xa2774d, 0, Math.PI / 2)
  }
  m.box(0, h + .178, 0, w + .28, .073, d + .32, reed)
    .box(0, h + .286, 0, w + .21, .163, d + .22, 0xaf8c65)
    .box(0, h + .37, 0, w + .13, .073, d + .14, s.pick(plaster))
  // Low protective lip with a break and a stone spout on the courtyard side.
  for (const sign of [-1, 1]) {
    m.box(sign * (a - .09), h + .52, 0, .238, .253, d + .07, face)
  }
  m.box(0, h + .52, -b + .1, w - .38, .253, .218, face)
    .box(-a + .49, h + .52, b - .1, .58, .253, .215, face)
    .box(.44, h + .52, b - .1, w - 1.28, .253, .215, face)
    .box(-a + .924, h + .41, b + .155, .29, .085, .68, 0xb8a383)
  m.pop()
}

function shade(s: Shop, x: number, z: number, w: number, d: number, yaw = 0) {
  const { m } = s
  m.push(x, 0, z, yaw)
  for (const p of [-w / 2 + .15, w / 2 - .15]) {
    for (const q of [-d / 2 + .15, d / 2 - .15]) {
      m.cylinder(p, .11, q, .16, .21, .22, 7, 0xab9173)
        .cylinder(p, 1.22, q, .074, .091, 2.12, 7, timber)
        .cylinder(p, 2.167, q, .092, .092, .115, 7, reed)
    }
    m.cylinder(p, 2.28, 0, .074, .08, d + .16, 7, timber, 0, Math.PI / 2)
  }
  for (let i = 0; i < 4; i++) {
    m.cylinder(0, 2.38, d * (i / 3 - .5) * .9, .055, .066, w + .32, 6, timber, 0, 0, Math.PI / 2)
  }
  const n = Math.ceil(w / .096)
  for (let i = 0; i < n; i++) {
    if (i === 3 || i === n - 6) continue
    m.box((i + .5) * w / n - w / 2, 2.437 + s.vary(.021), s.vary(.14),
      w / n * .87, .058, d + s.vary(.24), i % 3 ? reed : 0xc7a569, s.vary(.018))
  }
  for (const p of [-.37, .32]) m.box(0, 2.475, d * p, w, .025, .032, timber)
  m.pop()
}

function oven(s: Shop, x: number, z: number) {
  const { m } = s
  m.cylinder(x, .041, z, .67, .72, .08, 12, 0x91705a)
    .cylinder(x, .29, z, .478, .533, .447, 12, 0xa26047)
    .cylinder(x, .585, z, .338, .478, .15, 12, 0xb57751)
    .cylinder(x, .664, z, .332, .341, .037, 12, 0xc58660)
    .cylinder(x, .681, z, .272, .27, .014, 12, dark)
}

/** Three separate yards. Each has a direct entrance from the stepped lane. */
export function ridge(m: MeshBuilder) {
  const s = workshop(m, 22)
  s.earth()
  m.push(0, 0, 0, -.178)
  bench(s, -5.47, -.51, 8.55, 15.13, 1.21, -.85, 0x92795c, 0xb49973)
  bench(s, 5.65, -4.2, 9.26, 9.45, .73, -.92, 0x9a8060, 0xb99c76)
  bench(s, 5.71, 5.33, 9.26, 9.3, .17, -.83, 0x987959, 0xbca179)

  // Narrow, stepped approach between the three floor levels.
  for (let i = 0; i < 14; i++) {
    const z = 6.67 - i * 1.04, y = .135 + i * .081
    m.box(0, y * .5 - .12, z, 2.42, y + .24, 1.077, 0x9a8062)
    s.course(0, y - .054, z, 2.36, .093, 1.04, 3, limestone)
  }
  for (let i = 0; i < 6; i++) {
    const z = -7.61 - i * .38, y = 1.013 - i * .169
    m.box(0, y * .5 - .12, z, 2.41, y + .2, .39, 0x92775b)
    s.course(0, y - .026, z, 2.37, .065, .38, 3, limestone)
  }
  for (const [x, z, w, y] of [[-5.44, 6.95, 7.56, 1.21], [5.66, .45, 8.53, .73]]) {
    s.curb(x, -.15, z, w, y + .14, .48, Math.round(y / .38))
  }
  s.curb(-1.34, -.08, -.53, 13.99, 1.29, .46, 3, Math.PI / 2)
  s.curb(-9.74, -.11, -.53, 13.93, 1.31, .52, 3, Math.PI / 2)
  s.curb(-5.48, -.12, -8.07, 7.75, 1.32, .48, 3)
  s.curb(1.12, -.08, -4.21, 8.53, .81, .46, 2, Math.PI / 2)
  s.curb(5.63, -.09, -8.84, 8.36, .83, .43, 2)
  s.curb(10.26, -.09, -4.25, 8.49, .83, .43, 2, Math.PI / 2)
  for (const [x, z] of [[-9.4, 7.52], [-10.2, -5.42], [7.16, 10.38], [9.93, -9.07], [1.83, -9.49]]) {
    scrub(s, x, 0, z, .75)
    ledge(s, x + .43, -.2, z + .29, 1.6, .62, 1.06, .42, 1)
  }
  m.push(0, 1.21, 0)
  room(s, -5.57, -5.69, 7.67, 3.9, 3.05, 0, .78)
  room(s, -7.68, -.48, 6.36, 3.53, 2.49, Math.PI / 2, -.53)
  room(s, -6.65, 4.79, 5.64, 3.7, 2.63, Math.PI, .4)
  s.curb(-1.62, 0, -1.78, 3.8, 1.2, .46, 3, Math.PI / 2)
  s.curb(-1.62, 0, 4.25, 4.69, 1.35, .46, 3, Math.PI / 2)
  s.curb(-2.62, 0, 6.4, 2.37, 1.23, .48, 3)
  // Three short treads bridge the rise from the central lane to this yard.
  for (let i = 0; i < 3; i++) {
    m.box(-.41 - i * .3, -.768 + i * .155, .99, .328, .64, 1.54, 0xa69173)
  }
  shade(s, -4.4, -2.21, 2.85, 2.76)
  ladder(s, -5.12, 1.44, 3.96, -Math.PI / 2)
  jar(s, -2.54, -3.26, .78)
  jar(s, -2.43, -2.68, .635)
  jar(s, -5.46, -1.77, .69)
  oven(s, -2.64, 3.37)
  m.pop()

  m.push(0, .73, 0)
  room(s, 5.71, -6.46, 8.46, 4.17, 2.96, 0, -.65)
  room(s, 8.12, -1.89, 4.78, 3.65, 2.55, -Math.PI / 2, .29)
  s.curb(3.9, 0, .01, 5.14, 1.08, .43, 3)
  s.curb(1.55, 0, -3.41, 1.84, 1.31, .49, 3, Math.PI / 2)
  s.curb(1.55, 0, -.78, 1.45, 1.03, .49, 3, Math.PI / 2)
  jar(s, 5.29, -3.99, .75)
  jar(s, 5.83, -3.88, .59)
  ladder(s, 2.42, -3.4, 3.92)
  m.pop()

  m.push(0, .17, 0)
  room(s, 8.11, 5.3, 8.43, 3.79, 2.73, -Math.PI / 2)
  room(s, 3.88, 2.73, 4.5, 3.31, 2.47)
  s.curb(1.55, 0, 5.09, 1.47, .96, .44, 2, Math.PI / 2)
  s.curb(1.55, 0, 8.31, 2.41, .97, .44, 2, Math.PI / 2)
  s.curb(3.85, 0, 9.52, 5.03, 1.16, .46, 3)
  shade(s, 4.57, 8.02, 2.83, 2.46)
  jar(s, 5.74, 8.65, .68)
  jar(s, 5.63, 8.07, .755)
  m.pop().pop()
  s.done()
}

export function areaE(m: MeshBuilder) {
  const s = workshop(m, 285)
  s.earth()
  m.push(0, 0, 0, -.113)
  bench(s, -5.07, -.24, 8.64, 25.6, 1.98, -.8, 0x907659, 0xb49570)
  // A buried fill supports a heavier outer face. No continuation beyond the
  // approximately thirty metres exposed in Area E is asserted here.
  m.push(0, 0, 0, Math.PI / 2)
  for (let k = 0; k < 5; k++) {
    const center = k * 6 - 12
    const height = [2.36, 2.73, 2.88, 2.7, 2.49][k]
    const width = [2.08, 2.32, 2.38, 2.27, 2.12][k]
    s.stone()
    m.box(center, height / 2 - .56, 0, 6.01, height + .82, width - .39, 0x866e56)
    for (let i = 0; i < 5; i++) {
      const h = (height + .77) / 5, y = h * i - .77
      s.course(center, y, width / 2 - .369 - i * .025, 6, h + .035, 1.02,
        [5, 4, 4, 5, 6][i], i % 3 ? limestone : fieldstone, true)
      if (i >= 3 || k === 0 || k === 4) {
        s.course(center, y, -.62, 6, h + .035, 1.02, 8, fieldstone)
      }
    }
    s.course(center, height - .11, -.04, 5.91, .19, .56, 11, limestone)
  }
  m.pop()
  m.push(0, 1.98, 0)
  room(s, -5.26, -9.7, 7.21, 4.04, 2.8, 0, .32)
  room(s, -7.3, -.84, 5.44, 3.29, 2.55, Math.PI / 2)
  s.curb(-7.41, 0, 11.8, 3.62, .68, .43, 2)
  s.curb(-2.47, 0, 11.8, 2.12, .68, .43, 2)
  s.curb(-9.08, 0, 7.77, 8.05, .83, .47, 2, Math.PI / 2)
  s.curb(-7.19, 0, 3.87, 3.91, .59, .45, 2)
  shade(s, -7.21, 9.15, 2.71, 3.9, -.065)
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4
    s.rock(-3.84 + Math.sin(angle) * .55, -.03, 6.79 + Math.cos(angle) * .55,
      .44, .24 + s.vary(.078), .25, s.pick(fieldstone), angle)
  }
  m.cylinder(-3.84, .024, 6.79, .46, .46, .053, 12, 0x67554a)
    .cylinder(-3.8, .054, 6.8, .32, .32, .018, 10, 0x9d8f79)
  jar(s, -5.33, 4.5, .726)
  jar(s, -5.93, 4.52, .573)
  jar(s, -2.12, -6.98, .773)
  ladder(s, -6.43, -6.69, 3.88)
  m.pop()
  // Stone steps into the open south end of the yard.
  for (let j = 0; j < 9; j++) {
    const h = 1.95 - j * .164
    m.box(-4.52, h / 2 - .09, 12.67 + j * .42, 2.08, h + .16, .47, s.pick(limestone))
    s.course(-4.52, h - .038, 12.67 + j * .42, 2.07, .071, .42, 2, limestone)
  }
  for (const sign of [-1, 1]) {
    s.curb(-5.14, .02, -.24 + sign * 12.83, 7.93, 1.93, .54, 4)
    m.push(0, 0, sign * 14.92)
    for (let i = 0; i < 5; i++) s.course(0, -.67 + i * .59, 0, 2.12, .61, .52, 2, fieldstone)
    m.pop()
  }
  for (let i = 0; i < 8; i++) {
    const z = s.vary(28.3), y = -.4 - s.unit() * .83
    ledge(s, 2.39, y - .51, z, 2.56, 1.06, 2.05, .35, 2)
    scrub(s, 2.91, -.62, z + .84, .66)
  }
  m.pop()
  s.done()
}

/** Area 800, early Stratum II courtyard. The two bases and the broad paving
 * that sealed it in the next phase deliberately do not appear here. */
export function refaim(m: MeshBuilder) {
  const s = workshop(m, 4020)
  s.earth()
  m.push(0, 0, 0, -.094)
  // This site lands in a much coarser terrain ring. Seat a court partly
  // into the uphill bank and carry its south edge on a battered stone face.
  bench(s, 0, 0, 15.34, 12.46, 1.06, -2.18, 0x987c60, 0xb29874)
  for (let i = 0; i < 6; i++) {
    s.course(0, -1.99 + .505 * i, 6.47 - .068 * i, 13.95, .535, .79,
      13 + (i % 3), i % 3 ? fieldstone : limestone)
  }
  for (const sign of [-1, 1]) {
    // Stop the cheeks of the terrace as they meet the rising bank.
    m.push(sign * 7.64, 0, 2.81, Math.PI / 2)
    for (let i = 0; i < 6; i++) {
      const span = 1.24 + i * 1.63
      s.course(-3.07 + span / 2, -1.99 + .505 * i, 0, span, .533,
        .62, i * 2 + 2, fieldstone)
    }
    m.pop()
  }
  for (let i = 0; i < 18; i++) {
    const y = 1.079 - .219 * i, z = 6.59 + .331 * i
    s.stone()
    m.box(-2.247, y - 1.45, z, 1.57, 2.88, .37, 0x998165)
    s.course(-2.247, y - .09, z, 1.63, .111, .35, i % 3 ? 2 : 3, limestone)
  }
  for (const [x, z] of [[-7, 6.08], [-5.8, 7.46], [.22, 7.5], [6.6, 6.88], [7.8, 4.11]]) {
    const h = -.223 * z - .046 * x
    ledge(s, x, h - .36, z, 2.08, 1.16, 1.5, s.vary(.47), 2)
    scrub(s, x + .43, h - .06, z + .83, .9)
  }
  s.earth()
  m.push(0, 1.06, 0)
  room(s, -3.39, -3.49, 7.41, 4.42, 2.62, 0, -.72, true)
  room(s, 3.86, -3.74, 6.93, 3.92, 2.92, 0, .81, true)
  room(s, 5.32, 1.98, 7.3, 3.79, 2.55, -Math.PI / 2, .48, true)
  s.curb(-6.91, 0, 2.16, 6.86, 1.08, .54, 3, Math.PI / 2)
  s.curb(-5.09, 0, 5.44, 4.11, 1.05, .55, 3)
  s.curb(.94, 0, 5.44, 4.84, .91, .55, 3)
  // Oven L4020 and the lip of L4017, 0.8 m across. No claim to their use.
  oven(s, -4.63, .6)
  m.cylinder(.99, .014, 2.82, .426, .44, .033, 12, 0x876147)
    .cylinder(.99, .035, 2.82, .4, .4, .013, 12, dark)
  for (let i = 0; i < 6; i++) {
    s.rock(-1.3 + i * .21, -.006, -.74 + s.vary(.03), .2, .05, .15, s.pick(limestone), s.vary(.18), false)
  }
  s.rock(-.44, -.03, -.28, .66, .21, .41, 0x857565)
  s.rock(-.42, .172, -.24, .29, .134, .15, 0x655b50, -.38)
  ladder(s, 1.36, -.88, 3.95)
  jar(s, -6.35, 3.995, .78)
  jar(s, -6.26, 4.67, .61)
  jar(s, 2.94, 4.62, .69)
  jar(s, 2.67, 3.94, .791)
  m.pop().pop()
  s.done()
}
