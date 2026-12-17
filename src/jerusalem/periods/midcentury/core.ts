import {fork,gatePoint,innerLane,wad} from './valley.ts'
import type {Period, Trace, Zone} from '../../period.ts'
import type {Point} from '../../types.ts'

// Tangent metres read from the registered Survey of Palestine Old City plan.
// The wall and court edge are independent of later street and plaza layouts.
const court:Point[]=[[262,-309],[267,-334],[564,-363],[614,94],[342,142],[328,59],[310,-53]]
export function wallPoint(x:number,z:number):Point{
  const c=Math.cos(.153), s=Math.sin(.153)
  return [324+c*x+s*z,20-s*x+c*z]
}
const lane:Point[]=[wallPoint(-105,-36),wallPoint(.02,-36),wallPoint(.02,86),wallPoint(-105,86)]
const platform:Point[]=[
  [262,-309],[267,-334],[564,-363],[614,94],
  wallPoint(7.4,126),wallPoint(7.4,-62),[297,-145]
]
export const pads:NonNullable<Period['pads']>=[
  {outline:platform,altitude:739},
  {outline:lane,altitude:729},
  {outline:[[-160,-188],[-79,-196],[-72,-137],[-153,-130]],altitude:768},
  {outline:[[-342,26],[-311,0],[-235,0],[-232,44],[-304,55],[-344,61]],altitude:770},
  {outline:[[-309,64],[-241,50],[-234,86],[-266,153],[-321,150]],altitude:771},
  {outline:[[7,162],[55,156],[62,205],[14,212]],altitude:768}
]

