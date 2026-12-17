import type { Period, Trace, Zone } from '../period.ts'
import type { Ground, Landmark, Point } from '../types.ts'
import { footing, grade } from './mandate/valley.ts'
import { amud, city, fourteenA, fourteenC, metres, town } from './mandate/survey.ts'
import { oldCity, pads } from './mandate/oldCity.ts'
import { grades } from './mandate/levels.ts'
import { outer } from './mandate/outer.ts'
import { aqsa, hall, rock, sanctuary } from './mandate/east.ts'
import { hurva, mughrabi, tiferet } from './mandate/quarters.ts'
import { dormition, omar, redeemer, sanSalvador, sepulchre } from './mandate/churches.ts'
import { fork } from './mandate/squares.ts'
import { citadel, citadelCentre, damascus, jaffa } from './mandate/gates.ts'
import { hotel, ymca } from './mandate/julian.ts'
import { institutions } from './mandate/institutions.ts'
import { assembly, customs, khan, press, scots, station, yard } from './mandate/terminus.ts'
import { augusta, gethsemane, imperial, museum, notreDame, trinity } from './mandate/public.ts'

const zones:Zone[]=[], routes:Trace[]=[]
oldCity(zones,routes)
outer(zones,routes)

function site(id:string,name:string,[x,z]:Point,clear:number,range:number,yaw:number,
              build:Landmark['build'],note:string):Landmark {
  return {id,name,lon:35.231+x/94735,lat:31.777-z/110896,clear,range,yaw,note,build}
}

