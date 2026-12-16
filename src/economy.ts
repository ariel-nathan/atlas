import {openWorks,paidWorks,royalTask,supplyStone,type WorksAccount} from './amboise/works.ts'
import type { Plot } from './layout'
import {
  advances, baseValue, cropsBySeason, districts, emptyStores, fishBySeason,
  foodShare, forageBySeason, goods, jobOutputs, target,
  type Amounts, type District, type Good,
} from './economy/catalog.ts'

export type { Good } from './economy/catalog.ts'
export { goods } from './economy/catalog.ts'

export interface EconomyContext {
  hour: number
  day: number
  year: number
  season: number
  weather: string
  population: number
  event: (text: string) => void
}

export interface Shipment {
  day: number
  hour: number
  partner: string
  good: Good
  direction: 'import' | 'export'
  quantity: number
  /** Price per unit, including the effects of freight and negotiation. */
  price: number
}

export interface TradePartner {
  name: string
  good: string
  /** Expected traffic on the route, 1..100. */
  volume: number
  /** Kilometres between communities. */
  distance: number
}

export interface Project {
  plot: number
  kind: string
  progress: number
}

/** Every mutable variable, including pending events and the RNG, lives here.
 * The layout and the historical setting are supplied by the owning town. */
export interface EconomyState {
  works?:WorksAccount
  version: 1
  rng: number
  population: number
  day: number
  hour: number
  season: number
  weather: string
  stock: Amounts
  prices: Amounts
  net: Amounts
  previous: Amounts
  unfilled: Amounts
  /** Money held by employers, market stalls and the civic fund. */
  treasury: number
  progress: number[]
  projects: Project[]
  beds: number
  housing: number
  research: number
  tech: string[]
  partners: TradePartner[]
  tradeLog: Shipment[]
  nextShipment: number
  traders: number
  stress: number
  soil: number
  wear: number
  routeDelay: number
  foodBand: number
  events: string[]
  accumulator: number
}

const min = Math.min, max = Math.max
const clamp = (v: number, low = 0, high = 1) => min(high, max(low, v))
const DAY = 1440

type Input = [Good, number]
const bread: Input[] = [['grain', 1.08], ['wood', .054]]
const metal: Input[] = [['ore', .91], ['wood', .64], ['stone', .23]]
const flint: Input[] = [['wood', .72], ['stone', 1.1]]
const fabric: Input[] = [['fiber', 1.35]]
const remedies: Input[] = [['herbs', 1.2], ['cloth', .05]]

/**
 * Real work and purchases move inventory. No supply is derived from the
 * population alone. One simulation second is one minute of the town clock.
 * The scheduler calls work / buyFood for individual actions and step once
 * for the shared market, weather, upkeep, trade, and event delivery.
 */
export class Economy {
  readonly era: number
  readonly region: string
  private readonly plots: Plot[]
  private readonly district: District
  private readonly constructionAccount:boolean
  private readonly yieldPerMinute: number
  private s: EconomyState

