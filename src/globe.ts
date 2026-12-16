/** A unit-radius, analytically intersected Earth. Y is north. Longitude zero faces Z.
 * Orbital imagery is local, unmodified and credited in public/globe/credits.txt.
 */
type V3 = [number, number, number]

const triangle = /* wgsl */ `
struct Pixel {
  @builtin(position) position: vec4f,
  @location(0) xy: vec2f,
}

@vertex fn fullscreen(@builtin(vertex_index) i: u32) -> Pixel {
  let xy = vec2f(f32((i << 1u) & 2u), f32(i & 2u)) * 2.0 - 1.0;
  return Pixel(vec4f(xy, 0, 1), xy);
}
`

const mipmapShader = triangle + /* wgsl */ `
@group(0) @binding(0) var source: texture_2d<f32>;
@group(0) @binding(1) var filtering: sampler;
@group(0) @binding(2) var auxiliary: texture_2d<f32>;

fn sourcePixel(pixel: Pixel) -> vec2u {
  return vec2u(pixel.position.xy) % textureDimensions(source);
}
@fragment fn terrain(pixel: Pixel) -> @location(0) vec4f {
  let p = sourcePixel(pixel);
  return vec4f(textureLoad(source, p, 0).rgb, textureLoad(auxiliary, p, 0).r);
}
@fragment fn masks(pixel: Pixel) -> @location(0) vec2f {
  let p = sourcePixel(pixel);
  // Adjacent swaths at the Pacific date line were observed hours apart.
  // Continue a second cloud sample across this seam to avoid a visible cut.
  let width = textureDimensions(source).x;
  let u = (f32(p.x) + 0.5) / f32(width);
  let alt = textureLoad(source, vec2u((p.x + width / 4u) % width, p.y), 0).r;
  let cloud = mix(alt, textureLoad(source, p, 0).r, smoothstep(0.002, 0.024, min(u, 1.0-u)));
  return vec2f(cloud, textureLoad(auxiliary, p, 0).r);
}
@fragment fn reduce(pixel: Pixel) -> @location(0) vec4f {
  return textureSample(source, filtering, pixel.xy * vec2f(0.5, -0.5) + 0.5);
}
`

