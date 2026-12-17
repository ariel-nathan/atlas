import type {Period,Zone} from '../period.ts'
import type {Landmark,Point} from '../types.ts'
import * as ref from './constantine/control.ts'
import {angle,offset,rect,valley} from './constantine/control.ts'
import {aedicule,holySepulchre} from './constantine/sepulchre.ts'
import {cave,eleona,upperChurch} from './constantine/hills.ts'
import {absalom,kidron,kings} from './constantine/tombs.ts'
import {baths,bethesda,hollow,siloam} from './constantine/waters.ts'
import {mansion} from './constantine/slope.ts'
import {court,eastern,northern,west} from './constantine/gates.ts'
import {crossing,forum,lower,upper} from './constantine/axis.ts'
import {causeway,rooms} from './constantine/crossing.ts'
import {rockCourt,terrace} from './constantine/summit.ts'
import {rahel,valleyHouses} from './constantine/periphery.ts'
import {routes} from './constantine/routes.ts'
import {districts,hills} from './constantine/land.ts'

const landmarks:Landmark[]=[]
const pads:NonNullable<Period['pads']>=[]
const courts:Zone[]=[]
function site(id:string,name:string,origin:Point,build:Landmark['build'],note:string,
    clear:number,range:number,yaw:number,altitude?:number,outline?:Point[],use:Zone['use']='open') {
  landmarks.push({
    id:'constantine-'+id,name,lon:35.231+origin[0]/94735,lat:31.777-origin[1]/110896,
    build,note,clear,range,yaw,
  })
  if(outline && altitude!==undefined){
    pads.push({outline,altitude})
    courts.push({name:name+' grounds',points:outline,use})
  }
}

// The two foci share a level. The shrine is still open to the sky.
site('sepulchre','Basilica of the Holy Sepulchre',ref.church,holySepulchre,
  'Three doors face the high street. Behind them the five aisles lead towards the old quarry. The roof and the rooms beside the basilica follow one reading of the evidence.',
  25,185,.84,760,rect([-81,-161],140,68),'square')
site('tomb','Tomb in the open court',ref.shrine,aedicule,
  'Twelve columns frame a small shrine around the cut rock. Recent excavation favours an open court here in 350. The great circular church comes later. The shrine roof is conjectural.',
  12,69,.32)
site('mansion','House with two courtyards',ref.mansion,mansion,
  'Columns ring the larger white court. A lower storey on the west lets both courts share a floor. The house was destroyed in 363. Room heights and roof pitches are estimates.',
  22,109,.58,706.8,rect(offset(ref.mansion,0,3,.08),59,55,.08))
site('north','North gate and column',ref.north,northern,
  'The arches open towards two broad streets. One side passage survives. The column at the fork appears on a later mosaic. Its date, proportions and setting are uncertain.',
  24,101,.52,756,rect([-42,-506],64,72),'square')
site('upper','Western Cardo',ref.upper,upper,
  'The high street passes the new basilica on its way to the civic square. Its pavement and roofed walks are restored by analogy. The later southern colonnade is absent.',
  12,134,.69,758,rect(ref.upper,42,88,.093),'square')
site('forum','Civic square',ref.forum,forum,
  'The Roman forum lay south of the quarry. Part of it may have survived beside the new church. The hall, fountain and boundaries of this court are illustrative.',
  31,188,1.04,761,rect([-78,-45],124,78),'square')
site('crossing','Four columns at the crossroads',ref.crossing,crossing,
  'Four shafts found together near the intersection may belong to a Roman monument. Here they carry a small canopy at the meeting of the two roads. Its roof is hypothetical.',
  13,63,-.65,764,rect(ref.crossing,39,36),'square')
site('bridge','The Great Causeway',ref.bridge,causeway,
  'The lower street passes through a stone arch almost eight metres wide. A double row of vaults carries the upper road. By this date fill had buried the unfinished seating near its far end.',
  12,161,-.42,730.5,rect(valley(43,-3),106,38,angle))
