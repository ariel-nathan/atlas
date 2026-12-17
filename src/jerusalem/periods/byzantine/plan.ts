import { ll, type Trace, type Zone } from '../../period.ts'
import type { Point } from '../../types.ts'
import { perimeter } from './platform.ts'

/** All coordinates in this file are metres east and south. Interiors stop
 * at shared edges. The separate exclusions trim the synthetic courtyards. */
export function rectangle(x:number,z:number,w:number,d:number,yaw=0):Point[] {
  const sn=Math.sin(yaw),cs=Math.cos(yaw)
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
    [x+(w*i*cs+d*j*sn)/2,z+(d*j*cs-w*i*sn)/2])
}

const [nw,ne,se,sw]=perimeter
const districts:Zone[]=[
  {name:'Around the Anastasis',use:'dense',density:.94,floors:2,yaw:.064,
    points:[[-444,-316],[-305,-419],[-182,-467],[-53,-518],[-26,-369],[-8,-242],[-8,59],[-320,39],[-392,-129]]},
  {name:'Between the cardines',use:'dense',density:.93,floors:2,yaw:.105,
    points:[[-53,-518],[14,-462],[82,-405],[126,-321],[165,-224],[204,-75],[222,25],[-8,59],[-8,-242],[-26,-369]]},
  {name:'Hillside above the eastern street',use:'residential',density:.84,floors:1.6,yaw:.174,
    points:[[-53,-518],[50,-528],[195,-543],[329,-537],[465,-516],[516,-504],ne,nw,sw,[222,25],[204,-75],[165,-224],[126,-321],[82,-405],[14,-462]]},
  {name:'Upper western ridge',use:'dense',density:.9,floors:1.9,yaw:-.04,
    points:[[-320,39],[-8,59],[-8,396],[-81,424],[-227,450],[-319,420],[-331,240]]},
  {name:'South of the crossing',use:'dense',density:.95,floors:1.8,yaw:.046,
    points:[[-8,59],[222,25],[258,159],[302,282],[301,404],[126,438],[-8,396]]},
  {name:'Houses below the old platform',use:'dense',density:.89,floors:1.7,yaw:.18,
    points:[[222,25],sw,se,[525,319],[476,392],[301,404],[302,282],[258,159]]},
  {name:'Mount Zion',use:'residential',density:.83,floors:1.6,yaw:-.09,
    points:[[-319,420],[-227,450],[-81,424],[-8,396],[126,438],[177,554],[121,727],[-15,811],[-176,826],[-254,765],[-314,607]]},
  {name:'Lower Tyropoeon',use:'residential',density:.81,floors:1.6,yaw:.185,
    points:[[126,438],[301,404],[339,488],[352,579],[344,748],[291,814],[-15,811],[121,727],[177,554]]},
  {name:'Southeastern hill',use:'residential',density:.88,floors:1.7,yaw:-.061,
    points:[[301,404],[476,392],[468,527],[429,672],[388,802],[291,814],[344,748],[352,579],[339,488]]},
  {name:'Road out to Mamilla',use:'suburb',density:.59,floors:1.5,yaw:.09,
    points:[[-766,-57],[-629,-53],[-501,-23],[-384,23],[-405,69],[-539,80],[-664,44],[-783,11]]},
  {name:'St Stephen and nearby houses',use:'suburb',density:.54,floors:1.35,yaw:-.145,
    points:[[-209,-960],[-145,-1018],[-10,-984],[5,-860],[-6,-624],[-92,-573],[-168,-671]]},
  {name:'East of the north road',use:'suburb',density:.5,floors:1.5,yaw:-.1,
    points:[[9,-1005],[76,-1047],[171,-977],[130,-851],[139,-744],[55,-648],[4,-680],[17,-839]]},
  {name:'Northern fringe',use:'suburb',density:.37,floors:1.2,yaw:.17,
    points:[[153,-773],[252,-840],[358,-775],[381,-682],[256,-609],[157,-615]]},
  {name:'West of the north road',use:'suburb',density:.42,floors:1.25,yaw:-.16,
    points:[[-483,-789],[-271,-859],[-215,-721],[-319,-622],[-456,-653]]},
  {name:'Kidron churches and courts',use:'suburb',density:.38,floors:1.35,yaw:.16,
    points:[[761,-430],[858,-461],[952,-408],[960,-291],[880,-205],[804,-238]]},
  {name:'Olive ridge cloisters',use:'suburb',density:.42,floors:1.5,yaw:.1,
    points:[[1095,-354],[1255,-353],[1368,-246],[1374,-45],[1274,29],[1174,11],[1156,-112],[1080,-159]]},
  {name:'Western slope cells',use:'suburb',density:.33,floors:1.22,yaw:.21,
    points:[[924,-124],[1026,-155],[1086,-64],[1058,62],[981,79],[917,-26]]},
  {name:'Cloisters in the valley',use:'suburb',density:.29,floors:1.12,yaw:.25,
    points:[[105,923],[179,901],[281,980],[249,1035],[141,1014]]},
]

