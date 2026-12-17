import type {District} from '../types.ts'
import {spring} from './karem/spring.ts'
import {john} from './karem/john.ts'
import {visit} from './karem/visit.ts'
import {gorny} from './karem/gorny.ts'

// Plan controls from © OpenStreetMap contributors, ODbL 1.0.
// See docs/research/jerusalem-karem.md for way versions and limitations.
const karem:District = {
  id:'karem',
  issue:'ATLAS-0039',
  name:'Ein Karem',
  summary:'At the foot of the mosque a spring feeds a stone trough. Across the valley the clock tower of St John faces two church terraces rising above the red roofs and cypresses.',
  observations:[
    'Three stone arches shade the spouts below the mosque.',
    'Pointed windows flank the 1895 portal of St John.',
    'Five gilded domes rise above the Visitation’s tiled roof.'
  ],
  landmarks:[
    {
      id:'ein-karem', name:'Mary’s Spring and mosque',
      lon:35.1612587, lat:31.7652409, clear:16, range:55, yaw:-2.65,
      note:'An 1883 survey records a spout and a place of prayer overhead. The court recalls the 1989 restoration. The position of the outlet is approximate.',
      build:spring
    },
    {
      id:'st-john-in-the-mountains', name:'St John in the Mountains',
      lon:35.1631574, lat:31.7678703, clear:31, range:123, yaw:-2.29,
      note:'Older walls survive within the Franciscan church. Look for the west portal dated 1895 and the clock below the open belfry. The crossing roof is conjectural.',
      build:john
    },
    {
      id:'church-of-the-visitation', name:'Church of the Visitation',
      lon:35.1578251, lat:31.7644512, clear:22, range:88, yaw:-2.64,
      note:'A stair climbs beside the two levels of Antonio Barluzzi’s church. The gold-framed landscape interprets the journey shown in Biagio Biagetti’s 1937 mosaic.',
      build:visit
    },
    {
      id:'gorny-cathedral', name:'All Saints Cathedral, Gorny',
      lon:35.1576827, lat:31.7631792, clear:18, range:81, yaw:-2.9,
      note:'The cathedral altar was consecrated in 2012. Four glazed drums and an open belfry carry gilded onion domes. The profiles and heights are estimates.',
      build:gorny
    }
  ]
}

export default karem
