import type {HouseInstances} from './house-instances.ts'
import type {Objects} from './renderer'

// One shared arrangement of indexed quads, with a different face count for
// each roof family. Entries are flat, pitched, room, step, vault, court,
// ruin and dome in the same order as the worker's compact mode field.
const families=[
  [0,1,2,2,2,3,4,5],
  [0,1,0,0,0,0,4,0]
]
const quads=[5,8,10,13,15,21]
const corners=new Uint16Array(6*21)
for(let i=0;i<21;i++){
  const n=i*4
  corners.set([n,n+1,n+2,n,n+2,n+3],i*6)
}

// writeBuffer copies its data before the call returns. All dates
// can therefore reuse this one staging area, even when comparing two years.
const staging=new WeakMap<GPUDevice,{words:Uint32Array,bytes:Uint8Array}>()
function scratch(device:GPUDevice,size:number){
  let row=staging.get(device)
  if(!row||row.words.length<size){
    const words=new Uint32Array(size)
    row={words,bytes:new Uint8Array(words.buffer)}
    staging.set(device,row)
  }
  return row
}

export function createHouseDraw(device:GPUDevice,{data,offsets}:HouseInstances){
  const instances=device.createBuffer({label:'Dated house poses',size:Math.max(48,data.byteLength),
    usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})
  const index=device.createBuffer({label:'Shared house faces',size:corners.byteLength,
    usage:GPUBufferUsage.INDEX,mappedAtCreation:true})
  new Uint16Array(index.getMappedRange()).set(corners)
  index.unmap()
  const input=new Uint32Array(data.buffer,data.byteOffset,data.length)
  const bytes=new Uint8Array(data.buffer,data.byteOffset,data.byteLength)
  const groups=new Uint32Array(offsets.length-1)
  const distant=new Uint8Array(groups.length)
  const starts=new Uint32Array(2*quads.length+1),cursor=new Uint32Array(starts.length)
  let size=0,last=0,changed=false
  function begin(){size=0;changed=false}
  function add(id:number,shadow:boolean,distanceSquared=0){
    // At ~4 km, small terrace details project to less than a pixel. Leave
    // the silhouette of pitched roofs and the exposed ruin walls intact.
    // Hysteresis prevents a stationary view on a cell boundary from toggling.
    distant[id]=+(distanceSquared>(distant[id]?3800**2:4200**2))
    const code=id*4+2*distant[id]+(shadow?0:1)
    if(groups[size]!==code){groups[size]=code;changed=true}
    size++
  }
  function commit(){
    if(!changed&&size===last)return
    last=size
    // Within each family, casters come first. A single indexed draw for
    // the shorter prefix uses the same stream in the sun pass.
    starts.fill(0)
    for(let j=0;j<size;j++){
      const id=groups[j]>>>2,skip=groups[j]&1
      const family=families[distant[id]]
      for(let i=offsets[id];i<offsets[id+1];i++){
        starts[1+2*family[bytes[i*48+35]]+skip]++
      }
    }
    for(let j=1;j<starts.length;j++)starts[j]+=starts[j-1]
    const count=starts[starts.length-1]
    if(!count)return
    const {words:output,bytes:outBytes}=scratch(device,count*12)
    cursor.set(starts)
    for(let j=0;j<size;j++){
      const id=groups[j]>>>2,skip=groups[j]&1
      const far=distant[id],family=families[far]
      for(let i=offsets[id];i<offsets[id+1];i++){
        const kind=family[bytes[i*48+35]],to=12*cursor[2*kind+skip]++,from=i*12
        for(let k=0;k<12;k++)output[to+k]=input[from+k]
        if(far&&kind===0)outBytes[to*4+35]=0 // flat lid, same wall height and deck tint
      }
    }
    device.queue.writeBuffer(instances,0,output.buffer as ArrayBuffer,0,count*48)
  }
  const draw:Objects=(pass,pipes,shadow)=>{
    if(!last||!pipes.house)return
    pass.setPipeline(pipes.house)
    pass.setIndexBuffer(index,'uint16')
    pass.setVertexBuffer(0,instances)
    for(let i=0;i<quads.length;i++){
      const first=starts[i*2]
      const count=starts[i*2+(shadow?1:2)]-first
      if(count)pass.drawIndexed(quads[i]*6,count,0,0,first)
    }
  }
  function dispose(){instances.destroy();index.destroy()}
  const total=data.byteLength+offsets.byteLength+groups.byteLength+distant.byteLength+index.size+instances.size
  return {begin,add,commit,draw,dispose,bytes:total}
}
