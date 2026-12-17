import type { Layout } from './layout'

// Particles are functions of world position, time and stable seeds. Scrubbing the
// clock or entering another town requires no warm-up or previous-frame state.
type Anchor = { x: number; y: number; z: number; plot: number; street?: boolean }
type Hazard = { kind: string; severity: number; since?: number; until?: number }
type Air = { precipitation: number; fog: number; cloud: number; disaster?: Hazard }
const power = (event?: Hazard) => Math.max(0, Math.min(1, event?.severity ?? 0))
// Manual events last 120 simulated minutes. Natural hazards are already
// controlled by the weather model, and have no countdown.
function pulse(event?: Hazard, seconds?: number) {
  if (!event || power(event) <= 0) return 0
  if (event.until === undefined || seconds === undefined) return 1
  const age = seconds - (event.since ?? event.until - 120)
  const wet = event.kind === 'Flood'
  const rise = wet ? 5.8 : event.kind === 'Earthquake' ? .48 : 2.8
  const t = Math.max(0, Math.min(1, age / rise, (event.until - seconds) / (wet ? 8.6 : 4.5)))
  return t * t * (3 - 2 * t)
}
/** Shared by boat poses and the temporary overflow surface. Both bridges are at 1.48m. */
export function waterLevel(event?: Hazard, seconds?: number): number {
  return event?.kind === 'Flood' ? (.55 + .86 * power(event)) * pulse(event, seconds) : 0
}
const hearthCount = 32
const lightCount = 128
const sourceCount = hearthCount + lightCount
const riverOffset = sourceCount + lightCount
const mistCount = 128
const reachStart = riverOffset + mistCount
const reachRows = 321
const fireStart = reachStart + reachRows
const hazardSites = 24
const quakeStart = fireStart + hazardSites
const heightOffset = quakeStart + hazardSites
const hazardCount = 32 * hazardSites
const gridSize = 64
const gridRadius = 192
const mistStart = hearthCount * 16
const leafStart = mistStart + mistCount
const pollenStart = leafStart + 128
const rippleStart = pollenStart + 384
const lightStart = rippleStart + mistCount
const spillStart = lightStart + lightCount
const ambientCount = spillStart + lightCount
const maxWeather = 7680
// The numeric IDs match the WGSL compute branches. Flood and storm use the
// channel and precipitation paths instead of allocating new emitters.
const phenomena = ['Wildfire', 'Earthquake', 'Drought', 'Heatwave', 'Blizzard', 'Frost']

/** Pick one continuous patch on the outskirts, keeping flames off roofs. The
 * quake sources instead follow entrances, where plaster and dust would lift. */
function locateHazards(layout: Layout, data: Float32Array) {
  let best = -Infinity, x = 48, z = 0, radius = 8
  const plots = layout.plots
  const footprint = plots.map(p => Math.hypot(p.w, p.d) * .5)
  // Reject lanes and approaches as well as buildings. Long, open streets
  // otherwise look like empty woodland when searching by footprints alone.
  for (let cx = -45; cx <= 60; cx += 3) for (let cz = -72; cz <= 40; cz += 3) {
    const distance = Math.hypot(cx, cz)
    if (distance < 26) continue
    const penalty = .085 * Math.abs(distance - 42) + .125 * Math.max(0, cz - 22)
      + .10 * Math.max(0, Math.abs(cx * .89 - cz * .44) - 50)
    if (8 - penalty <= best) continue
    let room = Math.min(8, Math.abs(cx - layout.riverX(cz)) - layout.riverWidth(cz) * .5)
    for (let i = 0; i < plots.length && room - penalty > best; ++i) {
      const dx = plots[i].x - cx, dz = plots[i].z - cz
      room = Math.min(room, Math.sqrt(dx * dx + dz * dz) - footprint[i])
    }
    for (let i = 0; i < layout.roads.length && room - penalty > best; i++) {
      const verge = (layout.roadWidths[i] ?? 3.6) * .5 + .6
      for (const [rx, rz] of layout.roads[i]) {
        const dx = rx - cx, dz = rz - cz
        if (Math.abs(dx) > 13 || Math.abs(dz) > 13) continue
        room = Math.min(room, Math.sqrt(dx * dx + dz * dz) - verge)
        if (room - penalty <= best) break
      }
    }
    const rating = room - penalty
    if (rating > best) { best = rating; x = cx; z = cz; radius = Math.max(2, room - 2) }
  }
  for (let i = 0; i < hazardSites; ++i) {
    const angle = 2.39996323 * i
    const r = Math.sqrt(i / hazardSites) * radius
    const a = x + Math.cos(angle) * r * .72, b = z + Math.sin(angle) * r
    data.set([a, layout.height(a, b), b, i / hazardSites], (fireStart + i) * 4)
    const plot = plots[Math.floor(i * plots.length / hazardSites)]
    if (!plot) continue
    const approach = plot.d * .5 + .49
    const u = plot.x + Math.sin(plot.yaw) * approach, v = plot.z + Math.cos(plot.yaw) * approach
    data.set([u, layout.height(u, v), v, i / hazardSites], (quakeStart + i) * 4)
  }
}

// All axes are in clip coordinates. The compute pass culls first, then writes
// only visible sprites into the compact list consumed by drawIndirect().
const sprite = /* wgsl */ `
struct Sprite {
  center: vec4f,
  axes: vec4f,
  color: vec4f,
  style: vec4f,
}
`

