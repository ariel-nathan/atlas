import type {MeshBuilder, V3} from '../../mesh.ts'
import type {District, Point} from '../types.ts'

// Talbiya, December 2026. East and south offsets in metres. Controls from
// © OpenStreetMap contributors, ODbL 1.0, ways 44285817 and 157294877.
// See docs/research/jerusalem-theatre.md for chronology and scale.
const {PI,cos,sin,hypot} = Math
const mainAngle = Math.atan2(9.7,13)
const crownAngle = Math.atan2(2.3,10.1)
const floor = .26
const stone = 0xcab69b, shell = 0xd1bfa8, honey = 0xc4ac91, pale = 0xe0d1be
const shadow = 0x645543, trim = 0xdbccb6, roof = 0xae9e8c, mortar = 0x998773
const concrete = 0xb6a592, ochre = 0xc1a783, bronze = 0x4f4036, metal = 0x333736
const copper = 0x5e786b, glass = 0x394849, amber = 0xab7b4f, warm = 0xe4c085
const stoneTones = [0xd6c6b0,0xcbb294,0xc9b99d,0xbda68e,0xbdaa96,0xd6bfa5,0xe0ceb8]
const seats = 0x8b5131

function face(m: MeshBuilder, x: number, y: number, z: number, w: number, h: number, color: number) {
  const a=x-w/2, b=x+w/2, c=y+h
  m.quad([a,y,z],[b,y,z],[b,c,z],[a,c,z],color)
}

function tile(m: MeshBuilder, x: number, y: number, z: number, w: number, d: number, color: number) {
  const a=x-w/2, b=x+w/2, c=z-d/2, e=z+d/2
  m.quad([a,y,e],[b,y,e],[b,y,c],[a,y,c],color)
}

// Each corner gives the distance to pull the two tangent points back.
// A quadratic join lets the same stone course wrap around oblique walls.
type Corner = [east: number, south: number, cut?: number]
function contour(corners: Corner[]) {
  const out: Point[]=[]
  const n=corners.length
  for (let i=0;i<n;i++) {
    const [x,z,r=0]=corners[i], [a,b]=corners[(i+n-1)%n], [u,v]=corners[(i+1)%n]
    if (!r) {out.push([x,z]);continue}
    const l=r/hypot(a-x,b-z), q=r/hypot(u-x,v-z)
    const count=r>1.45?5:3
    for (let j=0;j<=count;j++) {
      const f=j/count, left=l*(1-f)**2, right=q*f*f
      out.push([x+(a-x)*left+(u-x)*right,z+(b-z)*left+(v-z)*right])
    }
  }
  return out
}

function surface([x,z]: Point, y: number): V3 {return [x,y,z]}

// Positive signed area in the east/south plane. A setback behind the
// coping leaves a dark vertical lip around each light-coloured flat roof.
function mass(m: MeshBuilder, corners: Corner[], h: number, color: number,
  bands: number[] = [], base = -1.8, coping = .28) {
  const edge=contour(corners), n=edge.length
  let cx=0, cz=0
  for (const [x,z] of corners) {cx+=x/corners.length;cz+=z/corners.length}
  const shifted=(i: number,d: number): Point=>{
    const [a,b]=edge[(i+n-1)%n], [x,z]=edge[i], [u,v]=edge[(i+1)%n]
    const l=hypot(x-a,z-b), r=hypot(u-x,v-z)
    const nx=(z-b)/l+(v-z)/r, nz=(a-x)/l+(x-u)/r
    const s=d*2/(nx*nx+nz*nz)
    return [x+nx*s,z+nz*s]
  }
  const top=h-coping
  for (let i=0;i<n;i++) {
    const j=(i+1)%n, a=edge[i], b=edge[j]
    m.material=14
    m.quad(surface(b,base),surface(a,base),surface(a,h),surface(b,h),color)
    m.material=0
    const p=shifted(i,.018), q=shifted(j,.018)
    for (const y of bands) {
      m.quad(surface(q,y),surface(p,y),surface(p,y+.061),surface(q,y+.061),shadow)
    }
    if (coping) {
      const innerA=shifted(i,-.24), innerB=shifted(j,-.24)
      m.quad(surface(b,h),surface(a,h),surface(innerA,h),surface(innerB,h),trim)
      m.quad(surface(innerA,top),surface(innerB,top),surface(innerB,h),surface(innerA,h),mortar)
      m.tri([cx,top,cz],surface(innerB,top),surface(innerA,top),roof)
    } else m.tri([cx,top,cz],surface(b,top),surface(a,top),color)
  }
}

