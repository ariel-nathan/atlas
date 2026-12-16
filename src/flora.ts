import type { Layout, Point } from './layout'
import type { MeshData, V3 } from './mesh'

// All distances are in metres. Sampling and tree modelling have independent
// random streams so a change of season never shifts a trunk across a street.
const TAU = Math.PI * 2
const { sin, cos, sqrt, min, max, abs, floor } = Math
type Random = () => number
type Species = 'oak' | 'apple' | 'poplar' | 'fir' | 'cypress' | 'acacia' | 'palm'
type Tree = { x:number, y:number, z:number, h:number, r:number, species:Species, detail:number, seed:number }
type Habitat = {
  dry:boolean, tropical:boolean, cold:boolean, summer:boolean, spring:boolean, autumn:boolean,
  density:number, rock:number[], grass:number[], foliage:number[], pine:number[]
}

function random(seed:number):Random {
  let state = seed | 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), state | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function choose<T>(rng:Random, items:T[]) { return items[floor(rng() * items.length)] }

function habitat(region:string, season:number):Habitat {
  const dry = ['nile','mesopotamia','westAfrica','eastAfrica','steppe'].includes(region)
  const tropical = ['mesoamerica','oceania','india'].includes(region)
  const temperate = !dry && !tropical && region !== 'mediterranean'
  const cold = season === 3 && (temperate || region === 'steppe')
  const autumn = season === 2 && temperate
  const spring = season === 0 && (temperate || region === 'mediterranean')
  const density = region === 'steppe' ? .21 : dry ? .46 : region === 'andes' ? .69 : 1
  return {
    dry, tropical, cold, spring, autumn, density, summer:season === 1,
    rock: dry ? [0xb39469,0xa97a57,0xc3a982,0xb79572]
      : [0x9b9589,0x99998a,0x848c82,0x958d79,0xa7a294,0x807b70],
    grass: cold ? [0xb8aa85,0xd1c9a6,0xc1b489] : dry
      ? [0xc09844,0xbeaf55,0xd2b45d,0xad9447,0x909044]
      : autumn ? [0xb99b50,0xa9a74d,0xb89e5c,0xbb7f40,0xd6bd6d]
      : tropical ? [0x779a43,0x5b9736,0x609b4c,0x97b744,0x74a935]
      : [0x839a40,0x96ad45,0x768f42,0xafb83e,0x739239,0xcbbe63,0x9fae4b],
    foliage: cold ? [0x65715d,0x687559,0x77806b,0x6f7256]
      : autumn ? [0xd09438,0xbe6e33,0xb0522c,0xdfa339,0xe1b54b,0x969336,0x9a5235,0xb59336]
      : spring ? [0x97ba4b,0x81ad46,0x92b844,0x6aa345,0x76a74d,0xa0b942]
      : dry ? [0x879447,0x979842,0x799347,0x879346,0x6e8545,0x958d39]
      : tropical ? [0x408747,0x458739,0x55983b,0x629b43,0x448343,0x75a345]
      : [0x6e9b35,0x649034,0x718d36,0x517f3b,0x648832,0x65943d,0x829f3d,0x527f34,0x869634],
    pine: cold ? [0x536b68,0x476058,0x586f61] : [0x376b48,0x3f6942,0x457548,0x386748,0x537743]
  }
}

// An index of oriented footprints. It lets blades grow right up to the road
// verge while keeping the path itself clear, even on tightly curved streets.
type Zone = { x:number,z:number,c:number,s:number,w:number,d:number,margin:number }
class Clearings {
  private cells = new Map<number,Zone[]>()
  constructor(layout:Layout, trees=false) {
    for (const p of layout.plots) {
      this.add(p.x,p.z,p.w/2,p.d/2,p.yaw,p.kind === 'market' ? 2 : 1.5)
    }
    for (const f of layout.fields) {
      // The front of each plot doubles as pasture in the transport simulation.
      const offset = trees ? 4 : 0
      this.add(f.x+sin(f.yaw)*offset, f.z+cos(f.yaw)*offset, f.w/2, f.d/2+offset, f.yaw, trees ? 4 : 1.25)
    }
    const routes = [...layout.roads,...layout.bridges,...(layout.paths ?? [])]
    for (let k = 0; k < routes.length; k++) {
      const road = routes[k]
      const width = k<layout.roads.length ? (layout.roadWidths?.[k] ?? 4)
        : k<layout.roads.length+layout.bridges.length ? 5.8 : 2.4
      for (let j = 1; j < road.length; j++) {
        const [x,z] = road[j-1], [u,v] = road[j]
        this.add((x+u)*.5,(z+v)*.5,0,Math.hypot(u-x,v-z)*.5,Math.atan2(u-x,v-z),width*.5)
      }
    }
  }
  add(x:number,z:number,w:number,d:number,yaw:number,margin:number) {
    const c = cos(yaw), s = sin(yaw)
    const bw = abs(w*c)+abs(d*s)+margin+4, bd = abs(w*s)+abs(d*c)+margin+4
    const zone = {x,z,w,d,s,c,margin}
    for (let i=floor((x-bw)/16); i<=floor((x+bw)/16); i++) {
      for (let j=floor((z-bd)/16); j<=floor((z+bd)/16); j++) {
        const key = i*4096+j, list = this.cells.get(key)
        if (list) list.push(zone)
        else this.cells.set(key,[zone])
      }
    }
  }
  open(x:number,z:number,r:number) {
    if ((x/(10.8+r))**2+(z/(9.5+r))**2 < 1) return false
    const list = this.cells.get(floor(x/16)*4096 + floor(z/16))
    if (list) for (let i=0; i<list.length; i++) {
      const v = list[i], dx = x-v.x, dz = z-v.z
      const u = max(0,abs(dx*v.c-dz*v.s)-v.w), w = max(0,abs(dx*v.s+dz*v.c)-v.d)
      if (u*u+w*w < (r+v.margin)**2) return false
    }
    return true
  }
}

