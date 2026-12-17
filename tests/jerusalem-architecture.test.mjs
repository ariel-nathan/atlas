import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBuilder,VERTEX_STRIDE as step} from '../src/mesh.ts'
import {emitBuilding} from '../src/jerusalem/architecture.ts'

const rect=(w=12,d=9,x=0,z=0)=>[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]
const house={id:3,height:9,kind:'yes',points:rect()}
const court={
  id:9,kind:'apartments',height:10,
  points:[[0,0],[20,0],[20,12],[13,12],[13,8],[7,8],[7,12],[0,12],[0,0]],
  holes:[rect(3,5,2,3),[[15,3],[17,1],[19,3],[17,5],[15,3]].reverse()],
}

function geometry(b,detail=0,ground=()=>0) {
  const m=new MeshBuilder()
  emitBuilding(m,b,ground,detail)
  return m.build()
}

function triangles({vertices,indices}) {
  return Array.from({length:indices.length/3},(_,i)=>[0,1,2].map(k=>{
    const a=indices[3*i+k]*step
    assert.ok(a+step<=vertices.length)
    return vertices.subarray(a,a+step)
  }))
}
function inside([x,z],points) {
  let hit=false
  for(let i=0;i<points.length;i++){
    const [a,b]=points[i],[c,d]=points[(i+1)%points.length]
    if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))hit=!hit
  }
  return hit
}

function checkRoof(b,expected) {
  const shell=triangles(geometry(b))
  let area=0
  const inRoof=p=>inside(p,b.points)&&!(b.holes??[]).some(h=>inside(p,h))
  for(const [a,c,d] of shell){
    if(a[4]===0){
      // Sample either side of the wall and check its outward normal.
      const x=(a[0]+c[0]+d[0])/3,z=(a[2]+c[2]+d[2])/3
      assert.equal(inRoof([x+.02*a[3],z+.02*a[5]]),false)
      assert.equal(inRoof([x-.02*a[3],z-.02*a[5]]),true)
      continue
    }
    const projected=((d[0]-a[0])*(c[2]-a[2])-(d[2]-a[2])*(c[0]-a[0]))/2
    assert.ok(projected>0&&a[4]>0,'positive projected area and upward normal')
    area+=projected
    for(const [u,v] of [[.1,.1],[.8,.1],[.1,.8],[.33,.33]]){
      const at=k=>a[k]*(1-u-v)+c[k]*u+d[k]*v
      assert.ok(inRoof([at(0),at(2)]),'interior samples must lie on occupied ground')
    }
  }
  assert.ok(Math.abs(expected-area)<.0001,`expected ${expected} square metres, got ${area}`)
}

test('shell respects concave boundaries, simultaneous voids, closure and either winding',()=>{
  checkRoof(court,20*12-4*6-3*5-8)
  const copy=structuredClone(court)
  copy.points.reverse()
  copy.holes.forEach(h=>h.reverse())
  assert.deepEqual(geometry(copy,2),geometry(court,2))
  checkRoof({...house,points:[[0,0],[6,0],[8,3],[4,2],[2,5],[0,5]]},24)
  checkRoof({...house,points:[[0,0],[2,0],[2,0],[4,0],[4,3],[0,3],[0,0]]},12)
})

test('skewed and tiled roofs meet the actual corners, with the ridge included in height',()=>{
  const b={...house,id:9,kind:'house',points:[[0,0],[12,0],[12.4,9],[.4,9]]}
  checkRoof(b,108)
  const corners=triangles(geometry(b)).flat()
  assert.ok(corners.some(v=>v[9]===10&&v[4]>0&&v[4]<1))
  assert.equal(Math.max(...corners.map(v=>v[1])),b.height)
  for(const [x,z] of b.points){
    assert.ok(corners.some(v=>v[9]===10&&Math.hypot(v[0]-x,v[2]-z)<.00001))
  }
})

