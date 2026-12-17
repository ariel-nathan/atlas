import type {MeshBuilder, V3} from '../../mesh.ts'
import type {District} from '../types.ts'

const {PI, cos, sin} = Math
const turn = 2*PI
const stone=0xc7af8d, sand=0xd3bd9b, cream=0xe0cbae, rose=0xc8886c, shade=0xa38c72
const dark=0x393638, iron=0x433d39, gold=0xcda04b, onyx=0xb9b3a4
const metal=0x69798a, seam=0x455362, edge=0x8996a4
const masonry=14 // Existing lighting.wgsl ashlar material

function point(a:number, r:number, y:number):V3 {
  return [sin(a)*r,y,cos(a)*r]
}

function radial(m:MeshBuilder, a:number, r:number) {
  m.push(...point(a,r,0),a)
}

// Joined courses are uncapped so even the finer mouldings have no buried discs.
type Course = [height:number, radius:number, colour:number]
function profile(m:MeshBuilder, n:number, y:number, r:number, courses:Course[]) {
  for (const [h,t,c] of courses) {
    for (let i=0;i<n;i++) {
      const a=turn*i/n,b=turn*((i+1)%n)/n
      m.quad(point(a,r,y),point(b,r,y),point(b,t,h),point(a,t,h),c)
    }
    y=h
    r=t
  }
}

function panel(m:MeshBuilder,x:number,y:number,z:number,w:number,h:number,c:number) {
  const l=x-w/2,r=x+w/2
  m.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],c)
}

function sector(m:MeshBuilder,r:number,a:number,b:number,c:number) {
  const p=(t:number):V3=>[r*cos(t),r*sin(t),0]
  m.tri([0,0,0],p(a),p(b),c)
}

// A recessed centre, bevelled returns and alternating arch stones. The same
// moulding continues down both jambs, or closes into a ring for the oculi.
function arch(m:MeshBuilder,r:number,h:number,trim:number,depth:number,
              fill:number,accent=rose,n=8) {
  const face=(radius:number,t:number,z:number):V3=>[radius*cos(t),h+radius*sin(t),z]
  const steps=h?n:2*n
  for (let i=0;i<steps;i++) {
    const a=i*PI/n,b=(i+1)*PI/n
    const u=face(r,a,0),v=face(r,b,0),p=face(r,a,depth),q=face(r,b,depth)
    m.tri([0,h,0],u,v,fill)
    m.quad(u,p,q,v,shade)
    m.quad(p,face(r+trim,a,depth),face(r+trim,b,depth),q,i%2?cream:accent)
    m.quad(face(r+trim,a,depth),face(r+trim*1.12,a,-.12),
      face(r+trim*1.12,b,-.12),face(r+trim,b,depth),sand)
  }
  if (!h) return
  panel(m,0,0,0,r*2,h,fill)
  for (const s of [-1,1]) {
    const x=r*s
    m.box(x+s*trim/2,h/2,(depth-.12)/2,trim,h,depth+.12,sand)
  }
  m.box(0,-.055,depth/2,2*(r+trim)+.16,.11,depth+.23,cream)
}

function windowBay(m:MeshBuilder,r:number,h:number) {
  arch(m,r,h,.24,.21,onyx)
  for (let i=-1;i<=1;i++) {
    const x=r*i*.56
    panel(m,x,0,.019,.049,h+Math.sqrt(r*r-x*x)-.02,iron)
  }
  for (let i=1;i<=4;i++) panel(m,0,i*h/4,.023,2*r,.048,iron)
}

function cross(m:MeshBuilder,h:number,scale:number) {
  m.push(0,h,0)
  m.box(0,.63*scale,0,.085*scale,1.32*scale,.085*scale,iron)
  m.box(0,.78*scale,0,1.02*scale,.078*scale,.078*scale,iron)
  m.sphere(0,0,0,.18*scale,.18*scale,.18*scale,gold,8)
  m.pop()
}

function cone(m:MeshBuilder) {
  // The weathered sheet courses break joint on alternating meridians.
  const panels=[0x72808f,0x788794,0x6c7e91,0x748697,metal,0x708393]
  const radius=8.85, eave=22.68, rise=9.12
  const sheet=(a:number,t:number):V3=>point(a,radius*(1-t),eave+rise*t)
  for (let i=0;i<48;i++) {
    const a=i*turn/48,b=(i+1)*turn/48
    for (let j=0;j<9;j++) {
      const t=j===0?0:(j-.5*(i%2))*.103
      const u=j===8?.89:(j+1-.5*(i%2))*.103
      const p=sheet(a,t),q=sheet(b,t)
      m.quad(p,q,sheet(b,u),sheet(a,u),panels[(i*7+j*5+i*j)%panels.length])
      if (j>0) {
        p[1]+=.018
        q[1]+=.018
        m.quad(p,q,sheet(b,t+.006),sheet(a,t+.006),seam)
      }
    }
    const ridge=(t:number):V3=>point(a,(radius+.028)*(1-t),eave+rise*t+.045*(1-t))
    m.quad(sheet(a-.005,0),ridge(0),ridge(.89),sheet(a-.005,.89),edge)
    m.quad(ridge(0),sheet(a+.005,0),sheet(a+.005,.89),ridge(.89),seam)
  }
  profile(m,24,30.44,1.18,[
    [30.62,1.24,seam],[30.72,1.27,seam],[31.9,.08,edge],[31.99,0,gold]
  ])
  for (let i=0;i<4;i++) {
    radial(m,i*PI/2,2.89)
    m.box(0,28.69,0,.89,1.18,1.02,0x684b40)
    panel(m,0,28.35,.519,.68,.83,dark)
    for (let j=0;j<6;j++) panel(m,0,28.39+.123*j,.532,.68,.05,0x855d49)
    m.cylinder(0,29.58,0,.04,.92,.69,4,edge,PI/4)
    m.sphere(0,29.94,0,.08,.12,.08,gold,4)
    m.pop()
  }
  cross(m,32,1.2)
  m.push(0,32.94,0)
  for (let i=0;i<12;i++) {
    const a=i*PI/6,b=(i+1)*PI/6
    m.beam([.4*cos(a),.4*sin(a),0],[.4*cos(b),.4*sin(b),0],.045,iron)
  }
  m.pop()
}

