import type {Point} from '../../types.ts'
import type {Period,Zone,Trace} from '../../period.ts'

// East and south in metres. Street junctions use shared coordinates throughout.
export const zones:Zone[]=[]
export const routes:Trace[]=[]
export const pads:NonNullable<Period['pads']>=[]
function area(name:string,use:Zone['use'],...points:Point[]){
  zones.push({name,use,points})
}
function block(name:string,use:Zone['use'],density:number,floors:number,yaw:number,...points:Point[]){
  zones.push({name,use,points,density,floors,yaw})
}
function terrace(name:string,altitude:number,...outline:Point[]){
  area(name,'square',...outline)
  pads.push({outline,altitude})
}
function street(name:string,width:number,...points:Point[]){
  routes.push({name,width,kind:'street',points})
}
function lane(name:string,...points:Point[]){
  routes.push({name,width:2.64,kind:'lane',points})
}
function path(name:string,...points:Point[]){
  routes.push({name,width:2.93,kind:'path',points})
}
function fragment(name:string,height:number,...points:Point[]){
  routes.push({name,width:2.1,kind:'wall',height,points})
}

const khalil:Point=[-323,40],amud:Point=[-62,-517],eastern:Point=[550,-431]
const zion:Point=[-156,445],south:Point=[259,246]
const head:Point=[-4,-114],crossing:Point=[2,16],fork:Point=[-27,-472]
const upper:Point=[89,-330],valley:Point=[191,-26],silwan:Point=[418,519]

// Occupied blocks taper toward the broken edges. Separate polygons indicate residual
// low stonework in the sparser areas. No claims about household counts are implied.
block('Lanes around the khanqah','dense',.91,2.04,.078,
  [-304,22],[-349,-131],[-357,-225],[-267,-311],[-198,-342],
  [-56,-381],[-33,-333],[-19,-223],[-9,-125],[-9,7],[-180,19])
block('West of the northern street','residential',.61,1.54,.19,
  [-347,-250],[-287,-370],[-126,-467],[-73,-469],[-49,-403],[-164,-367],[-263,-333])
block('Stone yards below the western ridge','ruin',.34,1.05,.32,
  [-390,-238],[-367,-257],[-366,-140],[-337,-47],[-354,-27],[-387,-92])
block('Old street to the valley','dense',.94,2.01,.114,
  [-21,-442],[48,-349],[105,-251],[137,-168],[181,-34],[16,8],[8,-163],[-7,-282])
block('Courts west of the Haram','residential',.79,1.75,.157,
  [107,-310],[253,-327],[274,-173],[299,-47],[201,-36],[161,-145])
block('Northern church and school quarter','residential',.58,1.47,.16,
  [-23,-495],[96,-565],[235,-599],[361,-601],[451,-554],[518,-491],
  [530,-441],[406,-394],[251,-364],[95,-341],[11,-439])
block('Old houses above the northern orchard','ruin',.29,1.03,.132,
  [153,-585],[262,-641],[402,-648],[464,-576],[451,-565],[360,-614],[240,-608])
block('Courts above the Armenian church','residential',.8,1.94,.08,
  [-238,47],[-124,38],[-12,27],[-5,133],[-39,234],[-119,346],[-221,325],[-275,245],[-263,137])
block('Open plots on the old palace grounds','ruin',.23,1.04,.035,
  [-304,153],[-273,154],[-286,241],[-239,326],[-256,372],[-299,334])
block('Courts along the southern rise','residential',.52,1.34,.12,
  [-209,338],[-111,360],[-31,252],[41,286],[-5,371],[-102,415],[-222,396])
block('Houses east of the long street','dense',.85,1.83,.129,
  [14,28],[183,-11],[201,52],[223,175],[236,234],[140,289],[54,280],[-20,229],[7,137])
block('Valley near the tanners','residential',.6,1.48,.137,
  [198,-13],[233,-19],[235,93],[279,157],[261,224],[246,229],[225,123])
block('Maghrebi quarter','residential',.72,1.62,.176,
  [244,-16],[303,-29],[326,124],[286,139],[248,89])

terrace('Raised sanctuary court',739,
  [256,-333],[567,-361],[591,-233],[594,-204],[623,96],[340,149])
terrace('Church and parvis',765.9,
  [-167,-195],[-68,-199],[-65,-123],[-160,-120])
