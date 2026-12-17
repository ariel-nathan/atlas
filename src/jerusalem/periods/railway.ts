import type {Period} from '../period.ts'
import {valleyGrade} from './railway/valley.ts'
import {northPads} from './railway/north.ts'
import {railwayStops,railwayPad} from './railway/terminus.ts'
import {colony} from './railway/colony.ts'
import {jaffaRoad} from './railway/roads.ts'
import {gates} from './railway/gate.ts'
import {precinct} from './railway/court.ts'
import {oldCity} from './railway/oldcity.ts'
import {outskirts} from './railway/outskirts.ts'
import {mamillaStop,mamillaBed} from './railway/mamilla.ts'
import {zones,buildings,routes,enclosure} from './railway/plan.ts'

const railway:Period & {grade:typeof valleyGrade}={
  grade:valleyGrade,
  id:'railway',
  issue:'ATLAS-0031',
  year:1898,
  style:'late-ottoman',
  name:'Jerusalem by rail',
  summary:'In early November 1898 carriages pass through a new opening beside Jaffa Gate. Across the valley a railway station faces the gardens and tiled roofs of the German Colony.',
  evidence:'A map from 1894–95, Schick’s report of the road works and photographs from the visit of Wilhelm II guide this view. The train, smaller lanes, ordinary houses and seasonal water levels are estimates.',
  changes:[
    'Metre-gauge tracks now link the city to Jaffa.',
    'A carriage road skirts the old bent entrance at Jaffa Gate.',
    'The Church of the Redeemer opened on 31 October.'
  ],
  landmarks:[...railwayStops,...colony,...gates,jaffaRoad,...oldCity,...precinct,...outskirts,mamillaStop],
  zones,buildings,routes,
  pads:[
    {outline:enclosure,altitude:739},
    ...northPads,
    // Wilson gives 2528.2 feet outside the gate and 2528 in the hotel street.
    {outline:[[-374,27],[-351,13],[-318,21],[-295,18],[-245,7],[-216,17],
      [-211,36],[-246,41],[-277,46],[-304,57],[-323,68],[-339,68],[-358,50],[-374,43]],
      altitude:770.58},
    // Wilson’s 2544 ft spot lies on the lane west of the hotel. Narrow
    // contours distribute the climb between the marked elevations.
    {outline:[[-321,17.1],[-300,17.1],[-301,17.9],[-321,17.9]],altitude:770.97},
    {outline:[[-325,12.1],[-302,12.1],[-302,12.9],[-325,12.9]],altitude:771.78},
    {outline:[[-325,7.1],[-302,7.1],[-302,7.9],[-325,7.9]],altitude:772.62},
    {outline:[[-325,2.1],[-303,2.1],[-303,2.9],[-325,2.9]],altitude:773.57},
    {outline:[[-341,15],[-317,14],[-301,14],[-301,16],[-314,16],[-336,16]],altitude:771.34},
    {outline:[[-350,9],[-302,9],[-302,11],[-350,11]],altitude:772.19},
    {outline:[[-354,4],[-302,4],[-302,6],[-354,6]],altitude:773.05},
    {outline:[[-356,-1],[-303,-1],[-303,1],[-356,1]],altitude:774.16},
    {outline:[[-328,-3.5],[-303,-3.5],[-303,-2],[-328,-2]],altitude:774.78},
    {outline:[[-356,-11],[-332,-14.6],[-305,-11],[-305,-6],[-332,-6],[-356,-6]],altitude:775.41},
    {outline:[[-357,-21],[-349,-21],[-321,-20],[-321,-18],[-357,-18]],altitude:776.72},
    {outline:[[-295,-1],[-243,-1],[-243,1],[-295,1]],altitude:771.67},
    {outline:[[-295,-6],[-245,-6],[-245,-4],[-295,-4]],altitude:772.51},
    // Wilson’s lane rises from 2537 to 2540 ft behind the hotel.
    // Two short transitional grades lead up to the shared terrain.
    {outline:[[-296,-23],[-281,-24],[-220,-29],[-219,5],[-236,1],[-245,-9],[-279,-10],[-296,-11]],altitude:773.28},
    {outline:[[-308,-52],[-264,-49],[-259,-30],[-297,-28]],altitude:774.19},
    {outline:[[-314,-65],[-270,-66],[-264,-55],[-309,-57]],altitude:776.43},
    {outline:[[-317,-78],[-278,-77],[-270,-71],[-314,-70]],altitude:779.05},
    railwayPad,
    mamillaBed
  ]
}

export default railway
