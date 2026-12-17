import {clamp,mix,smooth} from '../math.ts'
import {project} from './projection.ts'
import {ORIGIN,type Point,type Road} from './types.ts'
import type {Cut} from './recess.ts'

// Follows the wall of the modern mapped gatehouse. u is along the
// façade to the NE, v heads through the entrance and into the city.
export const gateAngle=41.5*Math.PI/180
const [cx,,cz]=project(35.230408,31.781619)
const cs=Math.cos(gateAngle),sn=Math.sin(gateAngle)
export const gateDatum=753.5-ORIGIN.height, deck=.28, bridge=20.5
export function northFrame(x:number,z:number){
  const a=x-cx,b=z-cz
  return {u:a*cs-b*sn+.5,v:a*sn+b*cs+7.2}
}
export function northPoint(u:number,v:number):Point{
  return [cx+(u-.5)*cs+(v-7.2)*sn,cz-(u-.5)*sn+(v-7.2)*cs]
}

// Wilson's street levels (feet). Use these to remove a long ridge of
// roof heights from the DEM. They are stand-ins for modern street slopes.
// The correction at the south end joins the separately levelled court.
type Trace=[x:number,z:number,feet:number][]
const wad:Trace=[
  [-17,-457,2442.1],[39,-396,2429],[50.5,-382,2427],[63,-367,2424],
  [93,-332,2418],[120,-300,2413],[134,-286,2412],[180,-227,2407],
  [197,-156,2402],[203.5,-115,2400],[207.5,-89,2399.4],[215,-34,2404],[234,-3,2423]
]
const khan:Trace=[
  [-17,-457,2442.1],[-24,-417,2440],[-21,-361,2453],[-16,-310,2457],[-12,-260,2464.3],[-6,-205,2469]
]
type Row={x:number,y:number}
function station(points:Trace,z:number):Row{
  let i=1
  while(i<points.length-1&&z>points[i][1])i++
  const [a,start,h]=points[i-1],[b,end,k]=points[i]
  const t=clamp((z-start)/(end-start))
  return {x:mix(a,b,t),y:mix(h,k,t)*.3048-ORIGIN.height}
}
const courtOffset=739-2420.4*.3048
const fork=2442.1*.3048-ORIGIN.height
const inside=2462*.3048-ORIGIN.height
const foot=2449*.3048-ORIGIN.height
export const exitLevel=inside-gateDatum

// Restrict the survey to the valley floor. The hillsides are blended
// towards the unmodified surface beyond the last street observations.
function valley(x:number,z:number,base:number){
  const row=station(wad,z)
  const y=row.y+courtOffset*smooth(-275,-96,z)
  const east=x-row.x
  if(east>=0){
    const rise=Math.max(0,east-7.4)
    const shoulder=smooth(-355,-300,z)*(1-smooth(-300,-192,z))
    return mix(y+rise*(.127-.097*shoulder),base,smooth(13+53*shoulder,116+32*shoulder,east))
  }
  const w=station(khan,z),d=row.x-w.x
  const branch=1-smooth(-216,-111,z)
  const t=clamp((x-w.x-4)/Math.max(1,d-11.4))
  // The western shoulder is higher and steeper on the Via Dolorosa
  // crossing. The street to the east of it meets a much lower valley.
  const cross=mix(w.y+Math.max(w.x-x-4,0)*.112,y,1-Math.pow(1-t,1+.45*smooth(-355,-275,z)))
  const slope=y+Math.max(0,-east-7.4)*.112
  const bank=mix(slope,cross,branch*smooth(0,13,d))
  return mix(bank,base,smooth(8,107,-east-branch*d))
}

