import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBuilder,VERTEX_STRIDE} from '../src/mesh.ts'
import {emitRoad} from '../src/jerusalem/paving.ts'

const road=(kind,points,width=2.5)=>({kind,points,width,id:714052})
const flat=()=>0
const slope=(x,z)=>.07*x+.04*z-5
const near=(a,b,tol=1e-5)=>assert.ok(Math.abs(a-b)<tol,`${a} ≈ ${b}`)
function build(r,detail=1,g=flat,openings=[]){
  const m=new MeshBuilder()
  m.material=9
  emitRoad(m,r,g,detail,openings)
  assert.equal(m.material,9)
  const data=m.build(), v=data.vertices, pts=[]
  for(let i=0;i<v.length;i+=VERTEX_STRIDE){
    const [x,y,z,nx,ny,nz,r,g,b,material]=v.subarray(i,i+VERTEX_STRIDE)
    const color=(Math.round(r*255)<<16)+(Math.round(g*255)<<8)+Math.round(b*255)
    pts.push({x,y,z,nx,ny,nz,color,material})
  }
  return {pts,...data}
}

function validate({pts,indices},up=true){
  assert.ok(indices.length>0&&indices.length%3===0)
  for(const p of pts){
    assert.ok(Object.values(p).every(Number.isFinite))
    near(Math.hypot(p.nx,p.ny,p.nz),1)
    if(up)assert.ok(p.ny>=0)
  }
  for(let i=0;i<indices.length;i+=3){
    const a=pts[indices[i]], b=pts[indices[i+1]], c=pts[indices[i+2]]
    const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,u=c.x-a.x,v=c.y-a.y,w=c.z-a.z
    const nx=y*w-z*v, ny=z*u-x*w, nz=x*v-y*u
    assert.ok(nx*a.nx+ny*a.ny+nz*a.nz>0,'triangle faces its normal')
    if(up)assert.ok(ny>=0)
  }
}

test('both scales follow local ground at the specified spacing and width',()=>{
  const g=(x,z)=>slope(x,z)+.12*Math.sin(x*.5+z*.4)
  const r=road('residential',[[0,0],[65,0]],8)
  for(const detail of [0,1]){
    const data=build(r,detail,g)
    validate(data)
    for(const {x,y,z,material} of data.pts){
      near(y,g(x,z)+.08)
      assert.ok(Math.abs(z)<=4)
      assert.equal(material,2)
    }
    const max=detail?2.5:20
    for(const side of [-4,4]){
      const edge=[...new Set(data.pts.filter(p=>p.z===side).map(p=>p.x))].sort((a,b)=>a-b)
      near(edge[0],0)
      near(edge.at(-1),65)
      for(let i=1;i<edge.length;i++)assert.ok(edge[i]-edge[i-1]<=max+.0001)
    }
    if(!detail)assert.equal(data.pts.length,16)
  }
})

test('inside and outside edges share a mitre, with bounded ends on tight turns',()=>{
  const turn=road('footway',[[0,0],[10,0],[10,0],[10,10]],2)
  const {pts}=build(turn,1,slope)
  for(const [x,z] of [[9,1],[11,-1]])assert.equal(pts.filter(p=>p.x===x&&p.z===z).length,2)
  for(const points of [
    [[0,0],[8,0],[.1,.01],[.1,.11],[.2,.2]],
    [[0,0],[8,0],[8,8],[0,8],[0,0]],
    [[0,0],[8,0],[0,0]]
  ])for(const detail of [0,1]){
    const data=build(road('primary',points,6),detail,slope)
    validate(data)
    for(const p of data.pts)assert.ok(Math.abs(p.x)<=12&&Math.abs(p.z)<=12)
  }
})

test('paint extends through split segments without restarting the 1 m / 2 m rhythm',()=>{
  const r={...road('trunk',[[0,0],[1.2,0],[4.9999,0],[9,0]],7),oneway:true}
  const data=build(r,1,slope)
  validate(data)
  const white=data.pts.filter(p=>p.color===0xe7e3d6)
  const yellow=data.pts.filter(p=>p.color===0xd8af50)
  assert.ok(yellow.length&&yellow.every(p=>p.z>=3.3999))
  assert.ok(white.length&&white.every(p=>Math.abs(p.z)<=.0501))
  for(const x of [1,1.2,2,4,5,7,8])assert.ok(white.some(p=>Math.abs(p.x-x)<.002))
  for(const p of white)assert.ok(p.x%3>=.998&&p.x%3<=2.002)
  for(const [kind,width,detail] of [['primary',7,0],['tertiary',4,1],['footway',2,1]]){
    const {pts}=build(road(kind,r.points,width),detail)
    assert.ok(pts.every(p=>p.color!==0xe7e3d6&&p.color!==0xd8af50))
  }
})

