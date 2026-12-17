// Run with Node from the repository root. Requires rustc and the
// wasm32-unknown-unknown target. No registry access or JS packages needed.
import {spawnSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'

const root=fileURLToPath(new URL('../',import.meta.url))
const flags=['--manifest-path','engine/Cargo.toml','--target-dir','engine/target','--locked','--offline']
function cargo(command,args=[],input) {
  const result=spawnSync('cargo',[command,...flags,...args],{
    cwd:root,windowsHide:true,input,stdio:['pipe','pipe','inherit'],maxBuffer:32*1024*1024,
  })
  if (result.error) throw result.error
  if (result.status!==0) throw new Error('cargo '+command+' failed')
  return result.stdout
}

const target='wasm32-unknown-unknown'
cargo('build',['--target',target,'--release'])
const bytes=readFileSync(new URL('../engine/target/'+target+'/release/atlas.wasm',import.meta.url))
const {instance,module}=await WebAssembly.instantiate(bytes)
if (WebAssembly.Module.imports(module).length) throw new Error('The engine needs unexpected host imports')

// Sample the same network, seed, ids and instants on both targets.
// The fixture includes junctions, steps, irregular angles and dead ends.
const wasm=instance.exports, count=1024, seed=0x41544c53
const times=[0,22543.75,27763.25,35644.125,43324,56321.6,68454.4,86399.999,2176543.25,-33452,172342,23456.25]
const segments=[]
for (let x=-400;x<400;x+=80) for (let z=-400;z<400;z+=80) {
  const y=z+x*0.0625
  segments.push(x,y,x+80,y+5,3,0, x,y,x,y+80,5,(x+400)%240===0?1:2)
}
const input=Buffer.alloc(8+segments.length*4+times.length*8)
input.writeUInt32LE(count)
input.writeUInt32LE(segments.length/6,4)
segments.forEach((v,i)=>input.writeFloatLE(v,8+i*4))
times.forEach((v,i)=>input.writeDoubleLE(v,8+segments.length*4+i*8))
const native=cargo('run',['--example','replay','--release'],input)
const offset=wasm.atlas_reserve(segments.length/6)
new Float32Array(wasm.memory.buffer,offset,segments.length).set(segments)
if (wasm.atlas_init(count,seed)!==0) throw new Error('Engine rejected replay fixture')
const frames=[]
for (const time of times) {
  wasm.atlas_seek(time)
  frames.push(Buffer.from(new Uint8Array(wasm.memory.buffer,wasm.atlas_agents(),count*20)))
}
const replay=Buffer.concat(frames)
if (!replay.equals(native)) {
  const byte=replay.findIndex((v,i)=>v!==native[i])
  throw new Error('Native and wasm replays differ at byte '+byte)
}
console.log('Matched '+times.length*count+' native and wasm poses byte for byte')

if (process.argv.includes('--bench')) {
  for (const n of [8192,32768]) {
    const start=performance.now()
    const ptr=wasm.atlas_reserve(segments.length/6)
    new Float32Array(wasm.memory.buffer,ptr,segments.length).set(segments)
    if (wasm.atlas_init(n,seed)!==0) throw new Error('Engine rejected benchmark fixture')
    const init=performance.now()-start
    wasm.atlas_seek(15.75*3600)
    const poses=new Float32Array(wasm.memory.buffer,wasm.atlas_agents(),n*5)
    let moving=0
    for (let i=3;i<poses.length;i+=5) if (poses[i]>0.01) moving++
    const measure=(samples,run)=>{
      const durations=[]
      for (let i=0;i<samples;i++) {
        const t=performance.now()
        run(i)
        durations.push(performance.now()-t)
      }
      return durations.sort((a,b)=>a-b)[Math.floor(samples*0.95)].toFixed(3)
    }
    for (let i=0;i<30;i++) wasm.atlas_step(1/60)
    const frame=measure(360,()=>wasm.atlas_step(1/60))
    const seek=measure(60,i=>wasm.atlas_seek(i*769843.5))
    console.log(n+' residents, '+moving+' walking, '+init.toFixed(1)+' ms init, p95 '+frame+' ms/step, '+seek+' ms/seek')
  }
}

const dest=new URL('../public/engine/atlas.wasm',import.meta.url)
if (process.argv.includes('--check')) {
  if (!readFileSync(dest).equals(bytes)) throw new Error('Checked-in wasm differs from the local Rust build')
} else {
  mkdirSync(new URL('.',dest),{recursive:true})
  writeFileSync(dest,bytes)
}
console.log(bytes.length+' bytes, sha256 '+createHash('sha256').update(bytes).digest('hex'))
