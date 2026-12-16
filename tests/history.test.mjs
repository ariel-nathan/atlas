import assert from 'node:assert/strict'
import test from 'node:test'
import { HistoryModel, MAX_YEAR, MIN_YEAR, tradingPartners } from '../src/history.ts'

const run = new HistoryModel(7283)
const dates = [MIN_YEAR, -32000, -12700, -5500, -1000, -1, 1, 642, 1250, 1534, 1850, 1945, MAX_YEAR]

test('seeking in either direction reproduces the same world, including events and routes', () => {
  const forward = new HistoryModel(7283)
  const snapshots = dates.map(year => forward.at(year))
  for (const state of snapshots.reverse()) assert.deepEqual(run.at(state.year), state)
  assert.deepEqual(run.at(MIN_YEAR - 999), run.at(MIN_YEAR))
  assert.deepEqual(run.at(MAX_YEAR + 999), run.at(MAX_YEAR))
  const altered = run.at(1250)
  altered.sites[0].technology.push('unearned technology')
  altered.events[0].text = 'editing this copy must not change replay'
  altered.routes.length = 0
  assert.deepEqual(run.at(1250), forward.at(1250))
  assert.notDeepEqual(run.at(1250), new HistoryModel(9824).at(1250))
})

test('each catchment has a valid population and government and migration conserves people', () => {
  for (const year of dates) {
    const w = run.at(year)
    const lookup = new Map(w.sites.map(s => [s.id, s]))
    assert(lookup.size >= 40)
    assert.equal(lookup.size, w.sites.length)
    assert.equal(w.population, w.sites.reduce((n, s) => n + s.population, 0))
    assert.equal(w.sites.reduce((n, s) => n + s.migration, 0), 0)
    assert(w.population > 0)
    for (const s of w.sites) {
      assert(Number.isSafeInteger(s.population) && s.population >= 0)
      assert(s.residents <= s.population)
      assert.equal(s.founded <= year, s.population > 0)
      assert(s.era >= 0 && s.era <= 7 && Number.isInteger(s.era))
      assert(s.prosperity >= 0 && s.prosperity <= 100)
      assert(s.birthRate >= 0 && s.birthRate < 100)
      assert(s.deathRate >= 0 && s.deathRate < 100)
      assert(Number.isFinite(s.migrationRate))
      assert.equal(Math.sign(s.migrationRate), Math.sign(s.migration))
      if (!s.population) continue
      assert(s.technology.length > 0 && s.tradition.length > 0)
      const capital = lookup.get(s.capitalId)
      assert(capital?.population > 0)
      assert.equal(capital.id, capital.capitalId)
      assert.equal(capital.polity, s.polity)
    }
    for (const event of w.events) {
      assert(event.year <= year)
      assert(lookup.has(event.siteId))
    }
  }
})

test('geography, technology and sampled villagers change across the timeline', () => {
  const camps = run.at(MIN_YEAR)
  const medieval = run.at(1250)
  const modern = run.at(MAX_YEAR)
  assert(camps.sites.every(s => s.era === 0))
  assert(camps.sites.some(s => s.population === 0))
  assert(modern.sites.every(s => s.era === 7 && s.population > 0))
  assert(camps.population < medieval.population && medieval.population < modern.population)
  const start = medieval.sites.find(s => s.id === 'valmont')
  assert.equal(start.era, 4)
  assert.equal(start.region, 'europe')
  assert(start.residents >= 300 && start.residents <= 450)
  assert(Math.abs(start.migrationRate * start.population / 1_000 - start.migration / 10) < 0.01)
  const neighborhoods = medieval.sites.filter(s => s.population > 0)
  assert(new Set(neighborhoods.map(s => s.tradition)).size >= 60)
  assert(Math.max(...neighborhoods.map(s => s.residents)) - Math.min(...neighborhoods.map(s => s.residents)) > 100)
  const end = modern.sites.find(s => s.id === 'valmont')
  assert.notEqual(start.tradition, end.tradition)
  assert(end.technology.length > start.technology.length)
  const latest = run.chronicle('valmont', 1250, 9)
  assert.equal(latest.length, 9)
  assert(latest.every((e, i) => e.year <= 1250 && (!i || e.year <= latest[i - 1].year)))
  assert.deepEqual(run.chronicle('valmont', MIN_YEAR), [])
})

test('trade routes link occupied communities and provide usable local supplier records', () => {
  for (const year of dates) {
    const w = run.at(year)
    const inhabited = new Set(w.sites.filter(s => s.population).map(s => s.id))
    const edges = new Set()
    for (const r of w.routes) {
      assert(inhabited.has(r.from) && inhabited.has(r.to))
      assert.notEqual(r.from, r.to)
      assert(r.volume >= 1 && r.volume <= 100 && r.distance > 0)
      const key = [r.from, r.to].sort().join('/')
      assert(!edges.has(key))
      edges.add(key)
    }
  }
  const w = run.at(1250)
  const partners = tradingPartners(w, 'valmont')
  assert(partners.length > 0)
  assert.equal(partners.length, w.routes.filter(r => r.from === 'valmont' || r.to === 'valmont').length)
  assert(partners.every((p, i) => p.name && p.good && p.distance && (!i || p.volume <= partners[i - 1].volume)))
  assert.deepEqual(tradingPartners(w, 'unknown-site'), [])
  assert(new Set(run.at(MAX_YEAR).routes.map(r => r.volume)).size > 10)
})
