import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {earthPosition} from '../src/earth/geodesy.ts'
import {cross, dot, latlon, norm, sub} from '../src/math.ts'
import {decodeElevation, loadElevation} from '../src/jerusalem/elevation.ts'
import {ORIGIN} from '../src/jerusalem/types.ts'

const asset = file => readFileSync(new URL('../public/survey/jerusalem/' + file, import.meta.url))
const raw = asset('dem.bin')
const bytes = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)
const ground = decodeElevation(bytes)

// Project known WGS84 points forwards, independently of the importer's
// inverse projection and the sampler's vertical line intersection.
const origin = earthPosition(ORIGIN.lat, ORIGIN.lon, ORIGIN.height)
const up = latlon(ORIGIN.lat, ORIGIN.lon)
const east = norm(cross([0,1,0], up)), south = cross(east, up)
function elevation(lat, lon) {
  const delta = sub(earthPosition(lat,lon), origin)
  return ground(dot(east,delta), dot(south,delta)) - dot(up,delta)
}

function close(actual, expected, tolerance) {
  assert.ok(Math.abs(actual-expected) <= tolerance, `${actual} outside ${expected} ± ${tolerance} m`)
}

test('the baked survey matches its source manifest', () => {
  const manifest = JSON.parse(asset('dem.json'))
  assert.equal(manifest['dem.bin'].bytes, raw.byteLength)
  assert.equal(manifest['dem.bin'].sha256, createHash('sha256').update(raw).digest('hex'))
  assert.equal(Object.keys(manifest.sourceSHA256).filter(file => file.endsWith('.tif')).length, 49)
})

test('the loader serves the local grid and reports bad responses', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async path => {
    assert.equal(path, '/survey/jerusalem/dem.bin')
    return new Response(bytes)
  })
  const loaded = await loadElevation()
  assert.equal(loaded(12.4,-9), ground(12.4,-9))
  fetch.mock.mockImplementation(async () => new Response(null, {status:404}))
  await assert.rejects(loadElevation(), /HTTP 404/)
})

test('wrong versions, origins and truncated grids fail before sampling', () => {
  for (const length of [0, bytes.byteLength-2]) {
    assert.throws(() => decodeElevation(bytes.slice(0,length)), /Invalid Jerusalem/)
  }
  const changed = bytes.slice(0)
  const header = new Uint8Array(changed,0,16)
  for (const i of [0,4,8,12]) {
    header[i] ^= 1
    assert.throws(() => decodeElevation(changed), /Invalid Jerusalem/)
    header[i] ^= 1
  }
})

test('the Old City overlooks the Kidron, with the Mount of Olives rising beyond', () => {
  // Kimhi (2009), sections 1 and 3. Near town, curvature is below 0.2 m.
  const old = ground(0,0), kidron = ground(735,0), olives = ground(1300,-200)
  close(old + ORIGIN.height, 755, 25)
  close(kidron + ORIGIN.height, 680, 15)
  close(olives + ORIGIN.height, 800, 20)
  assert.ok(old-kidron > 55 && olives-kidron > 100)
  assert.ok(ground(0,930) < old-65)
})

test('urban filtering suppresses isolated peaks and interpolation adds no new ones', () => {
  for (let z=-1470; z<=1470; z+=30) {
    for (let x=-1470; x<=1470; x+=30) {
      const h = ground(x,z), e = ground(x+30,z), s = ground(x,z+30)
      const adjacent = (ground(x-30,z) + ground(x,z-30) + e + s)/4
      assert.ok(h - adjacent < 2.6)
      const se = ground(x+30,z+30)
      const value = ground(x+12,z+20)
      assert.ok(value >= Math.min(h,e,s,se)-.001 && value <= Math.max(h,e,s,se)+.001)
    }
  }
})

test('published station heights constrain registration from hills to coastal plain', () => {
  // IMS 2021, station rows 6771, 7020, 7011, 7151, 2523. Allow for
  // instrument siting and the difference between a point and a grid cell.
  for (const [lat,lon,h] of [
    [31.7806,35.2217,810], [31.7704,35.1973,770], [31.7878,35.1258,710],
    [31.7248,34.9762,355], [32.0073,34.8138,31]
  ]) close(elevation(lat,lon), h, 20)
})

test('orthometric water levels remain distinct from the ellipsoid drop', () => {
  close(elevation(31.65,35.5), -427, 5) // Dead Sea at survey epoch
  close(elevation(32.8,35.58), -214, 5) // Lake Kinneret
  close(elevation(33,32.5), 0, 1e-6) // Mediterranean
  // Past all four margins, the reference surface continues curving.
  for (const [lat,lon] of [[31,39], [28,32], [35,37], [32,31]]) {
    close(elevation(lat,lon), 0, 1e-6)
  }
})

test('samples are continuous across all fades, endpoints and survey corners', () => {
  for (const radius of [30,10_000,11_940,50_000,61_200,300_000,320_000]) {
    for (const sign of [-1,1]) {
      for (const other of [-radius,-.97*radius,0,.5*radius,radius]) {
        const r = sign * radius, epsilon = .0001
        close(ground(r-epsilon,other), ground(r+epsilon,other), .001)
        close(ground(other,r-epsilon), ground(other,r+epsilon), .001)
      }
    }
  }
  for (let x=-320_000; x<=320_000; x+=5000) {
    for (let z=-320_000; z<=320_000; z+=5000) assert.ok(Number.isFinite(ground(x,z)))
  }
})
