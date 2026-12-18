import test from 'node:test'
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import {encodeDatePlan,decodeDatePlan} from '../src/jerusalem/date-plan.ts'
import {datePlans} from '../src/jerusalem/date-plans.ts'
import {profiles,prepareSamples} from '../src/jerusalem/relief.ts'
import {makeTerrain,terrainGround} from '../src/jerusalem/terrain.ts'

const era={year:-701,style:'iron'}
const ring=(inner,outer,...values)=>({inner,outer,values:new Float32Array(values)})
const base=[ring(0,5,2,3,4,5,6,7,8,9,10,11),ring(5,10,8,7)]
const changed=[ring(0,5,-5,4,4,5,6,7,8,19,11,9),ring(5,10,8,7)]
const expected={land:changed,plants:Uint32Array.of(1,10,3700402,4294967222),groups:[],sites:[
  {id:'demo',x:0,y:10,z:-4,reach:3,hull:[[1,0],[0,1],[0,0]]}
]}

test('Sparse height spans, mixed normal bytes, negative years and seed deltas survive repeated seeks',()=>{
  const original=structuredClone(base)
  const encoded=encodeDatePlan(era.year,base,expected)
  const copy=encoded.slice()
  const first=decodeDatePlan(encoded.buffer,era.year,era.style,base)
  assert.deepEqual(first,expected)
  first.land[1].values.fill(0);first.plants.fill(0)
  assert.deepEqual(decodeDatePlan(encoded.buffer,era.year,era.style,base),expected)
  assert.deepEqual(encoded,copy)
  assert.deepEqual(base,original)
})

test('The optional acceleration record rejects a mismatched year, invalid length and corrupt terrain runs',()=>{
  const encoded=encodeDatePlan(era.year,base,expected)
  const decode=bytes=>decodeDatePlan(bytes,era.year,era.style,base)
  assert.throws(()=>decodeDatePlan(encoded.buffer,1912,era.style,base),/Invalid/)
  assert.throws(()=>decode(encoded.buffer.slice(0,-1)),/Invalid/)
  for(const index of [0,2,3,4,5,6,7,8,9,10]){
    const bad=encoded.slice()
    new DataView(bad.buffer).setUint32(4*index,0xffffffff,true)
    assert.throws(()=>decode(bad.buffer))
  }
})

test('A missing or unusable optional plan falls back to local generation',async t=>{
  const urls={'../../.atlas-cache/mobile/date--701.pack':'/test.pack'}
  const raw=()=>0
  const cache=datePlans(urls)
  const fetch=t.mock.method(globalThis,'fetch',async()=>new Response('truncated'))
  assert.equal(await datePlans({}).read(era,raw),undefined)
  assert.equal(fetch.mock.callCount(),0)
  assert.equal(await cache.read(era,raw),undefined)
  assert.equal(fetch.mock.callCount(),1)
  assert.equal(cache.retained,0)
  assert.equal(cache.hits,0)
})

test('The plan cache coalesces fetches, enforces the byte limit and releases on suspend',async t=>{
  const raw=()=>0,land=profiles(makeTerrain(raw,8000))
  const packed=encodeDatePlan(era.year,land,{...expected,land})
  const file=gzipSync(packed)
  const urls={'../../.atlas-cache/mobile/date--701.pack':'/test.pack'}
  const fetch=t.mock.method(globalThis,'fetch',async()=>new Response(file))
  const tiny=datePlans(urls,packed.length-1)
  assert.equal(await tiny.read(era,raw),undefined)
  assert.equal(tiny.retained,0)
  const cache=datePlans(urls)
  cache.hint(era.year,raw)
  for(let i=0;i<2;i++){
    const plan=await cache.read(era,raw)
    assert.deepEqual(plan?.plants,expected.plants)
  }
  assert.equal(cache.retained,packed.length)
  assert.equal(cache.hits,2)
  assert.equal(fetch.mock.callCount(),2)
  cache.suspend()
  assert.equal(cache.retained,0)
})

test('worker height samples retain exact triangle contacts and conservative ring bounds',()=>{
  const rings=profiles(makeTerrain((x,z)=>12*Math.sin(x/25)+z/41,800))
  const local=terrainGround(rings)
  prepareSamples(rings)
  const copied=structuredClone(rings,{transfer:rings.flatMap(r=>[r.values.buffer,r.samples.heights.buffer])})
  for(const r of copied){
    const {heights,low,high}=r.samples
    assert.equal(heights.length,r.values.length/2)
    assert.ok(heights.every((y,i)=>y===r.values[i*2]&&y>=low&&y<=high))
  }
  const remote=terrainGround(copied)
  for(const x of [-799.2,-643,-320.1,-320,-319.9,0,114.4,320,320.1,799.2])
    for(const z of [-380,-320,-12.25,1,300,320,322.5,760.3])assert.equal(remote(x,z),local(x,z))
})
