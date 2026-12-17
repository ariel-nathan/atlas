import test from 'node:test'
import assert from 'node:assert/strict'
import {createReader} from '../src/jerusalem/reader.ts'

const frame=(year,map=false)=>({year,map})
const one=(year)=>({left:frame(year),active:0})
const both=(year,right=2026)=>({left:frame(year),right:frame(right),active:0})

function rig(budget=20,plateBytes=0){
  const disposed=[],torn=[],drawn=[],failed=new Set(),loaded=[],sheets=[]
  const list=[30,570,1865,1912,1945,1965,2026].map(year=>({year}))
  const make=year=>({layer:{year,surface:{year}},ground:()=>year,draw(){},stats:{bytes:10},
    update(){drawn.push(year)},dispose(){disposed.push(year)}})
  const renderer={render(){},layer(year){
    const plate={bytes:plateBytes,async archive(){sheets.push(year)},dispose(){torn.push(year)}}
    return plate
  }}
  const camera={}
  const reader=createReader(renderer,camera,list,make(2026),async({year})=>{
    loaded.push(year)
    if(failed.has(year))throw Error('Unavailable')
    return make(year)
  },budget+10)
  return {reader,list,camera,loaded,drawn,disposed,failed,sheets,torn}
}
test('Retain both comparison layers and keep the last used date on a constrained adapter',async()=>{
  const {reader,camera,disposed,loaded}=rig()
  assert.ok(await reader.open(one(30)))
  assert.ok(await reader.open(one(570)))
  assert.ok(await reader.open(one(30)))
  assert.ok(await reader.open(both(1865,30)))
  assert.deepEqual(disposed,[570])
  assert.deepEqual(loaded,[30,570,1865])
  assert.equal(camera.flat(1,1),1865)
  await reader.open(one(570))
  assert.deepEqual(loaded,[30,570,1865,570])
  assert.deepEqual(disposed,[570,1865])
  assert.ok(reader.live.has(2026))
})
test('A single model can be shown with a map at the same date and reloaded after eviction',async()=>{
  const {reader,drawn,sheets}=rig(10)
  const pair={left:frame(1945,true),right:frame(1945),active:1}
  await reader.open(pair)
  reader.state.split=.26
  reader.render({d:15e6},0)
  assert.deepEqual(drawn,[])
  reader.render({d:1400},1)
  const [a,b]=reader.state.shown
  assert.equal(a.layer.surface,b.layer.surface)
  assert.equal(a.east,b.west)
  assert.deepEqual(drawn,[1945])
  await reader.open(one(570))
  await reader.open(pair)
  assert.deepEqual(sheets,[1945])
  assert.equal(reader.state.shown[0].layer.surface,reader.state.shown[1].layer.surface)
  assert.notEqual(a.layer.surface,b.layer.surface)
})
test('Rapid scrubbing commits only the latest pair and never disposes a foreground scene',async()=>{
  const {reader,disposed}=rig(10)
  const early=reader.open(both(30,1865)),late=reader.open(both(1865,1912))
  assert.deepEqual(await Promise.all([early,late]),[false,true])
  assert.deepEqual(reader.state.selected,both(1865,1912))
  assert.deepEqual(disposed,[30])
  assert.equal(reader.state.revision,1)
})
test('An unsuccessful prefetch is silent, and a direct request can retry it',async()=>{
  const {reader,list,failed,loaded}=rig()
  failed.add(570)
  await reader.open(one(30))
  await reader.warm(list[1])
  assert.equal(reader.state.error,'')
  assert.deepEqual(reader.state.selected,one(30))
  failed.clear()
  assert.ok(await reader.open(one(570)))
  assert.deepEqual(loaded,[30,570,570])
})

test('orbital scrubbing keeps both years and loads only the final pair for the descent',async()=>{
  const {reader,camera,loaded,drawn}=rig()
  camera.current={range:15e6}
  camera.goal={range:15e6}
  for(const year of [1912,30,1865,570]){
    assert.ok(await reader.open(both(year,1945)))
    assert.equal(reader.state.orbital,true)
    assert.deepEqual(reader.state.shown.map(p=>p.orbitYear),[year,1945])
    reader.render({d:15e6},1)
  }
  assert.deepEqual(loaded,[])
  camera.goal.range=1600
  reader.render({d:8e6},2)
  assert.deepEqual(loaded,[570,1945])
  reader.render({d:1600},3)
  assert.deepEqual(drawn,[])
  await new Promise(resolve=>setImmediate(resolve))
  assert.ok(!reader.state.orbital)
  reader.render({d:1600},4)
  assert.deepEqual(drawn,[570,1945])
  assert.equal(reader.state.error,'')
})

test('a plan can be requested in orbit before a flight or superseded by another date',async()=>{
  const {reader,camera,loaded}=rig()
  camera.current=camera.goal={range:15e6}
  await reader.open(one(30))
  const prior=reader.land()
  await reader.open(one(570))
  assert.equal(await prior,false)
  assert.equal(reader.active().year,570)
  assert.deepEqual(loaded,[30])
  assert.ok(await reader.land())
  assert.deepEqual(loaded,[30,570])
  assert.ok(!reader.state.orbital)
})
test('Visible map pairs survive memory pressure and idle scans can be released independently of the model',async()=>{
  const {reader,sheets,torn}=rig(30,20)
  const pair={left:frame(1865,true),right:frame(1945,true),active:0}
  await reader.open(pair)
  assert.deepEqual(torn,[])
  await reader.open(one(1945))
  assert.deepEqual(torn,[1865,1945])
  assert.ok(reader.live.has(1945))
  await reader.open({left:frame(1865,true),active:0})
  assert.deepEqual(sheets,[1865,1945,1865])
  assert.deepEqual(torn,[1865,1945])
  assert.ok(reader.live.has(1865))
  reader.state.sheet='wide'
  reader.render({d:280},2)
  assert.equal(reader.state.shown[0].sheet,'wide')
})
