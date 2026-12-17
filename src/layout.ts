/** A common survey for terrain, architecture, walking, and carts. Distances are metres.
 *  x east, z south. A plot faces (sin(yaw), cos(yaw)). Water level is zero. */
export type Point = [number, number]
export type Field = { x: number; z: number; w: number; d: number; yaw: number }
export type Plot = Field & { id: number; kind: string; y: number }
export interface Layout {
  historical?: {
    sights:Record<number,string>; stops:Record<number,Point>
    dry:(x:number,z:number)=>boolean; bank:(x:number,z:number)=>Point|undefined
    seats:Point[]; stalls:Point[]; timber:Point[]; fishing:Point[]; through:number[]
  }
  plots: Plot[]
  roads: Point[][]
  /** Full widths in the same order as roads. */
  roadWidths: number[]
  /** Pedestrian approaches from civic buildings to the main streets. */
  paths: Point[][]
  fields: Field[]
  bridges: Point[][]
  height: (x: number, z: number) => number
  walkHeight: (x: number, z: number) => number
  riverX: (z: number) => number
  /** Full bank-to-bank width. */
  riverWidth: (z: number) => number
  /** Both endpoints included. Waypoints are safe for callers to modify. */
  route: (a: Point, b: Point) => Point[]
}

const { sin, cos, abs, min, max, hypot, atan2, floor, ceil } = Math
const clamp = (x: number, lo = 0, hi = 1) => min(hi, max(lo, x))
const smooth = (t: number) => { const u = clamp(t); return u * u * (3 - 2 * u) }
const dist = (a: Point, b: Point) => hypot(b[0] - a[0], b[1] - a[1])
const DECK = 1.48

export function entrance(plot: Plot, offset = 1.2): Point {
  const d = plot.d / 2 + offset
  return [plot.x + sin(plot.yaw) * d, plot.z + cos(plot.yaw) * d]
}

function rng(seed: number) {
  let v = seed | 0
  return () => {
    v = (v + 0x6d2b79f5) | 0
    let h = Math.imul(v ^ (v >>> 15), 1 | v)
    h ^= h + Math.imul(h ^ (h >>> 7), 61 | h)
    return ((h ^ (h >>> 14)) >>> 0) / 4294967296
  }
}

// Compact oriented boxes make narrow courtyards possible on diagonal streets.
type Box = { x: number; z: number; u: number; v: number; s: number; c: number; r: number }
function box(p: Field): Box {
  return { x: p.x, z: p.z, u: p.w * .5, v: p.d * .5, s: sin(p.yaw), c: cos(p.yaw), r: hypot(p.w,p.d) * .5 }
}
function corner(b: Box, i: number, pad = 0): Point {
  const u = (i & 1 ? -1 : 1) * (b.u + pad)
  const v = (i & 2 ? -1 : 1) * (b.v + pad)
  return [b.x + b.c * u + b.s * v, b.z - b.s * u + b.c * v]
}
function overlap(a: Box, b: Box, pad: number) {
  const x = b.x - a.x, z = b.z - a.z, r = a.r + b.r + pad
  if (x*x + z*z > r*r) return false
  const c = abs(a.s*b.s + a.c*b.c), s = abs(a.s*b.c - a.c*b.s)
  return abs(x*a.c - z*a.s) < a.u + c*b.u + s*b.v + pad &&
         abs(x*a.s + z*a.c) < a.v + s*b.u + c*b.v + pad &&
         abs(x*b.c - z*b.s) < b.u + c*a.u + s*a.v + pad &&
         abs(x*b.s + z*b.c) < b.v + s*a.u + c*a.v + pad
}
function inside(p: Point, b: Box, pad = 0) {
  const x = p[0]-b.x, z = p[1]-b.z
  return abs(x*b.c-z*b.s) < b.u + pad && abs(x*b.s+z*b.c) < b.v + pad
}
/** Separating axes of a segment and (optionally expanded) rotated footprint. */
function intersects(a: Point, b: Point, o: Box, margin: number): boolean {
  const x = (a[0]+b[0])*.5 - o.x, z = (a[1]+b[1])*.5 - o.z
  const dx = (b[0]-a[0])*.5, dz = (b[1]-a[1])*.5
  if (abs(x) > o.r + margin*1.42 + abs(dx) || abs(z) > o.r + margin*1.42 + abs(dz)) return false
  const u = o.u + margin, v = o.v + margin
  const du = dx*o.c - dz*o.s, dv = dx*o.s + dz*o.c
  return abs(x*o.c - z*o.s) <= u + abs(du) && abs(x*o.s + z*o.c) <= v + abs(dv)
      && abs(x*dz - z*dx) <= u*abs(dv) + v*abs(du)
}

