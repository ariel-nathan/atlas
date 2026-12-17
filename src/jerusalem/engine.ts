import type {Road} from './types.ts'

export const AGENT_STRIDE = 5
export const ENGINE_SEED = 0x41544c53

/** The array is a live view. Copy it with slice() to keep a snapshot.
 * Resident id i occupies i * 5 through i * 5 + 4, in stable order.
 * x, z (metres), yaw (radians east of south), speed (m/s), activity.
 * Activity codes 0–9 are sleep, home, work, study, shop, social, leisure,
 * eat, errand and volunteer. During walks they describe the destination. */
export interface ResidentEngine {
  /** Shared instance for profile queries after the life module is linked.
   * Call agents() again after any operation that can grow wasm memory. */
  readonly wasm:WebAssembly.Exports
  step(seconds:number):void
  /** Seconds since local midnight on December 1. Signed, loops after 31 days. */
  seek(secondsFromMidnight:number):void
  agents():Float32Array
}

interface AtlasExports extends WebAssembly.Exports {
  memory:WebAssembly.Memory
  atlas_reserve(segments:number):number
  atlas_init(count:number,seed:number):number
  atlas_agents():number
  atlas_seek(seconds:number):void
  atlas_step(seconds:number):void
}

// Whitelist mapped pedestrian links and smaller shared streets. The map
// contract has no bridge level or access attributes. It supplies public ways.
function surface(kind:string,width:number) {
  switch (kind) {
    case 'footway': case 'pedestrian': case 'path': case 'living_street': return 0
    case 'steps': return 1
    case 'residential': case 'service': case 'cycleway': case 'track':
    case 'unclassified': return 2
    case 'tertiary': return width>=4.7 ? 2 : -1
    default: return -1
  }
}

/** Each call creates an independent Rust simulation with no host callbacks. */
export async function createEngine(roads:Road[],count:number):Promise<ResidentEngine> {
  if (!Number.isInteger(count) || count < 0 || count > 32768) throw new RangeError('Invalid resident count')
  let segments=0
  for (const {points,kind,width} of roads) {
    if (surface(kind,width)>=0 && points.length>1) segments+=points.length-1
  }
  const response=await fetch('/engine/atlas.wasm')
  if (!response.ok) throw new Error('Could not load the resident engine ('+response.status+')')
  const {instance}=await WebAssembly.instantiate(await response.arrayBuffer())
  const wasm=instance.exports as AtlasExports
  const ptr=wasm.atlas_reserve(segments)
  if (!ptr) throw new RangeError('Too many street segments')
  const input=new Float32Array(wasm.memory.buffer,ptr,segments*6)
  let cursor=0
  for (const {points,width,kind} of roads) {
    const code=surface(kind,width)
    if (code<0) continue
    for (let j=1;j<points.length;j++) {
      input[cursor++]=points[j-1][0]
      input[cursor++]=points[j-1][1]
      input[cursor++]=points[j][0]
      input[cursor++]=points[j][1]
      input[cursor++]=width
      input[cursor++]=code
    }
  }
  const status=wasm.atlas_init(count,ENGINE_SEED)
  if (status===1) throw new Error('No usable pedestrian segments')
  if (status) throw new RangeError('Street graph or population too large')
  const poses=wasm.atlas_agents()
  let view=new Float32Array(wasm.memory.buffer,poses,count*AGENT_STRIDE)
  return {
    wasm,
    step:wasm.atlas_step,
    seek:wasm.atlas_seek,
    agents() {
      if (view.buffer!==wasm.memory.buffer) view=new Float32Array(wasm.memory.buffer,poses,count*AGENT_STRIDE)
      return view
    },
  }
}
