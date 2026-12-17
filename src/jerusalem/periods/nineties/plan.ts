import type {Period,Trace,Zone} from '../../period.ts'
import type {Point} from '../../types.ts'
import {onPlaza as p} from './plaza.ts'

export function land(name:string,use:Zone['use'],points:Point[],density?:number,floors?:number,yaw?:number):Zone{
  return {name,use,points,density,floors,yaw}
}
export function trace(name:string,kind:Trace['kind'],width:number,points:Point[],height?:number):Trace{
  return {name,kind,width,points,height}
}

const plateau:Point[]=[[260,-307],[267,-333],[565,-365],[614,93],[352,133],p(23.7,90),p(23.7,-54),[296,-146]]
const parvis:Point[]=[[-160,-195],[-86,-197],[-83,-143],[-113,-116],[-164,-121]]
const gateway:Point[]=[[-352,27],[-310,2],[-250,6],[-236,38],[-285,52],[-331,68]]
const court:Point[]=[[-312,62],[-239,47],[-226,113],[-253,167],[-323,165]]
const arch:Point[]=[[10,162],[65,155],[76,202],[14,211]]
const cardo:Point[]=[[-30,185],[4,184],[9,254],[-27,257]]
// The fan in front of Damascus Gate descends from the surrounding street.
// A matching arc keeps the uppermost tread close to the outer ground.
const outerFan:Point[]=[]
for(const radius of [26.5,35.5]){
  const a=.7243-Math.PI,c=Math.cos(a),s=Math.sin(a)
  for(let k=-5;k<=5;k++){
    const t=(radius<30?k:-k)*.249,x=radius*Math.sin(t),z=8+radius*Math.cos(t)
    outerFan.push([-56.08+x*c+z*s,-512.22+z*c-x*s])
  }
}
export const pads:NonNullable<Period['pads']>=[
  {outline:plateau,altitude:739},
  {outline:[p(-21.6,-49),p(21,-49),p(21,54),p(-21.6,54)],altitude:729},
  {outline:[p(-77,-43),p(-23.4,-43),p(-23.4,52),p(-77,52)],altitude:731},
  {outline:[[300,98],[331,93],[337,139],[308,146]],altitude:724},
  {outline:[[334,141],[433,121],[448,199],[344,216]],altitude:719},
  {outline:[[216,169],[249,161],[262,222],[224,229]],altitude:741},
  {outline:[[-1027,-146],[-933,-139],[-938,-72],[-1032,-79]],altitude:771},
  {outline:[[-3869,5158],[-3774,5198],[-3815,5283],[-3903,5244]],altitude:829},
  {outline:arch,altitude:767.5},
  {outline:outerFan,altitude:759.4},
  {outline:cardo,altitude:763.5},
  {outline:parvis,altitude:768},
  {outline:gateway,altitude:771},
  {outline:court,altitude:772},
  {outline:[[-228,251],[-163,249],[-162,292],[-224,295]],altitude:779},
  {outline:[[-916,237],[-865,234],[-861,363],[-911,364]],altitude:782},
  {outline:[[-836,239],[-768,239],[-766,351],[-835,352]],altitude:781},
  {outline:[[-1527,887],[-1507,864],[-1487,866],[-1488,887],[-1354,886],[-1356,934],[-1397,956],[-1531,926]],altitude:780.4},
  {outline:[[-1472,841],[-1425,838],[-1411,865],[-1474,858]],altitude:782.23},
  {outline:[[-2556,506],[-2494,506],[-2492,601],[-2558,596]],altitude:784.15},
  {outline:[[-2686,367],[-2625,367],[-2625,422],[-2686,422]],altitude:779.3},
  {outline:[[-650,1017],[-586,1018],[-580,1147],[-641,1150]],altitude:754},
  {outline:[[-440,-9],[-395,-12],[-375,31],[-424,51]],altitude:769},
  {outline:[[-675,35],[-548,64],[-563,170],[-689,140]],altitude:765}
]

