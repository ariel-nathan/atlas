import {ll,type Zone,type Trace,type Stroke,type Use} from '../../period.ts'
import type {Point} from '../../types.ts'
import {atCotton,cottonBase,cottonStreet,crossing,pick} from './survey.ts'
import {turba,waterline} from './mamilla.ts'

// Old street axes on the rectified survey, then broader routes in WGS 84.
// Coordinates are hand readings and inferences, never a 1490 building count.
function points(project:(u:number,v:number)=>Point,p:number[]):Point[]{
  const out:Point[]=[]
  for(let i=0;i<p.length;i+=2)out.push(project(p[i],p[i+1]))
  return out
}
const sheet=(p:number[])=>points(pick,p)
const rural=(p:number[])=>points(ll,p)

export const zones:Zone[]=[]
function district(name:string,use:Use,density:number,yaw:number,floors:number,p:number[]) {
  zones.push({name,use,density,yaw,floors,points:sheet(p)})
}
function land(name:string,use:Use,p:number[],outer=false) {
  zones.push({name,use,points:outer?rural(p):sheet(p)})
}

// Leave a recess under the court stairs. The close-spaced control planes
// here prevent the 2.5 m terrain grid from closing the lower openings.
export const pads=[{altitude:739,outline:[
  ...sheet([1728,1640, 2200,1608, 2281,2285, 1871,2358, 1855,2234, 1807,2161]),
  atCotton(-9.46,-16.2),atCotton(-9.46,7.25),atCotton(9.46,7.25),atCotton(9.46,-17.2),
  ...sheet([1766,1884, 1752,1783])
]},
{altitude:cottonBase,outline:[atCotton(-4.41,-9.84),atCotton(4.41,-9.84),atCotton(4.41,1.91),atCotton(-4.41,1.91)]},
{altitude:734.52,outline:[atCotton(-6.8,-24),atCotton(6.8,-24),atCotton(6.8,-14.85),atCotton(-6.8,-14.85)]},
{altitude:cottonStreet,outline:[atCotton(-19,-110),atCotton(19,-110),atCotton(19,-88),atCotton(-19,-88)]},
{altitude:733.94,outline:[atCotton(-14,-123),atCotton(14,-123),atCotton(14,-116),atCotton(-14,-116)]},
// One exposed water level, chosen between the end elevations of the valley.
// This deliberately puts all nine bays on the same bedding plane.
{altitude:732,outline:sheet([588,2818, 716,2770, 745,2872, 743,3084, 598,3096, 600,2962])},
{altitude:771.15,outline:waterline},
{altitude:775.2,outline:[[-10,-10],[10,-10],[10,10],[-10,10]].map(([x,z]):Point=>[turba[0]+x,turba[1]+z])},
// A grading apron allows for the coarse terrain grid in the western valley.
{altitude:749,outline:[[-42,-31],[30,-31],[30,36],[-42,36]].map(([x,z]):Point=>[crossing[0]+x,crossing[1]+z])}]

district('Northwest ridge','residential',.65,.128,1.49,[
  625,1770, 740,1725, 855,1703, 980,1603, 1170,1420, 1249,1362, 1306,1444,
  1316,1594, 1322,1759, 1090,1807, 793,1852])
district('The lanes above the Patriarch’s Pool','dense',.883,.062,1.89,[
  625,1770, 793,1852, 1090,1807, 1109,2188, 945,2187, 855,2203, 622,1979, 587,1890])
district('Lanes around the Anastasis','dense',.919,.055,1.93,[
  1090,1807, 1322,1759, 1334,1953, 1346,2174, 1220,2180, 1109,2188])
district('Fork above al-Wad','dense',.951,.043,2.12,[
  1306,1444, 1399,1548, 1469,1632, 1548,1714, 1322,1759, 1316,1594])
district('Roof terraces west of al-Wad','dense',.973,.105,2.06,[
  1322,1759, 1548,1714, 1616,1785, 1640,1913, 1663,1996, 1710,2130, 1645,2140,
  1480,2166, 1346,2174, 1334,1953])
district('Between al-Wad and the portico','dense',.972,.181,2.32,[
  1469,1632, 1713,1596, 1915,1562, 2010,1544, 2018,1616, 1743,1650, 1804,1975,
  1828,2096, 1710,2130, 1663,1996, 1640,1913, 1616,1785, 1548,1714])
