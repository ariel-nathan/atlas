import type { MeshBuilder, V3 } from '../../../mesh.ts'
import { fieldstone, ledge, limestone, scrub, workshop, type Shop } from './stone.ts'

const leaves = [0x6e7847, 0x758251, 0x556439, 0x657144, 0x87905b]
const grass = [0x99935b, 0xaf9e55, 0xb2a866, 0xd5bc71, 0xc6a963]
const rushes = [0x859059, 0x5a7641, 0x748848, 0xaab270]
const bark = [0x71533c, 0x7f6045, 0x674c36]

/** An asymmetrically branched small tree with light catching the upper growth. */
function tree(s: Shop, x: number, y: number, z: number, height: number) {
  const { m, unit, pick, vary } = s
  const k = height / 4
  s.earth()
  m.push(x, y, z, unit() * 6)
  for (let j = 0; j < 5; j++) {
    const a = j * 1.25
    m.beam([0, .47 * k, 0], [.54 * k * Math.sin(a), -.09, .54 * k * Math.cos(a)],
      .21 * k, pick(bark), .16 * k)
  }
  m.cylinder(.09 * k, .51 * k, 0, .176 * k, .287 * k, 1.54 * k, 7, bark[0], 0, 0, -.15)
  for (let j = 0; j < 6; j++) {
    const a = j * Math.PI / 3 + vary(.35), r = (.53 + unit() * .49) * k
    const u = r * Math.sin(a), v = r * Math.cos(a)
    const p: V3 = [u + .28 * k, (1.72 + unit() * .64) * k, v]
    m.beam([.15 * k, .77 * k, 0], p, k * .186, pick(bark), k * .215)
    for (let i = 0; i < 3; i++) {
      const a1 = a + .98 * (i - 1), l = (.57 + unit() * .46) * k
      const q: V3 = [p[0] + l * Math.sin(a1), p[1] + (.53 + unit() * .64) * k, p[2] + l * Math.cos(a1)]
      m.beam(p, q, k * .102, pick(bark))
      m.sphere(...q, l * 1.22, l * .88, l * 1.19, pick(leaves), 7)
      m.sphere(q[0] + vary(.7) * k, q[1] + l * .45, q[2] + vary(.81) * k,
        l * .92, l * .75, l * .95, pick(leaves.slice(0, 2)), 6)
    }
  }
  m.pop()
}

/** Upright leaf fans. Each blade is visible from either side. */
function tuft(s: Shop, x: number, y: number, z: number, h: number, palette: number[], n = 8) {
  const { m } = s
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, w = .024 + .052 * h, r = h * (.12 + s.unit() * .37)
    const u = Math.sin(a), v = Math.cos(a), shade = s.pick(palette)
    const p: V3 = [x - v * w, y, z + u * w]
    const q: V3 = [x + v * w, y, z - u * w]
    const tip: V3 = [x + u * r, y + h * (.54 + s.unit() * .63), z + v * r]
    m.tri(p, q, tip, shade).tri(q, p, tip, shade)
  }
}

// Both passage and spring have the same downhill vector. The difference between
// anchors is 19.36 m along that axis. Their mesh and grade agree at the joint.
const yaw = -.195
export const descent = .395
function along(east: number, south: number) {
  return east * Math.cos(yaw) - south * Math.sin(yaw)
}
export function passageGround(east: number, south: number) {
  return -descent * along(east, south)
}
export function springGround(east: number, south: number) {
  const distance = -along(east, south)
  if (distance <= 4) return 0
  const t = Math.min(1, (distance - 4) / 5)
  return distance * descent * t * t * (3 - 2 * t)
}

