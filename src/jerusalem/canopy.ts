import {MeshBuilder} from '../mesh'
import {Batch} from '../surface'
import {packGrove,startOffsets} from './grove-layout.ts'
import type {Grove} from './planting'
import type {View} from './projection'
import type {Objects} from './renderer'
import {inFrame} from './visibility'

/** Five small, shared models. Trunks and silhouettes persist into the
 * nearer crowns. Detailed branches and irregular secondary clusters are
 * instanced just in the vicinity of the camera. */
function tree(kind:number,near:boolean,mobile=false){
  const m=new MeshBuilder()
  const bark=kind===0?0x796347:kind===2?0x745b43:0x665443
  const h=[2.4,4,5.65,3.1,.72][kind],r=[.26,.21,.26,.23,.13][kind]
  m.cylinder(0,h*.5-.2,0,r*.56,r,h+.48,near?7:4,bark)
  function leaf(x:number,y:number,z:number,a:number,b:number,c:number,color:number,segments=6){
    m.material=6
    m.sphere(x,y,z,a,b,c,color,mobile?(segments>6?6:5):near?segments:5)
    m.material=0
  }
  function clump(n:number,radius:number,y:number,w:number,rise:number,colors:number[],low:number){
    for(let i=0;i<n;i++){
      const rad=radius*(1+.09*Math.sin(i*3.77))
      const theta=i*6.283/n+.2
      const x=rad*Math.cos(theta),z=rad*Math.sin(theta)
      const height=y+.48*Math.sin(i*13.58)
      if(near){
        const u=x*.64,v=z*.64
        m.beam([0,h*.65,0],[u,h*.84,v],r*.73,bark)
        m.beam([u,h*.84,v],[x,height,z],r*.56,bark)
      }
      leaf(x,height,z,w,rise*(.9+.16*Math.cos(i*8)),w*.89,colors[i%colors.length],7)
      if(near){
        leaf(x*1.45,height+.34,z*1.46,w*.66,rise*.75,w*.58,colors[(i+1)%colors.length],6)
        leaf(x*.88+z*.53,height-.29,z*.88-x*.53,w*.66,rise*.62,w*.77,low)
      }
    }
  }
  switch(kind){
    case 0: // Olive
      leaf(0,4.17,.28,1.87,1.43,2.02,0x87965b,8)
      clump(4,1.65,3.46,1.82,1.38,[0x7f9151,0x748747,0x718052,0x829258],0x637747)
      break
    case 1: // Cypress
      leaf(0,5.2,0,1.25,4.3,1.21,0x385337,7)
      leaf(.04,8.1,.06,.91,3.25,.89,0x486339,6)
      if(near)for(let i=0;i<9;i++){
        leaf(.48*Math.sin(i*2.3),2.9+i*.67,.47*Math.cos(i*2.3),.74,1.54,.74,[0x485e34,0x42592f,0x395031][i%3])
      }
      break
    case 2: // Pine
      leaf(0,8.35,0,2.67,1.63,2.42,0x687937,8)
      clump(4,1.95,7.05,2.62,1.69,[0x506731,0x506934,0x5f753b,0x586b31],0x495d32)
      break
    case 3: // Broad, rounded crown
      leaf(0,5.8,0,2.34,2.35,2.4,0x7a9048,8)
      clump(3,1.37,4.6,2.18,2,[0x667f3b,0x75883a,0x7b8f45],0x627637)
      break
    default:
      leaf(.28,.95,.24,1.18,.99,1.11,0x898942)
      leaf(-.46,.89,-.34,.87,.76,.94,0x7e873d)
  }
  return m.build()
}

// The silhouette at a distance needs just a crown and a slender trunk.
// Roots and crown extents match the nearby model, including the tall
// cypress and the low clumps scattered across the eastern slopes.
function distantTree(kind:number){
  const m=new MeshBuilder()
  if(kind!==4){
    const h=[2.4,4,5.65,3.1][kind],r=[.26,.21,.26,.23][kind]
    m.cylinder(0,h*.5-.2,0,r*.56,r,h+.48,3,kind===0?0x796347:kind===2?0x745b43:0x665443,0,0,0,'none')
  }
  m.material=6
  switch(kind){
    case 0:
      m.sphere(.22,3.68,.15,3.45,2.05,3.08,0x7f9151,5)
      m.sphere(-1.58,3.5,-.46,1.92,1.46,1.86,0x718052,4)
      break
    case 1:m.sphere(0,6.1,0,1.31,5.25,1.25,0x416043,5);break
    case 2:
      m.sphere(.4,7.75,0,4.54,2.31,4.22,0x607639,5)
      m.sphere(-1.87,7.04,.31,2.64,1.7,2.62,0x506934,4)
      break
    case 3:m.sphere(0,5.4,0,3.72,2.83,3.46,0x74873e,5);break
    default:m.sphere(0,.94,0,1.48,1,1.34,0x82833e,4)
  }
  return m.build()
}

