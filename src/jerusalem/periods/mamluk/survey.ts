import {ORIGIN,type Landmark,type Point} from '../../types.ts'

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
