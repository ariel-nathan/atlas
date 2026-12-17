import type { MeshBuilder, V3 } from '../../../mesh.ts'

export const limestone = [0xbba889, 0xc8b695, 0xb6a187, 0xa89377, 0xc2af90, 0xcab798, 0xb3a18a]
export const fieldstone = [0x9a8267, 0xa38c6d, 0xab9376, 0x96836e, 0xb19b7a, 0xb6a487]
export const timber = 0x705036
export const reed = 0xb8925d
export const dark = 0x453627

/** Stable imperfections in hand-laid courses. Each site restarts its own sequence. */
export function workshop(mesh: MeshBuilder, seed: number) {
  const initial = mesh.material
  function unit() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  function vary(span: number) { return (unit() - .5) * span }
  function pick(palette = limestone) { return palette[Math.floor(unit() * palette.length)] }
  function stone() { mesh.material = 14 }
  function earth() { mesh.material = 0 }
  function done() { mesh.material = initial }

  /** A rough boulder with clipped corners, a broken shoulder and an uneven crown.
   * Lower faces are embedded in bedding, saving triangles on buried surfaces. */
  function rock(x: number, base: number, z: number, w: number, h: number, d: number,
    color: number, yaw = 0, shoulder = true) {
    const old = mesh.material
    stone()
    mesh.push(x, base, z, yaw)
    const a = w / 2, b = d / 2, cut = Math.min(a, b) * (.17 + unit() * .3)
    const k = shoulder ? .74 + unit() * .12 : 1
    const ring = [
      [-a + cut, b], [a - cut * .78, b], [a, b - cut], [a, -b + cut * .68],
      [a - cut, -b], [-a + cut * .73, -b], [-a, -b + cut], [-a, b - cut * 1.1]
    ]
    const foot: V3[] = [], mid: V3[] = [], top: V3[] = []
    for (const [u, v] of ring) {
      foot.push([u * (1 + vary(.06)), 0, v * (1 + vary(.06))])
      mid.push([u, h * (k + vary(.07)), v])
      top.push([u * (.82 + unit() * .05), h * (1 + vary(.075)), v * (.815 + unit() * .05)])
    }
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) & 7
      mesh.quad(foot[i], foot[j], mid[j], mid[i], color)
      if (shoulder) mesh.quad(mid[i], mid[j], top[j], top[i], color)
    }
    const cap = shoulder ? top : mid
    for (let i = 2; i < cap.length; i++) mesh.tri(cap[0], cap[i - 1], cap[i], color)
    mesh.pop()
    mesh.material = old
  }

  /** One stretcher course, from left to right in the current frame. */
  function course(x: number, y: number, z: number, span: number, h: number, depth: number,
    count: number, palette = fieldstone, rough = false) {
    let west = x - span / 2
    const mean = span / count
    for (let i = 1; i <= count; i++) {
      const east = x - span / 2 + mean * i + (i === count ? 0 : vary(mean * .44))
      rock((east + west) / 2, y, z + vary(.05), east - west + .009,
        h * (1 + vary(.12)), depth + vary(.05), pick(palette), vary(.055), rough)
      west = east
    }
  }

  /** Mud-bonded rubble. Return to the caller's material after each run. */
  function curb(x: number, y: number, z: number, span: number, h: number, depth: number,
    rows: number, yaw = 0) {
    const old = mesh.material
    mesh.push(x, y, z, yaw)
    stone()
    mesh.box(0, h * .45 - .08, 0, span - .06, h * .92 + .16, depth * .85, 0x897257)
    for (let i = 0; i < rows; i++) {
      course(0, i * h / rows - .025, 0, span, h / rows + .04, depth,
        Math.max(2, Math.round(span / .69) - (i % 2)))
    }
    mesh.pop()
    mesh.material = old
  }
  return { m: mesh, unit, vary, pick, stone, earth, done, rock, course, curb }
}

