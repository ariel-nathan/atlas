import type { Period, Trace, Zone } from '../period.ts'
import type { Ground, Landmark, Point } from '../types.ts'
import { footing, grade } from './thirties/valley.ts'
import { amud, fixed, fourteenA, fourteenC, metres, nineB, nineD, tenC, town } from './thirties/survey.ts'
import { oldCity, pads } from './thirties/oldCity.ts'
import { grades } from './thirties/levels.ts'
import { outer } from './thirties/outer.ts'
import { aqsa, hall, rock, sanctuary } from './thirties/east.ts'
import { hurva, mughrabi, tiferet } from './thirties/quarters.ts'
import { dormition, omar, redeemer, sanSalvador, sepulchre } from './thirties/churches.ts'
import { fork } from './thirties/squares.ts'
import { citadel, citadelCentre, damascus, jaffa } from './thirties/gates.ts'
import { hotel, stadium, ymca } from './thirties/julian.ts'
import { augusta, gethsemane, imperial, museum, notreDame, trinity } from './thirties/public.ts'
import { clock, college, municipality, palace } from './thirties/civic.ts'
import { generali } from './thirties/generali.ts'
import { cottages, mill } from './thirties/hillside.ts'
import { library, theatre } from './thirties/scopus.ts'
import { assembly, customs, khan, scots, station, yard } from './thirties/terminus.ts'
import { institutions } from './thirties/institutions.ts'

const zones:Zone[]=[], routes:Trace[]=[]
oldCity(zones,routes)
outer(zones,routes)

function site(id:string,name:string,[x,z]:Point,clear:number,range:number,yaw:number,
              build:Landmark['build'],note:string):Landmark {
  return {id:'thirties-'+id,name,lon:35.231+x/94735,lat:31.777-z/110896,clear,range,yaw,note,build}
}

