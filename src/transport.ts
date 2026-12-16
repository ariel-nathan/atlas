import type {WorksAccount} from './amboise/works.ts'
import type { Layout, Point } from './layout.ts'
import type { Instance, V3 } from './mesh.ts'

// Mobile scenery uses the same primitive instance stream as the residents.
// Every trajectory is a pure function of elapsed simulation time, including
// turns, gait and wing beats. Seeking backward never requires a warm-up.
const { sin, cos, hypot, atan2, abs, min, max, PI, ceil, floor } = Math
const tau = 2 * PI
const clamp = (x: number) => max(0, min(1, x))
const distance = (a: Point, b: Point) => hypot(a[0]-b[0], a[1]-b[1])
const mix = (a: number, b: number, t: number) => a + (b-a)*t
const lerp = (a: Point, b: Point, t: number): Point => [mix(a[0], b[0], t), mix(a[1], b[1], t)]
const wood = 0x92522c, plank = 0xb87c42, dark = 0x4b2e23, leather = 0x693b23
const iron = 0x34383b, brass = 0xe6a63d, linen = 0xf3e3bd, glass = 0x47636e
const livery = [0xa3412f, 0x376682, 0xc88b2c, 0x2f7768, 0x834537, 0x404862]
const horses = [0x8c492a, 0x4a2c24, 0xad6737, 0xd6c9af, 0x98532b, 0x61372a]
type Rng = () => number

/** Reuse the instance array and its members. A pose maps model-local +Z
 * forward, +X right into a yawed, sloped frame in settlement coordinates. */
class Models {
  private pool: Instance[] = []
  readonly parts: Instance[] = []
  private x = 0; private y = 0; private z = 0
  private c = 1; private s = 0; private cp = 1; private sp = 0
  private yaw = 0; private pitch = 0; private k = 1
  private matrix?: Float32Array
  private marginX=0
  private marginY=0
  eye: V3 = [0,0,0]
  detail = 1
  fine = 1

  begin(eye:V3, viewProjection?:Float32Array) {
    this.eye=eye
    this.parts.length=0
    this.matrix=viewProjection
    if (!viewProjection) return
    // Expand the view by a world-space radius around each moving model
    // for hulls, mast tops, articulated trailers, and nearby cast shadows.
    const a=viewProjection
    this.marginX=15*hypot(a[0],a[4],a[8],1)
    this.marginY=15*hypot(a[1],a[5],a[9],1)
  }

  pose(x: number, y: number, z: number, yaw: number, pitch = 0, scale = 1, reach = 420) {
    const a=this.matrix
    if (a) {
      const w=a[3]*x+a[7]*y+a[11]*z+a[15]
      if (w< -15 || abs(a[0]*x+a[4]*y+a[8]*z+a[12])>w+this.marginX
        || abs(a[1]*x+a[5]*y+a[9]*z+a[13])>w+this.marginY) return false
    }
    const d = hypot(this.eye[0]-x, this.eye[1]-y, this.eye[2]-z)
    if (d >= reach) return false
    this.k = scale * clamp((reach-d)/(reach*.21))
    const projectedDistance=d/(.39+.61*scale)
    this.detail = clamp((180-projectedDistance)/50)
    this.fine = clamp((68-projectedDistance)/24)
    this.x=x; this.y=y; this.z=z; this.yaw=yaw; this.pitch=pitch
    this.c=cos(yaw); this.s=sin(yaw); this.cp=cos(pitch); this.sp=sin(pitch)
    return true
  }

  part(kind: Instance['kind'], x: number, y: number, z: number,
    w: number, h: number, d: number, color: number, rx=0, rz=0, yaw=0, material=0) {
    if (w<=0 || h<=0 || d<=0) return
    const i=this.parts.length, f=this.cp*z+this.sp*y, k=this.k
    const o=this.pool[i] ??= {kind,x:0,y:0,z:0,w:0,h:0,d:0,color}
    o.kind=kind
    o.x=this.x+k*(this.c*x+this.s*f)
    o.y=this.y+k*(this.cp*y-this.sp*z)
    o.z=this.z+k*(this.c*f-this.s*x)
    o.w=k*w; o.h=k*h; o.d=k*d; o.color=color
    o.yaw=this.yaw+yaw; o.rx=this.pitch+rx; o.rz=rz; o.material=material
    this.parts[i]=o
  }
}

// Connect the visible road centrelines and bridges into delivery circuits.
// Using roads themselves keeps carts away from homes and crop beds.
interface Road {
  a: number; b: number; points: Point[]; width: number; bridge: boolean
}
function roadCircuit(l: Layout, river: boolean, avoid?: Point[]): Point[] {
  const nodes: Point[] = [], links: Road[][] = []
  function junction(p: Point) {
    const index=nodes.findIndex(n=>distance(n,p)<.35)
    if (index>=0) return index
    nodes.push(p); links.push([])
    return nodes.length-1
  }
  const network: Road[]=[]
  function connect(points: Point[], width: number, bridge: boolean) {
    if (points.length<2 || width<2.7 || (bridge && !river)) return
    if (avoid && points.some(p=>avoid.some(q=>distance(q,p)<3))) return
    const a=junction(points[0]), b=junction(points[points.length-1])
    if (a===b || links[a].some(e=>e.a===b || e.b===b)) return
    const edge={a,b,points,width,bridge}
    links[a].push(edge); links[b].push(edge); network.push(edge)
  }
  l.bridges.forEach(path=>connect(path,4.8,true))
  l.roads.forEach((path,i)=>connect(path,l.roadWidths[i],false))
  for (const row of links) row.sort((a,b)=>b.width-a.width)
  let best:Point[] = [], score=-Infinity
  for (const first of network) {
    const prev: (Road|undefined)[]=new Array(nodes.length)
    const q=[first.a]
    prev[first.a]=first
    for (let i=0;i<q.length && !prev[first.b];i++) {
      const v=q[i]
      for (const e of links[v]) {
        const to=e.a===v ? e.b : e.a
        if (e===first || prev[to]) continue
        prev[to]=e; q.push(to)
      }
    }
    if (!prev[first.b]) continue
    const path=first.points.slice(0,-1)
    let n=first.b, width=first.width, bridge=first.bridge
    while (n!==first.a) {
      const e=prev[n]!
      width=min(width,e.width)
      bridge ||= e.bridge
      if (e.a===n) { path.push(...e.points.slice(0,-1)); n=e.b }
      else { path.push(...e.points.slice(1).reverse()); n=e.a }
    }
    let length=0, nearest=Infinity
    for (let i=0;i<path.length;i++) {
      const p=path[i]
      length+=distance(p,path[(i+1)%path.length])
      nearest=min(nearest,hypot(...p))
    }
    if (length<56 || bridge!==river) continue
    const quality=width*14 - .23*abs(length-132) - 1.5*nearest
    if (quality>score) { best=path; score=quality }
  }
  if (best.length || !nodes.length || river) return best

  // A single high street may have no cycles. Turn the widest long road into
  // a two-way route with small U-turns at each end.
  const west=nodes.reduce((a,b)=>a[0]<b[0]?a:b)
  const east=nodes.reduce((a,b)=>a[0]>b[0]?a:b)
  const road=l.route(west,east)
  if (road.length<2) return []
  for (let lane=0;lane<2;lane++) {
    const pts=lane ? road.slice().reverse() : road
    for (let i=0;i<pts.length;i++) {
      const p=pts[i], a=pts[max(0,i-1)], b=pts[min(i+1,pts.length-1)]
      const yaw=atan2(b[0]-a[0],b[1]-a[1])
      best.push([p[0]+.86*cos(yaw),p[1]-.86*sin(yaw)])
      if (i===pts.length-1) best.push([p[0]+1.5*sin(yaw),p[1]+1.5*cos(yaw)])
    }
  }
  return best
}

