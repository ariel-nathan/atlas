import type {MeshBuilder, V3} from '../../mesh.ts'
import type {District, Point} from '../types.ts'

// Footprint controls © OpenStreetMap contributors, ODbL 1.0.
// https://www.openstreetmap.org/copyright · docs/research/jerusalem-kidron.md
const front = -Math.PI / 2 + .147
const bay = 6.18, landing = 2.16
const limestone = [0xd4bba3,0xc9ad92,0xd2b49b,0xd8bfa6,0xcdb59f]
const cream = 0xe2cfb4, sand = 0xd1b597, shade = 0xac8f75, bronze = 0x49483e
const violet = 0x514b5d, sill = 0xbda68e
const sides = [-1,1]
const {PI, cos, sin} = Math

function panel(m:MeshBuilder,x:number,y:number,z:number,w:number,h:number,color:number) {
  const a = x-w/2, b = x+w/2, lo = y-h/2, hi = y+h/2
  m.quad([a,lo,z],[b,lo,z],[b,hi,z],[a,hi,z],color)
}

// Thin circular inlays. The same tool produces tracery and bronze door rings.
function ring(m:MeshBuilder,x:number,y:number,z:number,r:number,t:number,color:number,n=10) {
  const p = (v:number,i:number):V3 => [x+v*cos(i*2*PI/n),y+v*sin(i*2*PI/n),z]
  for (let i=0;i<n;i++) {
    if (r===t) m.tri([x,y,z],p(r,i),p(r,i+1),color)
    else m.quad(p(r,i),p(r,i+1),p(r-t,i+1),p(r-t,i),color)
  }
}

// The outer wall of the basilica. Course heights and joint offsets vary
// across the facade, with a few blocks slightly pinker than their neighbours.
function facing(m:MeshBuilder,w:number,h:number,seed:number) {
  let y = 0
  while (y<h-.02) {
    const dy = Math.min(h-y,.37+.045*(seed%4))
    let x = -w/2
    while (x<w/2-.02) {
      seed = (seed*16807)%2147483647
      let width = Math.min(w/2-x,.88+.11*(seed%9))
      if (w/2-x-width<.4) width=w/2-x
      panel(m,x+width/2,y+dy/2,.018,width-.014,dy-.015,limestone[seed%5])
      x += width
    }
    y += dy
  }
}

function windowScreen(m:MeshBuilder,x:number,location:'side'|'portico'|'door') {
  const aboveDoor=location==='door', z=location==='side'?.015:0
  m.push(x,0,z)
  const r=1.64, spring=5.6, bottom=aboveDoor?5.1:1.6
  const arc = (i:number,v:number):V3 => [v*cos(i*PI/12),spring+v*sin(i*PI/12),.08]
  panel(m,0,(bottom+spring)/2,.06,2*r,spring-bottom,violet)
  for (let i=0;i<12;i++) {
    m.tri([0,spring,.08],arc(i,r),arc(i+1,r),violet)
    m.quad(arc(i,r+.21),arc(i+1,r+.21),arc(i+1,r),arc(i,r),limestone[i%5])
  }
  for (const s of sides) m.box(s*(r+.1),(bottom+spring)/2,.08,.2,spring-bottom,.15,sill)
  m.box(0,bottom,.15,3.78,.19,.32,sill)
  for (let c=-1;c<=1;c++) {
    const x = 1.07*c
    const top = c===0?7.14:6.64
    for (const side of sides) panel(m,x+.49*side,(bottom+top)/2,.12,.078,top-bottom,cream)
    for (let row=0;row<(aboveDoor?0:4);row++) {
      const y=2.16+row
      panel(m,x,y+.44,.13,1,.085,cream)
      ring(m,x,y,.14,.382,.067,sill,8)
      panel(m,x,y,.15,.075,.82,cream)
      panel(m,x,y,.16,.82,.075,cream)
      if (location==='portico') {
        for (const dx of sides) for (const dy of sides)
          ring(m,x+dx*.345,y+dy*.335,.17,.079,.04,cream,6)
      }
    }
    ring(m,x,6.043,.14,.358,.08,sill,8)
    panel(m,x,6.04,.15,.07,.784,cream)
    panel(m,x,6.04,.16,.78,.07,cream)
    if (c===0) ring(m,x,6.795,.14,.242,.081,sill,8)
  }
  m.pop()
}

