import type { Period, Zone } from '../period.ts'
import type { Landmark, Point } from '../types.ts'
import { eleona, imbomon, kathisma, nea, probatica, sepulchre, siloam, sion, stephen, westernMonastery } from './byzantine/churches.ts'
import { columnSquare, davidGate, easternCardo, upperCardo, westernCardo } from './byzantine/streets.ts'
import { perimeter, platform, summit } from './byzantine/platform.ts'
import { rectangle, routes, zones } from './byzantine/plan.ts'

const landmarks:Landmark[]=[]
const pads:NonNullable<Period['pads']>=[]
const clearances:Zone[]=[]

/** A fitted footprint keeps narrow structures from clearing huge circular
 * holes in the city. The altitudes accommodate the smoothed terrain surface.
 * The landmark itself is built at zero above the local footing. */
function site(id:string,name:string,build:Landmark['build'],note:string,
    origin:Point,clear:number,range:number,yaw:number,altitude:number,outline:Point[]) {
  const [x,z]=origin
  landmarks.push({
    id:'byzantine-'+id,name,note,build,
    lon:35.231+x/94735,lat:31.777-z/110896,clear,range,yaw,
  })
  pads.push({outline,altitude})
  if(build!==platform) clearances.push({use:'open',name:name+' footprint',points:outline})
}

site('anastasis','Holy Sepulchre',sepulchre,
  'The western rotunda and the high basilica face across an open court. Their upper walls and timber roofs are reconstructed.',
  [-76,-160],24,191,-.79,760,rectangle(-75,-160,163,68))
site('nea','Nea Church',nea,
  'Red columns frame the new church dedicated in 543. A massive terrace carried the eastern end over the slope. The roof is conjectural.',
  [76,391],30,197,-.91,756,rectangle(72,391,148,70))
site('cardo','Western Cardo',westernCardo,
  'A broad limestone street passes between two covered walks. Fragments of columns and capitals guide the restored five-metre supports.',
  [-8,218],14,128,.82,768,rectangle(-8,218,37,114))
site('platform','Former Temple platform',platform,
  'The old terrace survives. Evidence for buildings on top is sparse and disputed. The low walls and exposed rock illustrate one possible landscape.',
  summit,28,747,.58,739,perimeter)
site('david','David Gate and decumanus',davidGate,
  'Sixth-century flagstones mark the way in from the west. The gate and flanking porticoes are imagined above the excavated street.',
  [-303,39],14,87,-.89,772,rectangle(-303,39,71,33))
site('column','Square of the Column',columnSquare,
  'The two main streets diverge at a tall column inside the north gate. The Madaba mosaic records the landmark but leaves its height uncertain.',
  [-42,-501],29,100,.41,756,rectangle(-42,-501,68,67))
site('upper-cardo','Northern Cardo',upperCardo,
  'Limestone paving survives beneath the later street. The long paired stoas show how a continuous upper street might have looked.',
  [-22,-345],12,157,1.04,758,rectangle(-22,-345,27,140,.096))
site('valley','Eastern Cardo',easternCardo,
  'Notice the diagonal paving, mosaic flowers and two lanes climbing towards the older platform. Excavation gives this road two colonnades.',
  [222,25],14,80,-.41,735,rectangle(222,25,38,61,.187))
site('sion','Holy Zion',sion,
  'The great church stands inside the southern circuit. Its width and the position of adjacent monastic buildings remain uncertain.',
  [-147,522],22,121,-1.09,769,rectangle(-147,522,96,50))
site('probatica','Probatica pools',probatica,
  'The forecourt straddles the divide between two basins. The basilica rests on firmer ground to the east. Water levels are illustrative.',
  [455,-479],32,141,-.76,738,rectangle(452,-479,90,72))
site('siloam','Church at Siloam',siloam,
  'A pool arcade supports the church’s south aisle low in the valley. Both the church and the water lie within the city walls.',
  [333,680],17,79,-.57,654,rectangle(330,678,70,50))
site('stephen','St Stephen’s Basilica',stephen,
  'A large church anchors the monastic quarter west of the north road. Its side buildings and roof heights are interpretive.',
  [-116,-853],18,91,-.71,772,rectangle(-116,-853,67,43))
site('eleona','Eleona',eleona,
  'A basilica and mosaic court occupy a terrace on the Mount of Olives. The slope and surviving foundations guide the placement.',
  [1294,-123],12,91,-.78,798,rectangle(1292,-123,74,30))
site('imbomon','Imbomon',imbomon,
  'An open ring marks the Ascension shrine near the summit. The surviving curve suggests a rotunda. Its porch and roof are approximate.',
  [1325,-212],12,39,-.82,805,rectangle(1325,-212,28,28))
site('kathisma','Kathisma',kathisma,
  'Three concentric octagons surround a rock beside the road to Bethlehem. The stepped roofs follow the plan, with uncertain heights.',
  [-1712,4191],20,63,1.12,781,rectangle(-1711,4191,48,44))
site('west-monastery','Monastery on the west road',westernMonastery,
  'A small southwest chapel adjoins the basilica. A Greek inscription mentions St George. The guest rooms around the court are conjectural.',
  [-2692,-949],17,73,-.92,822,rectangle(-2692,-949,53,40))

const byzantine:Period={
  id:'byzantine',issue:'ATLAS-0012',year:570,style:'byzantine',
  name:'City of the two cardines',
  summary:'Two colonnaded streets divide at the north gate. The Holy Sepulchre and Justinian’s Nea dominate the high ground above the valley road to Siloam.',
  evidence:'Excavated streets and church foundations guide this view. The Madaba mosaic supplies landmarks and their order. Lanes, rooflines and the use of the former Temple platform remain uncertain.',
  changes:[
    'The western Cardo links the Holy Sepulchre to the Nea.',
    'The city wall takes in Mount Zion and the Siloam pool.',
    'Monastic courts spread along the north road and the Mount of Olives.',
  ],
  landmarks,pads,routes,zones:[...zones,...clearances],
}
export default byzantine