function turret(m:MeshBuilder) {
  m.push(0,0,0,PI/8)
  m.material=masonry
  profile(m,8,-1.1,1.73,[
    [.64,1.73,shade],[.83,1.61,sand],[10.21,1.61,stone],
    [10.46,1.68,cream],[10.69,1.46,cream],[19.33,1.46,sand]
  ])
  m.material=0
  profile(m,8,19.33,1.46,[
    [19.51,1.57,cream],[19.71,1.44,stone],[21.8,1.44,stone],
    [22,1.6,cream],[22.18,1.44,sand],[22.91,1.31,sand],
    [23.14,1.32,cream],[23.32,1.22,rose],[23.66,1.02,cream],
    [23.84,.91,rose],[24.15,.74,cream],[24.32,.64,rose],
    [24.71,.42,cream],[24.94,.44,stone],[25.52,.08,cream]
  ])
  m.pop()
  m.sphere(0,25.57,0,.135,.165,.135,stone,6)
  for (let i=-2;i<=2;i++) {
    radial(m,i*PI/4,1.35)
    if (i%2===0) {
      panel(m,0,i===0?4.1:6.7,.15,.21,1.22,iron)
      panel(m,0,i===0?13.1:15.2,.012,.19,1.04,dark)
    }
    panel(m,0,20.13,.015,.46,1.07,0x605244)
    for (const s of [-1,1]) m.box(.29*s,20.67,.021,.11,1.16,.17,cream)
    m.box(0,21.25,.026,.75,.13,.18,cream)
    m.box(0,20.075,.026,.76,.12,.19,sand)
    m.pop()
  }
  for (let i=0;i<4;i++) {
    radial(m,i*PI/2,1.28)
    m.box(0,22.51,0,.81,.84,.29,sand)
    m.tri([-.41,22.9,.147],[.41,22.9,.147],[0,23.39,.147],cream)
    for (const s of [-1,1]) m.beam([0,23.4,.05],[s*.48,22.88,.05],.31,stone,.1)
    panel(m,0,22.29,.161,.33,.39,dark)
    m.push(0,22.68,.161)
    for (let j=0;j<5;j++) sector(m,.165,j*PI/5,(j+1)*PI/5,dark)
    m.pop().pop()
  }
}

function rotunda(m:MeshBuilder) {
  m.material=masonry
  profile(m,48,-1.16,9.33,[
    [.85,9.33,shade],[1.14,9.14,sand],[4.05,9.14,stone],[4.26,9.32,sand],
    [4.43,9.14,cream],[10.29,9.14,stone],[10.47,9.36,sand],[10.68,9.36,cream],
    [10.68,8.43,shade],[19.57,8.43,sand]
  ])
  m.material=0
  profile(m,48,19.57,8.43,[
    [19.69,8.61,stone],[19.91,8.61,cream],[19.91,7.89,shade],[22.04,7.89,dark],
    [22.04,8.57,shade],[22.34,8.57,sand],[22.5,8.83,cream],[22.68,8.85,seam]
  ])

  for (let i=0;i<4;i++) {
    const axis=i*PI/2
    radial(m,axis+PI/4,8.85)
    turret(m)
    m.pop()
    radial(m,axis,8.37)
    m.box(0,16.42,.03,.74,11.59,.55,cream)
    for (let j=0;j<3;j++) {
      const d=.82-j*.14,y=11+2.81*j
      m.box(0,y+1.36,d/2-.05,.98-.11*j,2.82,d,sand)
      m.box(0,y+2.72,d/2-.04,1.02-.11*j,.15,d+.09,cream)
    }
    if (i%2) {
      m.material=masonry
      m.box(0,5.17,.73,.88,12.08,.87,sand)
      m.material=0
      m.box(0,10.57,.78,1,.19,1.04,cream)
    }
    m.pop()

    for (const s of [-1,1]) {
      const bay=axis+s*PI/8
      radial(m,bay,8.46)
      m.push(0,14.23,0)
      windowBay(m,.65,2.15)
      m.pop().pop()
      for (let j=-2;j<=2;j++) {
        radial(m,bay+j*.111,8.27)
        m.box(0,20.97,0,.24,2.21,.46,sand)
        m.box(0,21.93,0,.36,.21,.52,cream)
        m.pop()
      }
      if (i%2) for (const a of [-.104,.104]) {
        radial(m,bay+a,9.16)
        m.push(0,7.65,0)
        arch(m,.44,0,.19,.14,0x564d47,stone,6)
        panel(m,0,-.36,.01,.055,.72,shade)
        panel(m,0,-.024,.015,.72,.05,shade)
        m.pop().pop()
      }
    }
  }
  cone(m)
}

// Gabled projections run along local Z, away from the rotunda.
function gable(m:MeshBuilder,z:number,end:number,w:number,y:number,rise:number) {
  const ridge:V3=[0,y+rise,end]
  m.material=masonry
  m.box(0,(y-1.1)/2,(z+end)/2,w*2,y+1.1,end-z,sand)
  m.tri([-w,y,end],[w,y,end],ridge,sand)
  m.material=0
  const over=w+.16
  for (const s of [-1,1]) {
    const foot:V3=[s*over,y,end+.06],peak:V3=[0,y+rise+.1,end+.06]
    const a:V3=[s*over,y,z],b:V3=[0,y+rise+.1,z]
    if (s>0) m.quad(foot,a,b,peak,metal)
    else m.quad(peak,b,a,foot,metal)
    m.beam(foot,peak,.19,cream,.24)
    m.box(s*(w+.027),y-.095,(z+end)/2,.32,.23,end-z+.16,cream)
    for (let j=1;j<end-z;j++)
      m.beam([0,y+rise+.11,end-j],[s*over,y+.014,end-j],.048,seam)
  }
}