/** Centres outside the wall refer to broad areas. The smaller fields and
 * monastic ranges are original hypotheses, without surveyed parcel edges. */
const ramat=ll(35.2179,31.7403)
const country:Zone[]=[
  {name:'Bethany',use:'village',density:.58,floors:1.5,yaw:.14,
    points:[[2309,504],[2380,455],[2524,493],[2610,550],[2581,674],[2430,740],[2306,686],[2274,580]]},
  {name:'Bethany road enclosures',use:'village',density:.38,floors:1.2,points:rectangle(1800,201,125,78,.29)},
  {name:'Western monastery',use:'village',density:.43,floors:1.4,points:rectangle(-2692,-949,145,104,.21)},
  {name:'Moza',use:'village',density:.52,floors:1.35,points:rectangle(-6235,-1649,179,117,-.21)},
  {name:'El-Masani‘ area',use:'village',density:.45,floors:1.3,points:rectangle(-1294,-3301,96,75,.06)},
  {name:'Northern farm courtyards',use:'village',density:.51,floors:1.18,points:rectangle(1323,-4530,65,72,-.21)},
  {name:'Steppe margin farm',use:'village',density:.48,floors:1,points:rectangle(1526,-4578,68,67,.27)},
  {name:'Kathisma court buildings',use:'village',density:.42,floors:1.3,points:rectangle(-1696,4197,105,90)},
  {name:'Ramat Rahel',use:'village',density:.57,floors:1.4,points:rectangle(...ramat,145,113,-.09)},
  {name:'Umm Tuba',use:'village',density:.49,floors:1.2,points:rectangle(-53,5358,165,135,.26)},
]