district('Northward from Bab al-Amud','residential',.775,.231,1.65,[
  1249,1362, 1370,1230, 1440,1214, 1510,1238, 1560,1190, 1682,1462, 1713,1596,
  1469,1632, 1399,1548, 1306,1444])
district('Old courts by Bab Hitta','residential',.704,.136,1.59,[
  1560,1190, 1720,1152, 1880,1101, 1959,1259, 1978,1402, 2010,1544, 1915,1562,
  1713,1596, 1682,1462])
district('Eastern garden quarter','residential',.328,.117,1.23,[
  1880,1101, 2050,1051, 2155,1028, 2190,1503, 2010,1544, 1978,1402, 1959,1259])
district('Upper lanes and Armenian houses','residential',.683,.04,1.63,[
  855,2203, 945,2187, 1109,2188, 1220,2180, 1214,2466, 1210,2659, 1154,2833,
  885,2820, 877,2410])
district('Ridge south of David Street','dense',.92,.041,1.84,[
  1220,2180, 1346,2174, 1480,2166, 1495,2427, 1457,2598, 1296,2648, 1210,2659,
  1214,2466])
district('Harat al-Sharaf','dense',.895,.113,1.8,[
  1480,2166, 1645,2140, 1710,2130, 1698,2310, 1806,2505, 1644,2594, 1545,2690,
  1457,2598, 1495,2427])
district('Harat al-Maghariba','dense',.921,.167,1.67,[
  1710,2130, 1828,2096, 1871,2358, 1823,2382, 1806,2505, 1698,2310])
district('Lower gardens of Zion','residential',.418,.247,1.29,[
  1210,2659, 1296,2648, 1457,2598, 1545,2690, 1460,2750, 1280,2810, 1154,2833])
district('Banu Harith, approximate','residential',.454,-.221,1.15,[
  745,2234, 829,2225, 839,2332, 808,2394, 734,2369])

land('West and centre of the Haram','open',[
  1743,1650, 2018,1616, 2200,1610, 2210,1706, 2087,1721, 2156,2194,
  2269,2175, 2281,2285, 1871,2358, 1828,2096, 1804,1975])
land('Olives east of the raised court','grove',[
  2087,1721, 2210,1706, 2269,2175, 2156,2194])
land('Approach to Bab al-Rahma','open',[2165,1799, 2224,1782, 2231,1842, 2169,1851])
land('Qibla forecourt','square',[1889,2185, 2063,2160, 2070,2200, 1899,2224])
land('Palace and turba','open',[1448,1794, 1544,1778, 1559,1843, 1457,1867])
land('The hospital ruins','open',[1164,1995, 1292,1976, 1303,2159, 1164,2169])
land('Forecourt of the Holy Sepulchre','square',[1131,1929, 1208,1921, 1217,1968, 1136,1971])
land('West tower precinct','open',[850,2224, 992,2220, 992,2371, 892,2398, 854,2362])
land('Grain square by Bab al-Khalil','square',[857,2184, 923,2147, 1008,2165, 1005,2210, 875,2220])
land('North road fork','square',[1266,1395, 1313,1422, 1330,1466, 1290,1469])
land('Yards on the western slope','open',[632,1943, 721,1919, 834,2038, 851,2149, 747,2106])
land('Fields by the northwest breaches','field',[683,1777, 858,1718, 965,1649, 935,1771, 780,1826])
land('Vineyards of the north ridge','garden',[978,1622, 1099,1502, 1197,1434, 1158,1586, 1003,1657])
land('Garden north of the convent','garden',[855,1886, 958,1852, 980,1904, 924,1955, 874,1942])
land('Yards at the northern approach','open',[1392,1243, 1494,1257, 1501,1309, 1443,1351])
land('Upper plots at Bab Hitta','field',[1587,1205, 1726,1167, 1842,1135, 1793,1246, 1649,1314])
land('Eastern plots','garden',[1929,1149, 2111,1066, 2125,1249, 2042,1321, 1967,1257])
land('School and former pools','open',[2011,1366, 2156,1337, 2175,1471, 2044,1520, 2015,1453])
land('Convent gardens west of St James','grove',[894,2428, 984,2436, 1001,2610, 894,2680])
land('Yard of St James','open',[1017,2509, 1116,2517, 1120,2614, 1018,2636])
land('Open ground on the Zion ridge','field',[911,2726, 1102,2735, 1114,2803, 910,2801])
land('Lower ridge gardens','garden',[1296,2683, 1421,2652, 1477,2717, 1307,2784])
land('Below the western enclosure','open',[1836,2304, 1865,2297, 1871,2358, 1859,2357])
land('Patriarch’s Pool','water',[1027,2053, 1087,2053, 1088,2161, 1028,2166])
land('Birkat Isra’il','open',[2010,1544, 2181,1519, 2187,1597, 2018,1616])
land('Upper reach of Birkat al-Sultan','water',[603,2818, 697,2783, 728,2872, 726,3072, 606,3080, 613,2949])
land('Pool by the Siloam spring','water',[1842,3151, 1865,3153, 1868,3186, 1847,3188])
zones.push({name:'Mamilla Pool',use:'water',points:waterline})
land('Burial ground of Mamilla','cemetery',[
  35.21883,31.77892, 35.22176,31.7792, 35.22255,31.77776, 35.2211,31.77659, 35.21858,31.77644],true)
