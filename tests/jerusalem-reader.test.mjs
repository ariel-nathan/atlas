import test from 'node:test'
import assert from 'node:assert/strict'
import {createReader} from '../src/jerusalem/reader.ts'

const frame=(year,map=false)=>({year,map})
const one=(year)=>({left:frame(year),active:0})
const both=(year,right=2026)=>({left:frame(year),right:frame(right),active:0})

function rig(budget=20){
  const disposed=[],drawn=[],failed=new Set(),loaded=[],sheets=[]
  const list=[30,570,1865,1912,1945,1965,2026].map(year=>({year}))
  const make=year=>({layer:{year,surface:{year}},ground:()=>year,draw(){},stats:{bytes:10},
    update(){drawn.push(year)},dispose(){disposed.push(year)}})
  const renderer={render(){},layer(year){
    const plate={async archive(){sheets.push(year)},dispose(){}}
    return plate
  }}
  const camera={}
  const reader=createReader(renderer,camera,list,make(2026),async({year})=>{
    loaded.push(year)
    if(failed.has(year))throw Error('Unavailable')
    return make(year)
  },budget+10)
  return {reader,list,camera,loaded,drawn,disposed,failed,sheets}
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
  reader.render({},1)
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
