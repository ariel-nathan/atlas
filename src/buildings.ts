import { amboiseBuilding } from './amboise/houses.ts'
import type { Instance } from './mesh.ts'
import { Masonry, type Plot, Rng } from './buildings/geometry.ts'
import { styleOf, type Style } from './buildings/style.ts'
import { buildDwelling, buildShelter } from './buildings/homes.ts'
import { buildLandmark } from './buildings/landmarks.ts'
import { buildIndustry, type Windmill } from './buildings/industry.ts'
import { cargoDock, factory, greenhouse, silos } from './buildings/modern.ts'
import { buildingPicker, compactGeometry } from './buildings/picking.ts'

export type { Plot }
export interface Chimney { x: number; y: number; z: number; plot: number }
export interface BuildingRange { firstIndex: number; indexCount: number; plot: number; height: number }

function prop(out: Instance[], p: Plot, x: number, y: number, z: number, w: number, h: number, d: number,
    color: number, rz = 0, yaw = 0) {
  const c = Math.cos(p.yaw), s = Math.sin(p.yaw)
  out.push({ kind:'box', x:p.x + c * x + s * z, y:p.y + y, z:p.z + c * z - s * x, yaw:p.yaw + yaw, w,h,d,color,rz })
}

function lodgeFrame(out: Instance[], p: Plot, t: number, height: number, s: Style) {
  const r = Math.min(p.w,p.d) * (s.era === 0 ? .33 : .38)
  const wall = s.era === 0 ? .1 : height * (s.form === 'felt' ? .62 : .49)
  const rise = height - wall, length = Math.hypot(r,rise)
  for (let j = 0; j < 10; ++j) {
    const a = j * Math.PI / 5, x = Math.sin(a) * r, z = Math.cos(a) * r
    if (s.era > 0 && j < t * 27) {
      prop(out,p,x,wall / 2,z,.095,wall,.095,s.wood)
      if (j && t > .35) {
        const h = Math.min(1,(t - .35) * 2.4) * wall
        prop(out,p,x,h / 2,z,r * .66,h,.093,s.wall,0,a)
      }
    }
    const built = s.era === 0 ? t : (t - .42) / .58
    if (j < built * 15) {
      prop(out,p,x / 2,wall + rise / 2,z / 2,length + .24,.095,.094,
        s.wood,-Math.atan2(rise,r),a - Math.PI / 2)
    }
  }
}

function construction(out: Instance[], p: Plot, progress: number, height: number, s: Style) {
  const era = s.era
  if (era === 0 || (p.kind === 'home' && (s.form === 'round' || s.form === 'felt'))) {
    lodgeFrame(out,p,progress,height,s)
    return
  }
  const w = p.w * .84, d = p.d * .82
  const flat = s.form === 'flat' || era >= 7
  const target = height * (flat ? .88 : p.kind === 'hall' || p.kind === 'temple' ? .47 : .59)
  const h = Math.max(.17,Math.min(progress / .83,1) * target)
  const wood = era >= 7 ? 0x707576 : 0x815639
  prop(out,p,0,-.05,0,w + .1,.4,d + .1,0x8b7d68)
  if (progress > .12) {
    const wall = era < 2 ? 0xb48c5e : era >= 7 ? 0xaba89d : s.wall
    for (const side of [-1,1]) {
      prop(out,p,side * (w / 2 - .13),h / 2,0,.26,h,d,wall)
      prop(out,p,side * (w / 4 + .3),h / 2,d / 2 - .1,w / 2 - .6,h,.2,wall)
    }
    prop(out,p,0,h / 2,-d / 2 + .1,w,h,.2,wall)
    if (flat) for (let y = 3.04; y < h; y += 3.04) {
      prop(out,p,0,y,0,w + .26,.16,d + .26,0x888981)
    }
  }
  const stage = h + .84
  for (const f of [-1,1]) {
    for (const x of [-1,0,1]) prop(out,p,x * w / 2,stage / 2,f * (d / 2 + .2),.13,stage,.13,wood)
    prop(out,p,0,h + .24,f * (d / 2 + .2),w + .45,.13,.63,0xad825a)
    prop(out,p,0,h + .7,f * (d / 2 + .2),w + .28,.095,.095,wood)
    if (progress > .58) prop(out,p,0,h + .12,f * d * .26,w + .24,.18,.18,wood)
    const length = Math.hypot(w / 2,h)
    prop(out,p,f * w / 4,h / 2 + .11,-d / 2 - .27,length,.104,.084,0x9b724b,f * Math.atan2(h,w / 2))
  }
  if (progress > .8) {
    const pitch = flat ? .053 : Math.min(.77,Math.atan2(height - target,w / 2))
    for (const f of [-1,1]) for (const v of [-1,0,1]) {
      prop(out,p,f * w / 4,h + .15 + w * .25 * Math.tan(pitch),v * d / 2,w / (2 * Math.cos(pitch)),.17,.15,wood,-f * pitch)
    }
  }
}

