import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'

const folder = new URL('../public/globe/', import.meta.url)
// Pin the exact encoded maps that passed tools/orbital_check.py. Re-run
// those geospatial checks before updating any digest in this table.
const maps = {
  earth: 'fbb81c8003693827e2c98d5cc77876ce8641659d81a9e36220a3c24994d836d2',
  relief: '5c834042980d9edcb770bbcd277cbe4e723832c194497f1be9acb9bd17e52b62',
  clouds: 'c4f78e3552044431a4a10d01e01f6c132786498bc017fc0012d8cb4142c76067',
  night: 'e1ede78fb7b65ec518757870695685ca5bf9a1488d6cdd9ac6b5d20eb1f20907',
}

function baselineFrame(data) {
  assert.equal(data.readUInt16BE(0), 0xffd8, 'JPEG start')
  assert.equal(data.readUInt16BE(data.length - 2), 0xffd9, 'JPEG end')
  for (let at = 2; at + 4 < data.length;) {
    const marker = data.readUInt16BE(at)
    const size = data.readUInt16BE(at + 2)
    assert.ok(size >= 2 && at + 2 + size <= data.length, 'JPEG segment length')
    if (marker === 0xffc0) return data.subarray(at + 4, at + 2 + size)
    assert.notEqual(marker, 0xffda, 'expected baseline JPEG frame before first scan')
    at += size + 2
  }
  assert.fail('missing baseline JPEG frame')
}

for (const [name, digest] of Object.entries(maps)) {
  test('orbital ' + name + ' preserves the reviewed 8-bit global grid', () => {
    const data = readFileSync(new URL(name + '.jpg', folder))
    const frame = baselineFrame(data)
    const channels = name === 'earth' ? 3 : 1
    assert.equal(frame[0], 8)
    assert.equal(frame.readUInt16BE(1), 4096)
    assert.equal(frame.readUInt16BE(3), 8192)
    assert.equal(frame[5], channels)
    assert.equal(frame.length, 6 + 3 * channels)
    for (let index = 0; index < channels; index++) {
      assert.equal(frame[7 + index * 3], 0x11, 'full-resolution sampling')
    }
    assert.equal(createHash('sha256').update(data).digest('hex'), digest)
  })
}

test('orbital source notes travel with the maps', () => {
  const notes = readFileSync(new URL('credits.txt', folder), 'utf8')
  for (const name of Object.keys(maps)) assert.ok(notes.includes(name + '.jpg'))
  for (const term of ['NASA Earth Observatory', 'GEBCO', '10.7265/a98x-0f50', 'CC0', 'GIBS']) {
    assert.ok(notes.includes(term), 'missing ' + term)
  }
})
