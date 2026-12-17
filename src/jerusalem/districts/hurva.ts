import type {MeshBuilder, V3} from '../../mesh.ts'
import type {District} from '../types.ts'

// Controls, measurements and attribution are in docs/research/jerusalem-hurva.md.
// Wall helpers draw in a local elevation with +z facing the viewer.
const pi = Math.PI, turn = 2*pi, sin = Math.sin, cos = Math.cos
const cream = 0xdbcdb3, pale = 0xe6ddc9, stone = 0xc7b69d, shade = 0x96816c
const iron = 0x38383a, brass = 0x97825c, glass = 0x344457, blue = 0x394e76
const block = [0xd6c6ac,0xdbcbb4,0xd8c8ad,0xe0d3be,0xd5c6b0,0xd9ceb9]
const old = [0xbfa88a,0xcbb395,0xc7b292,0xcfbaa2,0xbca78c,0xc8b194]
const slabs = [0xc5b69f,0xd4c5ae,0xb9ab96,0xc9b9a4,0xd1c1aa,0xccbba8]
const pick = (palette:number[], i:number) => palette[Math.abs(i) % palette.length]
const polar = (r:number, y:number, a:number):V3 => [r*sin(a),y,r*cos(a)]

function face(m:MeshBuilder, l:number,r:number, b:number,t:number,z:number,c:number) {
  m.quad([l,b,z],[r,b,z],[r,t,z],[l,t,z],c)
}

// A single face per block. The darker bed shows only through the narrow joints.
function ashlar(m:MeshBuilder, left:number,right:number, base:number,top:number, palette=block) {
  if (right-left < .01 || top-base < .01) return
  face(m,left,right,base,top,-.012,palette===old ? 0xa08d77 : 0xbcae98)
  const n = Math.max(1,Math.round((top-base)/(palette===old ? .4 : .48)))
  const h = (top-base)/n, seed = Math.round((left+base)*13)
  for (let row=0;row<n;row++) {
    let x=left, y=base+h*row
    for (let i=0;x<right;i++) {
      const k = seed+row*37+i*13
      const w = i===0 && row%2 ? .52 : 1.1 + .26*sin(k*4.85)
      const end = x+w > right-.38 ? right : x+w
      face(m,x,end-.012,y,y+h-.012,0,pick(palette,k*k+row+2*i))
      x=end
    }
  }
}

function paving(m:MeshBuilder, left:number,right:number, north:number,south:number, y:number, size:number) {
  m.box((left+right)/2,(y-.62)/2-.01,(north+south)/2,right-left,y+.6,south-north,0x998a79)
  const n = Math.ceil((south-north)/size), h=(south-north)/n
  for (let j=0;j<n;j++) {
    const z = north+j*h
    let x=left
    for (let i=0;x<right;i++) {
      const end=Math.min(right,x+size*(i===0 && j%2 ? .7 : 1.43+.32*cos(i*6.8-j)))
      const r=right-end < .35 ? right : end
      m.quad([x,y,z+h-.014],[r-.014,y,z+h-.014],[r-.014,y,z],[x,y,z],pick(slabs,i*7+j*5+i*j))
      x=r
    }
  }
}

// Stone arch with a recessed soffit and alternating voussoirs, from spring to crown.
function arch(m:MeshBuilder, rx:number,ry:number, thick:number,front:number,back:number, n:number,
  palette=block) {
  const p=(i:number,w:number,z:number):V3 => [(rx+w)*cos(pi*i/n),(ry+w)*sin(pi*i/n),z]
  for (let i=0;i<n;i++) {
    const a=p(i,0,front), b=p(i+1,0,front), c=p(i,thick,front), d=p(i+1,thick,front)
    m.quad(c,d,b,a,pick(palette,i))
    m.quad(a,b,p(i+1,0,back),p(i,0,back),0xb9a587)
    m.quad(d,c,p(i,thick,back),p(i+1,thick,back),cream)
  }
}

