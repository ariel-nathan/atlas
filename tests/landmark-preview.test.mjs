import test from 'node:test'
import assert from 'node:assert/strict'
import {basename} from 'node:path'
import {selectModel} from '../tools/landmark-preview.mjs'
import example from '../tools/landmark-preview/example.ts'
import {prepare,fit,fov,poseFrom,encode} from '../tools/landmark-preview/model.ts'

test('landmark preview accepts only the example or a local landmark path',()=>{
  assert.equal(basename(selectModel()),'example.ts')
  for(const path of ['../../src/main.ts','src/landmarks/../mesh.ts','https://example.org/t.ts',
    'src/landmarks/con.ts','src/landmarks/a.ts?raw','src/landmarks/site.js','src/landmarks/.hidden.ts'])
    assert.throws(()=>selectModel(path),/lowercase-slug/)
})

test('landmark summary and auto-fit exclude the ground grid',()=>{
  const scene=prepare(example)
  assert.deepEqual(scene.size.map(v=>+v.toFixed(2)),[7,5.67,5])
  assert.equal(scene.count+6,scene.indices.length)
  assert.ok(scene.count>0&&scene.count%3===0)
  for(const aspect of [390/844,1,16/9]){
    const pose=fit(scene.center,scene.radius,aspect)
    const halfAngle=Math.atan(Math.tan(fov/2)*Math.min(1,aspect))
    assert.ok(pose[3]*Math.sin(halfAngle)>scene.radius)
    const replay=poseFrom(encode(pose,false))
    assert.ok(pose.every((x,i)=>Math.abs(replay[i]-x)<.00001))
  }
})

test('landmark preview rejects invalid anchors, years, meshes and camera positions',()=>{
  for(const fields of [{lon:200},{lat:-91},{year:0},{year:2.5},{name:''},{build(){}},
    {build:m=>m.box(0,0,0,NaN,5,2,0)}])assert.throws(()=>prepare({...example,...fields}))
  for(const view of ['','1,2,3','0,0,0,3,0,NaN','0,0,0,-1,30,20','0,0,0,1,0,90','0,,0,5,30,12'])
    assert.equal(poseFrom('#view='+view),undefined)
})