function riverValley(seed: number, region: string) {
  const rand = rng(seed ^ 0xe845)
  const a = rand()*6.28, b = rand()*6.28, c = rand()*6.28
  const highland = region === 'andes' || region === 'japan'
  const lowland = region === 'mesopotamia' || region === 'nile' || region === 'steppe'
  const relief = highland ? 1.5 : lowland ? .45 : 1
  const bridgeZs = [9+rand()*3, -52-rand()*9]
  // Terrain generation scans rows. Reuse the cross section for all vertices
  // on one latitude without allocating a lookup table for the whole valley.
  let centerZ=NaN, widthZ=NaN, center=0, width=0
  const riverX = (z: number) => {
    if (z!==centerZ) {
      centerZ=z
      center=-59 + 4.2*sin(z*.039 + a) + 2.7*sin(z*.067 + b)
        + .8*cos(z*.116 + c) + 29 * smooth((abs(z)-60)/180)*sin(z*.021 + b)
    }
    return center
  }
  const riverWidth = (z: number) => {
    if (z!==widthZ) {
      widthZ=z
      width=16 + 1.55*cos(z*.074 + b) + 1.25*sin(z*.032 + c)
    }
    return width
  }
  const bank = (z: number, side = 1) => riverX(z) + side*riverWidth(z)*.5
  const bridges: Point[][] = bridgeZs.map(z => [[bank(z,-1)-4.5,z], [bank(z)+4.5,z]])
  const height = (x: number, z: number) => {
    const land = abs(x-riverX(z)) - riverWidth(z)*.5
    if (land < 0) return max(-2.2, land*.64)
    const r = Math.sqrt(x*x+z*z)
    // Gentle slopes under houses. Higher frequencies emerge beyond cultivated land.
    const bed = 1.27 + .14*sin(x*.044+z*.036+a) + .18*cos(z*.05+b)
    if (r<=52 && land>12) return bed
    const fringe = (.85 + .58*sin(z*.041+a) + .52*cos(x*.048+b)) * smooth((r-52)/95)
    let y = bed + fringe*smooth((land-4)/22)
    if (r > 130) {
      const ridges = 7 + 4.8*cos(x*.041+z*.025+a) + 3.25*sin(z*.039-x*.015+c)
      const peaks = 74 + 34*sin(x*.023+b)*cos(z*.031+a) + 21*cos(z*.027-x*.037)
        + 10*sin(x*.08+z*.044+c) + 4*sin(x*.104-z*.13)
      y += relief*smooth((land-5)/100) *
        (ridges*smooth((r-130)/92) + peaks*smooth((r-209)/272))
    }
    // Level the abutments, while leaving the actual riverbed uninterrupted.
    const dz = min(abs(z-bridgeZs[0]), abs(z-bridgeZs[1]))
    const approach = 1-smooth(max((dz-2.6)*.23, (land-5)*.15))
    return (y + (DECK-y)*approach) * smooth(land/2.6)
  }
  const walkHeight = (x: number,z: number) => {
    for (const [p,q] of bridges) {
      if (abs(z-p[1]) <= 2.4 && x >= p[0] && x <= q[0]) return DECK
    }
    return height(x,z)
  }
  return { riverX, riverWidth, height, walkHeight, bridges, bank }
}

type Segment = { a: Point; b: Point; i: number; j: number; radius: number; length: number; bridge: boolean }
type Node = { p: Point; links: { to: number; length: number }[] }
type Site = { p: Point; nx: number; nz: number; radius: number; score: number }