export function passage(m: MeshBuilder) {
  const s = workshop(m, 108)
  m.push(0, 0, 0, yaw)
  const span = 19.4
  // The outer stone faces rise in stages with the rock. The west end of
  // each run is closed. No implied continuation to the top of the ridge.
  for (const sign of [-1, 1]) {
    const width = sign < 0 ? 4.25 : 3.38
    const z = sign * (1.15 + width / 2)
    for (let k = 0; k < 4; k++) {
      const x = (k - 1.5) * span / 4
      const roof = (sign < 0 ? 7.57 : 6.41) - k * (sign < 0 ? 1.07 : 1.22)
      const low = -descent * (x + span / 8) - .69
      const thick = roof - low, rows = Math.round(thick / 1.097)
      const rise = thick / rows
      s.stone()
      m.box(x, (low + roof) / 2 - .136, z, span / 4 - .022, thick, width - .44, 0x8a755f)
      for (let j = 0; j < rows; j++) {
        const y = low + j * rise
        for (const face of [-1, 1]) {
          const band = z + face * (width / 2 - .54 - j * .013)
          s.course(x, y, band, span / 4 + .014, rise + .029, 1.38,
            j % 3 === 0 ? 2 : 3, j % 4 === 0 ? fieldstone : limestone, true)
        }
        if (k === 0 || k === 3) {
          const side = k === 0 ? -1 : 1
          m.push(x + side * (span / 8 - .368), 0, z, Math.PI / 2)
          s.course(0, y, 0, width - 2.26, rise, .99, 2, limestone, true)
          m.pop()
        }
      }
      s.course(x, roof - .33, z, span / 4, .46, width - 2.19, 4, fieldstone, true)
      for (let i = 0; i < 8; i++) {
        s.rock(x + s.vary(4.4), roof - .104, z + s.vary(width - 1.46),
          .43 + s.unit() * .44, .21 + s.unit() * .18, .36 + s.unit() * .35,
          s.pick(fieldstone), s.vary(1), false)
      }
    }
  }
  const n = 40, tread = span / n
  for (let i = 0; i < n; i++) {
    const x = (i + .5) * tread - span / 2
    const y = -x * descent + .264
    m.box(x, y - .292, 0, tread + .041, .56, 2.47, 0x937d61)
    m.push(x, y - .067, 0, Math.PI / 2)
    s.course(0, 0, 0, 2.38, .102, tread, i % 3 ? 2 : 3, limestone)
    m.pop()
  }
  // Limestone ribs at the uphill end and scrub along the outside.
  s.earth()
  for (let i = 0; i < 30; i++) {
    const x = s.vary(span), z = i % 2 ? -6.06 - s.unit() : 5.12 + s.unit()
    if (i % 3) tuft(s, x, -x * descent - .072, z, .43 + s.unit() * .48, leaves)
    else ledge(s, x, -x * descent - .36, z, 1.52, .79, 1.25, s.vary(.77), 1)
  }
  for (const [x, z, h] of [[-7.8, -7, 1.24], [-9.35, 4.88, 1.73], [2.34, 6, .72], [7.78, -6.96, .97]]) {
    ledge(s, x, -x * descent - .33, z, 2.73, h, 1.8, s.vary(.65), 2)
    scrub(s, x - .79, -x * descent + .14, z + 1.16, .91)
  }
  m.pop()
  s.done()
}

/** A dark joint in the limestone feeds an exposed shallow runnel.
 * Deliberately no spring tower, cut pool, long conduit or reservoir. */
export function spring(m: MeshBuilder) {
  const s = workshop(m, 7902)
  s.earth()
  m.push(0, 0, 0, yaw)
  // Split rock ledges, with a gallery of shadow left between them.
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const z = sign * (1.75 + i * 1.43), x = -2.03 - i * .49
      const elevation = 2.96 - i * .44 + s.vary(.38)
      ledge(s, x, -.37, z, 4.36 + s.unit(), 1.21, 2.18, s.vary(.41), 2, fieldstone)
      ledge(s, x - .91, .54, z + .11, 4.36, elevation - .42, 2.78, s.vary(.44), 3)
      if (i === 0 || i === 2) scrub(s, x - .48, elevation - .08, z, .57)
    }
  }
  ledge(s, -2.18, 1.22, -.06, 3.84, 1.01, 2.73, -.1, 2, fieldstone)
  ledge(s, -3.76, 1.86, -.03, 4.51, 1.44, 4.38, .09, 2)
  ledge(s, -5.66, 1.16, .08, 4.07, 2.77, 4.36, -.16, 3)
  m.box(-2.42, .606, 0, 1.32, 1.26, 2.33, 0x403b33)
  // Break the western approach around the north side of the outcrop.
  for (let i = 0; i < 6; i++) {
    const x = -8.11 + s.vary(1.48), z = 1.3 + s.unit() * 4.06
    ledge(s, x, 1.18, z, 2.47, 2.15 + s.unit(), 2.33, s.vary(.35), 2)
  }
  // Uneven water edge. Each section is [east, centre south, half-width].
  const bed = [[-2.24, 0, .69], [-.62, .06, .72], [.27, .16, 1.09],
    [1.31, .25, 1.94], [2.39, .37, 2.31], [3.58, .72, 1.78],
    [4.61, 1, 1.69], [5.44, 1.27, 1.01], [6.89, 1.76, .44],
    [7.57, 2.34, .42], [8.48, 2.45, .23], [9.06, 2.28, .1]]
  const ripple = [0x93b5a1, 0x7eae99, 0xb8ccac]
  function point(i: number, f: number): V3 {
    const [x, z, w] = bed[i]
    return [x, .144 - i * .005, z + f * w]
  }
  for (let i = 1; i < bed.length; i++) {
    const span = bed[i][0] - bed[i - 1][0]
    for (const side of [-1, 1]) {
      const [x, , z] = point(i, side)
      ledge(s, x - span / 3, -.18, z + side * .18, span * 1.49, .41 + s.unit() * .35,
        .49 + s.unit() * .42, s.vary(.44), 1, fieldstone)
      for (let j = 0; j < 4; j++) {
        const px = x + s.vary(.88), pz = z + side * (.59 + s.unit() * .97)
        if (j % 2) tuft(s, px, -.053, pz, .37 + s.unit() * .86, rushes)
        else s.rock(px, -.09, pz, .24 + s.unit() * .42, .18 + s.unit() * .23, .3, s.pick(limestone), s.vary(1))
      }
    }
    const bands = [-1.07, -.72, -.42, .15, .61, 1.08]
    const colors = [0x628879, 0x4e867b, 0x3b756f, 0x498278, 0x67947e]
    for (let k = 0; k < bands.length - 1; k++) {
      const a = bands[k], b = bands[k + 1]
      m.quad(point(i - 1, b), point(i, b), point(i, a), point(i - 1, a), colors[k])
    }
    for (let j = 0; j < 5; j++) {
      const [x, y, z] = point(i, s.vary(1.39)), w = Math.min(.41, bed[i][2] * .34) * s.unit()
      const u = x - s.unit() * span * .48
      m.tri([u - w, y + .016, z], [u, y + .016, z + .047], [u + w * .5, y + .016, z], s.pick(ripple))
    }
  }
  for (let j = 0; j < 48; j++) {
    const x = .29 + s.unit() * 7.64, z = -2.47 - s.unit() * 3.55
    if (j % 3) s.rock(x, -.03, z, .28 + s.unit() * .49, .086 + s.unit() * .08, .37, s.pick(limestone), s.vary(.96), false)
    else tuft(s, x, -.02, z, .24 + s.unit() * .28, grass)
  }
  tree(s, 1.37, 0, 5.72, 3.61)
  for (let j = 0; j < 15; j++) {
    const x = s.vary(2.54) + 1.23, z = 5.1 + s.unit() * 1.32
    tuft(s, x, -.032, z, .49 + s.unit() * .58, rushes)
  }
  m.pop()
  s.done()
}

