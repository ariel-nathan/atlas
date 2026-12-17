import type {Point} from '../../types.ts'
import {ll} from '../../period.ts'
import type {Zone, Trace} from '../../period.ts'

// Tangent metres, east and south. Common junctions also control the infill edges.
const west:Point=[-327,43], north:Point=[-48,-514], east:Point=[561,-424]
const zion:Point=[-155,458], tanners:Point=[274,249], golden:Point=[593,-216]
const market:Point=[27,13], fork:Point=[-33,-445], valley:Point=[212,-22]
const shops:Point=[9,-108]
const platform:Point[]=[[234,-313],[567,-386],[638,87],[362,151]]
const parvis:Point[]=[[-158,-197],[-51,-187],[-57,-112],[-155,-117]]
const muristan:Point[]=[[-150,-104],[-14,-119],[1,6],[-137,23]]
const cardo:Point[]=[[-7,-101],[25,-105],[40,4],[8,8]]
const grain:Point[]=[[-337,15],[-248,11],[-246,81],[-261,122],[-321,122],[-335,69]]
const abbey:Point[]=[[-260,515],[-164,526],[-166,594],[-264,584]]

const fabric=(name:string,points:Point[],density:number,floors:number,yaw:number,
              use:Zone['use']='dense'):Zone=>({name,use,points,density,floors,yaw})
const clear=(name:string,use:Zone['use'],points:Point[]):Zone=>({name,use,points})

