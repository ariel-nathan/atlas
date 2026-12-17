import type {Zone} from '../../period.ts'
import type {Point} from '../../types.ts'
import {rect,rahel} from './control.ts'
import {axis,valley} from './valley.ts'
import {perimeter} from './terrace.ts'

// The blocks on either side of the two cardines are separate from the
// western high ground. Ordinary parcels stop at every public court.
const districts:Zone[]=[]
function blocks(name:string,use:Zone['use'],density:number,floors:number,yaw:number,points:Point[]) {
  districts.push({name,use,density,floors,yaw,points})
}

blocks('West of the upper street','dense',.934,1.73,.036,[
  [-368,-306],[-281,-373],[-182,-417],[-52,-482],[-32,-422],[-15,-258],
  [-8,-168],[-8,57],[-265,42],[-314,28],[-355,-123]
])
blocks('Northwest fringe','residential',.676,1.42,-.046,[
  [-430,-246],[-434,-347],[-323,-410],[-202,-463],[-91,-502],[-57,-488],
  [-182,-423],[-285,-378],[-379,-309],[-369,-175],[-383,-140]
])
blocks('Between the cardines','dense',.956,1.87,.104,[
  [-32,-461],[71,-393],[125,-317],[168,-210],[197,-102],[216,6],
  [122,29],[-8,57],[-8,-168],[-15,-258],[-32,-422]
])
blocks('Northern blocks','dense',.914,1.64,.073,[
  [-32,-461],[-17,-519],[87,-539],[171,-536],[241,-522],[240,-386],
  [208,-326],[144,-276],[125,-317],[71,-393]
])
blocks('Upper valley slope','dense',.915,1.65,axis,[
  [144,-276],[208,-326],[248,-326],[284,-156],[310,-13],[216,6],[197,-102],[168,-210]
])
blocks('Houses by the old pools','residential',.849,1.44,.142,[
  [241,-522],[319,-533],[406,-524],[509,-509],[533,-472],[548,-398],
  [506,-374],[386,-345],[248,-326],[208,-326],[240,-386]
])
blocks('The valley frontage','dense',.887,1.56,axis,[
  [216,6],[310,-13],[341,156],[301,213],[277,193],[247,132]
])
blocks('Houses near the lower baths','residential',.766,1.59,axis,[
  [122,29],[216,6],[247,132],[277,193],[252,252],[202,247],[165,196],[131,185]
])
blocks('Southwest ridge','residential',.459,1.19,.024,[
  [-297,88],[-198,74],[-95,75],[42,77],[119,58],[128,193],[171,220],[183,329],
  [157,373],[-112,420],[-228,411],[-311,379],[-314,256]
])
blocks('West slope terraces','ruin',.228,1.09,-.06,[
  [-322,99],[-309,98],[-320,253],[-317,382],[-334,400],[-341,241]
])
blocks('South ridge courts','suburb',.409,1.26,-.092,[
  [-246,442],[-115,434],[-65,467],[-52,526],[-104,582],[-238,548],[-268,491]
])
blocks('Edge of the southeastern spur','suburb',.411,1.23,.16,[
  [314,197],[349,161],[426,156],[473,182],[461,229],[412,239],[342,249]
])
blocks('Above the southern road','suburb',.312,1.14,.093,[
  [270,293],[327,278],[364,324],[397,405],[377,432],[335,408],[293,354]
])
blocks('Lower southern terraces','ruin',.204,1.01,-.19,[
  [336,471],[414,475],[427,519],[389,621],[362,662],[311,642],[338,592]
])

// The excavated patches in the countryside are represented by small groups
// and scarce walls, without interpolating continuous urban development.
blocks('Moza on the western road','village',.6,1.44,-.18,[
  [-6370,-1750],[-6274,-1801],[-6150,-1766],[-6084,-1682],[-6150,-1579],[-6332,-1607]
])
blocks('Potters’ settlement','village',.618,1.24,.093,[
  [-2816,-1005],[-2715,-1051],[-2594,-971],[-2591,-879],[-2694,-853],[-2787,-895]
])
blocks('Houses by a spring in the Rephaim Valley','village',.427,1.15,-.28,rect([-5004,3756],78,69,-.28))
blocks('Southern ridge estate','village',.455,1.29,-.085,rect(rahel,136,104,-.085))
blocks('Mar Elias ridge','village',.306,1.17,.05,rect([-1571,4884],94,74,.05))
blocks('Abandoned blocks at Shu‘fat','ruin',.393,1,-.131,[
  [-304,-4536],[-221,-4559],[-186,-4456],[-190,-4277],[-229,-4184],[-265,-4273]
])

const landscape:Zone[]=[]
function reserve(name:string,use:Zone['use'],points:Point[]) {
  landscape.push({name,use,points})
}
function plot(name:string,use:Zone['use'],x:number,z:number,w:number,d:number,yaw=0) {
  reserve(name,use,rect([x,z],w,d,yaw))
}