land('Al-Sahira','cemetery',[1280,1078, 1344,941, 1617,883, 1674,1072, 1471,1165])
land('Outside Bab al-Rahma','cemetery',[2214,1623, 2296,1604, 2359,2048, 2337,2241, 2294,2269])
land('Burial ground east of the Kidron','cemetery',[2490,1828, 2636,1862, 2701,2368, 2568,2427])
land('Southern ridge burial ground','cemetery',[908,2858, 1051,2869, 991,2984, 1039,3143, 927,3181])
land('Ruin field on Mount Zion','open',[1004,2971, 1186,2938, 1223,3042, 1074,3131])
land('Southeast terraces','garden',[1899,2385, 2183,2326, 2250,2433, 2127,2604, 1867,2588])
land('Gardens above the spring','grove',[1916,2648, 2093,2644, 2134,2762, 2009,3045, 1882,3091])
land('Valley gardens around Siloam','garden',[1854,3247, 1947,3205, 2167,3061, 2034,3427, 1854,3551])
land('Terraces below Mount Zion','field',[1233,2944, 1336,2844, 1505,2860, 1466,3012, 1267,3167])
land('Hinnom orchards','grove',[749,3185, 876,3146, 1095,3277, 1366,3314, 1434,3402, 1127,3449])
land('Western olives','grove',[431,2247, 589,2301, 638,2475, 532,2703, 245,2608, 198,2442])
land('Terraces on the Ramla road','field',[9,1600, 370,1698, 483,1901, 224,1944, 36,1866])
land('Olives north of the city','grove',[686,820, 954,903, 939,1129, 823,1331, 541,1343])
land('Roadside plots','field',[1057,842, 1266,766, 1200,1086, 1055,1237])
land('Lower slopes of the Mount of Olives','grove',[2571,1672, 2878,1589, 3020,1783, 2928,2007, 2671,1843])
land('Older orchards by the Kidron','grove',[2181,729, 2355,653, 2476,1227, 2326,1342, 2243,1185])

// Silwan is an elongated village on the slope, across the stream from the spring.
district('Silwan','village',.56,-.29,1.27,[2344,2663, 2370,2652, 2322,2776,
  2312,2896, 2279,3025, 2195,3128, 2216,3082, 2269,2914, 2285,2741])
district('Dayr Abu Thur','village',.315,.192,1.14,[1259,3601, 1323,3589, 1347,3632, 1301,3677, 1247,3651])

