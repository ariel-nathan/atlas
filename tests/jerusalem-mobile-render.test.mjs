import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {makeTerrain,surfaceBands} from '../src/jerusalem/terrain.ts'
import {drawSurvey,partitionSurvey} from '../src/jerusalem/survey-culling.ts'
import {viewAt} from '../src/jerusalem/projection.ts'
import {createGlobe,mapBitmap} from '../src/globe.ts'
import {createSky} from '../src/sky.ts'
import {imagery} from '../src/jerusalem/imagery.ts'

// Independent homogeneous clip test. Every rejected triangle must have
// all three vertices on the far side of at least one clipping plane.
function outside(vertices,view,left,right){
  const codes=new Uint8Array(vertices.length/8),m=view.eyeVP
  for(let i=0;i<codes.length;i++){
    const k=8*i,x=vertices[k]-view.eye[0],y=vertices[k+1]-view.eye[1],z=vertices[k+2]-view.eye[2]
    const cx=x*m[0]+y*m[4]+z*m[8]+m[12],cy=x*m[1]+y*m[5]+z*m[9]+m[13]
    const w=x*m[3]+y*m[7]+z*m[11]+m[15]
    codes[i]=+(w<0)+2*(w>view.far)+4*(cx<left*w)+8*(cx>right*w)+16*(cy< -w)+32*(cy>w)
  }
  return codes
}

test('mobile survey batches preserve stitched triangles and reject only off-screen ground',()=>{
  const terrain=makeTerrain((x,z)=>15*Math.sin(.03*x)+13*Math.cos(.019*z),800)
  const heights={centerY:0,halfY:28}
  let shown=0,all=0
  for(const [i,ring] of terrain.entries()){
    const {sorted,partition}=partitionSurvey(ring,surfaceBands[i].step)
    const n=ring.vertices.length/8
    const key=(arr,k)=>(arr[k]*n+arr[k+1])*n+arr[k+2]
    const triangles=new Set()
    for(let k=0;k<ring.indices.length;k+=3)triangles.add(key(ring.indices,k))
    for(let k=0;k<sorted.length;k+=3)if(!triangles.delete(key(sorted,k)))assert.fail('Lost winding or duplicated triangle')
    assert.equal(triangles.size,0)
    for(const [d,yaw,pitch,aspect] of [[56,-2.18,.1,.46],[83,.62,.44,1.8],[630,.4,1.23,.46]]){
      const v=viewAt([-323,31,46],d,yaw,pitch,aspect,35.231,31.777,932)
      for(const [left,right] of [[-1,1],[-1,-.27],[-.27,1]]){
        const visible=new Uint8Array(sorted.length/3)
        const pass={drawIndexed(count,instances,start){
          assert.ok(start>=0&&start+count<=sorted.length&&count%3===0&&start%3===0)
          assert.equal(instances,1)
          visible.fill(1,start/3,(start+count)/3)
        }}
        const count=drawSurvey(pass,v,{count:sorted.length,partition},heights,left,right)
        const codes=outside(ring.vertices,v,left,right)
        let actual=0
        for(let j=0;j<visible.length;j++){
          if(visible[j]){actual++;continue}
          const k=3*j
          if(!(codes[sorted[k]]&codes[sorted[k+1]]&codes[sorted[k+2]]))assert.fail('Culled a visible triangle')
        }
        assert.equal(actual,count)
        shown+=count;all+=visible.length
      }
    }
  }
  assert.ok(shown>0&&shown<all*.5)
})

function webGPU(t){
  const fake=(key,value)=>{
    const old=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{configurable:true,value})
    t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key])
  }
  fake('GPUTextureUsage',{TEXTURE_BINDING:1,RENDER_ATTACHMENT:2,COPY_DST:4,STORAGE_BINDING:8})
  fake('GPUBufferUsage',{UNIFORM:1,COPY_DST:2})
  fake('GPUShaderStage',{FRAGMENT:1})
  return fake
}

