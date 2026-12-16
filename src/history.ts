import { basins, corridors, type Basin } from './history/geography.ts'
import { tradition } from './history/traditions.ts'

/**
 * A seeded, reversible macrohistory. The integrator advances in fixed historical
 * intervals, independent of frame rate or seek order. Intermediate dates read
 * the two adjacent cohorts. Discrete events never appear before their dates.
 *
 * Regional populations are estimates for entire catchments. Only the residents
 * of a local neighborhood are expanded into the individual agent simulation.
 */
export interface Site {
  id: string
  name: string
  region: string
  lat: number
  lon: number
  era: number
  population: number
  polity: string
  culture: string
  /** An invented local custom associated with the site's region and era. */
  tradition: string
  technology: string[]
  prosperity: number
  seed: number
  geography: string
  staple: string
  specialty: string
  residents: number
  founded: number
  capitalId: string
  /** Population movement during the preceding interval, including new arrivals. */
  migration: number
  /** Mean annual net migration per 1,000 people, positive for net arrivals. */
  migrationRate: number
  /** Mean annual vital rates per 1,000 people over the preceding interval. */
  birthRate: number
  deathRate: number
  /** Ratio of edible production to demand. */
  food: number
}

export interface HistoryEvent {
  year: number
  siteId: string
  text: string
  kind: 'settlement' | 'migration' | 'invention' | 'trade' | 'disaster' | 'society'
}

export interface TradeRoute {
  from: string
  to: string
  /** Relative annual exchange, from 1 through 100. */
  volume: number
  distance: number
  goods: string
}

export interface WorldState {
  year: number
  population: number
  sites: Site[]
  events: HistoryEvent[]
  routes: TradeRoute[]
}

type Commodity = 'food' | 'grain' | 'wood' | 'stone' | 'ore' | 'tools' | 'fiber' | 'cloth' | 'herbs' | 'medicine'
export interface TradingPartner {
  name: string
  good: Commodity
  volume: number
  /** Great-circle distance in km. */
  distance: number
}

// Fine-grained regional exports map onto the local market's stock categories.
const products: Partial<Record<string, Commodity>> = {
  linen: 'cloth', wool: 'fiber', timber: 'wood', pottery: 'tools', amber: 'stone',
  copper: 'ore', honey: 'food', pelts: 'fiber', 'olive oil': 'food', glass: 'tools',
  olives: 'food', obsidian: 'stone', dyes: 'herbs', papyrus: 'fiber', gold: 'ore',
  coffee: 'food', barkcloth: 'cloth', resin: 'herbs', hides: 'fiber', raffia: 'fiber',
  'palm oil': 'food', 'bronze work': 'tools', salt: 'food', cloth: 'cloth',
  leather: 'cloth', cedar: 'wood', textiles: 'cloth', incense: 'herbs', carpets: 'cloth',
  horses: 'tools', felt: 'cloth', cotton: 'fiber', indigo: 'herbs', muslin: 'cloth',
  pepper: 'herbs', silk: 'cloth', porcelain: 'tools', tea: 'herbs', ginseng: 'medicine',
  lacquerware: 'tools', lacquer: 'herbs', teak: 'wood', spices: 'herbs', fiber: 'fiber',
  shells: 'stone', stone: 'stone', flax: 'fiber', cordage: 'fiber', 'shell beads': 'stone',
  turquoise: 'stone', cacao: 'food', 'alpaca wool': 'fiber',
}

/** Resolve actual active macro routes, strongest links first, for local trade. */
export function tradingPartners(world: WorldState, id: string): TradingPartner[] {
  const result: TradingPartner[] = []
  for (const r of world.routes) {
    if (r.from !== id && r.to !== id) continue
    const other = r.from === id ? r.to : r.from
    const site = world.sites.find(s => s.id === other)
    if (!site?.population) continue
    result.push({
      name: site.name, good: products[site.specialty] ?? 'grain',
      volume: r.volume, distance: r.distance,
    })
  }
  return result.sort((a, b) => b.volume - a.volume)
}

export const ERA_YEARS = [-50000, -10000, -3500, -800, 500, 1450, 1760, 1945] as const
export const MIN_YEAR = -50000
export const MAX_YEAR = 2026

