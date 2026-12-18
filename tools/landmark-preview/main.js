import mark from '../../public/atlas.svg?url'
import {connect} from '../../src/device.ts'
import {VERTEX_STRIDE} from '../../src/mesh.ts'
import {clamp,mm,look,perspective,rad} from '../../src/math.ts'
import {prepare,fit,fov,poseFrom,encode} from './model.ts'
import code from './preview.wgsl?raw'
import landmark from '@landmark'

const get=id=>document.getElementById(id)
async function start(){
  document.querySelector('img').src=document.querySelector('link[rel=icon]').href=mark
  if(matchMedia('(pointer:coarse)').matches)get('tips').textContent='Drag to orbit · Two fingers to pan and zoom'
  const scene=prepare(landmark)
  const {year,name,lon,lat}=landmark
  document.title=name+' · Atlas preview'
  get('name').textContent=name
  get('point').textContent=Math.abs(year)+(year<0?' BCE':' CE')+' · '+lon.toFixed(5)+', '+lat.toFixed(5)
  get('bounds').textContent=scene.size.map(x=>+x.toFixed(3)).join(' × ')+' m'
  get('triangles').textContent=(scene.count/3).toLocaleString('en')+' triangles'
  const {device,canvas,format,context,resize}=await connect()
  const module=device.createShaderModule({code})
  const pipeline=await device.createRenderPipelineAsync({
    layout:'auto',vertex:{module,entryPoint:'vertex',buffers:[{arrayStride:VERTEX_STRIDE*4,
      attributes:[0,12,24,36].map((offset,shaderLocation)=>({shaderLocation,offset,format:offset===36?'float32':'float32x3'}))}]},
    fragment:{module,entryPoint:'pixel',targets:[{format}]},multisample:{count:4},
    depthStencil:{format:'depth32float',depthCompare:'greater',depthWriteEnabled:true}
  })
  function upload(data,usage){
    const buffer=device.createBuffer({size:data.byteLength,usage:usage|GPUBufferUsage.COPY_DST})
    device.queue.writeBuffer(buffer,0,data)
    return buffer
  }
  const vertices=upload(scene.vertices,GPUBufferUsage.VERTEX),indices=upload(scene.indices,GPUBufferUsage.INDEX)
  const values=new Float32Array(20),uniform=upload(values,GPUBufferUsage.UNIFORM)
  const camera=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:uniform}}]})
  const initial=()=>fit(scene.center,scene.radius,innerWidth/innerHeight)
  let pose,colour,depth,showGrid,framed
  function restore(){
    pose=poseFrom(location.hash);framed=!pose;pose??=initial()
    showGrid=new URLSearchParams(location.hash.slice(1)).get('grid')!=='0'
    get('grid').setAttribute('aria-pressed',String(showGrid))
    draw()
  }
  function draw(){
    resize()
    const {width,height}=canvas
    if(colour?.width!==width||colour.height!==height){
      colour?.destroy();depth?.destroy()
      const target=format=>device.createTexture({size:[width,height],format,sampleCount:4,usage:GPUTextureUsage.RENDER_ATTACHMENT})
      colour=target(format);depth=target('depth32float')
    }
    const [x,y,z,distance,yaw,pitch]=pose,a=yaw*rad,p=pitch*rad,r=distance*Math.cos(p)
    const eye=[x+r*Math.sin(a),y+distance*Math.sin(p),z+r*Math.cos(a)]
    values.set(mm(perspective(fov,width/height,4e6,.005),look(eye,[x,y,z])))
    values.set(pose.slice(0,4),16)
    device.queue.writeBuffer(uniform,0,values)
    const cmd=device.createCommandEncoder()
    const pass=cmd.beginRenderPass({
      colorAttachments:[{view:colour.createView(),resolveTarget:context.getCurrentTexture().createView(),
        clearValue:[.046,.086,.108,1],loadOp:'clear',storeOp:'discard'}],
      depthStencilAttachment:{view:depth.createView(),depthClearValue:0,depthLoadOp:'clear',depthStoreOp:'discard'}
    })
    pass.setPipeline(pipeline);pass.setBindGroup(0,camera)
    pass.setVertexBuffer(0,vertices);pass.setIndexBuffer(indices,'uint32')
    pass.drawIndexed(showGrid?scene.indices.length:scene.count)
    pass.end();device.queue.submit([cmd.finish()])
    get('pose').textContent=distance.toFixed(2)+' m · Azimuth '+yaw.toFixed(1)+'° · Elevation '+pitch.toFixed(1)+'°'
  }
  let timer
  function sync(){history.replaceState(null,'',encode(pose,showGrid))}
  function change(){draw();clearTimeout(timer);timer=setTimeout(sync,150)}
  const points=new Map()
  canvas.oncontextmenu=e=>e.preventDefault()
  canvas.onpointerdown=e=>{points.set(e.pointerId,e);canvas.setPointerCapture(e.pointerId)}
  canvas.onlostpointercapture=e=>points.delete(e.pointerId)
  canvas.onpointermove=e=>{
    const last=points.get(e.pointerId)
    if(!last)return
    const second=[...points.values()].find(p=>p!==last)
    points.set(e.pointerId,e)
    framed=false
    let u=e.clientX-last.clientX,v=e.clientY-last.clientY
    if(second){
      const span=p=>Math.max(1,Math.hypot(p.clientX-second.clientX,p.clientY-second.clientY))
      pose[3]=clamp(pose[3]*span(last)/span(e),.05,1e6)
      u/=2;v/=2
    }
    if(second||e.shiftKey||e.buttons===2){
      const a=pose[4]*rad,p=pose[5]*rad,scale=2*pose[3]*Math.tan(fov/2)/innerHeight
      pose[0]-=scale*(u*Math.cos(a)+v*Math.sin(a)*Math.sin(p))
      pose[1]+=scale*v*Math.cos(p)
      pose[2]+=scale*(u*Math.sin(a)-v*Math.cos(a)*Math.sin(p))
    }else{
      pose[4]=(pose[4]-u*.3)%360
      pose[5]=clamp(pose[5]+v*.3,-89,89)
    }
    change()
  }
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();framed=false
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
    pose[3]=clamp(pose[3]*Math.exp(clamp(delta*.0015,-1,1)),.05,1e6)
    change()
  },{passive:false})
  get('grid').onclick=()=>{showGrid=!showGrid;get('grid').setAttribute('aria-pressed',String(showGrid));change()}
  get('fit').onclick=()=>{framed=true;pose=initial();change()}
  get('copy').onclick=async()=>{
    sync()
    try{await navigator.clipboard.writeText(location.href);get('copy').textContent='Copied'}
    catch{get('copy').textContent='Copy URL above'}
    setTimeout(()=>get('copy').textContent='Copy view',1800)
  }
  addEventListener('hashchange',restore)
  addEventListener('resize',()=>{if(framed)pose=initial();draw()})
  restore()
}

start().catch(error=>{
  get('fatal').hidden=false
  get('fatal').textContent=error.message
  console.error(error)
})