test('the compact sky keeps cloud motion synchronized and only fills cleared reversed depth',t=>{
  webGPU(t)
  const frames=[],stages=[]
  const pass={setPipeline(){},setBindGroup(){},dispatchWorkgroups(){},end(){},draw(n){assert.equal(n,3)}}
  const resource={createView(){},destroy(){},getBindGroupLayout(){}}
  const gpu={
    createTexture:()=>resource,createBuffer:()=>resource,createComputePipeline:()=>resource,
    createRenderPipeline(spec){stages.push(spec);return resource},
    createCommandEncoder:()=>({beginComputePass:()=>pass,finish(){}}),
    createShaderModule(){},createBindGroup(){},createSampler(){},
    queue:{submit(){},writeBuffer(_,offset,data){frames.push(data.slice())}}
  }
  const desktop=createSky(gpu,'bgra8unorm',4)
  const phone=createSky(gpu,'bgra8unorm',1,true)
  for(const sky of [desktop,phone]){
    for(const time of [211.125,211.25,211.125]){
      sky.draw(pass,[1,30,-2],[2,10,5],1.1,.45,time,[0,1,0],1,.22,.014,.32)
    }
    sky.dispose()
  }
  assert.deepEqual(frames.slice(0,3),frames.slice(3))
  assert.deepEqual(frames.slice(0,3).map(frame=>frame[12]),[211.125,211.25,211.125])
  assert.deepEqual(stages.map(p=>p.vertex.constants.compactSky),[0,1])
  assert.deepEqual(stages.map(p=>p.fragment.constants.compactSky),[0,1])
  assert.deepEqual(stages.map(p=>p.depthStencil.depthCompare),['always','equal'])
  assert.ok(stages.every(p=>!p.depthStencil.depthWriteEnabled))
})

test('a decoder ignoring phone resize requests does not leave a full-size map resident',async t=>{
  const fake=webGPU(t)
  const small={width:768,height:384}
  let released=0
  const full={width:3072,height:1536,close(){released++}}
  fake('createImageBitmap',async()=>full)
  fake('OffscreenCanvas',class{
    constructor(width,height){assert.deepEqual([width,height],[small.width,small.height])}
    getContext(){return {drawImage(...args){assert.deepEqual(args,[full,0,0,small.width,small.height])}}}
    transferToImageBitmap(){return small}
  })
  assert.equal(await mapBitmap(new Blob(),small.width,small.height),small)
  assert.equal(released,1)
})

test('mobile keeps a geodetic globe and bounded map textures at every refinement scale',async t=>{
  const files=[],pipelines=[],textures=[],open=new Set()
  const manifest=JSON.parse(readFileSync(new URL('../public/survey/jerusalem/imagery/manifest.json',import.meta.url),'utf8'))
  const fake=webGPU(t)
  fake('fetch',async url=>{
    files.push(url)
    return {ok:true,json:async()=>manifest,blob:async()=>url}
  })
  fake('createImageBitmap',async (_,{resizeWidth:width,resizeHeight:height})=>{
    const image={width,height,close(){open.delete(image)}}
    open.add(image)
    return image
  })
  const pass={setPipeline(){},setBindGroup(){},setViewport(){},draw(){},end(){}}
  const gpu={
    createShaderModule(){},createBindGroup(){},createBindGroupLayout(){},createSampler(){},
    createBuffer(){return {destroy(){}}},
    async createRenderPipelineAsync(spec){
      pipelines.push(spec)
      return {label:spec.label,getBindGroupLayout(){}}
    },
    createTexture(spec){
      const [width,height]=spec.size
      if(spec.mipLevelCount)textures.push(spec)
      return {width,height,createView(){},destroy(){}}
    },
    createCommandEncoder(){return {beginRenderPass:()=>pass,finish(){}}},
    queue:{writeBuffer(){},copyExternalImageToTexture(){},submit(){}}
  }
  const sheets=await imagery(gpu,true)
  const globe=await createGlobe(gpu,'bgra8unorm',1,Promise.resolve(sheets.orbit),true)
  await globe.refine()
  for(const d of [5000,85000,240000,820000])await sheets.refine(d)
  assert.equal(files.length,9)
  assert.ok(!files.some(f=>f.endsWith('.jpg')))
  assert.deepEqual(textures.map(t=>t.size[0]),[768,768,896,1280,2048,2048])
  assert.ok(globe.bytes+sheets.bytes<35*1024*1024)
  assert.equal(open.size,0)
  const pipeline=pipelines.find(p=>p.label==='Earth')
  assert.equal(pipeline.multisample.count,1)
  assert.equal(pipeline.depthStencil.format,'depth32float')
  assert.ok(pipeline.fragment.constants.polarScale>1)
  globe.dispose()
})
