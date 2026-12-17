import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {earthPosition} from '../src/earth/geodesy.ts'
import {cross,dot,latlon,norm,sub} from '../src/math.ts'
import {MeshBuilder,VERTEX_STRIDE} from '../src/mesh.ts'
import {ORIGIN} from '../src/jerusalem/types.ts'
import {decodeSurvey} from '../src/jerusalem/map.ts'
import {decodeElevation} from '../src/jerusalem/elevation.ts'
import district from '../src/jerusalem/districts/theatre.ts'

const read=path=>readFileSync(new URL('../'+path,import.meta.url))
const issue=JSON.parse(read('docs/issues/ATLAS-0037.json'))
const survey=name=>read('public/survey/jerusalem/'+name)
const bytes=name=>Uint8Array.from(survey(name)).buffer
const {plan,heightModes}=decodeSurvey(bytes('map.bin'))
const ground=decodeElevation(bytes('dem.bin'))
const [site]=district.landmarks
const mesh=()=>{
  const m=new MeshBuilder()
  site.build(m)
  return m.build()
}
const {vertices:v,indices:ix}=mesh()
const pos=i=>[v[i],v[i+1],v[i+2]]
const near=(a,b,t=.1)=>assert.ok(Math.abs(a-b)<t,`${a} outside ${t} of ${b}`)

// Derive the tangent origin independently from WGS 84 and use the actual
// December survey for plan, terrain and street checks.
const up=latlon(ORIGIN.lat,ORIGIN.lon), east=norm(cross([0,1,0],up)), south=cross(east,up)
const delta=sub(earthPosition(site.lat,site.lon,ORIGIN.height),earthPosition(ORIGIN.lat,ORIGIN.lon,ORIGIN.height))
const X=dot(delta,east), Z=dot(delta,south)
const local=([x,z])=>[x-X,z-Z]
const theatre=plan.buildings.findIndex(b=>b.id===44285817)
const outline=plan.buildings[theatre].points.map(local)
const plaza=plan.areas.find(a=>a.id===157294877).points.map(local)

function inside(x,z,points) {
  let hit=false
  for (let i=0,j=points.length-1;i<points.length;j=i++) {
    const [a,b]=points[i], [c,d]=points[j]
    if ((b>z)!==(d>z) && x<(c-a)*(z-b)/(d-b)+a) hit=!hit
  }
  return hit
}

test('the December 2026 location falls inside the building and all geometry stays inside the claim',()=>{
  assert.equal(district.id,issue.owner)
  assert.equal(district.issue,issue.id)
  assert.equal(site.id,'jerusalem-theatre')
  assert.deepEqual([issue.from,issue.until],['2026-12-01','2027-01-01'])
  assert.ok(district.summary.length<=240)
  assert.equal(district.observations.length,4)
  assert.match(site.note,/1971.*1986/)
  assert.ok(inside(0,0,outline))
  assert.ok(inside(4.2,-1.2,outline))
  assert.ok(inside(-10.4,-7.8,outline))
  near(X,-1459.004,.01)
  near(Z,898.154,.01)
  const [[w,s,e,n]]=issue.bounds
  for (let i=0;i<v.length;i+=VERTEX_STRIDE) {
    const lon=site.lon+v[i]/94725,lat=site.lat-v[i+2]/110880
    assert.ok(lon>=w && lon<e && lat>=s && lat<n)
  }
})

test('dated footprint chords fix the directions of the two entrances and terrace',()=>{
  assert.equal(JSON.parse(survey('map.json')).source.timestamp,'2026-12-15T21:21:14Z')
  assert.equal(outline.length,21)
  assert.equal(heightModes[theatre],3)
  assert.equal(plaza.length,11)
  assert.deepEqual(plaza.slice(2,6),outline.slice(12,16).reverse())
  function edge(i,j,length,bearing) {
    const [x,z]=outline[i], [a,b]=outline[j]
    near(Math.hypot(x-a,z-b),length)
    near(Math.atan2(a-x,z-b)*180/Math.PI,bearing)
  }
  edge(11,12,54.3,171.5)
  edge(13,12,16.2,53.3)
  edge(15,14,37.7,103.7)
  edge(17,16,10.3,77.4)
  assert.match(JSON.parse(survey('dem.json')).source,/Copernicus DEM 2021/)
  const height=([x,z])=>ground(X+x,Z+z)+ORIGIN.height-dot(delta,up)
  near(height([0,0]),785.16)
  near(height(outline[8]),789.2)
  near(height(outline[14]),779.8)
  near(height(plaza[9]),776.7)
})

