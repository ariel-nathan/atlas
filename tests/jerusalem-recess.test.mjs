import test from 'node:test'
import {strict as assert} from 'node:assert'
import {poolCut,margin,lower} from '../src/jerusalem/recess.ts'
import {project} from '../src/jerusalem/projection.ts'

test('The Mamilla cut follows the rotated rim and leaves the roads above it',()=>{
  const [x,,z]=project(35.2206217,31.7779825)
  const cut=poolCut({x,z}),base=()=>24.7,walk=lower(cut,base)
  assert.ok(Math.abs(walk(x,z)-18.22)<1e-8)
  for(const [u,v] of [[-41.18,-34.18],[46.17,-27.13],[41.18,34.17],[-46.18,27.13]]){
    assert.ok(Math.abs(margin(cut,x+u,z+v))<.06)
    assert.equal(walk(x+u,z+v),base())
    assert.equal(walk(x+1.3*u,z+1.3*v),base())
  }
  assert.ok(walk(x+42,z)>walk(x,z)&&walk(x+42,z)<base())
})
