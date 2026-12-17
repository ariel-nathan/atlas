import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {ll} from '../src/jerusalem/period.ts'

const root = new URL('../public/survey/jerusalem/archive/', import.meta.url)
const plate = JSON.parse(readFileSync(new URL('1865.json', root)))
const controls = JSON.parse(readFileSync(new URL('../tools/plate1865.controls.json', import.meta.url)))
const {width, height, west, south, east, north} = plate

test('1865 archival JPEG matches the inspected frame and carries separate credits', () => {
  assert.equal(plate.year, 1865)
  assert.equal(plate.file, '1865.jpg')
  assert.match(plate.title, /Ordnance Survey of Jerusalem/)
  assert.match(plate.source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:1865_/)
  assert.match(plate.attribution, /Wilson.*public domain.*OpenStreetMap contributors.*ODbL/i)
  assert.equal(plate.controlSource, 'https://www.openstreetmap.org/copyright')
  assert.equal(plate.controlSource, controls.credit)
  const jpeg = readFileSync(new URL(plate.file, root))
  const frame = jpeg.indexOf(Buffer.from([0xff, 0xc0, 0, 11, 8])) // baseline, one band
  assert.ok(frame > 0)
  assert.equal(jpeg.readUInt16BE(frame + 5), height)
  assert.equal(jpeg.readUInt16BE(frame + 7), width)
  assert.ok(height <= 4096 && width <= 4096)
  assert.equal(createHash('sha256').update(jpeg).digest('hex'),
    'ac05087c82dd7ca45156e7a78914af221d9c0687f9b38fb81782d6a6d2a84e5c')
})

test('north-up extent places recognizable points from the finished JPEG in survey metres', () => {
  const [x0,z0] = ll(west, north)
  const [x1,z1] = ll(east, south)
  assert.deepEqual([x0,z0,x1,z1].map(Math.round), [-890,-1420,870,1090])
  assert.ok(Math.abs((x1 - x0) / width - (z1 - z0) / height) < .001)
  // Read from the rectified image. Allow for feature width and registration error.
  for (const [object,u,v] of [
    ['way/4709536/', 2121, 2134],   // Dome of the Rock
    ['node/343653197/', 397, 3309], // windmill
    ['way/1022663528/', 1227, 2049], // Holy Sepulchre rotunda
    ['way/391433915/', 919, 2380],  // Jaffa Gate
  ]) {
    const point = controls.points.find(p => p.osm.startsWith(object))
    const [x,z] = ll(...point.lonLat)
    const dx = x0 + (x1 - x0) * u / width - x
    const dz = z0 + (z1 - z0) * v / height - z
    assert.ok(Math.hypot(dx,dz) < 7, point.name)
  }
})

function verifyRegistration(metadata, points, fitCount) {
  const fit = points.filter(p => p.role === 'fit')
  const check = points.filter(p => p.role === 'check')
  assert.equal(fit.length, fitCount)
  assert.equal(check.length, 11)
  assert.equal(fit.length + check.length, points.length)
  assert.equal(new Set(points.map(p => p.pixel.join())).size, points.length)
  assert.equal(new Set(points.map(p => p.lonLat.join())).size, points.length)
  const residual = ({pixel: [u,v], lonLat}) => {
    const actual = ll(...lonLat)
    return metadata.originalPixelToMetres.map(([a,b,c],i) => a*u + b*v + c - actual[i])
  }
  // In least squares the residual is perpendicular to every column of [u,v,1].
  for (const axis of [0,1]) {
    for (const column of [0,1,2]) {
      const dot = fit.reduce((s,p) => s + residual(p)[axis] * (p.pixel[column] ?? 1), 0)
      assert.ok(Math.abs(dot) < .001)
    }
  }
  const errors = check.map(p => Math.hypot(...residual(p)))
  const rms = Math.sqrt(errors.reduce((s,e) => s + e*e, 0) / errors.length)
  assert.equal(metadata.errorMetres, Number(rms.toFixed(2)))
  return {rms, errors}
}

