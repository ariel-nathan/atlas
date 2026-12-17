import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MeshBuilder } from '../src/mesh.ts'
import { ll } from '../src/jerusalem/period.ts'
import p from '../src/jerusalem/periods/hasmonean.ts'
import * as frames from '../src/jerusalem/periods/hasmonean/places.ts'

const claim = JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0026.json',import.meta.url)))
const { summit,siloam,corner,zion,channel,gihon } = frames
const near = (n,q,t=1e-4) => assert.ok(Math.abs(n-q)<t,`${n} vs ${q}`)
const length = ([x,z],[u,v]) => Math.hypot(u-x,v-z)
const pairs = pts => pts.slice(1).map((q,i)=>[pts[i],q])
const loop = pts => pairs([...pts,pts[0]])
const area = pts => Math.abs(loop(pts).reduce((s,[[x,z],[u,v]])=>s+x*v-z*u,0))/2
const cross = ([x,z],[a,b],[c,d]) => (a-x)*(d-z)-(b-z)*(c-x)
const cuts = ([a,b],[c,d]) => cross(a,b,c)*cross(a,b,d)<0 && cross(c,d,a)*cross(c,d,b)<0
function inside([x,z],poly) {
  let v = false
  for (const [[a,b],[c,d]] of loop(poly))
    if ((b>z)!==(d>z) && x<a+(c-a)*(z-b)/(d-b)) v = !v
  return v
}
function distance([x,z],[[a,b],[c,d]]) {
  const dx=c-a,dz=d-b
  const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  return Math.hypot(x-a-t*dx,z-b-t*dz)
}
const site = suffix => p.landmarks.find(a=>a.id==='hasmonean-'+suffix)
const route = name => p.routes.find(a=>a.name===name)
const walls = p.routes.filter(a=>a.kind==='wall')
const ways = p.routes.filter(a=>a.kind!=='wall')
const built = p.zones.filter(z=>z.density)
const meshes = new Map()
for (const a of p.landmarks) {
  const m = new MeshBuilder()
  a.build(m)
  meshes.set(a,m.build())
}

test('the independent Hasmonean civil year stays within the accepted claim',()=>{
  assert.equal(claim.owner,p.id)
  assert.equal(p.issue,claim.id)
  assert.deepEqual([claim.from,claim.until,p.year],['-0100-01-01','-0099-01-01',-100])
  assert.equal(new Set(p.landmarks.map(a=>a.id)).size,14)
  assert.equal(p.changes.length,3)
  assert.equal(p.style,'hasmonean')
  const [[west,south,east,north]] = claim.bounds
  const [x0,z0]=ll(west,north),[x1,z1]=ll(east,south)
  function check([x,z]) {assert.ok(x>=x0 && x<x1 && z>=z0 && z<z1)}
  for (const q of [...p.zones,...p.buildings,...p.routes]) q.points.forEach(check)
  for (const q of p.pads) q.outline.forEach(check)
  for (const a of p.landmarks) {
    assert.match(a.id,/^hasmonean-/)
    assert.ok(a.note.length>70 && a.note.length<=240 && a.range>0 && Number.isFinite(a.yaw))
    const [x,z]=ll(a.lon,a.lat),v=meshes.get(a).vertices
    assert.ok(p.zones.some(q=>q.use==='open' && inside([x,z],q.points)),a.id)
    for (let i=0;i<v.length;i+=10) check([x+v[i],z+v[i+2]])
  }
})

test('survey offsets, comparative anchors and local rotations survive registration',()=>{
  for (const [a,x,z] of [[frames.houses,-90,192],[frames.givati,368,311],[zion,-181,838],
    [channel,648,-649],[frames.pottery,-2632,-855]]) near(length(a.at(0,0),[x,z]),0)
  assert.deepEqual([gihon.lon,gihon.lat],[35.236572,31.773246])
  assert.deepEqual([siloam.lon,siloam.lat],[35.2351,31.77053])
  for (const a of Object.values(frames)) {
    const [x,z]=a.at(0,0),[u,v]=a.at(7,-13)
    near(length(a.local(u-x,v-z),[7,-13]),0)
  }
  for (const a of p.landmarks) if (a.footing) near(a.footing(0,0),0)
})

test('development polygons are disjoint and the outer farms remain low',()=>{
  for (const q of p.zones) {
    const e=loop(q.points)
    assert.ok(area(q.points)>1 && !e.some(a=>e.some(b=>cuts(a,b))),q.name)
    assert.ok(e.every(([a,b])=>length(a,b)>.01),q.name)
  }
  for (const [i,a] of built.entries()) {
    assert.ok(a.density>0 && a.density<=1 && a.floors>=1 && a.floors<2)
    if (a.use==='village') assert.equal(a.floors,1)
    for (const b of built.slice(0,i)) {
      const hit=a.points.some(t=>inside(t,b.points)) || b.points.some(t=>inside(t,a.points))
        || loop(a.points).some(t=>loop(b.points).some(s=>cuts(t,s)))
      assert.ok(!hit,a.name+' and '+b.name)
    }
  }
  assert.ok(built.filter(q=>q.use==='village').length>=15)
  assert.ok(p.zones.some(q=>q.name.includes('Qiryat Moshe') && q.use==='field'))
  assert.ok(!built.some(q=>inside(gihon.at(0,0),q.points)))
})

