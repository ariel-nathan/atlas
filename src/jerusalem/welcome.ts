import type {Navigator,Stop} from './navigator'
import type {viewer} from './viewer'
import type {Reader} from './reader'
import {localView} from './quality.ts'
import {linkTo} from './viewlink.ts'

const key='atlas:arrival:1'
export function firstVisit(params:URLSearchParams){
  // Shared views, explicitly selected dates and the existing tour take priority.
  if(['year','compare','view','orbit','place','story','tour','map','site','sun','chapter'].some(k=>params.has(k)))return false
  if(params.has('intro'))return params.get('intro')==='1'
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return false
  try{return !localStorage.getItem(key)}catch{return true}
}

export function arrival(camera:Navigator,reader:Reader,hud:ReturnType<typeof viewer>){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const gate:Stop={x:-323,z:46.8,range:Math.max(42.5,Math.min(69,26*innerHeight/innerWidth)),yaw:-2.18,pitch:.1,lift:13.6}
  const welcome=document.createElement('div')
  welcome.className='intro-flight'
  welcome.innerHTML='<div class="intro-signature"><img src="/atlas.svg" width="32" height="32" alt=""> Atlas</div>'+
    '<button class="intro-skip">Skip intro <span aria-hidden="true">→</span></button>'+
    '<div class="intro-place"><span>Jerusalem · 1912</span><strong>Jaffa Gate</strong><i></i></div>'
  const skip=welcome.querySelector('button')!
  const line=welcome.querySelector('i')!
  const controller=new AbortController()
  const options={signal:controller.signal,capture:true}
  const complete=camera.onTourEnd
  hud.root.classList.add('arriving')
  document.body.append(welcome)
  try{localStorage.setItem(key,'1')}catch{/* Private browsing can disable storage. */}
  const duration=10
  camera.tour(gate,duration)
  function finish(land:boolean){
    if(controller.signal.aborted)return
    const focus=document.activeElement===skip
    controller.abort()
    welcome.remove()
    hud.root.classList.remove('arriving')
    camera.onTourEnd=complete
    if(land)camera.jump(gate)
    else camera.abort()
    history.replaceState(null,'',localView(linkTo(camera,reader)))
    if(!land)return
    const prompt=document.createElement('button')
    prompt.className='gate-action'
    prompt.innerHTML='Compare with 1935 <span aria-hidden="true">↔</span>'
    hud.root.append(prompt)
    if(focus)prompt.focus({preventScroll:true})
    const dismiss=new AbortController()
    const remove=()=>{dismiss.abort();prompt.remove()}
    const off={capture:true,signal:dismiss.signal}
    const outside=(e:Event)=>{if(!prompt.contains(e.target as Node))remove()}
    addEventListener('pointerdown',outside,off)
    addEventListener('touchstart',outside,{...off,passive:true})
    addEventListener('keydown',outside,off)
    addEventListener('wheel',remove,{...off,passive:true})
    prompt.onclick=async()=>{
      remove()
      reader.state.split=innerWidth<650 ? .78 : .68
      const ok=await hud.change({left:{year:1912,map:false},right:{year:1935,map:false},active:0})
      if(ok)hud.root.querySelector<HTMLButtonElement>('.j-handle')?.focus({preventScroll:true})
    }
  }
  camera.onTourEnd=()=>finish(true)
  skip.onclick=()=>finish(true)
  addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();finish(true)}
    else if(!skip.contains(e.target as Node)&&e.key!=='Tab')finish(false)
  },options)
  camera.canvas.addEventListener('pointerdown',()=>finish(false),options)
  camera.canvas.addEventListener('touchstart',()=>finish(false),{...options,passive:true})
  camera.canvas.addEventListener('wheel',()=>finish(false),{...options,passive:true})
  reduced.addEventListener('change',e=>{if(e.matches)finish(true)},options)
  if(reduced.matches)finish(true)
  function animate(){
    if(controller.signal.aborted)return
    if(!camera.touring){finish(false);return}
    line.style.transform='scaleX('+((camera.flight?.elapsed??0)/duration)+')'
    requestAnimationFrame(animate)
  }
  animate()
}