  constructor(
    seed: number, era: number, region: string, population: number, plots: Plot[],
    regional?: { food: number; prosperity: number; id?:string },
  ) {
    this.constructionAccount=regional?.id==='amboise'
    this.era = clamp(Math.floor(era), 0, 7)
    this.region = region
    this.plots = plots
    this.district = districts[region] ?? districts.europe
    this.yieldPerMinute = 1.18 / (300 * .66 * foodShare[this.era])
    const n = max(0, Math.floor(population))
    this.s = {
      version: 1, rng: (seed ^ 0x41c684bc ^ this.era) | 0,
      population: n, day: 0, hour: 10, season: 1, weather: 'Clear',
      stock: emptyStores(), prices: emptyStores(), net: emptyStores(),
      previous: emptyStores(), unfilled: emptyStores(), treasury: n * 1.7,
      progress: plots.map(() => 1), projects: [], beds: 0, housing: 0,
      research: 0, tech: [advances[this.era][0]],
      partners: [], tradeLog: [], nextShipment: 0, traders: 0, stress: 0,
      soil: 1, wear: .03, routeDelay: 0, foodBand: 0, events: [], accumulator: 0,
    }
    const s = this.s
    if(this.constructionAccount)s.works=openWorks()
    for (const good of goods) {
      const scale = .76 + this.random() * .52
      s.stock[good] = this.reserve(good) * scale
    }
    // Local endowments create distinct opening bids across regions.
    s.stock.wood *= this.district.wood
    s.stock.stone *= this.district.stone
    s.stock.food *= .82 + .32 * this.district.crop
    if (this.era === 0) s.stock.grain = 0
    if (this.era < 2) s.stock.ore = 0
    s.stock.cloth *= .72
    s.stock.herbs *= 1.22
    // Seed conditions from the wider catchment once. From this point onward
    // local production and cargo determine what the village can actually use.
    if (regional) {
      const harvest = clamp(regional.food, .55, 1.34)
      const capital = .58 + .60 * clamp(regional.prosperity / 100)
      s.stock.food *= harvest
      s.stock.grain *= harvest
      s.stock.tools *= capital
      s.stock.medicine *= capital
      s.treasury *= capital
      s.stress = max(0, 1 - harvest) * .52
      s.soil = .60 + .40 * harvest
    }
    s.previous = { ...s.stock }
    for (const good of goods) s.prices[good] = this.quote(good)
    s.research = .78 + this.random() * .10
    s.nextShipment = 16 + this.random() * 10

    const homes = plots.filter(p => p.kind === 'home')
    const unfinished = homes.length >= 24 ? 3 : homes.length >= 14 ? 2 : homes.length >= 5 ? 1 : 0
    for (let i = 0; i < unfinished; i++) {
      const home = homes[homes.length - 1 - i]
      this.project(home, [.68, .27, .04][i])
    }
    s.beds = max(3, Math.ceil(n / max(1, homes.length - unfinished)))
    s.housing = (homes.length - unfinished) * s.beds
  }

  get works(){return this.s.works}
  get stock(): Record<string, number> { return this.s.stock }
  get prices(): Record<string, number> { return this.s.prices }
  /** Smoothed change in inventory per day. Includes commerce and spoilage. */
  get netPerDay(): Record<string, number> { return this.s.net }
  get treasury() { return this.s.treasury }
  get progress() { return this.s.progress }
  get housing() { return this.s.housing }
  get projects() { return this.s.projects }
  get tradeLog() { return this.s.tradeLog }
  get tech() { return this.s.tech }
  get nextTech(): string { return advances[this.era][this.s.tech.length] ?? '' }
  get research() { return this.s.research }
  get foodDays() { return this.s.stock.food / max(1, this.s.population) }
  get cropHealth() { return this.s.soil }
  get hardship() { return this.s.stress }
  get nextTradeMinutes() { return max(0, this.s.nextShipment) + this.s.routeDelay }

  /** Nearby settlements supplied by the regional simulation. Small exchanges
   * with the surrounding countryside remain possible for an isolated village. */
  setPartners(routes: readonly (string | TradePartner)[]) {
    const partners = new Map<string, TradePartner>()
    for (const row of routes) {
      const route = typeof row === 'string' ? { name: row, good: '', volume: 50, distance: 0 } : row
      const name = route.name.trim()
      if (name && !partners.has(name)) {
        partners.set(name, {
          name, good: route.good, volume: clamp(route.volume, 1, 100), distance: max(0, route.distance),
        })
      }
    }
    this.s.partners = [...partners.values()]
  }

  snapshot(): EconomyState { return structuredClone(this.s) }

  restore(state: EconomyState) {
    if (state.version !== 1 || state.progress.length !== this.plots.length)
      throw new Error('Economy snapshot does not match this town')
    const restored = structuredClone(state)
    if(this.constructionAccount)restored.works??=openWorks()
    // Animation and resident contexts keep a reference to this live array.
    // Preserve it when rewinding to a different construction stage.
    const progress = this.s.progress
    for (let i = 0; i < progress.length; i++) progress[i] = restored.progress[i]
    restored.progress = progress
    this.s = restored
  }

