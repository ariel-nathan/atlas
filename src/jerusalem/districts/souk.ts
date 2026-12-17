import type { MeshBuilder, V3 } from '../../mesh.ts'
import type { District } from '../types.ts'

// Local +Z runs along the passage to the east. Local +X faces the north shops.
// The public market centreline is credited in docs/research/jerusalem-souk.md.
const yaw = Math.PI / 2 + 0.100585
const length = 94.5, run = 91.8, bays = 30, pitch = run / bays
const aisle = 2.75, edge = 7.05, spring = 5.26
const stone = [0xb9ac94, 0xc6bba3, 0xb9ac99, 0xc6b49a, 0xcabfa9]
const chalk = 0xd7c9ae, aged = 0xa59784, shadow = 0x62584e, glass = 0x404c4e
const cedar = 0x83583e, wood = 0x634431, iron = 0x493e34, brass = 0xc39650
const dye = [0x92483c, 0x377571, 0xc68b43, 0x415677, 0x803c51, 0x728760, 0xd4b592]
type Arc = [number, number][]

/** Front-facing details. The positive local Z axis points out of the wall. */
function panel(m: MeshBuilder, x: number, y: number, z: number, w: number, h: number, color: number) {
  const a = x-w/2, b = x+w/2, lo = y-h/2, hi = y+h/2
  m.quad([a,lo,z], [b,lo,z], [b,hi,z], [a,hi,z], color)
}

/** A shelf or counter set against a backing wall. Leave its hidden face out. */
function ledge(m: MeshBuilder, x: number, y: number, z: number, w: number, h: number, d: number, color: number) {
  const a = x-w/2, b = x+w/2, lo = y-h, t = z-d
  panel(m,x,y-h/2,z,w,h,color)
  m.quad([a,y,z], [b,y,z], [b,y,t], [a,y,t], color)
    .quad([a,lo,t], [a,lo,z], [a,y,z], [a,y,t], color)
    .quad([b,lo,z], [b,lo,t], [b,y,t], [b,y,z], color)
  if (lo>1.2) m.quad([a,lo,t], [b,lo,t], [b,lo,z], [a,lo,z], color)
}

function curve(radius: number, base: number, rise: number, n: number, point = .23): Arc {
  const result: Arc = []
  for (let i = 0; i <= n; i++) {
    const t = (i/n-.5)*Math.PI, u = Math.sin(t)
    result.push([radius*u, base+rise*Math.cos(t)*(1-point*Math.abs(u))])
  }
  return result
}

/** Individual voussoirs, with an actual opening through the stone.
 * Where a wall continues above the arch, fill up to its cornice. */
function arch(m: MeshBuilder, inside: Arc, outside: Arc, depth: number, palette: number[],
  back = false, top = 0) {
  for (let i = 0; i < inside.length-1; i++) {
    const a = inside[i], b = inside[i+1], c = outside[i+1], d = outside[i]
    const color = palette[i%palette.length]
    m.quad([...a,0], [...b,0], [...c,0], [...d,0], color)
    if (depth)
      m.quad([...a,0], [...a,-depth], [...b,-depth], [...b,0], aged)
    if (back)
      m.quad([...b,-depth], [...a,-depth], [...d,-depth], [...c,-depth], color)
    if (top)
      m.quad([...d,0], [...c,0], [c[0],top,0], [d[0],top,0], stone[2])
  }
}

// Each bay has a roof opening. Six larger shafts have clipped corners.
function skylight(m: MeshBuilder, large: boolean) {
  const rim = (x: number, z: number, cut = 0): Arc => cut
    ? [[-x+cut,-z],[x-cut,-z],[x,-z+cut],[x,z-cut],[x-cut,z],[-x+cut,z],[-x,z-cut],[-x,-z+cut]]
    : [[-x,-z],[x,-z],[x,z],[-x,z]]
  const a = large ? .54 : .29, b = large ? .81 : .43, bevel = large ? .27 : 0
  const hole = rim(a,b,bevel), cap = rim(a+.104,b+.104,bevel)
  // Extra vertices on the boundary of the rectangle line up with the octagon.
  const w = .78, h = pitch/2
  const bounds: Arc = large
    ? [[-w,-h],[w,-h],[w,-b],[w,b],[w,h],[-w,h],[-w,b],[-w,-b]]
    : rim(w,h)
  function at(path: Arc, j: number, y: number): V3 {
    const [x,z] = path[j%path.length]
    return [x,y,z]
  }
  for (let i = 0; i < hole.length; i++) {
    const j = i+1, high = large ? 9.13 : 9.02
    m.quad(at(bounds,i,8.45), at(bounds,j,8.45), at(hole,j,8.45), at(hole,i,8.45), stone[3])
      .quad(at(bounds,j,8.9), at(bounds,i,8.9), at(cap,i,8.9), at(cap,j,8.9), stone[1])
      .quad(at(hole,i,8.45), at(hole,j,8.45), at(hole,j,high), at(hole,i,high), aged)
      .quad(at(cap,i,8.9), at(cap,i,high), at(cap,j,high), at(cap,j,8.9), stone[0])
      .quad(at(cap,j,high), at(cap,i,high), at(hole,i,high), at(hole,j,high), chalk)
  }
}

