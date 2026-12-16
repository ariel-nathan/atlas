import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Economy } from '../src/economy.ts'
import { createLayout } from '../src/layout.ts'
import { HistoryModel, tradingPartners } from '../src/history.ts'
import { Climate } from '../src/climate.ts'
import { Village } from '../src/residents.ts'
import { jobs, jobWeights } from '../src/residents/jobs.ts'

const seed = 7283
const population = 320
const layout = createLayout(seed, 4, 'europe', 75)
const town = (era = 4) => new Economy(seed, era, 'europe', population, layout.plots)
const clock = {
  population, day: 220, hour: 14.5, year: 1250, season: 1, weather: 'Clear',
  event() {},
}
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, a + ' versus ' + b)
const crew = era => {
  const weights = jobWeights(era)
  const sum = weights.reduce((a, b) => a + b, 0)
  return weights.flatMap((weight, index) =>
    Array.from({ length: Math.round(.66 * population * weight / sum) },
      () => ({ job: jobs[index], skill: 50 })))
}

test('work, wages and household purchases balance on both sides of the market', () => {
  const e = town()
  const { treasury, stock } = e.snapshot()
  const wage = e.work('Farmer', 60, 50)
  assert.ok(wage > 0 && e.stock.food > stock.food && e.stock.grain > stock.grain)
  assert.ok(e.stock.tools < stock.tools)
  near(e.treasury, treasury - wage)
  const before = e.stock.food
  const purchase = e.buyFood(.5, .21)
  assert.ok(purchase.quantity > 0 && purchase.quantity <= .5 && purchase.cost <= .21)
  near(e.stock.food, before - purchase.quantity)
  near(e.treasury, treasury - wage + purchase.cost)
  e.stock.food = .13
  const last = e.buyFood(1, 10)
  near(last.quantity, .13)
  near(e.stock.food, 0)
  assert.deepEqual(e.buyFood(1, 10), { quantity: 0, cost: 0 })
})

test('a missing ingredient halts a recipe and shortages raise prices and demand', () => {
  const e = town()
  e.stock.grain = 0
  const { stock, prices } = e.snapshot()
  e.work('Baker', 30, 50)
  near(e.stock.food, stock.food)
  near(e.stock.wood, stock.wood)
  e.work('Farmer', 120, 50)
  const supplies = { ...e.stock }
  e.work('Baker', 30, 50)
  assert.ok(e.stock.food > supplies.food)
  assert.ok(e.stock.wood < supplies.wood && e.stock.grain < supplies.grain)
  const demand = e.jobDemand('Farmer')
  e.stock.food = 0
  e.step(60, { ...clock, weather: 'Storm' })
  assert.ok(e.prices.food > prices.food)
  assert.ok(e.jobDemand('Farmer') > demand)
  assert.ok(e.wage('Farmer', 85) > e.wage('Farmer', 15))
})

test('building needs materials, expands housing and rewinds live construction progress', () => {
  const e = town()
  const progress = e.progress
  const save = e.snapshot()
  const { plot } = e.projects[0]
  e.stock.tools = 0
  e.work('Builder', 600, 60)
  near(progress[plot], save.progress[plot])
  near(e.stock.wood, save.stock.wood)
  e.restore(save)
  e.work('Builder', 3000, 60)
  assert.equal(progress[plot], 1)
  assert.ok(e.housing > save.housing)
  assert.ok(e.stock.wood < save.stock.wood && e.stock.stone < save.stock.stone)
  e.restore(save)
  assert.equal(progress, e.progress)
  near(progress[plot], save.progress[plot])
  assert.deepEqual(e.snapshot(), save)
})

