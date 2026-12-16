import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLayout } from '../src/layout.ts'
import { Village } from '../src/residents.ts'
import { Economy } from '../src/economy.ts'
import { jobs, jobWeights } from '../src/residents/jobs.ts'

const seed = 7283
const tradition = 'Families stamp their loaves with carved seals before sharing the village oven.'
const layout = createLayout(seed, 4, 'europe', 75)
function settlement(population = 389, year = 1250) {
  const village = new Village(layout, seed, 4, 'europe', year, population)
  const economy = new Economy(seed, 4, 'europe', population, layout.plots)
  const events = []
  const context = {
    day: 220, year, hour: 14.5, season: 1, weather: 'Clear', population,
    tradition, progress: economy.progress,
    work: economy.work.bind(economy), buyFood: economy.buyFood.bind(economy),
    treat: economy.buyMedicine.bind(economy), jobDemand: economy.jobDemand.bind(economy),
    event: (text, id) => events.push({ text, id }),
  }
  const step = (dt) => {
    const hours = context.hour + dt / 60
    context.day += Math.floor(hours / 24)
    context.hour = hours % 24
    context.population = village.people.length
    village.step(dt, context)
    economy.step(dt, context)
  }
  const annual = () => {
    context.year += context.year === -1 ? 2 : 1
    context.day += 365
    village.advanceYear(context)
    context.population = village.people.length
    economy.advanceYear(context, village.people)
  }
  return { village, economy, context, events, step, annual }
}

function validate(village) {
  const all = [...village.people, ...village.dead, ...village.emigrants]
  assert.equal(new Set(all.map(p => p.id)).size, all.length)
  assert.equal(new Set(all.map(p => p.name)).size, all.length)
  for (const p of village.people) {
    assert.equal(p.died, null)
    assert.equal(p.left, null)
    assert.ok(p.age >= 0 && p.born !== 0 && p.memories.length)
    assert.ok(p.food >= 0 && p.wealth >= 0)
    assert.ok(p.purpose && p.ambition && p.activity && p.traits.length >= 2)
    for (const key of ['hunger', 'health', 'skill', 'happiness', 'energy'])
      assert.ok(p[key] >= 0 && p[key] <= 100, p.name + ' ' + key)
    for (const key of ['x', 'y', 'z', 'yaw', 'speed']) assert.ok(Number.isFinite(p[key]))
    if (p.partner !== null) {
      const q = village.getPerson(p.partner)
      assert.equal(q.partner, p.id)
      assert.ok(!p.parents.includes(q.id))
      assert.ok(!p.children.includes(q.id))
    }
    for (const id of p.parents) assert.ok(village.getPerson(id).children.includes(p.id))
    for (const id of p.children) assert.ok(village.getPerson(id).parents.includes(p.id))
  }
}

test('hundreds of residents occupy actual homes, with reciprocal and multigenerational family ties', () => {
  const { village, economy } = settlement()
  validate(village)
  assert.equal(village.people.length, 389)
  assert.ok(village.people.some(p => p.parents.length && p.children.length))
  assert.ok(village.people.some(p => p.job === 'Elder'))
  assert.ok(village.people.every(p => economy.progress[p.home] === 1 && layout.plots[p.home].kind === 'home'))
  assert.ok(village.people.filter(p => p.speed > .1).length > 100)
})

test('walking and waiting at shared destinations maintain personal space and stay on dry land', () => {
  const { village, step } = settlement()
  const people = village.people
  let severeOverlap = 0
  let samples = 0
  for (let i = 0; i < 300; i++) {
    step(.1)
    if (i % 10) continue
    for (let j = 0; j < people.length; j++) {
      const p = people[j]
      if (p.task === 'sleep') continue
      assert.ok(p.y >= 0)
      for (let k = 0; k < j; k++) {
        const q = people[k]
        if (q.task === 'sleep') continue
        if ((p.x - q.x) ** 2 + (p.z - q.z) ** 2 < .22 ** 2) severeOverlap++
      }
    }
    samples++
  }
  assert.ok(severeOverlap / samples < .2, 'standing positions or crossing paths coincide')
})

test('shared traditions are real visits that lead to memories, meals and relationships', () => {
  const { village, step } = settlement()
  const seen = new Set()
  for (let i = 0; i < 360; i++) {
    step(1)
    for (const p of village.people)
      if (p.activity === 'Stamping the family loaf') seen.add(p.id)
  }
  const completed = village.people.filter(p => p.memories.some(m => m.includes('family seal')))
  assert.ok(completed.length > 0)
  assert.ok(completed.every(p => seen.has(p.id)))
  assert.ok(village.people.some(p => p.income > 0 && p.shipments > 0))
  validate(village)
})

test('a visit to a healer spends local supplies and never manufactures missing medicine', () => {
  const { village, economy, step } = settlement(1)
  const p = village.people[0]
  p.health = 34
  p.speed = 0
  p.route = []
  p.leg = 0
  p.task = 'heal'
  p.remaining = .05
  const before = economy.stock.medicine
  const savings = p.wealth
  step(.1)
  assert.ok(p.health > 40)
  assert.ok(p.wealth < savings)
  assert.ok(economy.stock.medicine < before)
  economy.stock.medicine = 0
  assert.deepEqual(economy.buyMedicine(100), { cost: 0, quantity: 0 })
})

