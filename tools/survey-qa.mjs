// Offline review only. See docs/research/core-atlasqa.md for controls and tolerances.
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

function requireCheck(ok,message){
  if(!ok)throw new Error(message)
}
const finite=Number.isFinite
const metres=n=>Math.round(n*100)/100
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const isDigest=hash=>/^[a-f0-9]{64}$/i.test(hash)
const halfSpan=8000

// PROJ 9.8.1, EPSG method 9837. Longitude, latitude, height, east, up, south.
// These are fixed independent values. A round trip alone would miss two inverted axes.
const fixes=[
  [35.231,31.777,750,0,0,0],
  [35.231,31.777,869,0,119,0],
  [35.241,31.777,750,947.3225533,-.0702777,-.0435350],
  [35.231,31.787,750,0,-.0967751,-1108.9609106],
  [35.2217,31.7806,810,-880.9841273,59.9266765,-399.2671510],
  [35.1973,31.7704,770,-3192.7135209,19.1596490,731.4210932],
  [35.2961,31.774,490,6167.0164388,-262.9870589,330.8293211],
  [35.156,31.709,750,-7110.1103868,-8.4308527,7538.4356156],
  [35.300,31.840,750,6532.0893836,-7.1846753,-6988.5527727],
  [35.300,31.709,750,6541.3018428,-7.8232099,7538.8120325],
  [35.156,31.840,750,-7100.0968446,-7.7914623,-6988.9286594]
]

export function checkProjection({project,unproject}){
  let maxForward=0,maxInverse=0
  for(const [lon,lat,h,x,y,z] of fixes){
    const [a,b,c]=h===750?project(lon,lat):project(lon,lat,h)
    const error=Math.hypot(a-x,b-y,c-z)
    requireCheck(error<=.01,`project(${lon},${lat},${h}) error ${error} m exceeds 0.01 m`)
    const point=unproject(x,y,z)
    const inverse=Math.hypot((point.lon-lon)*94732,(point.lat-lat)*110896,point.height-h)
    requireCheck(inverse<=.01,`unproject near ${lon}, ${lat} error ${inverse} m exceeds 0.01 m`)
    maxForward=Math.max(maxForward,error)
    maxInverse=Math.max(maxInverse,inverse)
  }
  return {controls:fixes.length,maxForwardMetres:maxForward,maxInverseMetres:maxInverse}
}

// Check the actual WebGPU view-projection matrix without sharing the
// renderer's screen-space math. A horizontal displacement along the camera's
// right vector has a known length in pixels on the focal plane.
export function checkViewScale(viewAt){
  let maxCentre=0,maxSpan=0,views=0
  const width=1920,height=1080,pixels=120
  for(const focus of [[826.2565,-47,-240.3078],[-2673.6601,20,406.2718]]){
    for(let i=0;i<=128;i++){
      const progress=i/128,d=2*(15e6/2)**progress,yaw=i*.23,pitch=.14+1.39*progress
      const {vp:m,near,far,fov}=viewAt(focus,d,yaw,pitch,width/height,35.231,31.777)
      requireCheck(fov>0&&fov<Math.PI&&near>0&&near<d&&d<far,`Invalid view at ${d} m`)
      function screen([x,y,z]){
        const clip=row=>m[row]*x+m[row+4]*y+m[row+8]*z+m[row+12]
        const depth=clip(3),ndcZ=clip(2)/depth
        requireCheck(depth>0&&ndcZ>=0&&ndcZ<=1,`Focal plane clipped at ${d} m`)
        return [clip(0)*width/(2*depth),-clip(1)*height/(2*depth)]
      }
      const delta=2*d*Math.tan(fov/2)*pixels/height
      const [x,y,z]=focus,[u,v]=screen(focus)
      const [a,b]=screen([x+delta*Math.cos(yaw),y,z-delta*Math.sin(yaw)])
      const centre=Math.hypot(u,v),span=Math.hypot(a-u-pixels,b-v)
      requireCheck(centre<=.25&&span<=.02,`View at ${d} m misses centre by ${centre} px and scale by ${span} px`)
      maxCentre=Math.max(maxCentre,centre)
      maxSpan=Math.max(maxSpan,span)
      views++
    }
  }
  return {views,maxCentrePixels:maxCentre,maxSpanErrorPixels:maxSpan}
}

function edgeDistance(x,z,[ax,az],[bx,bz]){
  const dx=bx-ax,dz=bz-az
  const t=Math.min(1,Math.max(0,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)))
  return Math.hypot(x-ax-t*dx,z-az-t*dz)
}

