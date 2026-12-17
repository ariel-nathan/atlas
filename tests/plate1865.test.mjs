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

test('affine solution satisfies the fit controls and reports only held-out radial RMS', () => {
  const {points} = controls
  const fit = points.filter(p => p.role === 'fit')
  const check = points.filter(p => p.role === 'check')
  assert.equal(fit.length, 9)
  assert.equal(check.length, 11)
  assert.equal(new Set(points.map(p => p.pixel.join())).size, points.length)
  assert.equal(new Set(points.map(p => p.lonLat.join())).size, points.length)
  const residual = ({pixel: [u,v], lonLat}) => {
    const actual = ll(...lonLat)
    return plate.originalPixelToMetres.map(([a,b,c],i) => a*u + b*v + c - actual[i])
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
  assert.equal(plate.errorMetres, Number(rms.toFixed(2)))
  assert.ok(rms < 4 && Math.max(...errors) < 6)
})
