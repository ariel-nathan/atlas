import type {Period,Trace,Zone} from '../../period.ts'
import type {Point} from '../../types.ts'
import {angle,azimuth,bethany,bethesda,byTomb,court,cross,east,fork,john,kathisma,margin,market,north,northYaw,pool,
  rect,sanctuary,shift,shopYaw,siloam,sion,south,west,westYaw,zion,mamilla} from './controls.ts'

export const salvaged=court(-53,275)
export const northLocal=(u:number,v:number)=>shift(north,northYaw,u,v)
const westLocal=(u:number,v:number)=>shift(west,westYaw,u,v)
const shops=(v:number)=>shift(market,shopYaw,0,v)
const westAxis:Point=[-146,31], churchTurn:Point=[-148,-95]
const approach=byTomb(24.8,52)
const upperFork:Point=[-14,-296], lowerFork:Point=[91,-315]
const upperCross=shops(60), lowerCross:Point=[201,-12]
const eastFork:Point=[218,37], mid:Point=[43,196], split:Point=[73,320]
const gallery:Point=[381,-413], dawn:Point=[239,-247]
const northernFields:Point=[238,-603], northHill:Point=[473,-671]
const northwest:Point=[-459,-311],westSlope:Point=[-337,-56]
const sionTurn:Point=[-124,397], easternQuarter:Point=[123,-157]
const westArch=northLocal(-9.31,0),eastArch=northLocal(9.31,0)
const olderWall:Point=[-260,-409]
export const southApproach:Point=[299,417],springTurn=shift(margin,.22,13.28,0)

export function trace(name:string,kind:Trace['kind'],width:number,...points:Point[]):Trace {
  return {name,kind,width,points}
}
function street(name:string,width:number,...points:Point[]) {return trace(name,'street',width,...points)}
function lane(name:string,...points:Point[]) {return trace(name,'lane',2.6,...points)}
function circuit(name:string,height:number,...points:Point[]):Trace {
  return {...trace(name,'wall',2.7,...points),height}
}