/** Smoothed, closed arc-length lookup. Precompute deck heights just once. */
function roadTrack(l: Layout, loop: Point[]) {
  let knots:Point[]=[]
  for (let i=0;i<loop.length;i++) {
    const a=loop[i], b=loop[(i+1)%loop.length]
    const n=ceil(distance(a,b)/3.6)
    for (let j=0;j<n;j++) knots.push(lerp(a,b,j/n))
  }
  for (let pass=0;pass<2;pass++) {
    const next:Point[]=[]
    for (let i=0;i<knots.length;i++) {
      const a=knots[i], b=knots[(i+1)%knots.length]
      next.push(lerp(a,b,.25),lerp(a,b,.75))
    }
    knots=next
  }
  if (knots.length<3) return null
  knots.push(knots[0])
  const lengths=[0]
  for (let i=1;i<knots.length;i++) lengths.push(lengths[i-1]+distance(knots[i],knots[i-1]))
  const length=lengths[lengths.length-1], n=ceil(length*2.5)
  if (length<25) return null
  const samples:V3[]=[]
  let j=1
  for (let i=0;i<n;i++) {
    const s=i*length/n
    while (s>lengths[j]) j++
    const [x,z]=lerp(knots[j-1],knots[j],(s-lengths[j-1])/(lengths[j]-lengths[j-1]))
    samples.push([x,l.walkHeight(x,z),z])
  }
  function at(s: number, out: V3) {
    const t=(((s%length)+length)%length)*n/length
    const i=floor(t), a=samples[i%n], b=samples[(i+1)%n]
    for (let c=0;c<3;c++) out[c]=mix(a[c],b[c],t-i)
  }
  return {length,at}
}

type Track=NonNullable<ReturnType<typeof roadTrack>>
const here:V3=[0,0,0], front:V3=[0,0,0], back:V3=[0,0,0]
function onRoad(m: Models, track: Track, s: number, radius: number, scale=1) {
  track.at(s,here); track.at(s+radius,front); track.at(s-radius,back)
  const dx=front[0]-back[0], dz=front[2]-back[2]
  const slope=-atan2(front[1]-back[1],hypot(dx,dz))
  return m.pose(here[0],here[1]+.035,here[2],atan2(dx,dz),slope,scale)
}

type Species='horse'|'camel'|'llama'|'sheep'|'deer'|'pig'|'cattle'
const animalSize:Record<Species,number>={horse:1,camel:1.12,llama:.78,sheep:.61,deer:.89,pig:.58,cattle:1.01}
const sides=[-1,1]

/** Jointed quadrupeds share a skeleton. The lead and trail legs move in
 * diagonal pairs. Gait is measured in metres so strides follow the ground. */