  private random() {
    // Mulberry32. Storing the single state word makes replays independent of
    // rendering frequency, geography generation and other simulation agents.
    let h = this.s.rng = (this.s.rng + 0x6d2b79f5) | 0
    h = Math.imul(h ^ (h >>> 15), 1 | h)
    h ^= h + Math.imul(h ^ (h >>> 7), 61 | h)
    return ((h ^ (h >>> 14)) >>> 0) / 4294967296
  }

  private reserve(good: Good) {
    if ((good === 'ore' && this.era < 2) || (good === 'grain' && this.era === 0)) return 0
    return target[good] * this.s.population
  }

  private coverage(good: Good) {
    const reserve = this.reserve(good)
    return reserve > 0 ? this.s.stock[good] / reserve : 1
  }

  private quote(good: Good) {
    const s = this.s
    const unmet = s.unfilled[good] / max(.05, this.reserve(good))
    const scarcity = Math.pow(1.16 / (.16 + this.coverage(good)), .70)
    const season = good === 'wood' && s.season === 3 ? 1.18
      : good === 'food' && s.season === 2 ? .92 : 1
    return baseValue[good] * clamp(scarcity * season + unmet * .48, .42, 3.7)
  }

  /** A relative signal for occupation choice. One is a normally supplied job. */
  jobDemand(job: string): number {
    const s = this.s
    if (s.works && job==='Builder' && s.works.funds>0) return 1.12
    if (s.works && job==='Miner') return s.works.rough>10?1.26:.87
    if (job === 'Builder') return s.projects.length ? 1.18 + min(.7, .15 * (s.projects.length - 1)) : .38 + s.wear
    if (job === 'Engineer') return s.projects.length ? 1.22 : .94
    if (job === 'Scholar' || job === 'Teacher') return this.nextTech ? 1.04 : .78
    if (job === 'Trader' || job === 'Merchant') return clamp(.98 + .5 * s.stress + .28 * (1 - this.coverage('food')), .62, 1.9)
    if (job === 'Child' || job === 'Elder') return .25
    const good = jobOutputs[job]
    if (!good) return .8
    let signal = s.prices[good] / baseValue[good]
    if (job === 'Miner' && this.era >= 2) signal = signal * .6 + .4 * s.prices.ore / baseValue.ore
    if (job === 'Baker' && !s.stock.grain) signal *= .35
    if (job === 'Artisan' && (!s.stock.wood || !s.stock.stone || (this.era >= 2 && !s.stock.ore))) signal *= .45
    if (job === 'Weaver' && !s.stock.fiber) signal *= .45
    if (job === 'Healer') signal += .75 * s.stress
    return clamp(signal, .25, 2)
  }

  /** Prospective pay per minute of labor before constraints on raw materials. */
  wage(job: string, skill = 50) {
    if (job === 'Child' || job === 'Elder') return 0
    const capital = clamp(.55 + .42 * this.s.treasury / max(1, this.s.population), .55, 1.06)
    return .0061 * (.76 + clamp(skill, 0, 100) * .0048)
      * (.43 + .57 * this.jobDemand(job)) * capital
  }

  /**
   * Individual food purchase. Community meals provide a safety net to those
   * without wages, but they draw from the very same finite provisions.
   */
  buyFood(amount: number, budget: number): { quantity: number; cost: number } {
    if (!(amount > 0) || !Number.isFinite(amount)) return { quantity: 0, cost: 0 }
    const s = this.s
    const price = s.prices.food
    const funds = budget >= 0 ? budget : 0
    const paid = min(amount, s.stock.food, funds / price)
    const support = clamp(this.foodDays / 2, .24, 1)
    const quantity = min(s.stock.food, paid + (amount - paid) * support)
    const cost = min(funds, paid * price)
    s.stock.food -= quantity
    s.treasury += cost
    s.unfilled.food += amount - quantity
    return { quantity, cost }
  }

  /** A visit uses part of a bundle. A shared reserve supports households
   * without savings, and extra demand comes out of the same finite stock. */
  buyMedicine(budget: number): { quantity: number; cost: number } {
    const s = this.s
    const funds = Number.isFinite(budget) ? max(0, budget) : 0
    const amount = .12
    const paid = min(amount, s.stock.medicine, funds / s.prices.medicine)
    const support = clamp(s.stock.medicine / max(.1, this.reserve('medicine')), .1, 1)
    const quantity = min(s.stock.medicine, paid + (amount - paid) * support)
    const cost = min(funds, paid * s.prices.medicine)
    s.stock.medicine -= quantity
    s.treasury += cost
    s.unfilled.medicine += amount - quantity
    return { quantity, cost }
  }

