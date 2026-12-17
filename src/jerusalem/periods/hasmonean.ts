import type { Period } from '../period.ts'
import type { Landmark } from '../types.ts'
import { baris, channel, corner, gihon, givati, houses, jason, kidron, palace, pottery,
  quarry, siloam, summit, zion, type Place } from './hasmonean/places.ts'
import { precinct, summitGrade } from './hasmonean/summit.ts'
import { fillGrade, fills, highHouse, newQuarter, northCourt, westernCorner } from './hasmonean/ridge.ts'
import { basinGrade, reservoirs, runnel, runnelGrade, spring, springGrade } from './hasmonean/water.ts'
import { ceramics, cliffGrade, cuttings, hezir, westernTomb } from './hasmonean/stone.ts'
import { zones, pads, buildings } from './hasmonean/land.ts'
import { southWall, zionGrade } from './hasmonean/zion.ts'
import { routes } from './hasmonean/paths.ts'

function stop(id: string,name: string,place: Place,clear: number,range: number,yaw: number,
  note: string,draw: Landmark['build'],footing?: (east: number,south: number) => number): Landmark {
  const {lon,lat} = place
  return {
    id: 'hasmonean-'+id,name,lon,lat,clear,range,yaw,note,...(footing ? {footing} : {}),
    build(m) {
      const previous = m.material
      m.material = 0
      m.push(0,0,0,place.yaw)
      draw(m)
      m.pop()
      m.material = previous
    }
  }
}

const period: Period = {
  issue: 'ATLAS-0026',
  id: 'hasmonean',
  year: -100,
  style: 'hasmonean',
  name: 'Hasmonean Jerusalem',
  summary: 'The Temple stands on the eastern hill. A stone circuit reaches across the valley and around a western ridge where houses still leave room for gardens.',
  evidence: 'Excavated walls and waterworks anchor the scene. The square Temple court follows one reading of later texts. The palace site, several tomb dates and most lanes are uncertain.',
  changes: [
    'Most of the eastern slope below the city wall is open ground.',
    'A track descends the central valley to the older dam at Siloam.',
    'A pottery yard occupies the western approach to the city.'
  ],
  landmarks: [
    stop('summit','The Temple and its courts',summit,79,249,1.97,
      'One proposal gives the Temple a square enclosure of 500 cubits by this date. The eastern line and the broad porch are reconstructions. The roofline is uncertain.',
      precinct,summitGrade),
    stop('baris','The Baris',baris,28,108,.54,
      'Josephus describes an older square building north of the Temple where ceremonial robes were kept. The position on this scarp and the surrounding court are conjectural.',
      northCourt),
    stop('west','The First Wall',corner,27,112,-1.97,
      'Projecting stone centres and dressed margins mark the western circuit. Part of the line was dismantled in antiquity. The date of that change remains open.',
      westernCorner),
    stop('palace','A possible royal court',palace,30,99,1.81,
      'A later account puts a Hasmonean palace high above the valley. No remains securely locate it. A court at Jericho suggests the scale of this possible residence.',
      highHouse),
    stop('houses','Houses on the western hill',houses,22,79,-.38,
      'A short wall of roughly dressed stone survives from this phase. Four groups of rooms and yards suggest how the western ridge might have filled in.',
      newQuarter),
    stop('quarry','The quarry beyond the wall',quarry,23,81,.34,
      'Quarry marks beneath the later Holy Sepulchre record work over a long period. The unfinished cuts and isolated spur suggest one stage in its changing use.',
      cuttings),
    stop('givati','The slope at Giv‘ati',givati,19,61,.74,
      'Layers of earth and broken pottery covered an earlier public building. Ash and oven fragments suggest later use of the slope. The layout of this yard is illustrative.',
      fills,fillGrade),
    stop('gihon','Terraces above Gihon',gihon,19,49,1.12,
      'Terrace walls and scattered agricultural remains suggest cultivated slopes outside the city. Older stones lie in the bank. The plants and the visible spring mouth are inferred.',
      spring,springGrade),
    stop('siloam','Water behind the old dam',siloam,23,136,.94,
      'A dam stood here centuries earlier. The broad steps above the lower hollow probably came later. The shoreline, water depth and appearance of the higher outlet remain uncertain.',
      reservoirs,basinGrade),
    stop('kidron','The cliff of Benei Hezir',kidron,18,66,-1.24,
      'Two columns frame a porch carved into the cliff. Some scholars place the tomb as early as the second century BCE. Others put its facade after this date.',
      hezir,cliffGrade),
    stop('jason','The tomb called Jason’s',jason,12,41,-.66,
      'Three courts lead to a single column beneath a pyramidal crown. The earliest use of this tomb is disputed. Its later inscriptions need not date the original porch.',
      westernTomb),
    stop('channel','A plastered hillside channel',channel,18,46,.95,
      'A potsherd beneath the channel suggests a date in the late second or first century BCE. It may have supplied plots above the Kidron. Its full course is unknown.',
      runnel,runnelGrade),
    stop('pottery','The pottery yard',pottery,19,58,.45,
      'At the western edge of the hills, excavators found the base of a pottery kiln, retaining walls and water installations. The clay dome and shelter are reconstructed.',
      ceramics),
    stop('zion','Stonework on Mount Zion',zion,22,72,-.46,
      'Quarry cuts underlie several short stretches of dressed stone. The projecting corner is probably Hasmonean. The height and extent of the connecting wall are conjectural.',
      southWall,zionGrade)
  ],
  zones,pads,routes,buildings
}

export default period