// Selected hamlets mentioned in the early Ottoman registers. The radii are
// landscape conventions. The registers supply names only.
type Hamlet=[name:string,lon:number,lat:number,rx:number,rz:number,yaw:number,density:number]
const villages:Hamlet[]=[
  ['Qalunya',35.15595,31.79476,52,41,-.427,.469],
  ['Lifta',35.19454,31.79654,59,63,-.245,.52],
  ['Ayn Karim',35.16189,31.76781,61,59,.294,.517],
  ['Al-Maliha',35.18224,31.75434,63,43,-.427,.492],
  ['Bayt Safafa',35.20168,31.74209,61,45,.144,.438],
  ['Sur Bahir',35.23146,31.73942,66,41,.327,.436],
  ['Umm Tuba',35.23289,31.72557,39,31,-.377,.338],
  ['Al-Tur',35.24583,31.77906,46,41,.169,.462],
  ['Al-Ayzariyya · Bethany',35.26142,31.77111,61,57,-.192,.492],
  ['Abu Dis',35.26573,31.76374,54,55,.336,.413],
  ['Al-Isawiyya',35.24712,31.80146,59,48,-.342,.435],
  ['Anata',35.26083,31.80977,54,43,-.196,.408],
  ['Shufat',35.22986,31.81487,39,35,.238,.408],
  ['Bayt Hanina',35.21473,31.83115,53,46,-.239,.466]
]
for(const [name,lon,lat,rx,rz,yaw,density] of villages){
  const [x,z]=ll(lon,lat),s=Math.sin(yaw),c=Math.cos(yaw)
  const pts:Point[]=[[-.91,-.53],[-.26,-1],[.72,-.75],[1.06,.22],[.67,.84],[-.33,1.05],[-.97,.42]]
  zones.push({name,use:'village',density,yaw,floors:1.216,points:pts.map(([u,v])=>
    [x+u*rx*c+v*rz*s,z-u*rx*s+v*rz*c])})
}
land('West of Lifta','grove',[35.1909,31.7982, 35.1938,31.7984, 35.1933,31.7953, 35.1901,31.7943],true)
land('Across the lower valley at Qalunya','garden',[35.1532,31.7942, 35.1569,31.794, 35.1565,31.7924, 35.1521,31.7927],true)
land('Vineyards below Ayn Karim','field',[35.1588,31.7711, 35.1638,31.7697, 35.1631,31.7688, 35.1591,31.769],true)
land('Orchards of Ayn Karim','grove',[35.1581,31.7684, 35.1609,31.7688, 35.16,31.7654, 35.1563,31.7666],true)
land('Wall terraces above the western valley','field',[35.1732,31.7747, 35.1781,31.7729, 35.1743,31.7697, 35.1713,31.7715],true)
land('Below al-Maliha','grove',[35.1803,31.7538, 35.1841,31.7536, 35.1821,31.751, 35.1793,31.7517],true)
land('By the monastery','grove',[35.2044,31.7738, 35.2073,31.7734, 35.2082,31.7707, 35.2056,31.77],true)
land('West of the monastery','field',[35.1991,31.7766, 35.2035,31.7756, 35.2031,31.7731, 35.1982,31.774],true)
land('The southern fields','field',[35.1987,31.7458, 35.2042,31.7469, 35.2049,31.7437, 35.1983,31.7434],true)
land('South ridge orchards','grove',[35.2187,31.7616, 35.2215,31.7629, 35.2234,31.7591, 35.2202,31.7587],true)
land('Hill orchards at Sur Bahir','grove',[35.2288,31.7383, 35.2316,31.7386, 35.2324,31.7359, 35.2284,31.7348],true)
land('At the head of the valley','field',[35.2316,31.73, 35.2344,31.7316, 35.2376,31.7286, 35.2341,31.7275],true)
land('East of the summit','grove',[35.247,31.7804, 35.2496,31.7811, 35.25,31.7788, 35.2472,31.778],true)
land('Bethany plots','field',[35.2579,31.7731, 35.2609,31.7724, 35.2601,31.7703, 35.2567,31.7713],true)
land('Hillside below Abu Dis','grove',[35.2668,31.7659, 35.2697,31.7648, 35.2691,31.7623, 35.2672,31.7621],true)
land('Below al-Isawiyya','grove',[35.2446,31.8024, 35.2464,31.8015, 35.2463,31.7998, 35.244,31.7991],true)
land('Plots at Anata','field',[35.2594,31.8137, 35.2628,31.8123, 35.2607,31.8111, 35.2583,31.8116],true)
land('Nablus road orchards','grove',[35.2242,31.8062, 35.2274,31.8074, 35.2281,31.8031, 35.2264,31.8016],true)
land('Fields near Bayt Hanina','field',[35.2131,31.8303, 35.2177,31.8299, 35.2173,31.8273, 35.2131,31.8268],true)

export const routes:Trace[]=[]
function way(name:string,kind:Stroke,width:number,p:number[],height?:number) {
  routes.push({name,kind,width,points:sheet(p),...(height===undefined?{}:{height})})
}
function path(name:string,width:number,anchor:Point,p:number[]) {
  routes.push({name,kind:'path',width,points:[anchor,...rural(p)]})
}
const lane=(name:string,p:number[],w=2.7)=>way(name,'lane',w,p)
const trail=(name:string,p:number[],w=2.6)=>way(name,'path',w,p)