// Rough, log-interpolated demographic envelope in millions. Calibrated against
// the range of published world estimates at https://www.census.gov/data/tables/time-series/demo/international-programs/historical-est-worldpop.html
// The results below are endogenous to the seed, resources, migration and shocks.
const reference = [
  [-50000, 0.59], [-34000, 1.07], [-23000, 1.72], [-18000, 1.65],
  [-12000, 3.1], [-10000, 4.2], [-8000, 5.5], [-6000, 7.2], [-4000, 10.4],
  [-3000, 15.7], [-2000, 29], [-1000, 56], [-500, 107], [-200, 167],
  [1, 223], [200, 230], [490, 208], [750, 224], [1000, 286], [1200, 382],
  [1300, 429], [1340, 431], [1380, 376], [1450, 426], [1500, 490],
  [1600, 559], [1700, 620], [1800, 1000], [1900, 1675], [1950, 2550],
  [1975, 4120], [2000, 6210], [2026, 8310],
]

const N = basins.length
const DEG = Math.PI / 180
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (x: number, low = 0, high = 1) => Math.max(low, Math.min(high, x))
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

function hash(x: number) {
  x = Math.imul(x ^ x >>> 16, 0x7feb352d)
  x = Math.imul(x ^ x >>> 15, 0x846ca68b)
  return (x ^ x >>> 16) >>> 0
}

// Independent channels keep replay deterministic when another feature makes
// an extra random draw or a province is still unoccupied.
function roll(seed: number, year: number, channel: number) {
  return hash(seed ^ Math.imul(year, 0x85ebca6b) ^ Math.imul(channel, 0xc2b2ae35)) / 4294967296
}

function haversine(a: Basin, b: Basin) {
  const p = Math.sin((a.lat - b.lat) * DEG / 2) ** 2
    + Math.cos(a.lat * DEG) * Math.cos(b.lat * DEG) * Math.sin((a.lon - b.lon) * DEG / 2) ** 2
  return Math.round(12742 * Math.asin(Math.sqrt(clamp(p))))
}

type Corridor = { a: number, b: number, length: number, opens: number }
const distances = basins.map(a => basins.map(b => haversine(a, b)))

function buildNetwork() {
  const edges = new Map<number, Corridor>()
  function add(i: number, j: number, opens: number) {
    const a = Math.min(i, j), b = Math.max(i, j)
    edges.set(a * N + b, { a, b, length: distances[a][b], opens })
  }
  for (let i = 0; i < N; i++) {
    const neighbors = distances[i].map((length, j) => ({ length, j }))
      .filter(({ length, j }) => j !== i && length < 3400 && basins[i].hemisphere === basins[j].hemisphere)
      .sort((a, b) => a.length - b.length)
    for (const { j } of neighbors.slice(0, 3)) add(i, j, MIN_YEAR)
  }
  const index = new Map(basins.map((s, i) => [s.id, i]))
  for (const [a, b, year] of corridors) add(index.get(a)!, index.get(b)!, year)
  return [...edges.values()]
}
const network = buildNetwork()

function referencePopulation(year: number) {
  let i = 1
  while (i < reference.length - 1 && reference[i][0] < year) i++
  const [a, x] = reference[i - 1], [b, y] = reference[i]
  return 1e6 * x * (y / x) ** ((year - a) / (b - a))
}

// These are local opportunities, not direct era assignments. Regional output,
// trade, accumulated knowledge and disruptions change actual adoption.
function opportunity(site: Basin, year: number) {
  const windows = site.windows
  let phase = 0
  while (phase < windows.length && year >= windows[phase]) phase++
  const start = windows[phase - 1] ?? MIN_YEAR
  const end = windows[phase] ?? 2035
  return phase + (year - start) / (end - start)
}

const rankNames = [
  ['Kin', 'Band', 'Hearths'], ['Clans', 'Council', 'Villages'],
  ['City League', 'Dynasty', 'River Court'], ['Kingdom', 'City States', 'Principality'],
  ['Crown', 'Free Cities', 'Realm'], ['Union', 'Trade League', 'Estates'],
  ['Republic', 'Federation', 'Commonwealth'], ['Republic', 'Federation', 'Commonwealth'],
]

