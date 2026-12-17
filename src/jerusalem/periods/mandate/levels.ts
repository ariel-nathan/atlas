import type { Period } from '../../period.ts'
import { metres, read } from './survey.ts'

/** Wilson and Survey of Palestine control points. Local x and z in metres.
 * Altitude feeds the common terrain builder, with 750 at the tangent origin. */
export const grades:NonNullable<Period['pads']>=[]
function pad(altitude:number,...coords:number[]){
  grades.push({outline:read(metres,coords),altitude})
}

// Jaffa Gate, sheet 10.C. Keep the passage through the hotel at court level.
pad(770.75,-374,27,-351,13,-318,15,-297,14,-294.5,-3,-282,-5,-267.45,-7.6,-267.45,11,
  -266,15,-245,14,-218,18,-218,31,-242,39,-277,46,-304,57,-323,68,-339,68,-358,50,-374,43)

// Interpolate transverse sections along each lane. A small gap between
// adjacent bands leaves room for the shared terrain blend. Samples near
// the arch are 2.5 m apart, widening to 5 m toward the surrounding hill.
type Section=[station:number,left:number,right:number,height:number]
function ramp(a:Section,b:Section,eastward=false,step=5){
  for(let pos=a[0];pos<b[0];pos+=step){
    const at=(i:number)=>a[i]+(b[i]-a[i])*(pos-a[0])/(b[0]-a[0])
    const left=at(1),right=at(2),h=at(3),d=.42*step
    if(eastward)pad(h,pos-d,left,pos+d,left,pos+d,right,pos-d,right)
    else pad(h,left,pos-d,right,pos-d,right,pos+d,left,pos+d)
  }
}
// Greek Catholic lane, then the Latin and Armenian approaches and David Street.
ramp([-125,-328,-285,784.1],[-40,-303,-268,774.19])
ramp([-40,-303,-268,774.19],[-10,-278,-252,773.28])
ramp([-10,-267.3,-252,773.28],[15,-265.5,-246,770.75],false,2.5)
ramp([-50,-372,-344,780.9],[-10,-338,-308,775.41])
ramp([-10,-338,-303,775.41],[15,-307,-296.7,770.75],false,2.5)
ramp([42.5,-241,-221,770.97],[75,-235,-207,774.23],false,2.5)
ramp([-215,17,36,770.75],[-180,17,36,772.3],true)


// The hall and customs terrace uses the common +3.814 m station datum.
// Three shorter controls connect the forecourt and the khan road.
pad(753.814,-626,1019,-607,1019,-592,1086,-584,1149,-612,1149,-626,1081)
pad(754.71,-623,990,-588,991,-591,1009,-615,1010)
pad(754.92,-579,1072,-568,1067,-566,1093,-578,1101)
pad(755.92,-559,1067,-544,1068,-547,1103,-557,1101)

// Sheet 14.C. Turntable and western sidings, then the running line.
// The joining tracks rise gradually from the 752.35 m yard benchmark.
pad(752.35,-664,843,-636,843,-636,1076,-680.4,1076,-680.4,1045,-675,960)
pad(753.21,-633,941,-626,942,-627,1013,-627,1076,-616,1141,-615,1186,-634,1186)
pad(752.51,-675,1077,-636,1077,-636,1106,-675,1106)
pad(752.69,-675,1107,-636,1107,-636,1136,-675,1136)
pad(752.87,-675,1137,-636,1137,-636,1166,-670,1166)
pad(753.03,-670,1167,-636,1167,-636,1186,-670,1186)
pad(753.19,-667,1187,-614,1187,-603,1285,-603,1379,-629,1379,-657,1271)
pad(753.37,-625,1382,-605,1382,-602,1399,-626,1399)