function animal(m: Models, species: Species, coat: number, pace: number, speed: number, grazing: number, t: number) {
  const pig=species==='pig', wool=species==='sheep', cow=species==='cattle'
  const horse=species==='horse', deer=species==='deer', llama=species==='llama'
  const detail=m.detail, fine=m.fine
  const long=species==='camel'||llama
  const height=(pig?.73:wool?.99:1.15)+.025*speed*abs(sin(pace*2))
  const width=pig?.93:wool?.91:cow?.86:deer?.55:.73
  const fur=wool?0x554335:coat
  const mane=(llama||pig)?coat:horse?0x3a261f:0x61402d
  const leg=height-.17
  const torso=pig?.86:wool?1.04:deer?.65:.82
  m.part('sphere',0,height,-.05,width,torso,1.91,coat)
  if (horse || cow) {
    m.part('sphere',0,height+.035,-.52,width*.97,torso*.98,.93,coat)
    m.part('sphere',0,height+.015,.44,width*.95,torso,.87,coat)
  }
  for (const side of sides) for (const end of sides) {
    const phase=pace+(side===end?0:PI)+(end<0?.37:0)
    const swing=sin(phase)*.48*speed
    const x=side*width*.286, z=end*.56-.05
    const lift=.148*max(0,-cos(phase))*speed*fine
    const footZ=z-leg*sin(swing), footY=leg*(1-cos(swing))+lift
    if (fine) {
      const jointZ=(z+footZ)*.5+end*(.072*fine+.69*lift), jointY=(leg+footY)*.5
      const upper=atan2(z-jointZ,leg-jointY)
      const lower=atan2(jointZ-footZ,jointY-footY)
      m.part('taper',x,(leg+jointY)/2,(z+jointZ)/2,.157+.061*fine,hypot(leg-jointY,z-jointZ)+.035,.185+.106*fine,fur,upper)
      m.part('taper',x,(jointY+footY)/2,(jointZ+footZ)/2,.152-.012*fine,hypot(jointY-footY,jointZ-footZ)+.035,.173-.037*fine,fur,lower)
      m.part('box',x,.072+footY,footZ+.018,.155*fine,.14*fine,.193*fine,dark,lower)
    } else m.part('taper',x,(leg+footY)/2,(z+footZ)/2,.157,leg,.185,fur,swing)
  }
  const nod=.026*sin(t*2.2)+.037*speed*sin(pace*2)
  const raised=pig?.81:wool?1.13:long?2.06:horse?1.76:deer?1.67:1.38
  const reach=pig?.87:long?.91:wool?1:1.1
  const hy=mix(raised,.52,grazing)+nod, hz=reach+.16*grazing
  const dy=hy-height, dz=hz-.48
  if (!pig) m.part('taper',0,height+dy*.5,hz-dz*.5,wool?.39:.38,hypot(dy,dz)+.23,long?.39:.48,coat,atan2(dz,dy))
  if (horse) m.part('box',0,height+dy*.5+.075,hz-dz*.5-.18,.175,hypot(dy,dz)+.16,.14,mane,atan2(dz,dy))
  const angle=.24+.77*grazing
  m.part('sphere',0,hy,hz,cow?.52:pig?.61:.376,pig?.53:.423,pig?.55:.475,fur,angle)
  const face=pig?.265:wool?.236:.30
  const my=hy-face*sin(angle)-.052, mz=hz+face*cos(angle)
  const snout=pig?.16:wool?.236:.34
  m.part('box',0,my,mz,pig?.37:cow?.38:.284,pig?.22:.246,snout,pig?0xd88871:cow?0xd79a84:horse?0x5e392b:fur,angle)
  if (detail) {
    for (const side of sides) {
      m.part('cone',side*.145,hy+.197,hz-.08,.14*detail,(llama?.33:.24)*detail,.13*detail,fur,-.32,side*(cow?-1.23:-.44))
      if (fine) m.part('sphere',side*(cow?.24:pig?.28:.17),hy+.025,hz+.092,.055*fine,.062*fine,.062*fine,0x251f1e)
      if (fine && (cow||pig||horse)) m.part('sphere',side*.083,my-snout*.5*sin(angle),mz+snout*.5*cos(angle),.048*fine,.059*fine,.045*fine,0x39241d,angle)
      if (cow || deer) m.part('cone',side*.295,hy+.195,hz-.02,.126*detail,(deer?.64:.39)*detail,.132*detail,0xe1c89e,-.3,-side*(deer?.56:.88))
      if (deer && fine) m.part('cone',side*.36,hy+.365,hz+.077,.093*fine,.33*fine,.083*fine,0xe1c89e,.41,-side*.15)
    }
    const tail=horse?.84:wool?.23:deer?.32:pig?.16:.64
    const wag=.29*sin(t*3)
    m.part('taper',tail*.5*sin(wag),height+.14-tail*.42,-.978,(horse?.19:.115)*detail,tail*detail,.16*detail,deer?linen:mane,.29,wag)
    if (horse && fine) {
      m.part('box',0,hy+.083,hz+.181,.086*fine,.15*fine,.028,linen,-.49)
      m.part('box',0,my,mz-.043,.303*fine,.26*fine,.079,leather,angle)
      const length=hypot(mz-.038,my-1.493)
      for (const side of sides) {
        m.part('box',side*.198,(my+1.493)/2,mz*.5,.029*fine,.027*fine,length,leather,atan2(1.493-my,mz-.038))
      }
    }
    if (wool) {
      for (const end of sides) m.part('sphere',0,height+.135,end*.434-.05,.933*detail,.944*detail,.964*detail,coat)
      m.part('sphere',0,height+.351,-.05,.766*detail,.52*detail,1.014*detail,coat)
      if (fine) m.part('sphere',0,hy+.15,hz-.037,.412*fine,.228*fine,.354*fine,coat,angle)
    } else if (species==='camel') m.part('sphere',0,height+.30,-.192,.71*detail,.817*detail,.855*detail,coat)
    else if (cow) {
      m.part('sphere',0,height+.03,.28,.883*detail,.868*detail,.701*detail,linen)
      m.part('sphere',0,height+.19,-.57,.744*detail,.579*detail,.647*detail,linen)
    }
  }
}

interface Grazer {
  x:number; z:number; radius:number; phase:number; scale:number
  species:Species; coat:number; speed:number
}

/** The field generator and the forest generator leave the +Z headland of
 * each plot open. Reject each animal's entire grazing circle at generation
 * time, so no per-frame path planning or collision search is required. */
function pasture(l:Layout, rng:Rng, era:number, region:string) {
  const herd:Grazer[]=[]
  const boxes=[...l.fields,...l.plots].map(p=>({...p,c:cos(p.yaw),s:sin(p.yaw)}))
  function clear(x:number,z:number,r:number) {
    if (abs(x-l.riverX(z))<l.riverWidth(z)*.5+5+r || l.height(x,z)<.5) return false
    for (const p of boxes) {
      const dx=x-p.x,dz=z-p.z
      if (abs(dx*p.c-dz*p.s)<p.w*.5+r+.55 && abs(dx*p.s+dz*p.c)<p.d*.5+r+.55) return false
    }
    for (let i=0;i<l.roads.length;i++) {
      const line=l.roads[i], width=l.roadWidths[i]/2+r
      for (let j=1;j<line.length;j++) {
        const a=line[j-1], b=line[j], u=b[0]-a[0], v=b[1]-a[1]
        const t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1))
        if ((x-a[0]-u*t)**2+(z-a[1]-v*t)**2<width**2) return false
      }
    }
    return !herd.some(h=>(x-h.x)**2+(z-h.z)**2 < (r+h.radius+h.scale*1.31)**2)
  }
  const native=era<5 && /^(andes|mesoamerica|northAmerica|oceania)$/.test(region)
  const dry=/^(nile|mesopotamia|eastAfrica|westAfrica)$/.test(region)
  const species:Species[]=era===0 ? ['deer','deer','pig']
    : native ? region==='andes' ? ['llama','llama','deer'] : region==='oceania' ? ['pig','pig'] : ['deer','deer']
    : /^(china|japan|india)$/.test(region) ? ['cattle','pig','cattle']
    : dry ? ['sheep','cattle','sheep'] : ['sheep','cattle','sheep','sheep','pig']
  const fields=l.fields.slice().sort((a,b)=>hypot(a.x,a.z)-hypot(b.x,b.z))
  function place(x:number,z:number,kind:Species) {
    const scale=animalSize[kind]*(.91+.15*rng())*(rng()<.19?.71:1)
    const radius=(kind==='sheep'?.54+rng()*.77:.72+rng()*.91)*scale
    if (!clear(x,z,radius+scale*1.42)) return false
    const coat=kind==='sheep' ? rng()<.89?0xefe4c9:0x715a45 : kind==='cattle'?rng()<.47?0x55443b:0x99502c
      :kind==='pig'?era===0?0x73513c:0xcf927c:kind==='deer'?0xab6941:kind==='llama'?0xe9d9bc:0xb98650
    herd.push({x,z,scale,radius,species:kind,coat,phase:rng()*tau,speed:(.097+rng()*.15)*(rng()<.5?-1:1)})
    return true
  }
  for (let i=0;i<fields.length && herd.length<24;i++) {
    const p=fields[i]
    let kind=species[i%species.length]
    // Narrow headlands often suit sheep better than cattle. Give missing
    // species a chance to use a later patch before adding a second flock.
    if (herd.length>=8 && herd.some(h=>h.species===kind)) {
      kind=species.find(candidate=>!herd.some(h=>h.species===candidate)) ?? kind
    }
    let count=0
    for (let trial=0;trial<70 && count<(kind==='sheep'?10:6) && herd.length<24;trial++) {
      const u=(rng()-.5)*p.w,v=p.d*.5+2.9+rng()*6.2
      if (place(p.x+u*cos(p.yaw)+v*sin(p.yaw),p.z-u*sin(p.yaw)+v*cos(p.yaw),kind)) count++
    }
  }
  // Camps with no tilled fields have wild browsers beyond their outskirts.
  for (let i=0;i<120 && herd.length<12;i++) {
    const angle=1.1+floor(i/40)*2.1+rng()*.42, radius=47+rng()*24
    place(sin(angle)*radius,cos(angle)*radius,species[floor(i/40)%species.length])
  }
  let yard:Point|undefined
  const domesticFowl=era>=5 || (era>=2 && !native) || (era===1 && /^(india|china)$/.test(region))
  if (domesticFowl) {
    // Grain attracts hens to a sheltered patch beside a farm or a granary.
    for (const p of boxes) {
      if (!('kind' in p) || p.kind!=='farm' && p.kind!=='granary') continue
      for (const side of sides) {
        const u=(p.w*.5+2.738)*side, v=p.d*.198
        const x=p.x+p.c*u+p.s*v,z=p.z-p.s*u+p.c*v
        if (clear(x,z,2)) { yard=[x,z]; break }
      }
      if (yard) break
    }
  }
  return {herd,yard}
}

