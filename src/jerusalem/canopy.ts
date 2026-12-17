import {MeshBuilder} from '../mesh'
import {Batch} from '../surface'
import type {Grove} from './planting'
import type {View} from './projection'
import type {Objects} from './renderer'
import {inFrame} from './visibility'

/** Five small, shared models. Trunks and silhouettes persist into the
 * nearer crowns. Detailed branches and irregular secondary clusters are
 * instanced just in the vicinity of the camera. */
function tree(kind:number,near:boolean){
  const m=new MeshBuilder()
  const bark=kind===0?0x796347:kind===2?0x745b43:0x665443
  const h=[2.4,4,5.65,3.1,.72][kind],r=[.26,.21,.26,.23,.13][kind]
  m.cylinder(0,h*.5-.2,0,r*.56,r,h+.48,near?7:4,bark)
  function leaf(x:number,y:number,z:number,a:number,b:number,c:number,color:number,segments=6){
    m.material=6
    m.sphere(x,y,z,a,b,c,color,near?segments:5)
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

type Tile={x:number,z:number,y:number,parts:Float32Array[],choice:number}
export function canopy(device:GPUDevice,{items,observed}:Grove){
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
  return {update,draw,count,observed,get visible(){return starts[10]},dispose(){for(const m of models)m.destroy();poses.destroy()}}
}
