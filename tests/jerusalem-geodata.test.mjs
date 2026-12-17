import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {features, geographic} from '../tools/jerusalem_map_geojson.mjs'
import {decodePlan, decodeSurvey, loadPlan} from '../src/jerusalem/map.ts'
import {ORIGIN} from '../src/jerusalem/types.ts'

const base = new URL('../public/survey/jerusalem/', import.meta.url)
const metadata = JSON.parse(readFileSync(new URL('map.json', base), 'utf8'))
const binary = readFileSync(new URL('map.bin', base))
const data = binary.buffer.slice(binary.byteOffset, binary.byteOffset + binary.byteLength)
const survey = decodeSurvey(data)
const {plan} = survey
const road = id => {
  const line = plan.roads.find(r => r.id === id)
  assert.ok(line, 'Missing street ' + id)
  return line
}
const distance = ([x, z], [u, v]) => Math.hypot(x-u, z-v)

test('dated sources, licence, digest and complete metro coverage', () => {
  assert.equal(binary.length, metadata.bytes)
  assert.equal(createHash('sha256').update(binary).digest('hex'), metadata.sha256)
  assert.ok(binary.length < 6_000_000)
  assert.deepEqual(metadata.projection.origin, ORIGIN)
  assert.equal(metadata.source.timestamp, '2026-12-15T21:21:14Z')
  assert.match(metadata.attribution, /OpenStreetMap contributors/)
  assert.match(metadata.license, /ODbL/)
  assert.match(metadata.heightSource.credit, /GHS-OBAT/)
  assert.equal(metadata.heightSource.files.length, 2)
  for (const layer of Object.keys(plan)) assert.equal(plan[layer].length, metadata.counts[layer])
  assert.ok(plan.buildings.length > 65000 && plan.roads.length > 31000)
  assert.ok(plan.trees.length > 2000 && plan.areas.length > 3600)
  assert.equal(Object.values(metadata.heightProvenance).reduce((a,b) => a+b), plan.buildings.length)
  assert.ok(metadata.heightProvenance.neighbourhood > 60000)
  const quadrants = [0,0,0,0]
  for (const item of plan.buildings) {
    const [x,z] = item.points[0]
    if (Math.max(Math.abs(x),Math.abs(z)) > 6500) quadrants[(x>0?1:0)+(z>0?2:0)]++
  }
  assert.ok(quadrants.every(n => n > 500))
})

test('all geometry stays in bounds, rings preserve winding and courtyards', () => {
  function check(points, winding = 0) {
    assert.ok(points.length >= (winding ? 3 : 2))
    let area = 0
    for (let i = 0; i < points.length; i++) {
      const [x,z] = points[i], [u,v] = points[(i + 1) % points.length]
      assert.ok(Math.abs(x) <= 8000 && Math.abs(z) <= 8000)
      if (winding || i+1 < points.length) assert.ok(x !== u || z !== v)
      area += x*v - z*u
    }
    if (winding) assert.ok(area * winding > 0)
  }
  let holes = 0
  for (const b of plan.buildings) {
    assert.ok(b.height >= 2 && b.height <= 250)
    check(b.points, 1)
    for (const h of b.holes ?? []) {
      holes++
      check(h, -1)
    }
  }
  assert.equal(holes, metadata.courtyards)
  assert.ok(holes > 60)
  for (const r of plan.roads) {
    assert.ok(r.width >= .8 && r.width <= 24)
    check(r.points)
  }
  for (const a of plan.areas) check(a.points, 1)
  for (const [x,z] of plan.trees) assert.ok(Math.abs(x) <= 8000 && Math.abs(z) <= 8000)
  for (const k of ['park','orchard','forest','garden','plaza']) {
    assert.ok(plan.areas.some(a => a.kind === k))
  }
})

// Independent WGS84 controls calculated with PROJ 9.8.1, cart → topocentric,
// longitude 35.231, latitude 31.777, height 750 m. Negate north for south.
test('Cotton Market retains both endpoints and the shared alley node', () => {
  const way = road(291837739)
  assert.equal(way.kind, 'pedestrian')
  assert.equal(way.points.length, 6)
  assert.ok(distance(way.points[0], [299.64442,-109.19257]) < .036)
  assert.ok(distance(way.points.at(-1), [206.46695,-99.78630]) < .036)
  assert.ok(distance(way.points[3], [253.72822,-107.92712]) < .036)
  assert.deepEqual(way.points[3], road(257612451).points[2])
  const dome = plan.buildings.find(b => b.id === 4709536)
  assert.ok(dome.points.some(p => distance(p, [413.13130,-138.20689]) < .036))
  assert.ok(plan.buildings.some(b => b.id === 1022672085))
})