function courses(m: MeshBuilder, width: number, h: number, from: number, to: number) {
  // Low relief is limited to the near face. Off-centre joints and the
  // occasional projecting stone break up the long horizontal shadow lines.
  for (let j=0;j<Math.floor((to-from)/h);j++) {
    let x=-width/2
    for (let i=0;x<width/2-.12;i++) {
      const k=(19*i+41*j+i*j*17+Math.floor(3*width))^((j*7+i*13)>>2)
      const w=Math.min(width/2-x,.53+.097*(k%8))
      if (k%5<2) face(m,x+w/2,from+j*h,.011,w-.018,h-.016,stoneTones[k%7])
      x+=w
    }
  }
}

// On the concrete panel the traces of the timber forms run horizontally.
// The projecting planes reverse the direction of the fine ridges.
function formwork(m: MeshBuilder, w: number, y: number, h: number, z: number) {
  for (let j=0;j<Math.floor(h/.142);j++) {
    const row=y+j*.142
    face(m,0,row,z,w,.018,j%7 ? 0xab9a86 : mortar)
    for (let i=-2;i<=2;i++) {
      const x=3.12*i+(j%3-.5)*.44
      if ((j+i)%3===0) face(m,x,row+.013,z+.002,.024,.127,0x9c8872)
    }
  }
}

// A stone volume defined by the four corners of a skewed front, ordered
// from lower left. The canted facets cast real shadows across the wall.
function fold(m: MeshBuilder, a: Point, b: Point, c: Point, d: Point, depth: number, color: number) {
  const p=(v: Point,z: number): V3=>[v[0],v[1],z]
  const behind=-.039
  m.quad(p(a,depth),p(b,depth),p(c,depth),p(d,depth),color)
  m.quad(p(d,depth),p(c,depth),p(c,behind),p(d,behind),trim)
  m.quad(p(a,behind),p(b,behind),p(b,depth),p(a,depth),mortar)
  m.quad(p(a,behind),p(a,depth),p(d,depth),p(d,behind),0x95806d)
  m.quad(p(b,depth),p(b,behind),p(c,behind),p(c,depth),ochre)
  const n=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/.126)
  const along=(v: Point,u: Point,t: number): V3=>[v[0]+t*(u[0]-v[0]),v[1]+t*(u[1]-v[1]),depth+.007]
  for (let j=1;j<n;j++) {
    const t=j/n, s=(j+.14)/n
    m.quad(along(a,b,t),along(a,b,s),along(d,c,s),along(d,c,t),j%3 ? 0xbca58b : mortar)
  }
}

// Original, abbreviated angular study of the integrated wall relief.
// The projecting rhythm is read against the broad, nearly empty panel.
function mainRelief(m: MeshBuilder) {
  m.box(0,10.91,-3.14,16.49,11.22,2.06,concrete)
  m.push(0,0,-2.11)
  formwork(m,16.33,5.34,11.1,.012)
  fold(m,[-7.19,11.04],[-4.15,11.31],[-4.66,16.57],[-5.82,16.57],.82,0xc2ad92)
  fold(m,[-5.2,5.36],[-3.94,5.42],[-3.08,10.09],[-3.7,9.75],1.38,0xc6ae91)
  fold(m,[-4.5,11.55],[-2.95,11.2],[-2.34,12.97],[-4.42,13.63],.66,0xb69f88)
  fold(m,[-2.46,9.62],[-1.31,10.04],[-1.65,12.83],[-2.83,12.66],1.23,0xc6af92)
  fold(m,[-.94,10.12],[.49,10.39],[.08,13.5],[-1.31,12.97],1.54,0xbda286)
  fold(m,[.93,10.42],[3.75,11.54],[2.5,14.44],[.18,13.64],1.72,0xc3aa8d)
  fold(m,[4.04,13.08],[4.52,12.69],[4.48,17.11],[3.92,16.48],1.35,0xbea98f)
  fold(m,[2.41,5.27],[6.52,5.35],[6.39,6.25],[2.55,6.81],.91,0xcab398)
  for (const [x,y,d] of [[-2.49,8.88,1.35],[-1.41,8.46,1.13],[5.96,15.67,.72]]) {
    m.box(x,y,d*.49,.76,.42,d,0xcdb699,0,0,.147)
  }
  m.box(0,5.295,-1.46,16.39,.09,3.06,0x87725a)
  for (let j=-5;j<=5;j++) m.cylinder(1.39*j,5.232,-.68,.069,.069,.035,6,warm)
  m.pop()
}