function ringDistance(x,z,points){
  let inside=false,distance=Infinity,previous=points.at(-1)
  for(const point of points){
    const [a,b]=previous,[c,d]=point
    if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))inside=!inside
    distance=Math.min(distance,edgeDistance(x,z,previous,point))
    previous=point
  }
  return {inside,distance}
}

// Zero within a mapped building, positive outside or within a courtyard.
// Reject distant candidates by their bounding boxes before testing individual edges.
export function footprintGaps(buildings,anchors){
  const gaps=anchors.map(()=>Infinity)
  for(const {points,holes=[]} of buildings){
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
    for(const [x,z] of points){
      left=Math.min(left,x);right=Math.max(right,x)
      top=Math.min(top,z);bottom=Math.max(bottom,z)
    }
    for(let i=0;i<anchors.length;i++){
      const {x,z}=anchors[i],limit=gaps[i]
      if(!limit||x<left-limit||x>right+limit||z<top-limit||z>bottom+limit)continue
      const outer=ringDistance(x,z,points)
      let distance=outer.distance
      if(outer.inside){
        distance=0
        for(const hole of holes){
          const inner=ringDistance(x,z,hole)
          if(inner.inside){distance=inner.distance;break}
        }
      }
      gaps[i]=Math.min(limit,distance)
    }
  }
  return gaps
}

// Wikidata P625, converted independently of the renderer. Some points fall
// in courtyards. Proximity by itself does not identify the right building.
const culture=[
  {name:'Montefiore Windmill',x:-646.0597,z:612.0638},
  {name:'Shrine of the Book',x:-2673.6601,z:406.2718},
  {name:'Jerusalem Theatre',x:-1454.7930,z:896.9222},
  {name:'Museum for Islamic Art',x:-1726.3880,z:930.1491},
  {name:'Rockefeller Museum',x:457.8359,z:-825.5698},
  {name:'Church of All Nations',x:826.2565,z:-240.3078}
]

// © OpenStreetMap contributors, ODbL 1.0. Separate PBF inspection on 2026-12-16.
// Compare the named way by ID and its edge, even after simplification or reversal.
const corners=[
  [158934535,-2664.6903,384.0432],
  [44285817,-1485.1472,863.2401],
  [137729554,811.7305,-263.1661]
]
const market=[[299.6444,-109.1926],[206.4670,-99.7863]]

export function checkRegistration({buildings,roads}){
  const way=roads.find(road=>road.id===291837739)
  requireCheck(way,'Cotton Market pedestrian way 291837739 missing')
  const ends=[way.points[0],way.points.at(-1)]
  const difference=([x,z],[u,w])=>Math.hypot(x-u,z-w)
  const residual=order=>Math.max(...market.map((point,i)=>difference(point,order[i])))
  const marketError=Math.min(residual(ends),residual(ends.reverse()))
  requireCheck(marketError<=.2,`Cotton Market endpoint error ${marketError} m exceeds 0.2 m`)
  const cornerErrors={}
  for(const [id,x,z] of corners){
    const building=buildings.find(b=>b.id===id)
    requireCheck(building,`Missing mapped building way ${id}`)
    const {distance}=ringDistance(x,z,building.points)
    requireCheck(distance<=1,`Way ${id} edge error ${distance} m exceeds 1 m`)
    cornerErrors[id]=metres(distance)
  }
  const gaps=footprintGaps(buildings,culture)
  const publicGaps=Object.fromEntries(culture.map(({name},i)=>[name,metres(gaps[i])]))
  requireCheck(gaps.filter(g=>g<=25).length>=5,
    `Fewer than five of six cultural points within 25 m of a footprint. Gaps in metres ${JSON.stringify(publicGaps)}`)
  return {marketEndpointErrorMetres:metres(marketError),edgeErrorMetres:cornerErrors,publicGapsMetres:publicGaps}
}

