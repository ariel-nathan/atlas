import type { Period } from '../../period.ts'
import { amud, metres, read } from './survey.ts'

/** Wilson and Survey of Palestine control points. Local x and z in metres.
 * Altitude feeds the common terrain builder, with 750 at the tangent origin. */
export const grades:NonNullable<Period['pads']>=[]
function pad(altitude:number,...coords:number[]){
  grades.push({outline:read(metres,coords),altitude})
}

// Jaffa Gate, sheet 10.C. Keep the passage through the hotel at court level.
pad(770.75,-392.5,-17,-375,-6,-357,6,-333,14,-318,15,-297,14,-294.5,-3,-282,-5,-267.45,-7.6,-267.45,11,
  -266,15,-245,14,-218,18,-218,31,-242,39,-277,46,-304,57,-323,68,-339,68,-350,52,-366,52,-392.5,30)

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


// Sheet 10.B, gate benchmark 754.02. Sections perpendicular to the
// opening connect the lower landing to the higher Nablus junction.
// The retaining cheeks and the treads sit above this graded surface.
function band(v:number,d:number,left:number,right:number,altitude:number){
  grades.push({outline:read(amud,[left,v-d,right,v-d,right,v+d,left,v+d]),altitude})
}
band(3.9,12,-26.8,24,754.02)
for(let v=17.5;v<=60;v+=2.5){
  const h=v<22?(v-16)*.255:1.53+(v-22)*.0165
  band(v,1.17,-28.8-.25*v,24+.08*v,754.02+h)
}
// Wilson's levels north of Bab al-Amud. 2481 feet on the approach,
// then 2491 feet farther up Nablus Road. Blend out beyond the fork.
for(let v=62.5;v<=157.5;v+=5){
  const h=v<102?756.21+(v-62)*.07625:759.26+(v-102)*.105
  band(v,v===62.5?1.18:2.25,Math.min(-44,-44-.51*(v-105)),29,h)
}
// Short descent immediately behind the gate, easing the change from
// the fixed masonry footing to the street profile in valley.ts.
for(let v=9;v<60;v+=1.25){
  const fall=(Math.min(v,50)-8)*.179+Math.max(0,v-50)*.098
  band(-v,.54,-8,10,754.02-fall)
}
// Approaches along the wall rise towards the higher banks.
for(let v=0;v<=95;v+=5){
  band(62,21,-49-v,-44.5-v,756.37+.097*v)
  if(v<70)band(64,20,29.5+v,34+v,756.64+.073*v)
}

// The road approaches intersect at the point marked Traffic Post on
// 10.C. Both arms descend from the west. The valley arm turns south.
ramp([-500,-116,-65,780.1],[-440,-61,-22,774.2],true)
ramp([-500,-59,-30,775.1],[-440,-16,6,774.2],true)
ramp([-440,-61,4,774.2],[-390,-18,29,770.75],true)
ramp([55,-385,-350.9,770.66],[70,-375,-342,769.5])
ramp([70,-375,-342,769.5],[125,-367,-340,763.18])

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
