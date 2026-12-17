import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const base = new URL('../public/survey/jerusalem/archive/', import.meta.url)
const meta = JSON.parse(readFileSync(new URL('1945.json', base), 'utf8'))
const jpg = readFileSync(new URL('1945.jpg', base))
const wide = JSON.parse(readFileSync(new URL('1945-wide.json', base), 'utf8'))
const wideJpg = readFileSync(new URL('1945-wide.jpg', base))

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

function checkPlate(jpg, meta, metresPerPixel, digest) {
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
  assert.ok(Math.abs(dx-metresPerPixel) < .005 && Math.abs(dx-dy) < .001)
  // Pixel observations below belong to this exact rendering.
  assert.equal(createHash('sha256').update(jpg).digest('hex'), digest)
}

function location(plate, u, v) {
  return [
    plate.west + u / plate.width * (plate.east-plate.west),
    plate.north - v / plate.height * (plate.north-plate.south),
  ]
}

function errorMetres(plate, [u,v,lon,lat]) {
  const [x,y] = location(plate, u, v)
  return Math.hypot((x-lon)*94735, (y-lat)*110896)
}

test('the measured JPEG is intact and the dimensions match the geographic bounds', () => {
  checkPlate(jpg, meta, .425, '707c0a11190bad15b758250031237a04db6103aaa8ef73740ab27f459a8fdfdd')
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
  const errors = checks.map(check => errorMetres(meta, check))
  assert.ok(Math.max(...errors) < 1.25)
  assert.ok(Math.sqrt(errors.reduce((s,e) => s + e*e, 0) / errors.length) < .6)
})

test('the companion names both editions, the later prints and the separate modern comparison', () => {
  assert.equal(wide.year, meta.year)
  assert.equal(wide.file, '1945-wide.jpg')
  assert.match(wide.title, /environs.*1945–46/)
  assert.match(wide.sheets, /1945.*1946.*April 1949/)
  assert.equal(new URL(wide.source).host, 'commons.wikimedia.org')
  assert.equal(wide.attribution, meta.attribution)
  assert.deepEqual(wide.scanIds, ['FL25568034','FL25568035','FL25568036','FL25568037'])
  assert.equal(wide.libraryRecord, '990023676690205171')
  assert.equal(wide.registration.sourceGrid, meta.registration.sourceGrid)
  assert.equal(wide.registration.datumOperation, meta.registration.datumOperation)
  assert.equal(wide.registration.controls, 112)
  assert.equal(wide.registration.heldOut, 32)
  assert.equal(wide.errorMetres, .869)
  assert.equal(wide.registration.maximumMetres, 1.522)
  assert.equal(wide.registration.landmarkCount, 12)
  assert.equal(wide.registration.landmarkRmsMetres, 11.7)
  assert.equal(wide.registration.mamillaOffsetMetres, 1.6)
  assert.match(wide.registration.landmarkCredit, /OpenStreetMap/)
})

test('the full Old City plate and Mamilla fit within the 6.6 km companion', () => {
  checkPlate(wideJpg, wide, 1.612, 'b552b99ee8b63734ae7cad4805dcd0af81e708b34b6864385f940d2a0bde5885')
  assert.ok(wideJpg.length < 10_000_000)
  assert.ok(wide.west < meta.west && wide.east > meta.east)
  assert.ok(wide.south < meta.south && wide.north > meta.north)
  assert.ok(location(wide, 1916, 1986)[0] < meta.west)
  // Octagonal symbol on the survey and centre of the detailed Dome.
  assert.ok(errorMetres(wide, [2782,1981,...location(meta, 2350,1685)]) < 12)
})

test('the finished mosaic aligns the 15 withheld crossings inside the crop', () => {
  const checks = [
    [62.90,3661.29,35.189079533,31.753651913],
    [62.54,1179.26,35.189073462,31.789725453],
    [62.32,557.82,35.189071942,31.798743806],
    [682.59,3039.97,35.199633529,31.762671176],
    [682.05,1799.47,35.199632541,31.780707947],
    [1924.09,3040.30,35.220744553,31.762670270],
    [1922.82,1799.13,35.220747662,31.780707041],
    [2543.41,3662.10,35.231297487,31.753650101],
    [2544.08,1179.39,35.231307801,31.789723640],
    [2544.53,558.45,35.231310383,31.798741993],
    [3164.03,3661.77,35.241851975,31.753647462],
    [3165.42,1179.65,35.241866385,31.789720998],
    [3165.40,558.55,35.241869992,31.798739350],
    [3784.31,3040.45,35.252411085,31.762662351],
    [3784.45,1800.89,35.252420339,31.780699117],
  ]
  const errors = checks.map(check => errorMetres(wide, check))
  assert.ok(Math.max(...errors) < 1.7)
  assert.ok(Math.sqrt(errors.reduce((s,e) => s + e*e, 0) / errors.length) < 1.1)
  // The four trimmed sheets meet at E 170000, N 131000.
  assert.ok(errorMetres(wide, [1303.29,2420.19,35.210189571,31.771689552]) < .6)
})
