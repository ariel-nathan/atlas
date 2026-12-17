// Shared by the meshes, parcels and adjoining paths. Approximate WGS 84
// controls are documented individually in docs/research/jerusalem-iron.md.
import {ll} from '../../period.ts'

export const anchors={
  broad:{lon:35.23179,lat:31.77599},
  west:{lon:35.22833,lat:31.77556},
  dam:{lon:35.234998,lat:31.770234},
  moza:{lon:35.16382,lat:31.79445},
  manahat:{lon:35.182156,lat:31.754742},
  arnona:{lon:35.22374,lat:31.7466}
}
export function local(key:keyof typeof anchors){
  const {lon,lat}=anchors[key]
  return ll(lon,lat)
}