// Centre of the two turns on the 1935 survey. The hall is lower
// than the bridge. Follow the back passage under the inner vault.
export function gateFloor(u:number,v:number){
  const entry=mix(deck,-.56,clamp(v/3.86))
  const hall=mix(-.56,-1.15,clamp((u-2)/4.8))
  if(v<3.86)return entry
  return u<6.8?hall:mix(hall,exitLevel,clamp((v-8.1)/8.9))
}
export function innerLane(v:number){
  return v<55?mix(inside,foot,clamp((v-17)/38)):mix(foot,fork,clamp((v-55)/19.5))
}

// The relief is triangulated in 5 m cells here. Reserve space beneath
// the detailed passage and keep enough room under each diagonal.
function gateSupport(u:number,v:number,base:number){
  const wide=Math.abs(u)
  if(wide>=111||v< -91||v>115)return base
  let core=gateDatum
  if(v<0){
    const r=Math.hypot(u,Math.max(0,-v-bridge))
    const landing=1.77*smooth(10.4,23,r)
    const beyond=1.65*smooth(41,54,-v)
    core+=landing*smooth(-11,-25,v)+beyond
  }else if(v<17){
    core=mix(gateDatum-.13,inside-.22,v/17)-.31
    core=mix(core,inside-.45,smooth(6,11.7,v)*(1-smooth(3.9,6.8,u)))
  }else{
    core=innerLane(v)-.48*(1-smooth(17,23,v))
  }
  const verge=Math.max(0,wide-16)*.13*smooth(7,28,v)
  const local=mix(core+verge,base,smooth(15,100,wide))
  return mix(local,base,Math.max(smooth(65,91,-v),smooth(83,115,v)))
}
export function northSupport(x:number,z:number,base:number){
  if(x< -192||x>346||z< -671||z>2)return base
  const {u,v}=northFrame(x,z)
  if(z<=-457&&v<58)return gateSupport(u,v,base)
  const lower=mix(valley(x,z,base),base,smooth(-24,2,z))
  if(v>=106||z> -355)return lower
  return mix(gateSupport(u,v,base),lower,smooth(56,76,v))
}

// The surviving eastern arch opens below the modern bridge. Restrict the
// recess to the masonry shaft, leaving the street behind it continuous.
export const romanFloor=1.55-4.85
export const romanU=7.25
export function archCut():Cut{
  const [x,z]=northPoint(7.25,-5.73)
  return {x,z,c:cs,s:sn,w:3.65,d:8.83,drop:deck-romanFloor}
}
export function northWalk(x:number,z:number,base:number){
  if(Math.abs(x-cx)>65||Math.abs(z-cz)>65)return base
  const {u,v}=northFrame(x,z)
  if(v<0){
    const r=Math.hypot(u,Math.max(0,-v-bridge))
    if(v< -bridge&&r<19.8){
      let rise=0
      for(let i=0;i<3;i++)rise+=clamp(Math.ceil((r-7.6-i*4.07)/.48),0,4)*.15
      return gateDatum+deck+rise
    }
    if(Math.abs(u)<=3.58&&v>=-bridge)return gateDatum+deck
    if(u>=3.6&&u<=10.9&&v> -14.56){
      if(u>8.94&&v< -7)return gateDatum+mix(deck,romanFloor,clamp((v+14.5)/7.2))
      const m=Math.min(u-3.6,10.9-u,v+14.56)
      return mix(gateDatum+deck,gateDatum+romanFloor,smooth(.05,1.22,m))
    }
    return base
  }
  if(v<=17&&u>=-3.9&&u<=10.4){
    if(v<3.9&&Math.abs(u-romanU)<1.5)return gateDatum+romanFloor
    return gateDatum+gateFloor(u,v)
  }
  return base
}

/** Keep approach paths on the new stonework. The relief grid cannot
 * resolve two levels or the inside corners of the vaulted passage. */
export function gateRoad(r:Road){
  if(r.id===616186087||r.id===616383626||r.id===616178281||r.id===616338413)return false
  if(r.id===616186086&&r.points.length>=6){
    r.points=[northPoint(5.6,24),...r.points.slice(4)]
  }
  return true
}