// Unadorned single-stroke lettering names the hall in the three scripts
// visible on the dark lintel. Coordinates are local to each letter.
function lintel(m: MeshBuilder) {
  function stroke(x: number,y: number,u: number,v: number) {
    const k=.011/hypot(x-u,y-v), a=(y-v)*k, b=(u-x)*k
    m.quad([x-a,y-b,.193],[u-a,v-b,.193],[u+a,v+b,.193],[x+a,y+b,.193],trim)
  }
  const alphabet: Record<string,string> = {
    T:'0747 2720',H:'0007 0444 4740',E:'47070040 0444',S:'470704444000',
    R:'00073746453404 2440',O:'011030414637170601',V:'072047',A:'002740 1333',
    ת:'074740 171100',י:'1714',א:'0740 473524 130100',ט:'0702103042472725',ר:'074740',
    ו:'172620',ן:'1710',ש:'070211314247 272313',ב:'07374640 0040'
  }
  function text(letters: string,x: number,pitch: number,h: number) {
    const unit=h/7
    for (const ch of letters) {
      if (ch!==' ') {
        for (const part of alphabet[ch].split(' ')) {
          const d=[...part].map(Number)
          for (let k=2;k<d.length;k+=2) {
            stroke(x+unit*d[k-2],2.526+unit*d[k-1],x+unit*d[k],2.526+unit*d[k+1])
          }
        }
        if (ch==='ן') stroke(x+unit,2.534,x+unit,2.443)
      }
      x+=pitch
    }
  }
  text('THE SHEROVER THEATRE',-1.88,.193,.218)
  text([...'תיאטרון שרובר'].reverse().join(''),4.65,.183,.208)
  // Arabic reads right to left. Curved ends are reduced to short segments.
  function script(x: number, pts: Point[]) {
    for (let j=1;j<pts.length;j++) {
      const [a,b]=pts[j-1], [u,v]=pts[j]
      stroke(x+.038*a,2.57+.038*b,x+.038*u,2.57+.038*v)
    }
  }
  script(-4.76,[[3,1],[2,3],[1,2],[1,1],[3,1],[3,0],[1,0],[-1,1],[-2,0],[-4,0],[-4,2],
    [-4.39,0],[-6,0],[-7,2],[-8,0],[-13,0],[-14,2],[-14,0],[-16,-2],[-18,-2]])
  script(-5.73,[[6,2],[4,1],[0,2],[-1,1],[4,1],[1,-1],[0,-3],[1,-5],[4,-5],[6,-4]])
  script(-6.19,[[5,2],[5,0],[3,0],[3,2],[2.66,0],[1,0],[1,2],[0,0],[-5,0],
    [-7,1],[-7,0],[-9,-2],[-12,-2]])
  script(-6.64,[[1,0],[0,2],[-1,2],[-2,1],[-2,0],[1,0],[0,-2],[-3,-3]])
  script(-6.85,[[1,0],[0,2],[-1,2],[-2,1],[-2,0],[1,0],[-2,-1],[-5,-1],[-6,0],[-8,-2],[-10,-2]])
  for (const [x,y] of [[-6.13,2.71],[-6.05,2.71],[-6.09,2.78],[-6.91,2.71],[-6.83,2.71],[-6.87,2.78]]) {
    face(m,x,y,.195,.035,.034,trim)
  }
}

function sheroverGlass(m: MeshBuilder) {
  m.push(0,0,-3.93)
  m.box(0,2.69,-.27,16.34,5.21,.48,0x222d2e)
  for (let i=-9;i<=9;i++) {
    const x=i*.852
    const pane=[0x405052,0x49575a,0x394747,0x505f5d,0x473f37][(i+9)%5]
    face(m,x,.28,.006,.81,2.05,pane)
    face(m,x,2.94,.012,.814,2.23,pane)
    m.quad([x-.401,3.31,.021],[x+.401,3.49,.021],[x+.401,4.91,.021],[x-.401,5.04,.021],
      i%5 ? 0x6e6558 : 0x686f67)
    for (const y of [1.11,1.54]) face(m,x,y,.062,.81,.044,bronze)
    if (i%2===0) {
      m.material=8
      face(m,x+.207,4.67,.038,.109,.043,warm)
      face(m,x-.161,4.43,.041,.078,.036,amber)
      m.material=0
    }
    if (i%3===0) m.box(x+.43,2.78,.047,.092,5.05,.151,metal)
    else face(m,x+.427,.243,.061,.05,5.01,metal)
  }
  m.box(0,2.628,.097,16.36,.53,.167,0x382f29)
  m.box(0,3.94,.078,16.23,.071,.117,metal)
  m.box(0,.287,.067,16.25,.065,.16,bronze)
  lintel(m)
  for (const s of [-1,1]) {
    // Round dark jambs and a recessed translucent throat under the lintel.
    const x=s*3.32
    m.cylinder(x,2.321,.046,1.17,1.19,.126,18,bronze)
    m.cylinder(x,.289,.031,1.23,1.24,.073,18,mortar)
    face(m,x,.293,.159,1.91,2.021,0x2a3331)
    face(m,x-.351,.339,.167,.61,1.78,0x957148)
    for (const q of [-1,1]) {
      m.cylinder(x+1.013*q,1.33,.283,.217,.214,2.02,9,bronze)
      m.box(x+.557*q,1.308,.219,.052,1.971,.083,metal)
      m.box(s*1.31+q*.045,1.116,.203,.039,.59,.041,0xc59e6c)
    }
    m.box(x,1.28,.23,.048,1.97,.061,bronze)
    m.box(s*1.287,1.338,.111,.096,2.091,.071,bronze)
  }
  m.pop()
}

