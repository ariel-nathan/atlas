import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MeshBuilder, VERTEX_STRIDE as stride } from '../src/mesh.ts'
import { ll } from '../src/jerusalem/period.ts'
import { formatYear, yearFrom } from '../src/jerusalem/chronology.ts'
import bronze from '../src/jerusalem/periods/bronze.ts'
import { dateIndex, validateIssue } from '../tools/claims.mjs'

const assignment = validateIssue(JSON.parse(readFileSync(
  new URL('../docs/issues/ATLAS-0020.json', import.meta.url), 'utf8')))
const [[w, n], [e, s]] = [ll(assignment.bounds[0][0], assignment.bounds[0][3]),
  ll(assignment.bounds[0][2], assignment.bounds[0][1])]
const within = (x, z) => x >= w && x < e && z > n && z <= s
const sites = bronze.landmarks
const site = id => sites.find(q => q.id === 'bronze-' + id)
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const center = a => ll(a.lon, a.lat)
const build = a => {
  const m = new MeshBuilder()
  a.build(m)
  return m.build()
}
const models = new Map(sites.map(a => [a.id, build(a)]))

function pairs(polygon) {
  return polygon.map((p, i) => [p, polygon[(i + 1) % polygon.length]])
}
function inside([x, z], polygon) {
  let result = false
  for (const [[a, b], [c, d]] of pairs(polygon)) {
    if ((b > z) !== (d > z) && x < a + (z - b) * (c - a) / (d - b)) result = !result
  }
  return result
}
function cross([a, b], [c, d], [x, z]) { return (c - a) * (z - b) - (d - b) * (x - a) }
function crossing([a, b], [c, d]) {
  return cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0
}
function area(polygon) {
  return Math.abs(pairs(polygon).reduce((a, [[x, z], [u, v]]) => a + x * v - z * u, 0)) / 2
}

test('the historical horizon occupies one civil year, without an open-ended claim', () => {
  assert.equal(bronze.id, assignment.owner)
  assert.equal(bronze.issue, assignment.id)
  assert.equal(bronze.style, 'bronze')
  assert.equal(bronze.year, -1700)
  assert.equal(formatYear(bronze.year), '1700 BCE')
  assert.equal(yearFrom(assignment.from), bronze.year)
  assert.equal(yearFrom(assignment.until), bronze.year + 1)
  const covers = d => dateIndex(assignment.from) <= dateIndex(d) && dateIndex(d) < dateIndex(assignment.until)
  assert.deepEqual(['-1701-12-31', '-1700-01-01', '-1700-12-31', '-1699-01-01'].map(covers),
    [false, true, true, false])
  assert.ok(bronze.name.length <= 30)
  assert.equal(bronze.changes.length, 3)
  assert.match(bronze.evidence, /possible gap/i)
  assert.match(site('gihon').note, /repair/)
  assert.match(site('refaim').note, /slightly later/)
})

test('placements are bounded, simple polygons, with no overlapping development', () => {
  const developed = bronze.zones.filter(q => ['dense', 'residential', 'village', 'ruin', 'suburb'].includes(q.use))
  for (const zone of bronze.zones) {
    const edges = pairs(zone.points)
    assert.ok(area(zone.points) > 4, zone.name)
    for (const [a, b] of edges) {
      assert.ok(within(...a) && dist(a, b) > .1, zone.name)
      assert.ok(!edges.some(other => crossing([a, b], other)), zone.name)
    }
  }
  for (const [i, a] of developed.entries()) {
    assert.ok(a.density > 0 && a.density < .85 && a.floors === 1)
    for (const b of developed.slice(i + 1)) {
      const intersects = pairs(a.points).some(u => pairs(b.points).some(v => crossing(u, v)))
      assert.ok(!intersects && !a.points.some(p => inside(p, b.points)) &&
        !b.points.some(p => inside(p, a.points)), a.name + ' and ' + b.name)
    }
  }
  const core = developed.filter(q => q.points.some(([x, z]) => Math.hypot(x, z) < 3000))
  const extent = core.reduce((a, q) => a + area(q.points), 0)
  assert.ok(extent > 12000 && extent < 30000, String(extent))
  assert.ok(core.flatMap(q => q.points).every(([x, z]) => x > 330 && x < 500 && z > 240 && z < 640))
  assert.ok(bronze.routes.every(q => ['lane', 'path'].includes(q.kind)))
  for (const { points, width } of bronze.routes) {
    assert.ok(width > 0 && width <= 2.5 && points.length >= 2)
    assert.ok(points.every((p, i) => within(...p) && (!i || dist(p, points[i - 1]) > .2)))
  }
})

test('the outlet, paired walls and separate Area E shelf register in the same frame', () => {
  const spring = site('gihon'), passage = site('passage'), south = site('area-e')
  const [x, z] = center(spring), [u, v] = center(passage), [a, b] = center(south)
  assert.ok(dist([x, z], [527.87, 416.30]) < .3)
  assert.ok(x - u > 18 && x - u < 20 && z - v > 3 && z - v < 5)
  assert.ok(b - z > 75 && b - z < 85 && a < u)
  assert.equal(spring.footing(0, 0), 0)
  assert.equal(spring.footing(3, 1), 0)
  const descent = bronze.routes.find(q => q.name.startsWith('Descent'))
  const path = bronze.routes.find(q => q.name === 'Lower approach')
  for (const [sign, point] of [[-1, descent.points.at(-1)], [1, path.points[0]]]) {
    const end = [u + sign * 9.7 * Math.cos(.195), v + sign * 9.7 * Math.sin(.195)]
    assert.ok(dist(point, end) < .2)
    assert.ok(Math.abs(passage.footing(end[0] - u, end[1] - v) + sign * .395 * 9.7) < .01)
  }
  const refaim = center(site('refaim'))
  assert.ok(dist([x, z], refaim) > 6500 && dist([x, z], refaim) < 7000)
  assert.ok(bronze.zones.some(q => q.use === 'village' && inside(refaim, q.points)))
})

