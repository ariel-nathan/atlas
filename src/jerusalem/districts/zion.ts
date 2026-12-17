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

const zion:District={
  id:'zion',name:'Mount Zion',issue:'ATLAS-0008',
  summary:'On Mount Zion, a blue-grey cone rises above the round church of Dormition Abbey. The Benedictine community welcomes pilgrims to worship, conversation and coffee outside the Old City.',
  activities:[
    'Studying the striped stone arches of the abbey doorway',
    'Pausing for coffee after a walk from Zion Gate',
    'Choosing a keepsake at the monastery shop',
    'Rehearsing a carol for an Advent service',
    'Meeting fellow pilgrims in the abbey courtyard'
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
    }
  ]
}
export default zion
