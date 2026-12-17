import type {Period} from '../period.ts'
import type {Landmark} from '../types.ts'
import {crest,givati,ophel,summit,terraces,upper} from './ruins/ridge.ts'
import {broad,plaza,quarry,tower,west} from './ruins/west.ts'
import {dam,hinnom,silwan,spring} from './ruins/valleys.ts'
import {moza,ramat} from './ruins/hills.ts'
import {zones} from './ruins/land.ts'
import {routes} from './ruins/paths.ts'

function site(stop:Landmark):Landmark{
  return {...stop,build(m){
    const previous=m.material
    m.material=14
    stop.build(m)
    m.material=previous
  }}
}

const ruins:Period={
  id:'ruins',issue:'ATLAS-0025',year:-580,style:'iron',
  name:'After the Babylonian conquest',
  summary:'Pale pieces of an upstairs floor lie in the rubble at Givʿati. A few roofs cluster above the spring, while the courts at Ramat Raḥel may still stand.',
  evidence:'Burnt rooms and collapsed stonework mark the destruction of 587 or 586 BCE. Sixth-century pottery suggests some activity, but the surviving roofs, paths and extent of settlement are uncertain.',
  changes:[
    'At Givʿati three adjoining rooms show different traces of the fire.',
    'The Broad Wall had already lost stone before the conquest.',
    'Beyond the southern ridge, two chalk courts remain open at Ramat Raḥel.'
  ],
  landmarks:[
    site({
      id:'ruins-givati',name:'Fallen floors at Givʿati',
      lon:35.23514,lat:31.77453,clear:13,range:24,yaw:.22,
      note:'The white slabs in the western room fell from upstairs. Heat was intense on the eastern floor. Excavators found both under rubble, shown cut away here.',
      build:givati
    }),
    site({
      id:'ruins-terraces',name:'Houses on the stepped slope',
      lon:35.235953,lat:31.773705,clear:19.5,range:40,yaw:1.22,
      note:'Two stone posts and two built piers supported the house of Ahiel. Charred beams lay in a separate room to the north. The upper terrace is conjectural.',
      build:terraces
    }),
    site({
      id:'ruins-upper',name:'A fire hidden in the floor',
      lon:35.236081,lat:31.773254,clear:18.6,range:39,yaw:1.78,
      note:'Room 17049 in the north held blackened beams. The pale floor of tiny Room 17063 farther south looked clean. Microscopic traces indicate heating in both.',
      build:upper
    }),
    site({
      id:'ruins-gihon',name:'Gihon spring',
      lon:35.236572,lat:31.773246,clear:15,range:33,yaw:1.08,
      note:'Huge blocks surround the spring. Some damage may be older than the conquest. The amount of stone still standing and the route down to the water are uncertain.',
      build:spring
    }),
    site({
      id:'ruins-dam',name:'The old dam at Siloam',
      lon:35.234998,lat:31.770234,clear:23,range:52,yaw:-1.12,
      note:'The dam was already about two centuries old. Its upright outer face and sloping inner face follow an excavated section. The shoreline and silt are estimates.',
      build:dam
    }),
    site({
      id:'ruins-ophel',name:'Broken jars on the Ophel',
      lon:35.2361,lat:31.77552,clear:19,range:34,yaw:.37,
      note:'Large storage jars were buried in destruction debris here. The rooms suggest their setting. Their exact plan and the identity of the building remain uncertain.',
      build:ophel
    }),
    site({
      id:'ruins-summit',name:'The summit after the fire',
      lon:35.23546,lat:31.77804,clear:26,range:49,yaw:.59,
      note:'Ancient accounts describe a burnt sanctuary. These low foundations are an illustration. Archaeology cannot locate its walls or establish what still stood in 580 BCE.',
      build:summit
    }),
    site({
      id:'ruins-tower',name:'Northern corner of the city',
      lon:35.231839,lat:31.776414,clear:13,range:31,yaw:-2.68,
      note:'Two walls meet at right angles above an ashy street. Stone survives about seven metres high in places. A gate has been proposed, but the excavated corner leaves its plan open.',
      build:tower
    }),
    site({
      id:'ruins-broad-wall',name:'Stone taken from the Broad Wall',
      lon:35.23179,lat:31.77599,clear:33.5,range:62,yaw:-2.36,
      note:'The old wall bends across earlier rooms. A straighter line to the north appears to have replaced it before the conquest. Gaps suggest removal of building stone.',
      build:broad
    }),
    site({
      id:'ruins-plaza',name:'An empty house in the valley',
      lon:35.23336,lat:31.776764,clear:16,range:33,yaw:.54,
      note:'Three long rooms meet a divided rear room. Stone fell onto a chalk floor. The absence of whole vessels suggests the house had already been emptied.',
      build:plaza
    }),
    site({
      id:'ruins-west',name:'Western Hill buttresses',
      lon:35.22833,lat:31.77556,clear:15,range:29,yaw:-1.12,
      note:'A short buttressed wall survives beneath the later Kishle. Its exact Iron Age date is uncertain. The roofless rooms alongside it illustrate the wider abandonment of this hill.',
      build:west
    }),
    site({
      id:'ruins-quarry',name:'North of the walls',
      lon:35.22957,lat:31.77846,clear:15,range:29,yaw:.82,
      note:'Quarry scars survive where a church would stand centuries later. The shelves, chisel marks and regrowth illustrate an old cutting. The exact face is unknown.',
      build:quarry
    }),
    site({
      id:'ruins-silwan',name:'Rock monument at Silwan',
      lon:35.23811,lat:31.774151,clear:12,range:25,yaw:-1.12,
      note:'A small opening faces the city below a curved cornice. Later quarrying removed the summit. Its pyramid is restored here from a proposed reconstruction.',
      build:silwan
    }),
    site({
      id:'ruins-hinnom',name:'Cut court above Hinnom',
      lon:35.225353,lat:31.76885,clear:15,range:29,yaw:.87,
      note:'A low door led from a cut court into Cave 24. Five chambers opened off a central room. The roof was cut away much later. Its former outline is inferred.',
      build:hinnom
    }),
    site({
      id:'ruins-ramat',name:'Chalk courts at Ramat Raḥel',
      lon:35.21674,lat:31.73988,clear:86,range:151,yaw:.53,
      note:'The older square tower overlooks a garden and two courts. Excavators now place the gate fire in Roman times. Much of the complex may still have stood. Roofs are conjectural.',
      build:ramat
    }),
    site({
      id:'ruins-moza',name:'The hall at Tel Moẓa',
      lon:35.16382,lat:31.79445,clear:33,range:45,yaw:.97,
      note:'A raised courtyard covered an earlier altar. Pottery in nearby houses hints at continued activity, though the survival and use of the hall in 580 BCE are uncertain.',
      build:moza
    }),
    site({
      id:'ruins-crest',name:'A possible shelter on the crest',
      lon:35.235379,lat:31.773702,clear:11,range:22,yaw:.49,
      note:'Pottery discarded below the crest points to activity in the sixth century. A roof on older walls suggests one possibility. No house here is securely dated to 580 BCE.',
      build:crest
    })
  ],
  zones,routes,
  // An illustrative lower bed and a short shoulder on the steep western
  // slope. No elevations of a surviving water surface are known for 580.
  pads:[{
    altitude:633,
    outline:[[343,743],[351,722],[361,709],[370,708],[390,720],[395,742],
      [385,778],[359,778],[347,766]]
  },{
    altitude:647,
    outline:[[323,734],[323,748],[325,766],[335,781],[344,787],[336,780],
      [326,766],[324,748],[324,734],[334,712],[347,696],[332,711]]
  },
  // Stepped contour shoulders soften the transition to the regional
  // grid around Areas G and U. These are local interpolations.
  {altitude:656,outline:[[475,395],[490,395],[495,405],[495,427],[487,435],[470,435],[470,409]]},
  {altitude:681,outline:[[447,340],[448,343],[442,365],[444,384],[441,393],[440,390],[440,364]]},
  {altitude:665,outline:[[459,395],[460,400],[456,418],[457,436],[454,437],[454,417]]},
  {altitude:665,outline:[[468,391],[474,389],[489,383],[498,363],[497,374],[491,385],[480,390],[473,393]]},
  {altitude:656,outline:[[501,372],[503,371],[500,386],[492,397],[491,395],[497,386]]},
  {altitude:646,outline:[[504,396],[509,389],[506,410],[506,422],[503,433],[502,429],[504,413]]}
  ]
}

export default ruins
