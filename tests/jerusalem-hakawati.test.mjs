import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {earthPosition} from '../src/earth/geodesy.ts'
import {decodeElevation} from '../src/jerusalem/elevation.ts'
import district from '../src/jerusalem/districts/hakawati.ts'
import {decodeSurvey} from '../src/jerusalem/map.ts'
import {ORIGIN} from '../src/jerusalem/types.ts'
import {cross, dot, latlon, norm, sub} from '../src/math.ts'
import {MeshBuilder, VERTEX_STRIDE} from '../src/mesh.ts'
import {overlaps, validateIssue} from '../tools/claims.mjs'
import {checkDistricts, footprintGaps} from '../tools/survey-qa.mjs'

const read=path=>readFileSync(new URL('../'+path,import.meta.url))
const issue=validateIssue(JSON.parse(read('docs/issues/ATLAS-0038.json')))
function binary(key) {
  const base='public/survey/jerusalem/'+key
  const data=read(base+'.bin'), meta=JSON.parse(read(base+'.json'))
  if(key==='map') assert.equal(meta.source.timestamp,'2026-12-15T21:21:14Z')
  assert.equal(createHash('sha256').update(data).digest('hex'),(meta[key+'.bin']??meta).sha256)
  return data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength)
}
const {plan,heightModes}=decodeSurvey(binary('map'))
const ground=decodeElevation(binary('dem'))
const origin=earthPosition(ORIGIN.lat,ORIGIN.lon,ORIGIN.height)
const up=latlon(ORIGIN.lat,ORIGIN.lon), east=norm(cross([0,1,0],up)), south=cross(east,up)
function project(lon,lat) {
  const p=sub(earthPosition(lat,lon,ORIGIN.height),origin)
  return [dot(p,east),dot(p,up),dot(p,south)]
}
const near=(v,t,e)=>assert.ok(Math.abs(v-t)<e,`${v} should be within ${e} m of ${t}`)
const models=district.landmarks.map((site,i)=>{
  const mesh=new MeshBuilder()
  mesh.material=11
  site.build(mesh)
  assert.equal(mesh.material,11)
  const {indices,vertices}=mesh.build()
  const [x,,z]=project(site.lon,site.lat)
  const points=Array.from({length:mesh.vertexCount},(_,j)=>{
    const k=VERTEX_STRIDE*j
    return [vertices[k],vertices[k+1],vertices[k+2]]
  })
  const way=plan.buildings.findIndex(b=>b.id===[375109302,275617413][i])
  assert.equal(heightModes[way],3)
  return {site,x,z,indices,vertices,points,way:plan.buildings[way]}
})
const [theatre,house]=models

test('the two named landmarks fit the December claim and the tangent frame',()=>{
  const {landmarks}=checkDistricts([{district,issue}],project,ground,plan)
  assert.deepEqual(landmarks.map(v=>v.id),['el-hakawati','american-colony-hotel'])
  assert.equal((district.observations??district.observations).length,3)
  assert.ok(district.summary.length<=240)
  for(const [from,until,match] of [
    ['2026-11-30','2026-12-01',false],['2026-12-01','2026-12-02',true],
    ['2026-12-31','2027-01-01',true],['2027-01-01','2027-01-02',false]
  ]) assert.equal(overlaps(issue,{...issue,from,until}),match)
  const [[w,s,e,n]]=issue.bounds
  for(const {site,points} of models) {
    for(const [dx,,dz] of points) {
      const lon=site.lon+dx/94700, lat=site.lat-dz/110900
      assert.ok(w<=lon&&lon<e&&s<=lat&&lat<n)
    }
  }
  near(Math.hypot(theatre.x-house.x,theatre.z-house.z),132.26,.04)
  assert.ok(house.x<theatre.x&&house.z<theatre.z)
})