function portal(m:MeshBuilder) {
  const sill=.66, spring=3.36, r=1.21
  // Four panels across the paired leaves, with a radial iron fanlight.
  panel(m,0,sill,.03,2*r,spring-sill,0x4e362b)
  for (let col=0;col<4;col++) {
    const x=(col-1.5)*.59
    for (let row=0;row<3;row++) {
      panel(m,x,.77+.85*row,.045,.51,.75,0x896045)
      panel(m,x,.82+.85*row,.059,.43,.65,0x694838)
    }
  }
  m.box(0,2,.068,.056,2.69,.043,0x362c27)
  for (const s of [-1,1]) m.box(s*.112,1.71,.085,.061,.29,.09,gold)
  m.push(0,spring,.048)
  for (let j=0;j<12;j++) {
    const a=j*PI/12,b=(j+1)*PI/12
    sector(m,r,a,b,0x50606d)
    m.beam([.2*cos(a),.2*sin(a),.02],[r*cos(a),r*sin(a),.02],.044,iron)
    m.beam([.21*cos(a),.21*sin(a),.02],[.21*cos(b),.21*sin(b),.02],.052,iron)
  }
  m.box(0,0,.028,2*r,.088,.069,iron)
  m.pop()

  // Each successive archivolt projects further over its corresponding shaft.
  const arc=(a:number,d:number,z:number):V3=>[d*cos(a),spring+d*sin(a),z]
  for (let j=0;j<4;j++) {
    const d=r+j*.337,z=.21+j*.171
    for (let k=0;k<19;k++) {
      const a=k*PI/19,b=(k+1)*PI/19
      const colour=k%2?(j%2?sand:cream):rose
      m.quad(arc(a,d,.014),arc(a,d,z),arc(b,d,z),arc(b,d,.014),shade)
      m.quad(arc(a,d,z),arc(a,d+.282,z),arc(b,d+.282,z),arc(b,d,z),colour)
      m.quad(arc(a,d+.282,z),arc(a,d+.337,z-.056),
        arc(b,d+.337,z-.056),arc(b,d+.282,z),cream)
      if (j===3) m.quad(arc(a,d+.337,z-.056),arc(a,d+.337,-.03),
        arc(b,d+.337,-.03),arc(b,d+.337,z-.056),sand)
    }
  }
  m.material=masonry
  m.box(0,-.39,4.44,9.2,1,9.1,0xb9a68d)
  m.material=0
  for (let i=0;i<4;i++) {
    const top=sill-i*.14,half=1.53+i*.42,d=.98+i*.37
    m.box(0,top-.131,d/2,2*half,.12,d,stone)
    m.box(0,top-.036,d/2+.024,2*half+.09,.072,d+.05,cream)
  }
  for (const s of [-1,1]) {
    m.box(s*1.85,2.02,.125,1.26,2.67,.22,sand)
    for (let k=0;k<4;k++) panel(m,s*1.85,1.12+k*.58,.243,1.26,.26,rose)
    for (let j=0;j<3;j++) {
      m.push(s*(1.474+.368*j),0,.29+j*.174)
      profile(m,8,.34,.247,[
        [1.21,.247,stone],[1.29,.21,cream],[1.38,.225,stone],[1.43,.158,cream],
        [3.01,.158,j===1?stone:0xd5a684],[3.04,.186,cream],[3.27,.25,sand]
      ])
      m.box(0,3.29,0,.48,.12,.47,cream)
      m.pop()
    }
    m.box(s*3.16,3.4,.14,1.35,.19,.4,cream)
    m.push(s*3,1.92,.02)
    arch(m,.22,.73,.16,.16,dark,rose,6)
    m.pop()
    m.box(s*3.91,5.15,.15,.53,10.46,.62,stone)
    for (const y of [.96,1.17,3.39,9.93]) m.box(s*3.91,y,.16,.64,.109,.71,cream)
  }
}

function planter(m:MeshBuilder,x:number,z:number,h:number) {
  m.push(x,.11,z)
  m.cylinder(0,.23,0,.315,.202,.46,8,0x995b40)
  m.cylinder(0,.44,0,.34,.34,.09,8,0xb06f4a)
  m.cylinder(0,(h+.38)/2,0,.041,.054,h-.38,5,0x624a35)
  m.sphere(0,h,0,.44,.435,.45,0x506037,6)
  m.sphere(.124,h+.103,.05,.36,.34,.35,0x798347,6)
  m.pop()
}

function cypress(m:MeshBuilder,x:number,z:number,h:number) {
  m.push(x,.11,z)
  m.cylinder(0,.22,0,.45,.506,.44,8,stone)
  m.cylinder(0,.45,0,.48,.48,.1,8,cream)
  m.cylinder(0,.86,0,.085,.12,1,6,0x584735)
  profile(m,8,1,.14,[
    [h*.27,.52,0x3c4736],[h*.57,.61,0x49573b],
    [h*.79,.37,0x536541],[h,0,0x63714a]
  ])
  for (let j=0;j<6;j++) {
    const a=PI*j/3
    m.cylinder(.41*sin(a),h*(.43+.03*(j%3)),.41*cos(a),.041,.317,h*.31,6,
      j%2?0x435237:0x4b5e42,a,.12)
  }
  m.pop()
}

function westCourt(m:MeshBuilder) {
  m.push(1.16,0,0)
  gable(m,5.7,13.14,4.13,10.42,3.1)
  m.push(0,0,13.14)
  m.box(0,6.3,.043,8.36,.174,.23,cream)
  for (let i=-1;i<=1;i++) {
    m.push(i*1.18,6.93,.026)
    windowBay(m,.361,i===0?1.92:1.42)
    m.pop()
  }
  cross(m,13.55,.83)
  portal(m)
  for (const s of [-1,1]) {
    planter(m,s*2.98,1.04,1.28)
    planter(m,s*3.87,1.53,.74)
    planter(m,s*3.54,2.42,.96)
  }
  m.pop()
  cypress(m,-4.04,17.21,4.95)
  cypress(m,4.05,20.4,6.35)
  m.pop()
}