type Opening = 'hall' | 'tower' | 'gallery' | 'drum' | 'entry'
function windowBay(m:MeshBuilder,x:number,base:number,top:number,r:number,kind:Opening) {
  const entry=kind==='entry', ornate=kind==='hall' || kind==='gallery'
  const h=top-base-r, depth=entry ? -.59 : -.24, z=depth+.015
  m.push(x,base,0)
  face(m,-r,r,0,h,depth,entry ? 0x493c30 : glass)
  m.quad([-r,0,0],[-r,0,depth],[-r,h,depth],[-r,h,0],shade)
  m.quad([r,h,0],[r,h,depth],[r,0,depth],[r,0,0],0xb4a084)
  m.quad([-r,0,0],[r,0,0],[r,0,depth],[-r,0,depth],pale)
  const bars=entry ? 4 : ornate ? 3 : 2
  const finish=entry ? iron : brass
  for (let j=1;j<bars;j++) {
    const u=r*(2*j/bars-1), w=entry && j===2 ? .048 : .023
    face(m,u-w,u+w,0,h,z,finish)
  }
  const rows=entry ? 7 : Math.max(2,Math.round(h/.48))
  for (let j=1;j<=rows;j++) face(m,-r,r,h*j/rows-.036,h*j/rows,z+.004,finish)

  // Fill the spandrels to the rectangular block above the opening.
  m.push(0,h,0)
  const n=entry ? 12 : 8
  for (let i=0;i<n;i++) {
    const a=pi*i/n, b=pi*(i+1)/n
    const l=r*cos(b), u=r*cos(a), ya=r*sin(a), yb=r*sin(b)
    m.quad([l,yb,0],[u,ya,0],[u,r,0],[l,r,0],cream)
    m.tri([0,0,depth],[u,ya,depth],[l,yb,depth],i%3===1 ? blue : glass)
  }
  arch(m,r,r,entry ? .22 : .075,.035,depth,n)
  if (ornate || entry) {
    for (const side of [-1,1]) {
      const a=.41*r*side
      m.quad([a,.17*r,z],[a+.24*r,.41*r,z],[a,.71*r,z],[a-.24*r,.41*r,z],0xc3b687)
    }
    m.tri([-.35*r,.54*r,z],[.35*r,.54*r,z],[0,.87*r,z],0x904e48)
  }
  m.pop()
  if (entry) {
    for (const side of [-1,1]) m.box(side*(r+.11),h/2,.008,.22,h,.12,stone)
    // Repeated fan-shaped ironwork on the three pairs of gates.
    for (let i=0;i<4;i++) for (let j=0;j<rows;j++) {
      const x=r*(i-1.5)/2,y=(j+.12)*h/rows
      const p=(k:number,inset:number):V3 => [
        x+(r/4-inset)*cos(pi*k/6),y+(.452-inset)*sin(pi*k/6),z+.012
      ]
      for (let k=0;k<6;k++) m.quad(p(k,0),p(k+1,0),p(k+1,.036),p(k,.036),0x756448)
    }
    for (const side of [-1,1]) {
      m.box(side*.14,1.27,z+.13,.045,.41,.057,brass)
      for (const y of [1.08,1.46]) m.box(side*.14,y,z+.08,.07,.07,.14,brass)
    }
  } else {
    m.box(0,-.038,.013,2*r+.18,.076,.14,pale)
  }
  m.pop()
}

// All bays in one course share a sill. The central upper light rises a little higher.
function row(m:MeshBuilder,half:number,base:number,top:number, xs:number[],r:number,kind:Opening,
  centreRise=0) {
  let edge=-half
  for (const x of xs) {
    ashlar(m,edge,x-r,base,top)
    const archTop=top-(x===0 ? 0 : centreRise)
    windowBay(m,x,base,archTop,r,kind)
    ashlar(m,x-r,x+r,archTop,top)
    edge=x+r
  }
  ashlar(m,edge,half,base,top)
}

function trefoil(m:MeshBuilder) {
  // Three roundels around a central jewel, each with a fan of small lights.
  for (let i=0;i<3;i++) {
    m.push(0,11.88,.035,0,0,i*turn/3)
    m.cylinder(0,.51,0,.59,.59,.11,14,pale,0,pi/2)
    m.cylinder(0,.51,.062,.475,.475,.035,14,0x393b4d,0,pi/2)
    for (let j=-2;j<=2;j++) {
      const a=j*turn/7, x=.31*sin(a), y=.51+.31*cos(a)
      m.quad([x,y-.145,.085],[x+.12,y,.085],[x,y+.145,.085],[x-.12,y,.085],
        j===0 ? 0x977249 : 0x4c6085)
    }
    m.pop()
  }
  m.cylinder(0,11.88,.14,.245,.245,.04,8,0x7e413b,0,pi/2)
}