const landmarks:Landmark[]=[
  site('mandate-rock','Dome of the Rock',city(...rock),32,131,.61,sanctuary,
    'A grey lead dome rises above blue tilework. Eight stair arcades mark the edges of the raised court. The roof’s gold colour belongs to a later restoration.'),
  site('mandate-aqsa','Al-Aqsa prayer hall',city(...hall),34,151,-2.59,aqsa,
    'The long roof runs south from a seven-arched portico. This view follows the repairs of 1938–42.'),
  site('mandate-mughrabi','Mughrabi Quarter and Western Wall',city(964,905),6,43,.018,mughrabi,
    'The pavement facing the Western Wall was about four metres wide. Homes of the Mughrabi Quarter bounded its western edge. The individual roofs are inferred.'),
  site('mandate-hurva','Hurva Synagogue',city(651,1074),16,75,-.68,hurva,
    'Beit Ya’akov, the Hurva of 1864, still has its high arches and great dome. Its low neighbours make it especially prominent.'),
  site('mandate-tiferet','Tiferet Yisrael Synagogue',city(741,1069),13,71,.31,tiferet,
    'The second large synagogue dome east of the Hurva belongs to Tiferet Yisrael, completed in 1872. The balcony and windows are approximate.'),
  site('mandate-sepulchre','Church of the Holy Sepulchre',city(502,705),30,116,.18,sepulchre,
    'A 1944 photograph shows a lattice of iron braces across the two portals. The large dome covers the rotunda. The smaller dome had been rebuilt in the 1930s.'),
  site('mandate-omar','Mosque of Omar',city(488,773),11,81,.87,omar,
    'A square minaret stands across the small parvis from the church. The survey places the mosque beside the Muristan lanes.'),
  site('mandate-redeemer','Church of the Redeemer',city(581,776),19,125,-.81,redeemer,
    'The bell tower, finished in 1898, rises above the lanes of the Muristan. This view simplifies the adjoining cloister.'),
  site('mandate-salvador','San Salvador',city(268,595),17,116,.42,sanSalvador,
    'The Franciscan bell tower has the upper storey added in 1932. The surrounding convent is represented only in outline.'),
  site('mandate-jaffa','Jaffa Gate · Bab al-Khalil',city(285,921),10,89,-1.91,jaffa,
    'The Ottoman clock tower had been removed in 1922. The road beside the gate connects Mamilla and Jaffa Road to the head of David Street.'),
  site('mandate-citadel','Citadel and Tower of David',city(...citadelCentre),39,213,-.97,citadel,
    'The Ottoman minaret and the great rectangular tower mark opposite corners of a long courtyard south of Jaffa Gate.'),
  site('mandate-imperial','Hotel Citadel · later the New Imperial',metres(-278,20),12,61,-.33,imperial,
    'Five balcony bays face the square inside Jaffa Gate. The hotel above the shops is labelled Citadel on the survey. Its owners later used the name Imperial.'),
  site('mandate-junction','Nablus Road junction',metres(-112,-592),8,91,.29,fork,
    'A wedge of buildings separates the roads to Nablus and the new western districts. The survey fixes their shape. Doorways, shutters and upper windows are estimates.'),
  Object.assign(site('mandate-damascus','Damascus Gate · Bab al-Amud',amud(-2,5.9),19,109,-2.68,damascus,
    'The shops that once lined this approach came down in 1937. An open paved forecourt now leads from Nablus Road to the steps between the towers.'),{footing}),
  site('mandate-zion','Dormition Abbey',city(430,1445),25,139,-.69,dormition,
    'The round church, its pointed turrets and a separate clock tower stand just outside Zion Gate. The abbey was completed in 1910.'),
  site('mandate-ymca','Jerusalem YMCA',town(482,870),41,186,1.56,ymca,
    'The 1933 building faces Julian’s Way. Two domed halls flank a court with cypresses. The central tower rises about 46 metres.'),
  site('mandate-king-david','King David Hotel',town(521,870),34,165,-1.2,hotel,
    'The long hotel opened in 1931 across Julian’s Way from the YMCA. This is the intact pre-1946 elevation, with the upper tiers estimated from a period view.'),
  site('mandate-museum','Palestine Archaeological Museum',town(995,450),37,162,-1.3,museum,
    'Opened in 1938, the museum has an octagonal entrance tower, stone galleries and a pool on the axis of the courtyard.'),
  site('mandate-station','Jerusalem railway station',metres(-617,1059),13,89,1.36,station,
    'The passenger building faces a forecourt at the head of the Jaffa line. The station history dates the new concrete roof to the war years. Its profile is approximate.'),
  site('mandate-yard','Turntable and sidings',metres(-659,1004),13,91,-.66,yard,
    'Six tracks run beside the turntable on the western side of the railway yard. The northern shed and connections follow the larger survey plan in outline.'),
  site('mandate-customs','Customs house',metres(-601,1119),13,107,-1.22,customs,
    'Goods from the coast passed through this long building south of the station. The plan marks it separately from the passenger hall.'),
  site('mandate-khan','Courtyard khan',metres(-594,958),12,92,-.97,khan,
    'A stone range bends around an open courtyard above the forecourt. The building’s first purpose is uncertain. Its conversion into a theatre came later.'),
  site('mandate-scots','St Andrew’s Church and Hospice',fourteenA(462,1470),14,111,-.18,scots,
    'The low dome and bell tower of the Scottish church rise above the khan. The nearby hostel follows the same ridge overlooking the Hinnom valley.'),
  site('mandate-assembly','German Colony assembly hall',fourteenC(126,637),8,61,-.48,assembly,
    'The Templers built this hall in 1882. Beyond its tiled roof and bell turret lie the school buildings and villas along the German Colony road.'),
  site('mandate-press','Government Printing Office',metres(-522,1093),19,89,-2.88,press,
    'Austen St Barbe Harrison designed the printing works beside the station in 1937. Paper came by rail. Three workshop wings extend behind the long street front.'),
  site('mandate-trinity','Holy Trinity Cathedral',town(533,568),26,107,-.72,trinity,
    'Consecrated in 1872, the cathedral is the centre of the Russian Compound. The smaller turrets ring its central dome. The historic green is approximate.'),
  site('mandate-notre-dame','Notre Dame de France',city(105,529),38,170,2.18,notreDame,
    'The long French hospice stood across the road from New Gate. Two round towers and a roof sculpture marked its entrance before 1945.'),
  site('mandate-augusta','Augusta Victoria',town(1484,350),40,169,-.81,augusta,
    'The hospice and Church of the Ascension were dedicated in 1910. A bell tower over fifty metres tall marks the Mount of Olives ridge.'),
  site('mandate-gethsemane','Church of All Nations',town(1137,662),22,102,-1.38,gethsemane,
    'Twelve shallow domes cover the 1924 church beside Gethsemane. The coloured field in the pediment suggests the 1930 mosaic.')
]

const period:Period & {grade:(base:Ground)=>Ground}={
  id:'mandate',
  issue:'ATLAS-0018',
  year:1945,
  style:'mandate',
  name:'Jerusalem in 1945',
  summary:'Houses still crowd the narrow pavement at the Western Wall. Beyond Jaffa Gate, streets spread west to Rehavia and south past the YMCA to the railway station.',
  evidence:'The 1945 revision of the Old City plan and 1945–46 Survey of Palestine sheets locate streets and compounds. House divisions, colours and most roof heights are estimates.',
  changes:[
    'The Hurva and Tiferet Yisrael domes still rise over the Jewish Quarter.',
    'Iron braces cover the south entrance of the Holy Sepulchre.',
    'The YMCA tower and King David Hotel face each other across Julian’s Way.'
  ],
  zones,routes,landmarks,grade,buildings:institutions(),
  pads:[...pads,...grades]
}
export default period
