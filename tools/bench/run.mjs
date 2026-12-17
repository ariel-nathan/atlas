import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdirSync, mkdtempSync, rmSync} from 'node:fs'
import {cpus, endianness, release} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {initial, STRIDE} from './walk.ts'

const home = fileURLToPath(new URL('.', import.meta.url))
const seed = 0x20261216
const flags = ['--edition=2021', '-Copt-level=3', '-Ccodegen-units=1', '-Cpanic=abort']
const sha = bytes => createHash('sha256').update(bytes).digest('hex')

function execute(program, args, input) {
  const child = spawnSync(program, args, {input, maxBuffer: 8 * 1024 ** 2, windowsHide: true})
  if (child.error) throw child.error
  if (child.status !== 0) throw new Error(`${program} failed (${child.status ?? child.signal})\n${child.stderr}`)
  return child
}

export function checkParity(expected, actual, name) {
  if (expected.length !== actual.length) {
    throw new Error(`${name} returned ${actual.length} bytes, expected ${expected.length}`)
  }
  if (actual.equals(expected)) return
  const offset = actual.findIndex((value, i) => value !== expected[i]) & ~3
  throw new Error(`${name} differs at word ${offset / 4}, expected ${expected.readUInt32LE(offset)}, got ${actual.readUInt32LE(offset)}`)
}

function summarize(runtime, stats, count, config, bytes) {
  const ns = stats.samplesNs
  if (ns.length !== config.samples || ns.some(n => !Number.isSafeInteger(n) || n <= 0)) {
    throw new Error(`${runtime} returned invalid samples`)
  }
  if (stats.workingBytes < bytes || !Number.isSafeInteger(stats.workingBytes)) {
    throw new Error(`${runtime} returned an invalid working allocation`)
  }
  const sorted = ns.toSorted((a, b) => a - b)
  const median = sorted[Math.floor(ns.length / 2)]
  return {
    runtime, ...stats, minMs: sorted[0] / 1e6, medianMs: median / 1e6,
    maxMs: sorted.at(-1) / 1e6, msPerTick: median / 1e6 / config.ticks,
    agentTicksPerSecond: Math.round(count * config.ticks * 1e9 / median)
  }
}

function compare(count, order, config, native, wasm) {
  const input = Buffer.from(initial(count, config.seed).buffer)
  const options = [count, config.ticks, config.warmup, config.samples].map(String)
  let reference
  const runs = []
  for (const runtime of order) {
    const {stdout, stderr} = runtime === 'native'
      ? execute(native, options, input)
      : execute(process.execPath, ['--no-warnings', join(home, 'worker.mjs'), runtime, wasm, ...options], input)
    if (reference) checkParity(reference, stdout, `${runtime} vs ${order[0]} at ${count} walkers`)
    else {
      if (stdout.length !== input.length) throw new Error('Unexpected state length')
      reference = stdout
    }
    runs.push(summarize(runtime, JSON.parse(stderr.toString()), count, config, input.length))
  }
  let arrivals = 0
  for (let i = 0; i < count; i++) arrivals += reference.readUInt32LE(4 * (STRIDE * i + 7))
  if (!arrivals) throw new Error('No trips completed')
  return {count, inputSha256: sha(input), outputSha256: sha(reference), arrivals, runs}
}

export function benchmark(smoke = false) {
  if (endianness() !== 'LE') throw new Error('This benchmark requires little-endian typed arrays')
  const config = smoke
    ? {seed, counts: [1_000], ticks: 32, warmup: 1, samples: 3}
    : {seed, counts: [1_000, 10_000, 100_000], ticks: 128, warmup: 7, samples: 11}
  const env = {
    started: new Date().toISOString(), platform: process.platform, os: release(),
    arch: process.arch, cpu: cpus()[0]?.model.trim(),
    node: process.version, v8: process.versions.v8,
    rustc: execute('rustc', ['-vV']).stdout.toString().trim(), flags
  }
  const output = join(home, '../../test-results')
  mkdirSync(output, {recursive: true})
  const dir = mkdtempSync(join(output, 'walk-'))
  try {
    const native = join(dir, process.platform === 'win32' ? 'walk.exe' : 'walk')
    const wasm = join(dir, 'walk.wasm')
    execute('rustc', [...flags, join(home, 'native.rs'), '-o', native])
    execute('rustc', [...flags, '--target=wasm32-unknown-unknown', '--crate-type=cdylib',
      join(home, 'wasm.rs'), '-o', wasm])
    const order = ['native', 'wasm32', 'typescript']
    const results = config.counts.map(count => {
      const group = compare(count, order, config, native, wasm)
      order.push(order.shift())
      return group
    })
    return {config, env, results}
  } finally {
    rmSync(dir, {recursive: true, force: true})
  }
}

function print({config, env, results}) {
  console.log(`${env.cpu} · ${env.platform}/${env.arch} · Node ${env.node} · ${env.rustc.split('\n')[0]}`)
  console.log(`${config.ticks} one-second ticks per batch, ${config.warmup} warm-ups and ${config.samples} measured batches`)
  console.table(results.flatMap(({count, runs}) => runs.map(r => ({
    count, runtime: r.runtime, 'min ms': r.minMs.toFixed(3), 'median ms': r.medianMs.toFixed(3),
    'max ms': r.maxMs.toFixed(3), 'ms/tick': r.msPerTick.toFixed(4),
    'agent ticks/s': r.agentTicksPerSecond, 'working B': r.workingBytes,
    'Wasm B': r.linearBytes ?? '–', 'peak RSS MiB': r.peakRssBytes ? (r.peakRssBytes / 1024 ** 2).toFixed(2) : '–'
  }))))
  for (const group of results) {
    console.log(`${group.count} walkers · ${group.arrivals} arrivals · byte parity · SHA-256 ${group.outputSha256}`)
  }
}

if (import.meta.main) {
  const args = process.argv.slice(2)
  if (args.some(arg => !['--smoke', '--json'].includes(arg))) {
    throw new Error('Usage: node tools/bench/run.mjs [--smoke] [--json]')
  }
  const report = benchmark(args.includes('--smoke'))
  if (args.includes('--json')) console.log(JSON.stringify(report, null, 2))
  else print(report)
}