const regionalCourts: Partial<Record<Basin['region'], string[]>> = {
  steppe: ['League', 'Council', 'Caravan Union'],
  japan: ['House', 'Domain', 'Court'],
  china: ['Court', 'Dynasty', 'Prefectures'],
  india: ['Court', 'Dynasty', 'Kingdom'],
  nile: ['River Court', 'Dynasty', 'Crown'],
  eastAfrica: ['Kingdom', 'Alliance', 'Council'],
  westAfrica: ['Kingdom', 'Market League', 'Court'],
  mesopotamia: ['Court', 'Trade League', 'Dynasty'],
  andes: ['High Council', 'Realm', 'Alliance'],
  mesoamerica: ['League', 'City States', 'Alliance'],
  northAmerica: ['Alliance', 'Council', 'Confederacy'],
  oceania: ['Houses', 'Council', 'Alliance'],
}

function polity(i: number, era: number, seed: number) {
  const local = regionalCourts[basins[i].region]
  const ranks = local && era === 4 ? local : rankNames[era]
  return basins[i].name + ' ' + ranks[hash(seed ^ 0x5393b33) % ranks.length]
}

function knowhow(site: Basin) {
  const highlands = site.region === 'andes'
  const sea = site.region === 'oceania' || site.region === 'japan'
  const newWorld = site.hemisphere === 1
  const wet = site.staple.includes('rice')
  const prairie = site.region === 'steppe'
  const marine = site.staple === 'salmon' || site.staple === 'grass seed'
  const grain = site.staple === 'potatoes' ? 'potato' : site.staple === 'yams' ? 'yam' : site.staple
  const eastern = site.region === 'china' || site.region === 'japan'
  const river = site.region === 'nile' || site.region === 'mesopotamia'
  return [
    'Stone tools and fire', 'Bone needles', 'Braided cord', 'Watercraft',
    marine ? 'Seasonal storage' : prairie ? 'Herding' : wet ? 'Rice cultivation'
      : grain[0].toUpperCase() + grain.slice(1) + ' cultivation',
    'Pottery', 'Weaving', wet ? 'Paddy fields' : highlands ? 'Terraces' : 'Granaries',
    highlands ? 'Stone plazas' : newWorld || sea ? 'Earthworks' : 'Metalworking',
    sea ? 'Outriggers' : prairie ? 'Pack trains' : newWorld ? 'Raised fields' : 'Irrigation',
    river ? 'Record keeping' : 'Kilns', 'Calendars',
    highlands ? 'Knotted records' : 'Public works', prairie ? 'Pack saddles' : 'Cisterns',
    sea ? 'Celestial navigation' : 'Surveying', prairie ? 'Relay stations' : 'Road networks',
    sea ? 'Deep-sea navigation' : newWorld ? 'Canal systems' : river ? 'Water wheels' : 'Water mills',
    eastern ? 'Woodblock printing' : 'Market charters',
    prairie ? 'Caravan routes' : sea ? 'Shipyards' : 'Guilds',
    newWorld || marine ? 'Community archives' : 'Manuscript libraries',
    eastern ? 'Movable type' : 'Printing', 'Precision clocks', 'Optics', 'Mechanical looms',
    'Steam power', 'Railways', 'Telegraphy', 'Electricity',
    'Electronics', 'Satellites', 'Computing', 'Digital networks',
  ]
}
const discoveries = basins.map(knowhow)
const discovered = (level: number) => Math.min(32, 1 + Math.floor(level * 4))

