import type { V3 } from './mesh'

/** Use the same sRGB haze for the distant landscape and the base of the sky. */
export const skyHorizonWGSL = /* wgsl */ `
fn skyHorizon(ray: vec3f, sun: vec3f, daylight: f32, cloud: f32, fog: f32, wind: f32) -> vec3f {
  let h = sun.y;
  let day = smoothstep(-0.15, 0.17, h);
  let evening = smoothstep(-0.22, -0.045, h) * (1.0 - smoothstep(0.04, 0.43, h));
  let facing = saturate(dot(ray.xz, sun.xz) * 0.5 + 0.5);
  let glow = facing * facing;
  let noonTint = vec3f(0.735, 0.835, 0.879) + vec3f(0.145, 0.087, 0.02) * glow;
  let light = mix(vec3f(0.09, 0.145, 0.235), noonTint, day);
  let dusk = mix(vec3f(0.53, 0.44, 0.55), vec3f(1.0, 0.704, 0.409), glow);
  let clear = mix(light, dusk, evening * (0.84 + 0.16 * facing));
  let storm = smoothstep(0.51, 0.91, wind) * cloud;
  let grey = mix(vec3f(0.088, 0.128, 0.185), vec3f(0.753, 0.793, 0.822),
                 saturate(0.61 * day + 0.43 * daylight)) * (1.0 - storm * 0.3);
  return mix(clear, grey, saturate(cloud * cloud * 0.68 + fog * 0.66 + storm * 0.26));
}
`

// Build a repeatable 3D weather volume once on the GPU. The channels contain
// independent broad shape, intermediate detail, and smaller cellular billows.
const volumeWGSL = /* wgsl */ `
@group(0) @binding(0) var volume: texture_storage_3d<rgba8unorm, write>;

fn lattice(p: vec3i, period: i32) -> vec3f {
  let cell = vec3u((p + period) % period);
  var h = (cell * vec3u(7693, 9049, 4591) + vec3u(6577, 9563, 1597));
  h = ((h ^ (h.yzx << vec3u(11))) * 0x7feb352du) + h.zxy;
  h = (h ^ (h.zxy >> vec3u(15))) * 0x846ca68bu;
  return vec3f(h ^ (h >> vec3u(16))) * 2.3283064e-10;
}

fn value(p: vec3f, period: i32) -> f32 {
  let q = p * f32(period);
  let cell = vec3i(floor(q));
  let f = fract(q);
  let v = f*f*(3.0-2.0*f);
  let a = mix(lattice(cell,period).x, lattice(cell+vec3i(1,0,0),period).x, v.x);
  let b = mix(lattice(cell+vec3i(0,1,0),period).x, lattice(cell+vec3i(1,1,0),period).x, v.x);
  let c = mix(lattice(cell+vec3i(0,0,1),period).x, lattice(cell+vec3i(1,0,1),period).x, v.x);
  let d = mix(lattice(cell+vec3i(0,1,1),period).x, lattice(cell+vec3i(1,1,1),period).x, v.x);
  return mix(mix(a,b,v.y), mix(c,d,v.y), v.z);
}

fn billow(p: vec3f) -> f32 {
  let q = p * 8.0;
  let cell = vec3i(floor(q));
  let f = fract(q);
  var d = 2.0;
  for (var i = 0; i < 27; i++) {
    let offset = vec3i(i%3, (i/3)%3, i/9) - 1;
    let r = vec3f(offset) + 0.12 + 0.76*lattice(cell+offset,8) - f;
    d = min(d, dot(r,r));
  }
  return saturate(1.21 - 1.44 * sqrt(d));
}

@compute @workgroup_size(4,4,4)
fn fill(@builtin(global_invocation_id) id: vec3u) {
  let p = (vec3f(id)+0.5) * (1.0/64.0);
  let broad = value(p,4);
  let body = value(p.yzx,9);
  let eddies = mix(value(p.zxy,17), value(p,31), 0.37);
  textureStore(volume,id,vec4f(broad,body,eddies,billow(p)));
}
`