function vault(m: MeshBuilder) {
  const start = -run/2, end = run/2
  // A continuous barrel with two reveals along the slotted crown.
  const shell: Arc = [[-aisle,spring],[-2.64,6.15],[-2.26,7.02],[-1.64,7.79],[-.78,8.45]]
  const roof: Arc = [[-2.84,7.19],[-2.39,7.83],[-1.67,8.49],[-.78,8.9]]
  for (const line of [shell,roof]) {
    m.material = line === shell ? 14 : 0
    for (let side = 0; side < 2; side++) {
      m.push(0,0,0,side*Math.PI)
      for (let i = 0; i < line.length-1; i++) {
        const a = line[i], b = line[i+1]
        if (line === shell) m.quad([...a,end], [...a,start], [...b,start], [...b,end], stone[i])
        else m.quad([...a,start], [...a,end], [...b,end], [...b,start], stone[(i+2)%5])
      }
      m.pop()
    }
  }
  m.material = 14
  const inner = curve(2.54,spring,3.02,12,.1), outer = curve(2.84,spring,3.54,12,.1)
  for (let i = 0; i < bays; i++) {
    const z = start+(i+.5)*pitch
    m.push(0,0,z)
    skylight(m,i%5===2)
    m.pop()
    if (i > 0) {
      m.push(0,0,z-pitch/2+.147)
      arch(m,inner,outer,.294,stone,true)
      m.pop()
    }
    if (i%3===1) {
      // The wire runs across the lane, clear of the opening above.
      m.material = 0
      m.box(0,4.94,z,5.58,.024,.024,iron)
        .box(0,4.63,z,.026,.63,.026,iron)
        .cylinder(0,4.29,z,.048,.21,.12,8,brass)
      m.material = 8
      m.cylinder(0,4.09,z,.155,.104,.28,8,0xf8d68a)
      m.material = 0
      m.cylinder(0,3.91,z,.137,.032,.08,8,iron)
      m.material = 14
    }
  }
}

// Varied civilian trade, composed from small objects rather than a single
// repeating painted storefront. Positions in each bay are illustrative.
function textiles(m: MeshBuilder, k: number) {
  for (let i = -1; i <= 1; i++) {
    const x = .59*i, y = 2.15-.137*((k+i+2)%3), z = -.12+.07*i
    const color = dye[(k+i+3)%dye.length]
    // Flared skirt, sleeves, yoke, embroidered panel and hem.
    m.quad([x-.245,y-1.09,z+.1],[x+.245,y-1.09,z+.1],[x+.146,y-.14,z],[x-.146,y-.14,z],color)
      .quad([x-.29,y-.39,z],[x-.14,y-.39,z],[x-.1,y,z],[x-.19,y-.06,z],color)
      .quad([x+.14,y-.39,z],[x+.29,y-.39,z],[x+.19,y-.06,z],[x+.1,y,z],color)
    panel(m,x,y-.115,z+.025,.3,.212,color)
    panel(m,x,y-.197,z+.036,.14,.27,chalk)
    panel(m,x,y-.2,z+.043,.075,.22,0x8a3730)
    m.quad([x,y-.272,z+.046],[x+.029,y-.202,z+.046],[x,y-.132,z+.046],[x-.029,y-.202,z+.046],brass)
    panel(m,x,y-1.01,z+.111,.456,.049,chalk)
    panel(m,x,(y+2.315)/2,z,.024,2.315-y,iron)
  }
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 2+(j+k)%3; i++) {
      ledge(m,(j-1.5)*.43,.842+i*.068,.46+.011*i,.409,.067,.38,dye[(k+i+2*j)%7])
    }
  }
}

