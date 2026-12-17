import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {MeshBuilder} from '../src/mesh.ts'
import {decodePlan} from '../src/jerusalem/map.ts'
import {edge,worldAt,wallFrame,ascent,raisedFloor,plazaCut,renderApproach} from '../src/jerusalem/approach.ts'
import {plaza,plazaAltitude} from '../src/jerusalem/districts/hurva.ts'
import {ORIGIN} from '../src/jerusalem/types.ts'
import {inside} from '../src/jerusalem/registration.ts'

test('The plaza and gate share a baseline, grid and geographic handedness',()=>{
  assert.equal(edge.grade,plazaAltitude-ORIGIN.height)
  assert.deepEqual(worldAt(-edge.half,0),plaza[0])
  assert.deepEqual(worldAt(edge.half,0),plaza.at(-1))
  for(const pair of [[-57,-24],[17,33],[121,0],[35.7,23.67]]){
    const [s,w]=wallFrame(...worldAt(...pair))
    assert.ok(Math.hypot(s-pair[0],w-pair[1])<1e-8)
  }
})
test('The wooden ascent follows the local mapped path through every bend',()=>{
  const bytes=readFileSync('public/survey/jerusalem/map.bin')
  const map=decodePlan(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
  const points=id=>map.roads.find(r=>r.id===id).points
  const plan=points(277508271).concat([points(748953237)[0]])
  assert.equal(plan.length,ascent.length)
  for(const [k,[s,y,w]] of ascent.entries()){
    const [x,z]=worldAt(s,w)
    assert.ok(Math.hypot(x-plan[k][0],z-plan[k][1])<.01)
    assert.ok(Math.abs(raisedFloor(x,z,-30)-edge.grade-y)<.06)
    if(k)assert.ok(y>=ascent[k-1][1])
  }
})
test('Geometry covers the steep transition without raising the paving below the exposed courses',()=>{
  const mesh=new MeshBuilder()
  renderApproach(mesh)
  const {vertices,indices}=mesh.build()
  assert.ok(vertices.every(Number.isFinite))
  assert.ok(indices.every(i=>i<vertices.length/10))
  assert.ok(indices.length>10000&&indices.length<180000)
  for(let s=-29;s<30;s++)for(let w=.1;w<84;w+=1){
    const [x,z]=worldAt(s,w)
    if(!inside(x,z,plaza))continue
    const cut=plazaCut(x,z,0)
    if(cut!==undefined)assert.ok(cut<=edge.grade+1.8,'Paving obscured at '+s+','+w)
  }
})