const landmarks:Landmark[]=[
  site('clock','Allenby Square clock',tenC(402,466),7,54,.27,clock,
    'The clock removed from Jaffa Gate found a new home above a corner of shops. The city offered it for sale in May 1935. The arcade and tower were gone by year’s end.'),
  site('generali','Generali building',nineB(1033,1424),17,79,-2.54,generali,
    'A photograph from March 1935 shows the new corner building, with a winged crest and square windows above arched shops. A small court opens inside the triangular block.'),
  site('town-hall','Municipal offices and bank',tenC(363,453),9,91,.43,municipality,
    'The bank occupies the rounded end of the new municipal building. The 1935 survey marks the offices farther up Jaffa Road.'),
  site('jaffa','Jaffa Gate · Bab al-Khalil',fixed(285,921),10,89,-1.91,jaffa,
    'Since 1922 the old clock tower has been absent from this skyline. The Ottoman gate still stands beside the broad road cut into the wall in 1898.'),
  site('imperial','Hotel Citadel · later the New Imperial',metres(-278,20),12,61,-.33,imperial,
    'Five balcony bays face the square inside Jaffa Gate. The hotel above the shops is labelled Citadel on the survey. Its owners later used the name Imperial.'),
  site('citadel','Citadel and Tower of David',fixed(...citadelCentre),39,213,-.97,citadel,
    'The large rectangular tower stands nearest Jaffa Gate. Follow the citadel walls south to the slender Ottoman minaret above the moat.'),
  site('junction','Nablus Road junction',metres(-112,-592),8,91,.29,fork,
    'A wedge of buildings separates the roads to Nablus and the new western districts. The survey fixes their shape. Doorways, shutters and upper windows are estimates.'),
  Object.assign(site('damascus','Damascus Gate · Bab al-Amud',amud(-2,5.9),19,127,-2.68,damascus,
    'Two rows of vaulted shops frame the curved steps to the gate. The western range is deeper. A photograph from September 1937 records their demolition.'),{footing}),
  site('rock','Dome of the Rock',fixed(...rock),32,131,.61,sanctuary,
    'Stair arcades frame the raised court. Blue tilework encircles the octagon below a lead dome. The later golden roof is still decades away.'),
  site('aqsa','Al-Aqsa prayer hall',fixed(...hall),34,151,-2.59,aqsa,
    'Seven arches open toward the fountain. The roof here follows early 1930s views. Another campaign of structural repairs began later in the decade.'),
  site('mughrabi','Mughrabi Quarter and Western Wall',fixed(964,905),6,43,.018,mughrabi,
    'The 1930 commission recorded a pavement only four metres wide. A row of houses confines it against the high stone wall. Door positions and roof divisions are estimates.'),
  site('hurva','Hurva Synagogue',fixed(651,1074),16,75,-.68,hurva,
    'The high dome and arched walls of the Hurva, completed in 1864, rise above the low clustered roofs. Its surroundings follow the 1936 plan.'),
  site('tiferet','Tiferet Yisrael Synagogue',fixed(741,1069),13,71,.31,tiferet,
    'Look east of the Hurva for the second great synagogue dome, completed in 1872. A projecting balcony runs partway around the building. Its height is inferred.'),
  site('sepulchre','Church of the Holy Sepulchre',fixed(502,705),30,116,.18,sepulchre,
    'Repairs followed the 1927 earthquake. Braces are appearing across the south entrance in this view. Their exact extent in spring 1935 is uncertain.'),
  site('omar','Mosque of Omar',fixed(488,773),11,81,.87,omar,
    'The mosque’s square minaret marks the far side of the parvis. A lane beside it leads south into the Muristan.'),
  site('redeemer','Church of the Redeemer',fixed(581,776),19,125,-.81,redeemer,
    'The campanile of this Lutheran church of 1898 overlooks the Muristan. The bell openings and the domed crossing stand out from the lanes below.'),
  site('salvador','San Salvador',fixed(268,595),17,116,.42,sanSalvador,
    'The high Franciscan bell tower now has the upper stage added in 1932. The survey supplies the footprint of the main convent ranges.'),
  site('zion','Dormition Abbey',fixed(430,1445),25,139,-.69,dormition,
    'Outside Zion Gate, four turrets flank the great round church. The tall clock tower stands apart. Both are visible by 1910.'),
  site('palace','Palace Hotel building',nineD(1007,855),26,141,-2.19,palace,
    'A banded stone portal faces Mamilla. The Supreme Muslim Council built the hotel in 1929. The survey already labels this corner Government Offices.'),
  site('college','Terra Sancta College',nineD(335,1473),23,113,2.39,college,
    'At the bend in King George Avenue, the school turns a clipped corner toward the intersection. Two wings enclose the upper part of its recreation ground.'),
  site('ymca','Jerusalem YMCA',nineD(973,1539),41,186,1.56,ymca,
    'Opened in 1933, two domed halls face Julian’s Way across a garden court. The 152-foot tower between them rises some 46 metres.'),
  site('stadium','YMCA athletic ground',nineD(841,1555),28,265,2.86,stadium,
    'The survey marks an oval track just behind the YMCA. The first football match took place here in April 1933. The track colour and pitch markings are illustrative.'),
  site('king-david','King David Hotel',nineD(1195,1533),34,165,-1.2,hotel,
    'The long pink stone hotel opened opposite the YMCA site in 1931. A low entrance arcade fronts the street. The rear terrace overlooks the valley.'),
  site('montefiore','Montefiore Windmill',fourteenA(257,896),7,52,1.92,mill,
    'The disused mill has lost its sweeps. Its taper follows the dimensions in the Mills Archive. The exposed top is an estimate.'),
  site('cottages','Mishkenot Sha’ananim',fourteenA(402,1015),11,167,1.04,cottages,
    'Long rows of houses stand below the mill. A crenellated stone parapet and iron canopy supports distinguish the eastern range from the lanes of Yemin Moshe.'),
  site('station','Jerusalem railway station',metres(-617,1059),13,89,1.36,station,
    'A tiled gable and fanlights face the Jaffa line. A photograph from 1936 shows this roof. The longer building to the south is the customs house.'),
  site('yard','Turntable and sidings',metres(-659,1004),13,91,-.66,yard,
    'The 1935 plan traces a fan of sidings to a turntable north of the platform. The track lengths and shed roof are simplified.'),
  site('customs','Customs house',metres(-601,1119),13,107,-1.22,customs,
    'The long building beside the track has its own outline and label on the survey. Loading doors and the low platform are inferred.'),
  site('khan','Courtyard khan',metres(-594,958),12,92,-.97,khan,
    'The angled east wing and low southern range enclose a court above the station. Its early use is uncertain. The present theatre came later.'),
  site('scots','St Andrew’s Church and Hospice',fourteenA(462,1470),14,111,-.18,scots,
    'The Scottish church opened in 1930. The low dome and square bell tower stand above the Hinnom valley near the railway.'),
  site('assembly','German Colony assembly hall',fourteenC(126,637),8,61,-.48,assembly,
    'A tiled hall beside two schools marks the north end of the colony. The survey labels it Church. The Templers used it as a communal meeting place.'),
  site('library','Wolffsohn Library',town(2262.3,346.5),21,127,-2.06,library,
    'The National and University Library opened on Mount Scopus in 1930. A low dome crowns its stone front. The paired hospital wings of the later campus are absent.'),
  site('theatre','Mount Scopus amphitheatre',town(2360.3,378.6),19,96,-1.49,theatre,
    'The university marked its tenth anniversary here in 1935. Graduated seats face east across the stage. Paired classical columns belong to the early 1930s.'),
  site('museum','Palestine Archaeological Museum',metres(453,-824),37,162,-1.3,museum,
    'The galleries are still being fitted out. The Department of Antiquities moved in during May 1935. The museum opened to the public in 1938.'),
  site('trinity','Holy Trinity Cathedral',metres(-764,-512),26,107,-.72,trinity,
    'The cathedral of 1872 stands within the Russian Compound. A ring of smaller roofs surrounds the central dome. Roof colours are approximate.'),
  site('notre-dame','Notre Dame de France',fixed(105,529),38,170,2.18,notreDame,
    'The long hospice stands opposite New Gate. Two round towers flank its entrance. Its position and the road bend follow the Old City survey.'),
  site('augusta','Augusta Victoria',metres(1742,-1088),40,169,-.81,augusta,
    'A square bell tower over fifty metres high marks the hospice and church dedicated in 1910 on the ridge of the Mount of Olives.'),
  site('gethsemane','Church of All Nations',metres(827,-263),22,102,-1.38,gethsemane,
    'The church of 1924 has twelve shallow domes. A coloured triangular panel represents the mosaic installed on the front in 1930.')
]

const period:Period & {grade:(base:Ground)=>Ground}={
  id:'thirties',issue:'ATLAS-0032',year:1935,style:'mandate',
  name:'Jerusalem in spring 1935',
  summary:'A clock still overlooks the shops in Allenby Square. Beyond Mamilla, the new YMCA and King David Hotel face each other on the way to the railway station.',
  evidence:'Survey of Palestine plans from 1935–37 and dated photographs fix the main streets and buildings. Smaller houses, heights, roof colours and the progress of construction are estimates.',
  changes:[
    'The clock moved from Jaffa Gate to Allenby Square. It will be removed again this year.',
    'The Franciscan bell tower has a new upper storey. A broad track curves behind the YMCA.',
    'The university library stands on Mount Scopus. The new archaeological museum is still closed.'
  ],
  zones,routes,landmarks,grade,buildings:institutions(),
  pads:[...pads,...grades]
}
export default period