test('real trade routes move stock and cash, and floods temporarily close them', () => {
  const e = town()
  const world = new HistoryModel(seed).at(clock.year)
  const links = tradingPartners(world, 'valmont')
  assert.ok(links.length)
  e.setPartners(links)
  e.stock.cloth = 0
  e.stock.wood *= 3
  const treasury = e.treasury
  e.step(30, clock)
  assert.ok(e.tradeLog.some(t => t.direction === 'export'))
  assert.ok(e.tradeLog.some(t => t.direction === 'import'))
  const cashflow = e.tradeLog.reduce((total, t) => {
    assert.ok(links.some(link => link.name === t.partner))
    assert.ok(t.price > 0 && t.quantity > 0)
    return total + t.quantity * t.price * (t.direction === 'export' ? 1 : -1)
  }, 0)
  near(e.treasury, treasury + cashflow)
  const state = e.snapshot()
  e.disaster('Flood', .9)
  assert.ok(e.stock.food < state.stock.food && e.cropHealth < state.soil)
  assert.ok(e.hardship > state.stress && e.projects.length > state.projects.length)
  e.step(120, clock)
  assert.deepEqual(e.tradeLog, state.tradeLog)
  e.step(150, clock)
  assert.ok(e.tradeLog.length > state.tradeLog.length)
})

test('fractional clock steps and saved games replay deterministically', () => {
  const e = town()
  const other = town()
  e.step(37.625, clock)
  for (let i = 0; i < 301; i++) other.step(.125, clock)
  assert.deepEqual(e.snapshot(), other.snapshot())
  const checkpoint = e.snapshot()
  const play = () => {
    const events = []
    const next = { ...clock, event: text => events.push(text) }
    e.disaster('Wildfire', .8)
    e.work('Scholar', 5000, 80)
    e.buyFood(2, 3)
    e.step(210, next)
    e.advanceYear({ ...next, year: 1251, day: 585 }, crew(4))
    return { state: e.snapshot(), events }
  }
  const first = play()
  e.restore(JSON.parse(JSON.stringify(checkpoint)))
  assert.deepEqual(play(), first)
  assert.deepEqual(checkpoint, other.snapshot())
})

test('annual simulation stays bounded for 50 years in each era and responds to workforce loss', () => {
  for (let era = 0; era <= 7; era++) {
    const e = town(era)
    const workers = crew(era)
    for (let year = 1; year <= 50; year++) {
      if (year % 8 === 0) e.disaster('Drought', .75)
      e.advanceYear({ ...clock, day: year * 365 + 220, year: clock.year + year }, workers)
      assert.ok(Object.values(e.stock).every(x => Number.isFinite(x) && x >= 0))
      assert.ok(Object.values(e.prices).every(x => Number.isFinite(x) && x > 0))
      assert.ok(e.treasury >= 0 && Number.isFinite(e.treasury))
      assert.ok(e.progress.every(x => x >= 0 && x <= 1))
    }
    assert.ok(e.tech.length > 1 && e.foodDays > 0)
  }
  const empty = town()
  for (let year = 1; year <= 10; year++)
    empty.advanceYear({ ...clock, year: clock.year + year, day: year * 365 + 220 }, [])
  assert.ok(empty.foodDays < 1 && empty.hardship > .5)
  assert.equal(empty.tech.length, 1)
})

test('residents drive construction, technology and transactions in the opening settlement', () => {
  const world = new HistoryModel(seed).at(clock.year)
  const site = world.sites.find(s => s.id === 'valmont')
  const village = new Village(layout, seed, site.era, site.region, clock.year, site.residents)
  const e = new Economy(seed, site.era, site.region, site.residents, layout.plots, site)
  e.setPartners(tradingPartners(world, site.id))
  const climate = new Climate(seed, site.region, site.lat, site.lon)
  const opening = e.snapshot()
  const ctx = {
    ...clock, population: site.residents, progress: e.progress, work: e.work.bind(e),
    buyFood: e.buyFood.bind(e), jobDemand: e.jobDemand.bind(e),
  }
  for (let minute = 1; minute <= 240; minute++) {
    ctx.hour = clock.hour + minute / 60
    const conditions = climate.at(ctx.year, ctx.day, ctx.hour)
    ctx.season = conditions.season
    ctx.weather = conditions.weather
    village.step(1, ctx)
    ctx.population = village.people.length
    e.step(1, ctx)
  }
  assert.ok(village.people.some(p => p.income > 0))
  assert.ok(e.tradeLog.length > 0 && e.tech.length > opening.tech.length)
  assert.ok(e.housing > opening.housing)
  assert.ok(e.foodDays > 0 && e.stock.food !== opening.stock.food)
})
