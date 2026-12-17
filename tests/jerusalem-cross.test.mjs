import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {dateIndex,validateIssue} from '../tools/claims.mjs'
import {WGS84,ecc} from '../src/earth/geodesy.ts'
import {MeshBuilder,VERTEX_STRIDE as stride} from '../src/mesh.ts'
import {decodePlan} from '../src/jerusalem/map.ts'
import {decodeElevation} from '../src/jerusalem/elevation.ts'
import {ORIGIN} from '../src/jerusalem/types.ts'
import district from '../src/jerusalem/districts/cross.ts'

const file=path=>readFileSync(new URL('../'+path,import.meta.url))
const json=path=>JSON.parse(file(path).toString('utf8').replace(/^\uFEFF/,''))
const binary=name=>{
  const b=file('public/survey/jerusalem/'+name+'.bin')
  return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
}
const [site]=district.landmarks
const {buildings,roads}=decodePlan(binary('map'))
const ground=decodeElevation(binary('dem'))
const outline=buildings.find(b=>b.id===20216954).points
const close=(actual,expected,tolerance=.01)=>assert.ok(Math.abs(actual-expected)<tolerance,
  `Expected ${expected} ± ${tolerance}, received ${actual}`)

// Project independently of the map decoder, including the offset of the local
// tangent plane from the reference ellipsoid. Coordinates are east and south.
function project(lon,lat) {
  const rad=Math.PI/180, phi=ORIGIN.lat*rad, delta=(lon-ORIGIN.lon)*rad
  const section=a=>{
    const n=WGS84.a/Math.sqrt(1-ecc*Math.sin(a)**2)
    return [(n+ORIGIN.height)*Math.cos(a),(n*(1-ecc)+ORIGIN.height)*Math.sin(a)]
  }
  const [r,z]=section(lat*rad),[r0,z0]=section(phi)
  return [r*Math.sin(delta),(r*Math.cos(delta)-r0)*Math.sin(phi)-(z-z0)*Math.cos(phi)]
}
const [east,south]=project(site.lon,site.lat)
function build(translate=false) {
  const m=new MeshBuilder()
  m.material=7
  if (translate) m.push(east,ground(east,south),south,.123)
  site.build(m)
  assert.equal(m.material,7)
  if (translate) m.pop()
  assert.throws(()=>m.pop(),RangeError)
  return m.build()
}
const mesh=build()
const points=Array.from({length:mesh.vertices.length/stride},
  (_,j)=>Array.from(mesh.vertices.subarray(j*stride,j*stride+3)))
const triangles=Array.from({length:mesh.indices.length/3},
  (_,j)=>[0,1,2].map(i=>points[mesh.indices[3*j+i]]))

test('cross owns the December 2026 stop and fits within the assigned bounds',()=>{
  const claim=validateIssue(json('docs/issues/ATLAS-0040.json'))
  assert.equal(claim.owner,district.id)
  assert.equal(claim.id,district.issue)
  assert.equal(claim.from,'2026-12-01')
  assert.equal(claim.until,'2027-01-01')
  assert.ok(dateIndex('2026-12-17')<dateIndex(claim.until))
  assert.deepEqual(district.landmarks.map(l=>l.id),['monastery-of-the-cross'])
  assert.ok(district.summary.length<=240)
  assert.equal(district.observations.length,3)
  const [[w,s,e,n]]=claim.bounds
  const [x0,z0]=project(w,n),[x1,z1]=project(e,s)
  for (const [x,,z] of points) {
    assert.ok(east+x>x0+1 && east+x<x1-1 && south+z>z0+1 && south+z<z1-1)
  }
})

