import type {Period, Zone} from '../../period.ts'
import type {Point} from '../../types.ts'

export function around(x:number,z:number,w:number,d:number,yaw=0):Point[]{
  const c=Math.cos(yaw),s=Math.sin(yaw)
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+(c*a*w+s*b*d)/2,z+(c*b*d-s*a*w)/2])
}

export const blocks:NonNullable<Period['buildings']>=[]
export const courts:Zone[]=[]
function mass(x:number,z:number,w:number,d:number,height:number,yaw=0,kind='public'){
  blocks.push({height,points:around(x,z,w,d,yaw),kind})
}
function yard(name:string,x:number,z:number,w:number,d:number,yaw=0){
  courts.push({name,use:'open',points:around(x,z,w,d,yaw)})
}

// Long wings with open lawns on the Givat Ram campus. Dates support the
// institutions and the building type, not these schematic wall positions.
yard('Givat Ram library and lecture halls',-3291,12,154,508,-.051)
mass(-3265,31,76,48,13.2,-.041)
mass(-3294,115,43,61,11,-.041)
mass(-3314,196,83,27,9.4,-.041)
mass(-3276,-47,65,23,10,-.041)
mass(-3321,-114,76,21,10,-.041)
mass(-3264,-161,57,19,9,-.041)
mass(-3312,-205,88,19,9,-.041)
for(let i=0;i<4;i++)mass(-3009+i*12,-549+i*45,62,17,11.6,.13)

// The early medical campus at the western edge of the scene.
yard('Ein Karem hospital campus',-7484,1015,278,213,-.38)
mass(-7479,1037,112,29,24,-.38)
mass(-7526,967,111,24,13,-.38)
mass(-7554,1028,31,64,10,-.38)
mass(-7414,997,49,27,10,-.38)

// Jerusalem’s older university buildings above the grove on Mount Scopus.
yard('Mount Scopus academic courts',1062,-2066,229,318,.27)
for(const [x,z,w,d,h] of [[1083,-2158,99,26,13],[1033,-2094,55,26,14],[1101,-2039,74,24,13],[1045,-1961,119,27,11]]){
  mass(x,z,w,d,h,.27)
}

// Heritage compounds read from the period plan, simplified to connected
// limestone wings. The open center of each group remains unbuilt.
function cloister(name:string,x:number,z:number,w:number,d:number,bay:number,h:number,yaw:number){
  yard(name,x,z,w+6,d+6,yaw)
  const c=Math.cos(yaw),s=Math.sin(yaw)
  for(const side of [-1,1]){
    const a=side*(d-bay)*.5,b=side*(w-bay)*.5
    mass(x+s*a,z+c*a,w,bay,h,yaw,'religious')
    mass(x+c*b,z-s*b,bay,d-2*bay-.18,h-1.4,yaw,'religious')
  }
}
cloister('Saint James monastery',-161,319,66,49,11.6,10,-.021)
cloister('Greek Patriarchate',-226,-246,65,27,7.3,12,.13)
cloister('Latin Patriarchate',-388,-111,47,31,9,11.3,-.57)
cloister('Larger convent above the Via Dolorosa',-115,-209,62,23,6.4,12,.12)
cloister('Saint Saviour’s convent',-313,-229,76,48,10.9,12,.11)
cloister('Saint Paul’s Hospice',-56,-690,64,47,11,12,.21)
cloister('Notre Dame hospice',-499,-351,86,75,15,16,.49)
cloister('Augusta Victoria courts',1347,-1134,85,66,15,13,.23)
cloister('Ascension convent buildings',1615,-202,61,76,11,9,-.18)
cloister('American Colony gardens',-104,-1466,64,59,12,10,-.26)
cloister('San Simon monastery',-2421,1682,57,47,11,9,-.32)
cloister('Ein Karem church grounds',-6580,1123,58,44,9,10,.21)

