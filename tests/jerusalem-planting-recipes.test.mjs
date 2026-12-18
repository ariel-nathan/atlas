import test from 'node:test'
import assert from 'node:assert/strict'
import {crc32} from 'node:zlib'
import {planting,replant} from '../src/jerusalem/planting.ts'

const box=(x,z,w,d)=>[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]
const areas=['garden','park','wood','grove','grassland','scrub'].map((kind,i)=>({
  id:i,kind,points:box(-750+250*i,-430,220,800)
}))
areas.push({id:8,kind:'open',points:box(-660,-350,1250,120)})
const plan={areas,buildings:[{id:3,height:5,points:box(90,65,180,120)}],
  roads:[{id:0,kind:'footway',width:9,points:[[-1200,270],[900,-35]]}],trees:[]}
const sites=[{id:'sample',x:-593,z:14,clear:95,reach:150,hull:box(-732,-54,126,98)}]
const ground=(x,z)=>.1*x-.021*z+.002*Math.abs(x+z)
const observed={...plan,trees:[[-593,14],[-700,-20],[29,22],[768,30]]}

const record=[]
const original=planting(plan,sites,ground,true,record)
const codes=new Uint32Array(record)
const bytes=items=>new Uint8Array(items.buffer,items.byteOffset,items.byteLength)

// Both CRCs were measured with the previous, non-recording rasterizer.
test('accepted historical planting seeds replay all eight pose fields on sloping terrain',()=>{
  assert.equal(crc32(bytes(original.items)),3165430752)
  assert.equal(codes.length,24809)
  assert.equal(original.observed,0)
  assert.ok(codes.every((code,i)=>!i||code>codes[i-1]))
  const view=new Uint32Array(codes.length+2).subarray(1,-1)
  view.set(codes)
  const copy=replant(view,ground)
  view.fill(0)
  assert.equal(copy.observed,0)
  assert.deepEqual(bytes(copy.items),bytes(original.items))
  assert.deepEqual(planting(plan,sites,ground,true),original)
  assert.deepEqual(replant(new Uint32Array(),ground),{items:new Float32Array(),observed:0})
})

test('modern surveyed plants keep their exclusions and never enter historical recipes',()=>{
  const unused=[]
  const grove=planting(observed,sites,ground,false,unused)
  assert.equal(grove.observed,2)
  assert.equal(crc32(bytes(grove.items)),2983425123)
  assert.deepEqual(unused,[])
  assert.throws(()=>planting(observed,sites,ground,true,[]),/surveyed trees/)
})

test('invalid classes, clump members and out-of-order planting records are rejected',()=>{
  const first=codes[0],last=codes.at(-1)
  for(const invalid of [[0],[1],[0xffffffff],[first&~7],[first|7],[last|15],
    [first,first],[last,first],[last,last]]){
    assert.throws(()=>replant(new Uint32Array(invalid),ground),/Invalid historical planting/)
  }
  assert.throws(()=>replant(new Uint8Array(4),ground),/Invalid historical planting/)
})
