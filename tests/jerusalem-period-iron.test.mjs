import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {validateIssue} from '../tools/claims.mjs'
import {MeshBuilder,VERTEX_STRIDE as stride} from '../src/mesh.ts'
import {formatYear,yearFrom} from '../src/jerusalem/chronology.ts'
import {ll} from '../src/jerusalem/period.ts'
import iron from '../src/jerusalem/periods/iron.ts'
import {corner,northTip,westTip} from '../src/jerusalem/periods/iron/ridge.ts'
import {atDam,around} from '../src/jerusalem/periods/iron/land.ts'

const claim=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0021.json',import.meta.url),'utf8'))
const [[west,south,east,north]]=claim.bounds
const [minX,minZ]=ll(west,north),[maxX,maxZ]=ll(east,south)
const inBounds=([x,z],r=0)=>x-r>minX&&x+r<maxX&&z-r>minZ&&z+r<maxZ
const at=s=>ll(s.lon,s.lat)
const site=id=>iron.landmarks.find(l=>l.id==='iron-'+id)
const distance=([x,z],[a,b])=>Math.hypot(x-a,z-b)
const edges=p=>p.map((a,i)=>[a,p[(i+1)%p.length]])
const cross=([x,z],[a,b],[c,d])=>(a-x)*(d-z)-(b-z)*(c-x)
const area=p=>Math.abs(edges(p).reduce((a,[v,w])=>a+cross([0,0],v,w),0))/2

test('the nominal horizon matches the exclusive Jerusalem claim',()=>{
  validateIssue(claim)
  assert.equal(claim.owner,iron.id)
  assert.equal(claim.id,iron.issue)
  assert.equal(claim.branch,'history/jerusalem-iron')
  assert.equal(iron.style,'iron')
  assert.equal(yearFrom(claim.from),iron.year)
  assert.equal(yearFrom(claim.until),iron.year+1)
  assert.equal(formatYear(iron.year),'701 BCE')
  assert.ok(iron.name.length<=30&&iron.changes.length===3)
  assert.match(iron.evidence,/conjectural/)
  assert.match(site('summit').name,/conjecture/)
  assert.match(site('gihon').note,/disagree/)
  assert.match(site('givati').note,/upper storey after 701 BCE/)
  assert.equal(new Set(iron.landmarks.map(s=>s.id)).size,10)
  for(const s of iron.landmarks)assert.ok(inBounds(at(s),s.clear)&&s.note.length>55,s.name)
  assert.ok(distance(at(site('gihon')),[527.87,416.31])<1)
  assert.ok(distance(at(site('givati')),[392.2,273.91])<1)
  assert.ok(distance(at(site('moza')),[-6364,-1935])<4)
  assert.ok(at(site('quarry'))[1]<at(site('west'))[1])
  assert.ok(at(site('west'))[0]<at(site('broad-wall'))[0])
})

function meets([a,b],[c,d]){
  const inSegment=([x,z],[h,k],[u,v])=>(u-x)*(u-h)<=0&&(v-z)*(v-k)<=0
  const i=cross(a,b,c),j=cross(a,b,d),k=cross(c,d,a),l=cross(c,d,b)
  return i*j<0&&k*l<0||i===0&&inSegment(a,b,c)||j===0&&inSegment(a,b,d)
    ||k===0&&inSegment(c,d,a)||l===0&&inSegment(c,d,b)
}

function inside([x,z],p){
  let hit=false
  for(const [[a,b],[c,d]] of edges(p)){
    if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))hit=!hit
  }
  return hit
}

test('simple parcels, separate development polygons and open roads fit the claim',()=>{
  const occupied=[]
  for(const {points:p,density,use,name} of iron.zones){
    assert.ok(p.every(v=>inBounds(v))&&area(p)>30,name)
    const sides=edges(p)
    for(const [i,e] of sides.entries()){
      assert.ok(distance(...e)>.01,name)
      for(let j=i+2;j<sides.length;j++){
        if(i||j<sides.length-1)assert.ok(!meets(e,sides[j]),name)
      }
    }
    if(!['dense','residential','village','suburb','ruin'].includes(use))continue
    assert.ok(density>0&&density<=1,name)
    for(const q of occupied){
      assert.ok(!inside(q[0],p)&&!inside(p[0],q),name)
      for(const e of edges(q))assert.ok(!sides.some(f=>meets(e,f)),name)
    }
    occupied.push(p)
  }
  const roads=[],walls=[]
  for(const {kind,points:p,width,height,name} of iron.routes){
    assert.ok(['street','lane','path','wall'].includes(kind),name)
    assert.ok(p.length>=2&&width>0&&p.every(v=>inBounds(v,width)),name)
    if(kind==='wall')assert.ok(height>0&&height<8,name)
    const list=kind==='wall'?walls:roads
    for(const e of edges(p).slice(0,-1)){
      assert.ok(distance(...e)>.1,name)
      list.push(e)
    }
  }
  for(const e of roads)assert.ok(!walls.some(f=>meets(e,f)))
})

