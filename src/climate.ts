/** Local time, a 365-day calendar and a stateless weather field make seeking reversible. */
export type Weather = 'Clear' | 'Cloudy' | 'Rain' | 'Storm' | 'Fog' | 'Snow' | 'Drought'
export type Hazard = 'Flood' | 'Wildfire' | 'Drought' | 'Earthquake' | 'Storm' | 'Blizzard' | 'Heatwave' | 'Frost'
export interface Conditions {
  weather: Weather
  temperature: number
  /** Meteorological seasons, 0 spring through 3 winter, corrected for hemisphere. */
  season: number
  /** Direction to the sun, in the local east, up, south basis. */
  sun: [number, number, number]
  daylight: number
  cloud: number
  precipitation: number
  fog: number
  wind: number
  /** A single impact per local day. Process at most once, even if the clock pauses. */
  disaster?: { kind: Hazard; severity: number }
}

// Approximate regional modifiers for the simulation. Wetness shifts the threshold
// of a pressure field. Positive seasonal terms put more rain in the local summer.
type Profile = readonly [
  temperature: number, seasonalSwing: number, wetness: number, summerRain: number,
  diurnalSwing: number, wind: number, seismicity: number
]
const regions: Record<string, Profile> = {
  europe:        [ 0.9, 12.4,  0.185, -0.045, 5.1, 0.18, 0.3],
  mediterranean: [ 1.3, 14.4,  0.066, -0.175, 5.8, 0.18, 1.6],
  nile:          [ 2.1, 16.4, -0.283, -0.090, 7.7, 0.16, 0.4],
  westAfrica:    [ 1.1,  9.5,  0.143,  0.267, 5.3, 0.12, 0.2],
  eastAfrica:    [-4.6,  9.2,  0.146,  0.082, 6.2, 0.13, 1.1],
  andes:         [-9.5,  9.8,  0.102,  0.144, 6.9, 0.19, 2.5],
  mesoamerica:   [-2.1,  9.8,  0.214,  0.205, 5.5, 0.13, 2.2],
  northAmerica:  [-2.6, 21.5,  0.157,  0.056, 6.6, 0.20, 0.8],
  china:         [-2.3, 22.5,  0.177,  0.140, 5.2, 0.15, 1.4],
  japan:         [-1.8, 18.5,  0.256,  0.071, 4.8, 0.21, 3.0],
  india:         [ 0.8, 13.7,  0.107,  0.259, 6.1, 0.14, 1.1],
  mesopotamia:   [ 2.8, 20.4, -0.080, -0.158, 7.6, 0.15, 1.1],
  oceania:       [ 0.6, 10.1,  0.253,  0.097, 4.4, 0.22, 1.8],
  steppe:        [-3.3, 24.0, -0.018,  0.065, 8.2, 0.24, 0.9],
}