// The long sides have two window courses. The east and west façades have a
// single small trefoil in the tall arch, above the ramp and the gallery.
function elevation(m:MeshBuilder, side:number) {
  const long=side%2===0, r=long ? 6.3 : 5.9, rise=6.3, spring=7.04
  m.push(0,0,0,side*pi/2).push(0,0,(long ? 9 : 10.15)-.59)
  const lights=[-3.89,0,3.89]
  if (long) {
    ashlar(m,-r,r,0,3.46,old)
    row(m,r,3.46,6,lights,.77,'hall')
    ashlar(m,-r,r,6,spring)
    m.box(0,6.81,.045,2*r,.13,.19,pale)
  } else {
    ashlar(m,-r,r,0,spring,old)
    if (side===1) {
      m.push(0,0,.37)
      ashlar(m,-5.82,-4.82,0,4.11,old)
      windowBay(m,-4.14,0,2.65,.68,'hall')
      ashlar(m,-4.82,-3.46,2.65,4.11,old)
      ashlar(m,-3.46,5.82,0,4.11,old)
      m.quad([-5.82,0,-.37],[-5.82,0,0],[-5.82,4.11,0],[-5.82,4.11,-.37],stone)
      m.quad([5.82,0,0],[5.82,0,-.37],[5.82,4.11,-.37],[5.82,4.11,0],stone)
      m.box(0,4.13,-.18,11.76,.12,.47,stone)
      m.pop()
    }
  }
  // Clip the stone courses to the intrados. The central rectangle has room
  // for the upper windows without letting a corner escape the arch.
  const cut=10.68
  const span=(y:number) => r*Math.sqrt(Math.max(0,1-((y-spring)/rise)**2))
  const half=span(cut)
  if (long) {
    ashlar(m,-half,half,spring,7.59)
    row(m,half,7.59,cut,lights,.77,'hall',.38)
    for (const s of [-1,1]) m.box(1.39*s,9.16,.027,.12,4.59,.11,cream)
    m.box(0,11.47,.024,2.96,.11,.15,pale)
  } else {
    ashlar(m,-half,half,spring,cut)
  }
  for (const s of [-1,1]) {
    for (let j=0;j<6;j++) {
      const y=spring+(cut-spring)*j/6, t=spring+(cut-spring)*(j+1)/6
      const a=span(y), b=span(t)
      const [xl,xr,tl,tr]=s===1 ? [half,a,half,b] : [-a,-half,-b,-half]
      m.quad([xl,y,0],[xr,y,0],[tr,t,0],[tl,t,0],pick(block,j))
    }
  }
  for (let j=0;j<8;j++) {
    const y=cut+(spring+rise-cut)*j/8,t=cut+(spring+rise-cut)*(j+1)/8
    const a=span(y), b=span(t)
    m.quad([-a,y,0],[a,y,0],[b,t,0],[-b,t,0],pick(block,j))
  }
  if (!long) trefoil(m)
  m.push(0,spring,0)
  arch(m,r,rise,.47,.59,-3.68,24)
  arch(m,r+.42,rise+.42,.13,.66,.52,24,[pale,0xe3d8c4])
  m.pop().pop().pop()
}

function towers(m:MeshBuilder) {
  for (const sx of [-1,1]) for (const sz of [-1,1]) {
    // Shallow roof caps on the four square corner piers.
    const x=sx*8.225,z=sz*7.45
    m.box(x,4.86,z,3.82,9.72,3.07,0xbdaf9c)
    m.box(x-.15*sx,11.77,z-.15*sz,3.52,4.1,2.77,0xcdbda3)
    m.box(x,9.73,z,3.97,.12,3.22,pale)
    m.box(x,13.87,z,4,.18,3.25,pale)
    m.cylinder(x,14.07,z,.18,1.27,.26,12,0xded5c3)
    // Recess the small upper lights by cutting through the outer skin.
    for (const side of [sx*pi/2,sz===1 ? 0 : pi]) {
      const EW = Math.abs(side)===pi/2
      m.push(x,0,z,side).push(0,0,EW ? 1.925 : 1.55)
      const h=EW ? 1.55 : 1.925
      ashlar(m,-h,h,0,10.84)
      row(m,h,10.84,12.94,[0],.405,'tower')
      ashlar(m,-h,h,12.94,13.79)
      m.pop().pop()
    }
  }
}

// A surface of revolution. Consecutive samples go from the low edge to
// the crown, with an optional horizontal lip between them.
function band(m:MeshBuilder, b:number,rb:number, t:number,rt:number,c:number,rail=false) {
  const n=48
  for (let i=0;i<n;i++) {
    if (rail && (i===33 || i===38)) continue // bridges from the two stairs
    const a=i*turn/n,d=(i+1)*turn/n
    m.quad(polar(rb,b,a),polar(rb,b,d),polar(rt,t,d),polar(rt,t,a),c)
  }
}

function dome(m:MeshBuilder) {
  // Cap of a sphere, radius solved from the two section measurements.
  const base=18.4, r=7.87, h=6.05
  const radius=(r*r+h*h)/(2*h), theta=Math.asin(r/radius)
  let y=base, w=r
  for (let i=1;i<=12;i++) {
    const a=theta*(1-i/12), nextY=base+h-radius*(1-cos(a)), nextR=radius*sin(a)
    band(m,y,w,nextY,nextR,i<4 ? 0xe2dacb : 0xe9e3d7)
    y=nextY
    w=nextR
  }
}