function graze(m:Models,l:Layout,herd:Grazer[],time:number) {
  for (const h of herd) {
    const t=time*h.speed+h.phase, theta=t+.89*sin(t*2.5+h.phase)/2.5
    const x=h.x+h.radius*sin(theta), z=h.z+h.radius*cos(theta)
    if ((x-m.eye[0])**2+(z-m.eye[2])**2>320**2) continue
    const yaw=theta+Math.sign(h.speed)*PI/2
    const dx=sin(yaw)*h.scale*.56, dz=cos(yaw)*h.scale*.56
    const slope=-atan2(l.height(x+dx,z+dz)-l.height(x-dx,z-dz),1.12*h.scale)
    if (!m.pose(x,l.height(x,z)+.018,z,yaw,slope,h.scale,320)) continue
    const walk=(1+.89*cos(t*2.5+h.phase))*.5
    const pace=theta*Math.sign(h.speed)*tau*h.radius/(h.scale*1.18)
    animal(m,h.species,h.coat,pace,.13+.42*walk,clamp((.83-walk)*2.05),time+h.phase)
  }
}

function wheel(m:Models,x:number,z:number,r:number,rotation:number,motor:boolean) {
  const t=m.detail, f=m.fine, side=Math.sign(x)
  m.part('cylinder',x,r,z,2*r,motor?.218:.125,2*r,motor?0x262727:dark,rotation,PI/2)
  if (t) {
    const hub=motor?.94:1.67, outer=x+side*(motor?.113:.073)
    m.part('cylinder',outer,r,z,r*hub*t,.035,r*hub*t,motor?0xa2a4a5:wood,rotation,PI/2)
    for (let i=0;i<(motor?2:4);i++) {
      m.part('box',outer+.023*side,r,z,.035,.052*t,hub*r*t,motor?iron:plank,rotation+PI*i/(motor?2:4))
    }
    if (f) m.part('cylinder',outer+.05*side,r,z,.2*f,.128*f,.2*f,motor?0xcdd1cf:iron,rotation,PI/2)
  }
}
function car(m:Models, index:number, s:number, trade:number) {
  const van=index%3===0, paint=livery[index%livery.length], t=m.detail, f=m.fine
  const length=van?4.35:3.82
  m.part('box',0,.56,0,1.715,.493,length,paint)
  m.part('box',0,.799,.015,1.673,.105,length-.077,paint)
  if (van) {
    m.part('box',0,1.44,-.72,1.774,1.445,2.87,0xe7dfcb)
    m.part('box',0,1.435,-.723,1.786,.24+.31*trade,2.87,paint)
    m.part('box',0,1.178,1.263,1.616,.723,1.059,glass)
    m.part('box',0,1.598,1.247,1.689,.138,1.198,paint)
    m.part('box',0,.922,1.933,1.645,.216,.434,paint)
    if (f) m.part('box',0,1.458,-2.169,.036*f,1.36*f,.034,iron)
  } else {
    m.part('box',0,1.061,-.215,1.531,.519,2.028,glass)
    m.part('box',0,.968,-.117,1.526,.267,2.35,glass)
    m.part('box',0,1.348,-.23,1.538,.134,2.065,paint)
    m.part('box',0,1.056,1.052,1.521,.126,.713,glass,.797)
    m.part('box',0,1.083,-1.368,1.489,.116,.641,glass,-1.05)
    m.part('box',0,1.077,-.21,1.547,.459,.134,paint)
  }
  for (const side of sides) {
    for (const end of sides) wheel(m,side*.795,end*length*.318,.346,s/.346,true)
    m.part('box',side*.587,.661,length*.5,.351,.155,.049,0xffefbc,0,0,0,8)
    m.part('box',side*.677,.651,-length*.5,.282,.175,.053,0xdb4323)
    if (t) m.part('box',side*.905,.959,van?1.639:.895,.212*t,.132*t,.195*t,paint)
    if (f && !van) {
      m.part('box',side*.769,1.077,1.058,.064*f,.111,.716,paint,.797)
      m.part('box',side*.769,1.077,-1.356,.064*f,.129,.647,paint,-1.05)
      m.part('box',side*.857,.739,-.045,.051*f,.055*f,.242,iron)
    }
  }
  if (t) {
    m.part('box',0,.476,length*.5,.964*t,.245*t,.051,iron)
    m.part('box',0,.555,-length*.5,.427*t,.135*t,.043,0xf0e3c5)
  }
}

function cargo(m:Models,y:number,z:number,trade:number) {
  const h=.24+.53*trade
  m.part('box',.232,y+h/2,z,.627,h,.792,plank)
  m.part('box',-.302,y+h*.545,z,.433,h*1.09,.672,0xc69a67)
  for (const side of sides) {
    m.part('box',.232,y+h*.51,z+side*.24,.643,h*1.035,.052,dark)
    m.part('sphere',side*.287,y+h*.47,z-.695,.568,h*.94,.702,side===1?linen:0xd8ad67)
  }
}

