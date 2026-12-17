import { ll } from '../period.ts'
import type { Ground } from '../types.ts'
import type { Period } from '../period.ts'
import { place, survey } from './eighteenth/survey.ts'
import { podium, routes, zones } from './eighteenth/plan.ts'
import { shrine, rock } from './eighteenth/rock.ts'
import { courts, western, southCourt, qibli, cotton, cottonHall, cottonFooting, cottonPads } from './eighteenth/haram.ts'
import { aqueductBridge, nazir, southernFountain } from './eighteenth/water.ts'
import { church, muristan } from './eighteenth/church.ts'
import { damascus } from './eighteenth/damascus.ts'
import { entrance, lodge, lodgeFooting } from './eighteenth/lodge.ts'
import { threshold, bearing, gateFooting, valleyGrade, imaretEdge, nazirEdge, shurbajiEdge, khalidiEdge } from './eighteenth/north.ts'
import { eastern, jaffa, sahira, southOpening, westCourt, zion } from './eighteenth/gates.ts'
import { ascent, james, kidron, mary, nabiDaud, salahiyya } from './eighteenth/town.ts'
import { budayri, khalidi, shurbaji } from './eighteenth/sabil.ts'
import { hurva, imaret, mawlawi, ramban, saviour, sephardi } from './eighteenth/precincts.ts'
import { cross } from './eighteenth/cross.ts'
import { elias, orchard, samwil } from './eighteenth/hills.ts'