function announcement(i: number, index: number) {
  const name = basins[i].name
  const craft = discoveries[i][index]
  switch (craft) {
    case 'Watercraft': return 'The first boats carry supplies between camps at ' + name + '.'
    case 'Granaries': return 'Families in ' + name + ' build a shared granary for lean seasons.'
    case 'Pottery': return 'Households in ' + name + ' begin storing food in fired clay pots.'
    case 'Metalworking': return 'Smiths in ' + name + ' cast the first local metal tools.'
    case 'Calendars': return 'A shared calendar sets the dates of gatherings in ' + name + '.'
    case 'Road networks': return 'A network of roads connects the markets around ' + name + '.'
    case 'Water mills': return 'The first water mill in ' + name + ' begins grinding grain.'
    case 'Market charters': return 'A charter protects the right to hold a market in ' + name + '.'
    case 'Guilds': return 'Craft workers in ' + name + ' form guilds to train apprentices.'
    case 'Manuscript libraries': return 'Scribes open a library of copied manuscripts in ' + name + '.'
    case 'Printing': return 'The first press in ' + name + ' prints an almanac for farmers.'
    case 'Railways': return 'The first freight train reaches the market in ' + name + '.'
    case 'Telegraphy': return 'Traders in ' + name + ' begin sharing prices by telegraph.'
    case 'Electricity': return 'Electric lights illuminate the central square in ' + name + '.'
    case 'Satellites': return 'Weather stations in ' + name + ' begin using satellite observations.'
    case 'Digital networks': return 'Schools in ' + name + ' join a global communication network.'
    default: return name + ' adopts ' + craft.toLowerCase() + '.'
  }
}

const foragerGoods = ['hides', 'resin', 'shells', 'pelts', 'stone', 'timber', 'honey', 'fiber']
const earlyGoods = ['flax', 'pottery', 'wool', 'dyes', 'salt', 'cloth']
function product(i: number, phase: number) {
  const good = basins[i].specialty
  if (phase === 0 && !foragerGoods.includes(good)) return foragerGoods[hash(i) % foragerGoods.length]
  if (phase === 1 && ['tools', 'ore', 'medicine'].includes(products[good] ?? '')) {
    return earlyGoods[hash(i) % earlyGoods.length]
  }
  if (phase === 2 && good === 'porcelain') return 'pottery'
  return good
}
const exportsByEra = basins.map((_, i) => ERA_YEARS.map((_, era) => product(i, era)))

function intervals() {
  const years = [MIN_YEAR]
  let y = MIN_YEAR
  while (y < MAX_YEAR) {
    const jump = y < -10000 ? 500 : y < -3000 ? 100 : y < 0 ? 40
      : y < 1000 ? 20 : y < 1800 ? 10 : y < 1900 ? 5 : 2
    y = Math.min(MAX_YEAR, y + jump)
    years.push(y)
  }
  return years
}
const grid = intervals()

/** Return the most recent entry no later than year. */
function asOf<T>(items: T[], year: number, date: (item: T) => number) {
  let lo = 0, hi = items.length
  while (lo < hi) {
    const m = (lo + hi) >>> 1
    if (date(items[m]) <= year) lo = m + 1
    else hi = m
  }
  return lo - 1
}

/** Compact snapshots allow identical reverse and forward seeks. */
class Cohort {
  year: number
  people = new Float64Array(N)
  capacity = new Float64Array(N)
  progress = new Float32Array(N)
  welfare = new Float32Array(N)
  food = new Float32Array(N)
  migration = new Float64Array(N)
  birthRate = new Float32Array(N)
  deathRate = new Float32Array(N)
  capital = Uint16Array.from({ length: N }, (_, i) => i)
  flow = new Float32Array(network.length)
  constructor(year: number) { this.year = year }
}

const sampleSizes = [71, 171, 245, 303, 365, 402, 452, 501]
const eventDate = (event: HistoryEvent) => event.year
const stamp = (value: number) => value

export class HistoryModel {
  readonly seed: number
  private readonly seeds = new Uint32Array(N)
  private readonly founded = new Int32Array(N)
  private readonly chronicles: HistoryEvent[] = []
  private readonly byId = new Map<string, HistoryEvent[]>()
  private readonly frames: Cohort[] = []

  constructor(seed: number) {
    this.seed = seed >>> 0
    for (let i = 0; i < N; i++) {
      const key = this.seeds[i] = i === 0 ? this.seed : hash(this.seed + Math.imul(i, 0x9e3779b9))
      const first = basins[i].arrival
      const spread = first < -20000 ? 1200 : first < -5000 ? 300 : first < 0 ? 150 : 20
      const start = first === MIN_YEAR ? first : first + (roll(key, first, 2) * 2 - 1) * spread
      this.founded[i] = grid[Math.max(0, asOf(grid, start, stamp))]
      this.byId.set(basins[i].id, [])
    }
  }

