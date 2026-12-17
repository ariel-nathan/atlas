import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {encodeEdition,decodeEdition} from '../src/jerusalem/edition.ts'
import {decodeElevation} from '../src/jerusalem/elevation.ts'
import {createSpatial} from '../src/jerusalem/spatial.ts'
import {reconstruct,buildGroup} from '../src/jerusalem/reconstruction.ts'
import bronze from '../src/jerusalem/periods/bronze.ts'
import {stamp} from '../tools/edition-index.mjs'

const data=readFileSync('public/survey/jerusalem/dem.bin')
const dem=decodeElevation(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength))
const planner=await createSpatial(readFileSync('public/engine/geography.wasm'))
const bytes=v=>Buffer.from(v.buffer,v.byteOffset,v.byteLength)
test('A compiled edition has byte-identical terrain, pavement, trees and close geometry after transfer',()=>{
  const input=reconstruct(bronze,dem,planner)
  const {buffer}=encodeEdition(input)
  const {snapshot,group}=decodeEdition(buffer,bronze.year)
  assert.notEqual(snapshot.plan.footprints.buffer,buffer)
  const result=structuredClone(snapshot,{transfer:[buffer,snapshot.plan.footprints.buffer]})
  const expected=input.snapshot
  assert.ok(buffer.detached)
  for(const [i,r] of result.land.entries())assert.deepEqual(bytes(r.values),bytes(expected.land[i].values))
  assert.deepEqual(bytes(result.mask.data),bytes(expected.mask.data))
  assert.deepEqual(bytes(result.plan.footprints),bytes(expected.plan.footprints))
  assert.deepEqual(bytes(result.grove.items),bytes(expected.grove.items))
  assert.equal(result.blocks.length,expected.blocks.length)
  for(const [i,b] of result.blocks.entries()){
    const src=expected.blocks[i]
    for(const key of ['paving','details','x','y','z','r'])assert.equal(b[key],src[key])
    assert.deepEqual(bytes(b.indices),bytes(src.indices))
    assert.deepEqual(bytes(b.vertices),bytes(src.vertices))
  }
  assert.ok(input.groups.length)
  for(const [i,g] of input.groups.entries()){
    const detail=buildGroup(group(i),i,1),live=buildGroup(g,i,1)
    assert.deepEqual(bytes(detail.vertices),bytes(live.vertices))
    assert.deepEqual(bytes(detail.indices),bytes(live.indices))
  }
})
test('Incomplete, incompatible and mislabelled dates fail before GPU upload',()=>{
  const raw=reconstruct(bronze,dem,planner)
  const {buffer}=encodeEdition(raw)
  assert.throws(()=>decodeEdition(buffer,30),/Mismatched/)
  assert.throws(()=>decodeEdition(buffer.slice(0,8),bronze.year),/Short/)
  assert.throws(()=>decodeEdition(buffer.slice(0,-1),bronze.year),/header/)
  new DataView(buffer).setUint32(0,99,true)
  assert.throws(()=>decodeEdition(buffer,bronze.year),/header/)
})
test('The dev fingerprint follows period sources and rejects path fragments',()=>{
  assert.equal(stamp('bronze'),stamp('bronze'))
  assert.notEqual(stamp('bronze'),stamp('temple'))
  assert.throws(()=>stamp('../terrain'),/Invalid period/)
})
