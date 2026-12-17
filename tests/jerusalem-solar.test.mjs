import test from 'node:test'
import assert from 'node:assert/strict'
import {sunlight} from '../src/jerusalem/solar.ts'

const day = 86_400
const degrees = 180 / Math.PI
const azimuth = ([east, , south]) => (degrees * Math.atan2(east, -south) + 360) % 360
const clock = (text) => text.split(':').reduce((total, field) => 60 * total + Number(field), 0)
const near = (value, target, tolerance) => assert.ok(
  Math.abs(value - target) <= tolerance, `${value} differs from ${target} by more than ${tolerance}`
)

// Selected Time and Date Jerusalem almanac values. Day 0 is Nov 30 and 32 is Jan 1.
// See docs/research/core-solar.md for the dated URLs and timing conventions.
test('December and neighboring local days agree with published Jerusalem solar times and angles', () => {
  for (const [date, rise, set, length, east, west, dawn, dusk, transit, height] of [
    [ 0, '06:20', '16:35', '10:14:51', 115, 245, '05:53', '17:01', '11:27', 36.6],
    [ 1, '06:21', '16:34', '10:13:56', 115, 245, '05:54', '17:01', '11:28', 36.4],
    [15, '06:31', '16:36', '10:05:25', 117, 243, '06:04', '17:03', '11:34', 35.0],
    [21, '06:34', '16:39', '10:04:27', 117, 243, '06:07', '17:06', '11:37', 34.8],
    [31, '06:38', '16:45', '10:06:34', 117, 243, '06:11', '17:12', '11:42', 35.2],
    [32, '06:39', '16:46', '10:07:02', 117, 243, '06:12', '17:12', '11:42', 35.2],
  ]) {
    const at = seconds => sunlight((date - 1) * day + seconds)
    const {sunrise, sunset} = at(0)
    near(sunrise * 3600, clock(rise) * 60, 60)
    near(sunset * 3600, clock(set) * 60, 60)
    near((sunset - sunrise) * 3600, clock(length), 5)
    near(azimuth(at(sunrise * 3600).sun), east, 0.75)
    near(azimuth(at(sunset * 3600).sun), west, 0.75)
    near(at(clock(dawn) * 60).altitude, -6, 0.22)
    near(at(clock(dusk) * 60).altitude, -6, 0.22)
    const noon = at(clock(transit) * 60)
    near(azimuth(noon.sun), 180, 0.3)
    near(noon.altitude, height, 0.1)
  }
})

test('Hebcal Jerusalem solstice times and seasonal extrema', () => {
  const days = Array.from({length: 31}, (_, i) => sunlight(i * day))
  near(days[20].sunrise * 60, clock('06:35'), 1)
  near(days[20].sunset * 60, clock('16:39'), 1)
  near(sunlight(20 * day + clock('06:08') * 60).altitude, -6, 0.22)
  const sets = days.map(d => d.sunset)
  const lengths = days.map(d => d.sunset - d.sunrise)
  assert.equal(sets.indexOf(Math.min(...sets)) + 1, 3)
  assert.ok([21, 22].includes(lengths.indexOf(Math.min(...lengths)) + 1))
  assert.ok(days.every((d, i) => !i || d.sunrise > days[i - 1].sunrise))
})

test('both daily events cross the standard horizon with continuous twilight in the right direction', () => {
  for (let d = 0; d < 31; d++) {
    const {sunrise, sunset} = sunlight(d * day)
    for (const [hour, sign] of [[sunrise, 1], [sunset, -1]]) {
      const t = d * day + hour * 3600
      near(sunlight(t).altitude, -50 / 60, 1e-6)
      const weights = [-40, -15, 0, 15, 40].map(m => sunlight(t + sign * m * 60).daylight)
      assert.equal(weights[0], 0)
      assert.equal(weights[4], 1)
      assert.ok(weights.every((w, i) => !i || w > weights[i - 1]))
    }
  }
})

test('the unit vector follows fractional seconds through midnight while events change on the civil date', () => {
  for (let d = 0; d <= 31; d++) {
    const start = d * day
    const midnight = sunlight(start)
    const previous = sunlight(start - 0.125)
    assert.notEqual(previous.sunrise, midnight.sunrise)
    const step = Math.hypot(...previous.sun.map((v, i) => v - midnight.sun[i]))
    assert.ok(step > 8e-6 && step < 9e-6)
    assert.equal(midnight.daylight, 0)
    for (let t = 0; t < day; t += 300) {
      const {sun, altitude, daylight, sunrise, sunset} = sunlight(start + t)
      near(Math.hypot(...sun), 1, 1e-12)
      near(Math.sin(altitude / degrees), sun[1], 1e-12)
      assert.ok(daylight >= 0 && daylight <= 1)
      assert.equal(sunrise, midnight.sunrise)
      assert.equal(sunset, midnight.sunset)
    }
    assert.deepEqual(sunlight(start), midnight)
  }
})

test('a nonfinite civil clock cannot supply lighting', () => {
  for (const t of [NaN, Infinity, -Infinity]) assert.throws(() => sunlight(t), RangeError)
})
