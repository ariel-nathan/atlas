import {test} from 'node:test'
import assert from 'node:assert/strict'
import {CloudClock, cloudPeriod} from '../src/clouds.ts'
import {createGlobe} from '../src/globe.ts'

test('cloud travel is independent of refresh rate and start timestamp', () => {
  for (const hz of [24, 30, 60, 90, 120, 144, 240]) {
    const clock = new CloudClock()
    const origin = 1_000_000_000
    let turn = clock.advance(origin)
    assert.equal(turn, 0)
    for (let i = 1; i <= 2 * hz; ++i) {
      const next = Math.fround(clock.advance(origin + i * 1000 / hz))
      assert.ok(next > turn, `stalled at ${hz} Hz on frame ${i}`)
      turn = next
    }
    assert.equal(turn, Math.fround(2 / cloudPeriod))
    assert.equal(clock.seconds, 2)
  }
})

test('repeated, invalid and long frames neither reverse nor build up time debt', () => {
  const clock = new CloudClock()
  for (const t of [NaN, 100, 50, Infinity, 100]) assert.equal(clock.advance(t), 0)
  clock.advance(110)
  assert.equal(clock.seconds, 0.010)
  clock.advance(100_000)
  assert.equal(clock.seconds, 0.060)
  clock.advance(100_010)
  assert.equal(clock.seconds, 0.070)
})

test('the f32 phase retains sub-frame precision across a full revolution', () => {
  const clock = new CloudClock()
  const cycle = cloudPeriod * 1000
  for (let t = 0; t < cycle; t += 25) clock.advance(t)
  let previous = Math.fround(clock.advance(cycle - 25))
  for (let t = cycle - 20; t <= cycle + 25; t += 5) {
    const turn = Math.fround(clock.advance(t))
    const movement = (turn - previous + 1) % 1
    assert.ok(Math.abs(movement * cycle - 5) < 0.1)
    previous = turn
  }
  assert.equal(clock.seconds, cloudPeriod + 0.025)
})

test('draw uploads a fresh display phase through pauses, speed changes and calendar jumps', async t => {
  // Exercise the public draw path and the CPU side of map packing. The Edge
  // visual test separately exercises actual WGSL compilation and pixels.
  const timeline = {currentTime: 1000}
  const maps = [8192, 8192, 8192, 8192]
  const allocations = [], uploads = [], decoded = new Set(), textures = new Set()
  let peakImages = 0
  const pass = {setPipeline() {}, setBindGroup() {}, setViewport() {}, draw() {}, end() {}}
  const fake = (name, value) => {
    const before = Object.getOwnPropertyDescriptor(globalThis, name)
    Object.defineProperty(globalThis, name, {configurable: true, value})
    t.after(() => before ? Object.defineProperty(globalThis, name, before) : delete globalThis[name])
  }
  fake('document', {timeline})
  fake('GPUTextureUsage', {TEXTURE_BINDING: 1, RENDER_ATTACHMENT: 2, COPY_DST: 4})
  fake('GPUBufferUsage', {UNIFORM: 1, COPY_DST: 2})
  fake('fetch', async () => ({ok: true, blob: async () => maps.shift()}))
  fake('createImageBitmap', async (source, options) => {
    if (source instanceof Error) throw source
    const width = options.resizeWidth ?? source
    const bitmap = {width, height: width / 2, close() { decoded.delete(bitmap) }}
    decoded.add(bitmap)
    peakImages = Math.max(decoded.size, peakImages)
    return bitmap
  })
  const device = {
    createShaderModule() {}, createSampler() {}, createBindGroup() {},
    async createRenderPipelineAsync({label}) { return {label, getBindGroupLayout() {}} },
    createTexture(spec) {
      if (spec.mipLevelCount) allocations.push(spec)
      textures.add(spec)
      return {createView() {}, destroy() { textures.delete(spec) }}
    },
    createBuffer() { return {destroy() {}} },
    createCommandEncoder() { return {beginRenderPass: () => pass, finish() {}} },
    queue: {
      writeBuffer(_buffer, _offset, contents) { uploads.push(contents.slice()) },
      copyExternalImageToTexture() {}, submit() {}
    },
  }
  const globe = await createGlobe(device, 'bgra8unorm', 4)
  assert.deepEqual(allocations.map(x => [x.size, x.format, x.mipLevelCount]), [
    [[8192, 4096], 'rgba8unorm', 14], [[8192, 4096], 'rg8unorm', 14],
  ])
  assert.equal(peakImages, 2)
  assert.equal(decoded.size, 0)
  assert.equal(textures.size, 2)
  const draw = (seconds, year) => globe.draw(pass, seconds, [1, 0, 2], [0, 0, 0], [0, 1, 0], 0.79, 1, [1, 0, 0], year)
  for (let i = 0; i <= 120; ++i) {
    timeline.currentTime = 1000 + i * 1000 / 120
    const seconds = i < 60 ? 7200 : i < 90 ? i * 86_400 : 0
    draw(seconds, i < 90 ? 2026 : 1495)
    assert.equal(uploads[i][3], Math.fround((timeline.currentTime - 1000) / (1000 * cloudPeriod)))
    assert.equal(uploads[i][15], i < 90 ? 2026 : 1495)
  }
  assert.equal(globe.cloudSeconds, 1)
  assert.equal(new Set(uploads.map(u => u[3])).size, 121)
  globe.dispose()
  assert.equal(textures.size, 0)

  maps.push(5400, 5400, 4096, 3600)
  const legacy = await createGlobe(device, 'bgra8unorm')
  assert.deepEqual(allocations.slice(2).map(x => x.size), [[5400, 2700], [4096, 2048]])
  assert.equal(decoded.size, 0)
  legacy.dispose()
  assert.equal(textures.size, 0)

  // Losing the last bitmap must also release the already-uploaded surface.
  maps.push(8192, 8192, 8192, new Error('missing lights'))
  await assert.rejects(createGlobe(device, 'bgra8unorm'), /missing lights/)
  assert.equal(decoded.size, 0)
  assert.equal(textures.size, 0)
})