terrace('Stones of the Muristan',765,
  [-157,-104],[-34,-110],[-27,6],[-148,12])
terrace('Covered lanes',760.6,[-21,-109],[14,-110],[19,9],[-15,11])
terrace('Western road crossing',772,[-342,17],[-304,15],[-301,61],[-341,65])
terrace('Old western court',773.2,[-320,67],[-244,61],[-244,146],[-320,153])
terrace('Ruins on Zion',771.2,[-236,562],[-148,551],[-140,618],[-231,623])
terrace('Hilltop abbey',872.2,[-4929,-6244],[-4751,-6291],[-4712,-6127],[-4888,-6080])
area('Palace cloister and court','square',[-178,-233],[-128,-240],[-122,-198],[-174,-194])
area('Market beside the western gateway','square',[-299,-12],[-251,-14],[-249,26],[-293,28])
area('Old palace terraces','open',[-277,131],[-229,132],[-232,221],[-284,216])
area('Ground above the western pool','garden',[-330,-68],[-284,-78],[-282,-51],[-322,-42])
area('Old terraces of the upper quarter','garden',[-335,-296],[-296,-315],[-276,-286],[-318,-261])
area('Northern cloister garden','garden',[-192,-341],[-147,-351],[-133,-319],[-168,-304])
area('Armenian courts','open',[-226,252],[-157,238],[-143,303],[-219,317])
area('Hillside vines near Zion','grove',[-286,315],[-221,336],[-237,405],[-292,373])
area('Terraces below the south road','garden',[-21,303],[51,285],[33,343],[-35,380])
area('Lower court at the valley crossing','square',[152,-68],[181,-73],[192,-31],[164,-25])
area('Old hollows beside St Anne','open',[412,-547],[517,-565],[543,-455],[459,-422],[425,-471])
area('Orchard near the north wall','grove',[252,-631],[336,-647],[345,-552],[287,-537])
area('Garden of the northern houses','garden',[107,-519],[157,-545],[187,-498],[129,-479])
area('Trees west of the school','grove',[319,-453],[407,-487],[414,-428],[350,-405])
area('Northern cemetery','cemetery',[-43,-724],[61,-772],[196,-723],[164,-648],[15,-621])
area('East cemetery','cemetery',[581,-407],[635,-411],[680,58],[641,86])
area('Burial ground at Mamilla','cemetery',[-1154,-126],[-969,-227],[-691,-112],[-780,25],[-1052,38])
area('Southwest cemetery','cemetery',[-316,469],[-207,466],[-221,555],[-317,542])
area('Akeldama','cemetery',[104,914],[226,891],[242,976],[169,1007],[88,967])
area('North field beyond St Stephen','field',[-257,-1045],[-168,-1089],[-59,-1022],[-63,-904],[-227,-899])
area('Western terraces','grove',[-861,-544],[-665,-591],[-515,-467],[-572,-330],[-843,-363])
area('Dry ground north of the reservoir','field',[-1472,-371],[-1250,-483],[-978,-378],[-1137,-218],[-1332,-202])
area('Hill north of the road','grove',[122,-974],[308,-1014],[392,-874],[259,-816],[130,-827])

// Low masonry and the small rural churches need extra bearing where the terrain
// cells are as wide as the buildings. These planes follow sampled local grades.
function bearing(x:number,z:number,rx:number,rz:number,altitude:number){
  pads.push({altitude,outline:[[x-rx,z-rz],[x+rx,z-rz],[x+rx,z+rz],[x-rx,z+rz]]})
}
bearing(-149,-217,22,18,769)
bearing(514,-487,37,37,738.9)
bearing(-62,-517,27,30,756.4)
bearing(-404,-184,18,25,790.6)
bearing(555,-569,23,36,747.9)
bearing(-221,426,34,26,775.5)
bearing(-116,-853,26,21,771.3)
bearing(818,-362,21,26,698.7)
bearing(1331,-211,28,28,805.4)
bearing(2409,591,42,37,664.2)
bearing(-2155,551,46,46,749)
bearing(-6436,991,51,52,647.5)

// Short landings break the drop from the northern ridge to the lower court.
bearing(229,-315,2,11,747.1)
bearing(238,-316,1,12,744.6)
bearing(248,-320,1,10,741.6)
bearing(249,-347,2,3,749.3)
bearing(266,-344,7,1,745.8)
bearing(397,-359,7,1,741.7)
bearing(276,-158,2,6,741.8)
bearing(-166,-92,3,22,767.5)
bearing(-179,-138,2,13,772)
bearing(-169,-131,1,6,768.7)
bearing(-182,-207,2,9,772.1)

