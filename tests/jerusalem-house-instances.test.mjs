import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBuilder} from '../src/mesh.ts'
import {emitHouse} from '../src/jerusalem/fabric.ts'
import {packHouses} from '../src/jerusalem/house-instances.ts'
import {createHouseDraw} from '../src/jerusalem/house-draw.ts'

const styles=['bronze','iron','hasmonean','herodian','byzantine','umayyad','medieval','mamluk','ottoman','late-ottoman','mandate','midcentury','contemporary']
const uses=['dense','residential','suburb','village','ruin']
const fixture=styles.map((style,region)=>({
  style,houses:Array.from({length:55},(_,i)=>({
    x:region*128+i+.125,y:26-i*.025,z:323-i*2.125,w:8+i%5,d:9+i%6,
    yaw:.183*i,floors:i%3+1,seed:Math.imul(i+region*55,0x3cfbabcd)>>>0,use:uses[i%5]
  }))
}))
const close=(a,b,tol=.0003)=>assert.ok(Math.abs(a-b)<tol,a+' versus '+b)

test('mobile district records retain the detailed footprint, wall height, palette and dated roof families',()=>{
  const {data,offsets}=packHouses(fixture),u=new Uint8Array(data.buffer),modes=new Set()
  assert.equal(data.byteLength,48*55*styles.length)
  assert.equal(offsets.length,styles.length+1)
  assert.ok(data.every(Number.isFinite))
  let n=0
  for(const [i,{style,houses}] of fixture.entries()){
    assert.equal(offsets[i],n)
    for(const h of houses){
      const m=new MeshBuilder()
      emitHouse(m,h,style,0)
      const v=m.build().vertices
      const word=n*12,b=n*48,mode=u[b+35]
      modes.add(mode)
      assert.equal(mode===6,h.use==='ruin')
      if(style==='iron'||style==='bronze')assert.ok([0,5,6].includes(mode))
      for(const [j,value] of [h.x,h.y,h.z].entries())close(data[word+j],value)
      if(mode!==6){
        const a=data[word+4],d=data[word+5],c=data[word+3],s=data[word+7]
        // A pitched roof can turn its local frame by 90 degrees, but it
        // must still meet exactly the original four corners on the ground.
        for(const dx of [-a,a])for(const dz of [-d,d]){
          const x=h.x+c*dx+s*dz,z=h.z+c*dz-s*dx
          const corner=[0,10,40,50].find(j=>Math.abs(v[j]-x)<.0003&&Math.abs(v[j+2]-z)<.0003)
          assert.notEqual(corner,undefined)
          close(v[corner+1],h.y-3.15)
        }
        const detailWall=style==='iron'||style==='bronze'?160:0
        const height=data[word+6]
        const top=height-(mode===3?u[b+43]/30:mode===1?.12:0)
        close(v[detailWall+21],h.y+top,.018)
        for(let k=0;k<3;k++)assert.equal(Math.round(v[detailWall+6+k]*255),u[b+32+k])
        if(mode===1){
          const roof=height+d*u[b+43]/240
          const peak=Math.max(...v.filter((_,j)=>j%10===1))
          close(h.y+roof,peak,.018)
        }
      }
      n++
    }
    assert.equal(offsets[i+1],n)
  }
  assert.equal(modes.size,8)
})

test('house draws batch by topology, submit shadow prefixes only and skip unchanged transfers',t=>{
  if(!globalThis.GPUBufferUsage){
    globalThis.GPUBufferUsage={VERTEX:1,COPY_DST:2,INDEX:4}
    t.after(()=>delete globalThis.GPUBufferUsage)
  }
  const writes=[],destroyed=[]
  const device={
    createBuffer({size}){return {size,getMappedRange:()=>new ArrayBuffer(size),unmap(){},destroy(){destroyed.push(size)}}},
    queue:{writeBuffer(buffer,_,src,offset,size){
      assert.ok(size<=buffer.size)
      writes.push(new Float32Array(src.slice(offset,offset+size)))
    }}
  }
  const batches=createHouseDraw(device,packHouses(fixture))
  const render=shadow=>{
    const houses=[],calls=[]
    const pass={setIndexBuffer(){},setVertexBuffer(){},setPipeline(){},drawIndexed(vertices,count,first,base,start){
      assert.ok(vertices>=30&&vertices<=126&&vertices%6===0)
      calls.push(vertices)
      for(let j=start;j<start+count;j++)houses.push(writes.at(-1)[j*12])
    }}
    batches.draw(pass,{house:{}},shadow)
    assert.ok(calls.length<=6)
    return houses.sort((a,b)=>a-b)
  }
  const select=visible=>{
    batches.begin()
    for(const [id,shadow,d2] of visible)batches.add(id,shadow,d2)
    batches.commit()
    for(const shadow of [false,true]){
      const expected=visible.filter(([_,casts])=>!shadow||casts).flatMap(([id])=>fixture[id].houses.map(h=>h.x))
      assert.deepEqual(render(shadow),expected.sort((a,b)=>a-b))
    }
  }
  const all=fixture.map((_,i)=>[i,!!(i%2)])
  select(all)
  select(all)
  assert.equal(writes.length,1)
  select([[2,true],[12,false]])
  select([[2,false],[12,true]])
  select([])
  select([[0,true]])
  assert.equal(writes.length,4)
  const distant=distance=>select(all.map(([i,cast])=>[i,cast,distance**2]))
  const modes=()=>new Set(new Uint8Array(writes.at(-1).buffer).filter((_,i)=>i%48===35))
  distant(5000)
  assert.deepEqual(modes(),new Set([0,1,6]))
  const distantWrites=writes.length
  distant(3950)
  assert.equal(writes.length,distantWrites)
  distant(3700)
  assert.equal(modes().size,8)
  distant(4100)
  assert.equal(writes.length,distantWrites+1)
  batches.dispose()
  assert.equal(destroyed.length,2)
})