// Major axes, then lanes retaining intersections and changes of slope.
way('David Street','street',4.78,[855,2203, 866,2212, 945,2187, 1016,2191, 1109,2188, 1220,2180, 1346,2174])
way('Chain Street','street',4.53,[1346,2174, 1480,2166, 1563,2151, 1645,2140, 1710,2130, 1776,2108, 1828,2096])
way('Approach from Bab al-Amud','street',5.17,[1249,1362, 1288,1418, 1306,1444])
way('Street to the three roofs','street',4.16,[1306,1444, 1316,1594, 1322,1759, 1326,1848, 1334,1953, 1346,2174])
const wad=atCotton(0,-101.25)
routes.push({name:'Al-Wad',kind:'street',width:4.21,points:[
  ...sheet([1306,1444, 1399,1548, 1469,1632, 1548,1714, 1616,1785, 1640,1913]),
  atCotton(12,-101.9),wad,atCotton(-12,-100.2),...sheet([1710,2130, 1698,2310, 1748,2404, 1806,2505])]})
way('Road to Sitti Maryam','street',4.31,[1469,1632, 1591,1614, 1713,1596, 1865,1568, 1915,1562, 2010,1544, 2190,1503])
way('High street by St James','street',4.29,[1016,2191, 1018,2339, 1021,2483, 1016,2690, 1085,2775, 1154,2833])
// Keep the line continuous on the plan. The stone paving covers this
// terrain trace between the west stair and the court apron.
const cottonApproach=atCotton(0,9.9)
routes.push({name:'The cotton passage',kind:'street',width:3.75,points:[wad,atCotton(0,-98.37),cottonApproach]})
way('The climb past Sitt Tunshuq','street',3.02,[1326,1848, 1393,1836, 1502,1817, 1616,1785, 1766,1783])
lane('From the western ridge to the valley',[630,1772, 793,1852, 931,1831, 1090,1807, 1206,1783, 1322,1759, 1548,1714],3.73)
lane('The northwestern slope',[855,1703, 930,1701, 1053,1664, 1192,1619, 1316,1594, 1426,1580])
lane('East of the vineyards',[1194,1410, 1206,1492, 1192,1619, 1206,1783])
lane('West of the vineyards',[1053,1664, 1061,1711, 1090,1807])
lane('Through the upper lanes',[711,1811, 789,1882, 815,1970, 926,1984, 987,1995, 1102,1991])
lane('Towards the old pool',[793,1852, 801,1904, 854,1911, 869,1976, 901,2074, 865,2161, 855,2203])
lane('Western bend',[931,1831, 943,1931, 987,1995, 972,2068, 945,2187],3.1)
lane('Above the parvis',[1090,1807, 1094,1882, 1102,1991, 1109,2188],3.61)
lane('South of the Anastasis',[1102,1991, 1152,1960, 1256,1955, 1334,1953],3.09)
lane('East of the choir',[1244,1776, 1253,1880, 1256,1955])
lane('Around the old hospital',[1152,1960, 1159,2102, 1161,2184])
lane('Western passage of the three',[1319,1954, 1329,2175],2.39)
lane('Eastern passage of the three',[1351,1952, 1361,2173],2.39)
lane('Upper end of the roofs',[1256,1955, 1334,1953, 1413,1936, 1503,1912, 1640,1913])
lane('South of the palace',[1329,1894, 1398,1879, 1464,1880, 1576,1859, 1629,1854])
lane('Over the valley',[1393,1836, 1403,1867, 1413,1936, 1422,2052, 1438,2168])
lane('Steps west of Chain Street',[1503,1912, 1511,2019, 1536,2076, 1563,2151])
routes.push({name:'The eastern descent',kind:'lane',width:2.85,points:[
  ...sheet([1340,2059, 1422,2052, 1511,2019, 1602,2003]),wad]})
