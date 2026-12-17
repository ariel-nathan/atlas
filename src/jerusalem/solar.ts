import {rad, smooth, tau} from '../math.ts'
import type {V3} from '../mesh.ts'
import {ORIGIN} from './types.ts'

const daySeconds = 86_400
const utcOffset = 2 // Jerusalem winter time in December 2026
const epochDays = (Date.UTC(2026, 11, 1) - Date.UTC(2000, 0, 1, 12)) / 86_400_000
const hourAngle = 15 * rad
const sinLat = Math.sin(ORIGIN.lat * rad)
const cosLat = Math.cos(ORIGIN.lat * rad)
const horizon = Math.sin(-50 / 60 * rad) // standard upper limb and refraction

// USNO approximate solar coordinates, evaluated at a fractional UT day since J2000.
// See docs/research/core-solar.md for the almanac and time conventions.
function orbit(day: number, hour: number) {
  const d = epochDays + day + (hour - utcOffset) / 24
  const anomaly = (357.529 + 0.98560028 * d) * rad
  const mean = (280.459 + 0.98564736 * d) * rad
  const longitude = mean + (1.915 * Math.sin(anomaly) + 0.020 * Math.sin(2 * anomaly)) * rad
  const tilt = (23.439 - 0.00000036 * d) * rad
  const sinLon = Math.sin(longitude)
  const ascension = Math.atan2(Math.cos(tilt) * sinLon, Math.cos(longitude))
  const sinDec = Math.sin(tilt) * sinLon
  const cosDec = Math.sqrt(1 - sinDec * sinDec)

  // Unwrap apparent minus mean time to the nearest fraction of a day.
  const delta = mean - ascension
  const equationHours = (delta - tau * Math.round(delta / tau)) / hourAngle
  const noon = 12 + utcOffset - ORIGIN.lon / 15 - equationHours
  return {sinDec, cosDec, noon}
}

// Re-evaluate declination and solar time at each successive estimate of this event.
function crossing(day: number, side: -1 | 1) {
  let hour = 12
  for (let i = 0; i < 3; i++) {
    const {sinDec, cosDec, noon} = orbit(day, hour)
    const cosine = (horizon - sinLat * sinDec) / (cosLat * cosDec)
    hour = noon + side * Math.acos(cosine) / hourAngle
  }
  return hour
}

/** Civil seconds from 2026-12-01 00:00 in Jerusalem. The unit vector points
 * toward the Sun in east, up, south order. Altitude is geometric degrees.
 * Sunrise and sunset are decimal local hours for the same civil date. */
export function sunlight(seconds: number): {
  sun: V3, daylight: number, altitude: number, sunrise: number, sunset: number
} {
  if (!Number.isFinite(seconds)) throw new RangeError('Expected finite Jerusalem civil seconds')
  const day = Math.floor(seconds / daySeconds)
  const hour = (seconds - day * daySeconds) / 3600
  const {sinDec, cosDec, noon} = orbit(day, hour)
  const angle = (hour - noon) * hourAngle
  const meridian = cosDec * Math.cos(angle)
  const sun: V3 = [
    -cosDec * Math.sin(angle),
    cosLat * meridian + sinLat * sinDec,
    sinLat * meridian - cosLat * sinDec,
  ]
  const altitude = Math.asin(sun[1]) / rad
  return {
    sun, daylight: smooth(-6, 6, altitude), altitude,
    sunrise: crossing(day, -1), sunset: crossing(day, 1),
  }
}
