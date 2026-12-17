import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {MeshBuilder, VERTEX_STRIDE as stride} from '../src/mesh.ts'
import {ll} from '../src/jerusalem/period.ts'
import period from '../src/jerusalem/periods/umayyad.ts'

const assignment=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0013.json',import.meta.url)))
const [[west,south,east,north]]=assignment.bounds
const [xmin,zmin]=ll(west,north), [xmax,zmax]=ll(east,south)
const center=l=>ll(l.lon,l.lat)
const site=id=>period.landmarks.find(l=>l.id===id)
const limits=([x,z])=>x>=xmin && x<xmax && z>zmin && z<=zmax
function sides(poly) {return poly.map((p,i)=>[p,poly[(i+1)%poly.length]])}
function orient([a,b],[c,d],[x,z]) {return (c-a)*(z-b)-(d-b)*(x-a)}
function crosses([a,b],[c,d]) {
  return orient(a,b,c)*orient(a,b,d)<-1e-7 && orient(c,d,a)*orient(c,d,b)<-1e-7
}
function inside([x,z],poly) {
  let hit=false
  for (const [p,q] of sides(poly)) {
    if (Math.abs(orient(p,q,[x,z]))<1e-6 && (x-p[0])*(x-q[0])<=1e-6 &&
        (z-p[1])*(z-q[1])<=1e-6) return false
    if ((p[1]>z)!==(q[1]>z) && x<p[0]+(q[0]-p[0])*(z-p[1])/(q[1]-p[1])) hit=!hit
  }
  return hit
}

test('740 CE is a single registered period, including its peripheral settlements',()=>{
  assert.deepEqual([period.id,period.issue,period.year,period.style],
    [assignment.owner,assignment.id,740,'umayyad'])
  assert.deepEqual([assignment.from,assignment.until],['0740-01-01','0741-01-01'])
  assert.equal(period.changes.length,3)
  assert.ok(period.name.length<=30)
  assert.equal(new Set(period.landmarks.map(l=>l.id)).size,period.landmarks.length)
  assert.equal(new Set(period.routes.map(r=>r.name)).size,period.routes.length)
  for (const l of period.landmarks) {
    assert.ok(l.range>0 && l.clear>0 && Number.isFinite(l.yaw) && l.note && limits(center(l)),l.id)
  }
  for (const route of period.routes) {
    assert.ok(route.width>0 && route.points.length>=2 && route.points.every(limits),route.name)
    if (route.kind==='wall') assert.ok(route.height>0)
    for (let i=1; i<route.points.length; i++) assert.notDeepEqual(route.points[i-1],route.points[i])
  }
  assert.ok(period.routes.some(r=>r.kind==='wall' && r.points.some(([,z])=>z>710)))
  assert.ok(period.zones.filter(z=>z.use==='village').length>=10)
})

test('land use polygons are simple, developed areas and graded interiors are disjoint',()=>{
  const pads=period.pads.map(p=>({points:p.outline,name:'Grade '+p.altitude}))
  for (const {points,name} of [...period.zones,...pads]) {
    assert.ok(points.length>=3 && points.every(limits),name)
    const edges=sides(points)
    for (const [a,b] of edges) {
      assert.notDeepEqual(a,b)
      assert.ok(!edges.some(e=>crosses([a,b],e)),name)
    }
  }
  for (const group of [period.zones.filter(z=>z.density),pads]) {
    for (const a of group) for (const b of group) {
      if (a===b) continue
      assert.ok(!overlaps(a.points,b.points),a.name+' / '+b.name)
    }
  }
})

test('fields leave room for farmsteads and the western cardo approaches the Nea',()=>{
  const fields=period.zones.filter(z=>['field','grove','garden'].includes(z.use))
  for (const z of period.zones.filter(z=>z.use==='village')) {
    const c=z.points[0].map((x,i)=>(x+z.points[2][i])/2)
    for (const f of fields) assert.ok(!inside(c,f.points),z.name+' / '+f.name)
  }
  const cardo=period.routes.find(t=>t.name==='Western cardo')
  const [nx,nz]=center(site('nea'))
  assert.ok(cardo.points.some(([x,z])=>x<nx-66 && Math.abs(nz-z)<8))
})

