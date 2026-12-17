import type {Period, Zone} from '../period.ts'
import type {Landmark,Point} from '../types.ts'
import * as ref from './aelia/control.ts'
import {rect} from './aelia/control.ts'
import {northGate, eastGate, westApproach, archCourt} from './aelia/gateways.ts'
import {crossroads, forum, highStreet, quarry} from './aelia/civic.ts'
import {valleyStreet, causeway, civicRooms, valley, axis} from './aelia/valley.ts'
import {capitolium, terrace, summit, perimeter, overlook} from './aelia/terrace.ts'
import {baths, bethesda, villa} from './aelia/water.ts'
import {districts, landscape} from './aelia/land.ts'
import {routes} from './aelia/routes.ts'

const landmarks:Landmark[]=[]
const pads:NonNullable<Period['pads']>=[]
const courts:Zone[]=[]

function site(id:string,name:string,origin:Point,build:Landmark['build'],note:string,
    clear:number,range:number,yaw:number,altitude?:number,outline?:Point[],use:Zone['use']='open') {
  landmarks.push({
    id:'aelia-'+id,name,lon:35.231+origin[0]/94735,lat:31.777-origin[1]/110896,
    build,note,clear,range,yaw
  })
  if(outline && altitude!==undefined){
    pads.push({outline,altitude})
    courts.push({name:name+' grounds',points:outline,use})
  }
}

site('north','North gate and column',ref.gate,northGate,
  'Three openings lead to a paved square. The eastern passage survives. A later mosaic shows a column between the two main streets, but its height and date are uncertain.',
  24,91,.53,756,rect([-42,-506],64,72),'square')
site('forum','Western forum',ref.forum,forum,
  'A public square stood near the old quarry. An arch opens from the upper street towards a raised hall. The hall, fountain and extent of the paved court are conjectural.',
  32,235,1.04,761,rect([-64,-45],138,98),'square')
site('bridge','Great Causeway',ref.bridge,causeway,
  'One road crosses another on an arch about eight metres wide. The second row of vaults may already have widened the crossing. Unfinished steps sit under the far span.',
  12,155,-.42,730.5,rect(valley(43,-3),106,38,axis))
site('quarry','Enclosure at the old quarry',ref.quarry,quarry,
  'Two Roman foundations meet the old quarry face beneath the later Holy Sepulchre. They may have carried a small shrine to Venus. The altar and porch are imagined.',
  21,77,1.32,762,rect(ref.quarry,75,57))
site('platform','Former Temple platform',overlook,terrace,
  'The stone terrace outlived the Second Temple. A road reaches it from the west. The low remnants, scattered blocks and surviving patches of paving are illustrative.',
  27,684,.72,739,perimeter)
site('porch','A possible Capitolium',summit,capitolium,
  'A coin from Aelia shows the Capitoline gods between columns. One reading of Cassius Dio places a temple here. Its location is disputed and the building is hypothetical.',
  23,123,-1.04)
site('lower','Eastern Cardo',ref.lower,valleyStreet,
  'Look down at the diagonal flagstones. Narrow raised walks separate the eight-metre carriageway from two wide porticoes. Cells open into the rock face on the west.',
  14,124,.67,730.5,rect(valley(1.5,58),51,84,axis),'square')
site('west','Western approach',ref.west,westApproach,
  'A remnant of the earlier palace towers stands near the road from the coast. The gate and its exact position are conjectural. The best dated street paving here is later.',
  16,103,-1.02,772,rect(ref.west,69,72))
site('upper','Western Cardo',ref.upper,highStreet,
  'The upper street leads towards the forum. Its Roman alignment is more certain than its colonnades. The monumental southern extension belongs to a later city.',
  12,126,.71,758,rect(ref.upper,40,88,.093),'square')
