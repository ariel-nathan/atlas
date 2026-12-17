import type {Period} from '../period.ts'
import {railwayStops,railwayPad} from './railway/terminus.ts'
import {colony} from './railway/colony.ts'
import {jaffaRoad} from './railway/roads.ts'
import {gates} from './railway/gate.ts'
import {precinct} from './railway/court.ts'
import {oldCity} from './railway/oldcity.ts'
import {outskirts} from './railway/outskirts.ts'
import {mamillaStop,mamillaBed} from './railway/mamilla.ts'
import {zones,buildings,routes,enclosure} from './railway/plan.ts'

const railway:Period={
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
    // Wilson gives 2528.2 feet outside the gate and 2528 in the hotel street.
    {outline:[[-374,27],[-351,13],[-318,21],[-295,18],[-245,7],[-216,17],
      [-211,36],[-246,41],[-277,46],[-304,57],[-323,68],[-339,68],[-358,50],[-374,43]],
      altitude:770.58},
    railwayPad,
    mamillaBed
  ]
}

export default railway