function doorway(m:MeshBuilder) {
  m.push(0,0,13.15)
  for (const s of sides) {
    windowScreen(m,s*bay,'portico')
    m.box(s*1.51,2.19,.22,.42,4.38,.42,sand)
    m.box(s*1.44,2.12,.47,.11,4.24,.12,cream)
    m.box(s*.626,2,.095,1.24,4,.18,0x362f30)
    for (const y of [1,3]) {
      panel(m,s*.626,y,.202,1.06,1.75,bronze)
      ring(m,s*.626,y,.222,.44,.085,0x736047,12)
      ring(m,s*.626,y,.224,.145,.145,0x796345)
    }
    m.box(s*.24,1.16,.245,.063,.48,.18,0xa68349)
  }
  m.box(0,4.44,.32,3.7,.8,.54,sand)
  m.box(0,4.94,.37,4,.2,.72,cream)
  m.box(0,4.09,.37,3.64,.12,.64,sill)
  for (let i=-7;i<=7;i++) m.box(i*.247,4.79,.68,.115,.21,.17,sill)
  windowScreen(m,0,'door')
  m.pop()
}

// A shallow cap over a round curb. Only the last ring collapses to a point.
function cupola(m:MeshBuilder,x:number,z:number) {
  const roof = [0xb5b4ad,0xbebeb7,0xc7c5bc,0xcfcec5]
  const n=16, r=2.96
  const vertex=(i:number,j:number):V3 => {
    const a=i*2*PI/n, v=r*cos(j*PI/8)
    return [x+v*sin(a),9.96+1.21*sin(j*PI/8),z+v*cos(a)]
  }
  for (let i=0;i<n;i++) {
    for (let j=0;j<3;j++)
      m.quad(vertex(i,j),vertex(i+1,j),vertex(i+1,j+1),vertex(i,j+1),roof[j])
    m.tri(vertex(i,3),vertex(i+1,3),[x,11.17,z],roof[3])
  }
  m.cylinder(x,9.85,z,r+.06,r+.13,.25,n,0xa19d92)
}

function nave(m:MeshBuilder) {
  m.box(0,4.79,-1.95,20.3,9.58,30.2,0xb89e86)
  m.box(0,9.57,-1.95,20.68,.36,30.58,0xc1b9a6)
  m.box(0,9.22,-1.95,20.5,.27,30.4,cream)
  m.push(0,0,13.15)
  facing(m,20.3,9.06,53)
  m.pop()
  doorway(m)
  for (const s of sides) {
    m.push(s*10.15,0,-1.95,s*PI/2)
    facing(m,30.2,9.06,46+s)
    for (const offset of [-10.08,-3.36,3.36,10.08]) windowScreen(m,offset,'side')
    m.box(0,.42,.1,30.2,.84,.21,sill)
    m.box(0,.95,.11,30.23,.22,.28,sand)
    for (const x of [-14.63,-6.72,0,6.72,14.63]) {
      m.box(x,5,.11,.69,8,.21,sand)
      m.box(x,8.85,.13,.94,.36,.36,cream)
    }
    m.pop()
  }
  for (const x of [-6.47,0,6.47]) {
    for (const z of [-12.03,-5.31,1.41,8.13]) cupola(m,x,z)
  }
  // The central apse alone breaks the long eastern end wall.
  m.push(0,0,-17.05,PI)
  facing(m,20.3,9.06,71)
  m.cylinder(0,4,-2.02,4.1,4.1,8,24,sand)
  m.cylinder(0,8.06,-2.02,4.3,4.3,.24,24,cream)
  m.cylinder(0,8.28,-2.02,3.9,4.24,.23,24,0xbdb5a9)
  for (const s of sides) windowScreen(m,s*6.5,'side')
  m.pop()
}

// Cut clear through the portico. From the steps one can see the soffit,
// daylight at either end and the screens several metres behind the arcade.
function arch(m:MeshBuilder,x:number) {
  const n=16, r=2.18, spring=6.17, back=15.84, face=16.86
  const a=(i:number,rad:number,z:number):V3 =>
    [x+rad*cos(i*PI/n),spring+rad*sin(i*PI/n),z]
  const top=(i:number,z:number):V3 => [x+r*cos(i*PI/n),9.28,z]
  for (let i=0;i<n;i++) {
    m.quad(a(i,r,face),a(i+1,r,face),a(i+1,r,back),a(i,r,back),shade)
    m.quad(a(i,r,face),top(i,face),top(i+1,face),a(i+1,r,face),sand)
    m.quad(a(i+1,r,back),top(i+1,back),top(i,back),a(i,r,back),sill)
    for (const [lo,hi,z,color] of [
      [r,r+.12,16.94,cream], [r+.12,r+.18,16.95,shade],
      [r+.18,r+.39,17,limestone[(i+3)%5]], [r+.39,r+.47,17.04,cream]
    ]) m.quad(a(i,hi,z),a(i+1,hi,z),a(i+1,lo,z),a(i,lo,z),color)
    m.quad(a(i,r,16.94),a(i+1,r,16.94),a(i+1,r,face),a(i,r,face),sill)
    m.quad(a(i,r+.47,face),a(i+1,r+.47,face),a(i+1,r+.47,17.04),a(i,r+.47,17.04),sill)
  }
}

