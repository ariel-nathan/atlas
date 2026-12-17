import type { Trace, Zone } from '../../period.ts'
import { city, hills, metres, north, plot, south, town, west } from './survey.ts'

export function outer(zones:Zone[],routes:Trace[]) {
  // Read the coloured road lines independently of the municipal boundary.
  // The dark stipple in the Old City is replaced by the larger-scale plan.
  const {land,homes,line} = plot(town,zones,routes)
  const local=plot(metres,zones,routes)
  homes('Mea Shearim and Beit Yisrael','dense',.7,2,.3,
    346,239, 443,103, 513,80, 647,176, 588,230, 525,316, 450,301)
  homes('Bukhara and Geula','residential',.57,2,.57,
    236,147, 253,69, 341,48, 441,97, 347,233, 257,247)
  homes('Kerem Avraham and Tel Arza','residential',.38,2,.51,
    240,47, 283,4, 391,38, 481,29, 503,75, 445,94, 340,44)
  homes('West of the Syrian Orphanage','residential',.36,2,.06,
    77,209, 210,244, 228,181, 239,252, 236,325, 78,302)
  homes('Zikhron Moshe and Ahva','residential',.58,2,.21,
    255,254, 341,240, 434,303, 366,367, 348,428, 248,408)
  homes('Even Yisrael to the Prophets','residential',.54,2.4,.31,
    354,426, 372,371, 439,310, 527,325, 588,350, 544,462, 487,468)
  homes('Jaffa Road north front','dense',.72,2.2,-.11,
    77,306, 235,334, 234,406, 110,380, 77,363)
  homes('Nahlaot · courtyard districts','dense',.8,2,.15,
    77,381, 109,391, 208,403, 275,462, 343,500, 273,607, 254,669, 193,691, 77,647)
  homes('Jaffa Road and the Triangle','dense',.82,3,.53,
    254,430, 374,452, 490,482, 589,459, 588,594, 533,622, 478,590, 349,487)
  homes('Bezalel and King George Avenue','residential',.62,2.7,.22,
    348,506, 473,593, 515,683, 460,722, 356,724, 331,766, 293,710, 277,617)
  homes('Upper Mamilla and Julian’s Way','residential',.46,2.3,-.29,
    519,692, 587,665, 600,708, 594,734, 532,724)
  homes('Rehavia · northern garden plots','suburb',.43,2.2,.22,
    78,652, 190,695, 254,673, 334,832, 240,876, 78,835)
  homes('Rehavia · southern extensions','suburb',.4,2.2,.32,
    77,843, 235,883, 331,843, 366,878, 288,949, 156,981, 77,981)
  homes('Talbiya · northern villas','suburb',.28,2.1,-.12,
    293,957, 374,883, 488,965, 512,982, 301,982)
  homes('West of Yemin Moshe','residential',.33,2,-.06,
    528,814, 615,814, 624,855, 580,910, 529,907)
  homes('Yemin Moshe and Mishkenot Sha’ananim','dense',.71,1.7,.02,
    589,920, 629,885, 635,981, 583,981)
  homes('Musrara · west of the Nablus road','residential',.43,2,.37,
    608,453, 686,456, 713,495, 698,536, 720,597, 631,643, 600,603, 595,508)
  homes('North of New Gate · hospice row','residential',.45,2.4,.83,
    641,648, 728,599, 749,569, 738,608, 665,650)
  homes('American Colony and Sheikh Jarrah','suburb',.27,2,.25,
    642,68, 671,49, 746,78, 813,115, 931,93, 940,172, 891,239, 827,277, 799,198, 722,248, 683,175)
  homes('Bab al-Zahira','residential',.39,2,.16,
    756,258, 789,219, 822,295, 922,245, 1021,276, 1021,398,
    967,413, 903,464, 851,429, 806,348, 751,283)
  homes('Wadi al-Joz','suburb',.22,1.7,.23,
    1027,244, 1109,215, 1116,285, 1097,295, 1086,398, 1027,411)
  homes('Cathedral and consulate streets','residential',.31,2,.29,
    602,437, 659,358, 724,259, 765,301, 810,361, 801,410, 717,468, 681,448)

  land('Mamilla burial ground','cemetery',356,675,389,646,477,639,529,707,483,745,354,827,310,742)
  land('Mamilla reservoir','open',429,701,477,705,468,732,426,728)
  land('Russian Compound','square',468,565,536,518,579,533,601,627,543,619)
  land('Syrian Orphanage garden','garden',93,129,223,118,240,233,96,197)
  land('Garden Tomb and burial ground','cemetery',761,405,854,437,909,471,791,519)
  land('Municipal open ground by Damascus Gate','open',710,518,786,544,733,604,701,596)
  land('Palestine Archaeological Museum grounds','garden',932,394,1035,410,1047,465,966,482,916,475)
  land('YMCA sports ground','open',418,854,434,835,466,837,471,899,454,925,432,912)
  land('YMCA forecourt','garden',465,838,489,837,502,899,473,905)
  land('King David gardens','garden',502,818,611,832,568,919,510,903)
  land('Hinnom terraces','grove',634,808,679,825,668,901,650,915)

  // The three sides of the Mandate commercial triangle remain distinct.
  line('Jaffa Road','street',13,75,365,87,376,126,388,168,390,205,398,246,427,285,461,349,497,414,550,479,601,528,623,568,635,604.5,679)
  local.line('Jaffa Road · shops to gate','street',9.4,
    ...town(604.5,679),-528,-144,-517,-121,-500,-97,-448,-52,-416,-22,-399,-8,-365,20,-346,35,-340,45)
  line('King George Avenue','street',13,378,452,350,496,304,550,276,609,282,710,304,758,350,840)
  line('Ben Yehuda Street','street',9,316,534,358,535,414,550)
  local.line('Street of the Prophets','street',8.1,
    ...town(246,427),-1468,-903,-1281,-872,-1175,-819,-878,-742,-727,-776,-546,-781,
    -456,-744,-366,-742,-259,-648,-188,-610,-150,-591,-111,-571,-97,-571)
  line('Strauss Street and Geula','street',8,378,452,389,414,406,367,454,338,474,263,469,215,493,171,545,115)
  line('Bukhara lanes','lane',6,240,279,251,251,305,210,361,138,407,88)
  line('Mea Shearim Street','street',7,268,238,284,246,369,274,440,309,505,315,570,348,642,370)
  line('Beit Yisrael lanes','lane',4.5,446,246,515,231,577,210,610,238,567,275,550,294)
  line('Courtyard streets of Nahlaot','lane',5,78,446,143,452,201,472,265,492,317,524)
  line('Lanes to the Bezalel school','lane',5,155,450,149,516,135,579,147,640,185,658,270,628)
  line('Rehavia and Gaza Road','street',9,78,935,145,919,232,889,297,864,350,840,401,804,475,756,533,722)
  line('Upper Rehavia gardens','lane',6,78,783,165,778,267,761,295,755)
  line('Rehavia cross street','lane',5,131,708,142,778,155,908,180,940)
  line('South Rehavia link','lane',5,215,712,237,786,255,853,295,941)
  line('Street southwest of Mamilla','street',9,350,840,401,892,463,936,526,980,536,984)
  line('West of the Russian Compound','street',8,477,600,495,632,531,709,531,723)
  local.line('Mamilla Road','street',10.3,-770,-104,-648,-83,-523,-55,-476,-37,-436,-22,-399,-8)
  line('Julian’s Way','street',11,604.5,679,566,698,532,705,531,723,512,755,498,816,501,859,507,901,528,941,536,984)
  local.line('Hinnom valley road','street',7.3,-340,45,-349,58,-353,76,-352,129,
    -367,176,-359,290,-396,385,-396,579,-396,589)
  line('King David approach','lane',6,501,842,509,848,511,865,512,876,509,894)
  line('West of the walls','street',12,604.5,679,611,670,595,611,588,532,594,478,609,421,642,370,687,311,717,271,750,209,743,151,758,102,773,94,823,105)
  local.line('Road along the northern wall','street',9.2,
    ...town(604.5,679),-560,-225,-537,-237,-483,-269,-458,-284,-426,-304,-381,-345,
    -214,-451,-176,-491,-121,-552,-97,-571)
  local.line('Lane to New Gate','lane',4.4,-458,-284,-465,-275,-458.7,-261.5,...city(143,610))
  local.line('Nablus road','street',8.2,-97,-571,-88,-591,-100,-617,-136,-697,-174,-760,
    -195,-882,-256,-1067,...town(728.4,318.9),...town(731.2,301.5),...town(733.8,286),
    ...town(742,269),-195,-1464)
  line('Salah al-Din axis','street',9,915,488,858,441,813,354,775,305,742,269)
  local.line('Northern and eastern approach','street',9.2,-97,-571,-84,-591,-58,-610,-26,-629,18,-646,
    37,-657,237,-718,387,-736,585,-771,656,-702,762,-548,704,-379,777,-334,793,-241,838,-149,901,367)
  line('St Stephen’s Gate to the Kidron','lane',5.5,1040,622,1089,608,1118,619,1157,640)
  line('Sheikh Jarrah to the ridge','street',9,746,206,783,216,856,256,930,271,996,285,1056,304)
  line('Bethlehem branch by the railway terminus','lane',6,535,975,560,974,583,981)

  ridges(zones,routes)
  southern(zones,routes)
  western(zones,routes)
}