function speciesAt(region:string,bank:boolean,cultivated:boolean,altitude:number,v:number):Species {
  if (region === 'nile' || region === 'mesopotamia') {
    return v < (bank || cultivated ? .8:.37) ? 'palm' : v<.88 ? 'acacia' : 'cypress'
  }
  if (region === 'eastAfrica' || region === 'westAfrica') {
    return v < (bank ? .48:.14) ? 'palm' : v<.83 ? 'acacia' : 'oak'
  }
  if (region === 'oceania' || region === 'india' || region === 'mesoamerica') {
    return v < (bank ? .7:region==='oceania' ? .45:.14) ? 'palm' : v<.83 ? 'oak' : 'apple'
  }
  if (region === 'mediterranean') {
    return v < (cultivated ? .38:.24) ? 'cypress' : v<.47 ? 'acacia' : v<.67 ? 'apple' : 'oak'
  }
  if (region === 'steppe') return (bank || v<.38) ? 'poplar' : v<.73 ? 'fir' : 'oak'
  if (region === 'andes') return bank || v<.36 ? 'poplar' : v<.79 ? 'fir' : 'oak'
  if (altitude>45) return v<.88 ? 'fir' : 'oak'
  if (bank) return v<.58 ? 'poplar' : 'oak'
  if (cultivated && v<.39) return 'apple'
  if (region==='japan' || region==='china') return v<.24 ? 'apple' : v<.62 ? 'fir' : 'oak'
  return v<(altitude>13?.42:.16) ? 'fir' : v<.85 ? 'oak' : 'poplar'
}

function plantTrees(layout:Layout,seed:number,region:string,era:number,biome:Habitat,nearOnly=false) {
  const rng=random(seed^0x9655c803)
  const reserve = new Clearings(layout,true)
  const trees:Tree[]=[]
  function plant(x:number,z:number,mode:'forest'|'village'|'bank'|'plaza') {
    const d=sqrt(x*x+z*z), bank=abs(x-layout.riverX(z))-layout.riverWidth(z)*.5
    if (bank<.7 || d>620 || !reserve.open(x,z,.45)) return
    const y=layout.height(x,z)
    if (y<.16 || y>120 || (y>64 && rng()<(y-64)/70)) return
    const cultivated=era>0 && (mode==='village' || mode==='plaza')
    const species=speciesAt(region,bank<7,cultivated,y,rng())
    const taper=species==='fir' || species==='cypress' || species==='poplar'
    let h=(.72+rng()*.56) * (species==='apple'?5.1:species==='acacia'?6.45:taper?10.8:8.65)
    if (mode==='plaza') h=min(8.3,max(5.9,h))
    if (mode==='village') h*=.84
    if (region==='steppe' && bank>9) h*=.67
    const r=h*(species==='poplar'?.152:species==='cypress'?.101:species==='fir'?.212:
      species==='palm'?.352:species==='acacia'?.57:species==='apple'?.37:.397)
    if (!reserve.open(x,z,min(4,r*(mode==='plaza'?.23:mode==='village'?.45:.63)))) return
    const detail=d<85?3:d<158?2:d<265?1:0
    trees.push({x,y,z,h,r,species,detail,seed:(rng()*4294967296)|0})
    reserve.add(x,z,0,0,0,max(1.3,r*(mode==='forest'?.78:1.03)))
  }

  // Four opportunities for a shade tree between the central avenues.
  for(let quadrant=0;quadrant<4;quadrant++) {
    const before=trees.length
    for(let i=0;i<24 && trees.length===before;i++) {
      const a=quadrant*TAU/4+.43+rng()*.72,d=11.9+rng()*6
      plant(sin(a)*d,cos(a)*d,'plaza')
    }
  }
  const villageCount=floor(22+45*biome.density)
  for(let j=0;j<720 && trees.length<villageCount;j++) {
    const a=TAU*rng(), d=18+rng()*64
    plant(sin(a)*d,cos(a)*d,'village')
  }
  // Uneven galleries of water-loving trees. Avoid a regimented line of trees
  // right at the water's edge, preserving views down to the river.
  const riverGroves=biome.dry && region!=='steppe' ? 51 : 31
  for(let i=0;i<riverGroves;i++) {
    const mid=rng()*343-171, side=rng()<.5?-1:1
    for(let j=0;j<2+floor(rng()*4);j++) {
      const z=mid+rng()*23-11
      plant(layout.riverX(z)+side*(layout.riverWidth(z)*.5+1.2+rng()*7),z,'bank')
    }
  }
  // Nested groves leave irregular meadows open between the denser stands.
  // Distant stands follow the height field and thin out at the tree line.
  function groves(inner:number,outer:number,count:number,radius:number,groupSize:number) {
    const target=trees.length+floor(count*biome.density)
    for (let i=0;i<count && trees.length<target;i++) {
      const a=rng()*TAU,d=inner+rng()*(outer-inner),u=sin(a)*d,v=cos(a)*d
      const length=(.4+rng())*radius, angle=rng()*TAU, dy=cos(angle), dx=sin(angle)
      const n=3+floor(groupSize*(.35+.65*rng()))
      for(let j=0;j<n && trees.length<target;j++) {
        const s=TAU*rng(), t=sqrt(rng())*length, m=sin(s)*t, p=cos(s)*t*.55
        const x=u+dy*m+dx*p,z=v-dx*m+dy*p
        if(x*x+z*z>=(inner-11)**2 && x*x+z*z<(outer+15)**2) plant(x,z,'forest')
      }
    }
  }
  groves(83,155,170,19,23)
  // Workplaces are all inside this radius. The simulation can stop sampling
  // here, while the terrain worker goes on to construct the distant forests.
  if (nearOnly) return trees
  groves(157,262,481,35,37)
  groves(267,483,1190,43,65)

  // Shade the less populated corners of courtyards after the woods are placed.
  const courtyardTrees=trees.filter(t=>t.detail>=2)
  const limit=trees.length+floor(4+11*biome.density)
  for (const p of layout.plots) {
    if (trees.length>=limit) break
    if (p.kind!=='home' && p.kind!=='workshop') continue
    const c=cos(p.yaw),s=sin(p.yaw)
    for (const sign of [-1,1]) {
      const side=(p.w*.5+1.55+rng())*sign, back=-p.d*.5-1.4-rng()
      const x=p.x+side*c+back*s,z=p.z-side*s+back*c
      if (x*x+z*z<21*21 || courtyardTrees.some(t=>(x-t.x)**2+(z-t.z)**2<64)) continue
      const n=trees.length
      plant(x,z,'village')
      if (trees.length>n) { courtyardTrees.push(trees[n]); break }
    }
  }
  return trees
}

