import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MeshBuilder, VERTEX_STRIDE } from '../src/mesh.ts'
import { ll } from '../src/jerusalem/period.ts'
import period from '../src/jerusalem/periods/temple.ts'
import { bearing, deck, frame, mount, plateau, rock, southPool, southwest, stoaAt, west } from '../src/jerusalem/periods/temple/controls.ts'
import { grade, valley } from '../src/jerusalem/periods/temple/valley.ts'

const issue = JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0011.json',import.meta.url),'utf8'))
const [[w,s,e,n]] = issue.bounds
const [left,bottom] = ll(w,s)
const [right,top] = ll(e,n)
const near = (a,b,tolerance=.01) => assert.ok(Math.abs(a-b)<tolerance, a+' differs from '+b)
const distance = ([x,z],[u,v]) => Math.hypot(x-u,z-v)
const inside = ([x,z],p) => p.reduce((hit,[a,b],i) => {
  const [c,d] = p[(i+1)%p.length]
  return (b>z)!==(d>z) && x<a+(z-b)*(c-a)/(d-b) ? !hit : hit
},false)
const edges = p => p.map((a,i)=>[a,p[(i+1)%p.length]])
const area = p => edges(p).reduce((s,[[x,z],[u,v]])=>s+x*v-u*z,0)/2
const cross = ([a,b],[c,d],[x,z]) => (c-a)*(z-b)-(d-b)*(x-a)
const intersect = ([a,b],[c,d]) =>
  cross(a,b,c)*cross(a,b,d)<0 && cross(c,d,a)*cross(c,d,b)<0
const local = spot => ll(spot.lon,spot.lat)
const site = id => period.landmarks.find(l=>l.id==='temple-'+id)
const route = name => period.routes.find(r=>r.name===name)
const allPoints = [
  ...period.zones.map(z=>z.points), ...period.routes.map(r=>r.points),
  ...period.pads.map(p=>p.outline), ...period.buildings.map(b=>b.points),
  period.landmarks.map(local)
]

test('Temple period belongs to the accepted year and geographic box',()=>{
  assert.equal(period.issue,issue.id)
  assert.equal(period.id,issue.owner)
  assert.equal(period.year,30)
  assert.deepEqual([issue.from,issue.until],['0030-01-01','0031-01-01'])
  assert.equal(period.style,'herodian')
  assert.equal(period.changes.length,3)
  assert.ok(period.name.length<=30)
  for (const points of allPoints) for (const [x,z] of points)
    assert.ok(x>=left && x<right && z<=bottom && z>top, 'outside the claim '+[x,z])
  assert.equal(period.landmarks.length,12)
  assert.equal(new Set(period.landmarks.map(l=>l.id)).size,period.landmarks.length)
  assert.equal(new Set(period.routes.map(r=>r.name)).size,period.routes.length)
  for (const l of period.landmarks) {
    assert.ok(l.name.length && l.note.length>45 && l.note.length<240)
    assert.ok(l.clear>0 && l.range>l.clear && Number.isFinite(l.yaw))
  }
})

test('Simple nonzero polygons and no overlapping developed wards',()=>{
  const developed = period.zones.filter(z=>['dense','residential','suburb','village','ruin'].includes(z.use))
  assert.ok(developed.length>=20)
  const lots = [...period.zones,...period.pads.map(p=>({points:p.outline,name:'pad'})),...period.buildings]
  for (const {name,points} of lots) {
    assert.ok(points.length>=3 && Math.abs(area(points))>10,name)
    const segs = edges(points)
    for (const seg of segs) {
      assert.ok(distance(...seg)>.1,name)
      assert.ok(!segs.some(other=>intersect(seg,other)),name)
    }
  }
  for (const [i,a] of developed.entries()) {
    assert.ok(a.density>0 && a.density<=1 && a.floors>0)
    for (const b of developed.slice(i+1)) {
      const crossed = edges(a.points).some(seg=>edges(b.points).some(other=>intersect(seg,other)))
      assert.ok(!crossed && !a.points.some(p=>inside(p,b.points)) && !b.points.some(p=>inside(p,a.points)),
        a.name+' overlaps '+b.name)
    }
  }
  for (const l of period.landmarks)
    assert.ok(period.zones.some(z=>z.use==='open' && inside(local(l),z.points)),l.name)
})