// A row group expresses several separate stair cores and flats. Keep each
// footprint short enough to follow a hillside without anchoring a whole ridge.
function rows(name:string,x:number,z:number,n:number,pairs:number,angle:number,length:number,step:number){
  const c=Math.cos(angle),s=Math.sin(angle)
  yard(name,x,z,pairs*(length+15)+9,n*step+9,angle)
  for(let i=0;i<n;i++)for(let j=0;j<pairs;j++){
    const a=(j+.5-pairs*.5)*(length+15)+(i%3-1)*3.18,b=(i+.5-n*.5)*step
    mass(x+c*a+s*b,z+c*b-s*a,length-(j+i)%3*2.12,11.52,10.33+((i+j)%2)*2.83,angle,'apartments')
  }
}
rows('New flats on the Kiryat Hayovel ridge',-5471,1133,6,3,.43,55,34)
rows('Kiryat Hayovel western slope',-5731,1440,5,3,.13,51,37)
rows('Eastern apartment terraces',-5017,1535,5,2,.33,62,33)
rows('Ir Ganim flats',-5409,2186,4,3,-.18,49,37)
rows('Kiryat Menachem flats',-5929,1936,5,3,-.23,58,36)
rows('Gonen southern rows',-2384,2715,5,3,.21,56,34)
rows('Katamonim slope',-2314,2075,6,3,-.17,57,37)
rows('Katamonim eastern rows',-1968,2021,4,2,-.41,54,33)
rows('Kiryat Moshe blocks',-3684,-1050,4,2,.38,57,34)
rows('Sanhedria row housing',-1377,-2477,4,2,-.41,52,36)
rows('Small blocks below Sheikh Jarrah',67,-1924,3,2,.31,27,32)

// Station approaches, read across Survey of Palestine sheets 14 A and 14 C.
// Keep the east face clear of the passenger entrance and the south forecourt
// clear of the former printing office. Its three wings leave two open courts.
yard('Former printing office yards',-529,1115,70,58,.046)
mass(-522,1093,46,13,9.3,.044)
mass(-553,1106,9.2,17,6.4,.044)
mass(-521,1112.4,12.7,23.1,7.4,.044)
mass(-496.9,1106.5,7.8,14.3,7.8,.39)
mass(-535.5,1149,13,8,4.2,.044)
mass(-569,1055,9.3,15,6.9,.115,'tiled')
mass(-533,999,13.7,13.4,3.1,.083)
mass(-593,885,13.6,9.6,6.1,-.073,'tiled')
mass(-642,969,11.5,16.6,4.6,.056)
mass(-651,913,5.3,9,4.2,.06)
mass(-680,846,7.2,12.6,5.3,-.17,'tiled')
mass(-409,1025,11,7.8,5.6,-.23)
mass(-441,1148,15.2,14,7.9,-.31,'tiled')

// The former eye hospital spanned both sides of Hebron Road. The west
// building has an enclosed courtyard, the east ranges step down the slope.
yard('Former St John’s west court',-487,891,24,27,.51)
mass(-492.29,881.55,22.5,4.95,8.2,.51)
mass(-481.71,900.45,22.5,4.95,8.3,.51)
mass(-494.57,895.24,4.84,16.24,7.8,.51)
mass(-479.43,886.76,4.84,16.24,10.2,.51)
mass(-459.63,857.22,17.2,14.3,10.8,.54)
mass(-448.25,862.58,6.6,6.21,8.3,.54)
mass(-445.52,871.03,24.5,8.24,10.4,.54)
mass(-443.62,889.6,8.3,25.2,9.6,.54)
mass(-429.19,889.52,16.2,11.21,8.9,.54)

// Selected detached houses and small apartment buildings. The first two
// values locate the center, the next three give width, depth and height.
// Leave ordinary garden parcels between ranges and along the railway.
function houses(angle:number,plots:number[][]){
  for(const [x,z,w,d,h,yaw=angle] of plots)mass(x,z,w,d,h,yaw,'tiled')
}

// The houses step back from the curve of Hebron Road, east of the station.
houses(.056,[
  [-494,1190,11,17,7.8,-.266],[-494,1216,16,18,8.6,-.19],
  [-476,1238,9,11,6.2],[-457,1241,7,6.5,5.3],[-468,1271,12,14,7.9],
  [-474,1295,11,12,7.6],[-478,1319,14,13,8.2],[-503,1321,14,14,9.1],
  [-501,1344,14,11,6.6],[-511,1364,13,12,7.2],[-511,1384,14,13,7.8],
  [-483,1355,12,13,7.2],[-482,1377,14,11,8.9],[-516,1405,12,13,9.5],
  [-511,1262,8,7,5.4],[-438,1280,11,14,7.2],[-481,1261,8,7,5.5],[-512,1299,14,11,7.1],
  [-414,1277,14,11,7.3],[-394,1272,17,16,8.8],[-399,1218,13,13,8.4],
  [-425,1349,12,10,8],[-666,1301,7,11,4.7],[-650,1292,12,7,5.1]
])

