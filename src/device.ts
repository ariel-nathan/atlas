import {CompatibilityError,GraphicsError,fail} from './launch'
export {fail}

export async function connect(mobile=false,initialScale=Math.min(devicePixelRatio,1.5)){
  if(!isSecureContext) throw new CompatibilityError('Open Atlas over HTTPS or on localhost to enable graphics access.')
  if(!navigator.gpu) throw new CompatibilityError('Open this page in an up-to-date browser with WebGPU and graphics acceleration enabled. If you’re in another app, try opening the link in your browser.')
  const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'}) ?? await navigator.gpu.requestAdapter()
  if(!adapter) throw new CompatibilityError('Your browser couldn’t connect to a graphics adapter. Enable hardware acceleration, check your graphics driver and restart the browser.')
  const device=await adapter.requestDevice()
  const format=navigator.gpu.getPreferredCanvasFormat()
  const canvas=document.createElement('canvas')
  canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;touch-action:none;display:block'
  canvas.id='world'
  document.getElementById('app')!.prepend(canvas)
  const context=canvas.getContext('webgpu')!
  context.configure({device,format,alphaMode:'opaque'})
  function resize(scale=mobile?initialScale:Math.min(devicePixelRatio,1.5)){
    const limit=device.limits.maxTextureDimension2D
    const w=Math.min(limit,Math.max(1,Math.round(innerWidth*scale))),h=Math.min(limit,Math.max(1,Math.round(innerHeight*scale)))
    if(canvas.width===w && canvas.height===h)return false
    canvas.width=w;canvas.height=h;return true
  }
  resize()
  const errors:string[]=[]
  device.addEventListener('uncapturederror',e=>{
    if(errors.length<5)console.error(e.error.message)
    if(errors.length<50)errors.push(e.error.message)
  })
  device.lost.then(info=>{if(info.reason!=='destroyed')fail(new GraphicsError('The graphics device stopped responding. Try again to reopen this view.'))})
  return {device,format,canvas,context,resize,errors,adapter,mobile}
}
export type Engine=Awaited<ReturnType<typeof connect>>
