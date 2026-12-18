import test from 'node:test'
import assert from 'node:assert/strict'
import {selectMobile,pixelScale,MobileResolution} from '../src/jerusalem/quality.ts'
import {cityQueue,Superseded} from '../src/jerusalem/city-queue.ts'
import {createReader} from '../src/jerusalem/reader.ts'

test('Phone selection survives rotation, iPad desktop mode and overrides',()=>{
  assert.equal(selectMobile('auto',5,false,'Mozilla (iPhone)'),true)
  assert.equal(selectMobile('auto',5,false,'Mozilla (Macintosh)'),true)
  assert.equal(selectMobile('auto',0,false,'Mozilla (Macintosh)'),false)
  assert.equal(selectMobile('auto',0,false,'Mozilla (Windows NT)'),false)
  assert.equal(selectMobile('auto',10,false,'Mozilla (Windows NT)'),false)
  assert.equal(selectMobile('auto',5,true,'Other'),true)
  assert.equal(selectMobile('auto',1,true,'Other'),true)
  assert.equal(selectMobile('desktop',5,true,'iPhone'),false)
  assert.equal(selectMobile('mobile',0,false,'Windows'),true)
})

test('Mobile resolution caps high DPR and changes only under sustained pressure',()=>{
  const scale=pixelScale(440,956,3)
  assert.ok(scale>1.5&&scale<=1.6)
  assert.equal(scale,pixelScale(956,440,3))
  assert.ok(scale*scale*440*956<1_000_001)
  assert.ok(pixelScale(440,956,3,2)<pixelScale(440,956,3,1))
  assert.ok(Number.isFinite(pixelScale(0,0,3)))
  const profile=new MobileResolution()
  const observe=(n,dt,active=true)=>{while(n--)profile.observe(dt,active)}
  observe(100,.06,false)
  observe(80,.016)
  observe(10,2)
  assert.equal(profile.step,0)
  observe(60,.034)
  assert.equal(profile.step,1)
  profile.reset()
  observe(120,.016)
  assert.equal(profile.step,1)
  observe(450,.016)
  assert.equal(profile.step,0)
  observe(500,.04)
  assert.equal(profile.step,3)
})

test('A fling skips obsolete worker requests and preserves both comparison years',async()=>{
  const starts=[]
  const queue=cityQueue(year=>starts.push(year))
  queue.focus([1912])
  const first=queue.load(1912)
  queue.focus([30])
  const second=queue.load(30)
  queue.focus([570])
  const third=queue.load(570)
  queue.focus([570,1995])
  const last=queue.load(1995)
  const done=Promise.allSettled([first,second,third,last])
  assert.equal(queue.queued,3)
  assert.ok(!queue.active(1912))
  queue.finish(1912,new Superseded())
  assert.ok(queue.active(570))
  queue.finish(570,'first side')
  queue.finish(1995,'second side')
  const result=await done
  assert.ok(result[0].reason instanceof Superseded)
  assert.ok(result[1].reason instanceof Superseded)
  assert.equal(result[2].value,'first side')
  assert.equal(result[3].value,'second side')
  assert.deepEqual(starts,[1912,570,1995])
  assert.deepEqual(queue.counts,{builds:3,canceled:2})
  assert.equal(queue.queued,0)
})

test('Dispatch failure and a stopped history worker leave no pending promises',async()=>{
  const queue=cityQueue(year=>{if(year===1)throw Error('Unavailable')})
  await assert.rejects(queue.load(1),/Unavailable/)
  const items=Promise.allSettled([queue.load(2),queue.load(3)])
  queue.fail(Error('Stopped'))
  for(const result of await items)assert.match(result.reason.message,/Stopped/)
  assert.equal(queue.queued,0)
  const retry=queue.load(1_980)
  queue.finish(1_980,'ok')
  assert.equal(await retry,'ok')
})

test('A phone keeps the last two affordable cities, hints a neighbor but never generates it in idle time',async t=>{
  const calls=[],hints=[],disposed=[]
  const list=[30,570,1912,1995,2026].map(year=>({year,period:year!==2026}))
  const make=(year,mb=32)=>({layer:{year},ground:()=>0,stats:{bytes:mb*1048576},dispose:()=>disposed.push(year)})
  const modern=make(2026,0)
  const reader=createReader({}, {current:{range:80}},list,modern,async e=>{
    calls.push(e.year)
    return make(e.year)
  },76*1048576,true,undefined,year=>hints.push(year))
  const request=year=>({left:{year,map:false},active:0})
  t.after(()=>delete globalThis.document)
  globalThis.document={hidden:false}
  await reader.open(request(1912))
  const later=performance.now()/1000+30
  for(let i=0;i<10;i++)reader.idle(later+i)
  assert.deepEqual(hints,[1995])
  assert.deepEqual(calls,[1912])
  await reader.open(request(1995))
  await reader.open(request(1912))
  assert.deepEqual(calls,[1912,1995])
  const pair={...request(1912),right:request(570).left}
  await reader.open(pair)
  assert.deepEqual(disposed,[1995])
  reader.trim(true)
  assert.deepEqual(reader.state.selected,pair)
  assert.deepEqual(disposed,[1995])
  await reader.open(request(570))
  reader.trim(true)
  assert.deepEqual(disposed,[1995,1912])
  assert.deepEqual([...reader.live.keys()],[2026,570])
})

test('Switching away while the modern map arrives cannot overwrite the latest selection',async()=>{
  const map=Promise.withResolvers()
  const list=[30,2026].map(year=>({year}))
  const today={layer:{year:2026},ground:()=>1,ensure:()=>map.promise}
  const reader=createReader({}, {},list,today,async e=>({layer:{year:e.year},ground:()=>0}),1024,true)
  const request=year=>({left:{year,map:false},active:0})
  const old=reader.open(request(2026))
  assert.equal(await reader.open(request(30)),true)
  map.resolve()
  assert.equal(await old,false)
  assert.equal(reader.active().year,30)
  assert.equal(reader.state.revision,1)
})

test('A phone in orbit loads modern streets only when a city view is requested',async()=>{
  let calls=0
  const camera={current:{range:7e6},goal:{range:7e6}}
  const today={layer:{year:2026},ground:()=>1,ensure:()=>{calls++;today.plan=new ArrayBuffer(1)}}
  const reader=createReader({},camera,[{year:2026}],today,()=>assert.fail('No historical city required'),1024,true)
  const request={left:{year:2026,map:false},active:0}
  assert.equal(await reader.open(request),true)
  assert.equal(reader.state.orbital,true)
  assert.equal(reader.state.shown[0].orbitYear,2026)
  assert.equal(calls,0)
  assert.equal(await reader.land(),true)
  assert.equal(calls,1)
  assert.equal(reader.state.orbital,false)
  assert.equal(reader.state.scenes[0].plan,today.plan)
})