const eighteenth: Period & { grade: (base: Ground) => Ground } = {
  id: 'eighteenth', issue: 'ATLAS-0030', year: 1800, style: 'ottoman',
  name: 'Jerusalem before the fire',
  summary: 'The Holy Sepulchre still has an open timber roof. From the Latin convent, the view crosses crowded terraces to the blue tiles and lead dome of the eastern shrine.',
  evidence: 'A print published in 1799 records the skyline. Inscriptions and architectural studies date the new foundations. The 1865 survey helps align older streets. House plots and garden limits are estimates.',
  changes: [
    'A shortened bell tower stands beside the Holy Sepulchre.',
    'A pointed minaret rises beside Jaffa Gate.',
    'A two-storey orchard house stands apart on the northeastern ridge.'
  ],
  pads: [
    ...cottonPads,
    { outline: podium, altitude: 739 },
    // The seasonal pool is several metres lower than the bridge apron.
    { outline: [survey(598,2815),survey(694,2780),survey(702,2800),survey(606,2836)], altitude: 731.6 },
    // Al-Wad meets the lower gate 6.4 m beneath the eastern court.
    // The crossing lane begins its climb to the west. See the Wilson
    // street levels in the brief. Keep the terraces close to the junction.
    { outline: [[199,-114],[208,-115],[212,-99],[212,-80],[203,-79],[201,-97]], altitude: 732.6 },
    { outline: [[193,-96],[198,-97],[199,-89],[194,-88]], altitude: 733.58 }
  ],
  routes, zones, grade: valleyGrade,
  landmarks: [
    place('sepulchre','Church of the Holy Sepulchre',survey(1160,1897),36,108,-.23,
      'An opening admits light to the rotunda. Work in 1719 renewed the timber roof and shortened the damaged bell tower. Fire would destroy the cone in 1808.',
      church,.104),
    Object.assign(place('imaret','Haseki Sultan’s courtyards',survey(1539,1869),36,86,-2.74,
      'Built from 1552 to about 1557, the foundation joins two hillside lanes. The kitchen faces a northern court. Arcades surround the southern court. The lost wings are estimates.',
      imaret,.137), { footing: imaretEdge }),
    place('rock','Dome of the Rock',rock,34,109,.59,
      'Blue tiles cover the upper walls below a lead dome. Dated work on the drum and octagon spans 1545–52. The tile patterns and distribution of later repairs are approximate.',
      shrine),
    place('western-court','Minaret beside Jaffa Gate',survey(916,2301),43,121,-.66,
      'A restoration of the minaret is recorded in 1655. Its slender profile above the older limestone court resembles the earlier form of the shaft on Mount Zion.',
      westCourt,-.07),
    place('orchard','Karm al-Khalili',survey(1927,907),24,54,.64,
      'An isolated stone house stood among vines and olives from 1711. The survey shows a small block and yard. A local story remembers a pine near the house.',
      orchard,-.16),
    place('saviour','St Saviour’s terraces',survey(829,1797),30,75,-1.97,
      'Cassas placed the church roofs in the middle of his view from the Latin convent. Its earlier chapel, workshops, garden and shaded terrace are reconstructed in outline.',
      saviour,.176),
    Object.assign(place('shurbaji','Al-Shurbaji fountain',survey(1321,1469.3),6.8,14,2.94,
      'Two grilles face the fork in the street just inside Damascus Gate. Red and pale arch stones and a shallow dome distinguish this small room endowed in 1685.',
      shurbaji,-3.02), { footing: shurbajiEdge }),
    place('mawlawi','Al-Mawlawiyya lodge',survey(1459,1339),14,42,.48,
      'A minaret and an upper hall were added to this lodge in 1586–87. A much later earthquake damaged both. The shallow roof and the height of the shaft are estimates.',
      mawlawi,.11),
    place('hurva','The ruined Hurva yard',survey(1393,2426),19.2,51,.31,
      'After damage in the early 1720s this site became known as the ruin. Broken walls suggest the lost enclosure. The great synagogue dome would come in the nineteenth century.',
      hurva,.052),
    place('sephardi','Four Sephardi synagogues',survey(1414,2538),15.2,45,-.96,
      'Four low halls adjoin each other here. The last two probably date to the eighteenth century. Their roofs before repairs in 1835 are conjectural.',
      sephardi,.12),
    place('budayri','Mustafa Agha’s fountain',survey(1789,1818),4.6,6.55,-.36,
      'Three horseshoe arches cover a single stone trough at the corner of a raised prayer terrace. This small fountain of 1740–41 is also called al-Budayri.',
      budayri,.17),
    Object.assign(place('khalidi','Al-Khalidi fountain',survey(1697,2120),5.4,11.4,-.24,
      'A room adapted in 1713 stands at the head of a stepped lane. A pair of openings faces Chain Street. The recess is about 70 cm deep. The trough is conjectural.',
      khalidi,.233), { footing: khalidiEdge }),
    place('qibli','Al-Aqsa • southern hall',qibli,29,153,-2.64,
      'Seven porch arches open into the congregational hall. The high central aisle leads to the dome. The side roofs follow early descriptions of timber and lead.',
      southCourt),
    Object.assign(place('damascus','Bab al-Amud • Damascus Gate',threshold,21.2,55,-2.25,
      'The gate of 1537–38 opens from a sloping approach. Two turns lead into a descending street. Al-Shurbaji’s fountain faces the fork. The grades are estimates.',
      damascus,bearing), { footing: gateFooting }),
    Object.assign(place('lulu','Lu’lu’iyya lodge',entrance,4.5,38,-1.27,
      'A fluted arch and five steps lead to the old lodge. I show the two rooms across its planted court with Ottoman fronts. The date of these walls is uncertain.',
      lodge), { footing: lodgeFooting }),
    place('jaffa','Bab al-Khalil • Jaffa Gate',survey(855,2203),10.3,38,-2.37,
      'An inscription dates this recessed arch to 1538–39. The street turns through it. The later broad roadway beside the western courts has yet to be opened.',
      jaffa,-2.87),
    Object.assign(place('cotton','Cotton Merchants’ street',cotton,10,42,1.24,
      'Two flights descend through the Mamluk portal to a street lit by thirty roof openings. Four steps rise from the valley street to its western arch. Step heights are estimates.',
      cottonHall), { footing: cottonFooting }),
    place('qaytbay','Qaytbay’s fountain and school',western,11,81,1.68,
      'The high carved dome of the fountain stands in front of the Ashrafiyya. The lost upper rooms of the school are shown in outline.',
      courts),
    Object.assign(place('nazir','Fountain of Bab al-Nazir',survey(1612,1786),7.9,20,.39,
      'A fountain dated 1537 faces down the valley street near the foot of the climb to the Haseki Sultan foundation. The attached room is approximate.',
      nazir,.13), { footing: nazirEdge }),
    place('james','Armenian Cathedral of St James',survey(1068,2558),21,94,-1.09,
      'The stone porch shelters an older domed church. Inside, glazed tiles made at Kütahya in 1718–19 had found a home here. Nearby wings are estimates.',
      james,.07),
    place('synagogue','Former Ramban hall',survey(1380,2470),12.4,43,-1.21,
      'The old synagogue here closed in 1586. Low vaults suggest the earlier hall beside the ruined yard. Its survival and use in 1800 are uncertain.',
      ramban,.038),
    place('salahiyya','Salahiyya school',survey(2115,1418),20,62,-1.14,
      'A school founded in 1192 occupied the medieval church of St Anne. The shell is shown before the nineteenth-century restoration. Its state of repair is uncertain.',
      salahiyya,.22),
    place('asbat','Bab al-Asbat and Sitti Maryam',survey(2191,1503),11,37,1.91,
      'Pairs of animals in relief flank the arch towards the Mount of Olives. A small stone recess inside marks the fountain by the bathhouse.',
      eastern),
    place('zion','Bab al-Nabi Daud • Zion Gate',survey(1154,2833),8.3,34,.61,
      'The road from the convent gardens leads through an opening dated to 1540 towards the old buildings on Mount Zion.',
      zion,.12),
    place('nabi-daud','Nabi Daud and the Cenacle',survey(1088,3043),24,65,.7,
      'Early drawings suggest a taller shaft here before damage in the 1830s. I estimate about ten metres of minaret above the roof beside the vaulted upper room.',
      nabiDaud,-.15),
    place('sahira','Bab al-Sahira',survey(1720,1150),5.4,25,2.12,
      'A small arch faces east, to one side of the wall. The entrance changed in a later rebuilding. Whether it stood open in 1800 is unknown.',
      sahira,-2.85),
    place('maghariba','Small gate above Siloam',survey(1806,2505),5.2,26,.43,
      'A narrow southern arch overlooks cultivated slopes descending towards Silwan. A later road would change the scale of this opening.',
      southOpening,.15),
    place('pool-fountain','Fountain of the Sultan’s Pool',survey(664,3088),4.8,14,.35,
      'The road to Bethlehem passes a fountain of 1536 on the southern dam. Carved roundels frame the niche above the trough.',
      southernFountain,.08),
    place('bridge','Arches of the lower aqueduct',survey(649,2807),21,53,.45,
      'A Mamluk bridge spans the upper end of the pool. Four arches were excavated. The nine visible here follow a later account. Their exposed height is uncertain.',
      aqueductBridge,.352),
    place('muristan','Muristan courtyards',survey(1218,2067),31,96,.46,
      'Fragments of vaults and open plots occupy much of the former hospital precinct. Later work changed the ground. The distribution of ruins is approximate.',
      muristan,.044),
    place('kidron','Rock memorials in the Kidron',survey(2471,2149),36,83,-1.25,
      'A flared stone cap and a pyramid mark two much older memorials in the rocky valley. Their familiar names reflect traditional associations.',
      kidron),
    place('mary','Tomb of Mary • stair portal',survey(2576,1595),11.4,41,.17,
      'A low court leads to nested arches over the stairs down to the crypt. The upper church had disappeared centuries earlier.',
      mary,-.24),
    place('ascent','Ascension shrine at al-Tur',ll(35.24505,31.7789),21,52,-1.13,
      'The octagonal shrine stands on the Mount of Olives among village plots and orchards. Its repaired enclosure and small domed roof are schematic.',
      ascent,.15),
    place('samwil','Nabi Samwil',ll(35.18021,31.83281),25,58,1.23,
      'The minaret above the hilltop sanctuary dates to 1730. An entrance on the east leads towards the main hall. The upper profile predates later repairs and is approximate.',
      samwil,.13),
    place('cross','Monastery of the Cross',ll(35.2082523,31.7720294),42,92,.96,
      'The central church bears traces of repairs in 1643–44. Its dome rises above three smaller caps. The court wings are estimates. The school and bell tower came in the nineteenth century.',
      cross),
    place('elias','Mar Elias monastery',ll(35.21112,31.73472),27,66,-1.12,
      'A compact group of rooms and courtyards overlooks the Bethlehem road. The church is on the ground floor. The upper storeys are a proposal.',
      elias,-.08)
  ]
}

export default eighteenth
