import type { MeshBuilder, V3 } from '../../mesh.ts'
import type { District, Point } from '../types.ts'

// Work in façade coordinates. The square is at negative z and the eastern
// opening of the older gate is on the left as one walks in from the square.
const angle = 41.5 * Math.PI / 180
const half = 19.95 / 2, outside = 41.85 / 2, terrace = 16.8, rear = 11.1
const face = -7.2, deck = .28, bridge = 12
const pale = 0xdccab0, cream = 0xd1bfa4, buff = 0xc7b69e, joint = 0xa79882
const patina = 0x948873, shade = 0x786e5f, bronze = 0x48463e, iron = 0x3c4544
const limestone = [0xd0bda3,0xcab79d,0xc8b8a0,0xd2c2aa,0xc5b59f,0xd6c5ac,0xcdb99d,0xc3b5a3]

// Individual faces give the lower courses a larger, less regular bond than
// the common ashlar material. Leave a thin glimpse of the backing at joints.
function courses(m: MeshBuilder, from: number, to: number, base: number, top: number) {
  const old = m.material
  m.material = 0
  let seed = Math.round((from + 32) * 617 + base * 155)
  const next = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296)
  let bottom = base
  while (bottom < top) {
    const y = bottom + (bottom < 3 ? .62 : .36) + next() * .19
    const end = top - y < .28 ? top : y
    let x = from
    while (x < to) {
      const split = x + (bottom < 3 ? 1.07 : .57) + next() * .77
      const right = to - split < .34 ? to : split
      const c = bottom < 3 && next() < .3 ? 0xb4a58f : limestone[Math.floor(next() * limestone.length)]
      const z = -.018 - next() * .021
      m.quad([x+.01,bottom,z],[x+.01,end-.018,z],[right-.01,end-.018,z],[right-.01,bottom,z],c)
      x = right
    }
    bottom = end
  }
  m.material = old
}

// Two circular arcs meet at a point. Setting the rise equal to the half
// span gives a semicircle. Build both faces and the full intrados.
function vault(m: MeshBuilder, w: number, spring: number, rise: number, top: number,
    depth: number, trim: number, ornament = false) {
  const offset = (rise * rise - w * w) / (2 * w)
  const radius = w + offset, arc = Math.atan2(rise,offset)
  const n = ornament ? 32 : 16
  const point = (i: number, r: number, z: number): V3 => {
    const a = arc * (1 - Math.abs(2 * i / n - 1))
    return [Math.sign(i - n/2) * ((radius+r) * Math.cos(a) - offset),spring+(radius+r)*Math.sin(a),z]
  }
  const old = m.material
  for (let i = 0; i < n; i++) {
    const a = point(i,0,0), b = point(i+1,0,0), c = point(i+1,0,depth), d = point(i,0,depth)
    m.material = 14
    m.quad(a,[a[0],top,0],[b[0],top,0],b,buff)
    m.quad(d,c,[c[0],top,depth],[d[0],top,depth],joint)
    m.quad(a,b,c,d,shade)
    m.material = 0
    const ring = (inner: number, outer: number, z: number, color: number) =>
      m.quad(point(i,inner,z),point(i,outer,z),point(i+1,outer,z),point(i+1,inner,z),color)
    ring(0,trim,-.095,i%3 === 1 ? cream : pale)
    m.quad(point(i,0,-.095),point(i+1,0,-.095),b,a,patina)
    m.quad(point(i,trim,-.095),point(i,trim,0),point(i+1,trim,0),point(i+1,trim,-.095),cream)
    if (!ornament) continue
    ring(.07,.115,-.105,patina)
    ring(trim-.115,trim-.075,-.105,patina)
    // Small carved leaves between the two raised fillets.
    for (const j of [i+.25,i+.75]) {
      const a = point(j,.14,-.11), b = point(j-.2,.255,-.125)
      const c = point(j,.37,-.11), d = point(j+.2,.255,-.125)
      m.tri(a,b,c,0xb4a080).tri(c,d,a,0xc2ad89)
    }
  }
  m.material = old
}