// The same cultural region can contain very different landscapes. Resolve the
// major rain shadows, high plateaus and ocean margins once per settlement.
function localProfile(region: string, lat: number, lon: number): Profile {
  switch (region) {
    case 'europe':
      if (lat > 55 && lon < 20) return [4.3, 13.0, 0.211, 0.022, 4.9, 0.21, 0.3] // North Atlantic drift
      break
    case 'mediterranean':
      if (lon > 28) return [-4.4, 19.3, 0.039, -0.087, 7.2, 0.16, 2.1] // Anatolian plateau
      break
    case 'westAfrica':
      if (lat > 11) return [2.6, 10.0, 0.006, 0.281, 7.5, 0.17, 0.2] // Sahel
      if (lat < 5) return [-0.7, 5.0, 0.294, 0.038, 4.1, 0.10, 0.2] // Congo
      break
    case 'eastAfrica':
      if (lat > 8) return [-7.7, 6.1, 0.167, 0.244, 6.4, 0.15, 1.0] // Ethiopian highlands
      if (lat < -25) return [-1.2, 8.3, 0.174, 0.061, 4.3, 0.20, 0.4] // Eastern Cape
      if (lat < -3 && lon < 44) return [0.0, 8.0, 0.184, 0.175, 5.5, 0.16, 0.8]
      break
    case 'andes':
      if (lat < -24) return lon < -66
        ? [-3.5, 13.1, -0.034, -0.217, 7.5, 0.15, 2.7] // Chilean central valley
        : [-1.0, 13.6, 0.188, 0.034, 5.3, 0.20, 0.2] // Pampas
      if (lat > 0) return [-3.3, 6.2, 0.259, 0.041, 4.7, 0.13, 1.9] // Magdalena valley
      break
    case 'mesoamerica':
      if (lon < -95) return [-7.5, 8.1, 0.104, 0.223, 7.2, 0.13, 2.4] // Mexican highlands
      if (Math.abs(lat) < 7) return [-0.1, 5.6, 0.306, 0.062, 4.7, 0.09, 0.3] // Amazon
      break
    case 'northAmerica':
      if (lat < 57 && lon < -119) return [0.3, 10.1, 0.224, -0.164, 4.4, 0.19, 1.9] // Salish Sea
      if (lat < 40 && lon < -102) return [-7.1, 20.7, -0.062, 0.088, 9.2, 0.18, 0.6] // Colorado plateau
      break
    case 'japan':
      if (lon < 130) return [-3.2, 23.8, 0.131, 0.206, 5.9, 0.18, 0.7] // Korean peninsula
      break
    case 'india':
      if (lon < 73) return [4.0, 16.1, -0.139, 0.171, 7.6, 0.18, 1.4] // Lower Indus
      break
    case 'mesopotamia':
      if (lat < 20) return [-6.7, 13.8, 0.028, 0.118, 7.6, 0.17, 0.9] // Arabian highlands
      if (lon > 48) return [-3.5, 22.5, -0.123, -0.141, 8.7, 0.16, 1.9] // Iranian plateau
      break
    case 'oceania':
      if (lon > 125 && lon < 155 && lat < -15) return [-0.7, 14.5, 0.016, -0.059, 7.5, 0.18, 0.4] // Australian interior
      if (lon > 135 && lon < 150 && lat < 0) return [-7.4, 5.7, 0.340, 0.082, 5.3, 0.12, 2.5] // New Guinea
      if (lat < -30) return [-2.6, 7.5, 0.225, -0.070, 4.7, 0.23, 2.4] // New Zealand
      break
    case 'steppe':
      if (lat < 36 && lon > 78) return [-13.4, 19.7, 0.041, 0.231, 8.4, 0.20, 1.9] // Tibetan plateau
      if (lon > 90) return [-9.8, 28.3, -0.058, 0.129, 8.0, 0.25, 1.1] // East Siberia & Mongolia
      if (lon < 40) return [-0.5, 20.2, 0.086, 0.052, 6.2, 0.18, 0.3] // Eastern European plain
      break
  }
  return regions[region] ?? regions.europe
}
const TAU = Math.PI * 2
const RAD = Math.PI / 180
const clamp = (x: number) => Math.max(0, Math.min(1, x))
const curve = (t: number) => t * t * (3 - 2 * t)
const smooth = (a: number, b: number, x: number) => curve(clamp((x - a) / (b - a)))

// Integer hash and Hermite interpolation have no hidden RNG state, including for BCE dates.
function random(key: number, index: number): number {
  let n = key ^ Math.imul(index, 0x9e3779b1)
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d)
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}
function field(key: number, time: number): number {
  const i = Math.floor(time)
  const a = random(key, i)
  return 2 * (a + (random(key, i + 1) - a) * curve(time - i)) - 1
}
function eraTemperature(year: number, latitude: number): number {
  // A broad glacial-to-Holocene transition and small, slower climate oscillations.
  const ice = (0.6 + 0.4 * smooth(-42000, -23000, year)) * (1 - smooth(-18500, -9300, year))
  return -(3.0 + latitude * 0.073) * ice + 0.52 * field(0xb57d75e7, year / 440)
    + 1.09 * smooth(1870, 2040, year)
}