lane('Above the Chain Gate',[1563,2151, 1617,2112, 1634,2083, 1693,2068, 1809,2043])
lane('To the Iron Gate',[1640,1913, 1728,1909, 1798,1904],3.147)
lane('By the northwestern minaret',[1548,1714, 1611,1695, 1749,1662])
lane('Lane below the northern approach',[1399,1548, 1497,1501, 1606,1475, 1682,1462, 1803,1435, 1978,1402])
lane('Across the north quarter',[1306,1444, 1415,1387, 1531,1377, 1643,1356, 1832,1320, 1968,1321])
lane('From the northern gardens',[1370,1230, 1415,1387, 1469,1516, 1516,1625])
lane('From Bab al-Sahira',[1720,1152, 1696,1229, 1643,1356, 1682,1462, 1713,1596, 1749,1662],3.45)
lane('Near the north portico',[1803,1435, 1847,1537, 1865,1568, 1864,1645])
lane('To Bab Hitta',[1880,1101, 1959,1259, 1978,1402, 2010,1544, 2003,1630],3.37)
lane('Salahiyya turn',[1978,1402, 2022,1422, 2056,1435, 2092,1441])
lane('Beside the older pool',[2190,1503, 2196,1569, 2197,1609])
lane('Southward along the old cardo',[1346,2174, 1351,2285, 1342,2413, 1341,2502, 1326,2603, 1296,2648, 1279,2738, 1299,2781],3.61)
lane('West of the synagogue',[1220,2180, 1215,2283, 1214,2466, 1210,2659, 1154,2833])
lane('Below the western court',[1018,2339, 1136,2308, 1215,2283, 1351,2285, 1487,2267, 1598,2251, 1701,2249])
lane('A lane of the ridge',[1021,2483, 1148,2469, 1214,2466, 1342,2413, 1495,2427])
lane('From the Armenian court',[1014,2608, 1119,2615, 1211,2599, 1326,2603, 1457,2598, 1513,2597])
lane('By the old synagogue',[1341,2502, 1391,2502, 1464,2479, 1495,2427, 1593,2389, 1731,2377])
lane('Southeast ridge',[1480,2166, 1487,2267, 1495,2427, 1457,2598, 1460,2750])
lane('Harat al-Sharaf',[1598,2251, 1593,2389, 1634,2509, 1644,2594])
lane('Lower winding lane',[1710,2130, 1774,2195, 1797,2299, 1777,2393, 1806,2505])
lane('Lower cross lane',[1703,2225, 1774,2195, 1813,2191])
lane('Below the west portico',[1698,2310, 1797,2299, 1841,2272, 1856,2345])
lane('Lower ridge path',[1210,2659, 1296,2648, 1406,2633, 1545,2690, 1644,2594, 1806,2505])
lane('South of the gardens',[1016,2690, 900,2703, 900,2806])


// Paved walks to the eight stairs and on to the southern hall.
routes.push({name:'From Bab al-Qattanin',kind:'lane',width:4.8,points:[
  cottonApproach,...sheet([1826,1979, 1848,1992])]})
lane('From Bab al-Hadid',[1798,1904, 1825,1889],3.919)
lane('Walk beside the portico',[1766,1783, 1791,1815, 1825,1889, 1835,1942, 1848,1992, 1867,2077, 1894,2186, 1907,2297],4.02)
lane('The northeast stair',[2003,1630, 2009,1799],4.181)
lane('From the middle north gate',[1864,1645, 1903,1727, 1937,1809],4.381)
lane('The east walk',[2097,1957, 2144,1952, 2188,1881, 2211,1826],3.455)
lane('The southeast stair',[2055,2076, 2023,2162, 2014,2209],3.467)
lane('Walk towards the Cup',[1828,2096, 1867,2077, 1914,2138, 1984,2145, 2023,2162, 2146,2159],3.804)
lane('South stair and Al-Aqsa',[1977,2086, 1984,2145, 1997,2211],6.81)

// The only long continuous lengths belong to the Haram. Outside, low
// separated fragments indicate the possible range of surviving masonry.
way('North end of the eastern enclosure','wall',2.33,[2200,1610, 2219,1799],4.207)
way('East enclosure below the closed gate','wall',2.34,[2223,1827, 2254,2074, 2281,2285],4.78)
way('Southern enclosure','wall',2.48,[2281,2285, 2126,2316, 2011,2334, 1871,2358],4.174)
way('Western enclosure below the portico','wall',2.48,[1856,2228, 1871,2358],3.86)
way('Near the northwestern angle','wall',2.38,[596,1890, 626,1778, 672,1759],1.42)
way('By the upper fields','wall',1.83,[878,1689, 951,1624],.819)
way('Below the north road','wall',2.226,[1087,1507, 1164,1425],1.128)
way('By the northern descent','wall',1.94,[1297,1319, 1351,1263],2.395)
way('Beside al-Sahira','wall',2.143,[1590,1184, 1693,1159],1.118)
way('West of the excavated court','wall',2.29,[1803,1129, 1885,1101],2.565)
way('Stones by the eastern plots','wall',2.11,[1983,1068, 2053,1059],1.339)
way('Eastern angle','wall',2.309,[2094,1041, 2154,1031, 2161,1122],2.252)
way('South of the Mary road','wall',1.916,[2197,1542, 2201,1611],2.926)
way('Rubble by the western track','wall',1.964,[660,2018, 705,2059],.961)
way('Southwestern ridge','wall',2.235,[884,2608, 887,2664],1.362)
way('South of the gardens','wall',2.162,[968,2823, 1050,2826],.869)
way('At the descent from Zion','wall',2.17,[1211,2825, 1272,2807],1.182)
way('Above the lower valley','wall',1.696,[1562,2678, 1622,2611],.793)