test('city affine solution satisfies the fit controls and reports only held-out radial RMS', () => {
  const {rms,errors} = verifyRegistration(plate, controls.points, 9)
  assert.ok(rms < 4 && Math.max(...errors) < 6)
})

const wide = JSON.parse(readFileSync(new URL('1865-wide.json', root)))
const environs = JSON.parse(readFileSync(new URL('../tools/plate1865-wide.controls.json', import.meta.url)))

test('the independent RGB environs plate credits the public-domain Laor scan', () => {
  assert.equal(wide.year, 1865)
  assert.equal(wide.file, '1865-wide.jpg')
  assert.match(wide.source, /^https:\/\/www\.nli\.org\.il\/en\/maps\/NNL_ALEPH990023682170205171\/NLI$/)
  assert.match(wide.title, /Ordnance Survey of Jerusalem, environs/)
  assert.match(wide.attribution, /Wilson.*public domain.*Laor.*אוסף המפות.*OpenStreetMap contributors.*ODbL/i)
  assert.equal(wide.controlSource, environs.credit)
  assert.equal(environs.sha256, controls.sha256)
  const jpeg = readFileSync(new URL(wide.file, root))
  assert.ok(jpeg.length < 10_000_000)
  const frame = jpeg.indexOf(Buffer.from([0xff, 0xc0, 0, 17, 8])) // baseline, RGB source
  assert.ok(frame > 0)
  assert.equal(jpeg.readUInt16BE(frame + 5), wide.height)
  assert.equal(jpeg.readUInt16BE(frame + 7), wide.width)
  assert.equal(jpeg[frame + 9], 3)
  assert.deepEqual([wide.width,wide.height], [4096,2989])
  assert.equal(createHash('sha256').update(jpeg).digest('hex'),
    '93aec803ae64dd612fa11bc326a2c0116e3f28817ba5c6fa37c8aa2502d4cbfd')
})

test('the environs plate surrounds the city and locates outlying sites on both panels', () => {
  const [x0,z0] = ll(wide.west, wide.north)
  const [x1,z1] = ll(wide.east, wide.south)
  assert.deepEqual([x0,z0,x1,z1].map(Math.round), [-2600,-1650,1580,1400])
  assert.ok(wide.west < west && wide.south < south && wide.east > east && wide.north > north)
  assert.ok(Math.abs((x1 - x0) / wide.width - (z1 - z0) / wide.height) < .001)
  // Read these landmarks at full resolution in the exported colour image.
  for (const [object,u,v] of [
    ['way/287464874/', 1588, 1514], // Mamilla
    ['way/156839219/', 3845, 1410], // Mount of Olives
    ['way/350647203/', 2397, 160],  // Sheikh Jarrah, above the join
    ['node/343653197/', 1911, 2214], // mill
  ]) {
    const p = environs.points.find(p => p.osm.startsWith(object))
    assert.equal(p.role, 'check')
    const [x,z] = ll(...p.lonLat)
    const dx = x0 + (x1 - x0) * u / wide.width - x
    const dz = z0 + (z1 - z0) * v / wide.height - z
    assert.ok(Math.hypot(dx,dz) < 9, p.name)
  }
})

test('the environs fit closes the measured gap before computing held-out radial RMS', () => {
  const {gap} = environs
  for (const [i,[u,a,b]] of gap.entries()) {
    assert.ok(b - a >= 19 && b - a <= 30)
    if (i) assert.ok(u > gap[i-1][0])
  }
  const joined = environs.points.map(p => {
    const [u,v] = p.pixel
    const right = gap.findIndex(([x]) => x >= u)
    assert.ok(right > 0)
    const [l,r] = [gap[right-1],gap[right]]
    const t = (u - l[0]) / (r[0] - l[0])
    const [a,b] = [1,2].map(k => Math.round(l[k] + t * (r[k] - l[k])))
    assert.ok(v < a || v >= b)
    return {...p, pixel: [u, v < a ? v + b - a : v]}
  })
  const {rms,errors} = verifyRegistration(wide, joined, 10)
  assert.ok(rms < 5.1 && Math.max(...errors) < 8)
})