function ridges(zones:Zone[],routes:Trace[]) {
  const {land,homes,line} = plot(north,zones,routes)
  homes('Shu’fat','village',.51,1.7,.07,623,126,670,89,709,126,795,133,812,173,664,171)
  homes('Es-Samda','village',.24,1.5,.09,752,65,818,21,849,73,827,110,763,102)
  homes('Al-Isawiya','village',.53,1.6,.39,1290,787,1417,741,1452,747,1474,788,1438,815,1371,802,1283,828)
  homes('Sanhedriya and Mahanayim','suburb',.29,1.7,.44,319,878,373,847,401,766,431,754,456,782,427,874,343,921)
  land('Gardens below Shu’fat','grove',428,175,596,94,646,188,728,289,656,364,496,277)
  land('Sheikh Jarrah · northern orchards','grove',463,801,598,762,625,920,533,966,463,906)
  land('Burial ground on Scopus','cemetery',1087,780,1124,739,1181,788,1145,830)
  land('Scopus university gardens','garden',1288,1001,1428,965,1421,1154,1358,1130)
  land('Cultivation around al-Isawiya','grove',1306,804,1512,782,1544,848,1448,946,1305,903)
  line('Road north to Ramallah','street',10,826,1024,791,1004,764,970,797,940,865,786,934,637,957,562,956,491,931,418,908,309,909,271,860,235,805,138,740,96,724,16)
  line('Shu’fat village lane','lane',4,811,149,712,150,659,145,620,173)
  line('Mount Scopus Road','street',9,822,1025,859,1013,922,1013,956,962,944,912,1038,817,1115,790,1205,870,1264,948,1334,1036,1379,1094)
  line('Village track to al-Isawiya','lane',4,1250,830,1342,787,1414,777,1455,779,1506,733)
  line('Northern plateau path','path',3.5,276,990,390,897,398,789,644,766,793,788,852,814)

  const east = plot((u,v)=>town(u+1000,v-60),zones,routes)
  east.homes('At-Tur','village',.52,1.8,.23,315,734,362,698,401,693,427,723,394,763,330,767)
  east.homes('Ras al-Amud','suburb',.22,1.6,-.22,196,982,292,987,369,1015,353,1038,237,1038)
  east.homes('Silwan · eastern terraces','village',.59,1.5,.31,5,972,93,905,130,920,93,960,69,1037,12,1038)
  east.homes('Al-Eizariya · Bethany','village',.52,1.5,-.1,754,986,830,968,890,1031,736,1036)
  east.homes('Isolated plots on the ridge','suburb',.17,1.8,.27,405,527,457,503,448,588,391,632)
  east.land('Gethsemane gardens','grove',102,672,184,656,238,741,153,810,111,749)
  east.land('Mount of Olives cemeteries','cemetery',165,809,313,776,381,805,362,945,263,970,165,952)
  east.land('Western olive terraces','grove',102,399,242,295,316,279,243,532,179,653,138,575)
  east.land('Olives below Augusta Victoria','grove',418,440,550,366,593,479,438,508)
  east.land('Olive terraces east of at-Tur','grove',442,590,595,739,655,877,546,878,436,737)
  east.land('Gardens west of Bethany','grove',550,877,766,893,860,964,727,990,542,1007)
  east.line('Ridge road to at-Tur','street',8,379,234,402,301,450,388,414,510,390,611,355,705,317,719)
  east.line('Mount of Olives ascent','lane',4.5,112,636,132,700,206,750,303,730,317,719,401,742)
  east.line('Jericho Road by Ras al-Amud','street',9,165,960,251,982,368,1036,401,1031,437,998,458,959,475,971,519,1040)
  east.line('Road into Bethany','street',8,905,1041,928,983,953,941,976,923)
  east.line('At-Tur field track','path',3,351,716,391,698,437,680,505,701,574,693,658,669)
}

