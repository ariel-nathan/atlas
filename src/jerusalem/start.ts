import {modernCover} from './cover'
import {decodePlan} from './map'
import {mark as buildAnchors,level} from './registration'
import {modern,stops} from './modern'
import {createUrban} from './urban'
import {connect} from '../device'
import {loadElevation} from './elevation'
import {Navigator} from './navigator'
import {makeTerrain,terrainGround} from './terrain'
import {makeRenderer} from './renderer'
import {createReader} from './reader'
import {catalogue} from './story'
import {configure} from './viewlink'
import {viewer} from './viewer'

export async function startJerusalem(params:URLSearchParams){
  const [engine,raw,map]=await Promise.all([connect(),loadElevation(),fetch('/survey/jerusalem/map.bin').then(r=>r.arrayBuffer())])
  const sites=buildAnchors(modern,raw)
  const points=stops(sites)
  const rings=makeTerrain(level(sites,raw))
  const camera=new Navigator(engine.canvas)
  const ground=terrainGround(rings)
  camera.flat=ground
  const plan=decodePlan(map)
  const renderer=await makeRenderer(engine,rings,modernCover(plan))
  const urban=createUrban(engine.device,map,rings,sites,ground)
  const clock={elapsed:0}
  const list=catalogue(points,[])
  const reader=createReader(renderer,camera,list,{layer:renderer.today,ground,plan,...urban},
    async entry=>{throw Error('Missing snapshot for '+entry.year)})
  const {r,stop}=configure(params,camera,reader)
  if(!await reader.open(r))throw Error(reader.state.error||'Unable to open Jerusalem')
  const hud=viewer(camera,reader,stop)
  const game={camera,engine,renderer,clock,ground,urban,plan,sites,points,fps:0,frames:0,reader,hud}
  if(import.meta.env.DEV)Object.assign(window,{jerusalem:game})
  addEventListener('resize',()=>engine.resize())
  document.querySelector('#boot')?.remove()
  let then=performance.now(),mark=then,frames=0
  function frame(now:number){
    const dt=Math.max(0,Math.min((now-then)/1000,.085));then=now
    if(now-mark>400){game.fps=1000*frames/(now-mark);frames=0;mark=now}
    frames++;game.frames++
    clock.elapsed+=dt
    const v=camera.tick(dt)
    reader.render(v,clock.elapsed)
    hud.update(v,dt)
    requestAnimationFrame(frame)
  }
  frame(then)
}
