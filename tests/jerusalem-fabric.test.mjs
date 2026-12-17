import test from 'node:test'
import assert from 'node:assert/strict'
import { MeshBuilder, VERTEX_STRIDE as stride } from '../src/mesh.ts'
import { emitHouse } from '../src/jerusalem/fabric.ts'

const styles=['herodian','byzantine','umayyad','medieval','ottoman','late-ottoman','mandate','midcentury','hasmonean','bronze','iron','roman','mamluk','contemporary']
const uses=['dense','residential','suburb','village','ruin']
const plot={x:0,y:0,z:0,w:11,d:12,yaw:0,floors:2,seed:918735,use:'dense'}

function mesh(h,style,detail=0) {
  const m=new MeshBuilder()
  emitHouse(m,h,style,detail)
  return m.build()
}

function fixture(i) {
  return {...plot, x:6347.03, z:-5422.11, y:744, yaw:i*.347,
    w:5+12*(i%11)/10, d:6+11*(i%13)/12, floors:1+i%3,
    use:uses[i%uses.length],seed:Math.imul(i,0xb2238a75)>>>0}
}

function inspect({vertices:v,indices:idx},h) {
  assert.ok(v.length>0 && v.length%stride===0)
  assert.ok(idx.length>0 && idx.length%3===0)
  const c=Math.cos(h.yaw), s=Math.sin(h.yaw)
  let floor=Infinity, roof=-Infinity
  for (let i=0;i<v.length;i+=stride) {
    const x=v[i]-h.x, y=v[i+1]-h.y, z=v[i+2]-h.z
    assert.ok(Math.abs(c*x-s*z)<=h.w/2+.301 && Math.abs(s*x+c*z)<=h.d/2+.301)
    assert.ok(Number.isFinite(y))
    floor=Math.min(floor,y)
    roof=Math.max(roof,y)
    for (let j=6;j<=8;j++) assert.ok(v[i+j]>=0 && v[i+j]<=1)
    assert.ok([0,10,14].includes(v[i+9]))
  }
  assert.ok(floor<=-3 && floor>=-3.3)
  assert.ok(roof>=(h.use==='ruin' ? 1 : 3*h.floors) && roof<4.2*h.floors+4.5)
  for (let i=0;i<idx.length;i+=3) {
    const a=idx[i]*stride, b=idx[i+1]*stride, c=idx[i+2]*stride
    const dx=v[b]-v[a], dy=v[b+1]-v[a+1], dz=v[b+2]-v[a+2]
    const ex=v[c]-v[a], ey=v[c+1]-v[a+1], ez=v[c+2]-v[a+2]
    const x=dy*ez-dz*ey, y=dz*ex-dx*ez, z=dx*ey-dy*ex
    const area=Math.hypot(x,y,z)
    assert.ok(area>1e-6,'indices in bounds, nondegenerate triangle')
    for (let j=i;j<i+3;j++) {
      const k=idx[j]*stride+3
      const nx=v[k], ny=v[k+1], nz=v[k+2]
      assert.ok(Math.abs(Math.hypot(nx,ny,nz)-1)<1e-6)
      assert.ok((x*nx+y*ny+z*nz)/area>.999,'winding matches normal')
    }
  }
}

test('both levels share exact structural vertices, faces and bounds on sloping sites',()=>{
  for (const style of styles) for (let i=0;i<48;i++) {
    const h=fixture(i), far=mesh(h,style), near=mesh(h,style,1)
    assert.deepEqual(near.vertices.subarray(0,far.vertices.length),far.vertices)
    assert.deepEqual(near.indices.subarray(0,far.indices.length),far.indices)
    assert.ok(near.vertices.length>far.vertices.length)
    inspect(near,h)
  }
})

test('seed determines each house independently of visit order and preserves the caller frame',()=>{
  const m=new MeshBuilder()
  m.material=8
  m.push(12,30,-9,Math.PI/2)
  const h=Object.freeze({...plot,x:3,y:4,z:5})
  emitHouse(m,h,'byzantine',1)
  assert.equal(m.material,8)
  const v=m.build().vertices
  assert.deepEqual(v,mesh({...plot,x:17,y:34,z:-12,yaw:Math.PI/2},'byzantine',1).vertices)
  emitHouse(m,{...h,seed:7613},'medieval',0)
  const base=m.vertexCount
  emitHouse(m,h,'byzantine',1)
  assert.deepEqual(m.build().vertices.subarray(base*stride),v)
  m.pop()
  assert.throws(()=>m.pop(),RangeError)
})

