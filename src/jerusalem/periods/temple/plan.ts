import type { Period, Zone } from '../../period.ts'
import type { Point } from '../../types.ts'
import { frame, houses, kidron, mount, northPool, quarry, southPool, southwest, west } from './controls.ts'
import { grade, ledge, valley } from './valley.ts'

type Frame = ReturnType<typeof frame>
function rect(at: Frame, w: number, d: number): Point[] {
  return [at(-w,-d),at(w,-d),at(w,d),at(-w,d)]
}

const hezir = frame(kidron,-Math.PI/2-.09)
const westernHomes = frame(houses,.113)
const quarryPlots = frame(quarry,.13)
const scarp = frame(ledge,.14)
const ascending = frame(valley,grade)

// Grade only the platforms and level water surfaces. Inset the low sides of
// the enclosure to expose vertical masonry beyond the terrain transition.
export const pads: Period['pads'] = [
  { altitude: 738, outline: [
    mount(-144,-220),mount(180,-204),mount(156,-125),mount(148,256),
    mount(-103,256),mount(-110,146),mount(-124,112),mount(-127,75),mount(-139,56)
  ] },
  { altitude: 725, outline: [mount(-185,68),mount(-126,68),mount(-124,117),mount(-185,117)] },
  { altitude: 775, outline: rect(west,59,153) },
  { altitude: 737, outline: rect(northPool,35,57) },
  { altitude: 628.56, outline: rect(southPool,35,48) },
  { altitude: 765.6, outline: rect(westernHomes,40,28) },
  { altitude: 766, outline: rect(quarryPlots,30,25) },
  { altitude: 686, outline: [hezir(-17,-12),hezir(26,-12),hezir(26,11),hezir(-17,11)] },
  { altitude: 747, outline: rect(scarp,31,25) }
]

function ward(name: string, density: number, yaw: number, floors: number, points: Point[],
  use: Zone['use']='dense'): Zone {
  return { name, use, density, yaw, floors, points }
}

function land(name: string, use: Zone['use'], points: Point[]): Zone {
  return { name, use, points }
}

// Detached groups and surrounding orchards are schematic, sized independently of
// any modern settlement. Each centre uses a rounded geographic reference point.
function village(name: string, lon: number, lat: number, w: number, d: number,
  yaw: number, density: number): Zone[] {
  const p = frame({lon,lat},yaw)
  return [
    ward(name,density,yaw,1.35,[p(-w,-.21*d),p(-.43*w,-d),p(.34*w,-.94*d),
      p(w,-.37*d),p(.76*w,.67*d),p(.06*w,d),p(-.95*w,.45*d)],'village'),
    land(name+' · orchard','grove',[p(-w,-.41*d),p(-2.31*w,-.51*d),p(-2.55*w,-1.1*d),
      p(-1.12*w,-2.24*d),p(.56*w,-1.65*d),p(.28*w,-1.11*d),p(-.54*w,-1.14*d)]),
    land(name+' · fields','field',[p(-.65*w,1.11*d),p(1.04*w,.68*d),p(2.97*w,.94*d),
      p(2.19*w,2.61*d),p(.15*w,2.17*d),p(-1.29*w,1.78*d)])
  ]
}

