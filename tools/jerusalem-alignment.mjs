/**
 * Offline audit for the nine public sites. See docs/research/core-alignment.md.
 * Controls © OpenStreetMap contributors, 2026-12-15, ODbL 1.0
 * https://www.openstreetmap.org/copyright
 * https://opendatacommons.org/licenses/odbl/1-0/
 */
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {MeshBuilder, VERTEX_STRIDE} from '../src/mesh.ts'
import {ORIGIN} from '../src/jerusalem/types.ts'

const rad = Math.PI / 180
const f = 1 / 298.257223563
const e2 = f * (2 - f)
const nu = p => 6378137 / Math.sqrt(1 - e2 * Math.sin(p) ** 2)
const p0 = ORIGIN.lat * rad

// EPSG 9837, forward. Work at the survey's fixed ellipsoidal height.
export function ground(lon, lat) {
  if (!Number.isFinite(lon) || !Number.isFinite(lat) || Math.abs(lat) > 90 || Math.abs(lon) > 180)
    throw new RangeError('Expected finite WGS 84 longitude and latitude')
  const p = lat * rad, d = (lon - ORIGIN.lon) * rad, n = nu(p)
  const east = (n + ORIGIN.height) * Math.cos(p) * Math.sin(d)
  const north = (n + ORIGIN.height) * (Math.sin(p)*Math.cos(p0) - Math.cos(p)*Math.sin(p0)*Math.cos(d))
    + e2 * (nu(p0)*Math.sin(p0) - n*Math.sin(p)) * Math.cos(p0)
  return [east, -north]
}

// Endpoints ordered so the right normal faces out. The market uses the
// passage axis and tests the shopfronts on both sides of the line.
function control(district, id, way, lon, lat, from, to, width, depth) {
  const a = ground(...from), b = ground(...to)
  const length = Math.hypot(b[0]-a[0], b[1]-a[1])
  const tangent = [(b[0]-a[0])/length, (b[1]-a[1])/length]
  const normal = [-tangent[1], tangent[0]]
  const axis = depth === null ? tangent : normal
  return {district, id, way, lon, lat, width, depth, tangent, normal, length,
    midpoint: [(a[0]+b[0])/2, (a[1]+b[1])/2],
    bearing: (Math.atan2(axis[0], -axis[1]) / rad + 360) % 360}
}

export const controls = [
  control('sepulchre', 'holy-sepulchre', 1022672085, 35.2297422, 31.7783835,
    [35.2296986,31.7782798], [35.2298496,31.7782899], 104.0, 76.6),
  control('souk', 'suq-al-qattanin', 291837739, 35.2336713, 31.7779422,
    [35.2331795,31.7778998], [35.2341631,31.7779846], 93.7, null),
  control('hurva', 'hurva-synagogue', 45081545, 35.2313456, 31.7753298,
    [35.2315235,31.7752252], [35.2315309,31.7754255], 22.2, 35.4),
  control('james', 'st-james', 265410575, 35.2290811, 31.7745275,
    [35.2288951,31.7746521], [35.228883,31.7744172], 27.9, 36.8),
  control('jaffa', 'jaffa-gate', 391433915, 35.2275435, 31.7766282,
    [35.2275798,31.7766570], [35.2275031,31.7765949], 10.2, 10.0),
  control('damascus', 'damascus-gate', 616186088, 35.2303769, 31.7816555,
    [35.2304321,31.7817243], [35.2302757,31.7816059], 45.7, 17.2),
  control('zion', 'dormition-abbey', 1554385230, 35.2290525, 31.7721478,
    [35.2288518,31.7721835], [35.2288531,31.7721111], 20.4, 41.2),
  control('kidron', 'church-of-all-nations', 137729554, 35.2397659, 31.7793052,
    [35.2395689,31.7793728], [35.2396007,31.7791916], 20.4, 36.1),
  control('dome', 'dome-of-the-rock', 4709536, 35.2352969, 31.7780175,
    [35.2352301,31.7777848], [35.2354423,31.7778132], 49.4, 49.0),
]

const sub = (a,b) => [a[0]-b[0], a[1]-b[1]]
const dot = (a,b) => a[0]*b[0] + a[1]*b[1]
const cross = (a,b,c) => (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])
const round = n => Math.round(n * 100) / 100

function convexHull(points) {
  function half(sorted) {
    const chain = []
    for (const p of sorted) {
      while (chain.length >= 2 && cross(chain.at(-2), chain.at(-1), p) <= 0) chain.pop()
      chain.push(p)
    }
    chain.pop()
    return chain
  }
  points.sort((a,b) => a[0]-b[0] || a[1]-b[1])
  return half(points).concat(half(points.reverse()))
}