/** Work destinations on the street-facing side of actual trees. The same
 * deterministic survey is used by the simulation and the terrain worker. */
export function woodlandStops(layout:Layout,seed:number,era:number,region:string):Point[] {
  const trees = plantTrees(layout,seed,region,era,habitat(region,1),true)
  const stops:Point[] = []
  const options:{point:Point,score:number,dx:number,dz:number}[]=[]
  const streets:{x:number,z:number,a:number,b:number,inv:number}[] = []
  for (const path of layout.roads) for (let j=1;j<path.length;j++) {
    const [x,z]=path[j-1], [u,v]=path[j]
    if(x*x+z*z<40**2 && u*u+v*v<40**2) continue
    const a=u-x,b=v-z
    streets.push({x,z,a,b,inv:1/max(.001,a*a+b*b)})
  }
  for (const t of trees) {
    const d2=t.x*t.x+t.z*t.z
    if (d2<56**2 || d2>140**2 || t.y<.9) continue
    let dx=0, dz=0, best=16**2
    // Project the trunk onto the nearest street segment.
    for (const {x,z,a,b,inv} of streets) {
      const u=x-t.x,v=z-t.z
      const f=max(0,min(1,-(a*u+b*v)*inv))
      const ox=u+a*f,oz=v+b*f,dist=ox*ox+oz*oz
      if (dist<best) { best=dist; dx=ox; dz=oz }
    }
    if(best>=16**2 || best<1) continue
    const step=(.74+t.h*.041)/sqrt(best)
    const point:Point=[t.x+step*dx,t.z+step*dz]
    if(layout.height(...point)<.7) continue
    const score=abs(sqrt(best)-5)+abs(sqrt(d2)-91)*.05+(t.species==='apple'?2:0)
    options.push({point,score,dx:dx*(1-step),dz:dz*(1-step)})
  }
  options.sort((a,b)=>a.score-b.score)
  for (const {point,dx:a,dz:b} of options) {
    if(stops.some(p=>(p[0]-point[0])**2+(p[1]-point[1])**2<25)) continue
    // Check the approach from the nearest road against nearby trunks.
    // The simulator handles any detour around a building on the way here.
    const len2=max(.001,a*a+b*b)
    let blocked=false
    for (const t of trees) {
      const x=t.x-point[0],z=t.z-point[1],f=max(0,min(1,(a*x+b*z)/len2))
      if ((x-a*f)**2+(z-b*f)**2<(.34+t.h*.046)**2) { blocked=true; break }
    }
    if(!blocked) stops.push(point)
    if(stops.length===24) break
  }
  return stops
}

/** An indexed writer with shared, individually tinted vertices on each leaf
 * crown. The gradient below each crown is baked into its geometry, so it also
 * reads well when rendering without a shadow map. */
