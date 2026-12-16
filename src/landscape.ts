import type { Layout, Point } from './layout.ts'
import { MeshBuilder, type MeshData, type V3, VERTEX_STRIDE as STRIDE } from './mesh.ts'

/**
 * A terrain vertex belongs to the river, a bank or dry land. Paths are cut
 * into that same triangulation, so even shallow camera angles need no decals,
 * depth bias, or per-road draw calls. All positions are world metres.
 */
const GRASS = 1, EARTH = 2, WATER = 3, SAND = 4, SNOW = 5, PAVING = 7
const EXTENT = 1_260
const clamp = (x: number) => Math.max(0, Math.min(1, x))
function smooth(lo: number, hi: number, v: number) {
  const a = clamp((v - lo) / (hi - lo))
  return a * a * (3 - 2 * a)
}
function hash(x: number, z: number, seed: number) {
  let h = Math.imul(x, 0x5bd1e995) ^ Math.imul(z, 0x27d4eb2d) ^ seed
  h = Math.imul(h ^ h >>> 15, 0x85ebca6b)
  h = Math.imul(h ^ h >>> 13, 0xc2b2ae35)
  return ((h ^ h >>> 16) >>> 0) / 4294967296
}
function noise(x: number, z: number, seed: number) {
  const i = Math.floor(x), j = Math.floor(z)
  const a = x - i, b = z - j
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b)
  const p = hash(i,j,seed), q = hash(i,j+1,seed)
  return (p + (hash(i+1,j,seed) - p) * u) * (1-v) +
         (q + (hash(i+1,j+1,seed) - q) * u) * v
}
function mix(a: number, b: number, t: number) {
  const u = 1 - t
  return (u * (a >>> 16) + t * (b >>> 16) + .5) << 16 |
    (u * (a >> 8 & 255) + t * (b >> 8 & 255) + .5) << 8 |
    (u * (a & 255) + t * (b & 255) + .5) | 0
}
function tint(c: number, f: number) {
  return Math.min(255, (c >>> 16) * f) << 16 |
    Math.min(255, (c >> 8 & 255) * f) << 8 |
    Math.min(255, (c & 255) * f) | 0
}

// Verdant ground, dry grass, sunlit soil, sand, distant woods, high rock.
type Swatch = [number, number, number, number, number, number]
function climate(region: string, season: number) {
  const desert = region === 'nile' || region === 'mesopotamia'
  const warm = region === 'mediterranean' || region === 'steppe'
  const savannah = region === 'westAfrica' || region === 'eastAfrica'
  const humid = region === 'india' || region === 'oceania' || region === 'mesoamerica'
  const alpine = region === 'andes'
  const winter = season === 3 && !desert && !savannah && !humid && region !== 'mediterranean'
  let colors: Swatch
  if (desert) colors = [0x83954b,0xe3bc79,0xc19a63,0xe3c38a,0x657345,0xb8926b]
  else if (savannah) colors = [0x879345,0xd9af58,0xb27542,0xe1b67b,0x52613a,0xa77b5e]
  else if (humid) colors = [0x689546,0xb0bc5e,0xa3834a,0xe8cb8d,0x3d6942,0x867e67]
  else if (winter) colors = [0x96a291,0xd7d6be,0x947f68,0xc9b391,0x677b76,0x7c807e]
  else if (warm || alpine) colors = [0x889844,0xd8bc76,0xaa855b,0xe0be87,0x576c43,0x93816c]
  else if (season === 0) colors = [0x75a14b,0xb7c366,0xa28255,0xdec693,0x496d47,0x838178]
  else if (season === 2) colors = [0x8a953f,0xd1a858,0xa57b4b,0xdfb67d,0x70653a,0x8e816e]
  else colors = [0x799a50,0xc4bd68,0xae8a58,0xe0c18a,0x496940,0x8c8774]
  return {colors, winter, desert, savannah, humid, alpine, warm}
}
type Climate = ReturnType<typeof climate>

/** The same local surfacing rules apply to the plaza, its approaches, and
 * their kerbs, so a packed-earth lane does not acquire a stone border. */
function pavingStyle(era:number,region:string) {
  const earthen = era < 6 && ['steppe','northAmerica','oceania'].includes(region)
  const civic = !earthen && era>=3
  const local = ['westAfrica','eastAfrica'].includes(region)
  const width = era>=6 ? 0 : !civic || local ? Infinity : era===3 ? 4 : 4.8
  const stone = era>=6 ? 0xb9b2a4 : region==='andes' ? 0x999589 :
    region==='mesoamerica' ? 0xd4c4a4 : region==='mediterranean' ? 0xcabd9e :
    region==='japan'||region==='china' ? 0xa59d90 :
    region==='nile'||region==='mesopotamia' ? 0xd5b17c : 0xc3ac8a
  return {civic,width,stone,edging:era>=2 && !earthen}
}

interface Segment {
  x: number; z: number; dx: number; dz: number; inv: number; r: number; paved: boolean
}

/** Spatially binned capsules form the signed distance to the union of streets.
 * A plaza and street sharing a point share the actual mesh at the junction. */