export const zones:Zone[]=[
  fabric('Patriarch’s quarter',[
    [-310,29],[-351,-87],[-426,-227],[-459,-301],[-173,-429],[-58,-484],
    [-38,-440],[-18,-314],[2,-172],[22,5],[-156,27],[-222,33]
  ],.95,2.2,.14),
  fabric('Shops east of the cardo',[
    [-29,-435],[44,-367],[78,-296],[128,-197],[168,-103],[203,-26],[32,6],
    [8,-173],[-12,-315]
  ],.96,2.4,.14),
  fabric('Northeastern lanes',[
    [-30,-498],[103,-546],[239,-593],[358,-632],[472,-686],[552,-433],
    [486,-420],[371,-393],[231,-347],[88,-323],[47,-376],[-26,-446]
  ],.83,1.7,.185,'residential'),
  fabric('Street of the Valley',[
    [94,-303],[224,-324],[293,-47],[217,-29],[176,-108],[137,-196]
  ],.94,2.1,.232),
  fabric('Armenian quarter and the western hill',[
    [-311,63],[-218,49],[22,21],[45,132],[91,337],[-56,412],[-149,443],
    [-245,400],[-280,355],[-299,221]
  ],.88,1.9,.145,'residential'),
  fabric('Mount Zion Street and the southern shops',[
    [34,21],[206,-13],[242,94],[266,230],[142,304],[99,332],[50,126]
  ],.91,2.1,.16),
  fabric('Tanners’ quarter',[
    [220,-15],[299,-34],[345,141],[282,227],[252,89]
  ],.86,1.65,.236,'residential'),

  clear('Church, parvis and cloister','square',parvis),
  clear('Hospital and the Amalfitan houses','square',muristan),
  clear('Older cardo shopfronts','square',cardo),
  clear('Grain market and the old tower','square',grain),
  clear('Western palace enclosure','open',[[-309,140],[-230,131],[-218,204],[-298,218]]),
  clear('Smaller market above David Street','square',[[-290,12],[-300,-21],[-251,-28],[-242,9]]),
  // For each western reservoir the water sits just inside the later masonry.
  clear('Pool of the Patriarch','water',[[-216,-55],[-176,-61],[-166,9],[-206,15]]),
  clear('Patriarchal garden','garden',[[-414,-224],[-376,-247],[-346,-199],[-386,-174]]),
  clear('Northern orchard','grove',[[-425,-298],[-354,-332],[-330,-297],[-408,-266]]),
  clear('Courts of St James','square',[[-231,250],[-166,257],[-171,318],[-236,310]]),
  clear('Vines below the Armenian houses','garden',[[-263,325],[-214,316],[-188,407],[-235,385]]),
  clear('Garden near Mount Zion Gate','garden',[[-131,367],[-69,343],[-38,385],[-117,419]]),
  clear('Livestock market','square',[[205,176],[255,161],[264,221],[227,237]]),
  clear('Lower market court','square',[[163,-77],[182,-82],[204,-32],[182,-30]]),
  clear('Sacred esplanade','square',platform),
  clear('Upper precinct cemetery','cemetery',[[498,-313],[562,-327],[580,-222],[521,-207]]),
  clear('Lower court orchard','garden',[[554,-97],[594,-102],[612,-3],[555,4]]),
  clear('Old Pool beside the northern court','water',[[398,-376],[517,-403],[521,-384],[402,-357]]),
  clear('St Anne and the Sheep Pool precinct','square',[[458,-536],[556,-553],[568,-452],[466,-438]]),
  clear('Hollows at Bethesda','open',[[439,-526],[475,-535],[481,-485],[451,-480]]),
  clear('Northern garden plots','garden',[[322,-556],[433,-592],[458,-549],[352,-517]]),
  clear('Eastern orchard terraces','grove',[[414,-632],[472,-660],[489,-604],[439,-586]]),
  clear('Open ground by the potteries','open',[[173,-565],[253,-594],[274,-548],[203,-519]]),

  clear('Mount Zion basilica and galleries','square',abbey),
  clear('Mount Zion burial ground','cemetery',[[-317,455],[-240,460],[-232,511],[-294,526]]),
  clear('Mount Zion terraces','grove',[[-169,518],[-71,472],[22,490],[-14,583],[-142,593]]),
  clear('Southern hill fields','field',[[-303,610],[-183,626],[-54,686],[-97,763],[-284,703]]),
  clear('Field of Aceldama','cemetery',[[111,914],[233,885],[250,968],[157,1001]]),
  clear('Mamilla burial ground','cemetery',[[-1125,-118],[-965,-235],[-680,-113],[-772,53],[-1042,26]]),
  clear('Mamilla reservoir','water',[[-1027.5,-141.5],[-934.5,-137],[-938.5,-74],[-1031.5,-83.5]]),
  // At the tunnel outlet. The larger depression southeast of it stays open.
  clear('Siloam water','water',[[336.5,679],[341.5,679],[341.5,695],[336.5,695]]),
  clear('Old slopes of the southern ridge','open',[[309,212],[406,180],[397,423],[341,652],[281,566]]),
  clear('Kidron gardens','garden',[[435,403],[526,471],[492,707],[412,799],[397,696]]),
  clear('Olives above the valley','grove',[[739,-234],[935,-242],[984,-64],[817,39],[708,-32]]),
  clear('Monastic garden at the tomb of Mary','garden',[[776,-419],[894,-440],[917,-328],[840,-305]]),
  clear('Abbey of Jehoshaphat','square',[[760,-381],[827,-387],[832,-318],[767,-308]]),
  clear('Olive terraces on the western slope','grove',[[962,-477],[1077,-541],[1162,-428],[1087,-271],[984,-301]]),
  clear('Mount of Olives summit','square',[[1295,-255],[1356,-249],[1352,-182],[1287,-184]]),
  clear('Lower ridge orchards','grove',[[1099,-57],[1208,-77],[1306,131],[1191,217],[1094,120]]),
  clear('Bethphage terraces','grove',[[1789,-152],[1975,-131],[2010,-36],[1877,1],[1782,-47]]),
  clear('Fields beyond the north wall','field',[[-291,-857],[-122,-961],[66,-866],[23,-658],[-119,-610]]),
  clear('Northern hillside plots','grove',[[117,-963],[338,-1075],[458,-883],[335,-767],[180,-743]]),
  clear('Western olive terraces','grove',[[-788,-491],[-630,-571],[-511,-473],[-509,-312],[-668,-256]]),
  clear('Grain ground beyond Mamilla','field',[[-1439,-397],[-1157,-446],[-1002,-375],[-1115,-203],[-1347,-191]]),
  clear('Plantings above the Monastery of the Cross','grove',[[-2364,354],[-2225,303],[-2073,379],[-2114,481],[-2240,499]]),
  clear('Southern monastery field','field',[[-2284,606],[-2011,602],[-1956,715],[-2141,797],[-2299,739]]),

  fabric('Bethany by the two churches',[
    [2310,541],[2399,505],[2496,534],[2511,624],[2448,691],[2338,674]
  ],.54,1.4,.23,'village'),
  clear('Bethany abbey','square',[[2364,563],[2433,547],[2449,619],[2377,637]]),
  clear('Bethany orchards','grove',[[2154,535],[2284,448],[2397,464],[2272,580],[2267,689],[2197,716]]),
  clear('Fields below Bethany','field',[[2473,707],[2610,588],[2789,693],[2665,821],[2506,822]]),
  fabric('Ain Karem spring village',[
    [-6554,920],[-6423,904],[-6344,950],[-6348,1063],[-6501,1073],[-6562,1013]
  ],.42,1.41,-.14,'village'),
  clear('Orchards at Ain Karem','grove',[[-6750,836],[-6602,852],[-6548,1075],[-6628,1150],[-6804,1044]]),
  clear('Ain Karem valley gardens','garden',[[-6485,1116],[-6315,1069],[-6189,1123],[-6320,1243],[-6501,1231]]),
  fabric('Lifta or Clepsta',[
    [-3371,-2098],[-3288,-2113],[-3202,-2066],[-3208,-1974],[-3302,-1950],[-3378,-1994]
  ],.32,1.25,.32,'village'),
  clear('Lifta fields','field',[[-3501,-2062],[-3430,-1958],[-3289,-1907],[-3341,-1802],[-3599,-1881]]),
  clear('Lifta stream orchards','grove',[[-3356,-2299],[-3196,-2273],[-3172,-2140],[-3328,-2131]]),
  fabric('Bayt Safafa farm cluster',[
    [-2475,3658],[-2373,3613],[-2354,3691],[-2399,3740],[-2462,3736]
  ],.25,1.1,-.25,'village'),
  clear('Southern farm terraces','field',[[-2613,3485],[-2408,3467],[-2276,3524],[-2370,3611],[-2571,3648]]),
  clear('Southern fruit trees','grove',[[-2514,3788],[-2286,3743],[-2244,3857],[-2411,3946],[-2557,3903]]),
  clear('Nabi Samwil monastic fields','field',[[-4956,-6112],[-4774,-6104],[-4722,-6001],[-4911,-5954],[-5049,-6076]])
]

