import type {Ground,Landmark,Point} from '../types.ts'
import {ll,type Period} from '../period.ts'
import {hurva,cardo} from './eighties/quarter.ts'
import {western,porat,excavations} from './eighties/plaza.ts'
import {dome,scales,aqsa,westWalk,qaytbay,fakhriyya,terrace,central} from './eighties/sanctuary.ts'
import {sepulchre,omar,redeemer,dormition,magdalene,nations,ascension} from './eighties/churches.ts'
import {damascus} from './eighties/damascus.ts'
import {jaffa,citadel,james} from './eighties/gates.ts'
import {railway,freight,bus,ymca,kingDavid,notreDame,rockefeller,mill,mamilla} from './eighties/civic.ts'
import {andrew,khan} from './eighties/stationRoad.ts'
import {theatre} from './eighties/talbiya.ts'
import {clal,plazaHotel,gilo,shrine,museum} from './eighties/modern.ts'
import {angle,approach,gateFooting,grade} from './eighties/valley.ts'
import {core,lanes,pads} from './eighties/plan.ts'
import {districts} from './eighties/districts.ts'
import {arteries} from './eighties/streets.ts'
import {buildings} from './eighties/blocks.ts'

function site(id:string,name:string,[x,z]:Point,clear:number,range:number,yaw:number,
              build:Landmark['build'],note:string,footing?:Ground):Landmark & {footing?:Ground}{
  return {id,name,lon:35.231+x/94735,lat:31.777-z/110896,clear,range,yaw,build,note,footing}
}