// The water limits are estimates within the basin walls. The lower Siloam site is dry.
area('Pool of the Patriarch','water',[-215,-56],[-176,-61],[-167,10],[-206,15])
area('Basin beside the northern court','water',[438,-393],[529,-402],[531,-370],[441,-361])
area('Mamilla reservoir','water',[-1027,-141],[-935,-136.5],[-939,-74.5],[-1031,-84])
area('Upper Siloam pool','water',[336,679],[342,679],[342,695],[336,695])
area('Pool of Germanus','water',[-486,451],[-437,419],[-416,484],[-419,587],[-482,597],[-477,532])
pads.push({altitude:771.15,outline:[[-1038,-152],[-927,-146],[-928,-65],[-1041,-70]]},
  {altitude:732,outline:[[-501,444],[-427,404],[-405,483],[-407,604],[-496,609],[-489,533]]})

area('Southern spur','open',[308,213],[412,189],[393,431],[340,646],[292,581])
area('Plots above the Siloam outlet','garden',[344,339],[395,277],[377,465],[342,501])
area('Kidron gardens','garden',[424,428],[508,413],[487,688],[408,766],[396,699])
area('Terraces below the outlet','field',[280,801],[371,741],[403,817],[320,872])
area('Olive grove above the tomb','grove',[849,-430],[973,-478],[1071,-336],[920,-299])
area('Rocks over the valley','open',[728,-55],[769,-71],[803,61],[749,77])
area('Fields on the ridge','field',[886,85],[1056,33],[1194,206],[992,293])
area('Lower slope of the mount','grove',[952,-251],[1089,-304],[1175,-129],[965,-44])
area('Olive trees below the summit','grove',[1182,-531],[1331,-581],[1426,-472],[1277,-327])
area('Terraces toward Bethphage','grove',[1722,-147],[2012,-142],[2032,23],[1859,78],[1737,-41])
area('Hill terraces above Bethany','field',[2038,279],[2368,229],[2357,393],[2204,492],[2093,451])
area('Eastern gardens','grove',[2482,436],[2662,481],[2712,662],[2554,678])
area('Monastery orchard','grove',[-2369,342],[-2221,288],[-2052,354],[-2110,487],[-2251,483])
area('Fields south of the Cross','field',[-2364,614],[-1986,657],[-1962,774],[-2163,841],[-2297,808])
area('Vines above the southern valley','grove',[-429,1256],[-274,1160],[-211,1354],[-454,1523])
area('Pasture northeast of the city','field',[614,-1241],[882,-1140],[873,-969],[649,-991])

block('Silwan by the spring','village',.43,1.27,-.31,
  [637,336],[689,328],[663,469],[586,547],[564,508],[602,431])
block('Settlement on al-Tur','village',.39,1.27,.134,
  [1361,-264],[1444,-281],[1478,-203],[1407,-179],[1368,-201])
block('Dayr Abu Thawr','village',.34,1.12,.17,
  [-72,943],[-9,908],[23,972],[-28,1010],[-82,1001])
block('Houses around Bethany','village',.53,1.31,.159,
  [2335,528],[2424,513],[2482,558],[2493,631],[2406,667],[2316,617])
block('Ayn Karim','village',.47,1.36,-.127,
  [-6502,945],[-6394,908],[-6344,987],[-6373,1050],[-6467,1076],[-6528,1024])
block('Lifta','village',.38,1.21,-.16,
  [-3491,-2216],[-3412,-2203],[-3386,-2156],[-3449,-2097],[-3519,-2138])
block('Bayt Safafa','village',.34,1.16,.15,
  [-2824,3827],[-2747,3829],[-2719,3875],[-2775,3924],[-2838,3902])
block('Al-Maliha','village',.35,1.21,-.25,
  [-4674,2497],[-4621,2463],[-4565,2492],[-4578,2551],[-4656,2561])
block('Qalunya','village',.32,1.18,-.33,
  [-7142,-2035],[-7066,-2003],[-7054,-1954],[-7115,-1915],[-7169,-1976])
