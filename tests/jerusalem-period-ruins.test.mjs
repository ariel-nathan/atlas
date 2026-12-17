import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {MeshBuilder,VERTEX_STRIDE} from '../src/mesh.ts'
import {ll} from '../src/jerusalem/period.ts'
import period from '../src/jerusalem/periods/ruins.ts'

const issue=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0025.json',import.meta.url)))
const byId=new Map(period.landmarks.map(a=>[a.id.slice(6),a]))
function mesh(a){
  const m=new MeshBuilder()
  m.material=13
  a.build(m)
  assert.equal(m.material,13,a.id+' material')
  const data=m.build()
  assert.throws(()=>m.pop(),RangeError,a.id+' transform')
  return data
}
const models=new Map([...byId].map(([id,a])=>[id,mesh(a)]))

function segments(points,closed=false){
 const out=[]
 for(let i=1;i<points.length;i++)out.push([points[i-1],points[i]])
 if(closed)out.push([points.at(-1),points[0]])
 return out
}
function distance([x,z],[a,b],[c,d]){
 const dx=c-a,dz=d-b
 const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
 return Math.hypot(a+t*dx-x,b+t*dz-z)
}
function side([a,b],[c,d],[x,z]){
 return (c-a)*(z-b)-(d-b)*(x-a)
}
function gap([a,b],[c,d]){
 if(side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0)return 0
 return Math.min(distance(a,c,d),distance(b,c,d),distance(c,a,b),distance(d,a,b))
}
function inPolygon([x,z],points){
 let hits=0
 for(const [[a,b],[c,d]] of segments(points,true)){
   if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))hits++
 }
 return hits%2===1
}
function overlaps(a,b){
 if(inPolygon(a[0],b)||inPolygon(b[0],a))return true
 return segments(a,true).some(s=>segments(b,true).some(t=>gap(s,t)<.0001))
}
function nearest(point,segments){
 return Math.min(...segments.map(s=>distance(point,...s)))
}

function visit(id,fn){
  const {vertices:v}=models.get(id)
  for(let i=0;i<v.length;i+=VERTEX_STRIDE)fn(v[i],v[i+1],v[i+2],v,i)
}
function bounds(id,include=()=>true){
  const min=[Infinity,Infinity,Infinity],max=min.map(x=>-x)
  visit(id,(x,y,z,v,i)=>{
    if(!include(x,y,z,v,i))return
    for(const [j,value] of [x,y,z].entries()){
      min[j]=Math.min(min[j],value)
      max[j]=Math.max(max[j],value)
    }
  })
  assert.ok(Number.isFinite(min[0]),'no matching surface at '+id)
  return {min,max,span:max.map((x,j)=>x-min[j])}
}
function near(a,b,epsilon=.04){
  assert.ok(Math.abs(a-b)<epsilon,`${a} differs from ${b} by ≥ ${epsilon}`)
}

test('ATLAS-0025 covers one early sixth-century BCE scene within the registered bounds',()=>{
  assert.equal(period.issue,issue.id)
  assert.equal(period.id,issue.owner)
  assert.equal(period.year,-580)
  assert.equal(period.style,'iron')
  assert.equal(issue.from,'-0580-01-01')
  assert.equal(issue.until,'-0579-01-01')
  assert.equal(period.changes.length,3)
  assert.ok(period.name.length<=30)
  assert.equal(byId.size,17)
  assert.equal(period.landmarks.length,byId.size)
  const [[west,south,east,north]]=issue.bounds
  const [x0,z0]=ll(west,north),[x1,z1]=ll(east,south)
  function valid([x,z],r=0){
    assert.ok(x-r>=x0&&z-r>z0&&x+r<x1&&z+r<=z1)
    assert.ok(Math.max(Math.abs(x),Math.abs(z))+r<7800)
  }
  for(const a of period.landmarks){
    assert.ok(a.id.startsWith('ruins-')&&a.note.length>70)
    valid(ll(a.lon,a.lat),a.clear)
    assert.ok(a.range>a.clear&&Number.isFinite(a.yaw))
  }
  for(const s of [...period.zones,...period.routes])for(const p of s.points)valid(p)
  for(const pad of period.pads)for(const p of pad.outline)valid(p)
  for(const [id,x,z] of [
    ['givati',392,274],['terraces',469,365],['upper',481,415],['gihon',528,416],
    ['dam',379,750],['summit',423,-115],['ophel',483,164],['tower',79,65],
    ['broad-wall',75,112],['plaza',224,26],['west',-253,160],['quarry',-135,-162],
    ['silwan',674,316],['hinnom',-535,904],['moza',-6364,-1935],['ramat',-1351,4116],
    ['crest',415,366]
  ]){
    const {lon,lat}=byId.get(id),[u,v]=ll(lon,lat)
    assert.ok(Math.hypot(x-u,z-v)<.8,id)
  }
})

