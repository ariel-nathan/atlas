// One fresh Node process per backend and size. stdin and stdout carry words
// in little-endian order. stderr carries the measurements.
import {readFileSync} from 'node:fs'

const [backend, wasm, ...options] = process.argv.slice(2)
const [count, ticks, warmup, samples] = options.map(Number)
const input = readFileSync(0)
const expected = Buffer.alloc(input.length)
let state, advance, memory, workingBytes
if (backend === 'wasm32') {
  const {instance} = await WebAssembly.instantiate(readFileSync(wasm))
  const api = instance.exports
  const ptr = api.allocate(count)
  memory = api.memory
  state = new Uint32Array(memory.buffer, ptr, input.length / 4)
  advance = api.advance
  workingBytes = api.working_bytes()
} else {
  const walk = await import('./walk.ts')
  state = new Uint32Array(input.length / 4)
  advance = n => walk.advance(state, n)
  workingBytes = state.byteLength
}

const bytes = Buffer.from(state.buffer, state.byteOffset, state.byteLength)
const samplesNs = []
for (let run = 0; run < warmup + samples; run++) {
  bytes.set(input)
  const start = process.hrtime.bigint()
  advance(ticks)
  const elapsed = process.hrtime.bigint() - start
  if (run >= warmup) samplesNs.push(Number(elapsed))
  if (run === 0) expected.set(bytes)
  else if (!bytes.equals(expected)) throw new Error(backend + ' state changed on run ' + run)
}
const peakRssBytes = process.resourceUsage().maxRSS * 1024
const linearBytes = memory?.buffer.byteLength
process.stderr.write(JSON.stringify({samplesNs, workingBytes, peakRssBytes, linearBytes}))
process.stdout.write(bytes)