function medallion(m: MeshBuilder, x: number, y: number, radius: number, carved = true) {
  m.cylinder(x,y,-.07,radius,radius*.96,.16,12,cream,0,Math.PI/2)
  m.cylinder(x,y,-.165,radius*.82,radius*.74,.06,12,carved ? joint : buff,0,Math.PI/2)
  if (!carved) return
  const point = (i: number, r: number): V3 =>
    [x+Math.cos(i*Math.PI/4)*r*radius,y+Math.sin(i*Math.PI/4)*r*radius,-.204]
  for (let i=0; i<8; i++) m.quad(point(i,.06),point(i+.47,.32),point(i,.73),point(i-.47,.32),pale)
}

// The pointed arch is a deep frame. The entrance itself has a flat lintel.
function portal(m: MeshBuilder) {
  const w = 3.02, door = 2.16, shoulder = 5.94, inner = 1.28, top = 10.6
  m.material = 14
  m.box((-half-w)/2,(top-.7)/2,1.4,half-w,top+.7,2.8,joint)
  courses(m,-half,-w,0,top)
  const east = 7.25, r = 1.19
  for (const [left,right] of [[w,east-r],[east+r,half]]) {
    m.box((left+right)/2,.85,1.4,right-left,3.1,2.8,joint)
    courses(m,left,right,0,2.4)
  }
  m.push(east,0,0)
  vault(m,r,.36,r,2.4,.77,.31)
  m.box(0,.82,1.785,2*r,3.16,2.03,0x423f37)
  for (const s of [-1,1]) {
    m.box(s*(r-.035),.06,.38,.07,.6,.76,shade)
    m.box(s*(r+.155),.17,-.065,.31,.38,.12,buff)
  }
  m.pop()
  m.box((half+w)/2,(top+2.4)/2,1.4,half-w,top-2.4,2.8,joint)
  courses(m,w,half,2.4,top)
  vault(m,w,shoulder,4,top,inner,.51,true)
  m.box(0,(top+shoulder)/2,(inner+2.8)/2,2*w,top-shoulder,2.8-inner,0xb4a28b)
  for (const s of [-1,1]) {
    m.box(s*(door+w)/2,(shoulder-.6)/2,(inner+2.8)/2,w-door,shoulder+.6,2.8-inner,patina)
    m.box(s*(w+.255),shoulder/2,-.073,.51,shoulder,.15,cream)
    m.box(s*(w+.25),shoulder-.07,-.14,.61,.17,.29,pale)
  }
  m.material = 0
  // Foundation tablet, two shallow inscription bands and a keyed lintel.
  m.box(0,6.06,1.18,4.64,.24,.26,cream)
  for (let i=-4; i<=4; i++) {
    const x = i*.49
    m.quad([x-.24,6.18,1.225],[x*1.11-.263,6.71,1.225],
      [x*1.11+.263,6.71,1.225],[x+.24,6.18,1.225],i%2 ? buff : cream)
  }
  m.box(0,7.09,1.205,1.8,.6,.18,pale)
  for (const h of [6.98,7.2]) m.box(0,h,1.107,1.63,.13,.026,joint)
  for (const s of [-1,1]) {
    medallion(m,s*5.14,8.33,.42)
    medallion(m,s*7.38,9.48,.265,false)
  }
  m.material = 14
  m.box(0,(terrace+top)/2,1.4,half*2,terrace-top,2.8,joint)
  courses(m,-half,half,top,terrace)
  m.material = 0
  m.box(0,12.15,-.08,1.54,2.24,.19,cream)
  m.box(0,12.15,-.19,1.1,1.75,.05,0x586365)
  m.box(0,11.08,-.17,1.72,.16,.38,pale)
  for (const s of [-1,1]) {
    medallion(m,s*3.11,13.5,.34,false)
    medallion(m,s*6.62,13.5,.29)
  }
}

