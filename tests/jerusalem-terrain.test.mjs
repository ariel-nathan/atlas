import test from 'node:test'
import assert from 'node:assert/strict'
import {earthPosition,geodetic} from '../src/earth/geodesy.ts'
import {add,cross,latlon,mul,rad} from '../src/math.ts'
import {makeTerrain,terrainGround} from '../src/jerusalem/terrain.ts'
import {ORIGIN} from '../src/jerusalem/types.ts'

// Smooth relief over a curved tangent plane. A mix of wavelengths gives
// the shared midpoints heights distinct from the adjacent straight chords.
function relief(x,z){
  return 8*Math.sin(x*.027)+5*Math.sin(z*.04)+12*Math.cos((x-z)/420)
    +90*Math.sin(x/2800)*Math.cos(z/1650)-(x*x+z*z)/12742000
}
let samples=0
const rings=makeTerrain((x,z)=>{samples++;return relief(x,z)})
const contact=terrainGround(rings)

test('one height per unique vertex, compact increasing rings and finite upward normals',()=>{
  let outer=0,bytes=0,unique=0
  for(const {vertices:v,indices:t,inner,outer:radius} of rings){
    assert.ok(v instanceof Float32Array&&t instanceof Uint32Array)
    assert.equal(v.length%8,0)
    assert.equal(t.length%3,0)
    assert.equal(inner,outer)
    assert.ok(radius>outer)
    outer=radius
    bytes+=v.byteLength+t.byteLength
    for(let i=0;i<v.length;i+=8){
      const x=v[i],y=v[i+1],z=v[i+2],r=Math.max(Math.abs(x),Math.abs(z))
      if(!(r>=inner&&r<=outer))assert.fail(`point outside ring at ${x},${z}`)
      if(!inner||r>inner)unique++
      if(y!==Math.fround(relief(x,z))||contact(x,z)!==y)assert.fail(`height mismatch at ${x},${z}`)
      const length=Math.hypot(v[i+3],v[i+4],v[i+5])
      if(!(Math.abs(1-length)<1e-6&&v[i+4]>0))assert.fail(`invalid normal at ${x},${z}`)
    }
  }
  assert.equal(outer,320000)
  assert.equal(samples,unique)
  assert.ok(bytes<40*1024**2)
  const spacing=rings[0].vertices[8]-rings[0].vertices[0]
  assert.ok(spacing>=1&&spacing<=3)
})

test('CCW triangles cover the full annulus and pair every edge across all seams',()=>{
  // Cancel directed half-edges in each ring. Only its two perimeters may
  // remain. Compare the inner perimeter to the preceding ring in reverse.
  let previous=new Map()
  for(const {vertices:v,indices:t,inner,outer} of rings){
    const size=v.length/8,open=new Set(),seen=new Uint8Array(size)
    let twiceArea=0
    function edge(a,b){
      if(open.delete(b*size+a))return
      if(open.has(a*size+b))assert.fail('duplicate directed edge')
      open.add(a*size+b)
    }
    for(let i=0;i<t.length;i+=3){
      const a=t[i],b=t[i+1],c=t[i+2]
      if(!(a<size&&b<size&&c<size))assert.fail('index out of range')
      seen[a]=seen[b]=seen[c]=1
      const area=(v[8*b+2]-v[8*a+2])*(v[8*c]-v[8*a])-(v[8*b]-v[8*a])*(v[8*c+2]-v[8*a+2])
      if(!(area>0))assert.fail(`inverted or empty triangle at ${i/3}`)
      twiceArea+=area
      edge(a,b)
      edge(b,c)
      edge(c,a)
    }
    assert.equal(twiceArea,8*(outer**2-inner**2))
    assert.ok(seen.every(Boolean))
    const next=new Map(),words=new Uint32Array(v.buffer)
    let length=0
    for(const key of open){
      const a=Math.floor(key/size)*8,b=(key%size)*8
      const x=v[a],z=v[a+2],u=v[b],w=v[b+2]
      const r=Math.max(Math.abs(x),Math.abs(z))
      assert.ok((x===u&&Math.abs(x)===r)||(z===w&&Math.abs(z)===r))
      assert.equal(Math.max(Math.abs(u),Math.abs(w)),r)
      if(r===outer){
        length+=Math.abs(x-u)+Math.abs(z-w)
        next.set(`${x},${z} ${u},${w}`,words.subarray(a,a+8))
      }else{
        assert.equal(r,inner)
        const reverse=`${u},${w} ${x},${z}`
        assert.deepEqual(previous.get(reverse),words.subarray(b,b+8))
        previous.delete(reverse)
      }
    }
    assert.equal(length,8*outer)
    assert.equal(previous.size,0)
    previous=next
  }
})

