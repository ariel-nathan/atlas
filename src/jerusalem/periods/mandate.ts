import type { Period, Trace, Zone } from '../period.ts'
import type { Landmark, Point } from '../types.ts'
import { city, south, town } from './mandate/survey.ts'
import { oldCity, pads } from './mandate/oldCity.ts'
import { outer } from './mandate/outer.ts'
import { aqsa, hall, rock, sanctuary } from './mandate/east.ts'
import { hurva, mughrabi, tiferet } from './mandate/quarters.ts'
import { dormition, omar, redeemer, sanSalvador, sepulchre } from './mandate/churches.ts'
import { citadel, citadelCentre, damascus, jaffa } from './mandate/gates.ts'
import { hotel, ymca } from './mandate/julian.ts'
import { institutions } from './mandate/institutions.ts'
import { augusta, gethsemane, imperial, museum, notreDame, station, trinity } from './mandate/public.ts'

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
  site('mandate-mughrabi','Mughrabi Quarter and Western Wall',city(964,905),6,46,.056,mughrabi,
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
  site('mandate-jaffa','Jaffa Gate · Bab al-Khalil',city(285,921),10,54,-2.11,jaffa,
    'The Ottoman clock tower had been removed in 1922. The road beside the gate connects Mamilla and Jaffa Road to the head of David Street.'),
  site('mandate-citadel','Citadel and Tower of David',city(...citadelCentre),39,213,-.97,citadel,
    'The Ottoman minaret and the great rectangular tower mark opposite corners of a long courtyard south of Jaffa Gate.'),
  site('mandate-imperial','New Imperial Hotel',city(291,840),23,101,-.76,imperial,
    'This Greek Orthodox building near Jaffa Gate dates to the late nineteenth century. Iron balconies overlook the lane. The courtyard elevation is conjectural.'),
  site('mandate-damascus','Damascus Gate · Bab al-Amud',city(562,336),19,93,-2.6,damascus,
    'The recessed entrance sits between two tall flanking towers. Inside the gate the principal lanes fork toward the bazaars and the Valley.'),
  site('mandate-zion','Dormition Abbey',city(430,1445),25,139,-.69,dormition,
    'The round church, its pointed turrets and a separate clock tower stand just outside Zion Gate. The abbey was completed in 1910.'),
  site('mandate-ymca','Jerusalem YMCA',town(482,870),41,186,1.56,ymca,
    'The 1933 building faces Julian’s Way. Two domed halls flank a court with cypresses. The central tower rises about 46 metres.'),
  site('mandate-king-david','King David Hotel',town(521,870),34,165,-1.2,hotel,
    'The long hotel opened in 1931 across Julian’s Way from the YMCA. This is the intact pre-1946 elevation, with the upper tiers estimated from a period view.'),
  site('mandate-museum','Palestine Archaeological Museum',town(995,450),37,162,-1.3,museum,
    'Opened in 1938, the museum has an octagonal entrance tower, stone galleries and a pool on the axis of the courtyard.'),
  site('mandate-station','Jerusalem railway station',south(594,239),21,109,-1.4,station,
    'Single-storey wings flank the central building beside the terminus of the Jaffa line. The station roof had been altered during the Mandate.'),
  site('mandate-trinity','Holy Trinity Cathedral',town(533,568),26,107,-.72,trinity,
    'Consecrated in 1872, the cathedral is the centre of the Russian Compound. The smaller turrets ring its central dome. The historic green is approximate.'),
  site('mandate-notre-dame','Notre Dame de France',city(105,529),38,170,2.18,notreDame,
    'The long French hospice stood across the road from New Gate. Two round towers and a roof sculpture marked its entrance before 1945.'),
  site('mandate-augusta','Augusta Victoria',town(1484,350),40,169,-.81,augusta,
    'The hospice and Church of the Ascension were dedicated in 1910. A bell tower over fifty metres tall marks the Mount of Olives ridge.'),
  site('mandate-gethsemane','Church of All Nations',town(1137,662),22,102,-1.38,gethsemane,
    'Twelve shallow domes cover the 1924 church beside Gethsemane. The coloured field in the pediment suggests the 1930 mosaic.')
]

const period:Period={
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
  zones,routes,pads,landmarks,buildings:institutions()
}
export default period
