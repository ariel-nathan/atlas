import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MeshBuilder, VERTEX_STRIDE as stride } from '../src/mesh.ts'
import { ll } from '../src/jerusalem/period.ts'
import period from '../src/jerusalem/periods/eighteenth.ts'

const issue = JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0030.json', import.meta.url)))
const [west,south,east,north] = issue.bounds[0]
const [left,top] = ll(west,north), [right,bottom] = ll(east,south)
const inScope = ([x,z]) => x >= left && x < right && z > top && z <= bottom
const sites = new Map(period.landmarks.map(l => [l.id,l]))
const site = id => sites.get('eighteenth-'+id)
const center = ({lon,lat}) => ll(lon,lat)
const distance = ([x,z],[u,v]) => Math.hypot(x-u,z-v)
const segments = pts => pts.slice(1).map((pt,i) => [pts[i],pt])
const loop = pts => segments([...pts,pts[0]])
const area = pts => loop(pts).reduce((a,[[x,z],[u,v]]) => a+(x*v-u*z)/2,0)
const turn = ([x,z],[u,v],[s,t]) => (u-x)*(t-z)-(v-z)*(s-x)
const crosses = ([a,b],[c,d]) =>
  turn(a,b,c)*turn(a,b,d) < -1e-8 && turn(c,d,a)*turn(c,d,b) < -1e-8

function inside(points, p) {
  let hit = false
  for (const [a,b] of loop(points)) {
    if (Math.abs(turn(a,b,p)) < 1e-7 &&
        distance(a,p)+distance(b,p)-distance(a,b) < 1e-7) return false
    if ((a[1] > p[1]) !== (b[1] > p[1]) &&
        p[0] < a[0]+(p[1]-a[1])*(b[0]-a[0])/(b[1]-a[1])) hit = !hit
  }
  return hit
}

function build(l) {
  const m = new MeshBuilder()
  m.material = 7
  l.build(m)
  assert.equal(m.material,7,l.id)
  assert.throws(() => m.pop(), RangeError, l.id)
  return m.build()
}

test('1800 belongs to the assigned place, year and owner', () => {
  assert.equal(period.issue,issue.id)
  assert.equal(period.id,issue.owner)
  assert.equal(period.style,'ottoman')
  assert.equal(period.year,1800)
  assert.equal(issue.from,'1800-01-01')
  assert.equal(issue.until,'1801-01-01')
  assert.equal(period.changes.length,3)
  assert.equal(sites.size,period.landmarks.length)
  assert.ok(sites.size >= 35)
  assert.ok([...sites.keys()].every(id => id.startsWith('eighteenth-')))
  for (const l of sites.values()) {
    assert.ok(inScope(center(l)) && l.clear > 0 && l.range > l.clear,l.id)
    assert.ok(l.name && l.note && Number.isFinite(l.yaw),l.id)
  }
  assert.ok(distance(center(site('rock')),ll(35.23532,31.778)) < 8)
  assert.ok(distance(center(site('james')),ll(35.229058,31.774616)) < 15)
  assert.ok(distance(center(site('jaffa')),ll(35.2276,31.7766)) < 8)
})

test('streets stay in bounds and developed areas have disjoint interiors', () => {
  const built = []
  for (const zone of period.zones) {
    const p = zone.points, edges = loop(p)
    assert.ok(p.length >= 3 && p.every(inScope) && area(p) > 0,zone.name)
    assert.ok(edges.every(e => distance(...e) > .1 && !edges.some(f => crosses(e,f))),zone.name)
    if (['dense','residential','village','suburb'].includes(zone.use)) {
      assert.ok(zone.density > 0 && zone.density <= 1 && zone.floors > 0)
      for (const q of built) {
        const context = zone.name+' / '+q.name
        const other = loop(q.points)
        assert.ok(!edges.some(e => other.some(f => crosses(e,f))),context)
        assert.ok(!p.some(t => inside(q.points,t)) && !q.points.some(t => inside(p,t)),context)
      }
      built.push(zone)
    }
  }
  for (const {name,points,width,kind} of period.routes) {
    assert.ok(points.length >= 2 && points.every(inScope) && width > 0,name)
    assert.ok(segments(points).every(e => distance(...e) > .1),name)
    assert.notEqual(kind,'rail')
  }
  assert.ok(built.some(z => z.name.includes('Maghariba')))
  assert.ok(built.filter(z => z.use === 'village').length >= 10)
  assert.ok(period.zones.some(z => z.use === 'water' && z.name.includes('Siloam')))
})