// Both dates of a comparison can use the same meshes and staging array.
// queue.writeBuffer copies the staging bytes before the next update.
type Library={users:number,models:Batch[],scratch:Float32Array,bytes:number}
const libraries=new WeakMap<GPUDevice,Library>()
function retain(device:GPUDevice){
  let lib=libraries.get(device)
  if(!lib){
    const models=Array.from({length:10},(_,i)=>
      new Batch(device,i<5?distantTree(i):tree(i-5,true,true),'Mobile canopy '+i))
    const bytes=models.reduce((n,m)=>n+m.v.size+m.i.size,0)
    libraries.set(device,lib={users:0,models,scratch:new Float32Array(0),bytes})
  }
  lib.users++
  return lib
}

function mobileCanopy(device:GPUDevice,{items,observed,order}:Grove){
  const {bounds,ranges,poses,choice,bytes}=order??packGrove(items)
  const count=poses.length/5,lib=retain(device)
  // Each species is laid out as far colour, far colour + shadow, near,
  // shadow only. A single contiguous slice then suffices for its shadows.
  const FAR=0,BOTH=1,NEAR=2,CAST=3
  const starts=new Uint32Array(21)
  let gpu:GPUBuffer|undefined,previous:View|undefined
  let visible=0,dirty=true,disposed=false
  function suspend(){
    gpu?.destroy()
    gpu=undefined
    previous=undefined
    visible=0
    dirty=true
    starts.fill(0)
  }
  function update(v:View){
    if(disposed)return
    if(v.d>=8750){if(gpu)suspend();return}
    const [x,y,z]=v.eye,[cx,,cz]=v.target
    // Reuse the placement list once the camera settles. The wind continues
    // in the shader and neither lighting nor time changes tile membership.
    if(previous&&v.aspect===previous.aspect&&v.d===previous.d&&v.pitch===previous.pitch&&v.yaw===previous.yaw&&
      x===previous.eye[0]&&y===previous.eye[1]&&z===previous.eye[2])return
    previous=v
    const range=Math.min(5700,Math.max(1950,2.1*v.d))
    const shade=Math.min(1770,Math.max(110,1.55*v.d))
    for(let i=0;i<choice.length;i++){
      const b=i*4,px=bounds[b],py=bounds[b+1],pz=bounds[b+2],radius=bounds[b+3]
      const flat=(px-x)**2+(pz-z)**2
      let mode=-1
      if(flat<range*range){
        const casts=v.d<4900&&(px-cx)**2+(pz-cz)**2<(shade+radius)**2
        if(inFrame(v,px,py,pz,radius)){
          // Hysteresis stops the whole grove changing detail as the camera
          // settles either side of the boundary.
          const near=choice[i]===NEAR?285:252
          mode=flat+(py-y)**2<near*near?NEAR:casts?BOTH:FAR
        }else if(casts)mode=CAST
      }
      if(choice[i]!==mode){choice[i]=mode;dirty=true}
    }
    if(!dirty)return
    dirty=false
    starts.fill(0)
    for(let i=0;i<choice.length;i++){
      const mode=choice[i]
      if(mode<0)continue
      for(let kind=0;kind<5;kind++){
        const g=i*5+kind
        starts[kind*4+mode+1]+=ranges[g+1]-ranges[g]
      }
    }
    let hidden=0
    for(let k=0;k<5;k++)hidden+=starts[k*4+CAST+1]
    const length=startOffsets(starts)
    visible=length-hidden
    if(!length)return
    if(!gpu||gpu.size<length*32){
      const capacity=Math.min(count,Math.max(128,2**Math.ceil(Math.log2(length))))
      gpu?.destroy()
      gpu=device.createBuffer({size:capacity*32,label:'Mobile tree placement',
        usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})
      if(lib.scratch.length<capacity*8)lib.scratch=new Float32Array(capacity*8)
    }
    const out=lib.scratch
    for(let i=0;i<choice.length;i++){
      const mode=choice[i]
      if(mode<0)continue
      for(let kind=0;kind<5;kind++){
        const g=i*5+kind,j=kind*4+mode+1
        let dst=starts[j]*8
        for(let k=ranges[g]*5,end=ranges[g+1]*5;k<end;k+=5){
          out[dst++]=poses[k];out[dst++]=poses[k+1];out[dst++]=poses[k+2]
          out[dst++]=poses[k+3];out[dst++]=poses[k+4]
          out[dst++]=0;out[dst++]=-1;out[dst++]=0
        }
        starts[j]=dst/8
      }
    }
    device.queue.writeBuffer(gpu,0,out.buffer as ArrayBuffer,0,length*32)
  }
  const draw:Objects=(pass,pipes,shadow)=>{
    if(!gpu||!starts[20])return
    pass.setPipeline(pipes.model)
    pass.setVertexBuffer(1,gpu)
    for(let i=0;i<(shadow?5:10);i++){
      const offset=(i%5)*4
      const first=starts[offset+(shadow?BOTH:i>=5?NEAR:FAR)]
      const n=starts[offset+(shadow?4:i>=5?CAST:NEAR)]-first
      if(!n)continue
      const mesh=lib.models[i]
      mesh.bind(pass)
      pass.setVertexBuffer(2,mesh.v)
      pass.drawIndexed(mesh.count,n,0,0,first)
    }
  }
  function dispose(){
    if(disposed)return
    suspend()
    disposed=true
    if(--lib.users===0){
      lib.models.forEach(m=>m.destroy())
      lib.scratch=new Float32Array(0)
      libraries.delete(device)
    }
  }
  return {update,draw,count,observed,suspend,dispose,get visible(){return visible},
    get bytes(){return disposed?0:bytes+starts.byteLength+(gpu?.size??0)+Math.ceil((lib.bytes+lib.scratch.byteLength)/lib.users)}}
}

