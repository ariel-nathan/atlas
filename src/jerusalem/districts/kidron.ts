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

// The church above the grove has its own oblique axis. Positive z in this
// frame is the portico, with the belfry to the right on the way up.
const maryFront = -1.19
const ivory = 0xe6d9bd, pearl = 0xf2e6ca, buff = 0xcab795, recess = 0x968268
const pewter = 0x68767a, gilt = 0xe7a436, gold = 0xffce65, iron = 0x494744

// Four slopes between level rectangular outlines. Used for sheet roofs
// and for successive courses of a flaring stone cornice.
function bevel(m:MeshBuilder,y:number,top:number,r:number,end:number,color:number,d=r,back=end) {
  for (let i=0;i<4;i++) {
    m.push(0,0,0,i*PI/2)
    const [a,b,c,h] = i%2 ? [d,r,back,end] : [r,d,end,back]
    m.quad([-a,y,b],[a,y,b],[c,top,h],[-c,top,h],color)
    m.pop()
  }
}

function archBand(m:MeshBuilder,x:number,y:number,z:number,r:number,w:number,
                  color:number,fill?:number,depth=0,n=8) {
  const point = (a:number,i:number,d=0):V3 => [x+a*cos(i*PI/n),y+a*sin(i*PI/n),z-d]
  for (let i=0;i<n;i++) {
    if (fill!==undefined) m.tri([x,y,z-depth],point(r,i,depth),point(r,i+1,depth),fill)
    const a=point(r+w,i),b=point(r+w,i+1),c=point(r,i+1),d=point(r,i)
    m.quad(a,b,c,d,color)
    if (depth) {
      m.quad(a,point(r+w,i,depth),point(r+w,i+1,depth),b,buff)
      m.quad(d,c,point(r,i+1,depth),point(r,i,depth),recess)
      if(depth>.35) m.tri([x,y,z-depth],point(r+w,i+1,depth),point(r+w,i,depth),buff)
    }
  }
}

// The undercut, broad shoulder and drawn-out neck catch different light.
// Narrow flutes interrupt the highlights around each ring of gold panels.
function onion(m:MeshBuilder,r:number) {
  const profile = [[.69,0],[.88,.14],[.985,.35],[1,.58],[.91,.83],
    [.75,1.06],[.53,1.26],[.30,1.5],[.14,1.78],[.07,2.02]]
  const bright=[0xc88a32,0xe9ab3a,0xf6bd43,0xffce59,0xfbd15d,0xfcc155,0xeaaa3c,0xe9a236,0xf0b539]
  const dim=[0x9b5c22,0xc57927,0xd7902c,0xd9962d,0xe9a832,0xda8e22,0xc58126,0xc9832a,0xd18c28]
  const count=r>2?16:10
  const p=(j:number,i:number,flute=false):V3=>{
    const [a,y]=profile[j],angle=(i+(flute?.09:0))*2*PI/count
    const radius=(flute?.978:1)*r*a
    return [radius*sin(angle),y*r,radius*cos(angle)]
  }
  for (let j=0;j<profile.length-1;j++) for(let i=0;i<count;i++) {
    m.quad(p(j,i),p(j,i,true),p(j+1,i,true),p(j+1,i),dim[j])
    m.quad(p(j,i,true),p(j,i+1),p(j+1,i+1),p(j+1,i,true),bright[j])
  }
  const h=2.02*r, cross=.88+.72*r
  m.cylinder(0,.014,0,.7*r,.7*r,.1,12,gilt)
  m.sphere(0,h,0,.105*r,.13*r,.105*r,gold,6)
  m.push(0,h,0,-.15)
  m.box(0,cross*.5,0,.043*cross,cross,.04*cross,gold)
  for (const [rise,length,angle] of [[.23,.36,-.28],[.62,.63,0],[.844,.32,0]])
    m.box(0,rise*cross,0,length*cross,.041*cross,.042*cross,gold,0,0,angle)
  m.pop()
}

function drum(m:MeshBuilder,x:number,y:number,z:number,r:number,h:number) {
  const n=r>2?12:8, a=.713*r, depth=a*cos(PI/n)
  m.push(x,y,z)
  m.cylinder(0,h/2,0,a,a,h,n,ivory,PI/n)
  for (const [rise,w,ra,tint] of [[.08,.16,.83,buff],[.19,.08,.81,pearl],
      [h-.36,.12,.75,buff],[h-.185,.23,.82,pearl],[h-.04,.09,.86,gilt]])
    m.cylinder(0,rise,0,ra*r,ra*r,w,n,tint,PI/n)
  for(let i=0;i<n;i++) {
    m.push(0,0,0,i*2*PI/n)
    const w=.29*depth*Math.tan(PI/n),mid=(h-.35)/2,spring=h-.65-w
    panel(m,0,mid,.018+depth,w*2,spring*2-2*mid,iron)
    archBand(m,0,spring,depth+.02,w,.6*w,buff,iron,0,6)
    for (const s of sides) panel(m,s*w*1.3,mid,depth+.026,w*.58,spring*2-2*mid,buff)
    panel(m,0,mid,depth+.032,w*.22,spring*2-2*mid,0x93826e)
    m.pop()
  }
  m.push(0,h,0)
  onion(m,r)
  m.pop().pop()
}