test('six wall intervals meet the entrances and leave Mount Zion outside', () => {
  const spans = period.routes.filter(r => r.kind === 'wall')
  const gates = ['jaffa','damascus','sahira','asbat','maghariba','zion'].map(site)
  assert.equal(spans.length,gates.length)
  for (const [i,{points}] of spans.entries()) {
    const a = gates[i], b = gates[(i+1)%gates.length]
    assert.ok(distance(points[0],center(a)) < a.clear,a.id)
    assert.ok(distance(points.at(-1),center(b)) < b.clear,b.id)
  }
  const outline = spans.flatMap(r => r.points)
  assert.ok(area(outline) > 800000 && area(outline) < 920000)
  const length = loop(outline).reduce((d,e) => d+distance(...e),0)
  assert.ok(length > 3800 && length < 4350)
  assert.ok(!loop(outline).some(e => loop(outline).some(f => crosses(e,f))))
  for (const id of ['rock','qibli','james','sepulchre','synagogue','salahiyya','hurva','sephardi','shurbaji','saviour','imaret','mawlawi','khalidi','budayri']) {
    assert.ok(inside(outline,center(site(id))),id)
  }
  for (const id of ['nabi-daud','bridge','pool-fountain','kidron','mary','ascent','orchard','cross','samwil','elias']) {
    assert.ok(!inside(outline,center(site(id))),id)
  }
  const pad = period.pads.find(p => p.altitude === 739)
  assert.equal(pad.altitude,739)
  for (const id of ['rock','cotton','qaytbay','qibli','budayri']) assert.ok(inside(pad.outline,center(site(id))),id)
})

test('the aqueduct meets both sides of the bridge and branches to the fountain', () => {
  const lines = period.routes.filter(r => r.kind === 'aqueduct')
  const endpoints = lines.flatMap(r => [r.points[0],r.points.at(-1)])
  const [x,z] = center(site('bridge'))
  for (const side of [-1,1]) {
    const end = [x+side*28.6,z-side*10.5]
    assert.ok(endpoints.some(p => distance(p,end) < 2))
  }
  assert.ok(endpoints.some(p => distance(p,center(site('pool-fountain'))) < .1))
})

// In the project frame, x increases eastward and z increases southward.
// Mamilla falls west of Wilson. Its control is Survey of Palestine sheet 2.
// The other three are independent readings on the 1945 Old City sheet.
test('the four reservoirs agree with the surveys and preserve the banks at Mamilla', () => {
  const controls = [
    ['Mamilla basin',-980,-111],
    ['Hezekiah’s Pool',-190,-23],
    ['Sultan’s Pool',-446,531],
    ['Pool of Siloam',344,681]
  ]
  for (const [name,x,z] of controls) {
    const water = period.zones.find(q => q.use === 'water' && q.name === name)
    const mid = a => (Math.max(...a)+Math.min(...a))*.5
    const position = [mid(water.points.map(p => p[0])),mid(water.points.map(p => p[1]))]
    assert.ok(distance(position,[x,z]) < 9,name)
  }
  const pool = period.zones.find(q => q.name === 'Mamilla basin').points
  const [a,b,c] = pool
  assert.ok(Math.abs(distance(a,b)-89) < 2)
  assert.ok(Math.abs(distance(b,c)-59) < 2)
  assert.ok(b[1]-a[1] > 3 && b[1]-a[1] < 10)
  const cemetery = period.zones.filter(q => q.use === 'cemetery' && q.name.includes('Mamilla'))
  // Burial area on every side of the basin, including the ground to the north.
  for (const p of [[-1020,-230],[-1100,-108],[-844,-115],[-1002,-54]]) {
    assert.ok(cemetery.some(q => inside(q.points,p)))
  }
  for (const q of cemetery) {
    assert.ok(!pool.some(p => inside(q.points,p)))
    assert.ok(!q.points.some(p => inside(pool,p)))
    assert.ok(!loop(q.points).some(e => loop(pool).some(f => crosses(e,f))))
  }
})

