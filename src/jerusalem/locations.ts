import type {Destination} from './modern.ts'
import type {Entry} from './story.ts'

/** Curated links between views of a site. These associate places, not
 * buildings or historical names. Earlier and later structures may be
 * separated by dozens of metres or cover different parts of a site. */
const lines:Record<string,string>={
  mamilla:'fatimid-mamilla mamluk-mamilla wilson-mamilla clocktower-mamilla mamilla nineties-mamilla mamilla-pool',
  kubakiyya:'mamluk-kubakiyya wilson-kubakiyya al-kubakiyya',
  jaffa:'aelia-west byzantine-david west-gate fatimid-west-gate medieval-western-gate mamluk-jaffa ottoman-jaffa eighteenth-jaffa wilson-jaffa clocktower-jaffa mandate-jaffa jaffa nineties-jaffa jaffa-gate',
  rock:'iron-summit hasmonean-summit temple-sanctuary aelia-porch byzantine-platform rock fatimid-rock medieval-temple mamluk-rock ottoman-rock eighteenth-rock wilson-rock clocktower-rock mandate-rock dome nineties-dome dome-of-the-rock',
  sepulchre:'iron-quarry hasmonean-quarry temple-quarry aelia-quarry byzantine-anastasis sepulchre fatimid-sepulchre medieval-sepulchre mamluk-sepulchre ottoman-sepulchre eighteenth-sepulchre wilson-sepulchre clocktower-sepulchre mandate-sepulchre nineties-sepulchre holy-sepulchre',
  plaza:'wilson-western-lane mandate-mughrabi maghrebi plaza nineties-plaza western-wall',
  hurva:'eighteenth-hurva wilson-hurva clocktower-hurva mandate-hurva hurva nineties-hurva hurva-synagogue',
  windmill:'wilson-mill clocktower-montefiore mill nineties-mill montefiore-windmill',
  'south-hall':'aqsa fatimid-aqsa medieval-aqsa mamluk-qibli ottoman-qibli eighteenth-qibli wilson-aqsa clocktower-aqsa mandate-aqsa nineties-aqsa al-qibli',
  damascus:'aelia-north byzantine-column north-gate fatimid-north-gate medieval-stephen mamluk-damascus ottoman-damascus eighteenth-damascus wilson-damascus clocktower-damascus mandate-damascus damascus nineties-damascus damascus-gate',
  nea:'byzantine-nea nea',
  gihon:'bronze-gihon iron-gihon hasmonean-gihon temple-gihon',
  siloam:'iron-dam hasmonean-siloam temple-siloam byzantine-siloam fatimid-siloam',
  tombs:'hasmonean-kidron temple-kidron fatimid-tombs zechariah-benei-hezir',
  bethesda:'temple-bethesda aelia-bethesda byzantine-probatica probatica fatimid-bethesda',
  'saint-anne':'medieval-anne mamluk-salahiyya ottoman-salahiyya eighteenth-salahiyya wilson-anne',
  'mount-zion':'byzantine-sion sion fatimid-sion medieval-sion clocktower-dormition mandate-zion dormition nineties-dormition dormition-abbey',
  citadel:'hasmonean-west mamluk-western-court ottoman-western-court eighteenth-western-court wilson-citadel clocktower-court mandate-citadel david citadel nineties-citadel tower-of-david',
  cotton:'mamluk-cotton ottoman-cotton eighteenth-cotton wilson-cotton suq-al-qattanin',
  nazar:'ottoman-nazir eighteenth-nazir sabil-bab-al-nazir',
  souk:'aelia-forum fatimid-john medieval-hospital mamluk-muristan ottoman-muristan eighteenth-muristan clocktower-muristan',
  cardo:'byzantine-cardo cardo nineties-cardo',
  'north-cardo':'aelia-upper byzantine-upper-cardo',
  'valley-cardo':'aelia-lower byzantine-valley beit-haliba',
  lanes:'fatimid-lanes medieval-cardo mamluk-three-lanes',
  arch:'aelia-court ecce-homo-arch',
  'west-palace':'temple-palace medieval-palace',
  'mary-tomb':'fatimid-mary-tomb medieval-valley mamluk-mary ottoman-mary eighteenth-mary',
  cross:'fatimid-cross medieval-cross mamluk-cross eighteenth-cross monastery-of-the-cross',
  cenacle:'mamluk-cenacle ottoman-nabi-daud eighteenth-nabi-daud wilson-cenacle',
  conduit:'mamluk-bridge ottoman-bridge eighteenth-bridge',
  'lower-kidron':'fatimid-absalom mamluk-kidron ottoman-kidron eighteenth-kidron absalom-monument',
  qaytbay:'mamluk-qaytbay ottoman-qaytbay eighteenth-qaytbay qaytbay nineties-qaytbay',
  arcade:'mamluk-iron clocktower-porticoes western-arcade riwaq nineties-riwaq',
  synagogue:'mamluk-synagogue ottoman-synagogue eighteenth-synagogue',
  theatre:'theatre nineties-theatre jerusalem-theatre',
  book:'shrine nineties-shrine shrine-of-the-book',
  james:'medieval-james mamluk-james ottoman-james eighteenth-james james nineties-james st-james',
  zion:'ottoman-zion eighteenth-zion wilson-zion clocktower-zion',
  dung:'ottoman-maghariba eighteenth-maghariba wilson-dung clocktower-dung',
  lions:'aelia-east ottoman-asbat eighteenth-asbat wilson-lions clocktower-lions',
  flowers:'ottoman-sahira eighteenth-sahira clocktower-flower',
  golden:'fatimid-mercy mamluk-mercy wilson-golden clocktower-golden',
  redeem:'clocktower-redeemer mandate-redeemer redeemer nineties-redeemer lutheran-redeemer',
  omar:'mandate-omar omar nineties-omar mosque-of-omar',
  tiferet:'clocktower-tiferet mandate-tiferet',
  rail:'clocktower-station mandate-station station nineties-station first-station',
  notre:'clocktower-notre-dame mandate-notre-dame notre-dame nineties-notre-dame notre-dame-centre',
  cottages:'wilson-cottages clocktower-cottages mishkenot-shaananim',
  trinity:'wilson-trinity clocktower-trinity mandate-trinity',
  victoria:'clocktower-augusta mandate-augusta',
  ymca:'mandate-ymca ymca nineties-ymca ymca-jerusalem',
  hotel:'mandate-king-david king-david nineties-king-david king-david-hotel',
  rockefeller:'mandate-museum rockefeller nineties-rockefeller rockefeller-museum',
  museum:'museum nineties-museum israel-museum',
  mary:'clocktower-magdalene magdalene nineties-magdalene mary-magdalene',
  garden:'gethsemane mandate-gethsemane nations nineties-nations church-of-all-nations',
  ascension:'byzantine-imbomon ascension fatimid-ascension medieval-ascension mamluk-ascent ottoman-ascent eighteenth-ascent',
  bethany:'bethany fatimid-bethany medieval-bethany',
  kathisma:'byzantine-kathisma kathisma fatimid-kathisma',
  'ein-karem':'medieval-karem st-john-in-the-mountains',
  givati:'iron-givati hasmonean-givati',
  'chain-gate':'fatimid-portal mamluk-chain',
  'south-courts':'courts fatimid-courts excavations nineties-excavations',
  saviour:'eighteenth-saviour mandate-salvador',
  'sultan-fountain':'ottoman-pool-fountain eighteenth-pool-fountain',
  hakawati:'nineties-hakawati el-hakawati',
  porat:'porat nineties-porat',
  scales:'scales nineties-scales',
  fakhriyya:'fakhriyya nineties-fakhriyya',
  avenue:'nineties-mamilla-works mamilla-avenue',
  'russian-bell':'nineties-russian-bell',
  bus:'bus nineties-bus',
  khan:'khan nineties-khan',
  andrew:'scots nineties-andrew',
  clal:'clal nineties-clal',
  'plaza-hotel':'plaza-hotel nineties-plaza-hotel',
  gilo:'gilo nineties-gilo'
}
// A repeated short ID (e.g. 'ascension') can identify a different point
// at another date. Keep those exceptions explicit.
const keys=new Map(Object.entries(lines).flatMap(([key,ids])=>ids.split(' ').map(id=>[id,key] as const)))
export function seriesId(year:number,id:string){
  if((id==='ascension'&&(year===1965||year===1980))||id==='clocktower-ascension')return 'russian-bell'
  if(id==='gethsemane'&&year===2026)return 'olive-garden'
  return keys.get(id)??year+'/'+id
}
export function fold(text:string){
  return text.toLowerCase().normalize('NFKD')
    .replace(/[\p{Mark}\u200e\u200fـ]/gu,'').replace(/[إأآٱ]/gu,'ا')
    .replace(/[^\p{Letter}\p{Number}]+/gu,' ').trim()
}