function streetNetwork(layout: Layout, era: number, region:string) {
  const cells = new Map<number, Segment[]>()
  const style = pavingStyle(era,region)
  const cell = (p: number) => Math.floor(p / 8)
  const key = (x: number,z: number) => x * 4096 + z
  function add(a: Point, b: Point, r: number, paved: boolean) {
    const dx = b[0]-a[0], dz = b[1]-a[1]
    const s = { x:a[0], z:a[1], dx, dz, inv:1/Math.max(1e-8,dx*dx+dz*dz), r, paved }
    const pad = r + 3
    for (let i=cell(Math.min(a[0],b[0])-pad);i<=cell(Math.max(a[0],b[0])+pad);i++) {
      for (let j=cell(Math.min(a[1],b[1])-pad);j<=cell(Math.max(a[1],b[1])+pad);j++) {
        const k = key(i,j)
        let bin = cells.get(k)
        if (!bin) cells.set(k, bin = [])
        bin.push(s)
      }
    }
  }
  layout.roads.forEach((line,index) => {
    const w = layout.roadWidths[index] ?? 3.6
    const paved = w>=style.width
    for (let i=1;i<line.length;i++) add(line[i-1],line[i],w*.5,paved)
    // Carry outbound lanes into the surrounding countryside. Follow the
    // original tangent, gradually turning away from steep slopes and water.
    if (line.length<2) return
    let a=line[line.length-1]
    if (Math.hypot(...a)<120) return
    const prev=line[line.length-2], bank=Math.sign(a[0]-layout.riverX(a[1]))
    let angle=Math.atan2(a[1]-prev[1],a[0]-prev[0])
    for (let j=0;j<18;j++) {
      let best=Infinity, choice=angle, next=a
      const target=angle+.11*Math.sin(index*2.61+j*.43)
      for (let k=-2;k<=2;k++) {
        const dir=angle+k*.095, x=a[0]+8*Math.cos(dir), z=a[1]+8*Math.sin(dir)
        const land=bank*(x-layout.riverX(z))-layout.riverWidth(z)*.5
        const cost=Math.abs(dir-target)+.028*layout.height(x,z)+Math.max(0,7-land)
        if (cost < best) { best=cost; choice=dir; next=[x,z] }
      }
      if (best>2.6) break
      add(a,next,w*.5,paved)
      a=next; angle=choice
    }
  })
  for (const line of layout.paths)
    for (let i=1;i<line.length;i++) add(line[i-1],line[i],1.2,style.civic)
  // The surveyed door axis faces the adjoining road. A narrow threshold
  // path joins the road at its verge, leaving the rest of the lot green.
  if (era>=2) for (const p of layout.plots) {
    if (p.id<3) continue
    const s=Math.sin(p.yaw), c=Math.cos(p.yaw)
    const home=p.kind==='home'
    const start=p.d*.39, end=p.d*.5+(p.kind==='dock' ? 3.6 : 2.9)
    add([p.x+s*start,p.z+c*start],[p.x+s*end,p.z+c*end],home ? .75 : .98,era>=6)
  }
  const square = era < 2 ? .77 : 1
  let radius = 0, paving = false
  return {
    style,
    get radius() { return radius },
    get paving() { return paving },
    distance(x: number,z: number) {
      radius = 20
      paving = style.civic
      let best = 3
      if (Math.abs(x)<16 && Math.abs(z)<15)
        best = Math.min(best,Math.sqrt(x*x*.774+z*z) - 9.5*square)
      let pavedHere = best<=0 && paving
      const bin = cells.get(key(cell(x),cell(z)))
      if (bin) for (const s of bin) {
        const a = x-s.x, b = z-s.z, k = clamp((a*s.dx+b*s.dz)*s.inv)
        const dx = a-k*s.dx, dz = b-k*s.dz
        const d = Math.sqrt(dx*dx+dz*dz)-s.r
        if (s.paved && d<=-.05) pavedHere=true
        if (d < best) { best = d; radius = s.r; paving = s.paved }
      }
      if (pavedHere) paving=true
      return best
    }
  }
}
type Streets = ReturnType<typeof streetNetwork>

/** Trampled soil near workshops and in the shade of eaves. The influence
 * falls off in each plot's local coordinates, following its orientation. */