site('lower','Eastern Cardo',ref.lower,lower,
  'Pavers lie on the diagonal between raised walks. Behind the columns on the west the street cuts into rock. A fourth-century cistern lay under that portico. The opening is illustrative.',
  14,134,.67,730.5,rect(valley(1.5,58),51,84,angle),'square')
site('rooms','Hall beside the causeway',ref.rooms,rooms,
  'Walls over ten metres high and a long room with drains indicate a public building with a latrine. The courtyard is conjectural. A later partition dates from the end of the century or after.',
  12,107,-.31,730.5,rect(valley(54,56),54,80,angle))
site('platform','Former Temple platform',ref.platform,terrace,
  'The retaining walls still define the great terrace. Pavements and piles of stone suggest some of the older fabric. The extent of construction on the summit is disputed.',
  27,711,.72,739,ref.perimeter)
site('summit','Stone and imperial monuments',ref.summit,rockCourt,
  'A visitor in 333 described two imperial statues near a pierced stone. Two empty bases mark that account. Their position and shape are unknown. The site of a temple to Jupiter is contested.',
  21,112,-1.05)
site('baths','Bath above a reservoir',ref.baths,baths,
  'Low water reveals three broad seats on the southern bench and the clay overflow pipe behind the middle one. The ends of the pool and the adjoining halls are conjectural.',
  17,79,.29,762,rect(ref.baths,49,49))
site('court','Arch above the old pools',ref.arch,court,
  'The three archways now called Ecce Homo may have stood in a paved court above vaulted pools. The missing bay and the extent of the square are reconstructed.',
  17,94,-1.31,753,rect(ref.arch,67,50,.159),'square')
site('east','An eastern gate',ref.east,eastern,
  'A pilgrim took an eastern gate towards the Mount of Olives. Moulded stone near the later Lions’ Gate may mark the spot. Its use and the three openings remain uncertain.',
  12,52,-1.13,736,rect(ref.east,35,34,.149))
site('west','Western approach',ref.west,west,
  'Roads from the coast and Bethlehem meet near old tower masonry. An entrance is likely in this area. The opening and the upper courses of the tower are imagined.',
  16,108,-1.02,772,rect(ref.west,69,72))
site('bethesda','Pools of Bethesda',ref.pools,bethesda,
  'A broad dam separates two water surfaces. A pilgrim mentions five porches in 333, but other writers suggest they had already fallen. Here their bases mark the old lines.',
  27,176,.61,738,rect(offset(ref.pools,3,3,-.071),93,121,-.071))
site('sion','Upper church on Zion',ref.sion,upperChurch,
  'Cyril mentions an upper church associated with the apostles. A modest hall marks one possible location. The great five-aisled basilica belongs to a later period.',
  14,66,-.79,769,rect(ref.sion,43,31,.073))
site('eleona','Eleona on the Mount of Olives',ref.eleona,eleona,
  'Two flights lead to a six-column porch and a long courtyard. The church stands over a cave. Its eastern end may have projected as shown, or ended in a straight wall.',
  22,113,-.87,798,rect(ref.eleona,76,36))
site('bethany','Cave at Bethany',ref.bethany,cave,
  'A traveller in 333 places the cave associated with Lazarus in a village east of the ridge. The rocky entrance and houses are illustrative. The first church probably came later.',
  16,67,.48,671,rect(ref.bethany,67,68))
site('valley','Houses above the old drain',[329,488],valleyHouses,
  'Two long houses stand eight metres apart above an older drain. Excavators found mosaic floors and reused channels. The widths, terraces and exact positions are estimates.',
  11,97,-.87,673.95,rect([329,488],24,2))
site('siloam','Upper pool of Siloam',ref.siloam,siloam,
  'A pilgrim described a pool with four porches and a second, larger pool beyond it. Here the walks shelter the smaller basin near the tunnel mouth. Their size is unknown.',
  11,52,.66,634.25,rect(ref.siloam,35,30,.085))
site('hollow','Lower Siloam hollow',ref.hollow,hollow,
  'Beyond the smaller pool the older steps had begun to disappear under deposits. Their visible extent and this small patch of standing water are conjectural.',
  17,74,.38,630.25,rect(ref.hollow,54,53,.085))
