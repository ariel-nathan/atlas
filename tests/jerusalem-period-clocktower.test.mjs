import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshBuilder,VERTEX_STRIDE as stride} from '../src/mesh.ts'
import {ll} from '../src/jerusalem/period.ts'
import scene from '../src/jerusalem/periods/clocktower.ts'

const issue=JSON.parse(readFileSync(new URL('../docs/issues/ATLAS-0017.json',import.meta.url),'utf8'))
const site=id=>scene.landmarks.find(l=>l.id==='clocktower-'+id)
const route=name=>scene.routes.find(t=>t.name===name)
const zone=name=>scene.zones.find(z=>z.name===name)
const development=scene.zones.filter(z=>['dense','residential','suburb','village','ruin'].includes(z.use))
const anchor=l=>ll(l.lon,l.lat)
function mesh(l){
  const m=new MeshBuilder()
  l.build(m)
  assert.equal(m.material,0,l.id)
  assert.throws(()=>m.pop(),RangeError,l.id)
  return m.build()
}
function orient([x,y],[u,v],[a,b]){
  return (u-x)*(b-y)-(v-y)*(a-x)
}
// Touching edges shared between neighboring blocks are intentional.
function contains(point,P){
  let inside=false
  for(let i=0;i<P.length;i++){
    const a=P[i],b=P[(i+1)%P.length],o=orient(a,b,point)
    if(Math.abs(o)<1e-8&&point.every((v,j)=>(v-a[j])*(v-b[j])<=0))return false
    if((a[1]>point[1])!==(b[1]>point[1])&&(o>0)===(b[1]>a[1]))inside=!inside
  }
  return inside
}
function crosses(a,b,c,d){
  return orient(a,b,c)*orient(a,b,d)<0&&orient(c,d,a)*orient(c,d,b)<0
}
const edges=P=>P.map((p,i)=>[p,P[(i+1)%P.length]])
const intersect=(P,Q)=>edges(P).some(([a,b])=>edges(Q).some(([c,d])=>crosses(a,b,c,d)))
function distance([x,y],[a,b],[c,d]){
  const u=c-a,v=d-b
  const t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v)))
  return Math.hypot(x-a-u*t,y-b-v*t)
}
function separation(a,b,c,d){
  if(crosses(a,b,c,d))return 0
  return Math.min(distance(a,c,d),distance(b,c,d),distance(c,a,b),distance(d,a,b))
}

test('1912 is an independent Jerusalem record within its registered bounds',()=>{
  assert.equal(scene.id,issue.owner)
  assert.equal(scene.issue,issue.id)
  assert.equal(scene.year,1912)
  assert.equal(issue.from,'1912-01-01')
  assert.equal(issue.until,'1913-01-01')
  assert.equal(scene.style,'late-ottoman')
  assert.equal(scene.changes.length,3)
  assert.ok(scene.name.length<=30)
  const [w,s,e,n]=issue.bounds[0],[x0,z0]=ll(w,n),[x1,z1]=ll(e,s)
  const points=[...scene.landmarks.map(anchor),...scene.pads.flatMap(p=>p.outline),
    ...[...scene.routes,...scene.zones,...scene.buildings].flatMap(f=>f.points)]
  for(const [x,z] of points)assert.ok(x>=x0&&x<x1&&z>z0&&z<=z1)
  for(const group of [scene.zones,scene.routes,scene.landmarks]){
    assert.equal(new Set(group.map(f=>f.name)).size,group.length)
  }
  assert.equal(new Set(scene.landmarks.map(l=>l.id)).size,scene.landmarks.length)
  for(const t of scene.routes){
    assert.ok(t.points.length>=2&&t.width>0,t.name)
    for(let i=1;i<t.points.length;i++)assert.notDeepEqual(t.points[i-1],t.points[i],t.name)
    if(t.kind==='wall')assert.ok(t.height>0,t.name)
  }
})

test('developed blocks and individual footprints share boundaries without overlapping',()=>{
  for(const z of [...scene.zones,...scene.buildings]){
    assert.ok(z.points.length>=3&&!intersect(z.points,z.points),z.name)
    for(const [a,b] of edges(z.points))assert.notDeepEqual(a,b,z.name)
  }
  for(const z of development)assert.ok(z.density>0&&z.density<=1&&z.floors>=1,z.name)
  for(const b of scene.buildings)assert.ok(b.height>0&&['tiled','stone'].includes(b.kind))
  const parcels=[...development,...scene.buildings]
  for(let i=0;i<parcels.length;i++)for(let j=0;j<i;j++){
    const A=parcels[i].points,B=parcels[j].points
    const overlap=A.some(p=>contains(p,B))||B.some(p=>contains(p,A))||intersect(A,B)
    assert.ok(!overlap,(parcels[i].name??i)+' and '+(parcels[j].name??j))
  }
})

