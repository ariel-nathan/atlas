import {clamp} from '../math.ts'

type Point={x:number,y:number}
type Camera={
  pan:(dx:number,dy:number,touch:boolean)=>void
  rotate:(yaw:number,pitch:number)=>void
  zoom:(factor:number)=>void
}
function sample(a:Point,b?:Point){
  if(!b)return {x:a.x,y:a.y,span:0,angle:0}
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.hypot(b.x-a.x,b.y-a.y),angle:Math.atan2(b.y-a.y,b.x-a.x)}
}

// Each change in contact count starts a fresh baseline. For two fingers,
// shared motion turns the camera while relative motion zooms or twists.
// Lock the initial intent so an uneven pinch never drags the horizon.
export class CameraDrag {
  private previous:ReturnType<typeof sample>
  private mode?:'pan'|'turn'|'pinch'
  private zooming=false
  private twisting=false
  private camera:Camera
  private turn:boolean
  private touch:boolean
  constructor(camera:Camera,touch:boolean,turn:boolean,a:Point,b?:Point){
    this.camera=camera;this.touch=touch;this.turn=turn
    this.previous=sample(a,b)
  }
  get moved(){return this.mode!==undefined}
  move(a:Point,b?:Point){
    const p=this.previous,q=sample(a,b)
    const dx=q.x-p.x,dy=q.y-p.y
    const distance=Math.hypot(dx,dy)
    const angle=b?Math.atan2(Math.sin(q.angle-p.angle),Math.cos(q.angle-p.angle)):0
    if(!this.mode){
      const relative=b?Math.hypot(q.span-p.span,angle*Math.min(p.span,q.span)):0
      if(Math.max(distance,relative*.5)<(this.touch?6:4))return
      if(b)this.mode=distance>relative*.65?'turn':'pinch'
      else this.mode=this.turn?'turn':'pan'
    }
    if(this.mode==='pinch'){
      // A near-crossing pair has no stable bearing. Rebase it without
      // flipping the globe or applying a large, spurious zoom.
      if(Math.min(p.span,q.span)<24||Math.abs(angle)>Math.PI/2){
        this.previous=q
        return
      }
      if(this.zooming||Math.abs(q.span-p.span)>4){
        this.zooming=true
        if(p.span!==q.span)this.camera.zoom(clamp(p.span/q.span,.25,4))
        p.span=q.span
      }
      if(this.twisting||Math.abs(angle)>.055){
        this.twisting=true
        if(angle)this.camera.rotate(angle,0)
        p.angle=q.angle
      }
      return
    }
    this.previous=q
    if(!dx&&!dy)return
    if(this.mode==='turn')this.camera.rotate(-dx*(this.touch ? .007 : .006),dy*(this.touch ? .0055 : .0045))
    else this.camera.pan(-dx,-dy,this.touch)
  }
}