function wagon(m:Models,track:Track,s:number,index:number,era:number,trade:number) {
  if (!onRoad(m,track,s,.85)) return
  const covered=era>=5 && index%2===0, trim=livery[index%livery.length], t=m.detail
  const chassis=era>=6 ? iron : dark, base=era>=6 ? trim : wood
  m.part('box',0,.668,0,1.448,.142,2.155,chassis)
  for (const side of sides) {
    m.part('box',side*.663,.941,0,.101,.455,2.108,base)
    m.part('box',0,.91,side*1.006,1.298,.388,.09,plank)
    if (t) {
      m.part('box',side*.699,1.173,0,.122*t,.105*t,2.125,plank)
      for (const end of sides) m.part('box',side*.731,.943,end*.901,.082*t,.698*t,.128*t,dark)
    }
    if (covered) for (const end of sides) wheel(m,side*.796,end*.591,.468,s/.468,false)
    else wheel(m,side*.805,-.117,.601,s/.601,false)
  }
  if (covered) {
    m.part('box',0,1.502,0,1.424,.858,2.154,era>=6?trim:linen)
    m.part('cylinder',0,1.884,0,1.445,2.196,.743,linen,PI/2)
    m.part('box',0,1.599,0,1.465,.518,1.478,era>=6?glass:trim)
    if (t) m.part('box',0,1.606,0,1.49,.553,.101*t,wood)
  } else {
    cargo(m,.75,.295,trade)
    if (era>=2) m.part('cylinder',0,.985,.792,.506,1.132,.506,0xbd8d55,0,PI/2)
  }
  // Independent axle and yoke poses keep the animal on the road through a
  // bend. Shafts rotate to join them rather than cutting across the team.
  track.at(s+.86,back); track.at(s+2.57,front)
  const dx=front[0]-back[0], dz=front[2]-back[2], dy=front[1]-back[1]
  if (m.pose((back[0]+front[0])/2,(back[1]+front[1])/2+.964,(back[2]+front[2])/2,atan2(dx,dz),-atan2(dy,hypot(dx,dz)))) {
    for (const side of sides) m.part('box',side*.415,0,0,.083,.091,hypot(dx,dy,dz)+.35,plank)
  }
}

function traffic(m:Models,track:Track,river:boolean,time:number,trade:number,era:number,region:string,phase:number) {
  const native=era<5 && /^(northAmerica|mesoamerica|oceania)$/.test(region)
  if (native || era===0) return
  const andean=region==='andes' && era<5
  const desert=/^(nile|mesopotamia|eastAfrica|westAfrica)$/.test(region) && era>=3
  const motor=era===7, speed=motor?river?6.61:4.85:era<3?1.172:river?1.648:1.469
  const slots=min(river?3:4,max(1,floor(track.length/(motor?29:42))))
  for (let i=0;i<slots;i++) {
    const index=i+(river?3:0)
    // Only position is periodic. Stride and wheel angles must continue
    // through the lap boundary even if the track length isn't a whole stride.
    const s=time*speed+track.length*(phase+i/slots)
    if (motor) {
      if (onRoad(m,track,s,1.17)) car(m,index,s,trade)
      continue
    }
    const kind:Species=andean?'llama':desert&&index%2===1?'camel':era<3||region==='india'&&index%2===1?'cattle':'horse'
    const pack=era<2 || kind==='llama' || kind==='camel' || (river && i===1)
    if (!pack) wagon(m,track,s,index,era,trade)
    for (let j=0;j<(pack?2:1);j++) {
      const pos=s+(pack?-j*3.36:2.54), scale=animalSize[kind]
      if (!onRoad(m,track,pos,.58,scale)) continue
      const coat=kind==='llama'?(j===0?linen:plank):kind==='camel'?0xc79251:horses[(index+j)%horses.length]
      animal(m,kind,coat,pos*tau/(scale*1.81),.93,0,time+i+j)
      const trim=livery[(index+1)%livery.length]
      m.part('box',0,1.234,.375,.834,.706,.146,leather)
      if (pack) {
        m.part('box',0,1.549,-.111,.864,.125,.921,trim)
        for (const side of sides) {
          const h=.44+trade*.33
          m.part('taper',side*.493,1.189,-.075,.446,h,.71,linen)
          m.part('box',side*.507,1.201,-.075,.46,h*1.048,.123,leather)
        }
      } else {
        m.part('box',0,1.283,-.214,.826,.611,.129,leather)
        m.part('box',0,1.583,.035,.562,.102,.635,trim)
        if (m.fine) m.part('box',0,1.43,.425,.855,.12*m.fine,.066,brass)
      }
    }
  }
}

/** A river reach contains a rounded two-lane course. Leave the entire mast
 * and hull outside each low bridge, even during a turn at the end. */
interface Reach {start:number; span:number; phase:number; count:number}
function shipping(l:Layout, rng:Rng) {
  const reaches:Reach[]=[]
  const stops=[-149,...l.bridges.map(b=>b[0][1]),161].sort((a,b)=>a-b)
  for (let i=1;i<stops.length;i++) {
    const start=stops[i-1]+11, span=stops[i]-stops[i-1]-22
    if (span>13) reaches.push({start,span,phase:rng(),count:span>38?2:1})
  }
  return reaches
}
const lane=2.33
function channel(l:Layout, r:Reach, s:number, out:V3) {
  const half=r.span+PI*lane
  let u=((s%(2*half))+2*half)%(2*half)
  const sign=u<half?1:-1
  if (sign<0) u-=half
  const corner=max(0,(u-r.span)/lane)
  const z=r.start+(sign<0?r.span:0)+sign*(min(u,r.span)+lane*sin(corner))
  out[0]=l.riverX(z)+sign*lane*cos(corner)
  out[2]=z
}

function sail(m:Models,t:number,east:boolean,paint:number) {
  const c=east?0xc5663a:linen
  const height=east?3.04:2.69
  const n=5, step=height/n
  const yaw=.22+.051*sin(t*.67), z=.31
  m.part('cylinder',0,3.167,z,.124,5.235,.124,dark)
  m.part('box',0,4.98,z,3.744,.1,.099,wood,0,0,yaw)
  const wind=.322+.061*sin(t*1.31)
  for (let i=0;i<n;i++) {
    const a=i/n,b=(i+1)/n
    const y=4.95-(i+.5)*step, width=(east?2.47:3.28)+(i+.5)*(east?.219:.072)
    const g=sin(a*PI)*wind, h=sin(b*PI)*wind, puff=(g+h)*.5+.067
    const rx=atan2(g-h,step), len=hypot(step,h-g)+.022
    const x1=puff*sin(yaw), z1=z+puff*cos(yaw)
    m.part('box',x1,y,z1,width,len,.049,c,rx,0,yaw)
    if (m.detail) {
      if (east) {
        m.part('box',g*sin(yaw),y+step*.5,z+g*cos(yaw),width+.125,.055*m.detail,.086,wood,0,0,yaw)
      } else {
        // Broad woven stripes on both faces of the billowing sail.
        for (const side of sides) {
          const x=side*(width*.5-.216)
          m.part('box',x1+cos(yaw)*x,y,z1-sin(yaw)*x,.166*m.detail,len,.062,paint,rx,0,yaw)
        }
      }
    }
  }
  const flap=.114*sin(4*t)
  m.part('box',0,5.473,z-.377,.047,.383,.789,paint,flap)
  m.part('box',0,5.471+.517*flap,z-.863,.051,.251,.313,paint,-flap)
  for (const side of sides) {
    m.part('box',0,2.708,z+side*1.237,.031*m.detail,4.81,.031*m.detail,leather,-side*.541)
  }
}