function tea(m: MeshBuilder, flip: number) {
  // A brass pot on a tray with small straight-sided tea glasses.
  const x = flip*.37
  m.cylinder(x,.804,.25,.239,.194,.05,10,brass)
    .cylinder(x,.971,.25,.098,.169,.29,9,0xb58043)
    .cylinder(x,1.156,.25,.034,.121,.094,9,brass)
    .beam([x+.081,.929,.25],[x+.258,1.099,.25],.056,brass)
    .beam([x-.084,1.074,.25],[x-.235,1.048,.25],.036,wood)
    .beam([x-.235,1.048,.25],[x-.137,.903,.25],.036,wood)
  for (let i = 0; i < 3; i++) {
    const a = -x+(i-1)*.193
    m.cylinder(a,.834,.28,.052,.04,.119,6,0xba7340)
      .cylinder(a,.902,.28,.054,.052,.023,6,0xe5c998)
  }
}

function sweets(m: MeshBuilder, k: number) {
  const flavours = [0xd79e4e,0xaa5940,0x97844b,0xe4c49a,0x884c36]
  for (let j = 0; j < 3; j++) {
    const x = .548*(j-1)
    ledge(m,x,.841,.52,.52,.063,.486,brass)
    for (let i = 0; i < 3; i++) {
      ledge(m,x+.15*(i-1),.913,.48,.133,.072,.413,flavours[(k+j)%5])
    }
    panel(m,x,.701,.56,.15,.087,0xe8d6af)
  }
}

function beads(m: MeshBuilder, k: number) {
  // Amber and dyed bead loops on a dark timber display board.
  ledge(m,0,2.12,-.04,1.67,1.165,.425,wood)
  for (let j = 0; j < 5; j++) {
    const x = .32*(j-2), color = [brass,0xc9774f,0xe0c89c,0x5e9f98][(k+j)%4]
    const drop = .51+.09*((k+j)%4)
    for (let i = 0; i < 12; i++) {
      const a = i*Math.PI/6
      panel(m,x+.106*Math.sin(a),2.005-drop*(1-Math.cos(a))*.5,-.018,.052,.062,color)
    }
    panel(m,x,1.957-drop,-.007,.038,.109,color)
  }
}

function gifts(m: MeshBuilder, k: number) {
  for (let j = 0; j < 4; j++) {
    const x = .401*(j-1.5), h = .143+.07*((k+j)%3)
    ledge(m,x,.78+h,.505,.31,h,.33,dye[(2*j+k)%7])
    panel(m,x,.78+h/2,.51,.044,h,chalk)
    panel(m,x,.78+h*.65,.514,.31,.028,chalk)
    if (j%2) m.sphere(x,.898+h,.34,.121,.121,.121,dye[(k+j+3)%7],5)
  }
}

function shutter(m: MeshBuilder, k: number) {
  const color = [0x765038,0x4e6a61,0x734634,0x52646d][k%4]
  for (let j = 0; j < 8; j++)
    panel(m,(j-3.5)*.27,1.255,-.063,.259,2.444,color)
  for (const side of [-1,1]) {
    for (const y of [.36,2.14]) panel(m,.54*side,y,-.046,1.025,.084,iron)
    panel(m,.128*side,1.17,-.022,.061,.223,brass)
  }
}

function shop(m: MeshBuilder, i: number, k: number) {
  const open = k%5!==2 && k%7!==4
  const stall = k%6
  m.material = 14
  m.push(0,0,.018)
  // A lower, flatter shop arch in the western stretch.
  const rise = i < 16 ? .408 : .706
  arch(m,curve(1.08,2.35,rise,6,.06),curve(1.27,2.35,rise+.18,6,.06),.55,stone,false,spring)
  m.pop()
  m.material = 0
  panel(m,0,1.72,-.508,2.166,3.405,0x44382e)
  if (open) {
    for (const s of [-1,1]) panel(m,s*.998,1.2,-.078,.148,2.34,cedar)
    ledge(m,0,.741,.491,1.844,.689,.858,cedar)
    ledge(m,0,.778,.546,1.915,.064,.919,wood)
    for (let j = -1; j <= 1; j++) panel(m,j*.56,.403,.503,.5,.467,wood)
    if (stall !== 0 && stall !== 3 && stall !== 4) {
      for (let row = 0; row < 2; row++) {
        const y = 1.196+row*.431
        ledge(m,0,y,-.241,1.796,.053,.288,cedar)
        for (let j = -2; j <= 2; j++) {
          const h = .235+((j+k+row)%3)*.046
          panel(m,j*.322,y+h/2,-.282,.265,h,dye[(k+j+row+7)%7])
          panel(m,j*.322,y+.13,-.275,.133,.067,chalk)
        }
      }
    }
    if (stall===0 || stall===3) {
      panel(m,0,2.311,-.177,1.863,.04,brass)
      textiles(m,k)
    }
    else if (stall===1) sweets(m,k)
    else if (stall===2) tea(m,k%4===2 ? 1 : -1)
    else if (stall===4) beads(m,k)
    else gifts(m,k)
  } else shutter(m,k)
  // Openings into upper chambers. Keep glazing and joinery visibly distinct.
  panel(m,0,4.209,.024,1.029,1.257,aged)
  panel(m,0,4.206,.039,.841,1.066,glass)
  for (const x of [-.209,0,.209]) panel(m,x,4.2,.053,.031,1.071,wood)
  panel(m,0,4.26,.068,.849,.045,wood)
  ledge(m,0,3.729,.165,1.075,.117,.171,chalk)
}