// The triangular block south of the meeting hall. Lloyd George Street
// passes the front of the larger cinema before reaching the inner lanes.
mass(-703,1209,19.1,14.5,7.5,.057)
mass(-703,1222,12,9.3,6.1,.057)
mass(-837,1346,21,14,9.1,-.68)
houses(.88,[
  [-764,1160,16.4,16,9.4],[-781,1187,14,13,7.8],[-801,1209,13,12,8.1],
  [-819,1234,13,10.8,7.4],[-833,1253,17,11,9.3],[-814,1258,14,9,7.7],
  [-792,1261,14.5,15.5,8.3],[-858,1279,12.3,12.5,7.6],
  [-771,1231,10.2,10.5,7.9],[-755,1248,12,13.6,8.4],[-739,1202,16,10,6.8,.08],
  [-715,1240,14.2,11,8.1],[-735,1265,12,9,6.2],[-710,1274,10,13,6.5,.065],
  [-696,1294,10.5,11,7.6,.035],[-754,1284,13,9,6.1],[-778,1306,12.2,11,7.1],
  [-798,1332,14.2,10,8.2],[-830,1303,14.2,5.4,5.3],[-888,1301,16,12,7.7],
  [-887,1329,13,12.1,7.9],[-912,1321,11.1,7.8,6.7],[-816,1358,11,12,8.2],
  [-774,1356,12,15,7.7],[-744,1337,22,15,8.8],[-726,1356,18,15,8.1],
  [-702,1336,9,12,6.4,.052],[-721,1373,14,9.5,7.4],[-793,1386,11.6,12.6,8.4],
  [-835,1381,9,12,8.1],[-924,1351,17,14,8.5],[-940,1370,14,17,8.2],
  [-965,1386,14,14,7.3],[-965,1407,13,14,8.9],[-937,1412,11,21,8.8],
  [-895,1374,11,14,7.9],[-876,1393,13,10,7.3],[-874,1424,13.4,12,8.1]
])

// Garden houses west of Emek Refaim and the larger ranges near the bend.
houses(.864,[
  [-790,1120,15,13.4,8.5],[-800,1116,26,6.1,7.3],[-779,1106,6.6,7.3,5.1],
  [-837,1159,20,12.5,9.3],[-824,1170,11.3,12,8.4],[-843,1180,8.1,15.5,7.4],
  [-860,1213,12,12,8.2],[-874,1220,6.1,7,5.5],[-886,1246,9,12,7.4],
  [-903,1243,9,12,8.6],[-921,1255,10,14,7.2],[-904,1270,10,12,8.3],
  [-920,1290,11,14,7.9],[-987,1283,10.4,14,7.8,-.9],
  [-1000,1317,15,17,8.4],[-1010,1382,14,16,7.8],[-1081,1448,15,14.4,7.5],
  [-1057,1474,10,14,6.5],[-1112,1398,12,14.5,8.6]
])
houses(.15,[
  [-1036,1027,19,13,8.7,.27],[-963,1022,17,12,7.6,-.54],[-914,1053,15,11,7.9,.66],
  [-888,1079,22,10,7.6,-.814],[-926,1089,10,7.3,6.4,-.592],
  [-978,1056,12,11,8.3,-.521],[-952,1076,17,15,8.4,-.585],[-994,1084,11,18,7.5,.45],
  [-1006,1094,12,11.6,8,.38],[-1034,1069,11,8.7,6.5],[-1047,1076,13,8,7.2],
  [-1059,1100,11.4,10,7.8,.03],[-1049,1130,15,16.8,8.1,-.011],[-1022,1129,13,12,7.6,-.03],
  [-996,1134,15,15,8.3,.216],[-971,1119,19,11,7.8],[-939,1121,16,10,7.5,.349],
  [-932,1139,18,12,8.5,.31],[-901,1158,12,9,8.1,.415],
  [-1025,1166,17,18,8.4,-.186],[-967,1174,14,13,7.4],[-974,1209,13,13,7.9,-.056],
  [-986,1252,10,11,7.9,.026],[-1081,1290,18,12,7.1,.72],[-1059,1291,10,12,7.5,.65]
])
