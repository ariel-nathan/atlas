import {date,sameFrame,type Frame,type Reading,type Entry} from './story.ts'
import {fold,type SiteRef} from './locations.ts'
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
      ['aelia','The Roman quarry'],['byzantine','The church compound']),
    pair(350,570,.48,'A view of the tomb',
      'Look into the courtyard at the western end of the basilica. The earlier view shows a small shrine in the open air. By 570 a great round church sheltered it. The date of the switch from open court to rotunda is debated.',
      ['constantine','The open court hypothesis'],['byzantine','The rotunda']),
    pair(1055,1149,.53,'Closing the courtyard',
      'Find the open court between the rotunda and a row of chapels in 1055. In the next view a roof covers much of this space. The new church brought several previously separate sites together. Work continued after 1149.',
      ['fatimid','The rebuilt rotunda'],['medieval','The church and chapels'])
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
      ['temple','The two basins'],['byzantine','The church and pool']),
    pair(-580,-100,.44,'A dam before the steps',
      'Trace the barrier across the outlet of the valley. Its lower courses date back to the Iron Age. Both views show the hollow before the broad stone steps of the later pool. The extent of open water in either year is uncertain.',
      ['ruins','The exposed dam'],['hasmonean','Water behind the barrier'])
  ]},
  {id:'damascus',place:'Damascus Gate',anchor:{x:-57.25,z:-522,range:168,yaw:.46,pitch:.62,lift:1},chapters:[
    pair(200,570,.49,'The column in the square',
      'Two routes lead south from the northern entrance. The Madaba mosaic shows a column between them. The Roman view uses the later mosaic to suggest one layout. Its exact height and date are uncertain.',
      ['aelia','The Roman entrance'],['byzantine','The mosaic and streets']),
    pair(1490,1541,.52,'A new gatehouse',
      'Fragments mark the older approach to the city in 1490. Their height is unknown. In the Ottoman view a fortified gateway spans the same route. Follow the fork in the streets just inside it.',
      ['mamluk','The approach from Nablus'],['ottoman','The northern entrance']),
    {...pair(1541,2026,.48,'The northern entrance today',
      'Look down the slope between the two towers. The approach now descends in steps to a bridge. Beyond the opening, a turn to the left and another to the right lead into the city.',
      ['ottoman','The Ottoman gate'],['damascus','The northern walls today']),
      framing:{range:110,yaw:-2.23,pitch:.48,lift:2}},
    {...pair(1935,1945,.53,'The shops outside the gate',
      'Find the two rows of shops under the towers. Photographs from September 1937 show workers taking them down. By 1945 the cleared ground opened up the view of the walls. The colours of the shades and the shape of the steps are estimates.',
      ['thirties','Shops on the 1935 survey'],['mandate','Photographs of the clearance']),
      framing:{range:85,yaw:-2.46,pitch:.44,lift:2.2}},
    {...pair(1980,1995,.53,'A place to sit',
      'Follow the curve of the steps outside the gate. Work on the square was under way in 1980. The first phase finished in 1981, with seating cut into the slope. The exact extent of the works in the earlier view is uncertain.',
      ['eighties','The square under construction'],['nineties','The stepped approach']),
      framing:{range:126,yaw:-2.94,pitch:.7,lift:0}},
    {...pair(1865,2026,.36,'The arch below the bridge',
      'Look to the left of the main doorway, close to the ground. In 1865 rubble reached the curve of the older arch. Today a stair leads down beside the bridge to the Roman passage. The depth of the cutting is approximate.',
      ['wilson','A survey and two photographs'],['damascus','The eastern arch'],['integration','The two levels']),
      framing:{range:30,yaw:-2.5,pitch:.38,lift:.4}},
    {...pair(1865,1865,.5,'Two turns in the wall',
      'Trace the entrance on the survey. The street disappears under the wall and emerges farther east. The turn and the descent explain why the two doors face different parts of the street. The vaults hide most of the route from above.',
      ['atlas1865','The city sheet'],['wilson','The gate passage'],['integration','Street levels']),
      framing:{range:148,yaw:0,pitch:1.565,lift:0}}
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
  {id:'station',place:'Jerusalem railway station',sheet:'wide',anchor:{x:-617,z:1059,range:91,yaw:-1.11,pitch:.41,lift:5.1},chapters:[
    pair(1898,2026,.48,'From platform to promenade',
      'The first passengers from Jaffa arrived here in 1892. Follow the platform past the taller middle of the building. A timber deck now covers much of the yard. Look for rails in the paving beyond it. The train in the earlier view is illustrative.',
      ['railway','The steam railway'],['station','The surviving station']),
    pair(1898,1935,.53,'Room for a wider track',
      'Look between the rails. The Ottoman line used a metre gauge. Under British administration the tracks were laid 1.435 metres apart. The canopies and sidings are estimates drawn from photographs and plans.',
      ['railway','Rails and rolling stock'],['thirties','The 1935 survey']),
    {...pair(1945,1945,.51,'Finding the right building',
      'Find the smaller passenger building at the north end. A second, longer building stands farther south. It served the goods yard. The printed symbol for a railway is wider than the rails, so follow the shapes of the buildings.',
      ['atlas1945','Reading the outer sheets'],['mandate','Station and goods yard']),
      framing:{range:305,yaw:0,pitch:1.565,lift:0}},
    {...pair(1995,2026,.49,'After the last train',
      'Trains still stopped here in 1995. Service ended in 1998. The station reopened as a public venue in 2013. Look for the high canopy beside the old platform. Its fabric panels can change with the seasons.',
      ['nineties','The closing years'],['station','Conservation and reuse']),
      framing:{range:122,yaw:-.92,pitch:.67,lift:6}}
  ]},
  {id:'givati',place:'Givʿati excavation',anchor:{x:392.2,z:273.9,range:43,yaw:.19,pitch:.9,lift:2.2},chapters:[
    pair(-701,-580,.5,'A floor among the ruins',
      'The three rooms on the slope belonged to a large building. Timbers suggest that an upper floor was added after 701 BCE. Look for the pale slabs that fell when the building burned. How much rubble remained exposed in 580 BCE is uncertain.',
      ['iron','Dating the upper floor'],['ruins','Fire and collapse']),
    {...pair(-580,-100,.53,'Building over the debris',
      'Layers of soil and pottery covered the earlier ruins. Later excavators found traces of ovens and fieldstone walls. The terraces in this view suggest how the slope could have been divided. Their spacing is an estimate.',
      ['ruins','What survived the fire'],['hasmonean','Reusing the slope']),
      framing:{range:150,yaw:-2.08,pitch:1.15,lift:4}},
    {...pair(-100,350,.55,'A house with two courts',
      'Look uphill from the broad street for a house with a red roof and two open courts. Excavators associate its collapse with the earthquake of 363 CE. The house and the earlier finds occupy different parts of the same excavation.',
      ['hasmonean','The hillside'],['constantine','The Roman house']),
      framing:{range:212,yaw:1.35,pitch:1.11,lift:3}}
  ]},
  {id:'cotton',place:'Cotton Merchants’ Gate',anchor:{x:306,z:-111,range:47,yaw:1.28,pitch:.25,lift:8},chapters:[
    pair(1490,1541,.45,'Above the arch',
      'Look high in the recess for rows of small stone cells. The gate leads from the raised precinct to a covered street built in the fourteenth century. The rows continue in the Ottoman view. The carved details are interpretations.',
      ['mamluk','The Mamluk portal'],['ottoman','Changes at the market']),
    {...pair(1541,1800,.54,'Daylight along a slope',
      'Follow the long roof west from the gate. A sequence of openings admitted light to the vaulted street. Its western end is lower than the eastern court. The reconstructed slope draws on much later measurements.',
      ['ottoman','Fountain and roof openings'],['eighteenth','The street in 1800']),
      framing:{range:183,yaw:3.02,pitch:.96,lift:5}},
    {...pair(1800,2026,.49,'Where the street meets the court',
      'Find the striped arch, then trace the line of the covered street behind it. The vault and shopfronts have been repaired many times. A difference in the colours or position of a small opening may reflect how the model was made.',
      ['eighteenth','The eastern entrance'],['souk','The market today']),
      framing:{range:52,yaw:1.38,pitch:.24,lift:7}},
    {...pair(1865,2026,.5,'The width of a doorway',
      'Look through the smaller opening inside the high recess. A published measurement gives the door a width of 2.5 metres and a height of 4 metres. The 1865 plan helps locate the threshold. It does not record every detail of the carved stone.',
      ['wilson','The 1865 survey'],['souk','The covered street'],['integration','Door measurements and levels']),
      framing:{range:31,yaw:1.75,pitch:.18,lift:5}}
  ]},
  {id:'cross',place:'Monastery of the Cross',anchor:{x:-2152,z:546,range:110,yaw:-.52,pitch:.55,lift:2},chapters:[
    pair(1055,2026,.51,'A church inside a monastery',
      'Find the large dome in the middle of the enclosure. A Georgian manuscript dates the work of the scribes here to 1055. Work on the church may still have been under way. The earliest roofs and the extent of the enclosure are uncertain.',
      ['fatimid','The rebuilding in the eleventh century'],['cross','The surviving church']),
    {...pair(1149,1490,.51,'The east end',
      'Follow the line of the church towards its rounded east end. Surveyors later drew three apses here. On the middle one they saw writing dated 1493. The plan helps us reconstruct the church, but tells us less about the rooms along the outer walls.',
      ['medieval','The Georgian monastery'],['mamluk','The church in 1490'],['cross','The nineteenth-century survey']),
      framing:{range:73,yaw:1.96,pitch:.54,lift:3}},
    {...pair(1541,1800,.45,'Two dates for a repair',
      'An inscription in Georgian above the west door records repairs in 1643. Its Greek counterpart gives 1644. The dome was among the parts repaired. The models suggest its profile on either side of that work. Its exact covering is unknown.',
      ['ottoman','Before the repairs'],['eighteenth','Inscriptions over the entrance']),
      framing:{range:65,yaw:-1.44,pitch:.45,lift:4}},
    {...pair(1800,2026,.46,'A tower beside the dome',
      'Look for a tall, narrow belfry next to the church and the extra buildings around the courts. A school of theology opened here in the nineteenth century. The belfry and library also date to that century.',
      ['eighteenth','The enclosed courts'],['cross','School, library and belfry']),
      framing:{range:121,yaw:-.64,pitch:.62,lift:3}}
  ]},
  {id:'new-hotel',place:'Grand New Hotel',anchor:{x:-278,z:20,range:54,yaw:-.5,pitch:.27,lift:6},chapters:[
    pair(1898,1912,.47,'Shades over the shops',
      'Look below the balconies. Shop shades were taken down inside Jaffa Gate for the imperial visit in 1898. A photograph from the next decade shows two awnings here. Showing all four shops shaded in 1912 is an interpretation.',
      ['railway','The 1898 visit'],['clocktower','The shop listings and photograph']),
    {...pair(1912,1935,.51,'One entrance, two names',
      'Follow the paired columns beside the hotel door. The Grand New Hotel appears on a later survey as Hotel Citadel. A photograph from about 1920–33 gives a close view of these columns. The shutters and awnings could change from day to day.',
      ['clocktower','Grand New Hotel'],['thirties','Hotel Citadel and the shopfronts']),
      framing:{range:26,yaw:-.17,pitch:.15,lift:4}},
    {...pair(1945,1945,.50,'A lane through the hotel',
      'Find the gate in the city wall, then move east along the street. A narrow lane runs north between the two wings of the hotel. Use the map to check the turn in the passage. The survey cannot resolve the details of the balconies overhead.',
      ['atlas1945','The Old City sheet'],['mandate','The block inside Jaffa Gate']),
      framing:{range:146,yaw:0,pitch:1.565,lift:0}}
  ]},
  {id:'book',place:'Shrine of the Book',anchor:{x:-2661,z:394,range:94,yaw:-.64,pitch:.45,lift:7},chapters:[
    pair(1965,2026,.5,'A white dome and a black wall',
      'The curved roof rises out of a square pool. Just east of it stands a dark wall of basalt. The architects paired these forms in 1965. Both surfaces have since been renewed, including the white tiles that catch the sun.',
      ['midcentury','Kiesler and Bartos’s design'],['museum','The 2004 restoration']),
    {...pair(1965,1980,.49,'Across the museum grounds',
      'Start at the pool and follow the broad path uphill to the pale galleries. Look for the curved terraces next to the straight walls. Isamu Noguchi designed the sculpture garden for the museum’s opening. Plantings and individual paths are approximate.',
      ['midcentury','The 1965 campus plan'],['eighties','The complex in 1980'],['museum','The art garden']),
      framing:{range:448,yaw:-2.38,pitch:.81,lift:0}}
  ]},
  {id:'museum',place:'Israel Museum galleries',anchor:{x:-2550,z:532,range:396,yaw:.88,pitch:.94,lift:2},chapters:[
    pair(1965,1980,.52,'Square roofs on a slope',
      'Look for a cluster of square roofs climbing the hill. Each repeated unit shelters part of a gallery. The museum grew by adding more of them. The curving walls below the galleries belonged to the garden from the start.',
      ['midcentury','First galleries and roof structure'],['eighties','Additions by 1980']),
    {...pair(1995,2026,.46,'A new way up',
      'Follow the long promenade towards the galleries. The 2010 renewal added glass pavilions and a second route beneath the promenade. Look for the closely spaced slats around the new buildings. The underground route is hidden from this view.',
      ['nineties','The museum in 1995'],['museum','The new glass pavilions']),
      framing:{range:350,yaw:-2.72,pitch:.68,lift:4}}
  ]},
  {id:'theatre',place:'Jerusalem Theatre',anchor:{x:-1459,z:898,range:211,yaw:-1.11,pitch:.72,lift:5},chapters:[
    pair(1980,1995,.48,'From one hall to four',
      'The Sherover opened in 1971 with one auditorium. Look west of the taller stage building. The wing completed in February 1986 added three halls and a second approach from Chopin Street.',
      ['eighties','The original hall'],['nineties','The Crown wing'],['theatre','The two entrances']),
    {...pair(1995,2026,.49,'Above the glass doors',
      'Stand on the Marcus Street side. A concrete relief by Yehiel Shemi hangs over the entrance. The changing shadows help pick out its depth above the glass. The models simplify the sculpture and the joints in the façade.',
      ['nineties','The public square'],['theatre','The entrance relief']),
      framing:{range:135,yaw:.54,pitch:.34,lift:7}}
  ]},
  {id:'maps',place:'Old City surveys',anchor:{x:48,z:-18,range:1520,yaw:0,pitch:1.565,lift:0},chapters:[
    pair(1865,1865,.50,'Wilson’s Jerusalem',
      'Align the paper plan with the edges of the eastern precinct. Eleven landmarks withheld from the fit give an RMS displacement of 3.84 m. Roof heights and much of the ordinary building pattern are illustrative.',
      ['atlas1865','Survey registration'],['wilson','The 1865 model']),
    pair(1945,1945,.50,'The Mandate survey',
      'Follow the city wall between towers. Eight landmark checks give an RMS displacement of 5.6 m. The printed grid fits much more closely than the features drawn inside it.',
      ['atlas1945','Survey registration'],['mandate','The 1945 model']),
    {...pair(1945,2026,.58,'Tracing the city wall',
      'Start at the northern gate. Follow the wall east around the corner, then south along the Kidron Valley. The towers and bends help line up the map. Roof outlines and narrow streets have changed, and small shifts also reflect survey errors.',
      ['atlas1945','The original survey'],['geodata','The modern street plan']),
      reading:{left:{year:1945,map:true},right:model(2026),active:0}},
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

/** Text can match any historical name for this place. Numbers refer to
 * displayed years only, even if the essay mentions another date. */
export function storyIndex(stories:Journey[],paths:Map<string,SiteRef[]>){
  const rows=stories.flatMap(j=>{
    const names=[fold(j.place),...(paths.get(j.id)?.map(r=>r.words)??[])].join(' ')
    return j.chapters.map(({reading:{left,right},title,text},i)=>{
      const years=[left.year,right!.year]
      const words=names+' '+fold(title+' '+text)+(left.map||right?.map?' map':'')
      return {guide:chapterOf(j,i),years,words}
    })
  })
  return (value:string,current?:number):Guide[]=>{
    const query=fold(value.replace(/(^|\s)[-−](\d+)/g,'$1$2 bce'))
    const fields=query.split(' ').filter(Boolean)
    if(!fields.length&&current===undefined)return stories.map(j=>chapterOf(j,0))
    const match=fields.map((word,i)=>{
      if(/^\d+$/.test(word)){
        const year=Number(word),era=fields[i+1]
        return ({years}:typeof rows[number])=>years.some(y=>era==='bce'||era==='bc'?y===-year:era==='ce'||era==='ad'?y===year:Math.abs(y)===year)
      }
      if(word==='bc'||word==='bce')return ({years}:typeof rows[number])=>years.some(y=>y<0)
      if(word==='ce'||word==='ad')return ({years}:typeof rows[number])=>years.some(y=>y>0)
      return ({words}:typeof rows[number])=>words.includes(word)
    })
    return rows.filter(row=>(current===undefined||row.years.includes(current))&&match.every(test=>test(row))).map(row=>row.guide)
  }
}
