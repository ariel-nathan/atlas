/** Local camera in metres and radians, seconds since 1 Dec 2026 at midnight
 * in Jerusalem, and an optional zero-based simulated resident index. */
export type Visit = {
  x: number
  z: number
  range: number
  yaw: number
  pitch: number
  time: number
  person: number | null
}

function valid({ x, z, range, yaw, pitch, time, person }: Visit, count: number) {
  return [x, z, range, yaw, pitch, time].every(Number.isFinite)
    && Math.abs(x) <= 8000 && Math.abs(z) <= 8000
    && range >= 2 && range <= 28_000_000
    && pitch >= 0.02 && pitch <= 1.566
    && time >= 0 && time < 31 * 86400
    && Number.isSafeInteger(count) && count >= 0
    && (person === null || (Number.isSafeInteger(person) && person >= 0 && person < count))
}

function format({ x, z, range, yaw, pitch, time, person }: Visit) {
  // Keep signed zero and omit the '+' in exponents for URLSearchParams.
  const fields = [x, z, range, yaw, pitch, time, person].map(value =>
    value === null ? 'n' : Object.is(value, -0) ? '-0' : String(value).replace('+', ''))
  // A trailing delimiter makes truncation of a multi-digit index detectable.
  return `j1_${fields.join('_')}_`
}

/** Bare fragment parameter value, e.g. `#visit=${encodeVisit(visit)}`. */
export function encodeVisit(visit: Visit): string {
  if (!visit || !valid(visit, Number.MAX_SAFE_INTEGER)) throw new RangeError('Invalid Jerusalem visit')
  return format(visit)
}

/** Reject the entire bookmark if any field is invalid for this population. */
export function decodeVisit(s: string, count: number): Visit | undefined {
  if (typeof s !== 'string' || s.length > 192 || !s.startsWith('j1_')) return
  const fields = s.split('_')
  if (fields.length !== 9) return
  const [x, z, range, yaw, pitch, time] = fields.slice(1, 7).map(Number)
  const person = fields[7] === 'n' ? null : Number(fields[7])
  const visit = { x, z, range, yaw, pitch, time, person }
  // Number() also accepts whitespace, empty fields and alternate bases.
  if (valid(visit, count) && format(visit) === s) return visit
}
