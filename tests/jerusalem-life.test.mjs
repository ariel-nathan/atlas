import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {test} from 'node:test'
import {createLife, residentName} from '../src/jerusalem/profile.ts'

const seed = 0x41544c53, count = 8192, month = 31 * 86400, none = 0xffffffff

// Model a growing memory and the same borrowed 84-word buffer as life.rs.
// Rust and the compiled Wasm exercise actual schedules and transactions.
function stub() {
  const memory = new WebAssembly.Memory({initial:1})
  let now = 0
  return {
    memory,
    life_init:() => 84,
    life_seek(seconds) { now = seconds; return 1 },
    life_profile(id) {
      if (memory.buffer.byteLength === 65536) memory.grow(1)
      const w = new Uint32Array(memory.buffer, 65536, 84)
      w.set([
        0x4c494601, seed, now, id, 39, 4, 0, 9, 75, 87, 94,
        4, 2, now, now + 3600, 1, 0, 0, 2, 58, 6, 48, 12, 24, 14, 7, 13,
        1, 2, count, 0, 0,
      ])
      w.set([4, 6, 3], 32)
      w.set([now - 200, 0, 18, none, now - 10, 5, 0, 4], 44)
      return 65536
    },
  }
}

test('names are consistent across queries and distinct in each small social group', () => {
  for (const lang of ['en','he','ar']) {
    for (const offset of [0, 64, 32704]) {
      const names = Array.from({length:64}, (_, i) => residentName(seed, offset+i, lang))
      assert.equal(new Set(names).size, 64)
      assert.ok(names.every(name => typeof name === 'string' && name.length > 0))
      assert.equal(names[0], residentName(seed, offset, lang))
    }
  }
  assert.match(residentName(seed, 3, 'he'), /\p{Script=Hebrew}/u)
  assert.match(residentName(seed, 3, 'ar'), /\p{Script=Arabic}/u)
  assert.notEqual(residentName(seed, 0), residentName(seed+1, 0))
})

test('localized display leaves values, IDs and detached snapshots intact', () => {
  const api = stub()
  const life = createLife(api, seed, count)
  life.seek(500.7)
  const en = life.profile(0), snapshot = structuredClone(en)
  assert.equal(en.started, 500)
  assert.equal(en.name, residentName(seed, 0))
  assert.equal(en.history[0].at, 490)
  assert.equal(en.history[0].other, 4)
  assert.ok(en.history[0].text.includes(en.relationships[0].name))
  assert.equal(en.history[1].other, null)
  assert.match(en.history[1].text, /18/)
  assert.equal(en.household.credits, 58)
  assert.equal(en.nextDestination, 'Home')
  for (const locale of ['he','ar']) {
    const p = life.profile(0, locale)
    assert.equal(p.id, en.id)
    assert.equal(p.age, en.age)
    assert.equal(p.name, residentName(seed, 0, locale))
    assert.deepEqual(p.household, en.household)
    assert.deepEqual(p.needs, en.needs)
    assert.notEqual(p.activity, en.activity)
    assert.ok(p.history[0].text.includes(residentName(seed, 4, locale)))
  }
  api.memory.grow(1)
  life.seek(1200)
  life.profile(1)
  assert.deepEqual(en, snapshot)
})

test('invalid input, stale metadata and malformed buffers do not become residents', () => {
  assert.throws(() => createLife({}, seed, count), /incompatible/)
  assert.throws(() => createLife(stub(), -1, count), RangeError)
  assert.throws(() => createLife(stub(), seed, 1.5), RangeError)
  const api = stub(), life = createLife(api, seed, count)
  for (const value of [-1, month, NaN, Infinity]) assert.throws(() => life.seek(value), RangeError)
  for (const id of [-1, 0.5, NaN, count]) assert.equal(life.profile(id), null)
  assert.throws(() => life.profile(0, 'fr'), RangeError)
  api.life_profile = () => 1
  assert.throws(() => life.profile(0), /pointer/)
  api.life_profile = () => 64
  assert.throws(() => life.profile(0), /stale/)
})

