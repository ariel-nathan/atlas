import type {Landmark, Point} from '../types.ts'
import type {Period} from '../period.ts'
import {rockAndChain} from './umayyad/shrines.ts'
import {congregational, terrace} from './umayyad/aqsa.ts'
import {courts, westernCourt} from './umayyad/palace.ts'
import {ascension, gethsemane as gardenChurch, holyZion, kathisma as octagon, nea as newChurch,
  lazarium, precinctChurch, probatica, sepulchre} from './umayyad/churches.ts'
import {cardo, columnPlaza, dawud} from './umayyad/streets.ts'
import {anastasAngle, arcade, bearing, bethesda, church, city, east, gethsemane, kathisma, lazarus,
  nea, north, olives, pads, sion, stephen, streets, summit, western} from './umayyad/plan.ts'
import {countryside, tracks} from './umayyad/country.ts'

/** All sites share the tangent origin in period.ts. The viewer supplies the anchor
 * translation and the terrain level. Leave its transform and material intact. */
function site(id:string,name:string,[x,z]:Point,angle:number,clear:number,range:number,
              yaw:number,note:string,draw:Landmark['build']):Landmark {
  return {id,name,lon:35.231+x/94735,lat:31.777-z/110896,clear,range,yaw,note,
    build(m) {
      const previous=m.material
      m.push(0,0,0,angle)
      draw(m)
      m.pop()
      m.material=previous
    },
  }
}

const period:Period={
  id:'umayyad', issue:'ATLAS-0013', year:740, style:'umayyad', name:'Umayyad Jerusalem',
  summary:'The Dome of the Rock rises above a stepped court. To the west, two inherited main streets still lead past basilicas and rows of columns.',
  evidence:'Excavations and eighth-century pilgrimage accounts guide the scene. Roofs, individual houses, field edges and the early prayer hall are partly conjectural.',
  changes:[
    'Glass mosaics and marble face the octagonal shrine.',
    'Four large courtyards cluster below the prayer terrace.',
    'The southern wall still reaches Mount Zion and Siloam.',
  ],
  landmarks:[
    site('rock','Dome of the Rock',summit(0,0),bearing,43,122,.77,
      'An inscription gives 72 AH (691–92 CE). The gilt roof and mosaic colors are reconstructions. The open Dome of the Chain stands just east.',
      m=>{terrace(m);rockAndChain(m)}),
    site('aqsa','Al-Aqsa prayer hall',summit(0,205),bearing,46,163,-2.65,
      'One proposal for the pre-earthquake hall gives it fifteen aisles and a domed crossing. The aisle count and roofs remain uncertain.',congregational),
    site('courts','Umayyad courtyard buildings',east(-87,287),bearing,55,290,.64,
      'Large halls ring paved courts on two levels of the hill. Excavations establish the group more securely than the identity of each palace.',courts),
    site('western-court','Western courtyard building',east(-181,187),bearing,37,128,-.96,
      'A fourth court lies higher on the slope. The three low roof lights suggest a bath suite. Their form is conjectural.',westernCourt),
    site('sepulchre','Holy Sepulchre',church,anastasAngle,27,183,.42,
      'Two courts and a long basilica separate the tomb rotunda from the street. A pilgrim in the 720s described three crosses under a canopy.',sepulchre),
    site('west-gate','David Gate',western,-.044,15,84,1.64,
      'An earlier gateway stood east of today’s Jaffa Gate. Excavators found the paved street inside it. The arch and re-used porticoes are proposed.',dawud),
    site('north-gate','Plaza of the column',north,.04,23,89,.72,
      'Two streets branch below the north entrance. The column appears on the older Madaba mosaic. Its survival and height in 740 are uncertain.',columnPlaza),
    site('cardo','Western cardo',arcade,.071,13,96,.35,
      'Colonnades shaded parts of this older paved route. The surviving lengths in 740 are unknown. A later division into narrow lanes is omitted.',cardo),
    site('nea','Nea Church',nea,-.024,28,164,-1.16,
      'Justinian’s basilica stood high on the southern hill. Reconstructions differ on how far the nave extended toward the cardo.',newChurch),
    site('sion','Basilica of Holy Sion',sion,.09,26,109,-.91,
      'Willibald visited this church in the 720s. Its ground plan and the position of the surrounding monastic buildings remain debated.',holyZion),
    site('probatica','Church at the pools',bethesda,.05,16,92,-.7,
      'An older basilica crossed the pool area north of the terrace. Its state of repair and the water levels are uncertain.',probatica),
    site('stephen','Saint Stephen’s precinct',stephen,.16,30,112,-.81,
      'Christian compounds remained outside the north gate. A church and two rows of rooms suggest their form. The arrangement is illustrative.',precinctChurch),
    site('gethsemane','Gethsemane',gethsemane,.02,18,65,-.91,
      'A small basilica stood on the lower slope of the Mount of Olives. Its proportions reflect excavations of the earlier church.',gardenChurch),
    site('ascension','Church of the Ascension',olives,.013,24,68,-.94,
      'Pilgrims described a round church open to the sky. A low roof here shelters the ring of columns around the open center.',ascension),
    site('bethany','Lazarium at Bethany',lazarus,.09,25,77,-1.03,
      'An atrium stood between the tomb and a three-aisled church. Buttresses suggest the possibility of a dome over the nave.',lazarium),
    site('kathisma','Kathisma church',kathisma,.057,25,78,-.98,
      'This older octagon stood on the Bethlehem road. Excavators found eighth-century repaving. The height and shape of the roof are inferred.',octagon),
  ],
  routes:[...streets,...tracks],
  zones:[...city,...countryside],
  pads,
}

export default period