export const core:Zone[]=[
  land('Christian Quarter','dense',[[-480,-158],[-441,-212],[-464,-242],[-340,-317],[-308,-287],
    [-80,-475],[-37,-418],[-14,19],[-273,31],[-364,-15]],.96,2,-.06),
  land('Between Khan al-Zayt and al-Wad','dense',[[-48,-492],[-20,-513],[101,-369],[121,-289],
    [189,-218],[209,-88],[224,-31],[60,11],[-5,20],[-30,-420]],.98,2,.05),
  land('Northern courtyards and Bab Hutta','dense',[[-21,-529],[28,-580],[92,-589],[233,-631],[521,-723],
    [553,-435],[556,-381],[255,-343],[240,-280],[198,-216],[133,-295],[111,-369]],.91,2,.2),
  land('East bank of al-Wad','dense',[[202,-212],[246,-267],[277,-159],[299,-60],[228,-38]],.95,3,.19),
  land('Armenian Quarter','dense',[[-224,55],[-38,40],[-35,261],[-49,403],[-125,434],
    [-289,432],[-286,174],[-229,150]],.79,2,-.05),
  land('Rebuilt courtyard houses','dense',[[-29,35],[41,29],[197,1],[215,45],[209,143],
    [163,167],[120,142],[87,148],[76,203],[34,222],[4,225],[-27,187]],.89,2,.13),
  land('Tiferet Yisrael site','ruin',[[101,156],[128,153],[152,167],[145,196],[108,201]],.49,1,.14),
  land('Rows above Batei Mahse','residential',[[-26,215],[10,231],[74,214],[161,201],[189,173],
    [218,162],[224,225],[146,298],[116,363],[1,399],[-38,374]],.78,2,.09),
  land('Mughrabi ascent and Western Wall plaza','square',[p(-90,-49),p(22,-49),p(22,93),p(-54,97),p(-86,45)]),
  land('Southern excavations','open',[[281,110],[337,132],[453,117],[441,213],[307,232],[254,205]]),
  land('Haram al-Sharif · Temple Mount','square',plateau),
  land('Northern olive trees','grove',[[292,-318],[456,-337],[507,-305],[454,-269],[326,-263]]),
  land('East court trees','grove',[[516,-273],[553,-290],[581,-111],[547,-32],[525,-81]]),
  land('South court trees','grove',[[491,8],[575,-4],[593,81],[512,91]]),
  land('West of the prayer hall','grove',[[356,6],[389,17],[395,59],[359,65]]),
  land('Saint Anne and Bethesda','garden',[[446,-523],[524,-519],[540,-440],[485,-431],[446,-461]]),
  land('Filled Birkat Isra’il','open',[[454,-406],[548,-412],[559,-370],[457,-360]]),
  land('Gardens by the northeast tower','garden',[[332,-656],[514,-711],[515,-628],[427,-645],[376,-615]]),
  land('Limestone courtyards near Herod’s Gate','garden',[[149,-590],[245,-613],[207,-536],[173,-520]]),
  land('North wall gardens','grove',[[-309,-282],[-149,-416],[-169,-333],[-259,-259]]),
  land('Patriarchate gardens','garden',[[-284,-246],[-209,-272],[-216,-208],[-278,-200]]),
  land('Holy Sepulchre and forecourt','square',parvis),
  land('Hezekiah’s Pool · dry bed','open',[[-214,-58],[-173,-61],[-168,12],[-209,15]]),
  land('Muristan fountain square','square',[[-124,-69],[-86,-71],[-85,-42],[-120,-40]]),
  land('Omar ibn al-Khattab Square','square',gateway),
  land('Citadel court','open',court),
  land('Patriarchate garden','garden',[[-203,192],[-146,175],[-145,244],[-198,247]]),
  land('Armenian Garden','open',[[-285,311],[-231,289],[-213,415],[-282,427]]),
  land('Saint James forecourt','square',[[-230,255],[-190,256],[-192,288],[-228,286]]),
  land('Hurva Square','square',[[13,163],[90,147],[99,209],[54,218],[23,215]]),
  land('Cardo pavement','open',cardo),
  land('Rothschild House square','square',[[34,264],[99,253],[101,285],[40,294]]),
  land('Archaeology on the quarter edge','open',[[139,51],[187,45],[195,73],[147,91]]),
  land('South wall terraces','grove',[[-21,400],[108,345],[120,389],[-43,428]]),
  land('West exterior gardens','garden',[[-529,-165],[-481,-212],[-501,-154],[-365,9],[-415,1]]),
  land('Foot of the Citadel','garden',[[-383,90],[-332,75],[-326,306],[-370,288],[-407,154]]),
  land('Damascus Gate forecourt','square',[[-114,-560],[-45,-593],[-29,-535],[-86,-501]]),
  land('Northern wall belt','grove',[[-425,-332],[-205,-500],[-148,-537],[-240,-432],[-399,-316]]),
  land('Across from the archaeology museum','garden',[[89,-652],[480,-793],[511,-758],[87,-611]]),
  land('Bab al-Rahma cemetery','cemetery',[[573,-387],[594,-384],[656,74],[624,86]]),
  land('Southern wall belt','grove',[[-87,473],[116,421],[178,346],[239,288],[225,361],[127,450],[10,491]])
]

