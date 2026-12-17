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
  assert.ok(scene.pads.some(p=>p.altitude===753.814&&contains(station,p.outline)))
  const court=zone('Haram al-Sharif')
  assert.deepEqual(scene.pads.find(p=>p.altitude===739)?.outline,court.points)
  for(const id of ['rock','aqsa','porticoes'])assert.ok(contains(anchor(site(id)),court.points))
  assert.ok(contains([273,36],zone('Maghrebi Quarter').points))
  assert.equal(zone('Maghrebi Quarter').use,'dense')
  for(const s of ['hurva','tiferet'])assert.ok(contains(anchor(site(s)),zone('Houses around the synagogues').points))
  for(const name of ['Bukharan courtyards','Mea Shearim rows','Yemin Moshe','Sheikh Jarrah']){
    assert.ok(development.includes(zone(name)),name)
  }
  assert.ok(development.filter(z=>z.use==='village').length>=15)
  assert.ok(contains(anchor(site('assembly')),zone('The school compound').points))
  assert.ok(contains(anchor(site('plots')),zone('First Givat Shaul plots').points))
  assert.ok(zone('Bukharan courtyards').density<zone('Mea Shearim rows').density)
})

test('each landmark builds repeatable indexed surfaces with stone, a skirt and balanced transforms',t=>{
  let count=0,triangles=0,bytes=0,terminal=0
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
    if(['station','shed','assembly','khan','houses'].includes(l.id.slice(11)))terminal+=n
    bytes+=v.byteLength+f.byteLength
  }
  const north=['damascus','shurbaji','paulus','lot'].reduce((n,id)=>n+mesh(site(id)).vertices.length/stride,0)
  assert.ok(count-terminal-north<300000&&terminal<55000&&north<46000)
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
    if(roof[i+1]>9.71&&roof[i+4]>.9999)flat++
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
    ['trinity',-769.6,-505.4,2],['magdalene',933.8,-211.3,2],['station',-617,1059,3],['shed',-659,1002,2],
    ['assembly',-706.1,1101.2,2],['khan',-585,950,5]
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

test('the terminal, wheels, station width and independent elevation control share a single alignment',()=>{
  // ll() estimates the anchor. The exact tangent coordinates after WGS84
  // projection are used by the tracks and mesh in the integrated model.
  const [u,v]=anchor(site('station')),X=-617,Z=1059,C=Math.cos(.062),S=Math.sin(.062)
  assert.ok(Math.hypot(u-X-.04551,v-Z-.01923)<.0001)
  const local=([x,z])=>[C*(x-X)-S*(z-Z),S*(x-X)+C*(z-Z)]
  const world=(x,z)=>[X+C*x+S*z,Z-S*x+C*z]
  const pad=scene.pads.find(p=>p.altitude===753.814)
  assert.ok(contains(anchor(site('station')),pad.outline))
  assert.ok(contains(anchor(site('shed')),pad.outline))
  const through=route('Jaffa railway').points
  for(const p of through.slice(0,4))assert.ok(Math.abs(local(p)[0]+9.8)<.001)
  const main=mesh(site('station')).vertices,contacts=new Set()
  let west=100,east=-100,north=100,south=-100,max=0
  for(let i=0;i<main.length;i+=stride){
    const [x,z]=local([X+main[i],Z+main[i+2]]),y=main[i+1]
    if(main[i+9]===14&&Math.abs(y-9.68)<.001){
      west=Math.min(west,x)
      east=Math.max(east,x)
      north=Math.min(north,z)
      south=Math.max(south,z)
    }
    if(x<-8.25){
      max=Math.max(max,Math.abs(x+9.8))
      assert.ok(contains(world(x,z),pad.outline))
      if(Math.abs(y-.215)<.0001){
        const side=Math.sign(x+9.8)
        assert.ok(Math.abs(x+9.8-side*.533)<.068)
        contacts.add(side+':'+Math.round(z*100))
      }
    }
  }
  assert.ok(Math.abs(east-west-8.2)<.01&&Math.abs(south-north-8.3)<.01)
  assert.ok(max>1.3&&max<=1.401)
  // Two passenger coaches on the platform road.
  assert.equal(contacts.size,16)
  for(const z of [-1195,-1057,-361,-223,223,361,1057,1195]){
    for(const side of [-1,1])assert.ok(contacts.has(side+':'+z))
  }
  // Reverse the turntable rotation separately from the yard. One leading
  // axle, three coupled axles and four under the tender ride on the deck.
  const deck=mesh(site('shed')).vertices,c=Math.cos(.56),s=Math.sin(.56)
  const drivers=new Set(),heads=new Set()
  for(let i=0;i<deck.length;i+=stride){
    const rail=Math.abs(deck[i+1]-.2215)<.00001
    if(!rail&&Math.abs(deck[i+1]-.221)>.00001)continue
    const u=deck[i]*C-deck[i+2]*S,v=deck[i]*S+deck[i+2]*C
    const x=u*c-v*s,z=u*s+v*c+5.58,side=Math.sign(x)
    if(rail){
      heads.add(Math.round(1000*x))
      continue
    }
    assert.ok(Math.abs(x-side*.533)<.068)
    drivers.add(side+':'+Math.round(z*100))
  }
  // Gauge is the gap between running faces. The 66 mm head is external.
  assert.deepEqual(heads,new Set([-566,-500,500,566]))
  assert.equal(drivers.size,16)
  for(const z of [32,186,313,440,737,835,1031,1129]){
    for(const side of [-1,1])assert.ok(drivers.has(side+':'+z))
  }
  assert.ok(distance(world(-9.8,0),...through.slice(0,2))<.001)
  for(const [x,z] of [[-618,1454],[-1500,1981],[-2748,3221],[-3822,3297],[-6620,3341]]){
    let best=Infinity
    for(let i=1;i<through.length;i++)best=Math.min(best,distance([x,z],through[i-1],through[i]))
    assert.ok(best<8,'railway alignment at '+[x,z])
  }
})

test('both approaches, the station platform road and colony clear the raised masonry',()=>{
  for(const [id,name] of [
    ['station','Branch to the station'],['khan','Branch to the station'],
    ['assembly','Rephaim road'],['assembly','Old Bethlehem road'],['houses','Colony cross lane'],
    ['shed','Jaffa railway'],['shed','Station siding'],['shed','Turntable lead'],
    ['hotel','The 1898 opening'],['jaffa','The 1898 opening'],
    ['court','The 1898 opening'],['jaffa','Bab al-Khalil'],['redeemer','Beside the Lutheran hospice']
  ]){
    const t=route(name)
    for(const y of [.64,1.73]){
      assert.ok(clearance(id,[t],y)>t.width/2,id+' over '+name)
    }
  }
  const terrace=scene.pads.find(p=>p.altitude===770.58)
  assert.ok(Math.abs(terrace.altitude-2528.2*.3048)<.02)
  for(const id of ['jaffa','hotel'])assert.ok(contains(anchor(site(id)),terrace.outline))
  for(const name of ['The 1898 opening','Bab al-Khalil']){
    const t=route(name)
    for(const [x,z] of t.points){
      assert.ok(contains([x,z],terrace.outline))
      assert.ok(edges(terrace.outline).every(([a,b])=>distance([x,z],a,b)>t.width/2))
    }
  }
})

test('five approaches clear the market fountain, and the bell tower rises at the southwest corner',()=>{
  const west=route('Muristan north and south').points,east=route('Muristan east walk').points
  assert.deepEqual(west[2],east[0])
  assert.deepEqual(west[4],east.at(-1))
  const loop=[...east,west[3]]
  assert.ok(contains(anchor(site('muristan')),loop))
  for(const [arm,i] of [['northeast',1],['east shops',2],['southeast',4]]){
    assert.deepEqual(route('Muristan '+arm).points[0],east[i])
  }
  for(const t of scene.routes.filter(t=>t.name.startsWith('Muristan '))){
    for(const id of ['muristan','redeemer'])for(const y of [.064,.64,1.73,2.36]){
      assert.ok(clearance(id,[t],y)>Math.hypot(t.width/2,.4),id+' over '+t.name)
    }
  }
  const belfry=mesh(site('redeemer')).vertices
  let crest=0
  for(let i=0;i<belfry.length;i+=stride){
    crest=Math.max(crest,belfry[i+1])
    if(belfry[i+1]>45.16)assert.ok(Math.hypot(belfry[i]+16.6,belfry[i+2]-4.05)<.3)
  }
  assert.ok(Math.abs(crest-45.5)<.15)
})

test('the Dung Gate orchard path joins the southern lanes without a doubled approach',()=>{
  const fork=route('Orchard lane to the Dung Gate')
  const meets=(name,p)=>route(name).points.some(q=>p.every((u,i)=>u===q[i]))
  assert.ok(meets('Southern Maghrebi courts',fork.points[0]))
  assert.ok(meets('East toward the Dung Gate',fork.points.at(-1)))
  for(const name of ['Valley street','Southern Maghrebi courts',fork.name,'East toward the Dung Gate']){
    const t=route(name)
    for(let i=1;i<t.points.length-1;i++){
      const [[a,b],[x,z],[c,d]]=t.points.slice(i-1,i+2)
      assert.ok((x-a)*(c-x)+(z-b)*(d-z)>0,name+' turns back at '+[x,z])
    }
    for(const wall of scene.routes.filter(q=>q.kind==='wall')){
      for(let i=1;i<t.points.length;i++)for(let j=1;j<wall.points.length;j++){
        const gap=separation(t.points[i-1],t.points[i],wall.points[j-1],wall.points[j])
        assert.ok(gap>(t.width+wall.width)/2,t.name+' by '+wall.name)
      }
    }
  }
})

test('the five front bays span an open passage in the Grand New Hotel',()=>{
  const hotel=site('hotel'),[x,z]=anchor(hotel),v=mesh(hotel).vertices
  assert.ok(Math.hypot(x+278,z-20)<.1)
  const c=Math.cos(.09),s=Math.sin(.09),ends=new Set(),fabric=[0,0]
  for(let i=0;i<v.length;i+=stride){
    const u=v[i]*c-v[i+2]*s,w=v[i]*s+v[i+2]*c
    // Four canvas awnings descend to their outer valances.
    if(Math.abs(v[i+4]-Math.cos(.357))<.001){
      if(w>7&&Math.abs(v[i+1]-2.62)<.02)fabric[0]++
      if(w<5&&Math.abs(v[i+1]-3.41)<.02)fabric[1]++
    }
    if(Math.abs(w-5.795)<.005&&Math.abs(v[i+1]-9.096)<.005)ends.add(Math.round(u*100))
  }
  assert.deepEqual(fabric,[8,8])
  const balcony=[...ends].sort((a,b)=>a-b)
  assert.equal(balcony.length,10)
  for(let i=0;i<10;i+=2)assert.ok(balcony[i+1]-balcony[i]>=275)
  const alley=route('Passage beneath the Grand New Hotel')
  assert.ok(route('Hotel lane').points.some(q=>q.every((u,i)=>u===alley.points.at(-1)[i])))
  const road=route('The 1898 opening')
  const gap=Math.min(...road.points.slice(1).map((p,i)=>distance(alley.points[0],road.points[i],p)))
  assert.ok(Math.abs(gap-road.width/2)<alley.width*.09)
  for(const t of [alley,route('Hotel lane'),road])for(const y of [.07,.64,1.73,2.36,3.27]){
    assert.ok(clearance('hotel',[t],y)>Math.hypot(t.width/2,.4),t.name)
  }
  for(const [a,b,feet] of [[-266,-11,2537],[-287,-42,2540]]){
    const pad=scene.pads.find(p=>contains([a,b],p.outline))
    assert.ok(Math.abs(pad.altitude-feet*.3048)<.02)
  }
})

test('the recessed façade and both turns at Bab al-Amud match the historical street axes',()=>{
  const gate=site('damascus'),[x,z]=anchor(gate),v=mesh(gate).vertices
  const c=Math.cos(.73),s=Math.sin(.73)
  const local=([x,z])=>[c*(x+61.6)-s*(z+517),s*(x+61.6)+c*(z+517)]
  const at=(u,w)=>[-61.6+c*u+s*w,-517-s*u+c*w]
  const outer=route('Apron below the Nablus road'),passage=route('Damascus Gate passage'),city=route('Inside Bab al-Amud')
  assert.deepEqual(outer.points.at(-1),passage.points[0])
  assert.deepEqual(city.points[0],passage.points.at(-1))
  for(const name of ['Valley street','Damascus Gate to the bazaars'])assert.deepEqual(city.points.at(-1),route(name).points[0])
  for(const [i,[u,w]] of [[0,0],[0,5.98],[8.5,5.98],[8.5,17],[8.5,20]].entries()){
    const [a,b]=local(passage.points[i+1])
    assert.ok(Math.hypot(a-u,b-w)<.01)
  }
  // The two turns are at different levels. Cut each occupied part at
  // heights extending below the surface and over the heads of walkers.
  const inside=(a,b)=>({name:'passage',points:[at(...a),at(...b)],width:passage.width})
  for(const [t,lo,hi] of [
    [outer,.08,2.6],[{...passage,points:passage.points.slice(0,3)},-.67,3.25],
    [inside([0,5.98],[8.5,5.98]),-1.46,3.25],[inside([8.5,5.98],[8.5,10]),-2.22,2.46],
    [inside([8.5,10],[8.5,13.4]),-3.15,1.49],[inside([8.5,13.4],[8.5,20]),-4.18,.49],
    [city,-9.55,-.12]
  ]){
    for(let y=lo;y<=hi;y+=.29)assert.ok(clearance('damascus',[t],y)>Math.hypot(t.width/2,.4),t.name+' at '+y)
  }
  const corners=new Set()
  let limestone=0,crest=-Infinity
  for(let i=0;i<v.length;i+=stride){
    const [u,w]=local([x+v[i],z+v[i+2]])
    crest=Math.max(crest,v[i+1])
    if(v[i+9]===14&&Math.abs(v[i+1]-16.49)<.003){
      const d=-(u<0?6.15:6.27)*Math.cos(Math.PI/9)
      if(Math.abs(Math.abs(u)-20.925)<.01&&Math.abs(w-d)<.01)corners.add(Math.sign(u))
      if(Math.abs(Math.abs(u)-9.975)<.01&&Math.abs(w)<.01)corners.add(2*Math.sign(u))
    }
    if(v[i+9]===14&&Math.abs(v[i+6]*255-200)<2&&Math.abs(v[i+8]*255-155)<3)limestone++
  }
  assert.equal(corners.size,4)
  assert.ok(crest>18.65&&crest<19.2&&limestone>150)
  const pad=scene.pads.find(q=>q.altitude===754.02)
  for(const p of [[x,z],...passage.points.slice(0,2)])assert.ok(contains(p,pad.outline))
  const levels=passage.points.slice(1,5).map(p=>scene.pads.find(q=>contains(p,q.outline))?.altitude)
  assert.deepEqual(levels,[754.02,753.96,753.2,750.42])
  assert.ok(Math.abs(pad.altitude-2473.3*.3048)<.18)
  const cornersOfRoad=['The street of hospitals','Nablus Road','From the hotels along the northern wall']
  for(const name of cornersOfRoad)assert.ok(route(name).points.some(p=>p.every((a,i)=>a===outer.points[0][i])))
})

// Work in the facade frame. A vertical ray through a ceiling need not
// encounter any edges of a horizontal slice, so measure both explicitly.
function crossSection(vertices,indices,a=0,b=1){
  const k=3-a-b,planes=[]
  for(let j=0;j<indices.length;j+=3){
    const p=vertices[indices[j]],q=vertices[indices[j+1]],r=vertices[indices[j+2]]
    const x=q[a]-p[a],y=q[b]-p[b],u=r[a]-p[a],v=r[b]-p[b]
    const det=x*v-y*u
    if(Math.abs(det)>1e-7)planes.push({p,x,y,u,v,det,d:q[k]-p[k],e:r[k]-p[k]})
  }
  return (s,t)=>{
    const hits=[]
    for(const {p,x,y,u,v,det,d,e} of planes){
      const A=s-p[a],B=t-p[b],w=(A*v-B*u)/det,h=(x*B-y*A)/det
      if(w>=-1e-5&&h>=-1e-5&&w+h<=1.00001)hits.push(p[k]+d*w+e*h)
    }
    return hits
  }
}

test('the vaulted cross hall blocks direct views and leads down to the inner shopfronts',()=>{
  const gate=site('damascus'),[x,z]=anchor(gate),{vertices:v,indices:f}=mesh(gate)
  const c=Math.cos(.73),s=Math.sin(.73),pts=[]
  for(let i=0;i<v.length;i+=stride){
    const dx=v[i]+x+61.6,dz=v[i+2]+z+517
    pts.push([c*dx-s*dz,s*dx+c*dz,v[i+1]])
  }
  const across=crossSection(pts,f,1,2),along=crossSection(pts,f,0,2),over=crossSection(pts,f)
  const pair=(hits,middle)=>[Math.max(...hits.filter(a=>a<middle)),Math.min(...hits.filter(a=>a>middle))]
  const jambs=(hits,a,b)=>{
    const [l,r]=pair(hits,(a+b)/2)
    assert.ok(Math.abs(l-a)<.02&&Math.abs(r-b)<.02,[l,r].join())
  }
  jambs(across(.23,1.61),-2.078,2.078)
  jambs(across(5.93,1.52),-3.8,10.15)
  jambs(along(3.2,1.52),3.86,8.1)
  jambs(across(16.15,-1.95),6.85,10.15)
  // Even the ray joining the two eastern jambs reaches the rear of
  // the recess before it reaches the next opening. Test the actual
  // obstruction across this entire band at several elevations.
  const bound=2.078+(10.15-2.078)*(9.58-.23)/(16.15-.23)
  assert.ok(bound<6.85)
  for(const y of [-3.58,-2.11,-.173,1.61,3.18,5.32]){
    for(let k=0;k<=48;k++){
      const u=-2.078+(2.078+bound)*k/48
      assert.ok(along(u,y).some(d=>d>8.09&&d<9.59),'open at '+[u,y])
    }
  }
  // Follow the full paving width under the entrance, cross hall and
  // last sloping vault. Require overhead stone as well as headroom.
  for(const [x,z,a,b,h0,h1] of [[0,.18,0,5.98,0,-.16],[0,5.98,8.5,5.98,-.16,-.81],
    [8.5,5.98,8.5,17,-.81,-3.6]]){
    const dx=a-x,dz=b-z,len=Math.hypot(dx,dz)
    for(let k=0;k<=24;k++)for(const d of [-1.41,-.7,0,.7,1.41]){
      const t=k/24,u=x+t*dx+d*dz/len,w=z+t*dz-d*dx/len
      const room=Math.min(...over(u,w))-h0-t*(h1-h0)-.065
      assert.ok(room>4&&room<7.7,'ceiling '+[u,w,room])
    }
  }
  for(const [u,w,y] of [[0,5.98,5.49],[4.46,5.98,5.49],[8.5,5.98,5.49],[8.5,14.81,2.61]]){
    assert.ok(Math.abs(Math.min(...over(u,w))-y)<.02)
  }
  assert.ok(Math.min(...over(2.46,4.2))<4.96)
  // Each side has a built edge, with a wider space immediately inside.
  for(const [w,y,u,min,max] of [[23,-2.6,9,12,15],[34,-3.9,8.6,7.4,9.5],[48,-5.2,4,7.4,9.5]]){
    const [l,r]=pair(across(w,y),u)
    assert.ok(l<u-3.2&&r>u+3.2&&r-l>min&&r-l<max,[w,l,r].join())
  }
})

test('the surveyed depression descends along al-Wad to the Cotton Market',()=>{
  const g=scene.grade(()=>9)
  const grades=[[-17,-457,2442.1],[39,-396,2429],[50.5,-382,2427],[63,-367,2424],
    [93,-332,2418],[120,-300,2413],[134,-286,2412],[180,-227,2407],
    [197,-156,2402],[203.5,-115,2400],[207.5,-89,2399]]
  for(const [x,z,feet] of grades){
    const h=feet*.3048+1.26*(z+457)/368
    const p=scene.pads.find(q=>contains([x,z],q.outline))
    assert.ok(Math.abs((p?.altitude??g(x,z)+750)-h)<.035,[x,z].join())
  }
  assert.ok(Math.abs(g(-101,-615)+750-2491*.3048)<.02)
  assert.ok(Math.abs(g(-93,-574)+750-2481*.3048)<.02)
  for(const p of [[-327.4,41.2],[-617,1059],[407,-113],[-983,-109]])assert.equal(g(...p),9)
  const street=route('Valley street').points
  let previous=Infinity
  for(let i=1;i<street.length;i++){
    const [x,z]=street[i-1],[u,w]=street[i]
    for(let k=0;k<10;k++){
      const a=x+(u-x)*k/10,b=z+(w-z)*k/10
      if(b< -440||b> -89)continue
      const h=g(a,b)
      assert.ok(h<=previous+.013&&h>previous-1||previous===Infinity,[a,b].join())
      previous=h
    }
  }
  for(const road of ['Bab al-Nazir','Iron Gate lane','Cotton merchants']){
    const [a,b]=route(road).points[0]
    assert.ok(street.some(([x,z])=>a===x&&b===z),road)
  }
  const fountain=anchor(site('shurbaji'))
  assert.ok(Math.hypot(fountain[0]+19.4,fountain[1]+449.2)<.05)
  for(const name of ['Inside Bab al-Amud','Damascus Gate to the bazaars','Valley street']){
    const t=route(name)
    for(const y of [.09,.61,1.7,2.4])assert.ok(clearance('shurbaji',[t],y)>Math.hypot(t.width/2,.4),name)
  }
})

test('the approach west of the hotel rises gradually to the 2544 ft point',()=>{
  const [a,b]=route('Upper Christian Quarter').points.slice(0,2)
  const yAt=p=>scene.pads.find(q=>contains(p,q.outline))?.altitude
  let previous=770.58
  for(const z of [17.5,15,12.5,10,7.5,5,2.5,0,-2.5,-7]){
    const x=z>=4?a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]):-311+(z-4)*15/16
    const h=yAt([x,z])
    assert.ok(h>previous&&h-previous<.65,JSON.stringify([x,z,h]))
    previous=h
  }
  assert.ok(Math.abs(yAt([-314.5,-7])-2544*.3048)<.02)
  assert.equal(yAt([-327.4,41.2]),770.58)
  assert.equal(yAt([-278,20]),770.58)
})
test('the completed hospice wing and the row of tiled shops stand off both roads',()=>{
  for(const [id,x,z] of [['paulus',-62.1,-632.8],['lot',-57.8,-580.4]]){
    const p=site(id),[u,w]=anchor(p)
    assert.ok(Math.hypot(x-u,z-w)<.01)
    assert.ok(scene.pads.some(t=>contains([u,w],t.outline)))
    for(const name of ['From the hotels along the northern wall','Nablus Road','The street of hospitals','Apron below the Nablus road']){
      const t=route(name)
      for(const y of [-1,.07,1.7,2.8])assert.ok(clearance(id,[t],y)>Math.hypot(t.width/2,.4),name)
    }
  }
  const v=mesh(site('paulus')).vertices
  const c=Math.cos(.395),s=Math.sin(.395)
  let a=Infinity,b=-Infinity
  for(let i=0;i<v.length;i+=stride)if(Math.abs(v[i+1]-14.29)<.005&&v[i+9]===14){
    const x=v[i]*c-v[i+2]*s
    a=Math.min(x,a)
    b=Math.max(x,b)
  }
  assert.ok(Math.abs(b-a-52.4)<.03)
})
