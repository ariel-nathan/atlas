import {date,sameFrame,type Frame,type Reading,type Entry} from './story.ts'
import type {Stop} from './navigator.ts'

/** All chapters of a story use a single anchor in the Jerusalem tangent plane.
 * Different historical interpretations of a footprint retain their offsets. */
type Chapter={
  title:string,text:string,reading:Reading,split:number
  // A change in angle or scale never changes the coordinates.
  framing?:Pick<Stop,'range'|'yaw'|'pitch'|'lift'>
  sources:[string,string][]
}
export type Journey={id:string,place:string,anchor:Stop,chapters:Chapter[],sheet?:'wide'|'city'}
export type Guide={journey:Journey,index:number,chapter:Chapter}

const model=(year:number):Frame=>({year,map:false})
function pair(a:number,b:number,split:number,title:string,text:string,...sources:[string,string][]):Chapter{
  return {title,text,split,sources,reading:{left:{year:a,map:a===b},right:model(b),active:0}}
}

const poolDetail={range:154,yaw:-.89,pitch:.57,lift:4}
export function viewpoint({journey,chapter}:Guide):Stop{
  return chapter.framing?{...journey.anchor,...chapter.framing}:journey.anchor
}

export const journeys:Journey[]=[
  {id:'jaffa',place:'Jaffa Gate',anchor:{x:-327.4,z:41.2,range:90,yaw:-1.84,pitch:.46,lift:12},chapters:[
    pair(1912,2026,.635,'The missing clock',
      'Look above the old gate. In 1912 a clock tower rose over the stone parapet. The British administration removed the nearby fountain in 1921 and the tower in 1922. Drag the divider over the roof to see the change.',
      ['clocktower','The Ottoman clock'],['jaffa','The surviving gate']),
    pair(1865,1912,.42,'A second way in',
      'Find the gap south of the gate. A new road cut through the wall here in 1898. The old passage still turned a corner inside the gatehouse. Shop awnings and paving are approximate.',
      ['wilson','Wilson’s survey'],['clocktower','The new road']),
    pair(1541,1865,.51,'Before the carriage road',
      'Follow the wall from the gateway toward the citadel. These views show the rebuilt Ottoman fortifications before the carriage road opened. The older towers behind the gateway belong to the citadel.',
      ['ottoman','The fortifications'],['wilson','The 1865 approach']),
    pair(1490,1541,.47,'A new turn at the gate',
      'A late Mamluk account names the western entrance at the end of the main street. Little of the earlier gate is known. The single arch is a proposal. By 1541 a new Ottoman gatehouse forced arrivals through a right-angle turn.',
      ['mamluk','The western approach'],['ottoman','The rebuilt gate'])
  ]},
  {id:'plaza',place:'Western Wall plaza',anchor:{x:293,z:37,range:163,yaw:-1.04,pitch:.67,lift:5},chapters:[
    pair(1965,2026,.49,'From lane to plaza',
      'A narrow lane separated the Western Wall from the houses of the Maghrebi Quarter. In June 1967 Israeli forces displaced the residents and demolished the neighborhood. The stepped plaza occupies much of its former site. Individual house plans are estimates.',
      ['midcentury','The quarter in 1965'],['hurva','The plaza today']),
    pair(1945,1945,.5,'The quarter on paper',
      'On the 1945 survey, follow the lanes west of the wall. The model interprets the street pattern. Small offsets between the paper and the roofs are expected, and the survey cannot establish every roof height.',
      ['atlas1945','Map registration'],['mandate','The 1945 model']),
    pair(1965,1980,.54,'An open space by the wall',
      'The 1965 lane is hemmed in by houses. By December 1980 an open plaza faced the masonry. Look at the raised approach at its southern end. The arrangement of the terraces is approximate.',
      ['midcentury','The earlier lane'],['eighties','The plaza in 1980'])
  ]},
  {id:'hurva',place:'Hurva Synagogue',anchor:{x:35,z:186,range:89,yaw:-.73,pitch:.55,lift:11},chapters:[
    pair(1965,2026,.48,'A dome returns',
      'The synagogue was destroyed in 1948. In 1965 the site lay in ruins. A memorial arch stood here before reconstruction. The rebuilt synagogue opened in 2010. Look for the windows below its white dome.',
      ['midcentury','The ruined site'],['hurva','The reconstruction']),
    pair(1912,1965,.54,'Before the ruins',
      'The large nineteenth-century synagogue was completed in 1864. Compare its silhouette above the 1912 rooftops with the broken walls of 1965. The surviving height of each fragment is uncertain.',
      ['clocktower','The first dome'],['midcentury','Evidence for the ruins']),
    pair(1965,1980,.52,'A single arch',
      'One stone arch suggests the height of the lost hall. The Jerusalem Foundation dates its preservation project to 1978. The precise dedication date and the orientation of the arch are uncertain.',
      ['midcentury','The remains'],['eighties','The arch project']),
    pair(1980,2026,.45,'From arch to dome',
      'Look through the open arch, then move the divider across the same patch of sky. Workers removed the arch in 2006. The synagogue reopened in 2010.',
      ['eighties','The memorial arch'],['hurva','The rebuilt hall'])
  ]},
  {id:'rock',place:'The eastern precinct',anchor:{x:410,z:-112,range:238,yaw:2.16,pitch:.54,lift:16},chapters:[
    pair(30,740,.453,'Two sanctuaries',
      'Herod’s enlarged Temple complex stood here in 30 CE. Roman forces destroyed the Temple in 70 CE. The Dome of the Rock was completed in 691 or 692. These views share a platform, but the exact position and form of the ancient sanctuary are disputed.',
      ['temple','The Second Temple'],['umayyad','The early shrine']),
    pair(570,740,.41,'The seventh-century change',
      'Compare the open ground in the Byzantine reconstruction with the octagonal shrine and courts of 740. The sparse earlier model reflects gaps in the evidence. The surface of the entire precinct is unknown.',
      ['byzantine','Evidence for the platform'],['umayyad','The Umayyad court']),
    pair(1541,2026,.50,'Changing surfaces',
      'Trace the octagonal outline below the dome. The Ottoman rulers renewed the exterior during the sixteenth century. The model shows mosaics in 1541. The first dated Ottoman tile band comes a few years later. The gold and tile finishes visible today have also been renewed.',
      ['ottoman','Ottoman finishes'],['dome','The modern shrine']),
    pair(30,200,.52,'A disputed temple',
      'A coin from Roman Aelia shows three gods between columns. Cassius Dio writes of a temple to Jupiter in Jerusalem. Its location is disputed. The small building shown here is one possible reading of that evidence.',
      ['temple','The earlier court'],['aelia','Evidence and rival readings'])
  ]},
  {id:'sepulchre',place:'Holy Sepulchre',anchor:{x:-95,z:-156,range:194,yaw:-.35,pitch:.78,lift:10},chapters:[
    pair(30,570,.40,'A quarry becomes a church',
      'A disused quarry and rock-cut tombs preceded the church. By 570 a rotunda, a courtyard and a basilica stretched eastward toward the main street. The quarried rock and the lost roofs are interpretations.',
      ['temple','The quarry'],['byzantine','The basilica and rotunda']),
    pair(570,1149,.5,'A more compact church',
      'Watch the east end of the complex. The long basilica in the earlier reconstruction gives way to a church gathered around the rotunda and a new choir. The models represent selected phases of a much longer rebuilding history.',
      ['byzantine','The earlier plan'],['medieval','The church in 1149']),
    pair(200,570,.44,'Below the church',
      'Compare the low enclosure in the Roman quarry with the later church complex. Excavations document earlier foundations. The form of a shrine above them and its dedication remain uncertain.',
      ['aelia','The Roman quarry'],['byzantine','The church compound'])
  ]},
  {id:'windmill',place:'Montefiore Windmill',anchor:{x:-643,z:606,range:74,yaw:-.84,pitch:.44,lift:6.5},chapters:[
    pair(1912,2026,.45,'Sails above the valley',
      'The mill went up in 1857. It declined after the 1870s and was restored in 2012. The bare cap in the 1912 model is a cautious interpretation. Its precise condition that year is unknown.',
      ['clocktower','The idle mill'],['zion','The restoration']),
    pair(1865,1912,.47,'The early mill',
      'Compare the working mill of the 1860s with the later tower. The recorded positions of the two models differ by a few metres. A shift in the silhouette here reflects uncertainty in registration.',
      ['wilson','The first survey'],['clocktower','The 1912 evidence'])
  ]},
  {id:'gihon',place:'Gihon Spring',anchor:{x:524,z:417,range:84,yaw:.66,pitch:.84,lift:1},chapters:[
    pair(-1700,-701,.505,'Stonework at the spring',
      'Follow the two walls down the slope to the water. A later view shows large stones enclosing the spring. Excavators disagree on when the enclosure was first built. Both its absence in the earlier scene and its broken upper courses in the later one are interpretations.',
      ['bronze','The paired walls'],['iron','The enclosure']),
    pair(-701,30,.56,'What survives on the slope',
      'Look for the large stones around the spring in the Iron Age view. In the later scene a retaining wall supports the slope above the fallen masonry. The small hollow may have been a lime pit. Its date is uncertain and it may be later than 30 CE.',
      ['iron','The slope above the spring'],['temple','The bank above the spring'])
  ]},
  {id:'siloam',place:'The pools of Siloam',anchor:{x:368,z:730,range:238,yaw:1.39,pitch:.83,lift:2},chapters:[
    pair(-701,30,.57,'At the foot of the valley',
      'A dam held back water here by 701 BCE. The later view shows a broad flight of steps down into the larger basin. The water level behind the dam and the use of the later stepped hollow are uncertain.',
      ['iron','The dam and mortar dates'],['temple','The stepped basin']),
    pair(30,570,.556,'Two pools, one name',
      'The small pool near the tunnel outlet lies uphill from the broader depression. By 570 a church stood beside the upper pool, with part of its floor carried on arches. The two sites are easy to confuse on a map.',
      ['temple','The two basins'],['byzantine','The church and pool'])
  ]},
  {id:'damascus',place:'Damascus Gate',anchor:{x:-48,z:-506,range:150,yaw:.28,pitch:.7,lift:7},chapters:[
    pair(200,570,.49,'The column in the square',
      'Two routes lead south from the northern entrance. The Madaba mosaic shows a column between them. The Roman view uses the later mosaic to suggest one layout. Its exact height and date are uncertain.',
      ['aelia','The Roman entrance'],['byzantine','The mosaic and streets']),
    pair(1490,1541,.52,'A new gatehouse',
      'Fragments mark the older approach to the city in 1490. Their height is unknown. In the Ottoman view a fortified gateway spans the same route. Follow the fork in the streets just inside it.',
      ['mamluk','The approach from Nablus'],['ottoman','The northern entrance']),
    pair(1541,2026,.48,'The northern entrance today',
      'The modern approach descends toward the gate. The two towers still frame an entry that turns before reaching the streets inside. Look at the changing ground level outside the wall.',
      ['ottoman','The Ottoman gate'],['damascus','The northern walls today'])
  ]},
  {id:'mamilla',place:'Mamilla Pool',sheet:'wide',anchor:{x:-983.5,z:-108,range:320,yaw:0,pitch:1.52,lift:0},chapters:[
    {...pair(1865,1945,.47,'One pool, two names',
      'Slide the divider across the pool. Wilson’s survey calls it the Upper Pool of Gihon. The 1945 survey layer uses a 1946 sheet here. It reads Mamillah Pool. Both mark this basin inside the cemetery west of the city walls. Gihon Spring lies across town, on the eastern slope.',
      ['atlas1865','The name on Wilson’s map'],['atlas1945','The later sheets']),
      reading:{left:{year:1865,map:true},right:{year:1945,map:true},active:0}},
    pair(1865,1865,.52,'Reading the outline',
      'Look at the long sides of the pool. In both views the eastern end sits a little farther south. The printed outline gives a position and shape. It cannot tell us exactly where the water reached on a particular day.',
      ['atlas1865','The wider plan'],['wilson','Measurements and repairs']),
    {...pair(1865,1912,.43,'A seasonal basin',
      'One view shows standing water. In the other the bed is dry. These are two possible seasonal appearances of a rain-fed reservoir. The contrast does not establish that the pool dried up between the two dates.',
      ['wilson','Rain and repairs'],['clocktower','The winter pool']),framing:poolDetail},
    {...pair(1912,2026,.51,'Where the water collects',
      'Compare the stair and the long masonry walls. Roads and new buildings now stand beyond the cemetery. A shallow winter pool and exposed patches of the bed illustrate one possible water level during restoration work.',
      ['clocktower','The dry bed'],['jaffa','The pool and cemetery today']),framing:poolDetail},
    {...pair(1490,1865,.50,'Across four centuries',
      'The long stone basin already stood here in 1490. Look for the supports along the later walls. Their date is uncertain. The earlier reconstruction leaves them out. The steps and water levels draw on later records.',
      ['mamluk','The medieval pool'],['wilson','The nineteenth-century survey']),framing:poolDetail}
  ]},
  {id:'kubakiyya',place:'Al-Kubakiyya',anchor:{x:-889.8,z:-164.9,range:31,yaw:-2.39,pitch:.47,lift:3.2},chapters:[
    pair(1490,1865,.5,'A dome among the graves',
      'The small square tomb is a point of reference in the Mamilla cemetery. Look for its entrance beneath the arch. A few metres separate the positions on the two plans. This reflects uncertainty in the survey alignment.',
      ['mamluk','The tomb and its windows'],['wilson','The cemetery survey']),
    pair(1865,2026,.48,'A new neighbour',
      'Slide across the entrance and dome. A modern building now stands next to the mausoleum. The surrounding stone markers suggest the character of the cemetery. Individual burials have not been identified in the model.',
      ['wilson','The older surroundings'],['jaffa','The surviving tomb'])
  ]},
  {id:'maps',place:'Old City surveys',anchor:{x:48,z:-18,range:1520,yaw:0,pitch:1.565,lift:0},chapters:[
    pair(1865,1865,.50,'Wilson’s Jerusalem',
      'Align the paper plan with the edges of the eastern precinct. Eleven landmarks withheld from the fit give an RMS displacement of 3.84 m. Roof heights and much of the ordinary building pattern are illustrative.',
      ['atlas1865','Survey registration'],['wilson','The 1865 model']),
    pair(1945,1945,.50,'The Mandate survey',
      'Follow the city wall between towers. Eight landmark checks give an RMS displacement of 5.6 m. The printed grid fits much more closely than the features drawn inside it.',
      ['atlas1945','Survey registration'],['mandate','The 1945 model']),
    pair(1965,1980,.54,'An open space by the wall',
      'The 1965 lane is hemmed in by houses. By December 1980 an open plaza faced the masonry. Look at the raised approach at its southern end. The arrangement of the terraces is approximate.',
      ['midcentury','The earlier lane'],['eighties','The plaza in 1980']),
    { ...pair(1865,1945,.50,'Eighty years apart',
      'Compare the two original sheets. The linework, scripts and symbols change with the surveyors. Check the legends and local alignment before interpreting a difference as construction or demolition.',
      ['atlas1865','The 1865 sheet'],['atlas1945','The 1945 sheet']),
      reading:{left:{year:1865,map:true},right:{year:1945,map:true},active:0}}
  ]},
  {id:'region',place:'Beyond the city walls',sheet:'wide',anchor:{x:-610,z:0,range:10000,yaw:0,pitch:1.565,lift:0},chapters:[
    {...pair(1945,1980,.47,'Two maps of a growing city',
      'Look west of the Old City for the Jerusalem neighbourhoods on either side of the railway. The 1945–46 sheets mark individual buildings. The July 1980 map groups them into larger patches. Compare the edges of the built area. The boundary lines reflect each publisher’s view.',
      ['atlas1945','Survey of Palestine sheets'],['atlas1980','The regional map']),
      framing:{range:4700,yaw:0,pitch:1.565,lift:0},
      reading:{left:{year:1945,map:true},right:{year:1980,map:true},active:0}},
    pair(1980,1980,.54,'Hills and neighbourhoods',
      'Find the walled city, then trace the valleys between the ridges. The map dates to July and the model to December. Fourteen check points give a root mean square error of 44 m. Follow the broad shapes of neighbourhoods.',
      ['atlas1980','Registration and accuracy'],['eighties','Jerusalem in December']),
    {...pair(1980,2026,.5,'Following the railway',
      'Look south of the Old City for the railway curving in from the west. The old terminus is now a public venue. Compare the larger areas of development along the hills. The map is too general for matching individual buildings.',
      ['atlas1980','The old line'],['geodata','Present-day survey']),
      reading:{left:{year:1980,map:true},right:{year:2026,map:false},active:0}}
  ]}
]

export function chapterOf(journey:Journey,index:number):Guide{
  const safe=Number.isInteger(index)&&journey.chapters[index]?index:0
  return {journey,index:safe,chapter:journey.chapters[safe]}
}
export function available(list:Entry[]){
  const exists=(f:Frame)=>list.some(e=>e.year===f.year&&(f.map?e.plate:!e.paperOnly))
  return journeys.filter(j=>j.chapters.every(c=>exists(c.reading.left)&&!!c.reading.right&&exists(c.reading.right)))
}
export function findGuide(params:URLSearchParams,list:Entry[]){
  const journey=available(list).find(j=>j.id===params.get('story'))
  if(journey)return chapterOf(journey,Number(params.get('chapter'))-1)
}
export function shows(guide:Guide,r:Reading){
  const pair=guide.chapter.reading
  return !!r.right&&!!pair.right&&sameFrame(pair.left,r.left)&&sameFrame(pair.right,r.right)
}
export function guideDates(guide:Guide){
  const {left:a,right:b}=guide.chapter.reading
  const label=(f:Frame)=>date(f.year)+(f.map?' map':a.year===b?.year?' model':'')
  return label(a)+'  /  '+label(b!)
}