  private consume(good: Good, quantity: number) {
    const s = this.s
    const used = min(s.stock[good], quantity)
    s.stock[good] -= used
    s.unfilled[good] += quantity - used
    return used
  }

  /** All ingredients are withdrawn in proportion to what can actually be made. */
  private make(good: Good, quantity: number, recipe: Input[]) {
    const stock = this.s.stock
    let actual = quantity
    for (const [input, amount] of recipe) actual = min(actual, stock[input] / amount)
    for (const [input, amount] of recipe) {
      stock[input] = max(0, stock[input] - actual * amount)
      if (stock[input] < .00001) this.s.unfilled[input] += amount * (quantity - actual)
    }
    stock[good] += actual
    return quantity > 0 ? actual / quantity : 0
  }

  /** Returns money actually paid. Input shortages reduce output and pay. */
  work(job: string, seconds: number, skill = 50, site?:string): number {
    if (!(seconds > 0) || !Number.isFinite(seconds) || job === 'Child' || job === 'Elder') return 0
    const s = this.s, stock = s.stock, district = this.district
    const advanced = s.tech.length
    const pay = this.wage(job, skill) * seconds
    const skilled = seconds * (.72 + .0056 * clamp(skill, 0, 100))
    const manual = job === 'Farmer' || job === 'Fisher' || job === 'Gatherer'
      || job === 'Herdsman' || job === 'Miner' || job === 'Woodcutter'
    let efficacy = 1
    if (manual) {
      const wear = (.00010 + this.era * .000006) * seconds * (advanced >= 3 ? .8 : 1)
      const available = this.consume('tools', wear) / wear
      efficacy = 1 - (.27 + .036 * this.era) * (1 - available)
    }
    const productive = skilled * efficacy * (1 - s.stress * .28) * (1 - s.wear * .12)
    const weather = s.weather
    const outside = weather === 'Storm' ? .55 : weather === 'Snow' ? .77 : weather === 'Rain' ? .88 : 1
    if(s.works&&royalTask(job,site))return paidWorks(s,job,site,seconds,productive*outside,pay)
    const harvest = productive * this.yieldPerMinute * (advanced >= 2 ? 1.11 : 1)
    let completed = 1
    let knowledge = .028
    switch (job) {
      case 'Farmer': {
        const crop = harvest * district.crop * s.soil * cropsBySeason[s.season] * outside
        stock.food += crop * (this.era === 0 ? 1 : .73)
        if (this.era !== 0) stock.grain += crop * .45
        stock.fiber += crop * .042
        break
      }
      case 'Fisher':
        stock.food += harvest * district.fish * fishBySeason[s.season] * (weather === 'Storm' ? .18 : outside)
        break
      case 'Gatherer': {
        const forage = harvest * forageBySeason[s.season] * (.58 + s.soil * .42) * outside
        stock.food += forage * .93
        stock.herbs += forage * .085
        stock.wood += forage * .093
        stock.fiber += forage * .07
        if (this.era < 2) stock.stone += forage * .064
        break
      }
      case 'Herdsman':
        stock.food += harvest * .94 * district.pasture * (.68 + s.soil * .32)
        stock.fiber += harvest * .20
        break
      case 'Woodcutter':
        stock.wood += productive * .0108 * district.wood * outside
        stock.herbs += productive * .00038
        break
      case 'Miner':
        stock.stone += productive * .008 * district.stone
        if (this.era >= 2) stock.ore += productive * .0037 * district.stone
        break
      case 'Baker':
        completed = this.make('food', harvest * 1.38, bread)
        break
      case 'Artisan':
        completed = this.make('tools', productive * .0026 * (advanced >= 3 ? 1.14 : 1), this.era < 2 ? flint : metal)
        knowledge = .075
        break
      case 'Weaver':
        completed = this.make('cloth', productive * .0028, fabric)
        break
      case 'Healer':
        completed = this.make('medicine', productive * .0018, remedies)
        s.stress = max(0, s.stress - productive * .008 * (.35 + .65 * completed) / max(1, s.population))
        knowledge = .16
        break
      case 'Builder':
      case 'Engineer':
        completed = this.build(productive * outside * (job === 'Engineer' ? 1.36 : 1))
        if (job === 'Engineer') knowledge = .44
        break
      case 'Merchant':
      case 'Trader':
        s.traders += productive
        knowledge = .06
        break
      case 'Teacher': knowledge = .89; break
      case 'Scholar': knowledge = 1.12; break
      default: return 0
    }
    this.learn(productive * knowledge * (.42 + .58 * completed))
    const wage = min(s.treasury, pay * (.38 + .62 * completed))
    s.treasury -= wage
    return wage
  }