site('crossing','Four columns at the crossing',ref.centre,crossroads,
  'Four shafts survived in a later building near the meeting of the roads. They may come from a monument over the crossing. The roof is a reconstruction.',
  13,63,-.65,764,rect(ref.centre,39,33),'square')
site('baths','Pool above the cistern',ref.baths,baths,
  'Three seats and a clay overflow pipe survive on the south side of a late second-century pool. The water is drawn low to reveal the bench. The bath halls are conjectural.',
  18,73,-2.68,762,rect(ref.baths,51,46))
site('court','Arch by the eastern square',ref.arch,archCourt,
  'The arch later called Ecce Homo retains parts of two openings. It may have marked a city entrance. Here it stands inside the city at a paved square.',
  17,87,-1.31,753,rect(ref.arch,67,49,.159),'square')
site('bethesda','Bethesda pools',ref.pools,bethesda,
  'A dam divides the old pools. Small baths lie to the east. Finds suggest a place of healing, but its dedication and the buildings around the water remain uncertain.',
  26,142,.61,738,rect([459,-468],94,100,-.071))
site('east','Possible eastern gate',ref.east,eastGate,
  'A piece of dressed masonry near the later Lions’ Gate may belong to another Roman entrance. This version shows three openings without towers.',
  12,52,-1.13,736,rect(ref.east,35,34,.149))
site('rooms','Public rooms by the bridge',ref.rooms,civicRooms,
  'Walls over ten metres high suggest a two-storey building. Its lower floor contained a public latrine. The building could be later in the third century. The court is conjectural.',
  12,112,-.31,730.5,rect(valley(54,30),54,28,axis))
site('villa','Villa south of the city',ref.rahel,villa,
  'A colonnaded courtyard and a separate bathhouse stood on the ridge at Ramat Rahel. Dates proposed for this complex range from the second into the third century.',
  21,84,.87,812,rect(ref.rahel,66,45,-.085))

// Upper landing of the bridge, across the small gap where the terrain
// rises behind its western abutment. Both summit models share one pad.
pads.push({outline:rect(valley(-32,0),28,24,axis),altitude:739})
courts.push({name:'Western abutment',points:rect(valley(-24,0),39,14,axis),use:'square'})
courts.push({name:'Summit pavement',points:rect(summit,73,49,axis),use:'square'})

// Thin transverse grades carry the ancient roadbeds back to the shared
// survey terrain. A single wide flat pad at each end left a steep step
// where the modern surface stands up to 13 metres above the old street.
function approach([x,z]:Point,[u,v]:Point,width:number,from:number,to:number){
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
approach(valley(0,-22),valley(0,-155),26,730.5,743.8)
approach(valley(0,102),[290,215],27,730.5,727.7)
approach(valley(-46,0),valley(-186,0),14,739,763.1)
approach([-42,-542],[-46,-628],10,756,765.1)
approach(ref.offset(ref.upper,0,44,.093),[-14,-261],22,758,762.3)
approach([410,-469],[349,-432],9,738,753.2)
approach([-28,56],[-89,52],13,764,770.25)
approach(ref.offset(ref.upper,0,-44,.093),[-33,-445],22,758,753.9)
approach([-2,-261],[64,-267],10,762.1,751.7)
pads.push({outline:rect(valley(54,70),54,52,axis),altitude:730.5})

const aelia:Period={
  id:'aelia',issue:'ATLAS-0022',year:200,style:'roman',name:'Aelia Capitolina',
  summary:'Two streets fork at the column inside the north gate. One passes a forum on the heights while the other runs under a bridge to the former Temple platform.',
  evidence:'Excavations give the gate, paving, bridge and pools their scale. The city limits, rooflines and location of a temple to Jupiter remain disputed.',
  changes:[
    'A raised enclosure covers part of the old quarry.',
    'A street cuts through rock beside the former Temple courts.',
    'Six roads lead out past burial grounds and scattered villas.'
  ],
  landmarks,pads,routes,zones:[...districts,...courts,...landscape],
}
export default aelia