test('street widths, tracks and wall traces clear all individually planned building footprints',()=>{
  for(const {points} of scene.buildings)for(const t of scene.routes){
    for(let i=1;i<t.points.length;i++){
      const a=t.points[i-1],b=t.points[i]
      assert.ok(!contains(a,points)&&!contains(b,points),t.name)
      for(const [c,d] of edges(points)){
        assert.ok(separation(a,b,c,d)>=t.width/2,t.name)
      }
    }
  }
})

test('Siloam has one small upper pool and a filled lower garden, while Mamilla retains a dry masonry bed',()=>{
  const pool=zone('Upper Pool of Siloam'),garden=zone('Birket el-Hamra, filled lower pool')
  const dry=zone('Mamilla winter basin'),stop=site('mamilla')
  const length=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1])
  for(const [z,x,y,long,short] of [[pool,343,683.5,52*.3048,19*.3048],[dry,-983.5,-108,97*.9144,64*.9144]]){
    const P=z.points
    assert.equal(P.length,4)
    for(let i=0;i<2;i++){
      const a=P[i],b=P[i+2]
      assert.ok(Math.hypot((a[0]+b[0])/2-x,(a[1]+b[1])/2-y)<1,z.name)
    }
    const lengths=edges(P).map(([a,b])=>length(a,b)).sort((a,b)=>a-b)
    for(let i=0;i<4;i++)assert.ok(Math.abs(lengths[i]-(i<2?short:long))<.1,z.name)
  }
  assert.equal(pool.use,'water')
  assert.equal(garden.use,'garden')
  assert.ok(contains([375,737],garden.points))
  assert.ok(pool.points[2][0]>pool.points[1][0]&&pool.points[2][1]-pool.points[1][1]>14)
  const otherWater=scene.zones.filter(z=>z.use==='water'&&z!==pool)
  for(const z of [...otherWater,pool])for(const bank of [garden,dry]){
    assert.ok(!intersect(z.points,bank.points))
    assert.ok(!z.points.some(p=>contains(p,bank.points))&&!bank.points.some(p=>contains(p,z.points)))
  }
  assert.equal(dry.use,'open')
  assert.equal(stop.name,'Mamilla Pool')
  assert.ok(length(anchor(stop),[-983.5,-108])<.1)
  assert.equal(route('Mamilla basin rim'),undefined,'avoid a duplicate draped wall through the steps')
  assert.ok(Math.abs(dry.points[1][1]-dry.points[0][1]-7)<.1)
  const bed=scene.pads.find(p=>contains(anchor(stop),p.outline))
  assert.equal(bed.altitude,768)
  assert.equal(stop.footing(0,0),0)
  assert.ok(stop.footing(60,0)>5)
})