function kokoshniki(m:MeshBuilder,y:number,r:number,count:number) {
  const a=r/count
  m.box(0,y+.045,0,r*2+.26,.20,r*2+.26,pearl)
  bevel(m,y+.12,y+1.1,r,r-1.1,pewter)
  for(let i=0;i<4;i++) {
    m.push(0,0,0,i*PI/2)
    for(let k=0;k<count;k++) {
      const x=(2*k+1-count)*a
      archBand(m,x,y+.12,r+.13,.84*a,.15*a,pearl,buff,.38)
      archBand(m,x,y+.12,r+.022,.59*a,.17*a,ivory,0xd8c6a7)
    }
    m.pop()
  }
}

function terrace(m:MeshBuilder) {
  m.box(0,1.1,-.98,17.2,3.96,16.24,buff)
  m.box(0,1.12,8.88,6.25,4,3.62,recess)
  m.box(0,3.1,8.75,6.53,.23,4.26,pearl)
  m.box(0,3.1,-.98,17.54,.22,16.49,ivory)
  for (let i=0;i<4;i++) {
    const wide=i%2===0
    m.push(0,0,-.98,i*PI/2).push(0,0,wide?8.12:8.60)
    facing(m,wide?17.18:16.22,2.9,143+i)
    m.pop().pop()
  }
  // Split stair and parapets. Runs descend to either end of the terrace.
  for (const s of sides) {
    for (let i=0;i<17;i++) {
      const x=s*(3.295+.343*i),h=(17-i)*.189
      m.box(x,h/2-.16,8.92,.344,h+.32,3.46,ivory)
      m.box(x,h/2+.21,10.51,.343,h+1.08,.37,buff)
      for(let row=0;row<10;row++) {
        const dy=(row+.5)*.378
        if(dy<h+.49) panel(m,x,dy,10.713,.323,.36,row%3===0?0xd3bf9f:0xdcc8a9)
      }
    }
    m.beam([s*3.05,4.14,10.51],[s*8.97,.88,10.51],.47,pearl,.203)
    for(const [x,y,w] of [[3.10,4.04,.56],[8.86,.9,.67]]) {
      m.box(s*x,y/2,10.5,w,y,w,ivory)
      m.box(s*x,y,10.5,w+.15,.18,w+.15,pearl)
    }
  }
  for(const x of [-1.86,0,1.86]) {
    m.push(x,0,10.7)
    panel(m,0,.85,.01,1.46,1.78,iron)
    archBand(m,0,1.74,.32,.73,.19,ivory,iron,.31)
    for(const s of sides) {
      m.box(.823*s,.84,.17,.19,1.8,.3,ivory)
      m.box(.827*s,1.72,.21,.29,.135,.40,pearl)
    }
    m.pop()
  }
  m.box(0,3.52,10.66,6.23,.71,.27,ivory)
  for(let i=-6;i<=6;i++) panel(m,i*.443,3.55,10.81,.32,.385,buff)
  m.box(0,3.95,10.66,6.4,.16,.4,pearl)
}

function roundWindow(m:MeshBuilder,x:number,y:number,z:number,r:number,h:number,door=false) {
  m.push(x,y,z)
  const fill=door?0x51382c:0x494f54
  panel(m,0,h/2,.043,2*r,h,fill)
  archBand(m,0,h,.185,r,.2,pearl,fill,.142)
  archBand(m,0,h,.193,r+.2,.083,buff)
  for (const s of sides) {
    m.box((r+.09)*s,h/2,.107,.177,h,.161,ivory)
    m.box((r+.09)*s,h,.119,.281,.131,.22,pearl)
    if (door) for (const level of [.52,1.6]) {
      panel(m,s*r/2,level,.067,.73*r,.91,0x78503b)
      panel(m,s*r/2,level,.073,.56*r,.78,0x50382d)
    }
  }
  m.box(0,-.034,.11,2*r+.55,.127,.29,buff)
  panel(m,0,h/2,.095,.052,h,door?gilt:buff)
  for (const f of [.5,1]) if (!door||f===1) panel(m,0,f*h,.112,2*r,.065,buff)
  for (let i=1;i<6;i++) {
    const dx=.017,rx=r*cos(i*PI/6),ry=r*sin(i*PI/6)
    m.quad([-dx,h,.114],[dx,h,.114],[rx+dx,h+ry,.114],[rx-dx,h+ry,.114],buff)
  }
  m.pop()
}

