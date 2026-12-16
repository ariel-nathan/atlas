import type { WorldState } from './history'
import { clamp, cross, dot, latlon, mul, norm, sub } from './math'
import type { V3 } from './mesh'

// A whole corridor is a single instanced ribbon. Its centreline follows the
// sphere, while its width, ink edge and moving lights are measured in pixels.
const samples = 80
const stride = 12
const shader = /* wgsl */ `
struct Camera {
  vp: mat4x4f,
  eye: vec3f, time: f32,
  halfScreen: vec2f, scale: f32, opacity: f32,
}
@group(0) @binding(0) var<uniform> cam: Camera;
override linearTarget: bool = false;
struct Arc {
  @location(0) start: vec3f,
  @location(1) length: f32,
  @location(2) tangent: vec3f,
  @location(3) focus: f32,
  @location(4) flow: vec4f, // trade volume, initial phase, frequency, pearl count
}
struct Ribbon {
  @builtin(position) position: vec4f,
  @location(0) extent: vec3f, // progress, projected derivative, horizon
  @location(1) @interpolate(linear) offset: f32,
  @location(2) @interpolate(flat) flow: vec4f,
  @location(3) @interpolate(flat) focus: f32,
}

@vertex fn corridor(arc: Arc, @builtin(vertex_index) i: u32) -> Ribbon {
  let t = f32(i >> 1u) / ${samples}.;
  let a = arc.length * t;
  let centre = cos(a) * arc.start + sin(a) * arc.tangent;
  let velocity = arc.length * (cos(a) * arc.tangent - sin(a) * arc.start);

  // A slight cartographic bow separates adjacent links on tightly packed
  // coastlines. Both ends still coincide with their true geographic points.
  let bow = cross(arc.start, arc.tangent) * min(0.075, arc.length * 0.091);
  let curved = centre + bow * sin(3.14159265 * t);
  let derivative = velocity + bow * (3.14159265 * cos(3.14159265 * t));
  let p = normalize(curved);
  let dp = (derivative - p * dot(p, derivative)) / length(curved);

  // Differentiate the perspective projection itself. This also gives the
  // longitudinal metric for round, constant-size lights at oblique angles.
  let clip = cam.vp * vec4f(p, 1.);
  let d = cam.vp * vec4f(dp, 0.);
  let along = cam.halfScreen * (d.xy * clip.w - clip.xy * d.w) / (clip.w * clip.w);
  let speed = max(0.0001, length(along));
  let across = vec2f(-along.y, along.x) / speed;
  let lateral = select(-1., 1., (i & 1u) > 0u) * mix(4.6, 7.4, arc.focus);
  let offset = across * lateral * cam.scale / cam.halfScreen;
  let vertex = clip + vec4f(offset * clip.w, 0., 0.);

  // The Earth is opaque but its analytical shader has no hardware depth
  // attachment. Only points on the eye-facing side of the tangent are visible.
  let horizon = dot(p, normalize(cam.eye - p));
  return Ribbon(vertex, vec3f(t, speed / cam.scale, horizon), lateral, arc.flow, arc.focus);
}

@fragment fn enamel(v: Ribbon) -> @location(0) vec4f {
  let t = v.extent.x;
  let rate = v.extent.y;
  let strength = v.flow.x;
  let selected = v.focus;
  let x = abs(v.offset);
  let fade = smoothstep(0., .09, v.extent.z) * cam.opacity;
  let cap = smoothstep(.6, 4.8, min(t, 1. - t) * rate);

  // Pulses are part of the same ribbon as the stroke. Integer loop rates
  // guarantee deterministic motion even when the history clock wraps.
  let phase = fract(t * v.flow.w + v.flow.y - cam.time * v.flow.z + .5) - .5;
  let along = phase * max(10., rate / v.flow.w);
  let r2 = x*x + along*along;
  let flow = exp(-x*x*1.2 - along*along*.011) * (1. - smoothstep(-2., 1., along));
  let rim = mix(.4, .76, selected) * (.86 + .14*strength);
  let aa = .64 / cam.scale;
  let stroke = 1. - smoothstep(rim - aa, rim + aa, x);
  let light = exp(-r2 / mix(1.6, 3.2, selected));
  let gleam = exp(-r2 / mix(7., 18., selected));
  let halo = exp(-x*x*.14);
  let outline = exp(-x*x*.39);

  // Warm enamel with a thin darker contour remains legible over clouds,
  // open water and snow. Alpha is premultiplied before the hardware blend.
  let metal = mix(vec3f(1., .914, .73), vec3f(1., .742, .263), selected);
  let ink = vec3f(.173, .093, .047);
  let paper = vec3f(1., .997, .876);
  let colour = mix(ink, metal, saturate(.23*halo + stroke*.92 + .24*gleam));
  let luminous = mix(colour, paper, saturate(light*1.82 + flow*.50));
  let under = mix(.22, .65, selected) * outline + halo * mix(.055, .108, selected);
  let coverage = max(stroke * mix(.60, .99, selected), under);
  let glow = (.85 * light + .40 * gleam + .34 * flow) * mix(.64, 1., selected);
  let alpha = saturate(coverage + glow) * fade * cap * mix(.63 + strength*.28, 1., selected);
  let rgb = select(luminous, pow(luminous, vec3f(2.2)), linearTarget);
  return vec4f(rgb * alpha, alpha);
}
`