trail('Road from the west',[855,2203, 830,2181, 662,2151, 422,2051, 276,2023, 145,1990],4.711)
trail('Above the western ravine',[830,2181, 762,2122, 620,2064, 513,1882, 582,1744, 630,1772],3.244)
trail('Around the northwest ridge',[582,1744, 615,1628, 818,1542, 1030,1342, 1218,1316, 1249,1362])
trail('Approach from Nablus',[1249,1362, 1218,1316, 1164,1163, 1148,872, 1127,647, 1190,347],4.127)
trail('Beyond al-Sahira',[1218,1316, 1381,1217, 1574,1149, 1671,1114, 1720,1152])
trail('Through the northern hills',[1671,1114, 1722,1001, 1735,782, 1735,434])
trail('Along the upper Kidron',[1722,1001, 2035,965, 2241,975, 2306,1157, 2392,1356, 2411,1506])
trail('Descent towards Gethsemane',[2190,1503, 2267,1482, 2371,1456, 2411,1506, 2414,1617, 2540,1642],3.93)
trail('From the valley to Mary’s tomb',[2540,1642, 2577,1632, 2578,1596],2.827)
trail('The valley floor',[2414,1617, 2366,1811, 2404,1952, 2427,2077, 2408,2304,
  2367,2502, 2262,2644, 2209,2786, 2119,3052, 2006,3292, 2019,3641],3.187)
trail('To the northern rock tomb',[2427,2077, 2464,2109])
trail('To the southern rock tomb',[2418,2182, 2487,2209])
trail('From the southern entrance to the spring',[1806,2505, 1707,2613, 1745,2799, 1781,3003, 1839,3146],3.071)
trail('Silwan hillside',[1869,3165, 2031,3139, 2119,3052, 2263,2991, 2291,2812, 2344,2663],2.399)
trail('To Mount Zion',[1154,2833, 1141,2897, 1101,2963, 1080,3019],3.418)
trail('South of the old tower',[855,2203, 808,2217, 790,2300, 785,2406, 806,2592, 846,2866, 895,2870, 1154,2833],3.018)
trail('Western side of Zion',[846,2866, 794,2994, 722,3092, 599,3094],3.654)
trail('Descent to the crossing',[830,2181, 708,2222, 666,2366, 523,2638, 546,2944, 599,3094],3.927)
trail('Southern ridge road',[599,3094, 659,3252, 811,3457, 1070,3556, 1263,3614],3.055)
trail('Footpath below Abu Thur',[1070,3556, 1356,3721, 1585,3661, 1854,3466, 2006,3292])
trail('Below the lower aqueduct',[601,2829, 551,2896, 547,2951])

// The elevated troughs intentionally cross the reservoir rim on their way
// from the bridge ends to dry ground. Leave the intervening hillside gaps.
way('Western end of the channel','aqueduct',1.396,[591,2825, 609,2819],4.298)
way('Eastern end of the channel','aqueduct',1.396,[691,2789, 715,2780],4.298)
way('Traces of the western watercourse','aqueduct',1.071,[514,3113, 523,2952, 530,2841],1.067)
way('Watercourse towards Zion','aqueduct',1.067,[757,2912, 778,2972, 781,3099,
  841,3192, 1008,3269, 1105,3282, 1228,3264],1.067)
way('Channel above the lower valley','aqueduct',1.011,[1307,3194, 1374,3079, 1508,2952, 1543,2823, 1606,2712],.796)

path('Ridge road towards Ramla',3.947,pick(276,2023),[
  35.2215,31.77956, 35.2188,31.7812, 35.2121,31.7848, 35.2061,31.7864, 35.2012,31.79,
  35.1962,31.7914, 35.1878,31.7929, 35.1834,31.7941, 35.1778,31.7925, 35.1711,31.7924,
  35.163,31.7946, 35.15595,31.79476, 35.1491,31.7993])
