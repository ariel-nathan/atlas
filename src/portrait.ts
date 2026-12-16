import { createPeople, type PersonView } from './people'
import { primitive, VERTEX_STRIDE, type Instance } from './mesh'

const size = 144
const stride = 14 // translation, size, Euler rotation, dye, crop centre and reciprocal half-height

const shader = `
struct Part {
  @location(0) position: vec3f,
  @location(1) normal: vec3f,
  @location(2) origin: vec3f,
  @location(3) scale: vec3f,
  @location(4) angles: vec3f,
  @location(5) dye: vec3f,
  @location(6) crop: vec2f,
}
struct Surface {
  @builtin(position) clip: vec4f,
  @location(0) world: vec3f,
  @location(1) normal: vec3f,
  @location(2) dye: vec3f,
}
@group(0) @binding(0) var keyDepth: texture_depth_2d;
@group(0) @binding(1) var compareDepth: sampler_comparison;

fn rotation(angles: vec3f) -> mat3x3f {
  let s=sin(angles); let c=cos(angles);
  return mat3x3f(
    vec3f(c.y*c.z+s.y*s.x*s.z, c.x*s.z, c.y*s.x*s.z-s.y*c.z),
    vec3f(s.y*s.x*c.z-c.y*s.z, c.x*c.z, c.y*s.x*c.z+s.y*s.z),
    vec3f(s.y*c.x, -s.x, c.y*c.x)
  );
}

// A dedicated portrait light keeps faces readable even in the village at night.
const key = vec3f(-0.36, 0.48, 0.8);
fn lightSpace(p: vec3f) -> vec4f {
  let right=normalize(cross(vec3f(0,1,0), key));
  let up=cross(key,right);
  return vec4f(dot(p,right)*2.05, dot(p,up)*2.05, .5-.74*dot(p,key), 1.);
}
@vertex fn silhouette(i: Part) -> @builtin(position) vec4f {
  return lightSpace(i.origin+rotation(i.angles)*(i.position*i.scale));
}
@vertex fn pose(i: Part) -> Surface {
  let r=rotation(i.angles);
  let p=i.origin+r*(i.position*i.scale);
  let n=normalize(r*(i.normal/i.scale));
  let xy=(p.xy-vec2f(0,i.crop.x))*i.crop.y;
  return Surface(vec4f(xy, .5-.65*p.z, 1.),p,n,i.dye);
}
@fragment fn shade(v: Surface) -> @location(0) vec4f {
  let n=normalize(v.normal);
  let q=lightSpace(v.world+n*.004);
  let uv=q.xy*vec2f(.5,-.5)+.5;
  let pix=1.1/vec2f(textureDimensions(keyDepth));
  let d=q.z-.0007;
  var exposure=textureSampleCompareLevel(keyDepth,compareDepth,uv,d)*2.;
  exposure+=textureSampleCompareLevel(keyDepth,compareDepth,uv+pix,d);
  exposure+=textureSampleCompareLevel(keyDepth,compareDepth,uv-pix,d);
  exposure+=textureSampleCompareLevel(keyDepth,compareDepth,uv+pix*vec2f(1,-1),d);
  exposure+=textureSampleCompareLevel(keyDepth,compareDepth,uv+pix*vec2f(-1,1),d);
  let diffuse=saturate((dot(n,key)+.16)/1.16)*exposure/6.;
  let fill=saturate(dot(n,vec3f(.7,.18,.65)));
  let ambient=mix(vec3f(.35,.28,.24),vec3f(.58,.66,.78),n.y*.5+.5);
  let light=ambient+diffuse*vec3f(.81,.67,.54)+fill*vec3f(.20,.21,.23);
  let rim=pow(1.-saturate(n.z),2.6)*saturate(n.y-.44*n.x+.39);
  let color=v.dye*sqrt(light)+vec3f(.22,.154,.084)*rim;
  return vec4f(color,1.);
}

@vertex fn backing(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  let xy=array<vec2f,3>(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));
  return vec4f(xy[i],.999,1.);
}
@fragment fn paper(@builtin(position) pos: vec4f) -> @location(0) vec4f {
  let uv=pos.xy/144.;
  let grad=smoothstep(.04,1.18,length((uv-vec2f(.27,.15))*vec2f(.91,1.06)));
  let vignette=.18*dot(uv-.5,uv-.5);
  let color=mix(vec3f(1.,.932,.781),vec3f(.74,.52,.285),grad);
  return vec4f(color-vignette,1.);
}
`

/** Draw a still of the same resident as the village, independent of the world
 * camera, weather and animation time. No resources or draws per world frame. */
