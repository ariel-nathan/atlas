import { ll } from '../../period.ts'
import type { Trace, Zone, Use, Stroke } from '../../period.ts'
import type { Point } from '../../types.ts'
import { survey } from './survey.ts'
import { northWays } from './north.ts'

function points(values: number[], toMetres = survey): Point[] {
  const p: Point[] = []
  for (let i = 0; i < values.length; i += 2) p.push(toMetres(values[i],values[i+1]))
  return p
}

// Control points are read against the rectified historical reference.
// Shared boundaries separate alignments and heights, not confessional groups.
function block(name: string, use: Use, density: number, yaw: number, floors: number, perimeter: number[]): Zone {
  return { name, use, density, yaw, floors, points: points(perimeter) }
}

function area(name: string, use: Use, perimeter: number[]): Zone {
  return { name, use, points: points(perimeter) }
}

export const podium = points([1732,1640, 2204,1604, 2279,2287, 1861,2359])
const fabric: Zone[] = [
  block('Upper lanes above the Patriarchate','residential',.83,.13,1.5,[
    613,1890, 660,1819, 620,1774, 730,1709, 749,1721, 822,1659, 873,1704,
    1121,1492, 1134,1463, 1176,1430, 1186,1439, 1247,1385, 1306,1452,
    1322,1760, 1090,1810, 837,1846, 819,1863, 786,1845, 686,1909
  ]),
  block('Lanes around the patriarch’s pool','dense',.94,.04,1.92,[
    613,1890, 686,1909, 786,1845, 819,1863, 837,1846, 1090,1810,
    1108,2189, 1013,2191, 952,2188, 867,2204, 872,2171, 812,2139, 611,1946, 597,1901
  ]),
  block('The church and the Muristan','dense',.94,.05,2.09,[
    1090,1810, 1322,1760, 1329,1955, 1328,2173, 1108,2189
  ]),
  block('Between Khan al-Zayt and al-Wad','dense',.97,.08,2,[
    1306,1452, 1399,1544, 1485,1639, 1544,1718, 1322,1760
  ]),
  block('From the central souqs to al-Wad','dense',.96,.15,2.18,[
    1322,1760, 1544,1718, 1618,1795, 1658,2002, 1691,2130, 1659,2151, 1328,2173, 1329,1955
  ]),
  block('Saʿdiyya and the Damascus road','residential',.86,.18,1.68,[
    1247,1385, 1354,1260, 1449,1220, 1475,1235, 1555,1224, 1564,1203, 1716,1164,
    1837,1126, 1868,1557, 1485,1639, 1399,1544, 1306,1452
  ]),
  block('Above Bab Hitta','residential',.81,.13,1.48,[
    1837,1126, 2151,1036, 2188,1503, 1868,1557
  ]),
  block('Eastern approaches to the valley','dense',.89,.14,1.82,[
    1485,1639, 1868,1557, 2188,1503, 2200,1603, 1740,1646, 1766,1785, 1618,1795, 1544,1718
  ]),
  block('Hammams and madrasas west of the Haram','dense',.97,.18,2.21,[
    1618,1795, 1766,1785, 1821,2098, 1691,2130, 1658,2002
  ]),
  block('Upper terraces below Bab al-Khalil','residential',.64,.03,1.32,[
    867,2204, 952,2188, 1013,2191, 1018,2555, 1017,2800, 905,2817, 888,2802, 883,2680,
    897,2597, 897,2424, 830,2390, 824,2310
  ]),
  block('St James and neighboring courts','residential',.85,.048,1.68,[
    1013,2191, 1108,2189, 1328,2173, 1327,2211, 1314,2488, 1309,2649, 1294,2804,
    1159,2829, 1017,2800, 1018,2555
  ]),
  block('Harat al-Yahud and al-Sharaf','dense',.92,.086,1.87,[
    1328,2173, 1659,2151, 1691,2130, 1704,2318, 1653,2583, 1591,2609, 1469,2628,
    1378,2706, 1309,2649, 1314,2488, 1327,2211
  ]),
  block('Harat al-Maghariba','dense',.95,.19,1.52,[
    1691,2130, 1821,2098, 1857,2325, 1792,2326, 1704,2318
  ]),
  block('Houses above the spring at Silwan','village',.69,-.18,1.31,[
    2343,2638, 2380,2632, 2321,2732, 2331,2834, 2293,2936, 2294,3021, 2243,3099,
    2191,3160, 2152,3186, 2183,3110, 2229,3048, 2247,2967, 2255,2868, 2284,2784, 2281,2715
  ])
]