export const routes:Trace[]=[
  // The measured northern and western portals meet the draped wall traces.
  circuit('West of the northern arch',7.2,westArch,[-114,-479],olderWall),
  circuit('Older line around the northwestern ridge',5.74,olderWall,northwest,[-406,-217],
    westSlope,westLocal(0,-9.23)),
  circuit('Northern extension',7.7,eastArch,[75,-555],northernFields,northHill,[540,-514],[554,-429]),
  circuit('Above the north court',6.9,[556,-419],[565,-366],sanctuary[1]),
  circuit('Above the western valley',7.6,westLocal(0,9.39),[-325,127],[-322,231],
    [-292,363],[-216,429],[-156,450]),
  circuit('Southern line across the ridge',7.3,[-144,450],[-54,422],[31,393],[114,330],
    [210,278],[263,247]),
  circuit('To the southwest angle of the sanctuary',7.21,[271,241],[310,195],sanctuary[3]),

  street('Northern fork',4.67,northLocal(0,-11),north,northLocal(0,23),fork),
  street('Western paved street',4.47,fork,[-24,-384],upperFork,[-3,-204],[3,-123],shops(-44)),
  street('Lane between the awnings',2.84,shops(-44),shops(44)),
  street('South end of the long market',4.14,shops(44),upperCross,[22,83],mid,[58,264],split),
  street('From David Gate across the western hill',4.84,westLocal(-11,0),west,westLocal(29,0),
    [-252,35],[-240,37],[-187,38],westAxis,[-52,15],upperCross),
  street('To the western sanctuary entrance',4.63,upperCross,[111,-2],lowerCross,court(-137,65),court(-106.8,65)),
  street('Lower street',4.12,fork,[14,-387],lowerFork,[117,-250],easternQuarter,
    [172,-67],lowerCross,eastFork,[242,133],south),
  street('Across the northern quarter',4.27,upperFork,[43,-304],lowerFork,[159,-334],
    [231,-362],[312,-387],gallery,[432,-419],[515,-424],east),
  street('By the western court of the church',3.38,westAxis,churchTurn,[-190,-109],
    [-193,-218],[-192,-310],[-209,-378]),
  lane('To the parvis',churchTurn,approach,byTomb(24.8,40.41)),
  lane('From the parvis to the old cardo',approach,[-50,-119],[3,-123]),
  lane('Around the patriarchal buildings',[-193,-218],[-99,-224],[-42,-222],[-3,-204]),
  lane('West of the city reservoir',[-240,37],[-241,-48],[-228,-132],[-241,-219],[-265,-321],[-192,-310],upperFork),
  lane('Through the western courtyards',[-241,-48],[-284,-102],[-339,-195],[-241,-219]),
  lane('Northwest turn',[-339,-195],[-374,-303],[-304,-321],[-265,-321]),
  lane('By the three apses',westAxis,[-144,-44],[-86,-51],[-45,-69],shops(-44)),
  lane('Behind the church site',[3,-123],[57,-142],easternQuarter,dawn,[231,-362]),
  lane('By the northern workshops',[-24,-384],[-125,-376],[-192,-310]),
  lane('Along the low ridge',[14,-387],[120,-439],[185,-442],[231,-362]),
  lane('Northern rise',[120,-439],[112,-505],[223,-555],[342,-552],[403,-482],gallery),
  lane('To the old pools',gallery,[404,-461],[444,-479]),
  lane('East of the old pools',[515,-424],[521,-510],[473,-563],[342,-552]),
  lane('Before the north portico',[312,-387],[327,-351],[379,-354],[414,-366]),
  lane('Through the upper valley',[117,-250],[178,-278],[212,-267],dawn),
  lane('By the western portico',dawn,[264,-183],[291,-125],[302,-80],court(-137,65)),
  lane('Down to the lower street',[-3,-204],[42,-231],[117,-250]),
  lane('Street of the courtyards',[-52,15],[-76,131],[-71,254],sionTurn,zion),
  lane('Upper ridge',[-240,37],[-243,112],[-239,229],[-226,354],sionTurn),
  lane('Upper hill crossing',[-243,112],[-168,121],[-76,131],[22,83],[134,69],eastFork),
  lane('Southern courtyards',[-239,229],[-166,239],[-71,254],[58,264],[121,231],[242,133]),
  lane('Toward Zion',sionTurn,[-18,364],split,[149,282],[211,247],south),
  lane('Valley workshops',lowerCross,[148,84],[163,185],[121,231],split),
  lane('Beneath the terrace',eastFork,[269,29],[288,97],[300,152],south),
  trace('Descent beyond the new wall','path',3.37,south,[272,307],southApproach,[296,496],
    [307,582],shift(margin,.22,13.28,-18),springTurn),
  trace('Spring courtyard','path',2.11,springTurn,shift(margin,.22,10.1,0)),
]

export function space(name:string,use:Zone['use'],points:Point[]):Zone {
  return {name,use,points}
}
export function fabric(name:string,points:Point[],density:number,floors:number,yaw:number,
                       use:Zone['use']='residential'):Zone {
  return {name,points,density,floors,yaw,use}
}