test('the native models replay with valid normals, finite geometry and no zero-area faces',()=>{
  let total=0
  for(const [id,{vertices:v,indices:f}] of models){
    const a=byId.get(id)
    const repeated=mesh(a)
    assert.deepEqual(v,repeated.vertices)
    assert.deepEqual(f,repeated.indices)
    assert.equal(f.length%3,0)
    assert.ok(f.length>3000&&f.length<100000,id)
    total+=f.length/3
    assert.ok(v.every(Number.isFinite),id)
    let lowest=Infinity
    visit(id,(x,y,z,v,i)=>{
      assert.ok(Math.hypot(x,z)<a.clear,id)
      lowest=Math.min(lowest,y)
      near(Math.hypot(v[i+3],v[i+4],v[i+5]),1,.00001)
      assert.ok([0,14,15].includes(v[i+9]))
    })
    assert.ok(lowest<0,id)
    for(let i=0;i<f.length;i+=3){
      const a=f[i]*10,b=f[i+1]*10,c=f[i+2]*10
      assert.ok(Math.max(a,b,c)<v.length,id)
      const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
      const l=v[c]-v[a],m=v[c+1]-v[a+1],n=v[c+2]-v[a+2]
      assert.ok(Math.hypot(y*n-z*m,z*l-x*n,x*m-y*l)>1e-5,id)
    }
  }
  assert.ok(total<150000)
})

test('housing is limited to four small pockets and all developed parcels are disjoint',()=>{
  const developed=period.zones.filter(z=>['ruin','village','dense','residential','suburb'].includes(z.use))
  const intact=developed.filter(z=>z.use!=='ruin')
  assert.equal(intact.length,4)
  for(const a of intact){
    assert.equal(a.floors,1)
    assert.ok(a.points.every(([x,z])=>z>3200||x< -6300||x>350&&x<460&&z>210&&z<365))
  }
  for(const [i,a] of developed.entries()){
    assert.ok(a.density>0&&a.density<1)
    for(const b of developed.slice(i+1))assert.ok(!overlaps(a.points,b.points),a.name+' / '+b.name)
  }
  for(const polygon of [...period.zones.map(a=>a.points),...period.pads.map(a=>a.outline)]){
    const lines=segments(polygon,true)
    for(let i=0;i<lines.length;i++){
      assert.notDeepEqual(lines[i][0],lines[i][1])
      for(let j=i+2;j<lines.length;j++){
        if(i===0&&j===lines.length-1)continue
        assert.ok(gap(lines[i],lines[j])>.0001,'crossed polygon')
      }
    }
  }
})

test('paths and wall traces avoid the modeled buildings and shoreline',()=>{
  const sites=[]
  for(const [id,a] of byId){
    const at=ll(a.lon,a.lat)
    let radius=0
    visit(id,(x,y,z)=>{radius=Math.max(radius,Math.hypot(x,z))})
    for(const s of sites)assert.ok(Math.hypot(at[0]-s.at[0],at[1]-s.at[1])>a.clear+s.clear)
    sites.push({id,at,radius,clear:a.clear})
  }
  const water=period.zones.find(z=>z.use==='water').points
  const edges=segments(water,true)
  const walls=period.routes.filter(a=>a.kind==='wall')
  for(const a of period.routes){
    const lines=segments(a.points)
    for(const s of sites)assert.ok(nearest(s.at,lines)>s.radius+a.width/2,a.name+' / '+s.id)
    for(const line of lines){
      assert.ok(!inPolygon(line[0],water)&&edges.every(t=>gap(line,t)>a.width/2))
      for(const b of walls)if(a!==b){
        for(const t of segments(b.points))assert.ok(gap(line,t)>(a.width+b.width)/2,a.name)
      }
    }
  }
})

