import type {Point} from '../../types.ts'
import {ll, type Trace, type Zone} from '../../period.ts'
import {eastern,gethsemane,kathisma,lazarus,mamilla,olives,rect,space,stephen,trace,western} from './plan.ts'

const adasa:Point=[544,-5424], ras:Point=[842,-4790], ram:Point=[-1135,4095]
const tuba:Point=[329,5270], scopus:Point=[1953,-2183]
const roadNorth:Point=[-48,-518], olivesSaddle:Point=[1244,-261]
const northMonasteries:Point=[-41,-723], valleyFork:Point=[699,-308]
const olivesApproach:Point=[olives[0]-24,olives[1]+.27]
const olivesDoor:Point=[olives[0]-17.1,olives[1]+.19]
// Approximate waterline inside the later masonry envelope.
const seasonalWater:Point[]=[[-1025,-139],[-939,-135],[-939,-78],[-1025,-88]]
const mary=ll(35.2394,31.78013)

/** Coarse locations of older settlements. Derived paths express terrain and
 * connectivity only. Farm outlines intentionally leave gaps between slopes. */
function hamlet(name:string,point:Point,w:number,d:number,yaw:number,density=.51):Zone {
  return {name,use:'village',points:rect(point,w,d,yaw),density,floors:1.2,yaw}
}
function fields(name:string,points:Point[]):Zone {return space(name,'field',points)}
function olivesAt(name:string,points:Point[]):Zone {return space(name,'grove',points)}
function path(name:string,width:number,...points:Point[]) {return trace(name,'path',width,points)}