// Project the entire paved rectangle, including the short overlaps at joins.
// Match the shared street writer. Add half a metre to allow for a pool lip.
function strips(r,margin=0) {
  return r.points.slice(1).map(([u,v],i)=>{
    const [x,z]=r.points[i],len=Math.hypot(u-x,v-z)
    const dx=(u-x)/len,dz=(v-z)/len
    const cap=(r.kind==='wall' ? .038 : Math.min(.09*r.width,.4))+margin
    const w=r.width/2+(r.kind==='wall' ? .035 : 0)+margin
    const at=(s,t)=>[x+s*dx+t*dz,z+s*dz-t*dx]
    return [at(-cap,-w),at(-cap,w),at(len+cap,w),at(len+cap,-w)]
  })
}
function overlaps(a,b) {
  return a.some(p=>inside(p,b)) || b.some(p=>inside(p,a)) ||
    sides(a).some(e=>sides(b).some(f=>crosses(e,f)))
}

test('all six water surfaces leave dry margins across every road width and end join',()=>{
  const water=period.zones.filter(z=>z.use==='water')
  assert.equal(water.length,6)
  for (const r of period.routes) {
    for (const strip of strips(r,.5)) for (const pool of water) {
      assert.ok(!overlaps(strip,pool.points),r.name+' / '+pool.name)
    }
  }
  const point=(name)=>water.find(z=>z.name===name).points
  const m=point('Birket Mamilla')
  assert.ok(inside([-982,-110],m))
  const elevation=xy=>period.pads.find(p=>inside(xy,p.outline))?.altitude
  const upstream=elevation([-982,-110]), downstream=elevation([-190,-23])
  assert.ok(upstream>767.5 && downstream>760 && upstream>downstream)
  const descent=(m[1][1]+m[2][1]-m[0][1]-m[3][1])/2
  assert.ok(descent>5 && descent<8)
  const sio=point('Siloam')
  assert.ok(inside([339,685],sio))
  assert.ok(!inside([378,722],sio))
  const lower=period.zones.find(z=>z.name==='Birkat el-Hamra hollow')
  assert.equal(lower.use,'open')
  assert.ok(!overlaps(sio,lower.points))
  for (const r of period.routes) {
    for (const poly of strips(r)) assert.ok(!overlaps(poly,lower.points),r.name)
  }
})

test('approaches meet the court lanes and keep paving clear of exterior walls',()=>{
  const ways=period.routes.filter(r=>r.kind!=='wall')
  const stripsByRoad=ways.flatMap(r=>strips(r).map(poly=>({name:r.name,poly,edges:sides(poly)})))
  for (const name of ['Western palace road','Eastern side of the principal court']) {
    const {points}=ways.find(r=>r.name===name)
    const shared=ways.find(r=>r.name==='Paved route by the courts')
    const south=ways.find(r=>r.name==='Below the palaces')
    assert.ok(points.some(([x,z])=>shared.points.some(([u,v])=>x===u && z===v)))
    assert.ok(south.points.some(([x,z])=>x===points.at(-1)[0] && z===points.at(-1)[1]))
  }
  // Horizontal slices allow paving under arches while catching walls and pillars.
  for (const l of period.landmarks) {
    const [x,z]=center(l), mesh=new MeshBuilder()
    mesh.push(x,0,z)
    l.build(mesh)
    mesh.pop()
    const {vertices:v,indices:f}=mesh.build()
    const level=1.46
    for (let i=0;i<f.length;i+=3) {
      const a=f[i]*stride,b=f[i+1]*stride,c=f[i+2]*stride,cut=[]
      for (const [j,k] of [[a,b],[b,c],[c,a]]) {
        if ((v[j+1]-level)*(v[k+1]-level)>=0) continue
        const t=(level-v[j+1])/(v[k+1]-v[j+1])
        cut.push([v[j]+(v[k]-v[j])*t,v[j+2]+(v[k+2]-v[j+2])*t])
      }
      if (cut.length!==2) continue
      const [[x1,z1],[x2,z2]]=cut
      const left=Math.min(x1,x2), right=Math.max(x1,x2)
      const top=Math.min(z1,z2), bottom=Math.max(z1,z2)
      for (const {name,poly,edges} of stripsByRoad) {
        if (poly.every(p=>p[0]<left)||poly.every(p=>p[0]>right)||
            poly.every(p=>p[1]<top)||poly.every(p=>p[1]>bottom)) continue
        assert.ok(!cut.some(p=>inside(p,poly)) && !edges.some(e=>crosses(e,cut)),name+' / '+l.id)
      }
    }
  }
})

