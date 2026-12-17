import assert from 'node:assert/strict'
import { test } from 'node:test'
import { decodeVisit, encodeVisit } from '../src/jerusalem/bookmarks.ts'

const ground = Object.freeze({ x: -8000, z: 8000, range: 2, yaw: 0, pitch: 0.02, time: 0, person: null })
const first = 'j1_-8000_8000_2_0_0.02_0_n_'

test('version 1 fixes the field order, local origin of time and ground to orbit limits', () => {
  assert.equal(encodeVisit(ground), first)
  assert.deepEqual(decodeVisit(first, 0), ground)
  const december = (Date.parse('2027-01-01T00:00:00+02:00') - Date.parse('2026-11-30T22:00:00Z')) / 1000
  const orbit = { x: 8000, z: -8000, range: 28_000_000, yaw: -9 * Math.PI, pitch: 1.566,
    time: december - 2 ** -31, person: 0 }
  assert.deepEqual(decodeVisit(encodeVisit(orbit), 1), orbit)
  assert.throws(() => encodeVisit({ ...orbit, time: december }), RangeError)
})

test('exact numbers survive a URL fragment and repeated restores', () => {
  for (const visit of [
    { x: -53.12345678901234, z: 409.8, range: 100 / 3, yaw: Math.PI, pitch: 1 / 3, time: 86400.01, person: 49 },
    { ...ground, x: -0, z: -Number.MIN_VALUE, yaw: Number.MAX_VALUE, time: Number.MIN_VALUE },
  ]) {
    const value = encodeVisit(visit)
    assert.match(value, /^[a-z0-9._-]+$/)
    const url = new URL(`https://atlas.invalid/#visit=${value}&other=1`)
    const decoded = decodeVisit(new URLSearchParams(url.hash.slice(1)).get('visit'), 50)
    assert.deepEqual(decoded, visit)
    assert.equal(encodeVisit(decoded), value)
  }
})

test('a missing selection differs from resident zero and stale selections fail', () => {
  const selected = encodeVisit({ ...ground, person: 0 })
  assert.equal(decodeVisit(selected, 0), undefined)
  assert.equal(decodeVisit(selected, 1).person, 0)
  assert.equal(decodeVisit(first, 1).person, null)
  const last = encodeVisit({ ...ground, person: 42 })
  assert.equal(decodeVisit(last, 42), undefined)
  assert.equal(decodeVisit(last, 43).person, 42)
  for (const count of [-1, 0.5, NaN, Infinity, 2 ** 53, '43', null, undefined]) {
    assert.equal(decodeVisit(last, count), undefined)
    assert.equal(decodeVisit(first, count), undefined)
  }
})

test('bounds and finite numbers are enforced in both directions', () => {
  const bad = {
    x: [-8000.01, 8000.01], z: [-8000.01, 8000.01], range: [1.999, 28000001],
    yaw: [], pitch: [0.01999, 1.5661], time: [-0.001, 2678400], person: [-1, 0.5, 2 ** 53],
  }
  for (const [i, key] of Object.keys(bad).entries()) {
    for (const invalid of [...bad[key], Infinity, -Infinity, NaN, undefined]) {
      assert.throws(() => encodeVisit({ ...ground, [key]: invalid }), RangeError)
      const fields = first.split('_')
      fields[i + 1] = String(invalid)
      assert.equal(decodeVisit(fields.join('_'), 10), undefined)
    }
    assert.throws(() => encodeVisit({ ...ground, [key]: '2' }), RangeError)
  }
})

test('partial, oversized, unsupported and noncanonical fragment values fail cleanly', () => {
  const value = encodeVisit({ ...ground, person: 123 })
  for (let end = 0; end < value.length; end++) {
    assert.equal(decodeVisit(value.slice(0, end), 124), undefined)
  }
  for (const s of [null, undefined, 42, {}, 'j1_' + '_'.repeat(100_000), '#visit=' + first,
    first.replace('j1', 'j2'), first + 'extra', first + '_', first + '\n',
    ...['', ' ', '0x2', '02', '+2', '2.0', '2e0', '2m', '2&x=4', '1e-999', '1e999']
      .map(field => first.replace('_2_', `_${field}_`)),
    first.replace('_0_', '__'), first.replace('_n_', '__')]) {
    assert.equal(decodeVisit(s, 1), undefined)
  }
})
