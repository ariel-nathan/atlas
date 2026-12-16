import type {Layout, Point} from './layout.ts'
import {startDay} from './amboise/history.ts'
import {residentName} from './residents/names.ts'
import {Streets, type Walker} from './residents/travel.ts'
import {Crowd} from './residents/crowd.ts'
import {gathering} from './residents/customs.ts'
import {woodlandStops} from './flora.ts'
import {ambitions, dispositions, duties, jobs, jobWeights, qualities, tools, venues, type Job, type Trade} from './residents/jobs.ts'

export interface Person {
  id:number; name:string; age:number; sex:'F'|'M'
  x:number; y:number; z:number; yaw:number; speed:number
  job:string; activity:string; home:number; workplace:number
  traits:string[]; ambition:string; skill:number; wealth:number
  health:number; hunger:number; energy:number; happiness:number
  partner:number|null; parents:number[]; children:number[]; friends:number[]
  memories:string[]; born:number; died:number|null
}

export interface Context {
  hour:number; day:number; year:number; season:number; weather:string
  work:(job:string, seconds:number, skill:number,site?:string)=>number
  buyFood:(amount:number, budget:number)=>{quantity:number; cost:number}
  treat?:(budget:number)=>{quantity:number; cost:number}
  tradition?:string
  jobDemand:(job:string)=>number
  event:(text:string,id:number)=>void
  progress:number[]
}

type Task = 'work'|'deliver'|'shop'|'eat'|'sleep'|'rest'|'visit'|'learn'|'play'|'shelter'|'heal'|'custom'
export interface Resident extends Person, Walker {
  job:Job
  lineage:number; birthday:number; left:number|null
  food:number; need:number; sociability:number; diligence:number; courage:number
  purpose:string; task:Task; onArrival:string; remaining:number; exit?:Point
  shift:number; worked:number; income:number; lastVisit:number; recipient:number|null
  shipments:number; lastBirth:number; nextMeal:number; lastMilestone:number
  customDay:number; customYear:number
}

export interface VillageState {
  people:Resident[]; dead:Resident[]; emigrants:Resident[]
  day:number; year:number; time:number; sequence:number; lineage:number
  rng:number; newsAt:number; pending:[string,number][]
  deck:Trade[]; built:number[]
  survey?:{era:number;plots:{x:number;z:number;kind:string}[]}
}

const {floor, min, max, abs, hypot, PI, exp} = Math
const clamp = (v:number, low=0, high=100)=>max(low,min(high,v))
const ordinal = (y:number)=>y<0?y+1:y
function shiftYear(year:number,delta:number) {
  const value=ordinal(year)+delta
  return value<=0?value-1:value
}
const yearText = (y:number) => y<1 ? abs(y||1)+' BCE' : y+' CE'
const dependent = (p:Resident) => p.job==='Child' || p.job==='Elder'
const baselineHealth = (p:Resident) => 87+(p.id*73%14)-max(0,p.age-50)*.4
const copyPoint=([x,z]:Point):Point=>[x,z]
/** Explicitly copy each mutable field. Neither the live town nor a later
 * replay can alter the arrays inside an earlier timeline snapshot. */
function copyResident(p:Resident):Resident {
  const q={...p}
  q.traits=p.traits.slice()
  q.parents=p.parents.slice()
  q.children=p.children.slice()
  q.friends=p.friends.slice()
  q.memories=p.memories.slice()
  q.route=p.route.map(copyPoint)
  if(p.exit) q.exit=copyPoint(p.exit)
  return q
}
function copyPopulation(state:VillageState):VillageState {
  return {
    people:state.people.map(copyResident),dead:state.dead.map(copyResident),
    emigrants:state.emigrants.map(copyResident),day:state.day,year:state.year,
    time:state.time,sequence:state.sequence,lineage:state.lineage,rng:state.rng,
    newsAt:state.newsAt,pending:state.pending.map(([text,id])=>[text,id]),
    deck:state.deck.slice(),built:state.built.slice(),
  }
}
const angle=PI*2
const weatherproof = new Set<Job>(['Baker','Teacher','Scholar','Weaver','Healer','Artisan','Merchant','Engineer'])
const workSites:Partial<Record<Job,string>> = {
  Farmer:'the fields', Fisher:'the riverbank', Builder:'the building site',
  Artisan:'the workshop', Trader:'the market', Scholar:'the school', Woodcutter:'the woodland',
  Miner:'the quarry', Healer:'a patient', Herdsman:'pasture', Engineer:'the workshop',
  Teacher:'school', Merchant:'the square', Weaver:'the workshop', Baker:'the ovens',
  Gatherer:'the woodland',
}

/**
 * Positions are in settlement metres. One simulated second corresponds to a
 * minute on the village clock. Transactions occur when a worker reaches the
 * job or a buyer reaches the market. The annual path settles one representative
 * day of transactions while the regional economy accounts for the rest.
 */
export class Village {
  people:Resident[]=[]
  dead:Resident[]=[]
  emigrants:Resident[]=[]
  readonly layout:Layout
  readonly region:string
  readonly era:number
  private streets:Streets
  private crowd:Crowd
  private woodland:Point[]
  private byId=new Map<number,Resident>()
  private names=new Set<string>()
  private day=220
  private year:number
  private time=0
  private sequence=1
  private lineage=0
  private rng:number
  private deck:Trade[]=[]
  private newsAt=0
  private pending:[string,number][]=[]
  private built:number[]
  constructor(layout:Layout,seed:number,era:number,region:string,year:number,population:number,terrainSeed=seed) {
    this.layout=layout
    if(layout.historical)this.day=startDay
    this.streets=new Streets(layout,era)
    this.crowd=new Crowd(layout,era)
    const trees=layout.historical?.timber??woodlandStops(layout,terrainSeed,era,region)
    this.woodland=trees.length?trees:this.streets.outskirts
    this.rng=seed^0x4d83b70b
    this.year=floor(year)
    this.era=era
    this.region=region
    this.lineage=floor(this.rand()*1000)
    const homes=this.streets.homes
    const unfinished=homes.length>=24 ? 3 : homes.length>=14 ? 2 : homes.length>=5 ? 1 : 0
    this.built=homes.slice(0,homes.length-unfinished).map(h=>h.id)
    if (!this.built.length) this.built.push(0)
    this.shuffle(this.built)
    this.foundHouseholds(max(0,floor(population)))
    for(const p of this.people) {
      this.seedFriendship(p)
      this.startDay(p)
    }
    for(let pass=0;pass<7;pass++) this.crowd.solve(this.people,1)
  }
  getPerson(id:number) { return this.byId.get(id) }

