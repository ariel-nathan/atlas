import {ll} from '../../period.ts'
import {ORIGIN,type Ground,type Point} from '../../types.ts'

export const approach=ll(35.230408,31.781619)
export const angle=40.7*Math.PI/180
const c=Math.cos(angle),s=Math.sin(angle)
const portal:Point=[-63.1,-517.2]

/** The map pin is in the passage. Set out the walls from the centre of the
 * front opening, u east along the face, v inward. */
export function gate(u:number,v:number):Point{
  return [portal[0]+c*u+s*v,portal[1]-s*u+c*v]
}
export const landing=gate(8.55,17.08)
export const fork:Point=[-17,-457]
export const via:Point=[134,-286]
export const fountain:Point=[180,-227]
export const ironGate:Point=[197,-156]
export const cotton:Point=[207.5,-89]

type Station=[x:number,z:number,height:number]

// The first chain ends at the branch, where both pavements must agree.
// The dated elevation fixes are sparse. Interpolate along the streets,
// never out to the entire city. The final two stations tie into the plaza.
const entrance:Station[]=[
  [...landing,750.42],[-40.5,-502.1,750.17],[-31,-491,748.53],[-21,-477,746.46],[...fork,744.35]
]
const east:Station[]=[
  [...fork,744.35],[-8,-449,743.76],[17,-421,742.19],[39,-396,740.36],[50.5,-382,739.75],
  [63,-367,738.84],[93,-332,737.01],[120,-300,735.48],[...via,735.18],[...fountain,733.59],
  [...ironGate,732.22],[203.5,-115,731.52],[...cotton,731.34]
]
const west:Station[]=[[-24,-450,744.12],[-24,-421,743.71],[-22,-375,744.08],[-21,-339,744.5]]
const plan=([x,z]:Station):Point=>[x,z]
export const oliveRoad:Point[]=[...entrance.map(plan),...west.map(plan),[-21,-307],[-21,-269],
  [-19,-235],[-19,-202],[-17,-140],[-16,-81],[-9,26]]
export const wad:Point[]=[...east.map(plan),[221,-57],[241,-25]]

function ease(low:number,high:number,value:number){
  const k=Math.min(1,Math.max(0,(value-low)/(high-low)))
  return k*k*(3-2*k)
}
const blend=(a:number,b:number,t:number)=>a+(b-a)*t

// A straight section of sloping floor in the gatehouse keeps the old pin
// at exactly 753 m. Below the second turn the exit ramp reaches 750.42 m.
const u0=(approach[0]-portal[0])*c-(approach[1]-portal[1])*s
const v0=(approach[0]-portal[0])*s+(approach[1]-portal[1])*c
export function gateFooting(dx:number,dz:number){
  const u=u0+dx*c-dz*s,v=v0+dx*s+dz*c
  const hall=Math.min(.914,.081*(u0-u)+.098*(v0-v)-.238*Math.max(v-10.9,0))
  const rear=-2.64-.069*Math.max(v-21,0)+.055*Math.max(0,Math.abs(u-7)-6)
  const corridor=blend(hall,rear,ease(14.2,18.2,v))+.072*Math.max(0,u-12)
  const radius=Math.hypot(u,Math.max(0,-v-24.5))
  const forecourt=.63+Math.max(0,Math.min(21.23,radius)-4)*.113+.77*ease(15,21,radius)
    +.012*Math.max(0,-v-46)
  const bridge=blend(forecourt,corridor,ease(-6,0,v))
  // The 5 m terrain grid needs space under the bridge for the remains
  // at its eastern edge. The gate itself carries the stone walking deck.
  const lip=4.22-2.1*ease(2,5,-v)
  const cut=ease(lip,lip+2.68,u)*(1-ease(12,20,u))*ease(-22,-14,v)*(1-ease(-3,4,v))
  return blend(bridge,-2.36,cut)
}

// Transfer the relative fall from the 1865 longitudinal section. The 739 m
// court is 1.26 m higher in this model than Wilson's spot at 2420.4 feet.
const bed:Station[]=[
  ...entrance.slice(0,-1),
  ...east.map(([x,z,h]):Station=>[x,z,h+1.262*(z+457)/368]),
  [221,-57,731.94],[241,-25,731.4]
]
const branch:Station[]=[[...fork,744.35],...west]
function at(section:Station[],z:number):Point{
  if(z<=section[0][1])return [section[0][0],section[0][2]]
  for(let i=1;i<section.length;i++){
    const [u,v,k]=section[i]
    if(v>=z){
      const [x,y,h]=section[i-1],t=(z-y)/(v-y)
      return [blend(x,u,t),blend(h,k,t)]
    }
  }
  const [x,,h]=section[section.length-1]
  return [x,h]
}

export function grade(base:Ground):Ground{
  return (x,z)=>{
    const raw=base(x,z)
    if(x< -188||x>370||z< -650||z>41)return raw
    const [axis,height]=at(bed,z)
    const d=x-axis
    const end=ease(-547,-507,z)*(1-ease(-25,39,z))
    // Banks rise gradually to side streets. The eastern approaches are
    // held below the 739 m platform until the last steps of the ascent.
    const shoulder=Math.max(0,Math.abs(d)-3)
    const lane=height+.033*shoulder
    const rise=ease(3,89,Math.abs(d))
    let surface=blend(raw,lane-ORIGIN.height,(1-rise)*end)
    if(d>0&&z> -280&&z< -28){
      const apron=blend(height,738.93,Math.min(1,d/95))
      const weight=ease(-280,-204,z)*(1-ease(-89,-28,z))*(1-ease(88,124,d))
      surface=blend(surface,apron-ORIGIN.height,weight)
    }
    if(z> -457&&z< -285&&x<axis){
      const [a,h]=at(branch,z)
      const weight=ease(0,Math.min(62,axis-a),axis-x)*(1-ease(2,74,a-x))
        *ease(-457,-450,z)*(1-ease(-393,-285,z))
      surface=blend(surface,h+.045*Math.abs(x-a)-ORIGIN.height,weight)
    }
    const dx=x-approach[0],dz=z-approach[1],u=u0+c*dx-s*dz,v=v0+s*dx+c*dz
    const w=(1-ease(21,54,Math.abs(u)))*ease(-119,-61,v)*(1-ease(19,46,v))
    return w>0?blend(surface,753+gateFooting(dx,dz)-ORIGIN.height,w):surface
  }
}
