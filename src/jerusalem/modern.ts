import type {District} from './types.ts'
import {places} from './places.ts'
import {project} from './projection.ts'
import type {Anchor} from './registration.ts'
import type {Stop} from './navigator.ts'
import dome from './districts/dome.ts'
import jaffa from './districts/jaffa.ts'
import sepulchre from './districts/sepulchre.ts'
import souk from './districts/souk.ts'
import hurva from './districts/hurva.ts'
import james from './districts/james.ts'
import damascus from './districts/damascus.ts'
import zion from './districts/zion.ts'
import kidron from './districts/kidron.ts'

export const modern:District[]=[dome,jaffa,sepulchre,souk,hurva,james,damascus,zion,kidron]
export type Destination=Stop&{id:string,name:string,owner:string,area:string,note:string,he?:string,ar?:string}
export function stops(sites:Anchor[]):Destination[]{
  const points:Destination[]=sites.map(a=>({
    id:a.id,name:a.name.split(' · ')[0],owner:a.district.id,area:a.district.name,note:a.note,
    x:a.x,z:a.z,range:a.range,yaw:a.yaw,
    lift:a.id==='dome-of-the-rock'?17:Math.min(12,a.range*.14),pitch:a.id==='dome-of-the-rock'?.46:.53,
  }))
  for(const place of places){
    const [x,,z]=project(place.lon,place.lat)
    points.push({...place,owner:'gazetteer',area:'Metropolitan Jerusalem',x,z,pitch:.83})
  }
  return points
}