export function checkMap(plan,meta,bytes){
  requireCheck(meta.sha256===digest(bytes),'map.bin SHA-256 mismatch')
  requireCheck(/OpenStreetMap contributors/i.test(meta.attribution)&&/ODbL|Open Database Licen[cs]e/i.test(meta.license)
    &&meta.copyright==='https://www.openstreetmap.org/copyright'
    &&meta.licenseUrl?.startsWith('https://opendatacommons.org/licenses/odbl/1-0'),
    'map.json needs OpenStreetMap contributor attribution and ODbL')
  requireCheck(meta.source?.sha256?.toLowerCase()==='0630a7d4e06b855d91036ec5b9f8e0ff5b7db36a051fa4a74a54895ce3734002'
    &&Date.parse(meta.source.timestamp)===Date.parse('2026-12-15T21:21:14Z')
    &&/^https:\/\/download\.geofabrik\.de\//.test(meta.source.url),'Unexpected source PBF, timestamp or URL in map.json')
  const {projection:p,heightSource:h}=meta
  requireCheck(p?.radius===halfSpan&&p.unitsPerMetre===20&&p.origin?.lon===35.231&&p.origin.lat===31.777&&p.origin.height===750,
    'map.json has a different origin, extent or packing scale')
  requireCheck(/GHS-OBAT/i.test(h?.credit)&&/Overture/i.test(h.credit)&&/ODbL/i.test(h.license)
    &&h.source?.startsWith('https://data.jrc.ec.europa.eu/')&&h.files?.length===2
    &&h.files.every(f=>isDigest(f.sha256)&&f.url?.startsWith('https://jeodpp.jrc.ec.europa.eu/')),
    'Missing building height sources, credits or file hashes')
  const counts={}
  for(const key of ['buildings','roads','areas','trees']){
    const count=plan[key].length
    requireCheck(count>0&&count===meta.counts[key],`${key} count ${count} differs from map.json or is empty`)
    counts[key]=count
  }
  function checkPoint(p){
    return p.length===2&&p.every(v=>finite(v)&&Math.abs(v)<=halfSpan)
  }
  function ring(points,minimum,id){
    requireCheck(points.length>=minimum&&points.every(checkPoint),`Invalid geometry at feature ${id}`)
    if(minimum===2){
      requireCheck(points.some(([x,z])=>x!==points[0][0]||z!==points[0][1]),`Zero-length road ${id}`)
      return
    }
    let area=0,previous=points.at(-1)
    for(const next of points){
      area+=previous[0]*next[1]-previous[1]*next[0]
      previous=next
    }
    requireCheck(Math.abs(area)>.0001,`Zero-area ring at feature ${id}`)
  }
  let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity
  for(const {id,points,width} of plan.roads){
    ring(points,2,id)
    requireCheck(finite(width)&&width>0&&width<=100,`Road ${id} width ${width} m`)
    for(const [x,z] of points){
      minX=Math.min(minX,x);maxX=Math.max(maxX,x)
      minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z)
    }
  }
  const roadBounds=[minX,minZ,maxX,maxZ]
  requireCheck([-minX,-minZ,maxX,maxZ].every(m=>m>=.9*halfSpan),
    `Road extents ${roadBounds} inconsistent with 16 km square`)
  let courtyards=0
  for(const {id,points,height,holes=[]} of plan.buildings){
    ring(points,3,id)
    courtyards+=holes.length
    for(const hole of holes)ring(hole,3,id)
    requireCheck(finite(height)&&height>0&&height<=500,`Building ${id} height ${height} m`)
  }
  requireCheck(courtyards===meta.courtyards,`Courtyard count ${courtyards} differs from map.json`)
  for(const {id,points} of plan.areas)ring(points,3,id)
  requireCheck(plan.trees.every(checkPoint),'Invalid tree coordinate')
  return {counts,courtyards,roadBoundsMetres:roadBounds.map(metres),source:meta.source.timestamp,sha256:meta.sha256}
}

// Local quadratic curvature correction. Radii at 31.777 N and 750 m rounded to 1 km.
// Across the 16 km plan the neglected terms are small relative to a 30 m cell.
function surface(ground,x,z){
  const h=ground(x,z)+750+x*x/(2*6385000)+z*z/(2*6354000)
  requireCheck(finite(h)&&h>=-50&&h<=1200,`Implausible surface ${h} m at (${x},${z})`)
  return h
}