function choir(m:MeshBuilder) {
  m.push(0,0,0,PI)
  gable(m,5.4,15.8,5.18,11.37,2.9)
  for (const s of [-1,1]) {
    m.push(s*5.19,6.47,12.9,s*PI/2)
    windowBay(m,.72,2.58)
    m.pop()
    m.box(s*5.12,8.38,15.4,.65,6.05,.64,cream)
  }
  m.push(0,0,15.55)
  m.material=masonry
  profile(m,24,4.27,4.87,[[10.16,4.87,sand],[10.32,4.99,cream]])
  m.material=0
  profile(m,24,10.32,4.99,[
    [10.45,4.99,stone],[10.45,4.67,shade],[11.28,4.67,shade],
    [11.28,5,cream],[11.5,5,sand],[11.7,4.76,cream],[12.23,0,stone]
  ])
  for (let i=-8;i<=8;i++) {
    radial(m,i*PI/17,4.81)
    m.box(0,10.88,0,.22,.93,.36,cream)
    m.pop()
  }
  for (let i=-3;i<=3;i++) {
    radial(m,i*PI/8,4.88)
    m.push(0,6.58,0)
    if (i%2===0) windowBay(m,.55,2.22)
    else arch(m,.365,2,.14,.14,stone,cream,6)
    m.pop().pop()
  }
  m.pop()

  // Low, splayed east end and a three-light oriel over the street corner.
  const base=[[8.32,7.8],[7.05,25.46],[5.71,26.58],[-1.17,23.32],
    [-9.56,16.63],[-9.75,7.8]]
  m.material=masonry
  for (let i=0;i<base.length;i++) {
    const [x,z]=base[i],[xx,zz]=base[(i+1)%base.length]
    m.quad([xx,-1.2,zz],[x,-1.2,z],[x,5.83,z],[xx,5.83,zz],stone)
    m.tri([0,5.83,13],[xx,5.83,zz],[x,5.83,z],shade)
    m.beam([x,5.89,z],[xx,5.89,zz],.21,cream,.32)
  }
  m.material=0
  m.push(6.43,0,25.78,.72)
  m.push(0,0,0,PI/8)
  profile(m,8,2.25,.08,[
    [2.33,.51,shade],
    [2.76,.74,cream],[3.03,.74,stone],[3.4,1.08,cream],
    [3.57,1.08,sand],[3.69,1.19,cream],[4.96,1.19,sand],
    [5.04,1.29,cream],[5.3,1.03,stone],[5.53,.66,cream],[5.64,0,sand]
  ])
  m.pop()
  for (let i=-1;i<=1;i++) {
    radial(m,i*PI/4,1.106)
    panel(m,0,3.85,0,.41,.88,dark)
    for (const x of [-.096,.096]) panel(m,x,3.85,.01,.033,.88,shade)
    for (let j=1;j<4;j++) panel(m,0,3.85+j*.22,.02,.41,.028,shade)
    m.pop()
  }
  m.pop()
  m.push(-9.66,0,11.97,-PI/2+.0215)
  for (let j=-1;j<=1;j++) for (let i=0;i<2;i++) {
    m.push(j*1.36,1.44+i*1.59,.02)
    arch(m,.34,i===1&&j===0 ? 1.23 : .76,.145,.18,0x5d5550,stone,6)
    m.pop()
  }
  m.pop().pop()
}

function basilica(m:MeshBuilder) {
  const old=m.material
  // Local +Z points toward the courtyard, just north of due west.
  m.push(0,0,0,-PI/2-.025)
  rotunda(m)
  westCourt(m)
  choir(m)
  m.pop()
  m.material=old
}

// The four broad faces of the campanile are separated by narrower chamfers.
function shaft(m:MeshBuilder,y:number,r:number,courses:Course[]) {
  const corner=(a:number,s:number,d:number,h:number):V3=>
    [d*(sin(a)+s*.616*cos(a)),h,d*(cos(a)-s*.616*sin(a))]
  for (const [top,t,c] of courses) {
    for (let j=0;j<4;j++) {
      const a=j*PI/2,b=(j+1)*PI/2
      m.quad(corner(a,-1,r,y),corner(a,1,r,y),corner(a,1,t,top),corner(a,-1,t,top),c)
      m.quad(corner(a,1,r,y),corner(b,-1,r,y),corner(b,-1,t,top),corner(a,1,t,top),c)
    }
    y=top
    r=t
  }
}

function balcony(m:MeshBuilder) {
  for (let i=0;i<4;i++) {
    m.push(0,0,0,i*PI/2)
    for (const corner of [false,true]) {
      const radius=corner ? 3.53 : 3.09, half=corner ? .84 : 1.91
      radial(m,corner?PI/4:0,radius)
      for (const y of [25.61,26.31,26.52]) m.box(0,y,0,2*half,.044,.044,iron)
      const poles=corner?3:6
      for (let j=0;j<poles;j++) {
        const x=(2*j/poles-1)*half
        panel(m,x,25.51,0,.046,1.02,iron)
        m.push(x,0,0,PI/2)
        panel(m,0,25.51,0,.04,1.02,iron)
        m.pop()
        m.beam([x,24.52,-.48],[x,25.16,0],.157,stone)
      }
      m.pop()
    }
    m.pop()
  }
}

function clockDial(m:MeshBuilder) {
  m.push(0,30.76,2.08)
  m.cylinder(0,0,0,1.01,1.036,.126,20,iron,0,PI/2)
  m.cylinder(0,0,.084,.898,.92,.072,20,0xefe3c8,0,PI/2)
  for (let i=0;i<12;i++) {
    m.push(0,0,0,0,0,i*PI/6)
    panel(m,0,.695,.136,i%3 ? .055 : .104,.173,iron)
    m.pop()
  }
  // A fixed decorative reading. The mesh does not know simulation time.
  m.beam([0,0,.166],[-.439,.245,.166],.081,iron)
  m.beam([0,0,.174],[.536,.479,.174],.055,iron)
  m.cylinder(0,0,.21,.085,.085,.09,8,gold,0,PI/2)
  m.pop()
}

