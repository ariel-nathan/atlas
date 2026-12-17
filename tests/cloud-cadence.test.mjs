import assert from 'node:assert/strict'
import {test} from 'node:test'
import {cadence,visibleMotion} from '../tools/cloud-check.mjs'

function frames(gaps,offset=0){
  let ms=0,turn=offset
  return [0,...gaps].map(gap=>{
    ms+=gap
    turn=(turn+Math.min(gap,50)/1_440_000)%1
    return {ms,writes:1,turn:Math.fround(turn),stage:'paused',paused:true,clock:14400,still:true,
      delta:10*Math.min(gap,50),fromStart:10*ms}
  })
}

test('irregular refresh, repeated timestamps, a long frame and a float32 turn wrap',()=>{
  const rows=frames([6.1,0,8.3,16.7,140,33.3],.99999)
  const stats=cadence(rows)
  assert.equal(stats.frames,7)
  assert.equal(stats.capped,1)
  assert.equal(stats.repeatedStamps,1)
  assert.equal(stats.maxMs,140)
  assert.ok(Math.abs(stats.cloudMs-114.4)<.1)
  assert.ok(rows[1].turn>rows.at(-1).turn)
})

test('missing, duplicate, invalid and unnormalized orbital writes fail',()=>{
  for(const writes of [0,2])assert.throws(()=>cadence([{writes},{}]),/one orbital camera write/)
  for(const turn of [undefined,null,NaN,Infinity,-.01,1,57600]){
    const rows=frames([16])
    rows[0].turn=turn
    assert.throws(()=>cadence(rows),/normalized cloud turn/)
  }
  assert.throws(()=>cadence(frames([0,0])),/no elapsed display time/)
  assert.throws(()=>cadence(frames([16,-1])),/time reversed/)
})

test('stalls, reversed steps, simulation-speed coupling and post-gap catch-up fail',()=>{
  for(const factor of [0,-1,5,30,300,3600]){
    const rows=frames([16,16,16],.25)
    rows[2].turn=rows[1].turn+factor*16/1_440_000
    assert.throws(()=>cadence(rows),/repeated or reversed|phase advanced/)
  }
  const rows=frames([16,140])
  rows[2].turn=rows[1].turn+140/1_440_000
  assert.throws(()=>cadence(rows),/phase advanced/)
})

test('a calendar seek can change the civil clock but cannot reset cloud motion',()=>{
  const rows=frames([16,16,16,16],.3)
  for(const row of rows.slice(2)){
    row.stage='December'
    row.clock+=61*86400
  }
  cadence(rows)
  for(const row of rows.slice(2))row.turn-=.2
  assert.throws(()=>cadence(rows),/paused to December/)
})

test('screen changes scale with capped time, allowing occasional quantization',()=>{
  const rows=frames(Array.from({length:36},(_,i)=>[0,6,8,17,120][i%5]))
  rows[3].delta=0
  const stats=visibleMotion(rows)
  assert.equal(stats.medianChangePerMs,10)
  assert.equal(stats.repeats,1)
  assert.equal(stats.peakToMedian,1)
})

test('a correct camera phase cannot conceal frozen, stepped or jumping pixels',()=>{
  for(const mode of ['freeze','stutter','jump']){
    const rows=frames(Array(36).fill(16))
    if(mode==='jump')rows[18].delta*=10
    else rows.forEach((row,i)=>{if(mode==='freeze'||i%2)row.delta=0})
    cadence(rows)
    assert.throws(()=>visibleMotion(rows),/canvas repeated|canvas jump/)
  }
})

test('two alternating frames have steady adjacent differences but no drift',()=>{
  const rows=frames(Array(36).fill(16))
  rows.forEach((row,i)=>{row.fromStart=i%2?160:0})
  assert.throws(()=>visibleMotion(rows),/no sustained progress/)
})

test('pixel samples require a stationary camera, sun and calendar',()=>{
  for(const change of [{still:false},{paused:false},{clock:14401},{delta:NaN}]){
    const rows=frames(Array(24).fill(16))
    Object.assign(rows[12],change)
    assert.throws(()=>visibleMotion(rows),/camera or sun|calendar|invalid canvas/)
  }
  assert.throws(()=>visibleMotion(frames([16,16])),/insufficient/)
})