  private learn(effort: number) {
    if(this.constructionAccount)return
    const s = this.s
    if (!this.nextTech) return
    const cost = max(1, s.population) * (14 + 6 * (s.tech.length - 1))
    s.research += effort / cost
    if (s.research < 1) return
    const advance = this.nextTech
    s.tech.push(advance)
    s.research = this.nextTech ? min(.99, s.research - 1) : 1
    s.events.push('New knowledge spreads · ' + advance)
  }

  private project(plot: Plot, progress: number) {
    const s = this.s
    const existing = s.projects.find(p => p.plot === plot.id)
    if (existing) {
      existing.progress = progress
    } else {
      if (plot.kind === 'home' && s.beds > 0) s.housing = max(0, s.housing - s.beds)
      s.projects.push({ plot: plot.id, kind: plot.kind, progress })
    }
    s.progress[plot.id] = progress
  }

  private build(minutes: number) {
    const s = this.s
    const project = s.projects[0]
    if (!project) {
      // Between projects, crews maintain roads, roofs and household equipment.
      const supplies = min(minutes, s.stock.wood / .0022, s.stock.stone / .0012)
      this.consume('wood', supplies * .0022)
      this.consume('stone', supplies * .0012)
      s.wear = max(0, s.wear - supplies * .006 / max(1, s.population))
      return .6 + .4 * supplies / max(.00001, minutes)
    }
    const plot = this.plots[project.plot]
    const area = max(16, plot.w * plot.d)
    const advanced = s.tech.length >= 5
    const cost = (840 + 13 * area) * (advanced ? .80 : 1)
    const wood = (this.era < 2 ? .16 : .25) * area
    const stone = (this.era < 2 ? .028 : .122) * area
    const tools = (this.era < 2 ? .006 : .014) * area
    const possible = min(1 - project.progress, minutes / cost)
    const fraction = min(possible, s.stock.wood / wood, s.stock.stone / stone, s.stock.tools / tools)
    this.consume('wood', wood * fraction)
    this.consume('stone', stone * fraction)
    this.consume('tools', tools * fraction)
    project.progress += fraction
    if (project.progress >= 1 - 1e-8) {
      project.progress = 1
      s.projects.shift()
      if (project.kind === 'home') s.housing += s.beds
      s.events.push(project.kind === 'home'
        ? 'A home opens for ' + s.beds + ' residents'
        : 'Repairs complete at the ' + project.kind)
    }
    s.progress[project.plot] = project.progress
    return possible ? fraction / possible : 1
  }