class Grove {
  private vertices = new Float32Array(234_000*10)
  private indices = new Uint32Array(240_000*3)
  private nv = 0
  private ni = 0
  get triangles() { return this.ni/3 }

  point(x:number,y:number,z:number,nx:number,ny:number,nz:number,hex:number,k=1,mat=6,warm=0) {
    const i = this.nv++ * 10
    if (i >= this.vertices.length) {
      const out = new Float32Array(this.vertices.length*2)
      out.set(this.vertices)
      this.vertices = out
    }
    const a = this.vertices, inv = 1/sqrt(nx*nx+ny*ny+nz*nz)
    a[i]=x; a[i+1]=y; a[i+2]=z
    a[i+3]=nx*inv; a[i+4]=ny*inv; a[i+5]=nz*inv
    a[i+6]=min(1,max(0,(hex>>16&255)*k/255+warm))
    a[i+7]=min(1,max(0,(hex>>8&255)*k/255+warm*.53))
    a[i+8]=min(1,max(0,(hex&255)*k/255-warm*.24))
    a[i+9]=mat
    return this.nv-1
  }

  tri(i:number,j:number,k:number) {
    if (this.ni >= this.indices.length) {
      const out = new Uint32Array(this.indices.length*2)
      out.set(this.indices)
      this.indices = out
    }
    const a = this.indices
    a[this.ni++]=i; a[this.ni++]=j; a[this.ni++]=k
  }
  private join(a:number,b:number,n:number) {
    for (let i=0;i<n;i++) {
      const j=(i+1)%n
      this.tri(a+i,a+j,b+i)
      this.tri(a+j,b+j,b+i)
    }
  }
  private cap(bottom:number,first:number,last:number,top:number,n:number) {
    for (let i=0;i<n;i++) {
      const j=(i+1)%n
      this.tri(bottom,first+j,first+i)
      this.tri(top,last+i,last+j)
    }
  }

  // Tapered limb. The end rings lie perpendicular to the branch, including
  // horizontal limbs. Ends are embedded in the trunk and crown.
  limb(x:number,y:number,z:number,u:number,v:number,w:number,r:number,tip:number,color:number,n=5) {
    const dx=u-x, dy=v-y, dz=w-z, inv=1/sqrt(dx*dx+dy*dy+dz*dz)
    const h = sqrt(dx*dx+dz*dz)
    const ax=h>1e-6?dz/h:1, az=h>1e-6?-dx/h:0
    const bx=dy*az*inv, by=(dz*ax-dx*az)*inv, bz=-dy*ax*inv
    const base=this.nv
    for (let l=0;l<2;l++) {
      const radius=l?tip:r
      for (let j=0;j<n;j++) {
        const a=TAU*j/n, c=cos(a), s=sin(a)
        const nx=ax*c+bx*s, ny=by*s, nz=az*c+bz*s
        this.point((l?u:x)+nx*radius,(l?v:y)+ny*radius,(l?w:z)+nz*radius,
          nx,ny,nz,color,(l?.93:.73)+(j%3)*.07,0)
      }
    }
    this.join(base,base+n,n)
  }

  // Offset rings keep the crowns asymmetric. A single ring is used for
  // individual fruits, gravel and groups of treetops far beyond the hamlet.
  crown(rng:Random,x:number,y:number,z:number,rx:number,ry:number,rz:number,
    color:number,n:number,k=1,layers=2,mat=6,snow=false) {
    const start=rng()*TAU
    const base=this.point(x,y-ry*(layers===2?.81:1),z,0,-1,0,color,k*.62,mat,-.014)
    for(let b=0;b<layers;b++) {
      const h=layers===1 ? 0 : b?.49:-.37
      for(let i=0;i<n;i++) {
        const a = start + (i+b*.48)*TAU/n, u = sin(a), v = cos(a)
        const s= (layers===1 ? .91 : b?.69:.74) + rng()*.32
        const f=h+(rng()-.5)*.35, light=k*(.92+f*.34+(rng()-.5)*.28)
        const dust=snow && f>.3 && s>.76
        this.point(x+rx*u*s,y+ry*f,z+rz*v*s,
          u*(.95+rng()*.35),f*1.1+.12,v*(.95+rng()*.35),
          dust ? 0xe0e7df:color,dust?1:light,mat,mat===6 ? f*.069:0)
      }
    }
    const top=this.point(x+(rng()-.5)*rx*.32,y+ry,z+(rng()-.5)*rz*.32,
      0,1,0,snow?0xf4f5eb:color,snow?1:k*1.17,mat,mat===6?.045:0)
    this.cap(base,base+1,top-n,top,n)
    if (layers===2) this.join(base+1,base+1+n,n)
    return base+1
  }

  /** Sample a triangle between two rings. Fruit and shoots are attached to
   * the exact surface of their parent branch, including its irregularities. */
  onCrown(ring:number,n:number,x:number,z:number,angle:number,rng:Random):V3 {
    const v=this.vertices
    const start=Math.atan2(v[ring*10]-x,v[ring*10+2]-z)
    const i=(floor((angle-start)*n/TAU)+4*n)%n
    const a=(ring+i)*10,b=(ring+(i+1)%n)*10,c=(ring+n+i)*10
    const h=.08+rng()*.83, f=(1-h)*rng(),s=1-h-f
    return [
      v[a]*s+v[b]*f+v[c]*h,
      v[a+1]*s+v[b+1]*f+v[c+1]*h,
      v[a+2]*s+v[b+2]*f+v[c+2]*h
    ]
  }