export type Shop = ReturnType<typeof workshop>

/** Staggered limestone beds with irregular contours, distinct from laid stone.
 * Give each weathered lip its own rake and leave shadow in the bedding joints. */
export function ledge(s: Shop, x: number, y: number, z: number, w: number, h: number,
  d: number, angle: number, beds: number, palette = limestone) {
  const { m, unit, vary, pick } = s
  const saved = m.material
  m.push(x, y, z, angle)
  s.stone()
  const n = 9
  const points = Array.from({ length: n }, (_, i) => {
    const a = Math.PI * 2 * (i + vary(.32)) / n
    const u = Math.sin(a), v = Math.cos(a)
    return [Math.sign(u) * Math.abs(u) ** .69 * w * (.45 + unit() * .14),
      Math.sign(v) * Math.abs(v) ** .69 * d * (.45 + unit() * .14)]
  })
  const rise = h / beds, skewX = vary(.17), skewZ = vary(.2)
  for (let k = 0; k < beds; k++) {
    const body = pick(palette), inset = 1 - k * .085
    const f = k * rise, offset = vary(.16) * w
    function edge(scale: number, elevation: number, seam: number): V3[] {
      return points.map(([a, b]) => [
        offset + a * (inset * scale + vary(.11)),
        f + rise * (elevation + vary(seam) + a * skewX / w + b * skewZ / d),
        b * (inset * scale + vary(.12))
      ])
    }
    const lower = edge(.94, -.31, .08), upper = edge(1, .72, .12)
    const rim = edge(.77, 1, .14)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      m.quad(lower[i], lower[j], upper[j], upper[i], body)
        .quad(upper[i], upper[j], rim[j], rim[i], body)
        .tri([offset, f + rise * 1.05, 0], rim[i], rim[j], body)
        .tri([offset, f - rise * .29, 0], lower[j], lower[i], body)
    }
  }
  m.pop()
  m.material = saved
}

/** Low clumps in the gaps between limestone fragments. */
export function scrub(s: Shop, x: number, y: number, z: number, radius: number) {
  const { m, vary, unit } = s
  const saved = m.material
  s.earth()
  for (let i = 0; i < 7; i++) {
    const u = x + vary(radius * 1.3), v = z + vary(radius * 1.3)
    const size = (.32 + unit() * .4) * radius
    m.sphere(u, y + size * .34, v, size, size * .95, size * .86,
      s.pick([0x6d7544, 0x858955, 0x697045, 0x817c48, 0x9f995b]), 5)
  }
  m.material = saved
}

/** Natural edge of a plot or platform, wound from southwest towards southeast.
 * One low centre fan avoids a rectangular silhouette at the edge of a court. */
export function bench(s: Shop, x: number, z: number, w: number, d: number, top: number,
  base: number, face: number, soil: number) {
  const { m, vary } = s
  const a = w / 2, b = d / 2
  const edge = [[-a + .7, b], [a * .25, b + .12], [a - .45, b], [a, b - .9],
    [a, -b + .56], [a - .78, -b], [-a + .42, -b], [-a, -b + .9], [-a, b - .7]]
  const crown: V3[] = edge.map(([u, v]) => [x + u, top, z + v])
  const foot: V3[] = edge.map(([u, v]) => [x + u * 1.05, base, z + v * 1.05])
  for (let i = 0; i < edge.length; i++) {
    const j = (i + 1) % edge.length
    s.stone()
    m.quad(foot[i], foot[j], crown[j], crown[i], face)
    s.earth()
    m.tri([x, top, z], crown[i], crown[j], soil)
  }
  for (let i = 0; i < Math.round(w * d / 3); i++) {
    const u = x + vary(w - 1.7), v = z + vary(d - 1.7), r = .025 + s.unit() * .09
    m.tri([u - r, top + .01, v], [u, top + .016, v + r * .5],
      [u + r, top + .008, v - r], s.pick(fieldstone))
  }
}