test('live, disaster, migration and annual turns replay from the same saved state', () => {
  const { village, economy, context, events, step, annual } = settlement(184)
  for (let i = 0; i < 24; i++) step(.1)
  const checkpoint = {
    village: village.snapshot(), economy: economy.snapshot(),
    day: context.day, year: context.year, hour: context.hour,
  }
  const run = () => {
    events.length = 0
    village.migrate(12)
    village.migrate(-5)
    assert.equal(village.people.length, 191)
    assert.equal(village.emigrants.length, 5)
    village.disaster(.63)
    economy.disaster('Flood', .63)
    for (let i = 0; i < 100; i++) step(i % 5 ? .1 : 35)
    for (let i = 0; i < 4; i++) annual()
    validate(village)
    return { v: village.snapshot(), e: economy.snapshot(), events: [...events] }
  }
  const one = run()
  village.restore(checkpoint.village)
  economy.restore(checkpoint.economy)
  context.day = checkpoint.day
  context.year = checkpoint.year
  context.hour = checkpoint.hour
  assert.deepEqual(run(), one)
})

test('32 annual turns preserve identities and the family tree across the BCE boundary', () => {
  const { village, annual } = settlement(263, -16)
  const initial = new Map(village.people.map(p => [p.id, p.age]))
  for (let i = 0; i < 32; i++) annual()
  validate(village)
  const survivors = village.people.filter(p => initial.has(p.id))
  const born = village.people.filter(p => !initial.has(p.id))
  assert.ok(survivors.length > 0 && village.dead.length > 0 && born.length > 0)
  assert.ok(survivors.every(p => p.age === initial.get(p.id) + 32))
  assert.ok(born.every(p => p.parents.length === 2))
  assert.ok(village.dead.every(p => p.died !== null && p.health === 0 && p.speed === 0))
  assert.ok(village.people.length > initial.size * .5 && village.people.length < initial.size * 2)
  assert.ok(village.people.filter(p => p.speed > 0).length > 25)
})

test('all seven era transitions preserve cohabitants and remap jobs and journeys without aging', () => {
  const counts = [35, 47, 60, 71, 75, 82, 93, 106]
  let old = new Village(createLayout(seed, 0, 'europe', counts[0]), seed, 0, 'europe', 1249, 180)
  old.migrate(-3)
  for (let era = 1; era < 8; era++) {
    const land = createLayout(seed, era, 'europe', counts[era])
    const v = new Village(land, seed, era, 'europe', 1249 + era, 0)
    const market = new Economy(seed, era, 'europe', old.people.length, land.plots)
    const context = {
      hour: 14.5, year: 1249 + era, day: 220 + 365 * era, season: 1, weather: 'Clear',
      progress: market.progress, work: market.work.bind(market), jobDemand: market.jobDemand.bind(market),
      buyFood: market.buyFood.bind(market), event() {},
    }
    const previous = old.snapshot()
    v.rehouse(previous, context)
    assert.deepEqual(previous, old.snapshot())
    assert.deepEqual(v.dead, old.dead)
    assert.deepEqual(v.emigrants, old.emigrants)
    validate(v)
    const assignments = new Map()
    assert.equal(v.people.length, old.people.length)
    for (const p of v.people) {
      const q = old.getPerson(p.id)
      for (const key of ['name', 'age', 'born', 'partner', 'health', 'wealth', 'food'])
        assert.equal(p[key], q[key])
      if (assignments.has(q.home)) assert.equal(p.home, assignments.get(q.home))
      assignments.set(q.home, p.home)
      assert.equal(land.plots[p.home].kind, 'home')
      assert.equal(market.progress[p.home], 1)
      assert.ok(land.plots[p.workplace])
      if (!['Child', 'Elder'].includes(p.job)) assert.ok(jobWeights(era)[jobs.indexOf(p.job)] > 0)
      for (const [x, z] of p.route) assert.ok(land.walkHeight(x, z) >= 0)
    }
    v.advanceYear(context)
    validate(v)
    old = v
  }
})

test('centuries of life stories retain close kin without dangling identifiers or unbounded archives', () => {
  const { village, annual } = settlement(146)
  const initial = village.snapshot()
  const originalName = initial.people[0].name
  for (let i = 0; i < 165; i++) annual()
  assert.equal(initial.people[0].name, originalName)
  assert.equal(initial.dead.length, 0)
  validate(village)
  const everyone = [...village.people, ...village.dead, ...village.emigrants]
  const relatives = new Set()
  for (const p of village.people) {
    for (const id of [...p.parents, ...p.children]) {
      const relative = village.getPerson(id)
      relatives.add(id)
      for (const kin of [...relative.parents, ...relative.children]) relatives.add(kin)
    }
  }
  for (const p of everyone) {
    for (const id of [...p.parents, ...p.children, ...p.friends]) assert.ok(village.getPerson(id))
    if (p.partner !== null) assert.ok(village.getPerson(p.partner))
  }
  const oldRecords = village.dead.filter(p => p.died < 1250 + 165 - 100)
  assert.ok(oldRecords.every(p => relatives.has(p.id)))
  assert.ok(!village.getPerson(initial.people[0].id))
  village.restore(initial)
  assert.equal(village.getPerson(initial.people[0].id).name, originalName)
  village.people[0].memories.push('A different history')
  assert.ok(!initial.people[0].memories.includes('A different history'))
})
