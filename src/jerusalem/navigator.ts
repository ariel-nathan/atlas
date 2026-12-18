import {clamp,mix,rad,smooth} from '../math.ts'
import type {Ground} from './types.ts'
import {ORIGIN} from './types.ts'
import {EARTH,viewAt} from './projection.ts'
import type {View} from './projection.ts'

export type Stop={x:number,z:number,range:number,yaw?:number,pitch?:number,lift?:number,fixedEye?:boolean}
type Pose={x:number,z:number,range:number,yaw:number,pitch:number,lift:number}
const home:Pose={x:30,z:-20,range:1530,yaw:-.44,pitch:.83,lift:7}
const earth:Pose={x:0,z:0,range:EARTH,yaw:0,pitch:1.565,lift:0}
const turn=(from:number,to:number)=>Math.atan2(Math.sin(to-from),Math.cos(to-from))
const easing=(x:number)=>x*x*(3-2*x)
const interest=(s:Stop):Pose=>({x:s.x,z:s.z,range:s.range,yaw:s.yaw??-.63,pitch:s.pitch??.56,lift:s.lift??Math.min(11,s.range*.082)})
const blend=(a:Pose,b:Pose,t:number)=>({
  x:mix(a.x,b.x,t),z:mix(a.z,b.z,t),
  range:Math.exp(mix(Math.log(a.range),Math.log(b.range),t)),
  yaw:a.yaw+turn(a.yaw,b.yaw)*t,pitch:mix(a.pitch,b.pitch,t),lift:mix(a.lift,b.lift,t)
})
export class Navigator {
  current:Pose={...earth}
  goal:Pose={...earth}
  lat=ORIGIN.lat as number
  lon=ORIGIN.lon as number
  flat:Ground=()=>0
  view:View
  minRange=2.4
  flight?:{from:Pose,to:Pose,elapsed:number,duration:number,arch:number}
  touring=false
  onManual=()=>{}
  onPick=(x:number,z:number)=>{}
  onTourEnd=()=>{}
  private keys=new Set<string>()
  private points=new Map<number,{x:number,y:number}>()
  private down?:{x:number,y:number}
  private twist=false
  private start:Pose={...earth}
  constructor(readonly canvas:HTMLCanvasElement){
    this.view=viewAt([0,0,0],EARTH,0,1.565,canvas.width/canvas.height,this.lon,this.lat,innerHeight)
    canvas.oncontextmenu=e=>e.preventDefault()
    canvas.addEventListener('wheel',e=>{
      e.preventDefault()
      const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
      this.zoom(Math.exp(clamp(delta*(e.ctrlKey?.008:.0028),-.88,.88)))
    },{passive:false})
    canvas.addEventListener('pointerdown',e=>{
      canvas.setPointerCapture(e.pointerId)
      this.points.set(e.pointerId,{x:e.clientX,y:e.clientY})
      this.down=this.points.size===1?{x:e.clientX,y:e.clientY}:undefined
      this.twist=e.button===2||e.button===1||e.shiftKey
    })
    canvas.addEventListener('pointermove',e=>{
      const p=this.points.get(e.pointerId)
      if(!p)return
      const x=e.clientX,y=e.clientY
      if(this.down&&Math.hypot(x-this.down.x,y-this.down.y)<4)return
      this.down=undefined
      if(this.points.size>1){
        const q=[...this.points.values()].find(t=>p!==t)!
        this.zoom(clamp(Math.hypot(q.x-p.x,q.y-p.y)/Math.max(1,Math.hypot(q.x-x,q.y-y)),.66,1.5))
      }else if(this.twist)this.rotate((p.x-x)*.006,(y-p.y)*.0045)
      else this.pan(p.x-x,p.y-y)
      p.x=x;p.y=y
    })
    canvas.addEventListener('pointerup',e=>{
      this.points.delete(e.pointerId)
      if(this.down&&!this.twist&&e.button===0)this.onPick(e.clientX,e.clientY)
      this.down=undefined
    })
    canvas.addEventListener('lostpointercapture',e=>{this.points.delete(e.pointerId)})
    addEventListener('keydown',e=>{
      if(e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented||e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement||e.target instanceof HTMLTextAreaElement||e.target instanceof HTMLElement&&e.target.getAttribute('role')==='slider')return
      if(['w','a','s','d','q','e','arrowleft','arrowright','arrowup','arrowdown'].includes(e.key.toLowerCase())){
        e.preventDefault()
        this.keys.add(e.key.toLowerCase())
      }
    })
    addEventListener('keyup',e=>this.keys.delete(e.key.toLowerCase()))
    addEventListener('blur',()=>this.keys.clear())
  }
  abort(){
    if(this.flight)this.goal={...this.current}
    this.flight=undefined
    this.touring=false
  }
  private manual(){this.abort();this.onManual()}
  zoom(by:number){
    this.abort()
    const g=this.goal
    const before=g.range
    g.range=clamp(before*by,this.minRange,28e6)
    const tilt=(d:number)=>.22+.42*smooth(4,170,d)+.34*smooth(200,3000,d)+.585*smooth(3400,16500,d)
    g.pitch=clamp(g.pitch+tilt(g.range)-tilt(before),.045,1.565)
    g.lift=clamp(g.lift,0,Math.max(1.25,g.range*.34))
    if(g.range<10)g.lift=1.28
  }
  rotate(yaw:number,pitch:number){
    this.abort()
    this.goal.yaw+=yaw
    this.goal.pitch=clamp(this.goal.pitch+pitch,.045,1.565)
  }
  pan(px:number,py:number){
    this.manual()
    const g=this.goal
    const scale=2*Math.tan(this.view.fov/2)*this.current.range/innerHeight
    const dx=scale*(px*Math.cos(g.yaw)+py*Math.sin(g.yaw))
    const dz=scale*(-px*Math.sin(g.yaw)+py*Math.cos(g.yaw))
    if(this.current.range>52000){
      this.lon=((this.lon+dx/111320/Math.max(.19,Math.cos(this.lat*rad))+540)%360)-180
      this.lat=clamp(this.lat-dz/110970,-85,85)
    }else{
      g.x=clamp(g.x+dx,-7800,7800);g.z=clamp(g.z+dz,-7800,7800)
    }
  }
  jump(stop:Stop){
    this.abort()
    this.current=interest(stop);this.goal={...this.current}
    this.lat=ORIGIN.lat;this.lon=ORIGIN.lon
  }
  home(){this.fly(home)}
  orbit(){this.fly(earth)}
  fly(stop:Stop,duration?:number,tour=false){
    const a={...this.current}, b=interest(stop)
    const gap=Math.hypot(a.x-b.x,a.z-b.z)
    const factor=Math.abs(Math.log(b.range/a.range))
    this.goal={...b}
    this.flight={from:a,to:b,elapsed:0,duration:duration??clamp(1.35+factor*.45+gap*.00025,1,8),arch:Math.max(0,gap*.45-Math.sqrt(b.range*a.range))}
    this.touring=tour
  }
  tour(stop:Stop,duration=23){
    this.jump(earth)
    this.fly(stop,duration,true)
  }
  follow(x:number,z:number,range?:number){
    this.abort()
    this.goal.x=x;this.goal.z=z;this.goal.lift=1.18
    if(range!==undefined){this.goal.range=range;this.goal.pitch=.32}
  }
  tick(dt:number){
    const key=(a:string,b?:string)=>Number(this.keys.has(a)||!!(b&&this.keys.has(b)))
    const dx=key('d','arrowright')-key('a','arrowleft'),dy=key('s','arrowdown')-key('w','arrowup'),spin=key('e')-key('q')
    if(dx||dy)this.pan(dx*innerHeight*.57*dt,dy*innerHeight*.57*dt)
    if(spin)this.rotate(spin*dt*1.45,0)
    const f=this.flight
    if(f){
      f.elapsed+=dt
      const t=clamp(f.elapsed/f.duration)
      const k=this.touring?.52*t+.48*easing(t):easing(t)
      const route=blend(f.from,f.to,k)
      route.range+=Math.sin(t*Math.PI)**2*f.arch
      if(this.touring){
        const u=1-smooth(250,13000,route.range)
        route.yaw=mix(.015,f.to.yaw,u)
        route.pitch=mix(1.565,f.to.pitch,1-smooth(240,8400,route.range))
        route.lift=u*f.to.lift
      }
      this.current=route
      if(t>=1){this.flight=undefined;const tour=this.touring;this.touring=false;if(tour)this.onTourEnd()}
    }else this.current=blend(this.current,this.goal,1-Math.exp(-dt*10))
    const p=this.current
    p.range=clamp(p.range,this.minRange,28e6)
    if(p.range<12500){this.lon=ORIGIN.lon;this.lat=ORIGIN.lat}
    const h=this.flat(p.x,p.z)+p.lift
    const r=p.range*Math.cos(p.pitch)
    const clearance=this.flat(p.x+r*Math.sin(p.yaw),p.z+r*Math.cos(p.yaw))+1.42-h
    const pitch=Math.max(p.pitch,smooth(20000,2000,p.range)*Math.asin(clamp(clearance/p.range,0,.998)),1.485*smooth(3000,13000,p.range))
    this.view=viewAt([p.x,h,p.z],p.range,p.yaw,pitch,this.canvas.width/this.canvas.height,this.lon,this.lat,innerHeight)
    return this.view
  }
}