// These areas reserve irregular courtyards and keep modern urban growth
// out of the open tracts along the wall.
const courts: Zone[] = [
  { name: 'Al-Haram al-Sharif • lower court', use: 'square', points: podium },
  area('The new western arch','square',[824,2178, 853,2162, 880,2185, 966,2173, 973,2220, 895,2238, 864,2224]),
  area('Courtyards of the western complex','open',[841,2220, 954,2198, 1012,2249, 1008,2376, 892,2425, 800,2414]),
  area('Upper gardens and terraces','grove',[875,2440, 1008,2430, 1018,2575, 1033,2693, 995,2821, 882,2829, 870,2671]),
  area('The Armenian convent','open',[1030,2519, 1118,2514, 1135,2593, 1028,2616]),
  area('Olive plots behind the convent','garden',[1031,2674, 1102,2679, 1174,2696, 1188,2780, 1107,2797, 1040,2801]),
  area('Inside Bab al-Nabi Daud','square',[1131,2774, 1187,2770, 1203,2828, 1134,2840]),
  area('Southern slopes within the circuit','field',[
    1309,2649, 1378,2706, 1469,2628, 1591,2609, 1540,2667, 1538,2741, 1411,2779, 1294,2804
  ]),
  area('Hakura beside the southern slope','garden',[1653,2583, 1704,2318, 1857,2325, 1866,2358, 2017,2331, 2030,2468, 1709,2516]),
  area('Small court by the synagogue','square',[1351,2454, 1399,2457, 1399,2496, 1349,2497]),
  area('Hezekiah’s Pool','water',[1026,2051, 1088,2051, 1090,2166, 1027,2169]),
  area('Church, chapels and parvis','open',[1103,1847, 1211,1832, 1258,1853, 1261,1925, 1211,1963, 1142,1975, 1103,1916]),
  area('Vaults and broken courts of the Muristan','open',[1132,1995, 1278,1979, 1314,2017, 1305,2139, 1161,2142]),
  area('West ridge plots','garden',[637,1787, 719,1728, 747,1747, 707,1827, 665,1846]),
  area('Workyards west of the pool','open',[653,1948, 707,1925, 827,2016, 891,2113, 859,2173]),
  area('Northwestern plots','garden',[884,1699, 1036,1557, 1086,1572, 1030,1689, 955,1721]),
  area('Outer court of Bab al-Amud','square',[1178,1355, 1263,1314, 1302,1393, 1251,1423]),
  { name: 'Inner court by the lodge', use: 'square', points: [
    [-49.8,-506.7],[-42.1,-513.5],[-32.2,-511.6],[-34.1,-503.2],[-39.46,-500.6]
  ] },
  // These low volumes beside the fork sit well below the higher court.
  // Reserve their full ground extent even where the roofs are below its sill.
  { name: 'Walls and rooms above the fork', use: 'open', points: [
    [-45.9,-487.4],[-12.4,-487.9],[-3.55,-470.55],[-17.12,-459.91],[-41.2,-460.52]
  ] },
  area('Northern edge plots','garden',[1402,1241, 1450,1219, 1476,1234, 1550,1221, 1568,1204, 1647,1180, 1641,1266, 1414,1306]),
  area('Cultivation near al-Sahira','grove',[1658,1182, 1704,1168, 1782,1147, 1822,1205, 1716,1249, 1658,1256]),
  area('Upper Bab Hitta gardens','garden',[1992,1087, 2141,1040, 2161,1192, 2078,1174, 2059,1114, 2004,1124]),
  area('Salahiyya school and old pools','open',[2011,1362, 2158,1334, 2178,1479, 2047,1528, 2008,1463]),
  area('Birkat Isra’il basin','open',[2015,1544, 2185,1524, 2197,1592, 2029,1609]),
  area('Courts along the northern riwaq','open',[1748,1607, 1993,1550, 1997,1620, 1744,1653]),
  area('Covered Cotton Merchants’ street','open',[1645,1984, 1798,1957, 1805,1992, 1661,2020]),
  area('Chain Gate court','square',[1789,2083, 1829,2075, 1833,2108, 1797,2122]),
  area('Near the Inspector’s Gate fountain','square',[1594,1778, 1629,1774, 1638,1812, 1599,1815])
]