function pointSegmentDistance(p,a,b) {
  const x = b[0]-a[0], z = b[1]-a[1]
  const t = Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z)))
  return distance(p,[a[0]+t*x,a[1]+t*z])
}

test('the full width of each approach clears the modeled water', () => {
  for (const pool of period.zones.filter(z => z.use === 'water')) {
    for (const r of period.routes) {
      const context = r.name+' / '+pool.name
      assert.ok(!r.points.some(p => inside(pool.points,p)),context)
      for (const [a,b] of segments(r.points)) {
        for (const [c,d] of loop(pool.points)) {
          assert.ok(!crosses([a,b],[c,d]),context)
          const gap = Math.min(
            pointSegmentDistance(a,c,d),pointSegmentDistance(b,c,d),
            pointSegmentDistance(c,a,b),pointSegmentDistance(d,a,b)
          )
          assert.ok(gap > r.width/2,context)
        }
      }
    }
  }
})

test('landmarks are deterministic, within budget and have valid indexed faces', () => {
  let total = 0
  for (const l of sites.values()) {
    const mesh = build(l)
    const { vertices:v, indices:f } = mesh
    total += v.length/stride
    assert.deepEqual(mesh,build(l),l.id)
    assert.ok(f.length > 0 && f.length%3 === 0 && v.length%stride === 0,l.id)
    const [x,z] = center(l)
    let min = Infinity, max = -Infinity
    for (let i = 0; i < v.length; i += stride) {
      assert.ok(inScope([v[i]+x,v[i+2]+z]),l.id)
      const n = Math.hypot(v[i+3],v[i+4],v[i+5])
      assert.ok(Math.abs(n-1) < 1e-5,l.id)
      for (let j = 6; j < 9; j++) assert.ok(v[i+j] >= 0 && v[i+j] <= 1,l.id)
      assert.ok(v[i+9] === 0 || v[i+9] === 14,l.id)
      min = Math.min(min,v[i+1])
      max = Math.max(max,v[i+1])
    }
    assert.ok(min < 0 && min > -15 && max > 3 && max < 50,l.id)
    for (let i = 0; i < f.length; i += 3) {
      const a = f[i]*stride, b = f[i+1]*stride, c = f[i+2]*stride
      assert.ok(a < v.length && b < v.length && c < v.length,l.id)
      const x = v[b]-v[a], y = v[b+1]-v[a+1], z = v[b+2]-v[a+2]
      const u = v[c]-v[a], w = v[c+1]-v[a+1], t = v[c+2]-v[a+2]
      const dot = (y*t-z*w)*v[a+3]+(z*u-x*t)*v[a+4]+(x*w-y*u)*v[a+5]
      assert.ok(dot > 1e-8,l.id)
    }
  }
  // The measured northern gate now includes both façades and the vaulted turns.
  assert.ok(total < 390000,'vertices '+total)
})

test('the two principal roofs preserve the period profiles', () => {
  const rock = build(site('rock')).vertices
  let metal = 0
  for (let i = 0; i < rock.length; i += stride) {
    if (rock[i+1] < 26 || rock[i+1] > 36) continue
    assert.equal(rock[i+9],0)
    assert.ok(rock[i+6] < rock[i+8],'grey lead with a cool cast')
    metal++
  }
  assert.ok(metal > 500)
  const church = build(site('sepulchre')).vertices
  let high = 0, rim = 0
  for (let i = 0; i < church.length; i += stride) {
    const x = church[i]*Math.cos(.104)-church[i+2]*Math.sin(.104)+16.1
    const z = church[i]*Math.sin(.104)+church[i+2]*Math.cos(.104)+4.19
    const y = church[i+1], radius = Math.hypot(x,z)
    if (y > 30) assert.ok(radius > 2.39,'open oculus')
    if (y > 32 && radius < 2.71) rim++
    high = Math.max(high,y)
  }
  assert.ok(rim > 64 && high < 33 && high > 32,'the open cone rises above the shortened bell tower')
})