const dynamics = sprite + /* wgsl */ `
struct Camera {
  vp: mat4x4f,
  eye: vec3f, time: f32,
  day: f32, wind: f32, rain: f32, snow: f32,
  fog: f32, dust: f32, cloud: f32, era: f32,
  focal: vec2f, count: f32, altitudeFade: f32,
  kind: f32, severity: f32, rise: f32, firstHazard: f32,
  envelope: f32, survey: f32,
}
struct Landscape {
  fires: array<vec4f, ${hearthCount}>,
  lights: array<vec4f, ${lightCount}>,
  paving: array<vec4f, ${lightCount}>,
  river: array<vec4f, ${mistCount}>,
  channel: array<vec4f, ${reachRows}>,
  brush: array<vec4f, ${hazardSites}>,
  doors: array<vec4f, ${hazardSites}>,
  heights: array<f32, ${gridSize * gridSize}>,
}
struct Draw {
  vertices: u32, instances: atomic<u32>, first: u32, offset: u32,
}
@group(0) @binding(0) var<uniform> c: Camera;
@group(0) @binding(1) var<storage,read> world: Landscape;
@group(0) @binding(2) var<storage,read_write> visible: array<Sprite>;
@group(0) @binding(3) var<storage,read_write> args: Draw;

fn seed(i: u32) -> vec3f {
  var p = vec3u(i * 1597334677u, i * 3812015801u, i * 2798796415u);
  p = (p ^ (p >> vec3u(16))) * 2246822519u;
  p = (p ^ (p >> vec3u(13))) * 3266489917u;
  return vec3f(p ^ (p >> vec3u(16))) * (1.0 / 4294967296.0);
}

fn floorHeight(p: vec2f) -> f32 {
  let uv = clamp((p / ${gridRadius}.0 + 1.0) * ${(gridSize - 1) * .5}, vec2f(0), vec2f(${gridSize - 1}.0));
  let ij = min(vec2u(uv), vec2u(${gridSize - 2}));
  let k = ij.y * ${gridSize}u + ij.x;
  let f = uv - vec2f(ij);
  return mix(mix(world.heights[k],world.heights[k+1u],f.x),
             mix(world.heights[k+${gridSize}u],world.heights[k+${gridSize + 1}u],f.x),f.y);
}

fn emit(p: vec3f, x: vec2f, y: vec2f, tint: vec3f, opacity: f32, style: f32, detail: vec2f) {
  if (opacity < .002) { return; }
  let center = c.vp * vec4f(p,1);
  if (center.w < .15 || center.z < 0.0 || center.z > center.w) { return; }
  if (any(abs(center.xy) > vec2f(center.w) + abs(x) + abs(y))) { return; }
  let n = atomicAdd(&args.instances,1u);
  visible[n] = Sprite(center,vec4f(x,y),vec4f(tint,opacity),vec4f(style,detail,0.0));
}

fn face(p: vec3f, size: vec2f, angle: f32, tint: vec3f, alpha: f32, style: f32, detail: vec2f) {
  let axis = vec2f(cos(angle),sin(angle));
  emit(p,c.focal * axis * size.x,c.focal * vec2f(-axis.y,axis.x) * size.y,tint,alpha,style,detail);
}

// Project a vector attached to the emitter, retaining the correct tilt when
// looking almost vertically down at rain or when orbiting a splash ring.
fn projected(p: vec3f, v: vec3f) -> vec2f {
  let a = c.vp * vec4f(p,1);
  let b = c.vp * vec4f(v,0);
  return b.xy - a.xy * (b.w / max(.1,a.w));
}

fn plume(i: u32, s: vec3f) {
  let house = i / 16u;
  let source = world.fires[house];
  if (source.w < .5) { return; }
  let k = i % 16u;
  let home = seed(house+173u);
  let industrial = select(0.0,1.0,c.era == 6.0);
  let activity = .32 + .25 * (1.0-c.day) + .24 * c.snow + .20 * industrial;
  let strength = select(smoothstep(-.05,.05,activity-home.x),1.0,house==0u);
  if (strength < .01) { return; }
  let d = distance(source.xyz,c.eye);
  let cutoff = 1.0-smoothstep(145.,285.+120.*c.survey,d);
  let flow = vec3f(.9,0,.42) * (.15+c.wind*1.3);
  if (k >= 13u) {
    if (c.day > .98 || d > 100.0 || c.rain > .45) { return; }
    let age = fract(c.time * (.27+.34*s.x) + s.y);
    let t = age*5.0 + s.z*6.28;
    let p = source.xyz + flow*age*.65 + vec3f(sin(t)*.18,age*1.75,cos(t*1.4)*.19);
    let glow = sin(age*3.14159)*(1.0-c.day)*(.84+.16*cos(t*7.0))*strength*(1.0-smoothstep(0.0,.45,c.rain));
    face(p,vec2f(max(.025,d*.00089)),0.0,vec3f(1,.61,.18),glow,1.0,vec2f(0));
    return;
  }
  let period = 7.5 + home.z*4.0;
  // Draw denser near the fire and let the plume spread and cool aloft.
  let f = pow(fract(c.time/period + (f32(k)+s.y*.21)/13.0 + home.y),1.37);
  let a = f*period;
  let swirl = 1.1*c.time - .95*a + home.z*24.0;
  let spread = .14+f*.43;
  let bend = vec3f(sin(swirl),0,cos(swirl*.54))*spread*f;
  let curl = vec3f(.61+.28*s.x,.82,.51+.34*s.z);
  let p = source.xyz + bend + vec3f(0,.06+a*(.66+.32*industrial),0)
    + flow * curl * a * (.28+.72*f);
  let opacity = (.22+.055*industrial)*smoothstep(0.0,.034,f)*(1.0-smoothstep(.09,1.0,f))*cutoff*strength;
  let radius = (.214 + 1.48*pow(f,.83)) * (.89+.26*s.z);
  let tint = mix(vec3f(.91,.89,.84),vec3f(.42,.41,.40),industrial)*(.43+.57*c.day);
  face(p,vec2f(radius,radius*1.36),sin(swirl)*.46,tint,opacity,0.0,vec2f(s.x*5.0,f+c.time*.13));
}

fn riverMist(i: u32, s: vec3f) {
  let source = world.river[i];
  let t = c.time * (.08 + s.z*.05) + s.x*6.28;
  let p = source.xyz + vec3f(1.2*sin(t),c.rise+.17+.13*cos(t*1.1),1.4*cos(t*.89));
  let d = distance(p,c.eye);
  let fade = smoothstep(1.7,8.0,d)*(1.0-smoothstep(139.0,260.0,d));
  let damp = .009 + .04*(1.0-c.day) + .108*c.fog + .021*c.rain + .007*c.cloud;
  let tint = mix(vec3f(.27,.34,.45),vec3f(.82,.88,.89),c.day);
  let opacity = damp * fade * (.65+.35*sin(t*.83))*(1.0-c.dust);
  face(p,vec2f(2.0+source.w,.53+.81*s.x),.06*sin(t),tint,opacity,0.0,vec2f(s.y*4.0,t*.44));
}

fn drift(i: u32, s: vec3f, leaf: bool) {
  if (c.snow > .14 || c.rain > .6 || (c.survey>.5&&!leaf)) { return; }
  // Tile about the camera without attaching motes to it. Cross-fade the
  // outside of the tile, so panning never teleports anything on screen.
  let anchor = c.eye.xz * (1.0 - smoothstep(8.0,48.0,c.eye.y));
  let width = select(69.0,154.0,leaf);
  let initial = seed(i+63071u);
  let t = c.time * (.23+.35*initial.y) + 6.28*s.y;
  // A fixed prevailing drift plus a bounded gust. Multiplying instantaneous
  // wind by the entire simulation time would make small gusts fling motes.
  let wind = vec2f(.22,.105)*(.84*c.time + c.wind*3.8*sin(.48*c.time + s.y*3.0));
  let xz = anchor + (fract(s.xz+(wind-anchor)/width)-.5)*width + vec2f(sin(t),cos(.7*t))*.43;
  let edge = 1.0-smoothstep(.39,.50,max(abs(xz.x-anchor.x),abs(xz.y-anchor.y))/width);
  let base = floorHeight(xz);
  let age = fract(c.time * (.052+.038*initial.z) + s.y);
  let h = select(.42 + initial.x*3.8 + .31*sin(t*.87), .07+(1.0-age)*7.0,leaf);
  let p = vec3f(xz.x,h+base,xz.y);
  let d = distance(p,c.eye);
  let dry = (1.0-smoothstep(0.0,.6,c.rain))*(1.0-smoothstep(0.0,.14,c.snow));
  let alpha = edge*smoothstep(.35,2.4,d)*(1.0-smoothstep(39.0,152.0,d))*dry;
  if (leaf) {
    let bright = vec3f(.90,.60,.22);
    let tint = mix(vec3f(.43,.56,.23),bright,s.x)*(.21+.79*c.day);
    let fade = smoothstep(0.0,.08,age)*(1.0-smoothstep(.8,1.0,age));
    face(p,vec2f(.088,.017+.035*abs(sin(t*1.77))),t*1.52,tint,alpha*fade*.84,2.0,vec2f(0));
  } else {
    let glow = (.35+.65*pow(.5+.5*sin(3.0*t),3.0));
    let tint = mix(vec3f(1,.84,.36),vec3f(1,.94,.72),c.day);
    let size = min(.035,max(.012+.009*s.x,d*.00098));
    face(p,vec2f(size),0.0,tint,alpha*glow*(.4+.32*c.dust),1.0,vec2f(0));
  }
}

fn ripple(i: u32, s: vec3f) {
  if (c.rain < .01) { return; }
  let source = world.river[i];
  let p = source.xyz + vec3f((s.y-.5)*3.0,c.rise+.029,(s.z-.5)*4.0);
  let d = distance(p,c.eye);
  if (d > 96.0) { return; }
  let age = fract(c.time*(1.31+s.z*1.2)+s.x);
  let radius = .025 + age * .34;
  let tint = mix(vec3f(.21,.37,.51),vec3f(.76,.88,.94),c.day);
  let alpha = .72*c.rain*(1.0-age)*(1.0-smoothstep(47.0,96.0,d));
  emit(p,projected(p,vec3f(radius,0,0)),projected(p,vec3f(0,0,radius)),tint,alpha,5.0,vec2f(0));
}

fn lamplight(i: u32, spill: bool) {
  if (c.day > .8) { return; }
  let light = world.lights[i];
  if (light.w < .5) { return; }
  let d = distance(light.xyz,c.eye);
  let fade = smoothstep(.18,1.5,d)*(1.0-smoothstep(143.0,265.0,d))*(1.0-smoothstep(.08,.8,c.day));
  if (fade < .01) { return; }
  let s = seed(i+353u);
  let electric = c.era >= 7.0;
  let wave = c.time*(2.0+1.5*s.z) + s.x*147.0;
  let candle = .9 + .062*sin(wave) + .034*sin(1.75*wave) + .027*sin(3.1*wave);
  let flicker = select(candle,1.0,electric);
  let tint = select(vec3f(1,.57,.18),vec3f(1,.79,.48),electric);
  let road = world.paving[i];
  let street = road.w > .5;
  if (spill) {
    // Project light onto a plane tangent to the street. Without the slope and
    // perspective correction half of a light pool can sink into a hillside.
    let strength = select(.124*(1.0-smoothstep(2.6,4.8,light.y-road.x)),.26,street);
    if (strength < .01) { return; }
    let radius = select(2.1,select(3.68,4.64,electric),street);
    let center = c.vp * vec4f(light.x,road.x,light.z,1);
    if (center.w + radius < 0.0 || any(abs(center.xy)>vec2f(center.w)+radius*c.focal)) {return;}
    let n = atomicAdd(&args.instances,1u);
    let color = vec4f(tint,strength*flicker*fade);
    visible[n] = Sprite(center,vec4f(radius,road.yz,0),color,vec4f(7,0,0,0));
    return;
  }
  let radius = min(1.36+.65*s.y,.23*d);
  let damp = select(.46,.62,street) + .16*c.fog + .035*c.rain;
  // Real facade anchors and a depth test keep windows on the back of houses
  // from showing through walls. Electric lights stay steady.
  let center = light.xyz+(c.eye-light.xyz)*min(.35,.26/d);
  face(center,vec2f(radius),0.0,tint,fade*flicker*damp,6.0,vec2f(0));
}

fn precipitation(i: u32, s: vec3f) {
  let flake = c.snow > .0;
  let other = seed(i+131u);
  let t = c.time;
  let phase = other.x*6.283;
  // Speed must be independent of birth height, or particles periodically
  // collapse into one horizontal plane as their start heights cancel out.
  let speed = select(12.0+other.x*6.0,.92+other.x*.78,flake);
  let direction = vec3f(.91,0,.4);
  let base = select(1.73,.64,flake) + select(0.0,3.25*c.severity,c.kind==5.0);
  let gust = (.62*t+.32*sin(phase));
  let velocity = vec3f(0,-speed,0) + direction*(base + c.wind*1.78*cos(gust));
  let swing = vec3f(sin(t*1.6+phase),.17*sin(t+phase),cos(t+phase));
  let offset = vec3f(0,-speed*t,0) + direction*(base*t+c.wind*2.87*sin(gust)) + select(vec3f(0),swing*.38,flake);
  let width = select(64.0,46.0,flake);
  let local = (fract(s + (offset-c.eye)/width) - .5)*width;
  let d = length(local);
  if (d > width*.5 || d < .29) { return; }
  let p = c.eye+local;
  if (p.y < 24.0 && p.y < floorHeight(p.xz)-.05) { return; }
  let fade = smoothstep(.29,2.2,d)*(1.0-smoothstep(width*.37,width*.5,d))*c.altitudeFade;
  if (flake) {
    let radius = (.011+.023*other.y) * (.76+.24*sin(phase+t*4.3));
    let tint = mix(vec3f(.46,.55,.68),vec3f(.98,.99,1.0),c.day);
    face(p,vec2f(radius),0.0,tint,fade*(.48+.48*other.y)*(.69+.31*c.snow),4.0,vec2f(0));
  } else {
    let y = projected(p,velocity*(.008+.005*other.z));
    let v = y / c.focal;
    let across = vec2f(v.y,-v.x)/max(.0001,length(v));
    let x = c.focal*across*max(.006,.00082*d);
    let tint = mix(vec3f(.26,.35,.49),vec3f(.80,.87,.96),c.day);
    let opacity = fade * (.28+.24*other.y) * (.65+.35*c.rain);
    emit(p,x,y,tint,opacity,3.0,vec2f(0));
  }
}

fn wildfire(i: u32, s: vec3f) {
  let brushIndex = i / 32u;
  let p = world.brush[brushIndex];
  if (p.w > .23 + .77*c.severity) { return; }
  let activity = smoothstep(.36*p.w,.61+.36*p.w,c.envelope);
  if (activity < .001) { return; }
  let k = i % 32u;
  let power = (.52+.63*c.severity)*(1.0-.44*p.w);
  let wind = vec3f(.93,0,.38)*(.42+1.25*c.wind);
  let noise = seed(brushIndex+4277u);
  let d = distance(c.eye,p.xyz);
  let fade = activity*(1.0-smoothstep(155.0,320.0,d));
  let phase = 6.283*s.z;
  let plume = c.time+noise.x*47.0;
  if (k < 15u) {
    let age = pow(fract(c.time/(9.0+noise.x*2.0)+f32(k)/15.0+noise.y),1.46);
    let h = .6+power*age*20.0;
    let motion = sin(plume*1.24-h*.57);
    let roll = vec3f(motion,0,cos(.65*plume-h*.51))*(.2+age*.92);
    let pos = p.xyz + vec3f(0,h,0) + wind*age*(3.8+10.2*age) + roll;
    let radius = (.97+3.36*age)*(.81+.33*s.x);
    let heat = 1.0-smoothstep(.0,.22,age);
    let ash = mix(vec3f(.17,.16,.15),vec3f(.65,.61,.57),age)*(.39+.61*c.day);
    let tint = mix(ash,vec3f(.74,.28,.086),heat*.43);
    let opacity = smoothstep(.0,.081,age)*(1.0-smoothstep(.15,1.0,age))*fade;
    face(pos,vec2f(radius,radius*1.33),motion*.5,tint,.29*opacity,0.0,vec2f(phase,c.time*.76));
  } else if (k < 26u) {
    let cycle = fract(c.time*(.63+s.x*.86)+s.z);
    let lick = sin(4.81*c.time+phase);
    let offset = vec3f((s.x-.5)*2.08,0,(s.y-.5)*2.56);
    let h = .26+cycle*power*(2.27+1.42*noise.z);
    let pos = p.xyz + offset + vec3f(.22*lick,h,0) + wind*cycle*.79;
    let tint = mix(vec3f(1,.84,.27),vec3f(1,.21,.015),smoothstep(.12,.85,cycle));
    let burn = (1.0-smoothstep(.29,1.0,cycle))*fade;
    face(pos,vec2f(.37+.33*s.z,.56+.81*power),lick*.14,tint,burn*.92,8.0,vec2f(phase,c.time*4.0));
  } else if (k == 26u) {
    let center = c.vp * vec4f(p.xyz+vec3f(0,.107,0),1);
    if (center.w < .12 || fade < .01) { return; }
    let strength = (.22+.19*(1.0-c.day))*(.83+.14*sin(plume*3.0))*fade;
    let n = atomicAdd(&args.instances,1u);
    visible[n] = Sprite(center,vec4f(2.84,0,0,0),vec4f(1,.37,.07,strength),vec4f(7,0,0,0));
  } else {
    let age = fract(c.time*(.22+s.z*.3)+s.y);
    let pos = p.xyz+vec3f(sin(c.time*2.0+phase),.64+age*6.54,cos(c.time+phase))+wind*age*5.34;
    face(pos,vec2f(.036,.07),.38,vec3f(1,.62,.13),fade*sin(age*3.14159),1.0,vec2f(0));
  }
}

fn rubble(i:u32,s:vec3f) {
  let wall = world.doors[i/32u];
  let site = seed(i/32u+672u);
  if (site.y > .28+.72*c.severity) { return; }
  let t = c.time;
  let pulse = pow(.5 + .5*cos(t*.91+site.z*1.62),1.54);
  let age = fract(t*(.17+s.x*.16)+s.y);
  let yaw = 6.283*s.z;
  let heading = vec3f(cos(yaw),0,sin(yaw));
  let p = wall.xyz + heading*(.42+2.56*age) + vec3f(.84,.61,.43)*age*age;
  let d = distance(c.eye,p);
  let strength = (1.0-smoothstep(99.0,208.0,d))*(.54+.46*pulse)*(.51+.49*c.severity)*c.envelope;
  if (i%32u < 21u) {
    let r = (.73+age*2.41)*(.7+.58*s.x);
    let tint = mix(vec3f(.54,.45,.36),vec3f(.92,.82,.68),age)*(.41+.59*c.day);
    let fade = smoothstep(.0,.12,age)*(1.0-smoothstep(.35,1.0,age));
    face(p+vec3f(0,.16+age*2.53,0),vec2f(r,r*.89),yaw,tint,fade*strength*.54,0.0,vec2f(s.x,t*.43));
  } else {
    let f = fract(t*(.61+.7*s.x)+s.y);
    let debris = wall.xyz + heading*(.82+1.21*f) + vec3f(0,f*(1.0-f)*4.8*pulse,0);
    let tint = vec3f(.57,.50,.38)*(.37+.63*c.day);
    face(debris,vec2f(.048,.034),t*4.0+yaw,tint,strength*sin(f*3.14159),2.0,vec2f(0));
  }
}

fn groundHaze(i: u32, s: vec3f) {
  let frozen = c.kind >= 5.0;
  let frost = c.kind == 6.0;
  let speed = select(select(.58,4.72,frozen),0.0,frost);
  let drift = vec2f(.93,.36) * c.time * speed;
  let xz = (fract(s.xz+drift/148.0)-.5)*148.0;
  let y = floorHeight(xz);
  if (y < .12) { return; }
  let phase = c.time*(.24+s.y*.44)+s.x*61.0;
  let p = vec3f(xz.x,y+.41+s.y*.68+.17*cos(phase),xz.y);
  let d = distance(p,c.eye);
  let edge = 1.0-smoothstep(58.0,74.0,max(abs(xz.x),abs(xz.y)));
  let fade = edge*smoothstep(2.15,7.0,d)*(1.0-smoothstep(107.0,213.0,d))*(.22+.78*c.severity)*c.envelope;
  if (frost) {
    let glint = pow(.5+.5*sin(phase*4.0),7.0);
    face(vec3f(p.x,y+.12,p.z),vec2f(.041),0.0,vec3f(.82,.94,1),glint*.65*fade,1.0,vec2f(0));
  } else {
    let tint = select(vec3f(.96,.72,.43),vec3f(.86,.94,1),frozen)*(.48+.52*c.day);
    let sheet = select(.057,.129,frozen)*select(1.0,.41,c.kind==4.0);
    face(p,vec2f(3.7+s.y*2.5,.68+1.24*s.y),.035*sin(phase),tint,
      sheet*fade*(.61+.39*sin(phase)),0.0,vec2f(phase,.67*tan(s.x)));
  }
}

@compute @workgroup_size(64) fn advance(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= u32(c.count)) { return; }
  let s = seed(i+47u);
  if (i < ${mistStart}u) { plume(i,s); }
  else if (i < ${leafStart}u) { riverMist(i-${mistStart}u,s); }
  else if (i < ${rippleStart}u) { drift(i,s,i<${pollenStart}u); }
  else if (i < ${lightStart}u) { ripple(i-${rippleStart}u,s); }
  else if (i < ${ambientCount}u) { lamplight((i-${lightStart}u)%${lightCount}u,i>=${spillStart}u); }
  else if (i < u32(c.firstHazard)) { precipitation(i,s); }
  else {
    let local = i-u32(c.firstHazard);
    let random = seed(local+2791u);
    if (c.kind==1.0) { wildfire(local,random); }
    else if (c.kind==2.0) { rubble(local,random); }
    else { groundHaze(local,random); }
  }
}

// The normal river is part of the opaque landscape. During a flood this strip
// follows the same survey, spilling beyond the banks and behind terrain.
struct FloodPixel {
  @builtin(position) position:vec4f,
  @location(0) worldPos:vec3f,
  @location(1) offset:vec2f,
}
@vertex fn rise(@builtin(vertex_index) index:u32) -> FloodPixel {
  let row = world.channel[index/2u];
  let side = select(-1.0,1.0,index%2u==1u);
  let dx = side*(row.y+5.0);
  let p = vec3f(row.x+dx,c.rise,row.z);
  return FloodPixel(c.vp*vec4f(p,1),p,vec2f(dx,row.y));
}
fn hash(v:vec2f) -> f32 {
  let a = fract(v.xyx*vec3f(.1031,.1030,.0973));
  let b = a + dot(a,a.yzx+33.33);
  return fract((b.x+b.y)*b.z);
}
fn turbulence(p:vec2f) -> f32 {
  let a=floor(p);
  let u=fract(p);
  let v=u*u*(3.0-2.0*u);
  return mix(mix(hash(a),hash(a+vec2f(1,0)),v.x),
             mix(hash(a+vec2f(0,1)),hash(a+vec2f(1,1)),v.x),v.y);
}
@fragment fn freshet(pixel:FloodPixel) -> @location(0) vec4f {
  let p = pixel.worldPos;
  let bank = abs(pixel.offset.x)-pixel.offset.y;
  let d = distance(c.eye,p);
  let tide = c.time*(1.18+c.severity);
  let flow = vec2f(pixel.offset.x+.26*sin(p.z*.54+tide),p.z+tide);
  let rolls = turbulence(flow*vec2f(1.11,.38)) + turbulence(flow*vec2f(2.44,.82))*.56;
  let ripples = turbulence(p.xz*vec2f(3.6,6.4)+vec2f(.5,tide*3.0));
  let foam = smoothstep(1.13,1.49,rolls+.23*ripples+.07*clamp(bank,0.0,1.0));
  let water = mix(vec3f(.24,.44,.48),vec3f(.52,.46,.31),saturate(.38*rolls+.19*c.severity+.12*bank));
  let tint = mix(water,vec3f(.85,.89,.83),.84*foam)*(.34+.66*c.day);
  let alpha = (1.0-smoothstep(2.55,4.98,bank))*(1.0-smoothstep(270.0,400.0,abs(p.z)));
  return vec4f(tint,c.envelope*alpha*.92*(1.0-smoothstep(132.0,496.0,d)));
}
`