test('footings extend below grade, with a level roof registered to the lowest terrain contact',()=>{
  const b={...house,height:13.2,points:rect(14,11)}
  const ground=(x,z)=>-84+Math.abs(x-7)*.13+.21*z
  const v=triangles(geometry(b,0,ground)).flat()
  assert.ok(Math.min(...v.map(a=>a[1]))<ground(7,0)-.7)
  assert.ok(Math.abs(Math.max(...v.map(a=>a[1]))-(ground(7,0)+b.height))<.00001)
  assert.equal(new Set(v.filter(a=>a[4]>0).map(a=>a[1])).size,1)
  const steep=triangles(geometry({...b,height:4},0,(x,z)=>x*.5+z*.1)).flat()
  assert.ok(steep.filter(a=>a[4]>0).every(a=>a[1]>8.1))
})

test('each detail level retains the preceding geometry and fits ordinary building budgets',()=>{
  for(const b of [house,{...house,kind:'retail',height:7},{...house,kind:'apartments',points:rect(14,16),height:14},
    {...house,kind:'commercial',points:rect(28,22),height:32},{...house,kind:'house',id:9}]){
    const original=structuredClone(b)
    let last
    for(const detail of [0,1,2]){
      const mesh=geometry(b,detail)
      const n=mesh.vertices.length/step
      assert.ok(n>0&&n<=[60,200,1500][detail],`${b.kind} at level ${detail} used ${n} vertices`)
      if(last){
        assert.ok(mesh.vertices.length>last.vertices.length)
        for(const key of ['vertices','indices'])assert.deepEqual(mesh[key].slice(0,last[key].length),last[key])
      }
      assert.ok(mesh.vertices.every(Number.isFinite))
      for(const [a] of triangles(mesh))assert.ok(Math.abs(Math.hypot(a[3],a[4],a[5])-1)<1e-5)
      last=mesh
    }
    assert.deepEqual(b,original)
    assert.deepEqual(geometry(b,2),last)
  }
})

test('panels on an occupied terrace avoid the court even when the footprint centre is empty',()=>{
  const b={...house,points:rect(18,16),height:12,holes:[rect(5,5,6.5,5.5)]}
  const roof=triangles(geometry(b,2)).flat().filter(v=>v[1]>b.height)
  assert.ok(roof.length>0)
  for(const v of roof){
    assert.ok(inside([v[0],v[2]],b.points)&&!inside([v[0],v[2]],b.holes[0]))
  }
  const thin={...b,holes:[rect(16,14,1,1)]}
  assert.ok(triangles(geometry(thin,1)).flat().every(v=>v[1]<=thin.height))
})

test('street details face outward with warm night panes, balcony rails and projecting shop shades',()=>{
  const residential=triangles(geometry(house,2)).flat()
  assert.ok(residential.some(v=>v[9]===8))
  assert.ok(residential.some(v=>v[2]>10&&v[1]>3&&v[1]<5),'rail above street level')
  const market=triangles(geometry({...house,kind:'retail'},2))
  assert.ok(market.some(([a,b,c])=>[a,b,c].some(v=>v[2]>10)&&a[4]>.7&&a[5]>.1),'shop canopy slopes outward')
  const door=market.flat().filter(v=>v[2]>9.1&&v[1]<.1)
  assert.ok(door.length>0,'threshold on the long elevation')
})

test('writer state, malformed input and optional building tags are handled safely',()=>{
  const m=new MeshBuilder()
  m.material=5
  m.push(24,40,-3)
  for(const b of [{...house,points:[]},{...house,height:0},{...house,points:[[1,3],[0,3],[4,3]]},
    {...house,points:[[0,0],[1,1],[2,NaN]]},{...house,height:Infinity}]){
    emitBuilding(m,b,()=>0,2)
  }
  emitBuilding(m,house,()=>NaN,2)
  assert.equal(m.vertexCount,0)
  for(const detail of [0,1,2]){
    emitBuilding(m,{...house,kind:undefined},()=>-17,detail)
    assert.equal(m.material,5)
  }
  m.tri([0,0,0],[1,0,0],[0,1,0],0xffffff)
  const last=m.build().vertices.slice(-3*step)
  assert.deepEqual([...last.slice(0,3)],[24,40,-3])
  assert.equal(last[9],5)
  m.pop()
})