const open:Zone[]=[
  {name:'Former Temple platform',use:'open',points:perimeter},
  {name:'Old rock surface',use:'open',points:rectangle(419,-111,65,80,.18)},
  {name:'Column piazza',use:'square',points:rectangle(-42,-501,70,61)},
  {name:'Steps and forecourt off the Cardo',use:'square',points:rectangle(-41,-160,62,53)},
  {name:'Clerical courts',use:'garden',points:rectangle(-136,-211,61,33,.07)},
  {name:'Western pool',use:'water',points:rectangle(-191,-23,41,77,.045)},
  {name:'West gate forecourt',use:'square',points:rectangle(-341,41,46,39)},
  {name:'Meeting of the streets',use:'square',points:rectangle(-9,59,53,44)},
  {name:'Court west of the Nea',use:'square',points:rectangle(-43,392,62,48)},
  {name:'Nea gardens',use:'garden',points:rectangle(91,449,77,36)},
  {name:'Forecourt on Zion',use:'square',points:rectangle(-203,523,51,53)},
  {name:'Upper ward garden',use:'garden',points:rectangle(-245,267,78,83,-.06)},
  {name:'Gardens on the south slope',use:'garden',points:[[-283,614],[-220,591],[-148,653],[-162,737],[-228,749]]},
  {name:'Community garden on the ridge',use:'garden',points:rectangle(369,556,51,61,-.18)},
  {name:'Siloam terrace',use:'square',points:rectangle(330,678,73,52)},
  {name:'Lower basin',use:'open',points:[[342,709],[372,713],[409,735],[389,784],[351,761],[333,732]]},
  {name:'Paved turn above the pools',use:'square',points:rectangle(390,-471,50,40)},
  {name:'Northeast gardens',use:'garden',points:rectangle(314,-479,64,43,.12)},
  // The recorded east wall is about five metres longer than the west wall.
  {name:'Mamilla pool',use:'water',points:[[-1029,-143],[-933,-139],[-938,-73],[-1033,-82]]},
  {name:'Possible tombs at Mamilla',use:'cemetery',points:[[-916,-48],[-859,-63],[-811,-25],[-833,30],[-910,13]]},
  {name:'North burial grounds',use:'cemetery',points:[[-7,-638],[55,-737],[132,-678],[122,-582],[63,-572]]},
  {name:'Tombs on the east bank',use:'cemetery',points:[[666,-75],[827,-151],[853,86],[725,343],[618,236]]},
  {name:'Hinnom rock-cut tombs',use:'cemetery',points:[[-459,744],[-303,822],[-102,886],[-198,1017],[-376,942]]},
  {name:'Monastic gardens above Kidron',use:'grove',points:[[907,-483],[1027,-551],[1121,-480],[1071,-362],[963,-308]]},
  {name:'Lower hillside orchard',use:'grove',points:[[799,-191],[940,-211],[934,-133],[880,-61],[816,-108]]},
  {name:'Upper hillside orchard',use:'grove',points:[[953,97],[1104,37],[1202,144],[1102,298],[988,224]]},
  {name:'Cultivated slope below Zion',use:'field',points:[[-483,365],[-384,409],[-375,582],[-454,625],[-545,467]]},
  {name:'Gardens below Siloam',use:'garden',points:[[313,907],[425,864],[504,947],[467,1098],[364,1106]]},
  {name:'West approach orchard',use:'grove',points:[[-793,128],[-654,131],[-573,236],[-693,379],[-802,287]]},
  {name:'Northern terraces',use:'field',points:[[-730,-1078],[-398,-1172],[-254,-969],[-466,-869],[-711,-896]]},
  {name:'Beyond St Stephen',use:'grove',points:[[114,-1389],[316,-1435],[437,-1209],[372,-1037],[228,-1092]]},
  {name:'Garden plots of Bethany',use:'grove',points:rectangle(2184,673,142,187,.25)},
  {name:'Bethany terraces',use:'field',points:rectangle(2650,792,221,130,-.32)},
  {name:'Northern press lands',use:'field',points:rectangle(1395,-4305,422,298,.25)},
  {name:'North ridge olives',use:'grove',points:rectangle(1481,-4812,358,210,-.31)},
  {name:'Hillside fields near el-Masani‘',use:'field',points:rectangle(-1514,-3385,292,310,.19)},
  {name:'Coastal road fields',use:'field',points:rectangle(-6043,-1491,275,115,-.16)},
  {name:'Moza olive plots',use:'grove',points:rectangle(-6308,-1872,364,194,.12)},
  {name:'Western monastery garden',use:'garden',points:rectangle(-2671,-1049,122,64,.28)},
  {name:'Fields west of the hill',use:'field',points:rectangle(-2845,-723,290,250,-.22)},
  {name:'Southern ridge plots',use:'field',points:rectangle(-1315,4371,325,279,.36)},
  {name:'Bethlehem road olives',use:'grove',points:rectangle(-1613,3972,250,212,.26)},
  {name:'Umm Tuba terraces',use:'field',points:rectangle(-269,5459,180,331,-.24)},
  {name:'Umm Tuba orchards',use:'grove',points:rectangle(59,5124,302,145,-.11)},
]

export const zones=[...districts,...country,...open]

const routes:Trace[]=[]
function add(name:string,kind:Trace['kind'],width:number,points:Point[],height?:number) {
  routes.push(height===undefined?{name,kind,width,points}:{name,kind,width,points,height})
}

// The old terrace edge itself closes the short eastern interval between ne and se.
add('Western and northern circuit','wall',3.5,
  [[-322,25],[-354,-24],[-413,-193],[-451,-317],[-386,-374],[-309,-429],[-187,-476],[-57,-530]],7.4)
