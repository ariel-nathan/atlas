import type { Game } from './game'
import {icon,button} from './icons'
import {ages,seasons,dateText,dayText,clockText,type News} from './simulation'
import {tradingPartners} from './history'
import {goods} from './economy'
import type {Resident} from './residents'
import {clamp} from './math'

export const compact=(v:number)=>v>=1e9?(v/1e9).toFixed(2)+'B':v>=1e6?(v/1e6).toFixed(1)+'M':v>=10000?(v/1e3).toFixed(1)+'k':Math.round(v).toLocaleString('en-US')
export const upper=(s:string)=>s?s[0].toUpperCase()+s.slice(1):''
export const num=(n:number)=>n.toLocaleString('en-US',{maximumFractionDigits:0})
const price=(v:number)=>v.toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:2})
export const titleFor:Record<string,string>={
  places:'Settlements',people:'Residents',overview:'Settlement',market:'Economy',tech:'Knowledge',book:'Chronicle',powers:'Intervene',settings:'Settings',help:'Field guide',person:'Resident',building:'Building',weather:'Local weather',world:'Earth',calendar:'Go to a year'
}
export const newsIcon=(n:News)=>({power:'spark',village:'town',person:'people',trade:'trade',building:'hammer',weather:'storm',discovery:'tech'})[n.kind]
const section=(name:string,note='')=>`<h3>${name}<small>${note}</small></h3>`
const stat=(name:string,amount:string|number)=>`<div class="stat"><span>${name}</span><b>${amount}</b></div>`
const meter=(name:string,value:number,color='var(--gold)')=>`<div class="meter"><div>${name}<span>${Math.round(value)}%</span></div><i><b style="width:${clamp(value,0,100)}%;background:${color}"></b></i></div>`
const row=(doWhat:string,i:string,title:string,caption='',right='')=>`<button class="row" data-do="${doWhat}">${i?icon(i,17):''}<span>${title}${caption?`<small>${caption}</small>`:''}</span>${right?`<b>${right}</b>`:''}${icon('right',14)}</button>`
const chip=(act:string,i:string,label:string,on=false)=>`<button class="chip${on?' on':''}" data-do="${act}">${i?icon(i,16):''}${label}</button>`
const info=(text:string)=>`<p class="info">${text}</p>`
const empty=(text:string)=>`<p class="empty">${text}</p>`
const status=(p:Resident)=>p.died!==null?'Died '+dateText(p.died):p.left!==null?'Moved away':p.job+' · '+p.age
const placeNames:Record<string,string>={home:'Residence',workshop:'Workshop',market:'Marketplace',temple:'Sanctuary',hall:'Town hall',granary:'Granary',school:'School',mill:'Mill',mine:'Quarry',dock:'River docks',farm:'Farmhouse'}
export function placeTitle(kind:string,era:number){
  if(!era)return kind==='home'?'Shelter':kind==='hall'?'Gathering place':kind==='temple'?'Ritual site':kind==='dock'?'Fishing camp':'Camp'
  if(era===1&&kind==='temple')return 'Shrine'
  return placeNames[kind]||upper(kind)
}
export function listPeople(g:Game,query:string){
  const term=query.trim().toLowerCase()
  const rows=g.town.people.filter(p=>!term||(p.name+' '+p.job+' '+p.traits.join(' ')+' '+p.activity).toLowerCase().includes(term))
  return rows.map(p=>row('person:'+p.id,'follow',p.name,p.job+' · '+p.age,p.speed>.1?'Walking':'')).join('')||empty('No matching residents.')
}
export function listPlaces(g:Game,query:string){
  const term=query.trim().toLowerCase()
  const rows=g.town.world.sites.filter(s=>s.population>0&&(!term||(s.name+' '+s.culture+' '+s.polity+' '+ages[s.era]).toLowerCase().includes(term)))
  return rows.map(s=>row('land:'+s.id,s.id===g.town.site.id?'check':'location',s.name,s.geography,ages[s.era])).join('')||empty('No matching inhabited settlements in this year.')
}
function family(g:Game,p:Resident){
  const member=(id:number,label:string)=>{
    const q=g.town.village.getPerson(id)
    return q?row('person:'+id,'',q.name,status(q),label):''
  }
  const group=(ids:number[],label:string)=>ids.map(id=>member(id,label)).join('')
  const kin=group(p.parents,'Parent')+(p.partner!==null?member(p.partner,'Spouse'):'')+group(p.children,'Child')
  const siblings=new Set<number>()
  for(const id of p.parents)for(const q of g.town.village.getPerson(id)?.children??[])if(q!==p.id)siblings.add(q)
  return section('Family tree')+(kin+group([...siblings],'Sibling')||empty('No recorded relatives here.'))+
    (p.friends.length?section('Friends',String(p.friends.length))+group(p.friends,'Friend'):'')
}
export function personBody(g:Game,p:Resident,tab:string){
  const archived=p.died!==null||p.left!==null
  const self=`<div class="bio"><div class="headspace"></div><div><h2>${p.name}</h2><span>${status(p)}${archived?' · '+p.age:''}</span></div></div>
  <div class="tabs">${['Life','Family','Memories'].map(t=>chip('tab:'+t,'',t,tab===t)).join('')}</div>`
  if(tab==='Family')return self+family(g,p)
  if(tab==='Memories')return self+section('Life events')+p.memories.map(m=>`<div class="entry">${icon('book',15)}<span>${m}</span></div>`).join('')+info('Born '+dateText(p.born)+'.')
  const home=g.town.layout.plots[p.home]
  return self+(archived?info(p.activity):`<div class="task"><strong>${p.activity}</strong><small>${p.purpose}</small></div>
    <div class="actions">${chip('follow','follow',g.camera.following?'Following':'Follow',g.camera.following)}
    ${chip('goHomePlot','home','Visit home')}</div>`)+
    section('Personality')+`<div class="tags">${p.traits.map(t=>`<span>${t}</span>`).join('')}</div>`+
    info(p.ambition)+
    section('Wellbeing')+`<div class="meters">${meter('Health',p.health,'#82ceb0')}${meter('Energy',p.energy,'#a7caf8')}${meter('Hunger',p.hunger,'#d99469')}${meter('Happiness',p.happiness)}</div>`+
    section('Livelihood')+stat('Occupation',p.job)+stat('Skill',Math.round(p.skill)+'/100')+stat('Savings',price(p.wealth))+
    stat('Food at home',price(p.food)+' rations')+stat('Household',home?placeTitle(home.kind,g.town.site.era)+' '+(home.id+1):'Shared')+stat('Born',dateText(p.born))
}
export function panelContent(g:Game,name:string,tab:string){
  const t=g.town,p=g.person,site=t.site,a=t.climate,m=t.market
  const total=t.people.length
  const done=t.progress.filter(n=>n>=1).length
  const active=t.world.sites.filter(s=>s.population>0)
  const historyEntries=(global:boolean)=>{
    const items=global?t.world.events:g.timeline.model.chronicle(site.id,t.year)
    return items.slice(0,24).map(event=>`<div class="entry"><time>${dateText(event.year)}</time><span>${event.text}</span></div>`).join('')||empty('No earlier events recorded.')
  }
  switch(name){
    case 'person':return p?personBody(g,p,tab):empty('Select a resident to see their life.')
    case 'building':{
      const id=g.selectedPlot??0,b=t.layout.plots[id]
      if(!b)return ''
      const residents=t.people.filter(q=>q.home===id)
      const workers=t.people.filter(q=>q.workplace===id&&q.home!==id)
      return `<h2>${placeTitle(b.kind,t.site.era)} ${id+1}</h2>`+info(site.name+' · '+ages[site.era])+
        meter('Construction',t.progress[id]*100)+stat('Footprint',Math.round(b.w*b.d)+' m²')+
        (residents.length?section('Household',String(residents.length))+residents.map(q=>row('person:'+q.id,'people',q.name,status(q))).join(''):'')+
        (workers.length?section('Workforce',String(workers.length))+workers.map(q=>row('person:'+q.id,'',q.name,status(q))).join(''):'')+
        (!workers.length&&!residents.length?info('Community space shared by residents.'):'')
    }
    case 'places':
    case 'people':{
      const residents=name==='people'
      return `<div class="summary">${residents?num(total)+' residents in '+site.name:num(active.length)+' inhabited regions'}</div>
      <label class="search">${icon('search',16)}<input autocomplete="off" id="filter" aria-label="${residents?'Search residents':'Search settlements'}" placeholder="${residents?'Find a name, role or activity':'Find a place, society or era'}"></label>`+
      (residents?chip('random','dice','Follow someone'):chip('globe','globe','View Earth'))+
      `<div id="list">${residents?listPeople(g,''):listPlaces(g,'')}</div>`
    }
    case 'overview':{
      const roles=new Map<string,number>()
      for(const q of t.people)roles.set(q.job,(roles.get(q.job)??0)+1)
      return `<h2>${site.name}</h2>`+info(site.geography+' · '+ages[site.era])+
        stat('Local population',num(total))+stat('Buildings',done+' / '+t.layout.plots.length)+stat('Housing capacity',m.housing)+
        stat('Food supply',m.foodDays.toFixed(1)+' days')+
        section('Region',site.geography)+stat('Society',site.polity)+stat('Regional population',compact(site.population))+
        stat('Specialty',upper(site.specialty))+stat('Staple',upper(site.staple))+
        stat('Founded',dateText(site.founded))+info(site.tradition)+row('open:people','people','Browse residents')+
        section('Occupations')+[...roles.entries()].sort((x,y)=>y[1]-x[1]).map(([job,n])=>stat(job,n)).join('')+
        section('Construction')+(m.projects.map(r=>row('plot:'+r.plot,'hammer',placeTitle(r.kind,site.era)+' '+(r.plot+1),'',Math.round(r.progress*100)+'%')).join('')||empty('All available plots are built.'))
    }
    case 'market': {
      return stat('Food supply',m.foodDays.toFixed(1)+' days')+stat('Treasury',num(m.treasury))+
        meter('Crop health',m.cropHealth*100,'#97cb93')+
        section('Inventory','Price per unit')+
        `<div class="inventory"><div><span>Goods</span><span>Stock</span><span>Net / day</span><span>Price</span></div>${goods.map(k=>{
          const net=m.netPerDay[k]
          return `<div><span>${upper(k)}</span><b>${num(m.stock[k])}</b><b class="${net>0?'gain':net<0?'loss':''}">${net>=.5?'+':''}${num(net)}</b><span>${m.prices[k].toFixed(2)}</span></div>`
        }).join('')}</div>`+
        info('One food unit feeds an adult for a day. Prices respond to local supply, purchases and trade.')+
        section('Recent shipments')+(m.tradeLog.slice(0,6).map(s=>stat((s.direction==='export'?'To ':'From ')+s.partner,num(s.quantity)+' '+s.good)).join('')||empty('Next exchange expected in '+Math.ceil(m.nextTradeMinutes)+' minutes.'))+
        section('Trading partners')+tradingPartners(t.world,site.id).map(x=>stat(x.name,upper(x.good)+' · '+num(x.distance)+' km')).join('')+
        chip('routes','trade','Trade routes on Earth')
    }
    case 'tech':return section('Local research')+(m.nextTech?meter(m.nextTech,100*m.research):info('All current discoveries are in use.'))+
      info('Scholarship and skilled work advance local knowledge. Discoveries affect production and resilience.')+
      (m.tech.length?section('Applied here')+m.tech.map(k=>stat(k,icon('check',14))).join(''):'')+
      section('Regional knowledge',ages[site.era])+`<div class="tags">${[...site.technology].reverse().map(k=>`<span>${k}</span>`).join('')}</div>`+
      section('Customs')+info(site.tradition)
    case 'book':
      return `<div class="tabs">${['Local','Region','World'].map(k=>chip('tab:'+k,'',k,k===tab)).join('')}</div>`+
        (tab==='Local'?t.news.map(n=>`<button class="entry" data-do="${n.person?'person:'+n.person:'open:overview'}">${icon(newsIcon(n),16)}<span><small>${clockText(n.hour)} · ${dayText(n.day)} ${dateText(n.year)}</small>${n.text}</span></button>`).join('')||empty('Local events will appear as the simulation runs.'):historyEntries(tab==='World'))
    case 'weather':
      return `<h2>${Math.round(a.temperature)}°C · ${a.weather}</h2>`+info(seasons[a.season]+' in '+site.name)+
        stat('Local time',clockText(t.hour))+stat('Date',dayText(t.day)+' '+dateText(t.year))+
        meter('Cloud cover',a.cloud*100)+meter('Wind',a.wind*100)+meter('Precipitation',a.precipitation*100)+
        (t.extraWeather?info('Weather override · '+Math.ceil(t.weatherLeft)+' minutes left.'):'')+
        section('Local forecast')+Array.from({length:6},(_,i)=>{
          const day=t.dayOfYear+i+1,c=t.weather.at(t.year+Math.floor(day/365),day%365,14)
          return stat(dayText(day),c.weather+' · '+Math.round(c.temperature)+'°C')
        }).join('')+chip('open:powers','spark','Change conditions')
    case 'powers':
      return info('Your choices affect households, food, work and trade in '+site.name+'.')+section('Weather','6 local hours')+
        `<div class="choices">${[['sun','Clear'],['rain','Rain'],['storm','Storm'],['snow','Snow'],['cloud','Fog'],['sun','Drought']].map(([i,n])=>chip('weather:'+n,i,n,t.extraWeather===n)).join('')}</div>`+
        row('natural','rewind','Resume natural weather')+section('People')+
        row('welcome','people','Welcome 12 migrants','Families will need work, food and homes.')+
        section('Natural disasters')+info('Each event draws on stores and may damage homes or injure residents.')+
        `<div class="choices">${['Flood','Wildfire','Earthquake','Blizzard'].map(k=>chip('hazard:'+k,'',k)).join('')}</div>`+
        (tab.startsWith('confirm')?`<div class="confirm">${info('Trigger '+tab.slice(7).toLowerCase()+' in '+site.name+'?')}${chip('impact:'+tab.slice(7),'storm','Trigger event',true)} ${chip('tab:','close','Cancel')}</div>`:'')
    case 'world':return `<h2>${compact(t.world.population)} people</h2>`+
      info('Regional population estimates across an alternate Earth in '+dateText(t.year)+'.')+
      stat('Inhabited regions',active.length)+stat('Trading routes',t.world.routes.length)+
      stat('Political centers',new Set(active.map(s=>s.capitalId)).size)+
      chip('allRoutes','trade',g.showAllRoutes?'Hide global routes':'Show global routes',g.showAllRoutes)+
      section('Most populous regions')+[...active].sort((a,b)=>b.population-a.population).slice(0,12).map(s=>row('land:'+s.id,'location',s.name,s.geography,compact(s.population))).join('')+
      row('open:places','globe','All settlements')
    case 'settings':
      return section('Simulation')+stat('World seed',g.timeline.model.seed)+
      row('save','save','Save current world','Keep one snapshot in this browser')+
      (g.lastSave?row('load','rewind','Load saved world',g.lastSave.name+' · '+dateText(g.lastSave.town.year)):'')+
      row('confirmNew','dice','Generate another history','Same location and year with a new seed')+
      (tab==='new'?`<div class="confirm">${info('Unsaved progress will be replaced.')}${chip('new','dice','Create world',true)} ${chip('tab:','close','Cancel')}</div>`:'')+
      section('Display','Raw WebGPU')+`<div class="choices">${[[.7,'Light'],[1,'Native'],[1.4,'High']].map(([v,label])=>chip('detail:'+v,'',String(label),Math.abs(g.detail-Number(v))<.03)).join('')}</div>`+
      row('metrics','chart','Performance overlay','',g.showMetrics?'On':'Off')+
      row('sound',g.sound.enabled?'sound':'mute','Ambient sound','',g.sound.enabled?'On':'Off')+
      row('full','full','Toggle fullscreen')+row('hide','eye','Hide interface','Press H to bring it back')+
      row('open:help','help','Field guide')+`<a href="/globe/credits.txt" target="_blank" rel="noopener">Earth imagery credits</a>`
    case 'calendar':return info('Choose a year from 50,000 BCE to 2026 CE.')+
      `<form id="year-form"><input aria-label="Year" name="year" required type="number" min="1" max="50000" value="${Math.abs(t.year)}"><select aria-label="Era" name="era"><option ${t.year<0?'selected':''}>BCE</option><option ${t.year>0?'selected':''}>CE</option></select><button class="chip on">Go</button></form>`+
      section('Time travel')+info('Drag the timeline to explore. Each age has equal space. Local societies can develop at different rates.')+
      info('Within 32 years of the current date, forward jumps advance living families. Visited years retain recent snapshots for this session. Larger jumps generate a new local population.')+
      row('year:-1','prev','Previous year')+row('year:1','next','Next year')
    default:return section('Explore')+
      stat('Travel between scales','Scroll or pinch')+stat('Pan','Drag or WASD')+stat('Turn and tilt','Right-drag')+stat('Rotate','Q / E')+
      stat('Follow a resident','Click or F')+stat('Inspect a building','Click')+stat('Zoom into an area','Double-click')+
      section('Shortcuts')+stat('Play or pause','Space')+stat('Change speed','1 – 7')+stat('Earth view','G')+stat('Return to town','R')+stat('Residents','P')+stat('Ambient sound','M')+stat('Hide interface','H')+stat('Close panel','Esc')+
      section('How Atlas works')+info('This is a seeded alternate history. Earth uses modern satellite maps. Population and trade are regional estimates. In the current settlement, each visible person has a home, a routine and relationships.')+
      info('One real second advances one minute at 1×. Annual speeds model seasonal production and individual life events. Choose a year for a distant historical jump.')+
      row('open:calendar','time','Go to a year')
  }
}