function iconPorch(m:MeshBuilder) {
  m.box(0,5.18,5.63,9.76,3.98,2.44,ivory)
  m.push(0,0,6.85)
  roundWindow(m,0,3.39,0,.868,2.33,true)
  for (const s of sides) {
    roundWindow(m,2.39*s,4.03,0,.537,1.77)
    m.box(3.8*s,5.13,.13,.39,3.9,.37,pearl)
    m.box(3.8*s,6.87,.21,.66,.23,.51,buff)
    m.box(3.8*s,3.57,.21,.65,.69,.53,buff)
  }
  m.box(0,7.04,.13,10,.21,.56,pearl)
  m.tri([-4.92,7.1,0],[4.92,7.1,0],[0,10.74,0],ivory)
  m.tri([-3.81,7.32,.027],[3.81,7.32,.027],[0,10.12,.027],0xd49b42)
  for(const s of sides) {
    const a=s>0?.44:-2.62,b=s>0?-2.62:.44
    m.quad([0,10.71,a],[s*5.09,7.01,a],[s*5.09,7.01,b],[0,10.71,b],pewter)
    for(let i=1;i<=3;i++) {
      const x=s*1.19*i,y=10.73-.865*i
      m.beam([x,y,-2.62],[x,y,.44],.041,0x899393)
    }
    m.beam([0,10.73,.454],[s*5.09,7.01,.454],.081,gold)
    m.beam([0,10.53,.21],[s*4.76,7.06,.21],.42,pearl,.192)
    for (let i=1;i<=8;i++) panel(m,s*i*.457,10.19-.333*i,.31,.112,.145,buff)
    for (let i=0;i<4;i++) {
      const x=s*(1.356+.485*i)
      ring(m,x,7.61,.068,.12,.12,0xb56832,6)
      ring(m,x,7.61,.076,.079,.079,gold,6)
    }
  }
  ring(m,0,8.36,.055,1.065,1.065,0x426878,18)
  ring(m,0,8.36,.06,1.068,.077,gold,18)
  ring(m,0,8.69,.069,.391,.391,gold)
  m.quad([-.6,7.62,.081],[.6,7.62,.081],[.322,8.45,.081],[-.322,8.45,.081],0x873c2c)
  ring(m,0,8.68,.09,.241,.241,0xb9653a)
  ring(m,0,8.62,.11,.16,.16,0xf2c397)
  m.tri([-.35,8.4,.114],[.41,7.74,.114],[.211,8.419,.114],0xb75f39)
  m.pop()
}

function belfry(m:MeshBuilder) {
  m.push(6.7,3.18,5.02)
  m.box(0,1.88,0,3.29,3.79,3.29,ivory)
  m.box(0,3.76,0,3.53,.21,3.53,pearl)
  for (let i=0;i<2;i++) {
    m.push(0,0,0,i*PI/2)
    roundWindow(m,0,1.07,1.645,.388,1.42)
    for(const s of sides) m.box(s*1.32,1.82,1.66,.26,3.64,.22,pearl)
    m.pop()
  }
  m.cylinder(0,4.46,0,1.61,1.61,1.27,8,buff,PI/8)
  m.cylinder(0,5.1,0,1.73,1.73,.27,8,ivory,PI/8)
  m.cylinder(0,7.03,0,1.76,1.76,.28,8,pearl,PI/8)
  m.cylinder(0,6.21,0,.25,.45,1.36,8,iron)
  m.cylinder(0,5.6,0,.40,.62,.28,8,bronze)
  for (let i=0;i<8;i++) {
    m.push(0,0,0,i*PI/4)
    m.box(.578,6.04,1.38,.272,1.87,.339,ivory,PI/8)
    archBand(m,0,6.55,1.561,.438,.134,pearl,undefined,.243)
    panel(m,0,4.49,1.50,.53,.84,ivory)
    panel(m,0,7.32,1.553,.484,.354,iron)
    archBand(m,0,7.482,1.64,.247,.13,ivory,iron,.087)
    for(const s of sides) panel(m,s*.311,7.308,1.64,.13,.353,ivory)
    m.pop()
  }
  m.cylinder(0,9.85,0,.36,1.74,5.4,8,pewter,PI/8)
  for(let i=0;i<8;i++) {
    const a=PI/8+i*PI/4
    m.beam([sin(a)*1.74,7.15,cos(a)*1.74],[sin(a)*.36,12.55,cos(a)*.36],.042,gilt)
  }
  m.cylinder(0,12.54,0,.64,.47,.32,8,gold)
  m.push(0,12.64,0)
  onion(m,.875)
  m.pop().pop()
}