function poweredBoat(m:Models,t:number,steam:boolean,paint:number,trade:number) {
  const body=steam?linen:0xd6dbd3
  m.part('box',0,1.235,-.822,1.646,1.278,1.678,body)
  m.part('box',0,1.569,-.82,1.685,.477,1.729,glass)
  m.part('box',0,1.916,-.82,1.867,.134,1.942,paint)
  m.part('box',0,1.552,-.835,1.721,.56,.083,body)
  m.part('cylinder',0,1.893,-1.915,.373,2.511,.373,iron)
  m.part('cylinder',0,2.934,-1.915,.393,.252,.393,paint)
  m.part('cylinder',0,3.165,-1.915,.487,.16,.487,iron)
  if (steam) {
    for (const side of sides) {
      m.part('cylinder',side*1.051,.781,-.317,1.548,.467,1.548,paint,t,PI/2)
      for (let i=0;i<5;i++) {
        m.part('box',side*1.297,.781,-.317,.064,.1*m.detail,1.645,brass,t+PI*i*.2)
      }
    }
    for (let i=0;i<4;i++) {
      const u=((t*.44+i/4)%1+1)%1
      const size=.433*(.28+sin(PI*u))*m.detail
      m.part('sphere',.156*sin(t+u*5),3.311+1.674*u,-1.92-u*1.438,size,size,size,0x8a897f)
    }
  } else {
    m.part('cylinder',0,2.673,-.723,.075,1.43,.075,iron)
    m.part('box',0,3.133,-.723,1.453,.072,.086,iron,0,0,t*.92)
    for (const side of sides) {
      m.part('sphere',side*.787,2.052,-.767,.175,.185,.175,side>0?0xb74c3f:0x409770,0,0,0,8)
      m.part('box',side*.48,.932+trade*.164,1.225,.813,.597+trade*.33,1.637,side>0?0xa55335:0xce9a45)
    }
  }
}

function fishingRig(m:Models,t:number,era:number,paint:number) {
  if (era>=6) {
    m.part('box',0,1.04,1.086,1.384,.766,1.137,linen)
    m.part('box',0,1.617,1.086,1.376,.487,1.122,glass)
    m.part('box',0,1.913,1.086,1.582,.14,1.335,paint)
    m.part('cylinder',0,2.4,.65,.092,1.02,.092,dark)
    m.part('sphere',0,2.966,.65,.201,.201,.201,0xffdf8e,0,0,0,8)
    m.part('box',0,.851,-2.716,.536,.632,.462,iron)
  } else {
    // Flatten a pair of cones into a triangular sail with a woven foot.
    m.part('cylinder',0,2.464,1.056,.125,3.862,.125,wood)
    m.part('box',0,1.856,-.178,.095,.103,2.904,wood,.47)
    const billow=.192+.037*sin(t)
    m.part('cone',0,3.048,.427,.133,2.67,2.68,paint,.47)
    m.part('cone',0,3.177,.492,billow,2.384,2.389,linen,.47)
    m.part('box',0,4.245,.752,.062,.217,.641,paint,.093*sin(3*t))
  }
}

function boat(m:Models,era:number,region:string,paint:number,small:boolean,t:number,trade:number,moving:boolean) {
  const motor=era>=6 && !small, hull=motor?0x304952:era>=2?wood:0x74492b
  m.part('taper',0,.143,0,2.257,.831,6.473,hull)
  m.part('cylinder',0,.48,0,2.278,.136,6.499,motor?paint:dark)
  m.part('cylinder',0,.531,0,2.046,.079,6.038,plank)
  for (const end of sides) {
    m.part('box',0,.47,end*2.937,.241,.344,1.186,dark,-end*.572)
    if (!small && !motor) m.part('box',0,.627,end*2.747,.843,.132,.418,plank)
    if (m.detail) {
      m.part('box',end*1.087,.631,0,.112*m.detail,.179*m.detail,2.714,dark)
      m.part('box',end*1.093,.756,0,.13*m.detail,.1*m.detail,2.788,paint)
    }
  }
  if (motor) poweredBoat(m,t,era===6,paint,trade)
  else if (small) {
    for (const end of sides) {
      m.part('box',0,.722,end*1.42,1.697,.178,.518,plank)
      m.part('box',end*1.193,.642,0,.093,.11,3.522,dark,-end*.149,0,.413*end)
    }
    if (era>=2) {
      m.part('cylinder',-.207,.96,-.512,.734,.687,.734,wood)
      m.part('cylinder',-.207,1.145,-.512,.753,.104,.753,iron)
      m.part('sphere',.321,.71,.461,.83,.52,1.17,0x9f986f)
      fishingRig(m,t,era,paint)
    }
  } else {
    sail(m,t,region==='china'||region==='japan',paint)
    cargo(m,.621,-.846,trade)
    m.part('cylinder',.343,.932,1.43,.752,.653,.752,wood)
    m.part('cylinder',.343,1.072,1.43,.778,.106,.778,dark)
    if (region==='oceania') {
      m.part('sphere',-1.745,.203,0,.263,.386,5.624,plank)
      for (const end of sides) m.part('box',-1.149,.412,end*1.462,1.357,.118,.113,dark,0,.322)
    }
  }
  if (moving) for (const side of sides) {
    // The wake fans behind the stern and dissipates along the channel.
    for (let i=0;i<4;i++) {
      const u=((t*.514+i*.25)%1+1)%1
      const alpha=sin(u*PI)*m.detail
      m.part('sphere',side*(1.058+u*.808),.025,-.648-u*3.72,.193*alpha,.077*alpha,1.43*alpha,0xb1d5cf,0,0,-side*.267)
    }
  }
}

function riverTraffic(m:Models,l:Layout,reaches:Reach[],time:number,trade:number,era:number,region:string,waterLevel:number) {
  for (let i=0;i<reaches.length;i++) {
    const r=reaches[i], period=(r.span+PI*lane)*2
    const moving=era>1
    const speed=era>=6?2.74:1.241
    for (let j=0;j<(moving?r.count:1);j++) {
      const s=period*(r.phase+j*.5)+(moving?speed*time:0)
      channel(l,r,s,here); channel(l,r,s+.16,front); channel(l,r,s-.16,back)
      const yaw=atan2(front[0]-back[0],front[2]-back[2])
      const t=time+53.7*i+j*4.7, small=!moving || j===1
      const size=small?.57:.94
      if (m.pose(here[0],waterLevel+.014*sin(t*1.8),here[2],yaw,.008*cos(t),size,540)) {
        boat(m,era,region,livery[(i+j*2)%livery.length],small,t,trade,moving)
      }
    }
  }
}