// Small groups of modern roof tanks evoke the wider quarter. Their positions
// are illustrative. The central lime-covered vault remains exposed.
function terrace(m: MeshBuilder, x: number, k: number) {
  const extent = pitch*5, height = .22+.093*(k%5)
  m.material = 14
  m.box(x,7.267,-2.193,extent-.03,.084,3.936,stone[k%5])
    .box(x-extent/2,7.452,-2.193,.19,.384,4.042,aged)
    .box(x,7.25+height/2,-4.185,extent,height,.23,stone[(k+1)%5])
    .box(x,7.25+height,-4.185,extent,.107,.298,chalk)
  if (k%3===1) return
  m.material = 0
  for (let j = 0; j < 1+k%2; j++) {
    const offset = x+(k%2 ? -4.15 : 3.13)+1.286*j
    const h = 1.109+.167*((j+k)%3), z = -2.652-.124*(k%3)
    m.box(offset,7.381,z,1.215,.156,1.217,aged)
      .cylinder(offset,7.45+h/2,z,.509,.546,h,9,k%4===0 ? 0xb9b8ab : 0x4e5050)
      .cylinder(offset,7.486+h,z,.216,.509,.079,9,0x423f3c)
  }
}

function shops(m: MeshBuilder, side: number) {
  m.push(side*aisle,0,0,-side*Math.PI/2)
  const depth = edge-aisle
  m.material = 14
  m.box(0,3.41,-(depth+.53)/2,run,7.68,depth-.53,stone[3])
    .box(0,6.257,-.277,run,1.986,.554,stone[1])
    .box(0,3.367,.016,run,.115,.118,aged)
    .box(0,5.18,.047,run,.145,.138,chalk)
    .box(0,.439,-depth-.041,run,.79,.152,aged)
    .box(0,3.736,-depth-.037,run,.159,.178,stone[1])
    .box(0,7.125,-depth-.048,run,.145,.178,stone[1])
  for (let i = 0; i <= bays; i++) {
    const x = (i-bays/2)*pitch
    m.material = 14
    m.box(x,2.598,-.25,.9,5.324,.5,stone[i%5])
      .box(x,5.062,.09,.53,.39,.248,stone[1])
    if (i===bays) break
    const k = i*11+Math.floor(i/4)+(side>0 ? 4 : 17)
    m.push(x+pitch/2,0,0)
    shop(m,side>0 ? i : bays-1-i,k)
    m.pop()
    if (i%2===0) {
      m.push(x+pitch,0,-depth,Math.PI)
      panel(m,0,5.192,.018,1.21,1.576,shadow)
      panel(m,0,5.21,.035,1.017,1.35,glass)
      for (const s of [-1,1]) panel(m,s*.398,5.21,.048,.293,1.39,k%2 ? cedar : 0x4c655f)
      ledge(m,0,4.53,.126,1.385,.137,.136,chalk)
      m.pop()
    }
    if (i%5===0) terrace(m,x+pitch*2.5,i/5+(side>0 ? 2 : 5))
  }
  m.pop()
}

function oculus(m: MeshBuilder) {
  const at = (i: number, r: number, z: number, square = false): V3 => {
    const a = i*Math.PI/8, x = Math.cos(a), y = Math.sin(a)
    const radius = square ? r/Math.max(Math.abs(x),Math.abs(y)) : r
    return [radius*x,6.12+radius*y,z]
  }
  for (let i = 0; i < 16; i++) {
    const j = i+1
    m.quad(at(i,.508,-.563),at(i,.714,-.563),at(j,.714,-.563),at(j,.508,-.563),stone[i%5])
      .quad(at(i,.699,-.61),at(i,1,-.61,true),at(j,1,-.61,true),at(j,.699,-.61),stone[1])
      .quad(at(i,.508,-.563),at(j,.508,-.563),at(j,.508,-1.35),at(i,.508,-1.35),aged)
      .quad(at(i,.508,-1.35),at(j,.508,-1.35),at(j,1,-1.35,true),at(i,1,-1.35,true),stone[0])
  }
}

