import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const root = new URL('../public/survey/jerusalem/imagery/', import.meta.url)
const layers = JSON.parse(readFileSync(new URL('manifest.json', root), 'utf8'))
const files = {
  'context.jpg': 'adf813f7af167057b91c565991b35e8ba5ba867e2387684f76bc6245eaa5f2a2',
  'region.jpg': '49cf78700f8a3d4f9cfe56051709dee6903d1201ba86c9b652cd489d4be90666',
  'hills.jpg': '498fc6a2c6a0bbbc642faa3124258f9165129ed883e75e756403f55c79d08ff0',
  'city.jpg': '12d98660f37af1227c960abc17155c05d10e543fe6b7ac3522bcec45557f79da'
}

test('Earth-to-city coverage narrows around Jerusalem in WGS84 pixel-edge coordinates', () => {
  assert.deepEqual(layers.map(layer => layer.file), Object.keys(files))
  const limits = [[400, 520], [150, 165], [39, 41], [9.9, 10.1]]
  for (const [i, layer] of layers.entries()) {
    const { west, south, east, north, width, height } = layer
    const parent = layers[i-1] ?? { west: -180, east: 180, south: -90, north: 90 }
    assert.ok(parent.west < west && west < east && east < parent.east)
    assert.ok(parent.south < south && south < north && north < parent.north)
    assert.ok(Math.abs((west + east) / 2 - 35.231) < 1e-8)
    assert.ok(Math.abs((north + south) / 2 - 31.777) < 1e-8)
    // WGS84 metres per degree near the centre, rounded to 0.1 km.
    const dx = (east - west) * 94700 / width
    const dy = (north - south) * 110900 / height
    for (const step of [dx, dy]) assert.ok(step >= limits[i][0] && step <= limits[i][1])
    if (i === 1) assert.ok(Math.min(dx * width, dy * height) / 2 > 240000)
  }
})

test('the UNESCO 148rev point projects just north and east of centre', () => {
  const { west, south, east, north, width, height } = layers.at(-1)
  // https://whc.unesco.org/en/list/148/maps/ gives N31 46 40 E35 13 54.
  const u = (35 + 13/60 + 54/3600 - west) / (east - west)
  const v = (north - (31 + 46/60 + 40/3600)) / (north - south)
  assert.deepEqual([Math.floor(u * width), Math.floor(v * height)], [2054, 2039])
})

test('each JPEG matches its sampled raster, dimensions, source credit and file budget', () => {
  for (const { file, width, height } of layers) {
    const bytes = readFileSync(new URL(file, root))
    assert.ok(bytes.length < 35_000_000 && Math.max(width, height) <= 4096, file)
    assert.equal(bytes.readUInt16BE(0), 0xffd8)
    assert.equal(bytes.readUInt16BE(bytes.length - 2), 0xffd9)
    assert.equal(createHash('sha256').update(bytes).digest('hex'), files[file], file)
    // Walk JPEG headers up to the first scan. The SOF0 records 8-bit, three-channel data.
    let dimensions, credit
    for (let offset = 2; offset < bytes.length; ) {
      const marker = bytes.readUInt16BE(offset)
      if (marker === 0xffda) break
      const size = bytes.readUInt16BE(offset + 2)
      assert.ok(size >= 2 && offset + size + 2 <= bytes.length)
      if (marker === 0xffc0) {
        assert.equal(bytes[offset+4], 8)
        assert.equal(bytes[offset+9], 3)
        dimensions = [bytes.readUInt16BE(offset+7), bytes.readUInt16BE(offset+5)]
      }
      if (marker === 0xfffe) credit = bytes.toString('utf8', offset+4, offset+2+size)
      offset += 2 + size
    }
    assert.deepEqual(dimensions, [width, height])
    assert.match(credit, file === 'context.jpg'
      ? /July 2004.*NASA Earth Observatory/
      : /Contains modified Copernicus Sentinel data 2026/)
  }
})