function bellFace(m:MeshBuilder) {
  for (const y of [5.37,11.68,16.2]) {
    panel(m,0,y,2.76,.258,.96,dark)
    m.box(0,y-.054,2.765,.511,.124,.153,cream)
  }
  m.push(0,20.65,2.76)
  arch(m,.62,1.76,.26,.145,dark,stone)
  for (let i=0;i<10;i++) m.box(0,.11+i*.17,.035,1.21,.073,.091,0x706658,0,-.34)
  m.pop()
  for (const s of [-1,1]) {
    m.push(s*.53,25.68,2.39)
    arch(m,.303,1.05,.15,.118,dark,stone,6)
    m.pop()
  }
  m.push(0,0,2.42)
  m.box(0,27.38,0,3.24,.143,.32,stone)
  m.box(0,27.99,-.19,2.58,1.03,.63,sand)
  m.tri([-1.32,28.49,.126],[1.32,28.49,.126],[0,29.78,.126],cream)
  for (const s of [-1,1]) {
    m.beam([0,29.81,-.16],[s*1.42,28.41,-.16],.74,stone,.173)
    m.box(1.21*s,28.45,.055,.49,.155,.419,cream)
  }
  for (let i=-2;i<=2;i++)
    m.box(.26*i,29.35-.242*Math.abs(i),.163,.136,.136,.079,shade,0,0,PI/4)
  m.push(0,27.63,.145)
  arch(m,.264,.775,.122,.07,0x51453d,sand,6)
  m.pop().pop()
  clockDial(m)
  radial(m,PI/4,2.34)
  panel(m,0,30.24,.005,.336,.79,dark)
  m.pop()
}

function finial(m:MeshBuilder) {
  cross(m,35.37,1.17)
  m.push(0,36.8,0,-.49)
  m.sphere(.03,.194,0,.26,.164,.108,gold,7)
  m.sphere(.207,.386,0,.117,.15,.096,gold,6)
  m.tri([.28,.425,0],[.276,.357,0],[.434,.381,0],0xc88635)
  m.tri([-.083,.14,0],[-.415,.255,0],[-.36,.52,0],gold)
  m.tri([-.083,.14,0],[-.244,.438,0],[-.065,.26,0],0xc88635)
  m.pop()
}

function campanile(m:MeshBuilder) {
  const old=m.material
  m.push(0,0,0,-.105)
  m.material=masonry
  shaft(m,-1.14,2.986,[
    [1.19,2.986,shade],[1.46,2.74,cream],[9.87,2.74,stone],
    [10.01,2.81,sand],[10.16,2.74,cream],[18.86,2.74,sand],
    [19,2.85,cream],[19.14,2.74,stone],[24.87,2.74,stone]
  ])
  m.material=0
  shaft(m,24.87,2.74,[
    [25.2,3.1,shade],[25.42,3.17,cream],[25.52,3.17,sand],[25.52,2.373,shade],
    [27.22,2.373,sand],[27.36,2.46,cream],[28.53,2.22,sand],[29.24,2.05,cream],
    [31.92,2.05,sand],[32.08,2.17,cream],[32.18,2.17,stone],[32.24,1.67,sand]
  ])
  balcony(m)
  for (let i=0;i<4;i++) {
    m.push(0,0,0,i*PI/2)
    bellFace(m)
    m.pop()
  }
  profile(m,24,32.09,1.62,[
    [32.15,2.09,sand],
    [32.49,2.13,cream],[33.27,2.037,sand],[33.86,1.83,stone],
    [34.38,1.46,sand],[34.74,1.01,cream],[34.98,.43,stone],
    [35.23,.148,sand],[35.42,.082,gold]
  ])
  finial(m)
  m.pop()
  m.material=old
}

const sail=0xe6decc, spar=0x987052, teak=0x74513a, casing=0x476267

function sweeps(m:MeshBuilder) {
  // The shaft tilts gently up, giving the lower tips room over the taper.
  m.push(0,14.37,3.23,0,-.115)
  m.cylinder(0,0,-.56,.205,.205,1.83,12,iron,0,PI/2)
  m.cylinder(0,0,0,.43,.43,.47,12,casing,0,PI/2)
  const inner=2.18, length=9.45-inner
  for (let i=0;i<4;i++) {
    m.push(0,0,0,0,0,.67+i*PI/2)
    m.box(0,4.78,0,.185,9.34,.18,spar)
    m.box(0,2.62,.03,.26,4.94,.232,sail)
    for (const h of [.62,1.8,3.34,4.91])
      m.box(0,h,.024,.292,.12,.266,casing)
    // Narrow leading lattice and wider shutter rack. The open louvres let
    // light through the two half-bays between each successive pair of rails.
    for (const x of [-.56,-.32,.46,1.02])
      m.box(x,inner+length/2,0,.056,length,.085,sail)
    for (let j=0;j<=11;j++) {
      const y=inner+length*j/11
      m.box(.23,y,.066,1.66,.069,.097,sail)
      if (j===11) break
      for (const t of [.25,.75]) {
        const h=y+length*t/11
        m.box(.23,h,-.028,1.57,.225,.031,j%3?sail:0xcbc8b8,0,1.19)
      }
    }
    m.pop()
  }
  m.cylinder(0,0,.244,.308,.34,.127,12,teak,0,PI/2)
  m.cylinder(0,0,.355,.149,.17,.16,8,sail,0,PI/2)
  m.pop()
}

function wagonCap(m:MeshBuilder) {
  m.cylinder(0,12.84,0,1.89,1.8,.19,32,teak)
  m.box(0,13.284,-.18,3.61,.74,4.28,spar)
  m.box(0,13.06,-.18,3.78,.17,4.43,teak)
  // Curved hood and turned-over trim at both gable ends.
  const archPoint=(i:number,z:number,r=1):V3=>
    [1.82*cos(i*PI/16)*r,13.65+1.69*sin(i*PI/16)*r,z]
  const colours=[0x907762,0x957d69,0x8e7561,0x9d8870]
  for (let i=0;i<16;i++) {
    m.quad(archPoint(i,-2.32),archPoint(i+1,-2.32),archPoint(i+1,1.96),
      archPoint(i,1.96),colours[i%4])
    for (const s of [-1,1]) {
      const z=s*2.14-.18, a=s>0?i:i+1, b=s>0?i+1:i
      m.tri([0,13.65,z],archPoint(a,z),archPoint(b,z),i%3?spar:0x906646)
      m.beam(archPoint(a,z,1.018),archPoint(b,z,1.018),.16,sail,.105)
    }
  }
  for (const s of [-1,1]) {
    m.box(s*1.821,13.65,-.18,.142,.119,4.51,sail)
    m.beam([s*1.49,13.11,2],[s*.31,14.13,2],.116,teak)
  }
  m.box(0,14.145,2,.76,.62,.18,casing)
  m.box(0,13.654,-2.35,.81,1.175,.088,teak)
  m.box(0,13.684,-2.413,.65,1.041,.058,casing)
  // Twin outriggers carry the small six-bladed fan across the main axis.
  for (const s of [-1,1]) {
    const x=s*.43
    m.beam([x,13.15,-2.2],[x,16.42,-3.48],.106,sail)
    m.beam([x,14.94,-1.15],[x,16.42,-3.48],.11,sail)
    m.beam([x,13.13,-2.23],[x,15.15,-.86],.103,teak)
    m.beam([x,14.16,-2.6],[x,15.31,-1.74],.067,spar)
  }
  m.box(0,16.4,-3.48,1.36,.139,.136,casing)
  m.push(.73,16.4,-3.48,PI/2)
  for (let i=0;i<6;i++) {
    m.push(0,0,0,0,0,.21+i*turn/6)
    m.box(0,.62,0,.069,1.13,.07,teak)
    m.box(.08,.845,0,.327,.739,.05,sail,.52)
    m.box(.08,1.141,.012,.346,.092,.061,spar,.52)
    m.pop()
  }
  m.cylinder(0,0,0,.137,.177,.23,8,casing,0,PI/2)
  m.pop()
}