function magdalene(m:MeshBuilder) {
  m.push(0,0,0,maryFront)
  terrace(m)
  m.push(0,0,-1.25)
  m.box(0,5.02,0,15.28,3.76,14.62,ivory)
  m.box(0,6.93,0,15.8,.235,15.13,pearl)
  bevel(m,7,8.22,7.96,5.46,pewter,7.63,5.47)
  for(let i=0;i<4;i++) {
    m.push(0,0,0,i*PI/2)
    for(let p=-4;p<=4;p++)
      m.beam([p*1.49,7.012,i%2?7.96:7.63],[p*1.032,8.237,5.47],.046,0x8c9898)
    m.pop()
  }
  m.box(0,9.42,0,11.4,3.49,11.4,ivory)
  m.box(0,8.17,0,11.81,.18,11.81,buff)
  m.box(0,11.24,0,11.91,.28,11.91,buff)
  for (let i=0;i<4;i++) {
    m.push(0,0,0,i*PI/2)
    for (const side of sides) {
      const z=i%2?7.64:7.31
      for(const x of [4.45,6.32]) if(i!==0||x>5) roundWindow(m,x*side,4.22,z,.344,1.4)
      if (i%2) roundWindow(m,side*1.61,4.22,z,.51,1.68)
      m.box(side*5.43,9.703,5.71,.54,2.93,.39,pearl)
      for(const x of [1.37,4.27]) panel(m,x*side,9.61,5.77,.22,2.75,buff)
    }
    for (const x of [-2.78,0,2.78]) if (i!==0 || x!==0) roundWindow(m,x,8.47,5.7,.58,1.71)
    for (let j=-12;j<=12;j++) panel(m,j*.452,11.25,5.976,.224,.186,ivory)
    m.pop()
  }
  m.box(0,12.19,0,9.52,1.82,9.52,ivory)
  m.box(0,13.18,0,7.53,1.42,7.53,buff)
  kokoshniki(m,11.435,5.92,4)
  kokoshniki(m,12.566,4.77,3)
  m.box(0,13.827,0,7.96,.16,7.96,pewter)
  for(const x of sides) for(const z of sides) {
    m.box(x*3.21,13.73,z*3.21,2.15,.79,2.15,ivory)
    drum(m,x*3.21,14.1,z*3.21,1.32,2.65)
  }
  drum(m,0,13.85,0,2.57,4.65)
  m.pop()
  // East apse and small sixth cupola.
  m.cylinder(0,4.19,-7.65,2.85,2.85,9.48,14,ivory,PI/14)
  m.cylinder(0,2.89,-7.65,2.98,2.98,.3,14,buff,PI/14)
  m.cylinder(0,3.11,-7.65,3.06,3.06,.15,14,pearl,PI/14)
  for(const j of [-2,0,2]) {
    m.push(0,0,-7.65,PI+j*PI/7)
    roundWindow(m,0,4.61,2.78,.365,2.46)
    m.pop()
  }
  m.cylinder(0,8.93,-7.65,3.01,3.01,.23,14,buff,PI/14)
  m.cylinder(0,9.553,-7.65,1.02,3.03,1.04,14,pewter)
  drum(m,0,9.93,-7.65,1.074,1.84)
  iconPorch(m)
  belfry(m)
  m.pop()
}

// The two freestanding monuments share details of the Ionic order. Only
// the one to the north has a Doric frieze and a built upper storey.
const rock = 0xc6ac88, chalk = 0xdac29c, vein = 0xad8e69, patina = 0x917558
const ledge = [0xb19574,0xc2a47f,0xb89f82,0xb19979,0xb59a73,0xc5ac89]

// Tapering runoff marks and shorter diagonal scars break up cut surfaces.
function scars(m:MeshBuilder,width:number,h:number,seed:number) {
  const rnd=sequence(seed)
  for (let i=0;i<width*h*3;i++) {
    const x=(rnd()-.5)*(width-.42),y=rnd()*h
    const w=.009+rnd()*.051,k=rnd()
    const short=k>.45
    const dx=short?.2-.4*rnd():.09*rnd()
    const dy=Math.min(y,(short?.09:.74)*rnd()+.01)
    m.tri([x+dx,y-dy,.008],[x+w,y,.008],[x-w,y,.008],ledge[i%6])
  }
}

function ionic(m:MeshBuilder,x:number,h:number,finished:boolean) {
  m.push(x,0,0)
  m.cylinder(0,.113,0,.359,.386,.226,10,rock)
  m.cylinder(0,.285,0,.302,.336,.145,10,chalk)
  m.cylinder(0,h/2,0,.246,.306,h-.59,10,0xd0b691)
  m.cylinder(0,h-.338,0,.267,.267,.102,10,vein)
  m.cylinder(0,h-.254,0,.337,.283,.109,10,chalk)
  m.box(0,h-.107,.052,.859,.214,.53,rock)
  if (finished) for (const s of sides) {
    const u=.292*s
    ring(m,u,h-.153,.322,.148,.148,vein)
    ring(m,u,h-.153,.342,.133,.046,chalk)
    ring(m,u,h-.153,.354,.043,.043,rock,6)
    m.tri([u*.53,h-.093,.334],[u*.53+.049,h-.041,.334],
      [u*.53-.049,h-.041,.334],patina)
  }
  m.pop()
}

function triglyph(m:MeshBuilder,x:number,pitch:number,rosette=false) {
  m.box(x,.21,.046,pitch*.454,.434,.101,rock)
  for (const s of sides) panel(m,x+s*pitch*.081,.201,.102,.034,.356,patina)
  if (!rosette) return
  const a=x+pitch*.5
  ring(m,a,.219,.027,.137,.137,chalk,9)
  ring(m,a,.219,.036,.107,.019,vein,9)
  for (let i=0;i<6;i++) {
    const t=i*PI/3
    m.tri([a,.219,.044],[a+.083*cos(t),.219+.083*sin(t),.044],
      [a+.062*cos(t+.57),.219+.062*sin(t+.57),.044],vein)
  }
}