add('Northern circuit east of the column','wall',3.4,
  [[-27,-530],[58,-538],[197,-554],[333,-548],[464,-528],[524,-514],[544,-407]],7.1)
add('Edge by the east road','wall',3.35,[[544,-388],ne],6.9)
add('Southeast circuit','wall',3.1,[se,[581,180],[534,323],[491,397],[477,535],[445,676],[399,814],[344,826]],6.66)
add('Southern valley circuit','wall',3.08,
  [[327,828],[254,834],[132,828],[-10,827],[-182,839],[-260,776],[-294,702]],6.3)
add('Mount Zion to David Gate','wall',3.28,
  [[-301,687],[-323,614],[-338,454],[-341,243],[-329,117],[-322,53]],7.22)

// Two main roads, with broader walks on the upper and middle reaches.
add('St Stephen’s Gate','street',8,[[-42,-557],[-42,-532],[-42,-515]])
add('Western Cardo','street',22.5,
  [[-42,-489],[-35,-455],[-29,-413],[-22,-345],[-15,-277],[-8,-242],[-8,-160],[-8,-67],[-8,59],[-8,122],[-8,218],[-8,288],[-8,393],[-12,429]])
add('Eastern Cardo','street',23.5,
  [[-27,-492],[13,-461],[82,-405],[126,-321],[165,-224],[204,-75],[216.7,-3],[222,25],[227.3,53],[240,106],[258,159]])
add('Through the lower valley','street',7.4,
  [[258,159],[288,241],[307,280],[330,309],[349,335],[366,389],[370,461],[365,527],[344,589],[330,616],[346,639],[343,643],[323,652],[319,656],[304,657],[298,667],[298,673],[298,686],[301,695],[306,702],[320,704],[328,716],[330,737],[329,785],[335,827],[373,868]])
add('Decumanus from David Gate','street',10.7,
  [[-370,39],[-322,39],[-269,39],[-209,43],[-109,49],[-8,59],[88,48],[167,36],[222,25]])
add('North transverse street','street',8.5,
  [[-8,-242],[66,-254],[147,-269],[203,-289],[231,-350],[313,-360],[401,-375],[507,-392],[544,-398],[579,-399]])
add('West ridge to Holy Zion','street',7.2,
  [[-260,39],[-263,117],[-234,188],[-205,274],[-186,368],[-191,439],[-203,482],[-209,523],[-228,608],[-253,656],[-298,695],[-347,716]])
add('Past the Nea','street',6.8,
  [[-12,429],[-46,471],[-71,516],[-109,552],[-174,564],[-215,557]])
add('Road west of the Anastasis','street',6.1,
  [[-134,-484],[-165,-408],[-168,-275],[-169,-185],[-171,-109],[-145,-49],[-140,47]])
add('Towards the Probatica','street',6.15,[[147,-269],[150,-367],[225,-414],[305,-425],[385,-435],[459,-405],[507,-392]])
add('Lane on the dam','lane',4,[[385,-435],[395,-446],[398,-453],[400,-460],[402,-471],[404,-476],[407,-479],[427,-479],[456,-479]])
add('East of the pool church','lane',4.12,[[503,-390],[501,-430],[500,-465],[497,-510]])
// The two eastward lanes are 28 metres apart in this excavated section.
for(const side of [-1,1]) {
  const x=222+side*14*Math.sin(.187),z=25+side*14*Math.cos(.187)
  add(side<0?'Northern paving to the terrace':'Southern paving to the terrace','lane',3.75,[[x,z],[x+37,z-7],[x+72,z-13.7]])
}