  private record(i: number, year: number, kind: HistoryEvent['kind'], text: string, other = -1) {
    const siteId = basins[i].id
    const event = { year, siteId, text, kind }
    this.chronicles.push(event)
    this.byId.get(siteId)!.push(event)
    if (other >= 0) {
      const participant = basins[other].id
      this.byId.get(participant)!.push({ ...event, siteId: participant })
    }
  }

  private advance(year: number, prev?: Cohort) {
    const t = new Cohort(year)
    const dt = prev ? year - prev.year : 0
    const totalBase = referencePopulation(year)
    const industrial = smooth(1660, 2030, year)
    const farming = smooth(-10000, -1000, year)
    const cold = 1 - smooth(-18000, -9600, year)
    const trade = new Float32Array(N)
    const importing = new Float32Array(N)
    const teacher = new Int16Array(N).fill(-1)
    const loss = new Float32Array(N)

    // Edges carry food, knowledge and people in subsequent steps. New routes
    // are limited by distance, technology, resource complementarity and trust.
    if (prev) for (let k = 0; k < network.length; k++) {
      const { a, b, length, opens } = network[k]
      if (opens > year || !prev.people[a] || !prev.people[b]) continue
      const level = Math.min(prev.progress[a], prev.progress[b])
      const reach = opens === MIN_YEAR ? 1100 + 600 * level : 3200 + level ** 2 * 580
      if (length > reach) continue
      const supply = Math.sqrt(prev.welfare[a] * prev.welfare[b])
      const goodA = exportsByEra[a][Math.floor(prev.progress[a])]
      const goodB = exportsByEra[b][Math.floor(prev.progress[b])]
      const affinity = goodA !== goodB ? 1 : 0.74
      const league = prev.capital[a] === prev.capital[b] ? 1.12 : 1
      const throughput = 0.77 + 0.23 * roll(this.seeds[a], k, 19)
      const demand = 1 + Math.min(0.20, Math.abs(prev.food[a] - prev.food[b]) * 0.60)
      const flow = clamp((0.21 + level * 0.100) * (0.57 + supply * 0.57)
        * (1 - 0.53 * length / reach) * affinity * league * throughput * demand)
      if (flow < 0.054) continue
      t.flow[k] = flow
      trade[a] += flow
      trade[b] += flow
      const receiver = prev.progress[a] < prev.progress[b] ? a : b
      const donor = receiver === a ? b : a
      const diffusion = (prev.progress[donor] - prev.progress[receiver]) * flow
      if (diffusion > importing[receiver]) {
        importing[receiver] = diffusion
        teacher[receiver] = donor
      }
      if (prev.flow[k] === 0 && year > MIN_YEAR + 500) {
        this.record(a, year, 'trade', basins[a].name + ' and ' + basins[b].name
          + (goodA === goodB ? ' open a shared market for ' + goodA
            : ' begin exchanging ' + goodA + ' for ' + goodB) + '.', b)
      }
    }

    let totalWeight = 0
    for (let i = 0; i < N; i++) {
      if (year < this.founded[i]) continue
      const s = basins[i], key = this.seeds[i]
      const coast = Math.abs(s.lat) / 90
      const mobility = 1 - cold * coast * coast * 1.27
      const ancient = Math.sqrt(s.early) * mobility * (s.hemisphere ? 0.52 : 1)
      const agrarian = s.early * (0.68 + 0.32 * smooth(0.6, 2.8, opportunity(s, year)))
      const weight = mix(mix(ancient, agrarian, farming), s.late / 19.9, industrial)
      totalWeight += t.capacity[i] = weight * (0.90 + 0.20 * roll(key, s.arrival, 3))

      const known = opportunity(s, year)
      const connected = 1 - Math.exp(-0.95 * trade[i])
      const rainfall = 0.48 + 0.18 * Math.sin(s.lon * 0.027 + year / 173)
        + 0.17 * Math.sin(s.lat * 0.09 - year / 53) + 0.30 * (roll(key, year, 6) - 0.5)
      const aridity = Math.max(0, 0.27 - rainfall)
      const hazardRate = (0.016 + 0.0015 * Math.min(95, dt)) * (1 + 3.5 * aridity)
      const strike = prev?.people[i] && roll(key, year, 9) < hazardRate
      if (strike) {
        const hazard = rainfall < 0.33 ? 'Drought' : rainfall > 0.7 ? 'Flooding'
          : roll(key, year, 5) > 0.46 ? 'A poor harvest' : 'A severe storm'
        loss[i] = (0.08 + 0.29 * roll(key, year, 10)) * (1 - 0.41 * connected - 0.25 * industrial)
        this.record(i, year, 'disaster', hazard + ' cuts food output in ' + s.name
          + ' by ' + Math.round(loss[i] * 100) + '%.')
      }
      const harvest = (0.95 + 0.26 * rainfall - 0.40 * aridity) * (1 - loss[i])
      const food = t.food[i] = harvest + 0.10 * connected - 0.03 * cold * coast
      const oldWelfare = prev?.welfare[i] || 0.54
      const livelihood = clamp(0.51 + 0.84 * (food - 1) + 0.17 * connected
        + 0.12 * (roll(key, year, 7) - 0.5) - 0.40 * loss[i], 0.06, 0.98)
      const welfare = t.welfare[i] = mix(oldWelfare, livelihood, 0.35 + 0.52 * Math.min(1, dt / 60))
      const previous = prev?.progress[i] ?? 0
      const referenceGain = prev ? known - opportunity(s, prev.year) : 0
      const rate = 0.74 + 0.25 * welfare + 0.19 * connected + 0.19 * (roll(key, year, 14) - 0.5)
      const learning = referenceGain * rate + importing[i] * Math.min(dt / 350, 0.048)
      const catchUp = 1 - Math.exp(-dt / (40 + (1 - industrial) * 280))
      // A new invention can spread before the local window. Allow at most a
      // millennium of head start in the very coarse Paleolithic intervals.
      const lead = known < 1 ? 0.021 : 0.14
      const progress = t.progress[i] = prev?.people[i]
        ? clamp(Math.max(previous, mix(previous + learning, known, catchUp)), 0, Math.min(known + lead, 7.99))
        : known
      t.capital[i] = prev?.people[i] ? prev.capital[i] : i
      if (!prev?.people[i]) {
        this.record(i, year, 'settlement', 'Families make a home at ' + s.name + ' in the ' + s.geography + '.')
      } else if (discovered(progress) > discovered(previous)) {
        const advance = discovered(progress) - 1
        const talent = discoveries[i][advance].toLowerCase()
        const spread = teacher[i] !== -1 && importing[i] > 0.07 && Math.floor(progress) === Math.floor(previous)
          && discovered(prev.progress[teacher[i]]) > advance
          && discoveries[teacher[i]][advance] === discoveries[i][advance]
        this.record(i, year, 'invention', spread
          ? 'Visitors from ' + basins[teacher[i]].name + ' bring knowledge of ' + talent + ' to ' + s.name + '.'
          : announcement(i, advance), spread ? teacher[i] : -1)
      }
    }

    // Demographic growth tracks existing cohorts. Local living conditions,
    // specialization and stress determine the region's sustainable population.
    const relaxation = 1 - Math.exp(-dt / (35 + 160 * (1 - farming) + 42 * (1 - industrial)))
    for (let i = 0; i < N; i++) {
      if (!t.capacity[i]) continue
      const capacity = t.capacity[i] *= totalBase / totalWeight
      const support = capacity * clamp(0.94 - 0.081 * industrial + 0.42 * (t.food[i] - 1)
        + 0.23 * (t.welfare[i] - 0.62) + 0.08 * (t.progress[i] - opportunity(basins[i], year)), 0.55, 1.25)
      if (!prev) {
        t.people[i] = support
      } else if (!prev.people[i]) {
        // The colonists are deducted from their source below.
        t.people[i] = 0
      } else {
        // Rates respond to the previous population relative to food supplies
        // and the speed of change in regional productivity. Apply the net rate
        // continuously, including when a step spans many generations.
        const turnover = 0.037 - 0.013 * industrial - 0.015 * smooth(1910, 2010, year)
        const trend = clamp(Math.log(capacity / prev.capacity[i]) / dt, -0.010, 0.030)
        const shortage = Math.max(0, 1 - t.food[i])
        const fertility = turnover + trend + 0.0014 * (t.welfare[i] - 0.68)
        const mortality = turnover + 0.0036 * shortage
        const natural = prev.people[i] * Math.exp((fertility - mortality) * dt)
        const impact = Math.min(0.72, dt * (0.095 - 0.075 * industrial))
        const survivors = Math.max(25, mix(natural, support, relaxation) * (1 - loss[i] * impact))
        // Capacity pressure and discrete shocks account for the difference
        // between natural growth and realized growth before migration.
        // A frontier community cannot fill a vast unoccupied basin instantly.
        // Conversely, reserve stocks limit mortality in a single short interval.
        const pressure = clamp(Math.log(natural / survivors) / dt, -0.015, 0.027)
        t.birthRate[i] = 1000 * (fertility + Math.max(0, -pressure))
        t.deathRate[i] = 1000 * (mortality + Math.max(0, pressure))
        t.people[i] = natural * Math.exp(-pressure * dt)
      }
    }
    if (prev) this.distribute(t, prev, loss, dt)
    this.frames.push(t)
  }