test('city walls follow the exterior circuit and leave the historic gate passages open', () => {
  const walls = plan.roads.filter(r => r.kind === 'city_wall')
  const length = walls.reduce((sum, w) => sum + w.points.slice(1)
    .reduce((m, p, i) => m + distance(p, w.points[i]), 0), 0)
  assert.ok(length > 4200 && length < 4450)
  assert.ok(Math.abs(length - metadata.wallMetres) < 2)
  assert.equal(new Set(walls.map(w => w.id)).size, 7)
  assert.ok(walls.every(w => w.points.every(([x,z]) => Math.abs(x) < 700 && Math.abs(z) < 800)))
  for (const [a,b,gate] of [
    [1307060695,472110707,[-327.44335,41.22593]],
    [616383626,616186087,[-61.61077,-516.98646]],
  ]) {
    const passage = road(a).points.at(-1)
    assert.deepEqual(passage, road(b).points[0])
    assert.ok(distance(passage, gate) < .036)
    for (const wall of walls) {
      for (let j = 1; j < wall.points.length; j++) {
        const [x,z] = wall.points[j-1], [u,v] = wall.points[j]
        const t = ((gate[0]-x)*(u-x)+(gate[1]-z)*(v-z))/((u-x)**2+(v-z)**2)
        const s = Math.min(1, Math.max(0, t))
        assert.ok(distance(gate, [x+s*(u-x),z+s*(v-z)]) > wall.width/2)
      }
    }
  }
  assert.ok(!plan.buildings.some(b => [616186088,288395731,290671706,1545285986].includes(b.id)))
  assert.ok(metadata.inferredPlazaLinks > 0)
})

test('oneway=-1 reverses the way and implicit roundabouts retain the loop', () => {
  const reversed = road(27295649)
  assert.equal(reversed.oneway, true)
  assert.ok(distance(reversed.points[0], [-763.66526,2560.33395]) < .036)
  assert.ok(distance(reversed.points.at(-1), [-617.74458,2614.17245]) < .036)
  const circle = road(23193070)
  assert.equal(circle.oneway, true)
  assert.deepEqual(circle.points[0], circle.points.at(-1))
  assert.ok(distance(circle.points[0], [-6719.42041,-3433.59884]) < .036)
})

test('decoder refuses truncation, stale headers, trailing bytes and point corruption', () => {
  for (const size of [0, 5, 16, binary.length-1]) assert.throws(() => decodePlan(data.slice(0,size)))
  for (const index of [0, 4, 8, 12, 20, binary.length-1]) {
    const damaged = data.slice()
    new Uint8Array(damaged)[index] ^= 1
    assert.throws(() => decodePlan(damaged), /Jerusalem/)
  }
  const longer = new Uint8Array(data.byteLength+1)
  longer.set(new Uint8Array(data))
  assert.throws(() => decodePlan(longer.buffer))
})

test('runtime loads the local extract and surfaces a failed request', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async path => {
    assert.equal(path, '/survey/jerusalem/map.bin')
    return new Response(binary)
  })
  assert.equal((await loadPlan()).buildings.length, plan.buildings.length)
  fetch.mock.mockImplementation(async () => new Response(null, {status: 404}))
  await assert.rejects(loadPlan(), /404/)
})

test('shared street vertices connect across the metropolitan crop and old markets', () => {
  const parent = new Map()
  function root(key) {
    if (!parent.has(key)) parent.set(key,key)
    while (parent.get(key) !== key) {
      parent.set(key, parent.get(parent.get(key)))
      key = parent.get(key)
    }
    return key
  }
  const node = ([x,z]) => Math.round(x*20)*320001 + Math.round(z*20)
  for (const way of plan.roads) {
    if (way.kind === 'city_wall') continue
    const first = root(node(way.points[0]))
    for (const p of way.points) parent.set(root(node(p)),first)
  }
  const central = root(node(road(291837739).points[0]))
  let count = 0
  for (const key of parent.keys()) if (root(key) === central) count++
  for (const id of [29256018,472110707,616186087,722675053,288395745,1195258205,123231486,291836769]) {
    assert.equal(root(node(road(id).points[0])),central,'Detached street ' + id)
  }
  assert.ok(count > .96 * parent.size)
})

test('GeoJSON preserves geographic axes, estimates, closed rings and inferred links', () => {
  assert.deepEqual(geographic([0,0]), [35.231,31.777])
  assert.deepEqual(geographic([-6719.420405, -3433.598840]), [35.1600457,31.8079425])
  const heightTotals = {}
  let links = 0, count = 0
  for (const {geometry:g, properties:p} of features(survey)) {
    count++
    if (p.inferred) links++
    if (p.layer === 'buildings') heightTotals[p.heightSource] = (heightTotals[p.heightSource] ?? 0)+1
    if (g.type === 'Polygon') {
      for (const ring of g.coordinates) {
        assert.ok(ring.length >= 4)
        assert.deepEqual(ring[0], ring.at(-1))
      }
    }
    if (p.sourceId === 291837739) assert.ok(distance(g.coordinates[0], [35.2341631,31.7779846]) < 5e-7)
  }
  assert.deepEqual(heightTotals, metadata.heightProvenance)
  assert.equal(links, metadata.inferredPlazaLinks)
  assert.equal(count, Object.values(metadata.counts).reduce((a,b) => a+b))
})