site('kings','Rock court north of the city',ref.kings,kings,
  'A broad stair and arch reach a sunken court at the Tombs of the Kings. The tomb is often linked to Queen Helena of Adiabene. The form and survival of monuments above it are uncertain.',
  20,92,.61,759.3,rect([-171,-1273],53,62))
site('absalom','Monument with a curved cone',ref.absalom,absalom,
  'A square base cut from the eastern slope carries a drum and concave cone. The name Absalom’s Tomb belongs to a later tradition. The monument predates the fourth century.',
  11,55,-.99,687.75,rect(ref.absalom,29,31))
site('kidron','Portico and pyramid',ref.tombs,kidron,
  'Two Doric columns front the Benei Hezir tomb. Beside it stands the pointed monument now called Zechariah’s Tomb. The exposed rock faces and surviving paths are approximate.',
  13,68,-1.14,690.5,rect(ref.tombs,30,53))
site('villa','Estate on the southern ridge',ref.rahel,rahel,
  'A peristyle house and a separate bathing block stood on the Ramat Rahel ridge. Their state by 350 is uncertain. This view assumes the earlier estate still stood.',
  21,96,.87,812,rect(ref.rahel,111,93,-.085))

pads.push({outline:rect(valley(-32,0),28,24,angle),altitude:739})
courts.push({name:'Western abutment',points:rect(valley(-24,0),39,14,angle),use:'square'})
courts.push({name:'Rock court pavement',points:rect(ref.summit,72,54,angle),use:'square'})
courts.push({name:'Two southern plots',points:rect([329,488],27,66),use:'open'})

// Carry the ancient surfaces back to the relief at either end of a cut.
// Close transverse intervals let the terrain sampler grade the approach.
function grade([x,z]:Point,[u,v]:Point,width:number,from:number,to:number){
  const dx=u-x,dz=v-z,yaw=Math.atan2(dx,dz)
  const count=Math.ceil(Math.hypot(dx,dz)/3.5)
  for(let i=1;i<count;i++) {
    const t=i/count
    pads.push({
      outline:rect([x+dx*t,z+dz*t],width,2.33,yaw),
      altitude:from+(to-from)*t,
    })
  }
}
grade(valley(0,-22),valley(0,-155),26,730.5,743.8)
grade(valley(0,102),[290,215],27,730.5,727.7)
grade(valley(-46,0),valley(-186,0),14,739,763.1)
grade([-42,-542],[-46,-628],10,756,765.1)
grade(offset(ref.upper,0,44,.093),[-14,-261],22,758,762.3)
grade([410,-473],[349,-432],9,738,753.2)
grade([-28,56],[-89,52],13,764,770.25)
grade(offset(ref.upper,0,-44,.093),[-33,-445],22,758,753.9)
grade([-2,-261],[64,-267],10,762.1,751.7)
grade([329,488],[329,449],24,673.95,684.09)
grade([329,488],[329,527],24,673.95,663.81)

grade([329,619],[326,664],8,643.56,634.25)
grade(offset(ref.mansion,-59,31.5,.08),offset(ref.mansion,-30,31.5,.08),8,715.51,706.8)
grade([-166,-48],[-140,-45],6,768.21,761)
grade([144,-71],[188,-69],7,749.6,735.79)
grade([-10,76],[-18,112],5,764,770.3)

const constantine:Period={
  id:'constantine',issue:'ATLAS-0027',year:350,style:'roman',name:'Jerusalem after Constantine',
  summary:'A new basilica faces the Roman colonnade. Across the valley another church stands on the Mount of Olives, while houses with mosaic floors step down towards Siloam.',
  evidence:'Writers of the fourth century and excavated floors locate several buildings. The open court around the tomb follows recent research. The walls, rooflines and extent of settlement are less certain.',
  changes:[
    'The old quarry now holds a church and a small shrine.',
    'A paved court and twin stairs crown the Mount of Olives.',
    'A great house spans two levels above the southern valley.'
  ],
  landmarks,pads,routes,zones:[...districts,...courts,...hills],
}
export default constantine
