import {ORIGIN, type Plan, type Point} from './types.ts'

/** Map data © OpenStreetMap contributors. Adapted heights © European Union,
 * JRC, GHS-OBAT R2024A. Database under ODbL 1.0. The complete credits,
 * sources and binary layout accompany the extract in public/survey/jerusalem. */
const url = '/survey/jerusalem/map.bin'
export const SURVEY_RADIUS = 8000

export async function loadPlan(): Promise<Plan> {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Jerusalem map request failed (' + response.status + ')')
  return decodePlan(await response.arrayBuffer())
}

function check(ok: unknown): asserts ok {
  if (!ok) throw new Error('Invalid or incomplete Jerusalem map')
}

// Both the full decoder and the compact street locator use this cursor. The
// latter can verify a download in slices, then revisit only visible records.
export function surveySource(buffer: ArrayBuffer) {
  const view = new DataView(buffer)
  const end = buffer.byteLength
  check(end >= 16 && view.getUint32(0) === 0x4a4c4d31)
  const header = view.getUint32(8, true)
  check(header <= 65536 && header <= end - 16 && view.getUint32(12, true) === end - 16)
  const data = new Uint8Array(buffer)
  const table = new Uint32Array(256)
  for (let i = 0; i < table.length; i++) {
    let c = i
    for (let b = 0; b < 8; b++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0)
    table[i] = c
  }
  let crc = -1, checked = 8
  function verify(bytes = Infinity) {
    const stop = Math.min(end, checked + bytes)
    for (; checked < stop; checked++) crc = (crc >>> 8) ^ table[(crc ^ data[checked]) & 255]
    if (checked < end) return false
    check((~crc >>> 0) === view.getUint32(4, true))
    return true
  }
  function open() {
    verify()
    return surveyCursor(view, header)
  }
  return {verify, open}
}

function surveyCursor(view: DataView, header: number) {
  const {buffer, byteLength: end} = view
  const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 16, header)))
  const {counts, projection, kinds} = meta
  check(meta.format === 'JLM1' && projection?.radius === SURVEY_RADIUS && projection.unitsPerMetre === 20)
  check(projection.origin?.lon === ORIGIN.lon && projection.origin.lat === ORIGIN.lat &&
    projection.origin.height === ORIGIN.height)
  check(Array.isArray(kinds) && kinds.length <= 256 &&
    kinds.every((kind: unknown) => typeof kind === 'string' && /^[a-z_]+$/.test(kind)))
  check(counts && [counts.buildings, counts.roads, counts.areas, counts.trees]
    .every(n => Number.isSafeInteger(n) && n >= 0 && n <= end / 8))

  let at = 16 + header
  function checkPoint(x: number, z: number) {
    check(Math.abs(x) <= SURVEY_RADIUS * 20 && Math.abs(z) <= SURVEY_RADIUS * 20)
  }
  function points(n: number, emit: (x: number, z: number, i: number) => void) {
    check(n >= 2 && at + n * 4 + 4 <= end)
    let x = view.getInt32(at, true), z = view.getInt32(at + 4, true)
    at += 8
    checkPoint(x, z)
    emit(x / 20, z / 20, 0)
    for (let i = 1; i < n; i++) {
      const dx = view.getInt16(at, true)
      if (dx === -32768) {
        check(at + (n - i) * 4 + 6 <= end)
        x = view.getInt32(at + 2, true)
        z = view.getInt32(at + 6, true)
        at += 10
      } else {
        x += dx
        z += view.getInt16(at + 2, true)
        at += 4
      }
      checkPoint(x, z)
      emit(x / 20, z / 20, i)
    }
  }
  function record(section: 'buildings' | 'roads' | 'areas', offset = at) {
    at = offset
    check(at + 12 <= end)
    const id = view.getInt32(at, true)
    const kind: string = kinds[view.getUint8(at + 4)]
    const flags = view.getUint8(at + 5)
    const size = view.getUint16(at + 6, true) / 100
    const count = view.getUint16(at + 8, true)
    const holes = view.getUint16(at + 10, true)
    check(id && kind)
    if (section === 'buildings') check(count >= 3 && size > 0 && flags <= 3)
    else if (section === 'roads') check(size > 0 && flags <= 2 && !holes)
    else check(count >= 3 && !size && !flags && !holes)
    at += 12
    return {id, kind, flags, size, count, holes, offset}
  }
  function hole() {
    check(at + 2 <= end)
    const n = view.getUint16(at, true)
    check(n >= 3)
    at += 2
    return n
  }
  function finish(trees?: Point[]) {
    check(at + counts.trees * 8 === end)
    for (; at < end; at += 8) {
      const x = view.getInt32(at, true), z = view.getInt32(at + 4, true)
      checkPoint(x, z)
      trees?.push([x / 20, z / 20])
    }
  }
  return {counts: counts as Record<keyof Plan, number>, record, points, hole, finish}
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
  const reader = surveySource(buffer).open()
  const {counts} = reader
  function points(n: number): Point[] {
    const ring = new Array<Point>(n)
    reader.points(n, (x, z, i) => { ring[i] = [x, z] })
    return ring
  }
  const plan: Plan = {buildings: [], roads: [], areas: [], trees: []}
  const heightModes = new Uint8Array(counts.buildings)
  const roadFlags = new Uint8Array(counts.roads)
  for (let i = 0; i < counts.buildings; i++) {
    const {id, kind, size, flags, count, holes} = reader.record('buildings')
    heightModes[i] = flags
    const exterior = points(count)
    const inner: Point[][] = []
    for (let r = 0; r < holes; r++) inner.push(points(reader.hole()))
    plan.buildings.push({id, kind, points: exterior, height: size, holes: holes ? inner : undefined})
  }
  for (let i = 0; i < counts.roads; i++) {
    const {id, kind, size, flags, count} = reader.record('roads')
    roadFlags[i] = flags
    plan.roads.push({id, kind, points: points(count), width: size, oneway: flags === 1})
  }
  for (let i = 0; i < counts.areas; i++) {
    const {id, kind, count} = reader.record('areas')
    plan.areas.push({id, kind, points: points(count)})
  }
  reader.finish(plan.trees)
  return {plan, heightModes, roadFlags}
}