const slopes: Zone[] = [
  area('Sultan’s Pool','water',[605,2875, 710,2830, 730,2887, 725,3068, 607,3082, 608,2935]),
  area('Terraced olives of the western valley','grove',[60,2260, 281,2209, 466,2305, 485,2494, 426,2711, 240,2802, 51,2711]),
  area('The upper Hinnom slope','grove',[480,2376, 725,2308, 754,2417, 718,2645, 621,2773, 523,2711]),
  area('Burial ground outside Zion Gate','cemetery',[885,2856, 1103,2860, 1071,2950, 992,3015, 1035,3159, 899,3191]),
  area('Courtyard of Nabi Daud','square',[1012,3000, 1132,2945, 1168,3036, 1121,3127, 1007,3084]),
  area('Southern hill orchards','grove',[1198,2871, 1534,2779, 1573,3004, 1370,3160, 1205,3190]),
  area('Hinnom field terraces','field',[803,3134, 997,3273, 1318,3300, 1458,3426, 1221,3513, 889,3371]),
  area('Lower valley burial ground','cemetery',[1371,3262, 1695,3095, 1778,3193, 1713,3375, 1456,3412]),
  area('Eastern slope of the southern spur','grove',[1754,2528, 1901,2498, 1985,2569, 1948,2723, 1801,2879, 1623,2866]),
  area('Gardens by Silwan','garden',[1979,2678, 2186,2593, 2195,2732, 2061,3054, 1908,3124, 1870,3003]),
  // The smaller water surface above the old basin, clear of the bank path.
  area('Pool of Siloam','water',[1848,3165, 1857,3162, 1865,3186, 1856,3189]),
  area('Lower Kidron cultivation','garden',[1887,3204, 2123,3021, 2077,3220, 1915,3527, 1818,3491]),
  area('Mount of Olives burial slopes','cemetery',[2457,1919, 2654,1858, 2654,2678, 2418,2659, 2379,2517, 2449,2223]),
  area('Gethsemane olive plots','grove',[2491,1635, 2622,1647, 2632,1845, 2448,1917]),
  area('Eastern burial ground','cemetery',[2193,1291, 2246,1268, 2298,1561, 2344,2076, 2306,2202, 2271,1911]),
  area('Burial ground north of the city','cemetery',[1212,1068, 1302,915, 1541,985, 1664,1101, 1533,1183, 1341,1178]),
  area('Olive plots on the northern road','grove',[969,534, 1188,448, 1367,752, 1141,917, 1023,844]),
  area('Fields east of the northern road','field',[1261,352, 1739,217, 2036,709, 1413,623]),
  area('Northern hillside orchards','grove',[1659,732, 1936,659, 2157,895, 1932,1032]),
  area('Gardens on the Jaffa approach','grove',[259,1468, 577,1071, 878,1196, 803,1577, 619,1699]),
  area('Upper quarries and fallow plots','open',[792,1156, 943,991, 1099,1101, 1181,1258, 882,1481])
]

function outer(name: string, use: Use, perimeter: number[], yaw = 0): Zone {
  const shape = { name, use, points: points(perimeter,ll) }
  return use === 'village' ? { ...shape, yaw, density: .61, floors: 1.19 } : shape
}

const villages: Zone[] = [
  outer('Al-Tur','village',[35.24532,31.77913, 35.24593,31.77951, 35.24633,31.77929, 35.24611,31.77864, 35.24557,31.77854],.29),
  outer('Al-ʿAyzariyya • Bethany','village',[35.26088,31.77148, 35.26158,31.77163, 35.26204,31.77107, 35.26184,31.77057, 35.26101,31.77081],-.18),
  outer('Abu Dis','village',[35.26514,31.76405, 35.26602,31.76428, 35.26641,31.76364, 35.26599,31.76311, 35.26532,31.76334],.35),
  outer('Al-ʿIsawiyya','village',[35.24667,31.80162, 35.24721,31.80199, 35.2477,31.80142, 35.24724,31.80086, 35.2464,31.80111],-.26),
  outer('Shuʿfat','village',[35.2296,31.81514, 35.22998,31.8152, 35.23018,31.81483, 35.22987,31.81464, 35.22954,31.81487],.16),
  outer('Lifta','village',[35.1947,31.7974, 35.19527,31.79686, 35.19515,31.79613, 35.19433,31.79597, 35.19389,31.79647, 35.19401,31.79704],-.31),
  outer('Qalunya','village',[35.15548,31.79507, 35.15631,31.79531, 35.15642,31.79474, 35.15591,31.79431, 35.15541,31.79453],-.4),
  outer('ʿAyn Karim','village',[35.1613,31.76831, 35.16208,31.7683, 35.16257,31.76801, 35.16227,31.76732, 35.16173,31.76726, 35.16114,31.76777],.19),
  outer('Al-Maliha','village',[35.18181,31.75476, 35.18258,31.75484, 35.18282,31.75427, 35.18239,31.75397, 35.18146,31.75422],-.42),
  outer('Bayt Safafa','village',[35.20105,31.74239, 35.20197,31.74248, 35.20231,31.74204, 35.20162,31.74158, 35.20094,31.74177],.2),
  outer('Sharafat','village',[35.19283,31.7371, 35.19341,31.73722, 35.19362,31.73688, 35.19327,31.73653, 35.19289,31.73656],-.23),
  outer('Umm Tuba','village',[35.24146,31.73656, 35.24189,31.73692, 35.24262,31.73662, 35.24238,31.73619, 35.24152,31.73614],.34),
  outer('Al-Thuri','village',[35.23014,31.76482, 35.23091,31.7649, 35.23108,31.76432, 35.23039,31.76412, 35.23005,31.76455],-.1)
]