function southern(zones:Zone[], routes:Trace[]) {
  const {land,homes,line} = plot(south,zones,routes)
  homes('Talbiya · garden streets','suburb',.38,2.1,.04,292,50,457,51,471,151,305,165)
  homes('Western garden houses','suburb',.28,2.1,.58,86,54,251,50,177,147,105,211,79,178)
  homes('Katamon · east','suburb',.32,2,.19,78,248,181,243,223,312,301,322,296,375,170,356,79,364)
  homes('Greek Colony','suburb',.38,1.8,.69,78,371,191,364,269,412,250,466,136,442,77,472)
  homes('German Colony','residential',.39,1.8,.72,
    292,289,386,257,424,201,482,211,568,270,548,398,417,427,264,515,250,475,288,421,332,372)
  homes('Al-Baq’a and al-Wa’riya','suburb',.38,1.8,.3,319,534,449,434,531,414,601,451,494,700,424,689,273,645)
  homes('Meqor Hayyim','suburb',.33,1.7,.28,80,735,144,691,173,693,129,945,80,934)
  homes('Talpiyot','suburb',.29,1.8,.29,472,816,568,797,581,887,550,988,484,936,410,939)
  homes('Southern outlying streets','suburb',.19,1.6,.4,508,1066,530,1085,479,1170,442,1223,415,1198,458,1100)
  homes('Ramat Rahel','village',.26,1.5,-.3,358,1440,459,1469,446,1539,363,1504)
  homes('Shamma’a','dense',.66,1.7,-.62,627,73,683,65,691,130,653,146)
  homes('Abu Tur','residential',.39,1.9,.14,646,264,797,205,868,273,859,350,778,409,688,376,625,359)
  homes('Silwan · village lanes','village',.6,1.6,.36,998,90,1064,52,1108,54,1053,151,1073,243,1119,317,1094,327,1018,232)
  homes('Sur Bahir','village',.35,1.7,-.1,762,1395,881,1331,1018,1342,1034,1504,910,1613,819,1647,876,1500)
  homes('Umm Tuba','village',.53,1.6,.15,813,1716,859,1728,860,1703,893,1748,841,1787,817,1769)
  land('Open ground south of Talbiya','garden',175,152,288,104,308,174,446,169,410,230,300,237,228,220)
  land('Colony recreation ground','open',248,320,307,335,301,383,239,373)
  land('Jerusalem Station · tracks and platform','open',560,156,589,150,611,202,610,353,565,385)
  land('Kedron terraces','grove',879,218,1013,268,1038,431,932,516,800,442)
  land('Olive slopes around Sur Bahir','grove',653,1308,912,1253,1080,1325,1058,1542,996,1333,790,1429)
  land('Southern cultivated slopes','field',307,1248,461,1203,407,1361,349,1442,197,1401)
  land('Baq’a fields','field',212,651,336,665,315,865,173,872)
  land('Southern orchards','grove',77,1291,204,1333,344,1650,205,1811,77,1826)
  // The smaller symbols on sheet 4 distinguish the German Colony
  // fork, the railway approach and the two arms of the valley road.
  // Resolve these near the terminus against 14.A, 14.C and 13.D.
  const local=plot(metres,zones,routes)
  local.land('St Andrew’s and hospice grounds','garden',-580,836,-525,817,-488,859,-507,896,-559,918,-585,869)
  local.land('Open east of the platform','open',-618,974,-576,982,-571,1088,-621,1093)
  local.land('El Haririya garden plots','garden',-569,983,-515,967,-442,955,-454,1031,-481,1069,-558,1074)
  local.land('Crossing at the school','garden',-721,1069,-693,1065,-683,1138,-699,1141,-722,1116)
  local.land('Colony tennis','open',-832,1039,-805,1055,-830,1095,-853,1081)
  local.land('Gardens below Talbiya','grove',-913,733,-784,669,-679,839,-727,991,-866,973)
  local.land('Printing office yard','open',-565,1085,-504,1084,-486,1108,-512,1148,-568,1145)
  local.line('Julian’s Way · south','street',8,
    -756.67,589,-717.16,687.79,-644,837,-673,958,-704,1020,-712,1048,-690,1051,
    -679,1135,-674,1241,-674,1321,-703,1435,-765,1575,-804,1728,-942,2243,-846.69,2298.21)
  local.line('Bethlehem highway','street',6.8,
    -644,837,-564,803,-533,799,-514,810,-485,856,-468,887,-449,927,-433,961,-432,1029,
    -469,1086,-493,1141,-515,1202,-521,1254,-533,1421,-543.45,1616.03,-651.55,1804.53,
    -844.05,2303.51,-996.97,2566.35,-1160.48,3041.42,-1405.7,3572.31,
    -1613.94,3779.51,-1711.53,4082.07,-1864.46,4435.1,-1969.94,4695.21)
  local.line('Hinnom to the station','street',7,-395.62,589.09,-401,629,-488,629,-514,685,-533,799)
  line('Talbiya streets','street',8,535,45,469,76,469,119,363,123)
  line('Talbiya cross street','lane',5,305,153,320,94,468,94)
  local.line('Road through the German Colony','street',6.8,
    -712,1048,-740.41,1109.05,-792.14,1166.19,-841.02,1226.18,-904.76,1300.46,
    -1021.67,1437.59,-1144.57,1543.28,-1468.44,1489.96,-1753.05,1431.99)
  local.line('Station forecourt','street',7.4,
    -601,1025,-591,1076,-574,1080,-501,1077,-469,1086)
  local.line('Approach to the khan','lane',3.97,
    -644,837,-623,842,-616,940,-617,973,-601,1025)
  local.line('Path to St Andrew’s','lane',3.63,
    -485,856,-504,853,-529,845,-544,847,-559,852,-554,870)
  local.line('Colony cross street','lane',4.35,-676,1188,-723,1190,-753,1183,-771,1173,-792,1167,-860,1109,-921,1078)
  local.line('West of the schools','lane',4.41,-753,1183,-781,1223,-858,1284)
  local.line('Railway Station Road · east','lane',4.3,-469,1086,-433,1129,-351,1141,-322,1152)
  local.line('Abu Tur ridge','lane',5,-521,1254,-436,1253,-348,1210,-238,1279,-124,1244,-43,1326,-101,1528)
  line('Baq’a gardens','lane',6,316,561,485,609,531,620)
  line('Talpiyot road and southern terminus','street',9,617,433,621,590,602,697,579,904,535,1002,426,1224,365,1437,378,1463)
  line('Road east of Talpiyot','street',7,609,658,654,663,731,745,764,758,839,772,962,782,1010,781)
  line('Talpiyot connecting road','lane',6,444,790,534,844,519,966,546,975)
  line('Lane toward Sur Bahir','lane',4,386,1434,617,1403,756,1424,882,1502,1016,1458,838,1742)
  line('Silwan valley path','path',3,975,47,976,143,1020,242,1080,311,1173,354)
  line('Jericho Road · bend below Silwan','street',8,1518,47,1578,75,1657,78,1670,123,1766,129,1822,84,1905,47)
  local.line('Jaffa–Jerusalem railway · station curve','rail',3.1,
    -1972.06,2546.46,-1819.14,2275.66,-1626.71,2057.87,-1270.85,1744.36,
    -1009.91,1606.06,-920.3,1576.75,-715.94,1534.82,-638.77,1466.26,
    -614.55,1392.03,-617.86,1280.53,-626.7,1197.66,-632.1,1057.65,-638.64,957.63,-644.33,851.91)
  // Join the measured turntable and siding stubs to the southern approach.
  // Fewer individual points are resolved at this scale than on sheet 14.C.
  local.line('Western siding','rail',2.68,-670.6,1067,-667,1127,-655,1222,-638,1293,-626,1325,-618,1361,-614.55,1392.03)
  local.line('Turntable road · west','rail',2.68,-664.49,1067,-661,1121,-653,1175,-647,1226,-638,1293)
  local.line('Turntable road · centre','rail',2.68,-659,1067,-655,1123,-649,1174,-641,1222,-626,1325)
  local.line('Turntable road · east','rail',2.68,-652.7,1067,-649,1120,-644,1174,-638,1227,-626,1325)
  local.line('Customs siding','rail',2.68,-646.49,1067,-642,1124,-636,1186,-627,1198)
  local.line('Platform siding','rail',2.68,-642.1,1067,-639,1119,-627,1198)
  local.line('Shed approach','rail',2.68,-646.49,994,-646.49,985.6)
}