function westernDoor(m: MeshBuilder) {
  // A seven-piece lintel. Each key shares a stepped edge with its neighbour.
  const heights = [0,.143,.229,.373,.464,.602], step = [0,0,.091,.091,0,0]
  const joint = (i: number, j: number): V3 => [
    (i-3.5)*.548+(i===0 || i===7 ? 0 : step[j]*(i%2 ? -1 : 1)), 3.754+heights[j], -.553
  ]
  for (let i = 0; i < 7; i++) {
    for (let j = 0; j < 5; j++)
      m.quad(joint(i,j),joint(i+1,j),joint(i+1,j+1),joint(i,j+1),i%2 ? aged : chalk)
  }
  // Irregular projecting ashlar on the al-Wad jambs.
  for (const s of [-1,1]) {
    for (let i = 0; i < 5; i++) {
      const y = .286+i*.474
      const width = i%2 ? .62 : .343
      ledge(m,s*(1.504+width*.5),y+.222,-.513,width,.44,.11,stone[(i+2)%5])
      ledge(m,s*(1.974+width*.5),y+.222,-.542,.89-width,.44,.09,stone[i])
    }
  }
  m.push(0,0,-.548)
  arch(m,curve(1.73,4.428,.325,12,0),curve(1.925,4.428,.553,12,0),.064,stone)
  m.pop()
  oculus(m)
  for (const s of [-1,1])
    m.box(1.9*s,6.12,-.98,1.8,2,.74,stone[1])
  m.box(0,4.432,-.98,5.6,1.376,.74,stone[1])
    .box(0,7.96,-.98,5.6,1.68,.74,stone[1])
  arch(m,curve(2.46,5.186,2.754,16),curve(2.82,5.186,3.136,16),.61,stone,false,8.82)
}

function easternCanopy(m: MeshBuilder) {
  const band = [0x975947,chalk,0x655c54,stone[1]]
  m.box(0,7.67,-1.195,7.126,7.38,.31,stone[0])
  for (let i = 0; i < 11; i++) {
    for (const s of [-1,1])
      m.box(s*3.397,.329+i*.659,-.518,.364,.659,1.036,band[i%4])
  }
  arch(m,curve(3.215,7.242,3.58,20),curve(3.59,7.242,3.997,20),1.043,band,false,11.64)
  const left: Arc = [[-2.061,4.185],[-2.122,4.69],[-1.893,5.174],[-1.509,5.411],
    [-1.136,5.4],[-1.082,5.786],[-.856,6.143],[-.501,6.483]]
  const lobes: Arc = [...left,[0,6.795],...left.toReversed().map(([x,y]): [number,number] => [-x,y])]
  m.push(0,0,-.772)
  arch(m,lobes,lobes.map(([x,y]) => [x*1.138,y+.192]),.282,band)
  m.pop()
  // Five tiers of folded stone cells below a shallow half dome.
  const rim = (i: number, n: number, level: number): V3 => {
    const t = (i/n-.5)*Math.PI
    return [(3.206-.121*level)*Math.sin(t),7.023+level*.451,-1.032+(.21+level*.119)*Math.cos(t)]
  }
  for (let level = 0; level < 5; level++) {
    const n = 13-level
    for (let i = 0; i < n; i++) {
      const a = rim(i,n,level), b = rim(i+1,n,level)
      const c = rim(i+1,n,level+1), d = rim(i,n,level+1)
      const p = rim(i+.5,n,level+.4)
      p[1] -= .284
      p[2] += .144
      m.tri(a,b,p,aged).tri(b,c,p,stone[2]).tri(c,d,p,chalk).tri(d,a,p,stone[1])
      if (level===4) m.tri(d,c,[0,10.82,-1.03],stone[i%5])
    }
  }
}

