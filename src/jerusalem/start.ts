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
import {showHud} from './hud'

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
  const clock={time:15*86400+10*3600+36*60,rate:1,paused:false,elapsed:0}
  const game={camera,engine,renderer,clock,ground,urban,plan,sites,points,fps:0,frames:0}
  if(import.meta.env.DEV)Object.assign(window,{jerusalem:game})
  const place=params.get('place')
  const stop=points.find(s=>s.id===place||s.owner===place)
  if(params.has('tour'))camera.tour(stop??points[0])
  else if(!params.has('orbit'))camera.jump(stop??{x:136,z:-77,range:1330,yaw:-.41,pitch:.78,lift:13})
  const hud=showHud(camera,clock,points)
  addEventListener('resize',()=>engine.resize())
  document.querySelector('#boot')?.remove()
  let then=performance.now(),mark=then,frames=0
  function frame(now:number){
    const dt=Math.max(0,Math.min((now-then)/1000,.085));then=now
    if(now-mark>400){game.fps=1000*frames/(now-mark);frames=0;mark=now}
    frames++;game.frames++
    if(!clock.paused)clock.time=(clock.time+dt*clock.rate)%(86400*31)
    clock.elapsed+=dt
    const v=camera.tick(dt)
    urban.update(v,clock.elapsed)
    renderer.render(v,clock.elapsed,clock.time,urban.draw)
    hud.update(v)
    requestAnimationFrame(frame)
  }
  frame(then)
}