function drum(m:MeshBuilder) {
  m.cylinder(0,10.34,0,8.105,8.105,6.86,36,0xd2c0a7)
  m.cylinder(0,14.43,0,8.19,8.19,1.4,36,0xd2c0a7)
  m.cylinder(0,15.12,0,9.13,9.13,.16,48,0xb39c7f)
  // A short flat with recessed glass flanked by two returns in each bay.
  const r=8.12, a=pi/36, w=r*Math.tan(a)
  for (let i=0;i<12;i++) {
    m.push(0,0,0,i*turn/12)
    for (const j of [-1,1]) {
      m.push(0,0,0,j*2*a).push(0,0,r)
      ashlar(m,-w,w,15.2,18.32)
      m.pop().pop()
    }
    m.push(0,0,r)
    face(m,-w,w,15.2,15.52,0,stone)
    row(m,w,15.52,17.86,[0],.51,'drum')
    face(m,-w,w,17.86,18.32,0,cream)
    m.pop()
    m.push(0,0,0,pi/12)
    m.box(0,16.77,8.14,.46,3.14,.21,cream)
    m.box(0,18.34,8.16,.58,.14,.3,pale)
    m.pop().pop()
  }
  band(m,18.25,8.13,18.35,8.29,stone)
  band(m,18.35,8.29,18.43,8.29,pale)
  band(m,18.43,8.29,18.4,7.87,pale)
  dome(m)
}

function balcony(m:MeshBuilder) {
  const r=9.1, base=15.2
  for (const y of [base+.08,base+.51,base+1.04]) {
    band(m,y-.04,r,y+.04,r,iron,true)
    band(m,y+.04,r,y+.04,r-.08,iron,true)
  }
  for (let i=0;i<48;i++) {
    m.push(0,base,0,i*turn/48)
    if (i%2===0) m.beam([0,-.94,8.12],[0,-.13,r-.16],.085,shade)
    m.box(0,.55,r-.035,.068,1.1,.083,iron)
    // Narrow open lozenges leave the view through to the windows.
    for (const side of [-1,1]) {
      const panel=side===1 ? i : i-1
      if (panel===33 || panel===38) continue
      const u=side*.294
      m.quad([u,.09,r],[u+.035,.09,r],[2*u+.035,.52,r-.018],[2*u-.035,.52,r-.018],iron)
      m.quad([u,1.02,r],[u-.035,1.02,r],[2*u-.035,.52,r-.018],[2*u+.035,.52,r-.018],iron)
      m.quad([u,.09,r],[u+.042,.09,r],[.042,.52,r],[0,.52,r],iron)
      m.quad([u,1.02,r],[u-.042,1.02,r],[-.042,.52,r],[0,.52,r],iron)
    }
    m.pop()
  }
}

function spiral(m:MeshBuilder,side:number) {
  const n=28, h=4.8/n, step=turn/16
  m.push(-11.05,10.4,side*3.9)
  m.cylinder(0,2.8,0,.08,.08,5.6,8,iron)
  for (let j=0;j<n;j++) {
    const a=pi/2+side*(.3+(n-j)*step), b=a-side*step, y=j*h
    const u=Math.min(a,b),v=Math.max(a,b)
    m.quad(polar(.84,y,u),polar(.84,y,v),polar(.07,y,v),polar(.07,y,u),0x665b50)
    m.quad(polar(.84,y-.058,u),polar(.84,y-.058,v),polar(.84,y,v),polar(.84,y,u),iron)
    m.quad(polar(.84,y+.88,a),polar(.84,y+h+.88,b),polar(.84,y+h+.96,b),polar(.84,y+.96,a),iron)
    m.quad(polar(.835,y,a-.028),polar(.835,y,a+.028),polar(.835,y+.94,a+.028),polar(.835,y+.94,a-.028),iron)
  }
  m.pop()
  m.push(-11.05,15.2,side*3.9,pi/2+side*.33)
  m.box(0,-.065,1.36,1.06,.13,2.75,0x7a6959)
  for (const edge of [-.5,.5]) {
    m.box(edge,.94,1.5,.062,.065,2.62,iron)
    m.box(edge,.46,1.76,.054,.96,.054,iron)
  }
  m.pop()
}