// The flared tower cheeks, front and outside wall share exact corner points.
// Each edge uses its own horizontal axis for block courses and crest stones.
function tower(m: MeshBuilder, side: number) {
  const run = side < 0 ? 6.15 : 6.27, skew = 20*Math.PI/180
  const corner = half+Math.sin(skew)*run, z = -Math.cos(skew)*run
  const vertices: Point[] = [[half,0],[corner,z],[outside,z]]
  if (side>0) vertices.push([outside,-.55],[15.8,-.55],[15.8,2.8])
  else vertices.push([outside,2.8])
  vertices.push([half,2.8])
  const centre: V3 = [side*14.7,terrace,-1.25]
  for (let i=0; i<vertices.length; i++) {
    const p = vertices[i], q = vertices[(i+1)%vertices.length]
    const [a,b] = side > 0 ? [p,q] : [q,p]
    const dx = side*(b[0]-a[0]), dz = b[1]-a[1], width = Math.hypot(dx,dz)
    m.material = 14
    m.tri(centre,[side*b[0],terrace,b[1]],[side*a[0],terrace,a[1]],buff)
    m.push(side*(a[0]+b[0])/2,0,(a[1]+b[1])/2,Math.atan2(-dz,dx))
    const h = width/2
    m.quad([-h,-.7,0],[-h,terrace,0],[h,terrace,0],[h,-.7,0],i<2 ? joint : buff)
    if (i<2) courses(m,-h,h,0,terrace)
    m.material = 0
    if (i===1 || i===2) {
      for (const x of [-.23*width,.23*width]) medallion(m,x,8.37,.31,false)
      medallion(m,0,13.48,.36)
    }
    if (i+1 < vertices.length) crest(m,width,Math.max(1,Math.round(width/2.38)))
    m.pop()
  }
  m.push(side*corner,0,z,side*Math.PI/4)
  projection(m,13,2.02,2.22)
  m.pop()
}

function crest(m: MeshBuilder, length: number, count: number) {
  m.material = 14
  m.box(0,terrace+.31,.36,length,.62,.72,cream)
  for (let j=0; j<count; j++) {
    const x = length*((j+.5)/count-.5)
    m.material = 14
    m.box(x,terrace+1.09,.36,length/count*.66,.94,.72,j%2 ? pale : cream)
    m.material = 0
    m.box(x,terrace+1.66,.36,.72,.2,.58,pale)
    m.cylinder(x,terrace+1.99,.36,.15,.245,.46,6,cream)
    m.cylinder(x,terrace+2.31,.36,.21,.15,.18,6,pale)
    m.cylinder(x,terrace+2.55,.36,0,.21,.3,6,cream)
  }
}

function projection(m: MeshBuilder, base: number, width: number, height: number) {
  m.material = 14
  m.box(0,base+height/2,-.51,width,height,1.18,cream)
  m.material = 0
  m.box(0,base,-.56,width+.1,.16,1.24,pale)
  m.box(0,base+height-.08,-.56,width+.07,.13,1.21,buff)
  for (let i=-1; i<=1; i++) {
    const x = i*width*.36
    m.beam([x,base-.99,.06],[x,base-.13,-.95],.23,joint,.35)
    m.box(x,base-.19,-.58,.28,.29,1.07,buff)
  }
  const y = base+height, h = (width+.1)/2, peak: V3 = [0,y+.53,-.43]
  const eaves: V3[] = [[-h,y,-1.18],[h,y,-1.18],[h,y,.12],[-h,y,.12]]
  for (let i=0; i<4; i++) m.tri(eaves[(i+1)%4],eaves[i],peak,patina)
}