function rockCube(m:MeshBuilder,north:boolean) {
  const r=north?3.18:2.75, h=north?4.87:4.76
  const step=north?1.51:1.18, cornice=north?8.58:7.5
  for(let i=0;i<3;i++) {
    const w=2*r+1.61-i*.54,y=step*i/3
    m.box(0,y+step/6-.04,0,w,step/3+.08,w,i===0?vein:rock)
    for(let side=0;side<4;side++) {
      m.push(0,y,0,side*PI/2).push(0,0,w/2)
      scars(m,w,step/3,27+i*5+side)
      m.pop().pop()
    }
  }
  const upper=step+h
  function band(base:number,top:number,half:number,color:number) {
    const y=(base+top)/2,dy=top-base
    if(!north) return m.box(0,y,0,2*half,dy,2*half,color)
    const back=r-1
    m.box(0,y,(back-half)/2,2*half,dy,back+half,color)
    for(const s of sides) {
      m.box(s*(half+.74)/2,y,(back+half)/2,half-.74,dy,half-back,color)
    }
  }
  m.box(0,step+(h-1.02)/2,0,r*2,h-1.02,r*2,rock)
  band(upper-1.02,upper,r,rock)
  band(upper,upper+.377,r+.28,chalk)
  band(upper+.377,upper+.477,r+.3165,rock)
  if(north) band(upper+.477,upper+.899,r+.27,vein)
  for(let side=0;side<4;side++) {
    m.push(0,0,0,side*PI/2).push(0,step,r)
    const finished=north||side===0
    scars(m,2*r,north&&side===0?h-1.02:h,87+side)
    for(const s of sides) {
      m.box((r-.166)*s,h/2,.086,.43,h,.34,finished?0xcbb18d:rock)
      m.box((r-.105)*s,.16,.06,.581,.317,.55,rock)
      ionic(m,s*(r-.41),h,finished)
      ionic(m,s*r*.301,h,finished)
    }
    if(north) {
      m.push(0,h+.479,.27)
      const pitch=(2*r+.29)/13
      for(let i=0;i<14;i++) {
        if(side===0 && (i===6||i===7)) continue
        triglyph(m,(i-6.5)*pitch,pitch,i!==13&&(side!==0||i!==5))
      }
      m.pop()
    }
    // Later break in the western face, with an irregular bevel surviving
    // on its upper rim. Keep the area dark even at a grazing view.
    if(north&&side===0) {
      const chip:Point[]=[[-.47,-.59],[-.19,-.84],[.24,-.75],[.51,-.54],[.56,-.08],
        [.49,.31],[.32,.65],[-.11,.78],[-.39,.47],[-.52,.21],[-.57,-.19]]
      const lip:V3[]=[[-.74,-1.02,0],[-.28,-1.02,0],[.29,-1.02,0],[.74,-1.02,0],
        [.74,0,0],[.74,.38,.28],[.74,.9,.27],[-.14,.9,.27],[-.74,.9,.27],
        [-.74,.38,.28],[-.74,0,0]]
      m.push(0,h,0)
      for(let i=0;i<chip.length;i++) {
        const next=(i+1)%chip.length, tone=i>3&&i<9?0x785e44:0xaa845e
        const a:V3=[...chip[i],-.44],b:V3=[...chip[next],-.44]
        m.tri([0,0,-.95],a,b,0x30261f)
        m.tri(a,lip[i],lip[next],tone).tri(lip[next],b,a,tone)
      }
      m.pop()
    }
    m.pop().pop()
  }
  const start=north?upper+.888:upper+.456
  m.box(0,start+.045,0,2*r+.722,.126,2*r+.722,vein)
  bevel(m,start+.087,start+.22,r+.356,r+.414,chalk)
  bevel(m,start+.22,cornice-.364,r+.414,r+.45,rock)
  bevel(m,cornice-.364,cornice-.21,r+.45,r+.534,rock)
  bevel(m,cornice-.21,cornice-.089,r+.534,r+.663,0xb9976c)
  m.box(0,cornice-.052,0,2*r+1.39,.105,2*r+1.39,chalk)
}