// Short local lanes follow the districts. Their endpoints express likely
// connections or terrain breaks, without claiming archaeological alignments.
const lanes:[string,Point[]][]=[
  ['Behind the western pool',[[-260,39],[-291,-34],[-301,-63],[-310,-188],[-323,-289],[-299,-417]]],
  ['Western approach to the inner court',[[-386,-120],[-301,-123],[-222,-125],[-169,-122],[-123,-118],[-46,-106],[-8,-103]]],
  ['North of the Anastasis',[[-417,-239],[-318,-232],[-257,-236],[-168,-234],[-94,-233],[-8,-242]]],
  ['Upper crossing',[[-408,-339],[-286,-341],[-167,-332],[-94,-322],[-62,-286],[-49,-263],[-12,-263]]],
  ['Past the rock face',[[-250,-443],[-254,-339],[-245,-238],[-235,-127],[-241,-78],[-264,39]]],
  ['West of the valley',[[-167,-409],[-117,-419],[-30,-426]]],
  ['Western courts',[[-167,-337],[-108,-373],[-53,-417],[-30,-426]]],
  ['Down the spur',[[-8,-104],[55,-118],[101,-130],[186,-145]]],
  ['Ridge houses',[[58,53],[60,-33],[55,-118],[42,-250],[53,-304],[80,-405]]],
  ['Small upper court',[[-8,-17],[60,-33],[133,-41],[205,-68]]],
  ['Above the fork',[[5,-467],[29,-496],[76,-516],[157,-488],[208,-422]]],
  ['Northern ridge path',[[84,-407],[149,-445],[247,-467],[376,-469],[395,-446]]],
  ['Ancient transverse branch',[[200,-538],[225,-414],[231,-350]]],
  ['North of the platform',[[350,-538],[353,-464],[344,-428],[365,-368]]],
  ['Double turn on the east hill',[[87,-254],[97,-171],[122,-101],[142,40]]],
  ['Across the upper quarter',[[-271,125],[-183,120],[-89,124],[-8,122],[76,111],[156,99],[239,104]]],
  ['Behind the western colonnade',[[-87,51],[-89,124],[-95,193],[-96,275],[-83,340],[-79,417],[-79,500]]],
  ['Upper western lane',[[-260,73],[-297,136],[-302,251],[-293,361],[-289,447],[-275,518],[-232,606]]],
  ['East–west hillside lane',[[-291,349],[-190,336],[-83,340],[-8,329],[52,322],[158,291],[226,285],[311,286]]],
  ['Overlooking the lower way',[[78,49],[76,111],[91,209],[104,307],[105,342]]],
  ['Behind the shop rooms',[[156,100],[170,180],[176,258],[158,291],[164,376],[145,441],[136,532]]],
  ['Crossing above the lower way',[[91,209],[173,194],[218,185],[263,173],[331,164],[415,151],[494,130]]],
  ['Between the terrace houses',[[258,159],[281,222],[358,205],[411,189],[514,164],[575,162]]],
  ['Beneath the precinct',[[367,149],[378,196],[401,275],[421,390],[413,506],[385,593],[374,673],[366,704]]],
  ['Ophel hillside',[[307,280],[377,269],[446,249],[540,230]]],
  ['Valley descent',[[10,446],[128,477],[187,506],[264,514],[368,501],[462,482]]],
  ['Holy Zion north lane',[[-287,447],[-218,459],[-158,475],[-79,472],[-46,471]]],
  ['Upper to lower hillside',[[-205,599],[-117,596],[-1,621],[83,624],[159,605],[237,581],[348,577]]],
  ['Southern ridge slope',[[-146,565],[-100,614],[-93,705],[-75,784],[-56,818]]],
  ['Southern contour',[[-268,710],[-176,757],[-75,776],[25,763],[145,746],[218,737],[330,737]]],
  ['Across the southeastern ridge',[[353,567],[392,609],[434,615]]],
  ['South of the Nea',[[145,442],[215,437],[299,418],[368,412],[472,398]]],
  ['Zion garden lane',[[-192,371],[-98,389],[-8,393]]],
  ['Steps above the pools',[[194,451],[215,514],[218,586],[236,627],[218,737]]],
  ['Below the baths',[[370,460],[409,431],[488,388]]],
  ['West ridge service lane',[[-357,-178],[-351,-249],[-372,-301],[-365,-371]]],
  ['West ridge bend',[[-384,-90],[-359,-108],[-350,-176],[-309,-181],[-238,-183],[-169,-185]]],
  ['Above the western pool',[[-299,-85],[-213,-92],[-157,-82]]],
  ['North of the courts',[[-252,-270],[-167,-278],[-122,-289],[-104,-311]]],
  ['Between the road and pool',[[-211,42],[-223,13],[-226,-57],[-230,-90]]],
  ['Southern peristyles',[[-168,-126],[-108,-84],[-56,-77],[-8,-68]]],
  ['Upper crossroads lane',[[-107,-84],[-99,-20],[-80,17],[-74,53]]],
  ['Shops above the fork',[[4,-468],[4,-405],[11,-333],[42,-302]]],
  ['Behind the north arcades',[[80,-406],[52,-388],[5,-379]]],
  ['Slope off the Cardo',[[55,-118],[13,-164],[8,-212],[45,-217],[165,-224]]],
  ['West of the valley stoa',[[62,-32],[100,1],[116,47]]],
  ['North wards',[[100,-518],[149,-464],[171,-434],[178,-391],[213,-363]]],
  ['Probatica hillside',[[244,-525],[264,-476],[260,-429],[274,-387],[308,-359]]],
  ['Terrace below the pools',[[345,-429],[406,-409],[434,-389]]],
  ['North roadside compounds',[[108,-534],[100,-469],[83,-415]]],
  ['Climb above the valley',[[204,-75],[243,-108],[238,-172],[251,-216]]],
  ['Courtyard district lane',[[-262,118],[-203,88],[-85,91],[-44,115],[-8,122]]],
  ['Between the gardens',[[-297,136],[-236,146],[-189,174],[-89,164],[-8,158]]],
  ['Steps to the southern Cardo',[[-227,214],[-151,207],[-108,231],[-63,254],[-49,288],[-8,288]]],
  ['Shop courts',[[-86,339],[-59,299],[-51,205],[-63,151],[-52,119]]],
  ['Hillside kitchens',[[-205,274],[-150,267],[-93,279]]],
  ['South of the upper garden',[[-297,311],[-217,318],[-200,314],[-153,317],[-88,317]]],
  ['Upper ward lane',[[-289,447],[-245,401],[-171,408],[-143,473]]],
  ['West of Holy Zion',[[-300,509],[-243,466],[-203,482]]],
  ['Zion square to the slope',[[-204,522],[-225,529],[-260,567],[-269,607]]],
  ['East of the Cardo',[[23,115],[47,178],[51,238],[28,279],[-8,288]]],
  ['Lower hillside road',[[121,43],[113,109],[128,197],[144,237],[126,301]]],
  ['Descending alley',[[49,240],[95,241],[139,251],[176,259]]],
  ['Ridge court path',[[89,208],[56,185],[45,171]]],
  ['Above the eastern street',[[186,35],[185,95],[208,136],[216,188],[212,255],[223,285]]],
  ['Rising south lane',[[158,337],[222,330],[287,343],[348,336]]],
  ['South terrace courts',[[476,140],[476,203],[493,233],[490,282],[451,348],[420,377]]],
  ['West of the southeastern ridge',[[316,300],[349,258],[363,218],[368,149]]],
  ['Northern Ophel bend',[[341,324],[412,306],[464,297],[512,305]]],
  ['Valley court lane',[[299,417],[279,485],[308,539],[353,550]]],
  ['Zion east slope',[[2,446],[22,501],[48,531],[51,610],[73,668],[104,746]]],
  ['Zion terraces',[[-68,517],[-31,536],[-28,575],[-6,621]]],
  ['Southern upper courts',[[1,624],[-11,682],[-6,719],[-29,758],[-12,779]]],
  ['Valley fields path',[[163,604],[108,651],[66,670],[-23,702],[-86,704]]],
  ['Southeast ridge lane',[[374,673],[405,681],[417,735],[400,774]]],
  ['Lower slope lane',[[226,650],[270,664],[298,673]]],
  ['Valley approach to Siloam',[[330,616],[280,601],[221,623],[146,639],[125,690],[158,746]]],
]
for(const [name,points] of lanes) add(name,'lane',3.6,points)