function span(points, axis) {
  let min = Infinity, max = -Infinity
  for (const p of points) {
    const u = dot(p,axis)
    min = Math.min(u,min)
    max = Math.max(u,max)
  }
  return max-min
}

function weightedMedian(values, key) {
  let remaining = values.reduce((sum, v) => sum + v.weight, 0) / 2
  for (const v of values.sort((a,b) => a[key]-b[key])) {
    remaining -= v.weight
    if (remaining <= 0) return v[key]
  }
  return null
}

// Score actual near-vertical triangles, never the camera's yaw. Area weights
// keep small trim details from outvoting large walls split into fewer faces.
function wallSample(control, triangle) {
  const [a,b,c] = triangle
  const u = sub(b,a), v = sub(c,a), dy = b[2]-a[2], ey = c[2]-a[2]
  // Stored coordinates are [east, south, height]. Cross product in XYZ.
  const nx = dy*v[1] - u[1]*ey, nz = u[0]*ey - dy*v[0]
  const horizontal = Math.hypot(nx,nz)
  if (horizontal < .01 || Math.abs(cross(a,b,c)) > .18*horizontal) return
  let cosine = dot([nx,nz], control.normal) / horizontal
  if (control.depth === null) cosine = Math.abs(cosine)
  if (cosine < .5) return
  const local = triangle.map(p => sub(p,control.midpoint))
  const along = local.map(p => dot(p,control.tangent))
  const lo = Math.min(...along), hi = Math.max(...along)
  const overlap = Math.min(hi, control.length/2) - Math.max(lo, -control.length/2)
  if (overlap <= 0) return
  const gap = Math.abs(local.reduce((s,p) => s + dot(p,control.normal), 0) / 3)
  if (gap > 12) return
  const weight = horizontal / 2 * overlap/(hi-lo) / (1 + (gap/3)**2)
  return {gap, weight, angle: Math.acos(Math.min(1,cosine)) / rad}
}

// Shared grid in the tangent plane. Clip triangles at 2 m to
// exclude ground tiles and aprons. Occupancy counts overlapping roofs once.
const height = 2
const cell = (x,z) => x * 262144 + z

function rasterize(triangle, {cells, step}) {
  const clipped = []
  let a = triangle.at(-1)
  for (const b of triangle) {
    if ((a[2] >= height) !== (b[2] >= height)) {
      const t = (height-a[2]) / (b[2]-a[2])
      clipped.push([a[0]+t*(b[0]-a[0]), a[1]+t*(b[1]-a[1])])
    }
    if (b[2] >= height) clipped.push(b)
    a = b
  }
  for (let i=2; i<clipped.length; i++) {
    const a = clipped[0], b = clipped[i-1], c = clipped[i]
    const sign = Math.sign(cross(a,b,c))
    if (!sign) continue
    const x0 = Math.floor(Math.min(a[0],b[0],c[0])/step), x1 = Math.max(a[0],b[0],c[0])/step
    const z0 = Math.floor(Math.min(a[1],b[1],c[1])/step), z1 = Math.max(a[1],b[1],c[1])/step
    for (let x=x0; x<x1; x++) for (let z=z0; z<z1; z++) {
      const p = [(x+.5)*step, (z+.5)*step]
      if (sign*cross(a,b,p) >= 0 && sign*cross(b,c,p) >= 0 && sign*cross(c,a,p) >= 0)
        cells.add(cell(x,z))
    }
  }
}

