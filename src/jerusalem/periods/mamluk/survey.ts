import {ORIGIN,type Landmark,type Point} from '../../types.ts'
import {ll} from '../../period.ts'

// Estimated church crossing. The surveyed enclosure centre is about
// 2.6 m west and 4.8 m south. See the independent map checks in the brief.
export const crossing=ll(35.20828,31.772073)

// Cotton street runs almost east from al-Wad. The 1865 city plan and
// extant approaches guide the axis. Local z increases towards the court.
// The lower support under the gate leaves space for two flights.
export const cottonGate:Point=[307.1,-110.54], cottonTurn=Math.PI/2+.106
const c=Math.cos(cottonTurn),s=Math.sin(cottonTurn)
export const atCotton=(x:number,z:number):Point=>[cottonGate[0]+x*c+z*s,cottonGate[1]+z*c-x*s]
export const cottonBase=736.67, hallEast=-14.85, hallWest=-94.2, hallLength=hallEast-hallWest
export const cottonStreet=732.92, lowSill=cottonStreet+4*.18, highSill=739-10*.205, hallTop=highSill-10*.205
export function cottonFooting(east:number,south:number){
  const z=east*s+south*c
  const run=Math.max(0,Math.min(1,(hallEast-z)/hallLength))
  return hallTop-.35-cottonBase+(lowSill-hallTop)*run
}

// Hand readings on a 2656 x 3787 view of the project's rectified Wilson sheet.
// Charles Wilson 1864–65, public domain. Registration © OpenStreetMap
// contributors (ODbL). See the issue brief for anchor quality and prior dates.
export const pick=(u:number,v:number):Point=>[-890+u*1760/2656,-1420+v*2510/3787]

export function site(id:string,name:string,[x,z]:Point,clear:number,range:number,yaw:number,
                     build:Landmark['build'],note:string,turn=0):Landmark {
  return {
    id:'mamluk-'+id,name,lon:ORIGIN.lon+x/94735,lat:ORIGIN.lat-z/110896,clear,range,yaw,note,
    build(m) {
      const prev=m.material
      m.material=14
      m.push(0,0,0,turn)
      build(m)
      m.pop()
      m.material=prev
    }
  }
}