export function field(m: MeshBuilder) {
  const s = workshop(m, 9587)
  s.earth()
  m.push(0, 0, 0, -.26)
  // Terrain steps are mostly exposed ledges. Only the short downhill lips
  // receive loose retaining stones. Patches turn with the soil pockets.
  for (const [x, z, angle, w, d, y, n] of [
    [-2.25, -5.29, -.07, 12.24, 4.59, 1.32, 34],
    [1.33, -.44, .059, 13.4, 4.34, .78, 32],
    [-.22, 4.42, -.13, 10.7, 4.23, .3, 25]
  ]) {
    m.push(x, 0, z, angle)
    const nSides = 15
    const edge = Array.from({ length: nSides }, (_, i) => {
      const a = i * Math.PI * 2 / nSides
      return [Math.sin(a) * w * (.51 + s.vary(.066)), Math.cos(a) * d * (.514 + s.vary(.14))]
    })
    for (let i = 0; i < nSides; i++) {
      const p = i, q = (i + 1) % nSides
      const a = (r: number, v: number, h: number): V3 => [edge[r][0] * v, h, edge[r][1] * v]
      m.tri([0, y, 0], a(p, 1, y), a(q, 1, y), 0x9e7856)
      m.quad(a(p, 1.11, -.53), a(q, 1.11, -.53), a(q, 1, y), a(p, 1, y), 0x87694d)
      const [u, v] = edge[p], dx = edge[q][0] - u, dz = edge[q][1] - v
      const length = Math.hypot(dx, dz), angle = Math.atan2(-dz, dx)
      const left = v + dz / 2
      if (left > -.56 || y > 1) {
        ledge(s, u + dx / 2, -.37, left, length * 1.33, y + .44 + s.vary(.17),
          .97, angle, y > 1 ? 2 : 1, fieldstone)
        if (left > 1 && i % 3) {
          for (const k of [.25, .75]) s.rock(u + k * dx, y - .16, v + k * dz,
            length * .52, .281 + s.unit() * .18, .53, s.pick(limestone), angle + s.vary(.25))
        }
      }
    }
    for (let i = 0; i < n; i++) {
      const a = i * 2.399, r = Math.sqrt((i + .5) / n)
      const u = r * Math.sin(a) * w * .419, v = r * Math.cos(a) * d * .33
      const h = (.65 + s.unit() * .32) * (y < 1 ? 1 : .61)
      for (let j = 0; j < 6; j++) {
        const p = u + s.vary(.88), q = v + s.vary(.51)
        tuft(s, p, y - .025, q, h * (.71 + s.unit() * .27), y < 1 ? grass : leaves, 6)
        if (y < 1 && j % 3 === 0) {
          const tilt = -.22 + s.vary(.37)
          m.push(p, y, q, 0, 0, tilt)
          m.box(0, h * .39, 0, .024, h * .78, .024, 0x9b883e)
            .cylinder(0, h * .86, 0, .014, .04, h * .19, 4, 0xd4af57)
          m.pop()
        }
      }
    }
    m.pop()
  }
  for (let i = 0; i < 20; i++) {
    const x = (i % 2 ? 1 : -1) * (7.49 + s.unit() * 2.91)
    const z = s.vary(12.69)
    ledge(s, x, -.41, z, 1.29 + s.unit(), .68 + s.unit() * .91, 1.78, s.vary(2.3), 2)
    tuft(s, x * .9, -.02, z + .66, .69, leaves)
  }
  for (const [x, z] of [[-6.2, 5.8], [5.88, 5.34], [-6.63, .2], [5.71, -5]]) {
    scrub(s, x, 0, z, 1.1)
  }
  tree(s, 8.35, .31, -5.78, 4.64)
  m.pop()
  s.done()
}
