import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { decodePlan } from '../src/jerusalem/map.ts'
import { controls, ground } from '../tools/jerusalem-alignment.mjs'

const dir = new URL('../public/survey/jerusalem/archive/', import.meta.url)
const read = path => readFileSync(new URL(path, dir))
const sheet = JSON.parse(read('1980.json'))
const {fit, check} = JSON.parse(readFileSync(new URL('../tools/atlas1980.controls.json',import.meta.url)))
const registration = sheet.registration
const ref = row => row.eastSouth ?? ground(...row.lonLat)
const close = (a,b,tol) => assert.ok(Math.abs(a-b) < tol, a+' vs '+b)
const mean = a => a.reduce((s,n) => s+n, 0) / a.length
const rms = a => Math.sqrt(mean(a.map(x => x*x)))
const distance = ([x,y], [u,v]) => Math.hypot(x-u,y-v)

function geodetic(meta, [x,y]) {
  return [
    meta.west + x/meta.width*(meta.east-meta.west),
    meta.north + y/meta.height*(meta.south-meta.north),
  ]
}

function registered({pixel:[x,y]}, matrix = registration.originalPixelToMetres) {
  return matrix.map(([a,b,c]) => a*x+b*y+c)
}

test('1980 refers to the July regional map and warns about generalization', () => {
  assert.equal(sheet.year, 1980)
  assert.equal(sheet.file, '1980.jpg')
  assert.equal(sheet.edition, '504537 7-80')
  assert.match(sheet.title, /Jerusalem and vicinity.*July 1980/)
  assert.equal(sheet.source, 'https://www.loc.gov/item/2002623116/')
  assert.equal(sheet.master, 'https://tile.loc.gov/storage-services/master/gmd/gmd7/g7504/g7504j/ct012054.tif')
  assert.equal(sheet.masterSha256, '9512023648f92759ae6dd86564fe8e02b30cfd2a5e82b280a7772e0c97056dfe')
  assert.match(sheet.attribution, /Central Intelligence Agency.*Library of Congress, Geography and Map Division.*Public domain in the US/)
  assert.match(registration.note, /regional overview.*boundaries.*approximate/i)
  assert.match(registration.checkCredit, /OpenStreetMap contributors, ODbL/)
})

test('JPEG framing, fingerprint and coverage match the registered edition', () => {
  const jpg = read(sheet.file)
  assert.equal(jpg.readUInt16BE(0), 0xffd8)
  assert.equal(jpg.readUInt16BE(jpg.length-2), 0xffd9)
  let p = 2
  while (jpg.readUInt16BE(p) !== 0xffc0) {
    assert.equal(jpg[p], 0xff)
    assert.notEqual(jpg[p+1], 0xda)
    p += 2 + jpg.readUInt16BE(p+2)
  }
  assert.equal(jpg.readUInt16BE(p+5), sheet.height)
  assert.equal(jpg.readUInt16BE(p+7), sheet.width)
  assert.equal(jpg[p+9], 3)
  assert.ok(jpg.length < 10_000_000 && Math.max(sheet.width,sheet.height) <= 4096)
  assert.equal(createHash('sha256').update(jpg).digest('hex'), sheet.sha256)
  assert.equal(sheet.sha256, '19b22f565ea0a4562c8b6fbcfea46af78265ebfeba90c997ccaecea7ab8faa51')
  assert.ok(sheet.west < 35.14 && sheet.east > 35.30)
  assert.ok(sheet.south < 31.70 && sheet.north > 31.88)
  const mid = (sheet.north + sheet.south) / 2
  const across = distance(ground(sheet.west,mid),ground(sheet.east,mid))
  const down = distance(ground(35.231,sheet.north),ground(35.231,sheet.south))
  close(across/sheet.width, 9, .02)
  close(down/sheet.height, 9, .02)
})