function profile(landmark, control, grid) {
  const {id, lon, lat, clear} = landmark
  const origin = ground(lon,lat)
  // The outlying village sites use the same 16 km square as the renderer.
  if (!Number.isFinite(clear) || clear < 0 || origin.some(m => !Number.isFinite(m) || Math.abs(m)>8000))
    throw new RangeError(`Invalid anchor or clearance for ${id}`)
  const builder = new MeshBuilder()
  landmark.build(builder)
  const {vertices, indices} = builder.build()
  const points = [], high = [], samples = []
  let peak = 0, reach = clear
  for (let i=0; i<vertices.length; i+=VERTEX_STRIDE) {
    const [x,y,z] = [vertices[i],vertices[i+1],vertices[i+2]]
    if (!(Math.hypot(x,y,z) < 500)) throw new RangeError(`Invalid local vertex for ${id}`)
    const p = [x+origin[0], z+origin[1], y]
    points.push(p)
    peak = Math.max(peak, y)
    // Inclined faces can cross the height cutoff beyond their high vertices.
    reach = Math.max(reach, Math.hypot(x,z))
    if (y >= height) high.push(p)
  }
  const hull = convexHull(high)
  if (hull.length < 3) throw new RangeError(`No upper footprint for ${id}`)
  for (let i=0; i<indices.length; i+=3) {
    const tri = [points[indices[i]],points[indices[i+1]],points[indices[i+2]]]
    if (tri.every(p => p[2] < height)) continue
    if (grid) rasterize(tri,grid)
    if (control) {
      const sample = wallSample(control,tri)
      if (sample) samples.push(sample)
    }
  }
  const model = {id, origin, clear, hull, reach}
  if (!control) return model
  const [east,south] = sub(origin, ground(control.lon,control.lat))
  const distance = Math.hypot(east,south)
  // Separately check principal masses above low terraces, stalls and paving.
  const upper = high.filter(p => p[2] >= peak/4)
  const width = span(upper,control.tangent), depth = span(upper,control.normal)
  const angle = weightedMedian(samples,'angle'), gap = weightedMedian(samples,'gap')
  const warnings = []
  if (distance > 12) warnings.push('anchor')
  const plausible = (value, target) => value >= .5*target && value <= 2*target
  if (!plausible(width,control.width) || (control.depth !== null && !plausible(depth,control.depth)))
    warnings.push('span')
  if (angle === null) warnings.push('no wall sample')
  else {
    if (angle > 15) warnings.push('orientation')
    if (gap > 7) warnings.push('facade position')
  }
  model.report = {id, way:control.way, eastM:round(east), southM:round(south), distanceM:round(distance),
    widthM:round(width), depthM:round(depth), hullWidthM:round(span(hull,control.tangent)),
    hullDepthM:round(span(hull,control.normal)), targetBearingDeg:round(control.bearing),
    wallErrorDeg:angle === null ? null : round(angle), wallGapM:gap === null ? null : round(gap), warnings}
  return model
}

function inside(p, ring) {
  let hit = false
  let a = ring.at(-1)
  for (const b of ring) {
    if (Math.abs(cross(a,b,p)) < 1e-8 && dot(sub(a,p),sub(b,p)) <= 0) return true
    if ((a[1]>p[1]) !== (b[1]>p[1]) && p[0] < a[0]+(p[1]-a[1])*(b[0]-a[0])/(b[1]-a[1]))
      hit = !hit
    a = b
  }
  return hit
}

function contains(building,p) {
  return inside(p,building.points) && !building.holes?.some(h => inside(p,h))
}

// Area centroid, subtracting holes regardless of winding.
function moments(building) {
  let area = 0, x = 0, z = 0
  for (const ring of [building.points, ...(building.holes ?? [])]) {
    let a = ring.at(-1), twice = 0, sx = 0, sz = 0
    for (const b of ring) {
      const k = a[0]*b[1] - a[1]*b[0]
      twice += k
      sx += (a[0]+b[0])*k
      sz += (a[1]+b[1])*k
      a = b
    }
    const sign = Math.sign(twice) * (ring === building.points ? 1 : -1)
    area += sign * twice / 2
    x += sign * sx / 6
    z += sign * sz / 6
  }
  if (!(area > 0)) throw new RangeError(`Invalid mapped area for ${building.id}`)
  return {area, centre:[x/area,z/area]}
}

function boundaryMargin(building, p) {
  let distance = Infinity
  for (const ring of [building.points, ...(building.holes ?? [])]) {
    let a = ring.at(-1)
    for (const b of ring) {
      const edge = sub(b,a), v = sub(p,a)
      const t = Math.min(1, Math.max(0, dot(v,edge) / (dot(edge,edge) || 1)))
      distance = Math.min(distance,Math.hypot(v[0]-t*edge[0], v[1]-t*edge[1]))
      a = b
    }
  }
  return contains(building,p) ? distance : -distance
}

