import type {Zone} from '../../period.ts'
import type {Point} from '../../types.ts'
import {angle,perimeter,rahel,rect,valley} from './control.ts'

export const districts:Zone[]=[]
function fabric(name:string,use:Zone['use'],density:number,floors:number,yaw:number,points:Point[]){
  districts.push({name,use,density,floors,yaw,points})
}
// Preserve the measured forks. The public courts and pools are reserved
// separately. House plots and storeys are illustrative across all districts.
fabric('Above the western Cardo','dense',.94,1.79,.036,[
  [-368,-306],[-281,-373],[-182,-417],[-52,-482],[-32,-422],[-15,-258],
  [-8,-168],[-8,57],[-265,42],[-314,28],[-355,-123]
])
fabric('Outer western ridge','residential',.729,1.47,-.046,[
  [-430,-246],[-434,-347],[-323,-410],[-202,-463],[-91,-502],[-57,-488],
  [-182,-423],[-285,-378],[-379,-309],[-369,-175],[-383,-140]
])
fabric('Central spur','dense',.96,1.88,.104,[
  [-32,-461],[71,-393],[125,-317],[168,-210],[197,-102],[216,6],
  [122,29],[-8,57],[-8,-168],[-15,-258],[-32,-422]
])
fabric('From the north gate','dense',.923,1.68,.073,[
  [-32,-461],[-17,-519],[87,-539],[171,-536],[241,-522],[240,-386],
  [208,-326],[144,-276],[125,-317],[71,-393]
])
fabric('Lower colonnade slope','dense',.926,1.7,angle,[
  [144,-276],[208,-326],[248,-326],[284,-156],[310,-13],[216,6],[197,-102],[168,-210]
])
fabric('Eastern courts','residential',.859,1.48,.142,[
  [241,-522],[319,-533],[406,-524],[509,-509],[533,-472],[548,-398],
  [506,-374],[386,-345],[248,-326],[208,-326],[240,-386]
])
fabric('Lower valley blocks','dense',.907,1.57,angle,[
  [216,6],[310,-13],[341,156],[301,213],[277,193],[247,132]
])
fabric('South of the bridge','residential',.804,1.62,angle,[
  [122,29],[216,6],[247,132],[277,193],[252,252],[202,247],[165,196],[131,185]
])
fabric('Southwest ridge','residential',.622,1.46,.026,[
  [-297,88],[-198,74],[-95,75],[42,77],[119,58],[128,193],[171,220],[183,329],
  [157,373],[-112,420],[-228,411],[-311,379],[-314,256]
])
fabric('Old wall terraces','ruin',.231,1.09,-.06,[
  [-322,99],[-309,98],[-320,253],[-317,382],[-334,400],[-341,241]
])
fabric('Fields and houses near Zion','suburb',.404,1.32,-.091,[
  [-246,442],[-115,434],[-65,467],[-52,526],[-104,582],[-238,548],[-268,491]
])
// The late third- and fourth-century occupation of the southeast hill
// includes a large house north of the excavated east–west street.
fabric('Above the peristyle street','residential',.755,1.51,.08,[
  [301,213],[341,156],[425,161],[473,179],[465,264],[322,277],[281,246]
])
fabric('South of the peristyle street','residential',.638,1.41,.08,[
  [322,277],[465,264],[438,357],[398,419],[315,412],[270,338],[277,288]
])
fabric('Lower houses by the drain','suburb',.423,1.27,.079,[
  [315,412],[398,419],[421,489],[383,588],[353,636],[317,616],[288,526],[278,466]
])
fabric('Buildings at the tunnel outlet','suburb',.299,1.04,.09,rect([334,667],72,49,.09))
fabric('Bethany','village',.621,1.34,.274,[
  [2230,477],[2358,480],[2451,541],[2495,623],[2450,711],[2320,709],[2236,620]
])
fabric('Mount of Olives terraces','suburb',.238,1.23,.08,rect([1296,-42],132,83,.08))
fabric('Motza on the western road','village',.591,1.32,-.18,[
  [-6370,-1750],[-6274,-1801],[-6150,-1766],[-6084,-1682],[-6150,-1579],[-6332,-1607]
])
fabric('Former pottery quarter','ruin',.393,1.11,.093,[
  [-2816,-1005],[-2715,-1051],[-2594,-971],[-2591,-879],[-2694,-853],[-2787,-895]
])
fabric('Western springs','ruin',.343,1.03,-.28,rect([-5004,3756],78,69,-.28))
fabric('Southern ridge estate','village',.478,1.31,-.085,rect(rahel,136,104,-.085))
fabric('Above the conduit','village',.313,1.19,.05,rect([-1571,4884],94,74,.05))
fabric('Abandoned plots at Shu‘fat','ruin',.324,1,-.131,[
  [-304,-4536],[-221,-4559],[-186,-4456],[-190,-4277],[-229,-4184],[-265,-4273]
])