function lots(layout:Layout,era:number,biome:Climate) {
  type Lot = {x:number;z:number;c:number;s:number;w:number;d:number;amount:number}
  const cells = new Map<number,Lot[]>()
  const cell = (n:number)=>Math.floor(n/10)
  for (const p of layout.plots) {
    const radius=Math.hypot(p.w,p.d)*.5+2
    const amount=p.kind==='home' ? .51 : p.kind==='farm' ? .69 : .77
    const lot={x:p.x,z:p.z,c:Math.cos(p.yaw),s:Math.sin(p.yaw),w:p.w*.44,d:p.d*.44,amount}
    for(let i=cell(p.x-radius);i<=cell(p.x+radius);i++) {
      for(let j=cell(p.z-radius);j<=cell(p.z+radius);j++) {
        const key=i*512+j
        let entry=cells.get(key)
        if (!entry) cells.set(key,entry=[])
        entry.push(lot)
      }
    }
  }
  const ground=era>=6 ? 0xa49c86 : mix(biome.colors[2],biome.colors[3],.16)
  return (x:number,z:number,color:number,soil:number) => {
    const bin=cells.get(cell(x)*512+cell(z))
    if (!bin) return color
    let traffic=0,shade=0
    for (const p of bin) {
      const u=x-p.x,v=z-p.z
      const side=Math.abs(u*p.c-v*p.s), front=u*p.s+v*p.c
      const edge=era<2 ? (Math.sqrt(side*side/(p.w*p.w)+front*front/(p.d*p.d))-1)*p.w :
        Math.max(side-p.w,Math.abs(front)-p.d)
      if (edge>2.35) continue
      const activity=front>0 ? p.amount+.052 : p.amount-.08
      traffic=Math.max(traffic,(1-smooth(0,.9+soil*1.52,edge))*activity)
      shade=Math.max(shade,.18*(1-smooth(-.49,.86,edge)))
    }
    if (!traffic && !shade) return color
    return tint(mix(color,ground,traffic*(biome.winter ? .49 : 1)),1-shade)
  }
}

/** Compact indexed surface. Every row can have a different sample spacing.
 * The zipper triangulation stitches them without any T junctions. */
type Row = [number,number]
class Surface {
  v = new Float32Array(145_000 * STRIDE)
  i = new Uint32Array(285_000 * 3)
  d = new Float32Array(145_000)
  n = 0
  k = 0
  edges = new Map<number,number>()

  vertex(x:number,y:number,z:number,c:number,mat:number,dist=1) {
    if (this.n >= this.d.length) {
      const v = new Float32Array(this.v.length * 2), d = new Float32Array(this.d.length * 2)
      v.set(this.v); d.set(this.d); this.v = v; this.d = d
    }
    const ix = this.n++, p = ix * STRIDE, v = this.v
    v[p]=x; v[p+1]=y; v[p+2]=z
    v[p+6]=(c>>>16)/255; v[p+7]=(c>>8&255)/255; v[p+8]=(c&255)/255; v[p+9]=mat
    // Avoid a pair of almost coincident cuts collapsing in Float32 storage.
    this.d[ix] = dist>0 ? Math.max(.008,dist) : Math.min(-.008,dist)
    return ix
  }

  /** A single shared shoulder sample at each grass-to-path crossing. */
  crossing(a:number,b:number) {
    if (this.d[a] > 0) { const t=a; a=b; b=t }
    const key = a*1_048_576+b
    const existing = this.edges.get(key)
    if (existing !== undefined) return existing
    const t = this.d[a] / (this.d[a] - this.d[b])
    const i=a*STRIDE,j=b*STRIDE,v=this.v
    const r=this.vertex(
      v[i] + (v[j]-v[i])*t,
      v[i+1] + (v[j+1]-v[i+1])*t,
      v[i+2] + (v[j+2]-v[i+2])*t,
      0, v[i+9])
    const p = r*STRIDE
    const paved = v[i+9] === PAVING
    for (let k=6;k<=8;k++)
      this.v[p+k] = paved ? .76*v[i+k] + .09*v[j+k] : .55*v[i+k] + .35*v[j+k]
    this.edges.set(key,r)
    return r
  }

  tri(a:number,b:number,c:number) {
    if (this.k + 3 > this.i.length) {
      const next = new Uint32Array(this.i.length * 2)
      next.set(this.i); this.i=next
    }
    this.i[this.k++]=a; this.i[this.k++]=b; this.i[this.k++]=c
  }

  cut(a:number,b:number,c:number) {
    const ab=this.crossing(a,b), ac=this.crossing(a,c)
    this.tri(a,ab,ac); this.tri(b,c,ac); this.tri(b,ac,ab)
  }

  face(a:number,b:number,c:number) {
    const x=this.d[a]<=0, y=this.d[b]<=0, z=this.d[c]<=0
    if (x===y && y===z) this.tri(a,b,c)
    else if (y===z) this.cut(a,b,c)
    else if (x===z) this.cut(b,c,a)
    else this.cut(c,a,b)
  }

  stitch(a:Row,b:Row) {
    let x=a[0], y=b[0]
    while (x < a[1] || y < b[1]) {
      const v=this.v
      if (y===b[1] || (x<a[1] &&
        Math.abs(v[(x+1)*STRIDE]-v[y*STRIDE]) <= Math.abs(v[(y+1)*STRIDE]-v[x*STRIDE]))) {
        this.face(x,y,x+1); x++
      } else {
        this.face(x,y,y+1); y++
      }
    }
  }

  /** Connect corresponding shoreline samples. A zipper across these narrow
   * bands would shear them where the river turns through distant valleys. */
  strip(a:number,b:number,count:number) {
    for (let i=0;i<count;i++,a++,b++) {
      this.face(a,b,a+1)
      this.face(a+1,b,b+1)
    }
  }