// Beyond Wilson’s western margin. Tangent metres from Survey of Palestine
// sheet 2, centre near pixel (521, 1808.5). Smith I, p. 113 gives 89 × 59 m.
// Four strips leave the basin and banks clear of the cemetery ground cover.
const mamilla: Zone[] = [
  { name: 'Mamilla basin', use: 'water', points: [
    [-1023,-144],[-934,-137],[-939,-78],[-1028,-85]
  ] },
  { name: 'Mamilla burial ground', use: 'cemetery', points: [
    [-1244,-160],[-1212,-279],[-1198,-342],[-1063,-386],[-988,-365],
    [-915,-296],[-868,-207],[-794,-154],[-925,-145],[-1030,-153]
  ] },
  { name: 'West of Mamilla basin', use: 'cemetery', points: [
    [-1244,-160],[-1030,-153],[-1037,-77],[-1255,-73]
  ] },
  { name: 'East of Mamilla basin', use: 'cemetery', points: [
    [-925,-145],[-794,-154],[-797,-108],[-827,-91],[-881,-74],[-931,-69]
  ] },
  { name: 'South of Mamilla basin', use: 'cemetery', points: [
    [-1255,-73],[-1037,-77],[-931,-69],[-881,-74],[-963,-26],
    [-1061,24],[-1187,112],[-1229,39]
  ] }
]

const fields: Zone[] = [
  outer('Orchard in the Valley of the Cross','grove',[35.2066,31.7748, 35.2089,31.7742, 35.21,31.7728, 35.2078,31.7726, 35.2064,31.7733]),
  outer('Westward olive slopes','grove',[35.2105,31.7762, 35.2162,31.7758, 35.2172,31.7719, 35.2135,31.7706, 35.2102,31.7721]),
  outer('High fields above the western approach','field',[35.211,31.781, 35.2167,31.7816, 35.2181,31.7802, 35.2174,31.7785, 35.2119,31.7787]),
  outer('Lower groves of Lifta','grove',[35.1914,31.7984, 35.1935,31.7986, 35.1934,31.7953, 35.1909,31.796]),
  outer('Fields above Lifta','field',[35.1956,31.7969, 35.1998,31.7972, 35.2017,31.7943, 35.1971,31.7938]),
  outer('Qalunya streamside plots','garden',[35.1535,31.7945, 35.15514,31.7945, 35.1576,31.7935, 35.1558,31.7928, 35.1527,31.7936]),
  outer('Orchards below ʿAyn Karim','grove',[35.1588,31.7703, 35.161,31.769, 35.1606,31.7669, 35.1584,31.7665, 35.1567,31.7679]),
  outer('Western vineyards','field',[35.1629,31.7689, 35.1658,31.7697, 35.1689,31.7677, 35.1642,31.7667]),
  outer('Olive terraces of al-Maliha','grove',[35.1789,31.7552, 35.1812,31.7557, 35.1811,31.7539, 35.1833,31.7527, 35.1804,31.7518]),
  outer('Grain fields on the valley floor','field',[35.1836,31.7529, 35.19,31.7523, 35.1961,31.7477, 35.193,31.747, 35.1833,31.7491]),
  outer('Fields of Bayt Safafa','field',[35.2012,31.7461, 35.2062,31.7447, 35.2039,31.7431, 35.1984,31.7443]),
  outer('Plots on the Hebron ridge','field',[35.2127,31.7397, 35.2171,31.7416, 35.2207,31.736, 35.218,31.7333, 35.2136,31.7349]),
  outer('Northern orchards','grove',[35.2258,31.8158, 35.2292,31.8165, 35.229,31.8137, 35.2261,31.8129]),
  outer('Roadside grain fields','field',[35.227,31.8, 35.2315,31.8012, 35.2319,31.7967, 35.2281,31.7956]),
  outer('Upper ridge gardens','garden',[35.2433,31.7823, 35.245,31.7826, 35.2452,31.7796, 35.2431,31.7799]),
  outer('Upper olives','grove',[35.2401,31.7786, 35.2423,31.7799, 35.2442,31.7783, 35.2421,31.7769, 35.2401,31.7773]),
  outer('Eastern ridge cultivation','field',[35.2467,31.7778, 35.2496,31.7794, 35.2517,31.7752, 35.2488,31.7745]),
  outer('Vines near Bethany','field',[35.2574,31.7732, 35.2599,31.7738, 35.2614,31.7723, 35.2598,31.7704, 35.2573,31.7708]),
  outer('Terraces east of Abu Dis','grove',[35.2672,31.7659, 35.2692,31.7643, 35.2689,31.7613, 35.2671,31.7619]),
  outer('Olives south of the Hinnom','grove',[35.2296,31.7669, 35.2331,31.7676, 35.2343,31.7651, 35.2329,31.7635, 35.2315,31.7653]),
  outer('Lower southern groves','grove',[35.2382,31.7389, 35.2407,31.7376, 35.2397,31.7351, 35.2369,31.7362])
]

export const zones = [...fabric,...courts,...slopes,...mamilla,...villages,...fields]

function trace(name: string, kind: Stroke, width: number, line: number[], height?: number): Trace {
  return { name, kind, points: points(line), width, height }
}