  /** A local shock has both immediate losses and persistent consequences. */
  disaster(kind: string, severity: number): void {
    if (!(severity > 0)) return
    const s = this.s
    const impact = clamp(severity) * (s.tech.length >= 5 ? .82 : 1)
    const type = kind.toLowerCase()
    const drought = type === 'drought' || type === 'heatwave'
    const freeze = type === 'blizzard' || type === 'frost'
    const fire = type === 'wildfire' || type === 'fire'
    const flood = type === 'flood'
    const quake = type === 'earthquake'
    const food = s.stock.food * impact * (fire ? .38 : flood ? .29 : drought ? .14 : .10)
    s.stock.food -= food
    s.stock.grain *= 1 - impact * (fire || flood ? .46 : .18)
    s.stock.wood *= 1 - impact * (fire ? .63 : freeze ? .31 : .07)
    s.stock.tools *= 1 - impact * (quake ? .34 : .055)
    s.soil = max(.18, s.soil - impact * (drought ? .78 : freeze || flood ? .55 : .25))
    s.stress = min(1, s.stress + impact * .63)
    s.wear = min(1, s.wear + impact * (quake ? .76 : .27))
    s.routeDelay = max(s.routeDelay, impact * (flood || quake ? 210 : 87))
    if (!drought && !freeze && this.plots.length > 0) {
      const count = Math.round(this.plots.length * impact * (quake ? .12 : fire || flood ? .08 : .033))
      const vulnerable = this.plots.filter(p => s.progress[p.id] === 1)
      for (let i = 0; i < count && vulnerable.length; i++) {
        const idx = Math.floor(this.random() * vulnerable.length)
        const [plot] = vulnerable.splice(idx, 1)
        this.project(plot, clamp(1 - impact * (.28 + .61 * this.random()), .05, .97))
      }
    }
    s.events.push(kind + ' spoils ' + Math.round(food) + ' food rations')
    s.nextShipment = min(s.nextShipment, 14)
  }

  private ship(good: Good, quantity: number, price: number, partner: string, direction: Shipment['direction']) {
    if (quantity <= .001) return
    const s = this.s
    const change = direction === 'import' ? quantity : -quantity
    s.stock[good] = max(0, s.stock[good] + change)
    s.treasury = max(0, s.treasury - change * price)
    s.tradeLog.unshift({ day: s.day, hour: s.hour, partner, good, quantity, price, direction })
    if (s.tradeLog.length > 36) s.tradeLog.length = 36
  }

  /** A caravan has finite space and money. First sell local surpluses, then
   * bid for the most urgent shortage. No order means no shipment. */
  private market() {
    const s = this.s, n = s.population
    if (!n) return
    const routes = s.partners
    let route: TradePartner | undefined
    let total = 0
    for (const link of routes) {
      // Weighted reservoir sampling. Nearby high-traffic routes dominate but
      // longer journeys occasionally bring a foreign specialty to market.
      const weight = link.volume / (350 + link.distance)
      total += weight
      if (this.random() * total < weight) route = link
    }
    const partners = this.district.partners
    const partner = this.constructionAccount?'Town exchange':route?.name ?? partners[Math.floor(this.random() * partners.length)]
    const distance = min(1, (route?.distance ?? 0) / 2400)
    const volume = (route?.volume ?? 50) / 100
    const tradeSkill = clamp(s.traders / (n * 3)) + (s.tech.length >= 4 ? .35 : 0)
    const cargo = n * (.024 + .072 * tradeSkill) * (.78 + .44 * volume) * (1 - .26 * s.stress)
    const freight = .18 - tradeSkill * .085 + .085 * distance
    let sell: Good | undefined, buy: Good | undefined
    let sale = 0, purchase = 0, bestSale = 0, bestBuy = 0
    for (const good of goods) {
      if (!this.reserve(good)) continue
      const coverage = this.coverage(good)
      const external = baseValue[good] * (.87 + this.random() * .26) * (route?.good === good ? .74 : 1)
      const bid = external * (1 - freight)
      const ask = external * (1 + freight)
      const surplus = coverage - 1
      const gain = surplus + .48 * (bid / s.prices[good] - 1)
      if (surplus > .08 && gain > bestSale) {
        bestSale = gain
        sale = bid
        sell = good
      }
      const priority = good === 'food' ? 2.6 : good === 'tools' || good === 'wood' ? 1.2 : 1
      const need = priority * (-surplus + .33 * (s.prices[good] / ask - 1))
      if (coverage < .88 && need > bestBuy) {
        bestBuy = need
        purchase = ask
        buy = good
      }
    }
    const previous = s.tradeLog[0]
    if(s.works && route?.good==='stone')supplyStone(s,route,cargo,freight)
    if (sell) {
      const quantity = min(s.stock[sell] - this.reserve(sell), cargo / baseValue[sell])
      this.ship(sell, quantity, sale, partner, 'export')
    }
    if (buy) {
      const funds = max(0, s.treasury - n * (buy === 'food' ? .06 : .34))
      const quantity = min(this.reserve(buy) - s.stock[buy], cargo / baseValue[buy], funds / purchase)
      this.ship(buy, quantity, purchase, partner, 'import')
    }
    const shipment = s.tradeLog[0]
    if (shipment && previous !== shipment) {
      const action = shipment.direction === 'import' ? ' delivered ' : ' purchased '
      const amount = shipment.quantity < 5 ? shipment.quantity.toFixed(1) : Math.round(shipment.quantity)
      s.events.push(shipment.partner + action + amount + ' ' + shipment.good)
    }
    s.nextShipment = 140 + 74 * this.random() + distance * 49
    s.traders = 0
  }

