import type {Period} from '../period.ts'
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
  landmarks:[...gates,...precinct,...oldCity,...outskirts,mamillaStop],
  zones,buildings,routes,
  pads:[
    {outline:enclosure,altitude:739},
    {outline:[[-641,1067],[-584,1065],[-576,1189],[-634,1191]],altitude:747},
    mamillaBed
  ]
}

export default clocktower