// Keep the entire plinth of each larger compound on the grade of its centre.
function level(x:number,z:number,rx:number,rz:number,altitude:number) {
  const outline:Point[]=[[x-rx,z-rz],[x+rx,z-rz],[x+rx,z+rz],[x-rx,z+rz]]
  return {outline,altitude}
}
export const pads:{outline:Point[],altitude:number}[]=[
  {outline:platform,altitude:739},
  {outline:grain,altitude:771.5},
  {outline:abbey,altitude:772},
  {outline:parvis,altitude:765.9},
  {outline:muristan,altitude:764.8},
  {outline:cardo,altitude:763.4},
  level(514,-487,39,39,738.9),
  level(2409,591,54,50,664.2),
  level(-6436,991,51,52,647.5),
  level(-2155,551,46,46,749),
  level(796,-347,37,35,698.1),
  level(-265,175,39,38,774.8),
  level(-47,-514,23,24,756.5),
  {outline:[[-4908,-6238],[-4751,-6281],[-4714,-6139],[-4871,-6097]],altitude:872.2}
]

const street=(name:string,width:number,...points:Point[]):Trace=>({name,kind:'street',width,points})
const lane=(name:string,...points:Point[]):Trace=>({name,kind:'lane',width:2.8,points})
const path=(name:string,...points:Point[]):Trace=>({name,kind:'path',width:3.1,points})
const circuit=(name:string,...points:Point[]):Trace=>({name,kind:'wall',width:2.15,height:7.7,points})

