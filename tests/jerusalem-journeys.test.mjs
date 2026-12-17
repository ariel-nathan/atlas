import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,existsSync} from 'node:fs'
import {catalogue,choose,compare,readQuery,writeQuery,primary} from '../src/jerusalem/story.ts'
import {journeys,available,chapterOf,findGuide,shows} from '../src/jerusalem/journeys.ts'
import {configure,linkTo} from '../src/jerusalem/viewlink.ts'

const periods=await Promise.all(readdirSync('src/jerusalem/periods').filter(n=>n.endsWith('.ts'))
  .map(async name=>(await import('../src/jerusalem/periods/'+name)).default))
const list=catalogue([],periods)

const here=new URL('http://127.0.0.1:5175/?year=2026')
globalThis.location=here
globalThis.innerWidth=1360
globalThis.innerHeight=768
const setup=(params)=>{
  const camera={current:{range:15e6},jump(pose){this.current=pose}}
  const reader={list,state:{split:.5,seconds:15*86400+38160}}
  const result=configure(params,camera,reader)
  reader.state.selected=result.r
  return {camera,reader,...result}
}

test('All chapters have two available layers, one anchor and corresponding research',()=>{
  const years=list.map(e=>e.year)
  assert.deepEqual(years,[...new Set([...years,-1700,-701,30,200,570,740,1149,1490,1541,1865,1912,1945,1965,1980,2026])].sort((a,b)=>a-b))
  assert.ok(years.every(y=>Number.isInteger(y)&&y!==0))
  assert.deepEqual(available(list),journeys)
  assert.equal(new Set(journeys.map(j=>j.id)).size,journeys.length)
  for(const j of journeys){
    assert.ok(j.chapters.length>=2)
    for(const [i,c] of j.chapters.entries()){
      const g=chapterOf(j,i)
      const {r,guide,camera,reader}=setup(new URLSearchParams({story:j.id,chapter:String(i+1)}))
      assert.ok(shows(guide,r))
      assert.equal(guide.index,i)
      assert.deepEqual(camera.current,{...g.journey.anchor,...g.chapter.framing})
      assert.equal(camera.current.x,g.journey.anchor.x)
      assert.equal(camera.current.z,g.journey.anchor.z)
      assert.equal(reader.state.split,g.chapter.split)
      assert.notDeepEqual(r.left,r.right)
      assert.ok(c.sources.length>=2)
      for(const [id] of c.sources)assert.ok(['core','jerusalem'].some(group=>existsSync('docs/research/'+group+'-'+id+'.md')),id)
    }
  }
})
test('Sharing restores the selected side, edited divider, sun and the actual camera in every story',()=>{
  for(const j of journeys)for(const [i] of j.chapters.entries()){
    const {reader,guide,camera}=setup(new URLSearchParams({story:j.id,chapter:String(i+1)}))
    const {state}=reader
    state.split=.5;state.selected.active=1
    state.seconds=15*86400+60*391
    camera.current={...camera.current,x:camera.current.x+4.51,z:camera.current.z-6.91}
    const {searchParams}=linkTo(camera,reader,undefined,true,guide)
    const next=setup(searchParams)
    assert.deepEqual(next.guide,guide)
    assert.deepEqual(next.r,reader.state.selected)
    assert.equal(next.reader.state.split,state.split)
    assert.equal(next.reader.state.seconds,state.seconds)
    for(const key of ['x','z','range','yaw','pitch','lift']){
      assert.ok(Math.abs(next.camera.current[key]-camera.current[key])<.01,j.id+' '+key)
    }
  }
})
test('Unpublished dates never appear and invalid links fall back to a known chapter or the home view',()=>{
  const missing=list.filter(e=>e.year!==1912)
  assert.equal(findGuide(new URLSearchParams('story=jaffa'),missing),undefined)
  assert.equal(findGuide(new URLSearchParams('story=windmill&chapter=-5'),list).index,0)
  const {camera,guide,r}=setup(new URLSearchParams('story=bad&year=1250&compare=NaN&map=1&view=1,2,3,NaN,4,5'))
  assert.equal(guide,undefined)
  assert.equal(r.left.year,2026)
  assert.equal(r.left.map,false)
  assert.equal(camera.current.range,1560)
})
test('Switch sides without changing geography, including comparing a survey against its own year',()=>{
  const choices=list.flatMap(e=>[{year:e.year,map:false},...e.plate?[{year:e.year,map:true}]:[]])
  for(const left of choices)for(const right of choices)for(const active of [0,1]){
    if(left===right)continue
    const r={left,right,active}
    const q=writeQuery(r)
    assert.deepEqual(readQuery(q,list),r)
    const switched=choose(r,active?left:right)
    assert.equal(switched.active,1-active)
    assert.deepEqual(compare(r,list),{left:primary(r),active:0})
  }
})

test('BCE and CE can be paired in either direction with the same registered coordinates',()=>{
  const dates=[-1700,-701,30,200,2026].map(year=>({year}))
  for(const y of [-1700,-701]){
    const read=readQuery(new URLSearchParams('year='+y+'&compare=30&side=right'),dates)
    assert.deepEqual(read,{left:{year:y,map:false},right:{year:30,map:false},active:1})
    assert.deepEqual(readQuery(writeQuery(read),dates),read)
    assert.equal(primary(read).year,30)
  }
  assert.equal(readQuery(new URLSearchParams('year=0'),dates).left.year,2026)
})

test('An initial regional map pair uses the regional distance on either side',()=>{
  for(const query of ['year=1980&map=1','year=2026&compare=1980&compareMap=1']){
    const {camera}=setup(new URLSearchParams(query))
    assert.equal(camera.current.range,10000)
    assert.equal(camera.current.yaw,0)
  }
  const {camera}=setup(new URLSearchParams('year=1980&map=1&view=35.23,31.77,6300,0,1.565,0'))
  assert.equal(camera.current.range,6300)
})
