/** A unit-radius, analytically intersected Earth. Y is north. Longitude zero faces Z.
 * Orbital maps and their sources are credited in public/globe/credits.txt.
 */
import {CloudClock} from './clouds.ts'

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
  // Only the legacy 4k map has an untreated cut at the Pacific date line.
  let width = textureDimensions(source).x;
  var cloud = textureLoad(source, p, 0).r;
  if (width == 4096u) {
    let u = (f32(p.x) + 0.5) / f32(width);
    let alt = textureLoad(source, vec2u((p.x + width / 4u) % width, p.y), 0).r;
    cloud = mix(alt, cloud, smoothstep(0.002, 0.024, min(u, 1.0-u)));
  }
  return vec2f(cloud, textureLoad(auxiliary, p, 0).r);
}
@fragment fn reduce(pixel: Pixel) -> @location(0) vec4f {
  return textureSample(source, filtering, pixel.xy * vec2f(0.5, -0.5) + 0.5);
}
`

const planetShader = triangle + /* wgsl */ `
struct Camera {
  eye: vec3f, cloudTurn: f32,
  focus: vec3f, halfHeight: f32,
  up: vec3f, aspect: f32,
  sun: vec3f, year: f32,
  otherYear: f32, divider: f32, screenShift: f32, hasPatch: f32,
  sharpness: vec4f,
}
override polarScale:f32=1.;
override linearTarget: bool = false;
@group(0) @binding(0) var<uniform> camera: Camera;
@group(0) @binding(1) var filtering: sampler;
@group(0) @binding(2) var earth: texture_2d<f32>;
@group(0) @binding(4) var regionMap: texture_2d<f32>;
@group(0) @binding(5) var<uniform> region: vec4f;
@group(0) @binding(3) var atmosphere: texture_2d<f32>;
@group(0) @binding(6) var initialEarth: texture_2d<f32>;
@group(0) @binding(7) var initialAtmosphere: texture_2d<f32>;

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
  let grid = vec2f(textureDimensions(earth));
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

// Relative path length through a shallow spherical shell, normalized at
// zenith. Unlike a plane-parallel secant, this has a finite horizon limit.
fn column(cosine: f32) -> f32 {
  return 2.0 / (sqrt(cosine * cosine + 0.0035) + cosine);
}

fn aerial(scene: vec3f, mu: f32, alignment: f32, mass: f32) -> vec3f {
  // Approximate single scattering. The short wavelengths are attenuated most
  // strongly and illumination at grazing incidence warms the lower limb.
  let through = exp(-vec3f(0.038, 0.073, 0.142) * mass);
  let rayleigh = 0.78 + 0.22 * alignment * alignment;
  let forward = pow(saturate(alignment), 9.0);
  let day = smoothstep(-0.16, 0.37, mu);
  let blue = vec3f(0.25, 0.54, 1.04) * rayleigh * (0.006 + day * 0.92);
  let haze = vec3f(0.40, 0.36, 0.27) * forward * day;
  let sunset = vec3f(0.78, 0.24, 0.056) * (0.24 + forward) * exp(-abs(mu + 0.018) * 24.0);
  return scene * through + (blue + haze + sunset) * (1.0 - through);
}

// The ocean mask comes from the blue excess in the composite. Preserve a
// muted tint on shallow shelves without projecting seabed relief onto waves.
fn waterLight(n: vec3f, view: vec3f, sun: vec3f, water: f32, mu: f32) -> vec3f {
  let halfVector = (view + sun) / max(length(view + sun), 1e-6);
  let cosine = saturate(dot(halfVector, n));
  if (cosine < 0.82 || water <= 0.0 || mu <= 0.0) { return vec3f(0); }

  // A rough glint has a tight core with a much broader tail. Coherent
  // patches of different roughness modulate both its width and its energy.
  let q = vec2f(n.x + 0.48 * n.z, n.y - 0.78 * n.z);
  let currents = noise(q * 45.0);
  let wind = currents.x + 0.48 * noise(q * 172.0 + currents.yz * 3.2).y;
  let variance = clamp(0.014 + wind * 0.017, 0.005, 0.029);
  let slope2 = 1.0 / (cosine * cosine) - 1.0;
  let core = exp(-slope2 / variance) * (0.0036 / variance);
  let halo = exp(-slope2 * 18.0) * 0.043;
  let fresnel = 1.0 + 32.0 * pow(1.0 - saturate(dot(halfVector, view)), 5.0);
  return vec3f(1.0, 0.969, 0.908) * (core + halo) * fresnel * water * smoothstep(0.0, 0.14, mu);
}