test('Givʿati has separate burnt and paved rooms, including a tilted white floor',()=>{
  const slab=bounds('givati',(x,y,z)=>Math.abs(y-.073)<.001)
  near(slab.span[0],17)
  near(slab.span[2],10)
  let angled=false,charred=0
  visit('givati',(x,y,z,v,i)=>{
    if(x< -2&&z>0&&v[i+6]>.92&&Math.abs(v[i+4]-Math.cos(47*Math.PI/180))<.002)angled=true
    if(x>4&&z>0&&v[i+6]<.26)charred++
  })
  assert.ok(angled&&charred>20)
  assert.ok(bounds('givati').max[1]<3)
  assert.ok(bounds('summit').max[1]<3)
  assert.ok(bounds('crest').max[1]>3)
})

test('the apparently clean Room 17063 is small and sits a metre above Room 17049',()=>{
  const small=bounds('upper',(x,y,z,v,i)=>Math.abs(y-1.178)<.001&&v[i+6]>.88&&z>9)
  const lower=bounds('upper',(x,y,z)=>Math.abs(y-.18)<.001&&z< -9)
  near(small.span[0],2*Math.cos(.115)+1.2*Math.sin(.115))
  near(small.span[2],1.2*Math.cos(.115)+2*Math.sin(.115))
  near(small.max[1]-lower.max[1],1)
  assert.ok(small.min[2]>0&&lower.max[2]<0)
  const buttress=bounds('upper',(x,y)=>y>4&&x>4)
  assert.ok(buttress.max[1]<4.5)
})

test('the northern right angle overtops the stripped Broad Wall to its south',()=>{
  const corner=bounds('tower',(x,y)=>y>2.6)
  near(corner.max[1],7,.16)
  near(corner.span[0],12,.14)
  near(corner.span[2],8,.14)
  const old=bounds('broad-wall',(x,y)=>x< -10&&y>1.5)
  near(old.span[2],7,.1)
  assert.ok(bounds('broad-wall').max[1]<3.1)
  near(bounds('plaza').max[1],5,.15)
})

test('the catchment is lower than the spring and stays on the upstream side of the dam',()=>{
  const water=period.zones.filter(a=>a.use==='water')
  assert.equal(water.length,1)
  const pond=water[0],a=byId.get('dam'),[x,z]=ll(a.lon,a.lat)
  const pad=period.pads.find(q=>inPolygon([x,z],q.outline))
  assert.match(pond.name,/catchment/)
  assert.equal(pad.altitude,633)
  for(const point of pond.points){
    assert.ok(inPolygon(point,pad.outline))
    const [u,v]=point
    assert.ok((u-x)*Math.cos(-.19)-(v-z)*Math.sin(-.19)<-5)
  }
  visit('dam',(dx,y,dz)=>assert.ok(!inPolygon([x+dx,z+dz],pond.points)))
  near(bounds('dam').span[1],11,.25)
  for(const id of ['gihon','ramat']){
    const surface=bounds(id,(x,y,z,v,i)=>v[i+9]===15)
    assert.ok(surface.span[1]<.1&&surface.min[1]>0)
  }
})

test('the Silwan cap faces the valley and the two Ramat Raḥel courts use the expanded plan',()=>{
  const pyramid=bounds('silwan',(x,y,z)=>Math.abs(y-6.11)<.001&&Math.abs(x)<2.7&&Math.abs(z)<2.5)
  near(pyramid.span[0],5.3)
  near(pyramid.span[2],4.82)
  near(bounds('silwan').max[1]-pyramid.max[1],2.62)
  const entry=bounds('silwan',(x,y,z,v,i)=>x< -2&&v[i+6]<.24&&v[i+9]===14)
  near(entry.span[2],.68)
  near(entry.span[1],.75)
  const inner=bounds('ramat',(x,y,z,v,i)=>Math.abs(y-1.736)<.0005&&v[i+4]>.99999&&v[i+6]>.82)
  const east=bounds('ramat',(x,y,z,v,i)=>Math.abs(y-1.734)<.0005&&v[i+4]>.99999&&x>27)
  near(inner.span[0],30)
  near(inner.span[2],24)
  near(east.span[0],21)
  near(east.span[2],60)
  assert.ok(east.min[0]>inner.max[0])
  const deck=bounds('ramat',(x,y,z,v,i)=>Math.abs(y-1.66)<.0001&&Math.abs(z)>35.99&&v[i+4]>.99999)
  near(deck.span[0],84)
  near(deck.span[2],72)
  assert.ok(bounds('ramat').max[1]<14)
})