test('Retaining wall lengths, court, plateau and palace controls agree',()=>{
  const outline = plateau.map(p=>mount(...p))
  const sides = edges(outline).map(seg=>distance(...seg))
  for (const [i,m] of [315,470,280,485].entries()) near(sides[i],m,.8)
  near(area(outline)/10000,14.2,.1)
  const mountPad = period.pads.find(p=>p.altitude===738)
  const [x,z] = local(site('stoa'))
  near(distance([x,z],mount(...stoaAt)),0)
  for (const p of [local(rock),[x,z]]) {
    assert.ok(inside(p,mountPad.outline))
    assert.equal(period.pads.filter(k=>inside(p,k.outline)).length,1)
  }
  near(distance(west(0,-152),west(0,152)),304)
  assert.ok(inside(local(site('palace')),period.pads.find(p=>p.altitude===775).outline))
  assert.ok(!inside(local(site('quarry')),outline))
})

test('Northern limit, aqueduct fragments and stepped route represent the early horizon',()=>{
  assert.ok(!period.routes.some(r=>/third wall|cardo|decumanus/i.test(r.name)))
  assert.equal(period.routes.filter(r=>r.kind==='aqueduct').length,2)
  assert.ok(period.routes.some(r=>r.name.startsWith('Second Wall')))
  assert.ok(period.routes.some(r=>r.name.startsWith('First Wall')))
  for (const route of period.routes) {
    assert.ok(route.points.length>=2 && route.width>0)
    if (route.kind==='wall') assert.ok(route.height>0)
    for (let i=1; i<route.points.length; i++) assert.ok(distance(route.points[i-1],route.points[i])>.1)
  }
  const rise = frame(valley,grade)
  const north = route('Tyropoeon ascent · northern end')
  const south = route('Tyropoeon ascent · southern end')
  near(distance(north.points.at(-1),rise(0,-40)),0)
  near(distance(south.points[0],rise(0,40)),0)
  assert.equal(south.kind,'path')
  near(south.width,7.5,.2)
  assert.ok(distance(south.points.at(-1),local(site('siloam')))<56)
  assert.ok(local(site('siloam'))[1]>local(site('palace'))[1]+490)
  assert.ok(local(site('bethesda'))[1]<Math.min(...plateau.map(p=>mount(...p)[1])))
})

test('Siloam landing matches the published datum and the two routes meet their own steps',()=>{
  const pool = site('siloam')
  const pad = period.pads.find(p=>inside(local(pool),p.outline))
  near(pad.altitude,628.56)
  const m = new MeshBuilder()
  pool.build(m)
  const {vertices:v} = m.build()
  const [x,z] = local(pool)
  const tops=[]
  for (let i=0; i<v.length; i+=VERTEX_STRIDE) {
    if (v[i+4]>.999) tops.push([x+v[i],z+v[i+2],v[i+1]+pad.altitude])
  }
  // The broad plastered tread begins 14.49 m into the bank, at z = 7.065.
  for (const sign of [-1,1]) {
    const corner = southPool(sign*27.265,7.065)
    assert.ok(tops.some(t=>distance(t,corner)<.01 && Math.abs(t[2]-630.25)<.01))
  }
  for (const [name,u] of [['Ridge of the Lower City',5.41],['Tyropoeon ascent · southern end',-22.38]]) {
    const r = route(name)
    near(distance(r.points.at(-1),southPool(u,-47.2)),0)
    assert.ok(r.width<9.77)
    for (const sign of [-1,1]) {
      const corner = southPool(u+sign*9.77/2,-47)
      assert.ok(tops.some(t=>distance(t,corner)<.01 && Math.abs(t[2]-636.54)<.01))
    }
  }
})