export const lanes:Trace[]=[
  trace('Jaffa Gate to New Gate','wall',2.68,[[-328,36],[-495,-158],[-453,-213],[-477,-247],[-454,-256]],10.3),
  trace('Northwest curtain','wall',2.56,[[-441,-267],[-338,-332],[-311,-303],[-155,-429],[-73,-496]],10.2),
  trace('Damascus to Herod’s Gate','wall',2.73,[[-41,-528],[17,-600],[101,-606],[237,-654]],10.42),
  trace('Burj al-Laqlaq','wall',2.67,[[249,-657],[365,-692],[535,-744],[557,-440]],10.1),
  trace('Lions’ Gate to the eastern court','wall',2.81,[[560,-421],[567,-365],[585,-196],[614,95]],8.5),
  trace('Southeastern corner','wall',2.88,[[614,95],[447,123]],7.8),
  trace('South wall above the excavations','wall',2.76,[[447,123],[447,211],[314,232]],8.45),
  trace('Dung Gate to Zion Gate','wall',2.64,[[295,236],[242,244],[211,289],[134,343],[132,392],[49,410],[-119,457]],10.15),
  trace('Southwest curtain','wall',2.61,[[-132,456],[-303,449],[-309,290],[-294,166],[-302,154]],10.5),
  trace('David Street','lane',4.37,[[-314,49],[-281,42],[-237,39],[-170,38],[-93,34],[-9,26]]),
  trace('Street of the Chain','lane',3.89,[[-9,26],[23,23],[95,9],[188,-9],[241,-25],[305,-40]]),
  trace('Khan al-Zayt','lane',4.1,[[-56,-514],[-26,-426],[-21,-269],[-17,-140],[-16,-81],[-9,26]]),
  trace('Al-Wad','lane',4.8,[[-26,-426],[9,-380],[74,-334],[127,-287],[194,-219],[217,-78],[241,-25]]),
  trace('Via Dolorosa','lane',3.63,[[-166,-181],[-172,-220],[-115,-251],[-21,-269],[127,-287],
    [141,-339],[236,-357],[335,-390],[432,-407],[564,-430]]),
  trace('Christian Quarter Road','lane',3.53,[[-151,37],[-158,-33],[-164,-122],[-166,-181],[-190,-186]]),
  trace('Latin Patriarchate Road','lane',3.31,[[-309,14],[-366,-56],[-386,-123],[-386,-191],[-343,-221]]),
  trace('Casa Nova','lane',3.14,[[-371,-116],[-268,-145],[-211,-167],[-166,-181]]),
  trace('New Gate approach','lane',5.3,[[-448,-261],[-419,-214],[-386,-191],[-332,-153]]),
  trace('Greek Patriarchate','lane',3.04,[[-343,-221],[-292,-201],[-223,-207],[-211,-167],[-196,-107],[-164,-122]]),
  trace('Saint Francis','lane',2.92,[[-428,-126],[-386,-123],[-276,-69],[-211,-77],[-159,-80]]),
  trace('West of the dry pool','lane',2.92,[[-268,-145],[-249,-39],[-233,17]]),
  trace('Ethiopian court passage','path',2.29,[[-173,-197],[-143,-213],[-77,-205],[-21,-212]]),
  trace('North convent road','lane',3.38,[[-386,-191],[-263,-266],[-169,-295],[-116,-314],[-21,-339]]),
  trace('Habash','lane',3.12,[[-169,-295],[-172,-220]]),
  trace('Muristan Street','lane',3.4,[[-148,-85],[-112,-76],[-104,-45],[-102,34]]),
  trace('Redemption church lane','lane',3.31,[[-107,-118],[-78,-124],[-18,-129]]),
  trace('Across the Muristan','lane',3.3,[[-155,-27],[-105,-39],[-57,-47],[-12,-55]]),
  trace('Covered parallel streets','lane',2.73,[[-28,28],[-37,-64],[-20,-84],[-19,-118],[-33,-152]]),
  trace('Eastern parallel street','lane',2.74,[[11,24],[4,-49],[2,-115],[-17,-140]]),
  trace('Damascus Gate inner fork','lane',3.16,[[-53,-484],[-72,-458],[-109,-422],[-169,-369]]),
  trace('Approach to Herod’s Gate','lane',3.6,[[243,-658],[262,-597],[263,-532],[298,-479],[327,-387]]),
  trace('Bab Hutta','lane',3.48,[[367,-689],[379,-622],[392,-536],[398,-464],[420,-405],[429,-357]]),
  trace('Northeastern gardens lane','lane',3.25,[[379,-622],[457,-622],[517,-552],[535,-453],[557,-429]]),
  trace('Saadiya quarter','lane',3.4,[[14,-586],[76,-516],[107,-450],[120,-384],[141,-339]]),
  trace('North wall lane','lane',3.15,[[14,-586],[83,-548],[128,-570],[187,-584],[262,-597],[379,-622]]),
  trace('Along the former moat','lane',3.16,[[-40,-475],[76,-516],[165,-526],[263,-532],[392,-536],[517,-552]]),
  trace('El-Mawlawi','lane',3.21,[[130,-568],[173,-474],[181,-411],[198,-352]]),
  trace('Sisters of Zion passage','lane',3.02,[[110,-430],[181,-411],[247,-429],[304,-414],[335,-390]]),
  trace('Antonia ascent','lane',3.05,[[167,-255],[198,-278],[209,-333],[240,-357]]),
  trace('Old hospice approach','lane',3.15,[[-24,-307],[16,-283],[67,-291],[74,-334]]),
  trace('Khan al-Sultan','lane',3.13,[[24,20],[35,-58],[57,-132],[95,-164],[195,-209]]),
  trace('Toward Bab al-Nazir','lane',3.72,[[-19,-202],[56,-211],[91,-178],[140,-190],[195,-209],[285,-222]]),
  trace('Aqabat al-Takiyya','lane',3.05,[[-19,-235],[58,-235],[129,-254],[162,-249]]),
  trace('Cotton arcade','lane',4.1,[[215,-99],[302,-116]]),
  trace('Hammam Road','lane',3.1,[[193,-219],[235,-173],[252,-107],[264,-72],[236,-34]]),
  trace('Iron Gate street','lane',3.31,[[135,-129],[206,-146],[293,-164]]),
  trace('Eastern quarter cross lane','lane',3.24,[[5,-103],[57,-132],[111,-124],[135,-129],[158,-33],[188,-9]]),
  trace('Below the court','lane',3.29,[[2,-66],[35,-58],[82,-76],[153,-66],[216,-84]]),
  trace('Armenian Patriarchate Road','street',5.54,[[-237,39],[-224,121],[-229,182],[-227,274],[-210,328],[-160,373],[-127,416],[-125,459]]),
  trace('Patriarchate lane','lane',3.14,[[-190,42],[-192,121],[-180,178],[-180,234],[-227,249]]),
  trace('Saint Mark’s Road','lane',3.23,[[-224,121],[-192,121],[-136,124],[-103,113],[-68,106],[-13,92],[22,92]]),
  trace('Syriac convent','lane',2.89,[[-107,34],[-103,113],[-96,157],[-88,212],[-72,288]]),
  trace('Saint James lane','lane',3.06,[[-229,182],[-180,178],[-96,157],[-16,154]]),
  trace('Armenian convent courts','lane',3.22,[[-210,328],[-131,314],[-72,288],[-30,277],[30,268]]),
  trace('South rampart passage','lane',3.5,[[-161,373],[-95,361],[-72,288]]),
  trace('Jewish Quarter Road','lane',4.27,[[-9,26],[-13,92],[-16,154],[-31,193],[-30,277],[-53,359],[-105,404],[-127,416]]),
  trace('Habad Road','lane',3.51,[[-45,32],[-46,87],[-55,152],[-47,231],[-30,277]]),
  trace('Courtyards north of the arch','lane',3.26,[[22,24],[22,92],[34,119],[49,155],[68,168],[83,199]]),
  trace('Ruin passage','lane',3.03,[[-16,154],[49,155],[110,145],[170,132],[208,109]]),
  trace('Street of the Karaites','lane',3.45,[[80,12],[88,79],[110,145]]),
  trace('Broad Wall lane','lane',3.05,[[22,92],[88,79],[133,65],[154,27],[151,-3]]),
  trace('Steps toward the plaza','path',3.67,[[83,199],[112,209],[169,183],[200,157],[218,115],[258,92]]),
  trace('Toward Batei Mahse','lane',3.35,[[-30,277],[30,268],[83,244],[112,209]]),
  trace('Quarter approach','street',6.1,[[-105,404],[-43,388],[20,365],[115,321],[161,265],[200,241],[208,205]]),
  trace('Plaza approach from the south','street',6.89,[[305,236],[295,205],[289,138],[278,100]]),
  trace('Perimeter road inside the walls','street',6.71,[[200,241],[237,231],[267,222],[296,220]]),
  trace('Stone walk on the east court','path',3.62,[[552,-338],[550,-244],[526,-51],[496,28],[461,42]]),
  trace('West court walk','path',3.37,[[295,-318],[303,-253],[321,-144],[335,-93],[347,-19],[366,88]]),
  trace('From the north court','path',3.32,[[437,-345],[416,-307],[414,-252],[400,-225]])
]