  private rand() {
    let u=this.rng=(this.rng+0x6d2b79f5)|0
    u=Math.imul(u^(u>>>15),u|1)
    u^=u+Math.imul(u^(u>>>7),u|61)
    return ((u^(u>>>14))>>>0)/4294967296
  }
  private int(n:number) { return floor(this.rand()*n) }
  private pick<T>(a:readonly T[]):T { return a[this.int(a.length)] }
  private shuffle<T>(a:T[]) {
    for(let i=a.length-1;i>0;--i) {
      const j=this.int(i+1), t=a[i];a[i]=a[j];a[j]=t
    }
  }
  private trade():Trade {
    if(!this.deck.length) {
      jobWeights(this.era).forEach((w,i)=>{
        for(let j=0;j<w;j++) this.deck.push(jobs[i])
      })
      this.shuffle(this.deck)
    }
    return this.deck.pop()!
  }
  private remember(p:Resident, text:string, year=this.year) {
    if(p.memories[0]?.endsWith(text)) return
    p.memories.unshift(yearText(year)+' · '+text)
    if(p.memories.length>16) p.memories.length=16
  }
  private news(c:Context, text:string,id:number) {
    if(this.time<this.newsAt) return
    c.event(text,id)
    this.newsAt=this.time+42
  }
  private create(age:number,sex:'F'|'M',home:number,lineage:number,parents:Resident[]=[], newborn=false) {
    const id=this.sequence++, key=this.int(8192)
    const birthday = newborn ? this.day%365 : this.int(365)
    const born=shiftYear(this.year,-age-(birthday>this.day%365?1:0))
    let name=residentName(this.layout.historical?'touraine':this.region,this.era,sex,lineage,key)
    for(let k=1;this.names.has(name)&&k<=40;k++)
      name=residentName(this.layout.historical?'touraine':this.region,this.era,sex,lineage,key+k)
    if(this.names.has(name)) name+=' '+id
    this.names.add(name)
    const job:Job=age<16 ? 'Child' : age>=66 ? 'Elder' : this.trade()
    const trait=this.pick(dispositions)
    const traits=[trait,this.pick(qualities)]
    const skill=clamp((age<16 ? age*1.5 : min(52,age*.95)+15)+this.rand()*(age<16?5:27))
    const [x,z]=this.streets.door(home,id)
    const p:Resident={
      id, name, age, sex, x, y:this.layout.walkHeight(x,z)+.035, z,
      yaw:this.rand()*angle-PI, speed:0, job, activity:'At home', home,
      workplace:this.streets.workplace(job,id,home), traits,
      ambition:ambitions[job], skill, wealth:age<16?this.rand()*2+.75:1+this.rand()**1.3*11,
      health:clamp(78+this.rand()*22-max(0,age-55)*.48),
      hunger:8+this.rand()*45, energy:49+this.rand()*48, happiness:54+this.rand()*39,
      partner:null, parents:parents.map(q=>q.id), children:[], friends:[], memories:[], born, died:null,
      lineage, birthday, left:null, food:newborn?0:.15+this.rand()*1.25, need:age<6?.54:age<16?.78:1,
      sociability:trait==='Sociable'?.93:trait==='Independent'?.14:.26+this.rand()*.53,
      diligence:trait==='Determined'?1.22:trait==='Patient'?1.12:.86+this.rand()*.22,
      courage:trait==='Adventurous'?.9:trait==='Careful'?.1:this.rand(),
      route:[], leg:0, gait:(.98+this.rand()*.64)*(age<4?.55:age<15?.88:age>60?.79:1),
      lane:(this.era>=2?.85:.28)+this.rand()*.56, steer:0,brake:1,
      probeX:x, probeZ:z, probeTime:0,
      purpose:'Spending time at home', task:'rest', onArrival:'At home', remaining:5,
      shift:(this.rand()-.5)*1.8, worked:80+this.rand()*150, income:0, lastVisit:-this.int(640),
      recipient:null, shipments:0, lastBirth:this.year-100, nextMeal:0, lastMilestone:floor(skill/20),
      customDay:-1, customYear:0,
    }
    p.ambition=this.choseAmbition(p)
    this.people.push(p)
    this.byId.set(id,p)
    for(const parent of parents) {
      parent.children.push(id)
      parent.lastBirth=max(parent.lastBirth,born)
    }
    this.remember(p,parents.length?'Born to '+parents.map(q=>q.name).join(' and '):'Joined the household',born)
    if(age>=16 && job!=='Elder') this.remember(p,'Began working as '+this.article(job),shiftYear(born,16))
    if(job==='Elder') this.remember(p,'Retired from daily work',shiftYear(born,66))
    return p
  }
  private ambition(job:Job){
    if(this.layout.historical){
      if(job==='Miner')return 'Dress stone for a royal building'
      if(job==='Engineer')return 'Keep the mill wheel turning through winter'
    }
    return ambitions[job]
  }
  private article(job:string) {
    if(this.layout.historical&&job==='Miner')return 'a stone worker'
    if(this.layout.historical&&job==='Engineer')return 'a millwright'
    return (/^[aeiou]/i.test(job)?'an ':'a ')+job.toLowerCase()
  }
  private choseAmbition(p:Resident) {
    if(p.job==='Child' || p.job==='Elder') return this.ambition(p.job)
    if(p.traits[0]==='Generous') return 'Share provisions with a hungry neighbor'
    if(p.traits[0]==='Sociable') return 'Build a circle of close friends'
    if(p.traits[0]==='Careful') return 'Save three days of food'
    if(p.traits[0]==='Curious') return 'Master a new skill'
    return this.ambition(p.job)
  }
  private foundHouseholds(count:number) {
    let household=0
    while(this.people.length<count) {
      const room=count-this.people.length
      const lineage=++this.lineage
      const home=this.built[household++%this.built.length]
      if(room<2 || this.rand()<.39) {
        this.create(17+this.int(this.rand()<.91 ? 40 : 60),this.rand()<.5?'F':'M',home,lineage)
        continue
      }
      const motherAge=21+this.int(32), fatherAge=max(19,motherAge+this.int(10)-3)
      const elderAge=motherAge+19+this.int(12)
      const grandparent=room>=3 && this.rand()<.36
        ? this.create(elderAge,this.rand()<.55?'F':'M',home,lineage) : undefined
      const a=this.create(motherAge,'F',home,lineage,grandparent?[grandparent]:[])
      const b=this.create(fatherAge,'M',home,lineage)
      a.partner=b.id;b.partner=a.id
      const marriedFor=min(motherAge-18,fatherAge-18,2+this.int(22))
      const wedding=shiftYear(this.year,-marriedFor)
      this.remember(a,'Married '+b.name,wedding)
      this.remember(b,'Married '+a.name,wedding)
      const kids=min(count-this.people.length,this.pick([0,0,1,1,1,2,2,2,3]))
      const youngest=max(0,motherAge-43)
      const oldest=min(15,marriedFor-1)
      const ages:number[]=[]
      for(let i=0;i<kids && oldest-2*i>=youngest;i++) {
        const limit=i===0 ? oldest : ages[i-1]-2
        if(limit<youngest) break
        const lower=min(limit,youngest+2*(kids-i-1))
        ages.push(lower+this.int(limit-lower+1))
      }
      for(const age of ages){
        const child=this.create(age,this.rand()<.5?'F':'M',home,lineage,[a,b])
        this.remember(a,'Welcomed '+child.name,child.born)
        this.remember(b,'Welcomed '+child.name,child.born)
      }
    }
  }
  private friend(a:Resident,b:Resident) {
    if(a.id===b.id || a.friends.includes(b.id) || a.friends.length>=8 || b.friends.length>=8) return false
    a.friends.push(b.id); b.friends.push(a.id)
    return true
  }
  private seedFriendship(p:Resident) {
    if(p.age<4) return
    for(let k=0;k<12 && p.friends.length<1+p.sociability*2;k++) {
      const q=this.pick(this.people)
      if(q.lineage===p.lineage || q.age<4 || abs(q.age-p.age)>(p.age<16?5:19)) continue
      if(q.job===p.job || (q.age<16)===(p.age<16)) this.friend(p,q)
    }
  }
  private startDay(p:Resident) {
    if(p.age<3) {
      p.activity=p.onArrival='Resting at home';p.remaining=40+this.rand()*60
      return
    }
    const draw=this.rand()
    if(draw<.12) {
      this.shopping(p)
    } else if(draw<.24 || p.job==='Elder') {
      this.visiting(p)
    } else if(draw<.38 && !dependent(p)) {
      const start=this.streets.door(p.workplace,p.id)
      p.x=start[0];p.z=start[1]
      this.delivery(p)
    } else if(p.job==='Child') {
      this.childPlan(p,14.5)
    } else {
      this.working(p,this.layout.historical?2:1)
    }
    // Begin at different phases of a real trip rather than dispatching the
    // whole population from their doorsteps on the first frame.
    if (this.rand()<.58) {
      let length=0
      for(let j=1;j<p.route.length;j++) {
        length+=hypot(p.route[j][0]-p.route[j-1][0],p.route[j][1]-p.route[j-1][1])
      }
      this.streets.walk(p,length*this.rand()/p.gait,p.gait)
    } else {
      this.streets.walk(p,9999,p.gait)
      p.activity=p.onArrival
      p.remaining*=.12+this.rand()*.88
      p.yaw=this.rand()*angle-PI
    }
  }
  private plan(p:Resident,task:Task,to:Point|null,travel:string,doing:string,reason:string,duration:number,inside?:Point) {
    const exit=p.leg>=p.route.length-1 ? p.exit : undefined
    if(to && task!=='sleep' && task!=='shelter') {
      if(inside) inside=this.crowd.book(p,this.people,inside)
      else to=this.crowd.book(p,this.people,to)
    }
    p.task=task;p.remaining=duration;p.onArrival=doing;p.purpose=reason
    p.exit=inside&&to?to:undefined
    p.recipient=null
    if(to && (abs(to[0]-p.x)+abs(to[1]-p.z)>.18 || inside)) {
      this.streets.path(p,to,inside,exit)
      this.crowd.detour(p.route)
      p.activity=travel
    } else {
      if(!to) p.exit=exit
      p.route=[]; p.leg=0; p.speed=0; p.activity=doing
    }
  }
  private working(p:Resident,season:number,progress?:number[]) {
    let to=this.streets.door(p.workplace,p.id+this.int(5)), inside:Point|undefined
    let duty=this.pick(duties[p.job])
    let place=workSites[p.job]??'work'
    const i=p.id+this.int(4)*97
    const s=this.streets
    if(p.job==='Farmer' || p.job==='Herdsman') {
      if(season!==3 && s.gates.length && this.rand()<.79) {
        ;[to,inside]=s.field(i)
      } else {
        place='the granary'
        duty=p.job==='Farmer'?'Sorting stored grain':'Gathering fodder'
      }
      if(p.job==='Farmer' && inside) duty=duties.Farmer[season]??duties.Farmer[1]
    } else if(p.job==='Fisher' && s.river.length) {
      to=s.river[i%s.river.length]
      duty=duties.Fisher[0]
    } else if(p.job==='Gatherer'||p.job==='Woodcutter') {
      to=this.woodland[i%this.woodland.length]
    } else if(this.layout.historical&&p.job==='Builder'&&i%4!==0) {
      const roles=['lodge','yard','stone','port','virtues','garden','hall']
      const k=(Math.floor(i/2)+p.id)%7
      p.workplace=Number(Object.keys(this.layout.historical.sights).find(key=>this.layout.historical!.sights[+key]===roles[k])??p.workplace)
      to=s.door(p.workplace,i)
      duty=['Dressing tuffeau blocks','Stacking timber for the roof','Sorting building stone','Unloading a barge','Fitting oak rafters','Dressing stone for the garden gallery','Cutting slate for the royal works'][k]
      place=['the masons’ lodge','the builders’ yard','the stone racks','the river landing','the Sept Vertus','the king’s garden','the great hall'][k]
    } else if(this.layout.historical&&p.job==='Miner') {
      duty='Sorting quarried stone'
      place='the stone racks'
    } else if(p.job==='Builder') {
      const unfinished=progress?.findIndex(v=>v<1)??-1
      if(unfinished>=0) {
        p.workplace=unfinished; to=s.door(unfinished,i)
        duty=progress![unfinished]>.2?duties.Builder[0]:duties.Builder[2]
      } else {
        p.workplace=this.layout.plots[i%this.layout.plots.length]?.id??p.home
        duty=this.era===0?'Repairing a shelter':duties.Builder[1]
        to=s.door(p.workplace,i)
      }
    } else if (p.job==='Trader' || p.job==='Merchant') {
      to=s.market(i)
    }
    if(this.era===0 && p.job==='Artisan') duty='Crafting stone tools'
    if(this.era<2 && p.job==='Trader') duty='Bartering provisions'
    if(this.era>=6 && p.job==='Builder' && duty===duties.Builder[1]) duty='Repairing a roof'
    let reason=p.wealth<1.5?'Earning enough to eat':p.children.length?'Providing for the household':p.ambition
    if(p.job==='Healer') reason='Caring for neighbors'
    this.plan(p,'work',to,'Walking to '+place,duty,reason,(63+this.rand()*85)*p.diligence,inside)
  }
  private delivery(p:Resident) {
    const stores=this.streets.plotsByKind.granary
    const to=stores?.length && this.rand()<.33 ? this.streets.door(this.pick(stores).id,p.id+this.int(5)) :
      this.streets.market(p.id+this.int(160))
    this.plan(p,'deliver',to,'Carrying '+tools[p.job],'Delivering '+tools[p.job],
      'Taking the day’s work to the community',12+this.rand()*20)
  }
  private shopping(p:Resident) {
    const goal=this.era===0?'the gathering place':'the market'
    this.plan(p,'shop',this.streets.market(p.id+this.int(130)),'Walking to '+goal,
      this.era<2?'Bartering for food':'Buying provisions',p.hunger>45?'Needs a meal':'Replenishing the pantry',
      10+this.rand()*20)
  }
  private visiting(p:Resident) {
    const s=this.streets
    let to=s.benches[this.int(s.benches.length)]
    let subject='neighbors', id:number|null=null
    const options=[...p.friends,...p.children,...p.parents]
    if(p.partner!==null) options.push(p.partner)
    if(options.length && this.rand()<.46) {
      const q=this.byId.get(this.pick(options))
      if(q && q.died===null && q.left===null && q.task!=='sleep' && q.task!=='shelter') {
        const end=q.leg<q.route.length ? q.route[q.route.length-1] : [q.x,q.z]
        to=[end[0],end[1]]
        id=q.id;subject=q.name
      }
    } else if(s.well && this.rand()<.26) {
      const a=this.rand()*angle
      to=[s.well[0]+Math.cos(a)*.68,s.well[1]+Math.sin(a)*.68]
    }
    this.plan(p,'visit',to,'Visiting '+subject,p.job==='Elder'?'Telling stories':'Greeting neighbors',
      p.happiness<52?'Looking for company':'Keeping in touch',22+this.rand()*62)
    p.recipient=id
  }
  private localGathering(p:Resident,c:Context) {
    // Families rotate the hosting duty. Trade, weather, meals and illness can
    // keep someone from attending even if others in the household take part.
    if(!c.tradition || p.age<6 || p.energy<36 || p.customDay===this.day ||
        (this.day+p.lineage)%13!==0 || c.hour<14.5 || c.hour>19.5) return false
    const custom=gathering(c.tradition)
    if(custom.meal && p.food<.13) return false
    const places=this.streets.plotsByKind[custom.venue]
    const to=places?.length?this.streets.door(places[p.lineage%places.length].id,p.id):
      this.streets.benches[p.id%this.streets.benches.length]
    p.customDay=this.day
    this.plan(p,'custom',to,'Meeting the neighbors',custom.action,c.tradition,30+this.rand()*30)
    return true
  }
  private seekHelp(p:Resident) {
    let best=Infinity,provider:Resident|undefined
    for(const q of this.people) {
      if(q===p || q.job!=='Healer' || q.task!=='work' || q.leg<q.route.length) continue
      const d=(p.x-q.x)**2+(p.z-q.z)**2
      if(d<best) {best=d;provider=q}
    }
    const hospice=this.streets.plotsByKind.temple?.[0]?.id??p.home
    const to:Point=provider ? [provider.x,provider.z]:this.streets.door(hospice,p.id)
    this.plan(p,'heal',to,'Seeking a healer','Recovering under care',
      provider?'Seeking help from '+provider.name:'Needs medical care',38+this.rand()*44)
    p.recipient=provider?.id??null
  }
  private recover(p:Resident,c:Context,annual=false) {
    this.support(p,.5)
    const purchase=c.treat?.(p.wealth)
    const amount=clamp((purchase?.quantity??0)/.12,0,1)
    p.wealth=max(0,p.wealth-(purchase?.cost??0))
    const helper=annual?undefined:this.living(p.recipient)
    const treated=helper && helper.job==='Healer' && (helper.x-p.x)**2+(helper.z-p.z)**2<12
    const gain=2.8+amount*8+(treated?helper.skill*.054:0)
    p.health=min(100,p.health+gain)
    if(treated) {
      helper.skill=min(100,helper.skill+.36)
      helper.happiness=min(100,helper.happiness+2)
      if(p.health>=50) {
        this.remember(helper,'Helped '+p.name+' recover')
        this.remember(p,'Received care from '+helper.name)
        if(helper.ambition===ambitions.Healer) helper.ambition='Teach an apprentice to care for neighbors'
      }
    } else if(amount>.7 && p.health>=50) this.remember(p,'Recovered with help from the community')
    else if(amount<.1 && c.treat) this.remember(p,'Rested while the town was short of medicine')
  }
  private childPlan(p:Resident,hour:number) {
    const s=this.streets
    if(p.age<3) {
      this.plan(p,'rest',s.door(p.home,p.id),'Going home','Resting with family','Staying close to home',80)
    } else if(hour>=8 && hour<=15 && p.age>=6 && this.rand()<(this.era>=6?.85:.47)) {
      const school=this.era>=2 && s.plotsByKind.school?.length
      const to=school?s.door(p.workplace,p.id+this.int(6)):s.door(p.home,p.id)
      this.plan(p,'learn',to,school?'Going to school':'Walking home',
        school?'Studying with a teacher':'Learning a family skill',p.ambition,65+this.rand()*70)
    } else {
      const to=p.age<6 ? s.door(p.home,this.int(10)):this.pick(s.benches)
      this.plan(p,'play',to,'Running to play',this.pick(duties.Child),'Spending time with friends',18+this.rand()*30)
    }
  }
  private shiftClock(p:Resident,hour:number) {
    // Care continues through the night. Some food suppliers begin before
    // daybreak and late trading groups travel when the lanes are quieter.
    if(p.job==='Healer' && p.id%3===0) return (hour+12)%24
    if((p.job==='Trader'||p.job==='Merchant') && p.id%4===0) return (hour+10)%24
    if(p.job==='Fisher' && p.id%2===0) return (hour+3.5)%24
    if(p.job==='Baker' && p.id%2===0) return (hour+2.4)%24
    if(this.era>=6 && (p.job==='Miner'||p.job==='Engineer') && p.id%4===0) return (hour+12)%24
    return hour
  }
  private decide(p:Resident,c:Context,hour:number) {
    hour=this.shiftClock(p,hour)
    const ready=this.time>=p.nextMeal
    if(ready && p.hunger>43+p.shift*6) {
      if(p.food>=.085*p.need) {
        this.plan(p,'eat',null,'','Eating '+(hour<10?'breakfast':hour<16?'lunch':'supper'),
          'Taking a break to eat',14+this.rand()*15)
      } else if(p.age>=6) {
        this.shopping(p)
      } else {
        this.plan(p,'shop',null,'','Sharing a family meal','Eating at home',15)
      }
      return
    }
    const bedtime=21+p.shift+(p.age<14?-1.5:p.job==='Baker'?-2:.15)
    const wake=5.8+p.shift+(p.age<14?1:p.job==='Baker'?-1.8:0)
    const house=this.layout.plots[p.home]
    if(hour>=bedtime || hour<wake || p.energy<12) {
      const to:Point=house?[house.x,house.z]:this.streets.door(p.home,p.id)
      const hours=(wake-hour+24)%24
      this.plan(p,'sleep',to,'Walking home','Sleeping at home','Resting before the next day',
        hour>=bedtime || hour<wake?max(12,hours*60):65+this.rand()*30)
      return
    }
    if(p.health<50 && p.age>=3) {
      this.seekHelp(p)
      return
    }
    if((c.weather==='Storm'||c.weather==='Snow') && !weatherproof.has(p.job) && p.courage<this.rand()*.86) {
      const to:Point=house?[house.x,house.z]:this.streets.door(p.home,p.id)
      this.plan(p,'shelter',to,'Seeking shelter','Resting under cover','Avoiding the weather',70+this.rand()*100)
      return
    }
    if(ready && p.food<.38*p.need && p.age>=6) {
      this.shopping(p)
      return
    }
    if(this.localGathering(p,c)) return
    if(p.job==='Child') {
      this.childPlan(p,hour)
      return
    }
    const onShift=hour>=wake+.15 && hour<18.1+p.shift && p.worked<445*p.diligence
    if(p.energy<27) {
      this.plan(p,'rest',null,'','Resting for a while','Needs a moment to recharge',30+this.rand()*34)
    } else if(p.task==='work' && this.rand()<.44) {
      this.delivery(p)
    } else if(p.job==='Elder' || !onShift || (this.time-p.lastVisit>235 && this.rand()<p.sociability*.31 && p.wealth>2)) {
      if(p.task==='visit' && this.rand()<.39) {
        this.plan(p,'rest',this.streets.door(p.home,p.id),'Returning home','Resting with family','Spending time at home',53+this.rand()*47)
      } else this.visiting(p)
    } else {
      this.working(p,c.season,c.progress)
    }
  }