const landmarks:Landmark[]=[
  site('hurva','Hurva memorial arch',ll(35.231377,31.775321),18,47,.64,hurva,
    'A single sixteen-metre stone arch frames open sky above the ruined hall. The Jerusalem Foundation dates its project to 1978. Sources disagree on the year and the side restored.'),
  site('plaza','Western Wall · al-Buraq',ll(35.23425164,31.77665826),37,116,-1.07,western,
    'The 1967 demolition of the Maghrebi Quarter displaced its residents. Broad terraces now face the wall. At the south end, earlier masonry and earth still support the covered ascent.'),
  site('cardo','Excavation of the Cardo',ll(35.2308996,31.7750291),12,58,.73,cardo,
    'New roofs stand above the excavated colonnaded street. The extent of the paving and the positions of loose drums are estimates for a restoration still under way.'),
  site('porat','Porat Yosef',[239,194],18,89,1.04,porat,
    'The new building steps down the hillside in arched galleries. Construction photographs and a 1981 inspection bracket this view. The roof finish in December is uncertain.'),
  site('excavations','South wall excavations',[389,166],33,132,.53,excavations,
    'The great dig south of the enclosure has ended. Broken walls, paving and a portion of the monumental steps remain exposed here. The exact edges of the trenches are uncertain.'),
  site('dome','Dome of the Rock',central,41,114,.68,dome,
    'Gold-colored anodized aluminum covers the dome in 1980. On the raised terrace, the much smaller Dome of the Chain stands to its east on an outer ring of eleven columns.'),
  site('scales','The arcades of the Scales',terrace(0,60),8,142,1.88,scales,
    'Flights of steps and eight separate arcades mark the change in level around the raised terrace. The circular al-Kas fountain lies on the approach from the south.'),
  site('qaytbay','Fountain of Qaytbay',[329.2,-86.35],6,24,1.03,qaytbay,
    'A high carved stone dome rises above three grilled windows and an east-facing door. A photograph from the 1970s records this small Mamluk fountain on the western court.'),
  site('riwaq','The western riwaq',terrace(-101,-53),12,151,1.08,westWalk,
    'A long covered walk runs along the west side of the sanctuary. The bays and houses above it are grouped schematically to show the difference in scale across the court.'),
  site('fakhriyya','Al-Fakhriyya minaret',[354,116],9,59,-.92,fakhriyya,
    'The shortest minaret in the sanctuary stands at its southwest corner. Two older halls beside it have housed the Islamic Museum since 1929.'),
  site('aqsa','Al-Aqsa prayer hall',ll(35.23562,31.77619),35,128,-2.62,aqsa,
    'Seven entrances open behind the northern portico. Restoration after the 1969 fire continues. The dome is shown in muted silver because the exact sequence of recladding is uncertain.'),
  site('sepulchre','Church of the Holy Sepulchre',[-122,-166],31,108,.38,sepulchre,
    'In December 1980 the rebuilt dome closes over the rotunda. Look for the broad new metal roof west of the smaller dome and the two arches of the entrance below.'),
  site('omar','Mosque of Omar',[-128,-98],8,55,-.72,omar,
    'A slender square minaret with a projecting balcony stands across the courtyard from the church. The adjoining prayer room is shown in outline.'),
  site('redeemer','Church of the Redeemer',ll(35.23056,31.77789),17,86,-.99,redeemer,
    'The stair-like top of the Lutheran bell tower rises over the roofs of the Muristan. Its scale makes the short distance to the Holy Sepulchre easy to see.'),
  site('jaffa','Jaffa Gate · Bab al-Khalil',ll(35.2275435,31.7766282),10,44,-1.94,jaffa,
    'The Ottoman gateway turns through a right angle. The wider opening beside it carries the roadway cut in 1898. Beyond the walls, clearance has interrupted the approach through Mamilla.'),
  site('citadel','Jerusalem Citadel',ll(35.228,31.776),29,145,-1.06,citadel,
    'A tall Ottoman minaret marks the southern corner of this irregular group of stone towers. The inner court predates the museum that opened in 1989.'),
  site('damascus','Damascus Gate · Bab al-Amud',approach,18,80,angle-Math.PI,damascus,
    'Work has begun on the stepped square outside the gate. The extent finished by December is uncertain. Turn left inside, then right to follow the falling lane toward the fork.',gateFooting),
  site('james','Cathedral of Saint James',ll(35.22908,31.77455),16,67,-1.15,james,
    'The domed Armenian cathedral opens toward a west court. Its low arcade and tall drum separate the entrance from the surrounding convent roofs.'),
  site('dormition','Dormition Abbey',ll(35.228991,31.772155),20,108,-.93,dormition,
    'Outside Zion Gate a steep roof covers the circular church, with a separate bell tower toward the valley. The surrounding monastic buildings are simplified.'),
  site('magdalene','Church of Mary Magdalene',ll(35.240855,31.7789),13,56,-1.14,magdalene,
    'Seven gilded onion domes stand out against the olive trees above the Kidron. Their profiles are approximate.'),
  site('nations','Church of All Nations',ll(35.239763,31.779305),17,63,-1.18,nations,
    'Twelve low domes form a checkerboard behind the church front at Gethsemane. Colored stone suggests the mosaic high on the west façade.'),
  site('ascension','Russian Ascension tower',ll(35.24744,31.77883),10,123,-1.38,ascension,
    'The tall bell tower on the Mount of Olives gives an eastern point of reference far above the churches on the slope. The monastery enclosure is approximate.'),
  site('station','Jerusalem railway station',[-618,1057.2],18,85,-1.02,railway,
    'The two-storey passenger pavilion stands between low wings. Follow the track past the freight sheds to the south and it curves west through the German Colony.'),
  site('rail-shed','Railway freight shed',[-610,1116],16,83,-.94,freight,
    'South of the passenger station, a long warehouse stands beside the tracks. Its pitched roof follows the type recorded in the conservation survey. The loading bays are approximate.'),
  site('khan','Khan Theatre',[-590,953],23,88,.44,khan,
    'A vaulted entrance leads into the old khan beside the railway. The theatre opened in 1967. Repairs in 1979 improved the acoustics in the hall.'),
  site('andrew','St Andrew’s Scottish Memorial Church',[-544,897],14,77,-.88,andrew,
    'A pale dome and a square belfry rise above the guest house near the station. The stone of this 1930 church was chosen for the speed with which it would weather.'),
  site('bus','Old central bus station',ll(35.20322,31.78913),32,133,.95,bus,
    'Near the western entrance to town, a low terminal and rows of open platforms serve the bus station. The canopies are a type study based on period views.'),
  site('ymca','Jerusalem YMCA',ll(35.2215523,31.7742883),31,138,1.21,ymca,
    'A forty-six-metre tower rises between two domed wings. Palms and deep arches frame the approach from King David Street.'),
  site('king-david','King David Hotel',ll(35.2225158,31.7743582),31,124,1.18,kingDavid,
    'The long pinkish stone façade faces across the valley toward the Old City. The elevation includes the upper floors added in 1967.'),
  site('notre-dame','Notre Dame of Jerusalem',ll(35.2259506,31.7800022),27,129,1.04,notreDame,
    'Two round towers flank the entrance opposite New Gate. The nineteenth-century hospice became a pontifical institute in 1978.'),
  site('rockefeller','Palestine Archaeological Museum',[446,-820],31,132,.42,rockefeller,
    'Also known as the Rockefeller Museum, the building combines a high octagonal tower with a long open court. A narrow pool runs between the arcades.'),
  site('mamilla','Mamilla Pool',[-983,-109],39,118,.47,mamilla,
    'A rectangular stone basin stands among the surviving graves. Small patches of winter runoff are illustrative. The water level in December 1980 is unknown.'),
  site('mill','Montefiore windmill',ll(35.2242095,31.7715324),7,33,.77,mill,
    'The stone mill above Mishkenot Sha’ananim carries replacement sails. Their form is an interpretation of the 1970s restoration.'),
  site('clal','Clal Center',[-1562,-791],48,156,2.89,clal,
    'A broad podium and office slab occupy the former Alliance school site. The complex opened in 1978. A displaced stone gate recalls the earlier school.'),
  site('plaza-hotel','Jerusalem Plaza Hotel',[-1248,74],26,126,1.1,plazaHotel,
    'The hotel opened in 1973. Deep rows of balconies catch the afternoon light on a tall slab above the older roofs of central Jerusalem.'),
  site('theatre','Sherover Theatre',[-1459,898],27,151,.59,theatre,
    'A broad stone square climbs from Marcus Street to the low glazed doors. Look above the relief for the high stage loft. The planted ground to the west still lies open before the Crown extension.'),
  site('shrine','Shrine of the Book',[-2661,394],21,82,-.52,shrine,
    'Walk past the lawn to the square pool under a tiled white dome. East of the water the stair disappears below a dark basalt wall. Four stone seats form a circle among the trees.'),
  site('museum','Israel Museum galleries',[-2542,526],25,183,-.69,museum,
    'An outdoor stair leads up past the sculpture garden. The stone galleries on the hill have grown since 1965. A narrow band of windows separates each pale wall from the edge of its roof.'),
  site('gilo','Gilo hillside housing',[-3840,5220],23,90,-.96,gilo,
    'Overlapping terraces and an external stair follow the hillside. This example interprets a 1973–76 housing design. Its position within Gilo is illustrative.')
]

const eighties:Period & {grade:(base:Ground)=>Ground}={
  id:'eighties',issue:'ATLAS-0024',year:1980,style:'contemporary',
  name:'Jerusalem in December 1980',
  summary:'The new rotunda dome closes over the Holy Sepulchre while a single stone arch marks the ruined Hurva. Beyond the walls, tall hotels and stepped apartment blocks change the ridgelines.',
  evidence:'A 1980 map and UNESCO field reports guide the city. Dated photographs and excavation accounts give finer detail. Street frontages, the extent of new housing and work in progress are approximate.',
  changes:[
    'A broad Western Wall plaza replaces the narrow lane and much of the Maghrebi Quarter.',
    'New roofs overlook the unfinished Cardo. The Hurva arch still stands open to the sky.',
    'Low bus platforms and a working railway terminus mark two approaches to the city.'
  ],
  landmarks,zones:[...core,...districts],routes:[...lanes,...arteries],buildings,pads,grade
}
export default eighties
