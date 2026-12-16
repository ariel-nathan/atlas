import {startDay,startMinute,type HistoricalScene} from './amboise/history.ts'
import {Climate,type Conditions,type Weather} from './climate.ts'
import {Economy,type EconomyState} from './economy.ts'
import {HistoryModel,MIN_YEAR,MAX_YEAR,tradingPartners,type Site,type WorldState} from './history.ts'
import {createLayout,type Layout} from './layout.ts'
import {Village,type Context,type VillageState} from './residents.ts'
import {clamp} from './math.ts'

export const DEFAULT_SEED=7283
export const YEAR_MINUTES=365*1440
export const ages=['Paleolithic','Neolithic','Bronze Age','Classical','Medieval','Early Modern','Industrial','Modern']
export const seasons=['Spring','Summer','Autumn','Winter']
export const dateText=(year:number)=>Math.abs(Math.round(year)||1).toLocaleString('en-US',{useGrouping:year<=-10000})+(year<1?' BCE':' CE')
export function dayText(day:number){
  let d=((Math.floor(day)%365)+365)%365
  const durations=[31,28,31,30,31,30,31,31,30,31,30,31]
  let i=0
  while(d>=durations[i])d-=durations[i++]
  return (d+1)+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i]
}
export function clockText(hour:number){
  const minutes=Math.floor(hour*60+1e-6)%1440
  return [Math.floor(minutes/60),minutes%60].map(n=>String(n).padStart(2,'0')).join(':')
}
export const roundedYear=(v:number)=>clamp(Math.round(v),MIN_YEAR,MAX_YEAR)||1
export function getSite(world:WorldState,id:string,origin?:Site){
  const site=world.sites.find(s=>s.id===id)
  if(site?.population)return site
  const home=site||origin
  const score=(s:Site)=>home?(home.lat-s.lat)**2+(((home.lon-s.lon+540)%360)-180)**2:0
  return world.sites.filter(s=>s.population>0).sort((a,b)=>score(a)-score(b))[0]
}
export interface News {
  text:string;year:number;day:number;hour:number;kind:'village'|'person'|'weather'|'trade'|'building'|'discovery'|'power';person?:number
}
export interface Snapshot {
  version:1; seed:number; siteId:string; year:number; day:number; minutes:number;seconds:number
  village:VillageState; economy:EconomyState;news:News[];startYear:number;count:number;generation:number
  weather:Weather|null;weatherLeft:number;impactDay:number;hazard?:Settlement['hazard'];migrationRemainder?:number
}
function countFor(site:Site){
  return [35,47,60,71,75,82,93,106][site.era]
}
export class Settlement {
  model:HistoryModel
  site:Site
  world:WorldState
  layout:Layout
  weather:Climate
  village:Village
  market:Economy
  day=220
  minutes=870
  seconds=0
  startYear:number
  generation:number
  news:News[]=[]
  extraWeather:Weather|null=null
  weatherLeft=0
  impactDay=-1
  migrationRemainder=0
  onIntervene?:()=>void
  hazard?:{kind:NonNullable<Conditions['disaster']>['kind'];severity:number;until:number}
  climate!:Conditions
  private context:Context
  private economicEvent=(text:string)=>{
    this.note(text,/import|export|trade|caravan|sold|cargo|market|delivered/i.test(text)?'trade'
      :/built|home|construct|ready|repair|complet/i.test(text)?'building'
      :/learn|research|unlock|discover|develop|adopt|knowledge/i.test(text)?'discovery':'village')
  }
  get year(){return this.world.year}
  get hour(){return this.minutes/60}
  get dayOfYear(){return this.day%365}
  get people(){return this.village.people}
  get progress(){return this.market.progress}
  get trade(){return clamp(this.market.tradeLog.length*.035+this.site.prosperity/155,.14,1)}
  constructor(model:HistoryModel,world:WorldState,site:Site,saved?:Snapshot,scene?:HistoricalScene){
    this.site=site;this.model=model;this.world=world
    this.startYear=saved?.startYear??world.year
    const {era,seed,region,residents}=site
    this.generation=saved?.generation??(seed^Math.imul(this.startYear,19733))>>>0
    if(scene){this.day=startDay;this.minutes=startMinute}
    this.layout=scene?.plan??createLayout(seed,era,region,saved?.count??countFor(site))
    this.weather=new Climate(seed+(scene?1:0),region,site.lat,site.lon)
    this.market=new Economy(seed,era,region,residents,this.layout.plots,site)
    this.market.setPartners(scene?.partners??tradingPartners(world,site.id))
    // A distant historical seek samples a new cohort. Annual advances retain IDs.
    const residentSeed=world.year===1250&&site.id==='valmont'?seed:this.generation
    this.village=new Village(this.layout,residentSeed,era,region,world.year,saved?0:residents,seed)
    this.context={hour:14.5,day:this.day,year:this.year,season:1,weather:'Clear',progress:this.progress,
      work:this.market.work.bind(this.market),buyFood:this.market.buyFood.bind(this.market),
      treat:this.market.buyMedicine.bind(this.market),tradition:site.tradition,
      jobDemand:this.market.jobDemand.bind(this.market),event:(text,id)=>this.note(text,'person',id)}
    if(saved)this.restore(saved)
    else{
      this.sync()
      this.market.step(0,this.economicContext())
      this.impact()
    }
  }
  note(text:string,kind:News['kind']='village',person?:number){
    if(this.news[0]?.text===text&&this.news[0].day===this.day)return
    this.news.unshift({year:this.year,day:this.day,hour:this.hour,text,kind,person})
    if(this.news.length>100)this.news.pop()
  }
  private sync(){
    const c=this.weather.at(this.year,this.dayOfYear,this.hour)
    if(this.extraWeather&&this.weatherLeft>0){
      c.weather=this.extraWeather
      const storm=c.weather==='Storm'
      const rain=c.weather==='Rain'||storm||c.weather==='Snow'
      c.precipitation=rain?storm?1:.72:0
      c.cloud=rain?.93:c.weather==='Drought'?.02:.09
      c.wind=storm?.98:rain?.42:.24
      c.fog=rain?.31:c.weather==='Fog'?.9:.035
      if(c.weather==='Drought')c.temperature+=9
      if(c.weather==='Snow')c.temperature=Math.min(-1,c.temperature)
    }
    if(this.hazard&&this.seconds<this.hazard.until)c.disaster=this.hazard
    else if(this.impactDay===this.day&&this.hazard)c.disaster=undefined
    this.climate=c
    const ctx=this.context
    ctx.hour=this.hour;ctx.year=this.year;ctx.day=this.day;ctx.season=c.season;ctx.weather=c.weather
    ctx.progress=this.progress;ctx.tradition=this.site.tradition
  }
  private economicContext(){
    return {hour:this.hour,day:this.day,year:this.year,season:this.climate.season,weather:this.climate.weather,
      population:this.people.length,event:this.economicEvent}
  }
  private impact(){
    if(this.impactDay===this.day)return
    this.impactDay=this.day
    const d=this.weather.at(this.year,this.dayOfYear,this.hour).disaster
    if(d)this.disaster(d.kind,d.severity,true)
  }
  disaster(kind:string,severity=.58,natural=false){
    if(!natural)this.onIntervene?.()
    this.hazard={kind:kind as NonNullable<Conditions['disaster']>['kind'],severity,until:this.seconds+(natural?Math.max(120,1440-this.minutes):120)}
    this.climate.disaster=this.hazard
    this.market.disaster(kind,severity)
    this.village.disaster(severity*.80)
    this.market.step(0,this.economicContext())
    this.note(kind+' struck '+this.site.name+'. Households are assessing their losses.','weather')
  }
  setWeather(weather:Weather|null){
    this.onIntervene?.()
    this.extraWeather=weather;this.weatherLeft=weather?360:0
    this.sync()
    this.note(weather?weather+' conditions set for six hours.':'Natural weather patterns resumed.','power')
  }
  welcome(count=12){
    this.onIntervene?.()
    this.village.migrate(count)
    this.market.step(0,this.economicContext())
    this.note(count+' new arrivals entered '+this.site.name+'.','power')
  }
  private switchYear(next:number){
    const world=this.model.at(next)
    const site=getSite(world,this.site.id,this.site)
    const previousEra=this.site.era
    this.world=world;this.site=site
    if(previousEra!==site.era){
      // Replace streets and buildings as a unit but keep family identities,
      // household accounts, stored goods and the public treasury.
      const households=this.village.snapshot(),warehouse=this.market.snapshot()
      this.layout=createLayout(site.seed,site.era,site.region,countFor(site))
      this.market=new Economy(site.seed,site.era,site.region,this.people.length,this.layout.plots,site)
      const modern=this.market.snapshot()
      Object.assign(modern,{
        stock:warehouse.stock,prices:warehouse.prices,net:warehouse.net,previous:warehouse.previous,
        stress:warehouse.stress,soil:warehouse.soil,treasury:warehouse.treasury,tradeLog:warehouse.tradeLog,
        day:this.day,hour:this.hour,year:this.year
      })
      this.market.restore(modern)
      this.village=new Village(this.layout,site.seed,site.era,site.region,next,0,site.seed)
      Object.assign(this.context,{
        work:this.market.work.bind(this.market),buyFood:this.market.buyFood.bind(this.market),
        treat:this.market.buyMedicine.bind(this.market),jobDemand:this.market.jobDemand.bind(this.market)
      })
      this.sync()
      this.village.rehouse(households,this.context)
      this.note(this.site.name+' entered the '+ages[site.era]+' era. Households settled into new streets.','building')
    }
    this.market.setPartners(tradingPartners(world,site.id))
  }
  step(dt:number){
    if(!(dt>0))return
    this.seconds+=dt*(this.layout.historical?60:1);this.minutes+=dt;this.weatherLeft=Math.max(0,this.weatherLeft-dt)
    if(this.weatherLeft<=0)this.extraWeather=null
    if(this.minutes>=1440-1e-8){
      this.minutes=Math.max(0,this.minutes-1440);this.day++
      if(!this.dayOfYear)this.switchYear(this.year===-1?1:Math.min(MAX_YEAR,this.year+1))
      this.dailyMigration()
    }
    this.sync()
    this.impact()
    this.village.step(dt,this.context)
    this.market.step(dt,this.economicContext())
  }
  private dailyMigration(){
    if(this.day%5!==0)return
    const room=this.market.housing-this.people.length
    const stressed=this.market.foodDays<.75||this.market.hardship>.65
    const movement=stressed?-Math.min(4,Math.ceil(this.people.length*.008)):
      this.market.foodDays>=2&&room>1?Math.min(room,1+Math.floor(this.site.prosperity/45)):0
    if(movement)this.village.migrate(movement)
  }
  /** Advance a full year, with the same people, relationships and stored goods. */
  yearTurn(){
    if(this.year>=MAX_YEAR)return false
    const next=this.year===-1?1:this.year+1
    this.hazard=undefined
    this.day+=365
    this.switchYear(next)
    this.weatherLeft=0;this.extraWeather=null;this.sync()
    // Select the most severe sampled hazard instead of reapplying one event
    // on every step of the year. The visual clock stays at the same season.
    let disaster=this.climate.disaster
    for(let day=1;day<365;day+=7){
      const d=this.weather.at(this.year,day,12).disaster
      if(d&&(!disaster||d.severity>disaster.severity))disaster=d
    }
    if(disaster)this.disaster(disaster.kind,disaster.severity,true)
    this.impactDay=this.day
    this.village.advanceYear(this.context)
    this.market.advanceYear(this.economicContext(),this.people)
    const pressure=this.site.migrationRate/1000
    const stressed=this.market.foodDays<.5 || this.market.hardship>.73
    const count=this.people.length
    this.migrationRemainder+=clamp(pressure*count,-4,5)
    let move=Math.trunc(this.migrationRemainder)
    this.migrationRemainder-=move
    if(stressed)move=-Math.ceil(count*.018)
    // Regional migration offsets very small cohorts. A deserted site may
    // be resettled while its wider catchment is still populated.
    if(this.site.population>0&&count<this.site.residents*.72){
      if(count<20)move=18
      else if(!stressed)move=Math.max(move,Math.min(6,Math.ceil((this.site.residents*.76-count)*.15)))
    }
    if(move){
      this.village.migrate(move)
      this.market.step(0,this.economicContext())
    }
    return true
  }
  snapshot():Snapshot{
    return {version:1,seed:this.model.seed,siteId:this.site.id,year:this.year,day:this.day,minutes:this.minutes,
      seconds:this.seconds,village:this.village.snapshot(),economy:this.market.snapshot(),news:structuredClone(this.news),
      startYear:this.startYear,count:this.layout.plots.length,generation:this.generation,weather:this.extraWeather,
      weatherLeft:this.weatherLeft,impactDay:this.impactDay,hazard:this.hazard?{...this.hazard}:undefined,migrationRemainder:this.migrationRemainder}
  }
  private restore(s:Snapshot){
    this.day=s.day;this.minutes=s.minutes;this.seconds=s.seconds
    this.news=structuredClone(s.news);this.market.restore(s.economy);this.village.restore(s.village)
    this.hazard=s.hazard?{...s.hazard}:undefined;this.migrationRemainder=s.migrationRemainder??0
    this.weatherLeft=s.weatherLeft;this.extraWeather=s.weather;this.impactDay=s.impactDay;this.sync()
  }
}