function westernCourt(m:MeshBuilder) {
  m.push(-15.15,0,0,-pi/2)
  m.box(0,5.12,-3.19,17.08,10.24,4.88,stone)
  for (const s of [-1,1]) m.box(s*8.43,5.1,-.39,.29,10.2,.79,stone)
  row(m,8.55,0,5.14,[-3.65,0,3.65],1.27,'entry')
  ashlar(m,-8.55,8.55,5.14,7.15)
  row(m,8.55,7.15,9.02,[-4.31,-3,-.66,.66,3,4.31],.445,'gallery')
  ashlar(m,-8.55,8.55,9.02,10.3)
  for (const s of [-1,1]) {
    for (const x of [1.83,5.51]) m.box(x*s,5.12,.065,.4,10.24,.25,0xd9cbb2)
    for (const y of [2,7.86]) {
      face(m,6.76*s-.23,6.76*s+.23,y-.63,y+.63,.019,glass)
      m.box(6.76*s,y-.64,.035,.61,.09,.18,pale)
    }
  }
  for (const s of [-1,1]) {
    m.push(0,0,-2.46,s*pi/2).push(0,0,8.59)
    ashlar(m,-2.46,2.46,0,6,old)
    ashlar(m,-2.46,2.46,6.12,10.22)
    m.box(0,6.06,0,4.99,.16,.18,pale)
    m.pop().pop()
  }
  m.box(0,6.09,-.28,17.39,.19,1.03,pale)
  m.box(0,10.31,-2.48,17.34,.18,5.42,pale)
  m.box(0,10.93,.02,17,.07,.065,iron)
  for (let i=-12;i<=12;i++) m.box(i*.7,10.65,.02,.044,.56,.05,iron)
  m.pop()
  for (const s of [-1,1]) spiral(m,s)

  // The western approach is narrow, with two steps up to the doorway.
  paving(m,-20.9,-14.95,-8.56,8.56,-.27,.77)
  m.box(-16.02,-.225,0,.36,.18,11.47,stone)
  m.box(-15.16,-.15,0,1.36,.3,11.47,cream)
  for (const s of [-1,1]) {
    m.box(-18.03,.22,s*6.03,5.72,1.02,.47,0xb8a38a)
    m.box(-18.03,.78,s*6.03,5.8,.125,.56,pale)
  }
}

function eastRamp(m:MeshBuilder) {
  m.push(10.15,0,0,pi/2)
  // Local +x points north. The parapet falls towards the open square.
  m.quad([-5.6,.03,1.59],[5.6,-.27,1.59],[5.6,-.27,-.22],[-5.6,.03,-.22],stone)
  const a:V3=[-5.6,1.15,1.6], b:V3=[5.6,.36,1.6]
  m.quad([-5.6,-.29,1.6],[5.6,-.29,1.6],b,a,stone)
  m.beam(a,b,.105,pale,.24)
  m.box(-5.57,.42,.69,.16,1.45,1.82,stone)
  m.pop()
}

function tree(m:MeshBuilder,x:number,z:number) {
  m.push(x,0,z)
  m.box(0,.01,0,2.76,.71,2.4,stone)
  m.box(0,.41,0,2.87,.14,2.53,pale)
  m.box(0,.48,0,2.23,.07,1.88,0x776344)
  m.beam([0,.48,0],[-.28,2.51,.1],.38,0x765d46)
  for (let i=0;i<6;i++) {
    const p=polar(1.29,3.91+.28*sin(i*4.2),i*turn/6)
    m.beam([-.28,2.4,.1],p,.16,0x77614a)
    m.sphere(p[0],p[1]+.45,p[2],1.46,1.32,1.35,pick([0x758154,0x6d7c47,0x858951],i),6)
  }
  m.sphere(-.26,5.44,.22,1.86,1.44,1.8,0x828951,6)
  m.pop()
}

function synagogue(m:MeshBuilder) {
  m.push(0,0,0,-.018)
  m.box(-2.49,-.36,0,25.55,1.32,18.1,0xb09b7e)
  paving(m,10.12,18.58,-8.93,12.42,.054,.96)
  paving(m,-8.85,10.11,8.98,12.42,.054,.94)
  tree(m,14.97,-6.74)
  tree(m,8.07,11.07)
  for (const z of [-4.42,-1.83]) {
    m.push(15.13,.055,z,pi/2)
    for (const x of [-.78,.78]) {
      m.box(x,.21,0,.075,.41,.44,iron)
      m.box(x,.56,-.22,.066,.73,.056,iron)
    }
    for (let i=0;i<3;i++) {
      m.box(0,.43,i*.155-.13,2.14,.075,.14,0x936f4e)
      m.box(0,.57+.135*i,-.19,2.14,.118,.06,0x8c6846)
    }
    m.pop()
  }
  // The small offset leaves room for the two western steps above grade.
  m.push(0,.33,0)
  m.box(0,3.52,0,18.4,7.04,16.12,stone)
  for (let i=0;i<4;i++) elevation(m,i)
  towers(m)
  drum(m)
  balcony(m)
  westernCourt(m)
  eastRamp(m)
  m.pop().pop()
}