export const countryside:Zone[]=[
  space('Church of Stephen','square',rect(stephen,66,61,.16)),
  hamlet('Rooms by the northern court',[-159,-830],161,137,.12,.49),
  hamlet('North road cloisters',[42,-723],101,145,.04,.56),
  hamlet('Northern monastic cells',[-141,-636],99,91,.24,.53),
  space('Burial ground north of town','cemetery',[[127,-817],[285,-874],[356,-731],[160,-680]]),
  space('Behind the northern cloisters','garden',rect([-238,-675],84,132,.11)),
  space('Western burial ground','cemetery',[[-560,-262],[-370,27],[-654,148],[-976,63],[-852,-183]]),
  space('Mamilla basin and banks','open',mamilla),
  space('Birket Mamilla','water',seasonalWater),
  space('Tombs over the Kidron','cemetery',[[621,-188],[666,-175],[706,42],[567,216],[606,89]]),
  space('Tombs on the eastern slope','cemetery',[[748,-70],[929,-170],[1170,159],[991,508],[839,419]]),
  space('Southern necropolis','cemetery',[[-501,506],[-354,482],[-237,799],[3,886],[102,1094],[-284,958]]),
  space('Gethsemane atrium','square',rect(gethsemane,51,34,.02)),
  hamlet('Oratory and cells at Mary’s Tomb',mary,54,44,.1,.54),
  hamlet('Monastic houses near the ascent',[1167,-313],79,65,.19),
  hamlet('Rooms at Eleona',[1234,16],114,103,.24,.46),
  hamlet('Bethany',lazarus,154,107,.09,.49),
  space('Court at the Lazarium','square',rect(lazarus,64,62,.09)),
  hamlet('Monastery by the Jericho road',scopus,83,64,.31,.45),
  space('Collecting basins east of Scopus','water',rect([2006,-2206],22,36,.31)),
  hamlet('Western monastic ground',ll(35.208,31.7721),68,72,-.19,.36),
  hamlet('Hillside settlement at ʿAdasa',adasa,141,92,-.12,.52),
  hamlet('Two farms near Ras Abu Maʿruf',ras,92,62,.18,.31),
  hamlet('Northern hill monastery',[1435,-5220],61,63,.29,.46),
  hamlet('Ramat Rahel settlement',ram,119,96,.32,.42),
  hamlet('Fields and dwellings of Umm Tuba',tuba,152,123,.26,.45),
  hamlet('South road guest rooms',[-1650,4170],45,68,-.08,.33),
  hamlet('Monastic ground near Bir el-Qutt',[-633,6302],52,46,.17,.37),
  olivesAt('Gethsemane grove',[[757,-310],[836,-344],[936,-335],[986,-240],[891,-128],[744,-171]]),
  olivesAt('Olivet western slope',[[987,-482],[1171,-432],[1148,-367],[1160,-159],[1021,-62],[978,-181]]),
  olivesAt('Eastern ridge',[[1348,-480],[1502,-309],[1658,-74],[1326,20],[1387,-167]]),
  olivesAt('Ridge on the way to Bethany',[[1576,102],[1730,59],[2056,275],[1932,398],[1741,355]]),
  fields('Plots below Bethany',[[2060,521],[2194,611],[2390,743],[2192,938],[1960,779]]),
  fields('East Scopus plots',[[1588,-2539],[1962,-2591],[2283,-2300],[2011,-2259],[1795,-2192]]),
  fields('Valley gardens below Siloam',[[342,815],[415,805],[493,693],[605,811],[578,1005],[367,942]]),
  olivesAt('Lower Kidron terraces',[[577,285],[665,206],[681,569],[557,680],[496,508]]),
  fields('Southern ridge plots',[[-174,777],[110,761],[261,738],[317,993],[87,1107]]),
  olivesAt('Western valley',[[ -1095,205],[-871,118],[-634,208],[-784,471],[-1075,408]]),
  fields('Inner western slope',[[-1391,-522],[-958,-392],[-884,-211],[-1321,-38],[-1639,-223]]),
  olivesAt('West road groves',[[-2241,-1428],[-1874,-1390],[-1893,-1012],[-2394,-925]]),
  fields('Valley west of the old town',[[-2613,338],[-2338,128],[-2250,418],[-2288,720],[-2572,685]]),
  fields('Land above the western road',[[-3921,-1588],[-3197,-2105],[-2683,-1719],[-3134,-1322]]),
  fields('Plots beyond the monasteries',[[-420,-1416],[-21,-1272],[18,-1061],[-407,-1020],[-681,-1352]]),
  olivesAt('Northern orchard belt',[[126,-1340],[419,-1349],[751,-1124],[303,-942],[88,-1098]]),
  fields('Terraces over the north road',[[-406,-2506],[-28,-2846],[271,-2167],[-212,-1878],[-681,-2023]]),
  fields('Northern shoulders',[[571,-3205],[1156,-3038],[1273,-2498],[680,-2451]]),
  olivesAt('Groves on the north road',[[-312,-3993],[218,-4213],[215,-3540],[-84,-3372]]),
  fields('Country around ʿAdasa',[[137,-5814],[634,-6082],[863,-5722],[743,-5502],[424,-5515],[61,-5568]]),
  olivesAt('Northern farm groves',[[313,-5220],[760,-5293],[765,-4974],[757,-4712],[633,-4490],[444,-4624]]),
  fields('Northeastern ridge plots',[[1280,-5950],[2020,-5887],[2171,-4975],[1740,-4732],[1547,-5193]]),
  fields('Northwest slopes',[[-2468,-4644],[-1836,-5293],[-1146,-4686],[-1352,-4057],[-2381,-4197]]),
  olivesAt('Northwest ridge',[[-3860,-5906],[-3216,-5513],[-2860,-5850],[-3433,-6242]]),
  fields('Beyond the western hill',[[-1701,1509],[-1253,1094],[-831,1590],[-1120,2131],[-1734,1951]]),
  olivesAt('Southern road olive groves',[[-1090,2443],[-711,2311],[-381,2929],[-806,3190]]),
  fields('Kathisma fields',[[-2291,3581],[-1838,3631],[-1777,4222],[-2209,4491],[-2441,4039]]),
  olivesAt('Ramat Rahel slopes',[[-1574,3920],[-1132,3688],[-1314,4041],[-1305,4557],[-1596,4241]]),
  fields('Terraces by Umm Tuba',[[-393,5238],[172,4956],[716,5112],[732,5159],[207,5142],[143,5525],[-163,5687],[-469,5651]]),
  olivesAt('Southern orchards',[[261,5402],[693,5312],[784,5582],[417,5791],[247,5704]]),
  fields('Southern monastic plots',[[-1313,6050],[-890,5715],[-571,6122],[-733,6391],[-914,6705]]),
  olivesAt('Hills above the Bethlehem road',[[-2999,5249],[-2599,4916],[-2281,5168],[-2451,5508]]),
]