function streets(seed: number, era: number, region: string, valley: ReturnType<typeof riverValley>) {
  const rand = rng(seed ^ 0x70a39)
  // Three related street patterns share the river crossings and civic sites.
  // The early paths follow small groups of shelters. Surveyed blocks retain
  // an older riverside lane, while in other towns older tracks are widened.
  const camp = era===0 || (era<5 && region==='steppe') ||
    (era<3 && ['eastAfrica','westAfrica','oceania'].includes(region))
  const planned = !camp && ((era>=6 && ((seed>>>5)&3)!==0) ||
    (era>=2 && ['china','japan','mesopotamia','mesoamerica','nile'].includes(region)) ||
    (era===3 && region==='mediterranean') || (era>=6 && region==='northAmerica'))
  const organic = planned ? .065 : camp ? 1.21 : era < 2 ? 1.15 : 1
  const vary = (n: number) => (rand()*2-1)*n*organic
  const major = era===0 ? 2.18 : camp ? 3.1 : era < 2 ? 3.6 : era >= 6 ? 5.4 : 4.95
  const lane = era===0 ? 1.52 : camp ? 2.3 : era < 2 ? 2.45 : era >= 6 ? 3.9 : 3.15
  const roads: Point[][] = [], roadWidths: number[] = [], nodes: Node[] = []
  const segments: Segment[] = [], sites: Site[] = []
  const ids = new Map<Point,number>()
  function id(p: Point) {
    let n = ids.get(p)
    if (n === undefined) { n = nodes.length; ids.set(p,n); nodes.push({p, links:[]}) }
    return n
  }
  function link(a: Point,b: Point,width: number,bridge=false) {
    const i=id(a), j=id(b), length=dist(a,b)
    if (length < .0001) return
    nodes[i].links.push({to:j,length}); nodes[j].links.push({to:i,length})
    segments.push({ a,b,i,j,length,radius:width*.5,bridge })
  }
  function street(a: Point,b: Point,width=lane,bend=1.3, bankSide=0) {
    const l=dist(a,b), steps=ceil(l/3.45)
    const nx = (a[1]-b[1])/l, nz = (b[0]-a[0])/l
    const side=a[0]<valley.riverX(a[1]) ? -1 : 1
    const wander=camp && l>50 && !bankSide ? 1.6 : 1
    const path=[a], curve=vary(bend*wander), sCurve=vary(bend*.31*wander)
    for (let k=1;k<steps;k++) {
      const t=k/steps, shift=sin(Math.PI*t)*curve+sin(2*Math.PI*t)*sCurve
      const z=a[1]+(b[1]-a[1])*t+nz*shift
      let x=a[0]+(b[0]-a[0])*t+nx*shift
      if (bankSide) {
        const da=a[0]-valley.bank(a[1],bankSide), db=b[0]-valley.bank(b[1],bankSide)
        x = valley.bank(z,bankSide) + da+(db-da)*t + nx*shift
      }
      // A bend in a long track can meet a meander beyond the last houses.
      const edge=valley.bank(z,side)+4.5*side
      if (side*(x-edge)<0) x=edge
      path.push([x,z])
    }
    path.push(b)
    for (let k=1;k<path.length;k++) link(path[k-1],path[k],width)
    roads.push(path); roadWidths.push(width)
    // Frontages have their own tangents rather than inheriting an axis-aligned grid.
    for (let k=2;k<2*path.length-3;k++) {
      const i=k>>1, u=path[i], v=path[i+1]
      const p: Point=k%2 ? [(u[0]+v[0])*.5,(u[1]+v[1])*.5] : u
      const prev=path[i-1+k%2], x=v[0]-prev[0], z=v[1]-prev[1]
      const scale=1/hypot(x,z)
      for (const sign of [-1,1]) {
        const sx = -z*scale*sign, sz=x*scale*sign
        const score=hypot(p[0]-sx*8,p[1]-sz*8) + rand()*(camp ? 19 : 9) - width
        sites.push({p, nx:sx, nz:sz, radius:width*.5, score})
      }
    }
  }
  const [[bw,be],[nw,ne]]=valley.bridges
  const center: Point=[0,0], west: Point=[-24,4]
  const south: Point=planned ? [0,26] : camp ? [3+vary(5),24+vary(3)] : [4+vary(3),30+vary(3)]
  const east: Point=[14.8,-5], northeast: Point=planned ? [14.8,-31] : [19+vary(4),-31+vary(3)]
  const north: Point=[-12.3,-13], gate: Point=planned ? [-12.3,-31] : [-12+vary(2),-32+vary(3)]
  const quay: Point=[min(-35,be[0]+6),be[1]]
  const harbor: Point=[min(-33.9,valley.bank(-10)+13.4),-10]
  const pier: Point=[min(-34.8,valley.bank(-30)+12.6),-30]
  const upstream: Point=[ne[0]+6, ne[1]]
  const southwest: Point=planned ? [-24,26] : [-24+vary(3),33+vary(4)]
  const southeast: Point=planned ? [41,26] : [33+vary(4),24+vary(5)]
  const junction: Point=planned ? [41,-5] : [36+vary(3),-8+vary(3)]
  // Public square, two civic landmarks, an approach from the river and a back lane.
  street(center,west,major,1.2); street(center,south,major,1.5); street(center,east,major,.75)
  street(west,quay,major,.55); street(quay,be,major,.18)
  street(center,north,lane,.95); street(north,gate,lane,.5); street(east,northeast,lane,.8)
  street(east,junction,major,.65)
  if (!camp) street(gate,northeast,lane,1.7)
  street(quay,harbor,lane,.35,1); street(harbor,pier,lane,.4,1)
  street(pier,gate,lane,.9); street(pier,upstream,lane,.6,1); street(upstream,ne,lane,.15)
  street(west,southwest,lane,camp ? 3.4:1.3); street(southwest,south,lane,camp ? 4:1.8)
  street(south,southeast,lane,camp ? 4.5:2.2)
  if (!camp) street(southeast,junction,lane,1.4)
  if (!planned) street(junction,northeast,lane,camp ? 3.8:1.7)

  const northCross: Point=planned ? [-12.3,ne[1]] : [-7+vary(5),ne[1]-3+vary(3)]
  const hill: Point=planned ? [14.8,ne[1]] : [24+vary(6),-61+vary(5)]
  const windmill: Point=planned ? [67,-31] : [57+vary(5),-42+vary(6)]
  const meadow: Point=planned ? [67,-5] : [67+vary(5),-5+vary(4)]
  const ford: Point=planned ? [67,26] : [56+vary(5),38+vary(4)]
  const exit: Point=planned ? [0,55] : [7+vary(7),62+vary(4)]
  const shore: Point=[valley.bank(58)+13.8,58]
  const orchard: Point=planned ? [-24,55] : [-24+vary(4),64+vary(4)]
  // Leave room to turn back towards the river at the foot of the orchard.
  if (orchard[0]-shore[0]<9 && orchard[1]>62) {
    orchard[0]=shore[0]+9
    orchard[1]=62
  }
  street(upstream,northCross,lane,2.5); street(gate,northCross,major,1.9)
  street(northCross,hill,lane,camp ? 5.6 : 2.4); street(northeast,hill,lane,2.15)
  if (planned) {
    const cross: Point=[41,-31], upper: Point=[41,ne[1]], lower: Point=[41,55]
    street(northeast,cross); street(cross,windmill); street(cross,junction)
    street(cross,upper); street(upper,hill)
    street(southeast,lower); street(lower,exit)
  } else street(northeast,windmill,lane,camp ? 5 : 2.7)
  street(windmill,meadow,lane,camp ? 4.8 : 2.4)
  street(junction,meadow,major,2.1); street(meadow,ford,lane,3)
  street(southeast,ford,lane,1.9); street(south,exit,major,2.95)
  street(southwest,orchard,lane,2.1)
  if (!camp) street(orchard,exit,lane,3)
  street(orchard,shore,lane,1); street(shore,quay,lane,1,1)
  const westBank: Point=[bw[0]-7,bw[1]], westGate: Point=[nw[0]-7,nw[1]]
  street(bw,westBank,major,.4); street(nw,westGate,lane,.25)
  street(westBank,westGate,lane,1,-1)
  // Carry the trade routes through the farms. Keep their ends away from the village.
  street(westBank,[-159,32+vary(20)],major,6.5)
  street(westGate,[-149,-86+vary(10)],lane,4.9)
  street(westBank,[min(-110,bw[0]-36),122],lane,5.8)
  street(northCross,[-9+vary(8),-156],major,6)
  street(windmill,[128,-109+vary(14)],lane,4.3)
  street(meadow,[163,5+vary(16)],major,5)
  street(ford,[119+vary(11),108],lane,6.4)
  street(exit,[22+vary(24),160],major,6.2)
  for (const [a,b] of valley.bridges) link(a,b,4.8,true)
  return { roads,roadWidths,nodes,segments,sites,planned,camp }
}