test('the two stretches of model masonry close the single circuit of about 65 hectares',()=>{
  const ends=walls.map(q=>[q.points[0],q.points.at(-1)])
  assert.equal(walls.length,9)
  assert.deepEqual(ends[0][0],corner.at(41.59,-24.49))
  assert.deepEqual(ends[3][0],corner.at(-5,27))
  assert.deepEqual(ends[5][1],zion.at(-18,0))
  assert.deepEqual(ends[6][0],zion.at(18,0))
  assert.deepEqual(ends[2][1],summit.at(-80,90))
  assert.deepEqual(ends[8][1],summit.at(170,149))
  const perimeter=[...walls.slice(0,3).flatMap(q=>q.points),summit.at(-80,-101),summit.at(170,-101),
    ...walls.slice(3).flatMap(q=>q.points).reverse(),corner.at(-5,-24.49)]
  near(area(perimeter)/10000,65,1.5)
  assert.ok(inside(siloam.at(0,0),perimeter))
  assert.ok(!inside(gihon.at(0,0),perimeter))
  for (const q of ways) {
    assert.ok(['lane','street','path'].includes(q.kind))
    assert.ok(q.width>2 && q.width<4.5)
    for (const line of pairs(q.points)) {
      for (const w of walls) assert.ok(!pairs(w.points).some(edge=>cuts(line,edge)),q.name+' / '+w.name)
      for (const b of p.buildings) {
        assert.ok(!loop(b.points).some(edge=>cuts(line,edge)))
        assert.ok(b.points.every(t=>distance(t,line)>q.width/2))
      }
    }
  }
})

test('a 250 m square and its gates replace the later trapezoid and bridge',()=>{
  const corners=summit.rect(45,24,125,125)
  near(area(corners),62500)
  for (const [a,b] of loop(corners)) near(length(a,b),250)
  const [a,b]=loop(corners)[0]
  near(Math.atan2(a[1]-b[1],b[0]-a[0]),.15)
  const v=meshes.get(site('summit')).vertices
  let top=0
  for (let i=0;i<v.length;i+=10) {
    const [x,z]=summit.local(v[i],v[i+2])
    top=Math.max(top,v[i+1])
    if (v[i+1]>1.1) assert.ok(Math.max(Math.abs(x-45),Math.abs(z-24))<126.5)
  }
  near(top,34.37,.01)
  const gate=(name,j,x,z)=>near(length(route(name).points.at(j),summit.at(x,z)),0,.18)
  gate('Way below the southern court',-1,45,149+28*.43)
  gate('East court descent',0,170+44*.43,0)
  gate('Along the rock shelf',-1,0,-101-14*.43)
  gate('Foot of the western stairs',-1,-80-16*.43,24)
  assert.equal(route('Way up from Siloam').kind,'path')
})

test('two separated water levels and an east-falling plaster channel',()=>{
  const basin=site('siloam'),v=meshes.get(basin).vertices
  const base=p.pads.find(q=>inside(siloam.at(0,0),q.outline)).altitude
  const surfaces=new Set()
  for (let i=0;i<v.length;i+=10) if (v[i+9]===15) {
    surfaces.add(Math.round(100*(base+v[i+1])))
    assert.ok(v[i+4]>.99)
    const [x,z]=siloam.local(v[i],v[i+2])
    const pad=p.pads.find(q=>inside(siloam.at(x,z),q.outline))
    assert.ok(pad && base+v[i+1]>pad.altitude+.37)
  }
  assert.deepEqual([...surfaces].sort(),[63025,63440])
  assert.ok(site('channel').footing(-10,0)>site('channel').footing(10,0))
  assert.ok(site('gihon').footing(-10,0)>site('gihon').footing(10,0))
  const bank=route('Down the western bank').points
  for (const edge of pairs(bank)) for (let i=0;i<v.length;i+=10) if (v[i+9]===15)
    assert.ok(distance(siloam.at(...siloam.local(v[i],v[i+2])),edge)>1.2)
})

test('streets and tracks clear exposed stone and rooms, including the upper outlet',()=>{
  for (const a of p.landmarks) {
    const origin=ll(a.lon,a.lat),v=meshes.get(a).vertices
    let radius=0
    for (let i=0;i<v.length;i+=10) radius=Math.max(radius,Math.hypot(v[i],v[i+2]))
    for (const q of ways) for (const edge of pairs(q.points)) {
      if (distance(origin,edge)>radius+q.width) continue
      for (let i=0;i<v.length;i+=10) if (v[i+1]>1.15) {
        const xy=[origin[0]+v[i],origin[1]+v[i+2]]
        assert.ok(distance(xy,edge)>q.width/2,a.id+' / '+q.name)
      }
    }
  }
})

test('native meshes have finite unit normals, consistent winding and bounded cost',()=>{
  let count=0
  for (const [a,{vertices:v,indices:idx}] of meshes) {
    assert.ok(v.length/10<85000 && v.every(Number.isFinite))
    const m=new MeshBuilder()
    m.material=9
    a.build(m)
    assert.equal(m.material,9)
    const n=m.vertexCount*10
    m.tri([1,2,3],[2,3,4],[3,4,7],0xffffff)
    assert.deepEqual([...m.build().vertices.slice(n,n+3)],[1,2,3])
    assert.ok(idx.length>=3000 && idx.length%3===0)
    count+=idx.length/3
    for (let k=0;k<idx.length;k+=3) {
      const a=10*idx[k],b=10*idx[k+1],c=10*idx[k+2]
      const ux=v[b]-v[a],uy=v[b+1]-v[a+1],uz=v[b+2]-v[a+2]
      const vx=v[c]-v[a],vy=v[c+1]-v[a+1],vz=v[c+2]-v[a+2]
      near(Math.hypot(v[a+3],v[a+4],v[a+5]),1)
      assert.ok((uy*vz-uz*vy)*v[a+3]+(uz*vx-ux*vz)*v[a+4]+(ux*vy-uy*vx)*v[a+5]>0)
    }
  }
  assert.ok(count<150000)
})