const tallBeds=[1.61,2.78,4.52,5.09,6.85,8.29,9.16,10.89,11.46,12.91,14.65,15.52,16.68]
const lowBeds=[1.07,2.81,3.4,4.85,6.01,6.61,8.07,9.79,10.38,11.56]

function sherover(m: MeshBuilder) {
  m.push(36.5,0,13.35,mainAngle)
  // The glass lies several metres behind two rounded stone shoulders.
  mass(m,[[-21,-58,1.1],[19,-59,1.4],[21,-33,1.5],[10,-4.03],[-12,-4.03],[-32,-29,1.9]],
    16.36,stone,[1.5,3.86,5.12,6.42,7.12,9.35,11.48,12.28,14.34,15.5])
  mass(m,[[8.08,-48.32],[25.66,-58.2,1.41],[33.68,-47.75,2.8],[13.21,-1.41,2.68],[8.08,-1.41,1.67]],
    17.96,shell,tallBeds)
  mass(m,[[-16.74,-21.76,1.75],[-8.08,-21.8],[-8.08,-.93,1.24],[-12.92,-.93,1.55]],17.67,stone,tallBeds)
  m.push(-10.37,0,-.93)
  courses(m,2.01,.29,.33,17.53)
  m.pop()
  m.push(10.16,0,-1.41)
  courses(m,.94,.29,.37,17.64)
  m.pop()
  mainRelief(m)
  sheroverGlass(m)
  // The raised loft is deliberately set back. The narrow dark bands
  // continue around both ends. A shadow joint separates cap from shaft.
  m.push(.86,0,-36.31)
  mass(m,[[-14.64,-11.88,1.49],[14.64,-11.88,1.9],[14.64,11.88,2.1],[-14.64,11.88,2.13]],
    26.34,0xb0a396,[17.9,19.65,20.25,21.11,23.1,23.66,24.24,25.47],14.45,.39)
  for (let i=-41;i<=41;i++) {
    const x=i*.293
    face(m,x,16.31,11.897,.02,9.89,i%5 ? 0x958678 : 0x847767)
  }
  tile(m,0,25.961,0,26.43,20.37,0xb9b0a0)
  for (let i=-5;i<=5;i++) tile(m,i*2.41,25.976,0,.057,20.19,mortar)
  m.pop()
  m.pop()
  // Lower northern returns preserve the small steps of the survey.
  mass(m,[[-19.7,-30.62],[-12.1,-34.97],[-13.57,-39.61,.58],[3.21,-48.18,.83],
    [21.65,-49.56,.64],[21.76,-43.79],[16.98,-27.3],[-13.53,-17.7]],12.51,honey,lowBeds)
  mass(m,[[13.16,-39.71],[34.85,-45.18,1.24],[35.77,-38.42],[18.14,-30.32]],14.1,stone,lowBeds)
}