const district:District = {
  id:'hurva',
  name:'Jewish Quarter · Hurva and the Cardo',
  issue:'ATLAS-0004',
  summary:'A white stone dome rises over the Hurva courtyard. A short walk southwest, five reassembled columns mark the edge of the Byzantine Cardo beside remains of later shops.',
  activities:[
    'Crossing the square for prayers at the Hurva',
    'Pausing in the narrow western courtyard',
    'Comparing the carved capitals of the open Cardo',
    'Sweeping the paving beside the old shop thresholds',
    'Walking north to open a shop in the covered market'
  ],
  landmarks:[
    {
      id:'hurva-synagogue', name:'Hurva Synagogue', lon:35.231377,lat:31.775321,
      clear:16,range:46,yaw:.73,
      note:'Reopened in 2010, the Hurva recalls the synagogue completed here in 1864. Twelve arched lights ring the dome above an iron balcony. The courtyard and planting are approximate.',
      build:synagogue
    },
    {
      id:'cardo', name:'Western Cardo · open section', lon:35.2308996,lat:31.7750291,
      clear:10,range:26,yaw:2.03,
      note:'Five reconstructed columns stand beside the exposed Byzantine street. The bank also preserves evidence of later shops. The steps and changes of level are approximate.',
      build:cardo
    }
  ]
}
export default district

// The five re-erected columns in the southern, open part of the western Cardo.
const ochre = [0xaa7c5c,0xb8896c,0xa58266,0xc59976,0xc09979,0xb98e6a]
const rubble = [0x9f8369,0xb9a083,0xa88c70,0xc6a788,0xaf967d,0xb1977b]
const chalk = [0xd8c9ac,0xe0cfaf,0xd9c7a7,0xe3d5ba,0xd7c3a1]
const capitals = [0xbaa485,0xbea98a,0xbda382,0xc9b598,0xb19675]

// Each carved leaf has a folded midrib and two projecting points. The upper
// ring flares farther out, under the worn scrolls at the corners of the abacus.
function acanthus(m:MeshBuilder,seed:number) {
  for (let tier=0;tier<2;tier++) for (let j=0;j<8;j++) {
    m.push(0,.132*tier,0,(j+.5*tier)*pi/4)
    const w=.132+tier*.017, r=.312+tier*.04
    const h=.255+.034*cos(seed+j*5+tier)
    const p:V3=[0,h*.56,r+.1], root:V3=[0,.006,r-.037]
    const tip:V3=[0,h,r+.118], l:V3=[-w,h*.79,r+.072], u:V3=[w,h*.79,r+.072]
    const left:V3=[-w*.71,.032,r], right:V3=[w*.71,.032,r]
    m.tri(root,p,left,pick(capitals,j+seed))
    m.tri(p,l,left,0xb39b7a)
    m.tri(p,tip,l,0xd1bc99)
    m.tri(root,right,p,0xb19977)
    m.tri(p,right,u,pick(capitals,j+seed+3))
    m.tri(p,u,tip,0xbfa682)
    m.pop()
  }
}

function capital(m:MeshBuilder,seed:number) {
  m.cylinder(0,.238,0,.409,.293,.476,12,0x9f896d)
  acanthus(m,seed)
  for (let j=0;j<4;j++) {
    m.push(0,0,0,j*pi/2)
    for (const s of [-1,1]) {
      const x=s*.307, y=.448+.021*sin(j+seed)
      m.cylinder(x,y,.366,.102,.105,.142,8,pick(capitals,j+seed),0,pi/2)
      m.cylinder(x,y,.445,.048,.048,.03,7,0x8f795f,0,pi/2)
      m.tri([0,.29,.396],[s*.29,.412,.433],[s*.28,.51,.446],0xb19a7b)
    }
    // A shallow notch between the projecting corners.
    m.quad([-.42,.5,.41],[0,.5,.36],[0,.577,.422],[-.48,.577,.467],0xb79e7f)
    m.quad([0,.5,.36],[.42,.5,.41],[.48,.577,.467],[0,.577,.422],0xc2a988)
    m.pop()
  }
  m.box(0,.586,0,.909,.068,.906,pick(capitals,seed))
}