test('triangles are distinct, finite, nondegenerate, correctly wound and within budget',()=>{
  assert.ok(v.length/VERTEX_STRIDE>20000 && v.length/VERTEX_STRIDE<=45000)
  assert.ok(ix.length%3===0 && ix.length/3<24000)
  assert.ok(v.every(Number.isFinite))
  assert.ok(ix.every(x=>x<v.length/VERTEX_STRIDE))
  const faces=new Set(),colors=new Set(),materials=new Set()
  for (let i=0;i<v.length;i+=VERTEX_STRIDE) {
    for (let j=6;j<9;j++) assert.ok(v[i+j]>=0 && v[i+j]<=1)
    colors.add(v.subarray(i+6,i+9).join(','))
    materials.add(v[i+9])
  }
  assert.ok(colors.size>45)
  assert.deepEqual(materials,new Set([0,6,7,8,14]))
  for (let i=0;i<ix.length;i+=3) {
    const [a,b,c]=[ix[i],ix[i+1],ix[i+2]].map(k=>pos(k*VERTEX_STRIDE))
    const area=cross(sub(b,a),sub(c,a))
    assert.ok(Math.hypot(...area)>1e-7)
    const direction=norm(area)
    for (let j=i;j<i+3;j++) {
      const n=pos(ix[j]*VERTEX_STRIDE+3)
      near(Math.hypot(...n),1,1e-5)
      assert.ok(dot(n,direction)>.9999)
    }
    faces.add([a,b,c].sort().join('|'))
  }
  assert.equal(faces.size,ix.length/3)
})

// Rasterise the entire triangle at half-metre sampling. The maximum height
// at each sample distinguishes the building from the ground treatment.
function topSurface() {
  const width=340, heights=new Float32Array(width*250)
  for (let i=0;i<ix.length;i+=3) {
    const [a,b,c]=[ix[i],ix[i+1],ix[i+2]].map(k=>pos(k*VERTEX_STRIDE))
    const [x,y,z]=a,[dx,dy,dz]=sub(b,a),[ex,ey,ez]=sub(c,a),area=dx*ez-dz*ex
    if (area>=0) continue
    const left=Math.floor(2*Math.min(x,b[0],c[0])),right=Math.ceil(2*Math.max(x,b[0],c[0]))
    const top=Math.floor(2*Math.min(z,b[2],c[2])),bottom=Math.ceil(2*Math.max(z,b[2],c[2]))
    for (let j=left;j<right;j++) for(let k=top;k<bottom;k++) {
      const u=(j+.5)/2-x, t=(k+.5)/2-z
      const p=(u*ez-t*ex)/area, q=(t*dx-u*dz)/area
      if (p<0 || q<0 || p+q>1) continue
      const at=(k+120)*width+j+140
      heights[at]=Math.max(heights[at],y+dy*p+ey*q)
    }
  }
  return (x,z)=>heights[(Math.floor(z*2)+120)*width+Math.floor(x*2)+140]
}

test('the volume covers both wings and leaves the neighbouring buildings clear',()=>{
  const top=topSurface()
  const nearby=plan.buildings.filter((b,i)=>i!==theatre && b.points.some(([x,z])=>Math.hypot(x-X,z-Z)<130))
  const neighbours=nearby.map(b=>b.points.map(local))
  assert.ok(nearby.some(b=>b.id===161036227))
  let indoors=0,covered=0,pavement=0,finished=0,extra=0
  for (let z=-53.75;z<51;z+=.5) for (let x=-64.75;x<96;x+=.5) {
    const h=top(x,z), building=inside(x,z,outline)
    if (building) {indoors++;if (h>4) covered++}
    else if (h>4) extra++
    if (inside(x,z,plaza)) {pavement++;if (h>.16) finished++}
    if (h>.16) assert.ok(!neighbours.some(n=>inside(x,z,n)))
  }
  near(indoors/4,5662.5,6)
  near(pavement/4,2144.95,6)
  assert.ok(covered/indoors>.97 && finished/pavement>.97)
  assert.ok(extra/(covered+extra)<.07)
  assert.ok(top(16,-16)>25)
  assert.ok(top(-32,5)>17 && top(-32,5)<20)
  assert.ok(top(9,20)>11 && top(9,20)<13)
  assert.ok(top(46.5,24)<.4)
})

test('the builder restores the parent frame and gives identical buffers on repeat visits',()=>{
  const again=mesh()
  assert.deepEqual(again.vertices,v)
  assert.deepEqual(again.indices,ix)
  const m=new MeshBuilder().push(8,3,9,.63)
  m.material=5
  site.build(m)
  assert.equal(m.material,5)
  m.tri([0,0,0],[1,0,0],[0,1,0],0xffffff)
  assert.deepEqual(Array.from(m.build().vertices.subarray(v.length,v.length+3)),[8,3,9])
  m.pop()
  assert.throws(()=>m.pop(),RangeError)
})