test('the dry bed, southern stairs and masonry courses stand clear of the 10 m terrain',()=>{
  const stop=site('mamilla'),[x,z]=anchor(stop),{vertices:v}=mesh(stop)
  const yaw=Math.atan2(7,88.4),c=Math.cos(yaw),s=Math.sin(yaw)
  // Interpolate the two triangles on either side of the grid diagonal.
  // The centre pad is level with the local origin of the landmark.
  function ground(u,w){
    const a=Math.floor((u+x)/10)*10-x,b=Math.floor((w+z)/10)*10-z
    const fx=(u-a)/10,fz=(w-b)/10,diag=1-fx-fz,h=stop.footing
    if(diag>=0)return diag*h(a,b)+fx*h(a+10,b)+fz*h(a,b+10)
    return -diag*h(a+10,b+10)+(1-fz)*h(a+10,b)+(1-fx)*h(a,b+10)
  }
  const steps=[new Map(),new Map()]
  let floor=Infinity,crest=0,roof=0
  for(let i=0;i<v.length;i+=stride){
    const u=v[i],y=v[i+1],w=v[i+2],east=c*u+s*w,south=c*w-s*u
    const edge=Math.max(Math.abs(east)-44.35,Math.abs(south)-29.26)
    if(edge<0&&v[i+4]>.6)assert.ok(y>ground(u,w)+.04,'buried lining at '+u+', '+w)
    if(edge<-14&&v[i+4]>.95)floor=Math.min(floor,y)
    if(Math.abs(edge)<2)crest=Math.max(crest,y)
    if(Math.hypot(u-91.9,w+58.3)<4)roof=Math.max(roof,y)
    if(Math.abs(east)>40&&Math.abs(east)<44.34&&south>19&&south<28.5&&v[i+4]>.999&&y>2.4&&y<5.8){
      const flight=steps[Number(east>0)],height=Math.round(y*100)
      if(!flight.has(height))flight.set(height,[])
      flight.get(height).push(east)
    }
  }
  assert.ok(Math.abs(crest-floor-19*.3048)<.1)
  assert.ok(roof>17&&roof<19)
  for(const [i,stairs] of steps.entries()){
    const widths=Array.from(stairs.values(),tread=>Math.max(...tread)-Math.min(...tread))
    const expected=(i?7:5.5)*.3048
    assert.ok(widths.filter(w=>Math.abs(w-expected)<.21).length>=17)
  }
})

test('the outer bank and grave markers clear the complete widths of nearby routes',()=>{
  const stop=site('mamilla'),[x,z]=anchor(stop),{vertices:v,indices:f}=mesh(stop)
  const nearby=scene.routes.flatMap(t=>t.points.slice(1).map((b,i)=>({
    a:t.points[i],b,radius:Math.hypot(t.width/2,.4),name:t.name
  }))).filter(({a,b,radius})=>distance([x,z],a,b)<120+radius)
  assert.ok(nearby.some(t=>t.name==='Mamilla Road'))
  for(let i=0;i<f.length;i+=3){
    const triangle=[0,1,2].map(j=>[v[f[i+j]*stride]+x,v[f[i+j]*stride+2]+z])
    for(const t of nearby){
      for(const [a,b] of edges(triangle)){
        if(a[0]===b[0]&&a[1]===b[1])continue
        assert.ok(separation(t.a,t.b,a,b)>t.radius,t.name)
      }
    }
  }
})

test('full road widths and end caps stay clear of water, masonry rims and filled basins',()=>{
  // The half-metre reserve covers the water cap (0.325 m across, 0.2 m
  // beyond a corner). Allow separately for wider dry masonry courses.
  const banks=scene.zones.filter(z=>z.use==='water').map(z=>[z,.5])
  // The new model includes a sloping outer apron, up to 7.55 m from the
  // opening in either axis. Reserve the full diagonal at a mitred corner.
  banks.push([zone('Mamilla winter basin'),7.6*Math.SQRT2],
    [zone('Sultan’s Pool, partly filled'),route('Sultan’s Pool retaining course').width/2+.1],
    [zone('Birket el-Hamra, filled lower pool'),0],[zone('Birket Isra’in, partially filled'),0])
  for(const t of scene.routes.filter(t=>t.kind!=='wall')){
    // Enclose the corners of every surfaced segment, including its join.
    const radius=Math.hypot(t.width/2,.4)
    for(let i=1;i<t.points.length;i++){
      const a=t.points[i-1],b=t.points[i]
      for(const [z,margin] of banks){
        const label=t.name+' segment '+(i-1)+' at '+z.name
        assert.ok(!contains(a,z.points)&&!contains(b,z.points),label)
        for(const [c,d] of edges(z.points))assert.ok(separation(a,b,c,d)>radius+margin,label)
      }
    }
  }
  const fork=route('South of the old pool').points,main=route('Southern plateau path').points
  assert.ok(main.some(([x,z])=>x===fork[0][0]&&z===fork[0][1]))
  assert.deepEqual(main.at(-1),fork.at(-1))
  assert.ok(route('To the spring of Siloam').points.some(([x,z])=>x===fork.at(-1)[0]&&z===fork.at(-1)[1]))
})