  /** Three small leaves grow out of a folded spray. The heel is embedded in
   * the parent crown so the silhouette breaks up when viewed at street level. */
  spray(rng:Random,x:number,y:number,z:number,angle:number,r:number,color:number) {
    const c=cos(angle),s=sin(angle)
    const base=this.point(x,y,z,s,.6,c,color,.79)
    const knuckle=this.point(x+s*r*.57,y+r*.24,z+c*r*.57,s,.78,c,color,1.16)
    const left=this.point(x+(s*.55-c*.65)*r,y+.44*r,z+(c*.55+s*.65)*r,s-c,1,c+s,color,1.07)
    const right=this.point(x+(s*.47+c*.65)*r,y+.39*r,z+(c*.47-s*.65)*r,s+c,.8,c-s,color,.92)
    const end=this.point(x+s*r,y+r*(rng()*.69-.25),z+c*r,s,.45,c,color,1.12,6,.027)
    this.tri(base,left,knuckle); this.tri(base,knuckle,right)
    this.tri(knuckle,left,end); this.tri(knuckle,end,right)
  }

  firTier(rng:Random,x:number,y:number,z:number,r:number,h:number,color:number,n:number,snow:boolean,k:number) {
    const a=rng()*TAU, base=this.point(x,y-h*.12,z,0,-1,0,color,.42*k)
    for(let i=0;i<n;i++) {
      const t = a+TAU*i/n, u=sin(t), v=cos(t)
      const s = r*(.79+rng()*.23+(i%2)*.12)
      this.point(x+u*s,y+(.25-rng())*h*.17,z+v*s,u,.35,v,color,(.63+rng()*.27)*k)
    }
    if(n>=7 || snow) {
      for(let i=0;i<n;i++) {
        const t=a+TAU*(i+.2)/n,u=sin(t),v=cos(t), s=r*(.42+rng()*.21)
        this.point(x+u*s,y+(.32+rng()*.15)*h,z+v*s,u,.75,v,
          snow?0xe3e9e5:color,snow?1:(.92+rng()*.17)*k)
      }
      this.join(base+1,base+1+n,n)
    }
    const tip=this.point(x+r*(rng()-.5)*.3,y+h,z+r*(rng()-.5)*.3,
      0,1,0,snow?0xf8faf8:color,snow?1:1.16*k)
    this.cap(base,base+1,tip-n,tip,n)
  }

  build():MeshData {
    return {vertices:this.vertices.subarray(0,this.nv*10),indices:this.indices.subarray(0,this.ni)}
  }
}

function datePalm(m:Grove,t:Tree,rng:Random,leaves:number,bark:number) {
  const {x,y,z,r,h,detail:d}=t
  const a=rng()*TAU, bend=(.05+rng()*.12)*h, u=x+sin(a)*bend, w=z+cos(a)*bend
  const v=y+h*.81,n=d===3?7:d===2?5:4
  if (d>1) {
    const k=x+(u-x)*.24, l=y+h*.44, p=z+(w-z)*.24
    m.limb(x,y-.18,z,k,l,p,h*.031,h*.022,bark,n)
    m.limb(k,l-.12,p,u,v,w,h*.023,h*.018,bark,n)
    for(let i=0;i<5 && d===3;i++) {
      const b=a+i*TAU/5
      m.crown(rng,u+sin(b)*.22,v-.23,w+cos(b)*.22,.14,.25,.14,0xc17a32,5,1,1)
    }
  } else m.limb(x,y-(d?.65:2.4),z,u,v,w,h*.034,h*.025,bark,n)
  // Each frond is a folded ribbon traced along a parabolic arc.
  const count=d===3?15:d===2?10:d===1?8:6, sections=d===3?5:d===2?3:2
  for(let j=0;j<count;j++) {
    const t=a+j*2.39996, sx=sin(t), sz=cos(t)
    const high=j/count, span=r*(1.19-high*.68), lift=h*(high-.48)*.35
    const k=.62+high*.44+rng()*.13
    let left=m.point(u,v,w,0,1,0,leaves,k*.6), right=left
    for(let i=1;i<=sections;i++) {
      const f=i/sections, swell=4*f*(1-f)
      const px=u+sx*span*f, py=v+swell*r*.32+lift*f, pz=w+sz*span*f
      const b=swell*r*(d===3?.139:.194)*(1+.23*rng())
      const l=m.point(px-b*sz,py-b*.22,pz+b*sx,-sz*.45,1,sx*.45,leaves,k*(.8+f*.3))
      const q=i===sections?l:m.point(px+b*sz,py,pz-b*sx,sz*.45,1,-sx*.45,leaves,k*(1+f*.16))
      if(left!==right) m.tri(left,l,right)
      if(l!==q) m.tri(right,l,q)
      left=l; right=q
    }
  }
}