  private tick(minutes: number) {
    const s = this.s, n = s.population, stock = s.stock
    const days = minutes / DAY
    const weather = s.weather
    const soil = weather === 'Drought' ? .39 : weather === 'Rain' ? 1.17 : weather === 'Storm' ? .82 : 1
    s.soil += (soil - s.soil) * (1 - Math.exp(-days * (weather === 'Drought' ? 2 : .64)))
    s.routeDelay = max(0, s.routeDelay - minutes)
    s.wear = clamp(s.wear + days * .028)
    const cold = s.season === 3 || weather === 'Snow'
    const heat = n * days * (cold ? .106 : .045)
    const clothing = n * days * (cold ? .019 : .011)
    const treatment = n * days * (.005 + .027 * s.stress)
    const unmet = (heat - this.consume('wood', heat)) * 2
      + (clothing - this.consume('cloth', clothing)) * 3
      + (treatment - this.consume('medicine', treatment)) * 8
    const recovery = s.tech.length >= 7 ? .56 : .37
    s.stress = clamp(s.stress * Math.exp(-days * recovery) + unmet / max(1, n) + days * max(0, 1 - this.foodDays) * .31)

    // Households can cook grain without an employed baker, using more fuel
    // and returning fewer meals. Grain stays valuable during crop failures.
    if (this.era > 0 && stock.grain > 0 && this.foodDays < 3.7) {
      const quantity = min(stock.grain, n * days * .54, stock.wood / .085)
      stock.grain -= quantity
      this.consume('wood', quantity * .085)
      stock.food += quantity * .76
    }
    const preservation = s.tech.length >= 6 ? .48 : 1
    stock.food *= Math.exp(-days * (cold ? .010 : .023) * preservation)
    stock.grain *= Math.exp(-days * .007 * preservation)
    stock.herbs *= Math.exp(-days * .035 * preservation)
    // Perishables in excess of the local storage capacity spoil more quickly.
    // Rates are integrated in days so they are independent of playback speed.
    if(n>0){
      const limit = n * (this.era < 1 ? 5 : this.era < 6 ? 7.5 : 11)
      stock.food -= max(0, stock.food - limit) * (1 - Math.exp(-days * 2.8))
      stock.grain -= max(0, stock.grain - n * 4) * (1 - Math.exp(-days * .9))
    }

    if (!s.routeDelay && weather !== 'Storm' && n > 0) {
      s.nextShipment -= minutes * (weather === 'Fog' ? .72 : 1) + s.traders * minutes / (n * 10)
      if (s.nextShipment <= 0) this.market()
    }
    // The EMA uses actual inventory differences so UI graphs agree with the
    // observed balance even when a purchase, loss, or shipment is instantaneous.
    const priceBlend = 1 - Math.exp(-minutes / 47)
    const netBlend = 1 - Math.exp(-minutes / 420)
    const forget = Math.exp(-minutes / 240)
    for (const good of goods) {
      s.unfilled[good] *= forget
      s.prices[good] += (this.quote(good) - s.prices[good]) * priceBlend
      const net = (stock[good] - s.previous[good]) / days
      s.net[good] += (net - s.net[good]) * netBlend
      s.previous[good] = stock[good]
    }
    const band = this.foodDays < .7 ? 2 : this.foodDays < 1.8 ? 1 : 0
    if (band > s.foodBand) {
      s.events.push(band === 2 ? 'Less than one day of food remains' : 'Food stores are running low')
      s.nextShipment = min(s.nextShipment, 32)
    } else if (s.foodBand && !band) {
      s.events.push('Food reserves recover')
    }
    s.foodBand = band
  }