export function checkGround(ground){
  let low=Infinity,high=-Infinity
  for(let z=-halfSpan;z<=halfSpan;z+=250)for(let x=-halfSpan;x<=halfSpan;x+=250){
    const h=surface(ground,x,z)
    low=Math.min(low,h);high=Math.max(high,h)
  }
  const stationHeights={}
  for(const [name,x,z,reference,tolerance] of [
    ['Givat Ram',-3192.7035,731.4188,770,35],
    ['Jerusalem Centre',-880.9758,-399.2634,810,45],
    ['Eastern hillside',6167.2676,330.8429,490,40]
  ]){
    const h=surface(ground,x,z)
    requireCheck(Math.abs(h-reference)<=tolerance,
      `${name} surface ${metres(h)} m outside ${reference} ± ${tolerance} m`)
    stationHeights[name]=metres(h)
  }
  // Nearby east-west section. Compare a plateau median, valley floor and ridge.
  function band(start,end,northSouth=false){
    const samples=[]
    for(let d=start;d<=end;d+=25)samples.push(northSouth?surface(ground,0,d):surface(ground,d,0))
    return samples.sort((a,b)=>a-b)
  }
  const west=band(-300,200),city=west[Math.floor(west.length/2)]
  const valley=band(525,975)[0],ridge=band(1100,1900).at(-1)
  requireCheck(city>=705&&city<=810&&Math.abs(valley-680)<=40&&Math.abs(ridge-800)<=45
    &&city-valley>=30&&ridge-valley>=65,
    `Check Old City, Kidron and Mount of Olives section (${[city,valley,ridge].map(metres)} m)`)
  // This second profile catches a reflected z axis even if the stations
  // happen to agree within the broad height tolerances.
  const northBand=band(-1500,-750,true),north=northBand[Math.floor(northBand.length/2)]
  const hinnom=band(750,1200,true)[0],southernLow=band(1650,2200,true)[0]
  requireCheck(north>=710&&north<=825&&Math.abs(hinnom-650)<=40&&Math.abs(southernLow-630)<=40
    &&north-hinnom>=45&&north-southernLow>=55,
    `Check north to south profile (${[north,hinnom,southernLow].map(metres)} m)`)
  return {gridExtremesMetres:[metres(low),metres(high)],stationHeights,
    sectionMetres:{city:metres(city),valley:metres(valley),ridge:metres(ridge),
      north:metres(north),hinnom:metres(hinnom),southernLow:metres(southernLow)}}
}

export function checkElevationSource(meta,bytes,credits){
  const asset=meta['dem.bin']
  requireCheck(asset?.bytes===bytes.length&&asset.sha256===digest(bytes),'dem.bin size or SHA-256 mismatch')
  requireCheck([10,30].every(code=>meta.sourceSHA256?.[`Copernicus_DSM_COG_${code}_N31_00_E035_00_DEM.tif`])
    &&Object.values(meta.sourceSHA256).every(isDigest),
    'Missing or invalid Copernicus source tile hashes in dem.json')
  requireCheck(/WorldDEM\D*30/i.test(credits)&&/WorldDEM\D*90/i.test(credits)
    &&/DLR/.test(credits)&&/Airbus/.test(credits)&&/Copernicus/i.test(credits)&&/https:\/\//.test(credits),
    'dem.md needs both adapted WorldDEM source credits and a source URL')
  return {sha256:asset.sha256,bytes:asset.bytes}
}

// Read frame headers only. This checks packaged dimensions, comments and
// truncation without decoding image pixels or adding a renderer dependency.
function jpeg(bytes){
  const invalid='Incomplete or invalid baseline JPEG'
  requireCheck(bytes.length>=4&&bytes.readUInt16BE(0)===0xffd8&&bytes.readUInt16BE(bytes.length-2)===0xffd9,invalid)
  let width,height,comments=''
  for(let pos=2;pos+4<=bytes.length;){
    requireCheck(bytes[pos++]===255,invalid)
    while(bytes[pos]===255)pos++
    const marker=bytes[pos++],length=bytes.readUInt16BE(pos)
    requireCheck(length>=2&&pos+length<=bytes.length,invalid)
    if(marker===0xc0){
      requireCheck(length>=8,invalid)
      height=bytes.readUInt16BE(pos+3)
      width=bytes.readUInt16BE(pos+5)
    }
    if(marker===0xfe)comments+=bytes.toString('utf8',pos+2,pos+length)+'\n'
    if(marker===0xda){
      requireCheck(width&&height&&pos+length<bytes.length-2,invalid)
      return {width,height,comments}
    }
    pos+=length
  }
  throw new Error(invalid)
}