  normals(biome:Climate) {
    const v=this.v,i=this.i
    for (let t=0;t<this.k;t+=3) {
      const a=i[t]*STRIDE,b=i[t+1]*STRIDE,c=i[t+2]*STRIDE
      const ux=v[b]-v[a],uy=v[b+1]-v[a+1],uz=v[b+2]-v[a+2]
      const vx=v[c]-v[a],vy=v[c+1]-v[a+1],vz=v[c+2]-v[a+2]
      const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
      v[a+3]+=x;v[a+4]+=y;v[a+5]+=z
      v[b+3]+=x;v[b+4]+=y;v[b+5]+=z
      v[c+3]+=x;v[c+4]+=y;v[c+5]+=z
    }
    const rock=biome.colors[5]
    for (let a=0;a<this.n*STRIDE;a+=STRIDE) {
      const x=v[a+3],y=v[a+4],z=v[a+5],len=Math.sqrt(x*x+y*y+z*z)
      if (len > 1e-14) { v[a+3]/=len; v[a+4]/=len; v[a+5]/=len }
      else v[a+4]=1
      if (v[a+1]<2 || v[a+9]===EARTH || v[a+9]===PAVING) continue
      const steep=smooth(.055,.34,1-v[a+4])
      if (steep>0) {
        const tone=.85+.27*noise(v[a]*.039,v[a+2]*.039,128)
        v[a+6]=v[a+6]*(1-steep)+steep*tone*(rock>>>16)/255
        v[a+7]=v[a+7]*(1-steep)+steep*tone*(rock>>8&255)/255
        v[a+8]=v[a+8]*(1-steep)+steep*tone*(rock&255)/255
      }
      const snowline=biome.alpine ? 86 : 128
      if (v[a+1]>snowline-14 && !biome.desert && !biome.savannah && !biome.humid) {
        const snow = smooth(snowline-14,snowline+22,v[a+1]+
          19*noise(v[a]*.02,v[a+2]*.02,51)) * (1 - .78*steep)
        v[a+6]=v[a+6]*(1-snow)+snow*.84
        v[a+7]=v[a+7]*(1-snow)+snow*.88
        v[a+8]=v[a+8]*(1-snow)+snow*.91
      }
    }
  }
  build(extra:MeshData):MeshData {
    const start=this.n*STRIDE
    const vertices=new Float32Array(start+extra.vertices.length)
    const indices=new Uint32Array(this.k+extra.indices.length)
    vertices.set(this.v.subarray(0,start)); vertices.set(extra.vertices,start)
    indices.set(this.i.subarray(0,this.k))
    for (let i=0;i<extra.indices.length;i++) indices[this.k+i]=this.n+extra.indices[i]
    return {vertices,indices}
  }
}

const scale = (r:number) => r<112 ? 1 : r<160 ? 2.15 : r<245 ? 4.5 :
  r<410 ? 9 : r<680 ? 18 : 36
function axis(minStep=1) {
  const positive:number[]=[]
  for (let i=0;i<EXTENT;) {
    i=Math.min(EXTENT,i+Math.max(minStep,scale(i)))
    positive.push(i)
  }
  return [...positive.map(x=>-x).reverse(),0,...positive]
}