function column(m:MeshBuilder,x:number,z:number) {
  m.box(x,.105,z,.84,.21,.84,sand)
  m.cylinder(x,.285,z,.35,.425,.15,10,cream)
  m.cylinder(x,2.5,z,.257,.306,4.29,10,0xe0c7a8)
  m.cylinder(x,4.68,z,.295,.31,.095,10,sill)
  m.cylinder(x,4.97,z,.402,.285,.52,10,sand)
  // Two rows of splayed leaves break up the flared capitals.
  for (let i=0;i<8;i++) {
    m.push(x,4.73,z,i*PI/4)
    m.tri([0,0,.31],[.145,.28,.39],[0,.39,.45],cream)
    m.tri([0,0,.31],[0,.39,.45],[-.145,.28,.39],sill)
    m.tri([.14,.18,.34],[.24,.46,.42],[.06,.44,.46],cream)
    m.pop()
  }
  m.box(x,5.32,z,.84,.19,.84,cream)
}

function evangelist(m:MeshBuilder,x:number,turn:number) {
  m.push(x,6.31,17.27,turn)
  m.box(0,.105,0,.88,.21,.66,sill)
  m.cylinder(0,.81,0,.215,.313,1.21,8,cream)
  m.cylinder(0,1.5,0,.325,.219,.54,8,0xdac7ac)
  for (const s of sides) {
    m.beam([s*.26,1.64,0],[s*.31,1.22,.18],.174,sand)
    m.beam([s*.31,1.22,.18],[s*.19,1.38,.34],.146,cream)
    m.tri([0,.22,.32],[s*.23,.22,.24],[s*.1,1.16,.21],sand)
    m.box(s*.162,1.45,.38,.312,.395,.105,sand,s*.18)
  }
  m.sphere(0,1.914,.02,.171,.209,.176,cream,7)
  m.cylinder(0,1.793,.09,.132,.063,.205,8,sand)
  m.pop()
}

function portico(m:MeshBuilder) {
  m.box(0,8.96,14.52,20.3,1.19,2.75,sill)
  for (const x of [-bay,0,bay]) arch(m,x)
  for (const x of [-1.5*bay,-.5*bay,.5*bay,1.5*bay]) {
    const outer = Math.abs(x)>bay
    m.box(x,2.9,16.28,1.06,5.8,.96,sand)
    m.box(x,.21,16.26,1.27,.42,1.34,sill)
    m.box(x,5.59,16.37,2.01,.51,1.87,sand)
    m.box(x,5.94,16.44,2.26,.18,2.06,sill)
    m.box(x,6.13,16.44,2.4,.21,2.13,cream)
    for (let j=-3;j<=3;j++) m.box(x+.317*j,5.92,17.49,.16,.22,.185,cream)
    column(m,x,17.06)
    for (const s of sides) {
      if (outer && x*s>0) continue
      column(m,x+s*.94,16.34)
    }
    m.box(x,7.73,16.35,1.824,3.1,1.02,0xa88f79)
    for (let j=0;j<5;j++) {
      const w=j===0?1.41:1.58
      m.box(x,6.51+j*.514,16.908,w,.39,.1,limestone[j])
      panel(m,x,6.73+j*.514,16.97,w,.06,shade)
    }
    for (const s of sides) {
      for (let j=0;j<12;j++) {
        const u=x+s*.79, y=6.45+j*.213
        m.quad([u-.043,y,16.99],[u,y-.075,16.99],[u+.043,y,16.99],[u,y+.075,16.99],bronze)
      }
    }
    evangelist(m,x,Math.sign(x)*(outer?-.16:.08))
  }
  for (const s of sides) {
    // The ends have a short return above an open passage to the garden.
    m.box(s*9.77,7.31,14.54,.73,2.39,2.83,sand)
    m.box(s*9.78,3,13.47,.74,6,.61,sill)
    column(m,s*9.28,13.63)
    m.box(s*9.42,5.82,13.65,1.44,.87,1,sand)
  }
  m.box(0,9.03,16.45,20.48,.18,1.32,cream)
  m.box(0,9.26,16.48,20.3,.31,1.08,sand)
  m.box(0,9.46,16.48,20.49,.11,1.25,sill)
  // Use a carved frieze to suggest the inscription band in the distance.
  for (let i=-41;i<=41;i++) {
    const x=i*.207
    panel(m,x,9.276,17.032,.14,.068,shade)
    panel(m,x-.045,9.315,17.04,.045,.144,sill)
    m.tri([x-.073,8.864,17.015],[x+.073,8.864,17.015],[x,8.972,17.015],bronze)
  }
}

