import type {Grove} from './planting.ts'

// Counts start at index one. Filling a group through its cursor then leaves
// adjacent boundaries for the next operation, without a second offset array.
export function startOffsets(counts:Uint32Array){
  let total=0
  for(let i=1;i<counts.length;i++){
    const n=counts[i]
    counts[i]=total
    total+=n
  }
  return total
}

// Group poses by tile and species with a linear counting sort. Only
// XYZ, yaw and scale vary between instances. Expanding the padded GPU stride
// is deferred until a tile enters the camera or the sun's shadow footprint.
export function packGrove(items:Float32Array){
  const count=items.length/8
  const group=new Uint32Array(count)
  const tiles=new Map<number,number>()
  const size=128
  for(let i=0;i<count;i++){
    const key=Math.floor(items[i*8]/size)+Math.floor(items[i*8+2]/size)*65536
    let cell=tiles.get(key)
    if(cell===undefined)tiles.set(key,cell=tiles.size)
    group[i]=cell*5+items[i*8+7]
  }
  const bounds=new Float32Array(tiles.size*4)
  const ranges=new Uint32Array(tiles.size*5+1)
  const poses=new Float32Array(count*5)
  const choice=new Int8Array(tiles.size).fill(-1)
  for(const [key,cell] of tiles){
    const z=Math.round(key/65536),i=4*cell
    bounds[i]=(key-z*65536+.5)*size
    bounds[i+1]=Infinity
    bounds[i+2]=(z+.5)*size
    bounds[i+3]=-Infinity
  }
  for(const id of group)ranges[id+1]++
  startOffsets(ranges)
  for(let i=0;i<count;i++){
    const id=group[i],dst=5*ranges[id+1]++,at=i*8,b=4*Math.floor(id/5)
    for(let j=0;j<5;j++)poses[dst+j]=items[at+j]
    bounds[b+1]=Math.min(bounds[b+1],items[at+1])
    bounds[b+3]=Math.max(bounds[b+3],items[at+1]+18)
  }
  for(let i=0;i<bounds.length;i+=4){
    const mid=(bounds[i+1]+bounds[i+3])*.5
    bounds[i+3]=Math.hypot(size*Math.SQRT1_2+8,bounds[i+3]-mid)
    bounds[i+1]=mid
  }
  const bytes=poses.byteLength+bounds.byteLength+ranges.byteLength+choice.byteLength
  return {bounds,ranges,poses,choice,bytes}
}

export type GroveOrder=ReturnType<typeof packGrove>

// Run in the producer's worker. Replace the raw pose list with a smaller
// ordered one for transfer. No per-date tree sort in a render callback.
export function treeBuffers(grove:Grove,mobile:boolean){
  if(!mobile)return [grove.items.buffer]
  const order=grove.order=packGrove(grove.items)
  grove.items=new Float32Array(0)
  return [order.bounds.buffer,order.ranges.buffer,order.poses.buffer,order.choice.buffer]
}
