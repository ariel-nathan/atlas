import {clamp,project} from '../math'
import {interfaceHTML,escape,glyph} from './controls'
import {available,chapterOf,storyIndex,shows,viewpoint,type Guide} from './journeys'
import {dateList,chapterNotes,storyList,storyRows,coordinates,heading,lightPanel,notes,placeNotes,usage,type Panel} from './notes'
import {date,primary,compare,choose,frameFor,match,type Reading} from './story'
import type {Reader} from './reader'
import {locationIndex,type Labels,type SiteRef} from './locations'
import type {Destination} from './modern'
import type {Navigator,Stop} from './navigator'
import type {View} from './projection'
import {createLocator} from './locator'
import {bindScrubber} from './scrub'
import {caption,fit,linkTo,mapView,paperView,defaultView} from './viewlink'
import {quality,localView,modes,setQuality,type Quality} from './quality'
import './viewer.css'

export function viewer(camera:Navigator,reader:Reader,initial?:Destination,guide?:Guide,names:Labels={}){
  const {list,state}=reader
  const root=document.createElement('div')
  root.id='reader'
  root.dataset.quality=reader.mobile?'mobile':'desktop'
  root.innerHTML=interfaceHTML(list)
  document.getElementById('app')!.append(root)
  const get=<T extends HTMLElement=HTMLElement>(s:string)=>root.querySelector<T>(s)!
  const panel=get('.j-panel'),body=get('.j-body'),labelBox=get('.j-names'),announce=get('.j-announce')
  const action=(id:string)=>get<HTMLButtonElement>('[data-action="'+id+'"]')
  const touch=navigator.maxTouchPoints>0||matchMedia('(any-pointer: coarse)').matches||'ontouchstart' in window
  root.classList.toggle('touch-input',touch)
  function dragMode(orbit:boolean){
    camera.orbitDrag=orbit
    action('pan-drag').setAttribute('aria-pressed',String(!orbit))
    action('orbit-drag').setAttribute('aria-pressed',String(orbit))
  }
  dragMode(false)
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
  let open:Panel|undefined
  const stories=available(list)
  const index=locationIndex(list,names)
  const searchStories=storyIndex(stories,index.paths)
  let storyQuery='',storyYear:number|undefined
  const summary=get('.j-summary')
  let mark=initial,labels=false,notice=0
  let locator:ReturnType<typeof createLocator>|undefined
  let lastView:Stop|undefined
  let dots:{site:Destination,el:HTMLButtonElement}[]=[]
  const active=()=>primary(state.selected)
  const pending=()=>state.pending??state.selected

  function show(text:string,ms=2200){
    clearTimeout(notice)
    announce.hidden=!text
    announce.textContent=text
    if(text)notice=window.setTimeout(()=>announce.hidden=true,ms)
  }
  function address(withPose=true){
    document.title=caption(state.selected)
    if(state.scrubbing)return
    const url=localView(linkTo(camera,reader,mark,withPose,guide))
    if(location.href===url.href)return
    // A browser can throttle frequent History API writes. A blocked
    // address update must never stop the viewer.
    try{history.replaceState(null,'',url)}
    catch{show('Use Copy link to share the current view.')}
  }
  function fly(dest:Stop){
    if(reduced.matches)camera.jump(dest)
    else camera.fly(dest)
  }
  function planView(){
    const goal=camera.goal
    fly({...goal,yaw:0,pitch:1.565,lift:0})
  }

  function insertPlan(){
    if(locator)return
    const plan=state.scenes[state.selected.active]?.plan
    if(plan){
      locator=createLocator(plan,(x,z)=>{
        fly({x,z,range:clamp(camera.goal.range,120,960),yaw:camera.goal.yaw,pitch:.93})
        mark=undefined
        forget()
        if(innerWidth<680)close()
      },{historical:reader.active().year!==2026})
      body.prepend(locator.element)
      const {target,d,yaw}=camera.view
      locator.update(target[0],target[2],d,yaw)
    }
  }
  function contents(){
    const {year}=reader.active()
    if(year!==storyYear)storyYear=undefined
    body.innerHTML=storyList(year)
    const field=get<HTMLInputElement>('.j-body input'),box=get('.j-stories'),era=get('[data-era]')
    field.value=storyQuery
    function filter(){
      storyQuery=field.value
      const matches=searchStories(storyQuery,storyYear)
      const filtered=!!storyQuery.trim()||storyYear!==undefined
      era.setAttribute('aria-pressed',String(storyYear!==undefined))
      get('.j-filter small').textContent=matches.length+' '+(filtered?matches.length===1?'comparison':'comparisons':'stories')
      box.innerHTML=storyRows(matches,filtered)
    }
    field.oninput=filter
    field.onkeydown=e=>{
      if(e.key==='Enter'&&!e.isComposing)box.querySelector('button')?.click()
      if(e.key==='Escape'&&field.value){e.preventDefault();field.value='';filter()}
    }
    era.onclick=()=>{storyYear=storyYear===undefined?year:undefined;filter()}
    filter()
  }
  function places(){
    const entry=reader.active()
    insertPlan()
    reader.land()?.then(ok=>{if(ok&&open==='places'&&entry===reader.active())insertPlan()})
    if(!entry.stops.length){
      body.insertAdjacentHTML('beforeend',notes(entry,true))
      return
    }
    const query=document.createElement('div')
    query.className='j-find'
    query.innerHTML=glyph('search')+'<input type="search" aria-label="Find a place" placeholder="Find a place across dates" autocomplete="off">'
    const box=document.createElement('div')
    box.className='j-location-list'
    body.append(query,box)
    const field=query.querySelector('input')!
    function result({site,year}:SiteRef){
      const extra=year!==entry.year
      const subtitle=extra?date(year)+' · '+escape(list.find(e=>e.year===year)!.name):
        site.he||site.ar?[site.he,site.ar].filter(Boolean).map(s=>'<bdi>'+escape(s!)+'</bdi>').join(' · '):escape(site.alias||site.area)
      return `<button data-place="${escape(site.id)}" data-date="${year}">${glyph(extra?'stories':'location',18)}<span><b>${escape(site.name)}</b><small>${subtitle}</small></span></button>`
    }
    function filter(){
      const {current,elsewhere}=index.search(entry,field.value)
      box.innerHTML=(current.length?`<h3>In ${date(entry.year)}</h3>`+current.map(result).join(''):'')+
        (elsewhere.length?'<h3>At other dates</h3>'+elsewhere.map(result).join(''):'')||
        '<p>No matching places. Try a landmark or district name.</p>'
    }
    field.oninput=filter
    field.onkeydown=e=>{if(e.key==='Enter')box.querySelector('button')?.click()}
    filter()
    if(innerWidth>760)field.focus({preventScroll:true})
  }
  function settings(){
    const chosen=quality(new URLSearchParams(location.search)).mode
    body.innerHTML='<h3>Graphics</h3><div class="j-profile" role="group" aria-label="Graphics profile">'+
      modes.map(mode=>'<button type="button" data-quality="'+mode+'" aria-pressed="'+(mode===chosen)+'">'+mode[0].toUpperCase()+mode.slice(1)+'</button>').join('')+
      '</div><button class="j-profile-apply" hidden>Apply and reload this view</button><p class="j-profile-note"></p>'+
      lightPanel(state.seconds,camera)
    const apply=get<HTMLButtonElement>('.j-profile-apply')
    const note=get('.j-profile-note')
    let pick:Quality=chosen
    const chooseProfile=(mode:Quality)=>{
      pick=mode
      for(const button of body.querySelectorAll<HTMLButtonElement>('.j-profile button'))button.setAttribute('aria-pressed',String(button.dataset.quality===mode))
      apply.hidden=pick===chosen
      note.textContent=pick==='auto'?'Auto selects '+(quality(new URLSearchParams('quality=auto')).mobile?'Mobile':'Desktop')+' on this device.':
        pick==='mobile'?'Mobile reduces memory use and adjusts resolution to keep movement smooth.':'Desktop uses full detail and more graphics memory.'
    }
    for(const button of body.querySelectorAll<HTMLButtonElement>('.j-profile button'))button.onclick=()=>chooseProfile(button.dataset.quality as Quality)
    chooseProfile(chosen)
    apply.onclick=()=>setQuality(pick,localView(linkTo(camera,reader,mark,true,guide)))
    const sun=get<HTMLInputElement>('#j-sun')
    const hour=()=>{
      const t=Number(sun.value)
      state.seconds=15*86400+t*60
      get('#j-hour').textContent=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
    }
    sun.oninput=hour;sun.onchange=()=>address()
    hour()
    const tilt=get<HTMLInputElement>('#j-pitch'),yaw=get<HTMLInputElement>('#j-yaw')
    for(const d of [tilt,yaw])d.oninput=()=>{
      camera.abort()
      if(d===tilt)camera.goal.pitch=Math.min(1.565,Number(d.value)*Math.PI/180)
      else {
        const delta=-Number(d.value)*Math.PI/180-camera.goal.yaw
        camera.goal.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))
      }
    }
  }
  function summarize(){
    summary.hidden=(!guide&&!mark)||!!open
    summary.classList.toggle('is-place',!guide)
    const focus=action('chapter')
    focus.title=guide?'Open story notes':'Open place notes'
    if(mark&&!guide){
      const place=index.trail(mark,reader.active().year)
      focus.textContent=(place.here??place.chosen).site.name
    }
    if(guide){
      const {journey,index}=guide
      action('chapter').textContent=journey.place+' · '+(index+1)+'/'+journey.chapters.length
    }
  }
  function forget(){
    guide=undefined
    if(open==='chapter')close()
    summarize()
  }
  function close(){
    if(open==='dates'&&panel.contains(document.activeElement))action('dates').focus({preventScroll:true})
    action('dates').setAttribute('aria-expanded','false')
    open=undefined
    panel.hidden=true
    locator?.dispose();locator=undefined
    body.replaceChildren()
    for(const el of root.querySelectorAll('[data-action=dates],[data-action=places],[data-action=notes],[data-action=help],[data-action=settings],[data-action=stories]'))el.removeAttribute('aria-pressed')
    summarize()
  }
  function display(mode:Panel){
    close()
    panel.hidden=false
    open=mode
    summarize()
    get('.j-heading b').textContent=mode==='chapter'&&guide?guide.journey.place:heading[mode]
    for(const el of root.querySelectorAll('[data-action="'+mode+'"]'))el.setAttribute('aria-pressed','true')
    if(mode==='places')places()
    else if(mode==='dates')body.innerHTML=dateList(list,state.selected)
    else if(mode==='settings')settings()
    else if(mode==='stories')contents()
    else if(mode==='chapter'&&guide){
      body.innerHTML=chapterNotes(guide)
      const select=get<HTMLSelectElement>('.j-pages select')
      select.onchange=()=>{if(guide)jumpChapter(guide.journey.id,Number(select.value))}
    }
    else if(mode==='notes')body.innerHTML=notes(reader.active(),active().map,state.sheet)
    else if(mode==='place'&&mark){
      const trail=index.trail(mark,reader.active().year)
      const story=stories.find(j=>j.id===trail.chosen.key)
      const year=reader.active().year
      const at=story?.chapters.findIndex(({reading:r})=>r.left.year===year||r.right?.year===year)
      body.innerHTML=placeNotes(trail,reader.active(),story&&chapterOf(story,at??0))
    }
    else body.innerHTML=usage(touch)
    body.scrollTop=0
    if(mode==='dates'){
      action('dates').setAttribute('aria-expanded','true')
      const year=body.querySelector<HTMLButtonElement>('button[aria-current="date"]')
      year?.scrollIntoView({block:'center'})
      year?.focus({preventScroll:true})
    }
  }
  function toggle(mode:Panel){if(open===mode)close();else display(mode)}
  function labelsFor(){
    labelBox.replaceChildren()
    dots=reader.active().stops.map(site=>{
      const el=document.createElement('button')
      el.dataset.place=site.id
      el.textContent=site.name
      el.hidden=true
      labelBox.append(el)
      return {site,el}
    })
    labelBox.hidden=!labels
    action('labels').setAttribute('aria-pressed',String(labels))
  }
  function locate(point:Destination,info=true){
    forget()
    mark=point
    const target=fit(point)
    if(active().map){
      target.pitch=1.565;target.yaw=0;target.lift=0;target.range=Math.max((reader.active().plate?.overview??0)*.55,230,target.range*2.3)
    }
    fly(target)
    if(info&&innerWidth>860)display('place')
    else close()
    address(false)
  }
  function labelsUpdate(v:View,pick?:{x:number,y:number}){
    if(labelBox.hidden&&!pick)return
    const r=state.selected,side=r.right?(r.active===0?0:1):-1
    const rects:{x:number,y:number}[]=[]
    let nearest:Destination|undefined,range=42
    for(const {site,el} of dots){
      const q=project(v.vp,site.x,camera.flat(site.x,site.z)+(active().map?0:Math.min(34,site.range*.19)),site.z)
      const x=q.x,y=q.y
      const valid=v.d<16500&&q.depth>0&&x>=0&&x<=innerWidth&&y>0&&y<innerHeight&&
        (side<0||(x<innerWidth*state.split?0:1)===side)
      if(pick){
        const dist=Math.hypot(x-pick.x,y-pick.y)
        if(valid&&dist<range){nearest=site;range=dist}
        continue
      }
      if(!valid||y<93||y>innerHeight-155||x<70||x>innerWidth-70||rects.some(p=>Math.abs(x-p.x)<170&&Math.abs(y-p.y)<46)){
        el.hidden=true;continue
      }
      el.hidden=false
      el.style.transform='translate('+x.toFixed(1)+'px,'+(y-11).toFixed(1)+'px) translate(-50%,-100%)'
      rects.push({x,y})
    }
    return nearest
  }
  camera.onPick=(x,y)=>{
    if(root.hidden){root.hidden=false;return}
    if(open){close();return}
    const site=labelsUpdate(camera.view,{x,y})
    if(site)locate(site)
  }
  camera.onManual=()=>{if(!mark)return;mark=undefined;if(open==='place')close();else summarize()}
  camera.onTourEnd=()=>address()
  let openToken=0
  async function change(r:Reading,next?:Guide){
    const token=++openToken
    const id=setTimeout(()=>{if(!state.scrubbing&&state.pending&&token===openToken)show('Preparing '+date(primary(r).year)+'…',15000)},220)
    const done=await reader.open(r)
    clearTimeout(id)
    if(token!==openToken)return
    show('')
    if(!done){scrub.refresh();show(state.error||'Could not open this view',5500);scrub.play(false);return}
    if(next){
      const same=guide?.journey===next.journey
      const reframe=!same||guide?.chapter.framing!==next.chapter.framing
      guide=next;lastView=undefined;mark=undefined
      if(!same)state.sheet=next.journey.sheet??'auto'
      state.split=next.chapter.split
      if(reframe)fly(fit(viewpoint(next)))
      if(innerWidth>960&&innerHeight>630||open==='chapter')display('chapter')
      else close()
    }else if(guide&&!shows(guide,r))forget()
    scrub.refresh()
    summarize()
    if(open==='place'&&!mark)close()
    else if(open==='places'||open==='notes'||open==='place'||open==='dates'||open==='stories')display(open)
    labelsFor()
    address(!next||!camera.flight)
    return true
  }
  function jumpChapter(id:string,index:number){
    const story=stories.find(j=>j.id===id)
    if(!story)return
    scrub.play(false)
    const next=chapterOf(story,(index+story.chapters.length)%story.chapters.length)
    void change(next.chapter.reading,next)
  }
  function visit(index:number){
    const entry=list[index],r=pending()
    if(!entry)return
    const next=frameFor(entry,primary(r).map)
    void change(choose(r,next))
  }
  const scrub=bindScrubber(root,reader,visit,()=>address())
  scrub.refresh();labelsFor()
  if(guide&&innerWidth>960&&innerHeight>630)display('chapter')
  else summarize()
  document.title=caption(state.selected)
  async function copy(){
    const url=linkTo(camera,reader,mark,true,guide)
    try{await navigator.clipboard.writeText(url.href);show('View link copied')}
    catch{history.replaceState(null,'',url);show('This view is in the address bar. Copy the URL to share it.',4800)}
  }
  function handle(key:string){
    const r=pending()
    if(!['prev','next','play','fold','labels','pan-drag','orbit-drag'].includes(key))scrub.play(false)
    switch(key){
      case 'home':mark=undefined;forget();close();fly(fit(defaultView(reader.active())));address(false);break
      case 'pan-drag':case 'orbit-drag':dragMode(key==='orbit-drag');break
      case 'north':camera.abort();camera.goal.yaw-=Math.atan2(Math.sin(camera.goal.yaw),Math.cos(camera.goal.yaw));break
      case 'guide':close();camera.tour(fit(guide?viewpoint(guide):mark??reader.active().stops[0]??mapView));break
      case 'orbit':mark=undefined;forget();close();camera.orbit();break
      case 'plan':planView();if(innerWidth<680)close();break
      case 'in':camera.zoom(.62);break
      case 'out':camera.zoom(1/.62);break
      case 'dates':case 'places':case 'stories':case 'notes':case 'settings':case 'help':toggle(key);break
      case 'chapter':if(guide)toggle('chapter');else if(mark)toggle('place');break
      case 'chapter-back':case 'chapter-next':if(guide)jumpChapter(guide.journey.id,guide.index+(key==='chapter-next'?1:-1));break
      case 'reset-view':if(guide){fly(fit(viewpoint(guide)));if(innerWidth<=960)close()}break
      case 'close':close();break
      case 'copy':void copy();break
      case 'fold':{
        const folded=root.classList.toggle('folded')
        action(key).title=folded?'Expand timeline':'Collapse timeline'
        action(key).setAttribute('aria-label',action(key).title)
        break
      }
      case 'paper':{
        const curr=primary(r)
        const entry=match(list,curr)
        if(!entry.plate||entry.paperOnly)return
        const next=choose(r,{...curr,map:!curr.map})
        if(!curr.map){
          lastView={...camera.current}
          if(entry.plate.overview){
            const target=fit(paperView(entry.plate.overview))
            if(Math.max(Math.abs(lastView.x),Math.abs(lastView.z))<7200){target.x=lastView.x;target.z=lastView.z}
            fly(target)
          }else if(Math.max(Math.abs(lastView.x),Math.abs(lastView.z))>850||lastView.range>3300)fly(fit(mapView))
          else fly({...camera.goal,range:Math.max(camera.goal.range,310),pitch:1.565,yaw:0,lift:0})
        }else if(lastView){fly(lastView);lastView=undefined}
        void change(next)
        break
      }
      case 'compare':close();void change(compare(r,list));break
      case 'left':case 'right':if(r.right)void change({...r,active:key==='left'?0:1});break
      case 'labels':labels=!labels;labelsFor();break
    }
  }
  body.addEventListener('keydown',e=>{
    if(open!=='dates'||e.ctrlKey||e.altKey||e.metaKey)return
    const items=[...body.querySelectorAll<HTMLButtonElement>('[data-pick]')]
    const i=items.indexOf(e.target as HTMLButtonElement)
    if(i<0)return
    const next:Record<string,number>={ArrowUp:i-1,ArrowLeft:i-1,ArrowDown:i+1,ArrowRight:i+1,Home:0,End:items.length-1}
    if(!Object.hasOwn(next,e.key))return
    e.preventDefault();e.stopPropagation()
    items[clamp(next[e.key],0,items.length-1)].focus()
  })
  root.addEventListener('click',async e=>{
    const el=(e.target as HTMLElement).closest('button')
    if(!el)return
    const id=el.dataset.place,key=el.dataset.action
    const sheet=el.dataset.sheet
    if(sheet==='wide'||sheet==='city'||sheet==='auto'){
      state.sheet=sheet
      root.querySelectorAll<HTMLButtonElement>('button[data-sheet]').forEach(button=>
        button.setAttribute('aria-pressed',String(button.dataset.sheet===sheet)))
      address()
      return
    }
    if(el.dataset.story){jumpChapter(el.dataset.story,Number(el.dataset.chapterIndex??0));return}
    if(el.dataset.mapPair){
      const year=Number(el.dataset.mapPair)
      for(const j of stories.filter(s=>s.id==='maps'||s.id==='region')){
        const at=j.chapters.findIndex(({reading:r})=>r.left.map&&r.left.year===year&&r.right?.year===year&&!r.right.map)
        if(at!==-1){jumpChapter(j.id,at);break}
      }
      return
    }
    if(el.dataset.pick){
      const entry=list.find(p=>p.year===Number(el.dataset.pick))
      if(!entry)return
      close()
      action('dates').focus({preventScroll:true})
      scrub.play(false)
      visit(list.indexOf(entry))
      return
    }
    if(el.dataset.visit){
      scrub.play(false)
      const i=list.findIndex(page=>page.year===Number(el.dataset.visit))
      if(i!==-1)visit(i)
      return
    }
    if(id){
      if(el.dataset.date&&Number(el.dataset.date)!==active().year){
        const dest=list.find(entry=>entry.year===Number(el.dataset.date))
        if(!dest)return
        scrub.play(false)
        if(!await change(choose(pending(),frameFor(dest))))return
      }
      const item=reader.active().stops.find(s=>s.id===id)
      if(item){scrub.play(false);locate(item)}
    }else if(key)handle(key)
  })
  addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return
    const key=e.key.toLowerCase()
    if(key==='escape'){
      if(root.hidden)root.hidden=false
      else if(open)close()
      else if(camera.flight)camera.abort()
      else if(state.selected.right)handle('compare')
      else scrub.play(false)
      return
    }
    if(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)return
    if(key==='h'){root.hidden=!root.hidden;return}
    if(key==='['||key===']'){scrub.next(key==='['?-1:1);return}
    const keys:Record<string,string>={y:'dates',t:'stories',c:'compare',l:'labels',g:'orbit',r:'home','+':'in','=':'in','-':'out','?':'help','/':'places'}
    if(keys[key]){e.preventDefault();handle(keys[key])}
  })
  const scale=get('.j-scale'),scaleBar=get('.j-scale i'),scaleText=get('.j-scale span'),loc=get('.j-location')
  const compass=get('[data-action=north] svg')
  const earthPin=get('.j-earth-pin')
  function orbitalLabel(v:View){
    // The viewer must lie above the tangent at the pin. This also hides
    // the pin on the far side of the ellipsoid when the earth is rotated.
    const visible=v.d>28500&&v.eye[1]>0&&!open&&!state.selected.right&&!camera.touring
    if(!visible){if(!earthPin.hidden)earthPin.hidden=true;return}
    const q=project(v.vp,0,0,0)
    const ok=q.depth>0&&q.y>112&&q.y<innerHeight-180&&q.x>55&&q.x<innerWidth-86
    if(earthPin.hidden===ok)earthPin.hidden=!ok
    if(ok){
      earthPin.style.transform='translate('+q.x.toFixed(2)+'px,'+q.y.toFixed(2)+'px)'
      earthPin.style.opacity=String(clamp((v.d-28500)/24000))
    }
  }
  let uiTick=0,reported=''
  function update(v:View,dt:number){
    scrub.tick(dt)
    if(root.hidden)return
    if(state.scrubbing)return
    if(state.orbital&&state.error&&reported!==state.error)show(state.error,5500)
    reported=state.error
    labelsUpdate(v)
    orbitalLabel(v)
    compass.style.transform='rotate('+v.yaw+'rad)'
    if(uiTick>0){uiTick-=dt;return}
    uiTick=.075
    if(open==='settings'){
      const a=get<HTMLInputElement>('#j-pitch'),b=get<HTMLInputElement>('#j-yaw')
      if(document.activeElement!==a)a.value=String(Math.round(camera.goal.pitch*180/Math.PI))
      if(document.activeElement!==b)b.value=String(Math.round(Math.atan2(-Math.sin(camera.goal.yaw),Math.cos(camera.goal.yaw))*180/Math.PI))
      get('#j-degrees').textContent=a.value+'°'
      get('#j-bearing').textContent=((+b.value+360)%360)+'°'
    }
    if(locator)locator.update(v.target[0],v.target[2],v.d,v.yaw)
    const metresPerPx=2*Math.tan(v.fov*.5)*v.d/innerHeight
    const max=metresPerPx*(innerWidth<600?78:112)
    const unit=10**Math.floor(Math.log10(max))
    const range=unit*(max/unit>=5?5:max/unit>=2?2:1)
    scale.hidden=v.d>2200000
    scaleBar.style.width=range/metresPerPx+'px'
    scaleText.textContent=range>=1000?(range/1000).toLocaleString('en')+' km':+range.toFixed(2)+' m'
    const decimal=v.d<800?5:v.d<13000?4:v.d<120000?3:2
    loc.textContent=v.d>120000?'Earth　·　'+Math.round(v.d/1000).toLocaleString('en')+' km':coordinates(v.latitude,v.longitude,decimal)
  }
  return {update,change,root,scrub,handle,locate}
}