  /** Family support is a transfer. It never creates additional currency. */
  private support(p:Resident,amount:number) {
    if(p.wealth>=amount) return
    const donors=[...p.parents,...p.children]
    if(p.partner!==null) donors.unshift(p.partner)
    for(const id of donors) {
      const q=this.byId.get(id)
      if(!q || q.died!==null || q.left!==null || q.age<16) continue
      const gift=min(amount-p.wealth,max(0,q.wealth-1.5))
      if(gift>0) { q.wealth-=gift;p.wealth+=gift }
      if(p.wealth>=amount) break
    }
  }
  private buy(p:Resident,c:Context,amount:number) {
    this.support(p,amount*1.15)
    const purchase=c.buyFood(amount,p.wealth)
    p.food+=max(0,purchase.quantity)
    p.wealth=max(0,p.wealth-purchase.cost)
    if(purchase.quantity<.06) {
      p.nextMeal=this.time+70+this.rand()*55
      p.happiness=max(0,p.happiness-2)
      if(p.hunger>80) this.remember(p,'Could not find enough food')
    } else {
      p.nextMeal=0
      if(p.traits[0]==='Careful' && p.food>=3 && p.ambition==='Save three days of food') {
        this.remember(p,'Stored three days of food')
        p.ambition=this.ambition(p.job)
      }
    }
  }
  private socialize(p:Resident,c:Context) {
    p.lastVisit=this.time
    let other:Resident|undefined, nearest=16
    for(const q of this.people) {
      if(p===q || q.age<3) continue
      const d=(q.x-p.x)**2+(q.z-p.z)**2
      if(d<nearest) {
        other=q;nearest=d
        if(q.id===p.recipient) break
      }
    }
    if(!other) return
    p.happiness=min(100,p.happiness+3+p.sociability*3)
    other.happiness=min(100,other.happiness+1)
    if(p.traits[0]==='Generous' && p.food>.68 && other.hunger>49) {
      p.food-=.28;other.food+=.28
      this.remember(p,'Shared food with '+other.name)
      this.remember(other,'Received food from '+p.name)
      p.ambition=this.ambition(p.job)
    }
    if((p.age<16)===(other.age<16) && this.rand()<.19*p.sociability && this.friend(p,other)) {
      this.remember(p,'Befriended '+other.name)
      this.remember(other,'Befriended '+p.name)
      this.news(c,p.name+' and '+other.name+' became friends',p.id)
      if(p.traits[0]==='Sociable' && p.friends.length>=5) p.ambition=this.ambition(p.job)
    }
    if(p.job==='Elder' && other.age<24) {
      other.skill=min(100,other.skill+.6)
      if(this.rand()<.11) this.remember(other,'Learned a skill from '+p.name)
    }
  }
  private finish(p:Resident,c:Context) {
    switch(p.task) {
      case 'shop':
        this.buy(p,c,max(.12,(p.traits[0]==='Careful'?3.1:1.35)*p.need-p.food))
        break
      case 'eat': {
        const portion=min(p.food,.39*p.need,p.hunger*p.need/100)
        p.food=max(0,p.food-portion)
        p.hunger=max(0,p.hunger-portion*100/p.need)
        p.happiness=min(100,p.happiness+1.2)
        break
      }
      case 'deliver': p.shipments++; break
      case 'visit': case 'play': this.socialize(p,c); break
      case 'learn': p.skill=min(100,p.skill+.11);break
      case 'heal': this.recover(p,c);break
      case 'custom': {
        const custom=gathering(p.purpose)
        if(custom.meal) {
          const shared=min(p.food,.10*p.need)
          p.food-=shared
          p.hunger=max(0,p.hunger-shared*100/p.need)
        }
        this.socialize(p,c)
        p.happiness=min(100,p.happiness+3.5)
        p.skill=min(100,p.skill+.11)
        if(p.customYear!==this.year) {
          this.remember(p,custom.memory)
          p.customYear=this.year
          this.news(c,p.name+' '+custom.memory.toLowerCase(),p.id)
        }
        break
      }
      case 'sleep': case 'shelter': case 'rest': case 'work': break
    }
  }
  private labor(p:Resident,c:Context,seconds:number) {
    const wage=c.work(p.job,seconds,p.skill,this.layout.historical?.sights[p.workplace])
    p.income+=wage
    p.wealth=max(0,p.wealth+wage)
    p.worked+=seconds
    p.skill=min(100,p.skill+seconds*(100-p.skill)*.000006)
    const level=floor(p.skill/20)
    if(level>p.lastMilestone) {
      p.lastMilestone=level
      const recognition=level>=4?'Mastered the trade':'Improved at work'
      this.remember(p,recognition)
      p.happiness=min(100,p.happiness+6)
      if(level>=4) {
        this.news(c,p.name+' became a master '+(this.layout.historical&&p.job==='Miner'?'stone worker':p.job.toLowerCase()),p.id)
        p.ambition='Teach an apprentice'
      }
    }
  }
  private needs(p:Resident,dt:number,walking:boolean) {
    const asleep=!walking && p.task==='sleep'
    const resting=!walking && (p.task==='rest'||p.task==='shelter'||p.task==='heal')
    const working=!walking && p.task==='work'
    p.hunger=clamp(p.hunger+dt*(asleep?.045:walking?.083:working?.079:.067))
    p.energy=clamp(p.energy+dt*(asleep?.173:resting?.085:walking?-.078:working?-.069:-.042))
    const recovery=(baselineHealth(p)-p.health)*(asleep?.0012:resting?.00074:.0001)
    p.health=clamp(p.health+dt*(p.hunger>91?-.022:p.energy<5?-.009:recovery))
    const mood=39+p.health*.31+p.energy*.16+min(9,p.wealth)-max(0,p.hunger-36)*.51
    p.happiness=clamp(p.happiness+(mood-p.happiness)*min(1,dt*.0019))
  }
  private live(p:Resident,dt:number,c:Context) {
    let remain=dt
    while(remain>1e-7) {
      if(p.leg<p.route.length) {
        const pace=p.gait*(c.weather==='Rain'?1.09:c.weather==='Snow'?.79:1)*(p.health<44?.71:1)
        // Daily routines use minutes. Gait and street lengths use SI units.
        const strideTime=this.layout.historical?60:1
        const left=this.streets.walk(p,remain*strideTime,pace)/strideTime
        this.needs(p,remain-left,true)
        if(p.task==='sleep') p.remaining=max(12,p.remaining-(remain-left))
        remain=left
        if(p.leg<p.route.length) break
        p.activity=p.onArrival
        const host=this.living(p.recipient)
        if(host && (host.x-p.x)**2+(host.z-p.z)**2<9) {
          p.yaw=Math.atan2(host.x-p.x,host.z-p.z)
          if(p.task==='visit') p.activity='Talking with '+host.name
        }
      }
      const slice=min(remain,p.remaining)
      if(slice>0) {
        this.needs(p,slice,false)
        if(p.task==='work' && !dependent(p)) this.labor(p,c,slice)
        p.remaining-=slice
        remain-=slice
      }
      if(p.remaining<=1e-7) {
        this.finish(p,c)
        this.decide(p,c,(c.hour+24-remain/60)%24)
      }
    }
  }
  private living(id:number|null):Resident|undefined {
    if(id===null) return
    const p=this.byId.get(id)
    return p && p.died===null && p.left===null?p:undefined
  }
  private settleHomes(progress:number[]) {
    const available=this.streets.homes.filter(h=>(progress[h.id]??1)>=.9999).map(h=>h.id)
    if(!available.length) return
    this.built=available
    const completed=new Set(available)
    const replacements=new Map<number,number>()
    for(const p of this.people) {
      if(completed.has(p.home)) continue
      if(!replacements.has(p.home)) replacements.set(p.home,this.leastCrowded())
      p.home=replacements.get(p.home)!
      this.remember(p,'Moved into temporary lodgings')
    }
  }
  private leastCrowded() {
    const counts=new Map<number,number>()
    for(const p of this.people) counts.set(p.home,(counts.get(p.home)??0)+1)
    let best=this.built[0], occupancy=Infinity
    for(const id of this.built) {
      const n=counts.get(id)??0
      if(n<occupancy) {occupancy=n;best=id}
    }
    return best
  }
  private chooseJob(p:Resident,c:Context) {
    const inherited=p.parents.map(id=>this.byId.get(id)?.job)
    const weights=jobWeights(this.era).map((w,i)=>{
      if(!w) return 0
      const family=inherited.includes(jobs[i])?2.35:1
      return w * family * clamp(c.jobDemand(jobs[i]),.15,2)**1.7
    })
    let draw=this.rand()*weights.reduce((a,b)=>a+b,0)
    for(let i=0;i<weights.length;i++) {
      draw-=weights[i]
      if(draw<0) return jobs[i]
    }
    return this.trade()
  }
  private profession(p:Resident,job:Job,c:Context) {
    if(p.job===job) return
    const apprentice=p.job==='Child'
    p.job=job
    p.workplace=this.streets.workplace(job,p.id,p.home)
    if(job!=='Elder') p.skill=apprentice?max(p.skill,17+this.rand()*13):max(15,p.skill*.7)
    p.ambition=this.choseAmbition(p)
    p.lastMilestone=floor(p.skill/20)
    p.remaining=0
    if(job==='Elder') {
      this.remember(p,'Retired from daily work')
      this.news(c,p.name+' retired and is teaching the next generation',p.id)
    } else {
      const label=apprentice?'Began working as ':'Changed trades to become '
      this.remember(p,label+this.article(job))
      this.news(c,p.name+' became '+this.article(job),p.id)
    }
  }
  private ageUp(p:Resident,c:Context) {
    const old=p.age
    p.age=max(old,ordinal(this.year)-ordinal(p.born)-(p.birthday>this.day%365?1:0))
    if(old===p.age) return
    p.need=p.age<6?.54:p.age<16?.78:1
    if(old<4 && p.age>=4) {p.gait*=1.6;this.seedFriendship(p)}
    if(old<15 && p.age>=15) p.gait*=1.12
    if(old<60 && p.age>=60) p.gait*=.79
    if(p.age>=66) this.profession(p,'Elder',c)
    else if(p.age>=16 && p.job==='Child') this.profession(p,this.chooseJob(p,c),c)
    if(p.age===6) this.remember(p,this.era>=2?'Began lessons':'Began learning a family skill')
    if(p.age===18) this.remember(p,'Came of age')
  }
  private closeKin(a:Resident,b:Resident) {
    if(a.lineage===b.lineage || a.parents.includes(b.id) || b.parents.includes(a.id)) return true
    const kin=(p:Resident)=>[p.id,...p.parents,...p.parents.flatMap(id=>this.byId.get(id)?.parents??[])]
    const first=kin(a)
    return kin(b).some(id=>first.includes(id))
  }
  private marry(a:Resident,c:Context) {
    const suitable=(b:Resident|undefined):b is Resident=>
      !!b && b.sex!==a.sex && b.partner===null && b.died===null && b.left===null &&
      b.age>=18 && abs(b.age-a.age)<11 && !this.closeKin(a,b)
    let b=a.friends.map(id=>this.living(id)).find(suitable)
    if(!b) {
      const choices=this.people.filter(suitable)
      if(!choices.length) return
      b=this.pick(choices)
    }
    a.partner=b.id;b.partner=a.id
    const home=this.leastCrowded()
    for(const [p,q] of [[a,b],[b,a]]) {
      p.home=home
      for(const id of p.children) {
        const child=this.living(id)
        if(child && child.age<16) child.home=home
      }
      this.remember(p,'Married '+q.name)
      p.happiness=min(100,p.happiness+11)
    }
    c.event(a.name+' married '+b.name,a.id)
  }
  private birth(a:Resident,b:Resident,c:Context) {
    const child=this.create(0,this.rand()<.5?'F':'M',a.home,a.lineage,[a,b],true)
    child.food=child.wealth=child.worked=0
    this.childPlan(child,c.hour)
    for(const p of [a,b]) {
      this.remember(p,'Welcomed '+child.name)
      p.happiness=min(100,p.happiness+9)
    }
    a.health=max(42,a.health-4)
    c.event(a.name+' and '+b.name+' welcomed '+child.name,child.id)
  }
  private die(p:Resident,c?:Context,reason='') {
    if(p.died!==null) return
    p.died=this.year;p.health=0;p.speed=0
    p.activity='Deceased';p.route=[];p.leg=0
    this.dead.push(p)
    const partner=this.living(p.partner)
    if(partner) partner.partner=null
    const kin=[...p.children,...p.parents].map(id=>this.living(id)).filter((q):q is Resident=>!!q)
    if(partner) kin.push(partner)
    for(const q of kin) {
      q.wealth+=p.wealth/kin.length
      q.food+=p.food/kin.length
      q.happiness=max(0,q.happiness-19)
      this.remember(q,'Lost '+p.name)
    }
    if(kin.length) p.wealth=p.food=0
    for(const id of p.friends) {
      const q=this.living(id)
      if(q) {q.friends=q.friends.filter(fid=>fid!==p.id);q.happiness=max(0,q.happiness-4)}
    }
    const text='Died at age '+p.age+reason
    this.remember(p,text)
    if(c) c.event(p.name+' '+text.toLowerCase(),p.id)
  }
  /** Keep recent life stories and two generations on either side of every
   * living person. Unrelated archives age out after a century or sooner if
   * unusually high migration would otherwise crowd out the local record. */
  private pruneArchives() {
    const archived=this.dead.length+this.emigrants.length
    if(!archived) return
    const cutoff=shiftYear(this.year,-100)
    const limit=max(256,Math.ceil(this.people.length*1.8))
    if(archived<=limit && (this.dead[0]?.died??this.year)>=cutoff &&
      (this.emigrants[0]?.left??this.year)>=cutoff) return
    const keep=new Set<number>()
    const retain=(id:number|null)=>{
      if(id===null) return
      const q=this.byId.get(id)
      if(q && (q.died!==null||q.left!==null)) keep.add(id)
    }
    for(const p of this.people) {
      retain(p.partner)
      for(const id of [...p.parents,...p.children]) {
        retain(id)
        const q=this.byId.get(id)
        if(q) {
          for(const k of q.parents) retain(k)
          for(const k of q.children) retain(k)
        }
      }
    }
    for(const [,id] of this.pending) retain(id)
    // Each list is already chronological, so a two-way merge suffices.
    let i=this.dead.length-1,j=this.emigrants.length-1
    while(keep.size<limit && (i>=0||j>=0)) {
      const p=(this.dead[i]?.died??-Infinity)>=(this.emigrants[j]?.left??-Infinity)
        ? this.dead[i--] : this.emigrants[j--]
      if((p.died??p.left??this.year)<cutoff) break
      keep.add(p.id)
    }
    if(keep.size===archived) return
    const retainArchive=(p:Resident)=>{
      if(keep.has(p.id)) return true
      this.byId.delete(p.id)
      this.names.delete(p.name)
      return false
    }
    this.dead=this.dead.filter(retainArchive)
    this.emigrants=this.emigrants.filter(retainArchive)
    const present=(id:number)=>this.byId.has(id)
    for(const p of this.byId.values()) {
      p.parents=p.parents.filter(present)
      p.children=p.children.filter(present)
      p.friends=p.friends.filter(present)
      if(p.partner!==null && !present(p.partner)) p.partner=null
      if(p.recipient!==null && !present(p.recipient)) p.recipient=null
    }
  }
  private calendar(c:Context,years:number) {
    this.settleHomes(c.progress)
    const crowd=this.people.length/max(1,this.built.length*6.8)
    const before=this.people.length
    for(let i=0;i<before;i++) {
      const p=this.people[i]
      this.ageUp(p,c)
      const frailty=exp((p.age-(this.era>=6?83:75))*.116)*.115
      const childhood=p.age<3 ? .013 : 0
      const hardship=(p.hunger>87?.085:0)+max(0,55-p.health)*.004
      const mortality=max(.001,(7-this.era)*.00066)+frailty+childhood+hardship
      if(p.health<=0 || p.age>106 || this.rand()<1-exp(-mortality*years)) {
        this.die(p,c,p.hunger>93?' during a food shortage':'')
        continue
      }
      const stress=(p.energy<25?1:0)+(p.hunger>70?1:0)+(c.weather==='Storm'?.5:0)
      if(p.age>=3 && p.health>62 && this.rand()<min(.072,years*.64)*(1+stress)) {
        p.health=clamp(p.health-28-this.rand()*24)
        if(p.health<50) this.remember(p,'Fell ill and needed care')
      }
      if(p.sex==='F' && p.age>=18 && p.age<62 && p.partner===null) {
        const chance=(p.age<38?.124:.034)*(.68+p.sociability*.56)
        if(this.rand()<chance*years) this.marry(p,c)
      } else if(p.sex==='F' && p.age>=19 && p.age<=42 && p.health>=52 &&
                p.hunger<75 && ordinal(this.year)-ordinal(p.lastBirth)>=2) {
        const partner=this.living(p.partner)
        const space=clamp(1.95-crowd,.18,1.18)
        const chance=.24*space*(p.age>36?.53:1)*max(.32,1-p.children.length*.115)
        if(partner && this.rand()<chance*years) this.birth(p,partner,c)
      }
      if(!dependent(p) && p.age<55 && p.skill<77 && this.rand()<.055*years) {
        const job=this.chooseJob(p,c)
        const current=c.jobDemand(p.job)
        if((p.wealth<2 || current<.86) && c.jobDemand(job)>current+.23) this.profession(p,job,c)
      }
      p.worked=0; p.income=0
    }
    if(this.people.some(p=>p.died!==null)) this.people=this.people.filter(p=>p.died===null)
    if(years>=1 || this.day%365===0) this.pruneArchives()
  }
  private announce(c:Context) {
    for(const [text,id] of this.pending) c.event(text,id)
    this.pending.length=0
  }
  step(dt:number,c:Context) {
    if(!(dt>0) || !Number.isFinite(dt)) return
    this.announce(c)
    this.time+=dt
    const day=floor(c.day),year=floor(c.year)
    if(this.day!==day || this.year!==year) {
      const elapsed=clamp((day-this.day)/365,1/365,1)
      this.day=day;this.year=year
      this.calendar(c,elapsed)
    }
    let deaths=0
    this.crowd.steer(this.people,this.layout.historical?dt*60:dt)
    for(const p of this.people) {
      this.live(p,dt,c)
      if(p.health<=0) {this.die(p,c,p.hunger>=90?' during a food shortage':'');deaths++}
    }
    if(deaths) this.people=this.people.filter(p=>p.died===null)
    this.crowd.solve(this.people,this.layout.historical?dt*60:dt)
  }
  /** An annual turn retains the same individuals, kinship graph and ledgers. */
  advanceYear(c:Context) {
    this.announce(c)
    this.day=floor(c.day)
    this.year=floor(c.year)
    this.time+=365*1440
    this.calendar(c,1)
    for(const p of this.people) {
      if(!dependent(p)) {
        this.labor(p,c,(275+this.rand()*83)*p.diligence*clamp(p.health/85,.38,1.04))
        p.skill=clamp(p.skill+(100-p.skill)*(.025+this.rand()*.023))
      } else if(p.age>=5 && p.age<16) {
        p.skill=clamp(p.skill+1.2+this.rand()*2)
      }
    }
    for(const p of this.people) {
      const portions=p.need
      this.buy(p,c,portions)
      const served=min(portions,p.food)
      p.food-=served
      const adequacy=served/portions
      p.hunger=clamp(p.hunger*.36+(1-adequacy)*60+8+this.rand()*13)
      p.energy=clamp(p.energy*.32+41+this.rand()*27)
      p.health=clamp(p.health+(baselineHealth(p)-p.health)*.35+(adequacy-1)*26+(this.rand()-.5)*9)
      if(p.health>0 && p.health<55) this.recover(p,c,true)
      p.happiness=clamp(p.happiness*.61+(p.health*.24+adequacy*11+p.sociability*4))
      if(!p.friends.length && p.age>=5) this.seedFriendship(p)
      if(p.health<=0) this.die(p,c,p.hunger>=90?' during a food shortage':'')
    }
    this.people=this.people.filter(p=>p.died===null)
    // On long seeks, gradually refresh the daily routes. People keep their
    // locations across the turn and newly grown children can leave home.
    for(const p of this.people) {
      if(p.age>=3 && (p.remaining<=0 || p.age===3 || (p.id+this.year)%8===0)) {
        this.decide(p,c,c.hour)
      }
      if(p.leg<p.route.length) {
        this.streets.walk(p,6+(p.id%11),p.gait)
        if(p.leg>=p.route.length) p.activity=p.onArrival
      }
    }
    this.crowd.solve(this.people,1)
  }
  migrate(n:number) {
    if(!Number.isFinite(n) || !(n=Math.trunc(n))) return
    if(n>0) {
      const index=this.people.length
      for(let i=0;i<n;i++) {
        const home=this.leastCrowded()
        const p=this.create(18+this.int(34),this.rand()<.5?'F':'M',home,++this.lineage)
        const [x,z]=this.pick(this.streets.outskirts)
        p.x=x;p.z=z;p.y=this.layout.walkHeight(x,z)+.035
        this.seedFriendship(p)
        this.remember(p,'Moved here in search of work')
        this.plan(p,'rest',this.streets.door(home,p.id),'Walking to a new home','Unpacking at home',
          'Settling into a new neighborhood',42)
      }
      this.crowd.solve(this.people,1)
      this.pending.push([n===1?this.people[index].name+' moved into town':n+' newcomers found homes',this.people[index].id])
      return
    }
    if(!this.people.length) return
    const priority=(p:Resident)=>(p.age<18?8:p.age>56?3:0)+(p.partner!==null?2:0)+
      (p.children.some(id=>(this.living(id)?.age??18)<18)?4:0)+p.happiness*.009+p.wealth*.01
    const leaving=this.people.slice().sort((a,b)=>priority(a)-priority(b)).slice(0,-n)
    for(const p of leaving) {
      p.left=this.year;p.speed=0;p.activity='Living elsewhere';p.route=[];p.leg=0
      this.remember(p,'Left for another settlement')
      this.emigrants.push(p)
      for(const id of [...p.parents,...p.children,...(p.partner!==null?[p.partner]:[])]) {
        const q=this.living(id)
        if(q) this.remember(q,p.name+' moved away')
      }
    }
    this.people=this.people.filter(p=>p.left===null)
    this.pending.push([leaving.length===1?leaving[0].name+' moved away':leaving.length+' residents moved away',leaving[0].id])
  }
  disaster(severity:number) {
    const impact=clamp(severity,0,1)
    if(!(impact>0)) return
    let harmed=0, first=0
    for(const p of this.people) {
      const exposure=(p.task==='shelter'||p.task==='sleep')?.36:1
      const damage=impact*exposure*this.rand()**1.6
      p.food*=1-damage*.66
      p.wealth*=1-damage*.37
      p.health=max(0,p.health-damage*92)
      p.happiness=max(0,p.happiness-impact*11-damage*26)
      if(damage>.18) {
        if(!harmed) first=p.id
        harmed++
        this.remember(p,'Was caught in a disaster')
        if(p.health<=0) this.die(p)
        else {
          const home=this.layout.plots[p.home]
          const target:Point=home?[home.x,home.z]:this.streets.door(p.home,p.id)
          this.plan(p,'shelter',target,'Seeking shelter','Recovering at home','Returning to safety',45+this.rand()*64)
        }
      }
    }
    this.people=this.people.filter(p=>p.died===null)
    if(harmed) this.pending.push([harmed===1?'One resident was injured':harmed+' residents were injured',first])
  }
  /**
   * Keep the same people across a change in the physical settlement. No clock,
   * health, food, payroll or birth/death step is performed here. All routes
   * are recalculated against the new streets, field gates and river crossings.
   */
  rehouse(previous:VillageState,c:Context) {
    this.restore(previous)
    this.deck=[]
    const ready=(id:number)=>(c.progress[id]??1)>=.9999
    this.built=this.streets.homes.filter(h=>ready(h.id)).map(h=>h.id)
    if(!this.built.length) this.built=[this.streets.plotsByKind.hall?.[0]?.id??0]
    const prior=previous.survey?.plots
    const households=new Map<number,Resident[]>()
    for(const p of this.people) {
      const group=households.get(p.home)
      if(group) group.push(p)
      else households.set(p.home,[p])
    }
    // Larger households choose first. Keep old neighbors as close together as
    // the new street pattern allows, sharing houses only when room runs out.
    const occupancy=new Map<number,number>()
    for(const [oldId,family] of [...households].sort((a,b)=>b[1].length-a[1].length)) {
      const home=prior?.[oldId]??family[0]
      let best=this.built[0],cost=Infinity
      for(const id of this.built) {
        const plot=this.layout.plots[id]
        const score=(plot.x-home.x)**2+(plot.z-home.z)**2+1e6*(occupancy.get(id)??0)
        if(score<cost) {best=id;cost=score}
      }
      occupancy.set(best,(occupancy.get(best)??0)+family.length)
      for(const p of family) p.home=best
    }
    if(previous.survey?.era!==this.era) this.transitionJobs(c)
    const walking=new Set<number>()
    const roads=this.layout.roads.flat()
    for(const p of this.people) {
      const oldWork=prior?.[p.workplace]
      let best=this.streets.workplace(p.job,p.id,p.home)
      if(oldWork && venues[p.job].includes(oldWork.kind)) {
        let distance=Infinity
        for(const plot of this.streets.plotsByKind[oldWork.kind]??[]) {
          if(!ready(plot.id)) continue
          const score=(plot.x-oldWork.x)**2+(plot.z-oldWork.z)**2
          if(score<distance) {best=plot.id;distance=score}
        }
      }
      p.workplace=ready(best)?best:p.home
      if(p.leg<p.route.length) walking.add(p.id)
      p.route=[];p.leg=0;p.exit=undefined;p.speed=0
      p.lane=(this.era>=2?.85:.28)+(p.id*373%53)/100
      p.steer=0;p.brake=1;p.probeTime=0
      if(walking.has(p.id) && roads.length) {
        let nearest=roads[0], distance=Infinity
        for(const pt of roads) {
          const score=(p.x-pt[0])**2+(p.z-pt[1])**2
          if(score<distance) {nearest=pt;distance=score}
        }
        const [x,z]=nearest
        p.x=x;p.z=z
      } else if(p.task==='sleep'||p.task==='shelter') {
        const home=this.layout.plots[p.home]
        p.x=home.x;p.z=home.z
      } else {
        const [x,z]=this.streets.door(p.task==='work'?p.workplace:p.home,p.id)
        p.x=x;p.z=z
      }
      p.y=this.layout.walkHeight(p.x,p.z)+.035
      p.probeX=p.x;p.probeZ=p.z
    }
    for(const p of this.people) {
      const left=p.remaining
      const home=this.layout.plots[p.home]
      switch(p.task) {
        case 'sleep': case 'shelter':
          this.plan(p,p.task,[home.x,home.z],'Returning home',p.onArrival,p.purpose,left)
          break
        case 'work': this.working(p,c.season,c.progress);break
        case 'deliver': this.delivery(p);break
        case 'shop': this.shopping(p);break
        case 'heal': this.seekHelp(p);break
        case 'visit': {
          const q=this.living(p.recipient)
          if(!q) this.visiting(p)
          else {
            this.plan(p,'visit',this.streets.door(q.home,p.id),'Visiting '+q.name,'Greeting neighbors',p.purpose,left)
            p.recipient=q.id
          }
          break
        }
        case 'learn': case 'play': this.childPlan(p,c.hour);break
        case 'custom': {
          p.customDay=-1
          if(!this.localGathering(p,c)) this.visiting(p)
          break
        }
        case 'eat': case 'rest':
          this.plan(p,p.task,this.streets.door(p.home,p.id),'Returning home',p.onArrival,p.purpose,left)
          break
      }
      p.remaining=max(.1,left)
      if(!walking.has(p.id)) {
        this.streets.walk(p,9999,p.gait)
        p.activity=p.onArrival
      } else if(p.leg<p.route.length) {
        const [x,z]=p.route[p.leg]
        p.yaw=Math.atan2(x-p.x,z-p.z)
        p.speed=p.gait
      }
    }
    for(let pass=0;pass<5;pass++) this.crowd.solve(this.people,1)
  }
  /** Keep experienced workers first, then retrain surplus hands for jobs
   * created by a new technology. Transfers within a sector retain more skill. */
  private transitionJobs(c:Context) {
    const active=this.people.filter(p=>!dependent(p)).sort((a,b)=>b.skill-a.skill)
    const weights=jobWeights(this.era)
    const total=weights.reduce((a,b)=>a+b,0)
    const roles=weights.map(n=>n*active.length/total)
    const counts=roles.map(x=>floor(x))
    const order=jobs.map((_,i)=>i).sort((a,b)=>(roles[b]-counts[b])-(roles[a]-counts[a]))
    const open=active.length-counts.reduce((a,b)=>a+b,0)
    for(let i=0;i<open;i++) counts[order[i]]++
    const unmatched:Resident[]=[]
    for(const p of active) {
      const j=jobs.indexOf(p.job as Trade)
      if(j>=0 && counts[j]>0) counts[j]--
      else unmatched.push(p)
    }
    const groups:Job[][]=[
      ['Farmer','Fisher','Gatherer','Herdsman','Baker'],
      ['Builder','Miner','Artisan','Engineer','Woodcutter','Weaver'],
      ['Scholar','Healer','Teacher'],['Trader','Merchant'],
    ]
    for(const p of unmatched) {
      const sector=groups.find(row=>row.includes(p.job))??[]
      let best=-1, score=-1
      for(let j=0;j<jobs.length;j++) {
        if(counts[j]<=0) continue
        const weight=(sector.includes(jobs[j])?6:0)+c.jobDemand(jobs[j])+counts[j]/max(1,active.length)
        if(weight>score) {best=j;score=weight}
      }
      if(best<0) continue
      counts[best]--
      const old=p.job
      p.job=jobs[best]
      p.skill=max(14,p.skill*(sector.includes(p.job)?.88:.67))
      p.lastMilestone=floor(p.skill/20)
      p.ambition=this.choseAmbition(p)
      this.remember(p,'Left work as '+this.article(old)+' to become '+this.article(p.job),c.year)
    }
  }
  snapshot():VillageState {
    const {people,dead,emigrants,day,year,time,sequence,lineage,rng,newsAt,pending,deck,built}=this
    const survey={era:this.era,plots:this.layout.plots.map(({x,z,kind})=>({x,z,kind}))}
    const data=copyPopulation({people,dead,emigrants,day,year,time,sequence,lineage,rng,newsAt,pending,deck,built})
    data.survey=survey
    return data
  }
  restore(state:VillageState) {
    this.crowd.invalidate()
    const data=copyPopulation(state)
    this.people=data.people; this.dead=data.dead; this.emigrants=data.emigrants
    this.day=data.day;this.year=data.year;this.time=data.time
    this.sequence=data.sequence;this.lineage=data.lineage;this.rng=data.rng
    this.newsAt=data.newsAt;this.pending=data.pending;this.deck=data.deck;this.built=data.built
    this.byId.clear();this.names.clear()
    for(const p of [...this.people,...this.dead,...this.emigrants]) {
      this.byId.set(p.id,p);this.names.add(p.name)
    }
  }
}
