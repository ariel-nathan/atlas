import type {Game} from '../game'
import {ORBIT} from '../earth/geodesy'
import {mix,smooth} from '../math'

// This is a camera move through the ordinary scene. The farmer follows the
// same route as in a manual visit, and the live clock runs throughout it.
export function descent(game:Game){
  const cam=game.camera
  const overview=cam.goal
  cam.distance=cam.goal=ORBIT
  const events=new AbortController()
  const cancel=()=>{
    cam.stopTravel()
    if(street)game.clearSelection()
    events.abort()
  }
  for(const event of ['keydown','pointerdown','wheel']){
    window.addEventListener(event,cancel,{signal:events.signal,capture:true,passive:true})
  }
  let elapsed=0,street=false
  const finish=10.25,approach=2.65
  return (dt:number)=>{
    if(events.signal.aborted)return false
    if(document.hidden)return true
    elapsed+=dt
    if(elapsed<finish){
      // Interpolate logarithmic range. End softly enough to let the new
      // viewer recognize the Loire, the town and the two courts.
      const u=smooth(1.35,8.92,elapsed)
      cam.distance=cam.goal=Math.exp(mix(Math.log(ORBIT),Math.log(overview),u))
    }else if(!street){
      street=true
      game.track(151,approach)
    }else if(elapsed>=finish+approach){
      if(game.person)game.ui.open('person')
      events.abort()
      return false
    }
    return true
  }
}