export class Climate {
  private readonly key: number
  private readonly lat: number
  private readonly sinLat: number
  private readonly cosLat: number
  private readonly mean: number
  private readonly amplitude: number
  private readonly shift: number
  private readonly profile: Profile

  constructor(seed: number, region: string, lat: number, lon: number) {
    lat = Math.min(90, Math.max(-90, lat))
    if (lon >= 180 || lon < -180) lon -= Math.floor((lon + 180) / 360) * 360
    const profile = localProfile(region, lat, lon)
    this.profile = profile
    const a = Math.abs(lat)
    this.lat = a
    this.sinLat = Math.sin(lat * RAD)
    this.cosLat = Math.cos(lat * RAD)
    this.mean = 26.55 - a * a * (0.0062 + a * 0.000015) + profile[0]
    this.amplitude = 0.65 + Math.abs(this.sinLat) ** 1.2 * profile[1]
    this.shift = lon / 360
    this.key = seed ^ 0xbf ^ Math.imul(Math.round(lon * 1000), 0x91d4b3a1)
      ^ Math.imul(Math.round(lat * 1000), 0xc58f1a7b)
  }

  /** hour is fractional local solar time. Day 0 is January 1. */
  at(year: number, dayOfYear: number, hour: number): Conditions {
    const day = year * 365 + dayOfYear + hour / 24
    const localDay = Math.floor(day)
    const localHour = (day - localDay) * 24
    const date = day - Math.floor(day / 365) * 365
    const phase = (date + (this.sinLat < 0 ? 182.5 : 0)) % 365
    const northernSeason = date < 59 || date >= 334 ? 3 : date < 151 ? 0 : date < 243 ? 1 : 2
    const season = this.sinLat < 0 ? (northernSeason + 2) % 4 : northernSeason
    const summer = Math.cos(TAU * (phase - 204) / 365)
    const [, , wetness, summerRain, swing, breeze, seismicity] = this.profile
    const key = this.key

    // Local hour angle with a small equation-of-time correction. This stays
    // normalized at sunrise and at the poles without dividing by cos(latitude).
    const b = (date - 80) * TAU / 365
    const declination = 23.44 * RAD * Math.sin(b)
    const eot = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b)
    const angle = (localHour - 12 + eot / 60) * TAU / 24
    const sd = Math.sin(declination)
    const cd = Math.cos(declination)
    const meridian = cd * Math.cos(angle)
    const sun: [number, number, number] = [
      -cd * Math.sin(angle),
      this.sinLat * sd + this.cosLat * meridian,
      this.sinLat * meridian - this.cosLat * sd,
    ]
    const daylight = smooth(-0.135, 0.255, sun[1]) * (0.68 + 0.32 * Math.sqrt(Math.max(0, sun[1])))

    const utc = day - this.shift
    const drySpell = field(key ^ 0x4267, utc / 17.4)
    const airMass = field(key ^ 0x77f2, utc / 3.3)
    const front = 0.46 * field(key ^ 0x688b, utc / 1.38)
      + 0.30 * field(key ^ 0xde2c, utc / 0.41)
      + 0.16 * field(key ^ 0x7b1a, utc / 0.147)
      - 0.17 * drySpell
    // The equatorial rain belt passes the equator twice a year.
    const rainBelt = (1 - smooth(2, 16, this.lat)) * 0.114 * Math.cos(2 * b)
    const humidity = wetness + summerRain * summer + rainBelt
    let pressure = front + humidity - 0.18
    let mean = this.mean + this.amplitude * summer + eraTemperature(day / 365, this.lat)
      + airMass * (2.8 + this.lat * 0.058) + 1.65 * drySpell
    let gust = 0
    let drought = drySpell > 0.69 + Math.max(-0.16, humidity) * 0.51 && mean > 16 && pressure < -0.16