function compareMap(models, {cells, step}, buildings) {
  const summary = {stepM:step, buildingCount:buildings.length, examined:0, removed:0,
    controls:[], clearedWithoutOverlap:[], survivingOverlap:[], largePartial:[], overlaps:[]}
  const targets = new Map(models.filter(m => m.report).map(m => [m.report.way, m]))
  for (const building of buildings) {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
    for (const [x,z] of building.points) {
      x0 = Math.min(x0,x)
      x1 = Math.max(x1,x)
      z0 = Math.min(z0,z)
      z1 = Math.max(z1,z)
    }
    const near = models.filter(({origin:[x,z], reach:r}) => x+r>=x0 && x-r<=x1 && z+r>=z0 && z-r<=z1)
    const target = targets.get(building.id)
    if (!near.length && !target) continue
    if (!near.length) near.push(target)
    summary.examined++
    const {area,centre} = moments(building)
    const reasons = []
    let closest, gap = Infinity
    for (const {id,origin,clear,hull} of near) {
      const distance = Math.hypot(...sub(centre,origin)) - clear
      if (distance < gap) { gap = distance; closest = id }
      if (distance <= 0) reasons.push([id,'radius'])
      else if (inside(centre,hull)) reasons.push([id,'hull'])
      else if (contains(building,origin)) reasons.push([id,'encloses anchor'])
    }
    let covered = 0
    for (let x=Math.floor(x0/step); x<x1/step; x++) for (let z=Math.floor(z0/step); z<z1/step; z++) {
      if (cells.has(cell(x,z)) && contains(building,[(x+.5)*step,(z+.5)*step])) covered++
    }
    const overlap = Math.min(area, covered*step*step)
    const row = {id:building.id, closest, centroidMinusClearM:round(gap), areaM2:round(area),
      overlapM2:round(overlap), percent:round(100*overlap/area), reasons}
    if (target) {
      summary.controls.push({id:target.id, way:building.id,
        marginM:round(boundaryMargin(building,target.origin)), overlapPercent:row.percent,
        proposedRemoval:reasons.length > 0})
    }
    if (reasons.length) {
      summary.removed++
      if (!covered) summary.clearedWithoutOverlap.push(row)
    } else if (overlap/area > .30) summary.survivingOverlap.push(row)
    // A small percentage of a large block can still mask an entire court.
    else if (overlap > 100) summary.largePartial.push(row)
    if (covered) summary.overlaps.push(row)
  }
  summary.withoutPolygon = [...targets.values()]
    .filter(m => !summary.controls.some(c => c.way === m.report.way)).map(m => m.id)
  return summary
}

/** Supply all nine districts after integration, or a subset for author review.
 * Include secondary landmarks in clearance so their roofs also count. */
export function audit(districts, buildings, {fine=false, supplementary=[]}={}) {
  const models = [], grid = buildings ? {step:fine ? .125 : .5, cells:new Set()} : undefined
  for (const district of districts) {
    const control = controls.find(c => c.district === district.id)
    if (!control || !district.landmarks.some(l => l.id === control.id))
      throw new Error(`Missing landmark control match in ${district.id}`)
    for (const landmark of district.landmarks)
      models.push(profile(landmark, landmark.id === control.id ? control : null, grid))
  }
  // Additional sites without independent entrance controls contribute to
  // clearance. They must never be reported as surveyed control matches.
  for (const district of supplementary) {
    if (controls.some(c => c.district === district.id))
      throw new Error('Surveyed district in supplementary set: ' + district.id)
    for (const landmark of district.landmarks)
      models.push(profile(landmark, null, grid))
  }
  return {
    source:'© OpenStreetMap contributors, 2026-12-15, https://opendatacommons.org/licenses/odbl/1-0/',
    sites:models.flatMap(m => m.report ? [m.report] : []),
    clearance:buildings ? compareMap(models,grid,buildings) : undefined,
  }
}

if (import.meta.main) {
  const args = process.argv.slice(2)
  if (args.some(arg => !['--map','--json','--fine'].includes(arg)))
    throw new Error('Usage: node tools/jerusalem-alignment.mjs [--map] [--fine] [--json]')
  const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')
  const inputs = {}
  const districts = []
  for (const {district} of controls) {
    const path = new URL(`../src/jerusalem/districts/${district}.ts`, import.meta.url)
    inputs[district] = sha256(await readFile(path))
    districts.push((await import(path)).default)
  }
  let buildings
  if (args.includes('--map')) {
    const {decodePlan} = await import('../src/jerusalem/map.ts')
    const bytes = await readFile(new URL('../public/survey/jerusalem/map.bin', import.meta.url))
    inputs.map = sha256(bytes)
    buildings = decodePlan(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)).buildings
  }
  const report = audit(districts,buildings,{fine:args.includes('--fine')})
  report.sha256 = inputs
  if (args.includes('--json')) console.log(JSON.stringify(report,null,2))
  else {
    console.log(report.source)
    console.table(report.sites.map(s => ({...s,warnings:s.warnings.join(', ')})))
    if (report.clearance) {
      const c = report.clearance
      console.log(`${c.examined} nearby map footprints, ${c.removed} proposed replacements`)
      console.table(c.controls)
      console.log('Controls without a building polygon',c.withoutPolygon)
      console.log('Proposed removals without sampled roof overlap')
      console.table(c.clearedWithoutOverlap.map(r => ({...r,reasons:r.reasons.map(v => v.join(' ')).join(', ')})))
      console.log('Survivors with more than 30% sampled overlap')
      console.table(c.survivingOverlap)
      console.log('Other survivors with more than 100 square metres of overlap')
      console.table(c.largePartial)
    }
  }
}