test('custom masonry, courts and fieldwork are deterministic, bounded and renderable', () => {
  assert.equal(new Set(sites.map(a => a.id)).size, sites.length)
  let total = 0
  for (const a of sites) {
    const { vertices, indices } = models.get(a.id)
    assert.deepEqual(build(a), { vertices, indices })
    const [cx, cz] = center(a)
    const count = vertices.length / stride
    total += count
    assert.ok(count > 5000 && count < 80000 && indices.length % 3 === 0, a.id)
    let minY = Infinity, maxY = -Infinity, stone = 0
    for (let i = 0; i < vertices.length; i += stride) {
      const x = vertices[i], y = vertices[i + 1], z = vertices[i + 2]
      assert.ok(within(cx + x, cz + z) && Math.hypot(x, z) < a.clear + 3, a.id)
      assert.ok(Math.abs(Math.hypot(vertices[i + 3], vertices[i + 4], vertices[i + 5]) - 1) < .00001)
      for (let k = 6; k <= 8; k++) assert.ok(vertices[i + k] >= 0 && vertices[i + k] <= 1)
      if (vertices[i + 9] === 14) stone++
      minY = Math.min(minY, y)
      maxY = Math.max(maxY, y)
    }
    assert.ok(minY < 0 && minY > -6 && maxY > 2 && maxY < 10 && stone > 500, a.id)
    for (let k = 0; k < indices.length; k += 3) {
      const i = indices[k] * stride, j = indices[k + 1] * stride, t = indices[k + 2] * stride
      const x = vertices[j] - vertices[i], y = vertices[j + 1] - vertices[i + 1], z = vertices[j + 2] - vertices[i + 2]
      const u = vertices[t] - vertices[i], v = vertices[t + 1] - vertices[i + 1], d = vertices[t + 2] - vertices[i + 2]
      const oriented = (y*d-z*v) * vertices[i+3] + (z*u-x*d) * vertices[i+4] + (x*v-y*u) * vertices[i+5]
      assert.ok(oriented > .000001, a.id + ' triangle ' + k / 3)
    }
  }
  assert.ok(total < 300000)
})

test('landmark builders preserve a host transform and material', () => {
  for (const site of sites) {
    const m = new MeshBuilder()
    m.material = 7
    m.push(91, 8, -34, .7)
    site.build(m)
    assert.equal(m.material, 7)
    m.box(1, 2, 3, 1, 1, 1, 0xffffaa).pop()
    const expected = new MeshBuilder()
    expected.material = 7
    expected.push(91, 8, -34, .7).box(1, 2, 3, 1, 1, 1, 0xffffaa).pop()
    assert.deepEqual(m.build().vertices.slice(-24 * stride), expected.build().vertices, site.id)
  }
})

test('no tower occludes the spring and no high stone crosses the passage', () => {
  const pool = models.get(site('gihon').id).vertices
  let blue = 0
  for (let i = 0; i < pool.length; i += stride) {
    if (pool[i + 8] > pool[i + 6] + .06 && pool[i + 7] > .35) {
      blue++
      assert.ok(pool[i + 1] > 0 && pool[i + 1] < .2)
    }
    if (pool[i + 9] === 14) assert.ok(pool[i + 1] < 5)
  }
  assert.ok(blue > 100)
  const wall = site('passage'), v = models.get(wall.id).vertices
  const shoulders = [0, 0]
  for (let i = 0; i < v.length; i += stride) {
    const x = v[i], z = v[i + 2], above = v[i + 1] - wall.footing(x, z)
    const across = z * Math.cos(.195) - x * Math.sin(.195)
    if (above > 2) {
      assert.ok(Math.abs(across) > .78)
      shoulders[Number(across > 0)]++
    }
  }
  assert.ok(shoulders.every(count => count > 1000))
})

test('the first Refa’im court exposes both L4020 and the 0.8 m opening of L4017', () => {
  const { vertices: v, indices } = models.get(site('refaim').id)
  // Look down through the mesh to catch later paving or roofs hiding the features.
  function surface(x, z) {
    const c = Math.cos(-.094), s = Math.sin(-.094)
    const p = [c * x + s * z, c * z - s * x]
    let y = -Infinity, red
    for (let k = 0; k < indices.length; k += 3) {
      const i = indices[k] * stride, j = indices[k + 1] * stride, t = indices[k + 2] * stride
      const a = [v[i], v[i + 2]], b = [v[j], v[j + 2]], d = [v[t], v[t + 2]]
      const twice = cross(a, b, d)
      if (twice >= -1e-8) continue
      const u = cross(p, b, d) / twice, w = cross(a, p, d) / twice
      if (u < 0 || w < 0 || u + w > 1) continue
      const h = u * v[i + 1] + w * v[j + 1] + (1 - u - w) * v[t + 1]
      if (h > y) {
        y = h
        red = v[i + 6]
      }
    }
    return { y, red }
  }
  const oven = surface(-4.6, .63)
  assert.ok(oven.y > 1.7 && oven.y < 1.8 && oven.red < .35)
  for (const side of [-1, 1]) {
    const pit = surface(.99 + side * .38, 2.84), yard = surface(.99 + side * .47, 2.84)
    assert.ok(pit.red < .35 && yard.red > .5)
    assert.ok(pit.y > yard.y && pit.y - yard.y < .06)
  }
})