function column(m:MeshBuilder,index:number) {
  const color=pick(chalk,index)
  m.push(.22,.259,3.15*(index-2))
  m.box(0,.072,0,1.055,.144,1.095,pick(old,index))
  m.cylinder(0,.187,0,.465,.512,.09,16,stone)
  m.cylinder(0,.279,0,.417,.478,.094,16,color)
  m.cylinder(0,.352,0,.382,.382,.055,16,0xc1ad90)
  m.cylinder(0,.419,0,.36,.408,.08,16,color)

  // Slightly different patch boundaries on each restored monolithic shaft.
  const seam=[1.34,3.09,1.06,2.28,3.71][index]
  const radius=(y:number) => .362-.011*(y-.458)
  m.cylinder(0,(seam+.458)/2,0,radius(seam),radius(.458),seam-.458,16,color)
  m.cylinder(0,seam+.009,0,radius(seam),radius(seam),.018,16,0xb5a387)
  m.cylinder(0,(seam+4.29)/2,0,radius(4.272),radius(seam),4.254-seam,16,pick(chalk,index+2))
  for (let i=0;i<23;i++) {
    const y=.57+(i*23+index*37)%103/29
    const a=(i*7+index*3+.5)*pi/8
    const x=.025+.02*sin(i*6.75)
    m.push(0,y,0,a).push(0,0,radius(y)*cos(pi/16)+.003)
    m.tri([-x,0,0],[.78*x,-.047,0],[x,.067,0],pick(old,i+index))
    m.pop().pop()
  }
  m.cylinder(0,4.311,0,.332,.32,.078,16,color)
  m.cylinder(0,4.395,0,.323,.36,.09,16,0xcbba9c)
  m.push(0,4.44,0)
  capital(m,index)
  m.pop().pop()
}

// Fractured stone shelf below the straight modern retaining wall. Neighboring
// facets share a deterministic grid, so the colour changes follow the relief.
function bank(m:MeshBuilder,left:number,right:number,base:number,top:number,seed:number) {
  const nx=Math.ceil((right-left)/.72), ny=Math.ceil((top-base)/.41)
  const p=(i:number,j:number):V3 => {
    const k=i*8.47+j*11.91+i*j*.86+seed
    return [
      left+(right-left)*(i+(i>0 && i<nx ? .23*sin(k) : 0))/nx,
      base+(top-base)*(j+(j>0 && j<ny ? .23*cos(2.7*k) : 0))/ny,
      .113+.074*sin(k*3.6)+.083*cos(i*.73)+.031*cos(j)
    ]
  }
  for (let j=0;j<ny;j++) for (let i=0;i<nx;i++) {
    const a=p(i,j), b=p(i+1,j), c=p(i+1,j+1), d=p(i,j+1)
    const k=i*17+j*31+seed+i*j*3
    const color=pick(j>ny*.65 ? rubble : ochre,k)
    m.tri(a,b,c,color)
    m.tri(c,d,a,k%3===0 ? pick(ochre,k+3) : color)
    // Rough fragments in the friable upper layer, with fewer below it.
    if (j>ny*.61 || k%7===0) {
      const x=(a[0]+c[0])*.5,y=(a[1]+c[1])*.5
      const z=(a[2]+c[2])*.5
      m.box(x,y,z,.34+.13*sin(7*k),.25+.085*cos(k),.25+.12*cos(k*2.4),
        pick(rubble,k*5),.26*sin(k),.17*cos(k),.21*sin(k*2.7))
    }
  }
}

function frontage(m:MeshBuilder) {
  m.push(-5.65,0,0,pi/2)
  m.box(0,1.58,-.67,20.3,4.39,1.28,0x72533e)
  bank(m,-10,-8.14,.16,3.79,1)
  bank(m,-4.42,-3.99,.16,3.79,2)
  bank(m,-3.99,-1.1,2.21,3.79,3)
  bank(m,-1.1,10,.16,3.79,4)
  // Broken ledges and small courses at the top of the cut.
  for (let j=0;j<31;j++) {
    const x=-9.59+.642*j
    m.box(x,3.582+.11*cos(j),.193,.69,.411+.1*sin(j*4),.46,pick(rubble,j*7),
      .082*cos(j),.14*sin(j),.09*cos(j*3))
  }
  for (const x of [2.86,3.97,6.52]) for (const y of [1.84,2.42]) {
    m.box(x,y,.29,.166,.252,.034,0x68513d)
    m.box(x,y+.14,.24,.356,.095,.24,0xb89978)
  }
  for (let j=0;j<8;j++) {
    const x=(j-3.5)*2.5
    m.box(x,4.87,-.37,2.485,2.53,.825,pick([0xac9880,0xb7a48d,0xb9a58a],j))
  }
  m.box(0,6.2,-.36,20.12,.16,.96,cream)
  m.box(0,6.88,-.13,20.05,.062,.062,iron)
  for (let j=-7;j<=7;j++) m.box(j*1.384,6.58,-.13,.056,.65,.056,iron)

  // One arched shop threshold and a lower square opening beside it.
  m.push(-6.27,.235,.015)
  m.box(0,1.82,.095,3.74,3.46,.145,0x956e52)
  for (const s of [-1,1]) {
    for (let i=0;i<4;i++) {
      m.box(s*1.457,.235+.464*i,.487,.673,.454,.902+.09*cos(i*1.4),pick(rubble,i+s+3))
    }
  }
  m.push(0,1.84,0)
  arch(m,1.119,1.105,.581,1.02,.09,11,rubble)
  for (let j=0;j<11;j++) {
    const a=pi*j/11,b=pi*(j+1)/11
    m.tri([0,0,.181],[1.12*cos(a),1.11*sin(a),.181],[1.12*cos(b),1.11*sin(b),.181],0x533a2a)
  }
  face(m,-1.12,1.12,-1.84,0,.181,0x543e2e)
  m.pop()
  m.box(0,.064,.79,2.48,.145,1.47,stone)
  m.pop()
  m.box(-2.55,2.21,.375,3.07,.49,.944,0xb18b6c)
  for (const x of [-3.84,-1.26]) m.box(x,1.07,.39,.36,1.93,.78,0xa68263)
  m.box(-2.46,.34,.65,2.79,.29,1.11,0xa68e72)
  m.box(-1.93,.72,.37,.68,.48,.75,stone)
  for (let j=0;j<12;j++) {
    const x=-.84+j*.873
    m.box(x,.31,.73,.69+.29*sin(j*8.3),.31+.09*cos(j),.8+.32*sin(j),pick(rubble,j),j*.27,.11,-.09)
  }
  m.pop()
}

