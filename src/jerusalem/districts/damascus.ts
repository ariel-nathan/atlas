import type { MeshBuilder, V3 } from '../../mesh.ts'
import {gateAngle,deck,bridge,exitLevel,gateFloor,romanFloor,romanU} from '../wad.ts'
import type { District, Point } from '../types.ts'

// Work in façade coordinates. The square is at negative z and the eastern
// opening of the older gate is on the left as one walks in from the square.
const angle = gateAngle
const half = 19.95 / 2, outside = 41.85 / 2, terrace = 16.8, rear = 17
const face = -7.2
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
  const n = ornament ? 32 : w<.5 ? 7 : 16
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
  m.cylinder(x,y,-.07,radius,radius*.96,.16,12,cream,0,Math.PI/2,0,'bottom')
  m.cylinder(x,y,-.165,radius*.82,radius*.74,.06,12,carved ? joint : buff,0,Math.PI/2,0,'bottom')
  if (!carved) return
  const point = (i: number, r: number): V3 =>
    [x+Math.cos(i*Math.PI/4)*r*radius,y+Math.sin(i*Math.PI/4)*r*radius,-.204]
  for (let i=0; i<8; i++) m.quad(point(i,.06),point(i+.47,.32),point(i,.73),point(i-.47,.32),pale)
}