function tree(m:Grove,t:Tree,biome:Habitat,region:string) {
  const rng=random(t.seed)
  const detailRng=random(t.seed^0x4385698)
  const {x,y,z,h,r,detail:d,species}=t
  const acacia=species==='acacia', apple=species==='apple', slender=species==='poplar'
  const a=rng()*TAU, bark=choose(rng,[0x755036,0x67432e,0x806349,0x735337,0x785b43])
  let leaves=choose(rng,biome.foliage)
  if (species==='palm') { datePalm(m,t,rng,leaves,bark); return }
  const lean=(rng()-.5)*h*.128, u=x+sin(a)*lean, w=z+cos(a)*lean
  const n=d===3?8:d===2?6:4, sink=d>1?.26:d?.9:2.5
  if (species==='fir' || species==='cypress') {
    leaves=choose(rng,biome.pine)
    if (d>0 || species==='cypress') m.limb(x,y-sink,z,u,y+h*.79,w,h*.028,h*.009,bark,d?n:3)
    if (species==='cypress') {
      m.crown(rng,u,y+h*.59,w,r,h*(d?.41:.57),r,leaves,d===3?9:d?7:5,1,2,6,biome.cold)
      if (d>1) m.crown(rng,u,y+h*.79,w,r*.56,h*.26,r*.56,leaves,n,1.08,2,6,biome.cold)
    } else {
      const tiers=d===3?5:d===2?4:d?3:2
      for(let j=0;j<tiers;j++) {
        const f=j/tiers,b=.19+(d?0:-.12)+f*.75
        m.firTier(rng,x+(u-x)*b,y+b*h,z+(w-z)*b,r*(1-f*.78),
          h*(.81-f*.75)*min(1,1.85/(tiers-j)),leaves,d===3?13:d===2?9:d?6:5,biome.cold,.84+f*.23)
      }
    }
    return
  }
  const springFlower=apple && biome.spring
  if (springFlower) leaves=choose(detailRng,region==='japan' ? [0xf7b2b1,0xf7c4c7,0xf6cea8] : [0xc4c981,0x9bb458,0xc7c578])
  if (slender && !biome.autumn && !biome.cold) leaves=choose(detailRng,[0x7f9c45,0x6d9343,0x75934d,0x8eaa48])
  const bare=biome.cold && !acacia && detailRng()<.91
  if (d===0) {
    // At the foot of the mountains, wider joined crowns read as a wood.
    const ht=acacia?.24:slender?.57:.45, s=slender?1.72:1.31
    m.limb(x,y-sink,z,u,y+h*.77,w,h*(acacia?.047:.036),h*.021,bark,3)
    m.crown(rng,u,y+h*(1-ht),w,r*s,h*ht,r*s,leaves,5,1,2,6,biome.cold)
    return
  }
  const jx=x+(u-x)*.62, jz=z+(w-z)*.62, jy=y+h*(acacia?.42:slender?.39:apple?.35:.32)
  const trunk=h*(acacia?.037:apple?.045:slender?.023:.036)
  m.limb(x,y-sink,z,jx,jy,jz,trunk*1.18,trunk*.68,bark,n)
  m.limb(jx,jy-trunk*.75,jz,u,y+h*.78,w,trunk*.76,trunk*.31,bark,n-1)
  if (d===3) {
    // Flared roots, each sunk into the base of the tree.
    for (let j=0;j<5;j++) {
      const angle=a+j*TAU/5, s=trunk*(1.9+rng()*1.15)
      m.limb(x+sin(angle)*s,y-.09,z+cos(angle)*s,x,y+trunk*1.91,z,trunk*.5,trunk*.62,bark,4)
    }
  }
  const topY=y+h*(acacia?.87:slender?.69:.78)
  if (!bare) {
    m.crown(rng,u,topY,w,r*(slender?.95:.72),h*(acacia?.147:slender?.34:.26),r*(slender?.91:.73),
      leaves,n+1,1.03,2,6,biome.cold)
  }
  const branches=d===3?7:d===2?5:3
  for(let i=0;i<branches;i++) {
    const t=a+i*2.399963+rng()*.45, sx=sin(t), sz=cos(t)
    const f=i/branches, span=(.54+rng()*.27-f*.2)*r
    const px=u+sx*span, py=y+h*(acacia?.71+rng()*.13:.51+f*.24+rng()*.1), pz=w+sz*span
    const radius=(.43+rng()*.18)*r
    if (d>=2 || bare) {
      const join=(py-jy)*f*.6, along=join/(y+h*.78-jy), width=trunk*(.54-f*.19)
      m.limb(jx+(u-jx)*along,jy+join,jz+(w-jz)*along,px,py,pz,width,width*.46,bark,d===3?5:3)
      if (bare) {
        for (let j=0;j<(d===3?4:2);j++) {
          const tx=px+sin(t+j*1.82)*radius*.72,tz=pz+cos(t+j*1.82)*radius*.72
          const ty=py+h*(.09+rng()*.15)
          m.limb(px,py,pz,tx,ty,tz,width*.48,.012,bark,3)
          if(d===3) m.limb((tx+px)*.5,(ty+py)*.5,(tz+pz)*.5,tx+sx*.34,ty-.26,tz+sz*.34,width*.25,.009,bark,3)
        }
      }
    }
    if (bare) continue
    const ry=acacia ? h*.128 : slender ? h*.27 : radius*(.83+rng()*.4)
    const ring=m.crown(rng,px,py,pz,radius,ry,radius*(.86+rng()*.23),
      leaves,n, .78+.19*f+rng()*.12,d===1?1:2,6,biome.cold)
    if (d===3) {
      // Outlying sprays break the silhouette of each larger branch.
      m.crown(rng,px+sx*radius*.64,py+ry*(rng()-.4),pz+sz*radius*.64,
        radius*.49,ry*.54,radius*.51,leaves,5,.91+rng()*.21,2)
      for(let j=0;j<4;j++) {
        const b=t+(detailRng()-.5)*3.4
        const [tx,ty,tz]=m.onCrown(ring,n,px,pz,b,detailRng)
        m.spray(detailRng,tx-sin(b)*.09,ty,tz-cos(b)*.09,b,min(.41,radius*.49),leaves)
      }
      if (apple && (springFlower || biome.summer || biome.autumn)) {
        const fruit=springFlower?0xffe2d5:choose(detailRng,[0xc44424,0xe6902d,0xb8422e])
        for (let j=0;j<5;j++) {
          const b=t+(detailRng()-.5)*2.68, scale=springFlower?.1:.071
          const [tx,ty,tz]=m.onCrown(ring,n,px,pz,b,detailRng)
          m.crown(detailRng,tx,ty-.01,tz,scale,scale,scale,fruit,4,1,1)
        }
      }
    }
  }
}