test('the area centroid, survey dimensions and historical references agree',()=>{
  const meta=json('public/survey/jerusalem/map.json')
  assert.equal(meta.source.timestamp,'2026-12-15T21:21:14Z')
  assert.equal(meta.source.sha256,'0630a7d4e06b855d91036ec5b9f8e0ff5b7db36a051fa4a74a54895ce3734002')
  assert.equal(outline.length,16)
  let twice=0,cx=0,cz=0
  for (const [i,[x,z]] of outline.entries()) {
    const [u,v]=outline[(i+1)%outline.length], a=x*v-z*u
    twice+=a
    cx+=(x+u)*a
    cz+=(z+v)*a
  }
  close(twice/2,3981.8475)
  close(cx/(3*twice),east)
  close(cz/(3*twice),south)
  close(outline[0][1]-outline[1][1],60.50)
  close(outline[11][0]-outline[10][0],-2.00)
  close(outline[11][1]-outline[10][1],58.75)
  // Independent point, then the 1149 and 1490 chapter centres.
  for (const [lon,lat,dx,dz] of [
    [35.208261,31.771960,.82,7.69],[35.20800,31.77210,-23.90,-7.83],[35.20815,31.77206,-9.69,-3.40]
  ]) {
    const [x,z]=project(lon,lat)
    close(x-east,dx,.05)
    close(z-south,dz,.05)
    let inside=false
    for (const [i,[a,b]] of outline.entries()) {
      const [c,d]=outline[(i+1)%outline.length]
      if ((b>z)!==(d>z) && x<a+(c-a)*(z-b)/(d-b)) inside=!inside
    }
    assert.ok(inside)
  }
})

test('stone elevations follow the observed 16-corner plan at metre scale',()=>{
  // Only wall edges (two vertical points and one horizontal span) count.
  const edges=[]
  for (const [a,b,c] of triangles) {
    if (Math.max(a[1],b[1],c[1])-Math.min(a[1],b[1],c[1])<3) continue
    for (const [p,q] of [[a,b],[b,c],[c,a]]) {
      if (p[1]===q[1] && p[1]>3) edges.push([p[0],p[2],q[0]-p[0],q[2]-p[2]])
    }
  }
  for (const [x,z] of outline) {
    const gap=Math.min(...edges.map(([u,v,dx,dz])=>{
      const a=x-east-u,b=z-south-v
      const t=Math.max(0,Math.min(1,(a*dx+b*dz)/(dx*dx+dz*dz)))
      return Math.hypot(a-t*dx,b-t*dz)
    }))
    assert.ok(gap<.55,`Corner ${x}, ${z} misses wall by ${gap} m`)
  }
  const y=outline.map(([x,z])=>ground(x,z)+ORIGIN.height)
  close(Math.min(...y),744.96,.02)
  close(Math.max(...y),751.65,.02)
  close(ground(east,south)+ORIGIN.height,748.986)
  close(Math.min(...points.map(p=>p[1])),-1.30,.02)
})

test('the entire model clears both mapped three-metre paths',()=>{
  for (const [id,expected] of [[88825675,.67],[1176522526,1.26]]) {
    const path=roads.find(r=>r.id===id)
    assert.equal(path.width,3)
    let margin=Infinity
    for (let j=1;j<path.points.length;j++) {
      const [x,z]=path.points[j-1],[u,v]=path.points[j]
      if (Math.max(z,v)<south-45 || Math.min(z,v)>south+45) continue
      const dx=u-x,dz=v-z,d=Math.hypot(dx,dz)
      // These segments run south. A separating line outside the path's
      // western edge bounds every triangle, including projecting mouldings.
      for (const [a,,b] of points) {
        const gap=((x-east-a)*dz-(z-south-b)*dx)/d-path.width/2
        margin=Math.min(margin,gap)
      }
    }
    assert.ok(Number.isFinite(margin) && margin>=expected,`${id} clearance ${margin}`)
  }
})

test('the church, three minor domes and later open belfry remain distinct',()=>{
  const ring=(cx,cz,y,r,n)=>{
    const angles=new Set()
    for (const [x,h,z] of points) {
      if (Math.abs(h-y)<.001 && Math.abs(Math.hypot(x-cx,z-cz)-r)<.0001)
        angles.add(Math.round(Math.atan2(x-cx,z-cz)*1000))
    }
    assert.ok(angles.size>=n,`Only ${angles.size} points on the ring at ${y} m`)
  }
  ring(2.63,-4.84,15.974,5.018,32)
  ring(-8.056,-4.84,18.419,.931,14)
  ring(-8.056,-4.84,22.363,2.534,20)
  for (const [x,z] of [[-5.516,-10.451],[-5.53,.694],[9.524,-10.397]])
    assert.ok(points.some(([a,h,b])=>Math.hypot(x-a,12.42-h,z-b)<.001))
  close(Math.max(...points.filter(([x,,z])=>Math.hypot(x-2.63,z+4.84)<1).map(p=>p[1])),22.07,.04)
  close(Math.max(...points.map(p=>p[1])),27.306)
})