// Original relief for the 1930 mosaic. The two groups turn inward under
// sloping wings. At town scale the gold ground and central red remain visible.
function mosaic(m:MeshBuilder) {
  const gold=0xd8af57, ochre=0xb98045, ivory=0xe8d4ab, plum=0x693839
  const navy=0x404457, lilac=0x797486, copper=0xbe6547
  let z=16.98
  const slab=(c:number,a:Point,b:Point,d:Point,e?:Point)=>{
    const p = ([x,y]:Point):V3 => [x,y,z]
    const ccw=(b[0]-a[0])*(d[1]-a[1])>(d[0]-a[0])*(b[1]-a[1])
    if (!e) m.tri(p(a),p(ccw?b:d),p(ccw?d:b),c)
    else m.quad(p(a),p(ccw?b:e),p(d),p(ccw?e:b),c)
    z+=.001
  }
  const head=(x:number,y:number,r:number)=>{
    ring(m,x,y,z,r,r,0x5f4232)
    ring(m,x-Math.sign(x)*r*.26,y-r*.13,z+.002,r*.75,r*.75,0xc89069)
    z+=.004
  }
  panel(m,0,10.66,z,20.3,2.36,gold)
  slab(0xbc854b,[-10.15,11.84],[10.15,11.84],[0,15.3])
  for (let i=0;i<152;i++) {
    panel(m,(i*193%837)/43-9.72,9.64+(i*197%359)/171,z,.076,.062,i%3?0xf0c565:0xc58d43)
  }
  z+=.002
  for (const s of sides) {
    slab(0xcc9854,[0,12.36],[s*4.8,11.68],[s*4.36,13.69],[s*.81,14.93])
    slab(0xd9af73,[0,12.3],[s*3.3,11.78],[s*4.2,12.99],[s*1,13.6])
    slab(navy,[s*5.4,12.76],[s*10.09,11.39],[s*10.09,11.85],[s*5.4,13.45])
    for (let i=0;i<4;i++) panel(m,s*(9.1+i*.262),10.57,z,.095,1.96,ochre)
    slab(lilac,[s*5.39,11.27],[s*7.65,11.09],[s*8.86,10.4],[s*6.3,10.57])
    slab(0xb7a1a0,[s*5.68,11.19],[s*7.56,11.04],[s*8.37,10.59],[s*6.41,10.81])
    slab(0x655643,[s*3.47,9.63],[s*6.48,9.63],[s*5.37,12.48],[s*3.61,12.73])
    for (let j=0;j<3;j++) {
      const x=s*(3.35+1.27*j), h=12.64-.53*j
      const c=j===0?(s<0?ivory:navy):j===1?(s<0?navy:0x706659):0xa19480
      slab(c,[x-.75,9.65],[x+.72,9.65],[x+.47,h-.24],[x-.5,h-.16])
      slab(0x94816a,[x-.33,9.69],[x+.21,9.69],[x-.29,h-.26])
      head(x-.23*s,h,.264)
    }
    // The nearer kneeling figures slope down to a dark baseline.
    slab(s<0?copper:navy,[s*2.38,9.63],[s*8.49,9.63],[s*5.53,11.14],[s*4.4,11.02])
    slab(s<0?plum:lilac,[s*3.21,9.63],[s*7.42,9.63],[s*4.74,10.18])
    slab(s<0?plum:ivory,[s*2.71,9.64],[s*4.48,9.64],[s*4,10.49],[s*3.42,10.32])
    head(s*3.93,10.58,.313)
    head(s*2.81,10.2,.228)
    slab(lilac,[s*2.16,9.64],[s*3.13,9.64],[s*3.06,10.06],[s*2.55,10.08])
    slab(ivory,[s*.37,12.22],[s*3.16,13.06],[s*2.45,12.13],[s*.33,11.53])
    slab(0xcfaa7b,[s*.46,12.11],[s*3.06,12.86],[s*1.84,12.21])
  }
  ring(m,0,13.47,z,1.33,1.33,ochre,18)
  ring(m,0,13.47,z+.003,1.15,1.15,0x846245,18)
  z+=.006
  slab(0xd8bc91,[-.95,12.81],[.95,12.81],[.5,13.86],[-.45,13.86])
  head(0,14.04,.295)
  panel(m,0,13.333,z,.683,.448,ochre)
  panel(m,0,13.333,z+.001,.56,.352,gold)
  ring(m,0,13.333,z+.002,.131,.034,plum,8)
  z+=.004
  ring(m,0,12.17,z,.58,.58,ivory,16)
  z+=.002
  head(0,12.12,.294)
  slab(plum,[-1.65,9.72],[1.84,9.72],[.51,11.88],[-.42,11.88])
  slab(0xad4c40,[-.98,9.78],[.1,9.78],[.5,11.69],[-.42,11.69])
  slab(0x893434,[-.77,10.9],[.48,10.6],[.5,11.63],[-.42,11.73])
  for (const s of sides) {
    for (let j=0;j<4;j++) {
      const x=s*(1.42+j*.337)
      slab(0xedd2a0,[x,12.42+.128*j],[x+s*.215,12.57+.094*j],[x+s*.564,12.32+.085*j])
    }
    slab(0x963f3d,[s*.28,11.7],[s*.57,11.61],[s*1.52,10.75],[s*.88,10.91])
    slab(0xcf9067,[s*1.07,10.85],[s*1.56,10.79],[s*1.61,10.63],[s*1.21,10.71])
    slab(copper,[s*.78,9.85],[s*1.22,9.85],[s*.6,10.72])
  }
  panel(m,0,9.59,z,17.77,.138,0x725341)
}