// Distance along an upward ray from the surface to a concentric shell.
// Rationalize the positive root to preserve short paths near the zenith.
fn shell(cosine: f32, height: f32) -> f32 {
  let dh = height * (2.0 + height);
  return dh / (sqrt(cosine * cosine + dh) + cosine);
}

struct Weather {
  cover: f32,
  shadow: f32,
  cloudLight: vec3f,
}

// Near either pole a small surface displacement can span most of a row.
// Sample a planar patch from the same hemisphere for the central cap and
// turn that patch about the polar axis with the rest of its weather layer.
fn cloudMask(p: vec3f, turn: f32, dx: vec2f, dy: vec2f) -> f32 {
  let uv = lonLat(p) - vec2f(turn, 0);
  var mapped = textureSampleGrad(atmosphere, filtering, uv, dx, dy).r;
  if (camera.sharpness.x < 1.) {
    mapped = mix(textureSampleGrad(initialAtmosphere, filtering, uv, dx, dy).r, mapped, camera.sharpness.x);
  }
  if (abs(p.y) <= 0.977) { return mapped; }
  let angle = turn * 6.2831853;
  let c = cos(angle);
  let s = sin(angle);
  let plane = vec2f(p.x * c - p.z * s, p.z * c + p.x * s);
  let anchor = select(vec2f(0.55, 0.78), vec2f(0.38, 0.20), p.y > 0.0);
  let scale = vec2f(2.0 * length(p.xz), 1);
  let footprint = max(length(dx * scale), length(dy * scale));
  let lod = log2(max(1.0, footprint * f32(textureDimensions(atmosphere).y)));
  let polar = textureSampleLevel(atmosphere, filtering, anchor + plane * vec2f(0.25, 0.318), lod).r;
  return mix(mapped, polar, smoothstep(0.977, 0.996, abs(p.y)));
}

fn clouds(n: vec3f, view: vec3f, sun: vec3f, facing: f32, mu: f32, fade: f32,
          dx: vec2f, dy: vec2f) -> Weather {
  if (fade <= 0.0) { return Weather(0, 0, vec3f(0)); }
  // Keep both decks periodic over one turn. A small shear varies by latitude.
  // The same wind is applied to the sun trace and the camera trace.
  let phase = camera.cloudTurn * 6.2831853;
  let wind = camera.cloudTurn + 0.004 * sin(8.0 * phase + n.y * 11.0);
  let shear = wind + 0.0013 * sin(13.0 * phase + n.y * 17.0);
  let low = 0.00095;  // effective height about 6 km
  let high = 0.00186; // about 12 km
  let deck = (n + view * shell(facing, low)) / (1.0 + low);
  let highDeck = (n + view * shell(facing, high)) / (1.0 + high);
  let lowShadow = (n + sun * shell(abs(mu), low)) / (1.0 + low);
  let highShadow = (n + sun * shell(abs(mu), high)) / (1.0 + high);
  let scale = vec2f(2.0 * length(n.xz), 1);
  let footprint = max(length(dx * scale), length(dy * scale));
  let texel = 1.0 / f32(textureDimensions(atmosphere).y);
  let step = 3.14159265 * max(texel * 1.7, footprint * 0.72);
  let body = cloudMask(deck, wind, dx, dy);
  let sunward = cloudMask(normalize(deck + sun * step), wind, dx, dy);
  let thin = cloudMask(highDeck, shear, dx, dy);
  let shade = cloudMask(lowShadow, wind, dx * 1.15, dy * 1.15);
  let upper = cloudMask(highShadow, shear, dx * 1.6, dy * 1.6);

  // Optical depth along the line of sight. Wisps remain translucent while
  // denser systems obscure both the ground and the city lights beneath.
  let density = saturate((body - 0.079) * 1.08);
  let veil = saturate((thin - 0.085) * 1.09);
  let depth = 1.42 * density * density + 0.19 * veil * veil;
  let cover = (1.0 - exp(-depth * (1.0 + 0.34 * (1.0 - facing)))) * fade;
  let shadow = (1.0 - exp(-2.02 * shade * shade - 0.32 * upper * upper)) * fade * smoothstep(0.0, 0.18, mu);
  let relief = clamp((body - sunward) * 0.84, -0.28, 0.18);
  let cloudColor = mix(vec3f(1.0, 0.46, 0.27), vec3f(0.93, 0.973, 1.0), smoothstep(-0.025, 0.24, mu));
  let lit = smoothstep(-0.10, 0.075, mu) * (0.25 + 0.85 * sqrt(saturate(mu + 0.018)));
  let brightness = (0.62 + 0.29 * body + relief) * lit;
  return Weather(cover, shadow, brightness * cloudColor + vec3f(0.004, 0.009, 0.018));
}

