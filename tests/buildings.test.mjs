import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createBuildings } from '../src/buildings.ts'
import { createLayout } from '../src/layout.ts'

const seed = 7283
const regions = ['europe','mediterranean','nile','westAfrica','eastAfrica','andes','mesoamerica',
  'northAmerica','china','japan','india','mesopotamia','oceania','steppe']
const plots = createLayout(seed,4,'europe',75).plots
const examples = [...new Map(plots.map(p => [p.kind,p])).values()]
const miss = { index:-1, depth:Infinity }
const near = (a,b) => assert(Math.abs(a - b) < 1e-5, a + ' differs from ' + b)

test('all regional eras emit finite, contiguous, indexed geometry and valid draw ranges', () => {
  for (const region of regions) for (let era = 0; era <= 7; ++era) {
    const { mesh,ranges,lights,chimneys } = createBuildings(examples,era,region,seed)
    const { vertices:v, indices:ix } = mesh
    assert(v instanceof Float32Array && ix instanceof Uint32Array)
    assert.equal(v.length % 10,0)
    assert.equal(ranges.length,examples.length)
    let start = 0, vertex = 0
    for (const [i,r] of ranges.entries()) {
      assert.equal(r.plot,i)
      assert.equal(r.firstIndex,start)
      assert.equal(ix[start],vertex)
      assert(r.indexCount > 0 && r.indexCount % 3 === 0)
      let highest = -Infinity
      const end = start + r.indexCount
      for (let j = start; j < end; ++j) {
        const k = ix[j]
        if (k >= v.length / 10) assert.fail('index outside vertex buffer')
        highest = Math.max(highest,v[k * 10 + 1])
        vertex = Math.max(vertex,k + 1)
      }
      near(highest - examples[i].y,r.height)
      start = end
    }
    assert.equal(start,ix.length)
    assert.equal(vertex * 10,v.length)
    for (let j = 0; j < v.length; j += 10) {
      const n2 = v[j+3] ** 2 + v[j+4] ** 2 + v[j+5] ** 2
      if (!Number.isFinite(v[j] + v[j+1] + v[j+2] + n2 + v[j+9]) || Math.abs(n2 - 1) > 1e-4) {
        assert.fail('invalid vertex in ' + region + ' era ' + era)
      }
      for (let i = 6; i <= 8; i++) if (!(v[j+i] >= 0 && v[j+i] <= 1)) assert.fail('invalid color')
    }
    for (const anchor of [...lights,...chimneys]) {
      assert(examples[anchor.plot] && Number.isFinite(anchor.x + anchor.y + anchor.z))
    }
  }
})

test('regeneration reproduces the same town, chimney positions and night lights', () => {
  const a = createBuildings(plots,4,'europe',seed)
  const b = createBuildings(plots,4,'europe',seed)
  assert.deepEqual(a.mesh,b.mesh)
  assert.deepEqual(a.ranges,b.ranges)
  assert.deepEqual(a.chimneys,b.chimneys)
  assert.deepEqual(a.lights,b.lights)
  assert(a.chimneys.length && a.lights.length)
  assert.deepEqual(a.update(10),b.update(10))
})

test('a click hits a spire tip and preserves the parameter of a non-unit ray', () => {
  const p = plots.find(p => p.kind === 'temple')
  const { mesh,ranges,pick } = createBuildings([p],4,'europe',seed)
  const v = mesh.vertices
  let j = 0
  for (let i = 0; i < v.length; i += 10) if (v[i + 1] > v[j + 1]) j = i
  near(p.y + ranges[0].height,v[j + 1])
  const eye = [v[j],v[j + 1] + 5,v[j + 2]]
  const hit = pick(eye,[0,-.5,0],[1])
  assert.equal(hit.index,0)
  near(hit.depth,10)
  assert.deepEqual(pick(eye,[0,1,0],[1]),miss)
  assert.deepEqual(pick(eye,[0,-1,0],[0]),miss)
  assert.deepEqual(pick(eye,[0,0,0],[1]),miss)
})

test('occlusion follows the nearest rotated home and respects construction progress', () => {
  const house = { x:0,y:0,z:0,yaw:.31,w:8,d:7,kind:'home',id:18 }
  const { pick,update } = createBuildings([house,{...house,z:16,id:19}],4,'europe',seed)
  const eye = [0,1.45,30], ray = [0,0,-1]
  assert.equal(pick(eye,ray,[1,1]).index,1)
  assert.equal(pick(eye,ray,[1,0]).index,0)
  assert.deepEqual(pick(eye,ray,[0,0]),miss)
  assert(update(0,[1,.55]).length > 0)
  assert.equal(pick(eye,ray,[1,.55]).index,1)
  assert.equal(update(0,[1,1]).length,0)
})

test('windmill sails outside the static walls are selectable only at the rendered angle', () => {
  const mill = { x:0,y:0,z:0,yaw:0,w:9,d:9,kind:'mill',id:9 }
  const { update,pick } = createBuildings([mill],4,'europe',seed)
  const time = (Math.PI / 2 - .33) / .42
  const blade = update(time,[1]).reduce((a,b) => a.x > b.x ? a : b)
  assert(blade.x > mill.w / 2)
  const eye = [blade.x,blade.y,20], ray = [0,0,-1]
  assert.equal(pick(eye,ray,[1]).index,0)
  update(time + Math.PI / 4 / .42,[1])
  assert.deepEqual(pick(eye,ray,[1]),miss)
})