const planetShader = triangle + /* wgsl */ `
struct Camera {
  eye: vec3f, time: f32,
  focus: vec3f, halfHeight: f32,
  up: vec3f, aspect: f32,
  sun: vec3f, year: f32,
}
override polarScale:f32=1.;
override linearTarget: bool = false;
@group(0) @binding(0) var<uniform> camera: Camera;
@group(0) @binding(1) var filtering: sampler;
@group(0) @binding(2) var earth: texture_2d<f32>;
@group(0) @binding(3) var atmosphere: texture_2d<f32>;

fn hash(seed: vec2f) -> vec3f {
  var p = fract(seed.xyx * vec3f(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yzz) * p.zyx);
}

// Each cell carries a star at a fixed direction on the celestial sphere.
// The Gaussian footprint stays close to one screen pixel at every FOV.
fn stars(coord: vec2f, density: f32, pixelWidth: f32, size: f32) -> vec3f {
  // Keep longitudinal cells near-square even looking into a pole.
  let row = coord.y * density;
  let cells = max(1.0, round(6.2831853 * density * cos((floor(row) + 0.5) / density)));
  let xy = vec2f((coord.x * 0.159154943 + 0.5) * cells, row);
  let seed = hash(floor(xy));
  let px = min(pixelWidth * density, 0.10);
  let offset = (fract(xy) - (seed.xy * 0.68 + 0.16)) / max(px, 1e-5);
  let intensity = pow(seed.z, 7.0);
  let radius = size * (0.42 + 0.375 * intensity);
  // Convolve the spot with a pixel footprint to suppress flicker while orbiting.
  let area = radius * radius;
  let r2 = dot(offset, offset) / (area + 0.16);
  let light = exp(-r2) * area / (area + 0.16) + (0.015 * intensity) * exp(-r2 * 0.075);
  let color = mix(vec3f(0.4, 0.68, 1.0), vec3f(1.0, 0.85, 0.62), seed.x);
  return color * light * intensity;
}

fn sky(ray: vec3f, pixelWidth: f32, impact: f32) -> vec3f {
  let uv = vec2f(atan2(ray.x, ray.z), asin(clamp(ray.y, -1.0, 1.0)));
  let band = dot(ray, vec3f(0.61, 0.78, -0.11));
  let scattered = exp(-band * band * 7.5);
  let depth = exp(-max(0.0, impact - 1.0) * 2.2);
  let dark = vec3f(0.00021, 0.00055, 0.0016)
           + vec3f(0.00015, 0.00046, 0.0011) * scattered
           + vec3f(0.00018, 0.00069, 0.00165) * depth;
  let dust = stars(uv, 79.57747, pixelWidth, 0.72);
  let bright = stars(uv, 18.46197, pixelWidth, 1.22);
  return dark + dust * (0.16 + 0.29 * scattered) + bright * 0.98;
}

fn lonLat(n: vec3f) -> vec2f {
  return vec2f(atan2(n.x, n.z) * 0.159154943, -asin(clamp(n.y, -1.0, 1.0)) * 0.318309886) + 0.5;
}
fn gradient(d: vec2f) -> vec2f {
  // Shortest path across the antimeridian, preserving the chosen mip level.
  return vec2f(d.x - round(d.x), d.y);
}

// Seamless local detail during the last few hundred kilometres of descent.
// Perturb each geographic coordinate by less than one source texel.
fn noise(q: vec2f) -> vec3f {
  let p = floor(q);
  let f = fract(q);
  let w = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(p), hash(p + vec2f(1.0, 0.0)), w.x),
    mix(hash(p + vec2f(0.0, 1.0)), hash(p + vec2f(1.0, 1.0)), w.x), w.y
  ) - 0.5;
}
fn localDetail(n: vec3f, dx: vec2f, dy: vec2f) -> vec3f {
  let grid = vec2f(8192.0, 4096.0);
  let footprint = max(length(dx * grid), length(dy * grid));
  let q = vec2f(n.x + n.z * 0.54, n.y - n.z * 0.73) * 1400.0;
  let coarse = noise(q);
  let fine = noise(q * 2.31 + coarse.xy * 1.95);
  let ridges = noise(q * 5.78 + coarse.yz * 3.65 + fine.xy * 2.9);
  let grain = noise(q * 13.7 + fine.xy * 5.9 + ridges.xz * 2.5);
  return coarse * 0.61
       + fine * 0.44 * (1.0 - smoothstep(0.18, 0.60, footprint))
       + ridges * 0.37 * (1.0 - smoothstep(0.08, 0.28, footprint))
       + grain * 0.32 * (1.0 - smoothstep(0.025, 0.13, footprint));
}

fn shade(n: vec3f, view: vec3f, uv: vec2f, dx: vec2f, dy: vec2f, sun: vec3f) -> vec3f {
  let facing = saturate(dot(n, view));
  let mu = dot(n, sun);
  let daylight = smoothstep(-0.16, 0.23, mu);
  let energy = (0.28 + 0.88 * sqrt(saturate(mu))) * daylight;

  // The map is sampled as data. The blue excess distinguishes open water,
  // making the specular response and bathymetric tint specific to oceans.
  let altitude = length(camera.eye) - 1.0;
  let detail = 1.0 - smoothstep(0.07, 0.68, altitude);
  var micro = vec3f(0);
  if (detail > 0.0) {
    micro = localDetail(n, dx, dy) * detail;
  }
  let texel = 1.0 / vec2f(textureDimensions(earth));
  let terrainUV = uv + micro.xy * texel * 0.87;
  let atlas = textureSampleGrad(earth, filtering, terrainUV, dx, dy);
  let water = smoothstep(0.012, 0.058, atlas.b - atlas.g) * (1.0 - smoothstep(0.31, 0.70, atlas.r));
  let shelf = min(0.55, atlas.b * 0.58 + atlas.g * 0.78);
  let ocean = vec3f(0.018, 0.09, 0.205) + vec3f(0.09, 0.70, 0.72) * shelf;
  let land = pow(atlas.rgb, vec3f(0.69, 0.63, 0.72)) * vec3f(1.02, 1.04, 0.98);
  let east = normalize(vec3f(n.z, 1e-7, -n.x));
  let north = cross(n, east);
  let slopeUV = texel * vec2f(dot(sun, east), -dot(sun, north));
  let nextHeight = textureSampleGrad(earth, filtering, terrainUV + slopeUV, dx, dy).a;
  let slope = clamp((atlas.a - nextHeight) * 4.1, -0.45, 0.45);
  let textureRelief = 1.0 + slope + micro.z * 0.42 + micro.x * 0.12;
  let albedo = pow(mix(land, ocean, water), vec3f(2.15)) * mix(textureRelief, 1.0 + micro.z * 0.08, water);

  // Intersections of ground-to-eye and ground-to-sun rays with the cloud
  // shell give real parallax and displaced shadows on the surface.
  let cloudAltitude = 0.0025;
  let radiusDelta = cloudAltitude * (2.0 + cloudAltitude);
  let parallax = sqrt(facing * facing + radiusDelta) - facing;
  let shadePath = sqrt(mu * mu + radiusDelta) - abs(mu);
  let wind = vec2f(fract(camera.time * 0.00026), 0.0);
  let deckUV = lonLat((n + view * parallax) / (1.0 + cloudAltitude)) - wind;
  let shadowUV = lonLat((n + sun * shadePath) / (1.0 + cloudAltitude)) - wind;
  let cloudOpacity = smoothstep(0.055, 0.63, altitude);
  var density = textureSampleGrad(atmosphere, filtering, deckUV, dx, dy).r;
  var shadow = textureSampleGrad(atmosphere, filtering, shadowUV, dx, dy).r * cloudOpacity;
  if (abs(n.y) > 0.977) {
    // Change projection on the final polar cap to avoid pinched texels.
    let pole = smoothstep(0.977, 0.998, abs(n.y));
    let polarClouds = textureSampleLevel(atmosphere, filtering, n.xz * 0.76 + vec2f(0.56, 0.23) - wind,
                                        log2(max(1.0, altitude * 2.1))).r;
    density = mix(density, polarClouds, pole);
    shadow = mix(shadow, polarClouds * cloudOpacity, pole);
  }
  let cover = density * (0.55 * density + 0.14) * cloudOpacity;
  let cloudColor = mix(vec3f(1.1, 0.63, 0.38), vec3f(0.92, 0.97, 1.0), smoothstep(0.0, 0.28, mu));

  let alignment = saturate(dot(view + sun, n) / max(length(view + sun), 1e-6));
  let sparkle = pow(alignment, 250.0) * 0.55 + pow(alignment, 34.0) * 0.115;
  let glint = vec3f(1.0, 0.93, 0.82) * sparkle * water;
  let ground = (albedo + glint) * (1.0 - shadow * 0.49);
  let sunlit = mix(ground, cloudColor, cover) * energy;
  let moonlit = albedo * vec3f(0.009, 0.018, 0.042) + vec3f(0.001, 0.003, 0.009);

  // Use the brightest metropolitan cores first, then fill out smaller
  // settlements as the power grid expands. This is a visual approximation.
  let electrified = smoothstep(1878.0, 2020.0, camera.year);
  var night = vec3f(0.0);
  if (electrified > 0.0 && mu < 0.08) {
    let city = textureSampleGrad(atmosphere, filtering, uv, dx * 0.86, dy * 0.86).g;
    let glow = textureSampleGrad(atmosphere, filtering, uv, dx * 3.75, dy * 3.75).g;
    let light = pow(max(0.0, city - 0.012), 1.95 - electrified) + max(0.0, glow - 0.019) * 0.22;
    let strength = smoothstep(-0.08, 0.20, -mu) * electrified * (1.0 - 0.72 * cover);
    night = vec3f(1.64, 0.715, 0.155) * light * strength;
  }
  let limb = 1.0 - facing;
  let haze = pow(limb, 2.9) * 0.46 + pow(limb, 14.0) * 0.6;
  let airLight = smoothstep(-0.31, 0.42, mu);
  let air = vec3f(0.13, 0.495, 1.0) * (airLight * 0.93 + 0.07);
  let globe = mix(sunlit + moonlit + night, air, saturate(haze));
  return globe + vec3f(0.004, 0.018, 0.045) * energy;
}

@fragment fn orbit(pixel: Pixel) -> @location(0) vec4f {
  let fwd = normalize(camera.focus - camera.eye);
  let side = cross(fwd, camera.up);
  let fallbackUp = select(vec3f(0, 1, 0), vec3f(0, 0, 1), abs(fwd.y) > 0.9);
  let right = normalize(select(side, cross(fwd, fallbackUp), dot(side, side) < 1e-10));
  let up = cross(right, fwd);
  let ray = normalize(fwd + (pixel.xy.x * camera.aspect * right + pixel.xy.y * up) * camera.halfHeight);
  let sun = normalize(camera.sun);
  let rayWidth = length(dpdy(ray));
  // Transform the ray, not the camera projection, for the WGS84 ellipsoid.
  let axis = vec3f(1.,polarScale,1.);
  let scaledRay = normalize(ray*axis);
  let origin = camera.eye*axis;
  let t = max(-dot(origin, scaledRay), 0.0);
  let closest = origin + scaledRay * t;
  let b = length(closest);
  let edge = max(fwidth(b) * 0.59, 0.000001);
  let coverage = 1.0 - smoothstep(1.0-edge, 1.0+edge, b);
  let n = normalize((closest - scaledRay * sqrt(max(0.0, 1.0 - b*b)))*axis);
  let uv = lonLat(n);
  let dx = gradient(dpdx(uv));
  let dy = gradient(dpdy(uv));
  var color = vec3f(0);
  if (coverage < 1.0) {
    color = sky(ray, rayWidth, b);
    // Two scale heights approximate the bright lower atmosphere and the
    // wider, softer glow of the upper atmosphere along grazing rays.
    let h = max(b - 1.0, 0.0);
    let illumination = smoothstep(-0.30, 0.50, dot(normalize(closest), sun));
    let inner = vec3f(0.15, 0.60, 1.16) * exp(-h * 126.0);
    let outer = vec3f(0.013, 0.095, 0.285) * exp(-h * 35.0);
    color += (inner + outer) * (illumination * 0.94 + 0.06);
  }
  if (coverage > 0.0) {
    color = mix(color, shade(n, -ray, uv, dx, dy, sun), coverage);
  }
  let output = select(pow(max(color, vec3f(0)), vec3f(1.0/2.2)), color, linearTarget);
  return vec4f(output, 1);
}
`

