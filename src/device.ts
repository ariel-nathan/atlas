export async function connect(){
  if(!navigator.gpu) throw Error('WebGPU is unavailable. Open the localhost link in a WebGPU-enabled browser with graphics acceleration enabled.')
  const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'}) ?? await navigator.gpu.requestAdapter()
  if(!adapter) throw Error('No WebGPU adapter was found. Check your graphics driver and browser hardware acceleration.')
  const device=await adapter.requestDevice()
  const format=navigator.gpu.getPreferredCanvasFormat()
  const canvas=document.createElement('canvas')
  canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;touch-action:none;display:block'
  canvas.id='world'
  document.getElementById('app')!.prepend(canvas)
  const context=canvas.getContext('webgpu')!
  context.configure({device,format,alphaMode:'opaque'})
  function resize(scale=Math.min(devicePixelRatio,1.5)){
    const limit=device.limits.maxTextureDimension2D
    const w=Math.min(limit,Math.max(1,Math.round(innerWidth*scale))),h=Math.min(limit,Math.max(1,Math.round(innerHeight*scale)))
    if(canvas.width===w && canvas.height===h)return false
    canvas.width=w;canvas.height=h;return true
  }
  resize()
  const errors:string[]=[]
  device.addEventListener('uncapturederror',e=>{errors.push(e.error.message);if(errors.length<=5)console.error(e.error.message)})
  device.lost.then(info=>{if(info.reason!=='destroyed')fail(new Error('Graphics device lost. '+info.message))})
  return {device,format,canvas,context,resize,errors,adapter}
}
export type Engine=Awaited<ReturnType<typeof connect>>
export function fail(error:unknown){
  console.error(error)
  document.getElementById('boot')?.remove()
  const box=document.createElement('div')
  box.style.cssText='position:fixed;inset:0;z-index:999;background:#08121c;display:grid;place-content:center;text-align:center;padding:4em;line-height:1.65'
  box.innerHTML='<div style="color:#efd194;letter-spacing:5px">ATLAS</div><h2>Unable to start the simulation</h2><p style="max-width:480px"></p><button style="padding:12px;cursor:pointer" onclick="location.reload()">Try again</button>'
  box.querySelector('p')!.textContent=String(error)
  document.body.append(box)
}