area('Plots of Lifta','grove',[-3737,-2236],[-3552,-2098],[-3527,-1961],[-3802,-2041])
area('Upper fields above Lifta','field',[-3635,-2429],[-3482,-2599],[-3253,-2377],[-3434,-2234])
area('Terraces beside Qalunya','grove',[-7404,-2003],[-7219,-1971],[-7158,-1788],[-7302,-1773])
area('Monastic land on the high ridge','field',[-4996,-6082],[-4777,-6061],[-4603,-5966],[-4968,-5827])
area('Orchards of Ayn Karim','grove',[-6738,876],[-6588,827],[-6542,1052],[-6712,1146])
area('Gardens below the spring village','garden',[-6488,1123],[-6262,1054],[-6203,1221],[-6391,1252])
area('Stepped fields above al-Maliha','field',[-4921,2222],[-4664,2177],[-4657,2393],[-4872,2427])
area('Trees below al-Maliha','grove',[-4734,2612],[-4534,2601],[-4472,2794],[-4817,2809])
area('Bayt Safafa barley ground','field',[-3004,3568],[-2719,3601],[-2716,3805],[-2981,3743])
area('Orchard south of the houses','grove',[-2855,3969],[-2687,3928],[-2547,4122],[-2825,4166])

// The east and south retaining lines carry the sanctuary. Elsewhere leave visible
// breaks, especially where the roads pass the damaged western and northern remains.
fragment('East court north of the old gate',2.28,[567,-361],[576,-292],[583,-232])
fragment('Terrace south of the gate',2.37,[586,-206],[603,-67],[623,96])
fragment('Lower edge of the terrace',1.48,[623,96],[519,115],[473,124])
fragment('Southwest edge of the terrace',1.38,[360,145],[340,149],[335,118])
fragment('Northeastern remnant',1.5,[539,-661],[546,-624],[551,-603])
fragment('East corner stump',.97,[509,-689],[522,-693],[527,-678])
fragment('North of the valley road',1.15,[70,-605],[114,-619],[131,-625])
fragment('Displaced northern lengths',.81,[245,-649],[265,-651])
fragment('Northwest fragment by the old gate',1.63,[-112,-470],[-158,-429])
fragment('Raised stretch near the western houses',3.13,[-201,-395],[-289,-336],[-325,-309])
fragment('Western higher courses',3.46,[-426,-268],[-412,-216])
fragment('Western lower courses',1.18,[-390,-148],[-378,-110])
fragment('Beside the coast road',1.46,[-344,1],[-337,17])
fragment('Outside the old court',.87,[-315,163],[-311,219])
fragment('Western brow of Zion',1.41,[-307,287],[-311,338])
fragment('Old southern corner',2.05,[-307,388],[-304,433],[-265,436])
fragment('Part of the southern wall',1.28,[-142,446],[-96,439],[-83,436])
fragment('Southern return above the slope',.95,[11,407],[42,395],[70,382])
fragment('Hilltop remnant beyond the ridge',.73,[-253,625],[-222,646],[-184,650])
fragment('East of the southern street',1.78,[160,325],[184,299],[204,286])
fragment('Above the valley outlet',1.04,[281,228],[315,182])
fragment('End of the eastern side',2.56,[558,-532],[561,-504],[561,-467],[565,-443])

// Between the western and eastern terraces. All three roofed passages meet the same
// transverse streets, with two open cross alleys between their vaults.
street('From the coast road to the old market',5.47,khalil,[-302,39],[-253,34],[-227,32],
  [-151,28],[-81,25],[-31,19],[-5.43,16],crossing,[9.43,16],[44,11],[103,3],[151,-9],
  valley,[246,-31],[281,-36],[307,-35])
street('Main street from the northern gate',4.75,amud,[-43,-493],fork,[-24,-394],
  [-16,-322],[-13,-263],[-8,-194],head)
street('From the valley to the southern road',4.07,fork,[16,-421],upper,[112,-269],
  [135,-205],[155,-143],[177,-83],valley,[212,27],[224,87],[246,169],south)
street('To the eastern road',4.44,upper,[142,-337],[216,-358],[297,-378],
  [372,-391],[425,-409],[490,-423],eastern)
street('Way to the parvis',3.37,[-151,28],[-155,-19],[-159,-66],[-163,-109],[-154,-117],[-114,-118])
street('Between the two courts',3.57,[-114,-118],[-76,-116],[-31,-115],[-11.43,-114],head,
  [3.43,-114],[59,-119],[104,-127],[155,-143])