/** A slow circling flock above the rooftops and a lower one over the
 * floodplain. Wings articulate at the shoulder and elbow, with glides. */
function birds(m:Models,time:number,phase:number) {
  for (let group=0;group<2;group++) {
    const theta=time*(group?.162:.103)+phase+group*2.7
    const radius=group?32:58
    const cx=group?-89:0, cz=group?11:-13
    for (let i=0;i<(group?6:9);i++) {
      const side=i%2===0?1:-1, row=ceil(i*.5)
      const t=time+phase+i*.297
      const orbit=radius+side*row*1.687+.368*sin(t*.841)
      const a=theta-row*1.876/radius+.009*cos(t*.749)
      const y=(group?14:32)+3.532*sin(theta)+.464*sin(t*1.22)+row*.248
      if (!m.pose(cx+sin(a)*orbit,y,cz+cos(a)*orbit,a+PI/2,.034*sin(t),group?.74:.92,340)) continue
      const glide=clamp((sin(t*.86)+.226)*2)
      const wing=.154+(.15+.85*glide)*sin(t*12.62)*.57
      const body=group?0xe3dac2:0x504337
      m.part('sphere',0,0,0,.175,.158,.696,body)
      for (const dir of sides) {
        const angle=dir*wing+.132
        const u=dir*cos(angle)*.448, v=dir*sin(angle)*.448
        m.part('box',u*.5,v*.5,0,.482,.062,.229,body,0,angle)
        if (m.detail) {
          const tip=angle+dir*(cos(t*12.62)*.331*glide-.176)
          const length=.383*m.detail
          m.part('box',u+dir*length*.5*cos(tip),v+dir*length*.5*sin(tip),-.076,length,.042,.166,0x363538,0,tip,.207*dir)
        }
      }
      if (m.fine) {
        m.part('box',0,.054,.333,.074*m.fine,.062*m.fine,.198*m.fine,brass)
        m.part('box',0,-.016,-.32,.237*m.fine,.055*m.fine,.27*m.fine,body)
      }
    }
  }
}

function ducks(m:Models,l:Layout,time:number,waterLevel:number) {
  const z0=(l.bridges[0]?.[0][1]??10)+15
  for (let i=0;i<5;i++) {
    const t=time-i*1.24
    const z=z0+8.6*sin(t*.089)
    const x=l.riverX(z)+l.riverWidth(z)*.5-2.336+1.128*cos(t*.089)+.186*sin(i*3.94)
    const yaw=atan2((l.riverX(z+.1)-l.riverX(z-.1))*43*cos(t*.089)-1.128*sin(t*.089),8.6*cos(t*.089))
    if (!m.pose(x,waterLevel+.008*sin(time*3+i),z,yaw,0,i===0?1:.48,182)) continue
    const body=i===0?0x9a7650:0xe3b84c
    m.part('sphere',0,.116,0,.367,.344,.662,body)
    m.part('sphere',0,.364,.232,.234,.232,.24,i===0?0x30584d:body)
    m.part('box',0,.324,.37,.123,.057,.153,0xdc8825)
    m.part('box',0,.203,-.281,.224,.06,.178,body,.37)
  }
}

function chickens(m:Models,l:Layout,center:Point,time:number) {
  for (let i=0;i<6;i++) {
    const chick=i>2, phase=time*.46+i*tau/6
    const theta=phase+.271*sin(phase*3)
    const r=chick?.739:1.296
    const x=center[0]+sin(theta)*r, z=center[1]+cos(theta)*r
    if (!m.pose(x,l.height(x,z)+.02,z,theta+PI/2,0,chick?.49:1,125)) continue
    const coat=chick?0xe8bb51:i===0?0xa54b21:i===1?0xf8ead7:0xb87233
    const peck=clamp((-cos(phase*3)-.416)*2.62)*(.83+.17*sin(time*13))
    const head=.449-.358*peck, beak=.178+.13*peck
    m.part('sphere',0,.245,0,.29,.285,.45,coat)
    m.part('sphere',0,head,beak,.168,.18,.191,coat)
    m.part('box',0,head-.024,beak+.11,.06,.056,.086,brass,peck*.92)
    for (const side of sides) {
      m.part('box',side*.07,.068,0,.03,.159,.031,brass,.43*side*sin(theta*25))
      if (m.fine) m.part('sphere',side*.078,head+.014,beak+.025,.023,.024,.025,iron)
    }
    if (!chick) {
      m.part('sphere',0,head+.089,beak,.064,.127,.137,0xc53621)
      m.part('taper',0,.352,-.186,.157,.293,.115,i===0?0x275853:coat,-.622)
    }
  }
}

export function createTransport(layout:Layout,seed:number,era:number,region:string) {
  let n=(seed^0x5bb63b29)|0
  function rng() {
    n=(n+0x6d2b79f5)|0
    let h=Math.imul(n^(n>>>15),1|n)
    h^=h+Math.imul(h^(h>>>7),61|h)
    return ((h^(h>>>14))>>>0)/4294967296
  }
  const m=new Models(), phase=rng()
  const main=era>0?roadCircuit(layout,false):[]
  const downtown=roadTrack(layout,main)
  const crossings=era>0?roadTrack(layout,roadCircuit(layout,true,main)):null
  const reaches=shipping(layout,rng)
  const {herd,yard}=pasture(layout,rng,era,region)
  return {
    /** The returned array and objects are valid until the next update.
     * Trade changes the visible goods, not the phase of moving vehicles. */
    update(seconds:number,trade:number,cameraPosition:V3,viewProjection?:Float32Array,waterLevel=0,_works?:WorksAccount):Instance[] {
      m.begin(cameraPosition,viewProjection)
      if (hypot(...cameraPosition)>795) return m.parts
      const volume=clamp(trade)
      if (downtown) traffic(m,downtown,false,seconds,volume,era,region,phase)
      if (crossings) traffic(m,crossings,true,seconds,volume,era,region,phase+.36)
      riverTraffic(m,layout,reaches,seconds,volume,era,region,waterLevel)
      graze(m,layout,herd,seconds)
      if (yard) chickens(m,layout,yard,seconds)
      birds(m,seconds,phase*tau)
      ducks(m,layout,seconds,waterLevel)
      return m.parts
    }
  }
}



/** Reconstructed river activity and actual cart routes on the surveyed streets.
 * The returning lanes are separate, including over the two Loire bridges. */