export const zones: Zone[] = [
  ward('Upper City · western crest',.93,.04,2.2,[
    [-202,61],[-142,58],[-87,44],[-11,51],[34,70],[32,239],[11,363],[-199,358]
  ]),
  ward('Upper City · east-facing courts',.88,.115,2.25,[
    [44,78],[112,73],[148,48],[200,34],[191,158],[201,262],[171,351],[23,362],[43,242]
  ]),
  ward('Southwestern hill · above Hinnom',.74,.22,1.65,[
    [-301,367],[-98,375],[-96,605],[-151,617],[-261,606],[-291,530],[-300,450]
  ],'residential'),
  ward('Mount Zion · houses above the street',.79,.006,1.62,[
    [-266,624],[-169,630],[-101,621],[-102,681],[-63,727],[-74,784],
    [-110,809],[-178,790],[-225,757],[-250,720]
  ],'residential'),
  ward('Mount Zion · lower slope',.71,.134,1.44,[
    [-63,685],[15,664],[105,690],[166,727],[85,791],[4,793],[-49,753]
  ],'residential'),
  ward('Southwestern hill · ridge',.83,-.021,1.82,[
    [-88,376],[90,373],[94,483],[60,565],[44,653],[-50,643],[-85,628]
  ],'residential'),
  ward('Upper City · terraces',.8,.14,1.95,[
    [100,371],[171,360],[205,406],[234,501],[216,602],[182,705],[55,658],[74,558],[104,486]
  ],'residential'),
  ward('Western terraces of the central valley',.9,.14,2,[
    [211,37],[247,49],[290,63],[311,175],[300,235],[309,347],[322,473],[301,524],
    [279,657],[249,740],[193,711],[229,608],[244,502],[215,400],[181,354],[211,261],[202,158]
  ]),
  ward('Lower City · under the western portico',.96,.18,2.1,[
    [216,-271],[241,-259],[284,-57],[298,-12],[269,-6],[217,3],[188,-76],[191,-199]
  ]),
  ward('Lower City · Ophel',.89,.16,1.88,[
    [349,231],[448,192],[540,187],[523,231],[482,302],[461,356],[344,381]
  ]),
  ward('Lower City · eastern spur',.93,.11,1.92,[
    [343,391],[463,367],[450,469],[445,533],[451,606],[445,676],[357,642],[347,577]
  ]),
  ward('Lower City · pool quarter',.78,.14,1.54,[
    [311,538],[332,563],[346,642],[341,724],[318,757],[266,746],[290,673]
  ],'residential'),
  ward('Northern extension · west',.94,.037,2,[
    [-122,35],[-119,-16],[-76,-48],[-53,-85],[-50,-217],[-20,-292],[16,-353],
    [38,-375],[73,-386],[82,-210],[65,-35],[51,51],[-18,27],[-86,24]
  ]),
  ward('Northern extension · valley',.9,.09,1.96,[
    [85,-385],[133,-343],[182,-309],[205,-274],[178,-198],[176,-67],[201,8],
    [111,49],[63,55],[77,-35],[94,-214]
  ]),
  ward('Bezetha · western shoulder',.54,.19,1.52,[
    [47,-427],[91,-537],[183,-584],[219,-463],[191,-384],[139,-393]
  ],'suburb'),
  ward('Bezetha · northern slope',.49,-.16,1.44,[
    [204,-600],[288,-669],[386,-644],[423,-579],[375,-526],[326,-478],[240,-468]
  ],'suburb'),
  ward('Bezetha · below the ridge',.58,.13,1.55,[
    [265,-454],[365,-488],[404,-470],[405,-397],[356,-353],[285,-345]
  ],'suburb'),
  land('Temple Mount and retaining walls','open',[
    mount(-148,-221),mount(184,-206),mount(170,276),mount(80,310),mount(-154,310),
    mount(-139,151),mount(-148,35)
  ]),
  land('Bridge over the central valley','open',[
    mount(-226,73),mount(-120,73),mount(-120,116),mount(-226,115)
  ]),
  land('Southern approach','square',[
    mount(-107,276),mount(86,276),mount(86,332),mount(-45,326),mount(-110,309)
  ]),
  land('Scarp to the northwest','open',rect(scarp,36,31)),
  land('Palace podium and planted courts','open',rect(west,63,157)),
  land('Old quarry and cultivation plots','open',rect(quarryPlots,34,30)),
  land('Upper City houses','open',rect(westernHomes,43,31)),
  land('Stepped street frontage','open',rect(ascending,19,42)),
  land('Bethesda basins','open',rect(northPool,39,62)),
  land('Siloam terraces','open',rect(southPool,40,53)),
  land('Gihon and the western bank of the Kidron','open',[
    [498,324],[569,314],[556,410],[546,475],[521,592],[472,580],[470,514],[481,395]
  ]),
  land('Benei Hezir cliff','open',[hezir(-20,-15),hezir(30,-15),hezir(30,16),hezir(-20,16)]),
  land('Open court west of the bridge','square',[[129,16],[196,-4],[214,12],[190,37],[144,53]]),
  land('The early sill and paved approach','open',[
    southwest(-21,9),southwest(-21,-7),southwest(-15,-36),
    southwest(17,-36),southwest(21,-5),southwest(21,9)
  ]),
  land('Orchard below the southern rooms','garden',[[-52,779],[14,794],[36,815],[-19,819],[-64,805]]),
  land('Southern ledge','garden',[[141,770],[180,744],[223,767],[201,787],[146,804]]),
  land('Southern slope garden','garden',[[-162,493],[-105,482],[-112,535],[-165,547]]),
  land('Upper City garden','garden',[[-181,205],[-132,198],[-121,241],[-151,274],[-182,246]]),
  land('Pool of the Towers','water',[[-207,-54],[-163,-58],[-157,12],[-201,17]]),
  land('Strouthion Pool','water',[[162,-379],[213,-389],[216,-371],[165,-360]]),
  land('Birkat Israil','water',[[436,-355],[544,-371],[550,-334],[442,-319]]),
  land('Hinnom catchment','water',[[-544,492],[-515,515],[-471,567],[-455,621],
    [-487,636],[-528,587],[-557,524]]),
  land('West of the quarry','garden',[[-309,-244],[-175,-260],[-162,-208],[-182,-93],
    [-245,-59],[-328,-126]]),
  land('Northern cuttings','cemetery',[[-384,-489],[-232,-550],[-135,-424],[-109,-262],
    [-238,-289],[-343,-361]]),
  land('Beyond Gennath','field',[[-110,-551],[-29,-599],[34,-552],[-21,-401],[-89,-313]]),
  land('Kidron rock tombs','cemetery',[[758,-54],[849,-152],[964,-67],[942,181],
    [839,358],[729,310],[716,192]]),
  land('Siloam cliff','cemetery',[[643,316],[766,376],[731,629],[687,750],[584,651]]),
  land('Confluence of the valleys','cemetery',[[224,915],[382,803],[522,869],[563,1090],
    [413,1178],[250,1054]]),
  land('Across Hinnom','cemetery',[[-597,512],[-505,713],[-340,806],[-213,960],
    [-425,1048],[-626,873],[-722,650]]),
  land('Western slopes of Scopus','cemetery',[[433,-1071],[742,-1432],[983,-1376],
    [883,-911],[577,-733],[402,-879]]),
  land('Olives above the valley','grove',[[739,-426],[1064,-621],[1285,-487],
    [1137,-184],[874,-227],[786,-112]]),
  land('Orchards on the eastern slope','grove',[[1038,75],[1298,-123],[1526,12],
    [1471,339],[1147,417],[984,268]]),
  land('Northern orchards','grove',[[-58,-756],[210,-938],[378,-913],[349,-715],[106,-656]]),
  land('Hinnom field banks','field',[[-750,-270],[-545,-189],[-468,63],
    [-585,252],[-857,179],[-922,-114]]),
  land('Western ridge groves','grove',[[-1405,-563],[-906,-389],[-901,55],[-1202,218],[-1515,-162]]),
  land('Kidron cultivation','field',[[513,847],[668,783],[760,1101],[745,1360],[593,1228]]),
  land('Below the Mount of Olives','field',[[1217,469],[1489,392],[1747,479],[1554,748],[1300,772]]),
  land('Southern orchards','grove',[[-951,1021],[-699,941],[-452,1150],[-623,1520],[-1031,1386]]),
  ...village('Bethany',35.2641,31.7702,114,82,.22,.59),
  ...village('Bethphage vicinity',35.25121,31.77658,60,46,.47,.4),
  ...village('Ramat Rahel',35.21889,31.7400,81,66,-.27,.57),
  ...village('‘En Kerem spur',35.16189,31.76818,68,43,-.45,.44),
  ...village('Khirbat Ka‘kul',35.25078,31.81544,72,48,.27,.38),
  ...village('Northern farmsteads',35.2364,31.8005,44,33,-.18,.29),
  ...village('Tell el-Ful',35.23188,31.82274,63,49,.26,.43)
]

// An isolated rural house, informed by the excavation at Ras el-‘Amud.
const farm = frame({lon:35.2442,lat:31.7715},.18)
export const buildings: Period['buildings'] = [
  { points: rect(farm,10,6), height: 5.2 },
  { points: [farm(1,7),farm(10,7),farm(10,16),farm(1,16)], height: 3.8 }
]
