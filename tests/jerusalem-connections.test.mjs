import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBuilder,VERTEX_STRIDE} from '../src/mesh.ts'
import {trace,connection} from '../src/jerusalem/streets.ts'
import {gradePeriod} from '../src/jerusalem/grading.ts'
import ottoman from '../src/jerusalem/periods/ottoman.ts'
import eighteenth from '../src/jerusalem/periods/eighteenth.ts'

test('The Jerusalem railway records the inner rail gap at each dated terminus',()=>{
  for(const [year,width] of [[1898,1],[1912,1],[1916,1.05],[1935,1.435],[1945,1.435],[1995,1.435]]){
    const m=new MeshBuilder()
    trace(m,{name:'Test railway',kind:'rail',width:3,points:[[0,0],[0,14]]},()=>0,year)
    const v=m.build().vertices
    const edges=new Set()
    for(let i=0;i<v.length;i+=VERTEX_STRIDE)if(v[i+1]>.21)edges.add(v[i])
    // Terrain seams may add vertices in the interior of the rail head.
    const west=[...edges].filter(x=>x<0),east=[...edges].filter(x=>x>=0)
    const [a,b,c,d]=[Math.min(...west),Math.max(...west),Math.min(...east),Math.max(...east)]
    assert.ok(Math.abs(c-b-width)<1e-5,year)
    assert.ok(Math.abs(d-c-.066)<1e-5&&Math.abs(b-a-.066)<1e-5)
  }
})

test('Both Ottoman aqueducts finish at the two lips of their bridge',()=>{
  for(const p of [ottoman,eighteenth]){
    const ground=()=>-20
    const bridge=gradePeriod(p,ground).sites.find(s=>s.id===p.id+'-bridge')
    const ends=[]
    for(const route of p.routes){
      const link=connection(route,ground,bridge)
      if(link.q===route)continue
      for(const i of [0,route.points.length-1])if(link.q.points[i]!==route.points[i]){
        const [x,z]=link.q.points[i]
        assert.ok(Math.abs(Math.hypot(x-bridge.x,z-bridge.z)-30.34)<.001)
        assert.ok(Math.abs(link.ground(x,z)+(route.height??2)-ground()-5.22)<.001)
        ends.push([x,z])
      }
    }
    assert.equal(ends.length,2,p.year)
    assert.ok(Math.hypot(ends[0][0]-ends[1][0],ends[0][1]-ends[1][1])>60)
  }
})