test('the gateways, station, ridge roads and agricultural settlements occupy different parts of the plan',()=>{
  const wall=scene.routes.filter(t=>t.kind==='wall')
  for(const gate of ['new','flower','lions','zion','damascus','dung']){
    const [x,z]=anchor(site(gate))
    const adjacent=wall.flatMap(t=>[t.points[0],t.points.at(-1)]).filter(([a,b])=>Math.hypot(a-x,b-z)<23)
    assert.equal(adjacent.length,2,gate)
  }
  const arch=route('Bab al-Khalil'),opening=route('The 1898 opening')
  assert.ok(arch.points.some(([x,z])=>x===-327.4&&z===41.2))
  assert.ok(opening.width>2*arch.width)
  const gap=opening.points.filter(([x])=>x>=-335&&x<=-325)
  assert.ok(gap.length===2&&gap.every(([,z])=>z>=59&&z<65))
  const rail=route('Jaffa railway'),station=anchor(site('station'))
  assert.ok(rail.points[0][1]<station[1]&&rail.points[1][0]<station[0])
  assert.ok(rail.points.at(-1)[0]<-7000&&rail.points.at(-1)[1]>4000)
  assert.ok(contains(anchor(site('cottages')),zone('Mishkenot range').points))
  assert.ok(scene.pads.some(p=>p.altitude===747&&contains(station,p.outline)))
  const court=zone('Haram al-Sharif')
  assert.deepEqual(scene.pads.find(p=>p.altitude===739)?.outline,court.points)
  for(const id of ['rock','aqsa','porticoes'])assert.ok(contains(anchor(site(id)),court.points))
  assert.ok(contains([273,36],zone('Maghrebi Quarter').points))
  assert.equal(zone('Maghrebi Quarter').use,'dense')
  for(const s of ['hurva','tiferet'])assert.ok(contains(anchor(site(s)),zone('Houses around the synagogues').points))
  for(const name of ['Bukharan courtyards','Mea Shearim rows','Yemin Moshe','Sheikh Jarrah','Rephaim colony']){
    assert.ok(development.includes(zone(name)),name)
  }
  assert.ok(development.filter(z=>z.use==='village').length>=15)
  assert.ok(contains(anchor(site('plots')),zone('First Givat Shaul plots').points))
  assert.ok(zone('Bukharan courtyards').density<zone('Mea Shearim rows').density)
})

test('each landmark builds repeatable indexed surfaces with stone, a skirt and balanced transforms',t=>{
  let count=0,triangles=0,bytes=0
  for(const l of scene.landmarks){
    const data=mesh(l),{vertices:v,indices:f}=data,n=v.length/stride
    assert.deepEqual(data,mesh(l),l.id)
    assert.ok(n>500&&n<=45000&&f.length%3===0,l.id)
    assert.ok(v.every(Number.isFinite)&&f.every(i=>i<n),l.id)
    let stone=false,bottom=Infinity,top=-Infinity
    for(let i=0;i<v.length;i+=stride){
      bottom=Math.min(bottom,v[i+1])
      top=Math.max(top,v[i+1])
      if(v[i+9]===14)stone=true
      for(let j=6;j<9;j++)assert.ok(v[i+j]>=0&&v[i+j]<=1,l.id)
      assert.ok(Math.abs(Math.hypot(v[i+3],v[i+4],v[i+5])-1)<1e-5,l.id)
    }
    for(let i=0;i<f.length;i+=3){
      const a=f[i]*stride,b=f[i+1]*stride,c=f[i+2]*stride
      const ux=v[b]-v[a],uy=v[b+1]-v[a+1],uz=v[b+2]-v[a+2]
      const vx=v[c]-v[a],vy=v[c+1]-v[a+1],vz=v[c+2]-v[a+2]
      const area=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)
      assert.ok(area>1e-9,l.id+' triangle '+(i/3))
    }
    assert.ok(stone&&bottom<0&&top>5&&l.range>top*2&&l.clear>0,l.id)
    triangles+=f.length/3
    count+=n
    bytes+=v.byteLength+f.byteLength
  }
  assert.ok(count<300000)
  t.diagnostic(scene.landmarks.length+' landmarks, '+count+' vertices, '+triangles+' triangles, '+bytes+' bytes')
})