function stag(m:MeshBuilder,s:number) {
  m.push(s*.96,15.607,17.019)
  m.sphere(0,.015,0,.314,.135,.123,bronze,7)
  m.beam([-s*.19,.02,0],[-s*.275,.32,0],.121,bronze)
  m.sphere(-s*.302,.32,0,.144,.091,.079,bronze,6)
  for (const t of sides) {
    m.beam([s*.211,.02,t*.064],[s*(.24+.07*t),-.554,t*.089],.045,bronze)
    m.beam([-s*.191,0,t*.061],[-s*(.225-.08*t),-.419,t*.095],.046,bronze)
    m.beam([-s*.236,.374,t*.051],[s*.102,.582,t*.12],.034,bronze)
    m.beam([-s*.049,.476,t*.09],[-s*.038,.634,t*.105],.03,bronze)
  }
  m.pop()
}

function pediment(m:MeshBuilder) {
  m.box(0,10.63,15.03,20.3,2.36,3.85,sand)
  const left:V3=[-10.15,11.8,13.105], right:V3=[10.15,11.8,13.105]
  m.tri(right,left,[0,15.3,13.105],sand)
  m.tri([-10.15,11.8,16.955],[10.15,11.8,16.955],[0,15.3,16.955],0xbd935b)
  mosaic(m)
  for (const s of sides) {
    const slope = -s*Math.atan(.344)
    m.box(s*5.34,13.54,15.02,11.35,.212,4.82,cream,0,0,slope)
    m.box(s*5.32,13.695,15.02,11.32,.103,4.77,0xada99d,0,0,slope)
    stag(m,s)
  }
  m.sphere(0,15.791,17.03,.198,.198,.198,bronze,8)
  m.box(0,16.467,17.03,.101,1.23,.101,bronze)
  m.box(0,16.71,17.03,.711,.112,.108,bronze)
}

function palm(m:MeshBuilder,x:number) {
  m.push(x,0,17.45)
  m.cylinder(0,.23,0,.207,.156,.46,9,0xddc9ab)
  m.cylinder(0,.455,0,.244,.228,.084,9,sill)
  for (let j=0;j<16;j++) {
    const h=j%2?.47:.29, z=j%2?.261:.41
    m.push(0,.434,0,j*PI/8)
    const a:V3=[0,0,0], b:V3=[-.082,h*.7,z*.47], c:V3=[0,h,z], d:V3=[.082,h*.71,z*.49]
    m.tri(a,b,c,0x51633c).tri(a,c,d,0x51633c)
    m.tri(a,d,c,0x697535).tri(a,c,b,0x697535)
    m.pop()
  }
  m.pop()
}