function eachVertex(id, fn) {
  const {vertices:v} = build(site(id))
  for (let i = 0; i < v.length; i += stride) fn(v[i],v[i+1],v[i+2],v[i+6],v[i+7],v[i+8])
}

test('glazed panels, a reduced tower and two Ottoman minarets date the skyline', () => {
  let blues = 0, bell = 0, west = 0, zion = 0
  eachVertex('rock',(_x,y,_z,r,g,b) => {
    if (y > 8 && y < 25 && b > .39 && b > 1.8*r && g > r) blues++
  })
  eachVertex('sepulchre',(x,y,z) => {
    const u = x*Math.cos(.104)-z*Math.sin(.104)
    const v = x*Math.sin(.104)+z*Math.cos(.104)
    if (Math.abs(u+3.25) < 4.3 && Math.abs(v-17.05) < 4.25) bell=Math.max(bell,y)
  })
  eachVertex('western-court',(x,y,z) => {
    if (x < -18 && z > 21) west=Math.max(west,y)
  })
  eachVertex('nabi-daud',(_x,y) => { zion=Math.max(zion,y) })
  assert.ok(blues > 1200)
  assert.ok(bell > 22 && bell < 24)
  assert.ok(west > 29 && west < 31)
  assert.ok(zion > 22 && zion < 23)
  assert.ok(west > zion)
  for (const id of ['hurva','sephardi','synagogue']) eachVertex(id,(_x,y) => assert.ok(y < 8,id))
})

test('the Latin terrace frames the two church roofs to the right of the eastern shrine', () => {
  const [sx,sz]=center(site('saviour'))
  const bearings = id => {
    const [x,z] = center(site(id))
    return Math.atan2(z-sz-2,x-sx-22)
  }
  const offset = (bearings('sepulchre')-bearings('rock'))*180/Math.PI
  assert.ok(offset > 7 && offset < 11)
  assert.ok(distance(center(site('saviour')),ll(35.22739,31.77901)) < 10)
  assert.ok(distance(center(site('sephardi')),ll(35.23149,31.7746)) < 9)
  const northernLane = period.routes.find(q => q.name.startsWith('Aqabat al-Takiyya'))
  const southernLane = period.routes.find(q => q.name === 'Aqabat al-Saraya')
  for (const r of [northernLane,southernLane]) {
    const d = Math.min(...segments(r.points).map(([a,b]) => pointSegmentDistance(center(site('imaret')),a,b)))
    assert.ok(d > 28 && d < 41,r.name)
  }
})

test('the isolated courtyard and western monastery agree with the 1865 environs sheet', () => {
  // A second, wider print. This check does not use the main-sheet transform.
  const wide = (u,v) => ll(35.2035550219+u*.0441230802/4096,31.7918788054-v*.0275032463/2989)
  assert.ok(distance(center(site('orchard')),wide(2926,816)) < 9)
  assert.ok(distance(center(site('cross')),wide(431,2155)) < 12)
  const a = period.pads.find(p => p.altitude === 739)
  const b = period.pads.find(p => p.altitude === 731.6)
  assert.ok(inside(b.outline,center(site('bridge'))))
  assert.ok(a.altitude-b.altitude > 6)
  assert.ok(!period.zones.filter(z => z.use === 'water').some(z => z.points.some(p => inside(b.outline,p))))
  for (const [id,p] of [['samwil',ll(35.1801,31.8327)],['elias',ll(35.21115,31.73472)]]) {
    assert.ok(distance(center(site(id)),p) < 20,id)
  }
})