function blades(m:Grove,rng:Random,x:number,y:number,z:number,h:number,color:number,n:number,reed=false) {
  const a=rng()*TAU
  for (let i=0;i<n;i++) {
    const u=a+i*2.4+rng(), s=sin(u), c=cos(u)
    const b=h*(reed?.026:.079), spread=h*rng()*(reed?.16:.58)
    const tx=x+spread*s, tz=z+spread*c, f=h*(.54+rng()*.63)
    const left=m.point(tx-c*b,y-.07,tz+s*b,s,.4,c,color,.63,6.45)
    const right=m.point(tx+c*b,y-.07,tz-s*b,s,.4,c,color,.76,6.45)
    const tip=m.point(tx+s*f*.35,y+f,tz+c*f*.35,s,.83,c,color,1.09+rng()*.17,6,.037)
    m.tri(left,right,tip)
  }
}

function wildflower(m:Grove,rng:Random,x:number,y:number,z:number,petal:number) {
  const h=.25+rng()*.27, w=.046+rng()*.031, a=rng()*TAU
  const u=x+sin(a)*.059,v=y+h,b=z+cos(a)*.059
  const i=m.point(x-.013*cos(a),y-.036,z+.013*sin(a),sin(a),.4,cos(a),0x687834,1,6.45)
  const j=m.point(x+.013*cos(a),y-.036,z-.013*sin(a),sin(a),.4,cos(a),0x677e37,1,6.45)
  const mid=m.point(u,v,b,0,1,0,0xf7ad2d)
  m.tri(i,j,mid)
  let prev=0
  for(let k=0;k<6;k++) {
    const t=a+k*TAU/5
    const next=m.point(u+sin(t)*w,v+.02+cos(t)*.023,b+cos(t)*w,sin(t)*.3,1,cos(t)*.3,petal)
    if(k) m.tri(mid,prev,next)
    prev=next
  }
}

