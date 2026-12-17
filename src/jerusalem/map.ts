import {ORIGIN, type Plan, type Point} from './types.ts'

/** Map data © OpenStreetMap contributors. Adapted heights © European Union,
 * JRC, GHS-OBAT R2024A. Database under ODbL 1.0. The complete credits,
 * sources and binary layout accompany the extract in public/survey/jerusalem. */
const url = '/survey/jerusalem/map.bin'

export async function loadPlan(): Promise<Plan> {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Jerusalem map request failed (' + response.status + ')')
  return decodePlan(await response.arrayBuffer())
}

function check(ok: unknown): asserts ok {
  if (!ok) throw new Error('Invalid or incomplete Jerusalem map')
}

// Reject a damaged download before allocating hundreds of thousands of points.
function crc32(data: Uint8Array): number {
  const table = new Uint32Array(256)
  for (let i = 0; i < table.length; i++) {
    let c = i
    for (let b = 0; b < 8; b++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0)
    table[i] = c
  }
  let crc = -1
  for (let i = 0; i < data.length; i++) crc = (crc >>> 8) ^ table[(crc ^ data[i]) & 255]
  return ~crc >>> 0
}

/** Decode JLM1 into tangent metres, east and south. Positive IDs are OSM
 * ways, negative IDs are relations. Several pieces may share a source ID.
 * Polygon closing points are implicit. Road loops remain explicitly closed. */
export function decodePlan(buffer: ArrayBuffer): Plan {
  return decodeSurvey(buffer).plan
}

/** Reuse the same geometry with per-record provenance from map.md.
 * The auxiliary arrays follow the order of plan.buildings and plan.roads. */
export function decodeSurvey(buffer: ArrayBuffer) {
  const view = new DataView(buffer)
  const end = buffer.byteLength
  check(end >= 16 && view.getUint32(0) === 0x4a4c4d31)
  const header = view.getUint32(8, true)
  check(header <= 65536 && header <= end - 16 && view.getUint32(12, true) === end - 16)
  check(view.getUint32(4, true) === crc32(new Uint8Array(buffer, 8)))
  const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 16, header)))
  const {counts, projection, kinds} = meta
  check(meta.format === 'JLM1' && projection?.radius === 8000 && projection.unitsPerMetre === 20)
  check(projection.origin?.lon === ORIGIN.lon && projection.origin.lat === ORIGIN.lat &&
    projection.origin.height === ORIGIN.height)
  check(Array.isArray(kinds) && kinds.length <= 256 &&
    kinds.every((kind: unknown) => typeof kind === 'string' && /^[a-z_]+$/.test(kind)))
  check(counts && [counts.buildings, counts.roads, counts.areas, counts.trees]
    .every(n => Number.isSafeInteger(n) && n >= 0 && n <= end / 8))

  let at = 16 + header
  function point(x: number, z: number): Point {
    check(Math.abs(x) <= 160000 && Math.abs(z) <= 160000)
    return [x / 20, z / 20]
  }
  function points(n: number): Point[] {
    check(n >= 2 && at + n * 4 + 4 <= end)
    let x = view.getInt32(at, true), z = view.getInt32(at + 4, true)
    at += 8
    const ring = new Array<Point>(n)
    ring[0] = point(x, z)
    for (let i = 1; i < n; i++) {
      const dx = view.getInt16(at, true)
      if (dx === -32768) {
        x = view.getInt32(at + 2, true)
        z = view.getInt32(at + 6, true)
        at += 10
      } else {
        x += dx
        z += view.getInt16(at + 2, true)
        at += 4
      }
      ring[i] = point(x, z)
    }
    return ring
  }
  function record() {
    check(at + 12 <= end)
    const id = view.getInt32(at, true)
    const kind: string = kinds[view.getUint8(at + 4)]
    const flags = view.getUint8(at + 5)
    const size = view.getUint16(at + 6, true) / 100
    const count = view.getUint16(at + 8, true)
    const holes = view.getUint16(at + 10, true)
    check(id && kind)
    at += 12
    return {id, kind, flags, size, count, holes}
  }

  const plan: Plan = {buildings: [], roads: [], areas: [], trees: []}
  const heightModes = new Uint8Array(counts.buildings)
  const roadFlags = new Uint8Array(counts.roads)
  for (let i = 0; i < counts.buildings; i++) {
    const {id, kind, size, flags, count, holes} = record()
    check(count >= 3 && size > 0 && flags <= 3)
    heightModes[i] = flags
    const exterior = points(count)
    const inner: Point[][] = []
    for (let r = 0; r < holes; r++) {
      const n = view.getUint16(at, true)
      check(n >= 3)
      at += 2
      inner.push(points(n))
    }
    plan.buildings.push({id, kind, points: exterior, height: size, holes: holes ? inner : undefined})
  }
  for (let i = 0; i < counts.roads; i++) {
    const {id, kind, size, flags, count, holes} = record()
    check(size > 0 && flags <= 2 && !holes)
    roadFlags[i] = flags
    plan.roads.push({id, kind, points: points(count), width: size, oneway: flags === 1})
  }
  for (let i = 0; i < counts.areas; i++) {
    const {id, kind, size, flags, count, holes} = record()
    check(count >= 3 && !size && !flags && !holes)
    plan.areas.push({id, kind, points: points(count)})
  }
  check(at + counts.trees * 8 === end)
  for (; at < end; at += 8) {
    plan.trees.push(point(view.getInt32(at, true), view.getInt32(at + 4, true)))
  }
  return {plan, heightModes, roadFlags}
}
