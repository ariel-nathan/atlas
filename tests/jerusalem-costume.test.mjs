import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBuilder, VERTEX_STRIDE as stride} from '../src/mesh.ts'
import {emitPedestrian} from '../src/jerusalem/pedestrians.ts'

const tau = 2*Math.PI
function make(id,phase,walking,detail,age) {
  const m = new MeshBuilder()
  emitPedestrian(m,id,phase,walking,detail,age)
  return m.build()
}

function inspect({vertices:v}) {
  let top = -Infinity
  const foot = [-1,1].map(()=>({low:Infinity,front:-Infinity,back:Infinity}))
  const palette = new Set()
  for (let j=0;j<v.length;j+=stride) {
    const y=v[j+1], z=v[j+2], f=foot[Number(v[j]>0)]
    top = Math.max(top,y)
    f.low = Math.min(f.low,y)
    if (y<1e-6) {
      f.front = Math.max(f.front,z)
      f.back = Math.min(f.back,z)
    }
    palette.add(Math.round(255*v[j+6])*65536+Math.round(255*v[j+7])*256+Math.round(255*v[j+8]))
  }
  return {top,foot,palette}
}

test('48 mesh IDs respect both budgets and yield finite, outward wound triangles',()=>{
  for (let id=0;id<48;id++) for (const detail of [0,1]) {
    const {vertices:v,indices:t} = make(id,.61*id,true,detail)
    const count = v.length/stride
    assert.ok(detail ? count>=1000 && count<=3000 : count>0 && count<500)
    assert.ok(t.length>0 && t.length%3===0 && t.every(index=>index<count))
    assert.ok(v.every(Number.isFinite))
    for (let j=0;j<v.length;j+=stride) {
      assert.ok(Math.abs(v[j])<.41 && Math.abs(v[j+2])<.6)
      assert.ok(Math.abs(Math.hypot(v[j+3],v[j+4],v[j+5])-1)<1e-6)
      for (let k=6;k<=8;k++) assert.ok(v[j+k]>=0 && v[j+k]<=1)
      assert.equal(v[j+9],9)
    }
    for (let j=0;j<t.length;j+=3) {
      const a=t[j]*stride, b=t[j+1]*stride, c=t[j+2]*stride
      const ux=v[b]-v[a], uy=v[b+1]-v[a+1], uz=v[b+2]-v[a+2]
      const vx=v[c]-v[a], vy=v[c+1]-v[a+1], vz=v[c+2]-v[a+2]
      const dot = (uy*vz-uz*vy)*v[a+3]+(uz*vx-ux*vz)*v[a+4]+(ux*vy-uy*vx)*v[a+5]
      assert.ok(dot>1e-8)
    }
  }
})

test('an entire stride keeps the stance shoe planted, lifts its partner and returns to the same pose',()=>{
  for (const detail of [0,1]) for (const [id,age] of [[3,8],[9,35],[15,70]]) {
    const first = make(id,0,true,detail,age)
    const last = make(id,tau,true,detail,age)
    assert.deepEqual(first.indices,last.indices)
    assert.ok(first.vertices.every((n,j)=>Math.abs(n-last.vertices[j])<1e-6))
    let previous, delta
    for (let i=0;i<32;i++) {
      const frame = make(id,i*tau/32,true,detail,age)
      assert.deepEqual(frame.indices,first.indices)
      const {foot} = inspect(frame)
      const contact = i<16 ? 1 : 0
      assert.equal(foot[contact].low,0)
      assert.ok(foot[1-contact].low>=0)
      if (i%16===8) assert.ok(foot[1-contact].low>.071)
      if (i%16===0) {
        assert.equal(foot[1-contact].low,0)
        assert.ok(foot[contact].back>0 && foot[1-contact].front<0)
      }
      // A constant backward velocity cancels the translation of the instance.
      const tip = foot[contact].front
      if (i%16===1) delta = previous-tip
      if (i%16>0) assert.ok(delta>0 && Math.abs(previous-tip-delta)<1e-6)
      previous = tip
    }
  }
})

test('stable IDs keep their palette, size and orientation through a detail change',()=>{
  const variants = new Set()
  for (let id=0;id<16;id++) {
    const far = inspect(make(id,0,false,0)), near = inspect(make(id,0,false,1))
    variants.add([...far.palette].sort().join(','))
    assert.ok([...far.palette].filter(c=>near.palette.has(c)).length>=4)
    assert.ok(Math.abs(near.top-far.top)<.035)
    assert.ok(near.top>=1.5 && near.top<1.95)
    for (const {front,back,low} of near.foot) {
      assert.equal(low,0)
      assert.ok(front>Math.abs(back)) // toes point south
    }
    const child = inspect(make(id,0,false,1,8))
    assert.ok(child.top>1 && child.top<near.top*.85)
  }
  assert.equal(variants.size,16)
})

test('idle motion leaves both feet fixed and is independent of call order',()=>{
  const a = make(39,-.7,false,1)
  make(7,.3,true,0)
  const b = make(39,2.1,false,1)
  assert.deepEqual(inspect(a).foot,inspect(b).foot)
  assert.notDeepEqual(a.vertices,b.vertices)
  assert.deepEqual(a,make(39,-.7,false,1,34))
})

test('the caller retains its placement, material and earlier geometry',()=>{
  const m = new MeshBuilder()
  m.material = 4
  m.push(13,7,-2,Math.PI/2)
  const mark = ()=>m.box(0,0,0,.1,.1,.1,0x72be7a)
  mark()
  const sentinel = m.build().vertices
  emitPedestrian(m,14,.6,true,1,57)
  assert.equal(m.material,4)
  mark()
  m.pop()
  const {vertices:v} = m.build()
  assert.deepEqual(v.slice(0,sentinel.length),sentinel)
  assert.deepEqual(v.slice(-sentinel.length),sentinel)
  const model = make(14,.6,true,1,57).vertices
  for (let j=0;j<model.length;j+=stride) {
    const i = j+sentinel.length
    assert.ok(Math.abs(v[i]-13-model[j+2])<1e-6)
    assert.ok(Math.abs(v[i+1]-7-model[j+1])<1e-6)
    assert.ok(Math.abs(v[i+2]+2+model[j])<1e-6)
  }
})