// Striped canvas and folded lengths of cloth suggest the market without
// assigning a real business to either side of the passage.
function clothStall(m: MeshBuilder, x: number, stripe: number) {
  m.push(x,.24,-.03)
  const dyes = [0x964548,0xa7886b,0x356965,0x4f5d78,0xd1ad67]
  m.box(0,1.44,-.08,2.63,2.73,.18,0x534f43)
  m.box(0,.52,-.67,2.85,.9,.87,0x745540)
  m.box(0,1.01,-.67,3.01,.11,1.03,0x987046)
  for (const s of [-1,1]) {
    m.box(s*1.38,1.42,-1.04,.068,2.87,.068,bronze)
    m.beam([s*1.38,2.84,-1.04],[s*1.38,3.13,0],.073,bronze)
  }
  for (let i=0; i<11; i++) {
    const a = (i-5.5)*.29, b = a+.29, c = i%2 ? cream : stripe
    const p: V3 = [a,2.62,-2.11], q: V3 = [b,2.62,-2.11]
    m.quad(p,[a,3.18,0],[b,3.18,0],q,c)
    m.quad(q,[b,3.18,0],[a,3.18,0],p,c)
    m.quad(p,q,[b,2.46,-2.11],[a,2.46,-2.11],c)
    const z = -.23-(i%3)*.05
    m.box(a+.145,1.89,z,.267,1.34-(i%3)*.11,.085,dyes[i%5])
    m.box(a+.145,1.43,z-.047,.267,.041,.018,cream)
    m.box(a+.145,1.53,z-.047,.267,.026,.018,cream)
  }
  for (let i=0; i<5; i++) m.box((i-2)*.51,1.16,-.81,.46,.18,.56,dyes[(i+3)%5])
  m.pop()
}

function marketSide(m: MeshBuilder) {
  const span = 2.91, inner = 2.2, exit = 6.02, spring = 3.88
  m.material = 14
  // Lower, stepped massing on the inner face of the gate.
  m.box((15.8-half)/2,8.56,4.76,15.8+half,1.52,3.92,buff)
  m.box(5,8.56,8.91,21.6,1.52,4.38,buff)
  m.box((-half-3.35)/2,3.55,4.76,half-3.35,8.5,3.92,shade)
  m.box((15.8+exit+span)/2,3.55,6.95,15.8-exit-span,8.5,8.3,buff)
  m.box((exit-span-5.8)/2,3.55,8.91,5.8+exit-span,8.5,4.38,buff)
  m.box(0,-.21,3.36,2*half,.9,6.72,shade)
  m.box(5,-.21,8.91,21.6,.9,4.38,patina)
  m.material = 7
  m.box(5.6,-.18,rear+1.29,16.8,.84,2.58,0xb2a28b)
  m.box(5.6,-.18,rear+2.87,16.8,.6,.58,0xbbaa95)
  m.material = 14
  // Shade the return and include the shadowed arch across the hall.
  m.box(-.08,3.53,6.67,6.51,7.03,.12,0x514b40)
  m.box(5.98,3.66,2.83,5.91,7.81,.08,shade)
  m.push(3.15,0,4.76,Math.PI/2)
  vault(m,1.96,3.73,2.52,7.8,.52,.26)
  m.pop()
  m.push(exit,0,rear,Math.PI)
  courses(m,-9.78,-span,.21,7.8)
  courses(m,span,11.82,.21,7.8)
  courses(m,-9.78,11.82,7.8,9.32)
  vault(m,span,spring,3.45,7.8,.98,.48)
  m.push(0,0,.98)
  vault(m,inner,spring,2.52,7.8,3.4,.31)
  m.pop()
  for (const s of [-1,1]) {
    m.box(s*(span+inner)/2,3.55,2.68,span-inner,8.5,3.4,patina)
    m.box(s*(span+.16),2,-.12,.32,3.77,.29,cream)
    m.box(s*(span+.16),spring,-.2,.49,.21,.44,pale)
  }
  m.box(0,9.56,1.06,9.23,.48,2.52,cream)
  m.material = 0
  m.box(0,9.76,-.23,9.45,.21,.47,pale)
  for (let i=-13; i<=13; i++) m.box(i*.33,9.49,-.23,.18,.27,.23,buff)
  for (const s of [-1,1]) medallion(m,s*3.48,6.59,.35,false)
  medallion(m,0,8.47,.34,false)
  clothStall(m,-5.32,0x3c756b)
  clothStall(m,5.32,0xb0533f)
  m.pop()
  handrail(m,[-5.64,9.32,10.76],[1.28,9.32,10.76],6)
  handrail(m,[10.77,9.32,10.76],[15.61,9.32,10.76],4)
}