const skyWGSL = skyHorizonWGSL + /* wgsl */ `
override compactSky:bool=false;
struct Sky {
  eye: vec3f, halfFov: f32,
  focus: vec3f, aspect: f32,
  sun: vec3f, daylight: f32,
  seconds: f32, cloud: f32, fog: f32, wind: f32,
}
@group(0) @binding(0) var<uniform> sky: Sky;
@group(0) @binding(1) var field: texture_3d<f32>;
@group(0) @binding(2) var filtering: sampler;

struct Pixel {
  @builtin(position) position: vec4f,
  @location(0) direction: vec3f,
}

@vertex fn screen(@builtin(vertex_index) i: u32) -> Pixel {
  let uv = vec2f(f32((i << 1u) & 2u), f32(i & 2u)) * 2.0 - 1.0;
  let front = normalize(sky.focus - sky.eye);
  let side = cross(front, vec3f(0,1,0));
  let right = normalize(select(side,vec3f(1,0,0),dot(side,side)<1e-12));
  let up = cross(right,front);
  let ray = front + (uv.x * sky.aspect * right + uv.y * up) * sky.halfFov;
  return Pixel(vec4f(uv,select(1.,0.,compactSky),1.), ray);
}

fn sampleCloud(p: vec3f) -> vec4f {
  return textureSampleLevel(field,filtering,p,0.0);
}

fn sparkle(uv: vec2f, pixelSize: f32, time: f32) -> vec3f {
  let p = floor(uv);
  var h = fract(p.xyx * vec3f(0.1071,0.1099,0.1031));
  h += dot(h,h.zxy + 19.19);
  let r = fract((h.xyx + h.zzy) * h.yxz);
  let position = (fract(uv) - 0.18 - 0.64 * r.xy) / max(pixelSize, 0.015);
  let radius = 0.41 + 0.31 * r.z;
  let d = dot(position,position) / (radius*radius);
  let brightness = pow(r.z, 8.0) * (0.79 + 0.18*sin(time*2.0 + 340.0*r.y));
  let tint = mix(vec3f(0.57,0.72,1), vec3f(1,0.85,0.69), r.x);
  return tint * brightness * (exp(-d) + 0.041 * exp(-0.12*d));
}

fn nightSky(ray: vec3f, pixelSize: f32, mu: f32) -> vec3f {
  // Stereographic projection keeps stars attached to the sky while panning.
  let angle = sky.seconds * 0.004363323;
  let spin = vec2f(cos(angle),sin(angle));
  let uv = mat2x2f(spin,vec2f(-spin.y,spin.x)) * ray.xz / (1.0+ray.y);
  let footprint = pixelSize / (1.0 + ray.y);
  let stars = sparkle(uv*69.0, footprint*69.0, angle*229.0)
            + sparkle(uv*213.0, footprint*213.0, angle*149.0)*0.33;
  let dust = sampleCloud(ray*0.31 + 0.18);
  let band = dot(ray,vec3f(0.56,0.41,0.72));
  let milky = exp(-band*band*21.0) * (dust.x*0.62 + dust.y*0.38);
  var result = stars * smoothstep(0.015,0.35,ray.y) + vec3f(0.046,0.059,0.088) * milky;
  let distance2 = max(0.0,2.0+2.0*mu);
  let light = exp(-distance2*26.0)*0.126 + exp(-distance2*400.0)*0.256;
  result += vec3f(0.65,0.79,1.0)*light;
  if (distance2 < 0.00055) {
    let disc = 1.0 - smoothstep(0.015-pixelSize,0.015+pixelSize,sqrt(distance2));
    let maria = sampleCloud((ray+sky.sun)*14.0 + 0.3);
    let albedo = 0.24 + 0.295*maria.x + 0.26*maria.z;
    result += vec3f(0.95,0.98,1.0)*disc*albedo;
  }
  return result;
}

fn clouds(ray: vec3f, skyColor: vec3f, mu: f32, day: f32, dusk: f32,
          sunTint: vec3f, storm: f32, obscurity: f32) -> vec3f {
  let y = max(ray.y,0.0);
  let reach = smoothstep(0.008, 0.16, y) * (1.0 - 0.7*sky.fog);
  if (reach < 0.001) { return skyColor; }
  let time = sky.seconds;
  // The advection field is a function of absolute time. Rewinding restores
  // exactly the same clouds, including their small wind-induced distortions.
  let drift = vec3f(time/2880.0, time/11520.0, time/5760.0);
  let angle = time * (6.283185307/11520.0);
  let gust = sky.wind * vec3f(0.007*sin(angle*68.0),0.004*cos(angle*35.0),0.006*sin(angle*53.0));
  let flow = drift + gust;
  let coverage = sky.cloud;
  let trough = 0.674 - coverage * 0.342;
  let silver = pow(saturate(mu),9.0) * (1.0 - obscurity);
  let facing = 0.5 + 0.5*mu;
  let top = mix(vec3f(0.16,0.215,0.301),vec3f(1.048,1.013,0.948),day);
  let sunset = mix(vec3f(0.836,0.502,0.507), vec3f(1.08,0.734,0.378), facing);
  let lit = mix(top,sunset,dusk)*(1.0 - storm*0.39) + sunTint*silver*0.19;
  let shade = mix(vec3f(0.049,0.088,0.144),vec3f(0.628,0.732,0.826),day);
  let cool = mix(shade,vec3f(0.374,0.324,0.447),dusk*0.85)*(1.0-storm*0.38);
  // The upper ice clouds drift over the convective layer.
  let highUV = ray.xz * (0.1 / sqrt(y*y + 0.004)) + sky.eye.xz*0.000025;
  let high = sampleCloud(vec3f(highUV.x*0.73,0.82,highUV.y*2.7)-flow.zxy);
  let wisps = smoothstep(0.47,0.79,dot(high,vec4f(0.39,0.35,0.17,0.09)));
  let back = mix(skyColor,lit,wisps*(0.15+coverage*0.22));

  // Curvature limits grazing rays. The cloud deck has a flat base and
  // a gradually eroding top. Light attenuation probes along the solar ray.
  let slope = ray.xz / sqrt(y*y+0.0044);
  let offset = (sky.eye.xz + slope*max(120.0,1380.0-sky.eye.y)) / 6000.0;
  let thickness = 0.069 + coverage*0.039;
  let start = vec3f(offset.x,0.2,offset.y) - flow;
  let path = vec3f(slope.x,1.0,slope.y)*thickness;
  let lightDir = mix(-sky.sun,sky.sun,smoothstep(-0.18,-0.04,sky.sun.y));
  var opacity = 0.0;
  var radiance = vec3f(0);
  let clarity = smoothstep(0.04,0.32,y);
  let veil = smoothstep(0.08,0.35,y);
  // At grazing incidence a constant number of height samples would undersample
  // the horizontal density and make horizontal bands. Compress that axis and
  // filter the small eddies as the visible path through the deck gets longer.
  let step = path * vec3f(min(1.0,0.11+1.72*y),1.0,min(1.0,0.11+1.72*y));
  let steps:i32 = select(16,8,compactSky);
  for (var i = 0; i < steps; i++) {
    let height = (f32(i)+0.5)/f32(steps);
    let p = start + step*height;
    let profile = 0.095*(1.0-smoothstep(0.0,0.16,height)) + 0.27*height*height*height;
    let shape = sampleCloud(p);
    let base = dot(shape,vec4f(0.39,0.31,0.13,0.17)) - profile;
    if (base < trough-0.146) { continue; }
    let fine = sampleCloud(p.zxy*4.0 + 0.13 + flow.yzx);
    let small = sampleCloud((start+step*(0.285 + height*0.36)).yxz*19.0 - 0.03 + flow.xzy);
    let detail = dot(fine-0.5,vec4f(0.127,0.086,0.048,0.081))*(0.48 + veil*0.52)
               + dot(small-0.5,vec4f(0.059,0.038,0.023,0.037))*clarity;
    let density = smoothstep(trough-0.003,trough+0.107,base+detail);
    if (density <= 0.001) { continue; }
    let shadow = sampleCloud(p + lightDir * 0.041);
    let occlusion = dot(shadow,vec4f(0.43,0.26,0.12,0.19));
    let openness = 1.0-smoothstep(trough-0.045,trough+0.11,occlusion-profile);
    let lighting = saturate(0.1 + 0.48*height + 0.49*openness + 0.32*(1.0-density)
                            - 0.18*coverage + (fine.a-0.5)*0.08 + (small.a-0.5)*clarity*0.055);
    let rim = silver*(1.0-density)*0.24 + 0.036*fine.a;
    let stormTint = 1.0 + storm*(shape.r*0.34 + shape.g*0.19 + fine.r*0.14 - 0.34);
    let light = mix(cool,lit,lighting)*stormTint + sunTint*rim;
    // One phone sample spans two desktop steps. Keep the same optical
    // depth by squaring transmittance, so alpha becomes 1 - (1-a)^2.
    let tap = density*(0.56 - 0.18*y);
    let alpha = select(density*(1.0-opacity)*(0.56 - 0.18*y),tap*(2.0-tap)*(1.0-opacity),compactSky);
    radiance += light*alpha;
    opacity += alpha;
    if (opacity > 0.985) { break; }
  }
  let composite = radiance + back*(1.0-opacity);
  return mix(skyColor,composite,reach);
}

@fragment fn atmosphere(pixel: Pixel) -> @location(0) vec4f {
  let ray = normalize(pixel.direction);
  let pixelSize = length(dpdy(ray));
  let sun = sky.sun;
  let horizon = skyHorizon(ray,sun,sky.daylight,sky.cloud,sky.fog,sky.wind);
  if (ray.y < -0.026) { return vec4f(horizon,1); }
  let y = max(0.0,ray.y);
  let day = smoothstep(-0.145,0.21,sun.y);
  let dusk = smoothstep(-0.175,-0.018,sun.y) * (1.0 - smoothstep(0.02,0.33,sun.y));
  let storm = smoothstep(0.51,0.91,sky.wind)*sky.cloud;
  let obscurity = saturate(0.77*sky.cloud*sky.cloud + sky.fog*0.63);
  let mu = clamp(dot(ray,sun),-1.0,1.0);
  let distance2 = max(0.0,2.0-2.0*mu);
  let sunTint = mix(vec3f(1,0.68,0.33),vec3f(1,0.963,0.827),smoothstep(0.004,0.33,sun.y));
  let air = mix(vec3f(0.017,0.041,0.101), vec3f(0.201,0.483,0.776), day);
  let zenith = mix(air,vec3f(0.128,0.208,0.385),dusk*0.74);
  let overcast = mix(vec3f(0.063,0.11,0.17),vec3f(0.583,0.68,0.761),day)*(1.0-0.28*storm);
  let upper = mix(zenith,overcast,obscurity);
  let gradient = 1.0 - exp(-3.1 * pow(y,0.77));
  let belt = exp(-22.0 * (y-0.11)*(y-0.11)) * smoothstep(0.0,0.13,y);
  var color = mix(horizon,upper,gradient);
  color += vec3f(0.218,0.062,0.041)*belt*dusk*(1.0-obscurity)*(0.7+0.3*mu);
  let night = 1.0-smoothstep(-0.18,-0.015,sun.y);
  if (night > 0.0 && ray.y > 0.0) {
    color += nightSky(ray,pixelSize,mu) * night*(1.0-obscurity)*smoothstep(0.0,0.08,y);
  }
  let scatter = exp(-distance2*3.1)*0.145 + exp(-distance2*37.0)*0.138
              + exp(-distance2*298.0)*0.19 + exp(-distance2*1860.0)*0.22;
  let disc = 1.0 - smoothstep(0.011-pixelSize,0.011+pixelSize,sqrt(distance2));
  let visibility = smoothstep(-0.1,0.02,sun.y)*(1.0-obscurity)*smoothstep(-0.024,0.021,ray.y);
  color = mix(color,sunTint,visibility*0.55*exp(-distance2*73.0));
  color += sunTint * (scatter + disc*1.16)*visibility;
  color = clouds(ray,color,mu,day,dusk,sunTint,storm,obscurity);
  // Half-code-value dithering suppresses banding in the dusk gradient.
  let noise = fract(52.982 * fract(dot(pixel.position.xy, vec2f(0.06711,0.0058388))));
  return vec4f(saturate(color + (noise-0.5)/255.0),1);
}
`