test('the covered street has two eastern flights, four west steps and a consistent grade', () => {
  const market = site('cotton'), [x,z] = center(market)
  const pad = period.pads.find(p => inside(p.outline,[x,z]))
  const cs = Math.cos(.158), sn = Math.sin(.158)
  const {vertices:v,indices:f} = build(market)
  // Use the top upward face under 739.1 m. These readings come from
  // the actual mesh, independently of its terrain footing function.
  const top = (run,w=0) => {
    const px = -cs*run+sn*w, pz = sn*run+cs*w
    let best = -Infinity
    for (let i = 0; i < f.length; i+=3) {
      const a=f[i]*stride,b=f[i+1]*stride,c=f[i+2]*stride
      if (v[a+4] < .99) continue
      const u=v[b]-v[a],s=v[b+2]-v[a+2],t=v[c]-v[a],q=v[c+2]-v[a+2]
      const dx=px-v[a],dz=pz-v[a+2],det=u*q-s*t
      const p1=(dx*q-dz*t)/det,p2=(u*dz-s*dx)/det
      if (p1<-.0001 || p2<-.0001 || p1+p2>1.0001) continue
      const h=pad.altitude+v[a+1]+p1*(v[b+1]-v[a+1])+p2*(v[c+1]-v[a+1])
      if (h<739.1) best=Math.max(best,h)
    }
    return best
  }
  const near = (h,y) => assert.ok(Math.abs(h-y)<.012,h+' vs '+y)
  near(top(0),736.95)
  for (let i=0; i<10; i++) {
    const expected=739-.205*(i+1)
    near(top(-6.02+i*.4),expected)
    for (const side of [-1,1]) near(top(-1.8,side*(7.3-.345*(i+.5))),expected)
    near(top(8.75+.485*(i+.5)),736.95-.205*(i+1))
  }
  for (let i=0; i<4; i++) near(top(96.94+.36*(i+.5)),733.32-.18*i)
  near(top(13.75),734.90)
  near(top(50.5),734.67)
  near(top(94.8),733.32)
  // Wilson, Haram Grounds, 2420.4 ft on the esplanade and 2399.4
  // near al-Wad. The independent historical gradient is uncertain.
  near(739-(2420.4-2399.4)*.3048,732.6)
  const lane = period.routes.find(q => q.name === 'Street of the cotton merchants')
  assert.ok(distance([x,z],lane.points.at(-1)) < .25)
  assert.ok(distance([x-95*cs,z+95*sn],lane.points[1]) < .55)
})

test('the al-Wad crossing is four steps below the west door and meets the rising lane', () => {
  const [x,z] = center(site('cotton'))
  const point = run => [x-run*Math.cos(.158),z+run*Math.sin(.158)]
  const gateCut = period.pads.find(p => inside(p.outline,[x,z]))
  const landing = period.pads.find(p => inside(p.outline,point(100)))
  const approach = period.pads.find(p => inside(p.outline,point(110)))
  const [u,v] = point(100)
  assert.ok(Math.abs(landing.altitude-gateCut.altitude-site('cotton').footing(u-x,v-z))<.001)
  assert.ok(Math.abs(landing.altitude+4*.18-733.32)<.001)
  assert.ok(Math.abs(approach.altitude-landing.altitude-1) < .05)
  // A short terrace at the crossing, confined to the vicinity of al-Wad.
  const street = period.routes.find(r => r.name === 'Street of the cotton merchants')
  const valley = period.routes.find(r => r.name === 'Al-Wad valley street')
  const [fork] = street.points
  assert.ok(inside(landing.outline,fork))
  assert.ok(segments(valley.points).some(([a,b]) => pointSegmentDistance(fork,a,b) < .05))
  for (const pad of [landing,approach]) {
    assert.ok(pad.outline.every(q => distance(q,point(95)) < 24))
  }
})

// Intersect the mesh at a representative height. A covered street is free
// to pass under a high arch. A wall at waist level should stop at the verge.
function sections(l,height=1.4) {
  const [x,z] = center(l)
  const {vertices:v,indices:f} = build(l)
  const out = []
  for (let i = 0; i < f.length; i += 3) {
    const hits = []
    for (let j = 0; j < 3; j++) {
      const a = f[i+j]*stride, b = f[i+(j+1)%3]*stride
      const h = n => v[n+1]-(l.footing?.(v[n],v[n+2])??0)
      const lo = h(a), hi = h(b)
      if ((lo > height) === (hi > height)) continue
      const t = (height-lo)/(hi-lo)
      hits.push([x+v[a]+t*(v[b]-v[a]),z+v[a+2]+t*(v[b+2]-v[a+2])])
    }
    if (hits.length === 2 && distance(...hits) > .001) out.push(hits)
  }
  return out
}