function millWindows(m:MeshBuilder) {
  for (const a of [0,PI]) {
    radial(m,a,3.211)
    m.push(0,.219,0)
    arch(m,.623,1.9,.194,.157,dark,stone,9)
    for (let i=0;i<8;i++)
      panel(m,(i-3.5)*.15,.01,.021,.145,1.8,i%3?teak:0x81583b)
    for (const h of [.28,1.55,1.84]) m.box(0,h,.056,1.204,.09,.055,iron)
    m.box(.437,.9,.063,.077,.27,.071,0xb09969)
    for (let i=1;i<6;i++) {
      const t=i*PI/6
      m.beam([0,1.9,.063],[.607*cos(t),1.9+.607*sin(t),.063],.038,casing)
    }
    m.pop().pop()
  }
  for (const [y,az] of [[3.96,PI/2],[7.07,0],[10.19,PI/2]]) {
    for (let i=0;i<2;i++) {
      radial(m,az+i*PI,3.225-(y-3.05)*.15625)
      m.push(0,y,0,0,-.155)
      panel(m,0,0,0,.722,1.181,0x3d4544)
      panel(m,0,.012,.026,.049,1.165,edge)
      for (const h of [.393,.785]) panel(m,0,h,.029,.72,.04,edge)
      for (const s of [-1,1]) {
        m.box(s*.431,.59,-.022,.141,1.19,.228,sand)
        m.box(s*.341,.59,.048,.055,1.187,.058,casing)
      }
      m.box(0,1.262,-.028,1.082,.166,.253,cream)
      m.box(0,-.069,.021,1.142,.138,.361,shade)
      for (const h of [.021,1.158]) m.box(0,h,.051,.729,.056,.058,casing)
      m.pop().pop()
    }
  }
}

function montefiore(m:MeshBuilder) {
  const old=m.material
  m.material=masonry
  m.box(0,-.633,0,12.38,1.354,12.12,shade)
  profile(m,32,-.25,3.24,[
    [.279,3.24,stone],[.38,3.2,cream],[3.05,3.2,sand],
    [6.65,2.638,0xd4bfa2],[9.72,2.158,0xd9c3a3],[12.8,1.675,sand]
  ])
  m.material=0
  for (let i=0;i<32;i++) {
    const a=i*turn/32,b=(i+1)*turn/32
    for (let j=0;j<3;j++) {
      const r=3.12+.87*j
      m.quad(point(a,r,.111),point(a,r+.87,.111),point(b,r+.87,.111),
        point(b,r,.111),[0xc3b5a4,0xbfb09c,0xcaba9e,0xcbbba7][(i+3*j)%4])
    }
  }
  profile(m,32,.043,5.73,[[.111,5.73,stone]])
  // Low stone beds flank the paving. Each wall stops short of the paths.
  for (const s of [-1,1]) {
    m.push(-s*3.87,0,s*5.471,s===1?0:PI)
    m.material=masonry
    m.box(0,.299,0,4.21,.527,.94,stone)
    m.material=0
    m.box(0,.588,0,4.301,.116,1.024,cream)
    m.box(0,.647,0,3.898,.046,.716,0x5b493a)
    for (let j=0;j<9;j++) {
      const x=(j-4)*.391,r=.27+.046*((j*3+s+2)%5)
      m.sphere(x,.698,(j%2-.5)*.21,.349,r,.32,[0x6c793e,0x4a5e34,0x798246][j%3],6)
    }
    m.pop()
  }
  m.push(0,0,0,-1.29)
  millWindows(m)
  wagonCap(m)
  sweeps(m)
  for (const s of [-1,1]) {
    planter(m,s*1.69,3.555,1.05+s*.13)
    planter(m,s*4.423,-.87,.825)
  }
  m.pop()
  m.material=old
}

const patina=0x658779, casting=0x37534e, slate=0x495856
const longHouse=109.84, bay=longHouse/28, eastWall=2.49