function palm(m:MeshBuilder) {
  m.push(-4.68,0,8.12)
  m.cylinder(0,3.61,0,.169,.255,6.84,9,0x826246)
  for (let i=0;i<20;i++) {
    const r=.226-.003*i
    m.cylinder(0,.54+i*.329,0,r,r+.025,.13,8,0x926e4e)
  }
  for (let j=0;j<15;j++) {
    m.push(0,6.76,0,j*2.4)
    const h=1.24+.58*sin(j), length=1.56+.26*cos(j)
    for (let i=0;i<7;i++) {
      const p=(t:number,s:number):V3 => [
        .293*s*sin(pi*t),h*(2.18*t-1.91*t*t)-.17*Math.abs(s)*sin(pi*t),length*t
      ]
      const a=i/7,b=(i+1)/7
      for (const s of [-1,1]) {
        if (i<6) {
          if (s===1) m.tri(p(a,0),p(b,0),p(b,s),0x77824a)
          else m.tri(p(a,0),p(b,s),p(b,0),0x666e3e)
        }
        if (i>0) {
          if (s===1) m.tri(p(a,0),p(b,s),p(a,.82*s),0x717e41)
          else m.tri(p(a,0),p(a,.82*s),p(b,s),0x697341)
        }
      }
    }
    m.pop()
  }
  m.pop()
}

function southSteps(m:MeshBuilder) {
  // A short representation of the change in level toward HaYehudim.
  m.push(0,0,10.24,pi)
  m.box(0,2.59,-.4,13.48,6.28,.765,0x917960)
  ashlar(m,-6.74,6.74,.1,5.74,rubble)
  m.box(0,5.81,-.35,13.58,.17,.94,stone)
  m.pop()
  for (let i=0;i<19;i++) {
    const h=(i+1)*.169
    m.box(1.12+i*.325,.117+h/2,8.71,.329,h,2.61,pick(slabs,i))
    m.box(1.11+i*.325,.122+h,8.71,.347,.041,2.65,cream)
  }
  for (const z of [7.39,9.98]) {
    const a:V3=[.99,1.18,z], b:V3=[7.13,4.37,z]
    m.beam(a,b,.061,iron)
    for (let i=0;i<19;i+=3) m.box(1.12+i*.325,.729+i*.169,z,.058,1.01,.058,iron)
  }
  m.box(4.05,.38,7.18,6.37,.53,.31,stone)
}

function cardo(m:MeshBuilder) {
  m.push(0,0,0,-.07)
  paving(m,-5.79,.16,-10,10.3,.247,.93)
  paving(m,.15,7.23,-10,10.3,.115,1.16)
  for (let j=0;j<20;j++) {
    m.box(.224,.176,j-9.5,1.069,.159,.985,pick(old,j))
    m.box(.723,.26,j-9.5,.036,.009,.98,0xc19d54)
  }
  for (let j=0;j<5;j++) column(m,j)
  frontage(m)
  southSteps(m)
  palm(m)
  for (let j=0;j<14;j++) {
    const z=-8.7+.611*j
    m.sphere(-5.01+.17*sin(j),.46,z,.38,.32+.128*cos(j),.35,pick([0x667041,0x85824c,0x6b713e],j),5)
  }
  m.pop()
}