street('Through the Armenian quarter',3.94,[-227,32],[-235,87],[-239,167],
  [-234,231],[-226,277],[-212,326],[-190,384],zion)
street('The southern spine',4.36,crossing,[4,72],[5,139],[-8,196],[-22,241],
  [-45,293],[-66,350],[-113,410],zion)

for(const [j,name] of ['West passage','Middle passage','East passage'].entries()){
  const dx=(j-1)*7.43
  const start=[-11.43,-4,3.43][j],end=[-5.43,2,9.43][j]
  street(name,2.84,[start,-114],[-1.88+dx,-69.5],[-.12+dx,-30.5],[end,16])
}
lane('North cross passage',[-1.88-7.43,-69.5],[-1.88,-69.5],[-1.88+7.43,-69.5],[39,-72],[108,-79],[177,-83])
lane('South cross passage',[-.12-7.43,-30.5],[-.12,-30.5],[-.12+7.43,-30.5],[37,-37],[96,-43],[151,-9])

lane('West of the reservoir',[-227,32],[-230,-23],[-233,-74],[-241,-139],[-246,-215],[-274,-297])
lane('Between the pool and bath',[-233,-74],[-198,-72],[-159,-66])
lane('Western orchard entrance',[-230,-23],[-269,-18],[-300,-37],[-314,-96],[-312,-157],[-246,-215])
lane('Grain court lane',[-302,39],[-299,13],[-270,19],[-253,34])
lane('Slope of the patriarchal quarter',[-241,-139],[-191,-149],[-154,-117])
lane('From the old court to the spring lane',[-246,-215],[-188,-208],[-170,-199],[-115,-197],[-61,-201],[-8,-194])
lane('Beside the eastern cloister',[-61,-201],[-58,-163],[-57,-131],[-31,-115])
lane('Houses above the khanqah',[-274,-297],[-231,-283],[-179,-267],[-99,-260],[-13,-263])
lane('North of the cloister',[-188,-208],[-179,-267],[-198,-335],[-154,-394])
lane('The western high lane',[-314,-96],[-350,-126],[-345,-231],[-293,-248],[-246,-215])
lane('From the western remains',[-382,-160],[-345,-231],[-274,-297],[-247,-347])
lane('Northern flank of the houses',[-247,-347],[-210,-357],[-154,-394],[-96,-436],[-24,-394])
lane('To the northern street',[-198,-335],[-91,-352],[-16,-322])
lane('Northern passage',[-24,-394],[36,-388],[71,-351],upper)
lane('Crossing the middle ridge',[-13,-263],[44,-274],[85,-274],[112,-269])
lane('Steps by the western shops',[-8,-194],[37,-195],[94,-196],[135,-205])
lane('Steps to the valley',[37,-195],[41,-154],[59,-119],[39,-72],[37,-37],[44,11])
lane('Broad court lane',[44,-274],[37,-195])
lane('The north to south descent',[85,-274],[94,-196],[104,-127],[108,-79],[96,-43],[103,3])
lane('Hospital east wall',[-31,-115],[-29,-68],[-26,-31],[-31,19])

lane('Head of the ridge',[-27,-472],[47,-508],[132,-558],[218,-558],[291,-570],[362,-568],[466,-533])
lane('Houses below the north ridge',[47,-508],[67,-451],[124,-420],[142,-337])
lane('Northern orchard street',[16,-421],[67,-451],[143,-477],[209,-493],[271,-514],[371,-533],[466,-533])
lane('North garden approach',[132,-558],[143,-477],[124,-420],[86,-392],[71,-351])
lane('Upper branch of the eastern road',[124,-420],[188,-419],[247,-430],[334,-463],[401,-493],[466,-533])
lane('Behind the northern school',[218,-558],[209,-493],[188,-419],[216,-358])
lane('Above the pool',[291,-570],[271,-514],[247,-430],[297,-378])
lane('The open edge',[362,-568],[371,-533],[334,-463],[356,-423],[372,-391])
lane('Old school forecourt',[425,-409],[452,-436],[470,-471],[466,-533])
lane('Old northern court road',[216,-358],[257,-345],[275,-338])
lane('Hitta approach',[425,-409],[433,-376],[431,-353])
lane('Upper pool approach',[372,-391],[397,-366],[396,-349])

