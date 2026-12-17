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