// Coarse directional corridors through the hinterland. The lines interpolate
// between physical controls, with no attempt to reproduce present roads.
add('Road north to Neapolis','street',6.3,
  [[-42,-557],[-37,-667],[-31,-788],[-14,-905],[-37,-1018],[-79,-1174],[-128,-1471],[-105,-1784],[-159,-2150],[-176,-2566],[-340,-2984],[-401,-3419],[-385,-3724],[-305,-4075],[-279,-4522],[-134,-5025],[-240,-5533],[-266,-5971],[-110,-6480],[-101,-7012],[-252,-7790]])
add('West road to the coastal plain','street',6.7,
  [[-370,39],[-450,31],[-559,21],[-677,-8],[-770,-71],[-862,-159],[-1034,-239],[-1245,-291],[-1592,-429],[-1818,-613],[-2217,-811],[-2497,-890],[-2697,-912],[-2977,-890],[-3397,-943],[-3671,-1160],[-4144,-1277],[-4474,-1435],[-5016,-1498],[-5442,-1649],[-5821,-1750],[-6204,-1679],[-6743,-1748],[-7122,-1955],[-7582,-2180]])
add('Mamilla pool approach','path',3.2,[[-862,-159],[-898,-144],[-928,-110]])
add('Bethlehem road','street',6.2,
  [[-389,38],[-439,182],[-498,377],[-585,540],[-669,711],[-816,902],[-887,1110],[-1027,1456],[-1211,1747],[-1303,2159],[-1492,2514],[-1518,2906],[-1593,3287],[-1643,3600],[-1739,3930],[-1756,4193],[-1769,4434],[-1861,4807],[-1923,5148],[-2101,5505],[-2212,5905],[-2371,6404],[-2410,6802],[-2332,7253],[-2310,7575]])