type Label={id:string,en?:string,he?:string,ar?:string}
export type Labels=Record<string,Label>
export type SiteRef={site:Destination,year:number,key:string,words:string}
export type Trail={entries:SiteRef[],chosen:SiteRef,here?:SiteRef}

export function locationIndex(list:Entry[],labels:Labels={}){
  const sites=new Map<Destination,SiteRef>()
  const paths=new Map<string,SiteRef[]>()
  for(const page of list){
    for(const site of page.stops){
      const label=labels[site.id]
      if(label&&page.id==='modern'){
        site.ar??=label.ar
        site.he??=label.he
      }
      const words=fold([site.name,site.alias,site.he,site.ar,site.id,label?.en,label?.he,label?.ar].join(' '))
      const key=seriesId(page.year,site.id)
      const row={site,year:page.year,key,words}
      sites.set(site,row)
      const line=paths.get(key)??[]
      line.push(row)
      paths.set(key,line)
    }
  }
  function trail(site:Destination,year:number):Trail{
    const chosen=sites.get(site)!
    const entries=paths.get(chosen.key)!
    return {entries,chosen,here:entries.find(r=>r.year===year)}
  }
  function search(page:Entry,value:string){
    const parts=fold(value).split(' ').filter(Boolean)
    const wanted=(words:string)=>parts.every(w=>words.includes(w))
    const current:SiteRef[]=[],elsewhere:SiteRef[]=[]
    const found=new Set<string>()
    for(const p of page.stops){
      const group=trail(p,page.year)
      if(group.entries.some(r=>wanted(r.words))||wanted(fold(p.area))){
        current.push(group.chosen)
        found.add(group.chosen.key)
      }
    }
    if(parts.length)for(const group of paths.values()){
      if(found.has(group[0].key))continue
      const hit=group.findLast(item=>wanted(item.words))
      if(hit)elsewhere.push(hit)
    }
    return {current,elsewhere}
  }
  return {sites,paths,trail,search}
}