export const core:Zone[]=[
  {name:'Christian Quarter and the Muristan',use:'dense',density:.96,floors:2,yaw:-.046,points:[
    [-488,-158],[-449,-212],[-471,-246],[-338,-318],[-310,-292],[-143,-435],[-74,-492],
    [-32,-453],[-18,-270],[-10,-62],[-7,21],[-310,28],[-445,-96]
  ]},
  {name:'North of the Silsila and the central markets',use:'dense',density:.97,floors:2,yaw:.16,points:[
    [-71,-494],[-34,-523],[25,-595],[102,-598],[153,-612],[234,-641],[318,-666],
    [519,-725],[555,-413],[559,-368],[238,-338],[259,-202],[296,-61],[304,-25],
    [153,4],[25,21],[0,21],[-7,-64],[-15,-271],[-29,-455]
  ]},
  {name:'Convent courts and Armenian Patriarchate Road',use:'dense',density:.83,floors:2,yaw:-.04,points:[
    [-204,40],[-8,35],[-19,154],[-35,273],[-37,417],[-95,432],[-211,431],[-219,332],[-199,245]
  ]},
  {name:'West of the Armenian gardens',use:'residential',density:.49,floors:2,yaw:-.08,points:[
    [-288,159],[-248,151],[-220,131],[-210,220],[-235,307],[-281,321]
  ]},
  {name:'Bazaars south of the Chain street',use:'dense',density:.92,floors:2,yaw:.21,points:[
    [0,33],[86,23],[204,3],[221,78],[188,90],[137,114],[80,119],[-8,116]
  ]},
  {name:'Houses remaining around the ruined synagogues',use:'residential',density:.68,floors:2,yaw:.09,points:[
    [-9,122],[81,126],[142,119],[190,94],[214,153],[151,187],[139,149],[98,163],[79,175],[0,191],[-12,190]
  ]},
  {name:'Rows above Batei Mahse',use:'residential',density:.74,floors:2,yaw:.15,points:[
    [-12,194],[0,195],[77,179],[99,169],[114,206],[150,200],[152,191],[213,157],
    [192,246],[106,288],[84,338],[19,320],[-19,273]
  ]},
  {name:'Tiferet Yisrael and adjoining ruins',use:'ruin',density:.59,floors:1,yaw:.21,points:[
    [103,164],[136,153],[147,197],[118,203]
  ]},
  {name:'Toward the Dung Gate',use:'residential',density:.54,floors:1,yaw:.17,points:[
    [201,99],[223,86],[261,124],[246,211],[220,246],[202,244],[221,152]
  ]},
  {name:'Haram al-Sharif and Temple Mount',use:'square',points:court},
  {name:'Northern trees of the esplanade',use:'grove',points:[[335,-322],[498,-338],[510,-306],[473,-293],[392,-288],[341,-292]]},
  {name:'Eastern trees of the esplanade',use:'grove',points:[[527,-250],[546,-258],[567,-146],[548,-70],[519,-73]]},
  {name:'Southwest garden of the esplanade',use:'grove',points:[[354,-6],[395,11],[389,51],[350,49]]},
  {name:'Frontage of the western colonnade',use:'open',points:[[248,-326],[268,-332],[318,-37],[294,-35]]},
  {name:'Maghrebi Quarter · modeled courtyards',use:'open',points:lane},
  {name:'Southern olive terraces',use:'grove',points:[[260,147],[336,126],[352,154],[431,137],[440,199],[278,221]]},
  {name:'Saint Anne and the pools',use:'garden',points:[[450,-515],[523,-514],[545,-425],[487,-415],[464,-448]]},
  {name:'Birkat Isra’il · filled basin',use:'open',points:[[443,-405],[548,-416],[556,-367],[450,-357]]},
  {name:'Houses and gardens below Burj al-Laqlaq',use:'garden',points:[[345,-669],[522,-724],[523,-633],[474,-645],[432,-658],[367,-640]]},
  {name:'Rock-cut yards north of the Praetorium',use:'garden',points:[[157,-584],[197,-580],[214,-527],[186,-516]]},
  {name:'Old city wall gardens',use:'garden',points:[[-244,-342],[-167,-408],[-176,-354],[-218,-312]]},
  {name:'Greek Patriarchate gardens',use:'garden',points:[[-292,-269],[-225,-287],[-206,-241],[-287,-215]]},
  {name:'Holy Sepulchre and southern parvis',use:'square',points:[[-163,-191],[-82,-196],[-72,-142],[-146,-131]]},
  {name:'Hezekiah’s Pool · dry bed',use:'open',points:[[-213,-55],[-173,-61],[-168,15],[-208,17]]},
  {name:'Muristan fountain court',use:'square',points:[[-112,-70],[-89,-69],[-86,-41],[-113,-40]]},
  {name:'Jaffa Gate and Omar ibn al-Khattab Square',use:'square',points:[[-340,25],[-305,16],[-233,18],[-220,46],[-259,49],[-319,80],[-349,64]]},
  {name:'Imperial and Petra hotel frontages',use:'open',points:[[-315,12],[-294,-4],[-244,7],[-242,64],[-315,44]]},
  {name:'The old citadel court',use:'open',points:[[-311,65],[-238,44],[-225,75],[-251,153],[-322,150]]},
  {name:'Armenian gardens',use:'garden',points:[[-207,221],[-124,218],[-112,274],[-143,288],[-211,287]]},
  {name:'Saint James courtyard',use:'square',points:[[-168,310],[-133,300],[-129,331],[-161,332]]},
  {name:'Southwest cloister orchards',use:'grove',points:[[-278,308],[-237,289],[-218,382],[-219,432],[-288,430]]},
  {name:'Remains of the Hurva',use:'open',points:[[7,162],[55,156],[62,205],[14,212]]},
  {name:'Batei Mahse court',use:'square',points:[[66,284],[118,276],[113,305],[68,319]]},
  {name:'Zion Gate cemeteries',use:'cemetery',points:[[-299,461],[-142,472],[-136,505],[-228,522],[-299,506]]},
  {name:'Bab al-Amud forecourt',use:'square',points:[[-127,-561],[-58,-596],[-11,-542],[-73,-486]]}
]

