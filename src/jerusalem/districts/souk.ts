import { MeshBuilder, type V3 } from '../../mesh.ts'
import {cotton, inclineHall, cottonEntrance} from '../cotton.ts'
import type { District } from '../types.ts'

// Local +Z runs along the passage to the east. Local +X faces the north shops.
// The public market centreline is credited in docs/research/jerusalem-souk.md.
const yaw = cotton.yaw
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
  back = false, top = 0, rim = 0) {
  for (let i = 0; i < inside.length-1; i++) {
    const a = inside[i], b = inside[i+1], c = outside[i+1], d = outside[i]
    const color = palette[i%palette.length]
    m.quad([...a,0], [...b,0], [...c,0], [...d,0], color)
    if (depth)
      m.quad([...a,0], [...a,-depth], [...b,-depth], [...b,0], aged)
    if (rim)
      m.quad([...d,0], [...c,0], [...c,-rim], [...d,-rim], stone[0])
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
  // The last two bays flank the inner flight. Keep display shelves off the steps.
  const open = i<28 && k%5!==2 && k%7!==4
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
  m.box(0,7.68,-4.078,7.122,7.36,.31,stone[0])
  for (let i = 0; i < 11; i++) {
    for (const s of [-1,1])
      m.box(s*3.397,.329+i*.659,-.518,.364,.659,1.036,band[i%4])
  }
  arch(m,curve(3.215,7.242,3.58,20),curve(3.59,7.242,3.997,20),1.043,band,false,11.64)
  const left: Arc = [[-2.061,4.185],[-2.122,4.69],[-1.893,5.174],[-1.509,5.411],
    [-1.136,5.4],[-1.082,5.786],[-.856,6.143],[-.501,6.483]]
  const lobes: Arc = [...left,[0,6.795],...left.toReversed().map(([x,y]): [number,number] => [-x,y])]
  m.push(0,0,-3.678)
  arch(m,lobes,lobes.map(([x,y]) => [x*1.138,y+.192]),.282,band)
  // Three relieving courses and the seven pale and dark wedge stones
  // above the rectangular opening. Use no conjectural inscriptions.
  const old=m.material
  m.material=0
  const palette=[0x66534b,0xdfd2b8,0x584942,0xcebb9c]
  for(let i=0;i<3;i++)ledge(m,(i-1)*1.131,4.244,-.052,1.126,.244,.45,stone[i])
  for(let i=-3;i<=3;i++){
    const x=i*.438
    m.quad([x-.218,4.246,-.061],[x+.218,4.246,-.061],
      [x*1.081+.235,4.481,-.084],[x*1.081-.235,4.481,-.084],i%2?palette[0]:palette[1])
  }
  for(let i=0;i<4;i++)panel(m,0,4.579+i*.193,-.159,3.714,.193,palette[(i+2)%4])
  panel(m,0,5.58,-.191,.858,.625,0x392f26)
  for(let i=-2;i<=2;i++)panel(m,i*.154,5.58,-.18,.029,.615,0x907754)
  for(const h of [5.39,5.76])panel(m,0,h,-.171,.85,.022,0x997d56)
  for(const side of [-1,1]){
    panel(m,side*1.948,4.57,-.13,.148,.824,stone[3])
    panel(m,side*.549,5.58,-.167,.196,.67,stone[1])
  }
  m.material=old
  m.pop()
  // Five tiers of folded stone cells below a shallow half dome.
  const rim = (i: number, n: number, level: number): V3 => {
    const t = (i/n-.5)*Math.PI
    const r=3.206-.121*level
    return [r*Math.sin(t),7.023+level*.451,-.612-r*Math.cos(t)]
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
      if (level!==4) continue
      // The half dome curves back towards the visitor over the cells.
      const shell=(k:number,j:number):V3=>{
        const angle=(k/n-.5)*Math.PI,s=j*Math.PI/10,r=2.601*Math.cos(s)
        return [r*Math.sin(angle),9.278+1.72*Math.sin(s),-.612-r*Math.cos(angle)]
      }
      for(let j=0;j<4;j++)m.quad(shell(i,j),shell(i+1,j),shell(i+1,j+1),shell(i,j+1),stone[(i+j)%5])
      m.tri(shell(i,4),shell(i+1,4),[0,10.998,-.612],stone[i%5])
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

function westernEnd(m: MeshBuilder) {
  const wall = 2.82, height = 8.82
  const opening = 1.47, head = 3.744
  const recess = .61, depth = (length-run)/2
  m.push(0,0,-length/2,Math.PI)
  m.material = 14
  for (const s of [-1,1]) {
    m.box(s*(wall+opening)/2,head*.5,-(recess+depth)/2,wall-opening,head,depth-recess,stone[2])
    m.box(s*2.64,2.593,-.305,.36,5.186,.61,stone[1])
    m.box(s*(edge+wall)/2,3.54,-.76,edge-wall,7.64,1.18,stone[0])
      .box(s*(edge+wall)/2,7.407,-.746,edge-wall+.074,.137,1.26,chalk)
      .box(s*(wall+.154),(height+7.35)/2,-.675,.31,height-7.35,1.35,stone[0])
    // Return shops within the narrow end walls address the adjoining lane.
    m.push(s*(wall+edge)/2,0,-.111)
    arch(m,curve(1.16,2.44,.813,8),curve(1.402,2.44,1.068,8),.084,stone)
    m.material = 0
    panel(m,0,1.237,.002,2.313,2.423,wood)
    m.push(0,0,.089)
    shutter(m,1)
    m.pop()
    if (s===1) {
      canopy(m,dye[0])
      ledge(m,0,.775,.552,1.958,.753,.585,cedar)
      gifts(m,1)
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
  westernDoor(m)
  m.box(0,height-.05,-.673,wall*2+.59,.588,1.364,stone[1])
    .box(0,height+.269,-.679,wall*2+.779,.168,1.504,chalk)
  m.pop()
}

function market(scene: MeshBuilder) {
  const m = new MeshBuilder()
  m.material = 7
  m.box(0,-.27,0,2*edge,.624,length,0xb4aa99)
  for (const s of [-1,1]) {
    m.material = 0
    m.box(1.811*s,.046,0,.127,.012,run,aged)
    shops(m,s)
  }
  westernEnd(m)
  m.material = 14
  vault(m)
  scene.push(0,0,0,yaw).append(inclineHall(m)).pop()
  cottonEntrance(scene,easternCanopy)
}

// Render chipped edges as small raised bevels. Run the joints at different
// offsets on successive courses, with the broadest blocks at the corners.
function masonry(m: MeshBuilder, x: number, y: number, z: number,
  w: number, h: number, rows: number, seed: number) {
  const dy = h/rows
  for (let i = 0; i < rows; i++) {
    const n = Math.max(1,Math.round(w/.739)+(w>1.8 ? (seed+i)%2 : 0))
    const dx = w/n
    let left = x-w/2
    for (let j = 0; j < n; j++) {
      const k = i*7+j+seed
      const right = x-w/2+dx*(j+1+(j===n-1 ? 0 : .16*Math.sin(k*3.2)))
      const b = y+i*dy, t = b+dy, bevel = .012+.003*(k%3), face = z+.021+.005*(k%5)
      const a: V3 = [left+bevel,b+bevel,face], d: V3 = [left+bevel,t-bevel,face]
      const c: V3 = [right-bevel,t-bevel,face], e: V3 = [right-bevel,b+bevel,face]
      m.quad(a,e,c,d,stone[(i+k*3)%5])
        .quad([left,b,z],[right,b,z],e,a,aged)
        .quad([right,b,z],[right,t,z],c,e,stone[2])
        .quad([right,t,z],[left,t,z],d,c,chalk)
        .quad([left,t,z],[left,b,z],a,d,stone[0])
      left = right
    }
  }
}

function loggia(m: MeshBuilder) {
  // Keep both window reveals deep. The later window bars and frames are
  // deliberately finer than the worn blocks of the supporting arch.
  m.box(0,6.338,0,6.32,.568,3.49,aged)
    .box(0,8.599,0,6.32,1.268,3.49,aged)
    .box(0,7.293,0,.75,1.35,3.49,aged)
    .box(0,9.27,0,6.39,.147,3.58,stone[1])
    .box(0,9.387,0,6.517,.125,3.691,chalk)
  for (const s of [-1,1]) {
    m.box(s*2.228,7.294,0,1.864,1.35,3.49,aged)
      .box(s*.835,7.292,0,.93,1.36,.093,0x4a4941)
    m.push(0,0,s*1.745,s>0 ? 0 : Math.PI)
    masonry(m,0,6.061,0,6.32,.561,2,s+2)
    masonry(m,0,7.965,0,6.32,1.268,4,s+14)
    masonry(m,0,6.622,0,.75,1.343,4,4)
    for (const f of [-1,1]) {
      const x = f*.835
      masonry(m,f*2.228,6.622,0,1.864,1.343,4,s+f+7)
      ledge(m,x,6.66,.125,1.164,.146,.208,stone[1])
      ledge(m,x,8.107,.06,1.305,.189,.122,stone[0])
      for (const edge of [-1,1])
        m.box(x+edge*.473,7.303,-.083,.123,1.308,.311,stone[1])
      for (let j = -2; j <= 2; j++)
        m.box(x+j*.153,7.31,-.043,.025,1.314,.025,iron)
      for (let j = 0; j < 4; j++)
        m.box(x,6.812+j*.326,-.022,.866,.027,.033,iron)
    }
    m.pop()
  }
}

function ecceHomo(m: MeshBuilder) {
  const material = m.material
  // Along OSM 44830379, with local +Z pointing uphill to the east.
  m.push(0,0,0,1.776713)
  m.material = 7
  m.box(0,-.212,0,6.32,.476,3.632,stone[0])
  m.material = 0
  for (const s of [-1,1]) {
    // Each end of the Roman arc now enters masonry along the street.
    m.box(s*2.57,2.027,0,1.14,4.93,3.62,aged)
      .box(s*2.569,.194,0,1.18,.332,3.705,aged)
      .box(s*2.57,5.228,0,1.14,1.482,3.608,stone[0])
    m.push(s*2,0,0,-s*Math.PI/2)
    masonry(m,0,.358,0,3.62,4.112,10,s+3)
    m.pop()
    m.push(0,0,s*1.81,s>0 ? 0 : Math.PI)
    for (const t of [-1,1]) masonry(m,t*2.57,.363,0,1.14,4.095,10,s+t+4)
    m.pop()
  }
  // A 5.20 m Roman span is partly obscured by later work. The visible
  // opening follows the present lane. Model the street span alone.
  const arc = (r: number) => curve(r,2.75,r,25,0)
  for (const s of [-1,1]) {
    m.push(0,0,s*1.874,s>0 ? 0 : Math.PI)
    arch(m,arc(2.60),arc(2.98),1.874,stone,false,0,.079)
    m.push(0,0,.054)
    arch(m,arc(2.967),arc(3.045),.069,[chalk,stone[1],stone[3]],false,0,.124)
    m.pop()
    m.push(0,0,-.069)
    arch(m,arc(3.021),arc(3.141),.096,[aged,stone[0]],false,6.066)
    m.pop()
    // Projecting impost courses disappear into the abutting buildings.
    for (const t of [-1,1])
      ledge(m,t*2.624,4.49,.062,1.049,.181,.195,stone[1])
    m.pop()
  }
  m.box(0,6.021,0,6.312,.185,3.712,stone[1])
  loggia(m)
  m.pop()
  m.material = material
}

// Shallow relief. Fold each petal along its centre and leave a valley
// between successive petals, even on the smaller rosettes.
function flower(m: MeshBuilder, radius: number, petals: number, tint: number) {
  const r = radius
  for (let i = 0; i < petals; i++) {
    m.push(0,0,0,0,0,i*2*Math.PI/petals)
    const root: V3 = [0,r*.09,r*.24], tip: V3 = [0,r,0]
    const left: V3 = [r*-.225,r*.62,0], right: V3 = [r*.225,r*.62,0]
    const vein: V3 = [0,r*.61,r*.35]
    m.tri(root,right,vein,tint).tri(vein,right,tip,chalk)
      .tri(vein,tip,left,tint).tri(root,vein,left,aged)
    m.pop()
  }
  m.cylinder(0,0,r*.259,r*.16,r*.25,r*.295,8,0xc5b192,0,Math.PI/2)
}

function braidedColumn(m: MeshBuilder, x: number) {
  m.push(x,0,.462)
  m.cylinder(0,.241,0,.082,.112,.148,12,stone[1])
    .cylinder(0,.876,0,.076,.076,1.145,12,aged)
    .cylinder(0,1.497,0,.11,.077,.131,12,stone[4])
  for (const y of [.31,1.423])
    m.cylinder(0,y,0,.099,.099,.041,12,chalk)
  // Three intertwined raised strands. Alternate their stone tones.
  const steps = 44
  function point(i: number, angle: number, r: number): V3 {
    const a = angle+i*5*Math.PI/steps
    return [Math.sin(a)*r,.325+i*1.09/steps,Math.cos(a)*r]
  }
  for (let k = 0; k < 3; k++) {
    const a = k*2*Math.PI/3
    for (let i = 0; i < steps; i++) {
      const b = point(i,a,.098), t = point(i+1,a,.098)
      m.quad(point(i,a-.83,.071),b,t,point(i+1,a-.83,.071),stone[k+1])
        .quad(b,point(i,a+.83,.071),point(i+1,a+.83,.071),t,stone[0])
    }
  }
  m.pop()
}

function impost(m: MeshBuilder, side: number) {
  m.push(1.337*side,0,0)
  ledge(m,0,1.621,.582,.874,.082,.212,stone[0])
  ledge(m,0,1.788,.481,.846,.178,.111,shadow)
  for (let i = -2; i <= 2; i++) {
    const x = i*.16
    const a: V3 = [x-.08,1.615,.55], b: V3 = [x+.08,1.615,.55]
    const c: V3 = [x+.08,1.788,.578], d: V3 = [x-.08,1.788,.578]
    const e: V3 = [x,1.775,.562], f: V3 = [x,1.63,.483]
    m.tri(a,f,e,stone[0]).tri(e,f,b,aged).tri(a,e,d,stone[1])
      .tri(d,e,c,chalk).tri(c,e,b,stone[3])
  }
  ledge(m,0,1.864,.612,.892,.086,.242,chalk)
  m.pop()
}

function medallion(m: MeshBuilder) {
  m.push(0,2.269,-.057)
  m.cylinder(0,0,.023,.361,.386,.067,32,stone[1],0,Math.PI/2)
    .cylinder(0,0,.06,.33,.34,.021,32,0x8b8372,0,Math.PI/2)
    .cylinder(0,0,.077,.169,.179,.034,24,stone[2],0,Math.PI/2)
  for (let i = 0; i < 8; i++) {
    m.push(0,0,.065,0,0,i*Math.PI/4)
    m.tri([0,.14,.048],[.119,.28,0],[0,.339,.034],chalk)
      .tri([0,.14,.048],[0,.339,.034],[-.119,.28,0],stone[3])
    m.pop()
  }
  m.push(0,0,.093)
  flower(m,.157,8,stone[1])
  m.pop().pop()
}

function sabil(m: MeshBuilder) {
  const material = m.material
  m.material = 7
  m.box(0,-.186,.18,4.72,.409,2.47,stone[0])
  m.material = 0
  // The fountain is set into a wall. The face of the niche sits 530 mm
  // behind the carved arch. Keep the backing fragment short and plain.
  m.box(0,2,-.754,4.71,4.904,.469,aged)
    .box(0,1.605,-.31,3.55,4.054,.5,aged)
    .box(0,4.472,-.75,4.732,.104,.526,stone[2])
  masonry(m,0,3.897,-.519,4.71,.535,2,7)
  for (const side of [-1,1]) {
    masonry(m,side*2.065,.018,-.519,.58,3.879,12,6+side)
    m.box(side*1.34,.712,.195,.87,2.296,.51,stone[0])
      .box(side*1.681,2.772,.184,.188,1.838,.496,stone[2])
    masonry(m,side*1.34,.185,.451,.87,1.36,5,2+side)
    masonry(m,side*1.681,1.864,.433,.188,1.76,6,3+side)
    for (const x of [1.028,1.562]) braidedColumn(m,side*x)
    impost(m,side)
  }
  m.box(0,.087,.149,3.55,.184,.819,stone[2])
    .box(0,3.682,-.032,3.55,.146,1.014,stone[0])
    .box(0,3.816,-.004,3.55,.121,1.101,stone[1])
    .box(0,3.887,.017,3.55,.046,1.115,chalk)
  const round = (r: number) => curve(r,1.86,r+.049,44,.06)
  m.push(0,0,.47)
  arch(m,round(.905),round(1.592),.53,stone,false,3.615)
  for (const [r,w,z] of [[.905,.047,.037],[1.133,.04,.047],[1.181,.048,.023],
    [1.455,.038,.043],[1.502,.067,.024]]) {
    m.push(0,0,z)
    arch(m,round(r),round(r+w),z+.001,[stone[1],chalk,stone[4]],false,0,z)
    m.pop()
  }
  // The two independently spaced rows follow the conservation survey.
  const pigment = [0x928366,0x9a7562,0x778380,0x708078]
  for (const [count,r,size] of [[15,1.044,.091],[26,1.342,.078]]) {
    for (let i = 0; i < count; i++) {
      const theta = (i+.5)*Math.PI/count, u = Math.cos(theta)
      m.push(r*u,1.86+(r+.049)*Math.sin(theta)*(1-.06*Math.abs(u)),.001,0,0,theta)
      flower(m,size,6,i%3===1 ? pigment[i%4] : stone[i%5])
      m.pop()
    }
  }
  m.pop()
  medallion(m)
  // Preserve the position of the inscription without inventing text.
  ledge(m,0,1.834,.023,1.65,.491,.095,stone[1])
  panel(m,0,1.589,.024,1.561,.414,0x747c6e)
  for (const s of [-1,1]) {
    ledge(m,0,1.603+s*.168,.039,1.468,.031,.02,stone[1])
    ledge(m,s*.726,1.773,.039,.027,.351,.021,stone[2])
  }
  // Weathered surround and outlet over the low base, with no water effect.
  m.push(0,0,.012)
  arch(m,curve(.371,.87,.291,16),curve(.458,.87,.397,16),.079,[stone[3],stone[1]],false,0,.079)
  for (const side of [-1,1]) ledge(m,side*.415,.87,0,.09,.677,.067,stone[1])
  m.cylinder(0,.682,-.049,.104,.113,.041,14,0x897d68,0,Math.PI/2)
    .cylinder(0,.682,.002,.031,.037,.085,10,0x6e6752,0,Math.PI/2)
    .cylinder(0,.682,.045,.019,.019,.004,10,iron,0,Math.PI/2)
  m.pop()
  m.material = material
}

const souk: District = {
  id: 'souk',
  name: 'Historic streets of the Muslim Quarter',
  issue: 'ATLAS-0003',
  summary: 'From Via Dolorosa to the Cotton Merchants’ Market, arches shelter a street, a fountain and a long shopping arcade. Look up to see an older Roman span supporting a later stone room.',
  observations: [
    'Seven interlocking stones span the western market door.',
    'Two barred windows sit above the Roman arch.',
    'Two bands of flowers frame the fountain niche.',
  ],
  landmarks: [{
    id: 'suq-al-qattanin',
    name: 'Suq al-Qattanin · Cotton Merchants’ Market',
    lon: 35.2336713, lat: 31.7779422, clear: 10, range: 94, yaw: -.54,
    note: 'Light falls through thirty openings in the vault. Two flights of steps climb to the eastern court. Wilson’s survey gives the relative heights. The shop displays and individual steps are estimates.',
    build: market,
  },{
    id: 'ecce-homo-arch',
    name: 'Ecce Homo Arch',
    lon: 35.2333852, lat: 31.7802617, clear: 2.1, range: 17, yaw: -1.365,
    note: 'The central span of a Roman triple arch crosses Via Dolorosa. Later builders enclosed its sides and added the two windows above. The height over the modern street is an estimate.',
    build: ecceHomo,
  },{
    id: 'sabil-bab-al-nazir',
    name: 'Sabil Bab al-Nazir',
    lon: 35.23300, lat: 31.77907, clear: 1.86, range: 8.5, yaw: -.22,
    note: 'An Ottoman fountain from 1537 incorporates earlier carved stone. Look for the twisted shafts and two rows of flowers. The position is approximate and the surviving paint traces guide the colours.',
    build: sabil,
  }],
}

export default souk
