import {northWalk,archCut} from './wad'
import {passageWalk} from './cotton'
import {raisedFloor} from './approach'
import {modernCover} from './cover'
import {decodePlan} from './map'
import {inside,mark as buildAnchors,level} from './registration'
import {poolCut,lower} from './recess'
import {courtHeight} from './districts/dome'
import {plaza,plazaAltitude,plazaRise} from './districts/hurva'
import {ORIGIN,type Ground} from './types'
import {modern,stops} from './modern'
import {createUrban} from './urban'
import {connect} from '../device'
import {decodeElevation} from './elevation'
import {survey} from './transfer'
import {presentation} from './presentation'
import {stage,fail,GraphicsError} from '../launch'
import {firstVisit,arrival} from './welcome'
import './welcome.css'
import {Navigator} from './navigator'
import {makeTerrain,terrainGround} from './terrain'
import {makeRenderer,prepareMaps} from './renderer'
import {historyWorker,openLibrary} from './history'
import {createReader} from './reader'
import {catalogue} from './story'
import {configure} from './viewlink'
import {viewer} from './viewer'
import {quality,pixelScale,MobileResolution} from './quality'
import {diagnostics} from './diagnostics'

type NavigatorWithMemory=typeof navigator & {deviceMemory?:number}

export async function startJerusalem(params:URLSearchParams){
  const intro=firstVisit(params)
  const {mobile}=quality(params)
  const monitor=params.get('stats')==='1'?diagnostics(mobile):undefined
  const resolution=new MobileResolution()
  const scale=()=>mobile?pixelScale(innerWidth,innerHeight,devicePixelRatio,resolution.step):Math.min(devicePixelRatio,1.5)
  const engine=await connect(mobile,scale())
  stage(18,'Loading the terrain and city maps…')
  let progress=18
  function track<T>(request:Promise<T>,weight:number){
    return request.then(value=>{
      stage(progress+=weight,'Loading the terrain and city maps…')
      return value
    })
  }
  const modernFirst=!intro&&!params.has('orbit')&&!params.has('at')&&(!params.has('year')&&!params.has('story')||params.get('year')==='2026'||params.get('compare')==='2026')
  const [height,city,names,library,maps]=await Promise.all([
    track(survey('dem'),13),track(presentation(mobile,modernFirst),13),
    fetch('/survey/jerusalem/names.json').then(r=>r.json()).then(data=>data.labels).catch(()=>({})),
    track(openLibrary(),9),track(prepareMaps(engine),17)
  ])
  const raw=decodeElevation(height)
  // Structured clone retains the original for ground picking on this thread.
  library.worker.postMessage(height)
  stage(74,'Shaping the hills of Jerusalem…')
  const sites=city.sites??buildAnchors(modern,raw,!mobile)
  const points=stops(sites)
  const rings=makeTerrain(level(sites,raw,plaza))
  const camera=new Navigator(engine.canvas)
  const base=terrainGround(rings)
  const rock=sites.find(s=>s.id==='dome-of-the-rock')!
  const pool=sites.find(s=>s.id==='mamilla-pool'),cut=pool&&poolCut(pool)
  const hall=sites.find(s=>s.id==='suq-al-qattanin')!
  const walk:Ground=(x,z)=>{
    if(x>230&&x<335&&z>0&&z<127&&inside(x,z,plaza))return plazaAltitude-ORIGIN.height+plazaRise(x,z)
    const h=raisedFloor(x,z,base(x,z))+courtHeight(x-rock.x,z-rock.z)
    return northWalk(x,z,passageWalk(x-hall.x,z-hall.z,h))
  }
  const ground=cut?lower(cut,walk):walk
  camera.flat=ground
  // The full modern building plan expands into many short-lived JS
  // arrays. On a phone retain only its binary form until the locator opens.
  const plan=mobile?undefined:decodePlan(city.map!)
  stage(80,'Preparing the city…')
  const renderer=await makeRenderer(engine,rings,city.cover??modernCover(plan??decodePlan(city.map!),mobile?1024:2048),maps)
  if(cut)renderer.today.recess(cut,archCut())
  const builder=historyWorker(library.worker,engine.device,renderer,mobile)
  const urban=createUrban(engine.device,city.map,rings,sites,base,mobile,builder.modernMap)
  const clock={elapsed:0}
  const list=catalogue(points,library.entries)
  const ram=(navigator as NavigatorWithMemory).deviceMemory
  const limited=engine.adapter.info?.isFallbackAdapter||ram!==undefined&&ram<=4
  const budget=(mobile?76:limited?224:544)*1024*1024
  const reader=createReader(renderer,camera,list,{layer:renderer.today,ground,...urban,
    get plan(){return plan??urban.plan()}},builder.load,budget,mobile,builder.focus,builder.hint)
  const {r,stop,guide}=configure(intro?new URLSearchParams('year=1912&sun=879'):params,camera,reader)
  stage(91,intro?'Preparing Jaffa Gate in 1912…':'Preparing your view…')
  if(!await reader.open(r))throw Error(reader.state.error||'Unable to open Jerusalem')
  const hud=viewer(camera,reader,stop,guide,names)
  if(intro)arrival(camera,reader,hud)
  const game={camera,engine,renderer,clock,ground,urban,plan,sites,points,fps:0,frames:0,reader,hud}
  if(import.meta.env.DEV)Object.assign(window,{jerusalem:game})
  let needsResize=false
  addEventListener('resize',()=>{needsResize=true})
  stage(100,'Opening Atlas…')
  const compact=mobile||limited||(navigator as NavigatorWithMemory & {connection?:{saveData:boolean}}).connection?.saveData
  let steady=0,range=0
  let revision=-1,drawnRevision=-1,frameMs=0
  let then=performance.now(),mark=then,frames=0
  let frameId=0,backlog=0,stopped=false,skipped=0
  const metrics=()=>{
    const mb=1048576,scene=reader.memory(),urbanBytes=urban.status.bytes
    const {selected,pending,dragYear}=reader.state
    return {
      scenes:reader.live.size,sceneMB:Math.round(scene/mb),urbanMB:Math.round(urbanBytes/mb),
      trackedMiB:Math.round((renderer.metrics.bytes+scene+urbanBytes)/mb),frameMB:Math.round(renderer.metrics.frameBytes/mb),
      pending:+!!pending,year:(selected.active?selected.right!:selected.left).year,
      target:dragYear||(pending?(pending.active?pending.right!:pending.left):(selected.active?selected.right!:selected.left)).year,scale:Math.round(100*engine.canvas.width/innerWidth),
      queued:builder.queued,plans:builder.accelerated,...builder.counts,settledMs:reader.state.settledMs,frameMs,lost:0,skipped,
      errors:engine.errors.length,compare:+!!selected.right,revision
    }
  }
  function suspend(){
    if(!mobile)return
    cancelAnimationFrame(frameId)
    frameId=0
    urban.suspend()
    builder.suspend()
    builder.trim([])
    reader.trim(true)
  }
  function resume(){
    if(!mobile||frameId||stopped||document.hidden)return
    frames=0
    mark=then=performance.now()
    resolution.reset()
    needsResize=true
    frameId=requestAnimationFrame(frame)
  }
  if(mobile){
    document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume())
    addEventListener('pagehide',suspend)
    addEventListener('pageshow',resume)
  }
  engine.device.lost.then(()=>{
    stopped=true
    library.worker.terminate()
    monitor?.lost()
    cancelAnimationFrame(frameId)
  })
  engine.device.addEventListener('uncapturederror',event=>{
    if(stopped||typeof GPUOutOfMemoryError==='undefined'||!(event.error instanceof GPUOutOfMemoryError))return
    stopped=true
    cancelAnimationFrame(frameId)
    engine.device.destroy()
    fail(new GraphicsError('Graphics memory ran out. Close other graphics-heavy tabs, then reopen this view.'))
  })
  function frame(now:number){
    if(stopped)return
    try{draw(now)}
    catch(error){
      stopped=true
      cancelAnimationFrame(frameId)
      library.worker.terminate()
      fail(error)
    }
  }
  function draw(now:number){
    frameId=requestAnimationFrame(frame)
    const delta=Math.max(0,(now-then)/1000)
    if(mobile&&game.frames>0){
      // Bound the driver's backlog. Multiple iOS display callbacks can
      // otherwise enqueue work faster than the GPU process consumes it.
      if(backlog>=2){skipped++;return}
      if(delta<.012)return
      if(reader.state.scrubbing&&!camera.flight&&revision===reader.state.revision&&delta<.016)return
    }
    if(needsResize||mobile&&resolution.observe(delta,!reader.state.scrubbing&&!reader.state.pending)){
      engine.resize(scale())
      needsResize=false
    }
    const dt=Math.min(delta,.085);then=now
    if(now-mark>400){game.fps=1000*frames/(now-mark);frames=0;mark=now}
    frames++;game.frames++
    clock.elapsed+=dt
    const v=camera.tick(dt)
    if(mobile&&v.d>=860000)urban.suspend()
    if(reader.state.revision!==revision){
      revision=reader.state.revision
      if(mobile&&!reader.state.shown.some(p=>p.layer===renderer.today))urban.suspend()
      builder.trim(reader.state.scenes)
      reader.trim(false,mobile&&reader.state.shown.some(p=>p.layer===renderer.today)?40*1024*1024:0)
    }
    const submitted=reader.render(v,clock.elapsed)
    if(submitted&&revision!==drawnRevision){
      drawnRevision=revision
      frameMs=Math.round(performance.now()-reader.state.openedAt)
    }
    if(game.frames===1)document.querySelector('#boot')?.remove()
    // Hold compact textures during flights. Refine the scale the visitor stops at.
    if(camera.flight||Math.abs(v.d-range)>range*.08){steady=0;range=v.d}
    else if(!compact&&!document.hidden&&v.d>=3300&&(steady+=dt)>1.15){
      renderer.refine(v.d);steady=0
    }
    reader.idle(now*.001)
    if(!mobile&&v.d<860000&&!reader.state.scenes.some(s=>s.layer===renderer.today))urban.prime(v,clock.elapsed)
    hud.update(v,dt)
    if(mobile&&submitted){
      backlog++
      const done=()=>{backlog--}
      void engine.device.queue.onSubmittedWorkDone().then(done,done)
    }
    monitor?.update(now,delta,metrics,!!submitted)
  }
  frame(then)
}