// The 1986 addition has its own court. A freestanding, upright study
// stands in front of the blue-grey glass grid on the Chopin Street side.
function crownEntrance(m: MeshBuilder) {
  m.push(-14.04,0,17.63,crownAngle)
  m.box(0,7.37,-2.39,12.01,15.32,3.89,metal)
  for (let j=0;j<7;j++) {
    const y=j*1.41+5.09
    for (let i=0;i<6;i++) {
      const x=(i-2.5)*1.75, tone=[0x435965,0x53676f,0x405256,0x53676b,0x42565c][(i+j*3)%5]
      face(m,x,y,-.421,1.711,1.34,tone)
      m.quad([x-.848,y+.21,-.411],[x+.848,y+.43,-.411],
        [x+.848,y+.52,-.411],[x-.848,y+.39,-.411],0x687b80)
    }
    m.box(0,y-.037,-.348,10.52,.063,.171,metal)
  }
  for (let i=-3;i<=3;i++) m.box(i*1.747,9.97,-.326,.068,10.07,.212,metal)
  m.box(0,4.47,-.23,10.74,1.126,.53,0x71513b)
  for (let i=0;i<8;i++) {
    const x=(i-3.5)*1.293
    face(m,x,1.62,-.28,1.24,2.39,i===2 ? 0x765236 : glass)
    m.box(x-.643,2.78,-.217,.078,2.46,.18,bronze)
    face(m,x,2.72,-.198,1.26,.068,0x9c7957)
  }
  for (let i=-4;i<=3;i++) {
    face(m,-1.82+i*.39,4.33,.056,.26,.048,trim)
    face(m,-1.82+i*.39,4.55,.056,.33,.071,pale)
  }
  m.push(1.61,0,1.11,-.16)
  m.box(0,7.27,0,3.2,11.37,.99,concrete)
  m.push(0,0,.49)
  fold(m,[-1.82,1.6],[-1.36,1.6],[-1.21,12.81],[-1.89,12.41],.41,0xb6a18a)
  fold(m,[1.23,1.61],[1.71,1.61],[1.72,13.45],[1.18,13.26],.44,0xd3baa0)
  fold(m,[-1.69,5.05],[1.52,4.53],[1.56,5.39],[-1.64,5.99],.76,0xcab093)
  fold(m,[-1.64,8.42],[1.57,7.83],[1.63,9.21],[-1.42,10.15],1.08,0xbba58b)
  fold(m,[-1.51,10.38],[1.6,9.61],[1.94,11.07],[-1.73,12.23],.84,0xcdb598)
  m.pop()
  m.pop()
  m.box(0,.284,1.34,12.35,2.74,4.73,stone)
  m.box(0,1.683,1.34,12.51,.116,4.79,trim)
  for (let j=0;j<9;j++) {
    const y=1.741-(j+1)*.165
    m.box(.31,(y-.32)/2,3.89+j*.422,11.96+j*.46,y+.32,.424,j%2 ? stone : shell)
  }
  // Two broad arcs of shallow stone seating flank the stair.
  for (const s of [-1,1]) for (let j=0;j<4;j++) {
    const r=7.13+j*.79, y=1.45-.29*j
    for (let i=0;i<7;i++) {
      const a=.071*i+.11
      m.push(s*r*cos(a),0,4.43+r*sin(a),s*(PI/2-a))
      m.box(0,(y-.47)/2,0,.073*r,y+.47,.788,i%2 ? honey : stone)
      m.box(0,y+.027,0,.074*r,.089,.826,i%2 ? trim : shell)
      m.pop()
    }
  }
  m.pop()
}

function dove(m: MeshBuilder) {
  // The obelisk and a small folded metal silhouette beside the Crown steps.
  m.push(-23.27,0,25.94,-.48)
  m.box(0,.9,0,2.12,1.35,2.11,stone)
  m.box(0,1.57,0,2.22,.14,2.24,pale)
  for (let side=0;side<4;side++) {
    m.push(0,0,0,side*PI/2)
    m.material=14
    m.quad([-.7,1.58,.7],[.7,1.58,.7],[.46,9.44,.46],[-.46,9.44,.46],shell)
    m.material=0
    m.tri([-.46,9.44,.46],[.46,9.44,.46],[0,10.07,0],trim)
    m.pop()
  }
  m.sphere(0,10.29,0,.83,.269,.269,copper,8)
  m.sphere(.72,10.62,0,.188,.196,.164,0x6f8a7a,6)
  m.beam([.49,10.27,0],[.736,10.58,0],.277,copper)
  m.beam([.79,10.61,0],[1.03,10.57,0],.076,copper)
  for (const s of [-1,1]) {
    const a: V3=[.24,10.41,.08*s], b: V3=[-.96,11.17,1.21*s]
    const c: V3=[-.49,10.34,.16*s], d: V3=[-.43,11.13,.61*s]
    m.tri(a,d,b,copper)
    m.tri(a,b,c,copper)
    m.push(0,-.046,0)
    m.tri(b,d,a,0x466452)
    m.tri(c,b,a,0x466452)
    m.pop()
    m.beam([-.54,10.27,0],[-1.29,10.42,.21*s],.137,copper,.24)
  }
  m.pop()
}