export function createLoireTransport(l:Layout){
  const m=new Models()
  function circuit(points:Point[]){
    const lane=(route:Point[])=>route.map(([x,z],i)=>{
      const a=route[max(0,i-1)],b=route[min(route.length-1,i+1)]
      const angle=atan2(b[0]-a[0],b[1]-a[1])
      return [x+.78*cos(angle),z-.78*sin(angle)] as Point
    })
    return roadTrack(l,[...lane(points),...lane([...points].reverse())])!
  }
  const circuits=[
    circuit(l.route([-186,-594],[204,-4])),
    circuit(l.route([-273,145],[251,-183])),
    circuit(l.route([147,-177],[51,-73])),
    circuit(l.route([-332,171],[48,236]))
  ]
  const water=(x:number,z:number)=>.44+.00079*(.84*x-.52*z)
  const river:Point[]=[[-851,25],[-682,-40],[-487,-112],[-326,-157],[-209,-161],[-86,-198],[26,-237],[133,-273],[320,-366],[521,-458],[704,-572],[911,-701]]
  const craft=(s:number,laneOffset:number,time:number,trade:number,number:number)=>{
    const x=river[0][0]+((s%1762)+1762)%1762
    let i=1
    while(i<river.length-1&&x>river[i][0])i++
    const a=river[i-1],b=river[i]
    const t=(x-a[0])/(b[0]-a[0])
    const z=mix(a[1],b[1],t)+laneOffset
    const theta=atan2(b[0]-a[0],b[1]-a[1])
    const width=number%3===1?.77:1.14
    // Fold the mast well before passing under the bridge.
    if(!m.pose(x,water(x,z)+.043+.018*sin(time*1.23),z,theta+(number%2?PI:0),0,width,1940))return
    const small=number%3===1
    if(small)boat(m,4,'europe',0x734333,true,time,trade,true)
    else{
      barge(time,trade)
      if(abs(x-26)>22){
        const opening=clamp((abs(x-26)-22)/50)
        m.part('cylinder',0,1.13+3.21*opening,.69,.16,6.72*opening,.16,dark)
        m.part('box',0,1.2+5.81*opening,.68,5.52,.114,.111,plank)
        for(let j=0;j<6;j++)m.part('box',0,1.1+(5.54-j*.67)*opening,.72+sin(j*.55)*.48,
          5.04+.068*j,.714*opening,.07,0xd4bd90,.17*cos(j*.54))
      }
    }
  }
  function barge(time:number,trade:number){
    m.part('box',0,.19,0,2.89,.51,11.47,dark)
    for(const side of sides){
      m.part('box',0,.57,side*6.32,2.84,.23,1.55,plank,-side*.49)
      m.part('box',side*1.39,.57,0,.21,1,11.57,wood)
      m.part('box',side*1.39,1.075,0,.24,.081,11.55,plank)
      for(let i=0;i<6;i++)m.part('box',side*1.27,.69,i*1.87-4.7,.095,.85,.16,plank)
    }
    for(let i=0;i<7;i++)m.part('box',0,.65,-3.81+i*1.21,2.07,.39+.53*trade,1.13,0xc8b697)
    m.part('box',0,.72,-6.9,.14,.13,6.34,plank,.075+.083*sin(time*.52),0,-.13)
  }
  return {
    update(time:number,trade:number,eye:V3,vp?:Float32Array,level=0,works?:WorksAccount){
      m.begin(eye,vp)
      if(hypot(...eye)>3900)return m.parts
      for(let i=0;i<circuits.length;i++)traffic(m,circuits[i],i%2===0,time,trade,4,'europe',.079+i*.28)
      for(let i=0;i<10;i++)craft(27+i*178+time*(i%2?-1.26:1.11),i%2?-.69:.86,time,trade,i)
      for(let j=0;j<5;j++){
        const x=84+j*9.41,z=-169.8-j*5.08
        if(m.pose(x,water(x,z)+.053+.028*sin(time*1.25+j),z,2.045+.046*sin(time*.37+j),0,j%2?.74:1.03,1480)){
          if(j===0||j===4)barge(time,trade)
          else boat(m,4,'europe',0x6b5036,true,time,trade,false)
        }
      }
      if(works){
        // The ledger also drives a small amount of inferred timber raising
        // on the unfinished south range. The roof never becomes a later one.
        const roof=l.plots[15]
        if(m.pose(roof.x,roof.y+11.9,roof.z,roof.yaw,0,1,2100)){
          const trusses=min(6,floor(works.timber/1650))
          for(let i=0;i<trusses;i++){
            const x=-roof.w*.5+(14+i)*2.38
            const run=roof.d*.54,rise=8.52
            for(const sign of sides){
              m.part('box',x,rise*.5,sign*run*.5,.216,.216,hypot(rise,run),0xad865a,sign*atan2(rise,run))
            }
            m.part('box',x,rise*.5,0,.19,rise,.19,0x72513a)
            m.part('box',x,rise*.47,0,.161,.161,roof.d*.56,0xad865a)
            m.part('box',x-1.19,rise,0,2.38,.22,.22,0x72513a)
          }
        }
        // Rough and prepared loads appear on separate sides of the landing.
        // A stack is a visual sample of stock, one block per two model units.
        for(const side of sides){
          const qty=side===-1?works.rough:works.dressed
          if(m.pose(116,1.51,-163,.49,0,1,1750)){
            for(let i=0;i<Math.min(82,Math.floor(qty*.5));i++){
              const row=floor(i/21)
              const x=side<0?-17:13
              const fit=side<0?1+.061*sin(71*i):1
              m.part('box',x+i%7*.773+row*.07,.205+row*.422,-16.85+floor(i/7)%3*.75,
                .748*fit,.403,.71,(i%3===2)?0xd4c49d:side<0?0xb7a389:0xe0d6bb,0,0,(fit-1)*.72,14)
            }
          }
        }
      }
      // The hospital mill is powered by the Amasse.
      if(m.pose(-10.64,5.12,-3.62,.21,0,1,775)){
        const radius=1.64
        m.part('cylinder',0,0,0,.29,2.61,.29,dark,PI/2)
        for(let j=0;j<16;j++){
          const theta=time*.53+j*PI/8
          const x=cos(theta)*radius,y=sin(theta)*radius
          m.part('box',x,y,0,.35,.11,1.2,wood,0,theta)
          for(const side of sides){
            m.part('box',x*.92,y*.92,side*.54,.14,.66,.14,dark,0,theta)
            if(j%2===0)m.part('box',x*.48,y*.48,side*.54,radius,.123,.124,plank,0,theta)
          }
        }
      }
      chickens(m,l,[-237,242],time)
      chickens(m,l,[139,250],time)
      birds(m,time,.16)
      return m.parts
    }
  }
}