test('the four raised clock faces, lead dome and early station roof are present',()=>{
  const v=mesh(site('jaffa')).vertices
  const faces=new Set()
  let top=0
  for(let i=0;i<v.length;i+=stride){
    top=Math.max(top,v[i+1])
    const dial=Math.round(v[i+6]*255)===230&&Math.round(v[i+7]*255)===216&&Math.round(v[i+8]*255)===183
    if(dial&&v[i+1]>18&&v[i+1]<20.1){
      // Reverse the 45° rotation of the gatehouse around the diagonal threshold.
      const x=(v[i]-v[i+2])*Math.SQRT1_2+3.24
      const z=(v[i]+v[i+2]-8.3)*Math.SQRT1_2-2.81
      faces.add(Math.abs(x)>Math.abs(z) ? (x>0?'E':'W') : (z>0?'S':'N'))
    }
  }
  assert.ok(top>24&&top<26)
  assert.deepEqual(faces,new Set(['E','W','S','N']))
  const drum=mesh(site('rock')).vertices
  let grey=0
  for(let i=0;i<drum.length;i+=stride){
    if(drum[i+1]>26&&drum[i+1]<34&&drum[i+6]<drum[i+7]&&drum[i+7]<drum[i+8])grey++
  }
  assert.ok(grey>200)
  const roof=mesh(site('station')).vertices
  let flat=0
  for(let i=0;i<roof.length;i+=stride){
    assert.ok(roof[i+1]<11)
    if(roof[i+1]>10.58&&roof[i+4]>.9999)flat++
  }
  assert.ok(flat>=4)
})

test('gate thresholds and roof centres agree with the finer historical controls',()=>{
  // Project metres, with modern checks for surviving sites and separate
  // controls on the 1936 plan for the old porch and the square fountain.
  const controls=[
    ['jaffa',-327.4,41.2,1],['new',-455.7,-255.6,2],['flower',254,-661,2],
    ['lions',561,-426,2],['damascus',-59,-514,3],['zion',-129,459.5,2],
    ['dung',301,240,2],['rock',407,-112.8,1],['hurva',36,186,2],
    ['tiferet',125.2,179.6,2],['muristan',-101,-53,3],['redeemer',-41.3,-98.9,2],
    ['dormition',-187,532,3],['montefiore',-643.3,606.3,2],['cottages',-576.8,662.3,4],
    ['trinity',-769.6,-505.4,2],['magdalene',933.8,-211.3,2],['station',-600,1116,5]
  ]
  for(const [id,x,z,r] of controls){
    const [u,v]=anchor(site(id))
    assert.ok(Math.hypot(x-u,z-v)<r,id)
  }
  const [mx,mz]=anchor(site('montefiore')),[cx,cz]=anchor(site('cottages'))
  assert.ok(cx>mx+60&&cz>mz)
  assert.ok(contains([395,176],zone('Orchard inside the south-east wall').points))
})

// Cut a horizontal slice of the actual mesh. Every triangle crossing the
// slice contributes one edge. Test both turns through those edges so a
// solid stone blocking a nominally open arch cannot pass a trace-only test.
function clearance(id,routes,y){
  const l=site(id),[x,z]=anchor(l),{vertices:v,indices:f}=mesh(l)
  let min=Infinity
  for(let i=0;i<f.length;i+=3){
    const cut=[]
    for(let j=0;j<3;j++){
      const a=f[i+j]*stride,b=f[i+(j+1)%3]*stride
      if((v[a+1]<y)===(v[b+1]<y))continue
      const t=(y-v[a+1])/(v[b+1]-v[a+1])
      cut.push([x+v[a]+(v[b]-v[a])*t,z+v[a+2]+(v[b+2]-v[a+2])*t])
    }
    if(cut.length!==2)continue
    const [c,d]=cut
    for(const {points} of routes)for(let k=1;k<points.length;k++){
      const a=points[k-1],b=points[k]
      if(crosses(a,b,c,d))return 0
      min=Math.min(min,distance(c,a,b),distance(d,a,b))
      if(Math.hypot(d[0]-c[0],d[1]-c[1])>1e-8)min=Math.min(min,distance(a,c,d),distance(b,c,d))
    }
  }
  return min
}

test('both angled passages and the 1898 carriage opening stay clear at street height',()=>{
  const west=[route('Bab al-Khalil')],south=[route('East toward the Dung Gate'),route('From the Dung Gate to the valley')]
  for(const y of [.67,1.92]){
    for(const [id,roads,width] of [['jaffa',west,.68],['dung',south,.61],
      ['jaffa',[route('The 1898 opening')],3.4],['court',[route('The 1898 opening')],3.4]]){
      const gap=clearance(id,roads,y)
      assert.ok(Number.isFinite(gap)&&gap>width,id+' at '+y+' m has '+gap+' m clearance')
    }
  }
})
