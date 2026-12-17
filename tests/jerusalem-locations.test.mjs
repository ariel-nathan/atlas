import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync,readdirSync} from 'node:fs'
import {locationIndex,fold} from '../src/jerusalem/locations.ts'
import {modern,stops} from '../src/jerusalem/modern.ts'
import {catalogue} from '../src/jerusalem/story.ts'
import {mark} from '../src/jerusalem/registration.ts'
import {configure,linkTo} from '../src/jerusalem/viewlink.ts'

const periods=await Promise.all(readdirSync('src/jerusalem/periods').filter(n=>n.endsWith('.ts'))
  .map(async n=>(await import('../src/jerusalem/periods/'+n)).default))
const list=catalogue(stops(mark(modern,()=>0)),periods)
const {labels}=JSON.parse(readFileSync('public/survey/jerusalem/names.json'))
const {sites,paths,trail,search}=locationIndex(list,labels)
const page=year=>list.find(entry=>entry.year===year)
const pick=(year,id)=>page(year).stops.find(d=>d.id===id)
const match=(year,q)=>search(page(year),q).current.map(v=>v.site.id)

test('Site links point at one location per year and retain a meaningful distance limit',()=>{
  assert.ok(sites.size>=226)
  const series=[...paths.values()].filter(rows=>rows.length>1)
  assert.ok(series.length>=44)
  for(const rows of series){
    assert.equal(new Set(rows.map(e=>e.year)).size,rows.length,rows[0].key)
    for(const a of rows)for(const b of rows){
      const distance=Math.hypot(a.site.x-b.site.x,a.site.z-b.site.z)
      // At Siloam the southern dam and structures by the upper spring
      // belong to different parts of a 96 m complex, not the same pool.
      const limit=a.key==='siloam'?100:a.key==='ascension'?110:85
      assert.ok(distance<limit,a.key+' '+distance)
    }
  }
})
test('A later place name finds its site without renaming the earlier feature',()=>{
  const early=pick(30,'temple-quarry')
  assert.ok(match(30,'כנסיית הקבר').includes(early.id))
  assert.ok(match(30,'كَنِيسَةُ القِيَامَة').includes(early.id))
  assert.equal(early.ar,undefined)
  assert.equal(early.name,'The old quarry')
  assert.ok(match(1945,'باب الخليل').includes('mandate-jaffa'))
  assert.ok(match(1912,'שַׁעַר יָפוֹ').includes('clocktower-jaffa'))
  assert.ok(match(2026,'templum domini').includes('dome-of-the-rock'))
  assert.ok(match(2026,'cotton').includes('suq-al-qattanin'))
  assert.ok(match(1149,'כיפת הסלע').includes('medieval-temple'))
  assert.ok(match(1965,'hUrVa').includes('hurva'))
  assert.ok(match(1965,'الـبراق').includes('maghrebi'))
  assert.equal(fold('إِيك'),fold('ايك'))
})
test('Every published name has a map source, and all names remain discoverable',()=>{
  for(const [id,label]of Object.entries(labels)){
    const row=[...sites.values()].find(r=>r.site.id===id)
    assert.ok(row,id)
    assert.match(label.id,/^[wn][0-9]+$/)
    for(const q of [label.he,label.ar].filter(Boolean))assert.ok(match(row.year,q).includes(id),id)
  }
  const church=pick(740,'ascension')
  assert.equal(trail(church,1965).here,undefined,'The Russian bell tower has a separate location')
  assert.equal(trail(pick(2026,'jaffa-gate'),30).here,undefined)
  const {current,elsewhere}=search(page(30),'בית הליבה')
  assert.equal(current.length,0)
  assert.deepEqual(elsewhere.map(r=>r.site.id),['beit-haliba'])
})
test('Share links preserve the selected point when a different year reuses its identifier',()=>{
  globalThis.innerWidth=1200;globalThis.innerHeight=800
  globalThis.location=new URL('http://127.0.0.1:5175/')
  for(const site of sites.keys()){
    const year=list.at(-1).stops.includes(site)?1965:2026
    const reader={list,state:{selected:{left:{year,map:false},active:0},seconds:38160}}
    const camera={jump(where){this.current=where}}
    const q=linkTo(camera,reader,site,false).searchParams
    assert.equal(configure(q,camera,reader).stop,site)
  }
})

test('Place series survive the addition of the earlier and later dates',()=>{
  assert.ok(sites.size>=458)
  assert.ok([...paths.values()].filter(rows=>rows.length>1).length>=78)
  const years=k=>paths.get(k).map(e=>e.year)
  for(const [k,known] of Object.entries({
    'russian-bell':[1912,1965,1980,1995],
    ascension:[570,740,1055,1149,1490,1541,1800],
    siloam:[-701,-100,30,570,1055],
    qaytbay:[1490,1541,1800,1980,1995],
    'south-courts':[740,1055,1980,1995],
    cross:[1055,1149,1490,1800,2026],
    hakawati:[1995,2026],
    book:[1965,1980,1995,2026]
  }))assert.deepEqual(years(k).filter(y=>known.includes(y)),known,k)
  assert.ok(years('russian-bell').every(y=>y>1880))
  assert.equal(paths.get('ein-karem').at(-1).site.id,'st-john-in-the-mountains')
  assert.ok(years('gihon').includes(-1700)&&years('gihon').includes(-701))
  assert.deepEqual(years('rock'),years('sepulchre'))
  assert.ok(years('rock').includes(200)&&years('rock').includes(1490))
  assert.ok(match(1980,'Hurva').includes('hurva'))
})

test('The Mamilla cemetery tomb stays within five metres across dated plans and the surviving entrance',()=>{
  const entries=paths.get('kubakiyya')
  const now=entries.find(e=>e.year===2026).site
  for(const year of [1490,1865]){
    const earlier=entries.find(q=>q.year===year).site
    assert.ok(Math.hypot(now.x-earlier.x,now.z-earlier.z)<5,year)
  }
  const pool=paths.get('mamilla')
  for(const year of [1490,1865,1912,1980,2026])assert.ok(pool.some(q=>q.year===year))
})

test('The UI receives a cloneable index and never imports a scene to show date notes',()=>{
  const pages=structuredClone(list).filter(e=>e.period)
  assert.equal(pages.length,periods.length)
  assert.deepEqual(catalogue(list.at(-1).stops,pages),list)
  for(const entry of pages){
    for(const key of ['landmarks','routes','buildings','zones','pads'])assert.ok(!(key in entry))
    assert.ok(entry.stops.every(p=>!('build' in p)&&!('footing' in p)))
  }
})