test('Chopin Street, its cycleway and the steps to the west remain clear',()=>{
  for (const [id,clearance] of [[127400127,11],[924851525,3.4],[1071999272,9]]) {
    const road=plan.roads.find(r=>r.id===id)
    const points=road.points.map(local)
    let gap=Infinity
    for (let j=1;j<points.length;j++) {
      const [a,b]=points[j-1],[c,d]=points[j], dx=c-a,dz=d-b
      const length2=dx*dx+dz*dz
      if (!length2) continue
      for (let i=0;i<v.length;i+=VERTEX_STRIDE) {
        const x=v[i]-a,z=v[i+2]-b
        const t=Math.min(1,Math.max(0,(x*dx+z*dz)/length2))
        gap=Math.min(gap,(x-t*dx)**2+(z-t*dz)**2)
      }
    }
    assert.ok(Number.isFinite(gap) && Math.sqrt(gap)-road.width/2>clearance)
  }
})

test('the view includes the stage loft, both plazas and the garden at a 5:4 aspect ratio',()=>{
  const tilt=.56,tangent=Math.tan(43*Math.PI/360)
  const {sin,cos}=Math
  let width=0,height=0
  for (let i=0;i<v.length;i+=VERTEX_STRIDE) {
    const x=v[i],y=v[i+1]-11,z=v[i+2]
    const across=x*cos(site.yaw)-z*sin(site.yaw)
    const front=x*sin(site.yaw)+z*cos(site.yaw)
    const up=y*cos(tilt)-front*sin(tilt)
    const halfHeight=(site.range-front*cos(tilt)-y*sin(tilt))*tangent
    assert.ok(halfHeight>0)
    width=Math.max(width,Math.abs(across)/(halfHeight*1.25))
    height=Math.max(height,Math.abs(up)/halfHeight)
  }
  assert.ok(width>.65 && width<.92)
  assert.ok(height>.52 && height<.84)
})

// Cast a horizontal ray perpendicular to a mapped entrance. The foremost
// visible surface should vary with the relief, the stone ends and the doors.
function facade(x,z,angle) {
  const across=Math.cos(angle),forward=Math.sin(angle)
  const points=[]
  for (let i=0;i<v.length;i+=VERTEX_STRIDE) {
    const a=v[i]-x,b=v[i+2]-z
    points.push([a*across-b*forward,v[i+1],a*forward+b*across])
  }
  return (u,h)=>{
    let depth=-Infinity
    for (let i=0;i<ix.length;i+=3) {
      const a=points[ix[i]],b=points[ix[i+1]],c=points[ix[i+2]]
      const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1]
      const det=dx*ey-ex*dy
      if (det<=0) continue
      const s=((u-a[0])*ey-(h-a[1])*ex)/det
      const t=((h-a[1])*dx-(u-a[0])*dy)/det
      if (s<0 || t<0 || s+t>1) continue
      const hit=a[2]+s*(b[2]-a[2])+t*(c[2]-a[2])
      if (hit<12) depth=Math.max(depth,hit)
    }
    return depth
  }
}

test('a close look separates recessed glass, concrete folds and the stone returns',()=>{
  const entrance=facade(36.5,13.35,Math.atan2(9.7,13))
  near(entrance(0,1.68),-3.92)
  near(entrance(0,7.4),-2.11)
  near(entrance(-1.92,11.34),-.88)
  near(entrance(2,12.25),-.39)
  near(entrance(-10.4,5.8),-.92)
  near(entrance(10.3,5.8),-1.41)
  const crown=facade(-14.04,17.63,Math.atan2(2.3,10.1))
  near(crown(-2.5,6.7),-.42)
  near(crown(1.61,9.3),2.7)
})

test('the plaza paving sits on the plinth and the skirt reaches below the east terrace',()=>{
  const bases=[]
  let paving=0,skirt=0
  for (let i=0;i<ix.length;i+=3) {
    const [a,b,c]=[ix[i],ix[i+1],ix[i+2]].map(k=>pos(k*VERTEX_STRIDE))
    if (![a,b,c].every(p=>p[1]>.23 && p[1]<=.261)) continue
    const [dx,,dz]=sub(b,a),[ex,,ez]=sub(c,a),d=dx*ez-dz*ex
    if (d>=0) continue
    bases.push((x,z)=>{
      const p=((x-a[0])*ez-(z-a[2])*ex)/d
      const q=((z-a[2])*dx-(x-a[0])*dz)/d
      return p>=0 && q>=0 && p+q<=1
    })
  }
  for (let i=0;i<v.length;i+=VERTEX_STRIDE) {
    const [x,y,z]=pos(i)
    if (x>60 && z>25) skirt=Math.min(skirt,y)
    if (y<.265 || y>.3 || v[i+4]<.999) continue
    assert.ok(bases.some(hit=>hit(x,z)))
    paving++
  }
  assert.ok(paving>2000 && skirt< -2.3)
})