// The pointed arch is a deep frame. The entrance itself has a flat lintel.
function portal(m: MeshBuilder) {
  const w = 3.02, door = 2, shoulder = 5.94, inner = 1.28, top = 10.6
  m.material = 14
  m.box((-half-w)/2,(top-.7)/2,1.4,half-w,top+.7,2.8,joint)
  courses(m,-half,-w,0,top)
  // The exposed eastern arch rises from the excavated level. Its
  // upper curve still meets the courses above the modern threshold.
  const east=romanU,r=1.42,base=romanFloor-.21
  for(const [left,right] of [[w,east-r],[east+r,half]]){
    m.box((left+right)/2,(2.4+base)/2,1.4,right-left,2.4-base,2.8,joint)
    courses(m,left,right,base,2.4)
  }
  m.push(east,0,0)
  const spring=romanFloor+4.85-r
  vault(m,r,spring,r,2.4,2.78,.37)
  for(const s of [-1,1]){
    m.box(s*(r+.155),(spring+base)/2,.22,.31,spring-base,.68,buff)
    m.box(s*(r+.19),spring-.055,-.065,.49,.21,.31,pale)
    m.box(s*(r+.19),romanFloor+.21,-.065,.44,.42,.2,cream)
  }
  // Limit the view beyond the threshold to the first bay. The museum
  // beneath the modern streets has no navigable interior in this model.
  m.box(0,(base+1.72)/2,2.805,2*r,1.72-base,.07,0x353735)
  m.box(0,romanFloor+.18,2.62,2*r,.36,.32,0x817361)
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
    m.cylinder(x,terrace+1.99,.36,.15,.245,.46,6,cream,0,0,0,'none')
    m.cylinder(x,terrace+2.31,.36,.21,.15,.18,6,pale,0,0,0,'none')
    m.cylinder(x,terrace+2.55,.36,0,.21,.3,6,cream,0,0,0,'none')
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

// The bent hall in the 1865 and 1935 plans. u = 0 at the outer
// threshold, u = 8.5 m at the inner opening. Three intersecting
// vaults meet over the two turns. Their profiles are inferred.
function passage(m:MeshBuilder) {
  function block(a:number,b:number,c:number,d:number,top:number,color:number,low=-4.5){
    m.box((a+b)/2,(low+top)/2,(c+d)/2,b-a,top-low,d-c,color)
  }
  const floor=(a:number,b:number,c:number,d:number,n:number)=>{
    m.material=7
    for(let i=0;i<n;i++){
      const z=c+(d-c)*i/n,end=c+(d-c)*(i+1)/n
      const at=(x:number,v:number):V3=>[x,gateFloor(x,v),v]
      m.quad(at(a,z),at(a,end),at(b,end),at(b,z),i%2?0xb6a58e:0xbba993)
    }
  }
  floor(-2,2,0,3.86,8)
  for(const [a,b] of [[-3.8,2],[2,6.8],[6.8,10.15]])floor(a,b,3.86,8.1,8)
  floor(-1.9,2.87,8.1,9.65,3)
  floor(6.85,10.15,8.1,17,15)

  m.material=14
  // Side piers at the threshold and recess opposite the entrance.
  block(-half,-2,2.8,3.86,8.12,shade)
  block(2,half,2.8,3.86,8.12,shade)
  block(-half,-3.8,3.86,9.9,8.12,patina)
  block(-5.55,-1.9,8.1,12.54,6.82,buff)
  block(2.87,4.68,8.1,12.54,6.82,buff)
  block(-1.9,2.87,9.65,12.54,6.82,0x897969)
  block(4.68,6.85,8.1,15.98,6.82,shade)
  block(10.15,15.8,2.8,15.98,6.82,buff)
  block(-half,15.8,2.8,8.1,8.12,joint,5.92)
  block(-5.55,4.68,8.1,12.54,6.82,buff,5.92)
  block(4.68,15.8,8.1,17,6.82,buff,4.39)
  block(-2,2,2.8,3.86,5.99,shade,5.32)
  // Groins meet along the equal-height curves of the barrels.
  const roof=(x:number,z:number):V3=>{
    const barrel=(across:number)=>Math.sqrt(Math.max(0,1-across*across))
    const transverse=2.77+2.84*barrel((z-5.98)/2.12)
    const outer=2.64+2.68*barrel(x/2)
    const inner=1.84+2.55*barrel((x-8.5)/1.65)
    return [x,Math.max(transverse,outer,inner),z]
  }
  m.material=0
  for(const [a,b,n] of [[-3.8,-2,2],[-2,2,12],[2,6.85,2],[6.85,10.15,10]]){
    for(let i=0;i<n;i++)for(let j=0;j<12;j++){
      const x=a+(b-a)*i/n,w=a+(b-a)*(i+1)/n,z=3.86+4.24*j/12,d=3.86+4.24*(j+1)/12
      const p=roof(x,z),q=roof(w,z),r=roof(w,d),s=roof(x,d)
      m.tri(p,q,r,shade).tri(r,s,p,shade)
    }
  }
  // A stone bench against the blind niche. Deep reveals break the long wall.
  m.material=14
  block(-1.86,2.82,9.12,9.65,-.09,0x8b8173,-.76)
  block(-3.82,-3.36,4.04,7.93,-.11,patina,-.85)
  for(const x of [-1.8,2.76]){
    m.box(x,1.04,8.17,.22,3.47,.28,cream)
    m.box(x,2.73,8.12,.32,.21,.4,buff)
  }
  m.push(.48,0,8.11)
  vault(m,2.39,2.7,2.47,5.93,1.54,.24)
  m.pop()
  // Thick walls below the front, stepping down with the passage.
  block(-half,-2.01,0,2.81,.01,joint)
  block(2.01,5.82,0,2.81,.01,joint)
  block(8.68,half,0,2.81,.01,joint)
  for(const sign of [-1,1])m.box(sign*2.075,2.25,2.59,.15,6.9,2.55,patina)
  // A transverse arch leads towards the second turn.
  m.push(4.33,0,5.98,Math.PI/2)
  vault(m,2.12,2.58,2.79,5.94,.41,.22)
  m.pop()
}

function marketSide(m:MeshBuilder){
  passage(m)
  const span=2.67,inner=1.65,exit=8.5,spring=3.76,roof=6.82-exitLevel
  m.push(exit,exitLevel,rear,Math.PI)
  m.material=14
  m.box((-7.3-span)/2,(roof-1.3)/2,.51,7.3-span,roof+1.3,1.02,buff)
  m.box((3.82+span)/2,(roof-1.3)/2,.51,3.82-span,roof+1.3,1.02,buff)
  courses(m,-7.3,-span,-.12,7.78)
  courses(m,span,3.82,-.12,7.78)
  courses(m,-7.3,3.82,7.78,roof)
  vault(m,span,spring,3.37,7.78,1.02,.44)
  m.push(0,0,1.02)
  vault(m,inner,spring,2.39,7.78,7.88,.31)
  m.pop()
  for(const s of [-1,1]){
    m.box(s*(span+inner)/2,3.32,.75,span-inner,7.09,.54,patina)
    m.box(s*(span+.14),1.9,-.09,.28,3.8,.22,cream)
    m.box(s*(span+.14),spring,-.18,.45,.2,.37,pale)
  }
  m.box(-1.74,roof+.25,.44,11.12,.5,1.15,cream)
  m.material=0
  m.box(-1.74,roof-.07,-.23,11.25,.21,.47,pale)
  for(let i=-21;i<=11;i++)m.box(i*.33,roof-.3,-.23,.18,.27,.23,buff)
  for(const s of [-1,1])medallion(m,s*3.22,6.42,.31,false)
  medallion(m,0,8.6,.4,false)
  m.push(0,-.26,0)
  clothStall(m,-5.42,0x3c756b)
  m.push(0,0,4.46)
  clothStall(m,7.05,0xb0533f)
  m.pop().pop()
  m.pop()

  // Lower terrace in front of the high wall on the city side.
  m.push(0,0,2.79,Math.PI)
  for(const s of [-1,1]){
    for(const w of [4.34,6.7]){
      m.push(s*w,0,-.04)
      vault(m,.41,11.36,.68,12.21,.14,.17)
      m.box(0,10.62,-.007,.82,1.5,.04,0x5b5145)
      m.box(0,11.39,-.007,.69,.88,.04,0x5b5145)
      m.pop()
    }
  }
  m.push(0,0,-.08)
  vault(m,2.41,11.41,2.53,14.64,.18,.3)
  m.box(0,10.19,.066,4.8,2.57,.04,0x665b4b)
  m.box(0,11.84,.063,3.7,1.07,.04,0x665b4b)
  m.pop().pop()
  handrail(m,[-5.4,6.82,12.23],[4.38,6.82,12.23],8)
  handrail(m,[4.72,6.82,12.4],[4.72,6.82,16.53],4)
  handrail(m,[4.8,7.32,16.8],[15.61,7.32,16.8],10)
  // The lane bends back towards the mapped paving at the foot of
  // the inner arch. Its slight fall prevents a ledge at the coat stalls.
  const edge=(u:number,v:number,h:number):V3=>[u,h,v]
  const stations=[
    [-2,4.68,12.54,exitLevel],[-2,4.68,17,exitLevel],
    [-2,15.81,17,exitLevel],[-2,15.81,19.2,exitLevel-.03],
    [-2,8.4,21.1,exitLevel-.23],[1,7.9,25,exitLevel-.69],
    [1,6.7,28,exitLevel-1.04]
  ]
  m.material=7
  for(let i=1;i<stations.length;i++){
    const [x,w,z,h]=stations[i-1],[a,b,d,y]=stations[i]
    if(z===d)continue
    const p=edge(x,z,h),q=edge(a,d,y),r=edge(b,d,y),s=edge(w,z,h)
    m.quad(p,q,r,s,0xc0af99)
    for(const [left,right]of [[p,q],[q,r],[r,s]]){
      m.quad(left,right,[right[0],right[1]-.9,right[2]],[left[0],left[1]-.9,left[2]],joint)
    }
  }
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
  band(radius,radius+3.1,level,1.6,0xb5a790)
  m.material = 0
  for (const [x,z] of [[-1.58,-bridge-3.87],[2.21,-bridge-5.86]]) {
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
    [(r*2.2)*Math.cos(i*Math.PI/6),h,r*Math.sin(i*Math.PI/6)]
  for (let i=0; i<12; i++) {
    const j = i+1
    const a = p(i,.03,0), b = p(j,.03,0), c = p(j,.067,.036), d = p(i,.067,.036)
    m.quad(a,b,c,d,0xb67036)
    const g = p(i,.105,0), h = p(j,.105,0), color = i%2 ? 0xffcb73 : 0xebb359
    m.quad(d,c,h,g,color)
    const e = p(i,.071,-.035), f = p(j,.071,-.035)
    m.quad(g,h,f,e,0xb4723f)
    m.quad(e,f,b,a,0x995635)
  }
  m.pop()
}

function breadCart(m: MeshBuilder) {
  m.material = 0
  const green = 0x347360, red = 0xab4c3e
  m.push(-5.33,deck,-bridge-2.67,-.47)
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
  m.push(5.68,deck,-bridge-2.55,.45)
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

function excavation(m:MeshBuilder){
  const floor=romanFloor
  m.material=14
  // Retaining faces meet a second oriented cut in the modern surface.
  const wall=(x:number,z:number,w:number,d:number,y:number,color:number)=>{
    m.box(x,(floor+y-.2)/2,z,w,y-floor+.2,d,color)
  }
  wall(3.54,-7.21,.31,14.83,deck,joint)
  wall(10.98,-7.21,.38,14.83,deck,buff)
  wall(7.24,-14.69,7.88,.42,deck,buff)
  wall(7.26,3.05,7.75,.47,.02,patina)
  wall(10.36,-2.43,.82,5.62,.04,patina)
  m.material=7
  m.box(7.24,floor-.17,-5.67,7.9,.30,17.88,0x998a75)
  m.material=0
  for(let i=0;i<9;i++)for(let j=0;j<6;j++){
    const u=3.71+1.18*j,v=-12.08+i*1.46
    m.quad([u,floor,v],[u,floor,v+1.439],[u+1.154,floor,v+1.439],[u+1.154,floor,v],limestone[(i*5+j*7)%8])
  }
  // Stair to the east of the bridge. The flight length and risers
  // illustrate the access. Its individual treads are not surveyed.
  const rise=(deck-floor)/20
  for(let i=0;i<20;i++){
    const y=deck-rise*(i+1)
    m.box(9.85,y-.044,-14.32+i*.36,1.72,.088,.358,iron)
    m.box(9.85,y-.017,-14.155+i*.36,1.73,.036,.04,patina)
  }
  for(const u of [9,10.7]){
    handrail(m,[u,deck-.03,-14.55],[u,floor+.04,-7.28],8)
    m.beam([u,deck-.24,-14.55],[u,floor-.12,-7.28],.11,bronze,.2)
  }
  m.box(6.28,deck+.037,-14.7,5.34,.095,.47,pale)
  m.box(10.95,deck+.052,-7.28,.42,.127,14.97,pale)
  handrail(m,[3.53,deck+.08,-14.68],[8.84,deck+.08,-14.68],5)
  handrail(m,[10.94,deck+.08,-14.69],[10.94,deck+.08,-3.15],8)
}

function greenery(m: MeshBuilder) {
  excavation(m)
  m.material=0
  m.box(-7.2,-.31,-2.5,7.24,.69,5,0x887f6c)
  m.box(-7.65,-.16,-12.55,7.42,.45,15.5,0x818066)
  m.box(7.36,-.13,-17.8,7.44,.39,5.3,0x8a8169)
  for(const s of [-1,1]){
    m.box(s*7.56,.18,-20.33,7.41,.56,.28,buff)
    m.box(s*7.56,.48,-20.33,7.56,.11,.39,cream)
    for(let i=0;i<5;i++){
      const z=-18.44+.6*Math.sin(i*2.3)
      if(s<0||i===0||i>=4)m.sphere(s*(5.07+i*1.16),.48,z,1.05,.52+.16*(i%2),1.06,i%2?0x667846:0x566b46,7)
    }
  }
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

// The two later buildings both use dressed stone and arched lights. Here
// the viewer is on +Z. Sills, reveals and glazing have separate depths.
const hausAngle = 22*Math.PI/180, museumAngle = -13.5*Math.PI/180
const chalk = 0xd8cebc, honey = 0xc4a577, marble = 0xe0d4bd, pane = 0x394547
const quarter = Math.PI/2

function panel(m: MeshBuilder, x: number, y: number, z: number, w: number, h: number, color: number) {
  const l=x-w/2, r=x+w/2, b=y-h/2, t=y+h/2
  m.quad([l,b,z],[r,b,z],[r,t,z],[l,t,z],color)
}

function light(m: MeshBuilder, x: number, sill: number, r: number, jamb: number,
    trim: number, glass = pane, bars = 1, arch = .17) {
  const old=m.material, lip=.13
  m.material=0
  m.push(x,sill,0)
  panel(m,0,jamb/2,.026,r*2,jamb,glass)
  const edge=(i: number, width: number, z: number): V3 =>
    [-Math.cos(i*Math.PI/8)*width,jamb+Math.sin(i*Math.PI/8)*width,z]
  for (let i=0; i<8; i++) {
    const a=edge(i,r,.026), b=edge(i+1,r,.026)
    const c=edge(i,r,lip), d=edge(i+1,r,lip)
    m.tri([0,jamb,.026],b,a,glass)
    m.quad(a,b,d,c,shade)
    m.quad(c,d,edge(i+1,r+arch,.045),edge(i,r+arch,.045),i%3===1 ? buff : trim)
  }
  for (const side of [-1,1]) {
    const u=side*r
    const near=side===1 ? lip : .026, far=side===1 ? .026 : lip
    m.quad([u,0,near],[u,jamb,near],[u,jamb,far],[u,0,far],shade)
    const l=side===1 ? u : u-arch, t=l+arch
    const a=side===1 ? lip : .045, b=side===1 ? .045 : lip
    m.quad([l,0,a],[t,0,b],[t,jamb,b],[l,jamb,a],trim)
  }
  if (bars>0) {
    for (let j=1; j<=bars; j++) {
      const u=r*(2*j/(bars+1)-1)
      const h=jamb+Math.sqrt(r*r-u*u)
      panel(m,u,h/2,.056,.047,h,bars===1 ? chalk : patina)
    }
    for (let j=1; j<=bars; j++) panel(m,0,j*jamb/bars,.06,r*2,.056,bars===1 ? chalk : patina)
  }
  m.box(0,-.055,.075,2*(r+arch)+.04,.11,.185,trim)
  m.pop()
  m.material=old
}

// Three smaller arches sit over a single tall opening on each of eight
// faces. A setback and two narrow shadows separate the tiers at a distance.
function museumTower(m: MeshBuilder) {
  m.push(18.7,0,4.7)
  const octagon=(lo: number,hi: number,r: number,c: number,top=r) =>
    m.cylinder(0,(lo+hi)/2,0,top/Math.cos(Math.PI/8),r/Math.cos(Math.PI/8),hi-lo,8,c,Math.PI/8)
  m.material=14
  octagon(8.5,13.55,7.48,chalk)
  octagon(13.55,14.15,7.53,cream,6.73)
  octagon(14.15,20.83,6.71,marble)
  octagon(20.83,21.03,6.84,pale,6.59)
  octagon(21.03,24.29,6.34,buff)
  m.material=0
  octagon(24.29,24.48,6.48,honey)
  octagon(24.48,25.72,6.25,joint)
  octagon(25.72,25.91,6.39,buff)
  octagon(25.91,26.18,6.16,0xb5a891,5.82)
  for (let i=0; i<8; i++) {
    m.push(0,0,0,i*Math.PI/4)
    m.push(0,0,7.48)
    light(m,0,11.36,.33,1.07,buff,pane,2)
    m.pop()
    m.push(0,0,6.71)
    light(m,0,15.36,1.04,2.41,honey,0x464846,4,.38)
    m.pop()
    m.push(0,0,6.34)
    for (const j of [-1,0,1]) {
      light(m,j*1.57,21.19,.56,1.78,cream,j ? 0x998265 : pane,j ? 0 : 3,.18)
      m.box(j*1.57,21.16,.054,1.48,.12,.22,pale)
    }
    for (const j of [-1.5,-.5,.5,1.5]) {
      m.box(j*1.57,22.15,.095,.19,1.94,.24,cream)
      m.box(j*1.57,22.99,.11,.33,.15,.31,pale)
    }
    m.pop()
    m.push(0,0,6.25)
    for (let j=-2; j<=2; j++) {
      m.box(j,25.47,.065,.32,.32,.18,cream,0,0,Math.PI/4)
      const x=j+.17
      m.quad([x-.14,24.88,.02],[x,24.74,.02],[x+.14,24.88,.02],[x,25.02,.02],shade)
    }
    m.pop().pop()
  }
  m.pop()
}

// Long axis of the court is local x. The side walks are higher than
// the planted banks, so the ends of the water disappear at street level.
function cloister(m: MeshBuilder) {
  const span=30.9, bay=span/6, w=1.61
  m.material=14
  for (let j=0; j<=6; j++) {
    const x=(j-3)*bay, edge=j===0 || j===6
    const width=(bay-2*w)*(edge ? .5 : 1)
    const center=edge ? x-Math.sign(x)*width/2 : x
    m.box(center,3.71,-.48,width,5.94,.96,cream)
    if (edge) continue
    m.material=0
    m.box(x,4.16,-.46,width+.12,.125,1.1,buff)
    m.box(x,5.82,.036,.81,.87,.1,pale)
    panel(m,x,5.82,.095,.67,.72,patina)
    for (let i=-1; i<=1; i++) {
      m.box(x+i*.18,5.82,.109,.128,.47-.13*Math.abs(i),.058,cream)
    }
    m.material=14
  }
  for (let j=0; j<6; j++) {
    const x=(j-2.5)*bay
    m.push(x,0,0,Math.PI)
    vault(m,w,4.17,1.86,6.68,.96,.21)
    m.pop()
    m.push(x,0,-3.61)
    light(m,0,2.08,.49,1.62,buff,iron,3)
    m.pop()
    if (j%2===1) {
      m.material=0
      m.cylinder(x,1.37,-1.02,.52,.27,.47,12,0xb69e7a)
      m.cylinder(x,1.62,-1.02,.56,.56,.1,12,pale)
      m.sphere(x,1.74,-1.02,.53,.25,.49,0x808750,6)
    }
  }
  m.material=14
  m.box(0,6.78,-1.8,span,.25,3.64,pale)
  m.box(0,7,-.14,span,.23,.33,buff)
}

// A roofed recess at each end. The deeper blue one is the fountain niche.
function courtEnd(m: MeshBuilder, fountain: boolean) {
  const w=fountain ? 1.94 : 1.57, h=fountain ? 7.89 : 7.03
  m.material=14
  for (const s of [-1,1]) {
    m.box(s*(10+w)/2,3.3,-1.54,10-w,7.4,3.08,cream)
    for (const x of fountain ? [7.8] : [4.23,7.27]) light(m,s*x,2.7,.32,1.06,buff,pane,2)
    if (fountain) m.box(s*(w+1.24)/2+s*w/2,(h+.9)/2,-1.44,1.24,h-.9,3.17,pale)
  }
  m.push(0,0,0,Math.PI)
  vault(m,w,4.25,w*1.2,h,2.06,.39)
  m.pop()
  m.box(0,(h+1)/2,-2.54,2*w,h-1,1.0,fountain ? 0x264354 : 0x655c4f)
  m.box(0,7.12,-1.48,20,.24,3.12,buff)
  m.material=0
  for (let i=0; i<3; i++) m.box(0,1.12+i*.155,-1.04+i*-.22,2*w,.31,2.12-.44*i,cream)
  if (!fountain) {
    m.push(0,0,-2.04)
    light(m,0,1.59,1.04,2.16,patina,0x2c302e,5)
    m.pop()
    return
  }
  m.cylinder(0,8.01,-2.64,2.69,3.1,.37,12,buff)
  m.sphere(0,8.18,-2.64,2.55,.94,2.55,chalk,12)
  m.push(0,0,-3.05)
  for (const x of [-7.24,7.24]) {
    panel(m,x,8.52,.04,1.23,1.74,honey)
    panel(m,x,8.52,.06,1.03,1.52,pane)
    for (let i=-1;i<=1;i++) panel(m,x+i*.26,8.52,.076,.047,1.53,buff)
    for (let i=-2;i<=2;i++) panel(m,x,8.52+i*.26,.078,1.04,.047,buff)
  }
  m.pop()
  for (let i=-5; i<=5; i++) {
    for (let j=0; j<12-Math.abs(i); j++) {
      const x=i*.317,y=2.16+j*.31
      m.quad([x-.146,y,-2.014],[x,y-.145,-2.014],[x+.146,y,-2.014],[x,y+.145,-2.014],
        (i+j)%2 ? 0x3e7583 : 0x708f96)
    }
  }
  m.cylinder(0,1.93,-1.21,.64,.31,.41,12,pale)
  m.cylinder(0,2.13,-1.21,.48,.48,.03,12,0x466963)
}

function museumCourt(m: MeshBuilder) {
  m.push(-7.65,0,4.7)
  m.material=7
  m.box(0,-.18,0,31.02,.68,27.26,buff)
  for (const s of [-1,1]) {
    m.material=7
    m.box(s*12.78,.54,0,5.37,1.2,27.24,cream)
    m.box(0,.54,9.56*s,20.2,1.2,8.12,pale)
    m.box(0,.31,2.89*s,20.2,.26,1.94,cream)
    m.box(0,.19,4.69*s,20.2,.125,1.59,0x806e50)
    m.material=0
    for (let i=0; i<4; i++) m.box(s*(9.07+.295*i),.45+.16*i,0,.31,.42,2.49,cream)
    m.box(0,1.12,s*5.55,20.26,.16,.29,marble)
    for (let i=0; i<13; i++) {
      if (i===2 || i===10) continue
      const x=1.54*(i-6), z=s*(4.67+.19*Math.sin(i*2.4+s))
      m.sphere(x,.38,z,.73,.29+.08*Math.sin(i*3+s),.49,
        [0x777f46,0x778665,0x63734a][i%3],5)
      for (let j=0; j<10; j++) {
        const a=i+2.4*j, h=.61+.27*Math.sin(j+i)
        const bs: V3=[x+.34*Math.cos(a),.27,z+.26*Math.sin(a)]
        const tip: V3=[bs[0]+.31*Math.cos(a),h,bs[2]+.24*Math.sin(a)]
        const rib: V3=[bs[0]-.074*Math.sin(a),.49,bs[2]+.074*Math.cos(a)]
        m.tri(bs,rib,tip,j%2 ? 0x74824f : 0x5f713e).tri(bs,tip,rib,0x869164)
      }
      if (i%4===1) {
        for (const dx of [-.27,0,.27]) m.sphere(x+dx,.63+.17*dx,z,.145,.15,.129,0xa84a48,4)
      }
    }
    for (const x of [-6.16,6.16]) {
      m.box(x,.68,s*4.47,1.48,.16,.54,marble)
      for (const dx of [-.53,.53]) m.box(x+dx,.417,s*4.45,.25,.38,.43,buff)
    }
    m.push(0,0,-s*10,s===1 ? 0 : Math.PI)
    cloister(m)
    m.pop()
    m.push(-s*15.45,0,0,s*quarter)
    courtEnd(m,s===1)
    m.pop()
  }
  m.material=15
  m.quad([-10,.26,-1.94],[-10,.26,1.94],[10,.26,1.94],[10,.26,-1.94],0x657555)
  m.material=0
  for (const x of [-5.3,0,5.3]) {
    m.cylinder(x,.27,0,.35,.28,.3,10,buff)
    m.sphere(x,.56,0,.36,.38,.4,0x627744,6)
  }
  m.pop()
}

// A wing can narrow toward the back. List its corners starting at the
// left of the outward face and going right, then back and around the roof.
function gallery(m: MeshBuilder, corners: Point[], h: number, bays=0, grand=false) {
  m.material=14
  const at=(i: number,y: number): V3 => [corners[i][0],y,corners[i][1]]
  for (let i=0; i<4; i++) {
    const j=(i+1)%4
    m.quad(at(i,-.62),at(j,-.62),at(j,h),at(i,h),i===2 ? buff : cream)
  }
  m.quad(at(0,h),at(1,h),at(2,h),at(3,h),0xc2b7a2)
  const [[a,b],[c,d]]=corners, width=Math.hypot(c-a,d-b)
  m.push((a+c)/2,0,(b+d)/2,Math.atan2(b-d,c-a))
  m.material=0
  m.box(0,h-.09,0,width,.22,.33,pale)
  m.box(0,.53,.025,width,.83,.14,buff)
  if (grand) m.box(0,h-.55,.056,width,.09,.22,joint)
  for (let i=0; i<bays; i++) {
    const x=((i+.5)/bays-.5)*width
    if (grand) light(m,x,h-5.98,.99,2.57,honey,0x505650,4,.33)
    else light(m,x,h-3.18,.35,1.35,buff,iron,1)
  }
  m.pop()
}

// Four partly enclosed spaces, including the bent outer wings with
// triangular courts and the rounded perimeter on the southeast.
function museumWings(m: MeshBuilder) {
  gallery(m,[[-31.6,34.3],[-1.5,34.3],[-1.5,18.3],[-31.6,18.3]],10.64,8)
  gallery(m,[[-1.5,34.3],[10,34.3],[10,18.3],[-1.5,18.3]],10.47)
  gallery(m,[[9.8,-21.3],[-31,-21.3],[-31,-8.9],[9.8,-8.9]],10.75,10)
  gallery(m,[[-33.7,-7.1],[-33.7,20.4],[-26.15,20.4],[-26.15,-7.1]],11.28,5)
  gallery(m,[[-40,-1.8],[-40,15.8],[-33.7,15.8],[-33.7,-1.8]],8.24,4)
  gallery(m,[[-38.5,-16.8],[-38.5,-7],[-30.6,-7],[-30.6,-16.8]],8.93,2)
  gallery(m,[[-41.1,20.3],[-41.1,30.6],[-31.5,30.6],[-31.5,20.3]],8.43,2)
  // Raised gallery roofs are visible behind the courtyard.
  for (const z of [-14.98,24.7]) {
    m.material=14
    m.box(-11.3,11.02,z,34,1.86,8.25,pale)
    m.material=0
    m.cylinder(-11.3,9.52,z,3.9,3.9,34.04,16,chalk,0,0,quarter)
    for (let i=-4; i<=4; i++) {
      m.box(-11.3+i*3.67,11.33,z-Math.sign(z)*4.145,1.82,.62,.064,0x706f62)
    }
  }
  gallery(m,[[-30.4,-43.2],[-30.4,-21.3],[-22.95,-21.3],[-22.95,-43.2]],7.86,5)
  gallery(m,[[-17.9,-43.2],[-30.4,-43.2],[-30.4,-41.5],[-17.9,-41.5]],6.14,2)
  gallery(m,[[-9.73,-50],[-17.9,-50],[-17.9,-41.5],[-9.73,-41.5]],8.24,2)
  gallery(m,[[10.7,-53.8],[-9.73,-53.8],[-9.73,-41.5],[10.7,-41.5]],7.95,4)
  gallery(m,[[-1,-41.5],[-1,-21.3],[10.7,-21.3],[10.7,-41.5]],9.29,4)
  gallery(m,[[10.7,-38.1],[19.1,-38.1],[13.7,-55],[10.7,-53.8]],8.81)
  gallery(m,[[40.3,-28],[13.7,-55],[19.1,-38.1],[27,-31.7]],8.73,7)
  gallery(m,[[20.8,-9.2],[40.3,-28],[27,-31.7],[14.6,-20.5]],10.53,4,true)
  gallery(m,[[39.4,43],[20.6,23.2],[12.6,31.3],[25.4,45.2]],8.89,6)
  gallery(m,[[-1.5,34.3],[-1.5,48.4],[9.86,52],[9.86,34.3]],8.57,3)
  gallery(m,[[4.5,59.6],[10,59.6],[10,52],[-.62,48.4]],8.63,1)
  const curve=(i: number,r: number): Point => [10+r*Math.sin(i*Math.PI/20),31+r*Math.cos(i*Math.PI/20)]
  for (let i=0; i<5; i++) {
    gallery(m,[curve(i,28.6),curve(i+1,28.6),curve(i+1,21),curve(i,21)],8.63,1)
  }
  gallery(m,[curve(5,28.6),[39.4,43],[25.4,45.2],curve(5,21)],8.63,2)
  for (const [x,z] of [[0,54.95],[7.3,-51.8]]) {
    m.material=14
    m.cylinder(x,4.23,z,4.45,4.45,9.71,16,chalk)
    m.cylinder(x,9.19,z,4.64,4.64,.24,16,pale)
    m.sphere(x,9.31,z,4.31,.8,4.31,cream,12)
    for (let i=0; i<8; i++) {
      m.push(x,0,z,(i+.25)*Math.PI/4).push(0,0,4.37)
      light(m,0,5.33,.33,1.69,cream)
      m.pop().pop()
    }
  }
}

function museumEntrance(m: MeshBuilder) {
  m.material=14
  m.box(15.94,5.3,5.47,10.24,11.8,35.6,chalk)
  m.box(13.25,4.3,-16.22,5.3,9.8,10.62,buff)
  m.box(12.15,4.44,27.27,4.9,10,8.16,buff)
  m.push(33.3,0,4.7,quarter)
  for (const side of [-1,1]) {
    m.box(side*6.51,4.18,-6.13,8.7,9.56,12.26,pale)
    for (const x of [5.65,9.06]) light(m,x*side,3.45,.48,1.89,honey,pane,3)
    m.box(side*3.28,4.74,.08,2.24,9.65,.54,cream)
    m.box(side*2.38,2.58,.4,.42,4.54,.19,honey)
    m.box(side*3.9,4.42,.33,.43,8.47,.27,pale)
    m.box(side*7.7,8.86,.02,6.33,.23,.42,cream)
  }
  m.push(0,0,.36,Math.PI)
  vault(m,2.16,4.85,2.56,9.56,1.89,.46)
  m.pop()
  m.box(0,4.48,-6.88,4.32,9.02,10.71,buff)
  m.push(0,0,-1.525)
  light(m,0,.89,1.68,3.13,joint,0x433a30,6,.23)
  m.material=0
  for (const s of [-1,1]) {
    panel(m,s*.838,2.47,.08,1.64,3.11,0x463930)
    for (const x of [.48,1.18]) {
      for (const y of [1.74,3.16]) panel(m,s*x,y,.093,.58,1.24,0x664938)
    }
    m.box(s*.14,2.4,.141,.051,.47,.12,0xb09050)
  }
  m.pop()
  m.material=0
  m.box(0,9.53,.12,9.14,.24,.86,marble)
  m.box(0,8.5,.454,4.1,1.01,.21,0xb9a07f)
  for (let i=-2; i<=2; i++) m.box(i*.767,8.5,.59,.49,.56,.14,pale,0,0,Math.PI/4)
  m.material=7
  m.box(0,.37,-.39,6.68,1.04,2.59,cream)
  // The first visible tread sits above the city's 8 cm paving lift.
  for (let i=0; i<5; i++) m.box(0,.34-i*.075,1.06+i*.32,6.72+i*.24,.8-.15*i,.34,pale)
  m.pop()
}

function rockefeller(m: MeshBuilder) {
  const saved=m.material
  m.push(0,0,0,museumAngle)
  museumWings(m)
  museumCourt(m)
  museumEntrance(m)
  museumTower(m)
  m.pop()
  m.material=saved
}

// Paulus-Haus has a darker masonry base, tall paired lights and a
// paler upper tier. The west wing stops one storey short for the terrace.
const rust = 0xab9279, mortar = 0x93816f, limestoneWhite = 0xd3c9ba

// Shallow rock-faced blocks at eye level. Change the bond at each belt
// course, with a narrower stone at alternate corners. Stay behind glass.
function rusticFace(m: MeshBuilder, left: number, right: number, base: number, height: number,
    rows: number, colors: number[]) {
  let seed=Math.round((left+29)*4411+base*93)
  const random=()=>((seed=Math.imul(seed,1103515245)+12345>>>0)/4294967296)
  const step=height/rows, old=m.material
  m.material=0
  for (let i=0;i<rows;i++) {
    const y=base+i*step
    let x=left
    while (x<right) {
      const w=step*((x===left && i%2===0 ? .75 : 1.49)+random()*1.26)
      const end=x+w+.27>right ? right : x+w
      const z=.013+random()*.007, color=colors[Math.floor(random()*colors.length)]
      panel(m,(x+end)/2,y+step*.5,z,end-x-.026,step-.021,color)
      panel(m,(x+end)/2,y+step-.047,z+.001,end-x-.048,.021,colors[0])
      x=end
    }
  }
  m.material=old
}

function houseBlock(m: MeshBuilder, a: number, b: number, back: number, front: number,
    floors: 1|2|3, darker=false) {
  const x=(a+b)/2, z=(back+front)/2, w=b-a, d=front-back
  const band=(lo: number,hi: number,c: number,bump=0) =>
    m.box(x,(lo+hi)/2,z,w+2*bump,hi-lo,d+2*bump,c)
  m.material=14
  band(-.64,2.59,mortar)
  band(2.59,7.89,rust)
  if (floors>=2) band(7.89,12.47,darker ? 0xb19d85 : limestoneWhite)
  if (floors===3) band(12.47,17.43,limestoneWhite)
  m.material=0
  band(2.49,2.71,buff,.14)
  band(7.79,7.98,0x958574,.15)
  if (floors>=2) band(12.38,12.58,joint,.15)
  if (floors===3) band(17.3,17.54,chalk,.13)
}

// A parapet of raised blocks with rows of small rectangular cut-outs.
// The roof is visible through the intervening gaps from the pavement.
function parapet(m: MeshBuilder, width: number, bays: number) {
  const step=width/bays
  m.material=14
  m.box(0,17.87,-.29,width,.74,.58,limestoneWhite)
  m.material=0
  for (let j=0; j<bays; j++) {
    const x=(j+.5)*step-width/2
    m.box(x,18.62,-.29,step*.55,.83,.58,chalk)
    m.box(x,19.07,-.29,step*.55+.1,.13,.72,marble)
    m.box(x,18.83,-.285,step,.052,.052,bronze)
    for (const i of [-1,0,1]) panel(m,x+i*.49,17.111,.04,.139,.291,mortar)
  }
  for (const s of [-1,1]) {
    m.box(s*(width/2-.28),18.77,-.29,.56,1.12,.59,chalk)
    m.box(s*(width/2-.28),19.38,-.29,.67,.14,.68,pale)
  }
}

// Open stone rail. Each top rail is supported by the last post of
// the adjoining stretch where two edges meet.
function balustrade(m: MeshBuilder, width: number, gaps: number, height=1.04) {
  m.material=0
  m.box(0,.09,0,width,.18,.29,cream)
  m.box(0,height-.076,0,width,.152,.37,marble)
  for (let j=0; j<=gaps; j++) m.box(width*(j/gaps-.5),height/2,0,.164,height-.13,.26,chalk)
}

function pairedLight(m: MeshBuilder, x: number) {
  light(m,x,3.84,1.31,1.95,honey,0x867664,0,.265)
  m.push(x,0,.038)
  for (const s of [-1,1]) light(m,s*.57,3.91,.414,1.64,cream,0x3e494c,1,.126)
  panel(m,0,6.37,.037,.2,.44,mortar)
  m.pop()
}

// The upper western pavilion is open on all four sides. The roof is
// carried on four corner piers, leaving uninterrupted views under it.
function pavilion(m: MeshBuilder) {
  const radius=2.48, arch=1.42, depth=radius-arch
  m.push(-22.25,12.57,9.94)
  m.material=14
  for (const x of [-1,1]) for (const z of [-1,1]) {
    m.box(x*(radius-depth/2),2.396,z*(radius-depth/2),depth,4.848,depth,chalk)
    for (let j=0;j<7;j++) {
      m.box(x*(radius-depth/2),.38+j*.63,z*(radius-depth/2),depth+.09,.29,depth+.09,cream)
    }
  }
  for (let i=0;i<4;i++) {
    m.push(0,0,0,i*quarter).push(0,0,radius,Math.PI)
    vault(m,arch,3.03,arch,4.82,depth,.29)
    m.push(0,0,.145)
    balustrade(m,2*arch,5,1.27)
    m.box(0,.61,0,2*arch,.13,.32,cream)
    m.pop().pop().pop()
  }
  m.material=14
  m.box(0,4.89,0,5.06,.18,5.06,chalk)
  m.cylinder(0,5.14,0,2.53,2.68,.34,8,cream,Math.PI/8)
  m.sphere(0,5.24,0,2.33,.99,2.33,limestoneWhite,16)
  m.pop()
}

function westTerrace(m: MeshBuilder) {
  // Leave the last bay open to the recessed balcony behind it.
  houseBlock(m,-24.74,-14.71,8.3,12.48,2)
  houseBlock(m,-14.71,-10.47,8.3,12.48,1)
  m.push(-12.59,7.98,12.48,Math.PI)
  vault(m,1.44,2.51,1.44,4.41,.72,.25)
  m.material=14
  for (const side of [-1,1]) m.box(side*1.78,2.205,.36,.68,4.41,.72,chalk)
  m.box(0,4.5,2.09,4.24,.19,4.18,chalk)
  m.push(0,0,.14)
  balustrade(m,2.88,5)
  m.pop().pop()
  m.push(-12.59,0,8.3)
  light(m,0,8.11,.72,2.29,marble,pane,2)
  m.pop()
  m.push(0,0,12.48)
  rusticFace(m,-24.74,-10.47,.02,2.46,4,[0xa2927a,0x9a8875,0x92806a,0x98826e])
  rusticFace(m,-24.74,-10.47,2.72,5.05,12,[0xbba588,0xb39b7d,0xa78e74,0xb49a80,0xae9378])
  pairedLight(m,-19.34)
  for (const x of [-22.96,-16.17,-12.58]) light(m,x,3.87,.51,1.85,honey)
  for (const x of [-22.96,-19.34,-16.17]) light(m,x,8.66,.52,1.82,chalk,0x443d37,1,.24)
  m.pop()
  m.push(-24.74,0,10.36,-quarter)
  for (const y of [3.83,8.67]) light(m,0,y,.62,1.94,chalk)
  m.pop()
  m.push(-15.17,12.56,12.31)
  balustrade(m,9.31,13)
  m.pop()
  m.push(-10.59,12.56,10.37,quarter)
  balustrade(m,3.94,6)
  m.pop()
  pavilion(m)
}

function guestTower(m: MeshBuilder) {
  const r=9.04, halfSide=r*Math.tan(Math.PI/8)
  m.push(15.63,0,5.75)
  const band=(lo: number,hi: number,color: number,bump=0) => {
    const radius=(r+bump)/Math.cos(Math.PI/8)
    m.cylinder(0,(lo+hi)/2,0,radius,radius,hi-lo,8,color,Math.PI/8)
  }
  m.material=14
  band(-.63,2.56,buff)
  band(2.56,7.92,0xcfbeaa)
  band(7.92,12.56,0xcdbda8)
  band(12.56,17.27,limestoneWhite)
  m.material=0
  for (const y of [2.57,7.89,12.49,17.24]) band(y-.08,y+.1,joint,.16)
  band(17.34,17.56,chalk,.25)
  for (let i=0;i<8;i++) {
    m.push(0,0,0,i*Math.PI/4).push(0,0,r)
    if (i===0 || i===1 || i===7) {
      rusticFace(m,-halfSide,halfSide,.02,2.46,4,[0xc5b498,0xbca98e,0xbfa988,0xc2ad91])
      rusticFace(m,-halfSide,halfSide,2.69,5.1,12,[0xd1bfa8,0xc9b9a4,0xcfbda4,0xcab499])
      rusticFace(m,-halfSide,halfSide,8.03,4.35,11,[0xd5c8b4,0xd1c3ad,0xc0b39f,0xcebeaa])
      light(m,0,3.87,.49,1.86,cream)
      light(m,0,8.66,.47,1.79,chalk)
      if (i===7) {
        for (const x of [-.82,.82]) light(m,x,13.24,.49,1.93,chalk)
      } else {
        light(m,0,13.24,.52,1.87,chalk)
      }
    }
    m.material=14
    m.box(0,17.85,-.25,2*halfSide+.03,.61,.52,limestoneWhite)
    m.material=0
    for (const j of [-1,0,1]) {
      m.box(j*halfSide*.76,18.61,-.264,1.47,1.06,.57,chalk)
      m.box(j*halfSide*.76,19.19,-.264,1.63,.14,.69,marble)
      panel(m,j*halfSide*.76,18.56,.041,.57,.31,buff)
    }
    m.box(0,18.6,-.28,2*halfSide,.095,.09,iron)
    m.pop().pop()
  }
  m.pop()
}

function paulusHaus(m: MeshBuilder) {
  const old=m.material
  m.push(0,0,0,hausAngle)
  houseBlock(m,-24.21,26.36,-10.27,8.3,3,true)
  houseBlock(m,-24.17,-14.64,-14.1,-10.27,3)
  houseBlock(m,-28.1,-24.21,-3.09,1.14,2)
  // Main bays face the Old City. A projecting loggia draws the last
  // bay out from the dark central block to meet the octagonal tower.
  m.push(0,0,8.3)
  rusticFace(m,-10.47,6.61,.02,2.46,4,[0xa8967e,0x94816d,0x9c8973,0x8f7d6c])
  rusticFace(m,-10.47,6.61,2.72,5.05,12,[0xba9d80,0xa6896c,0xb09a81,0xa99179,0xb19b85])
  rusticFace(m,-10.47,6.61,8.03,4.32,11,[0xbba88d,0xad957e,0xb39a80,0xbdab93,0xaa9179])
  for (let j=0; j<5; j++) {
    const x=-8.93+3.4*j
    light(m,x,3.84,.505,1.95,honey,0x343a3a,2)
    light(m,x,8.64,.49,1.94,cream,0x403f36,1)
    if (j<4) light(m,x,13.35,.52,1.9,chalk,0x444a47,2)
    panel(m,x,1.47,.021,.91,.58,shade)
  }
  for (const x of [-22.73,-19.34,-15.95,-12.54]) light(m,x,13.35,.51,1.9,chalk,pane,1)
  m.push(-8.82,0,0)
  parapet(m,30.78,8)
  m.pop().pop()
  m.push(4.67,12.55,10.83,Math.PI)
  m.material=14
  for (const s of [-1,1]) m.box(s*1.79,2.46,1.265,.59,4.92,2.53,chalk)
  m.box(0,-.021,1.265,4.31,.34,2.69,buff)
  vault(m,1.5,2.67,1.5,4.95,.68,.36)
  m.box(0,5.31,1.29,4.25,.85,2.68,chalk)
  m.push(0,.12,.14)
  balustrade(m,2.94,6)
  m.pop().pop()
  m.push(4.67,0,8.3)
  light(m,0,12.68,.81,2.36,chalk,pane,2)
  m.pop()
  westTerrace(m)
  guestTower(m)
  // Short returns and the stepped rear wing.
  for (const [x,z,width,yaw,n] of [
    [-24.21,-2.92,22.36,-quarter,6],[-28.1,-.97,4.21,-quarter,1],
    [26.36,-.98,18.54,quarter,5],[-19.4,-14.1,9.53,Math.PI,3],[5.86,-10.27,41,Math.PI,12]
  ]) {
    m.push(x,0,z,yaw)
    for (let i=0; i<n; i++) {
      const u=width*((i+.5)/n-.5)
      for (const y of [3.94,8.66,13.27]) {
        if ((x===-28.1 && y>12) || (x===-24.21 && u>-.1 && u<4.1 && y<12)) continue
        light(m,u,y,.46,1.85,y<8 ? honey : chalk)
      }
    }
    if (x!==-28.1) parapet(m,width,Math.max(2,Math.round(n*.83)))
    m.pop()
  }
  m.pop()
  m.material=old
}

const damascus: District = {
  id: 'damascus',
  issue: 'ATLAS-0007',
  name: 'Damascus Gate and the northern approaches',
  summary: 'Broad steps descend to the Ottoman gateway at Bab al-Amud. Beyond the walls, eight-sided towers rise above the guesthouse at Paulus-Haus and the reflecting pool of the Rockefeller Archaeological Museum.',
  observations: [
    'A round arch sits low beside the bridge at Damascus Gate.',
    'A shallow dome crowns the terrace at Paulus-Haus.',
    'Two rows of arches frame the museum pool.'
  ],
  landmarks: [{
    id: 'damascus-gate',
    name: 'Damascus Gate · Bab al-Amud',
    lon: 35.230408,
    lat: 31.781619,
    clear: 23,
    range: 54,
    yaw: angle-Math.PI+.085,
    note: 'Look east of the bridge for the round Roman arch below the pointed Ottoman gateway. In this December 2026 view the Roman arch rises 4.85 m from the lower paving. The difference in level, railings and stalls are estimates.',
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
  },{
    id: 'paulus-haus',
    name: 'Paulus-Haus',
    lon: 35.230345,
    lat: 31.782706,
    clear: 16,
    range: 67,
    yaw: hausAngle-.25,
    note: 'The guesthouse dates its construction to 1904–08. A low dome tops the open terrace on the west. On the east, the eight-sided tower projects toward the Old City. Heights are approximate.',
    build: paulusHaus
  },{
    id: 'rockefeller-museum',
    name: 'Rockefeller Archaeological Museum',
    lon: 35.235859,
    lat: 31.784374,
    clear: 32,
    range: 119,
    yaw: museumAngle+quarter-.27,
    note: 'The Palestine Archaeological Museum opened here in 1938. Three small arches sit above a tall window on each face of the octagonal tower. Its height and the pool’s appearance are estimates.',
    build: rockefeller
  }]
}

export default damascus