function stoneCap(m:MeshBuilder) {
  const n=24
  const p=(i:number,y:number,r:number):V3=>[r*sin(2*PI*i/n),y,r*cos(2*PI*i/n)]
  const rings=[
    [10.99,2.96],[11.68,2.96],[12.61,2.96],[12.81,3.05],[13.12,3.05],
    [13.24,3.17],[13.38,3.16],[13.61,2.96],[14.05,2.47],[14.59,1.993],
    [15.19,1.541],[15.87,1.124],[16.71,.781],[17.6,.543],[18.64,.402],
    [18.72,.503],[18.81,.506],[18.94,.399],[19.48,.375]
  ]
  for(let j=0;j<rings.length-1;j++) {
    const [y,r]=rings[j],[top,t]=rings[j+1]
    for (let i=0;i<n;i++) {
      const joint=j===0||j===1||j===7
      const tint=joint&&((i+j)%9<3)?0xd2b697:rock
      m.quad(p(i,y,r),p(i+1,y,r),p(i+1,top,t),p(i,top,t),j===4||j===14?vein:tint)
      if(joint&&(i+j)%4===0) {
        m.quad(p(i,y,r+.009),p(i+.037,y,r+.009),
          p(i+.037,top,t+.009),p(i,top,t+.009),0x957451)
      }
      if(j===0||j===1||j===7||j===9)
        m.quad(p(i,top-.023,t+.035),p(i+1,top-.023,t+.035),p(i+1,top,t+.008),p(i,top,t+.008),patina)
    }
  }
  // A plait around the cone and a cup of upright petals at the summit.
  for (let i=0;i<96;i++) m.beam(p(i/4,13.193,3.15),p((i+.514)/4,13.366,3.171),.103,chalk)
  m.cylinder(0,19.441,0,.38,.379,.125,12,vein)
  for (let i=0;i<12;i++) {
    const a=p(i*2,19.16,.38), b=p(i*2+2,19.16,.38)
    const tip=p(i*2+1,19.7,.425), ridge=p(i*2+1,19.37,.495)
    m.tri(a,ridge,tip,chalk).tri(ridge,b,tip,rock).tri(b,a,tip,vein)
  }
}

function scrub(m:MeshBuilder,x:number,y:number,z:number,r:number,seed:number) {
  const rnd=sequence(seed)
  for(let i=0;i<13;i++) {
    const a=2*PI*rnd(),w=.19*r,t=r*(.41+rnd()*.68)
    const u=x+t*.378*cos(a),v=z+t*.378*sin(a)
    const p:V3=[u-w*sin(a),y-.053,v+w*cos(a)],q:V3=[u+w*sin(a),y-.053,v-w*cos(a)]
    const tip:V3=[x+t*cos(a),y+t*(.36+rnd()),z+t*sin(a)]
    m.tri(p,q,tip,i%2?0x787447:0x676443).tri(q,p,tip,i%2?0x94905c:0x777345)
  }
}

// Broken strata along a short section of scarp. Successive rings share
// corners at the shoulders and converge towards the weathered upper edge.
function outcrop(m:MeshBuilder,x:number,z:number,w:number,d:number,h:number,seed:number) {
  const rnd=sequence(seed)
  const steps=Math.max(4,Math.round(h*1.45))
  const path=[[-.41,.5],[-.23,.499],[0,.49],[.276,.5],[.449,.483],[.5,.317],
    [.49,.07],[.5,-.17],[.48,-.42],[.3,-.5],[.01,-.5],[-.35,-.49],
    [-.49,-.38],[-.495,-.11],[-.5,.127],[-.49,.389]]
  const layer=(j:number):V3[]=>{
    const scale=j===0?1.08:j===steps?.76:j<steps-1?.98+.018*sin(2*j):.931
    return path.map(([a,b])=>[x+a*w*scale+(rnd()-.5)*.351,
      j===0?-.83:(h-.165)*j/steps+(rnd()-.5)*.325,z+b*d*scale+(rnd()-.5)*.32])
  }
  let lo=layer(0)
  for(let j=1;j<=steps;j++) {
    const hi=layer(j)
    for(let i=0;i<path.length;i++) {
      const next=(i+1)%path.length
      const tone=ledge[(Math.floor(rnd()*4)+j+seed)%ledge.length]
      m.tri(lo[i],lo[next],hi[i],tone)
      m.tri(hi[i],lo[next],hi[next],rnd()<.68?tone:ledge[i%6])
      if(j===steps) m.tri(hi[i],hi[next],[x,h+.105,z],ledge[(i+j)%6])
    }
    lo=hi
  }
  scrub(m,x,h+.102,z,.589,seed)
  for (let i=0;i<lo.length;i+=4) {
    const [u,y,v]=lo[i]
    const radius=.211+rnd()*.365
    scrub(m,u,y-.089,v,radius,seed+i)
    m.sphere(u,y-.132,v,.319,.207,.305,ledge[(seed+i)%6],6)
  }
}

function retainingWall(m:MeshBuilder,x:number,y:number,z:number,w:number,angle:number) {
  m.push(x,y,z,angle)
  m.box(0,.04,0,w,1.51,.63,vein)
  m.box(0,.874,0,w+.121,.177,.74,chalk)
  m.push(0,-.715,.33)
  facing(m,w,1.483,115)
  m.pop().pop()
}

