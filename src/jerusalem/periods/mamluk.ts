import {ll,type Period} from '../period.ts'
import {cottonFooting,cottonGate,cottonTurn,crossing,pick,site} from './mamluk/survey.ts'
import {pi} from './mamluk/stone.ts'
import {ashrafiyya,sabil} from './mamluk/qaytbay.ts'
import {upperCourt} from './mamluk/rock.ts'
import {asbat,chain,ghawanima,hadid,iron,mercy,northeast,northwest,qibli,tankiz} from './mamluk/haram.ts'
import {cotton,palace,threeLanes} from './mamluk/streets.ts'
import {muristan,sepulchre} from './mamluk/sepulchre.ts'
import {amud,house,khalil,synagogue,westCourt} from './mamluk/town.ts'
import {anne,ascent,cross,james,mary,zion} from './mamluk/abbeys.ts'
import {bridge,kidron} from './mamluk/valleys.ts'
import {kubakiyya,mamilla,reservoir,tilt,turba,southeast} from './mamluk/mamilla.ts'
import {pads,routes,zones} from './mamluk/plan.ts'

const city:Period={
  id:'mamluk',issue:'ATLAS-0023',year:1490,style:'mamluk',name:'Jerusalem under Qaytbay',
  summary:'Coloured stone entrances line the lanes west of the Haram. Across the city, an old tower still marks the road from the coast where much of the enclosing wall has fallen.',
  evidence:'Mujir al-Din measured the courts in the 1490s. Travellers, foundation inscriptions and excavations help date the buildings. House plots and the gaps in the walls are estimates.',
  changes:[
    'Three arches open high in the new Ashrafiyya school above the western portico.',
    'A timber cone over the Holy Sepulchre lets in rain and daylight.',
    'Beyond the old tower, gardens run up to the houses along a broken wall line.'
  ],
  landmarks:[
    site('rock','Dome of the Rock',pick(1961,1975),39,114,.55,upperCourt,
      'Mujir al-Din describes coloured mosaic outside and lead over the dome. Eight stairways reach this court. The small southern one on the west was new in the 1470s.',.143),
    site('sepulchre','Church of the Holy Sepulchre',pick(1160,1894),35,122,.18,sepulchre,
      'The eastern doorway is blocked. Above the porch the tall tower still has its upper levels and spire. A pilgrim’s print of 1486 helps recover their outline.',.092),
    site('jaffa','Bab al-Khalil · western entrance',pick(855,2203),9,42,-2.34,khalil,
      'The street from the Chain Gate reaches the coast road here. The old name survived the loss of much of the wall. The single arch is conjectural.',-2.34),
    site('ashrafiyya','Al-Madrasa al-Ashrafiyya',pick(1827,2054),11,56,1.174,ashrafiyya,
      'The striped porch belongs to Qaytbay’s school of 1482. Above it a lost upper hall looks into the court through three arches. The timber roof and lantern are inferred.',pi/2+.17),
    site('qaytbay','Sabil of Qaytbay',pick(1853,2050),4.2,27,1.08,sabil,
      'The inscription runs around all four faces. Three grilled windows and an eastern door sit beneath a carved stone dome. The square Naranj basin lies nearby.',.17),
    Object.assign(site('cotton','Cotton Hall · Suq al-Qattanin',cottonGate,10,40,1.29,cotton,
      'From the court, ten steps lead down to the striped gate. A second flight reaches the covered street, lit by thirty roof openings. The step heights and the gentle slope to al-Wad are estimates.',cottonTurn),
      {footing:cottonFooting}),
    site('qibli','Al-Aqsa · southern hall',pick(2006,2269),30,143,-2.62,qibli,
      'Seven porch arches lead to seven doors. The high timber roof and the two adjoining aisles were covered in lead. The four outer aisles had masonry vaults.',.143),
    site('western-court','West court and Tower of David',pick(916,2300),40,154,2.426,westCourt,
      'Large older blocks form the base of the high tower. Fourteenth-century work reshaped the court. Its ranges are approximate, especially along the south.',-.075),
    site('palace','Palace of Sitt Tunshuq',pick(1502,1822),15,69,-2.77,palace,
      'Three carved entrances climb the lane above al-Wad. Sitt Tunshuq founded this two-storey palace in the 1390s. Her domed tomb faces it across the street.',pi+.158),
    site('three-lanes','Three vaulted lanes',pick(1341,2060),12,135,1.21,threeLanes,
      'Three long roofs follow the old north–south road. Cross passages join the lanes. A letter from Jerusalem in 1488 describes streets lit through their vaults.',.045),
    site('damascus','Bab al-Amud · northern approach',pick(1249,1362),12,54,-2.4,amud,
      'The way from Nablus divides inside the northern entrance. Only fragments mark the old gateway here. How high they still stood is uncertain.',-2.44),
    site('chain','Chain Gate and Tankiziyya',chain,11,77,1.121,tankiz,
      'The school of 1328–29 rises beside two joined entrances. An octagonal opening admits light above the western gallery. David Street leads uphill from here.'),
    site('iron','Bab al-Hadid · Iron Gate',iron,7,62,1.209,hadid,
      'Rooms rise over the arches of the western portico. The openings separate the schools from the entrances to the court. The upper rooms are schematic.'),
    site('northwest','Ghawanima minaret',northwest,8,97,.645,ghawanima,
      'At the corner of two galleries a tall square shaft overlooks the court. The windows, projecting gallery and small cap suggest its profile before later repairs.'),
    site('northeast','Minaret by Bab al-Asbat',northeast,7,78,-.568,asbat,
      'The minaret beside the north arcade had a square shaft in this period. A later rebuilding gave it a cylindrical profile.'),
    site('mercy','Bab al-Rahma · Gate of Mercy',pick(2219,1813),10,42,1.216,mercy,
      'The double arch above the Kidron was already closed. The crest and the extent of exposed stone at its foot are uncertain.',pi/2+.105),
    site('muristan','Vaults of the Muristan',pick(1256,2112),26,105,.43,muristan,
      'Pointed arches, high roof openings and isolated piers evoke the old hospital quarter. Excavation confirms surviving vaults in the southeast. The rest is inferred.',.031),
    site('james','Armenian Cathedral of St James',pick(1066,2559),21,91,.331,james,
      'Three bays, an eastern group of apses and the central dome mark the medieval cathedral. The convent ranges around the forecourt are conjectural.',.036),
    site('synagogue','The old synagogue',pick(1378,2477),12,49,-1.135,synagogue,
      'Rebuilding followed the destruction of 1474. The two low aisles use the dimensions of the surviving hall. Its later association with Nahmanides is uncertain.',.037),
    site('salahiyya','Salahiyya school · St Anne',pick(2116,1419),19,72,-.987,anne,
      'An inscription above the west door records Saladin’s foundation of 1192. The school used a vaulted church with three apses and a low dome.',.13),
    site('house','Court near Bab al-Sahira',pick(1908,1118),9,43,.367,house,
      'A house beside the failing north wall reused older stone. Excavators found a court and vaulted space. The water opening and roof forms are suggestions.',.271),
    site('cenacle','Nabi Daud and the Upper Room',pick(1084,3044),19,78,.699,zion,
      'Franciscan buildings cluster around an upper hall on Mount Zion. Fragments standing nearby suggest the ruins of the much larger medieval basilica.',.05),
    site('bridge','Arches of the lower aqueduct',pick(650,2804),20,67,.786,bridge,
      'Excavators found four arches. A dedication visible in old photographs points to 1320. The nine spans shown here follow a much later description.',.35),
    site('mary','Stair portal of Mary’s tomb',pick(2578,1596),11,37,.371,mary,
      'The upper church was dismantled in the twelfth century. From this southern portal steps led down to the surviving church beneath the ground.',.107),
    site('kidron','Rock tombs in the Kidron',pick(2472,2149),34,117,-1.284,kidron,
      'A hollowed curve crowns the northern monument, a pyramid the southern. The familiar names Absalom and Zechariah reflect later tradition.'),
    site('ascent','Ascension shrine at al-Tur',ll(35.24505,31.7789),18,54,-1.127,ascent,
      'The larger church lay in ruins. The small octagonal shrine inside it still opened to the sky. Its dome was a seventeenth-century addition.',.18),
    site('kubakiyya','Turba al-Kubakiyya · Mamilla',turba,9,19,-2.10,kubakiyya,
      'A dome rises northeast of the pool. Two bent supports carry the arch over the northwest door. The inscription records a death in 1289.',southeast),
    site('mamilla','Mamilla Pool',reservoir,9,113,-.65,mamilla,
      'Mujir al-Din places this reservoir among the graves. Runoff feeds it in winter. Two flights descend at the southern corners, as in later surveys. The water level is an estimate.',tilt),
    site('cross','Monastery of the Cross',crossing,29,107,.739,cross,
      'An eleventh-century church stood at the heart of the Georgian monastery. Three apses face east. The dome was repaired in 1644, so its earlier shape and the low courts are estimates.')
  ],
  zones,routes,pads
}
export default city
