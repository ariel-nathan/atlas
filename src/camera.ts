import {add,clamp,cross,latlon,look,mix,mm,mul,norm,perspective,smooth,sub,tau} from './math'
import type {V3} from './mesh'
import type {Layout} from './layout'

export interface Location {lat:number;lon:number}
export interface Pick {x:number;z:number;y:number;yaw?:number;speed?:number}
export interface View {
  eye:V3; target:V3; fov:number; aspect:number; vp:Float32Array; distance:number
  planetEye:V3; planetVP:Float32Array; sun:V3; mix:number; heading:number
}
export const orbitDistance=1660
const limit=(distance:number)=>clamp(distance,2.75,2110)
const short=(x:number,span:number)=>((x+span/2)%span+span)%span-span/2
const exp=(speed:number,dt:number)=>1-Math.exp(-speed*dt)

interface Roof {
  x:number; z:number; top:number; c:number; s:number; w:number; d:number; radius:number
}
const survey=new WeakMap<Layout, Roof[]>()
const frontAngles=[0, .34, -.34, .67, -.67, 1, -1, 1.23, -1.23, 1.42, -1.42]

function rooftops(layout:Layout){
  let roofs=survey.get(layout)
  if(!roofs){
    roofs=layout.plots.map(p=>{
      const w=p.w*.485+.41,d=p.d*.485+.41
      const h=p.kind==='temple'?18:p.kind==='hall'?12:p.kind==='market'?4:7
      return {x:p.x,z:p.z,top:p.y+h,c:Math.cos(p.yaw),s:Math.sin(p.yaw),w,d,radius:Math.hypot(w,d)}
    })
    survey.set(layout,roofs)
  }
  return roofs
}

// For each roof in the camera's bearing, solve the horizontal ray / oriented
// box intersection. Either stop short of the facade or see over the ridge,
// whichever needs less elevation. The angle varies continuously with range.
function clearance(roofs:Roof[],x:number,y:number,z:number,yaw:number,range:number){
  let angle=0
  const dx=Math.sin(yaw),dz=Math.cos(yaw)
  for(const p of roofs){
    const ox=p.x-x,oz=p.z-z
    const reach=range+p.radius
    if(p.top<=y || ox*ox+oz*oz>reach*reach)continue
    const u=ox*p.c-oz*p.s,v=ox*p.s+oz*p.c
    const iu=1/((dx*p.c-dz*p.s)||1e-12),iv=1/((dx*p.s+dz*p.c)||1e-12)
    const a=(u-p.w)*iu,b=(u+p.w)*iu,c=(v-p.d)*iv,d=(v+p.d)*iv
    const entry=Math.max(0,Math.min(a,b),Math.min(c,d))
    if(entry>=range || entry>Math.min(Math.max(a,b),Math.max(c,d)))continue
    angle=Math.max(angle,Math.min(Math.acos(entry/range),Math.atan2(p.top-y,entry)))
  }
  return angle
}