  private distribute(t: Cohort, prev: Cohort, loss: Float32Array, dt: number) {
    const year = t.year
    const sponsor = new Int16Array(N).fill(-1)
    const influence = new Float32Array(N)
    const destination = new Int16Array(N).fill(-1)
    const pull = new Float32Array(N)
    const power = new Float32Array(N)
    for (let i = 0; i < N; i++) {
      if (!t.capacity[i]) continue
      if (t.people[i] === 0) {
        let source = -1, nearest = Infinity
        for (let j = 0; j < N; j++) {
          if (prev.people[j] && t.people[j] > 60 && distances[i][j] < nearest) {
            nearest = distances[i][j]
            source = j
          }
        }
        if (source !== -1) {
          const colonists = Math.floor(clamp(t.capacity[i] * 0.035, 28, Math.min(1800, t.people[source] * 0.26)))
          t.migration[source] -= colonists
          t.migration[i] += colonists
        } else {
          t.people[i] = 28
        }
      }
      power[i] = (1 + t.progress[i] * 0.09) * (0.18 + t.welfare[i]) * Math.log1p(t.people[i])
    }

    for (let k = 0; k < network.length; k++) {
      const flow = t.flow[k]
      if (flow <= 0) continue
      const { a, b, length } = network[k]
      const origin = t.welfare[a] < t.welfare[b] ? a : b
      const dest = origin === a ? b : a
      const appeal = (t.welfare[dest] - t.welfare[origin]) * flow
      if (appeal > pull[origin]) {
        destination[origin] = dest
        pull[origin] = appeal
      }
      const leader = power[a] > power[b] ? a : b
      const member = leader === a ? b : a
      const support = (power[leader] - power[member]) * flow
      if (length < 2100 && support > influence[member] && prev.capital[leader] === leader
        && t.progress[leader] >= 2 && t.progress[member] >= 1.6) {
        influence[member] = support
        sponsor[member] = leader
      }
    }

    for (let i = 0; i < N; i++) {
      if (!t.capacity[i]) continue
      const j = destination[i]
      if (j !== -1 && pull[i] > 0.018) {
        const rate = Math.min(0.075, pull[i] * Math.min(0.13, dt / 125) + 0.16 * loss[i])
        const migrants = Math.floor(Math.min(t.people[i] * rate, t.capacity[j] * 0.05))
        t.migration[i] -= migrants
        t.migration[j] += migrants
        if (migrants >= 40 && rate >= 0.022) {
          this.record(i, year, 'migration', migrants.toLocaleString('en-US') + ' people move from '
            + basins[i].name + ' to the ' + basins[j].name + ' region.', j)
        }
      }
      const upper = t.capital[i]
      const r = roll(this.seeds[i], year, 16)
      if (upper !== i) {
        // A dependent catchment can leave a distressed or distant union.
        const fracture = dt / 580 + 1.6 * loss[upper] + Math.max(0, t.welfare[i] - t.welfare[upper]) * 0.4
        if (r < fracture) t.capital[i] = i
      } else if (sponsor[i] >= 0 && r < Math.min(0.26, dt * influence[i] / 460)) {
        t.capital[i] = sponsor[i]
      }
    }
    for (let i = 0; i < N; i++) {
      if (!t.capacity[i]) continue
      t.people[i] += t.migration[i]
      // Sponsors are strictly stronger and were sovereign at the previous tick.
      // Flatten any resulting chain to a single capital in the same frame.
      let capital = t.capital[i]
      while (capital !== t.capital[capital]) capital = t.capital[capital]
      t.capital[i] = capital
      if (prev.people[i] && capital !== prev.capital[i]) {
        const name = basins[i].name
        this.record(i, year, 'society', capital === i
          ? name + ' declares independence from ' + basins[prev.capital[i]].name + '.'
          : name + ' joins the ' + polity(capital, Math.floor(t.progress[capital]), this.seeds[capital]) + '.')
      }
    }
  }