test('Gihon lies on the open bank below the built ridge and separate from the city wall',()=>{
  const spring = site('gihon')
  assert.equal(spring.lon,35.236572)
  assert.equal(spring.lat,31.773246)
  const [x,z] = local(spring)
  const ledges = period.zones.find(q=>q.name.startsWith('Gihon'))
  assert.equal(ledges.use,'open')
  for (const u of [-35,-20,0,12]) for (const v of [-20,0,20]) {
    const p = [x+u,z+v]
    assert.ok(inside(p,ledges.points))
    assert.ok(!period.zones.some(q=>q.density && inside(p,q.points)))
  }
  const wall = route('First Wall · along the eastern spur')
  const i = wall.points.findIndex(p=>p[1]<z)
  const [a,b] = wall.points[i-1], [c,d] = wall.points[i]
  const ridge = a+(c-a)*(z-b)/(d-b)
  assert.ok(ridge<x-45 && ridge>route('Ridge of the Lower City').points[4][0])
  near(spring.footing(0,0),0)
  assert.ok(spring.footing(-10,0)>3 && spring.footing(10,0)<-1)
})

function gradeAt(l,at) {
  const [x,z] = local(l)
  assert.equal(l.footing(0,0),0)
  return (u,v) => {
    const [a,b] = at(u,v)
    return l.footing(a-x,b-z)
  }
}

test('Mount Zion places the lower sill within the Protestant Cemetery excavation and keeps both southern controls',()=>{
  const street=site('zion')
  const [x,z]=local(street)
  const east=221972+x,north=631591-z
  assert.ok(east>=221724 && east<=221820 && north>=630809 && north<=630843)
  const turn=route('First Wall · above Hinnom').points
  const west=route('First Wall · west of the upper city').points
  near(distance(west.at(-1),southwest(-19,0)),0)
  near(distance(turn[0],southwest(19,0)),0)
  assert.ok(turn.some(([x,z])=>x>=-224 && x<=-138 && z>=827 && z<=849))
  assert.ok(turn.some(p=>distance(p,[-181,838])<5))
  const limits=period.routes.filter(q=>q.kind==='wall')
  const circuit=northern=>[
    ...route('First Wall · transverse valley').points,
    ...northern.flatMap(name=>route(name).points),...plateau.slice(0,2).map(p=>mount(...p)),
    ...[...west,...turn,...route('First Wall · along the eastern spur').points].reverse()
  ]
  const first=['First Wall · towards the bridge','First Wall · upper terraces']
  const second=['Second Wall · proposed western turn','Second Wall · proposed eastern turn']
  near(area(circuit(first))/10000,75,.3)
  near(area(circuit(second))/10000,87.2,.3)
  for (const edge of limits.flatMap(q=>edges(q.points).slice(0,-1))) {
    for (const q of period.routes.filter(q=>q.kind!=='wall'))
      assert.ok(!edges(q.points).slice(0,-1).some(seg=>intersect(seg,edge)),q.name)
  }
})

test('Pavement runs northeast across a 6.7 m street and a narrower sill on a continuous grade',()=>{
  const street=site('zion')
  const up=route('Mount Zion street · towards the ridge')
  const out=route('South through the hills')
  const foot=gradeAt(street,southwest)
  near(up.width,6.7)
  near(distance(up.points[0],southwest(0,-34.04)),0)
  near(distance(out.points[0],southwest(0,8.06)),0)
  const [x,z]=local(street)
  assert.ok(up.points[0][0]>x && up.points[0][1]<z)
  for (const x of [-3.35,0,3.35]) {
    near(foot(x,0),0)
    near(foot(x,-34),34*.221)
    near(foot(x,8),-8*.221)
  }
  const m=new MeshBuilder()
  street.build(m)
  const v=m.build().vertices
  const kerbs=[]
  for (let i=0;i<v.length;i+=VERTEX_STRIDE)
    if (v[i+4]>.94) kerbs.push([x+v[i],z+v[i+2],v[i+1]])
  for (const sign of [-1,1]) {
    const corner=southwest(sign*3.35,-34)
    assert.ok(kerbs.some(t=>distance(t,corner)<.05 && Math.abs(t[2]-foot(0,-34))<.2))
    assert.ok(kerbs.some(t=>distance(t,southwest(sign*1.335,2.4))<.03))
  }
})