function church(m:MeshBuilder) {
  m.push(0,0,0,front)
  m.box(0,(landing-1.35)/2,0,20.58,landing+.85,34.5,shade)
  m.box(0,landing-.16,.29,20.73,.32,35.1,sand)
  m.cylinder(0,(landing-1.12)/2,-15.03,4.19,4.19,landing+1.08,24,shade)
  for (let i=0;i<12;i++) {
    const rise=(12-i)*.18
    m.box(0,(rise-1.1)/2,18+i*.322,20.18,rise+1.1,.322,limestone[i%5])
  }
  for (const s of sides) {
    m.push(10.24*s,0,0)
    // Filled cheek under the sloping coping of the stair.
    for (const t of sides) {
      const du=.19*t
      const a:V3=[du,-1.1,17.78], b:V3=[du,2.73,17.78]
      const c:V3=[du,.56,21.76], d:V3=[du,-1.1,21.76]
      if (t>0) m.quad(a,b,c,d,sand)
      else m.quad(a,d,c,b,sand)
    }
    m.box(0,1.673,19.77,.49,.213,4.644,cream,0,.499)
    m.box(0,-.224,21.76,.475,1.752,.406,sand)
    m.box(0,.834,17.71,.463,3.868,.42,sand)
    m.pop()
  }
  m.push(0,landing,0)
  // Flagstones beneath the portico and courses at the foot of the long walls.
  for (let row=0;row<7;row++) for (let i=0;i<18;i++) {
    const x=(i-8.5)*1.129, z=13.508+row*.662
    m.quad([x-.555,.014,z+.32],[x+.555,.014,z+.32],[x+.555,.014,z-.32],
      [x-.555,.014,z-.32],limestone[(i*3+row+Math.floor(i/5))%5])
  }
  for (const s of sides) {
    m.push(s*10.29,-landing,0,s*PI/2)
    facing(m,34.5,landing-.348,7+s)
    m.pop()
  }
  nave(m)
  portico(m)
  pediment(m)
  for (const s of sides) for (const x of [2.08,4.83,8.52]) palm(m,s*x)
  m.pop().pop()
}

const bark = [0x63503c,0x795e44,0x504334,0x655542,0x8a7252,0x584938,0x726048]
const leaves = [0x58643d,0x657249,0x788254,0x828d63,0x939d75]
const flowers = [0xc5635d,0xdc927e,0xd2aa65,0xb6878c]

function sequence(seed:number) {
  seed=seed*48271%2147483647
  return () => (seed=seed*16807%2147483647)/2147483647
}

// Lofting offset, fluted sections gives the broken trunks ridges on the
// outside and deep open slots around the lost heartwood.
type Section = [x:number,y:number,z:number,r:number]
function bole(m:MeshBuilder,sections:Section[],phase:number,n:number) {
  function section([x,y,z,r]:Section,k:number) {
    const loop:V3[]=[]
    for (let i=0;i<n;i++) {
      const a=2*PI*i/n+phase+.138*k
      const width=r*(.94+.17*sin(2.27*i+phase)+.075*sin(3*i+k))
      loop.push([x+width*sin(a),y,z+width*cos(a)])
    }
    return loop
  }
  let base=section(sections[0],0)
  for (let j=1;j<sections.length;j++) {
    const tip=section(sections[j],j)
    for (let i=0;i<n;i++) {
      const p=(i+1)%n, color=bark[(i+Math.floor(phase*3))%bark.length]
      m.tri(base[i],base[p],tip[p],color)
      m.tri(base[i],tip[p],tip[i],color)
    }
    base=tip
  }
}

// Silver tips over a darker lower canopy, with staggered rings so adjacent
// clumps do not read as rows of identical ellipsoids.
function sprays(m:MeshBuilder,x:number,y:number,z:number,r:number,random:()=>number) {
  const phase=random()*PI*2
  const hi:V3=[x-.25*r,y+.89*r,z], lo:V3=[x+.25*r,y-.71*r,z]
  const lower:V3[]=[], upper:V3[]=[]
  for (let i=0;i<6;i++) {
    const a=phase+i*PI/3, span=r*(.87+.29*random())
    lower.push([x+span*sin(a),y-(.08+.24*random())*r,z+.92*span*cos(a)])
    upper.push([x+.75*span*sin(a+.36),y+(.31+.32*random())*r,z+.71*span*cos(a+.36)])
  }
  const tint=random()<.33?1:0
  for (let i=0;i<6;i++) {
    const p=(i+1)%6
    m.tri(lo,lower[p],lower[i],leaves[tint])
    m.tri(lower[i],lower[p],upper[i],leaves[tint+1])
    m.tri(upper[i],lower[p],upper[p],leaves[tint+1+i%2])
    m.tri(upper[i],upper[p],hi,leaves[tint+2+i%2])
  }
}

