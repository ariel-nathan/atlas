import type {Destination} from './modern.ts'
import type {Entry} from './story.ts'

/** Curated links between views of a site. These associate places, not
 * buildings or historical names. Earlier and later structures may be
 * separated by dozens of metres or cover different parts of a site. */
const lines:Record<string,string>={
  mamilla:'fatimid-mamilla mamluk-mamilla wilson-mamilla railway-mamilla clocktower-mamilla mamilla nineties-mamilla mamilla-pool',
  kubakiyya:'mamluk-kubakiyya wilson-kubakiyya al-kubakiyya',
  jaffa:'aelia-west constantine-west byzantine-david west-gate fatimid-west-gate medieval-western-gate ayyubid-jaffa mamluk-jaffa ottoman-jaffa eighteenth-jaffa wilson-jaffa railway-jaffa clocktower-jaffa thirties-jaffa mandate-jaffa jaffa nineties-jaffa jaffa-gate',
  rock:'iron-summit ruins-summit hasmonean-summit temple-sanctuary aelia-porch constantine-summit byzantine-platform rock fatimid-rock medieval-temple ayyubid-rock mamluk-rock ottoman-rock eighteenth-rock wilson-rock railway-rock clocktower-rock thirties-rock mandate-rock dome nineties-dome dome-of-the-rock',
  sepulchre:'iron-quarry ruins-quarry hasmonean-quarry temple-quarry aelia-quarry constantine-sepulchre byzantine-anastasis sepulchre fatimid-sepulchre medieval-sepulchre ayyubid-sepulchre mamluk-sepulchre ottoman-sepulchre eighteenth-sepulchre wilson-sepulchre railway-sepulchre clocktower-sepulchre thirties-sepulchre mandate-sepulchre nineties-sepulchre holy-sepulchre',
  plaza:'ayyubid-lodging wilson-western-lane thirties-mughrabi mandate-mughrabi maghrebi plaza nineties-plaza western-wall',
  hurva:'eighteenth-hurva wilson-hurva railway-hurva clocktower-hurva thirties-hurva mandate-hurva hurva nineties-hurva hurva-synagogue',
  windmill:'wilson-mill railway-montefiore clocktower-montefiore thirties-montefiore mill nineties-mill montefiore-windmill',
  'south-hall':'aqsa fatimid-aqsa medieval-aqsa ayyubid-qibli mamluk-qibli ottoman-qibli eighteenth-qibli wilson-aqsa railway-aqsa clocktower-aqsa thirties-aqsa mandate-aqsa nineties-aqsa al-qibli',
  damascus:'aelia-north constantine-north byzantine-column north-gate fatimid-north-gate medieval-stephen ayyubid-damascus mamluk-damascus ottoman-damascus eighteenth-damascus wilson-damascus railway-damascus clocktower-damascus thirties-damascus mandate-damascus damascus nineties-damascus damascus-gate',
  nea:'byzantine-nea nea',
  gihon:'bronze-gihon iron-gihon ruins-gihon hasmonean-gihon temple-gihon',
  siloam:'iron-dam ruins-dam hasmonean-siloam temple-siloam constantine-siloam byzantine-siloam fatimid-siloam',
  tombs:'hasmonean-kidron temple-kidron constantine-kidron fatimid-tombs ayyubid-tombs zechariah-benei-hezir',
  bethesda:'temple-bethesda aelia-bethesda constantine-bethesda byzantine-probatica probatica fatimid-bethesda',
  'saint-anne':'medieval-anne ayyubid-salahiyya mamluk-salahiyya ottoman-salahiyya eighteenth-salahiyya wilson-anne',
  'mount-zion':'constantine-sion byzantine-sion sion fatimid-sion medieval-sion clocktower-dormition thirties-zion mandate-zion dormition nineties-dormition dormition-abbey',
  citadel:'hasmonean-west ayyubid-western-court mamluk-western-court ottoman-western-court eighteenth-western-court wilson-citadel railway-court clocktower-court thirties-citadel mandate-citadel david citadel nineties-citadel tower-of-david',
  cotton:'mamluk-cotton ottoman-cotton eighteenth-cotton wilson-cotton cotton-gate',
  'cotton-west':'wilson-cotton-market al-wad-portal',
  nazar:'ottoman-nazir eighteenth-nazir sabil-bab-al-nazir',
  souk:'aelia-forum constantine-forum fatimid-john medieval-hospital ayyubid-muristan mamluk-muristan ottoman-muristan eighteenth-muristan railway-muristan clocktower-muristan',
  cardo:'byzantine-cardo cardo nineties-cardo',
  'north-cardo':'aelia-upper constantine-upper byzantine-upper-cardo',
  'valley-cardo':'ruins-plaza aelia-lower constantine-lower byzantine-valley beit-haliba',
  lanes:'fatimid-lanes medieval-cardo ayyubid-three-lanes mamluk-three-lanes',
  arch:'aelia-court constantine-court ecce-homo-arch',
  'west-palace':'temple-palace medieval-palace',
  'mary-tomb':'fatimid-mary-tomb medieval-valley ayyubid-mary mamluk-mary ottoman-mary eighteenth-mary',
  cross:'fatimid-cross medieval-cross ayyubid-cross mamluk-cross ottoman-cross eighteenth-cross monastery-of-the-cross',
  cenacle:'ayyubid-cenacle mamluk-cenacle ottoman-nabi-daud eighteenth-nabi-daud wilson-cenacle',
  conduit:'mamluk-bridge ottoman-bridge eighteenth-bridge',
  'lower-kidron':'constantine-absalom fatimid-absalom ayyubid-kidron mamluk-kidron ottoman-kidron eighteenth-kidron absalom-monument',
  qaytbay:'mamluk-qaytbay ottoman-qaytbay eighteenth-qaytbay qaytbay nineties-qaytbay',
  arcade:'mamluk-iron railway-porticoes clocktower-porticoes western-arcade riwaq nineties-riwaq iron-gate',
  synagogue:'mamluk-synagogue ottoman-synagogue eighteenth-synagogue',
  theatre:'theatre nineties-theatre jerusalem-theatre',
  book:'shrine nineties-shrine shrine-of-the-book',
  james:'medieval-james ayyubid-james mamluk-james ottoman-james eighteenth-james james nineties-james st-james',
  zion:'ottoman-zion eighteenth-zion wilson-zion railway-zion clocktower-zion',
  dung:'ottoman-maghariba eighteenth-maghariba wilson-dung railway-dung clocktower-dung',
  lions:'aelia-east constantine-east ottoman-asbat eighteenth-asbat wilson-lions railway-lions clocktower-lions',
  flowers:'ottoman-sahira eighteenth-sahira railway-flower clocktower-flower',
  golden:'fatimid-mercy ayyubid-mercy mamluk-mercy wilson-golden railway-golden clocktower-golden',
  redeem:'railway-redeemer clocktower-redeemer thirties-redeemer mandate-redeemer redeemer nineties-redeemer lutheran-redeemer',
  omar:'thirties-omar mandate-omar omar nineties-omar mosque-of-omar',
  tiferet:'railway-tiferet clocktower-tiferet thirties-tiferet mandate-tiferet',
  station:'railway-station clocktower-station thirties-station mandate-station station nineties-station first-station',
  notre:'railway-notre-dame clocktower-notre-dame thirties-notre-dame mandate-notre-dame notre-dame nineties-notre-dame notre-dame-centre',
  cottages:'wilson-cottages railway-cottages clocktower-cottages thirties-cottages mishkenot-shaananim',
  trinity:'wilson-trinity railway-trinity clocktower-trinity thirties-trinity mandate-trinity',
  victoria:'clocktower-augusta thirties-augusta mandate-augusta',
  ymca:'thirties-ymca mandate-ymca ymca nineties-ymca ymca-jerusalem',
  hotel:'thirties-king-david mandate-king-david king-david nineties-king-david king-david-hotel',
  rockefeller:'thirties-museum mandate-museum rockefeller nineties-rockefeller rockefeller-museum',
  museum:'museum nineties-museum israel-museum',
  mary:'railway-magdalene clocktower-magdalene magdalene nineties-magdalene mary-magdalene',
  garden:'gethsemane thirties-gethsemane mandate-gethsemane nations nineties-nations church-of-all-nations',
  ascension:'byzantine-imbomon ascension fatimid-ascension medieval-ascension ayyubid-ascent mamluk-ascent ottoman-ascent eighteenth-ascent',
  bethany:'constantine-bethany bethany fatimid-bethany medieval-bethany ayyubid-bethany',
  kathisma:'byzantine-kathisma kathisma fatimid-kathisma',
  'ein-karem':'medieval-karem ayyubid-karem st-john-in-the-mountains',
  givati:'iron-givati ruins-givati hasmonean-givati constantine-mansion',
  'chain-gate':'fatimid-portal ayyubid-chain mamluk-chain',
  'south-courts':'courts fatimid-courts excavations nineties-excavations',
  saviour:'eighteenth-saviour thirties-salvador mandate-salvador',
  'sultan-fountain':'ottoman-pool-fountain eighteenth-pool-fountain',
  hakawati:'nineties-hakawati el-hakawati',
  porat:'porat nineties-porat',
  scales:'scales nineties-scales',
  fakhriyya:'fakhriyya nineties-fakhriyya',
  avenue:'nineties-mamilla-works mamilla-avenue',
  'russian-bell':'railway-ascension nineties-russian-bell',
  bus:'bus nineties-bus',
  khan:'railway-khan clocktower-khan thirties-khan khan nineties-khan',
  andrew:'thirties-scots scots andrew nineties-andrew',
  clal:'clal nineties-clal',
  'plaza-hotel':'plaza-hotel nineties-plaza-hotel',
  gilo:'gilo nineties-gilo',
  terraces:'iron-terraces ruins-terraces',
  ophel:'iron-ophel ruins-ophel',
  'broad-wall':'iron-broad-wall ruins-broad-wall',
  'western-hill':'iron-west ruins-west',
  moza:'iron-moza ruins-moza',
  ridge:'bronze-ridge ruins-crest',
  kas:'ayyubid-cup al-kas',
  basilica:'byzantine-stephen stephen ayyubid-stephen',
  samwil:'medieval-samuel ayyubid-samwil eighteenth-samwil',
  assembly:'railway-assembly clocktower-assembly thirties-assembly colony',
  'new-hotel':'railway-hotel clocktower-hotel thirties-imperial mandate-imperial',
  'new-gate':'railway-new clocktower-new',
  tetrapylon:'aelia-crossing constantine-crossing',
  causeway:'aelia-bridge constantine-bridge',
  'causeway-rooms':'aelia-rooms constantine-rooms',
  platform:'aelia-platform constantine-platform',
  baths:'aelia-baths constantine-baths',
  eleona:'constantine-eleona byzantine-eleona',
  villa:'aelia-villa constantine-villa',
  shed:'thirties-customs rail-shed nineties-rail-shed',
  yard:'railway-shed clocktower-shed thirties-yard',
  rephaim:'railway-houses clocktower-houses'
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