test('the two shrines share a terrace above the palace approach',()=>{
  const grade=id=>period.pads.find(p=>inside(center(site(id)),p.outline))?.altitude
  assert.equal(grade('rock'),739)
  assert.equal(grade('aqsa'),739)
  assert.equal(grade('courts'),722)
  assert.equal(grade('western-court'),730)
  const [x,z]=center(site('rock')), [u,v]=center(site('aqsa'))
  assert.ok(Math.hypot(x-407,z+113)<.1)
  assert.ok(Math.hypot(u-438,v-90)<1)
  assert.ok(Math.abs(Math.hypot(u-x,v-z)-205)<.1)
  const plate=period.zones.find(z=>z.name==='Lower esplanade').points
  for (const [a,b] of [[253,-304],[567,-360],[618,99],[341,142]]) {
    assert.ok(plate.some(([x,z])=>Math.hypot(x-a,z-b)<3))
  }
  for (const r of period.routes.filter(t=>t.kind!=='wall')) {
    for (const strip of strips(r)) assert.ok(!overlaps(strip,plate),r.name)
  }
  const [sx,sz]=center(site('sepulchre')), [wx,wz]=center(site('west-gate'))
  assert.ok(sx<x-450 && wx<sx-200 && wz>sz+160)
  assert.ok(center(site('ascension'))[0]>x+850)
})

test('the three crowns occupy the intended axes in the built meshes',()=>{
  // Check actual world vertices independently of the viewer markers. The
  // conjectural crossing is 23.7 m south of the prayer hall's midpoint.
  for (const [id,x,z,h] of [['rock',407,-113,38],['rock',444,-119,14],['aqsa',442,113,26]]) {
    const l=site(id),[u,v]=center(l),m=new MeshBuilder()
    m.push(u,0,v)
    l.build(m)
    m.pop()
    const {vertices:p}=m.build()
    let max=-Infinity,off=Infinity
    for (let i=0;i<p.length;i+=stride) {
      const d=Math.hypot(p[i]-x,p[i+2]-z)
      if (d<12 && p[i+1]>max) {
        max=p[i+1]
        off=d
      }
    }
    assert.ok(max>=h && max<h+1 && off<.5,id+' '+x)
  }
})

test('meshes have finite registered vertices, valid faces, grade skirts and balanced transforms',()=>{
  let count=0
  for (const l of period.landmarks) {
    const mesh=new MeshBuilder(), [x,z]=center(l)
    mesh.material=5
    mesh.push(x,0,z)
    l.build(mesh)
    mesh.pop()
    assert.equal(mesh.material,5)
    assert.throws(()=>mesh.pop(), RangeError)
    const {vertices:v,indices}=mesh.build()
    let min=Infinity,max=-Infinity
    assert.ok(mesh.vertexCount>800 && indices.length%3===0,l.id)
    count+=mesh.vertexCount
    for (let i=0;i<v.length;i+=stride) {
      min=Math.min(min,v[i+1])
      max=Math.max(max,v[i+1])
      assert.ok(limits([v[i],v[i+2]]),l.id)
      assert.ok(Number.isFinite(v[i+1]))
      assert.ok(Math.abs(Math.hypot(v[i+3],v[i+4],v[i+5])-1)<1e-4,l.id)
      for (let k=6;k<9;k++) assert.ok(v[i+k]>=0 && v[i+k]<=1)
      assert.ok([0,14].includes(v[i+9]),l.id)
    }
    assert.ok(min<0 && max>4,l.id)
    if (l.id==='rock') assert.ok(max>36 && max<40)
    if (l.id==='aqsa') assert.ok(max>24 && max<29)
    if (l.id==='sepulchre') assert.ok(max>30 && max<35)
    for (let i=0;i<indices.length;i+=3) {
      const a=indices[i]*stride,b=indices[i+1]*stride,c=indices[i+2]*stride
      assert.ok(a<v.length && b<v.length && c<v.length)
      const u=v[b]-v[a],s=v[b+1]-v[a+1],j=v[b+2]-v[a+2]
      const r=v[c]-v[a],t=v[c+1]-v[a+1],k=v[c+2]-v[a+2]
      const area=(s*k-j*t)*v[a+3]+(j*r-u*k)*v[a+4]+(u*t-s*r)*v[a+5]
      assert.ok(area>1e-7,l.id+' triangle '+i/3)
    }
  }
  assert.ok(count<300000)
})
