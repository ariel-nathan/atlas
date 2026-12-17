import {ll} from '../period.ts'
import {flanks,gateFooting,marketGrade,shops,valley} from './midcentury/valley.ts'
import type {Period} from '../period.ts'
import type {Landmark,Point} from '../types.ts'
import {colony,khan,scots} from './midcentury/nearby.ts'
import {core,oldRoutes,pads,wallPoint} from './midcentury/core.ts'
import {northAndEast,west,green} from './midcentury/districts.ts'
import {roads} from './midcentury/roads.ts'
import {around,blocks,courts} from './midcentury/blocks.ts'
import {aqsa,dome,walk} from './midcentury/court.ts'
import {hurva,maghrebi} from './midcentury/lower.ts'
import {sepulchre,redeemer,dormition} from './midcentury/churches.ts'
import {david,jaffa} from './midcentury/west.ts'
import {hotel,nayot} from './midcentury/modern.ts'
import {galleries,galleryFooting,shrine} from './midcentury/campus.ts'
import {damascus} from './midcentury/damascus.ts'
import {ascension,magdalene,rockefeller,terminus,ymca} from './midcentury/skyline.ts'

function site(id:string,name:string,[x,z]:Point,clear:number,range:number,yaw:number,
              build:Landmark['build'],note:string):Landmark{
  return {id,name,lon:35.231+x/94735,lat:31.777-z/110896,clear,range,yaw,build,note}
}

const museum=ll(35.20415,31.77215), book=ll(35.2029114,31.7734431)
const mount=ll(35.24382,31.77586), terrace=ll(35.20183,31.76758)
const eastMuseum=ll(35.23568,31.78439), westTower=ll(35.22136,31.77424)

const landmarks:Landmark[]=[
  site('dome','Dome of the Rock',ll(35.235297,31.778018),61,119,.64,dome,
    'The restoration completed in 1964 gave the dome gold-colored aluminum cladding. The smaller open pavilion to the east is the Dome of the Chain.'),
  site('aqsa','Al-Aqsa prayer hall',ll(35.235620,31.776190),42,136,-2.78,aqsa,
    'A pale aluminum dome rose over the seven-aisled hall in 1965. The darker lead covering dates to a later restoration.'),
  site('maghrebi','Maghrebi Quarter',wallPoint(-42,18),44,147,-.77,maghrebi,
    'The houses left a lane less than four metres wide along the Western Wall. The large cupola marks the approximate site of the Afdaliyya school.'),
  site('hurva','The ruined Hurva',[35,186],23,65,2.15,hurva,
    'The dome was gone by 1948. Even the later freestanding memorial arch lay in the future. The shape of the remaining masonry is inferred.'),
  site('sepulchre','Church of the Holy Sepulchre',[-121,-169],33,106,.34,sepulchre,
    'Restoration was underway in 1965. Archaeologists examined part of the paved court in front of the paired portals that year.'),
  site('jaffa','Jaffa Gate',ll(35.2275435,31.7766282),12,52,-1.94,jaffa,
    'The Ottoman gate had lost its clock tower decades earlier. The upper hotel rooms still overlooked the square on the city side.'),
  site('david','Tower of David',[-278,100],30,112,-1.02,david,
    'The tall Ottoman minaret and the broad stone tower frame a much lower court. The galleries of today’s museum came later.'),
  Object.assign(site('damascus','Damascus Gate',[-56,-513],16,73,-2.43,damascus,
    'Fan-shaped steps lead into a bent passage behind the carved stone gate. Beyond it, the street falls to the fork between Khan al-Zeit and al-Wad.'),
    {footing:gateFooting}),
  site('shrine','Shrine of the Book',book,24,86,-.38,shrine,
    'The museum opened in 1965. The white porcelain roof echoes a jar lid, facing a black basalt wall across the paved court.'),
  Object.assign(site('museum','Israel Museum galleries',museum,43,252,-1.14,galleries,
    'The first galleries opened in May 1965. Square concrete roofs step up the hill between the archaeology and art wings. Curved walls support Noguchi’s garden.'),
    {footing:galleryFooting}),
  site('intercontinental','Hotel Inter-Continental',mount,58,206,-1.96,hotel,
    'The long, low wings of this hotel opened on the Mount of Olives in 1964. Their lengths and arrangement are approximate.'),
  site('nayot','Nayot hillside housing',terrace,43,99,-.65,nayot,
    'A representative row from the early 1960s shows private stairs to the upper flats and garden doors below. The site of this row is approximate.'),
  site('ymca','Jerusalem International YMCA',westTower,55,163,1.56,ymca,
    'The 1933 building still stood high above much of the western city. The carillon tower rises between two domed wings.'),
  site('rockefeller','Palestine Archaeological Museum',eastMuseum,44,128,.56,rockefeller,
    'The limestone museum opened in 1938. Its pool and arcaded courtyard lie just beyond the northeastern corner of the Old City.'),
  site('station','Jerusalem railway station',ll(35.2244876,31.7674503),20,76,1.93,terminus,
    'Rail services resumed in 1949. The two-storey passenger hall stood between low wings at the northern end of the station. A separate warehouse stood farther south.'),
  site('scots','St Andrew’s Church and hospice',[-546,892],18,75,.29,scots,
    'The square bell tower and pale dome rise above the road to the station. The church and its hospice opened in 1930. The hospice saw only occasional use between 1948 and 1967.'),
  site('khan','Khan courtyard',[-593,949],18,67,-1.98,khan,
    'In 1965 a woodworking shop occupied the old courtyard complex. The arched rooms became a theatre in 1967–68. The condition of the walls is uncertain.'),
  site('colony','German Colony meeting hall',[-708,1095],12,73,-1.97,colony,
    'At the fork of Emek Refaim and Bethlehem Road, the Armenian congregation used the former Templer hall. Two old school buildings stood in the same grounds.'),
  site('western-arcade','Western arcade and Qaytbay fountain',[302,-157],12,182,1.73,walk,
    'The arcades, schools and small domed fountain frame the west side of the esplanade. The sequence of bays is schematic.'),
  site('redeemer','Church of the Redeemer',[-43,-99],19,91,-.71,redeemer,
    'The 1898 tower above the Muristan provides a point of comparison with the lower domes around the Holy Sepulchre.'),
  site('dormition','Dormition Abbey',[-190,537],25,119,-1.42,dormition,
    'The high roof with corner turrets and the neighboring bell tower have marked Mount Zion since the early twentieth century.'),
  site('magdalene','Church of Mary Magdalene',ll(35.24093,31.77888),17,71,-1.15,magdalene,
    'Small onion domes surround a taller central one on the olive slope. Their precise finish in 1965 is uncertain.'),
  site('ascension','Ascension bell tower',ll(35.24744,31.77883),12,133,-1.51,ascension,
    'The slender nineteenth-century bell tower rises about 64 metres on the ridge above At-Tur. Nearby convent buildings are approximate.')
]

