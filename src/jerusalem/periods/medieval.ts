import type {Period} from '../period.ts'
import type {Landmark} from '../types.ts'
import {zones, routes, pads} from './medieval/plan.ts'
import {sepulchre} from './medieval/sepulchre.ts'
import {temple, southern} from './medieval/esplanade.ts'
import {david, curia, cardo, hospital} from './medieval/town.ts'
import {
  anne, ascent, bethany, georgian, james, samuel, sion, stephen, valley, village
} from './medieval/abbeys.ts'

function site(id:string,name:string,lon:number,lat:number,clear:number,range:number,yaw:number,
              build:Landmark['build'],note:string):Landmark {
  return {id:'medieval-'+id,name,lon,lat,clear,range,yaw,build,note}
}

const medieval:Period={
  id:'medieval',
  issue:'ATLAS-0014',
  name:'Jerusalem under Latin rule',
  year:1149,
  style:'medieval',
  summary:'The Holy Sepulchre has a new choir beside its older rotunda. From the grain market at David’s Gate, a street descends to the shops of the old cardo and the great eastern court.',
  evidence:'A dedication on 15 July 1149 anchors this view. The roofline and extent of the church works remain disputed. Excavations, charters and later pilgrim accounts guide the streets and compounds. Individual houses and fields are illustrative.',
  changes:[
    'Paired doors face the parvis below Calvary.',
    'A gilded cross crowns the Dome of the Rock.',
    'The basilica on Mount Zion stands outside the city walls.'
  ],
  landmarks:[
    site('sepulchre','Church of the Holy Sepulchre',35.22980,31.77847,40,120,.17,sepulchre,
      'Two doors open on the parvis. The raised porch leads to Calvary. This view puts the choir in place for the dedication and retains a small roof belfry. Work may have continued into the 1160s.'),
    site('temple','Dome of the Rock · Templum Domini',35.23529635,31.77801894,78,128,.59,temple,
      'Latin canons used the octagonal shrine as a church. The smaller Dome of the Chain stands east of it. The six stairways follow an account from 1047 and their positions are approximate.'),
    site('western-gate','David’s Gate and grain market',35.22793,31.77650,39,126,.79,david,
      'The road from the coast enters the grain market. The old tower, open square and adjacent shops are located from medieval descriptions. The arches and stall fronts are inferred.'),
    site('hospital','Hospital of St John and abbeys',35.23019,31.77743,58,164,.35,hospital,
      'Stone halls and monastic courts fill much of the block south of the Holy Sepulchre. The exact uses and dates of the individual halls remain uncertain.'),
    site('cardo','Shops on the old cardo',35.23118,31.77743,15,119,.58,cardo,
      'Upper rooms stand over shaded shopfronts. The open centre is an interpretation of the street before the work attributed to Queen Melisende in 1152.'),
    site('aqsa','Al-Aqsa · Palace of Solomon',35.23562343,31.77618843,32,142,-2.52,southern,
      'A high nave rises above six lower aisles. The former royal residence was part of a religious house by 1149. The galleries and adjoining court are conjectural.'),
    site('palace','Royal hall and court',35.22820,31.77542,41,103,-2.46,curia,
      'A map from about 1150 places the royal hall south of the old tower. The gallery, chambers and stairs offer one possible arrangement.'),
    site('anne','St Anne by the Sheep Pool',35.23643,31.78139,31,75,-1.02,anne,
      'A dome covers the eastern bay and the three apses are polygonal outside. A date in the 1140s is possible for the new church. The western bell tower is particularly uncertain.'),
    site('james','Armenian church of St James',35.22889,31.77444,32,81,-1.12,james,
      'The Armenian church was rebuilt between 1142 and 1165. The open porch and low central walls suggest an intermediate stage whose exact appearance is unknown.'),
    site('stephen','St Stephen’s Gate',35.23050,31.78164,19,60,-.48,stephen,
      'The northern street passes the small chapel on its west. Surviving painted plaster dates to about 1140. The exterior and roof are inferred.'),
    site('sion','St Mary of Mount Zion',35.22879,31.77199,43,120,-.81,sion,
      'Twelve bays of high nave stand above double aisles. The southern gallery commemorated the Last Supper. The extent of rebuilding by mid-century is uncertain.'),
    site('valley','St Mary in the Kidron Valley',35.23940,31.78013,36,88,-.61,valley,
      'The southern portal led down to the crypt. Reconstruction of the upper church began around 1112. Its twin western towers and roof heights are schematic.'),
    site('ascension','Church of the Ascension',35.24505,31.77890,26,68,-1.08,ascent,
      'An octagonal church on the Mount of Olives surrounded a smaller shrine. Later visitors describe an opening overhead. The vaults and central canopy are conjectural.'),
    site('bethany','Abbey of Bethany',35.25643,31.77167,38,99,-.66,bethany,
      'Queen Melisende supported the Benedictine house at Bethany. The east church and smaller sanctuary mark a complex of uncertain extent in 1149.'),
    site('cross','Monastery of the Cross',35.20825173,31.77203141,38,97,-.52,georgian,
      'Three apses face east beneath the dome of this Georgian church. An eleventh-century rebuilding preceded this view. The low ranges around it are inferred.'),
    site('karem','St John at Ain Karem',35.16306,31.76806,31,66,-.87,village,
      'A pilgrim described the church and its grotto early in the twelfth century. This simple basilica is a conjectural exterior before later rebuilding.'),
    site('samuel','Nabi Samwil · Mons Gaudii',35.18021,31.83281,33,76,-.65,samuel,
      'The church is recorded in 1157. Low walls and an open nave suggest a possible building phase eight years earlier on the high ridge northwest of Jerusalem.')
  ],
  zones,routes,pads
}
export default medieval
