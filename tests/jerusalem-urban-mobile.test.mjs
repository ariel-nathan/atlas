import test from 'node:test'
import {strict as assert} from 'node:assert'
import {compact,expand} from '../src/jerusalem/urban-tiles.ts'
import {tile,fitTiles,urbanCache} from '../src/jerusalem/urban-budget.ts'
import {mark} from '../src/jerusalem/registration.ts'

test('mobile city cells recover adjusted streets, height, holes and signed IDs exactly',()=>{
  const block={
    buildings:[
      {id:-151203,kind:'residential',height:18.76,points:[[7,3],[1,8],[3,5]],holes:[[[2,3],[4,5],[4,3]]]},
      {id:1276,kind:'school',height:9,points:[[1,2],[3,4],[5,7]],holes:undefined}
    ],
    roads:[
      {id:227,kind:'steps',width:1.33,oneway:false,points:[[4,1],[2,3]]},
      {id:534,kind:'service',width:4.15,oneway:true,points:[[210.011730965,-118.51108741],[275.53572823,-84.5]]}
    ]
  }
  const saved=compact(block)
  assert.deepEqual(expand(saved),block)
  assert.deepEqual(expand(compact({buildings:[],roads:[]})),{buildings:[],roads:[]})
  const first=expand(saved)
  first.roads[0].points.length=0
  assert.deepEqual(expand(saved),block)
})

test('mobile anchors keep survey control and terrain support without retaining the geometry',()=>{
  const model={id:'example',name:'Example',clear:3,range:30,lon:35.23,lat:31.77,note:'',
    build(m){m.box(0,5,0,12,10,5,0xFFFFFF)}}
  const districts=[{id:'example',landmarks:[model]}]
  const [{mesh:full,...a}]=mark(districts,()=>7)
  const [{mesh:empty,...b}]=mark(districts,()=>7,false)
  assert.ok(full.indices.length>0)
  assert.equal(empty.indices.length+empty.vertices.length,0)
  assert.deepEqual(a,b)
  assert.ok(a.hull.length>=4)
})

test('the mobile queue reserves space before the exact mesh costs are available',()=>{
  const pending=Array.from({length:1000},(_,id)=>tile({id,level:0}))
  fitTiles(pending,1024*1024)
  const count=pending.filter(t=>t.wanted).length
  assert.ok(count>0&&count<1000)
  assert.ok(pending.slice(0,count).every(t=>t.wanted))
  for(const t of pending)t.bytes=128*1024
  fitTiles(pending,1024*1024)
  assert.deepEqual(pending.filter(t=>t.wanted),pending.slice(0,8))
})

test('mobile city evicts before uploading and releases all resident levels on suspension',()=>{
  const cache=urbanCache(10)
  const make=(id,level,bytes)=>({...tile({id,level}),bytes})
  const base=make(0,0,3),near=make(0,2,5),site=make(1,3,6)
  const changes=[]
  function add(t){
    cache.insert(t,()=>{
      changes.push('upload '+t.job.level)
      return {destroy:()=>changes.push('free '+t.job.level)}
    })
    assert.ok(cache.bytes<=10)
  }
  fitTiles([base,near,site],10)
  add(base);add(near);add(site)
  assert.equal(cache.bytes,8)
  assert.equal(cache.base,1)
  // An already loaded mesh and a late response should both be ignored.
  fitTiles([site,base,near],10)
  add(base);add(near);add(site)
  assert.deepEqual(changes,['upload 0','upload 2','free 2','upload 3'])
  assert.equal(cache.bytes,9)
  assert.equal(cache.live.size,2)
  cache.clear();cache.clear()
  assert.deepEqual(changes.slice(4),['free 0','free 3'])
  assert.equal(cache.live.size,0)
  assert.equal(cache.bytes,0)
  assert.equal(cache.base,0)
})