function similarity(rows) {
  const mx = mean(rows.map(r => r.pixel[0])), my = mean(rows.map(r => r.pixel[1]))
  const me = mean(rows.map(r => ref(r)[0])), ms = mean(rows.map(r => ref(r)[1]))
  let dot = 0, cross = 0, variance = 0
  for (const r of rows) {
    const x = r.pixel[0]-mx, y = r.pixel[1]-my
    const e = ref(r)[0]-me, s = ref(r)[1]-ms
    dot += x*e + y*s
    cross += x*s - y*e
    variance += x*x + y*y
  }
  const a = dot/variance, b = cross/variance
  return [[a, -b, me-a*mx+b*my], [b, a, ms-b*mx-a*my]]
}

test('recompute similarity from only six references in the Atlas tangent plane', () => {
  assert.deepEqual(registration.tangentOriginWgs84, [35.231,31.777,750])
  assert.equal(fit.length, 6)
  assert.equal(registration.controls, fit.length)
  const matrix = similarity(fit)
  const [b,a] = matrix[1]
  const given = registration.originalPixelToMetres
  matrix.flat().forEach((v,i) => close(v,given.flat()[i],1e-6))
  close(Math.hypot(a,b), registration.metresPerSourcePixel, .00001)
  close(Math.atan2(b,a)*180/Math.PI, registration.rotationDegreesClockwise, .00001)
  // Independent metric and imperial scale bars on the original print.
  close(Math.hypot(a,b)*222.5, 2000, 7)
  close(Math.hypot(a,b)*359, 3218.688, 15)
  close(rms(fit.map(r => distance(registered(r),ref(r)))),registration.fitRmsMetres,.005)
  const leaveOneOut = fit.map(row => {
    const reduced = similarity(fit.filter(r => r !== row))
    return distance(registered(row,reduced),ref(row))
  })
  close(rms(leaveOneOut),registration.leaveOneOutRmsMetres,.005)
})

test('cross-check historical junctions and modern wall references against separate survey data', () => {
  const older = JSON.parse(read('1945-wide.json'))
  const buffer = read('../map.bin')
  const plan = decodePlan(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength))
  const marks = check.filter(r => r.survey1945 || r.way)
  assert.equal(marks.length, 9)
  for (const row of marks) {
    if (row.survey1945) {
      close(distance(ground(...geodetic(older,row.survey1945)),ref(row)),0,.002)
    } else if (row.eastSouth) {
      const segments = plan.roads.filter(r => r.kind === 'city_wall' && r.id === row.way)
      assert.ok(segments.some(r => r.points.some(p => distance(p,ref(row)) < .01)),row.id)
    } else {
      const mark = controls.find(c => c.way === row.way)
      assert.deepEqual([mark.lon,mark.lat],row.lonLat)
    }
  }
})

test('retain every withheld discrepancy, including the eastern road bend', () => {
  assert.equal(check.length, 14)
  assert.equal(registration.heldOut, check.length)
  const all = [...fit,...check]
  assert.equal(new Set(all.map(r => r.id)).size, all.length)
  assert.equal(new Set(all.map(r => r.pixel.join(','))).size, all.length)
  const errors = check.map(r => distance(registered(r),ref(r)))
  const worst = Math.max(...errors)
  close(rms(errors),sheet.errorMetres,.005)
  close(worst,registration.maximumMetres,.005)
  assert.equal(check[errors.indexOf(worst)].id,'jericho')
  assert.ok(worst > 115 && worst < 120)
  assert.ok(sheet.errorMetres > 40 && sheet.errorMetres < 50)
})

test('ink locations on the delivered north-up JPEG agree with projected master marks', () => {
  // Measured independently on the file fingerprinted above. This checks
  // crop, orientation and sampling, separate from feature placement error.
  const ink = {battir:[76,1910], nativity:[778,2240], station:[960,1459],
    haniya:[288,1709], shufat:[1058,940], jericho:[1598,1280],
    sepulchre:[1010,1317], southwest:[996,1391], mamilla:[890,1359]}
  for (const [id,point] of Object.entries(ink)) {
    const row = [...fit,...check].find(r => r.id === id)
    const target = ground(...geodetic(sheet,point))
    assert.ok(distance(registered(row),target) < 2*registration.metresPerSourcePixel,id)
  }
})