test('The valley grade follows both kerbs and levels off beyond the paving',()=>{
  const ground = gradeAt(site('ascent'),frame(valley,grade))
  for (const x of [-4.7,0,4.7]) {
    near(ground(x,-100),ground(x,-40))
    near(ground(x,100),ground(x,40))
    near(ground(x,35),ground(x,40))
    for (let i=0; i<16; i++) {
      const top = 5.1-.57*i-.026*Math.max(i-10,0)**2-.17
      const z = -40+5*i
      assert.ok(ground(x,z)<top && ground(x,z+5)>top-1.3)
      near(ground(x,z),ground(0,z))
    }
  }
})

test('The court remains level above a lower southern approach',()=>{
  const ground = gradeAt(site('stoa'),mount)
  for (const x of [-49,-18,13,37.5,51,64.5]) {
    near(ground(x,0),0)
    near(ground(x,256),0)
    const foot = ground(x,271.1)
    assert.ok(foot<deck-17.43 && foot>deck-12-10)
    near(ground(x,301),foot)
  }
})

test('All landmark meshes are finite, rigid, indexed and within the shared budget',()=>{
  let total = 0
  for (const l of period.landmarks) {
    const m = new MeshBuilder()
    m.material = 5
    m.push(4,2,-8,.4)
    l.build(m)
    assert.equal(m.material,5)
    m.pop()
    assert.throws(()=>m.pop(),RangeError)
    const {vertices:v,indices:t} = m.build()
    const size = v.length/VERTEX_STRIDE
    total+=size
    assert.ok(size>2200,l.name)
    assert.equal(t.length%3,0)
    assert.ok(v.every(Number.isFinite) && t.every(i=>i<size))
    let lo = Infinity, hi = -Infinity, stone = 0
    for (let i=0; i<v.length; i+=VERTEX_STRIDE) {
      lo=Math.min(lo,v[i+1]-2)
      hi=Math.max(hi,v[i+1]-2)
      if (v[i+9]===14) stone++
      near(Math.hypot(v[i+3],v[i+4],v[i+5]),1,1e-5)
    }
    assert.ok(stone>0 && lo<0 && hi>3 && hi<65,l.name)
    for (let i=0; i<t.length; i+=3) {
      const a=t[i]*VERTEX_STRIDE, b=t[i+1]*VERTEX_STRIDE, c=t[i+2]*VERTEX_STRIDE
      const ux=v[b]-v[a], uy=v[b+1]-v[a+1], uz=v[b+2]-v[a+2]
      const vx=v[c]-v[a], vy=v[c+1]-v[a+1], vz=v[c+2]-v[a+2]
      const winding=(uy*vz-uz*vy)*v[a+3]+(uz*vx-ux*vz)*v[a+4]+(ux*vy-uy*vx)*v[a+5]
      assert.ok(winding>1e-7,l.name)
    }
  }
  assert.ok(total<300000,'vertex budget exceeded')
})

test('The outer slab and sanctuary meet at a common level after anchor translation',()=>{
  const m = new MeshBuilder()
  const [x,z]=local(site('stoa'))
  m.push(x,0,z)
  site('stoa').build(m)
  m.pop()
  const v=m.build().vertices
  const corners=plateau.map(p=>mount(...p))
  const found=new Set()
  for (let i=0;i<v.length;i+=VERTEX_STRIDE) {
    if (Math.abs(v[i+1]-deck)>.001 || v[i+4]<.999) continue
    for (const [k,p] of corners.entries())
      if (distance(p,[v[i],v[i+2]])<.001) found.add(k)
  }
  assert.equal(found.size,4)
  const model=new MeshBuilder()
  site('sanctuary').build(model)
  const a=model.build().vertices
  let high=-Infinity, east=-Infinity
  for (let i=0;i<a.length;i+=VERTEX_STRIDE) {
    high=Math.max(high,a[i+1])
    if (a[i+1]>45) east=Math.max(east,a[i]*Math.cos(bearing)-a[i+2]*Math.sin(bearing))
  }
  near(high,60.1,.25)
  assert.ok(east>32 && east<36)
})