    // Select an impact independently of tick frequency. Test only the rare
    // candidate days against a fixed midday climate, so severity and kind
    // never change as the simulation advances through the day.
    let disaster: Conditions['disaster']
    const roll = random(key ^ 0x6aa20d, localDay)
    if (roll < 0.006) {
      const noon = localDay + 0.5
      const seasonal = Math.cos(TAU * (noon + (this.sinLat < 0 ? 182.5 : 0) - 204) / 365)
      const average = this.mean + this.amplitude * seasonal + eraTemperature(noon / 365, this.lat)
      const moisture = wetness + summerRain * seasonal
      const dry = field(key ^ 0x4267, (noon - this.shift) / 17.4)
      const severity = 0.18 + 0.82 * random(key ^ 0x3910, localDay) ** 1.7
      let kind: Hazard | undefined
      if (roll < 0.00012 * seismicity) kind = 'Earthquake'
      else if (roll >= 0.0004 && roll < 0.0011 && moisture > -0.10)
        kind = average < 2 ? 'Blizzard' : 'Storm'
      else if (roll >= 0.0011 && roll < 0.0022 && (moisture > 0.12 || this.profile === regions.nile) && average > 1)
        kind = 'Flood'
      else if (roll >= 0.0022 && roll < 0.0031 && average < 9 && average > -7)
        kind = 'Frost'
      else if (roll >= 0.0031 && roll < 0.0042 && average > 17 && dry > 0.2 && moisture < 0.25)
        kind = 'Drought'
      else if (roll >= 0.0042 && roll < 0.0052 && average > 21 && moisture < 0.24)
        kind = 'Heatwave'
      else if (roll >= 0.0052 && average > 15 && dry > 0 && moisture < 0.20)
        kind = 'Wildfire'
      if (kind) {
        disaster = { kind, severity }
        const ramp = 1 - smooth(8, 12, Math.abs(localHour - 12))
        const force = (0.7 + severity * 0.3) * ramp
        if (kind === 'Flood' || kind === 'Storm' || kind === 'Blizzard') {
          pressure += (0.80 - pressure) * force
          gust = (kind === 'Flood' ? 0.16 : 0.53) * force
          if (kind === 'Blizzard') mean = Math.min(mean, mean + (-8 - mean) * ramp)
        } else if (kind === 'Frost') mean -= Math.max(5, mean + 3) * force
        else if (kind !== 'Earthquake') {
          mean += (kind === 'Heatwave' ? 9 : 3) * force
          pressure -= (pressure + 0.5) * ramp
          if (kind === 'Drought' && ramp > 0.25) drought = true
        }
      }
    }

    const cloud = smooth(-0.39, 0.36, pressure)
    const precipitation = smooth(0.265, 0.734, pressure)
    const daily = localHour >= 5 && localHour < 15
      ? -Math.cos(Math.PI * (localHour - 5) / 10)
      : Math.cos(Math.PI * ((localHour + 9) % 24) / 14)
    const diurnal = swing * (1 - 0.59 * cloud) * (0.2 + 0.8 * Math.sqrt(this.cosLat))
    const temperature = mean + diurnal * daily - 1.9 * precipitation
    const wind = clamp(breeze + 0.12 * field(key ^ 0xa192, utc / 0.55)
      + 0.056 * field(key ^ 0x9740, utc * 18) + 0.23 * cloud + 0.41 * precipitation + gust)
    const mist = smooth(0.18, 0.64, 0.33 + humidity + 0.22 * airMass - wind)
      * smooth(0.32, -0.05, sun[1]) * (1 - precipitation)
    const fog = clamp(0.025 + 0.18 * cloud + 0.28 * precipitation + 0.79 * mist)
    const weather: Weather = precipitation > 0.034
      ? temperature <= 1.4 ? 'Snow' : wind > 0.78 || precipitation > 0.88 ? 'Storm' : 'Rain'
      : fog > 0.59 ? 'Fog' : drought ? 'Drought' : cloud > 0.46 ? 'Cloudy' : 'Clear'
    return { weather, temperature, season, sun, daylight, cloud, precipitation, fog, wind, disaster }
  }
}