const midcentury:Period & {grade:typeof marketGrade}={
  grade:marketGrade,
  id:'midcentury',issue:'ATLAS-0019',year:1965,style:'midcentury',
  name:'Mid-century Jerusalem',
  summary:'The new Israel Museum steps up a western hillside. In the Old City, Maghrebi houses still stand beside the Western Wall and the Hurva lies in ruins.',
  evidence:'The 1945 survey anchors the older streets. Photographs, institutional histories and descriptions of growth to 1967 guide the later fabric. Outer districts and individual houses are approximate.',
  changes:[
    'Gold-colored and silver-colored aluminum cover the two great domes.',
    'A narrow lane separates the Maghrebi houses from the Western Wall.',
    'The Shrine of the Book opens on Givat Ram.'
  ],
  landmarks,
  zones:[...core,...northAndEast,...west,...green,...courts],
  routes:[...oldRoutes,...roads],
  buildings:[...blocks,...shops,...flanks],
  pads:[
    ...pads,
    // Main court and lower terrace. The 20 m terrain grid beneath the
    // sunken patio must clear the bronze doorway and lowest tread.
    {outline:around(-2549,553,34,74),altitude:784.9},
    {outline:around(-2672,398,48,61),altitude:779},
    {outline:around(-2629,390,32,32),altitude:774.51},
    {outline:around(-2592,398,39,61),altitude:779},
    {outline:around(-2629,420,32,14),altitude:779},
    {outline:around(-2630,440,126,16),altitude:779},
    // The rising promenade alternates short flights with long landings.
    // Place supports below the lowest exposed tread in each terrain row.
    {outline:around(-2588,460,42,16),altitude:779.62},
    {outline:around(-2588,480,42,16),altitude:780.62},
    {outline:around(-2588,500,42,16),altitude:781.95},
    {outline:around(-2588,520,42,16),altitude:783.05},
    {outline:around(...terrace,87,28,-.194),altitude:729},
    {outline:around(...mount,194,42,-1.73),altitude:789},
    {outline:around(...eastMuseum,88,55,-.27),altitude:762},
    {outline:around(...westTower,134,54,1.24),altitude:788},
    {outline:around(941,-208,27,29,-1.52),altitude:730},
    ...valley,
    // Match the DEM at the passenger hall, keeping the adjacent platform level.
    {outline:around(-612,1074,46,130,.062),altitude:753.814}
  ]
}
export default midcentury
