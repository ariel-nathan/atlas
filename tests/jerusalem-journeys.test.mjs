import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,existsSync} from 'node:fs'
import {catalogue,choose,compare,readQuery,writeQuery,primary} from '../src/jerusalem/story.ts'
import {journeys,available,chapterOf,findGuide,shows,storyIndex} from '../src/jerusalem/journeys.ts'
import {locationIndex} from '../src/jerusalem/locations.ts'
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
  const {camera,guide,r}=setup(new URLSearchParams('story=bad&year=0&compare=NaN&map=1&view=1,2,3,NaN,4,5'))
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

test('Location comparisons keep each new chapter within its archaeological area',()=>{
  const area=id=>journeys.find(j=>j.id===id)
  const pairs=id=>area(id).chapters.map(({reading:r})=>[r.left.year,r.right.year])
  assert.deepEqual(pairs('givati'),[[-701,-580],[-580,-100],[-100,350]])
  assert.deepEqual(area('station').anchor.x,-617)
  assert.ok(pairs('station').some(([a,b])=>a===1898&&b===2026))
  assert.ok(pairs('cotton').some(([a,b])=>a===1490&&b===1541))
  assert.ok(pairs('sepulchre').some(([a,b])=>a===350&&b===570))
  assert.ok(area('maps').chapters.every(({reading:r})=>r.left.map||r.right.map))
  for(const id of ['cotton','station','givati']){
    const j=area(id)
    for(const c of j.chapters){
      for(const frame of [c.reading.left,c.reading.right]){
        const {stops}=list.find(e=>e.year===frame.year)
        if(frame.year===2026)continue // fixture uses no present-day geometry
        assert.ok(stops.some(s=>Math.hypot(s.x-j.anchor.x,s.z-j.anchor.z)<50),id+' '+frame.year)
      }
    }
  }
})

test('Sharing a near-horizontal interior view does not move the eye above the doorway',()=>{
  const {camera,reader}=setup(new URLSearchParams({year:'2026'}))
  camera.current={x:253,z:-104,range:19,yaw:-1.47021,pitch:.012,lift:1.85}
  const {searchParams}=linkTo(camera,reader)
  const next=setup(searchParams)
  assert.equal(next.camera.current.pitch,camera.current.pitch)
  assert.equal(next.camera.current.lift,camera.current.lift)
})

test('Comparison lookup accepts a topic, local names and dates without leaking years from narrative text',()=>{
  const names={'jaffa-gate':{id:'jaffa-gate',he:'שער יפו',ar:'باب الخليل'}}
  const {paths}=locationIndex(catalogue([{id:'jaffa-gate',name:'Jaffa Gate'}],periods),names)
  const search=storyIndex(available(list),paths)
  assert.deepEqual(search('').map(row=>row.journey),journeys)
  const ids=(q,year)=>search(q,year).map(row=>row.journey.id+'/'+row.index)
  assert.ok(ids('Jaffa 1912 1865').includes('jaffa/1'))
  assert.deepEqual(ids('שער יפו 1912'),ids('باب الخليل 1912'))
  assert.ok(ids('باب الخليل 1912').includes('jaffa/0'))
  assert.deepEqual(ids('Gihon -701'),ids('Gihon 701 BCE'))
  assert.deepEqual(ids('Gihon 701 CE'),[])
  assert.ok(ids('Gihon 701 BCE 30 CE').includes('gihon/1'))
  assert.deepEqual(ids('Gihon 70'),[])
  assert.deepEqual(ids('Gihon',2026),[])
  assert.ok(ids('Givʿati',-100).includes('givati/2'))
  assert.ok(ids('clock',1912).includes('jaffa/0'))
  assert.deepEqual(ids('193'),[])
  assert.deepEqual(ids('no such landmark'),[])
  for(const page of list){
    const all=journeys.flatMap(j=>j.chapters.filter(c=>[c.reading.left.year,c.reading.right.year].includes(page.year)))
    assert.deepEqual(search('',page.year).map(g=>g.chapter),all)
    assert.deepEqual(search(String(page.year)).map(g=>g.chapter),all)
  }
})