function canopy(m: MeshBuilder, hue: number) {
  for (let i = 0; i < 9; i++) {
    const a = .29*(i-4.5), b = a+.29, color = i%2 ? 0xe0c9a2 : hue
    m.quad([a,2.245,.874],[b,2.245,.874],[b,2.532,-.04],[a,2.532,-.04],color)
      .quad([a,2.229,.874],[a,2.516,-.04],[b,2.516,-.04],[b,2.229,.874],color)
      .quad([a,2.126,.882],[b,2.126,.882],[b,2.245,.874],[a,2.245,.874],color)
      .tri([a,2.126,.882],[(a+b)/2,2.048,.882],[b,2.126,.882],color)
  }
  for (const s of [-1,1]) {
    const x = s*1.26
    m.beam([x,1.831,-.038],[x,2.231,.781],.034,iron)
  }
}

function endWall(m: MeshBuilder, east: boolean) {
  const wall = east ? 3.58 : 2.82, height = east ? 11.64 : 8.82
  const opening = east ? 1.32 : 1.47, head = east ? 3.98 : 3.744
  const recess = east ? 1.04 : .61, depth = (length-run)/2
  m.push(0,0,east ? length/2 : -length/2,east ? 0 : Math.PI)
  m.material = 14
  for (const s of [-1,1]) {
    m.box(s*(wall+opening)/2,head*.5,-(recess+depth)/2,wall-opening,head,depth-recess,stone[2])
    if (!east) m.box(s*2.64,2.593,-.305,.36,5.186,.61,stone[1])
    m.box(s*(edge+wall)/2,3.54,-.76,edge-wall,7.64,1.18,stone[0])
      .box(s*(edge+wall)/2,7.407,-.746,edge-wall+.074,.137,1.26,chalk)
      .box(s*(wall+.154),(height+7.35)/2,-.675,.31,height-7.35,1.35,stone[0])
    // Return shops within the narrow end walls address the adjoining lane.
    m.push(s*(wall+edge)/2,0,-.111)
    arch(m,curve(1.16,2.44,.813,8),curve(1.402,2.44,1.068,8),.084,stone)
    m.material = 0
    panel(m,0,1.237,.002,2.313,2.423,wood)
    m.push(0,0,.089)
    shutter(m,east ? 3 : 1)
    m.pop()
    if (s===1) {
      canopy(m,east ? dye[1] : dye[0])
      ledge(m,0,.775,.552,1.958,.753,.585,cedar)
      if (east) sweets(m,2)
      else gifts(m,1)
    }
    for (const x of [-.616,.616]) {
      panel(m,x,5.286,.01,.945,1.563,shadow)
      panel(m,x,5.266,.02,.781,1.387,glass)
      panel(m,x,5.266,.03,.049,1.388,wood)
      panel(m,x,5.48,.04,.792,.056,wood)
    }
    m.material = 14
    ledge(m,0,4.593,.193,2.443,.132,.241,chalk)
    m.pop()
  }
  if (east) easternCanopy(m)
  else westernDoor(m)
  m.box(0,height-.05,-.673,wall*2+.59,.588,1.364,stone[1])
    .box(0,height+.269,-.679,wall*2+.779,.168,1.504,chalk)
  m.pop()
}

function market(m: MeshBuilder) {
  const material = m.material
  m.push(0,0,0,yaw)
  m.material = 7
  m.box(0,-.27,0,2*edge,.624,length,0xb4aa99)
  for (const s of [-1,1]) {
    m.material = 0
    m.box(1.811*s,.046,0,.127,.012,run,aged)
    shops(m,s)
    endWall(m,s===1)
  }
  m.material = 14
  vault(m)
  m.pop()
  m.material = material
}

const souk: District = {
  id: 'souk',
  name: 'Old City markets',
  issue: 'ATLAS-0003',
  summary: 'In the Muslim Quarter, the name of Suq al-Qattanin recalls the cotton trade. Light falls through the high vault onto embroidered dresses, sweets and gifts. Some shutters stay closed in this imagined day of trade.',
  activities: [
    'Folding embroidered dresses at a market stall',
    'Bringing tea along the covered lane',
    'Choosing a string of prayer beads',
    'Packing sweets into a gift box',
    'Wheeling a small delivery cart along al-Wad Street',
  ],
  landmarks: [{
    id: 'suq-al-qattanin',
    name: 'Suq al-Qattanin · Cotton Merchants’ Market',
    lon: 35.2336713, lat: 31.7779422, clear: 10, range: 94, yaw: -.54,
    note: 'At the al-Wad entrance, seven interlocking stones span the door below a round window. The Mamluk market dates to 1336–37. Sources differ on the shop count, and the stalls shown here are illustrative.',
    build: market,
  }],
}

export default souk
