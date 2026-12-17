import {strict as assert} from 'node:assert'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {planting} from '../src/jerusalem/planting.ts'
import {gradePeriod} from '../src/jerusalem/grading.ts'
import {earlyKidron} from '../src/jerusalem/kidron.ts'
import {fitHouse} from '../src/jerusalem/siting.ts'
import {emitHouse,threshold} from '../src/jerusalem/fabric.ts'
import {MeshBuilder} from '../src/mesh.ts'
import {decodeElevation} from '../src/jerusalem/elevation.ts'
import {makeTerrain,terrainGround} from '../src/jerusalem/terrain.ts'
import {basins} from '../src/jerusalem/basins.ts'
import bronze from '../src/jerusalem/periods/bronze.ts'
import iron from '../src/jerusalem/periods/iron.ts'

const dem=decodeElevation(readFileSync('public/survey/jerusalem/dem.bin').buffer)
const approximate=(v,goal,tolerance)=>assert.ok(Math.abs(v-goal)<=tolerance,v+' != '+goal)

test('The two early layers meet at the spring but grade their own structures',()=>{
  for(const p of [bronze,iron]){
    const {sites,level}=gradePeriod(p,dem)
    const g=terrainGround(makeTerrain(basins(p,level).ground,8000))
    const spring=sites.find(v=>v.id.endsWith('-gihon'))
    approximate(spring.x,528,.2)
    approximate(spring.z,416,.4)
    approximate(g(spring.x,spring.z)+750,635,.04)
    assert.ok(dem(spring.x,spring.z)+750>654)
    if(p===bronze){
      const wall=sites.find(v=>v.id==='bronze-passage')
      const rise=Math.hypot(spring.x-wall.x,spring.z-wall.z)*.395
      approximate(g(wall.x,wall.z)-spring.y,rise,.1)
    }else{
      const dam=sites.find(v=>v.id==='iron-dam')
      approximate(g(dam.x,dam.z)+750,633,.04)
    }
  }
  const early=earlyKidron(dem)
  for(const [x,z] of [[0,0],[520,70],[1160,380],[550,1200],[300,26]]){
    assert.equal(early(x,z),dem(x,z))
  }
  // Synthetic flat and already lower surfaces must not be raised.
  assert.equal(earlyKidron(()=>-140)(530,410),-140)
  assert.equal(earlyKidron(()=>0)(530,410),0)
})

test('Unknown ground can carry scrub, protected plots and roads stay clear',()=>{
  const plan={areas:[{kind:'open',points:[[-120,-120],[120,-120],[120,120],[-120,120]]}],
    roads:[{points:[[-5500,170],[5500,170]],width:9}],trees:[],buildings:[]}
  const flat=()=>22
  assert.equal(planting(plan,[],flat).items.length,0)
  const {items,observed}=planting(plan,[],flat,true)
  assert.equal(observed,0)
  assert.ok(items.length>8000)
  assert.deepEqual(items,planting(plan,[],flat,true).items)
  for(let i=0;i<items.length;i+=8){
    const x=items[i],z=items[i+2]
    assert.ok(Math.abs(x)>120||Math.abs(z)>120)
    assert.ok(Math.abs(z-170)>4.5)
    assert.ok([0,4].includes(items[i+7]))
    approximate(items[i+1],21.88,.001)
  }
})

test('Dwellings keep the original parcel and find a threshold on the slope',()=>{
  const h={x:10,z:20,w:10,d:14,yaw:.17,seed:17,floors:2,use:'dense'}
  assert.equal(fitHouse(h,'roman',x=>x*4),undefined)
  let fitted=0,steps=0,turned=0
  for(const style of ['bronze','iron','herodian','roman','mamluk','late-ottoman','contemporary']){
    for(let i=0;i<120;i++){
      const a=i*.854
      const g=(x,z)=>32+.246*(Math.sin(a)*x+Math.cos(a)*z)
      const site=fitHouse({...h,seed:180+i},style,g)
      if(!site)continue
      fitted++
      if(site.landing>.14)steps++
      if(site.yaw!==h.yaw)turned++
      const t=threshold(site,style),b=site.d*.5+.19
      const c=Math.cos(site.yaw),s=Math.sin(site.yaw)
      const sill=site.y-g(site.x+c*t+s*b,site.z+c*b-s*t)
      assert.ok(sill>=-.076&&sill<=.671)
      const m=new MeshBuilder()
      emitHouse(m,site,style,1)
      const v=m.build().vertices
      for(let j=0;j<v.length;j+=10){
        const x=v[j]-h.x,z=v[j+2]-h.z
        assert.ok(Math.abs(x*Math.cos(h.yaw)-z*Math.sin(h.yaw))<=h.w/2+.301)
        assert.ok(Math.abs(z*Math.cos(h.yaw)+x*Math.sin(h.yaw))<=h.d/2+.301)
      }
    }
  }
  assert.ok(fitted>550&&steps>12&&turned>60,[fitted,steps,turned].join(' '))
})

test('Two outlets, the stepped landing and the church keep distinct datums',async()=>{
  const load=async name=>(await import('../src/jerusalem/periods/'+name+'.ts')).default
  const temple=await load('temple')
  const {sites,level}=gradePeriod(temple,dem)
  const g=terrainGround(makeTerrain(level,8000))
  const s=sites.find(s=>s.id==='temple-siloam')
  const c=Math.cos(.085),t=Math.sin(.085)
  const at=(x,z)=>g(s.x+x*c+z*t,s.z+z*c-x*t)+750
  approximate(at(0,0)+1.69,630.25,.01)
  approximate(at(-9,-35)+4.745,633.305,.02)
  for(const step of [-22.38,5.41])for(const dx of [-3.6,0,3.6]){
    approximate(at(step+dx,-47.2)+.065,636.54,.08)
  }
  const church=gradePeriod(await load('byzantine'),dem)
  approximate(church.level(339,687)+750+.23,634.48,.01)
  for(const name of ['aelia','umayyad','medieval','mamluk','ottoman','wilson','clocktower']){
    const p=await load(name)
    const {level}=gradePeriod(p,dem)
    const {ponds}=basins(p,level)
    const q=ponds.find(q=>q.east>290&&q.east<445&&q.south>645&&q.south<790)
    assert.ok(q,name)
    const surface=q.y+750+.071
    assert.ok(surface>=630&&surface<=635,name+' '+surface)
  }
})

test('A sloping survey adjusts the base once before the local pads and landmark heights',()=>{
  const source=()=>17
  let calls=0
  const p={year:1945,id:'survey',landmarks:[{
      id:'stone',name:'Stone',lon:35.231,lat:31.777,clear:2,build(){}
    }],grade(base){
      calls++
      return (x,z)=>Math.abs(x)>150?base(x,z):base(x,z)-10-.1*z
    },pads:[{outline:[[46,40],[58,40],[58,52],[46,52]],altitude:753.5}]}
  const {sites,level}=gradePeriod(p,source)
  assert.equal(calls,1)
  approximate(sites[0].y,7,.01)
  approximate(level(0,0),7,.01)
  approximate(level(0,155),-8.5,.01)
  assert.equal(level(52,45),3.5)
  assert.equal(level(200,100),source())
  assert.equal(source(),17)
})