async function decode(name: string) {
  const result = await fetch(`./globe/${name}.jpg`)
  if (!result.ok) throw new Error(`Orbital map ${name} returned ${result.status}`)
  const size = name === 'night' ? {resizeWidth: 4096, resizeHeight: 2048} : {}
  return createImageBitmap(await result.blob(), {colorSpaceConversion: 'none', ...size})
}

/** Pack four source maps into two GPU textures, then downsample every mip on
 * the GPU. Reusing small staging strips keeps texture allocations under 110 MB.
 */
function packMap(device: GPUDevice, sampler: GPUSampler,
  pack: GPURenderPipeline, reduce: GPURenderPipeline, format: GPUTextureFormat,
  image: ImageBitmap, auxiliary: ImageBitmap) {
  const {width, height} = image
  if (width !== auxiliary.width || height !== auxiliary.height) {
    throw new Error('Orbital texture dimensions do not match')
  }
  const mipLevelCount = 1 + Math.floor(Math.log2(Math.max(width, height)))
  const texture = device.createTexture({
    label: pack.label, size: [width, height], format, mipLevelCount,
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT,
  })
  const stripHeight = format === 'rgba8unorm' ? 448 : 192
  const staging = () => device.createTexture({
    label: 'Orbital upload strip', size: [width, stripHeight], format: 'rgba8unorm',
    usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT,
  })
  const src = staging()
  const aux = staging()
  try {
    const sources = device.createBindGroup({layout: pack.getBindGroupLayout(0), entries: [
      {binding: 0, resource: src.createView()}, {binding: 2, resource: aux.createView()},
    ]})
    let previous = texture.createView({baseMipLevel: 0, mipLevelCount: 1})
    for (let top = 0; top < height; top += stripHeight) {
      const size: [number, number] = [width, Math.min(stripHeight, height - top)]
      const origin: [number, number] = [0, top]
      device.queue.copyExternalImageToTexture({source: image, origin}, {texture: src}, size)
      device.queue.copyExternalImageToTexture({source: auxiliary, origin}, {texture: aux}, size)
      const cmd = device.createCommandEncoder({label: pack.label})
      const draw = cmd.beginRenderPass({colorAttachments: [
        {view: previous, loadOp: top ? 'load' : 'clear', storeOp: 'store', clearValue: [0, 0, 0, 1]},
      ]})
      draw.setViewport(0, top, width, size[1], 0, 1)
      draw.setPipeline(pack)
      draw.setBindGroup(0, sources)
      draw.draw(3)
      draw.end()
      device.queue.submit([cmd.finish()])
    }
    const commands = device.createCommandEncoder({label: `${pack.label} mipmaps`})
    for (let level = 1; level < mipLevelCount; ++level) {
      const view = texture.createView({baseMipLevel: level, mipLevelCount: 1})
      const pass = commands.beginRenderPass({colorAttachments: [
        {view, loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 1]},
      ]})
      pass.setPipeline(reduce)
      pass.setBindGroup(0, device.createBindGroup({layout: reduce.getBindGroupLayout(0), entries: [
        {binding: 0, resource: previous}, {binding: 1, resource: sampler},
      ]}))
      pass.draw(3)
      pass.end()
      previous = view
    }
    device.queue.submit([commands.finish()])
    return texture
  } catch (error) {
    texture.destroy()
    throw error
  } finally {
    src.destroy()
    aux.destroy()
  }
}