function olive(m:MeshBuilder,x:number,z:number,scale:number,seed:number) {
  const random=sequence(seed)
  m.push(x,.126,z,random()*PI*2)
  // Irregular, darker earth beneath each crown. A few low plants soften
  // the boundary between bare soil and the banks of flowers along the paths.
  const understory=sequence(seed+42)
  for (let j=0;j<13;j++) {
    const a=2*PI*j/13,b=2*PI*(j+1)/13
    const soil=(angle:number):V3 => {
      const r=scale*(2.8+.23*sin(3*angle)+.14*cos(5*angle))
      return [r*sin(angle),.019,r*cos(angle)]
    }
    m.tri([0,.019,0],soil(a),soil(b),0x8f6e51)
    if (j%2) {
      const r=scale*(2.45+understory()*.81), u=r*sin(a), v=r*cos(a)
      m.sphere(u,.118,v,.27+understory()*.33,.174,.372,0x767a47,5)
      for (let k=0;k<4;k++) {
        const t=u+understory()*.37-.18
        m.tri([t-.057,.22,v],[t,.297,v+.083],[t+.041,.266,v-.054],flowers[k])
      }
    }
  }
  const limbs=seed%2+4
  for (let i=0;i<limbs;i++) {
    const s=scale*(.82+random()*.27), reach=1.72+.69*random()
    const h=3.55+random()*1.28, bend=(random()-.5)*1.28
    m.push(0,0,0,2*PI*i/limbs+random()*.23)
    const section=(x:number,y:number,z:number,r:number):Section=>[s*x,s*y,s*z,s*r]
    const fork=section(bend,1.96,1.08,.368)
    bole(m,[
      section(0,-.13,.94,.76), section(.08,.42,.84,.605),
      section(-.18,.93,.665,.54), section(.14,1.43,.815,.58),
      fork, section(bend+.275,2.55,1.51,.316),
      section(bend-.034,3.02,reach,.19), section(bend,h,reach+.174,.091)
    ],i,9)
    bole(m,[fork,section(bend-.35,2.61,.85,.189),section(-.32,h+.23,.65,.101)],i+.5,6)
    // Short buttresses spread out from each lobe at soil level.
    bole(m,[
      section(-.18,-.064,1.544,.42),section(.11,.34,1.24,.258),section(-.089,.924,.88,.17)
    ],i+.75,5)
    sprays(m,(bend-.12)*s,h*s,reach*s,1.46*s,random)
    sprays(m,-.36*s,(h+.466)*s,.62*s,1.43*s,random)
    sprays(m,(bend+.61)*s,(h-.36)*s,(reach+.476)*s,.876*s,random)
    sprays(m,(bend-.72)*s,(h+.05)*s,(reach+.225)*s,.928*s,random)
    m.pop()
  }
  m.pop()
}

function sapling(m:MeshBuilder,x:number,z:number,seed:number) {
  const random=sequence(seed)
  m.push(x,.1,z,random()*PI)
  m.cylinder(0,.74,0,.117,.223,1.48,7,bark[3])
  for (let i=0;i<4;i++) {
    m.push(0,0,0,i*PI/2)
    const h=2.35+random()*.7
    m.beam([0,1.15,0],[0,h,.91],.143,bark[2])
    sprays(m,0,h,.88,1.19,random)
    sprays(m,.5,h+.5,.55,.79,random)
    m.pop()
  }
  m.pop()
}

function rail(m:MeshBuilder,w:number) {
  const metal=0x454439, spans=Math.ceil(w/2)
  m.box(0,.19,0,w,.228,.218,sill)
  for (const y of [.525,1.004]) m.box(0,y,0,w,.041,.041,metal)
  for (let j=0;j<spans;j++) m.box(w*(j/spans-.5),.696,0,.062,.844,.062,metal)
}