// Point ATLAS_LIFE_WASM at the standalone cdylib or the integrated engine.
// The regular Node-only suite still runs on machines without a Rust toolchain.
if (process.env.ATLAS_LIFE_WASM) {
  const bytes = await readFile(process.env.ATLAS_LIFE_WASM)
  const {instance} = await WebAssembly.instantiate(bytes)
  const api = instance.exports

  test('Wasm replay survives selection changes, reversal and end of month', () => {
    const life = createLife(api, seed, count)
    const clock = 15 * 86400 + 16.5 * 3600
    life.seek(clock)
    const before = life.profile(0)
    const raw = id => {
      const ptr = api.life_profile(id)
      return new Uint32Array(api.memory.buffer, ptr, 84).slice()
    }
    const original = raw(0)
    life.seek(month-1)
    for (let id = 0; id < 256; id++) {
      const p = life.profile(id)
      assert.equal(p.name, residentName(seed, id))
      assert.equal(p.nextActivity, null)
      assert.equal(p.nextDestination, null)
      assert.equal(p.until, month)
      const h = p.household
      assert.equal(h.credits + h.spending, h.openingCredits + h.income)
      assert.equal(h.servings + h.served, h.openingServings + h.bought)
      assert.ok(p.history.every(m => m.at < month && !/[{}]/.test(m.text)))
      for (const t of p.relationships) {
        const q = life.profile(t.id)
        assert.equal(q.name, t.name)
        assert.equal(q.relationships.find(r => r.id === id).contacts, t.contacts)
        if (h.id === q.household.id) assert.deepEqual(h, q.household)
      }
    }
    life.seek(0)
    assert.equal(life.profile(0).activity, 'Sleeping')
    life.seek(clock)
    assert.deepEqual(life.profile(0), before)
    assert.deepEqual(raw(0), original)
  })

  test('Wasm daytime roles, shopping and community activities resolve in all three scripts', () => {
    const life = createLife(api, seed, count)
    const jobs = new Set(), activities = new Set()
    for (const time of [10*3600, 16*3600, 3*86400 + 11*3600, 23*86400 + 20*3600]) {
      life.seek(time)
      for (let id = 0; id < 512; id++) {
        const p = life.profile(id)
        jobs.add(p.job)
        activities.add(p.activity)
        assert.match(life.profile(id, 'he').activity, /\p{Script=Hebrew}/u)
        assert.match(life.profile(id, 'ar').activity, /\p{Script=Arabic}/u)
      }
    }
    assert.equal(jobs.size, 13)
    assert.ok(activities.has('Evening concert'))
    assert.ok(activities.has('Studying'))
    assert.ok(activities.has('Shopping for groceries'))
    assert.ok(activities.has('Baking bread'))
  })

  test('Wasm projects every language from the same simulated household and events', () => {
    const life = createLife(api, seed, count)
    for (let day = 0; day < 31; day++) {
      const seconds = day * 86400 + 21 * 3600 + 1800
      life.seek(seconds)
      for (let id = 0; id < 32; id++) {
        const p = life.profile(id)
        assert.ok(p.started <= seconds && seconds < p.until)
        for (const locale of ['he','ar']) {
          const q = life.profile(id, locale)
          assert.deepEqual(q.household, p.household)
          assert.deepEqual(q.needs, p.needs)
          assert.equal(q.progress, p.progress)
          assert.deepEqual(q.history.map(m => m.at), p.history.map(m => m.at))
          for (const m of q.history) {
            assert.ok(m.at <= seconds)
            assert.doesNotMatch(m.text, /[{}]/)
            if (m.other !== null) assert.ok(m.text.includes(residentName(seed, m.other, locale)))
          }
        }
      }
    }
  })
}
