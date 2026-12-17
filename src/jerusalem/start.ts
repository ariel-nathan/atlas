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
import {loadElevation} from './elevation'
import {Navigator} from './navigator'
import {makeTerrain,terrainGround} from './terrain'
import {makeRenderer} from './renderer'
import {historyWorker,openLibrary} from './history'
import {createReader} from './reader'
import {catalogue} from './story'
import {configure} from './viewlink'
import {viewer} from './viewer'

type NavigatorWithMemory=typeof navigator & {deviceMemory?:number}

export async function startJerusalem(params:URLSearchParams){
  const [engine,raw,map,names,library]=await Promise.all([
    connect(),loadElevation(),fetch('/survey/jerusalem/map.bin').then(r=>r.arrayBuffer()),
    fetch('/survey/jerusalem/names.json').then(r=>r.json()).then(data=>data.labels).catch(()=>({})),openLibrary()
  ])
  const sites=buildAnchors(modern,raw)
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
  const plan=decodePlan(map)
  const renderer=await makeRenderer(engine,rings,modernCover(plan))
  if(cut)renderer.today.recess(cut,archCut())
  const urban=createUrban(engine.device,map,rings,sites,base)
  const clock={elapsed:0}
  const list=catalogue(points,library.entries)
  const builder=historyWorker(library.worker,engine.device,renderer)
  const ram=(navigator as NavigatorWithMemory).deviceMemory
  const limited=engine.adapter.info.isFallbackAdapter||ram!==undefined&&ram<=4
  const budget=(limited?224:544)*1024*1024
  const reader=createReader(renderer,camera,list,{layer:renderer.today,ground,plan,...urban},builder.load,budget)
  const {r,stop,guide}=configure(params,camera,reader)
  if(!await reader.open(r))throw Error(reader.state.error||'Unable to open Jerusalem')
  const hud=viewer(camera,reader,stop,guide,names)
  const game={camera,engine,renderer,clock,ground,urban,plan,sites,points,fps:0,frames:0,reader,hud}
  if(import.meta.env.DEV)Object.assign(window,{jerusalem:game})
  addEventListener('resize',()=>engine.resize())
  document.querySelector('#boot')?.remove()
  let revision=-1
  let then=performance.now(),mark=then,frames=0
  function frame(now:number){
    const dt=Math.max(0,Math.min((now-then)/1000,.085));then=now
    if(now-mark>400){game.fps=1000*frames/(now-mark);frames=0;mark=now}
    frames++;game.frames++
    clock.elapsed+=dt
    const v=camera.tick(dt)
    if(reader.state.revision!==revision){
      revision=reader.state.revision
      builder.trim(reader.state.scenes)
      reader.trim()
    }
    reader.render(v,clock.elapsed)
    reader.idle(now*.001)
    if(v.d<860000&&!reader.state.scenes.some(s=>s.layer===renderer.today))urban.prime(v,clock.elapsed)
    hud.update(v,dt)
    requestAnimationFrame(frame)
  }
  frame(then)
}
