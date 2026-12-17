import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshBuilder, VERTEX_STRIDE} from '../src/mesh.ts'
import {overlaps} from '../tools/claims.mjs'
import {decodeElevation} from '../src/jerusalem/elevation.ts'
import {makeTerrain,terrainGround} from '../src/jerusalem/terrain.ts'
import {mark,level} from '../src/jerusalem/registration.ts'
import {modern} from '../src/jerusalem/modern.ts'
import {archCut,gateDatum,gateFloor,northWalk,northPoint,northFrame} from '../src/jerusalem/wad.ts'
import {margin} from '../src/jerusalem/recess.ts'
import district from '../src/jerusalem/districts/damascus.ts'

const issue = JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0007.json',import.meta.url),'utf8'))
const [gate,haus,museum] = district.landmarks
const mesh = new MeshBuilder()
gate.build(mesh)
const {vertices,indices} = mesh.build()
const count = vertices.length/VERTEX_STRIDE
const close = (x,expected,tolerance=.001) =>
  assert.ok(Math.abs(x-expected)<tolerance,`${x} is outside ${expected} ± ${tolerance}`)

test('December claim and dated geographic control at Bab al-Amud', () => {
  assert.equal(district.id,issue.owner)
  assert.equal(district.issue,issue.id)
  assert.deepEqual([issue.from,issue.until],['2026-12-01','2027-01-01'])
  assert.equal(overlaps(issue,{...issue,from:'2026-11-30',until:'2026-12-01'}),false)
  assert.equal(overlaps(issue,{...issue,from:'2026-12-31',until:'2027-01-01'}),true)
  assert.equal(overlaps(issue,{...issue,from:'2027-01-01',until:'2027-01-02'}),false)
  const [[west,south,east,north]] = issue.bounds
  assert.deepEqual(district.landmarks.map(l=>l.id),['damascus-gate','paulus-haus','rockefeller-museum'])
  for (const site of district.landmarks) {
    assert.ok(west<=site.lon && site.lon<east && south<=site.lat && site.lat<north)
    assert.ok(site.clear>0 && site.range>site.clear && Number.isFinite(site.yaw))
    assert.ok(site.note.length>32 && site.note.length<=240)
  }
  close(gate.lon,35+13/60+49.47/3600,.000001)
  close(gate.lat,31+46/60+53.83/3600,.000001)
  assert.ok(Math.sin(gate.yaw)<0 && Math.cos(gate.yaw)<0)
  assert.ok(district.summary.length<=240)
  assert.equal(district.observations.length,3)
  for (const [i,pattern] of [/round arch/i,/dome/i,/museum pool/i].entries()) {
    assert.match(district.observations[i],pattern)
    assert.ok(district.observations[i].length<80)
  }
  assert.match(gate.note,/December 2026/)
})

test('the inset wall corners agree with the December 2026 map control', () => {
  const eastMetres = 111320*Math.cos(gate.lat*Math.PI/180)
  for (const [lon,lat] of [[35.2304321,31.7817243],[35.2302757,31.7816059]]) {
    const x = (lon-gate.lon)*eastMetres, z = (gate.lat-lat)*110900
    let nearest = Infinity
    for (let i=0; i<vertices.length; i+=VERTEX_STRIDE) {
      if (Math.abs(vertices[i+1]-16.8)>.001) continue
      nearest = Math.min(nearest,Math.hypot(vertices[i]-x,vertices[i+2]-z))
    }
    assert.ok(nearest<.45,`expected a terrace corner at the mapped return, found offset ${nearest} m`)
  }
})

// Undo the independently estimated bearing and the shift from the inventory
// pin to the exterior wall. Use the resulting triangles for section tests.
const angle = 41.5*Math.PI/180, c = Math.cos(angle), s = Math.sin(angle)
const points = Array.from({length:count},(_,i) => {
  const j = i*VERTEX_STRIDE, x = vertices[j], z = vertices[j+2]
  return [c*x-s*z+.5,vertices[j+1],s*x+c*z+7.2]
})

// Intersect a line parallel to axis with the triangle soup. The other two
// coordinates are given in ascending axis order. Ignore edge-on triangles.
function hits(axis,u,v) {
  return section(points,indices,axis,u,v)
}