function makeSurface(layout:Layout,seed:number,era:number,biome:Climate,paths:Streets) {
  const surface = new Surface(), yard=lots(layout,era,biome)
  const [green,straw,soil,sand,wood]=biome.colors
  const fields=[tint(green,.91),straw,mix(straw,soil,.27),tint(soil,.92),tint(straw,.91),tint(green,1.08)]
  const desert=biome.desert, winter=biome.winter
  const waterTones=winter ? [0x40738a,0x87a8a9] : desert ? [0x4b817d,0x94b18d] :
    biome.savannah ? [0x477a71,0x92ae82] : biome.humid ? [0x307e79,0x69b49d] :
    biome.alpine ? [0x307586,0x82c6b7] : [0x347d8e,0x71b59e]
  const bankOffsets=[-.3,0,.45,1.18,2.15,3.52,5.16]
  const channels=[-1,-.96,-.87,-.65,-.37,0,.37,.65,.87,.96,1]
  const bands = new Map<number,number[]>()

  function sample(x:number,z:number,bank:number) {
    let y=layout.height(x,z)
    const small=hash(Math.round(x*18),Math.round(z*18),seed)
    const turf=noise(x*.19,z*.19,seed+3)
    const broad=noise(x*.023,z*.023,seed)
    const mid=noise(x*.071,z*.071,seed+1)
    const distance=Math.sqrt(x*x+z*z)
    const wriggle = .22*(turf-.5)+.12*(small-.5)
    const d = distance<265 ? paths.distance(x,z) + wriggle : 3
    let mat=GRASS, c=green
    if (d<=0 && distance<157) {
      const paved=paths.paving
      const asphalt=era===7 && paths.radius>=1.8 && paths.radius<10
      mat=paved && !asphalt ? PAVING : EARTH
      const stone=asphalt ? 0x686b69 : paths.style.stone
      c=paved ? stone : mix(soil,sand,.53)
      const rim=smooth(-.45,0,d), tracks=paths.radius>5 || paths.radius<1.2 || era<2 || paved ? 0 :
        1-smooth(.06,.47,Math.abs(d+paths.radius-.78))
      c=tint(c,.943+.08*mid+.046*small-.075*tracks-.07*rim)
      if (paths.radius<1.15 && !paved) c=mix(c,soil,.31)
      if (winter) c=mix(c,0xdadbd1,.11+.13*mid)
      y+=.031-.015*rim
    } else {
      let dry=clamp(.11+.42*broad+.27*mid+.25*(turf-.5)+.09*(small-.5))
      if (desert) dry=mixValue(.14,.98,smooth(6,65,bank+12*mid))*.8+dry*.2
      if (biome.savannah) dry=clamp(.18+dry*.89)
      c=mix(green,straw,dry)
      // Fields and hedges in the wider landscape. Larger ground cells and
      // atmospheric scattering naturally soften their edges in the distance.
      if (distance>112) {
        const woods=smooth(.42,.86,broad*.71+mid*.29)
        const weight=smooth(112,225,distance)
        if (era>0 && distance<420 && !desert && !biome.alpine) {
          const u=(.86*x+.5*z+12*mid)/37, w=(.86*z-.5*x+17*broad)/24
          const i=Math.floor(u),j=Math.floor(w)
          const edge=Math.min(u-i,w-j,1-u+i,1-w+j)
          const hue=fields[Math.floor(hash(i,j,seed+32)*fields.length)]
          const mask=smooth(.3,.0,woods)*weight*(1-smooth(235,420,distance))
          c=mix(c,mix(wood,hue,smooth(0,.10,edge)),mask*.81)
        }
        c=mix(c,wood,weight*(.14+.83*woods)*(desert ? .20 : 1))
      }
      if (winter) {
        const cover=smooth(.07,.79,.38*mid+.44*broad+.18*turf+.22)
        c=mix(c,0xe6ece9,cover)
        mat=SNOW
      }
      // Permeable soil and damp grass at the edge of the channel.
      if (bank<16) {
        const beach=(desert ? 3.4 : 1.8)+1.8*(mid-.5)+1.2*(broad-.5)+.6*(turf-.5)
        c=mix(c,tint(green,.89),.42*(1-smooth(beach,12,bank))*(winter ? .25 : 1))
        if (bank < beach+1.5) {
          const wet=mix(tint(soil,.79),sand,smooth(-.26,.76,bank))
          c=mix(wet,c,smooth(beach-.52,beach+1.5,bank))
          if (bank<beach) mat=SAND
        }
        if (bank<0) y=Math.min(y,-.16)
      }
      c=tint(c,.915+.097*turf+.064*small+.033*mid-.075*(1-smooth(0,1.5,d)))
      if (distance<153 && bank>2) c=yard(x,z,c,turf)
      // A narrow track eventually becomes smaller than a ground sample.
      // Filter its colour over the footprint instead of drawing broken dashes.
      if (distance>140 && distance<265 && d<2.8 && bank>2) {
        const spread=.08+2.67*smooth(140,206,distance)
        const coverage=(1-smooth(0,spread,d))*(1-smooth(157,265,distance))
        const trail=era===7 ? 0x717471 : paths.paving ? paths.style.stone : mix(soil,sand,.53)
        c=mix(c,trail,coverage*.92)
      }
    }
    // Keep the abutments just below the first board or paving course.
    if (bank<7 && y>1.38) for (const [a,b] of layout.bridges) {
      const inside=Math.min(x-a[0],b[0]-x,2.4-Math.abs(z-a[1]))
      if (inside>-.82) y=Math.min(y,1.53-.13*smooth(-.82,.27,inside))
    }
    surface.vertex(x,y,z,c,mat,distance<157?d:1)
  }

  function dryRow(z:number,shore:number,side:number):Row {
    const first=surface.n, far=scale(Math.abs(z))
    let line=bands.get(far)
    if (!line) { line=axis(far); bands.set(far,line) }
    const limit=bankOffsets[bankOffsets.length-1]+.40*far
    // Only the near bank follows bends in the water. Keeping the distant
    // samples world-aligned prevents stair-stepped mountain normals.
    if (side===1) for (const off of bankOffsets) sample(shore+off,z,off)
    for (const x of line) {
      if ((x-shore)*side<=limit) continue
      const xx=Math.abs(x)<150 && far<3 ? x+.31*(hash(x*4,z*4,seed)-.5) : x
      sample(xx,z,side*(xx-shore))
    }
    if (side===-1) for (let j=bankOffsets.length-1;j>=0;j--)
      sample(shore-bankOffsets[j],z,bankOffsets[j])
    return [first,surface.n-1]
  }

  function waterRow(z:number,center:number,r:number):Row {
    const first=surface.n
    for (const u of channels) {
      const x=center+u*(r+.94)
      const n=noise(x*.19,z*.071,seed+9)
      const shallows=smooth(.36,.99,Math.abs(u)+.11*(n-.5))
      let c=mix(waterTones[0],waterTones[1],shallows)
      c=tint(c,.95+.10*n)
      surface.vertex(x,0,z,c,WATER)
    }
    return [first,surface.n-1]
  }
  let left:Row|undefined, right:Row|undefined, water:Row|undefined
  for (const z of axis()) {
    const center=layout.riverX(z), r=layout.riverWidth(z)*.5
    const l=dryRow(z,center-r,-1), w=waterRow(z,center,r), h=dryRow(z,center+r,1)
    if (left && right && water) {
      const bands=bankOffsets.length-1
      surface.stitch([left[0],left[1]-bands],[l[0],l[1]-bands])
      surface.strip(left[1]-bands,l[1]-bands,bands)
      surface.strip(water[0],w[0],channels.length-1)
      surface.strip(right[0],h[0],bands)
      surface.stitch([right[0]+bands,right[1]],[h[0]+bands,h[1]])
    }
    left=l; right=h; water=w
  }
  surface.normals(biome)
  return surface
}
function mixValue(a:number,b:number,t:number) { return a+(b-a)*t }