fn shade(n: vec3f, view: vec3f, uv: vec2f, dx: vec2f, dy: vec2f, sun: vec3f, year: f32) -> vec3f {
  let facing = saturate(dot(n, view));
  let mu = dot(n, sun);
  let altitude = length(camera.eye * vec3f(1, polarScale, 1)) - 1.0;
  let detail = 1.0 - smoothstep(0.06, 0.36, altitude);
  var micro = vec3f(0);
  if (detail > 0.0) { micro = localDetail(n, dx, dy) * detail; }

  let texel = 1.0 / vec2f(textureDimensions(earth));
  // Both daylight layers are July 2004 Blue Marble. Use the original
  // ~500 m data before the global texels spread across several pixels.
  // Longitude and latitude are geodetic for the oblate globe.
  let patchUV = ((uv - 0.5) * vec2f(360., -180.) - region.xy) * region.zw;
  let edge = max(abs(patchUV.x-0.5), abs(patchUV.y-0.5));
  let weight = camera.hasPatch * (1.-smoothstep(0.28,0.495,edge)) * (1.-smoothstep(0.22,1.2,altitude));
  micro *= 1.0 - weight;
  let terrainUV = uv + micro.xy * texel * 0.55;
  var atlas = textureSampleGrad(earth, filtering, terrainUV, dx, dy);
  if (camera.sharpness.x < 1.) {
    atlas = mix(textureSampleGrad(initialEarth, filtering, terrainUV, dx, dy), atlas, camera.sharpness.x);
  }
  if (weight > 0.) {
    let scale = vec2f(360., -180.) * region.zw;
    let local = textureSampleGrad(regionMap, filtering, patchUV, dx*scale, dy*scale);
    atlas = vec4f(mix(atlas.rgb,local.rgb,weight),atlas.a);
  }
  let water = smoothstep(0.014, 0.055, atlas.b - atlas.g) * (1.0 - smoothstep(0.26, 0.56, atlas.r));
  let shelf = smoothstep(0.23, 0.54, atlas.b);
  let ocean = vec3f(0.0018, 0.012, 0.050) + vec3f(0.002, 0.021, 0.032) * shelf;
  let land = pow(atlas.rgb, vec3f(1.68, 1.69, 1.74)) * vec3f(1.025, 0.99, 0.95);

  // Equal distances on a parallel span more longitude toward the poles.
  let east = normalize(vec3f(n.z, 1e-7, -n.x));
  let north = cross(n, east);
  let slopeUV = vec2f(0.5 * dot(sun, east) / max(length(n.xz), 0.21), -dot(sun, north));
  let shift = texel.y * slopeUV;
  let h0 = textureSampleGrad(earth, filtering, terrainUV - shift, dx, dy).a;
  let h1 = textureSampleGrad(earth, filtering, terrainUV + shift, dx, dy).a;
  let slope = clamp((h0 - h1) * 1.9, -0.40, 0.34);
  let relief = 1.0 + slope * (1.0 - weight * 0.79) + micro.z * 0.35 + micro.x * 0.1;
  let albedo = mix(land * relief, ocean, water);
  let glint = waterLight(n, view, sun, water, mu);

  // Clear the orbital shells before handing off to regional terrain.
  let weather = clouds(n, view, sun, facing, mu, smoothstep(0.06, 0.40, altitude), dx, dy);
  let cover = weather.cover;
  let irradiance = (0.16 + 0.95 * pow(saturate(mu), 0.62)) * smoothstep(-0.087, 0.12, mu);
  let direct = mix(vec3f(1.0, 0.48, 0.26), vec3f(1.0, 0.995, 0.985), smoothstep(0.0, 0.30, mu));
  let ground = (albedo * irradiance + glint) * direct * (1.0 - weather.shadow * 0.69);
  let moonlit = albedo * vec3f(0.008, 0.014, 0.029) + vec3f(0.00046, 0.0013, 0.0034);

  // The light mosaic covers modern infrastructure. Never project its road
  // and settlement pattern backwards into a historical reconstruction.
  let electrified = select(0.0, 1.0, year >= 2026.0);
  var night = vec3f(0.0);
  if (electrified > 0.0 && mu < 0.08) {
    let city = textureSampleGrad(atmosphere, filtering, uv, dx * 0.91, dy * 0.91).g;
    let glow = textureSampleGrad(atmosphere, filtering, uv, dx * 4.0, dy * 4.0).g;
    let light = pow(max(0.0, city - 0.011), 2.10 - electrified) * (1.0 - 0.82 * cover);
    let bloom = max(0.0, glow - 0.014) * (0.20 + 0.20 * cover);
    let strength = smoothstep(-0.08, 0.18, -mu) * electrified;
    let lamps = mix(vec3f(1.0, 0.412, 0.105), vec3f(1.0, 0.705, 0.384), smoothstep(0.33, 1.0, city));
    night = lamps * (light + bloom) * strength;
  }

  let scene = mix(ground + moonlit, weather.cloudLight, cover) + night;
  let mass = max(column(facing) - 0.69, 0.0) * (1.0 - 0.38 * cover * facing);
  return aerial(scene, mu, -dot(view, sun), mass);
}