export function checkImagery(manifest,read,credits){
  requireCheck(Array.isArray(manifest)&&manifest.length>=2,'Missing imagery levels')
  const levels=[],seen=new Set()
  let previous
  for(const level of manifest){
    const {file,west,south,east,north,width,height}=level
    requireCheck(typeof file==='string'&&/^[\w.-]+\.jpg$/i.test(file)&&!seen.has(file),`Invalid or duplicate image name ${file}`)
    seen.add(file)
    requireCheck([west,south,east,north].every(finite)&&west>=-180&&east<=180&&south>=-90&&north<=90,
      `Invalid geographic bounds for ${file}`)
    const margin=Math.min((35.231-west)*94732,(east-35.231)*94732,(31.777-south)*110896,(north-31.777)*110896)
    requireCheck(margin>=(previous?halfSpan:300000),`Insufficient coverage in ${file} (${metres(margin)} m)`)
    const spacing=Math.max((east-west)*94732/width,(north-south)*110896/height)
    const du=((35.231-west)/(east-west)-.5)*width,dv=((north-31.777)/(north-south)-.5)*height
    requireCheck(Math.abs(du)<=.5&&Math.abs(dv)<=.5,`Off-centre image bounds for ${file}`)
    if(previous){
      requireCheck(west>=previous.west&&east<=previous.east&&south>=previous.south&&north<=previous.north
        &&spacing<previous.spacing,`Imagery levels not nested from coarse to fine at ${file}`)
    }
    previous={...level,spacing}
    const bytes=read(file),frame=jpeg(bytes)
    requireCheck(frame.width===width&&frame.height===height,`JPEG dimensions disagree for ${file}`)
    const notice=levels.length?/Contains modified Copernicus Sentinel data 2026/i:/NASA Earth Observatory/i
    requireCheck(notice.test(frame.comments),`Missing source credit in ${file}`)
    levels.push({file,pixelMetres:metres(spacing),sha256:digest(bytes)})
  }
  requireCheck(previous.spacing<=15,'Finest imagery exceeds 15 m per pixel at Jerusalem')
  requireCheck(/Blue Marble/i.test(credits)&&/Sentinel/i.test(credits)&&/https:\/\//.test(credits),
    'Missing imagery credits or source links')
  return levels
}

// Independent way centres, selected parts and pedestrian route points.
// © OpenStreetMap contributors, ODbL 1.0. Each value is [way ID, east, south].
const anchorsByWay=new Map([
  ['holy-sepulchre',[1022672085,-114.23,-148.95]],
  ['suq-al-qattanin',[291837739,253.06,-104.81]],
  ['hurva-synagogue',[45081545,32.25,185.44]],
  ['cardo',[1545911833,-10.54,219.28]],
  ['st-james',[265410575,-181.62,273.56]],
  ['jaffa-gate',[391433915,-327.44,41.23]],
  ['mamilla-avenue',[29256018,-428.93,8.37]],
  ['damascus-gate',[616186087,-56.79,-513.82]],
  ['dormition-abbey',[1545824085,-190.31,537.22]],
  ['dormition-tower',[1553979109,-221.50,566.74]],
  ['church-of-all-nations',[137729554,830.35,-255.62]],
  ['gethsemane',[56711604,821.61,-288.15]],
  ['dome-of-the-rock',[4709536,406.94,-112.62]],
  ['al-qibli',[280309331,435.96,93.69]]
])

function mappedGap(plan,way,x,z){
  // Some ways are deliberately absent from the generalised layer, e.g.
  // archaeological features and building parts. A missing way gets no score.
  let best=Infinity
  for(const key of ['buildings','roads','areas']){
    for(const feature of plan[key]){
      if(feature.id!==way)continue
      if(key==='roads'){
        const pts=feature.points
        for(let i=1;i<pts.length;i++)best=Math.min(best,edgeDistance(x,z,pts[i-1],pts[i]))
      }else{
        best=Math.min(best,footprintGaps([feature],[{x,z}])[0])
      }
    }
  }
  return finite(best)?best:null
}