export function createLandscape(layout:Layout,seed:number,era:number,region:string,season:number):MeshData {
  const streets=streetNetwork(layout,era,region)
  const terrain=makeSurface(layout,seed|0,era,climate(region,season),streets)
  const bridges=new MeshBuilder()
  for (const span of layout.bridges) {
    if (span.length<2) continue
    const [x,z]=span[0],[ex,ez]=span[span.length-1]
    const length=Math.hypot(ex-x,ez-z)
    bridges.push((x+ex)/2,1.48,(z+ez)/2,-Math.atan2(ez-z,ex-x))
    buildBridge(bridges,length,era,region,seed)
    bridges.pop()
  }
  details(bridges,layout,seed,era,region,streets)
  return terrain.build(bridges.build())
}

/** Fine geometry close to street level. The main road mesh remains one
 * continuous surface even where paving changes or a lane meets the square. */
function details(b:MeshBuilder,l:Layout,seed:number,era:number,region:string,paths:Streets) {
  const point=(x:number,z:number,h:number):V3 => [x,l.height(x,z)+h,z]
  const asian=region==='china'||region==='japan'
  const desert=region==='nile'||region==='mesopotamia'
  const curb=era>=6 ? 0xbab7a9 : desert ? 0xcba779 : 0xb69d7e
  const stone=era>=6 ? 0xb8b7b3 : desert ? 0xc99767 : 0xb99c77
  const dark=era>=6 ? 0x858883 : asian ? 0x767c73 : desert ? 0x8c765b : 0x987e64

  // A narrow band of inset blocks marks the boundary of the market square.
  if (paths.style.edging) {
    const ring=(rx:number,rz:number,w:number,n:number,light:number,shade:number)=>{
      const at=(i:number,d:number,h:number) => {
        const a=i*Math.PI*2/n
        return point(Math.sin(a)*(rx+d),Math.cos(a)*(rz+d),h)
      }
      for (let i=0;i<n;i++) {
        const a=i+.013,c=i+.987
        const tone=tint(i%4===0 ? shade : light,.93+.116*hash(i,n,seed))
        b.quad(at(a,0,.044),at(a,w,.044),at(c,w,.044),at(c,0,.044),tone)
      }
    }
    ring(10.01,8.79,.315,108,curb,dark)
    if (paths.style.civic) {
      ring(9.865,8.645,.119,108,mix(stone,dark,.67),dark)
      ring(2.80,2.80,.214,36,curb,dark)
      ring(2.69,2.69,.088,36,dark,curb)
      const sectors=asian ? 12 : region==='mesoamerica'||region==='andes' ? 4 : 8
      const at=(a:number,r:number) => point(Math.sin(a)*r,Math.cos(a)*r,.044)
      const step=2*Math.PI/sectors
      for (let i=0;i<sectors;i++) {
        const a=i*step,tip=at(a,i%2 ? 1.8 : 2.32)
        const root=at(a,.34)
        b.tri(root,at(a-step*.50,.79),tip,mix(stone,dark,.58))
        b.tri(root,tip,at(a+step*.50,.79),tint(stone,1.095))
      }
    }
  }
  // Test the total street footprint once per section, keeping curbs off
  // road junctions, entrances and the bridge approaches.
  for (let j=0;j<l.roads.length;j++) {
    const road=l.roads[j], r=l.roadWidths[j]*.5
    const paved=2*r>=paths.style.width
    for (let i=1;i<road.length;i++) {
      const [x,z]=road[i-1], [ex,ez]=road[i], dx=ex-x, dz=ez-z
      const length=Math.sqrt(dx*dx+dz*dz), dist=x*x+z*z
      if (dist>86*86 || dist<8*8 || length<.25) continue
      const u=dx/length,v=dz/length
      const at=(s:number,t:number,h:number) => point(x+u*s-v*t,z+v*s+u*t,h)
      const key=i+991*j
      const cross=length*.5, mx=x+u*cross,mz=z+v*cross
      if (Math.abs(mx-l.riverX(mz))-l.riverWidth(mz)*.5<5.55) continue
      if (era===7 && r>2.4 && mx*mx+mz*mz>13*13) {
        const a=cross-.30*length,c=cross+.30*length
        b.quad(at(a,-.05,.047),at(a,.05,.047),at(c,.05,.047),at(c,-.05,.047),0xe2ddbe)
      }
      for (const side of [-1,1]) {
        if (paths.distance(mx-side*v*r,mz+side*u*r)<-.28) continue
        if (paved && dist<68*68) {
          const n=Math.max(1,Math.round(length/.97))
          for (let k=0;k<n;k++) {
            const s=(k+.018)*length/n,t=(k+.982)*length/n
            const h=.047+.007*hash(k,side,key+seed)
            const a=side*r-.092,c=side*r+.092
            const tone=tint(curb,.91+.14*hash(k+1,side,key+seed))
            b.quad(at(s,a,h),at(s,c,h),at(t,c,h),at(t,a,h),tone)
            b.quad(at(s,a,-.01),at(s,a,h),at(t,a,h),at(t,a,-.01),tint(tone,.83))
            b.quad(at(t,c,-.01),at(t,c,h),at(s,c,h),at(s,c,-.01),tint(tone,.76))
          }
        }
        // Small pockets of loose gravel where the paving meets the grass.
        if (hash(key,side,seed)>(paved ? .40 : .59)) continue
        const stones=2+Math.floor(hash(-key,side,seed)*5)
        for (let k=0;k<stones;k++) {
          const s=cross+.96*(hash(key,k+6,seed)-.5)
          const t=side*(r+.12+.44*hash(k,key,seed))
          const sz=.043+.091*hash(key,-k,seed)
          const c=tint(stone,.79+.4*hash(k+9,side,key+seed))
          const a=at(s-sz,t,0),e=at(s,t+sz*.73,0)
          const f=at(s+sz,t,0),g=at(s,t-sz*.64,0),p=at(s-sz*.14,t,.025+sz*.26)
          b.tri(a,e,p,c); b.tri(e,f,p,c); b.tri(f,g,p,c); b.tri(g,a,p,c)
        }
      }
    }
  }
}