function scree(m:MeshBuilder,x:number,z:number,seed:number) {
  const rnd=sequence(seed)
  for(let i=0;i<13;i++) {
    const a=x+3*(rnd()-.5),b=z+1.31*(rnd()-.5),r=.089+.34*rnd()
    m.sphere(a,.037,b,r,.54*r,.74*r,ledge[i%6],5)
    if(i===3||i===10) scrub(m,a+.19,.045,b,.43,seed+i)
  }
}

function pine(m:MeshBuilder) {
  const rnd=sequence(89), needles=[0x43583e,0x495f45,0x5b6c43,0x556847,0x4b5c3b]
  m.push(8.74,7.28,-4.57)
  m.cylinder(0,4.15,0,.113,.293,8.3,8,0x76563e)
  for(let j=0;j<12;j++) {
    const angle=j*2.397,r=3.66-.161*j
    const x=r*cos(angle),z=r*sin(angle),h=5.7+.39*j
    m.beam([0,h-3.048,0],[x*.73,h-.88,z*.73],.148,0x6f543c)
    m.beam([x*.73,h-.88,z*.73],[x,h,z],.091,0x70573d)
    for(let k=0;k<4;k++) {
      const u=2*PI*rnd(),a=.476+.789*rnd()
      m.sphere(x+.8*cos(u),h+.69*rnd(),z+.8*sin(u),a+.518,.66*a,a+.48,needles[(k+j)%5],6)
    }
  }
  m.pop()
}

function absalom(m:MeshBuilder) {
  m.push(0,0,0,-1.655)
  m.box(0,-.36,0,13.2,.767,12.8,0xb69d7c)
  rockCube(m,true)
  m.box(0,9.78,0,6.72,2.41,6.72,vein)
  for(let j=0;j<4;j++) {
    m.push(0,0,0,j*PI/2).push(0,8.58,3.36)
    for (let i=0;i<5;i++) {
      panel(m,(i-2)*1.344,.457,.022,1.328,.89,ledge[(i+j)%6])
      panel(m,(i-2)*1.344,1.588,.022,1.328,1.322,i%2?rock:0xcab08d)
    }
    m.push(0,0,.023)
    scars(m,6.71,2.33,31+j)
    m.pop().pop().pop()
  }
  m.box(0,10.858,0,6.92,.164,6.92,patina)
  m.box(0,10.987,0,7.04,.134,7.04,chalk)
  stoneCap(m)
  outcrop(m,0,-8.66,16.8,5.22,9.23,47)
  for(const s of sides) {
    outcrop(m,8.44*s,-3.08,4.67,8.72,8.29,s+17)
    outcrop(m,8.99*s,2.76,6.01,6.23,s>0?5.97:4.844,s+35)
    outcrop(m,10.244*s,5.64,3.11,2.84,2.39,s+73)
    scree(m,s*7.5,6.19,s+88)
    scree(m,s*5.26,-4.75,s+106)
  }
  pine(m)
  retainingWall(m,0,9.54,-9.82,12.57,0)
  retainingWall(m,-8.58,8.64,-3.27,5.6,PI/2)
  scrub(m,-2.23,8.619,3.61,.38,7)
  scrub(m,1.04,11.037,3.153,.286,97)
  m.pop()
}

// High recessed façade of the family tomb. The strip beneath the frieze
// is deliberately plain here because the inscription is not transcribed.
function familyTomb(m:MeshBuilder) {
  m.push(-8.43,0,5.72,.48)
  outcrop(m,0,-4.44,13.31,7.11,14.66,81)
  outcrop(m,-6.67,-2.93,5.63,7.24,12.73,39)
  outcrop(m,6.32,-3.48,5.37,7.06,12.32,56)
  m.box(0,2.3,-.75,9.1,5.86,3.71,vein)
  m.box(0,7.38,-1.21,9.18,4.89,1.18,patina)
  panel(m,0,7.33,-.518,8.49,4.26,0x574434)
  for (const x of [-2.45,0,2.45]) panel(m,x,7.1,-.493,1.87,3.74,0x382f28)
  m.box(0,5.18,.045,8.85,.29,2.73,rock)
  for (const s of sides) {
    m.push(s*1.308,5.32,.59)
    m.cylinder(0,1.883,0,.239,.315,3.82,12,chalk)
    m.cylinder(0,3.735,0,.296,.27,.134,12,vein)
    m.cylinder(0,3.871,0,.386,.264,.142,12,chalk)
    m.box(0,4.002,0,.794,.131,.793,rock)
    m.pop()
    m.box(s*4.08,7.39,-.18,.715,4.22,2.229,rock)
    m.box(s*4.02,9.26,-.184,.91,.28,2.39,chalk)
    const x=2.793*s
    panel(m,x,2.916,1.122,.867,1.222,patina)
    panel(m,x,2.916,1.139,.687,1.023,0x493b2c)
    m.box(x,2.268,1.109,.977,.136,.206,rock)
    outcrop(m,s*4.41,1.075,1.84,1.58,4.3,s+68)
  }
  m.box(0,9.64,-.58,8.81,.52,3.16,rock)
  m.box(0,10.117,-.59,8.94,.441,3.25,vein)
  m.box(0,10.43,-.493,9.131,.216,3.37,chalk)
  m.push(0,10.502,0)
  outcrop(m,0,-1.586,9.247,3.972,2.24,631)
  m.pop()
  for(const s of sides) {
    outcrop(m,s*2.55,1.065,2.81,1.046,1.697,531+s)
    scree(m,s*2.88,2.761,128+s)
  }
  m.push(0,9.902,1.04)
  for(let i=0;i<10;i++) triglyph(m,.928*(i-4.5),.928)
  m.pop()
  m.push(0,0,1.112)
  scars(m,8.91,5.12,82)
  m.pop()
  // Low modern metal rail across the lip of the porch.
  for(let i=-2;i<=2;i++) m.box(i*1.82,5.79,1.13,.048,.974,.05,iron)
  for(const y of [5.62,6.28]) m.box(0,y,1.13,7.61,.045,.055,bronze)
  retainingWall(m,0,14.92,-4.891,10.16,0)
  scree(m,1,1.533,315)
  m.pop()
}