export async function createGlobe(device: GPUDevice, format: GPUTextureFormat, samples=1) {
  const drawShader = device.createShaderModule({label: 'Earth', code: planetShader})
  const uploadShader = device.createShaderModule({label: 'Orbital maps', code: mipmapShader})
  function pipeline(label: string, entryPoint: string, target: GPUTextureFormat) {
    const module = entryPoint === 'orbit' ? drawShader : uploadShader
    const constants = entryPoint === 'orbit' ? {linearTarget: Number(format.endsWith('-srgb')),polarScale:samples>1?1/(1-1/298.257223563):1} : undefined
    return device.createRenderPipelineAsync({
      label, layout: 'auto',
      multisample:{count:entryPoint==='orbit'?samples:1},
      depthStencil:entryPoint==='orbit'&&samples>1?{format:'depth32float',depthWriteEnabled:false,depthCompare:'always'}:undefined,
      vertex: {module, entryPoint: 'fullscreen'},
      fragment: {module, entryPoint, targets: [{format: target}], constants},
    })
  }
  const sampler = device.createSampler({
    minFilter: 'linear', magFilter: 'linear', mipmapFilter: 'linear', addressModeU: 'repeat', maxAnisotropy: 4,
  })
  const maps = ['earth', 'relief', 'clouds', 'night'].map(decode)
  const [orbit, terrain, masks, reduceRGBA, reduceRG, images] = await Promise.all([
    pipeline('Earth', 'orbit', format),
    pipeline('Terrain', 'terrain', 'rgba8unorm'),
    pipeline('Clouds and lights', 'masks', 'rg8unorm'),
    pipeline('Terrain mips', 'reduce', 'rgba8unorm'),
    pipeline('Mask mips', 'reduce', 'rg8unorm'),
    Promise.all(maps),
  ]).catch(async error => {
    for (const result of await Promise.allSettled(maps)) {
      if (result.status === 'fulfilled') result.value.close()
    }
    throw error
  })
  let surface: GPUTexture | undefined
  let atmosphere: GPUTexture
  try {
    surface = packMap(device, sampler, terrain, reduceRGBA, 'rgba8unorm', images[0], images[1])
    atmosphere = packMap(device, sampler, masks, reduceRG, 'rg8unorm', images[2], images[3])
  } catch (error) {
    surface?.destroy()
    throw error
  } finally {
    for (const source of images) source.close()
  }
  const data = new Float32Array(16)
  const camera = device.createBuffer({
    label: 'Orbital camera', size: data.byteLength,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  })
  const globals = device.createBindGroup({
    label: 'Orbital maps', layout: orbit.getBindGroupLayout(0), entries: [
      {binding: 0, resource: {buffer: camera}},
      {binding: 1, resource: sampler},
      {binding: 2, resource: surface.createView()},
      {binding: 3, resource: atmosphere.createView()},
    ],
  })
  return {
    draw(pass: GPURenderPassEncoder, seconds: number, eye: V3, target: V3, up: V3,
      fovY: number, aspect: number, sunDir: V3, year = 0) {
      data.set(eye, 0)
      data[3] = seconds
      data.set(target, 4)
      data[7] = Math.tan(fovY * 0.5)
      data.set(up, 8)
      data[11] = aspect
      data.set(sunDir, 12)
      data[15] = year
      device.queue.writeBuffer(camera, 0, data)
      pass.setPipeline(orbit)
      pass.setBindGroup(0, globals)
      pass.draw(3)
    },
    dispose() {
      camera.destroy()
      surface?.destroy()
      atmosphere.destroy()
    },
  }
}