test('street surfaces clear raised masonry, including the three new fountains', () => {
  const ways = period.routes.filter(r => ['street','path','lane'].includes(r.kind))
  for (const l of sites.values()) {
    const [x,z] = center(l), lines = sections(l)
    if (l === site('cotton')) lines.push(...sections(l,4.1))
    if (l === site('damascus')) lines.push(...sections(l,3.1))
    const extent = lines.reduce((d,[a,b]) => Math.max(d,distance([x,z],a),distance([x,z],b)),0)
    for (const r of ways) {
      for (const [a,b] of segments(r.points)) {
        if (pointSegmentDistance([x,z],a,b) > extent+r.width) continue
        for (const [c,d] of lines) {
          const gap = Math.min(
            pointSegmentDistance(c,a,b),pointSegmentDistance(d,a,b),
            pointSegmentDistance(a,c,d),pointSegmentDistance(b,c,d)
          )
          const label = l.id+' / '+r.name
          assert.ok(!crosses([a,b],[c,d]),label)
          assert.ok(gap >= r.width/2-.03,label+' gap '+gap.toFixed(2))
        }
      }
    }
  }
})

test('the northern gate has two connected turns between the splays and inner piers', () => {
  const gate = site('damascus'), [x,z] = center(gate)
  const a = 40.7*Math.PI/180, c = Math.cos(a), s = Math.sin(a)
  const local = (u,v) => [c*u-s*v,s*u+c*v]
  assert.ok(distance([x,z],[-63.1,-517.2]) < .1)
  const {vertices:v} = build(gate)
  const pts = []
  for (let k = 0; k < v.length; k += stride) pts.push([...local(v[k],v[k+2]),v[k+1]])
  const toward = (u,w,y) => pts.some(([a,b,h]) =>
    Math.hypot(a-u,b-w) < .05 && (y===undefined || Math.abs(h-y)<.05))
  for (const [side,length] of [[-1,6.15],[1,6.27]]) {
    const d = 20*Math.PI/180
    const front = -length*Math.cos(d)
    assert.ok(toward(side*9.975,0,16.8))
    assert.ok(toward(side*(9.975+length*Math.sin(d)),front))
    assert.ok(toward(side*20.925,front))
  }
  assert.ok(toward(7,8.13))
  assert.ok(toward(10.14,8.13))
  assert.ok(toward(4.61,16.94))
  assert.ok(toward(12.57,16.94))
  // The sightline straight through the front door ends on masonry.
  const axis = [[x,z],[x+11*s,z+11*c]]
  assert.ok(sections(gate,1.5).some(line=>crosses(axis,line)))
  const street = name => period.routes.find(r => r.name===name).points
  const outer = street('Nablus road above the gate')
  const turns = street('Bab al-Amud and the fork')
  const inside = street('Descent to the two markets')
  assert.deepEqual(outer[0],turns[0])
  assert.deepEqual(turns.at(-1),inside[0])
  const path = turns.map(([u,v])=>local(u-x,v-z))
  for (const [i,p] of [[1,[0,0]],[2,[0,6]],[3,[8.57,6]],[4,[8.57,19.18]]]) {
    assert.ok(distance(path[i],p)<.05)
  }
  assert.ok(distance(inside.at(-1),[-17,-457]) < 1)
  for (const road of ['Khan al-Zayt','Al-Wad valley street','Harat Bab al-Amud']) {
    assert.ok(distance(inside.at(-1),street(road)[0]) < .01)
  }
})