function line(name:string,points:Point[],width=3.3,kind:Trace['kind']='lane'):Trace{
  return {name,kind,width,points}
}
function wall(name:string,points:Point[],height=11.2):Trace{
  return {name,kind:'wall',height,width:2.53,points}
}
export const oldRoutes:Trace[]=[
  wall('Ottoman masonry · Jaffa to New Gate',[[-324,38],[-338,25],[-398,-31],[-480,-109],[-496,-157],[-452,-215],[-478,-247],[-453,-256]]),
  wall('Northwest wall',[[-441,-265],[-336,-332],[-309,-302],[-271,-334],[-242,-359],[-238,-371],[-137,-455],[-135,-469],[-116,-482],[-108,-474],gatePoint(-19.81,2.26)]),
  wall('Northern wall · east of Damascus Gate',[gatePoint(20.1,1.48),[-39,-536],[-22,-556],[-11,-558],[-13,-572],[20,-599],[53,-615],[102,-607],[139,-613],[140,-631],[174,-641],[176,-648],[235,-654]]),
  wall('Northern wall · Herod’s Gate to the northeast corner',[[250,-659],[375,-699],[376,-707],[415,-718],[493,-738],[535,-744],[545,-665],[544,-647],[550,-626],[554,-543],[557,-510],[552,-502],[560,-439]]),
  wall('Kidron frontage',[[562,-417],[567,-363],[584,-217],[593,-138],[614,95],[447,126]],8.4),
  wall('Southern wall · to the Dung Gate',[[447,126],[448,211],[311,232]],10),
  wall('South slope masonry',[[294,235],[243,244],[208,295],[141,332],[134,346],[132,391],[49,411],[47,424],[-12,436],[-15,442],[-114,457]]),
  wall('Zion Gate to west cloister',[[-132,456],[-152,448],[-218,447],[-303,449],[-301,407],[-296,408],[-295,388],[-301,386],[-296,352],[-310,340],[-310,287],[-301,285],[-296,162],[-308,154]]),
  line('David Street',[[-319,41],[-291,31],[-272,32],[-237,31],[-186,27],[-131,35],[-64,29],[-7,27]],5.5),
  line('Street of the Chain',[[-7,27],[57,22],[111,17],[163,11],[198,5],[248,-5],[290,-24],wallPoint(0,-54)],4.4),
  line('Christian Quarter Road',[[-160,30],[-161,-21],[-164,-78],[-165,-123],[-166,-181],[-171,-222],[-195,-267]],3.6),
  line('Patriarchate Street',[[-436,-243],[-372,-179],[-341,-189],[-326,-164],[-298,-131],[-246,-145],[-227,-157],[-165,-185]]),
  line('Saint Francis Street',[[-430,-136],[-374,-159],[-370,-178],[-341,-189],[-316,-193],[-278,-203],[-240,-211],[-171,-222],[-136,-241]]),
  line('From the New Gate',[[-446,-259],[-411,-215],[-398,-186],[-372,-179],[-348,-123],[-300,-94],[-289,-83]]),
  line('Upper cross street',[[-304,-342],[-290,-296],[-275,-263],[-263,-231],[-243,-205],[-230,-159]]),
  line('Latin Patriarchate approach',[[-455,-156],[-427,-114],[-404,-95],[-362,-53],[-307,4],[-280,29]]),
  line('Hammam al-Batrak lane',[[-250,-141],[-243,-98],[-237,-65],[-232,-26],[-223,12],[-226,26]]),
  line('Sepulchre entrance lane',[[-164,-110],[-140,-109],[-117,-112],[-88,-114],[-66,-114],[-16,-119]]),
  line('Muristan west',[[-127,34],[-132,-52],[-133,-109]]),
  line('Muristan east',[[-60,30],[-59,-25],[-66,-70],[-65,-91],[-66,-114]]),
  line('Muristan diagonal',[[-130,-16],[-100,-56],[-69,-112]]),
  line('Muristan cross street',[[-133,-89],[-98,-55],[-69,-22]]),
  line('Muristan south',[[-130,-9],[-98,-9],[-59,-13]]),
  line('Via Dolorosa',[[-165,-183],[-180,-222],[-152,-245],[-115,-256],[-25,-265],[48,-271],[134,-286],[140,-339],[220,-354],[297,-371],[367,-382],[428,-406]]),
  line('Street to Bab al-Asbat',[[428,-406],[491,-416],[553,-426],[575,-429]],4.4),
  line('Passage of Bab al-Amud',innerLane.slice(0,5),2.52),
  line('Descent to the market fork',innerLane.slice(4),4.08),
  line('Khan al-Zeit',[fork,[-24.2,-450.7],[-22.7,-417.1],[-21.2,-359],[-20.5,-341],[-25,-265],[-13,-183],[-16,-119],[-10,-72],[-7,27]],4.6),
  line('Western market aisle',[[-27,-115],[-22,-64],[-19,21]],2.4),
  line('Eastern market aisle',[[-3,-120],[1,-66],[5,23]],2.4),
  line('Al-Wad',wad,4.4),
  line('Cotton merchants',[[203.5,-115],[257,-117],[297,-126]]),
  line('Iron Gate street',[[196,-182],[227,-196],[282,-210]]),
  line('Street of the Hospice',[[-18,-203],[48,-212],[96,-218],[145,-225],[180,-227]]),
  line('The tanners’ lane',[[-14,-164],[51,-178],[83,-178],[125,-188],[194.32,-196]]),
  line('Bazaar steps',[[-10,-92],[39,-100],[121,-117],[171,-121],[200.8,-132]]),
  line('Southern lanes of al-Wad',[[55,22],[43,-37],[53,-91],[39,-131],[40,-175]]),
  line('Northern hara road',[[89,-336.6],[129,-374],[190,-383],[225,-396],[283,-421],[332,-429],[385,-453],[443,-474],[479,-489]]),
  line('Gate of Flowers road',[[241,-660],[239,-623],[250,-591],[256,-544],[264,-486],[277,-436],[279,-421]]),
  line('Bab Hutta lane',[[395,-604],[405,-560],[419,-495],[429,-402],[433,-354]]),
  line('Road above Saint Anne',[[139,-488],[247,-513],[335,-539],[407,-550],[479,-565],[522,-550]]),
  line('Hatim road',[[210,-549],[214,-508],[220,-467],[248,-413],[256,-373]]),
  line('Saadiya lane',[[12,-581],[53,-536],[69,-507],[98,-495],[146,-489],[158,-459],[186,-414]]),
  line('Eastern lane',[[342,-582],[397,-606],[461,-619],[501,-610],[516,-542],[522,-498],[509,-419]]),
  line('Western court approach',[[229,-353],[242,-300],[254,-267],[282,-210]]),
  line('Armenian Patriarchate Road',[[-224,25],[-203,64],[-205,113],[-211,170],[-214,245],[-219,331],[-217,437],[-123,456]],5.3),
  line('The Cardo axis',[[-7,27],[-12,89],[-21,171],[-25,231],[-25,283],[-33,350],[-35,419],[-123,456]],4),
  line('Saint James Street',[[-216,287],[-168,288],[-126,287],[-105,241],[-74,220],[-25,216]]),
  line('The cloister lane',[[-203,93],[-144,102],[-113,107],[-92,140],[-108,191],[-125,245]]),
  line('Upper city cross lane',[[-181,42],[-133,45],[-61,60],[-14,54],[58,46],[118,31],[165,17]]),
  line('Rehov ha-Yehudim side lane',[[-25,226],[19,217],[68,207],[114,193],[164,173],[210,159]]),
  line('The lower quarter lane',[[173,7],[179,48],[196,78],[204,110],[209,165],[204,212],[200,257],[162,285],[113,305]]),
  line('Batei Mahse lane',[[-24,281],[27,277],[82,266],[136,266],[182,243],[204,212]]),
  line('Houses below Hurva',[[-18,129],[46,131],[81,141],[123,125],[164,101],[196,78]]),
  line('Descent to the Dung Gate',[[303,239],[283,199],[279,160],wallPoint(-34,87)],3.7),
  line('From Zion Gate to the abbey',[[-123,456],[-123,492],[-129,511],[-165,515],[-189,514],[-221,521],[-238,529]],3.8)
]