function buildBridge(b:MeshBuilder,length:number,era:number,region:string,seed:number) {
  const half=length*.5
  const bays=Math.max(3,Math.round(length/5.5)), span=length/bays
  const piers=(fn:(x:number,i:number)=>void) => {
    for(let i=0;i<=bays;i++) fn(-half+span*i,i)
  }
  const asian=region==='china'||region==='japan'
  const masonry=era>=3 && era<=5 && !['andes','mesoamerica','japan','oceania','steppe','northAmerica'].includes(region)
  const stone=['nile','mesopotamia','india','mediterranean'].includes(region) ? 0xba976b : 0xa5967f
  const cap=tint(stone,1.18),shadow=tint(stone,.70)
  const post=asian && era>=3 ? 0xaa432c : 0x6a4630
  function pavedDeck(thickness:number,w:number,c:number) {
    const h=-thickness
    b.material=era===7 ? EARTH : PAVING
    b.quad([-half,0,-w],[-half,0,w],[half,0,w],[half,0,-w],c)
    b.material=0
    b.quad([-half,h,-w],[half,h,-w],[half,h,w],[-half,h,w],shadow)
    b.quad([-half,h,w],[half,h,w],[half,0,w],[-half,0,w],c)
    b.quad([half,h,-w],[-half,h,-w],[-half,0,-w],[half,0,-w],c)
    b.quad([-half,h,-w],[-half,h,w],[-half,0,w],[-half,0,-w],c)
    b.quad([half,h,w],[half,h,-w],[half,0,-w],[half,0,w],c)
  }

  if (era===0) {
    // A shallow crossing made from fallen trunks and natural rock shelves.
    piers((x,i)=>{
      if (!i || i===bays) return
      for(let j=-1;j<=1;j++) {
        b.sphere(x,-1.05,j*1.47,1.16,.96,1.28,tint(stone,.72+.16*hash(i,j,seed)),7)
      }
    })
    for(let i=0;i<bays;i++) for(let j=-5;j<=5;j++) {
      const x=-half+span*(i+.5), z=j*.408
      b.cylinder(x,-.212,z,.22,.235,span+.16,7,tint(0x8b643b,.83+.27*hash(i,j,seed)),0,0,Math.PI/2)
    }
    return
  }

  if (era>=6) {
    const iron=era===6 ? 0x4e5b55 : 0x697778
    const asphalt=era===7 ? 0x686b69 : 0xa4947d
    pavedDeck(.32,2.40,asphalt)
    piers((x,i)=>{
      if (i && i<bays) {
        b.box(x,-1.23,0,.66,1.82,4.36,0x827f75)
        b.box(x,-.47,0,.98,.34,4.68,0xa5a69c)
      }
      for (const side of [-1,1]) {
        const z=2.24*side
        b.box(x,.41,z,.131,.96,.13,iron)
        if ((!i || i===bays) && (i===0)===(side===1)) {
          b.cylinder(x,1.89,z,.055,.082,3.8,7,iron)
          b.beam([x,3.76,z],[x,4.06,z-side*.91],.082,iron)
          b.box(x,4,z-side*.98,.25,.14,.51,iron)
          b.material=8
          b.box(x,3.90,z-side*.98,.20,.072,.43,0xffdb88)
          b.material=0
        }
      }
    })
    for (const side of [-1,1]) {
      const z=2.24*side
      b.box(0,-.21,z,length,.43,.27,iron)
      b.box(0,.06,z,length,.11,.33,0xb6b6ac)
      b.box(0,.87,z,length,.088,.093,iron)
      b.box(0,.48,z,length,.045,.073,iron)
      for(let i=0;i<bays;i++) {
        const x=-half+span*(i+.5)
        b.box(x,.46,z,.062,.84,.076,iron)
        if(era===6) {
          b.beam([x-span*.48,.12,z],[x,.83,z],.053,iron)
          b.beam([x,.83,z],[x+span*.48,.12,z],.053,iron)
        }
      }
      if(era===7) b.box(0,.004,side*1.87,length,.009,.09,0xe5dfcf)
    }
    return
  }

  if (masonry) {
    pavedDeck(.228,2.395,tint(stone,1.08))
    // Recessed intrados, projecting voussoirs and a keystone on each face.
    for(let i=0;i<bays;i++) {
      const cx=-half+span*(i+.5), r=span*.5-.39, count=11
      for(let j=0;j<count;j++) {
        const a=Math.PI*(j/count-.5), c=Math.PI*((j+1)/count-.5)
        const x=cx+r*Math.sin(a),y=-1.41+1.018*Math.cos(a)
        const x2=cx+r*Math.sin(c),y2=-1.41+1.018*Math.cos(c)
        const inset=j===5 ? .225 : .146
        const x3=cx+(r+inset)*Math.sin(a),y3=y+inset*Math.cos(a)
        const x4=cx+(r+inset)*Math.sin(c),y4=y2+inset*Math.cos(c)
        const block=tint(stone,j===5 ? 1.28 : .92+.22*hash(i,j,seed))
        b.quad([x,y,-2.33],[x2,y2,-2.33],[x2,y2,2.33],[x,y,2.33],shadow)
        b.quad([x,y,2.33],[x2,y2,2.33],[x2,-.20,2.33],[x,-.20,2.33],tint(stone,.81))
        b.quad([x2,y2,-2.33],[x,y,-2.33],[x,-.20,-2.33],[x2,-.20,-2.33],tint(stone,.81))
        b.quad([x,y,2.36],[x2,y2,2.36],[x4,y4,2.36],[x3,y3,2.36],block)
        b.quad([x2,y2,-2.36],[x,y,-2.36],[x3,y3,-2.36],[x4,y4,-2.36],block)
      }
    }
    piers((x,i)=>{
      b.box(x,-1.17,0,.804,1.92,4.66,tint(stone,.84))
      for(const side of [-1,1]) {
        const z=side*2.22
        b.cylinder(x,-1.10,z,.40,.52,1.72,6,tint(stone,.91))
        b.box(x,.304,z,.46,.89,.46,stone)
        b.box(x,.76,z,.53,.105,.53,cap)
        if(i===0 || i===bays) {
          b.box(x,1.06,z,.26,.52,.26,tint(stone,.94))
          b.box(x,1.32,z,.36,.095,.36,cap)
          b.cylinder(x,1.474,z,.085,.205,.238,4,cap,.785)
        }
      }
    })
    const courses=Math.ceil(length/1.08)
    for(const side of [-1,1]) {
      const z=side*2.22
      b.box(0,.19,z,length,.407,.279,stone)
      b.box(0,-.17,z,length,.093,.416,tint(stone,.79))
      for(let i=0;i<courses;i++) {
        const x=length*((i+.5)/courses-.5)
        b.box(x,.46,z,length/courses-.016,.154,.368,tint(cap,.89+.15*hash(i,side,seed)))
      }
    }
    return
  }

  const count=Math.ceil(length/.318)
  for(let i=0;i<count;i++) {
    const x=length*((i+.5)/count-.5)
    b.box(x,-.083,0,length/count-.008,.165,4.76+.062*hash(i,0,seed),
      tint(0xb98551,.82+.27*hash(i,1,seed)))
  }
  for(let j=-2;j<=2;j++) b.box(0,-.27,j*.99,length,.225,.235,0x634128)
  for(const side of [-1,1]) {
    const z=2.244*side
    piers((x,i)=>{
      b.box(x,-.543,z,.257,2.92,.257,post)
      b.box(x,.87,z,.312,.112,.312,tint(post,1.18))
      if(era>1) b.cylinder(x,.989,z,.069,.195,.147,4,asian ? 0xd59643 : 0x96714a,.785)
      if(i<bays) {
        b.beam([x,-1.32,z],[x+span*.328,-.189,z],.163,0x835636)
        b.beam([x+span,-1.32,z],[x+span*.672,-.189,z],.163,0x835636)
        if(era>1) b.box(x+span*.5,.318,z,.098,.724,.117,post)
      }
    })
    b.box(0,.704,z,length,.137,.153,tint(post,1.23))
    if(era>1) b.box(0,.272,z,length,.079,.082,post)
  }
}