test('off-grid contacts agree with every triangle plane, including every split',()=>{
  for(const {vertices:v,indices:t} of rings){
    for(let i=0;i<t.length;i+=3){
      const a=t[i]*8,b=t[i+1]*8,c=t[i+2]*8
      const x=(5*v[a]+4*v[b]+7*v[c])/16
      const y=(5*v[a+1]+4*v[b+1]+7*v[c+1])/16
      const z=(5*v[a+2]+4*v[b+2]+7*v[c+2])/16
      if(!(Math.abs(contact(x,z)-y)<1e-8))assert.fail(`triangle contact mismatch at ${x},${z}`)
    }
  }
})

test('contacts stay continuous at interior points of all four seams and corners',()=>{
  for(const {outer:r} of rings.slice(0,-1)){
    for(let k=-43;k<=43;k++){
      const q=r*k/43
      for(const s of [-1,1]){
        const inside=s*(r-1e-7),outside=s*(r+1e-7)
        assert.ok(Math.abs(contact(inside,q)-contact(outside,q))<2e-7)
        assert.ok(Math.abs(contact(q,inside)-contact(q,outside))<2e-7)
      }
    }
  }
})

test('geographic degrees match full elevated ECEF inversion from centre to corners',()=>{
  const {lat,lon,height}=ORIGIN,origin=earthPosition(lat,lon,height)
  const up=latlon(lat,lon),east=[Math.cos(lon*rad),0,-Math.sin(lon*rad)]
  const south=cross(east,up)
  for(const {vertices:v,outer} of rings){
    for(let i=0;i<v.length;i+=8){
      const x=v[i],y=v[i+1],z=v[i+2]
      if(x&&z&&Math.abs(x)!==outer&&Math.abs(z)!==outer&&i%997)continue
      const p=add(origin,add(mul(east,x),add(mul(up,y),mul(south,z))))
      const expected=geodetic(p)
      // Largest half-ULP for a Float32 degree value in the study area.
      assert.ok(Math.abs(v[i+6]-expected.lon)<1.91e-6)
      assert.ok(Math.abs(v[i+7]-expected.lat)<1.91e-6)
    }
  }
})

test('a plane has one geometric normal even across joins and survives buffer transfer',()=>{
  const plane=(x,z)=>x/32+z/64-13
  const mesh=makeTerrain(plane),sample=terrainGround(mesh)
  const scale=1/Math.hypot(1/32,1,1/64)
  for(const {vertices:v,indices:t} of mesh){
    for(let i=3;i<v.length;i+=8){
      if(!(Math.abs(v[i]+scale/32)<1e-6&&Math.abs(v[i+1]-scale)<1e-6&&Math.abs(v[i+2]+scale/64)<1e-6)){
        assert.fail('normal deviated from plane')
      }
    }
    v.buffer.transfer()
    t.buffer.transfer()
  }
  for(const {outer:r} of mesh){
    for(const x of [-r,-r+.02,r-.01,r])assert.ok(Math.abs(sample(x,123.45)-plane(x,123.45))<1e-8)
  }
  assert.equal(sample(-320001,321000),plane(-320000,320000))
})

test('reject an invalid height before it can contaminate the GPU buffers',()=>{
  assert.throws(()=>makeTerrain(()=>NaN),/Invalid terrain height/)
})