export function checkDistricts(entries,project,ground,plan){
  const ids=new Set(),anchors=[],warnings=[]
  for(const {issue,district} of entries){
    requireCheck(issue.owner===district.id&&issue.id===district.issue,`Owner or issue mismatch for ${issue.id}`)
    requireCheck(issue.from<='2026-12-01'&&issue.until>='2027-01-01',`${issue.id} excludes part of December 2026`)
    requireCheck(issue.bounds.length&&issue.bounds.every(b=>b.length===4&&b.every(finite)&&b[0]<b[2]&&b[1]<b[3]),
      `Invalid bounds for ${issue.id}`)
    requireCheck(district.landmarks.length,`No landmark anchors for ${district.id}`)
    for(const {id,lon,lat,clear,range} of district.landmarks){
      requireCheck(typeof id==='string'&&id.length&&!ids.has(id),`Duplicate or missing landmark ID ${id}`)
      ids.add(id)
      requireCheck(finite(lon)&&finite(lat)&&issue.bounds.some(([w,s,e,n])=>lon>=w&&lon<e&&lat>=s&&lat<n),
        `${id} outside ${issue.id} at (${lon},${lat})`)
      requireCheck(finite(clear)&&clear>=0&&finite(range)&&range>0,`Invalid replacement radius or view distance at ${id}`)
      const [x,,z]=project(lon,lat)
      requireCheck(Math.max(Math.abs(x),Math.abs(z))<=halfSpan,`${id} outside map coverage`)
      anchors.push({id,x,z,clear,heightMetres:metres(surface(ground,x,z))})
    }
  }
  const gaps=footprintGaps(plan.buildings,anchors)
  const landmarks=anchors.map(({id,x,z,clear,heightMetres},i)=>{
    const gapMetres=metres(gaps[i])
    if(gaps[i]>Math.max(30,clear))warnings.push(`${id} is ${gapMetres} m from a mapped footprint. Check for an open site.`)
    const control=anchorsByWay.get(id)
    if(!control){
      warnings.push(`No independent way control for ${id}.`)
      return {id,heightMetres,gapMetres}
    }
    const [way,east,south]=control,offset=Math.hypot(x-east,z-south)
    requireCheck(offset<=12,`${id} is ${metres(offset)} m from its control on way ${way}, exceeding 12 m`)
    const mapped=mappedGap(plan,way,x,z)
    if(mapped!==null)requireCheck(mapped<=12,`${id} is ${metres(mapped)} m from decoded way ${way}, exceeding 12 m`)
    return {id,heightMetres,gapMetres,way,offsetMetres:metres(offset),wayGapMetres:mapped===null?null:metres(mapped)}
  })
  return {districts:entries.length,landmarks,warnings}
}

// The author branch need not include the other submissions. The full command
// always requires all layers. A missing source file is an error, never a pass.
export async function inspectSurvey(root=resolve(import.meta.dirname,'..')){
  const result={checks:{},errors:[]}
  const read=path=>readFileSync(resolve(root,path))
  const json=path=>JSON.parse(read(path).toString('utf8'))
  const source=path=>import(pathToFileURL(resolve(root,'src/jerusalem',path+'.ts')).href)
  const data='public/survey/jerusalem/'
  const buffer=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
  async function run(name,fn){
    try{result.checks[name]=await fn()}
    catch(e){result.errors.push(`${name} — ${e.message}`)}
  }
  let projection,plan,ground
  await run('projection',async()=>{
    projection=await source('projection')
    return checkProjection(projection)
  })
  if(projection)await run('viewScale',()=>checkViewScale(projection.viewAt))
  await run('map',async()=>{
    const {decodePlan}=await source('map'),bytes=read(data+'map.bin')
    plan=decodePlan(buffer(bytes))
    return checkMap(plan,json(data+'map.json'),bytes)
  })
  if(plan)await run('registration',()=>checkRegistration(plan))
  await run('elevationSource',()=>checkElevationSource(json(data+'dem.json'),read(data+'dem.bin'),read(data+'dem.md').toString()))
  await run('terrain',async()=>{
    const {decodeElevation}=await source('elevation')
    ground=decodeElevation(buffer(read(data+'dem.bin')))
    return checkGround(ground)
  })
  await run('imagery',()=>checkImagery(json(data+'imagery/manifest.json'),file=>read(data+'imagery/'+file),
    read('docs/research/core-satellite.md').toString()))
  await run('districts',async()=>{
    const entries=[]
    for(let i=2;i<=10;i++){
      const id='ATLAS-'+String(i).padStart(4,'0'),issue=json('docs/issues/'+id+'.json')
      requireCheck(issue.id===id&&/^[\w-]+$/.test(issue.owner),`Check district definition for ${id}`)
      const {default:district}=await source('districts/'+issue.owner)
      entries.push({issue,district})
    }
    requireCheck(projection&&plan&&ground,'District alignment requires projection, map and terrain')
    const report=checkDistricts(entries,projection.project,ground,plan)
    for(const id of anchorsByWay.keys()){
      requireCheck(report.landmarks.some(l=>l.id===id),`Expected landmark ${id} missing`)
    }
    return report
  })
  return result
}

if(import.meta.main){
  const report=await inspectSurvey()
  console.log(JSON.stringify(report,null,2))
  if(report.errors.length)process.exitCode=1
}