test('the valley profile ties Wilson’s readings to the lower Cotton junction', () => {
  // Use independent constant bases to check the callback in isolation.
  // The renderer subsequently adds masonry support and interpolates the grid.
  const high = period.grade(()=>20), low = period.grade(()=>-20)
  assert.equal(high(-500,-500),20)
  assert.equal(low(500,-500),-20)
  const controls = [
    [-63.1,-517.2,753.5],[-44,-509,750.42],[-21,-477,746.46],[-17,-457,744.35],
    [39,-396,740.57],[50.5,-382,740.01],[63,-367,739.15],[93,-332,737.45],
    [120,-300,736.03],[134,-286,735.78],[180,-227,734.45],[197,-156,733.2],
    [203.5,-115,732.72],[206,-96,732.60],[215,-34,734.0],[234,-3,739.8]
  ]
  for (const [x,z,h] of controls) {
    for (const level of [low,high]) assert.ok(Math.abs(level(x,z)+750-h)<.2,[x,z,h].join(' '))
  }
  for (const name of ['Bab al-Amud and the fork','Descent to the two markets','Al-Wad valley street']) {
    const route = period.routes.find(r => r.name===name)
    let rise = 0
    for (const [a,b] of segments(route.points)) {
      if (a[1]>-96) break
      const n = Math.ceil(distance(a,b)*4)
      let h = high(...a)
      for (let j=1;j<=n;j++) {
        const x = a[0]+(b[0]-a[0])*j/n, z = a[1]+(b[1]-a[1])*j/n
        if (z>-96) break
        const y = high(x,z)
        assert.ok(Math.abs(h-y)<.09,name)
        rise += Math.max(0,y-h)
        h = y
      }
    }
    assert.ok(rise<.25,name)
  }
  const apron = site('khalidi').footing
  assert.equal(Math.abs(apron(-1,1.7)),0)
  assert.ok(apron(-.5,11.9)>1.5 && apron(-8,-5)<-1.2)
})

test('Lu’lu’iyya retains five treads and an open approach from the inner court', () => {
  const lodge=site('lulu'), [x,z]=center(lodge)
  const road=period.routes.find(q=>q.name==='Descent to the two markets')
  const spur=period.routes.find(q=>q.name==='Approach to Lu’lu’iyya')
  const lane=period.routes.find(q=>q.name==='West lane below Bab al-Amud')
  assert.deepEqual(spur.points[0],road.points[1])
  assert.deepEqual(lane.points[0],road.points[1])
  assert.ok(distance(spur.points.at(-1),[x,z])<1.55)
  assert.ok(distance([x,z],road.points[0])>10 && distance([x,z],road.points[0])<15)
  const court=period.zones.find(q=>q.name==='Inner court by the lodge')
  assert.ok(inside(court.points,[-40,-507]))
  const c=Math.cos(.184), s=Math.sin(.184)
  const tile=(u,d)=>[x+d*c-u*s,z+d*s+u*c]
  const {vertices:v}=build(lodge)
  const steps=new Set()
  let curb=0, east=0
  for(let i=0;i<v.length;i+=stride) {
    const a=v[i], b=v[i+2], y=v[i+1], u=b*c-a*s, d=a*c+b*s
    if(v[i+4]>.999 && Math.abs(u)<1 && d>2.4 && d<4.42 && y>0 && y<1)
      steps.add(Math.round(100*y))
    if(Math.hypot(a-25.6,b-12.7)<.7 && y>1.5)curb++
    if(a>25)east=Math.max(east,y)
  }
  assert.deepEqual([...steps].sort((a,b)=>a-b),[18,36,54,72,90])
  assert.ok(curb>=12 && Math.abs(lodge.footing(25.6,12.7)-.86)<.02)
  assert.ok(east>6.85 && east<7.1)  // paired barrel vaults
  for(const side of [-.56,0,.56]) {
    const axis=[tile(side,-1.35),tile(side,13.1)]
    assert.ok(sections(lodge,1.49).every(edge=>!crosses(axis,edge)))
  }
})