function laterWing(m: MeshBuilder) {
  // Return from Sherover to the south walk and the lower western hall.
  mass(m,[[-8.93,10.77],[4.31,-5.51],[24.84,8.21,1.24],[25.74,18.83,2.03],
    [26.82,34.33,2.61],[-9.72,25.51,2.17]],12.19,shell,lowBeds)
  m.push(8.56,0,29.92,-.237)
  courses(m,32,.29,1.02,12.11)
  m.push(.93,0,.092)
  m.box(0,1.88,.081,14.78,3.56,.386,bronze)
  for (let i=-5;i<=5;i++) {
    face(m,1.301*i,.47,.286,1.211,2.97,[glass,0x52615e,0x4b514d][(i+6)%3])
    face(m,1.301*i,2.46,.311,1.263,.069,bronze)
  }
  m.box(0,3.68,1.13,15.26,.27,2.79,concrete)
  m.box(0,3.829,1.11,15.43,.091,2.94,trim)
  for (let i=-2;i<=2;i++) m.box(3.57*i,1.79,2.26,.148,3.66,.131,metal)
  m.pop()
  m.pop()
  mass(m,[[-37.24,-12.31],[-26.08,-34.75,1.19],[-20.97,-30.23,1.13],
    [-2.42,-4.73],[-6.14,15.16],[-18.47,17.74],[-32.07,11.76]],14.38,stone,[...lowBeds,13.03])
  mass(m,[[-49.68,-15.03,1.24],[-36.62,-12.64,1.87],[-18.24,6.24],
    [-18.96,18.78,1.16],[-22.71,24.51,1.76],[-45.58,21.99,2.05],[-49.39,13.59,1.52]],
    16.76,0xc9b59a,tallBeds)
  mass(m,[[-63.63,9.84,1.76],[-49.43,-15.14,1.38],[-39.2,-9.79],
    [-46.46,13.86,1.69],[-58.68,16.04,1.26]],10.77,honey,lowBeds.slice(0,-1))
  // Setback roof and high north-light strips.
  m.push(-32.46,0,4.89,-.117)
  mass(m,[[-10.26,-12.21,1.44],[9.82,-12.21,1.1],[9.82,13.12,1.94],[-10.26,13.12,1.52]],
    18.29,concrete,[17.27,17.76],16.19,.17)
  for (const x of [-5.63,0,5.63]) {
    m.box(x,18.17,-.49,2.28,.28,13.23,0x746e64)
    m.box(x,18.36,-.49,2.12,.139,12.93,0x5a6969,0,0,.087)
    for (let i=-4;i<=4;i++) m.box(x,18.44,i*1.47-.49,2.11,.038,.049,0x898475,0,0,.087)
  }
  m.pop()
  crownEntrance(m)
  dove(m)
}

// A public promenade connects two forecourts. Keep its southern edge
// inside the mapped cycleway and its western end short of the park stairs.
function plazas(m: MeshBuilder) {
  const flags=0xccbda6
  mass(m,[[23.2,13.51],[36.26,3.48],[55,8.65],[94.4,11.75],[89.81,28.23],[76.64,31.18],
    [62.27,45.64],[40.2,42.46],[34.22,44.11],[20.65,40.94]],floor,flags,[],-2.39,0)
  mass(m,[[-19.47,15.45],[23.25,13.59],[20.69,40.94],[-13.02,32.94],[-25.9,31.28],[-34.52,29.3],
    [-45.9,25.98],[-48.29,19.97]],floor-.011,0xc8b8a1,[],-1.79,0)
  // Narrow joints subdivide the sunlit paving. The side paths share a
  // finer coursed finish with the base of the walls.
  const colors=[0xcdbcaa,0xd1c1ae,0xc7b7a3,0xc8b8a3,0xcfbeaa]
  m.material=7
  for (let row=0;row<24;row++) {
    const z=11.68+1.256*row
    const start=z<18?43-(z-11)*1.34:30.34
    const end=z<28 ? 86 : 78-(z-28)*1.22
    for (let col=0;col<29;col++) {
      const x=30.71+1.897*col
      if (x<start||x>end) continue
      const c=colors[((col*7+row*11+col*row)^(col*17+3*row))%5]
      tile(m,x,floor+.009,z,1.876,1.238,c)
    }
  }
  m.material=0
  // Two sweeps of dark aggregate in the pale stone.
  for (const offset of [0,7.47]) {
    const point=(i:number,d:number):V3=>{
      const z=12+i*.91
      return [45.37+offset+9.84*Math.cos(i*.083)+d,floor+.029,z]
    }
    for (let i=0;i<33;i++) m.quad(point(i,0),point(i+1,0),point(i+1,.112),point(i,.112),0x6b6762)
  }
  m.push(8.56,0,29.92,-.237)
  for (let j=0;j<6;j++) for (let i=0;i<21;i++) {
    tile(m,(i-10)*1.731,floor+.011,.82+j*1.247,1.704,1.218,colors[(i+j*3)%5])
  }
  m.pop()
  m.push(36.5,0,13.35,mainAngle)
  m.box(0,-.08,-.16,16.39,.734,7.868,0xb9a589)
  for (let i=-7;i<=7;i++) for (let j=0;j<4;j++) {
    tile(m,i*1.078,.295,-3.328+j*.96,1.062,.938,colors[(i+13+j*3)%5])
  }
  m.pop()
}