export const keyOf=(id:string,y:number)=>id+'/'+y
/** Bounded session archive. Travel keeps visited populations without holding
 * geometry or WebGPU resources for every historical point in the archive. */
export class Timeline {
  readonly model:HistoryModel
  current:Settlement
  private archive=new Map<string,Snapshot>()
  constructor(seed=DEFAULT_SEED,id='valmont',year=1250,save?:Snapshot,scene?:HistoricalScene){
    this.model=new HistoryModel(seed)
    const world=scene?.world??this.model.at(roundedYear(year))
    this.current=new Settlement(this.model,world,getSite(world,id),save,scene)
    this.watch()
  }
  private watch(){
    this.current.onIntervene=()=>{
      for(const [key,s] of this.archive){
        if(s.siteId===this.current.site.id&&s.year>this.current.year)this.archive.delete(key)
      }
    }
  }
  record(){
    const t=this.current,k=keyOf(t.site.id,t.year)
    this.archive.delete(k)
    this.archive.set(k,t.snapshot())
    // Keep annual checkpoints close to the playhead, decimate the rest.
    // A recent year can be reconstructed by replaying the last few turns.
    let weight=0
    for(const [id,s] of [...this.archive].reverse()){
      const age=Math.abs(t.year-s.year)
      const sparse=s.siteId===t.site.id&&age>7&&s.year%(age>35?10:4)!==0
      if((sparse&&s.year!==s.startYear)||weight>14700){this.archive.delete(id);continue}
      weight+=s.village.people.length+(s.village.dead.length+s.village.emigrants.length)*.64
    }
    while(this.archive.size>60)this.archive.delete(this.archive.keys().next().value!)
  }
  remembered(id:string,year:number){return this.archive.has(keyOf(id,year))}
  locate(year:number,id:string){
    const world=this.model.at(roundedYear(year))
    const site=getSite(world,id,this.current.site)
    const cache=this.archive.get(keyOf(site.id,world.year))
    if(this.current.year===world.year&&this.current.site.id===site.id)return this.current
    if(cache)return new Settlement(this.model,world,site,cache)
    // Short seeks use the latest preceding checkpoint. This also covers
    // a rewind into a decade that was fast-forwarded in a single jump.
    const active=this.current
    let previous:Snapshot|undefined
    for(const s of this.archive.values())if(s.siteId===site.id&&s.year<world.year&&
       (!previous||s.year>previous.year))previous=s
    const useLive=active.site.id===site.id&&active.year<world.year&&(!previous||active.year>=previous.year)
    const baseYear=useLive?active.year:previous?.year
    if(baseYear!==undefined&&world.year-baseYear<=32){
      const checkpoint=useLive?active.snapshot():previous!
      const past=this.model.at(baseYear)
      const replay=new Settlement(this.model,past,getSite(past,site.id),checkpoint)
      while(replay.year<world.year)if(!replay.yearTurn())break
      if(replay.year===world.year)return replay
    }
    return new Settlement(this.model,world,site)
  }
  enter(next:Settlement){
    if(this.current!==next){this.record();this.current=next;this.watch()}
  }
  year(){
    if(this.current.year===MAX_YEAR)return false
    this.record()
    if(!this.current.yearTurn()){
      this.current=this.locate(this.current.year===-1?1:this.current.year+1,this.current.site.id)
      this.watch()
    }
    return true
  }
}