const painting = sprite + /* wgsl */ `
struct Vary {
  @builtin(position) position: vec4f,
  @location(0) local: vec2f,
  @location(1) @interpolate(flat) color: vec4f,
  @location(2) @interpolate(flat) style: vec3f,
}
@group(0) @binding(0) var<storage,read> sprites: array<Sprite>;
@group(0) @binding(1) var<uniform> vp: mat4x4f;
@vertex fn billboard(@builtin(vertex_index) vert: u32,@builtin(instance_index) i: u32) -> Vary {
  let p = sprites[i];
  let q = array<vec2f,6>(vec2f(-1,-1),vec2f(1,-1),vec2f(-1,1),
                         vec2f(-1,1),vec2f(1,-1),vec2f(1,1))[vert];
  if (p.style.x == 7.0) {
    let corner = vec3f(q.x,dot(p.axes.yz,q),q.y)*p.axes.x;
    return Vary(p.center+vp*vec4f(corner,0),q,p.color,p.style.xyz);
  }
  return Vary(p.center+vec4f(q.x*p.axes.xy+q.y*p.axes.zw,0,0),q,p.color,p.style.xyz);
}
@fragment fn soften(input: Vary) -> @location(0) vec4f {
  let q = input.local;
  var fade: f32;
  switch (u32(input.style.x)) {
    case 0u: {
      let phase = input.style.yz;
      let warped = q+sin(q.yx*5.2+phase.xy)*.117+sin(q*12.0+phase.yx)*.045;
      let body = 1.0-smoothstep(.055,1.04,dot(warped,warped));
      fade = body*(1.0-smoothstep(.58,1.0,dot(q,q)));
    }
    case 1u: { fade = exp(-3.8*dot(q,q)); }
    case 2u: { fade = 1.0-smoothstep(.7,.98,abs(q.y)+q.x*q.x); }
    case 3u: { fade = (1.0-abs(q.x))*(1.0-q.y*q.y); }
    case 4u: { fade = 1.0-smoothstep(.08,1.0,dot(q,q)); }
    case 5u: { fade = 1.0-smoothstep(.015,.17,abs(length(q)-.78)); }
    case 7u: {
      let r = dot(q,q);
      fade = (1.0-smoothstep(.04,1.0,r))/(1.0+3.2*r);
    }
    case 8u: {
      let t = input.style.z+input.style.y+q.y*3.15;
      let x = abs(q.x + .106*sin(t)+.082*sin(1.67*t));
      let r = x*(1.23+.55*q.y) + q.y*q.y*.86;
      fade = (1.0-smoothstep(.16,.99,r))*(1.0-smoothstep(.73,.98,abs(q.y)));
    }
    default: {
      let r = dot(q,q);
      fade = (.56*exp(-4.4*r)+.44*exp(-21.0*r))*(1.0-smoothstep(.68,1.0,r));
    }
  }
  return vec4f(input.color.rgb,fade*input.color.a);
}
`