/** Stable phases keep existing links moving smoothly as trade networks change. */
function phase(from: string, to: string) {
  let hash = 0x811c9dc5
  for (const ch of from + '/' + to) hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619)
  return (hash >>> 0) / 4294967296
}

/** Draw immediately after the Earth in the same single-sample, depthless pass. */
export function createRoutes(device: GPUDevice, format: GPUTextureFormat) {
  const module = device.createShaderModule({label: 'Trade routes', code: shader})
  const blend: GPUBlendComponent = {srcFactor: 'one', dstFactor: 'one-minus-src-alpha'}
  const pipeline = device.createRenderPipeline({
    label: 'Orbital trading corridors', layout: 'auto',
    vertex: {module, entryPoint: 'corridor', buffers: [{
      arrayStride: stride * 4, stepMode: 'instance', attributes: [
        {shaderLocation: 0, offset: 0, format: 'float32x3'},
        {shaderLocation: 1, offset: 12, format: 'float32'},
        {shaderLocation: 2, offset: 16, format: 'float32x3'},
        {shaderLocation: 3, offset: 28, format: 'float32'},
        {shaderLocation: 4, offset: 32, format: 'float32x4'},
      ],
    }]},
    primitive: {topology: 'triangle-strip'},
    fragment: {module, entryPoint: 'enamel', constants: {linearTarget: Number(format.endsWith('-srgb'))},
      targets: [{format, blend: {color: blend, alpha: blend}}]},
  })
  const params = new Float32Array(24)
  const camera = device.createBuffer({
    label: 'Trade view', size: params.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  })
  const group = device.createBindGroup({layout: pipeline.getBindGroupLayout(0),
    entries: [{binding: 0, resource: {buffer: camera}}]})
  let records = new Float32Array(256 * stride)
  const allocate = () => device.createBuffer({
    label: 'Trade corridors', size: records.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
  })
  let buffer = allocate()
  let previous: WorldState | undefined
  let previousSite = ''
  let previousAll = false
  let count = 0

  function upload(world: WorldState, siteId: string, showAll: boolean) {
    previous = world
    previousSite = siteId
    previousAll = showAll
    count = 0
    if (!world.routes.length) return
    if (world.routes.length * stride > records.length) {
      buffer.destroy()
      records = new Float32Array(world.routes.length * stride * 2)
      buffer = allocate()
    }
    const positions = new Map<string, V3>()
    for (const s of world.sites) if (s.population > 0) positions.set(s.id, latlon(s.lat, s.lon))
    // Paint the selected town's network last, keeping it clear at crossings.
    for (let layer = showAll ? 0 : 1; layer <= 1; layer++) {
      for (const route of world.routes) {
        const {from, to, volume} = route
        if (Number(from === siteId || to === siteId) !== layer || volume <= 0) continue
        const a = positions.get(from), b = positions.get(to)
        if (!a || !b) continue
        const cosine = clamp(dot(a, b), -1, 1)
        if (cosine > .99999999) continue
        const angle = Math.acos(cosine)
        const tangent = cosine < -.99999999
          ? norm(cross(a, Math.abs(a[1]) < .9 ? [0, 1, 0] : [1, 0, 0]))
          : norm(sub(b, mul(a, cosine)))
        const intensity = clamp(volume / 100)
        const seed = phase(from, to)
        const pearls = Math.max(1, Math.round(angle * (1.32 + intensity * 1.37)))
        const hz = (.28 + .19 * intensity + .08 * seed) / (1. + angle * 1.55 / pearls)
        const i = count++ * stride
        records.set(a, i)
        records[i + 3] = angle
        records.set(tangent, i + 4)
        records[i + 7] = layer
        records[i + 8] = intensity
        records[i + 9] = seed
        records[i + 10] = Math.round(4096 * hz) / 4096
        records[i + 11] = pearls
      }
    }
    if (count) device.queue.writeBuffer(buffer, 0, records, 0, count * stride)
  }

  return {
    draw(pass: GPURenderPassEncoder, world: WorldState, siteId: string, vp: Float32Array,
      eye: V3, seconds: number, width: number, height: number, showAll: boolean) {
      if (previous !== world || previousSite !== siteId || previousAll !== showAll) {
        upload(world, siteId, showAll)
      }
      if (!count || width <= 0 || height <= 0) return
      params.set(vp, 0)
      params.set(eye, 16)
      params[19] = seconds % 4096
      params[20] = width * .5
      params[21] = height * .5
      params[22] = clamp(width / Math.max(1, globalThis.innerWidth || width), .75, 2)
      params[23] = clamp((Math.hypot(...eye) - 1.02) * 10)
      device.queue.writeBuffer(camera, 0, params)
      pass.setPipeline(pipeline)
      pass.setBindGroup(0, group)
      pass.setVertexBuffer(0, buffer)
      pass.draw((samples + 1) * 2, count)
    },
    dispose() {
      camera.destroy()
      buffer.destroy()
      previous = undefined
    },
  }
}
