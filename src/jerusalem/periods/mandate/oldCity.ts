import { chain, exit, valley } from './valley.ts'
import type { Trace, Zone } from '../../period.ts'
import { amud, city, metres, plot, read } from './survey.ts'

// Keep the western face straight over the historic prayer pavement.
export const court = [889,526, 1227,495, 1280,980, 990,1032, 903,554, 889,555]
export const lane = [910,885, 960,869, 974,945, 921,955]
export const pads = [
  {outline:read(city,court),altitude:739},
  // Warren and Conder, Jerusalem (1884), p. 187 gives 2,392.5 ft at the paving.
  {outline:read(city,lane),altitude:729}
]

export function oldCity(zones:Zone[], routes:Trace[]) {
  const {land,homes,line,wall} = plot(city,zones,routes)

  // Street fronts. The east side of the Armenian compound and some large
  // gardens inside the walls read very differently from the continuous souqs.
  homes('Christian Quarter · patriarchates and lanes','dense',.96,2,.11,
    118,750, 109,709, 161,647, 142,620, 272,540, 300,571, 463,436,
    545,352, 593,391, 607,624, 615,766, 617,896, 473,904, 310,899)
  homes('Muslim Quarter · from Damascus Gate to the Chain','dense',.96,2,.15,
    555,344, 654,246, 747,247, 775,242, 1022,194, 1043,152, 1127,149,
    1195,204, 1213,487, 887,519, 892,558, 902,579, 951,850,
    797,883, 646,908, 625,899, 620,762, 611,615, 598,386)
  homes('Armenian Quarter · convents and houses','dense',.86,2,.05,
    394,921, 464,917, 608,938, 601,1087, 587,1327, 495,1350,
    316,1347, 315,1056, 357,1045, 394,975)
  homes('Jewish Quarter · lanes around Beit Ya’akov','dense',.96,2,.1,
    617,918, 802,894, 835,991, 862,1041, 851,1112, 819,1186,
    729,1239, 645,1262, 604,1208, 610,1081)
  homes('Mughrabi Quarter · courtyard houses','dense',.95,1.6,.16,
    811,894, 954,859, 973,975, 938,988, 933,1026, 894,1019, 883,979, 841,985)
  homes('Mount Zion · abbey and neighbouring courts','residential',.79,2,.1,
    391,1449, 485,1404, 506,1375, 577,1381, 574,1551, 476,1556, 436,1539, 388,1498)
  homes('Harat al-Annab','dense',.82,1.6,-.14, 143,1166, 229,1178, 206,1247, 127,1232)
  homes('Mamilla · last blocks by the gate','dense',.9,2.3,-.52,
    8,810, 108,833, 244,909, 231,962, 126,899, 7,866)
  homes('Jaffa Road · old frontages','dense',.88,2.4,-.76,
    22,676, 89,751, 249,898, 197,862, 111,821, 18,748)

  land('Haram al-Sharif / Temple Mount','square',...court)
  land('Homes facing the Western Wall','open',...lane)
  land('Small holdings south of Bab al-Maghariba','grove',869,1026, 974,1013, 996,1108, 887,1137)
  land('Ground inside the south wall','open',991,1035,1092,1016,1100,1098,993,1115)
  land('Houses and courtyards below the Chain','square',813,904,827,902,839,936,822,940)
  land('St Anne and the pools','garden',1066,323,1192,300,1208,413,1090,434)
  land('Birkat Isra’il · former basin','open',1096,448,1214,437,1218,495,1101,504)
  land('Open plots by Herod’s Gate','open',689,246,867,195,956,179,971,218,839,255,729,259)
  land('Inside the north-east corner','open',1125,132,1182,105,1194,203,1145,193)
  land('Courts of the Holy Sepulchre','square',451,676,527,661,556,712,542,742,513,764,459,755)
  land('Muristan · lanes and fountain','square',489,787,544,787,557,762,559,864,493,865)
  land('Redeemer cloister','square',557,765,608,759,611,813,560,820)
  land('Patriarchate court','square',319,681,404,655,411,676,338,708)
  land('Hezekiah’s Pool · basin','open',402,825,448,816,451,896,406,897)
  land('Franciscan gardens','garden',344,608,390,617,390,648,353,650)
  land('Land by the Latin Patriarchate','garden',137,666,199,623,217,676,160,727)
  land('Citadel precinct','open',252,933,347,910,401,958,392,1056,263,1060)
  land('Jaffa Gate approach','square',231,912,302,906,371,908,356,924,291,952,251,969)
  land('Christ Church garden','garden',454,1001,515,1000,514,1044,453,1045)
  land('Armenian seminary grounds','garden',317,1107,397,1108,390,1271,315,1284)
  land('Armenian gardens by the wall','garden',313,1287,515,1282,508,1344,313,1347)
  land('South of St James','open',400,1102,504,1080,509,1184,401,1193)
  land('Approach to Zion Gate','open',593,1220,717,1209,733,1243,668,1308,593,1331)
  land('Zion cemeteries','cemetery',302,1365,486,1369,480,1415,390,1436,382,1509,441,1575,343,1541,295,1494)
  land('Terraces above Siloam','grove',604,1377,799,1307,907,1217,1021,1182,960,1350,851,1448,602,1484)
  land('Sultan’s Pool · dry basin','open',127,1356,194,1352,202,1538,108,1541)
  land('Bab al-Rahma cemetery','cemetery',1203,111,1264,128,1276,353,1255,443,1301,723,1293,953,1284,982,1228,467)
  land('Notre Dame de France · garden', 'garden',67,471,199,419,238,503,132,583)
  land('Franciscan school above New Gate','open',241,581,304,568,316,617,253,634)
  const local=plot(metres,zones,routes)
  // Four roads meet beyond the curved steps. Separate the uncovered
  // approach from the much narrower pedestrian opening through the gate.
  local.land('Bab al-Amud · outer court','square',-120,-570,-96,-583,-73,-589,-56,-536,-85,-509)
  local.line('Damascus Gate · forecourt','street',13.6,-97,-571,-84,-551,-74.5,-534.5)
  local.line('Damascus Gate · steps and portal','lane',3.2,
    -74.5,-534.5,...amud(-1.3,12.75),...amud(-2,5.9),...amud(-2,-1.7),...amud(-10,-1.7),...exit)
  local.line('Jaffa Gate · pedestrian opening','lane',3.2,
    -346,35,-338,30,-333.53,27.87,-323.07,38.62,-317.5,44.34,-306,44)
  local.line('Jaffa Gate · carriage opening','street',8.8,
    -340,45,-330,53,-324,52.8,-318,50,-306,44,-285,35)
  local.land('Court above the Latin lane','square',-321,-33,-310,-47,-304,-42,-315,-28)
  land('Dormition and monastery grounds','open',404,1420,467,1421,476,1497,407,1495)
  land('North burial grounds','cemetery',576,46,665,51,713,109,685,130,610,121)

  // Leave breaks at the gates and the late Ottoman carriage opening.
  // The eastern enclosure and the citadel are modelled separately.
  // The wall meets the north corner of the gate, leaving the portal open.
  wall('Jaffa Gate to New Gate',2.7,11,285.6,913.5,122,758,111,754,110,730,97,710,142,655,116,620,136,607)
  wall('New Gate to Damascus Gate',2.7,11,147,600,270,527,300,560,375,499,368,493,484,404,478,389,505,366,516,376,546,351)
  wall('Damascus Gate to Herod’s Gate',2.7,11,578,326,603,303,597,297,652,239,682,226,733,238,772,230,775,211,815,200,817,193,829,196,883,184)
  wall('Herod’s Gate to St Stephen’s',2.7,11,896,180,1021,145,1015,137,1188,93,1196,98,1208,188,1206,193,1216,254,1214,327,1219,354,1217,419)
  wall('From St Stephen’s to the precinct',2.7,11,1221,438,1227,495)
  wall('Southern return to Dung Gate',2.7,10,1090,1017,1105,1105,955,1132)
  wall('Dung Gate to Zion Gate',2.7,10,940,1134,882,1140,846,1194,779,1227,776,1240,766,1246,761,1300,676,1323,674,1332,625,1344,622,1350,506,1366)
  wall('Zion Gate to the citadel',2.7,11,489,1361,472,1355,391,1354,391,1359,304,1356,306,1304,316,1304,307,1240,301,1240,301,1162,307,1160,312,1050)

  local.line('David Street · via Suwayqat Allun','lane',4.8,-285,35,-259,31,-232,27,-148,29,-54,24,-8,21,16,32)
  local.line('Chain Street · Tariq Bab es-Silsila','lane',4,16,32,...city(737,898),...city(798,891),...chain,...city(960,852))
  line('Street of the Jews','lane',3.7,644,914,638,984,613,1084,603,1207,592,1322)
  line('Souq el-Husur','lane',3.4,466,912,552,938,615,929,644,914)
  line('Street of the Armenian Patriarchate','street',6,352.8,912.9,384,932,394,963,402,1076,394,1165,397,1349,478,1356,497,1363,488,1414,436,1436)
  line('St James Lane','lane',3,394,1117,468,1092,508,1079,611,1085,723,1101,827,1062,854,1048)
  line('Harat el-Yahud cross street','lane',3,603,1133,655,1124,705,1132,721,1113,810,1084)
  line('Tanners’ approach','lane',3.4,636,978,726,952,823,925,845,982,888,974,925,980,930,1025,945,1132,957,1175)
  line('Bab al-Maghariba lane','lane',3.2,843,981,861,960,886,970,931,976,953,949,976,942)
  line('Turning to the Western Wall','path',2.8,948,857,956,879,961,887)
  line('Zion and Ophel path','path',2.3,496,1371,581,1353,691,1323,758,1300,796,1241,959,1175,1093,1146,1210,1082,1327,958)
  line('Christian Quarter Road','lane',4.1,466,910,459,812,450,675,447,643,445,569)
  line('St Francis Road','lane',3.5,143,610,170,656,210,685,275,665,393,652,450,643)
  line('Patriarchate lane','lane',3.2,198,731,256,701,299,740,322.1,808.2)
  local.line('Latin Patriarchate lane','lane',4.1,-352,-73,-365,-62,-366,-54,-347,-37,
    -319,-10,-303,7,-289,29,-285,35)
  local.line('Greek Catholic Patriarchate lane','lane',3.41,
    -288,-68,-284,-35,-264.65,-11.45,-261,19,-259,31)
  line('Monastery of St George lane','lane',3,294,747,416,693,448,683)
  line('Muristan Street','lane',4.4,561,903,560,780,549,755,608,752,617,740)
  line('Muristan crossing','lane',3,458,820,520,821,560,819,620,810)
  line('South parvis approach','lane',3.2,520,824,549,755,506,756,505,731)
  local.line('North–south bazaars','lane',3.5,-7,21,-12,-112,-17,-244,-25,-368,-25,-458,-17,-457)
  line('Parallel bazaar','lane',2.8,627,898,627,804,624,742,617,666)
  local.line('From Damascus Gate to the Valley','lane',4.2,...valley,222,22,231,46,238,75,246,88)
  local.line('Via Dolorosa · east','lane',4,561,-427,485,-413,410,-395,237,-368,174,-353,108,-343,93,-332)
  local.line('Via Dolorosa · west','lane',3.2,134,-286,75,-275,18,-266,-16,-250,-71,-238,-127,-235,-167,-224)
  line('Herod’s Gate and Bab Hitta','lane',3.4,889,181,900,231,947,231,966,276,1063,270,1081,430,1088,510)
  local.line('North quarter cross street','lane',3.2,-17,-457,2,-468,16,-491,39,-520,
    54,-511,78,-499,92,-501,165,-515,242,-526,315,-543,382,-589)
  local.line('Bab al-Amud approach to Bab al-Atim','lane',3.2,
    9,-589,85,-507,132,-452,222,-414,237,-367,249,-308)
  local.line('Northern lane from the fork','lane',3.21,2,-468,48,-462,108,-441,184,-423,222,-414)
  local.line('Bab an-Nadhir','lane',3.2,-13,-193,78,-209,140,-221,180,-227,238,-234,273,-239)
  local.line('Bab al-Hadid','lane',3,197,-156,212,-159,227,-157,248,-146,287,-154)
  local.line('Cotton merchants’ street','lane',3.4,63,-64,141,-76,207.5,-89,250,-100,299,-113)
  line('Old road to St Stephen’s','street',5,1222,428,1385,397,1422,336)
}