export class Camera {
  x=-5;z=1;y=2
  tx=-5;tz=1
  yaw=.46; wantedYaw=.46
  pitch=.64; wantedPitch=.64
  distance=114; goal=114
  lat=47.35;lon=.96
  tlat=this.lat;tlon=this.lon
  following=false
  current!:View
  keys=new Set<string>()
  moving=false
  private flight?:{
    x:number;z:number;range:number;yaw:number;pitch:number;time:number;duration:number;arc:number;startHeight:number
  }
  private arcHeight=0
  private face?:number
  private north=0
  private lift=0
  private liftSpeed=0
  constructor(public canvas:HTMLCanvasElement,public onPick:(x:number,y:number,twice:boolean)=>void,public onMove:()=>void,public onZoomIn:()=>void){
    const pointers=new Map<number,[number,number]>()
    let startX=0,startY=0,moved=false,last=0
    let separation=0
    const distance=()=>{
      const [a,b]=[...pointers.values()]
      return Math.hypot(a[0]-b[0],a[1]-b[1])
    }
    canvas.oncontextmenu=e=>e.preventDefault()
    canvas.onpointerdown=e=>{
      startX=e.clientX;startY=e.clientY;moved=e.button!==0||pointers.size!==0
      pointers.set(e.pointerId,[e.clientX,e.clientY])
      if(pointers.size===2)separation=distance()
      canvas.setPointerCapture(e.pointerId)
      canvas.classList.add('held')
    }
    canvas.onpointermove=e=>{
      const previous=pointers.get(e.pointerId)
      if(!previous)return
      const dx=e.clientX-previous[0],dy=e.clientY-previous[1]
      pointers.set(e.pointerId,[e.clientX,e.clientY])
      if(pointers.size>1){
        const l=distance()
        this.zoom(separation/Math.max(1,l))
        separation=l; moved=true;return
      }
      if(!moved && Math.hypot(e.clientX-startX,e.clientY-startY)<4)return
      moved=true
      if(this.distance>605){
        this.tlon-=dx*clamp(this.current.planetEye.reduce((s,n)=>s+n*n,0)**.5-1,.13,2.35)*.073
        this.tlat=clamp(this.tlat+dy*.135,-84,84)
        this.onMove()
      }else if(e.buttons===2||e.shiftKey||e.altKey||e.buttons===4){
        this.flight=undefined
        this.wantedYaw-=dx*.006
        this.wantedPitch=clamp(this.wantedPitch+dy*.005,.065,1.46)
      }else{
        const k=this.distance*.90/innerHeight
        this.pan(-dx*k,-dy*k/Math.max(.26,Math.sin(this.pitch)))
      }
    }
    canvas.onpointerup=e=>{
      pointers.delete(e.pointerId)
      if(!pointers.size)canvas.classList.remove('held')
      if(!moved){
        const now=performance.now()
        this.onPick(e.clientX,e.clientY,now-last<310);last=now
      }
    }
    canvas.onpointercancel=e=>{pointers.delete(e.pointerId);canvas.classList.remove('held')}
    canvas.onwheel=e=>{
      e.preventDefault()
      const delta=clamp(e.deltaY*(e.deltaMode===1?15:1),-180,180)
      this.zoom(Math.exp(delta*(e.ctrlKey?.009:.0021)))
    }
    addEventListener('keydown',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey||(e.target as HTMLElement)?.closest('input,textarea,select,[contenteditable]'))return
      const k=e.key.toLowerCase()
      if(['w','s','a','d','q','e','arrowleft','arrowright','arrowup','arrowdown','+','-','='].includes(k)){
        this.keys.add(k);e.preventDefault()
      }
    })
    addEventListener('keyup',e=>this.keys.delete(e.key.toLowerCase()))
    addEventListener('blur',()=>this.keys.clear())
  }
  pan(right:number,south:number){
    this.following=false
    this.onMove()
    this.tx=clamp(this.tx+right*Math.cos(this.yaw)+south*Math.sin(this.yaw),-143,143)
    this.tz=clamp(this.tz+south*Math.cos(this.yaw)-right*Math.sin(this.yaw),-145,145)
  }
  zoom(factor:number){
    this.flight=undefined
    const next=limit(this.goal*factor)
    if(this.goal>=690&&next<690)this.onZoomIn()
    if(next>310 && this.goal<=310){
      this.following=false;this.onMove()
    }
    this.goal=next
  }
  orbit(){
    this.following=false;this.goal=orbitDistance
  }
  center(site:Location,immediate=false){
    this.tlat=site.lat;this.tlon=site.lon
    if(immediate){this.lat=this.tlat;this.lon=this.tlon}
  }
  home(){
    this.following=false;this.tx=-5;this.tz=1
    this.goal=114;this.wantedYaw=.46;this.wantedPitch=.64
  }
  focus(p:Pick,distance=8,follow=true){
    this.following=follow;this.tx=p.x;this.tz=p.z
    this.goal=limit(distance);this.wantedPitch=distance<12?.27:.54
    this.face=follow?p.yaw:undefined
    if(this.face!==undefined)this.wantedYaw=this.face
    this.flight=undefined
    if(follow&&this.distance<360){
      const span=Math.hypot(this.x-p.x,this.z-p.z)
      const scale=Math.abs(Math.log(this.distance/this.goal))
      const duration=clamp(.62+.14*scale+.0045*span,.68,1.36)
      // Pull back when switching to a far-away relative at street level.
      // The duration and arc are in town space, independent of frame rate.
      const arc=Math.min(56,8+span*.46)*smooth(3,16,span)*(1-smooth(12,76,this.distance))
      this.flight={x:this.x,z:this.z,range:this.distance,yaw:this.yaw,pitch:this.pitch,time:0,duration,arc,startHeight:this.arcHeight}
    }
  }
  tick(dt:number,layout:Layout,focus?:Pick):View{
    const held=(...keys:string[])=>keys.some(k=>this.keys.has(k))?1:0
    const h=held('d','arrowright')-held('a','arrowleft'),v=held('s','arrowdown')-held('w','arrowup')
    const spin=held('e')-held('q')
    const zoom=held('-')-held('+','=')
    if(zoom)this.zoom(Math.exp(dt*zoom*1.75))
    if(this.distance>605){
      this.tlon+=dt*(h+spin)*42;this.tlat=clamp(this.tlat-v*dt*42,-84,84)
    }else{
      if(h||v)this.pan(h*dt*this.distance*.48,v*dt*this.distance*.48)
      this.wantedYaw+=spin*dt*1.45
    }
    if(this.following&&focus){this.tx=focus.x;this.tz=focus.z}

    // Pick a clear frontal view once. After the initial shot the viewer
    // controls azimuth, even as the resident turns another corner.
    if(this.face!==undefined&&this.following&&focus){
      const roofs=rooftops(layout)
      let best=Infinity
      for(const offset of frontAngles){
        const heading=this.face+offset
        const angle=clearance(roofs,focus.x,focus.y+1.1,focus.z,heading,this.goal)
        const cost=Math.max(this.wantedPitch,angle)+Math.abs(offset)*.28+Math.abs(short(heading-this.yaw,tau))*.013
        if(cost<best){best=cost;this.wantedYaw=heading}
      }
    }
    this.face=undefined
    const before=this.distance
    if(!this.following||!focus||spin)this.flight=undefined
    const flight=this.flight
    let arch=0,translation=0
    if(flight){
      flight.time+=dt
      const t=clamp(flight.time/flight.duration)
      const progress=smooth(0,1,t)
      translation=smooth(.15,.81,t)
      arch=Math.sin(Math.PI*t)**2
      this.distance=Math.exp(mix(Math.log(flight.range),Math.log(this.goal),progress))+flight.arc*arch
      this.yaw=flight.yaw+short(this.wantedYaw-flight.yaw,tau)*smooth(.03,.98,t)
      this.pitch=mix(flight.pitch,this.wantedPitch,progress)
      if(t>=1)this.flight=undefined
    }else{
      const speed=mix(8.8,3.5,smooth(.55,2.6,Math.abs(Math.log(this.goal/this.distance))))
      this.distance=Math.exp(mix(Math.log(this.distance),Math.log(this.goal),exp(speed,dt)))
      this.yaw+=short(this.wantedYaw-this.yaw,tau)*exp(15,dt)
      this.pitch=mix(this.pitch,this.wantedPitch,exp(13,dt))
    }
    this.moving=!!flight||Math.abs(before-this.distance)>.01
    this.lon+=short(this.tlon-this.lon,360)*exp(9,dt)
    this.lat=mix(this.lat,this.tlat,exp(9,dt))
    const blend=smooth(360,752,this.distance)
    const rise=smooth(138,560,this.distance)
    const incline=arch*(flight?smooth(0,12,flight.arc):0)
    const lag=exp(this.following?16:10,dt)
    this.x=flight?mix(flight.x,this.tx,translation):mix(this.x,this.tx*(1-rise),lag)
    this.z=flight?mix(flight.z,this.tz,translation):mix(this.z,this.tz*(1-rise),lag)
    const gy=this.following&&focus?focus.y:layout.walkHeight(this.x,this.z)
    this.y=mix(this.y,Math.max(0,gy)+mix(1.13,2.4,smooth(9,155,this.distance)),lag)
    this.arcHeight=flight?mix(flight.startHeight,0,translation)+incline*11:this.arcHeight*Math.exp(-8*dt)
    const framing=this.y+this.arcHeight
    const target:V3=[this.x,framing,this.z]
    // Carry the nearest north bearing through a zoom so wrapping around
    // ±π cannot flip a partly overhead camera in a single frame.
    if(rise===0||rise===1)this.north=this.yaw-short(this.yaw,tau)
    const yaw=mix(this.yaw,this.north,rise)
    const basePitch=mix(mix(this.pitch,Math.max(.79,this.pitch),incline),1.515,rise)
    let lift=0
    if(this.following&&focus&&(this.distance<33||flight)){
      const roofs=rooftops(layout)
      const horizon=flight?0:clearance(roofs,this.x,this.y,this.z,yaw,this.distance)
      const stride=.42*Math.min(1.8,focus.speed??0),facing=focus.yaw??yaw
      const lead=clearance(roofs,focus.x+Math.sin(facing)*stride,this.y,focus.z+Math.cos(facing)*stride,flight?this.wantedYaw:yaw,flight?this.goal:this.distance)
      const safe=Math.min(1.49,Math.max(horizon,lead)+.035)
      lift=Math.max(0,safe-(flight?this.wantedPitch:basePitch))*(1-smooth(18,33,flight?this.goal:this.distance))
    }
    // Critically damped spring. A bounded target limits angular velocity as
    // corners enter the sightline. Keep the spring alive when leaving follow.
    const diff=clamp(this.lift-lift,-.40,.40)
    const omega=diff<0?8:6
    const decay=Math.exp(-omega*dt),b=this.liftSpeed+omega*diff
    this.lift+=(diff+b*dt)*decay-diff
    this.liftSpeed=(this.liftSpeed-omega*b*dt)*decay
    const pitch=Math.min(1.54,basePitch+Math.max(0,this.lift))
    const horizontal=this.distance*Math.cos(pitch)
    const eye:V3=[this.x+Math.sin(yaw)*horizontal,framing+Math.sin(pitch)*this.distance,this.z+Math.cos(yaw)*horizontal]
    eye[1]=Math.max(eye[1],layout.height(eye[0],eye[2])+1.4)
    const fov=.79,aspect=innerWidth/innerHeight
    const vp=mm(perspective(fov,aspect,clamp(this.distance*.004,.065,1.5),2600),look(eye,target))
    const normal=latlon(this.lat,this.lon)
    const planetEye=mul(normal,1+Math.max(.008,2.36*Math.pow(this.distance/orbitDistance,3.5)))
    const planetVP=mm(perspective(fov,aspect,.0005,20),look(planetEye,[0,0,0]))
    const east=norm(cross([0,1,0],normal)),north=cross(normal,east)
    const sun=norm(add(mul(normal,.79),add(mul(east,-.77),mul(north,.57))))
    return this.current={eye,target,vp,planetEye,planetVP,fov,aspect,sun,distance:this.distance,mix:blend,heading:short(yaw,tau)}
  }
  ground(x:number,y:number,layout:Layout){
    const {eye,target,fov,aspect}=this.current
    const look=norm(sub(target,eye)),right=norm(cross(look,[0,1,0])),up=cross(right,look)
    const ray=add(look,mul(add(mul(right,(2*x/innerWidth-1)*aspect),mul(up,1-2*y/innerHeight)),Math.tan(fov/2)))
    if(ray[1]>-.01)return
    let dist=-eye[1]/ray[1]
    for(let n=0;n<6;n++){
      const ground=layout.walkHeight(eye[0]+dist*ray[0],eye[2]+dist*ray[2])
      dist=(ground-eye[1])/ray[1]
    }
    return add(eye,mul(ray,dist))
  }
}
