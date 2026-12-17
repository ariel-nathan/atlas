import type {Period} from '../period.ts'
import {railwayStops,railwayPad} from './clocktower/terminus.ts'
import {colony} from './clocktower/colony.ts'
import {gates} from './clocktower/gate.ts'
import {precinct} from './clocktower/court.ts'
import {oldCity} from './clocktower/oldcity.ts'
import {outskirts} from './clocktower/outskirts.ts'
import {mamillaStop,mamillaBed} from './clocktower/mamilla.ts'
import {zones,buildings,routes,enclosure} from './clocktower/plan.ts'

const clocktower:Period={
  id:'clocktower',
  issue:'ATLAS-0017',
  year:1912,
  style:'late-ottoman',
  name:'Jerusalem under the clock',
  summary:'A four-faced clock rises over Jaffa Gate. Close streets inside the walls give way to new quarters along Jaffa Road and a railway terminus south of the valley.',
  evidence:'Maps, photographs and the 1912 guide locate the main landmarks. Ordinary houses, lanes and water levels are estimates. Mamilla stands dry. At Siloam only the small upper pool holds water.',
  changes:[
    'Carriages have a separate opening beside Jaffa Gate.',
    'A line of new neighborhoods follows Jaffa Road northwest.',
    'The tall roof of the Dormition church overlooks Mount Zion.'
  ],
  landmarks:[...gates,...precinct,...oldCity,...outskirts,...railwayStops,...colony,mamillaStop],
  zones,buildings,routes,
  pads:[
    {outline:enclosure,altitude:739},
    // Wilson gives 2528.2 feet outside the gate and 2528 in the hotel street.
    {outline:[[-374,27],[-351,13],[-318,21],[-295,18],[-245,7],[-216,17],
      [-211,36],[-246,41],[-277,46],[-304,57],[-323,68],[-339,68],[-358,50],[-374,43]],
      altitude:770.58},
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

export default clocktower