function outdoorStudy(m: MeshBuilder) {
  // A free arrangement of ribs and leaning plates facing the main wall.
  m.push(42.12,floor,35.55,-.87)
  m.box(0,.099,0,8.48,.229,4.74,0xb9aa92)
  m.box(-.53,3.22,.51,4.47,6.27,.63,0xb5a392,.119,0,-.123)
  m.push(-.53,3.22,.51,.119,0,-.123)
  for (let j=-12;j<=12;j++) {
    face(m,j*.167,-2.91,.326,.022,5.97,j%4 ? 0xaa9887 : mortar)
    face(m,j*.167,-2.92,-.322,-.022,6.02,0x9d8b7c)
  }
  m.pop()
  m.box(-1.26,1.35,-.23,5.43,.97,.84,concrete,.11)
  m.box(2.53,1.11,.053,1.65,1.94,3.79,0xbbaa98,.19)
  m.box(-3.46,.65,.11,1.21,1.23,3.13,0xc7b49c)
  m.push(.52,0,-.19,-.89)
  m.box(.44,1.97,.67,.85,4.66,.66,ochre,.18,.43,-.44)
  m.beam([-4.48,.25,.87],[.34,2.53,.54],.67,0xb6a492,.8)
  m.pop()
  m.push(1.64,0,-.37,1.58)
  m.box(0,1.19,0,4.86,2.07,.48,concrete)
  m.push(0,0,.24)
  fold(m,[-2.3,.26],[2.31,.26],[.68,4.71],[-.65,3.82],.62,0xbca58b)
  m.pop()
  m.pop()
  m.pop()
}

function tree(m: MeshBuilder,x: number,z: number,h: number,y=floor) {
  m.push(x,y,z,x*.63)
  const bark=0x6a5040, span=h*.24
  m.cylinder(0,h*.252,0,.089,h*.027,h*.513,7,bark)
  const leaves=[0x586537,0x697444,0x526340,0x728253]
  for (let j=0;j<4;j++) {
    m.push(0,0,0,j*1.571)
    m.beam([0,h*.44,0],[0,h*.72,span*.78],h*.021,bark)
    m.material=6
    m.sphere(0,h*(.67+j*.051),span*.65,span*.81,h*.184,span*.77,leaves[j],6)
    m.material=0
    m.pop()
  }
  m.pop()
}

function hedge(m: MeshBuilder,a: Point,b: Point,y: number,n: number) {
  m.material=6
  for (let i=0;i<n;i++) {
    const t=(i+.5)/n, h=.47+(i*13%7)*.076
    m.sphere(a[0]*(1-t)+b[0]*t,y+h*.38,a[1]*(1-t)+b[1]*t,.87,h,.86,
      [0x50603a,0x747a41,0x677347,0x465538][i%4],5)
  }
  m.material=0
}

function bench(m: MeshBuilder,x: number,z: number,yaw: number) {
  m.push(x,floor,z,yaw)
  for (const s of [-1,1]) {
    m.box(s*.806,.471,.012,.049,.058,.63,metal)
    for (const f of [-1,1]) m.box(s*.806,.225,f*.259,.054,.504,.065,metal,0,f*.15)
    m.box(s*.806,.739,-.319,.05,.679,.061,metal,0,-.16)
    m.box(s*.806,.709,0,.061,.051,.58,metal)
    m.box(s*.806,.589,.249,.056,.239,.071,metal)
  }
  for (let j=-1;j<=1;j++) {
    m.box(0,.485,.164*j,1.53,.049,.145,seats)
    m.box(0,.829+.139*j,-.323-.028*j,1.74,.116,.054,j===0?0xa6683e:seats,0,-.16)
  }
  m.pop()
}

function lamp(m: MeshBuilder, x: number,z: number) {
  m.push(x,floor,z,.7)
  m.cylinder(0,3.07,0,.057,.094,6.18,7,metal)
  m.cylinder(0,.221,0,.141,.196,.5,8,bronze)
  m.box(0,6.02,0,1.97,.075,.112,metal)
  for (const s of [-1,1]) {
    m.cylinder(s*.857,6.06,0,.29,.123,.206,8,metal)
    m.material=8
    m.cylinder(s*.857,6.21,0,.251,.281,.112,8,0xe8ca95)
    m.material=0
    m.cylinder(s*.857,6.291,0,.164,.29,.08,8,metal)
  }
  m.pop()
}