function pyramid(m:MeshBuilder) {
  m.push(8.43,0,-5.72,.049)
  m.box(0,.267,0,8.97,2.017,8.79,vein)
  m.box(0,1.343,0,8.68,.214,8.46,rock)
  panel(m,0,.639,4.41,1.031,1.354,0x473a2d)
  for(const s of sides) {
    m.box(s*.586,.671,4.408,.164,1.358,.157,rock)
    for(let i=0;i<7;i++) {
      const h=.207*(7-i)
      m.box(s*3.231,h/2-.092,4.387+.385*i,1.55,h+.184,.397,0xc2a47f)
    }
  }
  m.push(0,1.45,0)
  rockCube(m,false)
  for(let i=0;i<4;i++) {
    m.push(0,0,0,i*PI/2)
    const rnd=sequence(13+i)
    const tip:V3=[0,12.2,0]
    m.tri([-3.37,7.5,3.37],[3.37,7.5,3.37],tip,0xd0b695)
    for(let j=0;j<62;j++) {
      const v=rnd()*.889,y=7.5+4.7*v,r=3.37*(1-v)
      const x=(rnd()-.5)*r*1.61,w=.013+.072*rnd()
      m.tri([x-w,y,r+.01],[x+w,y,r+.01],[x,y+2*w,r+.01-2*w*3.37/4.7],ledge[j%6])
    }
    m.pop()
  }
  m.pop().pop()
}

function hezir(m:MeshBuilder) {
  // One local frame for the two related monuments and their shared cliff.
  // Looking east, x runs south along the valley. The cut faces turn inland.
  m.push(0,0,0,-PI/2)
  familyTomb(m)
  pyramid(m)
  outcrop(m,8.61,-13.157,13.97,4.515,14.67,41)
  outcrop(m,.23,-6.49,5.26,11.51,13.98,87)
  outcrop(m,-1.34,1.147,6.64,7.35,11.39,79)
  outcrop(m,15.85,-6.754,4.751,11.146,12.63,69)
  outcrop(m,16.798,-1.12,6.427,4.86,7.12,57)
  outcrop(m,17.071,1.95,5.01,3.35,2.53,101)
  retainingWall(m,8.77,14.98,-13.67,10.75,0)
  retainingWall(m,.39,14.221,-6.19,8.12,PI/2)
  scree(m,14.39,2.146,123)
  scree(m,1.64,4.38,124)
  scree(m,9.36,1.66,125)
  m.pop()
}

export default {
  id:'kidron', issue:'ATLAS-0009', name:'Kidron Valley',
  summary:'Seven gilded onion domes rise above the olives of Gethsemane. Farther south, the curved cone of Absalom’s monument and a pyramid stand clear of the cut rock.',
  observations:[
    'Twelve low domes behind the mosaic at All Nations',
    'Five central domes and two smaller ones at Mary Magdalene',
    'Two columns cut into the cliff beside the pyramid'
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
    },
    {
      id:'mary-magdalene',name:'Church of Mary Magdalene',
      lon:35.240855,lat:31.778900,clear:21,range:49,yaw:-1.62,
      note:'Five gold domes crown the main square of this 1888 church. Two smaller ones rise above the altar and belfry. The carved gables and height are approximate.',
      build:magdalene
    },
    {
      id:'absalom-monument',name:'Absalom’s Monument',
      lon:35.238895,lat:31.777254,clear:16,range:41,yaw:-1.96,
      note:'The stone cone rests on a round drum above a rock-cut tomb. The name is traditional. The tomb dates to around the first century BCE or CE. Surface damage is illustrative.',
      build:absalom
    },
    {
      id:'zechariah-benei-hezir',name:'Benei Hezir and the Tomb of Zechariah',
      lon:35.238931,lat:31.776709,clear:24,range:56,yaw:-1.16,
      note:'An inscription identifies the Hezir family tomb. The pyramid crowns a solid memorial traditionally called the Tomb of Zechariah. Cliff profiles are approximate.',
      build:hezir
    }
  ]
} satisfies District