const walls: Trace[] = [
  // Six intervals are completed by the custom gate envelopes. No New Gate.
  trace('Western wall and northern turn','wall',2.56,[
    864,2198, 862,2177, 842,2168, 804,2141, 616,1959, 603,1953, 603,1918, 581,1900, 648,1815, 609,1773,
    741,1696, 749,1706, 827,1643, 869,1693, 1133,1469, 1124,1441, 1172,1412, 1181,1426, 1233,1378
  ],11.54),
  trace('North wall above the Damascus road','wall',2.55,[
    1267,1345, 1312,1301, 1328,1300, 1319,1282, 1381,1241, 1433,1217, 1450,1214,
    1465,1226, 1498,1231, 1551,1221, 1554,1195, 1613,1173, 1613,1169, 1654,1167, 1715,1151
  ],11.27),
  trace('High wall over Bab Hitta','wall',2.47,[
    1725,1149, 1868,1108, 1901,1104, 1905,1086, 2136,1027, 2159,1024,
    2171,1156, 2181,1328, 2190,1495
  ],11.63),
  trace('Eastern wall facing the valley','wall',2.52,[
    2191,1510, 2204,1604, 2221,1784, 2227,1832, 2279,2287, 2019,2330,
    2028,2468, 1852,2497, 1811,2505
  ],10.72),
  trace('Southern wall above the spur','wall',2.57,[
    1801,2506, 1709,2519, 1661,2604, 1601,2621, 1549,2653, 1547,2752,
    1415,2781, 1417,2792, 1272,2816, 1164,2831
  ],10.63),
  trace('Garden wall to the western arch','wall',2.48,[
    1146,2834, 1131,2828, 1003,2825, 999,2830, 881,2828, 890,2788, 880,2704,
    875,2581, 890,2420, 807,2412, 816,2302, 838,2228, 846,2208
  ],10.97)
]

