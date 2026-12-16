import type { Game } from './game'
import {icon,button as btn} from './icons'
import {bindTimeline,speedChoices,timebar} from './timebar'
import {panelContent,titleFor,listPlaces,listPeople,compact,newsIcon,num} from './panels'
import {dateText,dayText,clockText,seasons,ages} from './simulation'
import {createPortrait} from './portrait'
import type { Weather } from './climate'
import {dot,clamp,project,latlon} from './math'
import type {View} from './camera'
import type {Site} from './history'
import {clockRates,bindQuarter,quarterBar} from './amboise/scrub'
import {metresAcross,AMBOISE} from './earth/geodesy'
import {instant} from './amboise/quarter'
import {startMinute,firstDay} from './amboise/history'
import {extraViews} from './amboise/notes'
import './ui.css'
import './amboise/guide.css'
const byId=(id:string)=>document.getElementById(id)!
function text(id:string,content:string){
  const elem=byId(id)
  if(elem.textContent!==content)elem.textContent=content
}
function html(id:string,content:string){
  const elem=byId(id)
  if(elem.dataset.html!==content){elem.innerHTML=content;elem.dataset.html=content}
}
const actions=[
  ['globe','globe','View Earth · G'],['people','people','Residents · P'],['overview','town','Settlement'],
  ['market','market','Economy'],['tech','tech','Knowledge'],['book','book','Chronicle'],['powers','spark','Intervene']
]
const eraStops=[-24000,-5200,-1700,150,1250,1610,1875,2026]
const weatherIcon:Record<Weather,string>={Clear:'sun',Cloudy:'cloud',Storm:'storm',Rain:'rain',Fog:'cloud',Snow:'snow',Drought:'sun'}
const stats=[['people','Residents','people'],['town','Completed buildings','overview'],['grain','Food rations','market'],['wood','Wood in storage','market']]
const archiveActions=[...actions.slice(0,4),['places','layers','Historic landmarks'],['book','time','Town journal'],['sources','book','History and sources']]
function shell(quarter:boolean){
  return `<div id="orbitalMarkers"></div>
    <div id="shadows"></div>
    <div id="label"></div>
    <header>
      <div id="identity" class="glass">
        <button data-do="home" class="brand" data-tip="Return to settlement · R" aria-label="Atlas home"><img alt="" src="/atlas.svg"><b>ATLAS</b></button>
        <div class="line"></div>
        <button data-do="places" class="where" aria-label="${quarter?'Explore Amboise':'Choose settlement'}">
          <span><strong id="siteName"></strong><small id="place"></small></span>${icon('down',15)}
        </button>
      </div>
      <div id="supplies" class="glass">${stats.map(([i,name,action],index)=>`<button data-do="${action}" data-tip="${name}" aria-label="${name}">${icon(i,18)}<b id="stat${index}"></b></button>`).join('')}</div>
      <div id="conditions" class="glass">
        <button data-do="weather" class="atmos" aria-label="Local weather" data-tip="Local weather">
          <span id="solar"></span><span><strong id="degrees"></strong><small id="season"></small></span>
        </button><div class="line"></div>
        <button id="sound" data-do="sound" aria-label="Toggle sound" data-tip="Ambient sound · M"></button>
        ${btn('settings','sliders','Settings',19)}
      </div>
    </header>
    <nav class="glass" id="tools">${(quarter?archiveActions:actions).map(([name,i,tip],j)=>`${j===1||j===6?'<i></i>':''}${btn(name,i,tip,21,j===6?'magic':'')}`).join('')}</nav>
    <aside id="directions">
      <button class="compass glass" data-do="north" aria-label="Face north" data-tip="Face north">
        <svg viewBox="0 0 60 60" id="rose">
          <g fill="none" stroke="#ebe6d1" opacity=".5">${Array.from({length:32},(_,i)=>`<path d="M30 5v${i%4===0?4:1.8}" transform="rotate(${i*11.25} 30 30)"/>`).join('')}</g>
          <path d="M30 16 37 36 30 32 23 36Z" fill="#f7dc9f"/>
          <path d="m30 32 6 5-6 9-6-9Z" fill="#ede9d6" opacity=".55"/>
          <circle cx="30" cy="30" r="1.5" fill="#192128"/>
          <circle cx="30" cy="8" r="6" fill="#1b2527"/>
          <text x="30" y="11.8" text-anchor="middle" font-size="10" fill="#f6dfa4" font-weight="700">N</text>
        </svg>
      </button>
      <div class="glass steps">${btn('in','plus','Zoom in',19)}<i></i>${btn('out','minus','Zoom out',19)}</div>
      ${btn('home','crosshair','Center settlement · R',19,'glass recenter')}
    </aside>
    <div id="stream"></div>
    <div id="utilities">
      ${quarter?'<div id="scale" aria-label="Map scale at the center of the view"><i></i><span></span></div>':''}
      <button id="follow" class="glass" data-do="random" data-tip="Follow a resident · F">${icon('follow',18)} Follow a life</button>
      ${btn('help','help','Field guide · ?',18,'glass')+btn('full','full','Full screen',17,'glass')}
    </div>
    <aside id="panel" class="glass" hidden>
      <div class="panelTop"><strong id="panelTitle"></strong><button id="expandBio" data-do="expandBio" aria-expanded="false" aria-controls="detail">Details ${icon('down',14)}</button>${btn('close','close','Close · Esc',18)}</div>
      <div id="detail"></div><div id="portrait"></div>
    </aside>
    <div id="metrics" class="glass"></div>
    <div id="notice" role="status"></div>
    <div id="pop" class="glass" hidden></div>
    <footer id="transport" class="glass">
      <div class="controls">
        <button id="toggle" data-do="pause" aria-label="Pause simulation" data-tip="Play or pause · Space"></button>
        <button id="speed" data-do="speed" aria-label="Simulation speed" data-tip="Simulation speed"></button>
        <div class="line"></div>
        <button data-do="calendar" id="now" data-tip="${quarter?'Choose a date':'Go to a year'}" aria-label="${quarter?'Choose a date':'Go to a year'}"><strong id="year"></strong><small id="date"></small></button>
      </div>
      ${quarter?quarterBar():timebar()}
    </footer>
    <div id="tooltip" role="tooltip"></div>`
}
export class HUD {
  g:Game
  root=document.createElement('section')
  panel=''
  tab=''
  private pop=''
  private toastToken=0
  private preview!:(y:number)=>void
  private portrait?:ReturnType<typeof createPortrait>
  private bust=document.createElement('canvas')
  private lastPortrait=''
  private lastDetails=0
  private markerYear=NaN
  private points:{s:Site;el:HTMLButtonElement;dot:HTMLElement}[]=[]
  private labelId=-1
  private tooltip?:HTMLElement
  private previousOrbital=false
  private pressed=false
  constructor(game:Game){this.g=game}
  start(){
    this.root.id='hud'
    this.root.innerHTML=shell(!!this.g.scene)
    if(this.g.scene){
      this.root.classList.add('history')
      // Prepare the portrait pipelines before the first camera movement.
      this.portrait=createPortrait(this.g.engine.device,this.g.engine.format,this.bust)
    }
    document.getElementById('app')!.appendChild(this.root)
    this.root.addEventListener('click',e=>{
      const node=(e.target as HTMLElement).closest<HTMLElement>('[data-do]')
      if(node){void this.action(node.dataset.do!);if(node.tagName==='BUTTON')node.blur()}
    })
    this.root.addEventListener('pointerover',e=>{
      const item=(e.target as HTMLElement).closest<HTMLElement>('[data-tip]')
      if(this.tooltip===item)return
      this.tooltip=item??undefined
      const tip=byId('tooltip')
      tip.classList.remove('show')
      if(!item||window.matchMedia('(pointer:coarse)').matches)return
      tip.innerText=item.dataset.tip||''
      const rect=item.getBoundingClientRect()
      const offset=rect.y<90?rect.bottom+8:rect.top-38
      let x=rect.x+(rect.width-tip.offsetWidth)/2
      let y=offset
      if(item.closest('#tools')){x=rect.right+13;y=rect.top+(rect.height-30)/2}
      if(item.closest('#directions')){x=rect.left-tip.offsetWidth-11;y=rect.top+(rect.height-30)/2}
      tip.style.left=clamp(x,6,innerWidth-tip.offsetWidth-6)+'px'
      tip.style.top=y+'px'
      tip.classList.add('show')
    })
    this.root.addEventListener('pointerout',e=>{
      if(this.tooltip&&!this.tooltip.contains(e.relatedTarget as Node)){
        this.tooltip=undefined;byId('tooltip').classList.remove('show')
      }
    })
    this.root.addEventListener('pointerdown',()=>{this.pressed=true})
    addEventListener('pointerup',()=>{this.pressed=false})
    addEventListener('pointercancel',()=>{this.pressed=false})
    this.root.addEventListener('input',e=>{
      if((e.target as HTMLElement).id!=='filter')return
      const q=(e.target as HTMLInputElement).value
      byId('list').innerHTML=this.panel==='places'?listPlaces(this.g,q):listPeople(this.g,q)
    })
    this.root.addEventListener('submit',e=>{
      e.preventDefault()
      if((e.target as HTMLElement).id==='date-form'){
        const data=new FormData(e.target as HTMLFormElement)
        const [hour,minute]=String(data.get('time')).split(':').map(Number)
        this.close();this.g.setTime(Number(data.get('day'))*1440+hour*60+minute)
      }
      if((e.target as HTMLElement).id==='year-form'){
        const data=new FormData(e.target as HTMLFormElement)
        const y=Number(data.get('year'))*(data.get('era')==='CE'?1:-1)
        this.close();void this.g.seek(y)
      }
    })
    this.preview=this.g.scene?bindQuarter(this.g):bindTimeline(y=>{this.popover('');void this.g.seek(y)},y=>this.g.preview(y))
    this.refresh()
  }
  escape(){
    if(this.g.hidden){this.g.hidden=false;this.refresh()}
    else if(this.pop)this.popover('')
    else if(this.panel)this.close()
    else if(this.g.orbital)this.g.goHome()
    else this.g.clearSelection()
  }
  toast(message:string){
    clearTimeout(this.toastToken)
    const n=byId('notice');n.innerText=message;n.classList.add('show')
    this.toastToken=window.setTimeout(()=>n.classList.remove('show'),3000)
  }
  close(){
    if(this.panel==='person'||this.panel==='building')this.g.clearSelection()
    this.panel=''
    byId('panel').hidden=true
    this.root.classList.remove('open')
    this.popover('')
    this.refresh()
  }
  open(name:string){
    if(name!=='person'&&name!=='building')this.g.clearSelection()
    this.popover('')
    this.tab=name==='person'?'Life':name==='book'?'Local':''
    this.panel=name
    const panel=byId('panel')
    panel.classList.toggle('resident',name==='person')
    panel.classList.remove('expanded')
    byId('expandBio').setAttribute('aria-expanded','false')
    this.root.classList.add('open')
    byId('panel').hidden=false
    this.updatePanel(true)
    this.refresh()
  }
  toggle(name:string){this.panel===name?this.close():this.open(name)}
  updatePanel(reset=false){
    if(!this.panel)return
    const el=byId('detail')
    if(!reset&&el.contains(document.activeElement)&&document.activeElement?.tagName==='INPUT')return
    const g=this.g,t=g.town,p=g.person
    const scroll=el.scrollTop
    const labels:Record<string,string>={calendar:'Choose a date',places:'Explore Amboise',building:'Site notes',book:'Town journal',person:'Simulated resident'}
    text('panelTitle',g.scene&&labels[this.panel]||titleFor[this.panel]||'Atlas')
    const content=panelContent(g,this.panel,this.tab)
    if(el.dataset.html!==content)html('detail',content)
    if(this.panel==='person'&&p){
      const key=[t.generation,p.id,p.age,p.job].join(':')
      if(!this.portrait)this.portrait=createPortrait(g.engine.device,g.engine.format,this.bust)
      const holder=el.querySelector('.headspace')
      if(holder&&!holder.contains(this.bust))holder.appendChild(this.bust)
      if(key!==this.lastPortrait||reset){
        this.portrait.draw(p,t.site.era,t.site.region)
        this.lastPortrait=key
      }
    }else this.lastPortrait=''
    el.scrollTop=reset?0:scroll
    this.lastDetails=performance.now()
  }
  popover(name:string){
    const el=byId('pop')
    this.pop=name
    el.hidden=!name
    if(name==='speed')el.innerHTML=`<h3>Simulation speed</h3>${(this.g.scene?clockRates:speedChoices).map(([rate,label],i)=>`<button class="speedrow ${i===this.g.speedIndex?'on':''}" data-do="rate:${i}"><b>${rate}</b>${label}${i===this.g.speedIndex?icon('check',15):''}</button>`).join('')}`
  }
  async action(command:string){
    const [action,param]=command.split(':')
    const g=this.g,c=g.camera,t=g.town
    byId('tooltip').classList.remove('show')
    if(action!=='speed')this.popover('')
    switch(action){
      case 'open':this.open(param);break
      case 'close':this.close();break
      case 'expandBio':{
        const full=byId('panel').classList.toggle('expanded')
        byId('expandBio').setAttribute('aria-expanded',String(full))
        if(!full)byId('detail').scrollTop=0
        break
      }
      case 'tab':this.tab=param;this.updatePanel(true);break
      case 'globe':g.orbital?g.goHome():g.goGlobe();break
      case 'home':g.goHome();break
      case 'in':c.zoom(.61);break
      case 'out':c.zoom(1.63);break
      case 'north':c.wantedYaw=g.scene?AMBOISE.convergence:0;c.wantedPitch=.83;if(g.orbital)c.center(t.site);break
      case 'view':{
        const view=extraViews[param]
        if(!view||!g.scene)break
        this.close();g.clearSelection();c.center(t.site);c.home()
        ;[c.tx,c.tz,c.goal,c.wantedYaw,c.wantedPitch]=view
        break
      }
      case 'records':this.open('book');this.tab='History';this.updatePanel(true);break
      case 'record':this.close();g.setTime(Number(param)*1440+Math.floor(t.minutes));break
      case 'day':g.setTime(Number(param)*1440+Math.floor(t.minutes));break
      case 'hour':this.close();g.setTime(t.day*1440+Number(param));break
      case 'resetDay':this.close();g.setTime(firstDay*1440+startMinute);break
      case 'jump':this.close();g.setTime(Math.floor(instant(t))+Number(param)*1440);break
      case 'land':this.close();await g.seek(t.year,param,'land');break
      case 'era':await g.seek(eraStops[+param]);break
      case 'year':await g.seek((t.year+Number(param))||Number(param));break
      case 'pause':g.pause();break
      case 'speed':this.popover(this.pop?'':'speed');break
      case 'rate':g.setSpeed(+param);break
      case 'person':g.follow(+param);break
      case 'plot':g.visitPlot(+param);break
      case 'goHomePlot':if(g.person)g.visitPlot(g.person.home);break
      case 'follow':
        if(c.following){c.following=false;this.updatePanel()}
        else if(g.person)g.follow(g.person.id)
        break
      case 'random':if(g.orbital)await g.seek(t.year,t.site.id,'land');else g.randomResident();break
      case 'routes':g.goGlobe();g.showAllRoutes=true;break
      case 'allRoutes':g.showAllRoutes=!g.showAllRoutes;this.updatePanel();break
      case 'natural':t.setWeather(null);this.updatePanel();break
      case 'weather':if(param){t.setWeather(param as Weather);this.updatePanel()}else this.toggle('weather');break
      case 'welcome':t.welcome();this.toast('12 newcomers arrived in '+t.site.name);break
      case 'hazard':this.tab='confirm'+param;this.updatePanel();byId('detail').scrollTop=byId('detail').scrollHeight;break
      case 'impact':t.disaster(param,.72);this.tab='';this.close();this.toast(param+' hit '+t.site.name);break
      case 'save':await g.save();break
      case 'load':await g.load();break
      case 'new':await g.newWorld();break
      case 'confirmNew':this.tab='new';this.updatePanel();break
      case 'detail':g.detail=Number(param);g.resize();this.updatePanel();break
      case 'metrics':g.showMetrics=!g.showMetrics;this.updatePanel();break
      case 'sound':{
        const enabled=await g.sound.toggle()
        this.toast(enabled?'Ambient sound on':'Ambient sound off')
        this.updatePanel();break
      }
      case 'full':
        try{if(document.fullscreenElement)await document.exitFullscreen()
        else await document.documentElement.requestFullscreen()}catch{this.toast('Fullscreen is unavailable in this browser.')}
        break
      case 'hide':this.close();g.hidden=true;break
      default:if(titleFor[action])this.toggle(action)
    }
    this.refresh()
  }
  refresh(){
    if(!this.root.isConnected)return
    const g=this.g,t=g.town,m=t.market,a=t.climate
    const orbit=g.orbital
    this.root.classList.toggle('hiddenUI',g.hidden)
    this.root.classList.toggle('orbital',orbit)
    if(this.previousOrbital!==orbit){
      this.previousOrbital=orbit
      const btn=byId('tools').querySelector('button')!
      btn.innerHTML=icon(orbit?'home':'globe',21)
      btn.dataset.tip=orbit?'Return to town · G':'View Earth · G'
      btn.setAttribute('aria-label',btn.dataset.tip)
      byId('follow').innerHTML=orbit?icon('location',18)+' Enter settlement':icon('follow',18)+' Follow a life'
    }
    text('siteName',t.site.name);text('place',t.site.geography)
    if(orbit&&!g.scene){
      html('stat0',compact(t.world.population));html('stat1',String(t.world.sites.filter(s=>s.population>0).length))
      const a=byId('stat0').parentElement!,b=byId('stat1').parentElement!
      a.dataset.do='world';b.dataset.do='places'
      a.dataset.tip='World population';b.dataset.tip='Inhabited regions'
    }else{
      const a=byId('stat0').parentElement!,b=byId('stat1').parentElement!
      a.dataset.do='people';b.dataset.do='overview'
      a.dataset.tip=stats[0][1];b.dataset.tip=stats[1][1]
      html('stat0',num(t.people.length))
      html('stat1',String(t.progress.filter(v=>v>=1).length))
      text('stat2',num(m.stock.food));text('stat3',num(m.stock.wood))
    }
    html('solar',icon(a.daylight<.4&&a.weather==='Clear'?'moon':weatherIcon[a.weather],23))
    text('degrees',Math.round(a.temperature)+'°C');text('season',seasons[a.season])
    html('sound',icon(g.sound.enabled?'sound':'mute',18))
    const year=g.scene?t.year:g.seeking??t.year
    const seek=g.scene?g.seeking:undefined
    text('year',dateText(year))
    text('date',dayText(seek===undefined?t.day:Math.floor(seek/1440))+' · '+clockText(seek===undefined?t.hour:(seek%1440)/60))
    this.preview(year)
    html('toggle',icon(g.paused?'play':'pause',20))
    byId('toggle').setAttribute('aria-label',g.paused?'Play simulation':'Pause simulation')
    html('speed',(g.scene?clockRates:speedChoices)[g.speedIndex][0]+icon('down',13))
    for(const b of byId('tools').querySelectorAll('button'))b.classList.toggle('active',b.dataset.do===this.panel)
    byId('metrics').hidden=!g.showMetrics
    if(g.showMetrics)text('metrics',`WebGPU  ·  ${g.fps} fps  ·  ${g.engine.canvas.width} × ${g.engine.canvas.height}  ·  ${t.people.length} agents`)
    const feed=byId('stream')
    const last=t.news[0]
    if(g.scene){
      html('stream',`<button class="feed" data-do="sources">${icon('book',18)}<span><small>Historical reconstruction</small>Amboise · 1495</span>${icon('right',15)}</button>`)
    }else if(orbit){
      html('stream',`<button class="feed" data-do="world">${icon('globe',17)}<span><small>Earth · ${dateText(t.year)}</small>${num(t.world.population)} people</span>${icon('right',15)}</button>`)
    }else if(last){
      html('stream',`<button class="feed" data-do="${last.person?'person:'+last.person:'book'}">${icon(newsIcon(last),17)}<span><small>${clockText(last.hour)} · ${t.site.name}</small>${last.text}</span>${icon('right',15)}</button>`)
    }else{
      html('stream',`<button class="feed" data-do="overview">${icon('flag',17)}<span><small>${ages[t.site.era]} · ${t.site.name}</small>${t.site.polity}</span>${icon('right',15)}</button>`)
    }
    feed.hidden=this.pop!==''
    if(this.panel&&!this.pressed&&performance.now()-this.lastDetails>850&&
      !['settings','help','places','people','sources','calendar'].includes(this.panel))this.updatePanel()
  }
  private markers(view:View){
    const layer=byId('orbitalMarkers')
    if(view.mix<.45){
      if(!layer.hidden)layer.hidden=true
      return
    }
    layer.hidden=false
    const g=this.g,t=g.town
    if(this.markerYear!==t.year||this.points[0]?.s.seed!==t.world.sites.find(s=>s.population)?.seed){
      layer.replaceChildren()
      this.points=t.world.sites.filter(s=>s.population).map(s=>{
        const el=document.createElement('button')
        el.className='pin';el.dataset.do='land:'+s.id
        el.setAttribute('aria-label','Visit '+s.name)
        el.innerHTML=`<i></i><span>${s.name}</span>`
        g.camera.bindMarker(el)
        layer.append(el)
        return {el,s,dot:el.querySelector('i')!}
      })
      this.markerYear=t.year
    }
    const filled:{x:number;y:number}[]=[]
    const points=this.points
    const active=t.site.id
    for(let step=0;step<2;step++){
      for(const {s,el} of points){
        const main=s.id===active
        if(main!==(step===0))continue
        const n=latlon(s.lat,s.lon)
        const facing=dot(view.planetEye,n)
        if(g.scene?view.eye[1]<0:facing<1.01){el.hidden=true;continue}
        const q=g.scene?project(view.vp,0,6,0):project(view.planetVP,...n)
        if(q.depth<0||q.x<5||q.x>innerWidth-5||q.y<65||q.y>innerHeight-86){el.hidden=true;continue}
        el.hidden=false
        el.style.transform=`translate3d(${q.x}px,${q.y}px,0)`
        const label=main||(!filled.some(r=>Math.abs(q.x-r.x)<123&&Math.abs(q.y-r.y)<58)&&filled.length<11)
        if(label)filled.push(q)
        el.classList.toggle('lit',label)
        el.classList.toggle('selected',main)
      }
    }
    layer.style.opacity=String(clamp((view.mix-.45)*2))
  }
  position(v:View){
    if(this.g.hidden)return
    const g=this.g, t=g.town
    this.markers(v)
    byId('rose').style.transform='rotate('+(g.scene?v.heading:g.orbital?0:g.camera.yaw)+'rad)'
    if(g.scene){
      const measure=byId('scale')
      const max=metresAcross(v.distance,v.fov,innerHeight,112)
      const base=10**Math.floor(Math.log10(max))
      const size=(max/base>=5?5:max/base>=2?2:1)*base
      const width=Math.round(size*112/max*10)/10+'px'
      if(measure.style.width!==width)measure.style.width=width
      const value=size>=1e3?String(size/1000)+' km':+size.toPrecision(3)+' m'
      if(measure.lastChild!.textContent!==value)measure.lastChild!.textContent=value
    }
    const person=g.person??(g.hovering?t.village.getPerson(g.hovering):undefined)
    const label=byId('label')
    if(!person||g.orbital||person.died!==null||person.left!==null){label.hidden=true;return}
    const height=(person.age<15?1+person.age*.069:2.1)
    const q=project(v.vp,person.x,person.y+height,person.z)
    label.hidden=q.depth<=.3||q.y<125||q.y>innerHeight-75||q.x<45||q.x>innerWidth-45
    if(label.hidden)return
    if(this.labelId!==person.id||label.textContent!==person.name){
      label.innerText=person.name;this.labelId=person.id
    }
    label.style.transform=`translate3d(${q.x}px,${q.y-9}px,0) translate(-50%,-100%)`
  }
}