test('slabs, cobbles and bare paths remain distinct and repeatable',()=>{
  const points=[[0,0],[12,0],[16,3]]
  const way=road('pedestrian',points,3)
  const data=build(way,1,slope)
  validate(data)
  assert.ok(new Set(data.pts.map(p=>p.color)).size>=6)
  for(const {x,y,z} of data.pts)near(y,slope(x,z)+.08)
  assert.deepEqual(build(way,1,slope).vertices,data.vertices)
  assert.notDeepEqual(build({...way,id:9},1,slope).vertices,data.vertices)
  for(const [kind,id] of [['footway',7],['living_street',7],['track',2],['path',2]]){
    const ground=build(road(kind,points,2),1,slope)
    validate(ground)
    assert.ok(ground.pts.every(p=>p.material===id))
  }
})

test('steps face uphill and downhill terrain without collapsing on the level',()=>{
  const way=road('steps',[[-3.6,0],[0,0],[3.6,0]],1.8)
  for(const grade of [-.4,.4]){
    const data=build(way,1,x=>grade*x)
    validate(data)
    const risers=data.pts.filter(p=>Math.abs(p.nx)>.99)
    assert.ok(risers.length>=40)
    assert.ok(risers.every(p=>Math.sign(p.nx)===-Math.sign(grade)))
    for(const p of data.pts){
      assert.ok(p.y>=p.x*grade+.07999&&p.y<=p.x*grade+.225)
      if(p.ny>0&&Math.abs(p.x)<3.59)near(p.ny,1)
    }
  }
  for(const g of [flat,x=>250+x*1e-6])validate(build(way,1,g))
  assert.ok(build(way,0,slope).pts.every(p=>p.ny>0))
})

test('wall cuts split long spans, merge neighbouring gates and survive short nodes',()=>{
  const openings=[[0,20],[4,19.9],[25,30]]
  for(const detail of [0,1])for(const points of [
    [[-32,20],[32,20]],
    [[-32,20],[-6,20],[-4,20],[-4,20],[1,20],[6,20],[32,20]]
  ]){
    const wall=build(road('city_wall',points),detail,slope,openings)
    validate(wall,false)
    assert.ok(wall.pts.every(p=>p.material===14))
    for(const edge of [-32,-8,12,32])assert.ok(wall.pts.some(p=>p.x===edge))
    for(let i=0;i<wall.indices.length;i+=3){
      const xs=[0,1,2].map(j=>wall.pts[wall.indices[i+j]].x)
      assert.ok(Math.max(...xs)<=-8||Math.min(...xs)>=12,'an entire triangle must stay outside the opening')
    }
    const paving=build(road('footway',points),detail,slope,openings)
    assert.deepEqual(paving.vertices,build(road('footway',points),detail,slope).vertices)
  }
  const diagonal=road('city_wall',[[-16,-16],[16,16]])
  for(const d of [0,1]){
    const {pts}=build(diagonal,d,flat,[[0,0]])
    near(Math.min(...pts.map(p=>Math.abs((p.x+p.z)/Math.SQRT2))),8)
    const blocked=road('city_wall',[[0,0],[2,4]])
    assert.equal(build(blocked,d,flat,[[1,1]]).pts.length,0)
  }
})

test('wall has below-grade masonry, an outer parapet and alternating raised blocks',()=>{
  const g=x=>x*.11
  for(const points of [[[0,-20],[60,-20]],[[60,-20],[0,-20]]]){
    const r=road('city_wall',points)
    const high=build(r,1,g), far=build(r,0,g)
    validate(high,false)
    validate(far,false)
    assert.ok(high.pts.some(p=>p.y-g(p.x)<-1))
    const merlons=high.pts.filter(p=>p.y-g(p.x)>11.9)
    assert.ok(merlons.length>30&&merlons.every(p=>p.z< -20.6))
    assert.ok(far.pts.every(p=>p.y-g(p.x)<11.2))
    assert.ok(far.pts.length<high.pts.length*.1)
    assert.ok(new Set(high.pts.map(p=>p.color)).size>8)
  }
})

test('invalid or collapsed ways draw nothing and a failed sampler restores the writer',()=>{
  for(const r of [road('footway',[]),road('steps',[[0,0]]),road('trunk',[[1,1],[1,1]]),
    road('city_wall',[[0,0],[.01,0]]),road('residential',[[0,0],[1,0]],0),
    road('steps',[[0,0],[NaN,0]]),road('primary',[[0,0],[30,0]],Infinity)]){
    assert.equal(build(r).indices.length,0)
  }
  const m=new MeshBuilder()
  m.material=16
  assert.throws(()=>emitRoad(m,road('steps',[[0,0],[0,5]]),()=>{throw new Error('sample')},1,[]),/sample/)
  assert.equal(m.material,16)
})

test('straight street and wall fixtures have bounded mesh costs in both views',()=>{
  for(const [kind,width,budget] of [
    ['residential',6,950],['secondary',6.85,2000],['steps',1.8,5100],
    ['pedestrian',3,3100],['footway',1.8,300],['city_wall',2.5,4500]
  ]){
    const r=road(kind,[[0,0],[100,0]],width)
    const near=build(r,1,slope), far=build(r,0,slope)
    assert.ok(near.pts.length<=budget,`${kind} used ${near.pts.length} vertices for 100 m`)
    assert.ok(far.pts.length<=70)
  }
})