export const tracks:Trace[]=[
  path('North toward Nablus',5.1,roadNorth,[-55,-614],northMonasteries,[-60,-856],[5,-1077],[132,-1379],
    [134,-1805],[161,-2143],[337,-2589],[412,-3092],[362,-3674],[228,-4016],[390,-4728],
    [427,-5260],adasa,[173,-6142],[42,-6860],[-243,-7405],[-295,-7949]),
  path('Lane past Stephen',3.2,northMonasteries,[-152,-765],[-159,-890],[-60,-992],[5,-1077]),
  path('The northern farms',3.2,[390,-4728],ras,[1127,-4942],[1435,-5220],[1674,-5476],[1902,-6046]),
  path('Road toward Nabi Samwil',4.1,[-55,-614],[-366,-755],[-616,-926],[-903,-1375],[-1373,-1828],
    [-1548,-2348],[-2054,-2822],[-2454,-3572],[-2557,-4294],[-3087,-4803],[-3557,-5487],[-4354,-6174]),
  path('Road toward the coastal plain',5.6,western,[-331,27.4],[-411,14],[-545,-118],[-787,-368],[-992,-514],
    [-1471,-676],[-1667,-876],[-2094,-1057],[-2434,-1311],[-2766,-1529],[-3446,-1681],
    [-4074,-1737],[-4697,-1479],[-5320,-1534],[-6221,-1852],[-6903,-2159],[-7594,-2145]),
  path('Pool and western monastery',3,[-411,14],[-679,-7],[-973,-47],[-1143,117],
    [-1698,231],[-2178,543],[-2733,775],[-3452,711],[-4571,1107]),
  path('From Zion toward Bethlehem',4.9,[-217,716],[-387,783],[-528,994],[-649,1243],
    [-803,1485],[-917,1877],[-924,2181],[-1265,2751],[-1432,3185],[-1488,3664],
    [-1684,3984],[kathisma[0]-33,kathisma[1]],[-1808,4554],[-1917,5032],[-2243,5581],
    [-2250,5971],[-2598,6481],[-2782,6952],[-2885,7350]),
  path('Hill east of Kathisma',3.4,[-1684,3984],[-1341,4019],ram,[-805,4534],[-172,4928],tuba),
  path('To the southern villages',3.7,[164,714],[16,978],[-27,1329],[-341,1711],[-614,2183],
    [-659,2974],[-488,3621],[-72,4277],[280,4857],tuba,[57,5722],[-633,6302],[-1251,6665],[-2234,7107]),
  path('Kidron below the town',3.7,valleyFork,[661,-69],[648,70],[595,264],[535,543],[455,755],
    [461,986],[652,1302],[774,1918],[1133,2250],[1928,2566],[2266,3023],[2961,3380]),
  path('Valley path from Siloam',2.9,[337,736],[326,777],[356,802],[405,800],[433,778],[455,755]),
  path('Circuit of the western valley',3.1,[-411,14],[-372,249],[-356,453],[-387,783],
    [-208,822],[16,978],[226,887],[326,777]),
  path('Across the valley to Olivet',4.3,eastern,[604,-392],valleyFork,[781,-279],[956,-263],
    [1087,-186],[1157,-120],[1276,-116],[1288,-189],olivesApproach),
  path('Through the garden',2.8,[781,-279],[786,-239],[754,-158],[724,27],[648,70]),
  path('Tomb and ascent',2.7,[604,-392],[749,-388],mary,[893,-349],[1097,-332],olivesSaddle,olivesApproach,olivesDoor),
  path('The Bethany road',4.2,[1276,-116],[1274,12],[1530,176],[1809,258],[2051,462],
    [2290,598],[2529,738],[3031,784],[3539,554],[3812,82],[4270,-217],[5028,-339]),
  path('North around Scopus toward Jericho',4.5,[132,-1379],[693,-1458],[1069,-1658],[1391,-1937],
    [1709,-2094],scopus,[2262,-2117],[2553,-1976],[2981,-1597],[3554,-1097],[4125,-937],
    [4596,-654],[5028,-339],[5755,-467],[6557,-981],[7072,-1358],[7829,-1515]),
  path('Olivet ridge',3.1,olivesSaddle,[1239,-711],[1140,-1214],[1069,-1658]),
]
