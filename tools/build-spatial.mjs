// Node 26. Build from source and replay one scene through both targets before
// replacing the browser asset. Only the Rust standard library is needed.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createSpatial,encodeSpatial} from '../src/jerusalem/spatial.ts'

const root=new URL('../',import.meta.url)
const target=new URL('engine/target/',root)
const land=['dense','residential','suburb','village','ruin']
const cargo=(args,input)=>{
  const result=spawnSync('cargo',args,{cwd:fileURLToPath(root),input,stdio:['pipe','pipe','inherit']})
  if(result.error) throw result.error
  if(result.status!==0) throw new Error('Spatial engine build or replay failed')
  return result.stdout
}
const common=['--manifest-path','engine/Cargo.toml','--locked','--release','--target-dir',fileURLToPath(target)]
cargo(['build',...common,'--lib','--target','wasm32-unknown-unknown'])
const wasm=readFileSync(new URL('wasm32-unknown-unknown/release/geography.wasm',target))
assert.deepEqual(WebAssembly.Module.imports(new WebAssembly.Module(wasm)),[])

// Artificial measurements near the tangent origin, with no historical claims.
const scene={
  zones:land.map((use,i)=>{
    const x=180*i-450
    return {use,points:[[x,-92],[x+152,-76],[x+170,93],[x+13,82]],density:.81}
  }),
  routes:[{kind:'street',width:5.3,points:[[-460,-31],[37,0],[432,59]]}],
  buildings:[{points:[[-17,24],[1,24],[2,53],[-22,40]]}],
  landmarks:[{lon:35.231,lat:31.777,clear:22}]
}
const input=encodeSpatial(scene)
const native=cargo(['run',...common,'--','--replay'],Buffer.from(input.buffer))
const houses=(await createSpatial(wasm)).plan(scene)
assert.ok(houses.length>100)
const packed=new Float64Array(houses.flatMap(h=>[h.x,h.z,h.yaw,h.w,h.d,h.floors,h.seed,land.indexOf(h.use)+1]))
assert.ok(native.equals(Buffer.from(packed.buffer)),'Native and WebAssembly replay differ')
mkdirSync(new URL('public/engine/',root),{recursive:true})
writeFileSync(new URL('public/engine/geography.wasm',root),wasm)
console.log(`Built geography.wasm (${wasm.length} bytes, no imports), ${houses.length} matching native footprints`)
