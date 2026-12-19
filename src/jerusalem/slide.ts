// Mobile browsers can send both event streams for one finger. Hand the
// gesture to its native touch as soon as it arrives. Touch events stay on
// their original target even when the finger slides outside the control.
export function bindSlide(elements:HTMLElement[],start:(x:number,touch:boolean)=>void,
  move:(x:number)=>void,end:(x:number)=>void){
  let pointer:number|undefined,touch:number|undefined,latest=0
  function finish(){
    if(pointer===undefined&&touch===undefined)return
    pointer=touch=undefined
    end(latest)
  }
  for(const el of elements){
    el.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||touch!==undefined)return
      if(pointer!==undefined)finish()
      pointer=e.pointerId
      latest=e.clientX
      if(e.pointerType!=='touch'){
        // Window listeners also cover browsers that reject capture.
        try{el.setPointerCapture(pointer)}catch{/* best effort */}
      }
      start(latest,e.pointerType==='touch')
    })
    el.addEventListener('touchstart',e=>{
      if(e.touches.length!==1)return
      if(e.cancelable)e.preventDefault()
      const t=e.changedTouches[0]
      const started=pointer!==undefined
      pointer=undefined
      touch=t.identifier
      latest=t.clientX
      if(!started)start(latest,true)
    },{passive:false})
    el.addEventListener('touchmove',e=>{
      if(touch===undefined)return
      for(let i=0;i<e.changedTouches.length;i++){
        const t=e.changedTouches[i]
        if(t.identifier!==touch)continue
        if(e.cancelable)e.preventDefault()
        latest=t.clientX
        move(latest)
      }
    },{passive:false})
    el.addEventListener('touchend',e=>{
      for(let i=0;i<e.changedTouches.length;i++){
        const t=e.changedTouches[i]
        if(t.identifier!==touch)continue
        latest=t.clientX
        finish()
      }
    })
    el.addEventListener('touchcancel',e=>{
      for(let i=0;i<e.touches.length;i++)if(e.touches[i].identifier===touch)return
      finish()
    })
  }
  window.addEventListener('pointermove',e=>{
    if(e.pointerId!==pointer)return
    latest=e.clientX
    move(latest)
  },true)
  window.addEventListener('pointerup',e=>{
    if(e.pointerId!==pointer)return
    latest=e.clientX
    finish()
  },true)
  window.addEventListener('pointercancel',e=>{if(e.pointerId===pointer)finish()},true)
  window.addEventListener('blur',finish)
  window.addEventListener('pagehide',finish)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()})
}
