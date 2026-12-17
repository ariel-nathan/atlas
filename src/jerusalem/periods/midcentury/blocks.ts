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