function gatehouse(m: MeshBuilder) {
  marketSide(m)
  portal(m)
  for (const s of [-1,1]) tower(m,s)
  crest(m,2*half,8)
  m.push(0,0,2.8,Math.PI)
  crest(m,2*half,8)
  m.pop()
  for (const s of [-1,1]) {
    m.push(s*5.1,0,0)
    projection(m,14.45,1.16,2.7)
    m.pop()
  }
  projection(m,15.55,1.42,2.59)
  m.box(0,18.19,-.5,1.57,.15,1.3,pale)
}

function handrail(m: MeshBuilder, a: V3, b: V3, sections: number) {
  for (const h of [.47,.94]) m.beam([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.055,iron)
  for (let i=0; i<=sections; i++) {
    const u = i/sections, v = 1-u
    m.box(a[0]*v+b[0]*u,a[1]*v+b[1]*u+.44,a[2]*v+b[2]*u,.06,1.03,.06,iron)
  }
}

function forecourt(m: MeshBuilder) {
  m.material = 7
  m.box(0,deck-.42,-bridge/2,6.88,.84,bridge,0xaa9984)
  for (const side of [-1,1]) {
    m.material = 14
    m.box(side*3.43,.07,-bridge/2,.32,.83,bridge,cream)
    m.material = 0
    m.box(side*3.43,.49,-bridge/2,.38,.09,bridge,pale)
    handrail(m,[side*3.43,.48,-.15],[side*3.43,.48,-bridge+.11],9)
    m.box(side*3.43,.47,-bridge+.18,.52,.65,.51,buff)
    m.box(side*3.43,.82,-bridge+.18,.63,.09,.62,pale)
  }

  // Three shallow flights and two broad landings, folded around the foot of
  // the bridge. Keep a clear central aisle between pairs of thin handrails.
  const point = (a: number, r: number, y: number): V3 =>
    [Math.sin(a*Math.PI/8)*r,y,-bridge-Math.cos(a*Math.PI/8)*r]
  const band = (r0: number, r1: number, y0: number, y1: number, color: number) => {
    for (let k=-4; k<4; k++) {
      const a = point(k,r0,y0), b = point(k+1,r0,y0)
      const c = point(k+1,r1,y1), d = point(k,r1,y1)
      if (r0===0) m.tri(a,c,d,color)
      else m.quad(a,b,c,d,color)
    }
    for (const s of [-4,4]) {
      const a = point(s,r0,y0), b = point(s,r1,y1)
      if (a[0] > b[0]) m.quad(a,b,[b[0],-.4,-bridge],[a[0],-.4,-bridge],buff)
      else m.quad(b,a,[a[0],-.4,-bridge],[b[0],-.4,-bridge],buff)
    }
  }
  let radius = 7.6, level = deck
  m.material = 7
  band(0,radius,deck,deck,0xb9ab97)
  for (let flight=0; flight<3; flight++) {
    const start = radius, y = level
    m.material = 0
    for (let i=0; i<4; i++) {
      const next = level+.15
      for (let k=-4; k<4; k++) {
        m.quad(point(k,radius,level),point(k+1,radius,level),
          point(k+1,radius,next),point(k,radius,next),i%2 ? joint : 0xbdae96)
      }
      band(radius,radius+.1,next,next,pale)
      band(radius+.1,radius+.48,next,next,i%2 ? 0xcdbfac : 0xbeb29f)
      level = next
      radius += .48
    }
    for (const k of [-3,-1,1,3]) handrail(m,point(k,start-.1,y+.13),point(k,radius+.1,level),2)
    m.material = 7
    band(radius,radius+2.15,level,level,0xb4a893)
    radius += 2.15
  }
  // A beveled outside edge meets the supplied terrain without a tall cut face.
  band(radius,radius+3.1,level,-.3,0xb5a790)
  m.material = 0
  for (const [x,z] of [[-1.58,-15.87],[2.21,-17.86]]) {
    m.cylinder(x,deck+.014,z,.34,.34,.03,14,bronze)
    m.cylinder(x,deck+.033,z,.29,.29,.01,14,0x787368)
    for (const s of [-1,1]) m.box(x+s*.125,deck+.042,z,.057,.013,.17,bronze)
  }
}

// Long, open-centred ka'ak. The top facets catch the sun and the
// inner crust is darker. Shallow overlapping rows leave the holes visible.
function loaf(m: MeshBuilder, x: number, y: number, z: number, yaw: number) {
  m.push(x,y,z,yaw)
  const p = (i: number, r: number, h: number): V3 =>
    [(r+.125)*Math.cos(i*Math.PI/6),h,r*Math.sin(i*Math.PI/6)]
  for (let i=0; i<12; i++) {
    const j = i+1
    const a = p(i,.03,0), b = p(j,.03,0), c = p(j,.067,.036), d = p(i,.067,.036)
    m.tri(a,b,c,0xb67036).tri(a,c,d,0xb67036)
    const g = p(i,.105,0), h = p(j,.105,0), color = i%2 ? 0xffcb73 : 0xebb359
    m.tri(d,c,h,color).tri(d,h,g,color)
    const e = p(i,.071,-.035), f = p(j,.071,-.035)
    m.tri(g,h,f,0xb4723f).tri(g,f,e,0xb4723f)
    m.tri(e,f,b,0x995635).tri(e,b,a,0x995635)
  }
  m.pop()
}

function breadCart(m: MeshBuilder) {
  m.material = 0
  const green = 0x347360, red = 0xab4c3e
  m.push(-5.33,deck,-14.67,-.47)
  for (const [x,z] of [[-.42,-.46],[-.42,.46],[.58,0]]) {
    m.cylinder(x,.266,z,.265,.265,.076,12,iron,0,Math.PI/2)
    m.cylinder(x,.266,z,.207,.207,.08,12,patina,0,Math.PI/2)
    m.cylinder(x,.266,z,.061,.061,.14,8,red,0,Math.PI/2)
    m.box(x,.48,z,.065,.5,.069,green)
  }
  m.box(0,.71,0,1.57,.41,.89,green)
  m.box(0,.61,0,1.6,.055,.94,red)
  m.box(0,.9,0,1.67,.09,.97,0x976e48)
  m.box(-.07,.954,0,1.42,.028,.85,0xe5d6b4)
  for (const s of [-1,1]) {
    m.box(0,.978,s*.48,1.68,.1,.048,red)
    m.box(.86,.77,s*.35,.74,.07,.075,green)
  }
  m.box(1.19,.77,0,.075,.075,.78,bronze)
  for (let i=0; i<3; i++) {
    for (let j=-1; j<=1; j++) loaf(m,(i-1)*.47,1.00,j*.25,(j-i)*.061)
  }
  loaf(m,-.24,1.068,.13,.24)
  loaf(m,.23,1.068,-.12,-.19)
  m.pop()
}

function herbs(m: MeshBuilder) {
  m.push(5.68,deck,-14.55,.45)
  m.box(0,.015,0,1.9,.03,1.21,0x8e5550)
  for (const s of [-1,1]) m.box(s*.84,.035,0,.08,.016,1.19,cream)
  for (let row=0; row<3; row++) {
    m.push((row-1)*.53,0,.05,0)
    m.box(0,.09,0,.48,.095,.9,0xb18a5f)
    for (const s of [-1,1]) {
      m.box(s*.223,.18,0,.034,.17,.9,0xb79269)
      m.box(0,.18,s*.43,.44,.17,.04,0x987450)
    }
    for (let i=-2; i<=2; i++) {
      for (const s of [-1,1]) {
        const c = [0x6d8441,0x50805a,0x778c4f][row]
        m.sphere(s*.09,.236,i*.15,.108,.07+((i+row)%2)*.014,.091,c,5)
      }
    }
    m.pop()
  }
  m.pop()
}

function greenery(m: MeshBuilder) {
  m.material = 0
  for (const s of [-1,1]) {
    m.box(s*6.85,-.31,-2.5,6.55,.69,5,0x887f6c)
    m.box(s*7.58,-.16,-9.06,7.35,.45,5.76,0x8a8169)
    m.box(s*7.56,.18,-11.83,7.41,.56,.28,buff)
    m.box(s*7.56,.48,-11.83,7.56,.11,.39,cream)
    for (let i=0; i<5; i++) {
      const z = -9.57+.82*Math.sin(i*2.3)
      if (s<0 || i===0 || i>=4) {
        m.sphere(s*(5.07+i*1.16),.48,z,1.05,.52+.16*(i%2),1.06,i%2 ? 0x667846 : 0x566b46,7)
      }
    }
  }
  // Keep the older arch visible from the square on the east of the bridge.
  handrail(m,[4.26,.38,-11.81],[10.9,.38,-11.81],5)
  m.push(18.36,0,-8.91)
  m.cylinder(0,1.24,0,.18,.29,2.59,8,0x76614a)
  for (let i=0; i<6; i++) {
    m.push(0,0,0,i*1.0472)
    const h = 3.28+.28*(i%3)
    m.beam([0,1.35,0],[1.47,h,0],.2,0x725d49)
    m.sphere(1.38,h,0,1.54,1.49,1.77,i%2 ? 0x617548 : 0x657d52,7)
    m.pop()
  }
  m.sphere(0,4.65,0,1.82,1.35,1.96,0x728451,8)
  m.pop()
  // One palm on the western flank. Each frond bends at the midrib.
  m.push(-17.5,0,-9.67)
  m.cylinder(0,3.57,0,.19,.32,7.28,9,0x81634a)
  for (let i=0; i<12; i++) m.cylinder(0,5.01+i*.18,0,.265,.21,.16,7,0x937758)
  for (let i=0; i<19; i++) {
    m.push(0,7.06,0,2.4*i,0,0)
    const length = 2.58-(i%4)*.39, y = 1.13-(i%5)*.77
    const a: V3 = [0,0,0], b: V3 = [0,.94+y*.26,length*.51], c: V3 = [0,y,length]
    for (const s of [-1,1]) {
      const color = [0x607842,0x4c633a,0x758850][i%3]
      const edge: V3 = [s*.22,b[1]-.12,b[2]]
      m.tri(a,b,edge,color).tri(edge,b,c,color)
      m.tri(a,edge,b,color).tri(edge,c,b,color)
      for (let j=0; j<8; j++) {
        const p = j<4 ? a : b, q = j<4 ? b : c, u = (j%4)*.25
        const y = p[1]+(q[1]-p[1])*u, z = p[2]+(q[2]-p[2])*u
        const blade: V3 = [s*(.47-.04*Math.abs(j-3)),y-.22,z+.48]
        const rib: V3 = [0,y,z], tip: V3 = [0,y+(q[1]-p[1])*.31,z+.37]
        m.tri(rib,blade,tip,color).tri(tip,blade,rib,color)
      }
    }
    m.pop()
  }
  m.pop()
}

const damascus: District = {
  id: 'damascus',
  issue: 'ATLAS-0007',
  name: 'Damascus Gate',
  summary: 'At Bab al-Amud, broad steps lead down to a bridge and an Ottoman gateway. From here pedestrians turn into the markets of the Old City. A cart carries rings of sesame bread.',
  activities: [
    'Stacking ka’ak al-Quds on a three-wheeled bread cart',
    'Pausing on the plaza steps to meet a friend',
    'Arranging bunches of herbs beside the bridge',
    'Taking a delivery toward the shops of al-Wad Street'
  ],
  landmarks: [{
    id: 'damascus-gate',
    name: 'Damascus Gate · Bab al-Amud',
    lon: 35.230408,
    lat: 31.781619,
    clear: 23,
    range: 54,
    yaw: angle-Math.PI+.085,
    note: 'Look east of the bridge for the round Roman arch below the Ottoman gateway. The lower level is compressed here. Bread sales outside the gate are documented in December 2026. The stalls are illustrative.',
    build(m) {
      const material = m.material
      m.push(0,0,0,angle).push(-.5,0,face)
      gatehouse(m)
      forecourt(m)
      greenery(m)
      breadCart(m)
      herbs(m)
      m.pop().pop()
      m.material = material
    }
  }]
}

export default damascus
