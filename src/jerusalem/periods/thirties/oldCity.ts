import { chain, exit, valley } from './valley.ts'
import type { Trace, Zone } from '../../period.ts'
import { amud, city, fixed, metres, plot, read } from './survey.ts'

// The lower pavement and the terrace share the same footprints and
// elevations as the 1945 scene. The older wall is visible between them.
export const court=[889,526,1227,495,1280,980,990,1032,903,554,889,555]
const lane=[910,885,960,869,974,945,921,955]
export const pads=[
  {outline:read(fixed,court),altitude:739},
  {outline:read(fixed,lane),altitude:729}
]

export function oldCity(zones:Zone[], routes:Trace[]) {
  const {land,homes,line,wall}=plot(city,zones,routes)
  // Salmon's 1936 edition. The garden and courtyard cutouts below
  // leave the dense hatching legible without closing the main squares.
  homes('Christian Quarter · New Gate','dense',.92,2,.12,
    93,566,177,519,234,476,262,515,330,454,379,438,388,511,396,646,270,689,
    212,630,156,653,137,624,86,660,106,606)
  homes('Christian Quarter · upper lanes','dense',.93,2.1,.086,
    390,411,450,339,505,302,539,355,553,556,426,588,408,633)
  homes('Patriarchates and parvis','dense',.94,2.1,.04,415,648,431,593,554,568,
    561,820,494,834,407,822)
  homes('Christian Quarter · below the patriarchate','dense',.95,2.3,.23,
    114,686,148,655,162,664,214,637,264,696,396,652,401,826,253,837)
  homes('From Bab al-Amud to Bab al-Sahira','dense',.91,1.9,.21,
    524,291,557,249,617,196,694,226,809,204,828,263,812,393,
    717,396,643,389,595,353,551,366)
  homes('Bab Hitta and the eastern churches','dense',.91,2,.08,
    826,209,905,187,909,145,1030,127,1105,184,1129,383,823,392,838,261)
  homes('Muslim Quarter · along the Valley','dense',.98,2.1,.13,
    550,370,596,360,646,399,713,406,745,529,754,600,789,805,
    576,838,556,565)
  homes('Muslim Quarter · western approaches','dense',.98,2.25,.16,
    726,403,882,398,896,467,822,490,899,787,791,807,765,598)
  homes('Along the Chain','dense',.96,2,.11,579,847,786,813,801,904,708,903,586,906)
  homes('Armenian Quarter · Patriarchate Street','dense',.91,1.86,.04,
    355,852,570,866,538,1092,443,1093,393,1014,350,1037)
  homes('Armenian Quarter · south of St James','dense',.88,1.78,.05,
    361,1099,542,1107,537,1237,479,1251,353,1249)
  homes('Jewish Quarter · courts around the two domes','dense',.96,2.25,.065,
    583,911,797,912,791,1073,659,1155,612,1160,544,1099)
  homes('Mughrabi Quarter · west of the pavement','dense',.98,1.75,.172,
    798,806,878,795,893,896,858,901,855,934,816,927)
  homes('Mount Zion · outside the gate','residential',.78,1.66,.046,
    350,1326,445,1308,516,1305,534,1416,479,1446,347,1414)
  homes('Harat al-Annab','dense',.88,1.4,-.24,113,1073,195,1077,184,1151,101,1139)
  land('Haram al-Sharif / Temple Mount','square',810,476,1130,454,1192,903,913,957)
  zones.push({name:'Paved lane and adjacent houses',use:'open',points:pads[1].outline})
  land('Olives by Bab al-Maghariba','grove',809,966,896,937,908,1026,817,1024)
  land('South of the prayer hall','open',912,958,1013,942,1023,1024,911,1031)
  land('St Anne and the pools','garden',987,290,1114,274,1127,388,1003,399)
  land('Birkat Isra’il · former basin','open',1005,411,1130,399,1136,457,1009,468)
  land('Bab Hitta garden plots','garden',816,161,899,137,912,192,825,206)
  land('Open ground at the north wall','open',665,202,811,165,818,206,702,223)
  land('Ground east of the northern gardens','open',1027,90,1106,75,1111,179,1064,150)
  land('North of the parvis','square',434,620,510,614,538,646,483,686,420,677)
  land('Muristan · fountain square','square',457,705,499,704,502,804,447,805)
  land('Cloister of the Redeemer','open',510,700,555,706,556,750,501,747)
  land('Greek Orthodox court','square',280,614,346,598,365,631,286,655)
  land('Hezekiah’s Pool','water',354,739,398,733,404,824,356,825)
  land('Franciscan gardens','garden',304,546,349,558,355,591,313,602)
  land('Northwest convent enclosure','garden',131,541,205,488,229,499,222,523,155,563)
  land('Latin Patriarchate forecourt','square',141,613,173,588,200,620,166,650)
  land('Forecourt of Damascus Gate','square',488,275,537,263,536,338,506,352,501,312)
  land('Market approach to Jaffa Gate','square',227,843,298,835,347,833,353,848,295,866,233,883)
  land('West of the Jaffa Gate arch','square',198,854,232,829,262,863,226,895)
  const local=plot(metres,zones,routes)
  // Four roads meet beyond the curved steps. Separate the uncovered
  // approach from the much narrower pedestrian opening through the gate.
  local.land('Bab al-Amud · outer court','square',-120,-570,-96,-583,-73,-589,-56,-536,-85,-509)
  local.line('Damascus Gate · forecourt','street',11.2,-97,-571,-84,-551,-74.5,-534.5)
  local.line('Damascus Gate · steps and portal','lane',3.2,
    -74.5,-534.5,...amud(-1.3,12.75),...amud(-2,5.9),...amud(-2,-1.7),...amud(-10,-1.7),...exit)
  local.line('Jaffa Gate · pedestrian opening','lane',3.2,
    -346,35,-338,30,-333.53,27.87,-323.07,38.62,-317.5,44.34,-306,44)
  local.line('Jaffa Gate · carriage opening','street',8.8,
    -340,45,-330,53,-324,52.8,-318,50,-306,44,-285,35)
  local.land('Court above the Latin lane','square',-321,-33,-310,-47,-304,-42,-315,-28)
  land('Citadel court and moat','open',240,891,276,867,334,842,361,901,312,984,225,982)
  land('Christ Church · enclosure','garden',400,917,449,914,448,971,407,970)
  land('Armenian seminary','garden',284,1021,351,1034,337,1165,279,1146)
  land('Armenian gardens along the wall','garden',279,1193,469,1204,468,1244,277,1251)
  land('South of St James','open',401,1010,453,1023,450,1091,401,1084)
  land('Zion Gate approach','open',446,1240,544,1190,564,1194,556,1249,456,1274)
  land('Zion cemeteries','cemetery',270,1275,414,1281,382,1326,340,1378,341,1412,254,1393)
  land('Dormition and adjoining courtyards','open',346,1319,463,1315,450,1382,365,1383)
  land('Terraces over Siloam','grove',569,1247,795,1110,946,1058,910,1287,736,1375,556,1367)
  land('Sultan’s Pool · dry basin','open',103,1245,169,1248,171,1437,85,1430)
  land('Bab al-Rahma cemetery','cemetery',1114,79,1160,62,1185,365,1164,393,1205,691,1238,827,1197,886,1159,482)
  land('Burial ground above the Kidron','cemetery',1204,128,1357,187,1356,308,1203,356)
  land('Damascus Gate · western open ground','garden',374,221,482,199,480,279,417,336,324,339)
  land('Northern burial ground','cemetery',421,37,518,13,588,103,524,103,524,60,447,82)

  // Breaks at the seven open gates. The walls of the precinct and
  // the west citadel are explicit masonry on separate meshes.
  wall('Jaffa Gate to New Gate',2.7,11,248.5,842.5,94,697,89,689,75,671,109,605,92,574,115,558)
  wall('New Gate to Damascus Gate',2.7,11,127,551,230,481,259,512,338,443,334,440,435,355,430,344,454,326,461,337,496,310)
  wall('Damascus Gate to Herod’s Gate',2.7,11,525,287,549,266,544,260,592,217,621,196,676,205,710,197,711,180,747,169,746,164,759,163,816,155)
  wall('Herod’s Gate to St Stephen’s',2.7,11,828,152,939,120,938,109,1106,68,1116,152,1119,159,1126,253,1131,306,1137,377)
  wall('From St Stephen’s to the precinct',2.7,11,1138,395,1142,449)
  wall('Southern return to Dung Gate',2.7,10,1005,937,1022,1024,876,1051)
  wall('Dung Gate to Zion Gate',2.7,10,867,1052,815,1060,780,1112,716,1144,704,1153,702,1208,621,1229,616,1239,561,1249,555,1256,461,1271)
  wall('Zion Gate to citadel',2.7,11,448,1270,429,1263,361,1259,345,1260,267,1259,272,1216,265,1211,264,1185,269,1184,269,1001,279,982)

  // Named roads and bazaars from the 1936 key. A label on a paper
  // plan can obscure the bends, so minor turns remain schematic.
  local.line('David Street','lane',4.3,-285,35,-259,31,-231,30,-194,30,-118,32,-11,22,15,37)
  local.line('Chain Street','lane',4,15,37,...city(675,831),...city(743,819),...chain,...city(864,791),...city(887,788))
  line('Street of the Jews','lane',3.3,586,848,585,877,565,905,551,990,539,1090,551,1177,536,1218)
  line('Armenian Patriarchate Street','street',5.8,340,841,362,882,365,945,358,1037,348,1164,351,1251,433,1260,454,1270,454,1296,391,1321)
  line('St James Street','lane',3.7,359,1034,372,1017,437,1014,462,1005,531,1000,557,1009,610,1010,628,1000,677,1006,762,985)
  line('Al-Husur','lane',3,426,843,483,866,549,859,586,848)
  line('Jews’ Quarter terrace','lane',3.25,541,1056,586,1054,633,1062,653,1051,731,1024,780,1000)
  line('Harat el-Maghariba approach','lane',3.21,585,879,662,879,729,863,764,904,810,892,838,896,877,882,903,877)
  local.line('From the Valley to Dung Gate','lane',4.1,...chain,222,22,231,46,238,75,
    ...city(822,918),...city(859,939),...city(870,1007),...city(871,1050),...city(878,1091))
  line('Pavement access','path',2.55,870,791,881,803,887,819)
  line('Franciscan Street','lane',3.1,121,554.5,138,581,179,541,205,592,257,599,313,587,405,553,437,541)
  line('Patriarchate Street','lane',3.5,256,598,246,651,267,682,270,690,283,743)
  local.line('Latin Patriarchate lane','lane',4.1,-352,-73,-365,-62,-366,-54,-347,-37,
    -319,-10,-303,7,-289,29,-285,35)
  local.line('Greek Catholic Patriarchate lane','lane',3.41,
    -288,-68,-284,-35,-264.65,-11.45,-261,19,-259,31)
  line('Christian Quarter Road','lane',3.9,429,843,416,799,406,673,405,608,407,527,424,482)
  line('St George Monastery lane','lane',3.3,265,690,381,664,402,659)
  line('Muristan lane','lane',3.6,504,838,504,698,534,695,563,682)
  line('Upper parvis lane','lane',2.98,411,719,433,698,501,706)
  line('Parvis approach','lane',3.76,440,803,438,740,421,719,430,696,458,694,458,677)
  local.line('Three souqs','lane',3.8,-6,29,-5,-58,-12,-173,-20,-295,-26,-373,-24,-457,-17,-457)
  line('Eastern bazaar','lane',2.3,574,834,573,774,570,718,572,675,563,621)
  local.line('Valley Street','lane',4.3,...valley)
  local.line('Via Dolorosa · east','lane',4.1,567,-425,526,-416,406,-413,235,-365,158,-351,108,-343,93,-332)
  local.line('Via Dolorosa · west','lane',3.47,134,-286,75,-275,23,-266,-17,-257,-77,-248,-127,-236,-157,-233)
  line('Herod’s Gate lane','lane',3.1,822,154,843,224,899,205,919,295,994,286,992,365,1001,396)
  local.line('Bab Hitta approach','lane',3.81,-17,-457,2,-468,16,-491,39,-520,
    54,-511,78,-499,92,-501,165,-515,242,-526,313,-543,378,-570)
  local.line('Al-Atim approach','lane',3.25,-17,-457,2,-468,48,-462,108,-441,184,-423,236,-411,
    251,-363,252,-342,246,-323)
  local.line('Bab an-Nadhir','lane',3.2,-13,-193,78,-209,140,-221,180,-227,238,-234,273,-239)
  local.line('Bab al-Hadid','lane',3,197,-156,212,-159,227,-157,248,-146,287,-154)
  local.line('Cotton merchants’ street','lane',3.4,63,-64,141,-76,207.5,-89,250,-100,299,-113)
  line('South of Zion Gate','path',2.1,454,1271,481,1319,590,1261,679,1218,745,1165,878,1091,1018,1035,1161,998,1232,904)
  line('To the Kidron','street',5.37,1138,386,1199,380,1267,365,1330,313)
}
