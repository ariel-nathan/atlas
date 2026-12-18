import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {difference,restore} from '../src/jerusalem/transfer.ts'
import {firstVisit} from '../src/jerusalem/welcome.ts'

const root=new URL('../public/',import.meta.url)
const file=name=>readFileSync(new URL(name,root))
test('differential height transfer preserves the elevation header, grid and signed wraparound',()=>{
  const source=file('survey/jerusalem/dem.bin')
  for(const original of [source,Buffer.from([0,0,255,255,255,127,0,128,0,0])]){
    assert.ok(original.equals(Buffer.from(restore(difference(original)))))
  }
  assert.throws(()=>restore(new Uint8Array(3)),/Truncated/)
})

test('initial map and orbital assets fit together in 11 MB',()=>{
  const rasters=['city','context','region','hills','earth','relief','clouds','night']
  let total=gzipSync(difference(file('survey/jerusalem/dem.bin')),{level:9}).length
    +gzipSync(file('survey/jerusalem/map.bin'),{level:9}).length
  for(const name of rasters){
    const bytes=file('preview/'+name+'.webp')
    assert.equal(bytes.toString('ascii',8,12),'WEBP')
    total+=bytes.length
  }
  total+=statSync(new URL('launch/jerusalem.webp',root)).size
  assert.ok(total<11e6,total+' bytes')
})

test('first flight respects direct links, repeat visits, private windows and motion preferences',t=>{
  const visit=query=>firstVisit(new URLSearchParams(query))
  const set=(k,value)=>{
    const old=Object.getOwnPropertyDescriptor(globalThis,k)
    Object.defineProperty(globalThis,k,{configurable:true,value})
    t.after(()=>old?Object.defineProperty(globalThis,k,old):delete globalThis[k])
  }
  let reduced=false,seen=null
  set('matchMedia',()=>({matches:reduced}))
  set('localStorage',{getItem:()=>{if(seen==='blocked')throw Error('private');return seen}})
  assert.equal(visit(''),true)
  assert.equal(visit('utm_source=x'),true)
  for(const key of ['year','view','story','tour','place','orbit','map','compare','site','sun','chapter']){
    assert.equal(visit(key+'=1&intro=1'),false,key)
  }
  seen='1'
  assert.equal(visit(''),false)
  assert.equal(visit('intro=1'),true)
  seen='blocked'
  assert.equal(visit(''),true)
  reduced=true
  assert.equal(visit(''),false)
})
