import {siteId,year as researchYear,reconstructionSeed,type HistoricalScene} from './amboise/history'
import {descent} from './amboise/descent'
import {clockRates} from './amboise/scrub'
import {safeTime,instant} from './amboise/quarter'
import type {Snapshot} from './simulation'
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
  private tour?:(dt:number)=>boolean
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
  private playback?:Worker
  private playId=0
  private visits=new Map<number,Snapshot>()
  private draft?:Timeline
  private draftTime?:number
  private draggingTime=false
  scene?:HistoricalScene
  constructor(engine:Engine,renderer:Renderer,scene?:HistoricalScene){
    this.engine=engine;this.scene=scene
    this.renderer=renderer
    const query=new URLSearchParams(location.search)
    const seed=scene?reconstructionSeed:Number(query.get('seed'))>>>0||DEFAULT_SEED
    const year=scene?researchYear:roundedYear(Number(query.get('year'))||1250)
    this.desiredSite=scene?siteId:query.get('site')||'valmont'
    this.timeline=new Timeline(seed,this.desiredSite,year,undefined,scene)
    this.camera=new Camera(engine.canvas,(x,y,twice)=>this.pick(x,y,twice),()=>{this.hovering=undefined},()=>this.landNearby())
    this.camera.center(this.town.site,true)
    if(scene){
      const c=this.camera
      c.geographic=true;c.home()
      c.x=c.tx;c.z=c.tz;c.y=this.town.layout.walkHeight(c.x,c.z)+2.4
      c.distance=c.goal;c.pitch=c.wantedPitch;c.yaw=c.wantedYaw
    }
    if(scene&&query.get('tour')==='1')this.tour=descent(this)
    else if(query.has('orbit'))this.camera.goal=this.camera.distance=this.camera.orbitRange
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
  get town(){return (this.draft??this.timeline).current}
  get person(){return this.selected?this.town.village.getPerson(this.selected):undefined}
  get orbital(){return this.camera.inOrbit}
  resize(){this.engine.resize(Math.min(this.detail,Math.sqrt(4300000/(innerWidth*innerHeight))))}
  async begin(ui:HUD){
    this.ui=ui
    this.renderer.activate(await this.renderer.build(this.town),this.town)
    if(this.scene&&this.camera.inOrbit){
      // Dispatch the actual shadow, crowd and weather work once at startup.
      // First-use compilation and grid uploads must not interrupt the flight.
      const c=this.camera,range=c.distance
      c.distance=c.goal=275
      this.renderer.render(this.town,c.tick(0,this.town.layout),undefined,false,undefined,true)
      c.distance=c.goal=range
      await this.engine.device.queue.onSubmittedWorkDone()
    }
    document.getElementById('boot')?.remove()
    ui.start()
    this.frame(performance.now())
    if(this.scene){
      this.playback=new Worker(new URL('./amboise/replay.worker.ts',import.meta.url),{type:'module'})
      this.playback.onmessage=({data})=>{
        if(data.id!==this.playId||this.seeking===undefined)return
        if(data.message){console.error(data.message);this.timePreview();this.ui.toast('Unable to read that checkpoint');return}
        this.applyTime(data.snapshot)
      }
      this.playback.onerror=()=>{this.timePreview();this.ui.toast('Time replay is unavailable')}
    }
    readWorld(this.scene?siteId:undefined).then(s=>{this.lastSave=s}).catch(()=>{})
  }
  timePreview(when?:number){
    if(!this.scene)return
    if(when!==undefined&&this.draggingTime&&this.seeking===safeTime(when))return
    clearTimeout(this.previewToken)
    const id=++this.playId
    this.draggingTime=when!==undefined
    this.seeking=when===undefined?undefined:safeTime(when)
    const minute=this.seeking
    if(minute===undefined){
      this.draft=undefined;this.draftTime=undefined
    }else if(minute!==this.draftTime){
      // Preview daylight immediately. If the pointer dwells, also paint
      // that day's real residents and works, retaining the original clock.
      this.previewToken=window.setTimeout(()=>{
        if(id!==this.playId)return
        if(minute===Math.floor(instant(this.timeline.current))){
          this.draft=this.timeline;this.draftTime=minute;this.ui.refresh();return
        }
        const visit=this.visits.get(minute)
        if(visit)this.applyTime(visit)
        else this.playback?.postMessage({id,minute})
      },52)
    }
    this.ui.refresh()
  }
  setTime(time:number){
    if(!this.scene||!this.playback||!Number.isFinite(time))return
    const minute=safeTime(time)
    clearTimeout(this.previewToken)
    this.draggingTime=false
    const ready=this.draftTime===minute?this.draft:undefined
    this.draft=undefined;this.draftTime=undefined
    this.seeking=minute
    this.playId++
    // An exact revisit restores the last observed sub-minute, including the
    // selected family's route and accounts, without re-sampling the world.
    const now=Math.floor(instant(this.town))
    this.visits.delete(now)
    this.visits.set(now,this.town.snapshot())
    while(this.visits.size>10)this.visits.delete(this.visits.keys().next().value!)
    const match=this.visits.get(minute)
    if(ready)this.commitTime(ready)
    else if(match)this.applyTime(match)
    else{
      this.ui.refresh()
      this.playback.postMessage({id:this.playId,minute})
    }
  }
  private applyTime(data:Snapshot){
    if(!this.scene)return
    const timeline=new Timeline(reconstructionSeed,siteId,researchYear,data,this.scene)
    if(this.draggingTime){
      this.draft=timeline;this.draftTime=this.seeking
      this.ui.refresh()
    }else this.commitTime(timeline)
  }
  private commitTime(next:Timeline){
    this.timeline=next
    this.speedTime=0;this.seeking=undefined
    const p=this.person
    if(!p||p.died!==null||p.left!==null)this.camera.following=false
    if(this.selected&&!p){this.selected=undefined;this.ui.close();this.ui.toast('That resident has not arrived yet')}
    this.ui.updatePanel()
    this.ui.refresh()
  }
  setSpeed(index:number){
    this.annualAccumulator=0
    this.speedIndex=clamp(index,0,this.scene?4:speedChoices.length-1);this.paused=false;this.speedTime=0;this.ui.refresh()
  }
  pause(){this.paused=!this.paused;this.ui.refresh()}
  preview(year?:number){
    if(this.scene)return
    this.seeking=year
    clearTimeout(this.previewToken)
    if(year!==undefined){
      this.previewToken=window.setTimeout(()=>{if(this.seeking===year)void this.seek(year,this.desiredSite,'preview')},110)
    }
    this.ui.refresh()
  }
  async seek(year:number,id=this.desiredSite,mode:'land'|'time'|'preview'|'world'='time'){
    if(this.scene){if(mode==='land')this.goHome();else if(mode==='world')this.goGlobe();return}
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
    if(this.track(id))this.ui.open('person')
  }
  track(id:number,moveDuration?:number){
    const p=this.town.village.getPerson(id)
    if(!p)return
    this.selected=id;this.selectedPlot=undefined
    if(p.died===null&&p.left===null){
      this.camera.center(this.town.site)
      this.camera.focus(p,7.5,true,moveDuration)
    }else this.camera.following=false
    return true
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
    if(this.scene){
      const c=this.camera
      const key=this.scene.plan.historical.sights[id]
      c.wantedPitch=.66
      const lookAt:Record<string,number>={gate:5.78,chapel:3.62,parish:8.25,keep:7.5,virtues:8.05,hall:10.1,garconnet:14.3,lions:5,denis:9,collegiate:9,market:1.5}
      c.focusHeight=p.y+(lookAt[key]??Math.min(5.8,this.renderer.plotHeight(id)*.43))
      const views:Record<string,number[]>={gate:[30,-.578,.47],chapel:[68,-.46,.43],parish:[83,-1.19,.57],
        market:[36,-.09,.56],virtues:[108,.39,.48],collegiate:[103,.7,.55],keep:[175,-.96,.64],
        hall:[117,-2.24,.59],minimes:[68,-2.96,.52],garconnet:[94,-1.7,.45],lions:[76,1.83,.55],
        garden:[115,.3,.78],port:[83,-2.32,.76],lodge:[68,-1.9,.7],yard:[63,.48,.6],mill:[35,-.077,1.02]}
      if(views[key]) [c.goal,c.wantedYaw,c.wantedPitch]=views[key]
      if(key==='port'){c.tx=118;c.tz=-173;c.focusHeight=2.3}
    }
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
      if(this.scene){if(twice)this.goHome();return}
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
      if(gx!==undefined&&gz!==undefined&&gy!==undefined)this.camera.focus({x:this.scene?gx:clamp(gx,-125,125),y:gy,z:this.scene?gz:clamp(gz,-125,125)},Math.max(this.camera.goal*.46,6),false)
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
      const speed=this.scene?clockRates[this.speedIndex][2]/60:speedChoices[this.speedIndex][2]
      const step=this.scene?[1/3600,1/540,1/60,.2,3][this.speedIndex]:[1/30,.1,.5,2.5,12][this.speedIndex]
      this.speedTime+=dt*speed
      let guard=0
      while(this.speedTime>=step&&guard++<(this.scene?6:30)){
        if(t.dayOfYear===364&&t.minutes+step>=1440){
          if(this.scene){this.paused=true;this.ui.toast('End of the documented quarter');break}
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
    try{await writeWorld(save,this.scene?siteId:undefined);this.lastSave=save;this.ui.updatePanel();this.ui.toast('Saved '+save.name+' · '+dateText(t.year))}
    catch{this.ui.toast('Browser storage is unavailable')}
  }
  async load(){
    try{
      if(this.scene)this.timePreview()
      const save=await readWorld(this.scene?siteId:undefined)
      if(!save||save.town.version!==1){this.ui.toast('No compatible save on this browser');return}
      const {town:s,view:v}=save
      this.paused=true;this.speedTime=0
      if((s.siteId===siteId)!==!!this.scene){this.ui.toast('This save belongs to the other simulation mode');return}
      if(this.scene){
        if(s.count!==this.scene.plan.plots.length||!s.economy.works){
          this.ui.toast('This save belongs to an earlier town layout');return
        }
        this.visits.clear()
        this.timeline=new Timeline(s.seed,s.siteId,s.year,s,this.scene)
      }
      else if(!await this.resurface(new Timeline(s.seed,s.siteId,s.year,s,this.scene)))return
      Object.assign(this.camera,{focusHeight:undefined,tx:v.x,tz:v.z,tlat:v.lat,tlon:v.lon,wantedPitch:v.pitch,wantedYaw:v.yaw,goal:v.distance,following:v.follow})
      this.selected=v.person;this.selectedPlot=undefined
      if(this.person)this.ui.open('person')
      else this.ui.close()
      this.ui.toast('Restored '+save.name+' · '+dateText(s.year))
    }catch(e){console.error(e);this.ui.toast('Could not restore the local save')}
  }
  async newWorld(){
    const replacement=new Timeline(crypto.getRandomValues(new Uint32Array(1))[0],this.town.site.id,this.town.year,undefined,this.scene)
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
      if(this.tour&&!this.tour(dt))this.tour=undefined
      const t=this.town
      const selected=this.person
      const active=selected?.died===null&&selected.left===null?selected:undefined
      const v:View=this.camera.tick(dt,t.layout,active)
      const light=this.scene&&this.seeking!==undefined?t.weather.at(t.year,Math.floor(this.seeking/1440),(this.seeking%1440)/60):undefined
      this.renderer.render(t,v,active,this.showAllRoutes||this.ui.panel==='market',light)
      if(now-this.lastAim<100&&!this.orbital&&!this.camera.moving){
        this.hovering=this.renderer.personAt(this.aimX,this.aimY)
        this.engine.canvas.classList.toggle('person',this.hovering!==undefined)
      }else if(this.orbital||this.camera.moving)this.hovering=undefined
      this.sound.update({altitude:this.scene?v.distance:v.distance*(1+25000*v.mix),daylight:t.climate.daylight,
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