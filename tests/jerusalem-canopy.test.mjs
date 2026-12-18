import test from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {treeBuffers} from '../src/jerusalem/grove-layout.ts'
import {viewAt} from '../src/jerusalem/projection.ts'

// The production Batch class imports WGSL. Load it with the project's own
// TypeScript and raw shader loader, in memory with no HTTP listener.
const loader=await createServer({configFile:false,appType:'custom',cacheDir:'test-results/canopy/.vite',
  server:{middlewareMode:true,watch:null,hmr:false},optimizeDeps:{noDiscovery:true}})
const {canopy}=await loader.ssrLoadModule('/src/jerusalem/canopy.ts').finally(()=>loader.close())
globalThis.GPUBufferUsage??={VERTEX:1,INDEX:2,COPY_DST:4}

function recorder(){
  const live=new Set()
  let writes=0
  const device={
    createBuffer({size,label}){
      const b={size,label,data:new ArrayBuffer(size),getMappedRange(){return b.data},unmap(){},
        destroy(){assert.ok(live.delete(b),'buffer destroyed twice')}}
      live.add(b)
      return b
    },
    queue:{writeBuffer(b,offset,source,start,length){
      assert.ok(live.has(b))
      new Uint8Array(b.data,offset,length).set(new Uint8Array(source,start,length))
      writes++
    }}
  }
  function draw(trees,depth=false){
    let poses,geometry,triangles=0,calls=0
    const ids=[]
    trees.draw({
      setPipeline(){},setIndexBuffer(){},
      setVertexBuffer(slot,b){
        assert.ok(live.has(b))
        if(!slot)geometry=b
        if(slot===1)poses=new Float32Array(b.data)
      },
      drawIndexed(n,count,start,base,first){
        triangles+=n*count/3
        calls++
        const kind=Number(geometry.label.split(' ').at(-1))%5
        for(let i=first*8;i<(first+count)*8;i+=8){
          assert.deepEqual([...poses.slice(i+5,i+8)],[0,-1,0])
          ids.push([...poses.slice(i,i+5),kind].join(','))
        }
      }
    },{},depth)
    return {ids:ids.sort(),triangles,calls}
  }
  return {device,draw,live,get writes(){return writes}}
}

const view=d=>viewAt([0,0,0],d,0,1.48,430/932,35.2,31.7)
const items=new Float32Array(Array.from({length:100},(_,i)=>[
  25*(i%10)-120,i%15,25*Math.floor(i/10)-120,i/20,.78+i*.003,0,0,(i+3)%5
]).flat())
const grove={items,observed:17}

test('mobile trees preserve every pose and species while reducing distant triangles',()=>{
  const r=recorder(),large=canopy(r.device,grove),small=canopy(r.device,grove,true)
  large.update(view(1400))
  small.update(view(1400))
  const full=r.draw(large),compact=r.draw(small)
  assert.equal(compact.ids.length,100)
  assert.deepEqual(compact.ids,full.ids)
  assert.equal(small.observed,17)
  assert.ok(compact.triangles<full.triangles/2)
  assert.deepEqual(r.draw(small,true).ids,compact.ids)
  large.dispose()
  small.dispose()
  assert.equal(r.live.size,0)
})

test('mobile dates share tree meshes while each pose buffer can suspend, resume and dispose independently',()=>{
  const r=recorder(),a=canopy(r.device,grove,true)
  const modelBuffers=r.live.size
  const b=canopy(r.device,grove,true)
  assert.equal(r.live.size,modelBuffers)
  a.update(view(1400))
  b.update(view(42))
  assert.equal(r.live.size,modelBuffers+2)
  const before=r.draw(a),bytes=a.bytes
  a.update(view(1400))
  assert.equal(r.writes,2)
  a.suspend()
  assert.ok(a.bytes<bytes)
  assert.equal(r.draw(a).calls,0)
  assert.ok(r.draw(b).calls>0)
  b.dispose()
  b.dispose()
  a.update(view(1400))
  assert.deepEqual(r.draw(a),before)
  a.update(view(9000))
  assert.equal(a.visible,0)
  assert.equal(r.live.size,modelBuffers)
  a.dispose()
  assert.equal(a.bytes,0)
  assert.equal(r.live.size,0)
})

test('mobile shadows retain nearby off-screen trees without drawing distant casters',()=>{
  const r=recorder(),points=[[0,-40],[0,-1100],[220,-19],[3000,-1]]
  const trees=canopy(r.device,{items:new Float32Array(points.flatMap(([x,z])=>[x,0,z,0,1,0,0,0])),observed:0},true)
  trees.update(viewAt([0,0,-100],100,0,.05,1,35.2,31.7))
  assert.deepEqual(r.draw(trees).ids,['0,0,-1100,0,1,0','0,0,-40,0,1,0'])
  assert.deepEqual(r.draw(trees,true).ids,['0,0,-40,0,1,0','220,0,-19,0,1,0'])
  trees.dispose()
  assert.equal(r.live.size,0)
})

test('worker-sorted trees produce identical visible and shadow draws after transfer',()=>{
  const payload=structuredClone(grove)
  const prepared=structuredClone(payload,{transfer:treeBuffers(payload,true)})
  assert.equal(prepared.items.length,0)
  assert.equal(payload.order.poses.byteLength,0)
  const r=recorder(),local=canopy(r.device,grove,true),remote=canopy(r.device,prepared,true)
  assert.equal(remote.count,local.count)
  assert.equal(remote.observed,local.observed)
  for(const d of [42,280,550,1400,9000,1400]){
    local.update(view(d));remote.update(view(d))
    assert.deepEqual(r.draw(remote),r.draw(local))
    assert.deepEqual(r.draw(remote,true),r.draw(local,true))
  }
  local.dispose();remote.dispose()
  assert.equal(r.live.size,0)
})
