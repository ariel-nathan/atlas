import assert from 'node:assert/strict'
import test from 'node:test'
import { MeshBuilder, VERTEX_STRIDE as stride } from '../src/mesh.ts'
import { emitProp } from '../src/jerusalem/furniture.ts'

// Inclusive height envelope in metres, horizontal half-extents and vertex ceiling.
const limits = {
  olive: [3.4,5.2,3.5,3.5,1000],
  palm: [5.8,10,3.3,3.3,1000],
  pine: [6.8,11,4.6,4.6,1000],
  cypress: [6.5,11.5,1.85,1.85,1000],
  plane: [6.4,10.2,4.7,4.7,1000],
  planter: [1,1.25,.74,.45,1000],
  bench: [.83,.9,.96,.375,1300],
  lamp: [4.18,4.92,.81,.2,600],
  awning: [2.8,2.9,1.3,.9,1000],
  stall: [2.8,2.9,1.3,.9,2500],
  coffee: [2.6,2.7,1.43,1.4,2500],
  produce: [1.08,1.19,.95,.54,2500],
  sign: [2.65,2.7,.64,.12,1300],
  bollard: [.699,.701,.076,.076,120],
}
const kinds=Object.keys(limits)

function model(kind,seed=0) {
  const m=new MeshBuilder()
  emitProp(m,kind,seed)
  return m.build()
}

test('street pieces sit on the ground and stay within walking-scale bounds and budgets',()=>{
  for(const [kind,[lo,hi,halfWidth,halfDepth,limit]] of Object.entries(limits)) {
    for(let seed=0;seed<32;seed++) {
      const {vertices:v,indices:ix}=model(kind,seed)
      const label=kind+' seed '+seed
      assert.equal(v.length%stride,0,label)
      assert.ok(v.length/stride<=limit,label)
      assert.ok(ix.length>0 && ix.length%3===0,label)
      assert.ok(v.every(Number.isFinite),label)
      assert.ok(ix.every(index=>index<v.length/stride),label)
      let bottom=Infinity,top=-Infinity,x=0,z=0
      const materials=new Set()
      for(let i=0;i<v.length;i+=stride) {
        bottom=Math.min(bottom,v[i+1])
        top=Math.max(top,v[i+1])
        x=Math.max(x,Math.abs(v[i]))
        z=Math.max(z,Math.abs(v[i+2]))
        assert.ok(Math.abs(Math.hypot(v[i+3],v[i+4],v[i+5])-1)<1e-5,label)
        for(let c=6;c<9;c++) assert.ok(v[i+c]>=0 && v[i+c]<=1,label)
        materials.add(Math.round(v[i+9]))
      }
      assert.ok(Math.abs(bottom)<1e-6 && top>=lo && top<=hi,label)
      assert.ok(x<=halfWidth && z<=halfDepth,label)
      assert.equal(materials.has(6),kind==='plane',label)
      assert.equal(materials.has(8),['lamp','awning','stall'].includes(kind),label)
    }
  }
})

test('triangles retain area and winding after Float32 conversion',()=>{
  for(const kind of kinds) for(const seed of [-5,42,317]) {
    const {vertices:v,indices:ix}=model(kind,seed)
    for(let i=0;i<ix.length;i+=3) {
      const a=ix[i]*stride,b=ix[i+1]*stride,c=ix[i+2]*stride
      const ux=v[b]-v[a],uy=v[b+1]-v[a+1],uz=v[b+2]-v[a+2]
      const vx=v[c]-v[a],vy=v[c+1]-v[a+1],vz=v[c+2]-v[a+2]
      const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
      const area2=Math.hypot(x,y,z)
      assert.ok(area2>1e-8 && x*v[a+3]+y*v[a+4]+z*v[a+5]>.999*area2,
        kind+' seed '+seed+' face '+i/3)
    }
  }
})

test('identical seeds repeat, related instances vary, and caller state survives',()=>{
  const m=new MeshBuilder()
  m.material=14
  m.push(12,3,9,Math.PI/2)
  for(const kind of kinds) {
    const mesh=model(kind,42)
    assert.deepEqual(mesh,model(kind,42),kind)
    assert.ok([0,7,977].some(seed=>model(kind,seed).vertices.some(
      (n,i)=>n!==mesh.vertices[i])),kind)
    emitProp(m,kind,3)
    assert.equal(m.material,14,kind)
  }
  m.tri([0,0,1],[1,0,1],[1,1,1],0xffffff)
  m.pop()
  const first=m.build().vertices.slice(-3*stride)
  assert.deepEqual([...first.slice(0,3)],[13,3,9])
  assert.equal(first[9],14)
  assert.throws(()=>m.pop(),RangeError)
})

test('canopy clearances, seat height and customer-facing displays',()=>{
  function points(kind,filter) {
    const v=model(kind,7).vertices
    const result=[]
    for(let i=0;i<v.length;i+=stride)
      if(filter(v[i],v[i+1],v[i+2],v[i+9])) result.push([v[i],v[i+1],v[i+2]])
    return result
  }
  const roof=points('awning',(x,y,z)=>Math.abs(x)<1.04 && z>.55)
  assert.ok(roof.length>0 && roof.every(([,y])=>y>1.93))
  const pendants=points('stall',(x,y,z,material)=>material===8)
  assert.ok(pendants.length>0 && pendants.every(([,y,z])=>y>1.93 && z>.60))
  assert.ok(points('bench',(x,y,z)=>y>.45 && y<.46 && z>.2).length>0)
  assert.ok(points('bench',(x,y,z)=>y>.78).every(([, ,z])=>z<0))
  assert.ok(points('coffee',(x,y,z)=>y>1.17 && y<1.23 && z>.25).length>0)
  const deck=points('produce',(x,y,z)=>Math.abs(x)<.9 && y>.65)
  const maxY=rows=>Math.max(...rows.map(([,y])=>y))
  assert.ok(maxY(deck.filter(([, ,z])=>z<-.08))>maxY(deck.filter(([, ,z])=>z>.08))+.06)
})