function section(points,indices,axis,u,v) {
  const i = axis===0 ? 1 : 0, j = axis===2 ? 1 : 2, out = []
  for (let k=0; k<indices.length; k+=3) {
    const a = points[indices[k]], b = points[indices[k+1]], d = points[indices[k+2]]
    const bu = b[i]-a[i], bv = b[j]-a[j], du = d[i]-a[i], dv = d[j]-a[j]
    const det = bu*dv-bv*du
    if (Math.abs(det)<1e-8) continue
    const f = ((u-a[i])*dv-(v-a[j])*du)/det, g = (bu*(v-a[j])-bv*(u-a[i]))/det
    if (f>=0 && g>=0 && f+g<=1) out.push(a[axis]*(1-f-g)+b[axis]*f+d[axis]*g)
  }
  return out
}

test('measured façade, angled returns, inset opening and low eastern arch', () => {
  const wall = points.filter(p=>Math.abs(p[1]-16.8)<.001).map(p=>p[0])
  close(Math.max(...wall)-Math.min(...wall),41.85)
  // Limit the section to masonry. The steps rise in front of the lower arch.
  const front = (x,y) => Math.min(...hits(2,x,y).filter(z=>z> -6))
  close(front(-16.23,10.54),-6.15*Math.cos(Math.PI/9),.05)
  close(front(16.23,10.54),-6.27*Math.cos(Math.PI/9),.05)
  close(front(-6.81,9.67),0,.05)
  assert.ok(front(.08,8.68)>1 && front(.08,8.68)<1.4)
  assert.ok(front(2.67,8.68)<.1)
  assert.ok(front(7.26,1.19)>.65 && front(7.26,1.91)<.1)
  assert.ok(front(-7.26,1.19)<.1)
  close(Math.max(...points.map(p=>p[1])),19.5)
  const base = Math.min(...points.map(p=>p[1]))
  close(base,2462*.3048-753.5-1.94)
  // The modern arch and the surviving eastern entrance are on
  // distinct walking surfaces, with a continuous head over the latter.
  const lower=hits(1,7.25,.215).sort((a,b)=>a-b)
  const tread=Math.max(...lower.filter(n=>n<-.1))
  const soffit=Math.min(...lower.filter(n=>n>.1))
  close(tread,-3.3,.025)
  close(soffit-tread,4.85,.03)
  const cut=archCut()
  assert.ok(margin(cut,...northPoint(7.25,-6))>3.5)
  assert.ok(margin(cut,...northPoint(2.5,-6))<0)
  for(let i=0;i<20;i++){
    const top=Math.max(...hits(1,9.82,-14.32+i*.36))
    close(top,.28-3.58*(i+1)/20,.003)
  }
})

test('a pedestrian can take the two turns, with shade directly ahead', () => {
  const clear = (crossings,a,b) => assert.ok(!crossings.some(x=>x>a && x<b))
  for (const y of [.52,1.92,2.28]) {
    for (const offset of [-.68,.07,.68]) {
      const entering = hits(2,offset,y)
      clear(entering,-18,8.09)
      assert.ok(entering.some(z=>z>9.58 && z<9.71))
      clear(hits(0,y,6+offset),-.64,9.24)
      clear(hits(2,8.5+offset,y),5.19,20.01)
    }
  }
})

test('the three flights descend to the level of the bridge', () => {
  const floor = z => Math.max(...hits(1,.11,z))
  close(floor(-9.25),.28)
  close(floor(-16.1),.28)
  close(floor(-31),.88)
  close(floor(-35),1.48)
  close(floor(-39.17),2.08)
  for (let n=0; n<4; n++) close(floor(-28.33-n*.48),.28+.15*(n+1))
})

function inSiteFrame(landmark,degree) {
  const m = new MeshBuilder()
  landmark.build(m)
  const {vertices:v,indices:i} = m.build()
  const angle = degree*Math.PI/180, cs = Math.cos(angle), sn = Math.sin(angle)
  const points=Array.from({length:m.vertexCount},(_,j) => {
    const k=j*VERTEX_STRIDE
    return [v[k]*cs-v[k+2]*sn,v[k+1],v[k]*sn+v[k+2]*cs]
  })
  return {points,vertices:v,indices:i,scan:(axis,u,w)=>section(points,i,axis,u,w)}
}

