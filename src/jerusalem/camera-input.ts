import {CameraDrag} from './gestures.ts'
import type {Navigator} from './navigator.ts'

type Point={x:number,y:number}

// Touch Events report both fingers together. Pointer Events may arrive one
// finger at a time, so sample the pair together before the next render.
export function bindCameraInput(canvas:HTMLCanvasElement,camera:Navigator){
  const points=new Map<number,Point>()
  let native=false,drag:CameraDrag|undefined,frame=0
  let tap:((x:number,y:number)=>void)|undefined
  let turn=false
  function rebase(){
    const [a,b]=points.values()
    drag=a&&points.size<=2?new CameraDrag(camera,camera.touching,turn,a,b):undefined
  }
  function flush(){
    if(frame)cancelAnimationFrame(frame)
    frame=0
    const [a,b]=points.values()
    if(drag&&a)drag.move(a,b)
  }
  function reset(){
    if(frame)cancelAnimationFrame(frame)
    frame=0
    points.clear()
    drag=undefined
    tap=undefined
    native=false
    camera.touching=false
  }
  function begin(id:number,x:number,y:number,isTouch:boolean,rotate:boolean,pick?:typeof tap){
    if(points.size)flush()
    else {turn=rotate;camera.touching=isTouch}
    tap=points.size?undefined:pick
    points.set(id,{x,y})
    rebase()
  }
  function update(id:number,x:number,y:number){
    const point=points.get(id)
    if(!point)return false
    point.x=x;point.y=y
    return true
  }
  function schedule(){
    if(points.size===1)flush()
    else if(!frame)frame=requestAnimationFrame(flush)
  }
  function finish(id:number,cancel=false){
    const point=points.get(id)
    if(!point)return
    if(!cancel)flush()
    const pick=!cancel&&!drag?.moved?tap:undefined
    tap=undefined
    points.delete(id)
    if(points.size)rebase()
    else reset()
    pick?.(point.x,point.y)
  }
  const pick=(x:number,y:number)=>camera.onPick(x,y)
  canvas.addEventListener('pointerdown',e=>{
    if(native)return
    const finger=e.pointerType==='touch'
    if(e.isPrimary&&points.size)reset()
    if(!finger){
      try{canvas.setPointerCapture(e.pointerId)}catch{/* Window listeners still receive the drag. */}
    }
    const rotate=e.button===2||e.button===1||e.shiftKey||camera.orbitDrag
    begin(e.pointerId,e.clientX,e.clientY,finger,rotate,e.button===0&&!e.shiftKey?pick:undefined)
  })
  window.addEventListener('pointermove',e=>{
    if(native||!update(e.pointerId,e.clientX,e.clientY))return
    if(e.pointerType==='mouse'&&!e.buttons)reset()
    else schedule()
  },true)
  window.addEventListener('pointerup',e=>{
    if(!native&&update(e.pointerId,e.clientX,e.clientY))finish(e.pointerId)
  },true)
  window.addEventListener('pointercancel',e=>{
    if(!native)finish(e.pointerId,true)
  },true)

  // Start a map drag on the globe pin or a place label too. A stationary
  // tap keeps the button's action. Other controls keep their own gestures.
  const surface=canvas.parentElement??canvas
  function marker(target:EventTarget|null){
    return target instanceof Element?target.closest<HTMLButtonElement>('.j-earth-pin,.j-names button'):null
  }
  function touches(e:TouchEvent){
    if(e.target!==canvas&&!marker(e.target))return
    if(e.cancelable)e.preventDefault()
    if(e.type==='touchstart'){
      // Take over from the matching pointerdown. Never run both streams.
      if(!native||e.touches.length===1)reset()
      native=true
    }
    if(!native)return
    if(e.type==='touchcancel'){reset();return}
    // A single touchend can carry the final positions of both fingers.
    // Apply them together before rebasing on the remaining contact.
    const changed=e.changedTouches
    for(let i=0;i<changed.length;i++){
      const t=changed[i]
      if(e.type==='touchstart'){
        const button=marker(t.target)
        begin(t.identifier,t.clientX,t.clientY,true,camera.orbitDrag,button?()=>button.click():pick)
      }else update(t.identifier,t.clientX,t.clientY)
    }
    if(e.type==='touchmove')schedule()
    if(e.type==='touchend'){
      for(let i=0;i<changed.length;i++)finish(changed[i].identifier)
      if(!e.touches.length)reset()
    }
  }
  for(const name of ['touchstart','touchmove','touchend','touchcancel'] as const)
    surface.addEventListener(name,touches,{passive:false})
  window.addEventListener('blur',reset)
  window.addEventListener('pagehide',reset)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()})
}
