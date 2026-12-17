import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {existsSync, readFileSync} from 'node:fs'
import {endianness} from 'node:os'
import {advance, initial, CELLS, STRIDE} from '../tools/bench/walk.ts'
import {benchmark, checkParity} from '../tools/bench/run.mjs'

const seed = 0x20261216
const digest = a => createHash('sha256').update(a).digest('hex')

test('a waiting neighbour slows the walker and a crowded destination changes its choice', () => {
  // RNG 1 gives xorshift32 270369, offering two cells east or one north.
  // At the north edge the latter reflects south. An equal score favours south.
  const first = [2048, 2048, 2048, 2048, 256, 0, 1, 0]
  const alone = new Uint32Array(STRIDE + CELLS)
  alone.set(first)
  advance(alone, 1)
  assert.deepEqual([...alone.slice(0, STRIDE)], [2048, 2304, 2048, 6144, 256, 0, 270369, 0])

  const together = new Uint32Array(3 * STRIDE + CELLS)
  together.set([...first, 2048, 6144, 2048, 6144, 256, 2, 2, 0, 2048, 2048, 2048, 2048, 256, 5, 3, 0])
  advance(together, 1)
  assert.deepEqual([...together.slice(0, STRIDE)], [2296, 2048, 10240, 2048, 256, 0, 270369, 0])
  assert.equal(together[3 * STRIDE], 2)
  assert.equal(together[3 * STRIDE + 64], 1)
  assert.equal(together[STRIDE + 5], 1)
})

test('arrival clamps movement and starts a two-second wait before deciding again', () => {
  const state = new Uint32Array(STRIDE + CELLS)
  state.set([2248, 2048, 2048, 2048, 350, 0, 1, 0])
  advance(state, 1)
  assert.deepEqual([...state.slice(0, STRIDE)], [2048, 2048, 2048, 2048, 350, 2, 1, 1])
  advance(state, 2)
  assert.deepEqual([...state.slice(0, STRIDE)], [2048, 2048, 2048, 2048, 350, 0, 1, 1])
  advance(state, 1)
  assert.equal(state[1], 2398)
  assert.equal(state[7], 1)
})

test('a split batch exactly replays the same seeded walk, with every walker in bounds', () => {
  const whole = initial(1_000, seed)
  const split = initial(1_000, seed)
  assert.notDeepEqual(whole, initial(1_000, seed + 1))
  advance(whole, 128)
  advance(split, 39)
  advance(split, 89)
  assert.deepEqual(split, whole)
  assert.equal(whole.slice(-CELLS).reduce((sum, p) => sum + p), 1_000)
  let arrivals = 0
  for (let i = 0; i < 1_000 * STRIDE; i += STRIDE) {
    for (let j = i; j < i + 4; j++) assert.ok(whole[j] < 1024 * 256)
    assert.ok(whole[i] === whole[i + 2] || whole[i + 1] === whole[i + 3])
    arrivals += whole[i + 7]
  }
  assert.equal(arrivals, 2_948)
  if (endianness() === 'LE') {
    assert.equal(digest(whole), 'f15c5b4e7801786c1a46df1507b10a764de6e0c0b49bc4c5f8fd0598dd62f36b')
  }
})

test('parity checks reject a late bit flip and truncation', () => {
  const bytes = Buffer.from(initial(1_000, seed).buffer)
  const changed = Buffer.from(bytes)
  changed[changed.length - 1] ^= 128
  assert.throws(() => checkParity(bytes, changed, 'smoke'), /differs at word 12095/)
  assert.throws(() => checkParity(bytes, bytes.subarray(4), 'smoke'), /returned 48380 bytes/)
})

test('all published batches replay with documented hashes, arrivals and medians', t => {
  if (endianness() !== 'LE') return t.skip('The saved state is little-endian')
  const file = new URL('../tools/bench/sample.json', import.meta.url)
  const {config, results} = JSON.parse(readFileSync(file, 'utf8'))
  assert.deepEqual(results.map(group => group.count), [1_000, 10_000, 100_000])
  for (const group of results) {
    const state = initial(group.count, config.seed)
    assert.equal(digest(state), group.inputSha256)
    advance(state, config.ticks)
    assert.equal(digest(state), group.outputSha256)
    let arrivals = 0
    for (let i = 0; i < group.count; i++) arrivals += state[i * STRIDE + 7]
    assert.equal(arrivals, group.arrivals)
    assert.deepEqual(group.runs.map(run => run.runtime).sort(), ['native', 'typescript', 'wasm32'])
    for (const run of group.runs) {
      const times = run.samplesNs.toSorted((a, b) => a - b)
      assert.equal(times.length, config.samples)
      assert.equal(times[Math.floor(config.samples / 2)] / 1e6, run.medianMs)
      assert.equal(run.workingBytes, state.byteLength)
    }
  }
})

test('optimized native, WASM and TypeScript workers agree on every state byte', t => {
  const target = spawnSync('rustc', ['--print', 'target-libdir', '--target=wasm32-unknown-unknown'],
    {encoding: 'utf8', windowsHide: true})
  if (endianness() !== 'LE' || target.status !== 0 || !existsSync(target.stdout.trim())) {
    return t.skip('Requires little-endian Node, rustc and wasm32-unknown-unknown')
  }
  const {config, results: [group]} = benchmark(true)
  assert.equal(group.count, 1_000)
  assert.equal(group.arrivals, 360)
  assert.equal(group.inputSha256, '33066866f29d59301a9d3774e1fdcc7b97f07a213adba78827cf9b722d463e51')
  assert.equal(group.outputSha256, '2585fb89f93c4a380fb4e31f974cd16848f7e88e3f3ba476d8bd711a2680d1c1')
  assert.deepEqual(group.runs.map(run => run.runtime), ['native', 'wasm32', 'typescript'])
  for (const run of group.runs) {
    assert.equal(run.samplesNs.length, config.samples)
    assert.ok(run.minMs > 0 && run.minMs <= run.medianMs && run.medianMs <= run.maxMs)
    assert.equal(run.msPerTick, run.medianMs / config.ticks)
    assert.equal(run.workingBytes, (STRIDE * group.count + CELLS) * 4)
    if (run.runtime === 'wasm32') assert.ok(run.linearBytes >= run.workingBytes)
    if (run.peakRssBytes !== null) assert.ok(run.peakRssBytes > 0)
  }
})