export function createPortrait(device: GPUDevice, format: GPUTextureFormat, canvas: HTMLCanvasElement) {
  canvas.width = canvas.height = size
  const context = canvas.getContext('webgpu')
  if (!context) throw new Error('A WebGPU canvas is required for the resident portrait.')
  context.configure({ device, format, alphaMode: 'opaque' })

  const rig = createPeople()
  const source: number[] = []
  const kinds: Instance['kind'][] = ['box', 'cone', 'cylinder', 'taper', 'sphere']
  const groups = kinds.map(kind => {
    const { vertices, indices } = primitive(kind)
    const first = source.length / 6
    for (const index of indices) {
      const i = index * VERTEX_STRIDE
      for (let k = 0; k < 6; k++) source.push(vertices[i + k])
    }
    return { kind, first, count: indices.length, offset: 0, instances: 0 }
  })
  const geometry = device.createBuffer({
    label: 'Portrait geometry', size: source.length * 4, usage: GPUBufferUsage.VERTEX, mappedAtCreation: true,
  })
  new Float32Array(geometry.getMappedRange()).set(source)
  geometry.unmap()
  let data = new Float32Array(64 * stride)
  const allocate = () => device.createBuffer({
    label: 'Portrait pose', size: data.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
  })
  let instances = allocate()
  const buffers: GPUVertexBufferLayout[] = [
    { arrayStride: 24, attributes: [
      { shaderLocation: 0, offset: 0, format: 'float32x3' },
      { shaderLocation: 1, offset: 12, format: 'float32x3' },
    ] },
    { arrayStride: stride * 4, stepMode: 'instance', attributes: [
      { shaderLocation: 2, offset: 0, format: 'float32x3' },
      { shaderLocation: 3, offset: 12, format: 'float32x3' },
      { shaderLocation: 4, offset: 24, format: 'float32x3' },
      { shaderLocation: 5, offset: 36, format: 'float32x3' },
      { shaderLocation: 6, offset: 48, format: 'float32x2' },
    ] },
  ]
  const module = device.createShaderModule({ label: 'Portrait lighting', code: shader })
  const shadowPipeline = device.createRenderPipeline({
    label: 'Portrait shadow', layout: 'auto', vertex: { module, entryPoint: 'silhouette', buffers },
    depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less', depthBiasSlopeScale: 2.1 },
  })
  const pipeline = (background: boolean) => device.createRenderPipeline({
    label: background ? 'Portrait backdrop' : 'Resident portrait', layout: 'auto',
    vertex: { module, entryPoint: background ? 'backing' : 'pose', buffers: background ? [] : buffers },
    fragment: { module, entryPoint: background ? 'paper' : 'shade', targets: [{ format }] },
    depthStencil: { format: 'depth24plus', depthWriteEnabled: !background, depthCompare: background ? 'always' : 'less' },
    multisample: { count: 4 },
  })
  const background = pipeline(true)
  const resident = pipeline(false)
  const shadow = device.createTexture({
    label: 'Portrait key light', size: [256, 256], format: 'depth24plus',
    usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
  })
  const shadowView = shadow.createView()
  const light = device.createBindGroup({
    layout: resident.getBindGroupLayout(0), entries: [
      { binding: 0, resource: shadowView },
      { binding: 1, resource: device.createSampler({ compare: 'less-equal', minFilter: 'linear', magFilter: 'linear' }) },
    ],
  })
  const target = (format: GPUTextureFormat) => device.createTexture({
    size: [size, size], format, sampleCount: 4, usage: GPUTextureUsage.RENDER_ATTACHMENT,
  })
  const depth = target('depth24plus'), color = target(format)
  const colorView = color.createView(), depthView = depth.createView()
  function drawParts(pass: GPURenderPassEncoder) {
    pass.setVertexBuffer(0, geometry)
    pass.setVertexBuffer(1, instances)
    for (const g of groups) if (g.instances) pass.draw(g.count, g.instances, g.first, g.offset)
    pass.end()
  }
  let disposed = false
  return {
    draw(person: PersonView, era: number, region: string) {
      if (disposed) return
      const parts = rig.bust(person, era, region)
      if (parts.length * stride > data.length) {
        instances.destroy()
        data = new Float32Array(parts.length * stride * 2)
        instances = allocate()
      }
      // Frame the crown, including tall hats, while keeping shoulders in view.
      let top = 0.19
      for (const p of parts) {
        const rx = p.rx ?? 0, rz = p.rz ?? 0
        const h = Math.abs(Math.cos(rx)) * (Math.abs(Math.cos(rz)) * p.h + Math.abs(Math.sin(rz)) * p.w)
        top = Math.max(top, p.y + (h + Math.abs(Math.sin(rx)) * p.d) * 0.5)
      }
      const center = (top - 0.342) / 2, scale = 2 / (top + 0.427)
      let n = 0
      for (const g of groups) {
        g.offset = n
        for (const p of parts) if (p.kind === g.kind) {
          data.set([p.x, p.y, p.z, p.w, p.h, p.d, p.rx ?? 0, p.yaw ?? 0, p.rz ?? 0,
            (p.color >>> 16) / 255, (p.color >> 8 & 255) / 255, (p.color & 255) / 255, center, scale], n++ * stride)
        }
        g.instances = n - g.offset
      }
      device.queue.writeBuffer(instances, 0, data.buffer, 0, n * stride * 4)
      const cmd = device.createCommandEncoder({ label: 'Resident portrait' })
      const cast = cmd.beginRenderPass({
        colorAttachments: [],
        depthStencilAttachment: { view: shadowView, depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'store' },
      })
      cast.setPipeline(shadowPipeline)
      drawParts(cast)
      const pass = cmd.beginRenderPass({
        colorAttachments: [{
          view: colorView, resolveTarget: context.getCurrentTexture().createView(),
          clearValue: [1, 0.91, 0.74, 1], loadOp: 'clear', storeOp: 'discard',
        }],
        depthStencilAttachment: { view: depthView, depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'discard' },
      })
      pass.setPipeline(background)
      pass.draw(3)
      pass.setPipeline(resident)
      pass.setBindGroup(0, light)
      drawParts(pass)
      device.queue.submit([cmd.finish()])
    },
    dispose() {
      if (disposed) return
      disposed = true
      rig.dispose()
      geometry.destroy(); instances.destroy(); shadow.destroy(); depth.destroy(); color.destroy()
      context.unconfigure()
    },
  }
}
