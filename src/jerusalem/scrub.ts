import {clamp} from '../math'
import {date,match,primary,title,type Reading} from './story'
import type {Reader} from './reader'
import {glyph} from './controls'
import {timelineLayout} from './timeline'
import {bindSlide} from './slide'

export function bindScrubber(root:HTMLElement,reader:Reader,visit:(index:number)=>void,modified:()=>void){
  const get=<T extends HTMLElement=HTMLElement>(s:string)=>root.querySelector<T>(s)!
  const track=get('.j-track'),rail=get('.j-ruler'),played=get('.j-progress'),preview=get('.j-preview')
  const ticks=[...root.querySelectorAll<HTMLElement>('.j-tick')]
  const knob=get('.j-handle'),cut=get('.j-cut')
  // A fling can suppress the next native click. For a stationary tap
  // consume the cancelable touchend and dispatch exactly one click.
  // Drags, multi-touch and assistive input keep their native behavior.
  for(const button of root.querySelectorAll<HTMLButtonElement>('.j-dates button,.j-pair button,.j-cameras button')){
    let down:Touch|undefined
    let since=0
    button.addEventListener('touchstart',e=>{
      down=e.touches.length===1?e.changedTouches[0]:undefined
      since=e.timeStamp
    },{passive:true})
    button.addEventListener('touchmove',e=>{
      const t=e.touches[0]
      if(down&&(e.touches.length!==1||Math.hypot(t.clientX-down.clientX,t.clientY-down.clientY)>10))down=undefined
    },{passive:true})
    button.addEventListener('touchcancel',()=>{down=undefined},{passive:true})
    button.addEventListener('touchend',e=>{
      const start=down,end=e.changedTouches[0]
      down=undefined
      if(!start||e.defaultPrevented||!e.cancelable||button.disabled||e.touches.length||end.identifier!==start.identifier||
        e.timeStamp-since>550||Math.hypot(end.clientX-start.clientX,end.clientY-start.clientY)>10)return
      if(!button.contains(document.elementFromPoint(end.clientX,end.clientY)))return
      e.preventDefault()
      button.click()
    },{passive:false})
  }
  const {list,state}=reader
  const last=list.length-1
  const action=(id:string)=>get<HTMLButtonElement>('[data-action="'+id+'"]')
  const pos=(r:Reading)=>list.indexOf(match(list,primary(r)))
  const now=()=>state.pending??state.selected
  const active=()=>pos(now())
  let playing=false,elapsed=0,primed=-1
  function play(value:boolean){
    if(value===playing)return
    playing=value;elapsed=0;primed=-1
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
    // On phones idle() fetches only compact inputs. A full city that
    // cannot coexist with the current view would be evicted immediately
    // and rebuilt every frame until playback advanced.
    if(!reader.mobile&&primed!==state.revision){
      primed=state.revision
      void reader.warm(list[Math.min(last,active()+1)])
    }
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
  // Read the rail once on contact. A moving finger only changes the next
  // frame's target. Never synchronously measure the tooltip after writing.
  let queued=-1,hover=-1,delay=0,prefetch=0,raf=0,latestX=0
  let left=0,width=0,nextPreview=0
  const contextYear=get('.j-context strong'),contextName=get('.j-context>button span')
  function bounds(){
    const box=rail.getBoundingClientRect()
    left=box.left;width=Math.max(1,box.width)
  }
  function seek(){
    clearTimeout(delay);clearTimeout(prefetch)
    if(queued>=0&&active()!==queued){
      nextPreview=performance.now()+235
      visit(queued)
    }
  }
  function showIndex(){
    raf=0
    if(!width)bounds()
    const index=Math.round(clamp((latestX-left)/width)*last)
    if(hover!==index){
      ticks[hover]?.classList.remove('previewed')
      hover=index
      ticks[index].classList.add('previewed')
      const entry=list[index]
      preview.textContent=date(entry.year)+' · '+entry.name
      preview.hidden=false
      const half=Math.min(118,innerWidth/2)
      preview.style.left=clamp(width*index/last,half-left,innerWidth-left-half)+'px'
    }
    if(!state.scrubbing||index===queued)return
    clearTimeout(delay);clearTimeout(prefetch)
    // Move the thumb immediately, even while a new city is loading.
    ticks[selected].classList.remove('selected')
    selected=queued=index
    ticks[selected].classList.add('selected')
    state.dragYear=list[index].year
    played.style.width=100*index/last+'%'
    contextYear.textContent=date(list[index].year)
    contextName.textContent=list[index].name
    track.setAttribute('aria-valuenow',String(index))
    track.setAttribute('aria-valuetext',date(list[index].year))
    track.setAttribute('aria-busy',String(index!==pos(state.selected)))
    const r=now(),entry=list[index]
    const scene=reader.live.get(entry.year)
    const instant=(state.orbital||!!scene&&(!scene.ready||scene.ready()))&&!primary(r).map
    if(instant)seek()
    else {
      // A trailing delay alone can starve a continuous swipe. Sample a
      // complete 3D city periodically while the thumb is moving, without
      // queuing behind a reconstruction already underway. On release the
      // exact destination always takes priority.
      const moving=reader.mobile&&entry.period&&!primary(r).map&&!state.pending
      const wait=moving?clamp(nextPreview-performance.now(),1,125):reader.mobile?125:115
      if(moving&&wait>60)prefetch=window.setTimeout(()=>reader.hint?.(entry.year),55)
      delay=window.setTimeout(seek,wait)
    }
  }
  function move(x:number){
    latestX=x
    if(!raf)raf=requestAnimationFrame(showIndex)
  }
  function hidePreview(){
    if(raf)cancelAnimationFrame(raf)
    raf=0
    preview.hidden=true
    ticks[hover]?.classList.remove('previewed')
    hover=-1;width=0
  }
  function finish(x:number){
    latestX=x
    if(raf)cancelAnimationFrame(raf)
    showIndex()
    state.scrubbing=false
    track.classList.remove('seeking')
    seek()
    queued=-1
    state.dragYear=0
    hidePreview()
    if(!state.pending){refresh();modified()}
  }
  function begin(x:number,touch:boolean){
    if(!touch)track.focus({preventScroll:true})
    play(false)
    bounds()
    state.scrubbing=true
    nextPreview=performance.now()+195
    track.classList.add('seeking')
    latestX=x
    if(raf)cancelAnimationFrame(raf)
    showIndex()
  }
  bindSlide([track],begin,move,finish)
  track.onpointerleave=()=>{if(!state.scrubbing)hidePreview()}
  track.onpointermove=e=>{
    if(!state.scrubbing&&e.pointerType!=='touch'&&!e.buttons)move(e.clientX)
  }
  // Some web views deliver a tap as a click alone.
  track.onclick=e=>{
    if(state.scrubbing||!e.clientX)return
    bounds()
    const index=Math.round(clamp((e.clientX-left)/width)*last)
    if(index!==active()){play(false);visit(index)}
  }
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
  bindSlide([knob,get('.j-rule')],(_,touch)=>{
    if(!touch)knob.focus({preventScroll:true})
    play(false)
  },x=>position(x/innerWidth),x=>{
    position(x/innerWidth)
    modified()
  })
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
    if(!state.scrubbing)picture(r)
    track.setAttribute('aria-busy',String(!!state.pending||state.scrubbing&&queued!==pos(r)))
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
    if(!state.scrubbing){
      contextYear.textContent=date(frame.year)
      contextName.textContent=frame.map&&entry.plate?entry.plate.name:entry.name
    }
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