const streets: Trace[] = [
  trace('Bab al-Khalil to the central crossing','street',4.7,[855,2203, 866,2200, 879,2205, 948,2189, 1013,2191, 1108,2189, 1177,2184, 1328,2173, 1353,2173]),
  trace('Tariq Bab al-Silsila','street',4.52,[1353,2173, 1363,2189, 1439,2178, 1479,2175, 1573,2161, 1659,2151, 1691,2130, 1788,2106, 1821,2098]),
  ...northWays,
  trace('Khan al-Zayt','street',4.54,[1316.078,1452.639, 1305.36,1458.98, 1306.87,1513.29, 1310,1548, 1317,1618, 1322,1760, 1329,1844, 1329,1955, 1328,2173]),
  trace('Al-Wad valley street','street',4.03,[1316.078,1452.639, 1330.72,1466.37, 1399,1544, 1419.3,1566.1, 1485,1639, 1544,1718,
    1596,1746, 1624,1761, 1628,1794, 1639,1906, 1654,1995, 1653.8,1999, 1653,2023, 1673,2093, 1691,2130]),
  trace('Armenian Patriarchate street','street',4.24,[1013,2191, 1028,2245, 1021,2374, 1018,2480, 1018,2555, 1017,2662, 1017,2800, 1125,2815, 1151,2818, 1154,2833]),
  trace('Long street of the upper ridge','street',4.12,[1328,2173, 1327,2211, 1322,2303, 1314,2488, 1309,2578, 1309,2649, 1294,2804, 1151,2818]),
  trace('The Siloam approach','lane',3.22,[1691,2130, 1717,2245, 1704,2318, 1706,2408, 1744,2461, 1804,2494, 1806,2505]),
  trace('Sitti Maryam street','street',4.63,[2191,1503, 2047,1528, 2000,1536, 1921,1549, 1868,1557, 1703,1592, 1589,1614, 1485,1639]),
  trace('Way of the old arches','street',3.62,[1544,1718, 1451,1738, 1322,1760, 1249,1777, 1135,1801, 1090,1810, 1005,1820, 837,1846]),
  trace('Way up from Bab al-Nazir','street',3.73,[1766,1785, 1678,1791, 1628,1794, 1614,1798, 1606,1804, 1595,1807, 1515,1822, 1456,1826, 1329,1844]),
  trace('Route to the Holy Sepulchre','lane',3.62,[1329,1955, 1314,1969, 1235,1971, 1181,1973, 1181,1940, 1177,1923]),
  trace('Christian Quarter street','street',3.8,[1108,2189, 1100,2061, 1099,1995, 1090,1873, 1090,1810]),
  trace('The cloth street','lane',2.9,[1099,1995, 1138,1989, 1135,1974, 1181,1973]),
  trace('The western convent lane','lane',2.93,[1090,1873, 966,1916, 880,1952, 819,1863, 786,1845, 686,1909]),
  trace('Bend beside the pool','lane',2.6,[1099,1995, 1044,2002, 1026,1994, 992,1997, 978,2059, 946,2122, 948,2189]),
  trace('Western courtyard lane','lane',2.45,[880,1952, 908,2021, 919,2067, 946,2122]),
  trace('Convent gardens','path',2.17,[686,1909, 769,1962, 799,1989, 908,2021]),
  trace('St George lane','lane',2.54,[1005,1820, 1023,1769, 1018,1721, 1033,1698, 1121,1696, 1194,1708, 1249,1777]),
  trace('Northwestern ridge lane','lane',2.81,[1194,1708, 1176,1607, 1164,1509, 1180,1457, 1224,1446, 1306,1452, 1316.078,1452.639]),
  trace('Upper bath lane','lane',2.59,[1176,1607, 1244,1607, 1317,1618, 1357,1605, 1384,1577, 1399,1544]),
  trace('Harat Bab al-Amud','lane',2.86,[1316.078,1452.639, 1338,1437, 1427,1457, 1495,1489, 1582,1503, 1650,1524, 1682,1509, 1703,1592]),
  trace('Bab al-Sahira to the valley','lane',2.86,[1720,1150, 1724,1163, 1708,1171, 1660,1191, 1653,1258, 1666,1356, 1682,1462, 1682,1509]),
  trace('Northern houses','lane',2.75,[1338,1437, 1403,1362, 1476,1390, 1581,1376, 1666,1356, 1834,1332]),
  trace('High court lane','lane',2.25,[1403,1362, 1414,1306, 1498,1292, 1653,1258, 1769,1233]),
  trace('Saʿdiyya gardens','lane',2.51,[1495,1489, 1476,1390, 1414,1306]),
  trace('Lanes of Bab Hitta','lane',3.29,[1834,1332, 1851,1422, 1868,1557, 1875,1642]),
  trace('Road from the old pools','lane',2.8,[1682,1462, 1771,1446, 1851,1422, 1965,1412, 1989,1454, 2000,1536, 2004,1624]),
  trace('Orchard lane','lane',2.44,[1965,1412, 1949,1320, 1904,1287, 1902,1220, 1932,1168]),
  trace('Eastern ridge lane','lane',2.58,[1834,1332, 1816,1255, 1856,1237, 1902,1220, 2004,1185, 2082,1207, 2152,1199]),
  trace('Upper school road','lane',2.57,[1949,1320, 2021,1292, 2053,1295, 2132,1271, 2161,1337, 2178,1479, 2191,1503]),
  trace('Hospital lane','lane',2.49,[1419.3,1566.1, 1435.15,1548, 1447.22,1544.98, 1507,1563, 1589,1581, 1703,1557, 1703,1592]),
  trace('Northern school street','lane',2.63,[1544,1718, 1568,1663, 1631,1706, 1698,1692, 1749,1698]),
  trace('Street of the cotton merchants','street',3.29,[1653.8,1999, 1663.4,1997.6, 1725,1987.75, 1805,1975]),
  trace('Iron Gate lane','lane',3.21,[1639,1906, 1687,1902, 1725,1927, 1783,1907]),
  trace('Central school lane','lane',2.78,[1329,1955, 1387,1942, 1446,1940, 1507,1931, 1573,1922, 1598,2012, 1653.8,1999]),
  trace('Lower transverse','lane',2.68,[1451,1738, 1456,1826, 1432,1896, 1446,1940, 1439,2045, 1482,2045, 1598,2012]),
  trace('Central stair','lane',2.53,[1439,2045, 1479,2175]),
  trace('Parallel souqs','lane',2.13,[1353,2173, 1348,2081, 1344,1988, 1329,1955]),
  trace('Red stone alley','lane',2.08,[1363,2189, 1360,2116, 1355,2004, 1344,1988]),
  trace('Upper city bend','lane',3.05,[1108,2189, 1119,2202, 1195,2213, 1262,2223, 1327,2211]),
  trace('Convent lane','lane',2.86,[1028,2245, 1140,2259, 1174,2254, 1195,2213]),
  trace('Lane of the upper houses','lane',2.59,[1021,2374, 1078,2365, 1159,2351, 1206,2313, 1263,2284, 1322,2303]),
  trace('The street beside St James','lane',2.58,[1018,2480, 1083,2475, 1158,2457, 1209,2444, 1260,2452, 1314,2488]),
  trace('The garden branch','lane',2.57,[1206,2313, 1181,2424, 1175,2511, 1176,2577, 1207,2601, 1186,2708, 1190,2785]),
  trace('Lane to the southern gate','lane',2.59,[1309,2578, 1207,2601, 1186,2708, 1151,2818]),
  trace('Houses of al-Sharaf','lane',2.86,[1322,2303, 1398,2318, 1433,2267, 1512,2263, 1593,2238, 1717,2245]),
  trace('Lane above the lower gardens','lane',2.73,[1314,2488, 1397,2494, 1444,2486, 1531,2469, 1605,2455, 1706,2408]),
  trace('Synagogue court lane','lane',2.24,[1398,2318, 1432,2379, 1444,2486, 1479,2599, 1469,2628]),
  trace('Beyond the southern souqs','lane',2.48,[1439,2178, 1433,2267, 1432,2379, 1508,2399, 1599,2384, 1651,2388]),
  trace('Southern houses','lane',2.44,[1573,2161, 1593,2238, 1599,2384, 1605,2455, 1591,2609]),
  trace('The Maghrebi lane','lane',2.74,[1788,2106, 1801,2157, 1772,2188, 1780,2286, 1717,2245]),
  trace('Facing al-Buraq','lane',2.08,[1772,2188, 1822,2172, 1830,2225]),
  trace('Al-Maghariba approach','lane',2.31,[1704,2318, 1780,2286, 1844,2245]),
  trace('Court paving to the north','path',3.86,[1937,1813, 1936,1716, 1921,1629]),
  trace('Paving to the south','path',4.45,[1984,2080, 1987,2129, 1972,2147, 1991,2165, 1998,2206]),
  trace('Western path in the court','path',3.73,[1805,1975, 1830,1973, 1850,1995]),
  trace('Across the lower court','path',3.05,[1821,2098, 1892,2103, 1972,2147, 2051,2125, 2168,2099])
]