lane('Road to the western court',[135,-205],[192,-215],[234,-229],[273,-236])
lane('Steps below the northern portico',[142,-337],[167,-306],[220,-312],[252,-321])
lane('Street below the north gate',[112,-269],[169,-275],[221,-286],[243,-295])
lane('Middle terrace passage',[155,-143],[207,-147],[253,-153],[284,-159])
lane('Old approach from the valley',[177,-83],[225,-105],[279,-119],[299,-122])
lane('Upper western terraces',[220,-312],[221,-286],[234,-229],[253,-153],[279,-119],[281,-36])
lane('The inner slope',[167,-306],[169,-275],[192,-215],[207,-147],[225,-105],[246,-31])

lane('From the grain market',[-151,28],[-142,87],[-135,153],[-127,222],[-117,283],[-118,342],[-113,410])
lane('The older palace street',[-235,87],[-192,89],[-142,87],[-62,78],[4,72])
lane('Lane across the western ridge',[-239,167],[-184,164],[-135,153],[-60,143],[5,139])
lane('Garden behind the palace',[-234,231],[-186,229],[-127,222],[-68,203],[-8,196])
lane('Lane above St James',[-192,89],[-184,164],[-186,229])
lane('Western terrace street',[-81,25],[-62,78],[-60,143],[-68,203],[-79,267],[-66,350])
lane('East of the Armenian courts',[-117,283],[-79,267],[-22,241])
lane('South of St James',[-212,326],[-175,319],[-118,342])
lane('The old foot of the wall',[-190,384],[-162,371],[-118,342])
lane('Houses by the southern slope',[-212,326],[-273,320],[-282,254],[-274,174])
lane('Plateau of the southern courts',[4,72],[67,67],[128,54],[183,36],[212,27])
lane('Descent to the tanners',[5,139],[65,129],[121,115],[168,109],[224,87])
lane('Eastern yards',[-8,196],[61,191],[141,184],[187,171],[246,169])
lane('At the southern gardens',[-22,241],[54,246],[130,248],[189,234],south)
lane('Houses below the market',[44,11],[67,67],[65,129],[61,191],[54,246],[61,312])
lane('Descent to the southern gardens',[103,3],[128,54],[121,115],[141,184],[130,248],[125,315])
lane('Tanners’ descent',[151,-9],[183,36],[168,109],[187,171],[189,234])
lane('Court of the Maghrebi houses',[246,-31],[248,14],[251,63],[287,71],[312,64])
lane('Lower terrace approach',[212,27],[248,14],[281,12],[306,-5],[301,-26])
lane('Branch to the southern slope',[224,87],[259,104],[290,118],[303,151],south)

// Roads beyond the former circuit. The branches indicate relationships between
// the old settlements. No surveyed alignment is assumed beyond the antique core.
path('Western road',khalil,[-366,42],[-502,4],[-732,-71],[-876,-246],
  [-1177,-433],[-1452,-664],[-1897,-828],[-2225,-1124],[-2506,-1356],[-2942,-1659],
  [-3459,-1855],[-3934,-1847],[-4505,-2088],[-4911,-1887],[-5724,-2124],[-6182,-1928],
  [-6636,-1907],[-7112,-1964],[-7491,-2115])
path('Path to Mamilla',[-502,4],[-697,57],[-858,8],[-966,-45],[-979,-71])
path('Lifta descent',[-2942,-1659],[-3256,-1887],[-3456,-2165],[-3643,-2167],[-3934,-1847])
path('Northern ridge to Nabi Samwil',[-3456,-2165],[-3796,-2534],[-3862,-2933],[-4287,-3431],
  [-4426,-4099],[-4666,-4741],[-4696,-5258],[-4883,-5687],[-4874,-6042],[-4868,-6090],[-4850,-6143])
path('Road beside the western monastery',[-502,4],[-608,201],[-893,272],[-1132,353],
  [-1557,306],[-1814,419],[-2084,527],[-2117,565],[-2129,583],[-2182,584],[-2187,570],
  [-2185,544],[-2223,565],[-2503,671],[-3029,808],
  [-3503,955],[-3942,892],[-4521,1080],[-4875,1134],[-5544,1307],[-5894,1196],
  [-6338,1041],[-6461,1018],[-6684,956],[-7061,769],[-7548,606])