function walk(m:MeshBuilder) {
  // Northern and southern edges have different angles. Preserve the taper.
  const path:Point[]=[[-16.7,-21.2],[-16.25,19.85],[16.97,16.44],[16.06,-15.08]]
  const plot:Point[]=[[-14.55,-18.9],[-14.03,17.6],[14.77,14.28],[13.9,-12.9]]
  const at=([x,z]:Point,y:number):V3=>[x,y,z]
  const along=([x,z]:Point,[u,v]:Point,build:(w:number)=>void)=>{
    m.push((x+u)/2,0,(z+v)/2,-Math.atan2(v-z,u-x))
    build(Math.hypot(u-x,v-z))
    m.pop()
  }
  for (let i=0;i<4;i++) {
    const j=(i+1)%4, a=path[i], b=path[j], c=plot[j], d=plot[i]
    m.quad(at(a,-.95),at(b,-.95),at(b,.095),at(a,.095),shade)
    m.quad(at(a,.095),at(b,.095),at(c,.095),at(d,.095),0xcebea7)
    m.quad(at(d,.095),at(c,.095),at(c,.137),at(d,.137),shade)
    along(d,c,w=>rail(m,w))
    if (i===0 || i===3) along(a,b,w=>{
      m.box(0,.705,0,w,2.76,.5,0xaa9279)
      m.box(0,2.155,0,w+.13,.161,.608,cream)
      m.push(0,0,-.25,PI)
      facing(m,w,2.075,i+4)
      m.pop()
    })
  }
  m.quad(at(plot[0],.137),at(plot[1],.137),at(plot[2],.137),at(plot[3],.137),0xa78160)
}

function border(m:MeshBuilder,x:number,z:number,length:number,yaw:number,seed:number,junction?:number) {
  const random=sequence(seed)
  m.push(x,0,z,yaw)
  m.box(0,.143,0,length,.032,1.21,0xd0be9d)
  for (const s of sides) {
    m.box(0,.19,s*.63,length,.107,.115,0xb9a17f)
    for (let i=0;i<length-1;i++) {
      if (random()<.13) continue
      const u=i-length/2+.61+random()*.31, v=(1+random()*.15)*s
      if (junction!==undefined && Math.abs(u-junction)<1.08 && s<0) continue
      const h=.248+random()*.29
      m.sphere(u,.159+h*.5,v,.46+random()*.27,h,.398,random()<.47?0x667539:0x737e44,5)
      const color=flowers[Math.floor(random()*flowers.length)]
      for (let j=0;j<4;j++) {
        const a=u+(random()-.5)*.53,b=.137+h*(1.08+random()*.43),c=v+(random()-.5)*.355
        m.tri([a-.089,b+.05,c],[a,b,c+.071],[a+.085,b+.051,c],color)
        m.tri([a-.089,b+.05,c],[a+.085,b+.051,c],[a,b+.073,c-.064],color)
      }
    }
  }
  m.pop()
}

function grove(m:MeshBuilder) {
  walk(m)
  border(m,-4.65,-.04,31.52,PI/2,97)
  border(m,4.25,-4.7,18.51,PI/2,23)
  border(m,-9.68,5.16,8.85,0,58)
  border(m,5.085,5.16,18.26,0,33,4.25-5.085)
  for (const [x,z,size,seed] of [
    [-9.24,-11.65,1.04,42], [.43,-9.68,.94,13], [9.27,-7.61,1.09,76],
    [-9.64,-1.28,1.11,23], [9.47,.76,.97,94],
    [-9.93,11.78,.99,52], [-.63,10.26,1.08,71], [8.02,9.44,1.03,18]
  ]) olive(m,x,z,size,seed)
  sapling(m,-.42,.51,64)
  sapling(m,-11.42,-15.51,95)
  sapling(m,3.78,12.49,46)
  sapling(m,-12.28,-5.42,78)
  sapling(m,11.94,12.04,132)
}

export default {
  id:'kidron', issue:'ATLAS-0009', name:'Kidron Valley',
  summary:'On the lower slope of the Mount of Olives, a gold mosaic faces the valley. A path beside the Church of All Nations skirts the old olives of Gethsemane.',
  activities:[
    'Looking up at the mosaic above the three arches',
    'Walking around the olive garden',
    'Tending the garden borders after the olive harvest',
    'Pausing for quiet prayer at Gethsemane'
  ],
  landmarks:[
    {
      id:'church-of-all-nations',name:'Church of All Nations',
      lon:35.239763,lat:31.779305,clear:20,range:62,yaw:front-.402,
      note:'Antonio Barluzzi’s church opened in 1924. Twelve low domes rise behind a mosaic completed in 1930. The mosaic and stonework are stylized and heights are estimated.',
      build:church
    },
    {
      id:'gethsemane',name:'Garden of Gethsemane',
      lon:35.239672,lat:31.779592,clear:21,range:55,yaw:-2.28,
      note:'Three of the eight old olives were dated to the twelfth century. Hollow trunks complicate dating the other five. Tree positions and planting are illustrative.',
      build:grove
    }
  ]
} satisfies District
