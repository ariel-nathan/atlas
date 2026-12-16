import {Timeline,DEFAULT_SEED,roundedYear,dateText} from './simulation'
import {MAX_YEAR} from './history'
import type {Site} from './history'
import type {Engine} from './device'
import {fail} from './device'
import {type Renderer,geometryKey} from './renderer'
import {Camera,type View} from './camera'
import {clamp,dot,latlon,project} from './math'
import {Soundscape} from './sound'
import {readWorld,writeWorld,type Save} from './persistence'
import {speedChoices} from './timebar'
import type {HUD} from './ui'

export class Game {
  engine:Engine
  renderer:Renderer
  timeline:Timeline
  camera:Camera
  sound=new Soundscape()
  ui!:HUD
  speedIndex=0
  paused=false
  busy=false
  showAllRoutes=false
  selected?:number
  selectedPlot?:number
  desiredSite:string
  seeking?:number
  hovering?:number
  fps=0
  detail=1
  showMetrics=false
  lastSave?:Save
  hidden=false
  private speedTime=0
  private annualAccumulator=0
  private previewToken=0
  private serial=0
  private lastFrame=0
  private lastUI=0
  private fpsAge=0
  private fpsCount=0
  private aimX=-1000
  private aimY=-1000
  private lastAim=0
  constructor(engine:Engine,renderer:Renderer){
    this.engine=engine
    this.renderer=renderer
    const query=new URLSearchParams(location.search)
    const seed=Number(query.get('seed'))>>>0||DEFAULT_SEED
    const year=roundedYear(Number(query.get('year'))||1250)
    this.desiredSite=query.get('site')||'valmont'
    this.timeline=new Timeline(seed,this.desiredSite,year)
    this.camera=new Camera(engine.canvas,(x,y,twice)=>this.pick(x,y,twice),()=>{this.hovering=undefined},()=>this.landNearby())
    this.camera.center(this.town.site,true)
    if(query.has('orbit'))this.camera.goal=this.camera.distance=1660
    engine.canvas.addEventListener('pointermove',e=>{
      this.aimX=e.clientX;this.aimY=e.clientY;this.lastAim=performance.now()
    })
    engine.canvas.addEventListener('pointerleave',()=>{this.aimX=-1000;this.hovering=undefined})
    this.detail=engine.adapter.info?.isFallbackAdapter?.62:Math.min(devicePixelRatio,1.4)
    this.resize()
    window.addEventListener('resize',()=>this.resize())
    document.addEventListener('visibilitychange',()=>{this.lastFrame=0})
    addEventListener('keydown',e=>this.key(e))
  }
  get town(){return this.timeline.current}
  get person(){return this.selected?this.town.village.getPerson(this.selected):undefined}
  get orbital(){return this.camera.distance>668}
  resize(){this.engine.resize(Math.min(this.detail,Math.sqrt(4300000/(innerWidth*innerHeight))))}
  async begin(ui:HUD){
    this.ui=ui
    this.renderer.activate(await this.renderer.build(this.town))
    document.getElementById('boot')?.remove()
    ui.start()
    this.frame(performance.now())
    readWorld().then(s=>{this.lastSave=s}).catch(()=>{})
  }
  setSpeed(index:number){
    this.annualAccumulator=0
    this.speedIndex=clamp(index,0,speedChoices.length-1);this.paused=false;this.speedTime=0;this.ui.refresh()
  }
  pause(){this.paused=!this.paused;this.ui.refresh()}
  preview(year?:number){
    this.seeking=year
    clearTimeout(this.previewToken)
    if(year!==undefined){
      this.previewToken=window.setTimeout(()=>{if(this.seeking===year)void this.seek(year,this.desiredSite,'preview')},110)
    }
    this.ui.refresh()
  }
  async seek(year:number,id=this.desiredSite,mode:'land'|'time'|'preview'|'world'='time'){
    clearTimeout(this.previewToken)
    const preview=mode==='preview'
    if(!preview)this.seeking=undefined
    const ticket=++this.serial
    this.desiredSite=id
    const prior=this.town
    this.busy=true
    const next=this.timeline.locate(roundedYear(year),id)
    const newLife=prior.generation!==next.generation||prior.site.id!==next.site.id
    try{
      if(this.renderer.active!==geometryKey(next)){
        const data=await this.renderer.build(next)
        if(ticket!==this.serial)return
        this.renderer.activate(data)
      }
      if(ticket!==this.serial)return
      if(prior!==next){
        this.timeline.enter(next)
        this.speedTime=0
        if(newLife){
          this.selected=undefined;this.selectedPlot=undefined
          if(this.camera.following&&!this.orbital)this.camera.home()
          if(this.ui.panel==='person'||this.ui.panel==='building')this.ui.close()
        }else if(this.selected&&!this.person)this.selected=undefined
        if(!preview&&mode==='time'&&this.ui.panel!=='person'){
          if(id!==next.site.id)this.ui.toast(next.site.geography+' · Nearest inhabited region')
          else if(newLife)this.ui.toast(next.site.name+' · New historical population')
          else this.ui.toast('Local history · '+dateText(next.year))
        }
      }
      if(mode==='land'){
        this.camera.center(next.site,!this.orbital)
        this.camera.home()
        this.ui.close()
      }else if(mode==='world'){this.camera.center(next.site);this.camera.orbit()}
      else if(!this.orbital||prior.site.id!==next.site.id)this.camera.center(next.site,!this.orbital)
      this.ui.updatePanel()
    }catch(e){if(ticket===this.serial){console.error(e);this.ui.toast('Could not prepare this settlement. Try another year.')}}
    finally{if(ticket===this.serial){this.busy=false;this.ui.refresh()}}
  }
  async resurface(replacement?:Timeline){
    const ticket=++this.serial
    this.busy=true
    try{
      const scene=await this.renderer.build(replacement?.current??this.town)
      if(ticket!==this.serial)return false
      if(replacement){this.timeline=replacement;this.desiredSite=this.town.site.id}
      this.renderer.activate(scene)
      return true
    }catch(e){
      if(ticket===this.serial)throw e
      return false
    }finally{if(ticket===this.serial)this.busy=false}
  }
  private landNearby(){
    if(this.camera.distance<560)return
    const s=this.nearest()
    this.camera.center(s)
    if(s.id!==this.town.site.id)void this.seek(this.town.year,s.id)
  }
  nearest(){
    const eye=latlon(this.camera.lat,this.camera.lon)
    let best=-2,site=this.town.site
    for(const s of this.town.world.sites)if(s.population){
      const q=dot(eye,latlon(s.lat,s.lon))
      if(q>best){best=q;site=s}
    }
    return site
  }
  goGlobe(){
    this.camera.center(this.town.site)
    this.camera.orbit();this.clearSelection();this.ui.close()
  }
  goHome(){
    this.clearSelection();this.camera.center(this.town.site)
    this.camera.home();this.ui.close()
  }
  clearSelection(){this.selected=undefined;this.selectedPlot=undefined;this.camera.following=false}
  follow(id:number){
    const p=this.town.village.getPerson(id)
    if(!p)return
    this.selected=id;this.selectedPlot=undefined
    if(p.died===null&&p.left===null){
      this.camera.center(this.town.site)
      this.camera.focus(p,7.5)
    }else this.camera.following=false
    this.ui.open('person')
  }
  randomResident(){
    const rows=this.town.people.filter(p=>p.age>=16&&p.speed>.3&&p.age<70)
    const picks=rows.length?rows:this.town.people
    if(picks.length)this.follow(picks[Math.floor(Math.random()*picks.length)].id)
  }
  visitPlot(id:number){
    const p=this.town.layout.plots[id]
    if(!p)return
    this.clearSelection();this.selectedPlot=id
    this.camera.center(this.town.site)
    this.camera.focus(p,Math.max(p.d*2.3,this.renderer.plotHeight(id)*2.5,18),false)
    this.camera.wantedYaw=p.yaw-.42
    this.ui.open('building')
  }
  private buildingAt(x:number,y:number){
    const {eye,target,fov,aspect}=this.camera.current
    const dx=target[0]-eye[0],dy=target[1]-eye[1],dz=target[2]-eye[2],l=Math.hypot(dx,dy,dz)
    const h=Math.max(.0001,Math.hypot(dx,dz)),sx=-dz/h,sz=dx/h
    const u=(2*x/innerWidth-1)*Math.tan(fov/2)*aspect,v=(1-2*y/innerHeight)*Math.tan(fov/2)
    const vx=dx/l+sx*u-dx/h*dy/l*v,vy=dy/l+h/l*v,vz=dz/l+sz*u-dz/h*dy/l*v
    return this.renderer.pickBuilding(eye,[vx,vy,vz],this.town.progress)
  }
  private pick(x:number,y:number,twice:boolean){
    this.ui.popover('')
    if(this.orbital){
      const view=this.camera.current
      let nearest:Site|undefined,best=Infinity
      for(const s of this.town.world.sites){
        if(!s.population)continue
        const n=latlon(s.lat,s.lon)
        if(dot(view.planetEye,n)<1)continue
        const q=project(view.planetVP,...n),d=Math.hypot(q.x-x,q.y-y)
        if(d<best){nearest=s;best=d}
      }
      if(nearest&&best<Math.max(140,innerHeight*.27))void this.seek(this.town.year,nearest.id,twice?'land':'world')
      return
    }
    const hit=this.buildingAt(x,y)
    const person=this.renderer.personAt(x,y)
    if(person!==undefined){
      const pixel=this.renderer.pixels.find(p=>p.id===person)!
      if(pixel.d<hit.depth+1){this.follow(person);return}
    }
    if(hit.index>=0){this.visitPlot(hit.index);return}
    this.clearSelection();this.ui.close()
    if(twice){
      const [gx,gy,gz]=this.camera.ground(x,y,this.town.layout)||[]
      if(gx!==undefined&&gz!==undefined&&gy!==undefined)this.camera.focus({x:clamp(gx,-125,125),y:gy,z:clamp(gz,-125,125)},Math.max(this.camera.goal*.46,6),false)
    }
  }
  private advance(dt:number){
    if(this.busy||this.seeking!==undefined||this.paused)return
    const t=this.town
    if(this.speedIndex>=5){
      this.speedTime+=dt*(this.speedIndex===6?10:1)
      if(this.speedTime>=1){
        this.speedTime-=1
        if(t.year>=MAX_YEAR){
          this.setSpeed(0);this.pause();this.ui.toast('Reached '+dateText(MAX_YEAR));return
        }
        const gen=t.generation
        this.timeline.year()
        if(this.town.generation!==gen){this.clearSelection();this.ui.close()}
        if(this.person?.died!==null&&this.person?.died!==undefined&&this.camera.following){
          this.camera.following=false;this.paused=true
          this.ui.toast(this.person.name+' died at age '+this.person.age)
        }
        this.ui.updatePanel()
      }
      // Advance the same real agents briefly for a visible sample of each year.
      this.annualAccumulator+=dt
      while(!this.paused&&this.annualAccumulator>=1/30){
        this.town.step(1/30)
        this.annualAccumulator-=1/30
      }
    }else{
      const speed=speedChoices[this.speedIndex][2]
      const step=[1/30,.1,.5,2.5,12][this.speedIndex]
      this.speedTime+=dt*speed
      let guard=0
      while(this.speedTime>=step&&guard++<30){
        if(t.dayOfYear===364&&t.minutes+step>=1440){
          if(t.year===MAX_YEAR){this.paused=true;this.ui.toast('Reached the end of the timeline');break}
          this.timeline.record()
        }
        t.step(step)
        this.speedTime-=step
      }
    }
    if(geometryKey(this.town)!==this.renderer.active)void this.resurface().catch(fail)
  }
  async save(){
    const c=this.camera,t=this.town
    const save:Save={town:t.snapshot(),name:t.site.name,saved:Date.now(),
      view:{x:c.tx,z:c.tz,lat:c.tlat,lon:c.tlon,pitch:c.wantedPitch,yaw:c.wantedYaw,distance:c.goal,person:this.selected,follow:c.following}}
    try{await writeWorld(save);this.lastSave=save;this.ui.updatePanel();this.ui.toast('Saved '+save.name+' · '+dateText(t.year))}
    catch{this.ui.toast('Browser storage is unavailable')}
  }
  async load(){
    try{
      const save=await readWorld()
      if(!save||save.town.version!==1){this.ui.toast('No compatible save on this browser');return}
      const {town:s,view:v}=save
      this.paused=true;this.speedTime=0
      if(!await this.resurface(new Timeline(s.seed,s.siteId,s.year,s)))return
      Object.assign(this.camera,{tx:v.x,tz:v.z,tlat:v.lat,tlon:v.lon,wantedPitch:v.pitch,wantedYaw:v.yaw,goal:v.distance,following:v.follow})
      this.selected=v.person;this.selectedPlot=undefined
      if(this.person)this.ui.open('person')
      else this.ui.close()
      this.ui.toast('Restored '+save.name+' · '+dateText(s.year))
    }catch(e){console.error(e);this.ui.toast('Could not restore the local save')}
  }
  async newWorld(){
    const replacement=new Timeline(crypto.getRandomValues(new Uint32Array(1))[0],this.town.site.id,this.town.year)
    this.desiredSite=this.town.site.id;this.speedTime=0;this.paused=false;this.speedIndex=0
    this.clearSelection()
    if(!await this.resurface(replacement))return
    this.goHome()
    this.ui.toast('New world · Seed '+this.timeline.model.seed)
  }
  private key(e:KeyboardEvent){
    if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
    const key=e.key.toLowerCase()
    if(key==='escape'){this.ui.escape();return}
    if((e.target as HTMLElement)?.closest('textarea,select,input:not([type=range]),[contenteditable]'))return
    if(key===' '){e.preventDefault();this.pause()}
    if(key==='g')this.orbital?this.goHome():this.goGlobe()
    if(key==='r')this.goHome()
    if(key==='f')this.person?this.follow(this.person.id):this.randomResident()
    if(key==='h'){this.hidden=!this.hidden;this.ui.refresh()}
    if(key==='m')void this.ui.action('sound')
    if(key==='p')this.ui.toggle('people')
    if(key==='?')this.ui.toggle('help')
    if(key==='['||key===']')this.setSpeed(this.speedIndex+(key==='['?-1:1))
    if(key>='1'&&key<='7')this.setSpeed(+key-1)
  }
  private frame=(now:number)=>{
    const dt=this.lastFrame?clamp((now-this.lastFrame)/1000,.0001,.10):1/60
    this.lastFrame=now
    try{
      this.advance(dt)
      const t=this.town
      const selected=this.person
      const active=selected?.died===null&&selected.left===null?selected:undefined
      const v:View=this.camera.tick(dt,t.layout,active)
      this.renderer.render(t,v,active,this.showAllRoutes||this.ui.panel==='market')
      if(now-this.lastAim<100&&!this.orbital&&!this.camera.moving){
        this.hovering=this.renderer.personAt(this.aimX,this.aimY)
        this.engine.canvas.classList.toggle('person',this.hovering!==undefined)
      }else if(this.orbital||this.camera.moving)this.hovering=undefined
      this.sound.update({altitude:v.distance*(1+25000*v.mix),daylight:t.climate.daylight,
        wind:t.climate.wind,weather:t.climate.weather,era:t.site.era,population:t.people.length,
        riverDistance:Math.abs(t.layout.riverX(v.eye[2])-v.eye[0]),paused:this.paused})
      this.fpsCount++
      if(now-this.fpsAge>600){
        this.fps=Math.round(1000*this.fpsCount/(now-this.fpsAge));this.fpsCount=0;this.fpsAge=now
      }
      if(now-this.lastUI>130){this.ui.refresh();this.lastUI=now}
      this.ui.position(v)
      requestAnimationFrame(this.frame)
    }catch(error){fail(error)}
  }
}