function rotateSails(out: Instance[], p: Plot, data: Windmill, time: number) {
  const {radius, height, z} = data
  for (let i = 0; i < 4; i++) {
    const a = time * .42 + i * Math.PI / 2 + .33
    const c = Math.cos(a), s = Math.sin(a), w = radius * .173
    const sail = (x: number, y: number, depth: number, dx: number, dy: number, dz: number, color: number) =>
      prop(out,p,c * x - s * y,height + s * x + c * y,z + depth,dx,dy,dz,color,a)
    sail(radius * .5,0,.04,radius,.155,.16,0x603c28)
    sail(radius * .675,w / 2,0,radius * .65,w,.064,0xeddbb5)
    sail(radius * .675,w,.034,radius * .65,.064,.072,0x714e32)
    for (let j = 0; j < 5; ++j) sail(radius * (.35 + .1625 * j),w / 2,.048,.065,w,.08,0x8d6a4c)
  }
}

// Keep per-frame state outside the mesh generator's closure. Once the renderer
// uploads the static buffers, no staging arrays are needed to move the sails.
function movingAssemblies(plots: Plot[], styles: Style[], ranges: BuildingRange[], mills: Map<number,Windmill>) {
  let time = 0
  function dynamic(i: number, t: number, out: Instance[]) {
    if (t > 0 && t < 1) construction(out,plots[i],t,ranges[i].height,styles[i])
    else if (t >= 1) {
      const mill = mills.get(i)
      if (mill) rotateSails(out,plots[i],mill,time)
    }
  }
  function update(seconds: number, progress: number[] = []): Instance[] {
    time = seconds
    const out: Instance[] = []
    for (let i = 0; i < plots.length; ++i) dynamic(i,progress[i] ?? 1,out)
    return out
  }
  return { dynamic,update }
}

/** Immutable, indexed architecture. Ranges for adjacent complete plots can be
 * combined into a single draw. Only construction and moving sails are dynamic. */
export function createBuildings(plots: Plot[], era: number, region: string, seed: number, sites?:Record<number,string>) {
  const east = region === 'china' || region === 'japan'
  const typicalCost = era === 0 ? 680 : era === 1 ? 1070 : east ? 1690 : 1380
  const m = new Masonry(Math.max(512, plots.length * typicalCost))
  const ranges: BuildingRange[] = [], chimneys: Chimney[] = []
  const styles: Style[] = []
  const mills = new Map<number,Windmill>()
  plots.forEach((p, plot) => {
    m.plot = plot
    const r = new Rng(seed ^ Math.imul(p.id + 1, 0x754d892b))
    const style = styleOf(p,era,region,r)
    styles.push(style)
    const smoke = (x: number,y: number,z: number) => {
      const c = Math.cos(p.yaw), s = Math.sin(p.yaw)
      chimneys.push({ plot, x:p.x + c * x + s * z, y:p.y + y, z:p.z + c * z - s * x })
    }
    const firstIndex = m.used
    m.at(p.x,p.y,p.z,p.yaw,() => {
      if (sites) { amboiseBuilding(m,p,style,r,smoke,sites[p.id]); return }
      if (era === 0 || (era < 2 && p.kind !== 'market' && p.kind !== 'temple' && p.kind !== 'hall')) {
        buildShelter(m,p,style,r,smoke)
      } else if (p.kind === 'temple' || p.kind === 'hall') {
        buildLandmark(m,p,style,r,smoke)
      } else if (era >= 6 && (p.kind === 'workshop' || p.kind === 'mill')) {
        factory(m,p,style,r,smoke)
      } else if (era >= 6 && p.kind === 'granary') {
        silos(m,p,style)
      } else if (era >= 7 && p.kind === 'farm') {
        greenhouse(m,p)
      } else if (era >= 7 && p.kind === 'dock') {
        cargoDock(m,p)
      } else if (['market','mill','dock','mine','granary'].includes(p.kind)) {
        const data = buildIndustry(m,p,style,r,smoke)
        if (data) mills.set(plot,data)
      } else if (style.form === 'round' || style.form === 'felt') {
        buildShelter(m,p,style,r,smoke)
      } else {
        buildDwelling(m,p,style,r,smoke)
      }
    })
    ranges.push({firstIndex,indexCount:m.used - firstIndex,plot,height:0})
  })

  const mesh = m.build()
  const geometry = compactGeometry(plots,mesh,ranges)
  const { dynamic,update } = movingAssemblies(plots,styles,ranges,mills)
  const pick = buildingPicker(geometry,ranges,dynamic)
  return { mesh, ranges, chimneys, lights:m.lights, update, pick }
}