path('To the church village',[-6461,1018],[-6470,985],[-6452,987])
path('Road across the upper western valleys',[-6182,-1928],[-6055,-1596],[-6298,-1044],[-6432,-663],
  [-6613,-248],[-6501,323],[-6338,1041])
path('Path from the monastery to al-Maliha',[-2503,671],[-2777,969],[-3407,1416],[-3932,1721],
  [-4348,2221],[-4619,2518],[-5012,2689],[-5412,2957],[-6142,3168])
path('Bayt Safafa approach',[-4619,2518],[-4271,2857],[-3922,3017],[-3489,3422],
  [-3125,3537],[-2777,3865],[-2373,4074],[-1797,4132])
path('Road to Bethlehem',[-366,42],[-410,135],[-449,288],[-508,397],[-527,494],[-491,621],
  [-372,717],[-340,912],[-457,1112],[-685,1337],[-1001,1639],[-1150,2033],[-1334,2783],
  [-1539,3306],[-1797,4132],[-1857,4824],[-1732,5268],[-1882,5902],[-2071,6643],[-2137,7414])
path('Lane below the western stump',[-366,42],[-409,-56],[-439,-174],[-448,-276],[-422,-331],[-247,-483],
  [-130,-613],[-86,-548],amud)
path('Path to the road north',[-130,-613],[-156,-751],[-164,-873],[-133,-1053],[-201,-1282],
  [-304,-1577],[-143,-1988],[-244,-2431],[-421,-2844],[-207,-3426],[-158,-4061],[-386,-4732],
  [-396,-5212],[-451,-5993],[-523,-6578],[-414,-7462])
path('East of the ruined church',[-130,-613],[-48,-762],[-72,-893],[-133,-1053])
path('Ridge above the old circuit',[-247,-483],[-517,-638],[-763,-688],[-1197,-876],[-1452,-664])
path('Northeast ridge',[-48,-762],[233,-751],[482,-852],[842,-1255],[1053,-1581],[1176,-1834],
  [1403,-2561],[1927,-3056],[2530,-3512],[2817,-3636],[3231,-4082],[4002,-4558],[4801,-5083])
path('From Zion toward the western valley',zion,[-174,485],[-239,521],[-286,594],[-372,717])
path('The Upper Room path',[-174,485],[-149,526],[-136,589],[-157,627],[-242,625],[-286,594])
path('To Dayr Abu Thawr',[-157,627],[-106,711],[-49,873],[-42,962],[-151,1100],[-457,1112])
path('Past Akeldama',[-49,873],[81,885],[192,864],[293,864],[360,967],[384,1188],[476,1634])
path('Siloam descent',south,[274,319],[308,440],[321,544],[359,646],[354,702],[331,771],[293,864])
path('Ridgeline east of Zion',[61,312],[125,315],[177,288],[232,272],south)
path('Down the Kidron',eastern,[612,-421],[673,-394],[723,-350],[718,-206],[707,-107],
  [719,-41],[722,43],[693,164],[645,289],[583,366],[516,439],silwan,[387,605],[354,702])
path('Track opposite the spring',silwan,[548,539],[609,478],[647,407],[645,289])
path('Road to the tomb in the valley',[723,-350],[770,-331],[813,-337],[876,-322])
path('Way up the Mount of Olives',[876,-322],[970,-385],[1085,-352],[1162,-271],
  [1267,-263],[1302,-224],[1304,-182],[1381,-175],[1433,-229])
path('The northern shoulder',[723,-350],[746,-542],[923,-789],[995,-1217],[1053,-1581])
path('Track west of the summit',[876,-322],[922,-227],[971,-175],[1052,-133],[1221,-148],[1304,-182])
path('Way to Bethany',[1381,-175],[1627,-83],[1763,73],[1923,176],[2014,355],
  [2221,499],[2318,568],[2378,619],[2448,614],[2551,568],[2897,437],[3192,248],
  [3531,134],[4141,212],[4826,77],[5318,-92],[6207,-356],[6991,-383],[7784,-582])
path('Older valley approach to Bethany',[707,-107],[837,-86],[1002,46],[1264,112],[1599,167],
  [1745,232],[2014,355])
path('Road beyond the eastern ridge',[1433,-229],[1538,-621],[1527,-1143],[1379,-1523],[1176,-1834])
path('Cultivation below the village',[2448,614],[2487,781],[2821,1134],[3281,1469],[3409,1731])