// Each half of the pointed arch uses its own centre on the spring line.
function lancet(m:MeshBuilder,r:number,h:number,door:boolean,detail:boolean) {
  const glass=door?dark:0x4f605f, rise=r*1.38
  const limit=Math.acos(.48/1.48),steps=detail?4:3
  const knot=(j:number,s:number,d:number,z:number):V3=>{
    const t=limit*j/steps
    return [j===steps?0:s*((r+d)*cos(t)-r*.48*(1-cos(t))),
      h+(rise*1.057+d*1.203)*sin(t),z]
  }
  for (const s of [-1,1]) {
    for (let j=0;j<steps;j++) {
      const a=s===1?j:j+1,b=a+s
      const p=knot(a,s,0,.135),q=knot(b,s,0,.135)
      const u=knot(a,s,0,0),v=knot(b,s,0,0)
      const x=knot(a,s,.153,.135),y=knot(b,s,.153,.135)
      m.tri([0,h,0],u,v,glass)
      m.quad(u,p,q,v,shade)
      m.quad(p,x,y,q,j%2?cream:sand)
      m.quad(x,[x[0],x[1],-.05],[y[0],y[1],-.05],y,stone)
    }
    // Each jamb meets the wall, the sill and the arch, leaving three visible planes.
    const l=s*r+(s<0?-.153:0),u=l+.153
    panel(m,(l+u)/2,0,.135,.153,h,sand)
    m.quad([l,0,-.019],[l,0,.135],[l,h,.135],[l,h,-.019],shade)
    m.quad([u,0,.135],[u,0,-.019],[u,h,-.019],[u,h,.135],stone)
  }
  panel(m,0,0,0,2*r,h,glass)
  m.box(0,-.059,.05,2*r+.437,.119,.26,cream)
  panel(m,0,h-.014,.045,r*2,.054,casting)
  if (door) {
    for (const s of [-1,1]) {
      panel(m,s*r*.5,0,.022,r-.019,h-.035,teak)
      for (const t of [0,.44]) {
        panel(m,s*r*.5,t*h+.064,.033,r-.112,h*(t?.47:.39),0x593e30)
        panel(m,s*r*.5,t*h+.099,.045,r-.173,h*(t?.438:.358),0x81583e)
      }
    }
    m.box(r*.21,.965,.065,.062,.148,.055,gold)
    for (const s of [-1,1])
      m.beam([0,h,.064],[s*r*.64,h+rise*.66,.064],.038,casting)
  } else {
    for (let i=-2;i<=2;i++) {
      const t=Math.acos((Math.abs(.368*i)+.48)/1.48)
      panel(m,i*.368*r,0,.036,i%2?.027:.041,h+rise*1.057*sin(t),casting)
    }
    for (let i=1;i<4;i++) panel(m,0,h*i/4,.042,r*2,.033,casting)
    if (detail) for (let i=-1;i<=1;i++) {
      m.push(i*.676*r,.75*h,.071,0,0,PI/4)
      panel(m,0,-.046,0,.092,.092,patina)
      m.pop()
    }
  }
}

function houseBay(m:MeshBuilder,i:number) {
  const x=(i-13.5)*bay
  const windowAt=(x:number,y:number,z:number,r:number,h:number,door:boolean,back=false)=>{
    m.push(x,y,z,back?PI:0)
    lancet(m,r,h,door,!back)
    m.pop()
  }
  windowAt(x,.755,-5.527,.653,1.878,false,true)
  if (i<2||i>=26) {
    windowAt(x,.612,eastWall+.018,.756,1.982,false)
  } else if ((i-3)%3===0) {
    // Paired, smaller doors occupy the former shared bay of each group.
    for (const s of [-1,1]) windowAt(x+s*.758,.221,eastWall+.018,.423,1.95,true)
  } else {
    const dx=(i%3===2?1:-1)*.836
    windowAt(x+dx,.221,eastWall+.018,.531,2.036,true)
    windowAt(x-dx,.749,eastWall+.018,.573,1.87,false)
  }
}

// Slim cast-iron bands are visible from both sides of the covered walk.
function traceries(m:MeshBuilder,side:number) {
  function ironCurve(n:number,w:number,at:(u:number)=>[number,number]) {
    for (let j=0;j<n;j++) {
      const [x,y]=at(j/n),[a,b]=at((j+1)/n)
      const k=w/(2*Math.hypot(x-a,y-b)),dx=(b-y)*k,dy=(x-a)*k
      const p:V3=[x-dx,y-dy,0],q:V3=[x+dx,y+dy,0]
      const r:V3=[a+dx,b+dy,0],s:V3=[a-dx,b-dy,0]
      // The renderer draws both faces, so the paired scrolls share an
      // eastward normal with no duplicate coplanar surfaces.
      for (const v of [p,q,r,s]) v[0]*=side
      if (side===1) m.quad(p,q,r,s,casting)
      else m.quad(s,r,q,p,casting)
    }
  }
  ironCurve(7,.061,t=>[.068+1.49*t*t,2.465+(.883*(2*t-t*t))])
  ironCurve(12,.036,t=>{
    const a=turn*(t*1.24-.5),r=.282*(1-.765*t)
    return [.341+r*cos(a),3.044+r*sin(a)]
  })
  ironCurve(5,.037,t=>[.582+.38*t,3.17+.178*t*t])
}

function colonnade(m:MeshBuilder) {
  const portico=longHouse-.37,span=portico/28,tilt=.146
  m.box(0,3.637,4,portico+.31,.094,3.14,0x906f50,0,tilt)
  m.box(0,3.714,4,portico+.34,.065,3.169,patina,0,tilt)
  m.box(0,3.411,5.513,portico+.36,.168,.097,casting)
  m.box(0,3.478,5.556,portico+.389,.073,.057,0x77988a)
  m.box(0,3.337,5.118,portico+.166,.153,.149,casting)
  for (let i=0;i<=28;i++) {
    const x=(i-14)*span
    m.push(x,0,5.11)
    m.box(0,.243,0,.32,.26,.335,sand)
    profile(m,6,.373,.118,[
      [.555,.118,casting],[.659,.079,patina],[2.493,.07,casting],
      [2.559,.095,patina],[2.625,.077,casting],[3.136,.072,casting],
      [3.252,.144,patina],[3.365,.144,casting]
    ])
    if (i<28) traceries(m,1)
    if (i>0) traceries(m,-1)
    m.pop()
    m.box(x,3.544,4,.149,.124,3.102,teak,0,tilt)
    m.box(x,3.764,4,.044,.052,3.153,0x57776c,0,tilt)
    if (i<28) for (let j=1;j<4;j++) {
      const u=x+j*span/4
      // Folded standing seams meet the copper sheet on each side.
      m.push(u,3.744,4,0,tilt)
      for (const s of [-1,1]) m.quad([s*.024,0,-s*1.577],[0,.047,-s*1.577],
        [0,.047,s*1.577],[s*.024,0,s*1.577],s===1?0x7f9986:0x57776c)
      m.pop()
    }
  }
}

