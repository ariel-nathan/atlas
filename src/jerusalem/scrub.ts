import {clamp} from '../math'
import {date,match,primary,title,type Reading} from './story'
import type {Reader} from './reader'
import {glyph} from './controls'
import {timelineLayout} from './timeline'

export function bindScrubber(root:HTMLElement,reader:Reader,visit:(index:number)=>void,modified:()=>void){
  const get=<T extends HTMLElement=HTMLElement>(s:string)=>root.querySelector<T>(s)!
  const track=get('.j-track'),rail=get('.j-ruler'),played=get('.j-progress'),preview=get('.j-preview')
  const ticks=[...root.querySelectorAll<HTMLElement>('.j-tick')]
  const knob=get('.j-handle'),cut=get('.j-cut')
  const {list,state}=reader
  const last=list.length-1
  const action=(id:string)=>get<HTMLButtonElement>('[data-action="'+id+'"]')
  const pos=(r:Reading)=>list.indexOf(match(list,primary(r)))
  const now=()=>state.pending??state.selected
  const active=()=>pos(now())
  let playing=false,elapsed=0
  function play(value:boolean){
    if(value===playing)return
    playing=value;elapsed=0
    const el=action('play')
    el.innerHTML=glyph(playing?'pause':'play',17)
    el.title=playing?'Pause timeline':'Play timeline'
    el.setAttribute('aria-label',el.title)
    if(playing&&active()===last)visit(0)
  }
  function next(dir:number){
    play(false)
    visit(clamp(active()+dir,0,last))
  }
  action('next').onclick=()=>next(1)
  action('prev').onclick=()=>next(-1)
  action('play').onclick=()=>play(!playing)
  function tick(dt:number){
    if(!playing||state.pending||document.hidden)return
    elapsed+=dt
    if(elapsed<1)void reader.warm(list[Math.min(last,active()+1)])
    if(elapsed<5)return
    elapsed=0
    if(active()>=last)play(false)
    else visit(active()+1)
  }
  let railWidth=0,selected=0,paired=-1
  function layout(){
    if(railWidth<=0)return
    const {labels,stacked,compact,tiny}=timelineLayout(ticks.length,railWidth,selected,paired)
    track.classList.toggle('stacked',stacked)
    track.classList.toggle('compact',compact)
    track.classList.toggle('tiny',tiny)
    ticks.forEach((tick,k)=>{
      tick.querySelector('span')!.hidden=labels[k]<0
      tick.classList.toggle('above',labels[k]===1)
    })
  }
  new ResizeObserver(([rect])=>{
    railWidth=rect.contentRect.width
    layout()
  }).observe(rail)
  function picture(r:Reading){
    const i=pos(r)
    const other=r.active?r.left:r.right
    selected=i
    paired=other?list.indexOf(match(list,other)):-1
    layout()
    played.style.width=100*i/last+'%'
    track.setAttribute('aria-valuenow',String(i))
    track.setAttribute('aria-valuetext',title(primary(r)))
    ticks.forEach((el,k)=>{
      el.classList.toggle('past',k<=i)
      el.classList.toggle('paired',other?.year===list[k].year)
      el.classList.toggle('selected',i===k)
    })
    action('prev').disabled=i===0
    action('next').disabled=i===last
  }
  let queued=-1,delay=0
  function seek(){
    window.clearTimeout(delay)
    const target=queued
    queued=-1
    if(target>=0&&active()!==target)visit(target)
  }
  function railInput(e:PointerEvent){
    const box=rail.getBoundingClientRect()
    const t=clamp((e.clientX-box.x)/box.width)
    const index=Math.round(t*last)
    ticks.forEach((el,i)=>el.classList.toggle('previewed',i===index))
    preview.textContent=date(list[index].year)+' · '+list[index].name
    preview.hidden=false
    const half=preview.offsetWidth*.5+6
    preview.style.left=clamp(box.width*index/last,half-box.left,innerWidth-box.left-half)+'px'
    if(track.hasPointerCapture(e.pointerId)&&queued!==index){
      window.clearTimeout(delay)
      queued=index
      if(reader.live.has(list[index].year)){
        seek()
        picture(now())
      }else{
        // Resolve a cold date after a short dwell while dragging. A fast
        // sweep shouldn't queue all the scenes the pointer passes over.
        delay=window.setTimeout(seek,90)
      }
    }
  }
  function hidePreview(){
    preview.hidden=true
    ticks.forEach(el=>el.classList.remove('previewed'))
  }
  track.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    track.focus({preventScroll:true})
    track.setPointerCapture(e.pointerId)
    play(false)
    railInput(e)
  }
  track.onpointerleave=hidePreview
  track.onlostpointercapture=()=>{seek();hidePreview()}
  track.onpointermove=railInput
  track.onkeydown=e=>{
    const dir=keyDirection(e.key)
    if(!dir)return
    e.preventDefault();e.stopPropagation();hidePreview();next(dir)
  }
  function keyDirection(key:string){
    return key==='ArrowRight'||key==='ArrowUp'?1:key==='ArrowLeft'||key==='ArrowDown'?-1:key==='Home'?-last:key==='End'?last:0
  }
  function position(t:number){
    state.split=clamp(t,.05,.95)
    cut.style.left=state.split*100+'%'
    knob.setAttribute('aria-valuenow',String(Math.round(state.split*100)))
  }
  function grab(e:PointerEvent){
    if(!e.isPrimary||e.button!==0)return
    knob.focus({preventScroll:true})
    knob.setPointerCapture(e.pointerId)
    play(false)
  }
  knob.onpointerdown=get('.j-rule').onpointerdown=grab
  knob.onpointermove=e=>{
    if(knob.hasPointerCapture(e.pointerId))position(e.clientX/innerWidth)
  }
  knob.onlostpointercapture=()=>modified()
  knob.onkeydown=e=>{
    const dir=keyDirection(e.key)
    if(!dir)return
    e.preventDefault();e.stopPropagation()
    position(Math.abs(dir)>1?(dir>0?.95:.05):state.split+.025*dir)
    modified()
  }
  knob.ondblclick=()=>{position(.5);modified()}
  function refresh(){
    const r=state.selected
    picture(r)
    position(state.split)
    cut.hidden=get('.j-pair').hidden=!r.right
    for(const [i,f] of [r.left,r.right].entries()){
      const el=action(i?'right':'left')
      if(!f)continue
      el.textContent=title(f)
      el.setAttribute('aria-pressed',String(r.active===i))
    }
    action('compare').setAttribute('aria-pressed',String(!!r.right))
    action('compare').title=r.right?'Exit comparison':'Compare two dates'
    const entry=reader.active()
    const frame=primary(r)
    get('.j-context strong').textContent=date(frame.year)
    get('.j-context>button span').textContent=frame.map&&entry.plate?entry.plate.name:entry.name
    const map=action('paper')
    map.hidden=!entry.plate||!!entry.paperOnly
    map.querySelector('span')!.textContent=entry.plate?.overview?'Regional map':'Survey map'
    map.title=frame.map?'Return to reconstruction':'Show historical map'
    map.setAttribute('aria-label',map.title)
    map.setAttribute('aria-pressed',String(frame.map))
    get<HTMLElement>('span.j-scan-credit').textContent=[r.left,r.right].map(f=>
      f?.map?(match(list,f).plate?.line??'')+'　':'').join('')
  }
  return {tick,play,next,refresh,active,get playing(){return playing}}
}
