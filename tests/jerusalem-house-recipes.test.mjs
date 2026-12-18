import test from 'node:test'
import assert from 'node:assert/strict'
import {crc32,gzipSync,gunzipSync} from 'node:zlib'
import {packHouses} from '../src/jerusalem/house-instances.ts'
import {encodeRecipes,decodeRecipes} from '../src/jerusalem/house-recipes.ts'

const styles=['bronze','iron','hasmonean','herodian','roman','byzantine','umayyad','medieval',
  'mamluk','ottoman','late-ottoman','mandate','midcentury','contemporary']
function fixture(style){
  const area={x:-7612.5,y:-132.3513258,z:7262.5,r:138.01824328052}
  const houses=Array.from({length:71},(_,i)=>({
    x:area.x+i*.63217,y:area.y+i*.02311034,z:area.z-i*.7345612,
    yaw:i%4===0?Math.PI*.5:i*.0497239-Math.PI,
    w:8+i%13*.32132,d:9+i%17*.23752,floors:i%5+1,
    seed:i===1?0xffffffff:Math.imul(i,0xfc13bd87)>>>0,
    use:['dense','suburb','village','residential','ruin'][i%5],
    ...(i%3?{landing:i%3===1?0:.517493216}:{})
  }))
  return [houses.slice(0,12),[],houses.slice(12)].map(group=>({area,style,houses:group}))
}

test('compressed mobile recipes preserve cell and house order, seeds, turn angles and roof materials',()=>{
  for(const style of styles){
    const groups=fixture(style)
    const stream=encodeRecipes(groups)
    const unaligned=new Uint8Array(stream.length+5)
    unaligned.set(gunzipSync(gzipSync(stream)),3)
    const read=decodeRecipes(unaligned.subarray(3,3+stream.length),style)
    unaligned.fill(0)
    assert.equal(read.length,groups.length)
    for(const [i,g] of groups.entries()){
      assert.deepEqual(read[i].area,g.area)
      assert.equal(read[i].style,style)
      assert.equal(read[i].houses.length,g.houses.length)
      for(const [j,h] of g.houses.entries()){
        const k=read[i].houses[j]
        for(const name of ['yaw','seed','use','floors'])assert.equal(k[name],h[name])
        const error=Math.hypot(h.x-k.x,h.y-k.y,h.z-k.z)+.5*Math.hypot(h.w-k.w,h.d-k.d)
        assert.ok(error<.001)
        assert.equal(Object.hasOwn(k,'landing'),Object.hasOwn(h,'landing'))
        if(h.landing!==undefined)assert.ok(Math.abs(k.landing-h.landing)<1e-6)
      }
    }
    assert.deepEqual(packHouses(read),packHouses(groups))
    assert.deepEqual(encodeRecipes(read),stream)
  }
  assert.deepEqual(decodeRecipes(encodeRecipes([]),'iron'),[])
})

test('a stale style, damaged header, changed seed or incomplete recipe payload fails before use',()=>{
  const style='contemporary',groups=fixture(style),encoded=encodeRecipes(groups)
  const bad=data=>assert.throws(()=>decodeRecipes(data,style),/Invalid historical house recipes/)
  assert.throws(()=>decodeRecipes(encoded,'iron'),/Invalid/)
  bad(encoded.slice(0,8))
  bad(encoded.slice(0,-1))
  bad(new Uint8Array(encoded.length+1))
  for(const i of [0,4,8,12,16,21,encoded.length-5*71,encoded.length-1]){
    const damaged=encoded.slice()
    damaged[i]^=1
    bad(damaged)
  }
  // A valid checksum does not make inconsistent group counts or bogus
  // numeric values safe to consume.
  function corrupted(fn){
    const data=encoded.slice(),view=new DataView(data.buffer)
    fn(view)
    view.setUint32(4,crc32(data.subarray(8)),true)
    bad(data)
  }
  corrupted(view=>view.setFloat64(20,NaN,true))
  corrupted(view=>view.setUint32(52,0xffffffff,true))
  corrupted(view=>view.setUint32(52,11,true))
  corrupted(view=>view.setUint8(encoded.length-71-1,0))
  corrupted(view=>view.setUint8(encoded.length-1,127))
  assert.throws(()=>encodeRecipes([...groups,...fixture('iron')]),/Invalid/)
  groups[0].houses[0].seed=2**32
  assert.throws(()=>encodeRecipes(groups),/Invalid/)
})