add('Jericho road by Bethany','street',5.4,
  [[579,-399],[669,-375],[761,-357],[839,-326],[909,-301],[973,-245],[1083,-167],[1153,-107],[1206,-61],[1296,-42],[1370,15],[1497,102],[1699,197],[1881,281],[2059,417],[2198,544],[2339,642],[2462,629],[2560,570],[2779,499],[2994,545],[3286,459],[3693,517],[3836,311],[4201,248],[4527,21],[4782,-251],[5143,-375],[5574,-451],[6032,-336],[6491,-442],[7071,-592],[7611,-658]])
add('Valley path','path',3.3,[[820,-575],[761,-357],[706,-251],[685,-164],[655,-51],[635,101],[573,288],[535,479],[518,600],[449,758],[373,868],[279,1005],[229,1188]])
add('Path along Hinnom','path',3.1,[[-401,41],[-375,222],[-371,429],[-378,612],[-347,716],[-239,881],[10,932],[129,989],[279,1005]])
add('Ridge path past the Imbomon','path',3.6,[[1206,-61],[1237,-83],[1256,-123],[1255,-161],[1299,-196],[1310,-212],[1276,-271],[1179,-305],[1097,-446],[991,-608],[861,-739],[570,-829],[282,-880],[-14,-905]])
add('Mount of Olives steps','path',2.8,[[669,-375],[831,-299],[930,-201],[961,-125],[1024,-41],[1153,-107]])
add('Kathisma approach','path',3.8,[[-1756,4193],[-1732,4191]])
add('South ridge tracks','path',3.9,[[-1739,3930],[-1529,4001],[-1243,4070],[-966,4215],[-690,4520],[-438,4911],[-241,5120],[-58,5361]])
add('Northern farm paths','path',3.4,[[-385,-3724],[-32,-4011],[448,-4122],[869,-4311],[1321,-4527],[1526,-4581]])
add('Upper ridge track','path',3.2,[[-401,-3419],[-831,-3300],[-1297,-3298],[-1613,-3204],[-1880,-3159]])
add('Northwest monasteries','path',3.8,[[-38,-642],[-213,-716],[-386,-730],[-602,-839],[-804,-893],[-1039,-1058],[-1343,-1320],[-1723,-1563],[-2198,-1914],[-2716,-2241],[-3159,-2612],[-3558,-3047],[-3942,-3336],[-4381,-3601],[-4893,-3938],[-5365,-4182],[-5731,-4579],[-6043,-4857]])
add('St Stephen precinct','lane',4.1,[[-31,-788],[-76,-807],[-122,-811],[-155,-822],[-155,-853],[-146,-853]])
add('West monastery approach','lane',3.82,[[-2697,-912],[-2731,-922],[-2731,-949],[-2715,-949]])
export { routes }