export const hills:Zone[]=[]
function tract(name:string,use:Zone['use'],points:Point[]){
  hills.push({name,use,points})
}
function plot(name:string,use:Zone['use'],x:number,z:number,w:number,d:number,yaw=0){
  tract(name,use,rect([x,z],w,d,yaw))
}

tract('West scarp of the old platform','open',[perimeter[0],perimeter[3],valley(91,157),valley(91,-312)])
plot('Western reservoir','water',-226,-26,43,77,-.041)
plot('Northwestern garden','garden',-355,-267,41,44,-.04)
plot('Northeastern garden','garden',360,-454,53,48,.11)
plot('Cultivated land on Zion','garden',-109,414,102,73,.14)
plot('End of the colonnaded street','square',290,215,43,26,.097)
plot('Open ground above the bath','square',141,109,29,13)
plot('Behind the upper church','garden',-195,544,27,52,.116)
plot('Court among the ruins','open',-2662,-967,67,69,.02)
plot('Dressing floors','open',-176,230,48,53)
plot('Vines above the terrace','garden',-84,303,62,58,.012)
plot('Old northern burial ground','cemetery',-172,-1272,104,83)
plot('Graves near Beit Safafa','cemetery',-3443,3502,156,68,-.053)
plot('Ridge burials','cemetery',-1137,4356,146,84,.21)
tract('Gardens below Siloam','garden',[[324,819],[432,798],[478,853],[434,974],[337,928]])
tract('Valley cultivation','field',[[185,456],[256,439],[284,501],[293,631],[241,676],[196,586]])
tract('East bank cultivation','grove',[[445,441],[481,417],[530,443],[497,588],[443,631],[420,568]])
tract('West of Zion','grove',[[-564,194],[-460,254],[-383,492],[-431,555],[-529,439]])
tract('Southern burial slopes','cemetery',[[-172,821],[-21,861],[253,929],[317,1066],[110,1092],[-96,992]])
tract('Hinnom hillside','cemetery',[[-831,526],[-692,482],[-521,675],[-490,824],[-638,895],[-839,746]])
tract('Eastern tombs','cemetery',[[667,-102],[752,-176],[876,-83],[806,192],[656,312],[604,214]])
tract('Northern burials','cemetery',[[-128,-692],[-91,-857],[49,-962],[253,-931],[437,-801],[531,-645],[379,-554],[154,-596],[-23,-552]])
tract('Western burials','cemetery',[[-807,-176],[-576,-143],[-445,-66],[-422,62],[-602,133],[-819,8]])
tract('Kidron vines','garden',[[697,-411],[777,-429],[803,-377],[801,-267],[735,-251],[683,-315]])
const orchards:[string,number,number,number,number,number][]=[
  ['Olive slope',939,-259,248,208,.34],['Western ascent',1139,-98,171,267,.18],
  ['East of Kidron',955,224,186,230,-.34],['Northern slope',-268,-1011,219,267,-.28],
  ['South of the west road',-999,189,274,224,.04],['Below the kilns',-2563,-691,171,227,-.36],
  ['Motza watercourse',-6065,-1943,211,289,.26],['Southern ridge',-1468,4031,176,234,-.32],
  ['Western spring',-5072,3899,178,142,.23],['High valley gardens',-4597,3569,182,194,.52],
  ['Below the aqueduct',-1544,5094,178,157,-.11],['Bethany hillside',2217,717,127,113,.33],
  ['Above the eastern route',1541,119,183,113,.35],['Near the tomb road',706,-798,177,123,.13],
]
for(const [name,x,z,w,d,t] of orchards)plot(name,'grove',x,z,w,d,t)
for(const [i,[x,z,w,d,t]] of [
  [-827,-723,368,247,.37],[-419,-1264,312,162,.041],[490,-1310,223,293,.235],
  [-1284,-115,278,236,.181],[-3015,-1228,313,201,-.24],[-5964,-1504,295,183,-.29],
  [-2094,3554,312,258,-.233],[-1155,3927,271,141,.19],[-1265,4221,294,172,.31],
  [-4835,3920,227,149,.33],[-1771,4716,283,184,.23],[1442,-270,152,243,.5],
  [-386,-4881,329,266,.18],[382,1040,147,249,-.22],[1256,294,187,193,-.3],
  [2151,547,122,209,.06],[2514,882,317,202,.378],[1938,319,163,211,-.05],
].entries())plot('Hillside cultivation '+(i+1),'field',x,z,w,d,t)