type Tile={x:number,z:number,y:number,parts:Float32Array[],choice:number}
export function canopy(device:GPUDevice,grove:Grove,mobile=false){
  if(mobile)return mobileCanopy(device,grove)
  const {items,observed}=grove
  const cells=new Map<number,{x:number,z:number,y:number,parts:number[][]}>()
  const size=165
  for(let i=0;i<items.length;i+=8){
    const x=items[i],z=items[i+2],a=Math.floor(x/size),b=Math.floor(z/size)
    const tile=a+b*256
    let cell=cells.get(tile)
    if(!cell){
      cell={x:(a+.5)*size,z:(b+.5)*size,y:items[i+1],parts:[[],[],[],[],[]]}
      cells.set(tile,cell)
    }
    cell.parts[items[i+7]].push(x,items[i+1],z,items[i+3],items[i+4],0,-1,0)
  }
  const tiles:Tile[]=[...cells.values()].map(t=>({...t,parts:t.parts.map(arr=>new Float32Array(arr)),choice:-1}))
  const count=items.length/8
  const models=Array.from({length:10},(_,i)=>new Batch(device,tree(i%5,i>=5),'Canopy '+i))
  const poses=device.createBuffer({size:Math.max(32,items.byteLength),label:'Tree placement',
    usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})
  const output=new Float32Array(items.length)
  const starts=new Uint32Array(11)
  let changed=true
  function update(v:View){
    const [x,y,z]=v.eye,[cx,,cz]=v.target
    const range=Math.min(5700,Math.max(1950,2.1*v.d))
    const shade=Math.min(1770,Math.max(195,1.6*v.d))
    for(const t of tiles){
      let choice=-1
      const dx=x-t.x,dy=t.y-y,dz=z-t.z
      const flat=dx*dx+dz*dz
      if(v.d<8800&&flat<range*range&&(
        (t.x-cx)**2+(t.z-cz)**2<shade*shade||inFrame(v,t.x,t.y,t.z,170)
      ))choice=flat+dy*dy<355*355?1:0
      if(choice!==t.choice){t.choice=choice;changed=true}
    }
    if(!changed)return
    changed=false
    let k=0
    for(let i=0;i<10;i++){
      starts[i]=k/8
      for(const t of tiles)if(t.choice===(i<5?0:1)){
        const data=t.parts[i%5]
        output.set(data,k);k+=data.length
      }
    }
    starts[10]=k/8
    if(k)device.queue.writeBuffer(poses,0,output.buffer,0,k*4)
  }
  const draw:Objects=(p,pipes)=>{
    if(!starts[10])return
    p.setPipeline(pipes.model)
    p.setVertexBuffer(1,poses)
    for(let i=0;i<models.length;i++){
      const n=starts[i+1]-starts[i]
      if(n){
        const mesh=models[i]
        mesh.bind(p)
        p.setVertexBuffer(2,mesh.v)
        p.drawIndexed(mesh.count,n,0,0,starts[i])
      }
    }
  }
  let bytes=models.reduce((n,m)=>n+m.i.size+m.v.size,poses.size+2*output.byteLength+starts.byteLength)
  return {update,draw,count,observed,get visible(){return starts[10]},get bytes(){return bytes},
    suspend(){},dispose(){if(bytes){for(const m of models)m.destroy();poses.destroy();bytes=0}}}
}