test('the eight theatre and fourteen hotel control corners match the dated survey',()=>{
  // OSM 375109302 v3 and 275617413 v2. The hotel point lies within
  // the historic court, south of the inner edge of the mapped northern arm.
  for(const [model,x0,z0,num,base,h,gap,min,max] of [
    [theatre,-119.35,-1289.72,8,768.69,10.3,0,768.02,769.39],
    [house,-154.39,-1417.25,14,763.42,11.5,5.33,761.02,763.99]
  ]) {
    const {points,x,z,way}=model
    near(x,x0,.01)
    near(z,z0,.01)
    near(ground(x,z)+750,base,.01)
    near(footprintGaps([way],[{x,z}])[0],gap,.04)
    assert.equal(way.points.length,num)
    assert.equal(way.height,h)
    const elevations=way.points.map(([u,v])=>ground(u,v)+750)
    near(Math.min(...elevations),min,.01)
    near(Math.max(...elevations),max,.01)
    for(const [u,v] of way.points) {
      const column=points.filter(([a,,b])=>Math.hypot(a+x-u,b+z-v)<.12)
      assert.ok(column.some(([,y])=>y>=4),`wall missing at ${u}, ${v}`)
      assert.ok(column.some(([,y])=>y<Math.min(-.5,ground(u,v)-ground(x,z)-.1)),
        `skirt too shallow at ${u}, ${v}`)
    }
  }
  const [a,,,,,,,b]=theatre.way.points
  near(Math.atan2(b[0]-a[0],a[1]-b[1])*180/Math.PI,77.48,.02)
  near(Math.hypot(b[0]-a[0],b[1]-a[1]),36.67,.01)
  const [c,d]=house.way.points
  assert.ok(Math.abs(c[0]-d[0])<.11&&c[1]-d[1]>27.4)
})

test('projected masonry, foliage and trim leave surrounding buildings and streets clear',()=>{
  for(const {site,x,z,way,points} of models) {
    const nearby=feature=>feature.points.some(([a,b])=>Math.hypot(a-x,b-z)<76)
    const neighbours=plan.buildings.filter(b=>b.id!==way.id&&nearby(b))
    assert.ok(neighbours.length>4)
    const samples=points.map(([a,,b])=>({x:a+x,z:b+z}))
    assert.ok(footprintGaps(neighbours,samples).every(d=>d>(site===theatre.site?4.6:9)))
    assert.ok(footprintGaps(neighbours,[{x,z}])[0]>site.clear)
    const streets=plan.roads.filter(nearby)
    assert.ok(streets.some(r=>r.id===(site===theatre.site?375109298:350643261)))
    for(const {points:line,width,id} of streets) {
      let min=Infinity
      for(let i=1;i<line.length;i++) {
        const [u,v]=line[i-1], dx=line[i][0]-u, dz=line[i][1]-v
        for(const p of samples) {
          const a=p.x-u,b=p.z-v
          const t=Math.min(1,Math.max(0,(a*dx+b*dz)/(dx*dx+dz*dz||1)))
          min=Math.min(min,(a-dx*t)**2+(b-dz*t)**2)
        }
      }
      assert.ok(Math.sqrt(min)>width/2+.07,'projection over street '+id)
    }
  }
})

// Intersect upward or south-facing triangles at the requested point.
// For the theatre's west front rotate the vertices into its facade frame.
function sample({points,indices},x,y,wall=false,start=Infinity) {
  const v=wall?1:2, z=wall?2:1
  let first=-Infinity
  for(let i=0;i<indices.length;i+=3) {
    const a=points[indices[i]],b=points[indices[i+1]],c=points[indices[i+2]]
    const dx=b[0]-a[0],dy=b[v]-a[v],ux=c[0]-a[0],uy=c[v]-a[v]
    const det=dx*uy-dy*ux
    if((wall?det:-det)<1e-8) continue
    const s=((x-a[0])*uy-(y-a[v])*ux)/det,t=(dx*(y-a[v])-dy*(x-a[0]))/det
    if(s<0||t<0||s+t>1) continue
    const d=a[z]+(b[z]-a[z])*s+(c[z]-a[z])*t
    if(d<start&&d>first) first=d
  }
  return first
}