/** Compute ambient motion before the town render pass. Draw after opaque terrain
 * and people, with the same depth32float target. All input colors are sRGB. */
export function createEffects(device: GPUDevice, format: GPUTextureFormat, sampleCount: number) {
  const uniforms = new Float32Array(40)
  const sources = new Float32Array(4 * heightOffset + gridSize * gridSize)
  const pixels = device.createBuffer({ label: 'Ambient sprites', size: (ambientCount + maxWeather + hazardCount) * 64, usage: GPUBufferUsage.STORAGE })
  const camera = device.createBuffer({ label: 'Weather and sun', size: uniforms.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST })
  const landscape = device.createBuffer({ label: 'Mist, chimneys and ground', size: sources.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST })
  const args = device.createBuffer({ label: 'Visible sprite count', size: 16, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.INDIRECT })
  device.queue.writeBuffer(args, 0, new Uint32Array([6, 0, 0, 0]))
  const motion = device.createShaderModule({ label: 'Particle motion and river overflow', code: dynamics })
  const compute = device.createComputePipeline({
    label: 'Atmosphere simulation', layout: 'auto',
    compute: { module: motion, entryPoint: 'advance' },
  })
  const simulate = device.createBindGroup({
    layout: compute.getBindGroupLayout(0),
    entries: [camera, landscape, pixels, args].map((buffer, binding) => ({ binding, resource: { buffer } })),
  })
  const shader = device.createShaderModule({ label: 'Particle edges', code: painting })
  const alpha: GPUColorTargetState = {
      format, blend: {
        color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha' },
        alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' },
      },
  }
  const renderer = device.createRenderPipeline({
    label: 'Depth-tested weather', layout: 'auto',
    vertex: { module: shader, entryPoint: 'billboard' },
    fragment: { module: shader, entryPoint: 'soften', targets: [alpha] },
    depthStencil: { format: 'depth32float', depthWriteEnabled: false, depthCompare: 'less' },
    multisample: { count: sampleCount },
  })
  const paint = device.createBindGroup({
    layout: renderer.getBindGroupLayout(0), entries: [
      { binding: 0, resource: { buffer: pixels } },
      { binding: 1, resource: { buffer: camera } },
    ],
  })
  const overflow = device.createRenderPipeline({
    label: 'Flood water', layout: 'auto',
    vertex: { module: motion, entryPoint: 'rise' },
    fragment: { module: motion, entryPoint: 'freshet', targets: [alpha] },
    primitive: { topology: 'triangle-strip' },
    depthStencil: { format: 'depth32float', depthWriteEnabled: false, depthCompare: 'less' },
    multisample: { count: sampleCount },
  })
  const channel = device.createBindGroup({
    layout: overflow.getBindGroupLayout(0), entries: [
      { binding: 0, resource: { buffer: camera } },
      { binding: 1, resource: { buffer: landscape } },
    ],
  })
  let activeLayout: Layout | undefined
  let activeHearths: readonly Anchor[] | undefined
  let activeLights: readonly Anchor[] | undefined
  const plots = new Int32Array(sourceCount)
  function place(sites: readonly Anchor[], start: number, limit: number, ground?: Layout['height']) {
    const stride = Math.max(1, sites.length / limit)
    for (let i = 0; i < Math.min(sites.length, limit); i++) {
      const p = sites[Math.floor(i * stride)]
      sources.set([p.x, p.y, p.z, 1], (start + i) * 4)
      plots[start + i] = p.plot
      if (ground) {
        const y = ground(p.x, p.z) + .082
        const dx = (ground(p.x + 1, p.z) - ground(p.x - 1, p.z)) * .5
        const dz = (ground(p.x, p.z + 1) - ground(p.x, p.z - 1)) * .5
        sources.set([y, dx, dz, p.street ? 1 : 0], (sourceCount + i) * 4)
      }
    }
  }
  function syncLayout(layout: Layout, chimneys?: readonly Anchor[], progress?: readonly number[], lights?: readonly Anchor[]) {
    const changed = activeLayout !== layout || chimneys !== activeHearths || lights !== activeLights
    if (changed) {
      activeLayout = layout
      activeHearths = chimneys
      activeLights = lights
      const locations = chimneys ?? layout.plots.filter(p => p.kind === 'home').map(p => ({
        x: p.x, y: p.y + 2 + p.w * .22, z: p.z, plot: p.id,
      }))
      sources.fill(0)
      plots.fill(-1)
      place(locations, 0, hearthCount)
      if (lights) place(lights, hearthCount, lightCount, layout.height)
      for (let i = 0; i < mistCount; ++i) {
        if(layout.historical){
          const x=-172+i*5.1,z=-237-.497*x+Math.sin(i*7.57)*35
          sources.set([x,.44+.00079*(.84*x-.52*z),z,Math.sin(i*5.01)+1.2],(riverOffset+i)*4)
          continue
        }
        const z = (i + .5) * (260 / mistCount) - 130
        const fraction = ((i * .618033989) % 1) - .5
        const x = layout.riverX(z) + fraction * layout.riverWidth(z) * .57
        sources.set([x, 0, z, Math.sin(i * 5.01) + 1.2], (riverOffset + i) * 4)
      }
      for (let i = 0; i < reachRows; i++) {
        const z = 800 * (i / (reachRows - 1) - .5)
        sources.set([layout.riverX(z), layout.riverWidth(z) * .5, z, 0], (reachStart + i) * 4)
      }
      locateHazards(layout, sources)
      let k = heightOffset * 4
      const pitch = gridRadius * 2 / (gridSize - 1)
      for (let z = 0; z < gridSize; z++) for (let x = 0; x < gridSize; x++) {
        sources[k++] = Math.max(0, layout.height(x * pitch - gridRadius, z * pitch - gridRadius))
      }
    }
    let built = false
    for (let i = 0; i < sourceCount; i++) {
      if (plots[i] < 0) continue
      const live = (progress?.[plots[i]] ?? 1) >= 1 ? 1 : 0
      if (sources[i * 4 + 3] === live) continue
      sources[i * 4 + 3] = live
      built = true
    }
    if (changed) device.queue.writeBuffer(landscape, 0, sources)
    else if (built) device.queue.writeBuffer(landscape, 0, sources, 0, 4 * sourceCount)
  }
  function prepare(encoder: GPUCommandEncoder, viewProj: Float32Array, eye: [number, number, number],
      seconds: number, weather: string, wind: number, daylight: number, layout: Layout,
      era: number, chimneys?: readonly Anchor[], progress?: readonly number[], air?: Air, lights?: readonly Anchor[]) {
    syncLayout(layout, chimneys, progress, lights)
    const strength = air ? Math.min(1, Math.max(0, air.precipitation)) : undefined
    const event = layout.historical ? undefined : air?.disaster
    const severity = power(event)
    const envelope = pulse(event, seconds)
    const kind = event ? phenomena.indexOf(event.kind) + 1 : 0
    const storm = event?.kind === 'Storm' ? envelope * (.73 + .27 * severity) : 0
    const rainBase = weather === 'Storm' ? strength ?? 1 : weather === 'Rain' ? strength ?? .54 : 0
    const snow = Math.max(kind === 5 ? envelope : 0, weather === 'Snow' ? strength ?? 1 : 0)
    const rain = snow > 0 ? 0 : Math.max(storm, rainBase)
    const fade = Math.min(1, Math.max(0, (295 - eye[1]) / 190))
    const flakes = (kind === 5 ? maxWeather : 4352) * Math.sqrt(snow)
    const firstHazard = ambientCount + Math.floor((snow ? flakes : maxWeather * rain) * fade)
    const count = firstHazard + (kind && envelope > 0 ? hazardCount : 0)
    uniforms.set(viewProj, 0)
    uniforms.set(eye, 16)
    uniforms[19] = seconds % 65536
    uniforms[20] = daylight
    uniforms[21] = Math.max(wind, storm)
    uniforms[22] = rain
    uniforms[23] = snow
    uniforms[24] = air?.fog ?? (weather === 'Fog' ? 1 : 0)
    uniforms[25] = weather === 'Drought' ? 1 : 0
    uniforms[26] = air?.cloud ?? (weather === 'Cloudy' ? 1 : 0)
    uniforms[27] = era
    uniforms[28] = Math.hypot(viewProj[0], viewProj[4], viewProj[8])
    uniforms[29] = Math.hypot(viewProj[1], viewProj[5], viewProj[9])
    uniforms[30] = count
    uniforms[31] = fade
    uniforms[32] = kind
    uniforms[33] = severity
    uniforms[34] = waterLevel(event, seconds)
    uniforms[35] = firstHazard
    uniforms[36] = envelope
    uniforms[37] = layout.historical ? 1 : 0
    device.queue.writeBuffer(camera, 0, uniforms)
    encoder.clearBuffer(args, 4, 4)
    const pass = encoder.beginComputePass({ label: 'Weather, settling smoke and river mist' })
    pass.setPipeline(compute)
    pass.setBindGroup(0, simulate)
    pass.dispatchWorkgroups(Math.ceil(count / 64))
    pass.end()
  }
  function draw(pass: GPURenderPassEncoder) {
    if (uniforms[34] > 0) {
      pass.setPipeline(overflow)
      pass.setBindGroup(0, channel)
      pass.draw(reachRows * 2)
    }
    pass.setPipeline(renderer)
    pass.setBindGroup(0, paint)
    pass.drawIndirect(args, 0)
  }
  function dispose() {
    for (const buffer of [pixels, camera, landscape, args]) buffer.destroy()
    activeLayout = undefined
    activeHearths = undefined
    activeLights = undefined
  }
  return { prepare, draw, dispose }
}