function understory(m:Grove,layout:Layout,cover:Clearings,trees:Tree[],biome:Habitat,seed:number) {
  const rng=random(seed^0xbef14dad)
  const bloom=random(seed^0x4732cda)
  function shrub(x:number,z:number,r:number,y:number) {
    const color=choose(rng,biome.foliage)
    const n=2+floor(rng()*2)
    for (let j=0;j<n;j++) {
      const a=rng()*TAU,s=r*(.55+rng()*.31)
      m.crown(rng,x+sin(a)*r*.47,y+.49*s,z+cos(a)*r*.47,s,s*(.71+rng()*.33),s*.84,
        color,5,.87+rng()*.15,2,6,biome.cold)
    }
  }
  function stones(x:number,z:number,r:number) {
    const color=choose(rng,biome.rock)
    const count=2+floor(rng()*4)
    for (let i=0; i<count; i++) {
      const a=rng()*TAU, s=i?r*(.15+rng()*.52):r
      const u=i?x+sin(a)*(r+s*.38):x, w=i?z+cos(a)*(r+s*.38):z
      const y=layout.height(u,w)
      m.crown(rng,u,y-.03*s,w,s,s*(.52+rng()*.6),s*(.73+rng()*.52),color,
        s>.32?6:4,(y<.12?.67:.88)+rng()*.19,s>.32?2:1,0,biome.cold)
    }
  }

  // The meadow reaches the foot of the trunks. Shorter, cooler blades in the
  // shadow visually anchor trees even at ground-level camera angles.
  for (const t of trees) {
    if (t.detail<3) continue
    const r=random(t.seed^0x12379a5)
    const meadow=choose(r,[0x607b39,0x738537,0x7a963f])
    const color=biome.cold ? 0xada37a : biome.dry ? 0xa69447 : meadow
    for (let i=0;i<8;i++) {
      const a=r()*TAU, d=t.h*.034+r()*.81
      const x=t.x+sin(a)*d,z=t.z+cos(a)*d
      if (!cover.open(x,z,.12)) continue
      const y=layout.height(x,z),h=(.17+r()*.31)*(biome.cold?.42:1)
      blades(m,r,x,y,z,h,color,7)
      if (!biome.cold && !biome.dry && bloom()<.21) wildflower(m,bloom,x,y,z,0xfff2ce)
    }
  }

  // Riverbanks, from partly submerged gravel through cattails to bushes.
  for(let i=0;i<191 && m.triangles<209_000;i++) {
    const z=rng()*320-160, side=rng()>.5?1:-1
    const bank=layout.riverX(z)+side*layout.riverWidth(z)*.5, roll=rng()
    if (roll<.36) {
      const x=bank+side*(rng()*1.4-.31),r=.17+rng()**2*.96
      if(cover.open(x,z,r*1.5)) stones(x,z,r)
    } else if (roll>.8) {
      const x=bank+side*(2.5+rng()*4.5)
      if(cover.open(x,z,1.1)) shrub(x,z,.5+rng()*.72,layout.height(x,z))
    } else {
      for(let j=0;j<8;j++) {
        const w=z+(rng()-.5)*4.4
        const u=layout.riverX(w)+side*(layout.riverWidth(w)*.5-.27+rng()*.97)
        if(!cover.open(u,w,.33)) continue
        const y=layout.height(u,w),h=.51+rng()*.73
        const green=choose(rng,[0x798d38,0xbba747,0x8d9b42])
        blades(m,rng,u,y,w,h,biome.cold?0xa88d55:green,7,true)
        if(j%3===1) {
          m.limb(u,y-.09,w,u+.08,y+h*1.13,w,.019,.014,0x7a8334,3)
          m.crown(rng,u+.08,y+h*1.13,w,.039,.175,.039,0x794525,4,1,1)
        }
      }
    }
  }
  // Low cover between the tree line and the paths, clustered rather than
  // evenly spaced. Boulders become more prominent toward the mountains.
  for (let i=0;i<580 && m.triangles<217_000;i++) {
    const a=rng()*TAU, d=12+rng()**1.4*195, x=sin(a)*d,z=cos(a)*d
    const radius=.34+rng()*(d>140?1.94:.89)
    if(!cover.open(x,z,1.14*radius)) continue
    const y=layout.height(x,z)
    if (y<.54) continue
    if (rng()<(biome.dry?.53:.19) || (d>151 && rng()<.6)) stones(x,z,radius)
    else shrub(x,z,radius,y)
  }
  // Grow wildflowers in patches along both sides of residential streets.
  const flowers=biome.spring ? [0xf9f1ee,0x9c95e4,0xe78073,0xf6c940]
    : [0xfffaf0,0xffd45d,0xe45831,0xf7efe1,0xae84ba,0xffae1d]
  const roadCount=layout.roads.length
  for (let i=0;i<975 && m.triangles<239_000;i++) {
    let x:number,z:number
    if (i<380 && roadCount>0) {
      const j=floor(rng()*roadCount), path=layout.roads[j]
      if (path.length<2) continue
      const k=floor(rng()*(path.length-1))
      const [u,v]=path[k],[b,c]=path[k+1]
      const length=Math.hypot(c-v,b-u)
      if(length<.01) continue
      const t=rng(),s=(rng()<.5?1:-1)*((layout.roadWidths?.[j]??4)*.5+.43+rng()*.84)/length
      x=u+(b-u)*t+(c-v)*s
      z=v+(c-v)*t-(b-u)*s
    } else {
      const a=rng()*TAU,r=13+rng()*117
      x=sin(a)*r; z=cos(a)*r
    }
    if(!cover.open(x,z,.08) || layout.height(x,z)<.22) continue
    const color=choose(rng,biome.grass), flower=choose(rng,flowers)
    const patch=!biome.cold && bloom()<(biome.spring?.41:biome.dry?.08:.27)
    const count=3+floor(rng()*7), h=(.16+rng()*.29)*(biome.cold?.55:1)
    for(let j=0;j<count;j++) {
      const u=x+(rng()-.5)*3.5,w=z+(rng()-.5)*3.5
      if(!cover.open(u,w,.09)) continue
      const y=layout.height(u,w)
      if(y<.2) continue
      blades(m,rng,u,y,w,h,color,6)
      if(patch && bloom()<.8) wildflower(m,bloom,u,y,w,flower)
    }
  }
}

/** Static, indexed vegetation for a settlement. The GPU bends material 6
 * (foliage) while bark, stones and the bases of grass clumps stay rooted. */
export function createFlora(layout:Layout,seed:number,era:number,region:string,season:number):MeshData {
  const biome=habitat(region,season)
  const m=new Grove()
  const trees=plantTrees(layout,seed,region,era,biome)
  for (const t of trees) {
    if (m.triangles>=181_000) break
    tree(m,t,biome,region)
  }
  understory(m,layout,new Clearings(layout),trees,biome,seed)
  return m.build()
}