test('the theatre entrance is recessed and the three stepped roof levels remain distinct',()=>{
  const c=Math.cos(.21865),s=Math.sin(.21865)
  const west={indices:theatre.indices,points:theatre.points.map(([x,y,z])=>
    [x*s+z*c-1.235,y,z*s-x*c-18.54])}
  const face=(x,y)=>sample(west,x,y,true,2)
  near(face(.542,1.44),-.44,.02)
  near(face(1.57,2.021),.198,.01)
  near(face(0,4.305),.264,.02)
  for(const sign of [-1,1]) {
    near(face(sign*4.35,1.76),-.064,.01)
    near(face(sign*4.426,1.825),-.29,.01)
    near(face(sign*3.161,2.167),.023,.01)
  }
  near(sample(west,.31,6.974),.137,.006)
  near(sample(west,.27,-3.11),4.993,.01)
  near(sample(west,.21,-10.04),9.522,.01)
  near(sample(west,.47,-17.3),9.947,.01)
})

test('the porch is open around the south door and the court has an open sky above the fountain',()=>{
  const x=-3.3125
  near(sample(house,x+.255,1.5,true),10.141,.01)
  near(sample(house,x+3.29,1.55,true),15.754,.02)
  near(sample(house,x,4.95,true),15.935,.02)
  near(sample(house,x+.42,-3.18),1.428,.02)
  near(sample(house,x+.96,-3.18),.767,.02)
  near(sample(house,x+2.12,-3.177),.145,.01)
  near(sample(house,x+.63,5.9),5.652,.01)
  near(sample(house,-17.6,3.427),13.166,.03)
  assert.ok(sample(house,14.847,-20.31)>16.94)
})

test('each exterior is finite, deterministic and leaves the caller transform unchanged',()=>{
  for(const {site,vertices,indices,points} of models) {
    const again=new MeshBuilder()
    again.push(0,0,0)
    site.build(again)
    again.pop()
    assert.throws(()=>again.pop(),RangeError)
    assert.deepEqual(again.build(),{vertices,indices})
    const count=indices.length/3
    if(site===theatre.site) assert.ok(count>9000&&count<15000)
    else assert.ok(count>30000&&count<42000)
    assert.ok(vertices.every(Number.isFinite))
    for(let i=0;i<vertices.length;i+=VERTEX_STRIDE) {
      near(Math.hypot(vertices[i+3],vertices[i+4],vertices[i+5]),1,.00001)
      for(let channel=6;channel<=8;channel++) assert.ok(vertices[i+channel]>=0&&vertices[i+channel]<=1)
      assert.ok([0,7,10,14].includes(vertices[i+9]))
    }
    for(let i=0;i<indices.length;i+=3) {
      const a=points[indices[i]],b=points[indices[i+1]],c=points[indices[i+2]]
      const normal=cross(sub(b,a),sub(c,a))
      assert.ok(Math.hypot(...normal)>1e-7)
      const offset=indices[i]*VERTEX_STRIDE
      assert.ok(dot(normal,vertices.subarray(offset+3,offset+6))>0)
    }
  }
})

test('the published stop cameras fit the visible buildings and paved courts',()=>{
  for(const {site,points} of models) {
    const {yaw,range}=site, pitch=.56, lift=range*.082
    const f=1/(2*Math.tan(43*Math.PI/360))
    let low=1,high=0
    for(const [x,y,z] of points) {
      if(y<0) continue
      const plane=x*Math.sin(yaw)+z*Math.cos(yaw)
      const depth=range-plane*Math.cos(pitch)-(y-lift)*Math.sin(pitch)
      const u=.5+f*(x*Math.cos(yaw)-z*Math.sin(yaw))/(1.5*depth)
      const v=.5+f*(plane*Math.sin(pitch)-(y-lift)*Math.cos(pitch))/depth
      assert.ok(depth>0&&u>.03&&u<.97&&v>.03&&v<.97)
      low=Math.min(low,v)
      high=Math.max(high,v)
    }
    assert.ok(high-low>.54)
  }
})