const guest = inSiteFrame(haus,22), rockefeller = inSiteFrame(museum,-13.5)
test('the guesthouse faces the Old City with a recessed middle and a projecting octagon', () => {
  close(haus.lon,35.2303448,.000001)
  close(haus.lat,31.782706,.000001)
  assert.ok(Math.abs(haus.yaw-22*Math.PI/180)<.35)
  const front = (x,y) => Math.max(...guest.scan(2,x,y))
  close(front(-18.1,6.76),12.48,.15)
  close(front(-6,6.76),8.3,.05)
  close(front(16.1,6.76),14.79,.05)
  close(front(10.1,6.76),14.79-(15.63-10.1-9.04*Math.tan(Math.PI/8)),.05)
  // The terrace pavilion has an open centre and stone corner piers.
  assert.ok(front(-22.25,14.8)<8.6)
  assert.ok(front(-20.31,14.8)>12.3)
  assert.ok(front(-22.25,17.25)>12.3)
  close(Math.max(...guest.scan(1,-22.24,9.92)),18.8,.04)
  close(Math.max(...guest.points.map(p=>p[1])),19.45)
  // Stay short of the mapped adjoining wall, which begins at x=26.7.
  assert.ok(guest.points.every(([x,,z])=>z<-.2 || x<26.7))
})

test('the museum retains four courts, sunken pool and open cloisters', () => {
  close(museum.lon,35.2358588,.000001)
  close(museum.lat,31.7843736,.000001)
  assert.ok(Math.abs(museum.yaw-76.5*Math.PI/180)<.35)
  const {scan}=rockefeller
  for (const [x,z] of [[-12,-33],[14,-30],[14.2,42.2]]) assert.deepEqual(scan(1,x,z),[])
  for (const s of [-1,1]) {
    const level = offset => Math.max(...scan(1,-6.1,4.7+s*offset))
    close(level(.62),.26)
    close(level(2.95),.44)
    close(level(8.02),1.14)
    const side = (x,y) => Math.min(...scan(2,x,y).map(z=>(z-4.7)*s).filter(d=>d>7))
    for (let i=0; i<6; i++) {
      const x=-23.1+(i+.5)*5.15
      close(side(x,3.82),13.6,.15)
      close(side(x,6.43),10,.02)
      close(side(x-2.32,3.82),10,.02)
    }
  }
  const {vertices:v}=rockefeller
  let water=0
  for (let j=0; j<v.length; j+=VERTEX_STRIDE) if (v[j+9]===15) {
    close(v[j+1],.26)
    close(v[j+4],1)
    water++
  }
  assert.equal(water,4)
})

test('the museum portal, high tower and fountain are on the long axis', () => {
  const {scan,points}=rockefeller
  close(Math.max(...points.map(p=>p[1])),26.18)
  close(Math.max(...scan(1,18.72,4.77)),26.18)
  const atAxis = scan(0,3.27,4.81)
  close(Math.max(...atAxis),31.85,.16)
  close(Math.max(...atAxis.filter(x=>x< -19)),-25.12,.08)
  close(Math.min(...atAxis.filter(x=>x>4)),9.75,.14)
  for (let i=0; i<5; i++) {
    const heights=scan(1,34.36+.32*i,4.83)
    close(Math.max(...heights),.74-.15*i)
  }
  const roof=points.filter(p=>Math.abs(p[1]-26.18)<.001)
  const vertices=new Set(roof.map(([x,,z])=>[x.toFixed(2),z.toFixed(2)].join(',')))
  assert.equal(vertices.size,9) // eight corners and cap centre
  close(Math.max(...roof.map(p=>p[0]))-Math.min(...roof.map(p=>p[0])),11.64)
})