test('the Broad Wall bends west and the dam retains a pool on its uphill side',()=>{
  assert.equal(distance(westTip,corner)+distance(corner,northTip),65)
  assert.ok(northTip[0]>corner[0]&&northTip[1]<corner[1]&&westTip[1]===corner[1])
  const walls=iron.routes.filter(t=>t.kind==='wall').map(t=>t.points)
  const [a,b,c]=around(at(site('broad-wall')),[westTip,northTip,corner])
  const reaches=p=>walls.some(w=>distance(w[0],p)<1||distance(w.at(-1),p)<1)
  for(const p of [a,b,...around(at(site('west')),[[0,-13.9],[0,13.9]]),atDam(0,22),atDam(0,-21)]){
    assert.ok(reaches(p))
  }
  // Join the inferred gates and walk from W555 around the western and
  // southern hills, back up the eastern ridge and west across the valley.
  const outline=[...walls.slice(0,4).flat(),...walls.slice(4).flat().reverse(),c]
  const ha=area(outline)/10000
  assert.ok(ha>55&&ha<65)
  assert.ok(!inside(at(site('quarry')),outline)&&inside(at(site('givati')),outline))
  const pool=iron.zones.find(z=>z.use==='water').points
  const water=iron.pads.find(p=>pool.every(v=>inside(v,p.outline)))
  assert.ok(water.altitude>630&&water.altitude<635)
  assert.ok(inside(atDam(-10,0),pool)&&!inside(atDam(6,0),pool))
  for(const {outline} of iron.pads){
    assert.ok(outline.every(v=>inBounds(v)))
    const sides=edges(outline)
    for(const [i,e] of sides.entries()){
      for(let j=i+2;j<sides.length;j++){
        if(i||j<sides.length-1)assert.ok(!meets(e,sides[j]))
      }
    }
  }
  assert.ok(!iron.pads.some(p=>inside(at(site('summit')),p.outline)))
})

function mesh(s){
  const m=new MeshBuilder()
  m.material=8
  s.build(m)
  assert.equal(m.material,8,s.name)
  assert.throws(()=>m.pop(),RangeError)
  return m.build()
}

test('repeatable metre-scale meshes have valid faces and fit the orbit camera',()=>{
  const pitch=.56,cp=Math.cos(pitch),sp=Math.sin(pitch)
  const slope=Math.tan(43*Math.PI/360)
  let total=0
  for(const s of iron.landmarks){
    const {vertices:v,indices:t}=mesh(s)
    assert.deepEqual(mesh(s),{vertices:v,indices:t})
    const n=v.length/stride
    total+=n
    assert.ok(Number.isInteger(n)&&n>=4000&&n<45000,s.name)
    assert.ok(t.length%3===0&&t.every(i=>i<n)&&v.every(Number.isFinite),s.name)
    const cy=Math.cos(s.yaw),sy=Math.sin(s.yaw),lift=Math.min(11,s.range*.082)
    let low=Infinity,high=-Infinity,stone=false
    for(let i=0;i<v.length;i+=stride){
      const x=v[i],y=v[i+1],z=v[i+2]
      low=Math.min(y,low)
      high=Math.max(y,high)
      stone||=v[i+9]===14
      assert.ok(Math.abs(Math.hypot(v[i+3],v[i+4],v[i+5])-1)<1e-5,s.name)
      assert.ok(Math.hypot(x,z)<s.clear+4,s.name)
      if(y<0)continue
      const toward=sy*x+cy*z
      const depth=s.range-cp*toward-sp*(y-lift)
      const up=cp*(y-lift)-sp*toward
      assert.ok(Math.abs(up)<slope*depth*.95&&Math.abs(cy*x-sy*z)<slope*depth*1.3,s.name)
    }
    assert.ok(low<0&&high>3&&high<18&&stone,s.name)
    if(s===site('givati'))assert.ok(high<6)
    if(s===site('dam'))assert.ok(high-low>=11)
    for(let i=0;i<t.length;i+=3){
      const a=t[i]*stride,b=t[i+1]*stride,c=t[i+2]*stride
      const u=v[b]-v[a],w=v[b+1]-v[a+1],r=v[b+2]-v[a+2]
      const p=v[c]-v[a],q=v[c+1]-v[a+1],j=v[c+2]-v[a+2]
      assert.ok(Math.hypot(w*j-r*q,r*p-u*j,u*q-w*p)>1e-7,s.name)
    }
  }
  assert.ok(total<300000)
})