  private seek(year: number) {
    const index = Math.max(0, asOf(grid, year, stamp))
    const last = Math.min(grid.length - 1, index + 1)
    for (let i = this.frames.length; i <= last; i++) this.advance(grid[i], this.frames[i - 1])
    return index
  }

  /** Local chronological feed, newest first, independent of current UI time. */
  chronicle(siteId: string, year: number, limit = 12): HistoryEvent[] {
    this.seek(year)
    return this.recent(this.byId.get(siteId) ?? [], year, limit)
  }

  private recent(events: HistoryEvent[], year: number, limit: number) {
    const end = asOf(events, year, eventDate) + 1
    return events.slice(Math.max(0, end - Math.max(0, Math.trunc(limit))), end).reverse().map(e => ({ ...e }))
  }

  at(input: number): WorldState {
    const year = Number.isFinite(input) ? clamp(input, MIN_YEAR, MAX_YEAR) : MIN_YEAR
    const index = this.seek(year)
    const a = this.frames[index], b = this.frames[index + 1] ?? a
    const years = index ? a.year - this.frames[index - 1].year : 1
    const f = a === b ? 0 : (year - a.year) / (b.year - a.year)
    let population = 0
    const sites = basins.map((s, i): Site => {
      const occupied = a.people[i] > 0
      const people = occupied ? Math.round(mix(a.people[i], b.people[i], f)) : 0
      const welfare = occupied ? mix(a.welfare[i], b.welfare[i], f) : 0
      const progress = a.progress[i], era = Math.floor(progress)
      const capital = occupied ? a.capital[i] : i
      // Larger catchments support larger neighborhoods. Small communities and
      // newly arrived families stay small enough to feel distinct at ground level.
      const relative = mix(s.early / 12, s.late / 215, smooth(1650, 2030, year))
      const density = clamp(relative ** 0.13, 0.57, 1.14)
      const scale = mix(0.92, density, smooth(0, 2.2, progress))
      const local = Math.min(540, sampleSizes[era] * scale * (0.73 + welfare * 0.40))
      population += people
      return {
        id: s.id, name: s.name, region: s.region, lat: s.lat, lon: s.lon,
        era, population: people, seed: this.seeds[i],
        polity: occupied ? polity(capital, Math.floor(a.progress[capital]), this.seeds[capital]) : 'Unsettled',
        culture: s.geography, geography: s.geography, tradition: occupied ? tradition(s, era) : '',
        prosperity: Math.round(welfare * 100),
        technology: occupied ? discoveries[i].slice(0, discovered(progress)) : [],
        residents: occupied ? Math.min(people, Math.round(local)) : 0,
        specialty: exportsByEra[i][era], staple: era === 0 ? 'wild foods' : s.staple, founded: this.founded[i],
        capitalId: occupied ? basins[capital].id : '',
        migration: Math.round(a.migration[i]), food: occupied ? mix(a.food[i], b.food[i], f) : 0,
        migrationRate: occupied ? 1000 * a.migration[i] / (a.people[i] * years) : 0,
        birthRate: a.birthRate[i], deathRate: a.deathRate[i],
      }
    })
    const routes: TradeRoute[] = []
    for (let i = 0; i < network.length; i++) {
      if (!a.flow[i]) continue
      const edge = network[i], from = basins[edge.a], to = basins[edge.b]
      routes.push({
        from: from.id, to: to.id,
        volume: Math.max(1, Math.round(100 * mix(a.flow[i], b.flow[i], f))),
        distance: edge.length, goods: sites[edge.a].specialty + ' / ' + sites[edge.b].specialty,
      })
    }
    return { year, population, sites, routes, events: this.recent(this.chronicles, year, 50) }
  }
}
