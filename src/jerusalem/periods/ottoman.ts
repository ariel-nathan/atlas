import { ll } from '../period.ts'
import type { Ground } from '../types.ts'
import type { Period } from '../period.ts'
import { place, survey } from './ottoman/survey.ts'
import { podium, routes, zones } from './ottoman/plan.ts'
import { shrine, rock } from './ottoman/rock.ts'
import { courts, western, southCourt, qibli, cotton, cottonHall, cottonFooting, cottonPads } from './ottoman/haram.ts'
import { aqueductBridge, nazir, southernFountain } from './ottoman/water.ts'
import { church, muristan } from './ottoman/church.ts'
import { damascus } from './ottoman/damascus.ts'
import { entrance, lodge, lodgeFooting } from './ottoman/lodge.ts'
import { threshold, bearing, gateFooting, valleyGrade } from './ottoman/north.ts'
import { eastern, jaffa, sahira, southOpening, westCourt, zion } from './ottoman/gates.ts'
import { ascent, james, kidron, mary, nabiDaud, prayerHall, salahiyya } from './ottoman/town.ts'
import { cross } from './ottoman/cross.ts'

const ottoman: Period & { grade: (base: Ground) => Ground } = {
  id: 'ottoman', issue: 'ATLAS-0015', year: 1541, style: 'ottoman',
  name: 'Süleyman’s Jerusalem',
  summary: 'A new limestone circuit encloses the city and leaves Mount Zion outside. Six public fountains mark the road from Bethlehem and streets around the eastern sanctuary.',
  evidence: 'Wall inscriptions, court records and surviving buildings anchor this view. The 1865 survey helps align older streets. House plots, villages and lost roof shapes are estimates.',
  changes: [
    'The city wall now runs past the gardens south of St James.',
    'Grey metal and older mosaics cover the Dome of the Rock.',
    'An open timber cone and a tall belfry rise above the Holy Sepulchre.'
  ],
  pads: [
    ...cottonPads,
    { outline: podium, altitude: 739 },
    // Keep the approach and bridge apron level above seasonal water.
    { outline: [survey(598,2815),survey(694,2780),survey(702,2800),survey(606,2836)], altitude: 731.6 },
    // Al-Wad meets the lower gate 6.4 m beneath the eastern court.
    // The crossing lane begins its climb to the west. See the Wilson
    // street levels in the brief. Keep the terraces close to the junction.
    { outline: [[199,-114],[208,-115],[212,-99],[212,-80],[203,-79],[201,-97]], altitude: 732.6 },
    { outline: [[193,-96],[198,-97],[199,-89],[194,-88]], altitude: 733.58 }
  ],
  routes, zones, grade: valleyGrade,
  landmarks: [
    place('rock','Dome of the Rock',rock,34,116,.56,
      'Mosaics still cover the upper walls below a lead roof. The first dated Ottoman tile band belongs to 1545–46. The glass colors and pattern are estimates.',
      shrine),
    place('sepulchre','Church of the Holy Sepulchre',survey(1160,1897),36,145,.095,
      'The timber cone opens to the sky. A taller bell tower stood beside the twin portal before mid-century damage. Its lost upper stages are conjectural.',
      church,.104),
    place('jaffa','Bab al-Khalil • Jaffa Gate',survey(855,2203),10.3,45,-2.26,
      'A recessed stone arch faces the approach from Jaffa and Hebron. Its inscription dates this doorway to 945 AH, or 1538–39.',
      jaffa,-2.87),
    place('qibli','Al-Aqsa • southern hall',qibli,29,157,-2.64,
      'A taller middle aisle leads from the seven-bay porch to the dome. An account from around 1495 describes lead sheeting. The roof slopes are estimates.',
      southCourt),
    place('pool-fountain','Fountain of the Sultan’s Pool',survey(664,3088),4.8,14,.35,
      'This 1536 fountain on the Bethlehem road stood outside the city. Carved roundels flank the niche above a stone basin.',
      southernFountain,.08),
    Object.assign(place('damascus','Bab al-Amud • Damascus Gate',threshold,21.2,63,-2.25,
      'Beyond the newly carved façade of 1537–38, two turns lead down to a fork in the street. The paving levels follow a later survey.',
      damascus,bearing), { footing: gateFooting }),
    Object.assign(place('lulu','Lu’lu’iyya lodge',entrance,4.5,38,-1.27,
      'The Lu’lu’iyya lodge already stood by the older gate. Five steps lead past a small vaulted chamber. The far wing is an estimate before repairs in 1543–44.',
      lodge), { footing: lodgeFooting }),
    Object.assign(place('cotton','Cotton Merchants’ street',cotton,10,51,1.24,
      'Two flights descend from the court to thirty skylit bays. A new fountain stands by the four steps up from the valley street. The exact step heights are estimates.',
      cottonHall), { footing: cottonFooting }),
    place('qaytbay','Qaytbay’s fountain and school',western,11,86,1.68,
      'The carved stone dome of a Mamluk fountain stands in front of the two-storey Ashrafiyya. The school’s lost upper rooms are suggested in outline.',
      courts),
    place('nazir','Fountain of Bab al-Nazir',survey(1612,1786),7.9,22,.34,
      'At a bend in al-Wad, the fountain faces down the street. Its inscription dates it to 1537. The adjoining façades are illustrative.',
      nazir,.13),
    place('western-court','Courts beside Jaffa Gate',survey(916,2301),43,164,2.53,
      'Older limestone masses rise behind the western entrance. Records describe work here in 1531–32. The model omits the later tall minaret.',
      westCourt,-.07),
    place('james','Armenian Cathedral of St James',survey(1068,2558),21,94,-1.09,
      'A medieval dome rises behind the porch and its carved crosses. The adjoining community buildings are a reconstruction.',
      james,.07),
    place('synagogue','The old synagogue',survey(1380,2477),12,48,-1.2,
      'This low, two-aisled hall represents the site called the Ramban synagogue. Its connection with Nahmanides is uncertain. The later domed Hurva is absent.',
      prayerHall,.038),
    place('salahiyya','Salahiyya school',survey(2115,1418),20,80,-.92,
      'Saladin’s 1192 inscription records a school in the former church of St Anne. The model suggests the medieval shell before nineteenth-century restoration.',
      salahiyya,.22),
    place('asbat','Bab al-Asbat and Sitti Maryam',survey(2191,1503),11,47,2.11,
      'Paired animal reliefs decorate the eastern arch. Just inside, a simple stone recess marks the fountain near the bathhouse.',
      eastern),
    place('zion','Bab al-Nabi Daud • Zion Gate',survey(1154,2833),8.3,45,.61,
      'This 1540 opening leads from the gardens and upper houses towards Mount Zion, beyond the new wall.',
      zion,.12),
    place('nabi-daud','Nabi Daud and the Cenacle',survey(1088,3043),24,83,.7,
      'The vaulted upper room had become a mosque by 1524. The older complex remained outside the new circuit. Its courtyard and early minaret are approximations.',
      nabiDaud,-.15),
    place('sahira','Bab al-Sahira',survey(1720,1150),5.4,35,-2.57,
      'A modest arch on the north side overlooks the fields. It represents the earlier opening before later rebuilding.',
      sahira,-2.85),
    place('maghariba','Small gate above Siloam',survey(1806,2505),5.2,35,.43,
      'The narrow southern opening faces the cultivated spur and the descent towards Silwan. Later road widening changed its proportions.',
      southOpening,.15),
    place('bridge','Arches of the lower aqueduct',survey(649,2807),21,79,.81,
      'Older arches carried water across the upper end of the Sultan’s Pool. Four were found in excavations. The full row of nine follows a later account.',
      aqueductBridge,.352),
    place('muristan','Muristan courtyards',survey(1218,2067),31,118,.46,
      'Inside the old hospital quarter, low walls and fragments of vaults suggest long reuse. The specific distribution of ruins in 1541 is unknown.',
      muristan,.044),
    place('kidron','Rock memorials in the Kidron',survey(2471,2149),36,132,-1.23,
      'A flaring stone cap and a pyramid distinguish two much older memorials on the eastern slope. Their names are traditional associations.',
      kidron),
    place('mary','Tomb of Mary • stair portal',survey(2576,1595),11.4,41,.17,
      'The upper church was gone by 1541. Layered pointed arches mark the descent from a small courtyard to the surviving crypt.',
      mary,-.24),
    place('ascent','Ascension shrine at al-Tur',ll(35.24505,31.7789),21,69,-1.13,
      'The hilltop shrine preserves an octagonal medieval form. The repaired enclosure and small domed roof are shown schematically.',
      ascent,.15),
    place('cross','Georgian Monastery of the Cross',ll(35.2082523,31.7720294),42,92,.96,
      'An Ottoman decree names this monastery in 1538. The domed church has three eastern apses. The older roof and court buildings are estimates before repairs in 1643–44.',
      cross)
  ]
}

export default ottoman