export const routes:Trace[]=[
  // Six principal breaks for the public approaches in the inherited circuit.
  circuit('Northwest circuit',[-327,34],[-340,-12],[-365,-91],[-404,-158],[-442,-236],
    [-469,-266],[-480,-318],[-317,-391],[-171,-453],[-60,-511]),
  circuit('Northern circuit',[-34,-517],[84,-556],[173,-585],[280,-623],[397,-673],[480,-705],
    [518,-614],[567,-525],[565,-457],[560,-431]),
  circuit('Upper eastern circuit',[562,-418],platform[1],[579,-312],[592,-222]),
  circuit('Eastern court and southern return',[594,-210],platform[2],platform[3],[337,185],[305,220],[279,245]),
  circuit('Southern circuit',[269,252],[188,292],[138,323],[70,364],[26,393],[-82,440],[-149,457]),
  circuit('Western circuit',[-162,457],[-205,437],[-256,407],[-293,362],[-313,226],[-323,111],[-327,53]),

  street('David Street',5.9,west,[-301,45],[-270,46],[-230,44],[-166,37],[-149,35],[-99,29],[-33,20],market),
  street('Temple Street',5.1,market,[84,3],[150,-7],valley,[253,-44],[274,-64],[294,-89],[325,-95]),
  street('St Stephen’s Street',5.2,north,[-43,-479],fork,[-26,-395],[-14,-318],[-7,-253],[3,-175],shops),
  street('Western cardo',3.59,shops,[17,-49],market),
  street('Mount Zion Street',4.6,market,[37,77],[48,145],[64,230],[81,310],[71,349],
    [-22,387],[-101,420],zion),
  street('Street of the Valley',4.7,fork,[11,-410],[48,-372],[81,-311],[101,-262],
    [134,-199],[159,-142],[174,-104],valley,[225,28],[249,104],[265,174],tanners),
  street('Jehoshaphat Street',4.6,[81,-311],[154,-328],[238,-342],[349,-381],[420,-399],[504,-421],east),
  street('Road through the Armenian quarter',4.1,[-230,44],[-218,90],[-202,160],[-189,222],
    [-159,253],[-149,308],[-157,374],zion),
  street('Street west of the pool',4.4,[-230,44],[-235,-10],[-241,-59],[-246,-126],[-258,-213],
    [-272,-292],[-278,-343]),
  street('Goldsmiths’ street',3.72,shops,[-34,-115],[-67,-115],[-89,-116],[-113,-119]),
  // Patriarch Road follows the western face of the Hospital block.
  street('Parvis approach',3.57,[-149,35],[-151,11],[-157,-46],[-160,-72],[-160,-100],
    [-150,-119],[-113,-119]),

  lane('Upper market connection',[-301,45],[-318,38],[-319,14],[-281,3],[-285,-36],[-241,-59]),
  lane('Bath lane',[-241,-59],[-204,-65],[-160,-72]),
  lane('Patriarchal houses',[-246,-126],[-206,-139],[-169,-146],[-150,-119]),
  lane('Northern church lane',[-258,-213],[-189,-220],[-136,-211],[-72,-205],[-5,-219]),
  lane('Way around the cloister',[-72,-205],[-49,-182],[-44,-151],[-34,-115]),
  lane('West garden road',[-246,-126],[-310,-117],[-346,-126],[-368,-145]),
  lane('Monastic steps',[-258,-213],[-304,-204],[-347,-190],[-351,-142],[-346,-126]),
  lane('Northwest house lane',[-442,-236],[-392,-250],[-353,-266],[-272,-292],[-215,-300],[-141,-314],[-14,-318]),
  lane('Patriarchal cross street',[-317,-386],[-297,-356],[-278,-343],[-206,-355],[-127,-365],[-26,-395]),
  lane('Above the rotunda',[-215,-300],[-204,-251],[-189,-220]),
  lane('Upper north court',[-127,-365],[-141,-314],[-129,-269],[-136,-211]),
  lane('Small monastery lane',[-297,-356],[-348,-350],[-377,-319]),
  lane('Upper shops lane',[-14,-318],[36,-326],[81,-311]),
  lane('Across the northern market',[-7,-253],[53,-269],[101,-262]),
  lane('Roofed lane to the valley',[3,-175],[47,-182],[92,-191],[134,-199]),
  lane('Lower northern crossroads',shops,[60,-117],[110,-127],[159,-142]),
  lane('Street of the furriers',[17,-48],[42,-51],[69,-64],[122,-75],[174,-104]),
  lane('Parallel to the valley',[36,-326],[53,-269],[66,-238],[92,-191],[110,-127],[122,-75],[150,-7]),
  lane('Inner market link',[47,-182],[60,-117],[69,-64],[84,3]),

  lane('North road to the potteries',fork,[42,-479],[124,-518],[204,-549],[291,-578],[358,-598]),
  lane('Northern high lane',[11,-410],[73,-434],[139,-452],[215,-478],[310,-515],[368,-530]),
  lane('Upper orchard lane',[48,-372],[104,-389],[171,-410],[249,-447],[331,-470],[399,-487],[456,-508]),
  lane('Eastern garden path',[349,-381],[333,-424],[331,-470],[310,-515],[291,-578],[275,-607]),
  lane('Upper northern connection',[154,-328],[139,-365],[104,-389],[73,-434],[42,-479],[22,-520]),
  lane('Northeast pottery lane',[238,-342],[213,-390],[171,-410],[139,-452],[124,-518]),
  lane('Syrian quarter shops',[213,-390],[249,-447],[215,-478],[204,-549]),
  lane('Approach to St Anne',[420,-399],[442,-435],[456,-458],[479,-472],[491,-477]),
  lane('East cloister path',[456,-458],[439,-524],[401,-549]),
  lane('To the old pool',[238,-342],[268,-361],[333,-424]),
  lane('Lower esplanade road',[154,-328],[171,-284],[200,-230],[224,-158],[253,-44]),
  lane('Temple slope lanes',[101,-262],[171,-284],[229,-298]),
  lane('Shrine approach',[134,-199],[200,-230],[248,-247]),
  lane('Upper court approach',[159,-142],[224,-158],[272,-173]),
  lane('Along the base of the court',[229,-298],[248,-247],[272,-173],[294,-89],[301,-30],[317,46],[333,113]),
  lane('Southeast market',valley,[258,-3],[301,-30]),
  lane('Tanners’ lane',[249,104],[291,82],[317,46]),
  lane('Lower court approach',[265,174],[303,144],[333,113]),
  lane('Stepped hillside lane',[258,-3],[278,43],[291,82],[303,144]),

  lane('Palace approach',[-218,90],[-241,102],[-253,126],[-265,144]),
  lane('Western hill lane',[-202,160],[-153,149],[-93,135],[-21,114],[40,102]),
  lane('Armenian forecourt',[-189,222],[-228,227],[-244,270],[-225,280]),
  lane('St James lane',[-149,308],[-186,323],[-240,337],[-267,298],[-244,270]),
  lane('Southwestern houses',[-202,160],[-207,197],[-244,209],[-276,234],[-267,298]),
  lane('Street of the exchange',[37,77],[-24,86],[-99,89],[-155,102],[-218,90]),
  lane('Western church houses',[-166,37],[-155,102],[-153,149],[-124,191],[-107,244],[-89,320],[-71,398]),
  lane('Lower Mount Zion lane',[-189,222],[-124,191],[-50,177],[48,145]),
  lane('Southern church yards',[-159,253],[-107,244],[-42,233],[64,230]),
  lane('Steps to Mount Zion',[-149,308],[-89,320],[-1,300],[81,310]),
  lane('Lower gardens lane',[-99,29],[-99,89],[-93,135],[-50,177],[-42,233],[-1,300],[-22,387]),
  lane('Stoneworkers’ row',[37,77],[112,67],[169,56],[225,28]),
  lane('Lower hill connection',[48,145],[115,125],[174,116],[249,104]),
  lane('Clothiers’ yards',[64,230],[131,213],[190,192],[265,174]),
  lane('Southern workshops',[81,310],[163,276],[215,254],[260,243]),
  lane('Hillside steps',[84,3],[112,67],[115,125],[131,213],[163,276]),
  lane('Lower hillside steps',[150,-7],[169,56],[174,116],[190,192],[215,254]),

  path('Road to the coast',west,[-376,38],[-527,7],[-715,-88],[-803,-209],[-1157,-423],
    [-1477,-612],[-1866,-808],[-2210,-1075],[-2627,-1310],[-3020,-1620],[-3438,-1751],
    [-3935,-1711],[-4559,-1691],[-5224,-1845],[-6126,-2009],[-7041,-2218],[-7607,-2320]),
  path('Mamilla path',[-527,7],[-716,45],[-861,28],[-977,-39],[-979,-71]),
  path('Hinnom and the Bethlehem road',west,[-424,104],[-499,225],[-528,408],[-604,584],
    [-660,771],[-716,972],[-818,1292],[-928,1588],[-1046,1838],[-1063,2206],[-1023,2554],
    [-1036,2887],[-1194,3362],[-1323,3781],[-1340,4381],[-1299,4936],[-1208,5456],
    [-1220,6047],[-1235,6732],[-1351,7225],[-1344,7779]),
  path('Road to the western monastery',[-499,225],[-709,285],[-1009,344],[-1349,293],[-1618,385],
    [-1884,510],[-2104,565],[-2118,581],[-2140,585],[-2187,584],[-2191,551],[-2545,474],[-2994,505],[-3423,563],[-3760,670],
    [-4252,783],[-4698,927],[-5312,936],[-5815,1005],[-6204,1042],[-6376,1023],[-6461,1018]),
  path('Western valley path',[-6461,1018],[-6646,1029],[-6923,1195],[-7421,1183],[-7803,1026]),
  path('Lifta road',[-3020,-1620],[-3089,-1855],[-3197,-1977],[-3302,-2026],[-3394,-2146],[-3527,-2399]),
  path('Bayt Safafa farm road',[-1194,3362],[-1667,3477],[-2120,3558],[-2414,3663],[-2881,3854]),
  path('Northern road',north,[-78,-662],[-51,-846],[-49,-1121],[39,-1474],[176,-1763],
    [185,-2084],[165,-2472],[149,-2904],[26,-3475],[-71,-3895],[-79,-4289],[-102,-5017],
    [-186,-5744],[-195,-6454],[-357,-7346],[-376,-7880]),
  path('Northwestern ridge road',[-51,-846],[-383,-1159],[-806,-1558],[-1258,-2004],
    [-1650,-2435],[-2047,-2936],[-2376,-3357],[-2796,-3825],[-3175,-4340],[-3588,-4930],
    [-4061,-5564],[-4447,-5998],[-4618,-6070],[-4724,-6116],[-4785,-6162]),
  path('Mount Zion approach',zion,[-190,485],[-249,510],[-260,552],[-301,581],[-433,615],[-604,584]),
  path('Siloam path',tanners,[276,327],[293,447],[332,574],[359,648],[351,717],[336,776],[295,844],[225,908]),
  path('Hinnom valley road',[-528,408],[-480,601],[-316,732],[-46,872],[111,950],[225,908],[433,924]),
  path('Way to Jehoshaphat',east,[630,-409],[713,-364],[748,-322],[791,-315]),
  path('Path from the Golden Gate',golden,[598,-228],[609,-250],[638,-245],[664,-235],[712,-263],[748,-322]),
  path('Mount of Olives ascent',[791,-315],[845,-286],[942,-318],[1043,-271],[1116,-213],
    [1213,-175],[1295,-218],[1305,-188],[1322,-178],[1358,-201],[1540,-128],[1719,-67],ll(35.25093,31.77725),
    [2035,79],[2167,220],[2232,391],[2310,526],[2362,591],[2377,631],[2402,641],[2442,641]),
  path('Kidron valley road',[713,-364],[712,-263],[718,-206],[707,-107],[719,-41],[722,43],[693,164],[669,225],[645,289],[583,366],[508,585],[471,753],
    [433,924],[501,1217],[704,1644],[957,2104],[1237,2671]),
  path('Lower Bethany road',[669,225],[763,218],[995,248],[1350,304],[1648,391],[1975,526],[2362,591]),
  path('Road toward Jericho',[2442,641],[2626,604],[2921,440],[3178,355],[3443,304],[3757,193],
    [4177,-49],[4579,-273],[5065,-592],[5612,-898],[6034,-1305],[6456,-1560],[6998,-1751],[7638,-2094])
]