function western(zones:Zone[], routes:Trace[]) {
  const {land,homes,line} = plot(west,zones,routes)
  homes('Giv’at Shaul','residential',.41,2,.23,779,173,840,130,944,160,954,286,865,324,808,255)
  homes('Montefiore streets','suburb',.28,1.9,-.2,911,330,985,318,1063,433,1004,505,913,460)
  homes('Deir Yasin','village',.5,1.5,.37,305,356,406,339,473,304,505,358,447,386,416,443,368,423)
  homes('Beit ha-Kerem','suburb',.29,1.8,.43,731,601,819,531,953,566,923,646,841,678,879,767,762,734)
  homes('Yefe Nof','suburb',.2,1.5,-.35,585,716,608,680,661,713,632,770)
  homes('Southern workers’ houses','suburb',.23,1.7,.28,800,804,909,795,883,855,785,872)
  homes('Romema','residential',.33,2,.19,1141,94,1213,67,1254,141,1394,104,1466,149,1418,268,1220,268,1140,197)
  homes('Jaffa Road · western approach','residential',.41,2,.21,1427,278,1537,233,1538,415,1419,344,1317,323)
  homes('Sheikh Badr','village',.25,1.5,-.4,1280,349,1378,356,1356,392,1368,479,1315,511,1271,463)
  homes('West of Mahane Yehuda','dense',.58,2,.25,1463,421,1539,430,1539,633,1488,573,1509,505)
  homes('Lifta','village',.52,1.6,.2,997,-65,1057,-204,1110,-211,1056,-79,1100,42,1052,36)
  homes('Qaluniya','village',.48,1.5,-.4,-192,-110,-118,-81,-84,-33,-145,17,-193,-44)
  land('Cross Valley','open',1216,614,1483,662,1508,992,1223,992)
  land('Deir Yasin orchards','grove',294,420,411,493,531,402,630,453,552,556,369,601)
  land('Lifta terraces','grove',904,-260,1153,-238,1070,-170,995,-108,979,0,877,-70)
  land('Western olive belt','grove',-333,-259,104,-241,-16,-67,-73,149,-359,95)
  line('Jaffa highway · western bends','street',10,-354,-45,-251,9,-151,79,-75,147,26,59,48,18,144,16,118,-23,204,-183,294,-232,379,-228,456,-195,542,-266,611,-256,672,-158,720,-144,799,-133,810,-64,855,-23,912,39,914,90,998,94,1060,182,1143,239,1270,289,1349,278,1407,312,1462,348,1526,374,1540,382)
  line('Road west to Ein Karim','street',9,1232,278,1166,323,1031,487,1005,509,891,543,884,583,850,619,752,639,615,806,565,908,525,1001)
  line('Beit ha-Kerem lanes','lane',5,797,537,825,620,838,676,877,743,881,817,817,849)
  line('Deir Yasin road','lane',5,1047,171,899,141,838,135,846,316,736,336,609,329,491,345,417,376,383,410)
  line('Giv’at Shaul cross street','lane',5,778,197,936,234,1024,244)
  line('Lifta road','lane',4,1089,189,1117,148,1094,25,1032,-69,1071,-165)
  line('Sheikh Badr track','lane',4,1348,280,1364,379,1353,457,1320,490,1289,574,1354,679)

  const sw = plot(hills,zones,routes)
  sw.homes('Bayit ve-Gan','suburb',.23,1.8,.3,71,75,167,78,203,201,126,270,64,190)
  sw.homes('Qatamon · western extension','suburb',.35,2,.64,918,438,1067,259,1071,522,1022,565,983,518)
  sw.homes('Al-Maliha','village',.54,1.6,.5,41,768,114,694,145,722,219,764,317,765,314,849,176,806,81,861)
  sw.homes('Beit Safafa','village',.49,1.5,.33,636,1125,743,1096,812,1120,871,1061,923,1137,836,1194,741,1248,707,1189)
  sw.homes('Sharafat','village',.41,1.5,-.1,311,1258,349,1241,394,1289,372,1313,330,1295)
  sw.homes('Ein Karim','village',.52,1.8,.1,-777,172,-697,126,-575,188,-453,168,-444,233,-557,245,-645,282,-742,241)
  sw.land('Wadi gardens','grove',448,319,585,230,755,316,678,623,609,681,377,728,474,550)
  sw.land('Maliha olive slopes','grove',125,871,329,840,398,873,356,971,184,967)
  sw.land('Ein Karim orchards','grove',-790,300,-616,279,-471,294,-603,478,-778,491)
  sw.line('Ein Karim road','street',9,60,72,19,139,-47,158,-162,132,-299,162,-383,148,-462,157,-533,182,-544,222,-502,287,-640,258,-690,331)
  sw.line('Southern village road','lane',5,1070,856,910,1039,860,1059,799,1123,723,1116,613,915,479,756,309,806,102,753)
  sw.line('Jaffa–Jerusalem railway · valley section','rail',4,-812,1121,-638,1098,-584,1189,-514,1254,-389,1264,-193,1250,-107,1206,-28,1194,44,1159,86,1091,178,1015,257,987,330,1045,365,1066,416,1052,497,932,571,890,610,894,656,930,721,1024,761,1060,798,1054,860,1009,932,982,991,904,1074,810)
}
