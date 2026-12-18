import type {Anchor} from './registration.ts'
import type {District} from './types.ts'

export type Siting=Pick<Anchor,'id'|'x'|'y'|'z'|'reach'|'hull'>
export function footprints(sites:Anchor[]):Siting[]{
  return sites.map(({id,x,y,z,reach,hull})=>({id,x,y,z,reach,hull}))
}

// Keep the live author functions, notes, and district associations. The
// mobile renderer only needs the original meshes once a site is visible.
export function locateAnchors(districts:District[],records:Siting[]):Anchor[]{
  const mesh={vertices:new Float32Array(),indices:new Uint32Array()}
  const sites:Anchor[]=[]
  for(const district of districts)for(const landmark of district.landmarks){
    const record=records[sites.length]
    if(record?.id!==landmark.id)throw Error('Stale landmark index')
    const {x,y,z,reach,hull}=record
    if(![x,y,z,reach].every(Number.isFinite)||reach<0||!Array.isArray(hull)||
      !hull.every(([x,z])=>Number.isFinite(x)&&Number.isFinite(z)))throw Error('Invalid landmark index')
    sites.push({...landmark,x,y,z,hull,reach,mesh,district})
  }
  if(sites.length!==records.length)throw Error('Incomplete landmark index')
  return sites
}