path('The Lifta descent',2.49,ll(35.1962,31.7914),[35.1966,31.7939, 35.19454,31.79654, 35.1903,31.8013])
// A southern way is mentioned alongside the graves. The bends around the
// portal and the connection to the southeastern bank are interpolations.
path('Cemetery path by al-Kubakiyya',2.19,ll(35.2215,31.77956),[
  35.22157,31.7791, 35.22155,31.77862, 35.221572,31.77851, 35.22153,31.77848,
  35.22151,31.7783, 35.22149,31.7779, 35.22162,31.7775, 35.22197,31.77694, 35.22243,31.7768])
path('Approach to Mamilla Pool',1.832,ll(35.22162,31.7775),[
  35.22146,31.77756, 35.221299,31.777648, 35.221166,31.777663])
// The valley road bends around the eastern and southern walls. Wilson's
// environs map and the later Palestine sheets give broad approaches only.
const valley=(x:number,z:number):Point=>[crossing[0]+x,crossing[1]+z]
const junction=valley(33,20.5)
routes.push({name:'The western monastery road',kind:'path',width:2.971,points:[
  pick(145,1990),...rural([35.22243,31.7768, 35.2196,31.7763, 35.2159,31.7746, 35.2116,31.7742]),
  valley(168,-94),valley(92,-23),valley(57,4),junction,valley(25.8,20.5)]})
routes.push({name:'The way to Ayn Karim',kind:'path',width:2.936,points:[
  junction,valley(33,31),valley(21,39),valley(-18,43),
  ...rural([35.2051,31.7715, 35.1991,31.7716, 35.1925,31.7699, 35.1859,31.7706,
  35.1772,31.7703, 35.1697,31.7681, 35.16189,31.76781, 35.1553,31.7668, 35.1497,31.7682])]})
path('Old track between the western valleys',2.201,ll(35.16189,31.76781),[
  35.1632,31.7638, 35.1679,31.7592, 35.1754,31.7579, 35.18224,31.75434, 35.19,31.7494, 35.20168,31.74209])
path('To Bethlehem and Hebron',3.836,pick(599,3094),[
  35.2243,31.768, 35.2245,31.7618, 35.2224,31.755, 35.2165,31.7476, 35.2116,31.7413,
  35.2095,31.7354, 35.2065,31.73, 35.205,31.7251, 35.2056,31.7181, 35.2044,31.7104, 35.2038,31.7063])
path('Bayt Safafa branch',2.78,ll(35.2116,31.7413),[35.2078,31.7423, 35.20168,31.74209])
path('Southern villages',2.614,pick(1263,3614),[
  35.2313,31.7601, 35.2299,31.7538, 35.2331,31.7451, 35.23146,31.73942, 35.2326,31.7343,
  35.23289,31.72557, 35.2302,31.7175, 35.2282,31.7096])
path('The way over the Mount of Olives',3.016,pick(2540,1642),[
  35.2405,31.78005, 35.24216,31.77989, 35.24332,31.77931, 35.24486,31.77887, 35.24583,31.77906,
  35.2488,31.7771, 35.2524,31.7768, 35.2559,31.7747, 35.259,31.7737, 35.26142,31.77111])
path('From Bethany towards Jericho',3.446,ll(35.26142,31.77111),[
  35.2668,31.7718, 35.2723,31.7737, 35.2784,31.7757, 35.2839,31.7751, 35.292,31.777,
  35.3006,31.7851, 35.3088,31.7877, 35.3138,31.7904])
path('Road below the summit',3.129,pick(2367,2502),[
  35.2404,31.7756, 35.2453,31.774, 35.2494,31.7732, 35.2526,31.7711, 35.2573,31.77178, 35.26142,31.77111])
path('Beyond Bethany',2.618,ll(35.26142,31.77111),[
  35.2623,31.7684, 35.26573,31.76374, 35.2665,31.7571, 35.2651,31.7513])
path('Nablus road',3.812,pick(1190,347),[
  35.23186,31.7927, 35.2322,31.7989, 35.23178,31.8048, 35.22986,31.81487, 35.2271,31.8226,
  35.2244,31.8284, 35.2249,31.8379, 35.2221,31.8466])
path('Northwest branch',2.692,ll(35.2244,31.8284),[35.2197,31.8287, 35.21473,31.83115, 35.2083,31.8357])
path('From the ridge to Anata',2.853,pick(1735,434),[
  35.23735,31.7929, 35.2424,31.7974, 35.24712,31.80146, 35.2537,31.8069, 35.26083,31.80977,
  35.2648,31.8132, 35.2679,31.8183])