function beyond(name: string, kind: Stroke, width: number, xy: Point, line: number[]): Trace {
  return { name, kind, width, points: [xy,...points(line,ll)] }
}

const approaches: Trace[] = [
  trace('Path to the northern hills','path',2.41,[1212,1280, 1246,1196, 1378,1127, 1470,962, 1464,875, 1301,630, 1217,444, 1010,209]),
  trace('Road around the northern wall','path',3.1,[1184,1231, 1197,1274, 1331,1215, 1549,1152, 1663,1096, 1716,1136, 1720,1150]),
  trace('Eastern descent','path',3.22,[1663,1096, 1831,1044, 2122,947, 2196,995, 2291,1301, 2301,1469]),
  trace('Lower Kidron crossing','street',4.09,[2191,1503, 2203,1504, 2250,1493, 2301,1469, 2453,1443, 2408,1557, 2422,1618, 2491,1635, 2542,1637]),
  trace('Mary’s tomb','path',2.82,[2542,1637, 2571,1626, 2576,1595]),
  trace('Down the Kidron','path',2.64,[2422,1618, 2357,1783, 2380,1912, 2395,2073, 2412,2179, 2413,2266, 2291,2475, 2196,2711, 2103,3036, 1936,3238]),
  trace('Monuments in the valley','path',2.24,[2395,2073, 2452,2096, 2441,2208, 2412,2179]),
  trace('Footpath to Silwan','path',2.41,[1806,2505, 1808,2517, 1741,2577, 1674,2634, 1786,2823, 1799,3011, 1815,3115, 1835,3175, 1839,3197, 1870,3204, 1936,3238]),
  trace('The village hillside','lane',2.56,[1870,3204, 1896,3211, 1953,3188, 2018,3133, 2103,3036, 2239,3011, 2277,2893, 2288,2741, 2355,2631]),
  trace('Ridge to Nabi Daud','path',3.84,[1154,2833, 1155,2850, 1155,2892, 1115,2923, 1095,2963, 1085,3017]),
  trace('Western slope of Zion','path',2.87,[1155,2850, 1063,2858, 891,2854, 856,2914, 792,3057, 719,3096]),
  trace('Hinnom road','street',4.37,[855,2203, 851,2191, 832,2184, 820,2180, 767,2268, 778,2442, 751,2826, 743,3048, 719,3096, 664,3100, 602,3103, 576,3161, 643,3306]),
  trace('Western path by Mamilla','path',3.21,[820,2180, 676,2137, 468,2052, 273,2021, 148,2042, 96,2056]),
  trace('Jaffa road above the valley','street',4.81,[820,2180, 772,2131, 586,1998, 483,1843, 283,1679, 110,1561]),
  trace('Track linking the two main approaches','path',2.41,[483,1843, 614,1737, 851,1586, 1036,1416, 1184,1231]),
  trace('Tracks to the northwestern terraces','path',2.24,[110,1561, 366,1222, 466,938, 692,467, 1010,209]),
  trace('Small gate above Siloam','path',2.3,[1808,2517, 1840,2512, 1966,2501, 2055,2441, 2199,2355, 2291,2475]),
  trace('Qanat al-Sabil • western slope','aqueduct',1.16,[502,3338, 473,3227, 482,3111, 490,3004, 522,2900, 605,2823],.98),
  trace('Fountain branch on the southern dam','aqueduct',.68,[482,3111, 552,3099, 606,3092, 664,3088],.24),
  trace('Qanat al-Sabil • east of the bridge','aqueduct',1.13,[693,2791, 746,2821, 774,2951, 786,3104, 842,3202, 983,3271, 1111,3291, 1196,3277],1.12),
  trace('Qanat al-Sabil • Mount Zion contour','aqueduct',1.04,[1196,3277, 1292,3222, 1360,3095, 1412,3029, 1529,2947, 1538,2827, 1611,2696, 1657,2628],.87),
  beyond('The Valley of the Cross','path',2.37,ll(35.207,31.77563),[
    35.20837,31.77498, 35.20949,31.77391, 35.20911,31.77326, 35.20883,31.77266,
    35.208596,31.77228, 35.20865,31.771985, 35.208601,31.7719167, 35.2085316,31.7719167
  ]),
  beyond('Road toward Bethlehem','street',4.1,survey(643,3306),[
    35.22543,31.76861, 35.22373,31.76649, 35.22124,31.7637, 35.21823,31.75783, 35.21663,31.75315,
    35.21521,31.74951, 35.2137,31.74532, 35.21135,31.74192, 35.21013,31.73481, 35.20871,31.72726,
    35.20501,31.71701, 35.20553,31.71123, 35.20613,31.70685
  ]),
  beyond('Westward descent towards Jaffa','street',4.12,survey(110,1561),[
    35.21817,31.78256, 35.21389,31.78435, 35.20888,31.78678, 35.20472,31.78909, 35.20142,31.7902,
    35.1962,31.79131, 35.19051,31.79049, 35.18325,31.79201, 35.1779,31.7923, 35.16925,31.7942,
    35.1621,31.795, 35.15591,31.79471, 35.14991,31.79374
  ]),
  beyond('Through Lifta','path',2.7,ll(35.1962,31.79131),[
    35.19648,31.79321, 35.19476,31.79505, 35.19466,31.79653, 35.19297,31.79967, 35.19239,31.80213, 35.18907,31.80471
  ]),
  beyond('Way to ʿAyn Karim','path',3.22,survey(96,2056),[
    35.22128,31.77693, 35.21987,31.77643, 35.21865,31.77577, 35.2177,31.7759, 35.21554,31.77622, 35.21174,31.77592, 35.207,31.77563,
    35.20053,31.7751, 35.19646,31.77414, 35.18903,31.77362, 35.18354,31.77071, 35.17544,31.7698,
    35.17156,31.76899, 35.16584,31.76679, 35.16195,31.76792
  ]),
  beyond('Road towards Nablus','street',4.04,survey(1010,209),[
    35.22845,31.79211, 35.22868,31.79582, 35.22651,31.79911, 35.22736,31.80446,
    35.22992,31.80938, 35.22982,31.81504, 35.2281,31.82174, 35.2241,31.82662,
    35.22124,31.83134, 35.21936,31.83887, 35.2197,31.8463
  ]),
  beyond('Upper road towards al-ʿIsawiyya','path',2.62,survey(2122,947),[
    35.23844,31.78665, 35.23991,31.78984, 35.24256,31.79494, 35.24482,31.79752, 35.24718,31.80146
  ]),
  beyond('Gethsemane by al-Tur to Bethany','path',3.28,survey(2542,1637),[
    35.24008,31.77994, 35.24151,31.77951, 35.24391,31.77962, 35.24505,31.7789,
    35.24569,31.77872, 35.24719,31.77713, 35.24786,31.77502, 35.25121,31.77438,
    35.25362,31.77307, 35.25539,31.77102, 35.25805,31.77025, 35.26153,31.77113
  ]),
  beyond('Eastern track toward Jericho','street',3.61,ll(35.26153,31.77113),[
    35.26733,31.77112, 35.27131,31.77324, 35.2759,31.77418, 35.27841,31.77551,
    35.28393,31.77654, 35.28929,31.78064, 35.29544,31.78119, 35.30262,31.78149, 35.31065,31.78081
  ]),
  beyond('Hillside link to Abu Dis','path',2.52,ll(35.26153,31.77113),[
    35.26183,31.76777, 35.26416,31.76534, 35.26566,31.76363
  ]),
  beyond('Southern orchards track','path',2.62,survey(1936,3238),[
    35.23472,31.76847, 35.2324,31.7669, 35.23052,31.76448, 35.22815,31.76494, 35.22373,31.76649
  ]),
  beyond('Way to Bayt Safafa and al-Maliha','path',2.71,ll(35.21135,31.74192),[
    35.20793,31.74213, 35.20498,31.74242, 35.20172,31.7421, 35.1962,31.74444,
    35.1922,31.74707, 35.18776,31.75068, 35.18201,31.75445
  ]),
  beyond('Track to Sharafat','path',2.31,ll(35.20172,31.7421),[
    35.19866,31.73961, 35.19661,31.73781, 35.19321,31.73691
  ]),
  beyond('Track toward Umm Tuba','path',2.53,ll(35.23052,31.76448),[
    35.22909,31.75962, 35.23282,31.75315, 35.23456,31.7481, 35.23863,31.74392, 35.24196,31.73641
  ])
]

export const routes = [...walls,...streets,...approaches]
