import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const base = new URL('../public/survey/jerusalem/archive/', import.meta.url)
const meta = JSON.parse(readFileSync(new URL('1945.json', base), 'utf8'))
const jpg = readFileSync(new URL('1945.jpg', base))

test('the archival layer identifies the revision, source, credit and precision', () => {
  assert.equal(meta.year, 1945)
  assert.equal(meta.file, '1945.jpg')
  assert.match(meta.title, /Old City.*1936.*1945/)
  assert.equal(new URL(meta.source).host, 'www.nli.org.il')
  assert.match(meta.source, /990023669910205171/)
  assert.match(meta.attribution, /Survey of Palestine.*Eran Laor.*National Library of Israel.*Public domain/)
  const r = meta.registration
  assert.equal(r.sourceGrid, 'EPSG:28191')
  assert.equal(r.datumOperation, 'EPSG:1074')
  assert.equal(r.controls, 177)
  assert.equal(r.heldOut, 55)
  assert.equal(meta.errorMetres, .398)
  assert.equal(r.maximumMetres, 1.094)
  assert.match(r.note, /withheld printed grid/)
  assert.equal(r.landmarkCount, 8)
  assert.equal(r.landmarkRmsMetres, 5.6)
  assert.match(r.landmarkCredit, /OpenStreetMap/)
})

test('the measured JPEG is intact and the dimensions match the geographic bounds', () => {
  assert.equal(jpg.readUInt16BE(0), 0xffd8)
  assert.equal(jpg.readUInt16BE(jpg.length-2), 0xffd9)
  // Follow segment lengths to the baseline frame, before entropy coding.
  let p = 2
  while (jpg.readUInt16BE(p) !== 0xffc0) {
    assert.equal(jpg[p], 0xff)
    assert.notEqual(jpg[p+1], 0xda)
    const length = jpg.readUInt16BE(p+2)
    assert.ok(length >= 2)
    p += 2 + length
  }
  assert.equal(jpg.readUInt16BE(p+5), meta.height)
  assert.equal(jpg.readUInt16BE(p+7), meta.width)
  assert.equal(jpg[p+9], 3)
  assert.ok(meta.width <= 4096 && meta.height <= 4096)
  const dx = (meta.east-meta.west) * 94735 / meta.width
  const dy = (meta.north-meta.south) * 110896 / meta.height
  assert.ok(dx > .42 && dx < .43 && Math.abs(dx-dy) < .001)
  // Pixel observations below belong to this exact rendering.
  assert.equal(createHash('sha256').update(jpg).digest('hex'),
    '707c0a11190bad15b758250031237a04db6103aaa8ef73740ab27f459a8fdfdd')
})

test('the north-up extent registers withheld printed ticks across the finished plate', () => {
  // Ink centres remeasured on the delivered JPEG. Expected WGS 84 positions
  // come from the printed eastings and northings using EPSG 28191 and 1074.
  const checks = [
    [284.7, 753.6, 35.226026648, 31.781608104], // 171500,132100
    [284.6, 4046.9, 35.226023755, 31.768982372], // 171500,130700
    [1225.7, 2166.0, 35.230248227, 31.776196303], // 171900,131500
    [1695.7, 285.1, 35.232361782, 31.783410561], // 172100,132300
    [1695.8, 1695.5, 35.232360173, 31.777999538], // 172100,131700
    [2168.3, 4046.4, 35.234468737, 31.768980680], // 172300,130700
    [2636.5, 1223.8, 35.236583692, 31.779802226], // 172500,131900
    [3108.4, 284.8, 35.238696502, 31.783409029], // 172700,132300
    [3106.9, 2635.3, 35.238693205, 31.774390655], // 172700,131300
  ]
  const errors = checks.map(([u,v,lon,lat]) => {
    const x = meta.west + u / meta.width * (meta.east-meta.west)
    const y = meta.north - v / meta.height * (meta.north-meta.south)
    return Math.hypot((x-lon)*94735, (y-lat)*110896)
  })
  assert.ok(Math.max(...errors) < 1.25)
  assert.ok(Math.sqrt(errors.reduce((s,e) => s + e*e, 0) / errors.length) < .6)
})
