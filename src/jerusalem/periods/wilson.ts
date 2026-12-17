import type {Period} from '../period.ts'
import {ORIGIN, type Ground, type Landmark} from '../types.ts'
import {alAqsa, cottonGate, goldenGate} from './wilson/aqsa.ts'
import {cottonMarket, courtStop, marketStop} from './wilson/cotton.ts'
import {amudFooting, amudStop, damascus, upperValley} from './wilson/damascus.ts'
import {citadel, customsArcade, jaffaGate} from './wilson/jaffa.ts'
import {kubakiyya,kubakiyyaStop,mamilla,mamillaStop} from './wilson/mamilla.ts'
import {anne, christChurch, dung, lions, zion} from './wilson/north.ts'
import {buildings, outside, pads as ridgePads, paths} from './wilson/outskirts.ts'
import {pads, routes, zones} from './wilson/plan.ts'
import {cottages, hurva, mill, trinity} from './wilson/ridge.ts'
import {domeOfTheRock} from './wilson/rock.ts'
import {holySepulchre} from './wilson/sepulchre.ts'
import {cenacle, westernLane} from './wilson/south.ts'

/** Inverse of ll in period.ts, keeping landmark anchors in the same local
 * metres as the hand-registered survey lines in plan.ts. */
function site(key:string,name:string,x:number,z:number,clear:number,range:number,yaw:number,
              build:Landmark['build'],note:string,footing?:Ground):Landmark & {footing?:Ground} {
  return {
    id:'wilson-'+key,name,lon:ORIGIN.lon+x/94735,lat:ORIGIN.lat-z/110896,
    clear,range,yaw,build,note,footing,
  }
}

export default {
  id:'wilson',issue:'ATLAS-0016',year:1865,style:'ottoman',
  name:'The Ordnance Survey',
  summary:'Jerusalem still clusters inside its walls. Across the valleys, a solitary row of cottages and the long Russian hospices interrupt the olive groves.',
  evidence:'Wilson’s 1864–65 plan and McDonald’s photographs guide the streets and monuments. Ordinary roofs and distant villages are approximate.',
  changes:[
    'The Hurva’s new dome rises above the southern lanes.',
    'The Russian church stands west of the walls, years before its dedication.',
    'Montefiore’s mill overlooks the first row of Mishkenot Sha’ananim.',
  ],
  landmarks:[
    site('jaffa','Jaffa Gate',-322.8,39.9,12,58,-2.05,m=>{jaffaGate(m);customsArcade(m)},
      'The road turns inside Bab al-Khalil. The wall beside it still runs to the citadel, with no carriage opening.'),
    site('citadel','Citadel and minaret',-282,97,46,176,1.94,citadel,
      'A slender minaret stands at the southern end of the high stone roofs. The ditch remains open on the west.'),
    site('sepulchre','Holy Sepulchre',-117,-167,39,136,.29,holySepulchre,
      'The older rotunda roof still has an open crown. Its damaged lead covering is inferred from an 1864 description and view.'),
    site('rock','Dome of the Rock',410.3,-112,90,138,.84,domeOfTheRock,
      'Arcades rise above the stairs on the raised platform. The dome has a lead covering, with a small gilded finial.'),
    site('aqsa','Al-Aqsa Mosque',438.8,86.5,42,151,2.86,alAqsa,
      'Seven arched bays face the court. Six lower aisles flank the taller nave that leads to the southern dome.'),
    site('cotton','Gate of the Cotton Merchants',...courtStop,5.6,39,2.09,cottonGate,
      'Ten steps wrap around the entrance below the striped arch and carved stone cells. A second flight descends through the gate to the covered market.'),
    site('cotton-market','Cotton market on al-Wad',...marketStop,5.65,29,-.87,cottonMarket,
      'A low arch within a pointed one opens onto the rising street. Pierotti described neglected shop bays here in 1864. The shutters and roof lights are estimates.'),
    site('golden','Golden Gate',574,-216,14,65,1.94,goldenGate,
      'A pair of filled arches faces the Kidron Valley. Low domes sit behind the eastern parapet.'),
    site('western-lane','Western Wall and Maghrebi houses',315,28,15,56,-.81,westernLane,
      'Only a narrow strip separates the masonry from the houses of the Maghrebi quarter. The individual roofs are conjectural.'),
    site('hurva','Hurva Synagogue',29,185.5,13,64,-.67,hurva,
      'Dedicated in 1864, the pale dome of the new synagogue already stands well above the surrounding courtyards.'),
    site('damascus','Damascus Gate',...amudStop,16,64,-2.26,damascus,
      'A dirt road descends between earth banks to the recessed entrance. Inside, the passage turns twice before reaching the square and the fork below.',amudFooting),
    site('zion','Zion Gate',-124,454,11,48,.17,zion,
      'Blind niches flank the entrance. The road to Nabi Daud crosses the burial grounds outside the wall.'),
    site('lions','Saint Stephen’s Gate',558.4,-422,11,49,1.98,lions,
      'Two pairs of stone lions mark the portal on the way down to the Kidron Valley.'),
    site('dung','Dung Gate',304.5,240.5,6,35,-.19,dung,
      'A small doorway led from the southern orchards to the valley paths. The wider opening came much later.'),
    site('anne','Church of Saint Anne',512,-481,21,66,-.41,anne,
      'A photograph shows this low dome beyond the dry pool. Restoration was under way and the western elevation is uncertain.'),
    site('christ','Christ Church',-168,109,13,47,-.73,christChurch,
      'The small Gothic church and its garden walk stand opposite the citadel. The precise window tracery is uncertain.'),
    site('trinity','Holy Trinity Cathedral',-765,-510,24,85,-1.51,trinity,
      'The church shell stands between two pilgrim hospices. The domes are shown with an estimated metal finish.'),
    site('mamilla','Mamilla Pool',...mamillaStop,7,119,-.34,mamilla,
      'Worn steps descend between limestone walls in the Muslim cemetery. Rainwater collected here and fed Hezekiah’s Pool. The water level and individual markers are inferred.'),
    site('kubakiyya','Al-Kubakiyya',...kubakiyyaStop,6.4,24,-2.43,kubakiyya,
      'A pointed arch projects from this domed mausoleum northeast of the pool. The facade follows a nineteenth-century drawing. The extent of damage is uncertain.'),
    site('mill','Montefiore Windmill',-646.6,608,11,66,-.82,mill,
      'A stone mill stands uphill from the new cottages. Its cap and four lattice sails are reconstructed.'),
    site('cottages','Mishkenot Sha’ananim',-571.5,666,15,162,1.99,cottages,
      'One long house faces the valley. Iron posts carry its shaded porch. The second row would follow in 1866.'),
    site('cenacle','Nabi Daud and the Cenacle',-177,609,32,106,-1.02,cenacle,
      'South of Zion Gate a minaret rises above low domed rooms. The walled grounds are surrounded by burial plots and fields.'),
  ],
  zones:[...zones,...outside],
  routes:[...routes,...paths],
  grade:upperValley,
  pads:[...pads,...ridgePads],
  buildings,
} satisfies Period & {grade:(base:Ground)=>Ground}