export const zones:Zone[]=[
  fabric('Northwest hill',[[-315,17],[-333,-57],[-397,-219],[-441,-304],[-253,-399],
    [-61,-480],[-39,-452],[-20,-295],[-8,-205],[-4,-123],[6,6],[-144,16]],.89,1.93,.116),
  fabric('Between the old paved streets',[[-26,-441],[12,-381],[86,-311],[112,-246],[118,-154],
    [167,-66],[192,-16],[20,2],[6,-125],[1,-204],[-8,-297]],.93,2.14,.094,'dense'),
  fabric('North ridge lanes',[[-33,-496],[78,-544],[240,-594],[469,-658],[529,-509],
    [549,-432],[434,-426],[307,-393],[225,-366],[95,-321],[18,-391],[-27,-459]],.73,1.54,.184),
  fabric('West side of the sanctuary',[[100,-310],[162,-328],[233,-356],[246,-306],
    [297,-43],[206,-19],[177,-71],[128,-159],[126,-249]],.93,2.08,.182,'dense'),
  fabric('Southwestern courtyards',[[-305,46],[-207,36],[5,16],[15,87],[36,199],
    [52,271],[68,321],[-146,444],[-207,419],[-277,354],[-313,229]],.86,1.87,.111),
  fabric('Houses of the lower slope',[[23,15],[102,4],[198,-5],[213,40],[236,135],[256,235],
    [109,314],[80,325],[63,259],[49,194],[28,83]],.86,1.81,.167),
  fabric('Lower valley courts',[[212,-8],[303,-26],[332,141],[304,183],[270,224],[250,129],
    [226,35]],.79,1.59,.166),
  space('Court and terraces','square',sanctuary),
  space('Western landing','square',rect(court(-113,65),22,22,azimuth)),
  space('Rotunda and southern approach','square',rect(byTomb(14,3),80,76,angle)),
  space('Ends of the former nave','open',rect(byTomb(76,0),45,38,angle)),
  space('St John forecourt','square',rect(john,27,20,.07)),
  space('Market street','square',rect(market,27,75,shopYaw)),
  space('Northern entrance court','square',rect(northLocal(0,10),34,39,northYaw)),
  space('West landing','square',rect(westLocal(8,6),35,40,westYaw)),
  space('Great Pools','open',rect(bethesda,67,89,.089)),
  space('Pool north of the sanctuary','open',[[447,-408],[549,-419],[561,-371],[454,-355]]),
  space('Pool of the Patriarch','water',rect(pool,39,74,.055)),
  space('Upper pool at Siloam','water',rect(siloam,15,16,.22)),
  space('Upper spring precinct','open',rect(siloam,28,30,.22)),
  space('Lower Siloam hollow','open',rect([380,741],61,60,-.24)),
  space('Courts by the spring','square',rect(margin,21,23,.22)),
  space('Holy Sion remains','open',rect(sion,58,35,.091)),
  space('Reused court below the terrace','open',rect(salvaged,69,35,azimuth)),
  space('Mamilla basin','open',mamilla),
  space('Mamilla seasonal water','water',[[-1026,-139],[-938,-135],[-938,-78],[-1026,-87]]),
]

/** Keep the lower terrace level. Set the east and south transitions a few
 * metres back from the outer faces so the drop is hidden in the masonry. */
export const pads:NonNullable<Period['pads']>=[
  {outline:[[-116,-207],[190,-214],[171,235],[-98,235],[-98,82],[-113,80],[-113,49],
    [-98,46],[-98,-150]].map(([x,z])=>court(x,z)),altitude:739},
  {outline:rect(salvaged,69,37,azimuth),altitude:721},
  {outline:rect(byTomb(14,3),82,77,angle),altitude:765},
  {outline:rect(john,21,22,.07),altitude:766},
  {outline:rect(market,29,76,shopYaw),altitude:760},
  {outline:rect(northLocal(0,8),34,38,northYaw),altitude:756},
  {outline:rect(westLocal(7,6),39,42,westYaw),altitude:774},
  {outline:rect(bethesda,45,26,.089),altitude:737},
  {outline:rect(sion,56,36,.091),altitude:771},
  {outline:rect(margin,21.6,24,.22),altitude:634.19},
  ...Array.from({length:6},(_,i)=>({
    outline:rect([317+i,631+i*5],26,1),altitude:642.32-i*1.27,
  })),
  {outline:rect(kathisma,96,96),altitude:781.4},
  // This valley uses a 20 m terrain grid. Include the four surrounding
  // grid lines on each axis so the entire 41 by 45 m court sits level.
  {outline:rect(cross,74,68),altitude:749},
  {outline:rect(shift(bethany,.081,-8,0),91,56,.081),altitude:664},
  {outline:mamilla,altitude:771},
  {outline:rect(pool,42,77,.055),altitude:765},
]
