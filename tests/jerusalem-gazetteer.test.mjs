import {test} from 'node:test'
import assert from 'node:assert/strict'
import {places} from '../src/jerusalem/places.ts'
import {ORIGIN} from '../src/jerusalem/types.ts'

// Geographic controls in the same notation as the records cited in the brief.
// Each row gives minutes and seconds north of 31° and east of 35°.
const controls = {
  'mahane-yehuda': [47, 8, 12, 44],
  'navon-station': [47, 17.5, 12, 8.6],
  'arazim-valley': [48, 10, 10, 22],
  'ein-karem': [46, 0.221, 9, 43.186],
  'gazelle-valley': [45, 34, 11, 42],
  'givat-ram-gardens': [46, 7.43, 12, 0.32],
  'israel-museum': [46, 21, 12, 15],
  'national-library': [46, 38.87702, 12, 11.48501],
  'sacher-park': [46, 50.2, 12, 27.7],
  'jerusalem-theatre': [46, 8.08, 12, 56.32],
  'first-station': [46, 0.8, 13, 28.9],
  'beit-safafa': [44, 37.96, 12, 20.19],
  'sur-baher': [44, 14, 13, 59],
  'al-quds-university': [45, 21, 15, 41],
  'el-hakawati': [47, 19.025, 13, 47.323],
  'scopus-garden': [47, 37, 14, 39],
  'shuafat': [48, 55, 13, 48],
  'beit-hanina': [49, 50, 12, 58],
  'upper-wadi-qelt': [50, 0, 18, 7]
}

test('all stop IDs resolve to their cited December camera targets', () => {
  const byId = new Map(places.map(place => [place.id, place]))
  assert.equal(byId.size, places.length)
  assert.equal(byId.size, Object.keys(controls).length + 1)

  function check(id, lat, lon) {
    const place = byId.get(id)
    assert.ok(place, id)
    assert.equal(place.lat, Number(lat.toFixed(4)), id)
    assert.equal(place.lon, Number(lon.toFixed(4)), id)
  }
  for (const [id, [m, s, eastM, eastS]] of Object.entries(controls)) {
    check(id, 31 + m / 60 + s / 3600, 35 + eastM / 60 + eastS / 3600)
  }
  check('biblical-zoo', (31.744897 + 31.745833) / 2, (35.175214 + 35.176944) / 2)
})

test('each navigation label is distinct in its own script and needs no embedded direction controls', () => {
  for (const [key, script] of Object.entries({
    name: /\p{Script=Latin}/u, he: /\p{Script=Hebrew}/u, ar: /\p{Script=Arabic}/u
  })) {
    const labels = places.map(place => place[key])
    assert.equal(new Set(labels).size, places.length, key)
    for (const label of labels) {
      assert.match(label, script)
      assert.equal(label, label.trim().normalize('NFC'))
      assert.doesNotMatch(label, /[\p{Cc}\p{Cf}\uFFFD]/u)
    }
  }
  for (const {id, note} of places) {
    assert.match(id, /^[a-z]+(?:-[a-z]+)*$/)
    assert.ok(note.length > 0 && note.length <= 120, id)
  }
})

test('all subjects and full camera orbits stay within the 16 km square', () => {
  for (const {id, lat, lon, yaw, range} of places) {
    // Round the local metres per degree up for a conservative extent check.
    const east = (lon - ORIGIN.lon) * 95000
    const south = (ORIGIN.lat - lat) * 111000
    assert.ok(Math.hypot(east, south) > 1100, id)
    assert.ok(range >= 200 && range <= 1300, id)
    assert.ok(yaw === undefined || Math.abs(yaw) <= Math.PI, id)
    assert.ok(Math.max(Math.abs(east), Math.abs(south)) + range < 8000, id)
  }
})
