import {connect} from '../device'
import {loadElevation} from './elevation'
import {Navigator} from './navigator'
import {makeTerrain,terrainGround} from './terrain'
import {makeRenderer} from './renderer'
import {showHud} from './hud'

export async function startJerusalem(params:URLSearchParams){
  const [engine,raw]=await Promise.all([connect(),loadElevation()])
  const rings=makeTerrain(raw)
  const camera=new Navigator(engine.canvas)
  const ground=terrainGround(rings)
  camera.flat=ground
  camera.minRange=2000
  const renderer=await makeRenderer(engine,rings)
  const clock={time:15*86400+10*3600+36*60,rate:1,paused:false,elapsed:0}
  const game={camera,engine,renderer,clock,ground,fps:0,frames:0}
  if(import.meta.env.DEV)Object.assign(window,{jerusalem:game})
  if(params.has('tour'))camera.tour({x:0,z:0,range:5200,yaw:-.27,pitch:1.38})
  else if(!params.has('orbit'))camera.jump({x:0,z:0,range:4900,yaw:0,pitch:1.555})
  const hud=showHud(camera,clock)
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
    renderer.render(v,clock.elapsed,clock.time)
    hud.update(v)
    requestAnimationFrame(frame)
  }
  frame(then)
}