// The shallow S-shaped rail is distinct from the two dark paving curves.
// Give it a continuous top and thin strips on both sides of the uprights.
function plazaRail(m: MeshBuilder) {
  const n=22
  function path(t: number,y: number): V3 {
    return [31.85+22.27*t,y,39.44+2.59*t-1.41*sin(t*2*PI)]
  }
  for (let i=0;i<n;i++) {
    const a=i/n,b=(i+1)/n
    m.beam(path(a,1.35),path(b,1.35),.057,bronze)
    m.beam(path(a,.39),path(b,.39),.048,metal)
    for (let j=0;j<5;j++) {
      const t=(i+j/5)/n, u=t+(j===0?.002:.00114)
      face(m,path(t,.29)[0],.28,path(t,.29)[2],22.27*(u-t),1.06,metal)
      face(m,path(t,.29)[0],.28,path(t,.29)[2]-.02,-22.27*(u-t),1.06,bronze)
    }
  }
  m.box(54.12,.798,42.03,.063,1.09,.066,metal)
}

function terraces(m: MeshBuilder) {
  plazaRail(m)
  // East wall and planted steps. The upper garden is set into the hill,
  // with a second narrow wall following the longer curve below the trees.
  mass(m,[[34.59,-37.77],[43.28,-36.17,1.87],[53.83,-16.22,3.28],[54.27,-5.08,2.61],
    [50.36,3.96,2.43],[41.06,5.33]],3.72,stone,[1.07,2.21,3.11],-1.89,.18)
  mass(m,[[43.03,-34.2],[51.19,-33.12,1.38],[59.86,-22,2.37],[60.57,-9.4,2.19],
    [55.65,8.93,2.62],[43.66,10.4]],1.55,honey,[.77,1.23],-1.83,.14)
  hedge(m,[47.1,4.33],[53.33,2.27],1.42,7)
  hedge(m,[40.8,-29.47],[48.12,-12.26],3.52,12)
  tree(m,49.97,-6.23,6.91,3.49)
  tree(m,46.87,-18.74,6.04,3.51)
  // A low curved edge rounds the southern shoulder before the colonnade.
  mass(m,[[25.37,13.21],[30.16,18.28,1.09],[28.41,30.96,2.04],
    [24.82,34.53,1.34],[23.29,26.31]],1.17,shell,[.69],-1.37,.19)
  hedge(m,[27.25,18.4],[27.31,30.24],1.03,10)
  hedge(m,[-22.08,25.42],[-19.98,27.11],.67,3)
  hedge(m,[56.51,-17.02],[56.52,-6.67],1.45,8)
  hedge(m,[-8.81,27.89],[-7.27,31.34],.46,4)
  mass(m,[[-9.53,26.46],[-8.1,26.17],[-6.07,31.87],[-8.15,31.79]],.53,honey,[],-.8,.096)
  tree(m,55.28,-19.01,6.31,1.39)
  const plazaTrees=[[87.57,14.76,6.37],[79.82,18.96,7.71],[73.95,28.77,6.38],
    [62.64,38.28,5.89],[58.68,15.31,6.55],[36.38,41.86,5.45],[-31.31,25.37,6.04]]
  for (const [x,z,h] of plazaTrees) {
    tile(m,x,floor+.047,z,1.58,1.63,0x837766)
    m.cylinder(x,floor+.064,z,.66,.68,.064,12,0x54493a)
    tree(m,x,z,h)
  }
  for (const [x,z,a] of [[57.12,16.19,-.56],[60.84,16.26,-.56],[73.1,30.81,-1.89],
    [77.52,18.81,-1.16],[1.77,34.2,-.25],[-1.57,33.51,-.25]]) bench(m,x,z,a)
  for (const [x,z] of [[90.42,15.57],[65.02,40.77],[38.43,40.18],[-5.93,31.76],[-30.2,27.94]]) lamp(m,x,z)
}

const theatre: District = {
  id:'theatre',
  name:'Jerusalem Theatre',
  issue:'ATLAS-0037',
  summary:'In Talbiya, pale bands of stone curve around the Sherover Theatre. A promenade leads from its wide entrance plaza to the stepped court of the later Crown wing.',
  observations:[
    'Two rounded stone walls frame the Sherover entrance.',
    'Folded concrete forms cast shadows above the dark glass.',
    'The stage loft rises behind the lower terraces.',
    'A dove crowns the stone pillar by the Crown steps.'
  ],
  landmarks:[{
    id:'jerusalem-theatre',
    name:'Jerusalem Theatre',
    lat:31.7689,
    lon:35.2156,
    clear:29,
    range:214,
    yaw:.58,
    note:'Sherover opened in 1971. A second wing followed in 1986. The entrance relief and plaza sculpture are simplified studies of Yehiel Shemi’s work. Roof heights are approximate.',
    build(m) {
      const material=m.material
      m.material=0
      sherover(m)
      laterWing(m)
      plazas(m)
      outdoorStudy(m)
      terraces(m)
      m.material=material
    }
  }]
}

export default theatre
