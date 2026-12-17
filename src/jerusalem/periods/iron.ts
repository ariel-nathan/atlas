import type {Period} from '../period.ts'
import type {Landmark} from '../types.ts'
import {anchors} from './iron/anchors.ts'
import {moza,ophel,summit} from './iron/highland.ts'
import {broadWall,givati,quarry,stepped,western} from './iron/ridge.ts'
import {dam,spring} from './iron/water.ts'
import {zones} from './iron/land.ts'
import {routes} from './iron/ways.ts'

function site(l:Landmark):Landmark{
  return {...l,build(m){
    const mat=m.material
    l.build(m)
    m.material=mat
  }}
}

const iron:Period={
  id:'iron',issue:'ATLAS-0021',year:-701,style:'iron',
  name:'Jerusalem on two hills',
  summary:'A thick stone wall cuts through older houses on the Western Hill. Across the valley, streets follow a narrow ridge down to the Siloam reservoir.',
  evidence:'Excavations locate parts of the walls, the spring works and the dam. The sanctuary is conjectural. Streets, the outer circuit and most houses are inferred.',
  changes:[
    'The Broad Wall bends around a hollow on the Western Hill.',
    'A new wall runs above the older works at Gihon.',
    'Water collects behind a dam at the foot of the ridge.'
  ],
  landmarks:[
    site({
      id:'iron-broad-wall',name:'Broad Wall and earlier rooms',
      ...anchors.broad,clear:32,range:80,yaw:-2.41,
      note:'A seven-metre-wide wall cuts across older rooms. Its bend and width follow the excavated stretch. The height and roofed courtyard are estimates.',
      build:broadWall
    }),
    site({
      id:'iron-summit',name:'Summit sanctuary · conjecture',
      lon:35.23546,lat:31.77804,clear:43,range:113,yaw:1.04,
      note:'The long hall and porch draw on the account in 1 Kings. The precise location, court, colours and skyline are conjectural.',
      build:summit
    }),
    site({
      id:'iron-ophel',name:'Ophel terraces',
      lon:35.2361,lat:31.77552,clear:27,range:66,yaw:.59,
      note:'Large buildings stood on this spur. The stepped court suggests their scale. The layout and use of these rooms remain uncertain.',
      build:ophel
    }),
    site({
      id:'iron-givati',name:'Building 100 at Givʿati',
      lon:35.23514,lat:31.77453,clear:15,range:36,yaw:-2.66,
      note:'Three square rooms stand above the Central Valley. Radiocarbon dates for beams place the upper storey after 701 BCE. The north court is partly inferred.',
      build:givati
    }),
    site({
      id:'iron-terraces',name:'Stepped stonework and houses',
      lon:35.235953,lat:31.773705,clear:23,range:55,yaw:1.21,
      note:'Houses were set into older stepped masonry above the spring. This shows a possible upper terrace. The date and purpose of the earliest stonework remain disputed.',
      build:stepped
    }),
    site({
      id:'iron-gihon',name:'Gihon spring enclosure',
      lon:35.236572,lat:31.773246,clear:15,range:41,yaw:1.05,
      note:'Huge stones ring the spring below the new wall. Scholars disagree on when the enclosure began. Its broken upper courses suggest a partial collapse.',
      build:spring
    }),
    site({
      id:'iron-dam',name:'Siloam dam and reservoir',
      ...anchors.dam,clear:24,range:72,yaw:-1.06,
      note:'Straw and twigs in the mortar date the dam to around 800 BCE. The water level and shoreline are illustrative. The underground tunnel has a less certain date.',
      build:dam
    }),
    site({
      id:'iron-quarry',name:'Northern limestone quarry',
      lon:35.22957,lat:31.77846,clear:24,range:56,yaw:.56,
      note:'Beyond the city, stone was cut from the ground where the Holy Sepulchre would later stand. These stepped cuts illustrate one possible working face.',
      build:quarry
    }),
    site({
      id:'iron-moza',name:'Tel Moẓa sanctuary',
      ...anchors.moza,clear:27,range:62,yaw:1.1,
      note:'East of the hall, a pale floor covers an earlier altar. The steps and raised court reflect the eighth-century phase. The roof and second column are inferred.',
      build:moza
    }),
    site({
      id:'iron-west',name:'Western Hill masonry',
      ...anchors.west,clear:22,range:49,yaw:-1.96,
      note:'A buttressed wall survives beneath the later Kishle. Its width and date within the Iron Age are uncertain. The house beside it is illustrative.',
      build:western
    })
  ],
  zones,routes,
  // The second contour eases the slope between water and the modern DEM.
  // Both are illustrative local grades. No ancient water level survives.
  pads:[{
    altitude:633,
    outline:[[345,747],[349,727],[362,704],[373,709],[390,722],[393,741],[383,779],[355,777],[349,766]]
  },{
    altitude:647,
    outline:[[325,733],[323,749],[325,766],[335,782],[344,787],[336,781],
      [326,766],[324,749],[326,733],[335,710],[348,692],[333,709]]
  }]
}

export default iron