const purposes: Record<string,Point> = {
  hall:[16,12], temple:[13,18], market:[12,9], workshop:[9,8], granary:[8,7],
  mill:[9,9], farm:[8,7], mine:[8,7], dock:[9,6], school:[11,9]
}

function develop(seed: number, era: number, count: number,
    valley: ReturnType<typeof riverValley>, network: ReturnType<typeof streets>) {
  const {sites,segments,planned,camp} = network
  const rand = rng(seed ^ 0x79e815)
  const plots: Plot[] = [], fields: Field[] = [], occupied: Box[] = []
  const forecourts: Box[] = []
  // Cache nearby roads per block. The pad covers the largest rotated field
  // plus the road half-width and verge. Footprints still use exact tests.
  const roads=new Map<number,Segment[]>()
  const cell=(x: number) => floor(x/24)
  for (const s of segments) {
    const x0=cell(min(s.a[0],s.b[0])-27),x1=cell(max(s.a[0],s.b[0])+27)
    const z0=cell(min(s.a[1],s.b[1])-27),z1=cell(max(s.a[1],s.b[1])+27)
    for (let x=x0;x<=x1;x++) for (let z=z0;z<=z1;z++) {
      const key=x*1024+z
      const row=roads.get(key)
      if (row) row.push(s)
      else roads.set(key,[s])
    }
  }
  const shore = (x: number, z: number) => abs(x-valley.riverX(z)) - valley.riverWidth(z)*.5
  function free(b: Box, gap: number, verge: number, bank: number, building=true) {
    for (const o of occupied) if (overlap(b,o,gap)) return false
    for (const o of forecourts) if (overlap(b,o,.3)) return false
    const nearby=roads.get(cell(b.x)*1024+cell(b.z))
    if (nearby) for (const s of nearby) if (intersects(s.a,s.b,b,s.radius+verge)) return false
    const level=building ? valley.height(b.x,b.z) : 0
    for (let i=0;i<4;i++) {
      const [x,z] = corner(b,i)
      if (shore(x,z) < bank || x*x/116.64 + z*z/90.25 < 1) return false
      if (building && abs(valley.height(x,z)-level)>.32) return false
    }
    return true
  }
  function add(kind: string, f: Field) {
    occupied.push(box(f))
    plots.push({ ...f, kind, id: plots.length, y: valley.height(f.x,f.z) })
  }
  // A civic axis on the north side leaves the market square open from the south.
  add('hall',{x:1.4,z:-17,w:16,d:12,yaw:planned ? 0 : -.036})
  add('temple',{x:-22.45,z:-13.45,w:13,d:18,yaw:planned ? 0 : .044})
  add('market',{x:16.45,z:6.35,w:12,d:9,yaw:planned ? -Math.PI/2 : -1.52})
  for (const p of plots) {
    const [x,z]=entrance(p,1.25)
    forecourts.push(box({x,z,w:p.w*.64,d:2.5,yaw:p.yaw}))
  }

  function frontage(site: Site,w: number,d: number,setback: number,turn: number): Field {
    const r = site.radius + setback + d*.5
    return {x:site.p[0]-site.nx*r, z:site.p[1]-site.nz*r, w,d,
      yaw:atan2(site.nx,site.nz) + turn}
  }
  const ranked = sites.slice().sort((a,b)=>a.score-b.score)
  // Try the desired neighbourhood first. Sort distant frontages only when
  // the local area has already filled up with houses or is unsuitable.
  function* near(list: Site[],offset: number,x: number,z: number) {
    function distance(s: Site) {
      const dx=s.p[0]-s.nx*offset-x, dz=s.p[1]-s.nz*offset-z
      return dx*dx+dz*dz
    }
    const order=(a: Site,b: Site) => distance(a)-distance(b)
    yield* list.filter(s => distance(s)<=24*24).sort(order)
    yield* list.filter(s => distance(s)>24*24).sort(order)
  }
  function placeWork(kind: string, x: number, z: number) {
    const [w,d] = purposes[kind]
    for (const s of near(sites,7,x,z)) {
      if (kind==='dock' && s.nx < .7) continue
      const f = frontage(s,w,d,1.79,(rand()-.5)*.075)
      if (free(box(f),1.6,.95,2.15)) {
        add(kind,f)
        return true
      }
    }
    return false
  }
  // Align a landing with the bank tangent, even when the road bends away.
  function mooring() {
    for (let i=0;i<88;i++) {
      const z = i<48 ? -7 + (i%2===0 ? i*.5 : -(i+1)*.5) : i-31
      const slope = (valley.bank(z+4.5)-valley.bank(z-4.5))/9
      const yaw=atan2(1,-slope)
      for (const inset of [5.72,6.05,6.5]) {
        const f = { x: valley.bank(z)+inset*hypot(1,slope),z,w:9,d:6,yaw }
        if (free(box(f),1.55,.88,2.56)) { add('dock', f); return }
      }
    }
    placeWork('dock',valley.bank(-10)+5.6,-10)
  }
  mooring()
  placeWork('workshop',-14,14)
  placeWork('granary',24,18)
  placeWork('school',-3,-30)
  placeWork('mill',45,-31)
  placeWork('mine',-18,-52)
  placeWork('farm',41,34)
  placeWork('farm',-12,49)

  const fieldCount = era === 0 ? 0 : clamp(4+floor(count*.14),8,22)
  const pasture = ranked.filter(s => s.score>35 && s.score<131)
  function field(f: Field) {
    const b=box(f)
    // Large corners can clear the bank while an edge spans a bend.
    if (shore(f.x,f.z)<b.r+2.4 || hypot(f.x,f.z)>138 || !free(b,1.45,1.06,3,false)) return false
    fields.push(f)
    occupied.push(b)
    return true
  }
  if (fieldCount) {
    // Preserve strips of arable land as the town spreads around them.
    for (const [x,z] of [[26,44],[-89,21],[47,-56],[-21,82]]) {
      for (const s of near(pasture,11,x,z)) {
        if (field(frontage(s,15+rand()*5,13+rand()*6,2.6,.02))) break
      }
    }
  }
  // Combine a few longer blocks with smaller infill houses. As the population
  // grows, it acquires another workplace or service every few blocks.
  let reserved = -1
  const extra = ['workshop','farm','granary','market','workshop','farm','school','mill','workshop','farm']
  function grow() {
    if (plots.length >= 31 && (plots.length-31)%10 === 0 && plots.length+3 < count) {
      const n = floor((plots.length-31)/10), angle = n*2.4-.73
      placeWork(extra[n%extra.length],cos(angle)*39,sin(angle)*39)
    }
  }
  for (let pass=0;pass<2 && plots.length<count;pass++) {
    for (const s of ranked) {
      if (plots.length>=count) break
      if (pass===0 && s.score>123) break
      const size = era < 2 ? .83 : 1
      const w = (6.35+rand()*3.25)*size
      const d = (6.1+rand()*2.35)*size
      let f = frontage(s,w,d,1.5+rand()*(camp ? 2.6 : .76),(rand()-.5)*(planned ? .05 : camp ? .54 : .185))
      if (!free(box(f),1.44,.92,2.8)) {
        f=frontage(s,6.05*size,6.05*size,1.5,0)
        if (!free(box(f),pass ? 1.18 : 1.31,.75,2.75)) continue
      }
      // Most structures stay on the original bank until the center fills in.
      if (!pass && f.x<valley.riverX(f.z) && rand()<.25) continue
      if (reserved===-1 && f.z>10 && abs(f.x)<27) reserved=plots.length
      add('home',f)
      grow()
    }
  }
  if (reserved>=0) {
    // The economy starts a small amount of construction. Put one lot near the square.
    const last=plots.length-1
    ;[plots[last],plots[reserved]]=[plots[reserved],plots[last]]
    plots[reserved].id=reserved; plots[last].id=last
  }
  // Cultivated land tends to follow the same lanes as houses. Keep places to
  // pass between paddocks and allow enough verge for a hedge or a roadside ditch.
  for (let pass=0;pass<5 && fields.length<fieldCount;pass++) {
    for (const s of pasture) {
      if (fields.length>=fieldCount) break
      const w = (pass ? 13 : 19)+rand()*(pass ? 8:12), d = (pass ? 12 : 18)+rand()*(pass ? 7:13)
      const setback = [3,2.75,15,27,41][pass]+rand()*2
      field(frontage(s,w,d,setback,(rand()-.5)*.09))
    }
  }
  return { plots,fields }
}