  step(dt: number, context: EconomyContext) {
    const s = this.s
    s.population = max(0, Math.floor(context.population))
    s.hour = context.hour
    s.day = context.day
    s.season = clamp(Math.floor(context.season), 0, 3)
    s.weather = context.weather
    if (dt > 0 && Number.isFinite(dt)) s.accumulator += dt
    // Fixed market ticks keep frame-rate changes out of the price integrator.
    while (s.accumulator >= 1) {
      s.accumulator -= 1
      this.tick(1)
    }
    if (s.events.length) {
      const messages = s.events
      s.events = []
      for (const text of messages) context.event(text)
    }
  }

  /**
   * Coarse time uses a representative production and market day for each
   * season. Residents can also settle their own annual household accounts
   * through work and buyFood. A store of food still means days of reserves
   * on return to real time. No per-minute loop over a whole year is needed.
   */
  advanceYear(context: EconomyContext, workforce: { job: string; skill: number }[]) {
    const s = this.s
    const jobs = new Map<string, { count: number; skills: number }>()
    for (const worker of workforce) {
      if (worker.job === 'Child' || worker.job === 'Elder') continue
      const group = jobs.get(worker.job) ?? { count: 0, skills: 0 }
      group.count++
      group.skills += clamp(worker.skill, 0, 100)
      jobs.set(worker.job, group)
    }
    // Keep the order independent of the allocation of IDs to households.
    const sectors = [...jobs.keys()].sort()
    this.step(0, context)
    const n = s.population
    const startHousing = s.housing
    const startTech = s.tech.length
    const startBand = s.foodBand
    const startingSeason = s.season
    const startingStress = s.stress
    const annualYield = .85 + .30 * this.random()
    const shock = max(0, 1 - s.soil, s.wear - .08, startingStress)
    for (let quarter = 0; quarter < 4; quarter++) {
      s.season = (startingSeason + quarter + 1) % 4
      s.day = context.day - (3 - quarter) * 91
      const roll = this.random()
      s.weather = quarter === 3 ? context.weather
        : roll < .045 ? 'Storm' : roll < .14 ? 'Drought' : roll < .31
          ? (s.season === 3 ? 'Snow' : 'Rain') : 'Clear'
      // Bad weather reduces the working day as well as outdoor yields.
      const hours = (.91 + this.random() * .18) * (s.weather === 'Storm' ? .76 : 1)
      const minutes = 294 * hours * annualYield * (1 - shock * .35)
      for (let period = 0; period < 4; period++) {
        s.hour = 6 + 5 * period
        let payroll = 0
        for (const job of sectors) {
          const group = jobs.get(job)!
          payroll += this.work(job, group.count * minutes / 4, group.skills / group.count)
        }
        this.buyFood(n * .93 / 4, payroll + n * .04)
        for (let h = 0; h < 6; h++) this.tick(60)
      }
      // Surplus beyond local storage capacity is lost between harvests.
      // A share of excess cash leaves the market as regional taxes or tribute.
      for (const good of goods) {
        const capacity = this.reserve(good) * (good === 'food' ? 1.92 : 2.4)
        if (s.stock[good] > capacity) {
          s.stock[good] = capacity
          s.previous[good] = capacity
        }
      }
      s.treasury -= max(0, s.treasury - n * 2.2) * .25
    }
    s.hour = context.hour
    // A single year can restore the harvest after a shock while families are
    // still rebuilding. This residual affects next year's job and health risks.
    s.stress = max(s.stress, startingStress * .42)
    // The shipment ledger retains every recent trade. Aggregate the public
    // chronicle so long jumps leave room for individual life events.
    s.events.length = 0
    if (s.tech.length > startTech) context.event('New knowledge spreads · ' + s.tech.slice(startTech).join(', '))
    if (s.housing > startHousing) context.event('Builders added room for ' + (s.housing - startHousing) + ' residents')
    if (s.foodBand > startBand) context.event(s.foodBand === 2 ? 'Severe food shortage after a poor harvest' : 'Food stores are running low')
    else if (startBand && !s.foodBand) context.event('Food reserves recover')
  }
}