test('shared-cell generation gives each building its own vertex budget',()=>{
  const m=new MeshBuilder()
  const single=geometry(house,2)
  for(let i=0;i<3;i++)emitBuilding(m,house,()=>0,2)
  const all=m.build()
  for(let i=0;i<3;i++){
    const n=single.vertices.length
    assert.deepEqual(all.vertices.subarray(i*n,(i+1)*n),single.vertices)
  }
})

test('rotated U footprints stay compact without spanning the open end',()=>{
  const u=[[0,0],[12,0],[12,10],[8,10],[8,4],[4,4],[4,10],[0,10]]
  for(let i=0;i<16;i++){
    const c=Math.cos(i*.41),s=Math.sin(i*.41)
    const points=u.map(([x,z])=>[x*c-z*s,x*s+z*c])
    const b={...house,points}
    checkRoof(b,96)
    assert.ok(geometry(b).vertices.length/step<=60)
  }
})

// Use a Plan JSON or, after the geodata integration, its binary map.
const planPath=process.env.ATLAS_STREETS_PLAN
if(planPath)test('all mapped roof areas and per-building vertex distributions',async t=>{
  const {readFile}=await import('node:fs/promises')
  const data=await readFile(planPath)
  const {buildings}=planPath.endsWith('.bin')
    ? (await import('../src/jerusalem/map.ts')).decodePlan(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength))
    : JSON.parse(data.toString('utf8'))
  assert.ok(buildings.length)
  const area=p=>Math.abs(p.reduce((sum,[x,z],i)=>{
    const [u,v]=p[(i+1)%p.length]
    return sum+x*v-z*u
  },0))/2
  let worst=0,roofCount=0
  for(const detail of [0,1,2]){
    const sizes=[]
    for(let i=0;i<buildings.length;i+=30){
      const batch=buildings.slice(i,i+30),m=new MeshBuilder(),ends=[]
      for(const b of batch){
        const before=m.vertexCount
        emitBuilding(m,b,(x,z)=>8*Math.sin(x*.02)+z*.025,detail)
        sizes.push(m.vertexCount-before)
        ends.push(m.indexCount)
      }
      if(detail)continue
      const {vertices:v,indices}=m.build()
      let cursor=0
      for(const [j,b] of batch.entries()){
        const groundArea=area(b.points)-(b.holes??[]).reduce((sum,h)=>sum+area(h),0)
        let projected=0
        while(cursor<ends[j]){
          const a=indices[cursor++]*step,c=indices[cursor++]*step,d=indices[cursor++]*step
          if(v[a+4]===0)continue
          const s=((v[d]-v[a])*(v[c+2]-v[a+2])-(v[d+2]-v[a+2])*(v[c]-v[a]))/2
          assert.ok(s>0&&v[a+4]>0,`invalid triangle on ${b.id}`)
          projected+=s
          roofCount++
        }
        const difference=Math.abs(projected-groundArea)
        assert.ok(projected>0&&difference<=Math.max(.025,groundArea*.00025),`roof mismatch on ${b.id}`)
        worst=Math.max(worst,difference/groundArea)
      }
    }
    sizes.sort((a,b)=>a-b)
    const q=p=>sizes[Math.floor(p*sizes.length)]
    const mean=sizes.reduce((a,b)=>a+b,0)/sizes.length
    t.diagnostic(`Level ${detail} over ${sizes.length} buildings, mean ${mean.toFixed(2)}, median ${q(.5)}, p90 ${q(.9)}, maximum ${sizes.at(-1)}`)
  }
  t.diagnostic(`${roofCount} upward roof triangles. Worst area difference ${(100*worst).toFixed(4)}%`)
})