for (const [site,data] of [[gate,{vertices,indices}],[haus,guest],[museum,rockefeller]]) {
  test(site.id+' has finite flat normals, consistent winding and valid indices within budget', () => {
    const {vertices,indices}=data
    const count=vertices.length/VERTEX_STRIDE
    assert.ok(count>4000 && count<45000)
    assert.ok(vertices.every(Number.isFinite))
    assert.ok(indices.every(i=>i<count))
    for (let i=0; i<vertices.length; i+=VERTEX_STRIDE) {
      close(Math.hypot(vertices[i+3],vertices[i+4],vertices[i+5]),1)
      for (let j=6; j<=8; j++) assert.ok(vertices[i+j]>=0 && vertices[i+j]<=1)
    }
    for (let k=0; k<indices.length; k+=3) {
      const a=indices[k]*VERTEX_STRIDE, b=indices[k+1]*VERTEX_STRIDE, d=indices[k+2]*VERTEX_STRIDE
      const x=vertices[b]-vertices[a], y=vertices[b+1]-vertices[a+1], z=vertices[b+2]-vertices[a+2]
      const u=vertices[d]-vertices[a], v=vertices[d+1]-vertices[a+1], w=vertices[d+2]-vertices[a+2]
      const i=y*w-z*v, j=z*u-x*w, l=x*v-y*u
      const area=Math.hypot(i,j,l)
      assert.ok(area>1e-7)
      close((i*vertices[a+3]+j*vertices[a+4]+l*vertices[a+5])/area,1,.002)
    }
  })

  test(site.id+' preserves caller material, transform and deterministic geometry', () => {
    const {vertices,indices}=data
    const next = new MeshBuilder()
    next.material = 4
    site.build(next)
    assert.equal(next.material,4)
    assert.deepEqual(next.build(),{vertices,indices})
    next.box(0,0,0,2,2,2,0xffffff)
    assert.deepEqual([...next.build().vertices.slice(vertices.length,vertices.length+3)],[-1,-1,1])
  })
}

const terrain=()=>{
  const raw=decodeElevation(readFileSync('public/survey/jerusalem/dem.bin').buffer)
  const anchors=mark(modern,raw)
  const ground=terrainGround(makeTerrain(level(anchors,raw),1600))
  return {anchors,ground}
}
test('Both turns have a continuous walk below a vault that clears the triangulated ground',()=>{
  const {anchors,ground}=terrain()
  const site=anchors.find(a=>a.id==='damascus-gate')
  close(site.y,gateDatum)
  let minimum=Infinity
  function sectionAt(u,v){
    const [x,z]=northPoint(u,v),local=northFrame(x,z)
    close(local.u,u)
    close(local.v,v)
    const h=gateFloor(u,v)
    const terrainHeight=ground(x,z)
    assert.ok(terrainHeight<h+site.y-.01,'ground comes through '+u+', '+v)
    close(northWalk(x,z,terrainHeight),site.y+h,.001)
    const elevations=hits(1,u,v)
    const floor=Math.max(...elevations.filter(y=>y<h+.07))
    close(floor,h,.01)
    const soffit=Math.min(...elevations.filter(y=>y>h+.07))
    assert.ok(Number.isFinite(soffit)&&soffit-h>2.65,'vault at '+u+', '+v+' has '+(soffit-h)+' m clearance')
    minimum=Math.min(soffit-h,minimum)
  }
  for(const off of [-1.02,.06,1.02]){
    for(let v=.21;v<6;v+=.24)sectionAt(off,v)
    for(let u=.12;u<8.54;u+=.23)sectionAt(u,5.97+off)
    for(let v=5.95;v<16.99;v+=.24)sectionAt(8.5+off,v)
  }
  assert.ok(minimum<5.95)
})
test('The al-Wad street profile reaches the fork and the low end of the Cotton Market',()=>{
  const {anchors,ground}=terrain()
  const controls=[[-17,-457,744.35],[39,-396,740.36],[50.5,-382,739.75],
    [63,-367,738.84],[93,-332,737.01],[120,-300,735.48],[134,-286,735.18],
    [180,-227,733.9],[197,-156,733],[203.5,-115,732.6],[207.5,-89,732.6]]
  let low=Infinity
  for(const [i,[x,z,metres]]of controls.entries()){
    close(750+ground(x,z),metres,.15)
    if(!i)continue
    const [u,v]=controls[i-1]
    const steps=Math.ceil(Math.hypot(x-u,z-v)*4)
    for(let j=0;j<=steps;j++){
      const t=j/steps
      const height=ground(u+t*(x-u),v+t*(z-v))
      assert.ok(height<=low+.03,'local rise exceeds 3 cm near '+x+', '+z)
      low=Math.min(low,height)
    }
  }
  const fountain=anchors.find(a=>a.id==='sabil-bab-al-nazir')
  close(750+ground(fountain.x,fountain.z),734.3,.2)
  close(750+ground(215,-34),734,.25)
  close(750+ground(-24,-417),743.71,.18)
  close(750+ground(-16,-310),748.89,.18)
})