function weatherVolume(device: GPUDevice) {
  const texture = device.createTexture({
    label: 'Cumulus noise volume', dimension: '3d', format: 'rgba8unorm', size: [64,64,64],
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.STORAGE_BINDING,
  })
  const pipeline = device.createComputePipeline({
    label: 'Weather field generator', layout: 'auto',
    compute: {module: device.createShaderModule({code:volumeWGSL}), entryPoint:'fill'},
  })
  const commands = device.createCommandEncoder()
  const pass = commands.beginComputePass()
  pass.setPipeline(pipeline)
  pass.setBindGroup(0,device.createBindGroup({
    layout:pipeline.getBindGroupLayout(0), entries:[{binding:0,resource:texture.createView()}],
  }))
  pass.dispatchWorkgroups(16,16,16)
  pass.end()
  device.queue.submit([commands.finish()])
  return texture
}

/** The sky leaves depth untouched. Phones can draw it after opaque terrain
 * using the cleared depth of the reversed-Z Jerusalem pass. */
export function createSky(device: GPUDevice, format: GPUTextureFormat, sampleCount: number, mobile=false) {
  const volume = weatherVolume(device)
  const module = device.createShaderModule({label:'Sky and clouds',code:skyWGSL})
  const constants={compactSky:Number(mobile)}
  const pipeline = device.createRenderPipeline({
    label: 'Settlement sky', layout: 'auto',
    vertex: {module,entryPoint:'screen',constants},
    fragment: {module,entryPoint:'atmosphere',targets:[{format}],constants},
    multisample: {count:sampleCount},
    depthStencil: {format:'depth32float',depthWriteEnabled:false,depthCompare:mobile?'equal':'always'},
  })
  const data = new Float32Array(16)
  const params = device.createBuffer({
    label: 'Sky parameters', size:data.byteLength, usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST,
  })
  const sampler = device.createSampler({
    minFilter:'linear',magFilter:'linear',
    addressModeU:'repeat',addressModeV:'repeat',addressModeW:'repeat',
  })
  const group = device.createBindGroup({
    layout:pipeline.getBindGroupLayout(0),entries:[
      {binding:0,resource:{buffer:params}},
      {binding:1,resource:volume.createView()},
      {binding:2,resource:sampler},
    ],
  })
  return {
    draw(pass: GPURenderPassEncoder, eye: V3, target: V3, fovY: number, aspect: number,
         seconds: number, sun: V3, daylight: number, cloud: number, fog: number, wind: number) {
      data.set(eye,0)
      data[3] = Math.tan(fovY*0.5)
      data.set(target,4)
      data[7] = aspect
      data.set(sun,8)
      data[11] = daylight
      // All weather layers and stars repeat after eight simulation days.
      data[12] = seconds % 11520
      data[13] = cloud
      data[14] = fog
      data[15] = wind
      device.queue.writeBuffer(params,0,data)
      pass.setPipeline(pipeline)
      pass.setBindGroup(0,group)
      pass.draw(3)
    },
    dispose() { params.destroy(); volume.destroy() },
  }
}