// A few blocks use diagonal edges on either side of the valley.
reserve('Scarp of the upper terrace','open',[perimeter[0],perimeter[3],valley(91,157),valley(91,-312)])
plot('Setback below the western face','open',...valley(90,74),25,132,axis)
plot('Courtyard below the hill','square',...valley(50,59),47,33,axis)
plot('Landing outside the enclosure','square',...valley(102,1),16,15,axis)
plot('Paved court east of the quarry','square',-40,-154,42,41,.008)
plot('Colonnade approach','square',-16,-45,27,38)
plot('Western reservoir','water',-226,-26,43,72,.091)
plot('Yard beside the reservoir','open',-261,-53,20,64,.094)
plot('Entrance saddle','square',-354,39,37,31)
plot('Old podium','open',-266,202,53,196,.031)
plot('Upper precinct court','open',-108,182,85,59,.034)
plot('Terraced ground high on Zion','open',35,296,69,82,-.07)
plot('Planting near the old west wall','garden',-218,343,58,47,.031)
plot('Open ground beyond the baths','open',138,180,53,27)
plot('North spur garden','garden',-296,-297,39,53,-.028)
plot('East of the northern fork','square',71,-401,48,33,.041)
plot('High corner near the west road','garden',-359,-267,44,41,-.04)
plot('Garden below the northeastern road','garden',360,-454,59,48,.11)
plot('Dry ground over the old quarry','open',-147,-181,21,65)
plot('Near the old pools','square',389,-444,29,42,-.063)
plot('Square on the southern way','square',290,215,49,27,.097)
plot('Southern pool','water',345,735,27,21,.092)
reserve('Old stepped basin','open',[[308,764],[396,755],[404,786],[364,810],[302,803]])
reserve('Gardens below the spring','garden',[[324,819],[432,798],[478,853],[434,974],[337,928]])
reserve('Southern valley cultivation','field',[[185,456],[256,439],[313,501],[311,631],[241,676],[196,586]])
reserve('East bank cultivation','grove',[[445,441],[481,417],[530,443],[497,588],[443,631],[420,568]])
reserve('Olives on the west of Zion','grove',[[-564,194],[-460,254],[-383,492],[-431,555],[-529,439]])
reserve('Hinnom and Kidron burial slopes','cemetery',[[-172,821],[-21,861],[253,929],[317,1066],[110,1092],[-96,992]])
reserve('Southwestern burial ground','cemetery',[[-831,526],[-692,482],[-521,675],[-490,824],[-638,895],[-839,746]])
reserve('Eastern burial slopes','cemetery',[[667,-102],[752,-176],[876,-83],[806,192],[656,312],[604,214]])
reserve('Northern burial ground','cemetery',[[-128,-692],[-91,-857],[49,-962],[253,-931],[437,-801],[531,-645],[379,-554],[154,-596],[-23,-552]])
reserve('Western burial ground','cemetery',[[-807,-176],[-576,-143],[-445,-66],[-422,62],[-602,133],[-819,8]])

const orchards:[string,number,number,number,number,number][]=[
  ['Lower olive slope',939,-259,248,208,.34],
  ['Olive ridge',1184,-98,218,289,.18],
  ['East of Kidron',955,224,186,230,-.34],
  ['Northern slope',-268,-1011,219,267,-.28],
  ['South of the coast road',-999,189,274,224,.04],
  ['Below the kiln road',-2563,-691,171,227,-.36],
  ['Moza watercourse',-6065,-1943,211,289,.26],
  ['Southern ridge',-1468,4031,176,234,-.32],
  ['Western spring',-5072,3899,178,142,.23],
  ['High gardens of the Rephaim Valley',-4597,3569,182,194,.52],
  ['Below the aqueduct',-1544,5094,178,157,-.11],
]
for(const [name,x,z,w,d,t] of orchards)plot(name,'grove',x,z,w,d,t)
for(const [i,[x,z,w,d,t]] of [
  [-827,-723,368,247,.37],[-419,-1264,312,162,.041],[490,-1310,223,293,.235],
  [-1284,-115,278,236,.181],[-3015,-1228,313,201,-.24],[-5964,-1504,295,183,-.29],
  [-2094,3554,312,258,-.233],[-1155,3927,271,141,.19],[-1265,4221,294,172,.31],
  [-4835,3920,227,149,.33],[-1771,4716,283,184,.23],[1442,-270,152,243,.5],
  [-386,-4881,329,266,.18],[382,1040,147,249,-.22],[1256,294,187,193,-.3],
].entries())plot('Hillside plots '+(i+1),'field',x,z,w,d,t)
plot('Burial ground near Beit Safafa','cemetery',-3443,4115,262,197,-.152)
plot('Southern burial ground','cemetery',-1137,4356,146,84,.21)
plot('Kiln yards','open',-2662,-967,67,69,.02)

export {districts,landscape}