test('walls and doors face both sides of the descent and leave the fork open', () => {
  const lodge=site('lulu'), gate=site('damascus')
  const solids=sections(lodge,1.4)
  const surroundings=[...solids,...sections(gate,1.4)]
  const street=period.routes.find(q=>q.name==='Descent to the two markets')
  const distanceTo=(p,edges)=>edges.reduce((d,[a,b])=>Math.min(d,pointSegmentDistance(p,a,b)),Infinity)
  assert.ok(distanceTo([-40,-507],surroundings)>4)
  assert.ok(distanceTo(street.points.at(-1),surroundings)>5)
  for(const [[x,z],[a,b]] of segments(street.points.slice(1,-1))) {
    const d=Math.hypot(a-x,b-z)
    for(const side of [-1,1]) {
      const center=[(x+a)/2,(z+b)/2]
      const outward=[center,[center[0]+side*12*(b-z)/d,center[1]-side*12*(a-x)/d]]
      assert.ok(solids.some(edge=>crosses(outward,edge)),center.join('/'))
    }
  }
  const low=sections(lodge,.32)
  for(const r of [street,...period.routes.filter(q=>q.name==='West lane below Bab al-Amud')]) {
    for(const [a,b] of segments(r.points))for(const [c,d] of low) {
      assert.ok(!crosses([a,b],[c,d]),r.name)
      assert.ok(Math.min(pointSegmentDistance(c,a,b),pointSegmentDistance(d,a,b),
        pointSegmentDistance(a,c,d),pointSegmentDistance(b,c,d))>r.width/2,r.name)
    }
  }
})

test('the Cross monastery has an eastward church between the survey controls', () => {
  // Both survey footprints postdate the school. Neither fixes a dome center.
  const western = site('cross')
  const [east,south] = center(western)
  const sheet1865 = ll(35.2035550219+432*.0441230802/4096,31.7918788054-2150*.0275032463/2989)
  const sheet1945 = ll(35.1880145202+1188*.0696995156/4096,31.8068612726-2395*.0595322963/4096)
  assert.ok(distance([east,south],sheet1865) < 10)
  assert.ok(distance([east,south],sheet1945) < 7)
  const {vertices:v} = build(western), top = [], apse = [], side = []
  let west = Infinity
  for (let i = 0; i < v.length; i += stride) {
    const [x,y,z] = [v[i],v[i+1],v[i+2]]
    if (y > 20) top.push([x,z])
    if (Math.abs(z+4.85)<.05 && x>15 && x<16 && Math.abs(y-9.07)<.01) apse.push(x)
    if (Math.abs(y-9.92)<.01 && Math.abs(x)<13) {
      west = Math.min(west,x)
      side.push(z)
    }
  }
  const mid = axis => (Math.min(...top.map(p=>p[axis]))+Math.max(...top.map(p=>p[axis])))/2
  // Here ll() is the test's linear tangent approximation. The renderer
  // projects the landmark into a slightly different northing at this range.
  assert.ok(distance([east+mid(0),south+mid(1)],[-2152.43,546.15]) < .35)
  assert.ok(Math.abs(Math.max(...apse)-west-27.5) < .17)
  assert.ok(Math.abs(Math.max(...side)-Math.min(...side)-17.6) < .35)
})

test('the valley path meets the supported southeast threshold of the Cross monastery', () => {
  const western = site('cross'), [east,south] = center(western)
  const route = period.routes.find(q => q.name === 'The Valley of the Cross')
  const ridge = period.routes.find(q => q.name === 'Way to ʿAyn Karim')
  assert.ok(ridge.points.some(p => distance(p,route.points[0]) < .01))
  const end = route.points.at(-1)
  assert.ok(distance(end,[east+26.43,south+12.5]) < .1)
  assert.ok(route.points.at(-2)[0] > end[0] && route.width < 3.08)
  // The coarse grid sample east of the entrance must be supported too.
  assert.ok(distance([east,south],[-2120,570]) < western.clear)
  const {vertices:v} = build(western)
  let meets = false
  for (let i=0;i<v.length;i+=stride) {
    if (v[i]>26 && Math.abs(v[i+2]-12.5)<2 && v[i+1]>.04 && v[i+1]<.1) meets = true
  }
  assert.ok(meets)
})