// Axis-aligned sightline. Interpolate depth on the projected triangle.
function hits(axis,height,offset) {
  const other=axis===0?2:0,result=[]
  for (const [a,b,c] of triangles) {
    const u=b[1]-a[1],v=b[other]-a[other], w=c[1]-a[1],k=c[other]-a[other]
    const area=u*k-v*w
    if (Math.abs(area)<1e-9) continue
    const dy=height-a[1],dq=offset-a[other]
    const s=(dy*k-dq*w)/area,t=(dq*u-dy*v)/area
    if (s>=0 && t>=0 && s+t<=1)
      result.push(a[axis]+(b[axis]-a[axis])*s+(c[axis]-a[axis])*t)
  }
  return result
}

test('at eye level the southeast arch opens into the court beneath a real vault',()=>{
  const through=(y,z)=>hits(0,y,z).filter(x=>x>17.4 && x<29)
  assert.equal(through(1.63,18.731).length,0)
  assert.equal(through(2.45,18.731).length,0)
  assert.ok(through(2.67,18.731).length>0)
  assert.ok(through(1.63,17.32).length>0)
  assert.ok(through(1.63,20.13).length>0)
  const westDoor=hits(0,1.64,-4.84).filter(x=>x>-16)
  close(Math.min(...westDoor),-11,.13)
})

test('the bell can be seen through the open stone arches from both sides',()=>{
  const tower=y=>hits(2,y,-8.056).filter(z=>z>-8.27 && z<-1.42)
  assert.equal(tower(17.52).length,0)
  close(Math.max(...tower(18.65)),-4.04,.09)
  close(Math.min(...tower(18.65)),-5.64,.09)
  assert.ok(Math.max(...tower(21.47))>-2.3)
})

test('the proposed southwest overview frames the complete exterior',()=>{
  const {range,yaw}=site
  const pitch=.53,tan=Math.tan(43*Math.PI/360)
  for (const lift of [7.4,13]) {
    let extent=0
    for (const [x,y,z] of points) {
      const q=x*Math.sin(yaw)+z*Math.cos(yaw),depth=range-q*Math.cos(pitch)-(y-lift)*Math.sin(pitch)
      const up=(y-lift)*Math.cos(pitch)-q*Math.sin(pitch),right=x*Math.cos(yaw)-z*Math.sin(yaw)
      assert.ok(depth>0)
      extent=Math.max(extent,Math.abs(up)/(depth*tan),Math.abs(right)/(depth*tan*1.5))
    }
    assert.ok(extent<.98,`Viewport fraction ${extent} at ${lift} m`)
  }
})

test('the deterministic mesh keeps valid winding and normals after placement',()=>{
  const repeated=build()
  assert.deepEqual(repeated,mesh)
  assert.ok(points.length<45000 && triangles.length<23000)
  assert.ok(mesh.vertices.byteLength+mesh.indices.byteLength<2100000)
  for (const {vertices:v,indices:idx} of [mesh,build(true)]) {
    assert.ok(v.every(Number.isFinite))
    for (let j=0;j<idx.length;j+=3) {
      const i=idx[j]*stride,k=idx[j+1]*stride,t=idx[j+2]*stride
      const dx=v[k]-v[i],dy=v[k+1]-v[i+1],dz=v[k+2]-v[i+2]
      const ax=v[t]-v[i],ay=v[t+1]-v[i+1],az=v[t+2]-v[i+2]
      const x=dy*az-dz*ay,y=dz*ax-dx*az,z=dx*ay-dy*ax
      const area=Math.hypot(x,y,z)
      assert.ok(area>.0005)
      for (const p of [i,k,t]) {
        close(Math.hypot(v[p+3],v[p+4],v[p+5]),1,.0001)
        assert.ok(x*v[p+3]+y*v[p+4]+z*v[p+5]>.998*area)
      }
    }
  }
})