type Access = { path: Point[]; seg: Segment; t: number }
type Paths = { length: Float64Array; next: Int32Array }

function makeRouter(network: ReturnType<typeof streets>, valley: ReturnType<typeof riverValley>,
                    plots: Plot[], fields: Field[]) {
  const {segments,nodes}=network
  const obstacles=[...plots,...fields].map(box)
  const cache=new Map<string,Access>()
  const trees: (Paths|undefined)[] = []

  // A shortest-path tree per destination allows the market, homes and workshops
  // to serve an entire crowd without calculating the same journey at each tick.
  function tree(dest: number): Paths {
    const cached=trees[dest]
    if (cached) return cached
    const length=new Float64Array(nodes.length).fill(Infinity)
    const next=new Int32Array(nodes.length).fill(-1)
    const queue=[dest]
    length[dest]=0
    while (queue.length) {
      let nearest=0
      for (let k=1;k<queue.length;k++) if (length[queue[k]]<length[queue[nearest]]) nearest=k
      const n=queue[nearest]
      queue[nearest]=queue[queue.length-1]
      queue.pop()
      for (const edge of nodes[n].links) {
        const d=length[n]+edge.length
        if (d<length[edge.to]) {
          if (length[edge.to]===Infinity) queue.push(edge.to)
          length[edge.to]=d
          next[edge.to]=n
        }
      }
    }
    return trees[dest]={ length,next }
  }
  function visible(a: Point,b: Point,pad: number) {
    for (const o of obstacles) if (intersects(a,b,o,pad)) return false
    // A short cut to a closer street must not jump the stream or a meander.
    if (min(a[0],b[0]) < -35) {
      const steps=ceil(dist(a,b))
      for (let k=1;k<steps;k++) {
        const t=k/steps, x=a[0]+(b[0]-a[0])*t, z=a[1]+(b[1]-a[1])*t
        if (abs(x-valley.riverX(z)) < valley.riverWidth(z)*.5+.95 && valley.walkHeight(x,z)<1) return false
      }
    }
    return true
  }
  function attach(p: Point, pad: number, limit=Infinity): Access | undefined {
    // Most points can join the geometrically nearest segment. Do one line-of-
    // sight test there before widening the search to all visible connectors.
    for (let pass=0;pass<2;pass++) {
      let best=limit*limit, found: Access|undefined
      for (const seg of segments) {
        const {a,b,length}=seg
        // A bridge can only be entered from an abutment or from its own deck.
        if (seg.bridge && abs(p[1]-a[1])>seg.radius) continue
        const dx=b[0]-a[0], dz=b[1]-a[1]
        const t = clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(length*length))
        const x=a[0]+dx*t, z=a[1]+dz*t, d=(p[0]-x)**2+(p[1]-z)**2
        if (d>=best) continue
        const q: Point = [x,z]
        if (!pass || visible(p,q,pad)) {
          found={path:[p,q],seg,t}
          best=d
          if (best<1e-8) break
        }
      }
      if (!found || pass || best<1e-8 || visible(p,found.path[1],pad)) return found
    }
  }
  // Most walks start and end on a frontage. A fishing spot behind a dock or
  // a paddock behind another paddock can instead require several turns. Search
  // a small visibility graph of clear corners until it meets the street network.
  function aroundCorners(start: Point): Access | undefined {
    const candidates: Point[]=[start]
    for (const o of obstacles) {
      if (abs(o.x-start[0])>23+o.r || abs(o.z-start[1])>23+o.r) continue
      for (let j=0;j<4;j++) {
        const p=corner(o,j,.55)
        if (dist(p,start)<24) candidates.push(p)
      }
    }
    const side=start[0]<valley.riverX(start[1]) ? -1 : 1
    if (abs(start[0]-valley.bank(start[1],side))<6) {
      for (let dz=-20;dz<=20;dz+=4) {
        const z=start[1]+dz
        candidates.push([valley.bank(z,side)+side*1.55,z])
      }
    }
    const costs=new Float64Array(candidates.length).fill(Infinity)
    const prev=new Int32Array(candidates.length).fill(-1)
    let best=Infinity, result: Access|undefined
    costs[0]=0
    for (;;) {
      let i=-1, cost=best
      for (let j=0;j<costs.length;j++) if (costs[j]>=0 && costs[j]<cost) {
        i=j; cost=costs[j]
      }
      if (i<0) break
      const via=candidates[i]
      costs[i]=-1
      if (i>0) {
        const step=attach(via,.28,min(24,best-cost))
        if (step) {
          result=step
          best=cost+dist(via,step.path[1])
          for (let j=prev[i];j>=0;j=prev[j]) result.path.unshift(candidates[j])
        }
      }
      for (let j=1;j<candidates.length;j++) {
        if (costs[j]<0 || costs[j]<=cost) continue
        const d=cost+dist(via,candidates[j])
        if (d<best && d<costs[j] && visible(via,candidates[j],.23)) {
          costs[j]=d; prev[j]=i
        }
      }
    }
    return result
  }
  function approach(p: Point): Access {
    const key=p[0]+','+p[1]
    const cached=cache.get(key)
    if (cached) return cached
    let start=p
    for (let k=0;k<obstacles.length;k++) {
      if (!inside(p,obstacles[k],.04)) continue
      if (k<plots.length) start=entrance(plots[k])
      else {
        const b=obstacles[k]
        start=[b.x+b.s*(b.v+.75),b.z+b.c*(b.v+.75)]
      }
      break
    }
    let found=attach(start,.33,18) ?? aroundCorners(start)
    if (!found) {
      found=attach(start,0)
      // Last resort for points in open water or outside the surveyed area.
      if (!found) {
        let best=Infinity
        for (const seg of segments) {
          const d=dist(seg.a,start)
          if (d<best) { best=d; found={path:[start,seg.a],seg,t:0} }
        }
      }
    }
    if (start!==p) found!.path.unshift(p)
    if (cache.size>=2048) cache.clear()
    cache.set(key,found!)
    return found!
  }
  function route(a: Point,b: Point): Point[] {
    const direct=dist(a,b)
    if (direct<1e-5 || (direct<7 && visible(a,b,.32))) return [[...a],[...b]]
    const from=approach(a), to=approach(b)
    const out: Point[]=[]
    function append(p: Point) {
      const prev=out[out.length-1]
      if (!prev || abs(prev[0]-p[0])+abs(prev[1]-p[1])>1e-5) out.push([p[0],p[1]])
    }
    for (const p of from.path) append(p)
    if (from.seg!==to.seg) {
      let cost=Infinity, first=-1, last=-1
      for (const dest of [to.seg.i,to.seg.j]) {
        const {length}=tree(dest)
        const tail=(dest===to.seg.i ? to.t : 1-to.t)*to.seg.length
        for (const src of [from.seg.i,from.seg.j]) {
          const head=(src===from.seg.i ? from.t : 1-from.t)*from.seg.length
          const d=length[src]+head+tail
          if (d<cost) { cost=d; first=src; last=dest }
        }
      }
      if (last!==-1) {
        const {next}=tree(last)
        for (let n=first;n!==-1;n=next[n]) {
          append(nodes[n].p)
          if (n===last) break
        }
      }
    }
    for (let i=to.path.length-1;i>=0;i--) append(to.path[i])
    if (out.length<2) out.push([...b])
    return out
  }
  const paths=plots.slice(0,3).map(p => [entrance(p,-.22),...approach(entrance(p)).path])
  return {route,paths}
}

export function createLayout(seed: number, era: number, region: string, count = 75): Layout {
  const valley=riverValley(seed,region)
  const network=streets(seed,era,region,valley)
  const {plots,fields}=develop(seed,era,count,valley,network)
  const {route,paths}=makeRouter(network,valley,plots,fields)
  const {riverX,riverWidth,height,walkHeight,bridges}=valley
  const {roads,roadWidths}=network
  return {plots,roads,roadWidths,paths,fields,bridges,height,walkHeight,riverX,riverWidth,route}
}