function dedication(m:MeshBuilder) {
  m.push(0,0,eastWall+.097)
  m.box(0,5.298,0,4.42,.374,.577,stone)
  m.box(0,5.897,0,3.982,1.252,.39,sand)
  m.box(0,5.936,.201,3.49,.919,.035,shade)
  m.box(0,5.943,.233,3.354,.816,.047,0xe2ccaa)
  m.box(0,6.58,0,4.157,.128,.51,cream)
  // The stone tablet is left unlettered at this scale.
  m.box(0,6.867,0,1.205,.56,.386,stone)
  m.box(0,7.158,0,1.357,.117,.489,cream)
  for (const s of [-1,1]) {
    m.box(s*1.869,5.879,.192,.199,1.193,.178,cream)
    m.box(s*.831,6.715,0,.574,.159,.433,sand)
  }
  for (let i=0;i<8;i++) {
    const ray=(a:number,r:number):V3=>[r*cos(a),6.87+r*sin(a),.201]
    const a=i*PI/4
    m.tri(ray(a,.215),ray(a+PI/8,.112),ray(a-PI/8,.112),casting)
    m.tri([0,6.87,.201],ray(a-PI/8,.112),ray(a+PI/8,.112),casting)
  }
  m.pop()
}

function roofline(m:MeshBuilder) {
  // Low hipped roof with raised tile laps, behind the toothed east parapet.
  const run=3.974,start=longHouse/2-.21,z0=-1.528
  const tile=(s:number,a:number,t:number):V3=>
    [a*(start-run*t),4.899+1.39*t,z0+s*run*(1-t)]
  for (const s of [-1,1]) {
    for (let j=0;j<13;j++) {
      const t=j/13,u=(j+1)/13
      m.quad(tile(s,-s,t),tile(s,s,t),tile(s,s,u),tile(s,-s,u),
        [0xab6146,0xb16349,0xb46950,0xb6684a][j%4])
      if (j) {
        const p=tile(s,-s,t),q=tile(s,s,t)
        p[1]+=.037
        q[1]+=.037
        m.quad(tile(s,-s,t),tile(s,s,t),q,p,0x8e4c36)
        m.quad(p,q,tile(s,s,t+.042),tile(s,-s,t+.042),0xbd7457)
      }
    }
    const top=tile(s,s,1)
    m.tri(tile(s,s,0),tile(-s,s,0),top,0xa76044)
    for (const d of [-1,1]) m.beam(tile(d,s,0),top,.138,0xbc7954)
  }
  m.box(0,6.317,z0,2*(start-run)+.13,.119,.189,0xc57b58)
  m.box(0,4.552,eastWall,.136+longHouse,.145,.318,shade)
  m.box(0,4.676,eastWall,.179+longHouse,.121,.405,cream)
  m.box(0,4.991,eastWall-.084,longHouse,.512,.408,sand)
  m.box(0,5.278,eastWall-.078,.04+longHouse,.104,.471,cream)
  m.box(0,4.875,-5.391,longHouse,.216,.355,sand)
  for (let i=-41;i<=41;i++) {
    if (Math.abs(i)<=1) continue
    const x=i*bay/3
    m.box(x,5.552,eastWall-.084,.721,.45,.404,i%3?stone:sand)
    m.box(x,5.804,eastWall-.084,.782,.091,.464,cream)
  }
  dedication(m)
}

function mishkenot(m:MeshBuilder) {
  const old=m.material
  m.push(0,0,0,PI/2-.003186)
  m.material=masonry
  m.box(0,-.66,0,longHouse,1.479,11.127,shade)
  m.box(0,2.447,-1.51,longHouse,4.893,8,stone)
  m.material=0
  for (const s of [-1,1]) {
    m.push(s*longHouse/2,0,-1.51,s*PI/2)
    m.box(0,4.885,-.151,8.136,.198,.455,sand)
    for (const x of [-1.656,1.656]) {
      m.push(x,.744,.019)
      lancet(m,.644,1.933,false,false)
      m.pop()
    }
    m.pop()
  }
  m.box(0,.102,4.01,longHouse-.039,.054,3.046,0xb9a78d)
  for (let i=0;i<28;i++) {
    houseBay(m,i)
    const x=(i-13.5)*bay
    m.box(x,.127,3.982,bay-.017,.014,3.007,i%3?0xd0bea5:0xc7b499)
    if (i%5===1) planter(m,x-.666,4.765,1.02+.17*(i%3))
  }
  roofline(m)
  colonnade(m)
  m.pop()
  m.material=old
}

const zion:District={
  id:'zion',name:'Mount Zion and Mishkenot Sha’ananim',issue:'ATLAS-0008',
  summary:'Across the Hinnom Valley from the conical roof of Dormition Abbey, the restored Montefiore Windmill stands uphill from the long stone guesthouse at Mishkenot Sha’ananim.',
  observations:[
    'Four stone turrets frame the abbey’s blue-grey cone.',
    'A six-bladed fan rises behind the windmill’s curved cap.',
    'Iron columns support a long copper canopy at the guesthouse.'
  ],
  landmarks:[
    {
      id:'dormition-abbey',name:'Dormition Abbey',lon:35.228991,lat:31.772155,
      clear:12,range:79,yaw:-2.39,
      note:'Four stone turrets frame the metal roof of the church dedicated in 1910. New onyx windows were installed during the renovation. Heights and courtyard planting are approximate.',
      build:basilica
    },
    {
      id:'dormition-tower',name:'Dormition bell tower',lon:35.228662,lat:31.771890,
      clear:4,range:61,yaw:-.43,
      note:'The separate campanile stands southwest of the church. A copper rooster crowns its stone dome. The model estimates its height and shows a fixed clock reading.',
      build:campanile
    },
    {
      id:'montefiore-windmill',name:'Montefiore Windmill',lon:35.2242095,lat:31.7715324,
      clear:7,range:51,yaw:-2.015,
      note:'The stone tower dates to 1857–58. Its restored sails span about 19 metres. Their angle is illustrative. The curved cap and small rear fan reflect the 2012 restoration.',
      build:montefiore
    },
    {
      id:'mishkenot-shaananim',name:'Mishkenot Sha’ananim',lon:35.2249111,lat:31.7710271,
      clear:5.5,range:119,yaw:1.29,
      note:'The guesthouse preserves the long façade of an 1860 housing row. Pointed windows overlook a covered walk facing the Old City. The roof pitch and ironwork are approximate.',
      build:mishkenot
    }
  ]
}
export default zion