test('undeveloped uses stay empty and ruins have fragments without roofs',()=>{
  const m=new MeshBuilder()
  for (const use of ['field','grove','cemetery','water','square','garden','open']) {
    emitHouse(m,{...plot,use},'herodian',1)
    assert.equal(m.vertexCount,0)
  }
  const v=mesh({...plot,use:'ruin'},'late-ottoman',1).vertices
  for (let i=0;i<v.length;i+=stride) {
    assert.equal(v[i+9],14)
    assert.ok(v[i+1]<3)
  }
})

function summary(style,use) {
  let tiles=0, crowns=0, glass=0, courts=0
  for (let i=0;i<220;i++) {
    const h={...plot,use,seed:Math.imul(i,0xb2238a75)>>>0}
    const v=mesh(h,style,0).vertices
    let tile=false, crown=false, modern=false, open=false
    for (let j=0;j<v.length;j+=stride) {
      if (v[j+9]===10) tile=true
      if (v[j+9]===0 && v[j+4]>.3 && v[j+4]<.995) crown=true
      if (v[j+8]>v[j+6]+.04) modern=true
      if (v[j+4]>.99 && v[j+1]<1) open=true
    }
    tiles+=Number(tile)
    crowns+=Number(crown)
    glass+=Number(modern)
    courts+=Number(open)
  }
  return {tiles,crowns,glass,courts}
}

test('roofs and openings change with the horizon while later dense blocks retain traditional forms',()=>{
  const [a,b,c,d,e,f,g,h]=styles.map(style=>summary(style,'suburb'))
  assert.ok(a.courts>70 && a.tiles===0 && a.crowns===0)
  assert.ok(b.tiles>c.tiles && c.tiles>0 && b.courts>35 && c.courts>35)
  assert.ok(d.tiles===0 && d.crowns===0 && d.courts>30)
  assert.ok(e.tiles===0 && e.crowns>80)
  assert.ok(f.tiles>g.tiles && g.tiles>h.tiles && h.tiles>0)
  assert.ok(f.glass===0 && g.glass>40 && h.glass>g.glass)
  const hasmonean=summary('hasmonean','suburb')
  assert.ok(hasmonean.courts>70&&hasmonean.tiles+hasmonean.crowns+hasmonean.glass===0)
  const [bronze,iron,roman,mamluk,latest]=styles.slice(-5).map(style=>summary(style,'suburb'))
  assert.ok(iron.courts>bronze.courts && bronze.courts>40)
  assert.ok(roman.courts>a.courts && mamluk.crowns>30)
  for(const s of [bronze,iron,roman,mamluk])assert.equal(s.glass+s.tiles,0)
  assert.ok(latest.glass>h.glass)
  const core=summary('midcentury','dense')
  assert.ok(core.crowns>75 && core.glass<20)
})

test('infill fits the distance budgets on a representative spread of one to three storeys',t=>{
  for (const detail of [0,1]) {
    let count=0,total=0,max=0,min=Infinity
    const start=performance.now()
    for (const style of styles) for (let k=0;k<4;k++) {
      const m=new MeshBuilder()
      for (let i=0;i<128;i++) {
        const h=fixture(128*k+i)
        const prev=m.vertexCount
        emitHouse(m,h,style,detail)
        const n=m.vertexCount-prev
        min=Math.min(min,n)
        count++
        total+=n
        max=Math.max(max,n)
      }
    }
    const elapsed=performance.now()-start
    t.diagnostic(`level ${detail}: ${count} meshes in ${elapsed.toFixed(1)} ms, ${(total/count).toFixed(1)} vertices on average, peak ${max}`)
    assert.ok(min>=(detail ? 250 : 35))
    assert.ok(max<=(detail ? 700 : 80))
  }
})