@fragment fn orbit(pixel: Pixel) -> @location(0) vec4f {
  let fwd = normalize(camera.focus - camera.eye);
  let side = cross(fwd, camera.up);
  let fallbackUp = select(vec3f(0, 1, 0), vec3f(0, 0, 1), abs(fwd.y) > 0.9);
  let right = normalize(select(side, cross(fwd, fallbackUp), dot(side, side) < 1e-10));
  let up = cross(right, fwd);
  let ray = normalize(fwd + (pixel.xy.x * camera.aspect * right + (pixel.xy.y - camera.screenShift) * up) * camera.halfHeight);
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
    // The tangent path begins at the same optical mass as the inside
    // horizon. A thin exponential tail replaces the broad outer halo.
    let h = max(b - 1.0, 0.0);
    let mass = (column(0.0) - 0.69) * exp(-h * 420.0);
    color = aerial(color, dot(normalize(closest * axis), sun), dot(ray, sun), mass);
  }
  if (coverage > 0.0) {
    let year = select(camera.year, camera.otherYear, pixel.xy.x >= camera.divider);
    color = mix(color, shade(n, -ray, uv, dx, dy, sun, year), coverage);
  }
  let output = select(pow(max(color, vec3f(0)), vec3f(1.0/2.2)), color, linearTarget);
  return vec4f(output, 1);
}
`

// Decode to the intended GPU size up front. Some decoders accept resize
// options but return a native-size bitmap. Scale that one raster explicitly
// rather than silently allocating a full set of large mobile texture mips.
export async function mapBitmap(blob:Blob,width?:number,height?:number){
  const options:ImageBitmapOptions={colorSpaceConversion:'none'}
  if(width&&height){
    options.resizeWidth=width
    options.resizeHeight=height
    options.resizeQuality='medium'
  }
  const image=await createImageBitmap(blob,options)
  if(!width||!height||image.width===width&&image.height===height)return image
  try{
    const surface=new OffscreenCanvas(width,height)
    const context=surface.getContext('2d',{alpha:false})
    if(!context)throw Error('Unable to scale geographic image')
    context.drawImage(image,0,0,width,height)
    return surface.transferToImageBitmap()
  }finally{image.close()}
}

async function fetchMap(name: string, preview=false) {
  const result = await fetch(preview?`/preview/${name}.webp`:`./globe/${name}.jpg`)
  if (!result.ok) throw new Error(`Orbital map ${name} returned ${result.status}`)
  return result.blob()
}

/** Pack four source maps into two GPU textures, then downsample every mip on
 * the GPU. At 8192 × 4096 the two mip chains occupy 256 MiB in total.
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
  const stripHeight = Math.min(256, height)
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

type RegionalSheet={texture:GPUTextureView,transform:GPUBuffer}
export async function createGlobe(device: GPUDevice, format: GPUTextureFormat, samples=1, sheet?:Promise<RegionalSheet>, mobile=false) {
  // Jerusalem shares a reversed-Z render pass with the surveyed terrain,
  // even when rasterization uses a single sample. Keep the WGS84 polar
  // radius and the matching depth format independent of antialiasing.
  const withTerrain = Boolean(sheet) || samples > 1
  const drawShader = device.createShaderModule({label: 'Earth', code: planetShader})
  const uploadShader = device.createShaderModule({label: 'Orbital maps', code: mipmapShader})
  function pipeline(label: string, entryPoint: string, target: GPUTextureFormat) {
    const module = entryPoint === 'orbit' ? drawShader : uploadShader
    const constants = entryPoint === 'orbit' ? {linearTarget: Number(format.endsWith('-srgb')),polarScale:withTerrain?1/(1-1/298.257223563):1} : undefined
    return device.createRenderPipelineAsync({
      label, layout: 'auto',
      multisample:{count:entryPoint==='orbit'?samples:1},
      depthStencil:entryPoint==='orbit'&&withTerrain?{format:'depth32float',depthWriteEnabled:false,depthCompare:'always'}:undefined,
      vertex: {module, entryPoint: 'fullscreen'},
      fragment: {module, entryPoint, targets: [{format: target}], constants},
    })
  }
  const sampler = device.createSampler({
    minFilter: 'linear', magFilter: 'linear', mipmapFilter: 'linear', addressModeU: 'repeat', maxAnisotropy: mobile ? 1 : 4,
  })
  const sources=(preview:boolean)=>Promise.all(['earth','relief','clouds','night'].map(name=>fetchMap(name,preview)))
  const [orbit, terrain, masks, reduceRGBA, reduceRG, maps, patch] = await Promise.all([
    pipeline('Earth', 'orbit', format),
    pipeline('Terrain', 'terrain', 'rgba8unorm'),
    pipeline('Clouds and lights', 'masks', 'rg8unorm'),
    pipeline('Terrain mips', 'reduce', 'rgba8unorm'),
    pipeline('Mask mips', 'reduce', 'rg8unorm'),
    sources(!!sheet),sheet,
  ])

  // Fetch concurrently, but never hold all four decoded 8k maps (512 MiB
  // as RGBA) at once. Release the first pair before decoding the second.
  async function upload(primary: Blob, secondary: Blob, pack: GPURenderPipeline,
    reduce: GPURenderPipeline, textureFormat: GPUTextureFormat) {
    const pair = await Promise.allSettled([primary, secondary].map(
      blob => mobile ? mapBitmap(blob,2048,1024) : mapBitmap(blob)))
    const [first, second] = pair
    let resized: ImageBitmap | undefined
    try {
      if (first.status === 'rejected') throw first.reason
      if (second.status === 'rejected') throw second.reason
      const image = first.value
      const auxiliary = second.value
      // Only the original lights need resampling to match the cloud map.
      // Matched 8k sources pass through at native resolution.
      if (textureFormat === 'rg8unorm' && (image.width !== auxiliary.width || image.height !== auxiliary.height)) {
        resized = await createImageBitmap(auxiliary, {
          resizeWidth: image.width, resizeHeight: image.height, colorSpaceConversion: 'none',
        })
      }
      return packMap(device, sampler, pack, reduce, textureFormat, image, resized ?? auxiliary)
    } finally {
      resized?.close()
      for (const result of pair) if (result.status === 'fulfilled') result.value.close()
    }
  }
  async function packed(maps:Blob[]){
    const surface = await upload(maps[0], maps[1], terrain, reduceRGBA, 'rgba8unorm')
    try {
      const atmosphere = await upload(maps[2], maps[3], masks, reduceRG, 'rg8unorm')
      return {surface,atmosphere}
    } catch (error) {
      surface.destroy()
      throw error
    }
  }
  let current=await packed(maps)
  let previous:typeof current|undefined
  let requested=mobile||!sheet,disposed=false,started=0
  const data = new Float32Array(24)
  data[20]=1
  data[19] = patch?1:0
  const clouds = new CloudClock()
  const camera = device.createBuffer({
    label: 'Orbital camera', size: data.byteLength,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  })
  const bind = ({surface,atmosphere}:typeof current,old=current)=>device.createBindGroup({
    label: 'Orbital maps', layout: orbit.getBindGroupLayout(0), entries: [
      {binding: 0, resource: {buffer: camera}},
      {binding: 1, resource: sampler},
      {binding: 2, resource: surface.createView()},
      {binding: 3, resource: atmosphere.createView()},
      {binding: 4, resource: patch?.texture??surface.createView()},
      {binding: 5, resource: {buffer:patch?.transform??camera,size:16}},
      {binding: 6, resource: old.surface.createView()},
      {binding: 7, resource: old.atmosphere.createView()},
    ],
  })
  let patchView=patch?.texture
  let globals=bind(current)
  function release(pair:typeof current){
    pair.surface.destroy();pair.atmosphere.destroy()
  }
  // An automatic descent needs only the compact orbital textures. Fetch
  // the full set when the visitor stays in orbit, keeping the cloud phase.
  async function refine(){
    if(requested||disposed)return
    requested=true
    try{
      const maps=await sources(false)
      if(disposed)return
      const next=await packed(maps)
      await device.queue.onSubmittedWorkDone()
      if(disposed){release(next);return}
      previous=current;current=next
      globals=bind(current,previous)
      started=performance.now()
    }catch(error){
      console.warn('Keeping compact orbital maps',error)
    }
  }
  function fade(){
    if(patch?.texture!==patchView){
      patchView=patch?.texture
      globals=bind(current,previous)
    }
    if(!previous)return
    data[20]=Math.min(1,(performance.now()-started)/650)
    if(data[20]>=1){
      globals=bind(current)
      release(previous);previous=undefined
    }
  }
  return {
    refine,fade,
    get cloudSeconds() { return clouds.seconds },
    get bytes() {
      const total = (pair: typeof current) => (pair.surface.width*pair.surface.height*4+
        pair.atmosphere.width*pair.atmosphere.height*2)*4/3
      return Math.ceil(total(current)+(previous?total(previous):0))
    },
    // Keep the old positional API. Simulation dates and rates can change
    // discontinuously, including while the camera is in flight.
    draw(pass: GPURenderPassEncoder, _simulationSeconds: number, eye: V3, target: V3, up: V3,
      fovY: number, aspect: number, sunDir: V3, year = 0, screenShift=0, otherYear=year, split=1) {
      data.set(eye, 0)
      data[3] = clouds.advance()
      data.set(target, 4)
      data[7] = Math.tan(fovY * 0.5)
      data.set(up, 8)
      data[11] = aspect
      data.set(sunDir, 12)
      data[15] = year
      data[16] = otherYear
      data[17] = split * 2 - 1
      data[18] = screenShift
      device.queue.writeBuffer(camera, 0, data)
      pass.setPipeline(orbit)
      pass.setBindGroup(0, globals)
      pass.draw(3)
    },
    dispose() {
      disposed=true
      camera.destroy()
      release(current)
      if(previous)release(previous)
    },
  }
}
