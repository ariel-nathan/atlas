import type {MeshBuilder, V3} from '../../mesh.ts'
import type {District} from '../types.ts'

// © OpenStreetMap contributors, ODbL 1.0. Controls and version links in
// docs/research/jerusalem-jaffa.md. Local +Z runs southeast at the gate and avenue.
const bearing = .8173, halfTurn = Math.PI, right = Math.PI / 2
const course = 14, setts = 7, warmLight = 8
const shell = 0xc5b294, trim = 0xdcc8a6, joint = 0x9e8e78, shade = 0x816f5b
const brass = 0x97774a, iron = 0x454740, glass = 0x344749, chalk = 0xe2d5b9
const limestone = [0xc8b391,0xc1ad8e,0xcbb99e,0xd3c09d,0xc7b699,0xc9b494,0xbba589,0xd3bea0]
const worn = [0x8b755c,0x806f5a,0x928369,0x95846c,0x7d6b56,0x938167]

function rectangle(m:MeshBuilder, x:number, y:number, z:number, w:number, h:number, c:number) {
  const a=x-w/2, b=x+w/2
  m.quad([a,y,z],[b,y,z],[b,y+h,z],[a,y+h,z],c)
}

function flag(m:MeshBuilder,x:number,y:number,z:number,w:number,d:number,c:number) {
  const a=x-w/2, b=x+w/2, l=z-d/2, r=z+d/2
  m.quad([a,y,r],[b,y,r],[b,y,l],[a,y,l],c)
}

function random(seed:number) {
  return () => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}

// A front elevation in local +Z. Vary the beds a little and give the exposed
// faces a shallow arris so raking light catches actual stone edges.
function stonework(m:MeshBuilder,left:number,right:number,bottom:number,top:number,seed:number,
  palette=limestone) {
  const rng=random(seed)
  const rows=Math.max(1,Math.round((top-bottom)/.56))
  let y=bottom
  for(let row=1;row<=rows;row++) {
    const head=bottom+(top-bottom)*row/rows+(row===rows?0:(rng()-.5)*.11)
    let x=left
    while(x<right-.001) {
      let end=x+.8+rng()*.69-(x===left && row%2 ? .44 : 0)
      if(right-end<.42) end=right
      const colour=palette[Math.floor(rng()*palette.length)]
      const d=.016+rng()*.024, bevel=.012+rng()*.02
      const l=x+.009, r=end-.009, u=head-.009, b=y+.009
      const a:V3=[l+bevel,b+bevel,d], f:V3=[r,b+bevel,d]
      const g:V3=[r,u,d], h:V3=[l+bevel,u,d]
      m.quad(a,f,g,h,colour)
      m.quad([l,b,0],[r,b,0],f,a,colour)
      m.quad([l,b,0],a,h,[l,u,0],colour)
      if(rng()<.23 && r-l>.38) {
        const t=.078+rng()*.135
        m.tri([r-t,u,d+.002],[r-.13*t,u-t*.59,d+.002],[r,u,d+.002],palette[1])
      }
      x=end
    }
    y=head
  }
}

interface Arch {
  width:number
  spring:number
  rise:number
}

// A two-centred pointed arc, reducing to a single circular segment for the
// low lintel. The same profile defines the opening, intrados and masonry rings.
function arc({width,spring,rise}:Arch,t:number,border:number,z:number):V3 {
  const r=width/2+border, h=rise+border
  if(h>=r) {
    const radius=(r*r+h*h)/(2*r), a=(1-Math.abs(t))*Math.acos(1-r/radius)
    return [Math.sign(t)*(r+radius*(Math.cos(a)-1)),spring+radius*Math.sin(a),z]
  }
  const radius=(r*r+h*h)/(2*h), a=t*Math.asin(r/radius)
  return [radius*Math.sin(a),spring+h+radius*(Math.cos(a)-1),z]
}

function moulding(m:MeshBuilder,profile:Arch,inner:number,outer:number,z0:number,z1:number,
  colours:number[],steps=20) {
  for(let i=0;i<steps;i++) {
    const a=2*i/steps-1, b=2*(i+1)/steps-1
    m.quad(arc(profile,a,inner,z0),arc(profile,b,inner,z0),
      arc(profile,b,outer,z1),arc(profile,a,outer,z1),colours[i%colours.length])
  }
}

// A real opening through the wall. The arch soffit runs the full depth and
// both faces are closed up to the same horizontal bed.
function arcade(m:MeshBuilder,p:Arch,span:number,depth:number,top:number,colour:number) {
  const w=(span-p.width)/2
  for(const s of [-1,1]) {
    m.box(s*(p.width+w)/2,(top-.32)/2,-depth/2,w,top+.32,depth,colour)
  }
  for(let i=0;i<20;i++) {
    const a=arc(p,i/10-1,0,0), b=arc(p,(i+1)/10-1,0,0)
    const c:V3=[b[0],b[1],-depth], d:V3=[a[0],a[1],-depth]
    m.quad(a,d,c,b,shade)
    m.quad(a,b,[b[0],top,0],[a[0],top,0],colour)
    m.quad(c,d,[a[0],top,-depth],[b[0],top,-depth],colour)
  }
}

function stoneRing(m:MeshBuilder,p:Arch,w:number,front:number) {
  moulding(m,p,0,0,0,front,[shade])
  moulding(m,p,0,w,front,front,limestone)
  moulding(m,p,w,w+.04,front,.009,[shell])
  for(const s of [-1,1]) {
    m.box(s*(p.width+w)/2,p.spring/2,front/2,w,p.spring,front,trim)
  }
}

function medallion(m:MeshBuilder,x:number,y:number,z:number,r:number) {
  m.cylinder(x,y,z,r,r,.115,16,joint,0,right)
  m.cylinder(x,y,z+.06,r*.84,r*.9,.078,16,trim,0,right)
  for(let j=0;j<8;j++) {
    const a=j*halfTurn/4
    m.push(x,y,z+.102,0,0,a)
    m.quad([0,.06*r,0],[.13*r,.37*r,.018],[0,.79*r,0],[-.13*r,.37*r,.018],shade)
    m.pop()
  }
  m.cylinder(x,y,z+.115,r*.115,r*.22,.045,8,chalk,0,right)
}

// Recessed panels indicate carved registers. No imitation text.
function panel(m:MeshBuilder,x:number,y:number,z:number,w:number,h:number,lines:number) {
  m.box(x,y,z,w+.17,h+.17,.1,trim)
  rectangle(m,x,y-h/2,z+.052,w,h,joint)
  for(let i=0;i<lines;i++) {
    const dy=y-h/2+i*h/lines
    rectangle(m,x,dy+.021,z+.056,w-.055,h/lines-.042,shell)
    rectangle(m,x,dy+.042,z+.059,w-.16,.024,trim)
  }
}

// The east pier has stacked ceramic plaques. Keep their coloured borders
// visible at walking distance and leave the lettering to the site label.
function ceramic(m:MeshBuilder,x:number,y:number,w:number,h:number) {
  m.box(x,y,.047,w+.075,h+.075,.088,joint)
  rectangle(m,x,y-h/2,.094,w,h,0x425749)
  rectangle(m,x,y-h/2+.022,.097,w-.044,h-.044,0xb99c59)
  rectangle(m,x,y-h/2+.035,.101,w-.07,h-.07,0x45513e)
  for(let i=0;i<3;i++) {
    const row=(h-.117)/3
    rectangle(m,x,y-h/2+.055+i*row,.105,w-.107,row-.013,0xd7cdb1)
  }
}

function crown(m:MeshBuilder) {
  // Three curved brackets under the projecting stone bay.
  for(const x of [-.68,0,.68]) {
    const section=[[0,8.85],[.27,8.91],[.5,9.07],[.55,9.31],[.83,9.42],[.94,9.64],[.94,9.78]]
    for(let j=1;j<section.length;j++) {
      const [a,y]=section[j-1], [b,t]=section[j]
      m.quad([x-.18,y,a],[x+.18,y,a],[x+.18,t,b],[x-.18,t,b],trim)
      for(const s of [-1,1]) {
        const u=x+s*.18
        const edge:V3=[u,y,a], end:V3=[u,t,b]
        if(s===1) m.quad(edge,[u,y,0],[u,t,0],end,shell)
        else m.quad(edge,end,[u,t,0],[u,y,0],shell)
      }
    }
  }
  m.box(0,10.56,.485,1.75,1.58,.97,shell)
  m.box(0,11.45,.5,1.89,.2,1.05,trim)
  m.box(0,11.69,.49,1.81,.28,1.01,shell)
  rectangle(m,0,10.17,.974,.073,.67,shade)
  for(const y of [10.36,10.9,11.58]) rectangle(m,0,y,y<11.5 ? .974 : 1.003,1.75,.019,joint)
}

function entrance(m:MeshBuilder) {
  const recess={width:4.8,spring:4.34,rise:2.7}
  const lintel={width:3.26,spring:4.38,rise:.39}
  const top=8.35

  // The outside of the doorway faces northwest.
  m.push(0,0,0,halfTurn)
  m.material=course
  arcade(m,recess,10,1.13,top,joint)
  m.material=0
  for(const s of [-1,1]) {
    stonework(m,s<0?-5:2.4,s<0?-2.4:5,.02,top,51+s)
  }
  stonework(m,-2.4,2.4,7.13,top,55)
  stoneRing(m,recess,.33,.085)
  moulding(m,recess,.35,.435,.05,.145,[trim])
  moulding(m,recess,.435,.465,.145,.145,[joint])
  moulding(m,recess,.465,.536,.145,.065,[trim])
  moulding(m,recess,.536,.59,.065,.043,[shell])
  for(const s of [-1,1]) {
    medallion(m,s*2.94,recess.spring+.06,.111,.29)
    const x=s*2.61
    for(let i=0;i<8;i++) {
      const h=recess.spring/8
      m.box(x,(i+.5)*h,.055,.40,h-.014,.123,limestone[(i*3+(s+1))%limestone.length])
    }
    // Slim recessed stone details either side of the arch.
    const slot=s*2.47
    rectangle(m,slot,7.18,.054,.081,1.79,shade)
    m.quad([slot,7.59,.055],[slot+.106,7.93,.055],[slot,8.47,.055],
      [slot-.106,7.93,.055],0x544838)
    rectangle(m,slot,7.16,.056,.18,.21,joint)
  }
  m.box(0,9.76,-.565,10,2.82,1.13,joint)
  stonework(m,-5,5,top,11.17,158)
  medallion(m,0,8.18,.072,.22)
  crown(m)

  m.push(0,0,-1.13)
  m.material=course
  arcade(m,lintel,10,1.26,top,0xb6a083)
  m.material=0
  stoneRing(m,lintel,.38,.072)
  panel(m,0,5.78,.012,2.41,.99,3)
  m.pop().pop()
}

function parapet(m:MeshBuilder,length:number,top:number,count:number) {
  const step=length/count
  for(let j=0;j<count;j++) {
    const x=-length/2+(j+.5)*step
    m.box(x,top+.295,-.375,step-.49,.59,.75,limestone[(j*3)%limestone.length])
    m.box(x,top+.702,-.373,step-.45,.224,.77,trim)
    rectangle(m,x,top+.298,.007,step-.51,.018,joint)
  }
}

function gatehouse(m:MeshBuilder) {
  entrance(m)
  m.material=course
  m.box(-3.79,4.015,5.43,2.42,8.67,6.08,0x8f7a61)
  m.box(0,4.015,9.235,10,8.67,1.53,0x8f7a61)
  // The east opening is offset southwards along the building's other face.
  m.box(3.79,4.015,3.255,2.42,8.67,1.73,0xab9479)
  m.push(5,0,6.295,right)
  const exit={width:4.03,spring:4.1,rise:2.28}
  arcade(m,exit,4.35,2.42,8.35,0xbca88a)
  m.material=0
  stonework(m,-3.705,-2.015,0,11.17,197)
  stonework(m,2.015,6.295,0,11.17,198)
  stonework(m,-2.015,2.015,6.43,11.17,199)
  stoneRing(m,exit,.34,.109)
  medallion(m,0,7.09,.12,.225)
  ceramic(m,-3.02,4.43,.52,.49)
  ceramic(m,-3.02,3.26,.98,.54)
  m.pop()
  // Keep the inner arch clear when the perpendicular vaults meet.
  const vault={width:5.16,spring:4.84,rise:2.71}
  const cross=Array.from({length:21},(_,j)=>arc(exit,j/10-1,0,0))
  for(let i=0;i<16;i++) {
    const a=arc(vault,i/8-1,0,2.39), b=arc(vault,(i+1)/8-1,0,2.39)
    const color=i%3?0x99836a:0x947d62
    if(b[0]<=0 || b[1]>=exit.spring+exit.rise) {
      m.quad(a,b,[b[0],b[1],8.47],[a[0],a[1],8.47],color)
      continue
    }
    let lastA=a, lastB=b
    for(const [offset,y] of [...cross,[2.175,0,0]]) {
      const nextA:V3=[a[0],Math.max(a[1],y),6.295+offset]
      const nextB:V3=[b[0],Math.max(b[1],y),6.295+offset]
      m.tri(lastA,lastB,nextB,color)
      m.tri(lastA,nextB,nextA,color)
      lastA=nextA
      lastB=nextB
    }
  }
  m.push(0,0,8.47,halfTurn)
  stonework(m,-2.58,2.58,0,7.55,201,worn)
  panel(m,0,3.13,.072,1.69,.69,1)
  m.pop()
  m.push(-2.58,0,5.43,right)
  stonework(m,-3.04,3.04,0,4.84,202,worn)
  m.pop()
  // Folded leaves occupy the jambs, outside the walking line.
  for(const s of [-1,1]) {
    m.push(s*1.68,0,3.16,-s*right)
    m.box(0,2.21,0,1.52,4.28,.12,0x50483a)
    for(let i=-4;i<=4;i++) rectangle(m,.167*i,.08,.064,.157,4.25,i%2?0x605441:0x695844)
    for(const y of [.38,1.43,2.47,3.63,4.15]) m.box(0,y,.085,1.53,.109,.057,iron)
    m.cylinder(0,1.2,.132,.091,.13,.063,8,brass,0,right)
    m.pop()
  }
  m.box(0,9.35,5.565,10,2,8.87,joint)
  m.material=setts
  m.box(0,10.39,5.565,9.94,.08,8.87,0xa9987f)
  m.material=course
  for(const s of [-1,1]) {
    m.box(s*4.635,10.75,5.56,.73,.84,8.88,shell)
  }
  m.box(0,10.75,9.63,8.54,.84,.74,shell)
  m.material=0
  m.push(-5,0,5,-right)
  stonework(m,-5,5,0,11.17,174)
  m.pop()
  m.push(0,0,10)
  stonework(m,-5,5,0,11.17,182)
  m.pop()
  for(let i=0;i<4;i++) {
    m.push(0,0,5,i*right).push(0,0,5)
    // At each change of face the corner block is shared.
    if(i%2===0) parapet(m,10,11.17,4)
    else parapet(m,8.36,11.17,4)
    m.pop().pop()
  }
}

function adjoiningWall(m:MeshBuilder) {
  // The blind arch to the left of the portal has its own stepped tablet.
  m.push(5,0,-4.28,-right)
  const p={width:5.04,rise:2.48,spring:4.37}
  m.material=course
  m.box(-4.35,4.6,-1.785,17.26,9.84,1.67,0xb8a382)
  arcade(m,p,8.56,.95,9.52,0xb09c7c)
  m.box(-8.63,4.6,-.475,8.7,9.84,.95,0xb09c7c)
  m.material=0
  stonework(m,-12.98,-2.52,0,9.52,283)
  stonework(m,2.52,4.28,0,9.52,294)
  stonework(m,-2.52,2.52,6.9,9.52,288)
  stoneRing(m,p,.23,.092)
  medallion(m,0,7.58,.09,.23)
  m.push(0,0,-.95)
  stonework(m,-2.52,2.52,0,4.37,315)
  panel(m,0,3.65,.072,2.28,.78,2)
  panel(m,0,4.47,.073,1.36,.72,2)
  medallion(m,0,5.16,.08,.24)
  m.pop()
  m.box(-4.35,9.615,-1.32,17.26,.19,2.64,trim)
  m.push(-4.35,0,0)
  parapet(m,17.26,9.71,8)
  m.pop().pop()
}

function light(m:MeshBuilder,x:number,z:number,promenade=false) {
  const h=promenade?3.68:4.91, c=promenade?iron:0x777870
  m.cylinder(x,h/2,z,.048,.081,h,7,c)
  m.cylinder(x,.22,z,.094,.147,.44,7,c)
  m.cylinder(x,h-.16,z,.157,.056,.23,8,c)
  m.material=warmLight
  m.cylinder(x,h,z,.24,.125,.21,8,0xf8ce8c)
  m.material=0
  if(promenade) {
    m.cylinder(x,h+.16,z,.044,.24,.13,8,0xc2b191)
    m.cylinder(x,h+.063,z,.275,.275,.035,8,iron)
  } else m.cylinder(x,h+.172,z,.466,.136,.185,9,iron)
}

function planeTree(m:MeshBuilder,x:number,z:number,seed:number) {
  const rng=random(seed), bark=0x725b44
  flag(m,x,.087,z,1.52,1.52,0x706456)
  flag(m,x,.091,z,1.31,1.31,0x57483b)
  m.cylinder(x,1.18,z,.087,.145,2.36,7,bark)
  for(let i=0;i<5;i++) {
    const a=(i+rng()*.5)*1.2566
    const y=1.93+rng()*.46, h=2.9+rng()*.9
    const p:V3=[x+.62*Math.cos(a),h,z+.62*Math.sin(a)]
    m.beam([x,y,z],p,.101,bark)
    for(const s of [-1,1]) {
      const b=a+s*.57, w=.59+rng()*.56
      const t:V3=[p[0]+w*Math.cos(b),h+.71+rng()*1.07,p[2]+w*Math.sin(b)]
      m.beam(p,t,.052,bark)
      for(let j=0;j<3;j++) {
        const angle=b+(j-1)*1.04
        const end:V3=[t[0]+.49*Math.cos(angle),t[1]+.31+rng()*.72,t[2]+.62*Math.sin(angle)]
        m.beam(t,end,.024,bark)
        if(rng()<.23) {
          for(let k=0;k<3;k++) {
            const radius=.076+rng()*.104
            m.sphere(end[0]+.29*rng()-.145,end[1]+.27*rng()-.16,end[2]+.24*rng()-.12,
              radius,radius*.74,radius,k%2?0x987b3e:0x8c8643,4)
          }
        }
      }
    }
  }
}

function parasol(m:MeshBuilder,x:number,z:number,h:number,r:number,c:number) {
  m.cylinder(x,h/2,z,.031,.046,h,6,brass)
  m.cylinder(x,h-.119,z,.065,r,.335,10,c)
  m.cylinder(x,h-.332,z,r,r*.98,.098,10,c)
  m.cylinder(x,h+.061,z,.048,.075,.095,6,brass)
}

function fruitStand(m:MeshBuilder) {
  m.push(-4.02,0,-1.91,.37)
  for(const s of [-1,1]) {
    m.cylinder(.43,.339,s*.397,.26,.26,.077,10,iron,0,right)
    m.cylinder(.43,.339,s*.443,.17,.17,.019,10,0x9a936e,0,right)
    m.box(-.59,.37,s*.287,.074,.65,.073,0x445737)
  }
  m.box(0,.641,0,1.56,.19,.782,0x68753a)
  m.box(0,.775,0,1.67,.147,.84,0x977049)
  for(let j=-3;j<=3;j++) m.box(j*.24,.76,.426,.046,.19,.035,0xb59066)
  for(let i=0;i<7;i++) for(let j=0;j<3;j++) {
    m.sphere((i-3)*.204,.88,j*.221-.221,.107,.106,.107,i<5?0xcf7d21:0x928d35,5)
  }
  parasol(m,-.06,-.34,2.49,1.19,0x377466)
  m.pop()
}

function jaffaGate(m:MeshBuilder) {
  const material=m.material
  m.material=0
  m.push(0,0,0,bearing)
  gatehouse(m)
  adjoiningWall(m)
  m.material=setts
  m.box(-5.02,-.086,-.87,20.04,.29,21.74,0xb3a089)
  m.box(-2.475,-.086,-14.54,14.95,.29,5.6,0xb6a691)
  m.box(6.67,-.086,6.58,3.34,.29,5.34,0xa79377)
  flag(m,0,.071,5.43,5.16,6.08,0x8c7961)
  flag(m,3.79,.071,6.295,2.42,4.03,0x998570)
  flag(m,0,.071,1.76,3.26,1.26,0x96856c)
  m.material=0
  for(const x of [-2.2,2.2]) flag(m,x,.066,-7.46,.19,19.7,0xcdb898)
  for(const z of [-3,-8.25,-13.5]) flag(m,-5,.069,z,9.66,.112,0x867969)
  planeTree(m,-8.73,-3.15,84)
  planeTree(m,-11.93,-9.03,179)
  planeTree(m,-7.77,-13.37,124)
  light(m,-7.35,-8.28)
  light(m,-13.24,-3.21)
  fruitStand(m)
  m.pop()
  m.material=material
}

// The modern wings share large stone piers with the glazing set back behind
// them. Warm light in selected displays keeps the street legible at dusk.
function shop(m:MeshBuilder,w:number,index:number,boutique:boolean) {
  const r=(w-.75)/2
  const spring=boutique?3.71:4.02
  const p={width:r*2,spring,rise:boutique?1.33:r}
  const painted=[0x824934,0x78603c,0x3b6056,0x564838,0x854c47][index%5]
  const reflection=[glass,0x475b60,0x43565b,0x526365][index%4]
  rectangle(m,0,.06,.042,2*r,spring,reflection)
  for(let j=0;j<10;j++) {
    const a=arc(p,j/5-1,0,.042), b=arc(p,(j+1)/5-1,0,.042)
    m.tri([0,spring,.042],b,a,reflection)
  }
  moulding(m,p,0,0,.042,.32,[joint],10)
  moulding(m,p,0,.193,.32,.32,boutique?limestone:[chalk],10)
  moulding(m,p,.193,.235,.32,.045,[trim],10)
  for(const s of [-1,1]) {
    m.box(s*(r+.108),spring/2,.165,.216,spring,.33,trim)
    rectangle(m,s*r*.625,.147,.059,r*.66,2.16,0x715e45)
    if((index+(s+1)/2)%3===0) m.material=warmLight
    rectangle(m,s*r*.625,.26,.073,r*.514,1.86,0xbda678)
    m.material=0
    const centre=s*r*.625
    // Different displays interrupt the regular rhythm of the street.
    if((index+s)%3) {
      rectangle(m,centre,.26,.081,r*.35,1.43,index%2?0x907151:painted)
      rectangle(m,centre,.26,.093,r*.314,1.05,reflection)
      rectangle(m,centre,.622,.103,r*.314,.034,brass)
    } else {
      for(let i=0;i<3;i++) {
        const y=.42+i*.526
        rectangle(m,centre,y,.094,r*.466,.061,iron)
        rectangle(m,centre-.146,y+.061,.092,.21,.26,painted)
        rectangle(m,centre+.112,y+.061,.092,.193,.35,i%2?brass:reflection)
      }
    }
    m.box(s*r*.298,1.18,.109,.08,2.35,.072,iron)
    rectangle(m,s*.104,.95,.121,.028,.43,brass)
  }
  m.box(0,2.63,.183,2*r,.53,.26,painted)
  rectangle(m,0,2.82,.315,2*r-.13,.019,brass)
  rectangle(m,0,2.419,.315,2*r-.13,.018,brass)
  m.push(0,2.643,.32,0,0,halfTurn*.25)
  rectangle(m,0,-.113,0,.226,.226,0xd9bd84)
  rectangle(m,0,-.073,.007,.146,.146,painted)
  m.pop()
  m.box(0,spring,.121,2*r,.09,.126,iron)
  m.box(0,1.16,.107,.068,2.32,.061,iron)
  rectangle(m,0,2.91,.087,.085,spring+p.rise-2.91,iron)
  if(!boutique) {
    for(const s of [-1,1]) rectangle(m,s*r*.5,2.91,.086,.065,spring+p.rise*.85-2.91,iron)
  }
}

function gallery(m:MeshBuilder,w:number) {
  m.box(0,6.22,.534,w,.169,1.095,0x63503e)
  m.box(0,7.27,1.023,w,.069,.064,iron)
  m.box(0,6.59,1.023,w,.045,.048,iron)
  for(let j=0;j<=16;j++) rectangle(m,(j/16-.5)*w,6.28,1.034,.04,.97,iron)
  for(const s of [-1,1]) {
    m.beam([s*w*.42,5.59,.097],[s*w*.42,6.18,1.03],.11,iron)
    m.box(s*w*.496,7.27,.516,.054,.069,1.055,iron)
    m.box(s*w*.496,6.77,1.023,.061,1.012,.061,iron)
  }
}

function upstairs(m:MeshBuilder,x:number,y:number,narrow:boolean) {
  const w=narrow?1.05:1.27
  rectangle(m,x,y-.087,.033,w+.22,2.17,chalk)
  rectangle(m,x,y,.053,w,1.98,shade)
  rectangle(m,x,y,.069,w-.117,1.884,glass)
  rectangle(m,x,y,.074,.054,1.88,iron)
  rectangle(m,x,y+1.33,.079,w,.058,iron)
  m.box(x,y-.023,.129,w+.276,.139,.258,trim)
  if(narrow) {
    m.box(x,y+.63,.166,w,.048,.074,iron)
    for(let i=-2;i<=2;i++) rectangle(m,x+i*.194,y+.04,.163,.028,.58,iron)
  }
}

function wing(m:MeshBuilder,side:number,a:number,b:number,count:number,boutique:boolean,seed:number) {
  const width=b-a, bay=width/count
  const height=boutique?9.65:13.71
  const depth=side<0?13.31:11.63
  m.push(side*(side<0?4.69:7.68),0,(a+b)/2,-side*right)
  m.material=course
  m.box(0,(height-.32)/2,-depth/2,width,height+.32,depth,boutique?0xc1aa8a:0xd1c1a5)
  m.material=0
  const belt=boutique?5.66:6.93
  m.box(0,belt,.125,width,.17,.43,trim)
  m.box(0,height-.04,-depth/2,width+.18,.25,depth+.33,chalk)
  m.box(0,height+.09,-depth/2,width-.55,.08,depth-.48,0x867e6c)
  m.box(0,height+.388,.007,width,.138,.19,trim)
  for(let j=0;j<count;j++) {
    const x=(j+.5)*bay-width/2
    m.push(x,0,0)
    shop(m,bay,j+seed,boutique)
    if(boutique && (j+seed)%3===1) gallery(m,bay*.856)
    for(const s of [-1,1]) {
      upstairs(m,s*bay*.238,belt+.66,boutique)
      if(!boutique) upstairs(m,s*bay*.238,belt+3.69,false)
      for(let k=0;k<4;k++) rectangle(m,s*(k+.5)*bay/8,height+.085,.088,.134,.283,shell)
    }
    if((j+seed)%3===0) {
      m.box(0,height+.32,-depth*.73,2.97,.39,1.42,0xa39983)
      m.box(0,height+.52,-depth*.73,3.13,.061,1.55,0xbab39f)
    }
    m.pop()
  }
  for(let j=0;j<=count;j++) {
    const x=j*bay-width/2
    m.box(x,belt/2,.18,.392,belt,.47,trim)
    m.box(x,.327,.234,.529,.65,.58,shell)
    m.box(x,belt-.242,.234,.54,.177,.603,chalk)
  }
  for(const s of [-1,1]) {
    m.push(s*width/2,0,-depth/2,s*right)
    for(let j=-1;j<=1;j++) {
      const x=j*depth*.266
      upstairs(m,x,belt+.66,boutique)
      if(!boutique) upstairs(m,x,belt+3.69,false)
      rectangle(m,x,.091,.048,depth*.203,3.87,joint)
      rectangle(m,x,.091,.056,depth*.189,3.74,glass)
      rectangle(m,x,.095,.069,.083,3.71,iron)
      rectangle(m,x,2.89,.081,depth*.189,.112,iron)
    }
    m.pop()
  }
  // Façade on the outside of the block.
  m.push(0,0,-depth,halfTurn)
  for(let j=0;j<count;j++) {
    const x=(j+.5)*bay-width/2
    rectangle(m,x,.23,.037,bay*.65,3.38,joint)
    rectangle(m,x,.23,.056,bay*.58,3.22,glass)
    rectangle(m,x,.23,.074,.123,3.22,iron)
    for(const s of [-1,1]) {
      rectangle(m,x+s*bay*.225,4.72,.044,1.41,1.77,glass)
      rectangle(m,x+s*bay*.225,belt+1,.045,1.41,1.77,glass)
    }
  }
  m.pop().pop()
}

function cafe(m:MeshBuilder,x:number,z:number,colour:number) {
  m.cylinder(x,.835,z,.53,.515,.077,10,0xad8b64)
  m.cylinder(x,.453,z,.07,.098,.707,6,iron)
  m.cylinder(x,.105,z,.22,.29,.11,8,iron)
  for(const s of [-1,1]) {
    m.push(x,0,z+s*.78,s===1?0:halfTurn)
    m.box(0,.53,0,.49,.079,.466,colour)
    m.box(0,.838,.227,.49,.279,.052,colour)
    for(const t of [-1,1]) {
      m.box(t*.195,.274,-.189,.047,.46,.046,iron)
      m.box(t*.195,.497,.19,.047,.904,.046,iron)
    }
    m.pop()
  }
  parasol(m,x,z,2.91,1.34,0xd0b788)
}

function artwork(m:MeshBuilder,x:number,z:number,angle:number) {
  m.push(x,0,z,angle)
  m.box(0,.243,0,1.27,.386,1.27,0x958572)
  m.box(0,.482,0,1.18,.093,1.18,0xc6b28d)
  // An original pair of folded bronze ribbons.
  for(const s of [-1,1]) {
    m.push(0,0,s*.176,s<0?halfTurn:0)
    const line:V3[]=[[-.15,.53,0],[.298,1.01,.162],[.405,1.5,.12],[.031,1.92,0],[-.508,2.213,-.17]]
    for(let i=1;i<line.length;i++) m.beam(line[i-1],line[i],.193,i%2?0x54756a:0x49675d,.311)
    m.pop()
  }
  m.sphere(0,1.48,0,.267,.267,.267,0xae7945,7)
  m.pop()
}

function bridge(m:MeshBuilder,z:number) {
  m.push(1.495,0,z)
  m.box(0,4.63,0,12.44,.27,2.14,iron)
  for(const side of [-1,1]) {
    m.box(0,5.71,side,12.44,.075,.093,iron)
    m.box(0,5.05,side,12.44,.058,.072,iron)
    for(let i=-10;i<=10;i++) m.box(i*.596,5.2,side,.041,1,.051,iron)
    m.push(side*6.185,0,0,-side*right)
    m.box(0,5.68,.238,2.57,2.378,.51,trim)
    rectangle(m,0,4.744,.499,2.12,2.04,0x2c3938)
    rectangle(m,0,4.747,.505,.067,2.04,brass)
    m.box(0,6.94,.241,2.77,.14,.66,chalk)
    m.pop()
  }
  m.pop()
}

function terrace(m:MeshBuilder,z:number) {
  m.push(7.53,0,z,-right)
  m.material=course
  m.box(0,3.701,-6.427,4.6,8,7.78,shell)
  m.material=0
  for(let i=0;i<7;i++) {
    // Shallow side stairs. Leave the avenue itself at the shared grade.
    const y=.067+(i+1)*.151
    m.box(0,(y-.26)/2,-.375*(i+.5),4.56,y+.26,.375,trim)
    rectangle(m,0,y-.034,-.375*i+.001,4.56,.03,joint)
  }
  m.push(0,0,-2.537)
  rectangle(m,0,1.12,.055,3.68,4.96,joint)
  rectangle(m,0,1.12,.069,3.43,4.83,glass)
  m.box(0,3.52,.12,.088,4.8,.085,iron)
  m.box(0,4.11,.12,3.47,.092,.089,iron)
  m.box(0,6.28,.16,4.57,.191,.45,trim)
  m.pop()
  for(const side of [-1,1]) {
    m.box(side*1.97,.62,-.19,.051,1.064,.051,iron)
    m.box(side*1.97,1.516,-2.42,.051,1.083,.051,iron)
    m.beam([side*1.97,1.15,-.19],[side*1.97,2.06,-2.42],.054,iron)
  }
  m.pop()
}

function mamilla(m:MeshBuilder) {
  const material=m.material
  m.push(0,0,0,bearing)
  m.material=setts
  m.box(1.495,-.119,0,12.37,.35,116,0xb6a993)
  m.material=0
  for(const x of [-2.73,1.93,4.69]) {
    flag(m,x,.068,0,.44,116,0xd3c6af)
    flag(m,x-.248,.069,0,.032,116,joint)
  }
  for(let i=-7;i<=7;i++) flag(m,1.495,.071,i*7.58,12.34,.129,0x978976)

  // Open cross streets line up with the paths at -28 m and +26 m.
  wing(m,-1,-57.6,-31.41,5,false,1)
  wing(m,-1,-24.36,22.41,8,false,6)
  wing(m,-1,29.24,57.6,5,true,14)
  wing(m,1,-57.6,-30.21,5,true,19)
  wing(m,1,-25.61,23.91,9,true,24)
  wing(m,1,28.56,57.6,5,false,33)
  for(const z of [-27.86,26.12]) {
    m.material=setts
    m.box(-11.35,-.119,z,13.31,.35,6.75,0xb7a98e)
  }
  terrace(m,-27.91)
  terrace(m,26.235)
  bridge(m,-13.6)
  for(let i=-5;i<=5;i++) {
    const z=i*10.08
    if(Math.abs(i)!==3) light(m,3.97,z,true)
  }
  cafe(m,5.511,-4.42,0x684b37)
  cafe(m,5.511,-8.38,0x784b3e)
  cafe(m,5.511,17.83,0x6e4936)
  artwork(m,-2.31,7.62,-.71)
  artwork(m,4.28,36.09,.73)
  artwork(m,4.813,-36.25,.15)
  m.pop()
  m.material=material
}

// Local fronts face +Z. The tower faces east, the hotel street side west,
// and the Notre Dame wings enclose a northeast-facing court.
const ymcaBearing=1.662, hotelBearing=-1.558, notreDameBearing=2.164
const panes=[0x354446,0x465456,0x576865,0x3b4a4d,0x626b63,0x414e4e]
const amber=0xb89a65

function block(m:MeshBuilder,x:number,z:number,w:number,d:number,h:number,colour:number) {
  m.material=course
  m.box(x,(h-.3)/2,z,w,h+.3,d,colour)
  m.material=0
}

function roof(m:MeshBuilder,x:number,z:number,w:number,d:number,y:number,colour=trim) {
  m.box(x,y-.18,z,w+.28,.31,d+.28,colour)
  flag(m,x,y,z,w-.55,d-.55,0x9b8e78)
}

// Thin cut-stone surrounds and recessed lights. A row at roof height uses
// the same radius throughout. The sills and mullions break up the reflections.
function lightBay(m:MeshBuilder,x:number,y:number,w:number,h:number,index:number,
  round=false,border=trim,split=false) {
  const r=round?w/2:0, reveal=.11
  const p={width:w,spring:y+h-r,rise:r}
  const colour=index%19===1?amber:panes[index%panes.length]
  rectangle(m,x,y-reveal,.024,w+reveal*2,h-r+reveal+(round?0:reveal),border)
  rectangle(m,x,y,.051,w,h-r,0x302e28)
  if(round) {
    m.push(x,0,0)
    for(let i=0;i<6;i++) {
      const a=arc(p,i/3-1,0,.051), b=arc(p,(i+1)/3-1,0,.051)
      m.tri([0,p.spring,.051],b,a,0x302e28)
    }
    moulding(m,p,0,reveal,.051,.025,[border],6)
    m.pop()
  }
  if(colour===amber) m.material=warmLight
  rectangle(m,x+.024,y+.025,.058,w-.124,h-r-.11,colour)
  m.material=0
  rectangle(m,x,y-.055,.088,w+.25,.067,0xc8b18e)
  if(split) {
    rectangle(m,x,y,.072,.055,h-r,0x967d58)
    rectangle(m,x,y+(h-r)*.68,.071,w,.055,0x967d58)
  }
}

function row(m:MeshBuilder,count:number,step:number,y:number,w:number,h:number,round=false,
  border=trim,split=false) {
  for(let i=0;i<count;i++) {
    lightBay(m,(i-(count-1)/2)*step,y,w,h,(i*7+Math.round(y*43))%101,round,border,split)
  }
}

// Freestanding arcade with faceted capitals and continuous stone spandrels.
// Each bay leaves air between the arcade and the inset wall behind it.
function cloister(m:MeshBuilder,n:number,pitch:number,spring:number,colour:number,depth=.61) {
  const p={width:pitch,spring,rise:pitch/2}
  const top=spring+pitch/2+.43
  for(let i=0;i<=n;i++) {
    const x=(i-n/2)*pitch
    m.box(x,.2,0,.64,.4,.67,joint)
    m.cylinder(x,spring/2,0,.211,.244,spring-.52,8,trim)
    m.cylinder(x,spring-.21,0,.407,.215,.32,8,colour)
    m.box(x,spring-.045,0,.84,.15,.77,chalk)
    if(i===n) break
    m.push(x+pitch/2,0,depth/2)
    for(let j=0;j<8;j++) {
      const a=arc(p,j/4-1,0,0), b=arc(p,(j+1)/4-1,0,0)
      const c:V3=[b[0],b[1],-depth], d:V3=[a[0],a[1],-depth]
      m.quad(a,d,c,b,shade)
      m.quad(a,b,[b[0],top,0],[a[0],top,0],colour)
      m.quad(c,d,[a[0],top,-depth],[b[0],top,-depth],joint)
    }
    moulding(m,p,0,.166,.012,.049,[trim,chalk,trim],8)
    m.pop()
  }
  m.box(0,top,0,n*pitch+.64,.21,depth+.33,trim)
  m.box(0,top-.1,-1.42,n*pitch,.18,2.6,joint)
}

// A shallow cap with decreasing course widths. The last course terminates
// in a fan, so there is no duplicate ring at the apex.
function cap(m:MeshBuilder,y:number,r:number,h:number,n:number,c:number) {
  const point=(i:number,j:number):V3=>{
    const t=i*2*halfTurn/n, a=j*right/5
    return [r*Math.sin(t)*Math.cos(a),y+h*Math.sin(a),r*Math.cos(t)*Math.cos(a)]
  }
  for(let i=0;i<n;i++) {
    for(let j=0;j<4;j++) {
      m.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),c)
    }
    m.tri(point(i,4),point(i+1,4),[0,y+h,0],c)
  }
}

function cypress(m:MeshBuilder,x:number,z:number,h:number,seed:number) {
  const rng=random(seed)
  m.cylinder(x,1,z,.17,.24,2,7,0x715940)
  const greens=[0x354336,0x3d503b,0x405440,0x4d6042,0x49583b]
  for(let i=0;i<5;i++) {
    const theta=i*2.37
    const y=h*(.38+.07*i)
    m.sphere(x+.43*Math.cos(theta),y,z+.43*Math.sin(theta),
      .83+rng()*.27,y-1-.088*i*h,.84+rng()*.24,greens[i],6)
  }
  m.cylinder(x,h*.845,z,.04,.63,h*.31,7,greens[2])
}

function domeHall(m:MeshBuilder,x:number,z:number,w:number,d:number,side:number) {
  m.push(x,0,z)
  block(m,0,0,w,d,10.3,0xc4ac88)
  roof(m,0,0,w,d,10.42)
  for(const s of [-1,1]) {
    m.push(0,0,s*d/2,s===1?0:halfTurn)
    row(m,5,2.7,5.98,1.23,2.61,true,0xd2bc99)
    row(m,3,3.33,.38,1.83,3.87,true)
    m.box(0,4.93,.06,w,.25,.29,trim)
    m.pop()
    m.push(s*w/2,0,0,s*right)
    row(m,8,d/9,6.05,1.24,2.7,true)
    row(m,8,d/9,.65,1.18,2.28)
    m.pop()
  }
  // Twelve arched lights around the drum, looking out between the ribs.
  m.push(0,0,side<0?-.85:1.1)
  m.cylinder(0,11.2,0,7.3,7.3,1.8,24,0xc4ad8d)
  for(let i=0;i<12;i++) {
    m.push(0,0,0,(i+.25)*halfTurn/6)
    m.push(0,0,7.256)
    lightBay(m,0,10.57,1.1,1.41,i,true)
    m.pop()
    m.pop()
  }
  m.cylinder(0,12.14,0,7.38,7.45,.26,24,trim)
  cap(m,12.27,7.31,3.92,24,0xd7c5a8)
  m.pop()
  m.pop()
}

function towerRelief(m:MeshBuilder) {
  // Three pairs of carved wings after Isaiah's Vision. The ridge of each
  // feather stands proud of the ashlar to catch light from either side.
  for(const s of [-1,1]) {
    for(let wing=0;wing<3;wing++) {
      const x=[1.02,1.43,.78][wing], y=[3,.76,-3][wing]
      const start=.64-.55*wing
      for(let j=0;j<4;j++) {
        const u=(j-1.5)*.126
        const a:V3=[s*.04,start+u,.056]
        const b:V3=[s*(x-j*.148),y+u*(wing===2?1:-1),.05]
        const c:V3=[s*(x*.63-j*.083),(start+y)*.5+u+.13,.33]
        const d:V3=[c[0],c[1]-.23,.071]
        const e:V3=[c[0],c[1]+.23,.071]
        if(s===1) {
          m.tri(a,d,c,shade)
          m.tri(d,b,c,joint)
          m.tri(a,c,e,trim)
          m.tri(c,b,e,chalk)
        } else {
          m.tri(a,c,d,shade)
          m.tri(d,c,b,joint)
          m.tri(a,e,c,trim)
          m.tri(c,e,b,chalk)
        }
      }
    }
  }
  m.sphere(0,.27,.26,.21,.51,.15,trim,8)
}

function carillon(m:MeshBuilder) {
  const buff=0xc9b08a
  block(m,0,0,13.17,12.62,6.34,buff)
  roof(m,0,0,13.17,12.62,6.43)
  block(m,0,.84,8.35,10.81,37.18,0xc7ac85)
  // Small corner piers run up past the lower group of bell openings.
  for(const x of [-3.84,3.84]) {
    for(const z of [-4.21,5.89]) {
      m.material=course
      m.box(x,22.45,z,.97,32.55,.98,buff)
      m.material=0
      m.box(x,38.67,z,1.07,.15,1.08,trim)
      m.sphere(x,38.74,z,.48,.53,.48,0xd4ba92,8)
    }
  }
  for(let face=0;face<4;face++) {
    const odd=face%2===1
    m.push(0,0,.84,face*right)
    m.push(0,0,odd?4.175:5.405)
    row(m,3,1.057,7.35,.63,1.86,true)
    row(m,1,1,10.27,.74,1.73,true)
    row(m,2,1.17,13.64,.87,2.51,true)
    row(m,3,1.105,30.13,.86,2.85,true)
    m.box(0,30.06,.04,3.85,.16,.29,trim)
    for(const x of [-1.13,0,1.13]) {
      m.box(x,29.74,.22,.26,.57,.37,joint,0,-.31)
    }
    if(!face) {
      m.push(0,22.96,.018)
      towerRelief(m)
      m.pop()
    } else {
      row(m,2,1.29,20.65,.69,2.11,true)
      row(m,1,1,25.11,.63,1.82)
    }
    row(m,1,1,34.86,.51,1.02,true)
    m.pop()
    m.pop()
  }
  // The carillon crown steps back from the four corner piers.
  m.push(0,0,.84)
  m.material=course
  m.cylinder(0,39.85,0,3.73,3.73,5.41,16,buff,halfTurn/16)
  m.material=0
  for(let i=0;i<8;i++) {
    m.push(0,0,0,i*halfTurn/4)
    m.push(0,0,3.697)
    lightBay(m,0,38.1,1.411,3.48,i,true,trim,true)
    m.cylinder(-.76,39.48,.05,.092,.124,2.92,7,chalk)
    m.cylinder(.76,39.48,.05,.092,.124,2.92,7,chalk)
    m.pop()
    m.pop()
  }
  m.cylinder(0,42.47,0,3.93,3.71,.3,24,trim)
  cap(m,42.62,3.68,3.71,24,0xd2ba94)
  m.pop()
  // The portal projects to the outer edge of the lower plinth.
  m.push(0,1.1,6.32)
  const outer={width:3.37,spring:2.78,rise:1.94}
  rectangle(m,0,0,.03,3.37,2.79,0x443326)
  for(let i=0;i<16;i++) {
    m.tri([0,2.78,.03],arc(outer,(i+1)/8-1,0,.03),arc(outer,i/8-1,0,.03),0x443326)
  }
  stoneRing(m,outer,.34,.61)
  moulding(m,outer,.31,.48,.66,.55,[trim,chalk,trim])
  m.push(0,2.71,.082)
  for(let i=-3;i<=3;i++) {
    const theta=i*.373
    m.beam([0,0,0],[1.55*Math.sin(theta),1.81*Math.cos(theta),0],.041,brass)
  }
  m.pop()
  for(const s of [-1,1]) {
    m.cylinder(s*1.86,1.43,.61,.146,.174,2.71,10,0x965c45)
    m.cylinder(s*1.86,2.68,.61,.257,.149,.26,10,trim)
    lightBay(m,s*.698,.05,1.3,2.56,3,false,0x73452f,true)
    medallion(m,s*2.76,3.82,.082,.34)
    const a=s>0?3.39:-6.53
    stonework(m,a,a+3.14,-1,5.01,14+s)
  }
  m.pop()
  for(let i=0;i<7;i++) {
    const h=(7-i)*.159
    m.box(0,h/2,6.51+i*.44,7.3,h,.48,i%2?trim:shell)
  }
}

function ymca(m:MeshBuilder) {
  const material=m.material
  m.push(0,0,0,ymcaBearing)
  m.material=setts
  m.box(1.6,-.11,14.61,69,.32,32,0xbfae93)
  m.material=0
  block(m,0,-8.44,39,15.7,16.94,0xc5ab87)
  roof(m,0,-8.44,39,15.7,17.1)
  m.push(0,0,-16.29,halfTurn)
  for(let i=0;i<4;i++) row(m,12,3,1.04+i*4,1.22,2.38)
  m.pop()
  for(const s of [-1,1]) {
    const length=s<0?28.75:14.25
    const x=s*(17.45+length/2),z=-14.75
    block(m,x,z,length,27.92,18.09,s<0?0xc2a983:0xcbb38e)
    roof(m,x,z,length,27.92,18.2)
    for(const side of [-1,1]) {
      m.push(x+side*length/2,0,z,side*right)
      for(let i=0;i<4;i++) row(m,8,3.17,1.24+4.29*i,1.18,2.4)
      m.pop()
    }
    m.push(x,0,z-13.96,halfTurn)
    for(let i=0;i<4;i++) row(m,s<0?8:4,3.25,1.31+i*4.22,1.27,2.31)
    m.pop()
    m.push(s*11.88,0,-.59)
    for(const y of [1.32,5.86,9.4]) row(m,4,2.58,y,1.08,2.11,false,trim,true)
    row(m,7,1.503,13.46,1.08,2.55,true)
    m.box(0,13.24,.05,11.35,.24,.37,trim)
    m.pop()
    m.push(s*24.42,0,-.79)
    for(const y of [1.08,5.91,9.53,13.92]) row(m,4,2.89,y,1.29,2.37,y>12,trim,true)
    m.pop()
    if(s<0) {
      m.push(-38.21,0,-.79)
      for(const y of [10.98,14.32]) row(m,4,3.43,y,1.15,2.33,y>12)
      m.pop()
    }
    const edge=s<0?-27:33
    const n=s<0?8:10
    m.push((s*6.4+edge)/2,.01,2.06)
    cloister(m,n,(Math.abs(edge)-6.4)/n,2.94,0xbb9e77)
    m.pop()
    m.push(edge,.01,13.4,-s*right)
    cloister(m,9,2.52,2.94,0xbb9e77)
    m.pop()
    for(let i=0;i<6;i++) {
      const z=10.91+i*3.52
      m.box(s*11.58,.145,z,15.52,.22,3.52,i%2?0x787d45:0x757c45)
      cypress(m,s*5.31,z,10.23+i*.73+(i%3)*1.24,i+54+15*s)
      m.sphere(s*18.05,.61,z,1.16,.88,1.77,i%2?0x58673e:0x4a603b,6)
    }
    m.box(s*3.79,.187,19.72,.26,.27,21.17,trim)
    m.box(s*19.40,.187,19.72,.26,.27,21.17,trim)
  }
  domeHall(m,-38.11,13.76,17.24,28.79,-1)
  domeHall(m,43.56,9.57,16.2,30.68,1)
  block(m,33.53,-3.26,4.43,5.01,9.94,0xbfaa88)
  roof(m,33.53,-3.26,4.43,5.01,10.02)
  carillon(m)
  m.pop()
  m.material=material
}

const rose=0xcf9e78, pinkStone=0xd5a981, sandstone=0xe0b88d, oxblood=0x823433

// Each shade is a quarter ellipsoid with alternating panels, a narrow
// valance, and a scalloped lower edge.
function fanAwning(m:MeshBuilder,x:number,y:number,w:number) {
  const point=(i:number,j:number):V3=>{
    const angle=i*halfTurn/10, t=j*right/4
    return [x-w*.5*Math.cos(angle)*Math.cos(t),y+w*.43*Math.sin(t),
      .18+w*.31*Math.sin(angle)*Math.cos(t)]
  }
  for(let i=0;i<10;i++) {
    const c=i%2?0xa44740:0x923b35
    for(let j=0;j<3;j++) {
      m.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),c)
    }
    m.tri(point(i,3),point(i+1,3),[x,y+w*.43,.18],c)
    const a=point(i,0), b=point(i+1,0)
    const l:V3=[a[0],y-.19,a[2]], r:V3=[b[0],y-.19,b[2]]
    m.quad(l,r,b,a,oxblood)
    m.tri(l,[(a[0]+b[0])/2,y-.298,(a[2]+b[2])/2],r,0xad4a40)
  }
}

function galleryRail(m:MeshBuilder,x:number,y:number,z:number,width:number) {
  m.box(x,y,z,width,.22,1.32,sandstone)
  m.box(x,y+.85,z+.586,width,.089,.084,iron)
  const n=Math.ceil(width/.37)
  for(let i=0;i<=n;i++) {
    const xx=x-width/2+i*width/n
    rectangle(m,xx,y+.1,z+.601,.051,.74,iron)
  }
  for(const s of [-1,1]) m.box(x+s*width/2,y+.85,z,.079,.09,1.21,iron)
}

function elevation(m:MeshBuilder,count:number,garden:boolean) {
  const step=count===13?4.31:4.18
  const floors=[10.19,13.92,17.64,21.32,24.91,28.47,32.21]
  for(let j=0;j<floors.length;j++) {
    const y=floors[j], curved=j===6 || j===3
    row(m,count,step,y,1.24,j===4?1.76:2.27,curved,sandstone,true)
    if(!garden || j>=4) continue
    for(const s of [-1,1]) {
      const x=s*8.62
      if(j<3) galleryRail(m,x,y-.13,.65,2.86)
    }
    if(j<3) {
      m.box(0,y+2.17,.53,3.64,.13,1.21,oxblood,0,.18)
      rectangle(m,0,y+1.88,1.126,3.68,.22,0x943f39)
      galleryRail(m,0,y-.13,.65,3.62)
    }
  }
}

function cornices(m:MeshBuilder,x:number,z:number,w:number,d:number,top:number) {
  for(const h of [23.92,27.35]) {
    m.box(x,h-.22,z,w+.72,.25,d+.74,0xb27f59)
    m.box(x,h,z,w+1.08,.22,d+1.13,sandstone)
    m.box(x,h+.18,z,w+1.23,.13,d+1.26,0xe7c29a)
  }
  m.box(x,top-.58,z,w+.26,.26,d+.26,0xba8c63)
  m.box(x,top-.36,z,w+.71,.22,d+.71,sandstone)
  roof(m,x,z,w,d,top,sandstone)
}

function pavilion(m:MeshBuilder,x:number,z:number,w:number) {
  m.push(x,0,z)
  block(m,0,0,w,30.36,36.02,pinkStone)
  cornices(m,0,0,w,30.36,36.17)
  for(const s of [-1,1]) {
    m.push(s*w/2,0,0,s*right)
    row(m,7,4.02,.68,1.63,3.38,true,sandstone,true)
    row(m,7,4.02,5.21,1.8,3.5,true,sandstone,true)
    elevation(m,7,false)
    m.pop()
    m.push(0,0,s*15.18,s===1?0:halfTurn)
    elevation(m,3,false)
    row(m,3,4.18,1.25,2.03,3.05,true,sandstone,true)
    row(m,3,4.18,5.63,1.7,2.98,true,sandstone,true)
    // A splayed three-sided bay rises from the garden wall below the
    // lower cornice. The shallow return faces are glazed in their own plane.
    if(s<0) {
      m.material=course
      m.box(0,12.49,.77,2.53,16.34,1.57,rose)
      m.material=0
      m.push(0,0,1.555)
      for(const y of [5.65,10.22,13.92,17.63]) lightBay(m,0,y,1.05,2.24,7,false,sandstone,true)
      m.pop()
      for(const edge of [-1,1]) {
        m.push(edge*2.01,0,.78,edge*.814)
        m.quad([-1.14,4.32,0],[1.14,4.32,0],[1.14,20.65,0],[-1.14,20.65,0],pinkStone)
        for(const y of [5.65,10.22,13.92,17.63]) lightBay(m,0,y,.95,2.24,7,false,sandstone,true)
        m.pop()
        galleryRail(m,edge*4.17,13.83,.65,2.94)
        galleryRail(m,edge*4.17,17.54,.65,2.94)
      }
      m.box(0,20.77,.83,4.64,.33,1.92,sandstone)
      m.box(0,4.38,.74,4.19,.26,1.81,sandstone)
    }
    for(const xx of [-w/2+.55,0,w/2-.55]) {
      m.box(xx,36.32,-.52,.45,.77,.48,sandstone)
      m.box(xx,36.75,-.52,.62,.16,.61,trim)
    }
    m.pop()
  }
  m.pop()
}

function datePalm(m:MeshBuilder,x:number,z:number,h:number,angle:number,segments=6) {
  m.cylinder(x,h/2,z,.24,.46,h,9,0x7b5c3e)
  for(let i=0;i<14;i++) {
    m.push(x,h,z,angle+i*2.4)
    const reach=2.34+(i%3)*.58, drop=(i%5)*.66
    for(let j=0;j<segments;j++) {
      const a=j/segments,b=(j+1)/segments
      const y=(t:number)=>t*(4-drop)-4.37*t*t
      const w=(t:number)=>.079+.38*Math.sin(t*halfTurn)
      const p:V3=[0,y(a),a*reach],q:V3=[0,y(b),b*reach]
      const l:V3=[-w(a),y(a)-.19,a*reach],r:V3=[w(a),y(a)-.19,a*reach]
      const s:V3=[-w(b),y(b)-.19,b*reach],t:V3=[w(b),y(b)-.19,b*reach]
      m.quad(p,q,t,r,i%2?0x56613b:0x4a5d36)
      m.quad(l,s,q,p,i%2?0x435233:0x414b30)
      m.quad(q,s,l,p,0x435537)
      m.quad(r,t,q,p,0x354229)
    }
    m.pop()
  }
}

function hotelGarden(m:MeshBuilder) {
  m.material=setts
  m.box(0,-.12,11.26,60.62,.34,22.42,0xcdb996)
  m.material=0
  // The shallow garden terrace is set out in eleven bays.
  block(m,0,2.88,59.97,5.86,8.09,rose)
  m.push(0,0,5.81)
  for(let i=-5;i<=5;i++) {
    const x=i*5.25
    lightBay(m,x,.63,3.8,2.03,i+5,false,sandstone,true)
    lightBay(m,x,3.12,4.16,4.17,i+8,true,sandstone,true)
    fanAwning(m,x,5.74,4.27)
  }
  m.box(0,2.89,.17,60,.24,.52,sandstone)
  m.box(0,8.12,.12,60,.25,.64,sandstone)
  m.pop()
  m.box(0,8.13,2.89,60,.21,5.77,0xbb9f80)
  for(let i=-12;i<=12;i++) m.box(i*2.45,8.54,5.75,.21,.93,.26,trim)
  m.box(0,9.01,5.75,59.6,.15,.31,sandstone)
  // Low, faceted pavilion and the planting immediately along the façade.
  m.cylinder(0,1.055,9.48,6.81,6.81,2.04,14,0xb79070,halfTurn/14)
  m.cylinder(0,2.95,9.48,6.74,6.74,1.81,14,glass,halfTurn/14)
  m.cylinder(0,3.96,9.48,6.94,7.3,.3,14,trim,halfTurn/14)
  m.cylinder(0,4.39,9.48,4.25,6.93,.59,14,0xcab593,halfTurn/14)
  for(let i=-4;i<=4;i++) {
    m.push(0,0,9.48,i*halfTurn/7)
    m.box(0,2.97,6.68,.19,1.8,.31,sandstone)
    m.pop()
  }
  for(const s of [-1,1]) {
    m.box(s*19.16,.16,15.72,20.1,.32,9.21,0x707a43)
    for(let i=0;i<7;i++) {
      const x=s*(10.21+i*2.98)
      m.sphere(x,1.04+(i%2)*.54,11.78,1.81,1.14+(i%2)*.54,1.21,i%2?0x506637:0x636f39,6)
      m.sphere(x,.42,20.04,1.76,.47,.68,0x556333,6)
    }
    datePalm(m,s*22.64,14.31,16.37+s*2.36,s*.74)
    datePalm(m,s*12.31,13.79,13.4-s*2.41,s*.43)
  }
}

function kingDavid(m:MeshBuilder) {
  const material=m.material
  m.push(0,0,0,hotelBearing)
  block(m,1,0,60.2,21.8,34.98,rose)
  cornices(m,1,0,60.2,21.8,35.18)
  for(const s of [-1,1]) {
    m.push(1,0,s*10.9,s>0?0:halfTurn)
    elevation(m,13,s<0)
    if(s<0) hotelGarden(m)
    else {
      row(m,13,4.31,.71,2.02,3.51,true,sandstone,true)
      row(m,13,4.31,5.5,1.97,3.16,true,sandstone,true)
      m.box(0,4.94,.23,60,.24,.59,sandstone)
      m.box(0,9.31,.18,60,.29,.48,sandstone)
      m.box(0,4.49,2.84,15.17,.38,5.66,0xb78c60)
      m.box(0,4.72,2.86,15.6,.14,5.84,trim)
      for(const x of [-6.94,-5.87,5.87,6.94]) {
        m.cylinder(x,2.2,5.11,.22,.27,4.57,10,pinkStone)
        m.cylinder(x,4.12,5.11,.42,.23,.36,10,trim)
      }
    }
    for(let i=-18;i<=18;i++) m.box(i*1.6,27.02,.29,.26,.42,.51,sandstone)
    m.pop()
  }
  pavilion(m,-36.93,-1.12,15.74)
  pavilion(m,38.06,1.01,14.11)
  m.pop()
  m.material=material
}

// The chapel projects slightly into the space between the two open galleries.
const ivory=0xd7c8af, greyStone=0xb8a78d

function roundTower(m:MeshBuilder,x:number,z:number) {
  m.push(x,0,z)
  m.material=course
  m.cylinder(0,8.13,0,1.953,1.953,16.86,16,ivory,halfTurn/16)
  m.material=0
  m.cylinder(0,.53,0,2.12,2.24,1.18,16,greyStone)
  m.cylinder(0,15.98,0,2.12,1.98,.36,16,trim)
  m.cylinder(0,16.36,0,2.13,2.13,.41,16,chalk)
  for(let i=-2;i<=2;i++) {
    m.push(0,0,0,i*halfTurn/4)
    m.push(0,0,1.927)
    for(const y of [2.56,6.39,10.21,14.04]) lightBay(m,0,y,.37,.99,i+2,true,chalk)
    m.pop()
    m.pop()
  }
  // Alternating openings in the lantern are transparent across the drum.
  for(let i=0;i<8;i++) {
    m.push(0,0,0,(i+.5)*halfTurn/4)
    m.cylinder(0,19.01,1.724,.202,.235,5.14,8,ivory)
    m.box(0,16.93,1.724,.61,.75,.56,trim)
    m.cylinder(0,20.96,1.724,.394,.221,.41,8,chalk)
    m.pop()
    m.push(0,0,0,i*halfTurn/4)
    m.push(0,0,1.814)
    const p={width:1.16,spring:21.06,rise:.65}
    moulding(m,p,0,.224,.04,.09,[trim,ivory,chalk],8)
    for(let j=0;j<8;j++) {
      const a=arc(p,j/4-1,0,0), b=arc(p,(j+1)/4-1,0,0)
      m.quad(a,[a[0],a[1],-.37],[b[0],b[1],-.37],b,joint)
      m.quad(a,b,[b[0],21.98,0],[a[0],21.98,0],ivory)
    }
    m.pop()
    m.pop()
  }
  m.cylinder(0,21.92,0,1.96,1.95,.72,16,ivory)
  m.cylinder(0,22.36,0,2.29,1.89,.34,16,trim)
  m.cylinder(0,22.65,0,2.28,2.28,.31,16,chalk)
  m.cylinder(0,23.08,0,2.17,2.17,.59,16,ivory)
  for(let i=0;i<12;i++) {
    m.push(0,0,0,i*halfTurn/6)
    m.box(0,22.13,1.95,.28,.52,.51,joint,0,.34)
    m.box(0,23.56,1.954,.64,.44,.46,trim)
    m.pop()
  }
  m.pop()
}

// The roof sculpture is a single pale stone group. Its height above the
// pedestal is six metres. Faceted pleats flare out towards the hem.
function roofSculpture(m:MeshBuilder) {
  const marble=0xe5decc
  m.cylinder(0,.25,0,.91,1.01,.5,16,ivory)
  m.cylinder(0,2.12,0,.54,.88,3.35,16,marble)
  for(let i=0;i<12;i++) {
    m.push(0,0,0,i*halfTurn/6)
    m.tri([-.19,.49,.877],[0,.44,1.011],[0,3.68,.543],ivory)
    m.tri([0,.44,1.011],[.19,.49,.877],[0,3.68,.543],marble)
    m.pop()
  }
  m.sphere(0,3.92,-.08,.73,.87,.53,marble,10)
  m.sphere(-.07,4.84,.039,.441,.616,.427,marble,10)
  m.cylinder(-.07,5.46,.04,.483,.404,.41,12,greyStone)
  m.cylinder(-.07,5.704,.04,.492,.479,.102,12,ivory)
  for(let i=0;i<8;i++) {
    const angle=i*halfTurn/4
    m.cylinder(.39*Math.sin(angle)-.07,5.876,.04+.39*Math.cos(angle),.031,.132,.248,6,trim)
  }
  m.cylinder(.38,3.59,.55,.28,.44,1.22,10,ivory)
  m.sphere(.43,4.32,.69,.293,.327,.304,marble,8)
  for(const s of [-1,1]) {
    m.beam([s*.52,4.13,.03],[s*.65,3.38,.39],.28,marble)
    m.beam([s*.65,3.38,.39],[.32,3.53,.78],.236,ivory)
  }
}

function notreDameChapel(m:MeshBuilder) {
  m.push(1.01,0,-5.44)
  block(m,0,-8.83,13.49,17.66,16.8,ivory)
  roof(m,0,-8.83,13.49,17.66,16.91,chalk)
  block(m,-2,-21.3,18.49,8.37,15.7,greyStone)
  roof(m,-2,-21.3,18.49,8.37,15.83)
  m.push(-2,0,-25.485,halfTurn)
  for(const y of [1.14,5,8.9,12.73]) row(m,5,3.22,y,1.22,2.29,y>12)
  m.pop()
  for(const s of [-1,1]) {
    lightBay(m,s*4.024,.33,1.44,2.81,s+1,true,chalk,true)
    medallion(m,s*4.05,14.1,.09,.693)
    m.box(s*2.28,6.13,1.07,.71,12.4,2.21,trim)
    m.box(s*2.28,2.68,2.38,.84,5.58,.88,greyStone)
    m.cylinder(s*2.28,8.63,2.42,.32,.37,6.38,12,chalk)
    m.cylinder(s*2.28,11.65,2.42,.63,.34,.58,12,trim)
    m.box(s*2.28,5.63,2.45,1.06,.42,1.08,chalk)
    m.box(s*2.28,.46,2.43,1.14,.89,1.14,trim)
    m.box(s*2.76,16.91,.06,.81,2.22,.74,trim)
    m.cylinder(s*2.76,18.21,.06,.045,.486,.77,8,chalk)
  }
  stonework(m,-1.93,1.93,.16,5.19,74,[ivory,0xd4c3a6,0xdccfb0,0xd6c6a8])
  m.push(0,0,.091)
  lightBay(m,0,.18,2.59,3.87,3,true,joint,true)
  const opening={width:2.64,spring:2.71,rise:1.4}
  stoneRing(m,opening,.36,.44)
  m.pop()
  m.push(0,0,.17)
  lightBay(m,0,6.19,2.24,5.28,4,true,trim,true)
  m.pop()
  for(const h of [5.4,12.05]) {
    m.box(0,h,1.32,5.59,.42,3.06,trim)
    m.box(0,h+.25,1.35,5.99,.13,3.24,chalk)
  }
  // Projecting triangular pediment with stone rakes closing over the porch.
  const ridge:V3=[0,14.64,2.89]
  m.tri([-3.25,12.28,2.89],[3.25,12.28,2.89],ridge,ivory)
  for(const s of [-1,1]) {
    const foot:V3=[s*3.25,12.28,2.89]
    m.beam(foot,ridge,.263,chalk,.43)
    m.beam([s*3.25,12.28,1.43],[0,14.64,1.43],.24,trim,2.99)
  }
  medallion(m,0,13.03,2.96,.451)
  m.box(0,15.64,.34,.149,2.11,.18,brass)
  m.box(0,16,.34,1.07,.157,.18,brass)
  m.box(0,17.19,-.7,4.51,.92,3.62,trim)
  m.box(0,18.04,-.7,3.49,.84,2.88,chalk)
  m.cylinder(0,18.96,-.7,1.14,1.49,1.02,12,ivory)
  m.cylinder(0,19.58,-.7,1.28,1.31,.26,12,trim)
  m.push(0,19.71,-.7)
  roofSculpture(m)
  m.pop()
  m.pop()
  roundTower(m,-5.72,-4.33)
  roundTower(m,7.78,-4.96)
}

function chapelGallery(m:MeshBuilder,length:number,n:number) {
  const pitch=(length-.72)/n
  for(const y of [.86,4.65,8.81,12.74]) row(m,n,pitch,y,1.15,2.19,y>12.7,chalk,true)
  m.push(0,0,2.51)
  for(let i=0;i<=n;i++) {
    const x=(i-n/2)*pitch
    m.box(x,1.93,0,.52,4.24,.65,ivory)
    m.box(x,.38,0,.73,.75,.84,trim)
    m.box(x,3.73,0,.81,.31,.9,chalk)
  }
  m.box(0,3.92,-1.08,length,.31,2.96,greyStone)
  m.box(0,4.1,.34,length,.15,.41,chalk)
  m.box(0,4.32,.18,length,.52,.28,trim)
  m.push(0,4.08,0)
  cloister(m,n,pitch,1.89,ivory)
  m.pop()
  m.pop()
  for(const y of [11.77,15.42]) {
    m.box(0,y,.16,length,.27,.41,trim)
    m.box(0,y+.17,.19,length,.11,.46,chalk)
  }
}

function notreDameWing(m:MeshBuilder,s:number) {
  const left=s<0
  const x=left?-37.61:37.86,w=left?13.19:11.26
  const outer=x+s*w/2, inner=x-s*w/2
  const z0=left?-9.21:-10.84, z1=left?22.2:22.88
  const back=-24.23, h=left?16.02:16.25
  const edge=left?-5.21:7.42
  const span=Math.abs(edge-inner)
  // Return wing, back range, and two storeys of arcades around the court.
  block(m,x,(back+z1)/2,w,z1-back,h,0xccbda5)
  roof(m,x,(back+z1)/2,w,z1-back,h+.16,chalk)
  block(m,(edge+inner)/2,(back+z0)/2,span,z0-back,h-.08,0xd1c1a6)
  roof(m,(edge+inner)/2,(back+z0)/2,span,z0-back,h+.08,chalk)
  m.push((edge+inner)/2,0,z0)
  chapelGallery(m,span,7)
  m.pop()
  m.push(inner,0,(z0+z1)/2,-s*right)
  chapelGallery(m,z1-z0,9)
  m.pop()
  m.push(outer,0,(z1+back)/2,s*right)
  for(let i=0;i<4;i++) row(m,14,3.18,.96+3.77*i,1.27,2.21,i===3)
  m.box(0,7.93,.04,z1-back,.28,.3,trim)
  m.pop()
  m.push((outer+edge)/2,0,back,halfTurn)
  for(let i=0;i<4;i++) row(m,11,3.15,.87+3.81*i,1.19,2.24,i===3)
  m.box(0,7.93,.04,Math.abs(outer-edge),.28,.3,trim)
  m.pop()
  m.push(x,0,z1)
  for(const y of [.97,4.91,8.85,12.69]) row(m,3,3.13,y,1.5,2.37,y>12,chalk,true)
  for(const y of [4.01,8.06,11.98,15.57]) m.box(0,y,.08,w,.23,.34,trim)
  m.pop()
  if(left) {
    block(m,-39.12,24.54,8.55,5.02,11.87,ivory)
    roof(m,-39.12,24.54,8.55,5.02,12)
    m.push(-39.12,0,27.05)
    for(const y of [.77,4.74,8.74]) row(m,2,3.55,y,1.44,2.44,true)
    m.pop()
  } else {
    block(m,45.67,-19.49,5.3,8.86,13.05,greyStone)
    roof(m,45.67,-19.49,5.3,8.86,13.17)
  }
  // A low balustrade distinguishes the late roof terrace from the façade.
  m.push((edge+inner)/2,h+.04,z0-.37)
  const nPosts=14
  for(let i=0;i<=nPosts;i++) {
    m.box((i/nPosts-.5)*span,.39,0,.18,.89,.18,chalk)
  }
  m.box(0,.84,0,span,.131,.24,trim)
  m.pop()
}

function notreDame(m:MeshBuilder) {
  const material=m.material
  m.push(0,0,0,notreDameBearing)
  m.material=setts
  m.box(.48,-.11,6.63,63.54,.34,34.35,0xbaaa95)
  m.material=0
  for(const s of [-1,1]) {
    notreDameWing(m,s)
    for(const z of [4.18,19.78]) {
      const x=s*19.16
      m.cylinder(x,.29,z,3.97,4.13,.51,16,trim)
      m.cylinder(x,.51,z,3.75,3.75,.151,16,0x666f40)
      for(let i=0;i<9;i++) {
        const t=i*2*halfTurn/9
        m.sphere(x+2.91*Math.sin(t),.94,z+2.91*Math.cos(t),1.17,.79,1.03,
          i%2?0x637448:0x525f37,6)
      }
      if(z>10) datePalm(m,x,z,7.36+.456*s,.95*s,4)
    }
    for(let i=0;i<4;i++) {
      const z=.45+i*6.03
      m.box(1+s*6.19,.074,z,.21,.021,6.04,ivory)
      m.box(1+s*6.61,.074,z,.084,.021,6.04,greyStone)
    }
  }
  notreDameChapel(m)
  m.pop()
  m.material=material
}

// Mamilla Pool. The terrain cut follows the mapped rim in this rotated frame.
// Centre the 1.8 m masonry band on that line so no ground is visible inside.
const poolYaw=-.0807, cutX=43.82, cutZ=30.75, rim=.9, bed=-6.6
const earth=2, water=3
const poolStone=[0xb5a383,0xc2b194,0xbfae8c,0xaea18a,0xcab89b,0xcebf9e,0xa99579]
const waterMarks=[0x736b54,0x877957,0x918468,0x948364,0x857a63]
const weeds=[0x69703d,0x817b47,0x626135,0x82804c,0x6f7340]

// Viewed from the bed, +Z points inwards. Sloping abutments widen near
// ground level. The coping above continues uninterrupted past each one.
function poolButtress(m:MeshBuilder,x:number,seed:number) {
  const rng=random(seed)
  m.push(x,0,0)
  const radius=.71+.24*rng(), projection=.94+.32*rng()
  const edge=(h:number,s:number,z:number):V3=>[s*(radius-h*.024),h,z]
  const depth=(h:number)=>projection*(.51-h*.094)
  m.material=course
  for(let j=0;j<4;j++) {
    const a=bed+j*1.64,b=a+1.64
    const l=edge(a,-1,depth(a)),r=edge(a,1,depth(a))
    const u=edge(b,-1,depth(b)),v=edge(b,1,depth(b))
    m.quad(l,r,v,u,j===0?waterMarks[2]:poolStone[(seed+j)%7])
    m.quad(edge(a,-1,-.035),l,u,edge(b,-1,-.035),j===0?waterMarks[1]:0xaa997c)
    m.quad(r,edge(a,1,-.035),edge(b,1,-.035),v,j===0?waterMarks[0]:0x99886e)
  }
  m.material=0
  m.box(0,-.01,.29,radius*2+.18,.24,.76,trim)
  m.box(0,-.185,.276,radius*2+.07,.117,.661,poolStone[2])
  m.pop()
}

function poolWall(m:MeshBuilder,length:number,seed:number,buttresses:number[]) {
  const rng=random(seed)
  m.material=course
  m.box(0,(bed+.056)/2,-rim,length,.056-bed,rim*2,0xb7a78e)
  // Dark weathering below the plaster and broken bands of the stone lining.
  let x=-length/2
  while(x<length/2) {
    const end=Math.min(x+1.28+2.8*rng(),length/2)
    const h=bed+1.03+.28*Math.sin(x*.46)+.29*rng()
    m.quad([x,bed,.015],[end,bed,.015],[end,h+.19*rng(),.015],[x,h,.015],
      waterMarks[Math.floor(rng()*waterMarks.length)])
    x=end
  }
  m.material=0
  for(let row=0;row<12;row++) {
    let left=-length/2
    while(left<length/2-.005) {
      let right=left+.67+1.18*rng()
      if(length/2-right<.29) right=length/2
      const y=bed+row*.55, d=.017+rng()*.048
      const weather=Math.sin(left*.36+row*.43)+.7*Math.sin(left*.92-row*.24)
      if(row===11 || rng()<.25+.17*weather) {
        const c=(row<2?waterMarks:poolStone)
        const colour=c[Math.floor(rng()*c.length)]
        const a:V3=[left+.014,y+.022,d], b:V3=[right-.007,y+.022,d]
        const e:V3=[left+.04,y+.52,d], f:V3=[right-.018,y+.49,d]
        m.quad(a,b,f,e,colour)
        if(d>.041) m.quad(e,f,[right-.016,y+.53,0],[left+.047,y+.54,0],trim)
      } else if(weather<-.2 && row>2) {
        const c=poolStone[Math.floor(rng()*poolStone.length)]
        m.tri([left,y+.07,.011],[left+.27,y+.04,.011],[left+.071,y+.42,.011],c)
      }
      left=right
    }
  }
  // Capstones are hand-set, with a shallow bevel on the inner edge.
  x=-length/2
  while(x<length/2-.001) {
    let end=x+1.03+rng()*.88
    if(length/2-end<.34) end=length/2
    const y=.137+rng()*.082, a=x+.012, b=end-.012
    const stone=poolStone[Math.floor(rng()*poolStone.length)]
    m.quad([a,.025,.054],[b,.025,.054],[b,y-.05,.054],[a,y-.05,.054],stone)
    m.quad([a,y-.05,.054],[b,y-.05,.054],[b,y,-.018],[a,y,-.018],trim)
    flag(m,(a+b)/2,y,-rim-.009,b-a,2*rim-.018,stone)
    m.quad([b,.042,-2*rim],[a,.042,-2*rim],[a,y,-2*rim],[b,y,-2*rim],joint)
    if(rng()<.42) {
      const w=.12+.16*rng(), h=.53+.66*rng()
      m.tri([a,y-.079,.071],[a+w,y-.14,.071],[a+.11,-h,.071],0x726f46)
      m.tri([a+.09,-h,.074],[a+w,y-.14,.074],[a+w+.14,y-.24,.074],0x535d34)
    }
    x=end
  }
  for(const x of buttresses) poolButtress(m,x,seed+Math.round(x)+50)
}

function westStair(m:MeshBuilder) {
  const rng=random(273)
  const steps=36, rise=(.155-bed)/steps, run=.372, width=2.36
  // Looking north from the head of the stair, the long edge abuts the west
  // wall. The worn nosings and joints vary independently of the rise.
  m.push(-cutX+rim+width/2,.155,21.07)
  for(let i=0;i<steps;i++) {
    const y=-rise*i,z=-run*(i+.5), near=z+run/2, far=z-run/2
    const left=-width/2, right=width/2, bottom=bed-.155
    m.material=course
    m.quad([right,bottom,near],[right,bottom,far],
      [right,y-.08,far],[right,y-.08,near],0xa99476)
    m.quad([right,y-rise,far],[left,y-rise,far],[left,y-.08,far],[right,y-.08,far],0x917f64)
    if(i===0) {
      m.box(0,bottom/2,.58,width,-bottom,1.16,0xb5a184)
      m.box(0,.019,.58,width+.02,.038,1.16,trim)
    }
    m.material=0
    const mid=(rng()-.5)*.71
    flag(m,mid,y-.005,z-.019,.022,run+.038,shade)
    m.quad([mid+.012,y-.099,far-.029],[mid-.012,y-.099,far-.029],
      [mid-.012,y-.005,far-.029],[mid+.012,y-.005,far-.029],shade)
    for(const s of [-1,1]) {
      const a=s<0?left:mid+.007, b=s<0?mid-.007:right
      const c=poolStone[(i+3*s+7)%7]
      flag(m,(a+b)/2,y,z-.019,b-a,run+.038,c)
      m.quad([b,y-.098,far-.038],[a,y-.098,far-.038],
        [a,y,far-.038],[b,y,far-.038],c)
      if(s>0) m.quad([b,y-.098,near],[b,y-.098,far-.038],
        [b,y,far-.038],[b,y,near],c)
      if(rng()>.46) flag(m,mid+s*.38,y+.004,z,.19+rng()*.4,.08,0x95896f)
    }
  }
  m.pop()
}

// Ragged, flat patches fit into cracks in the exposed bed. The larger pools
// have an outer damp margin and a separate, low reflective surface.
function patch(m:MeshBuilder,x:number,z:number,y:number,w:number,d:number,n:number,seed:number,
  colour:number) {
  const rng=random(seed)
  const p:V3[]=[]
  for(let i=0;i<n;i++) {
    const a=2*halfTurn*i/n
    const t=.35+rng()*.65
    p.push([x+Math.sin(a)*w*t,y,z+Math.cos(a)*d*t])
  }
  for(let i=0;i<n;i++) m.tri([x,y,z],p[i],p[(i+1)%n],colour)
}

function rainwater(m:MeshBuilder,x:number,z:number,w:number,d:number,n:number,seed:number) {
  const rng=random(seed)
  const shore:V3[]=[],wet:V3[]=[],edge:V3[]=[],centre:V3[]=[]
  for(let i=0;i<n;i++) {
    const a=i*halfTurn*2/n
    const f=1+.077*Math.sin(5*a)+.146*Math.cos(3*a)+.056*rng()
    const u=w*Math.sin(a)*f,v=d*Math.cos(a)*f
    const p=(t:number,y:number):V3=>[x+t*u,bed+y,z+t*v]
    shore.push(p(1.01+.07*rng(),.029))
    wet.push(p(1,.033))
    edge.push(p(.976,.073))
    centre.push(p(.91+.059*rng(),.073))
  }
  for(let i=0;i<n;i++) {
    const j=(i+1)%n
    m.material=earth
    m.quad(wet[i],shore[i],shore[j],wet[j],0x887959)
    m.quad(edge[i],wet[i],wet[j],edge[j],0x777048)
    m.material=water
    m.quad(centre[i],edge[i],edge[j],centre[j],0x757249)
    m.tri([x,bed+.073,z],centre[i],centre[j],0x5a6254)
    if(w>10 && i%5===0) {
      const [u,,v]=edge[i]
      reedClump(m,u,v,.51+rng()*.74,seed+i)
      reedClump(m,u+.32,v+.37,.36+rng()*.88,seed+97-i)
    }
  }
  m.material=0
}

function reedClump(m:MeshBuilder,x:number,z:number,size:number,seed:number) {
  const rng=random(seed)
  m.material=0
  m.push(x,bed,z)
  const reeds=[0x998048,0xad9158,0xc2aa69,0x937f46,0xa19155]
  for(let i=0;i<7;i++) {
    const a=i*2.4
    const w=size*(.11+.5*rng()), h=size*(.31+.74*rng())
    const dx=Math.cos(a),dz=Math.sin(a)
    const l:V3=[w*.47*dx-.067*dz,0,w*.47*dz+.067*dx]
    const r:V3=[w*.47*dx+.067*dz,0,w*.47*dz-.067*dx]
    const tip:V3=[w*dx,h,w*dz]
    m.tri(l,r,tip,reeds[i%5])
    m.tri(r,l,tip,reeds[(i+3)%5])
  }
  m.pop()
}

function basinBed(m:MeshBuilder) {
  const rng=random(4928)
  const sx=(cutX-rim)/9, sz=(cutZ-rim)/7
  m.material=earth
  m.box(0,bed-.104,0,cutX*2,.2,cutZ*2,0x998e78)
  const tiles=[0xc4b79c,0xb6a98e,0xb8ab92,0xc3b697,0xbcae95,0xc0b39a]
  for(let i=-9;i<9;i++) {
    for(let j=-7;j<7;j++) {
      const x=(i+.5)*sx,z=(j+.5)*sz
      flag(m,x,bed,z,sx-.033,sz-.037,tiles[Math.floor(rng()*tiles.length)])
      if(Math.hypot(x-19.4,z-1.28)<13) continue
      if(rng()<.35) {
        const u=x+(rng()-.5)*4, v=z+(rng()-.5)*3
        patch(m,u,v,bed+.006,1.1+rng()*1.39,.59+rng()*.92,9,100+i*14+j,0xac9e7b)
      }
      if(i>-9 && rng()<.42) {
        patch(m,x-sx/2,z+2*rng()-1,bed+.014,.24+rng()*.73,1.61+rng()*2.45,10,242+i*14+j,
          weeds[Math.floor(rng()*weeds.length)])
      }
      if(j>-7 && rng()<.38) {
        patch(m,x+2*rng()-1,z-sz/2,bed+.019,1.27+2.44*rng(),.18+rng()*.82,10,456+i*14+j,
          weeds[Math.floor(rng()*weeds.length)])
      }
    }
  }
  rainwater(m,19.4,1.28,18.59,20.3,104,451)
  rainwater(m,-3.21,11.14,4.51,3.94,32,731)
  rainwater(m,-8.87,6.43,2.96,1.73,19,52)
  for(let i=0;i<88;i++) {
    const x=-37.12+76.7*rng(),z=-27.26+54.52*rng()
    const h=.31+1.06*rng()
    const onBank=x>=3 && Math.hypot(x-19.4,z)>11.81
    reedClump(m,x,z,onBank?h:h*.61,i+4)
  }
  for(const [x,z] of [[4.87,15.2],[34.22,-13.82],[35.14,-13.31],[1.19,-7.29]]) {
    for(let i=0;i<5;i++) reedClump(m,x+rng(),z+rng(),1.46+rng()*.29,72+i)
  }
}

function poolTree(m:MeshBuilder,x:number,z:number,h:number,seed:number) {
  const rng=random(seed), bark=0x725b43
  m.push(x,0,z)
  m.cylinder(0,h*.228,0,.16,.36,h*.488,7,bark)
  const canopy=[0x55633b,0x647244,0x455939,0x6d7943,0x5d6e41]
  for(let j=0;j<5;j++) {
    const a=j*2.4+rng()*.55
    const p:V3=[1.17*Math.sin(a),h*(.44+.18*rng()),1.17*Math.cos(a)]
    const q:V3=[p[0]*1.66,p[1]+h*.17,p[2]*1.66]
    m.beam([0,h*.29,0],p,.24,bark)
    m.beam(p,q,.127,bark)
    m.sphere(...q,1.74,h*(.19+.074*rng()),1.97,canopy[j],6)
    m.sphere(p[0],q[1]+.84,p[2],1.69,1.64,1.51,canopy[(j+2)%5],5)
  }
  m.sphere(0,h*.82,0,2.13,h*.18,2.36,0x58693a,6)
  m.pop()
}

function cemeteryEdge(m:MeshBuilder) {
  // A few uninscribed stepped markers suggest the group north of the basin.
  // Positions are illustrative and do not identify individual graves.
  for(const [x,z,h] of [[-13.8,-39.36,.81],[-11.81,-36.94,.44],[-9.25,-42.16,.71],
    [-4.32,-38.26,1.05],[1.21,-43.24,.47],[3.63,-37.44,.68]]) {
    m.push(x,0,z,-.28)
    m.material=course
    m.box(0,.051,0,2.36,.26,1.28,0xb8ab93)
    m.box(0,.226,0,2.16,.16,1.09,trim)
    m.box(0,.394,0,1.91,.22,.86,0xc5b599)
    m.material=0
    m.box(-.71,.43+h/2,0,.38,h,.721,0xcbbb9f)
    m.box(-.71,.43+h,0,.47,.117,.82,trim)
    for(const s of [-1,1]) {
      m.box(-.71,.535+h,-.198*s,.46,.1,.421,joint,0,s*.17)
    }
    m.pop()
  }
  for(const [x,z,h] of [[-33.71,-35.7,8.29],[-25.63,-37.18,6.09],[14.71,-35.02,9.16],
    [28.22,-36.13,7.23],[45.95,-21.29,8.49],[47.07,-3,7.11],[46.81,16.14,9.36],
    [-46.27,10.39,6.57],[-43.02,32.91,8.43]]) {
    poolTree(m,x,z,h,Math.round(10*h))
  }
  const rng=random(712)
  for(let i=0;i<43;i++) {
    const x=(rng()-.5)*75
    const z=(i%4===0?1:-1)*(cutZ+1.88+rng()*1.49)
    m.sphere(x,.29,z,.42+rng()*.43,.38+rng()*.4,.61,weeds[i%5],5)
  }
}

function pumpHouse(m:MeshBuilder) {
  // Modest mass on the southeast rim. The location is documented, the
  // dimensions of this interpretation are estimated.
  m.push(36.31,0,33.64)
  block(m,0,0,6.07,3.82,3.2,0xbaa888)
  roof(m,0,0,6.07,3.82,3.32)
  for(const s of [-1,1]) {
    m.push(0,0,s*1.91,s>0?0:halfTurn)
    rectangle(m,-1.5,.071,.027,1.24,2.14,shade)
    rectangle(m,-1.5,.097,.045,1.05,2.02,0x474e43)
    m.box(-1.5,2.29,.069,1.65,.22,.2,trim)
    lightBay(m,1,1.14,1.31,1.03,7,false,trim,true)
    m.pop()
    m.push(s*3.035,0,0,s*right)
    lightBay(m,0,1.17,1.06,1,5,false,trim,true)
    m.pop()
  }
  m.pop()
}

function mamillaPool(m:MeshBuilder) {
  const material=m.material
  m.push(0,0,0,poolYaw)
  basinBed(m)
  for(const side of [-1,1]) {
    m.push(0,0,side*(cutZ-rim),side>0?halfTurn:0)
    poolWall(m,2*(cutX+rim),405+side,[-34,-23,-12,0,11,22,33])
    m.pop()
    m.push(side*(cutX-rim),0,0,-side*right)
    poolWall(m,2*(cutZ-rim),511+side,side<0?[-25,1.54,13.3,24.2]:[-24,-12,0,12,24])
    m.pop()
  }
  westStair(m)
  cemeteryEdge(m)
  pumpHouse(m)
  m.pop()
  m.material=material
}

// The northwest elevation of al-Kubakiyya faces local +Z. Keep the façade
// within the mapped corner of the next building and the path to the west.
const kubakiyyaYaw=-2.52
const tombStone=[0xc4b394,0xc7b79e,0xbeab8e,0xb3a185,0xc9bca1,0xc5b8a1,0xbaab94]
const domeStone=[0xa99c84,0xb1a68f,0xafa086,0xa29782,0x928776,0x978e78]

function carvedBracket(m:MeshBuilder,x:number) {
  m.push(x,1.15,0)
  m.cylinder(0,.075,.176,.145,.065,.15,9,0xab9876)
  m.cylinder(0,.187,.176,.153,.133,.105,10,joint)
  m.cylinder(0,.328,.163,.237,.134,.207,10,0xb5a385)
  for(let i=-2;i<=2;i++) {
    m.push(0,0,.167,i*.58)
    m.quad([0,.224,.146],[.061,.35,.202],[0,.441,.264],[-.061,.35,.202],trim)
    m.sphere(0,.443,.254,.048,.041,.056,0xbea885,5)
    m.pop()
  }
  m.box(0,.482,.165,.487,.089,.497,joint)
  m.box(0,.558,.166,.55,.091,.528,0xc2ac8c)
  m.box(0,.641,.161,.593,.088,.591,trim)
  m.pop()
}

// A three-lobed recess within the wider pointed moulding. Each spring and
// return is modelled in depth down to the inset tympanum.
function trefoil(m:MeshBuilder) {
  const mortars=[0x96846d,0x9d8d75,0x84745c]
  const curve=(a:number,z:number):V3=>{
    if(Math.abs(a)<=1) {
      return [.409*Math.sin(a*right),2.38+.432*Math.cos(a*right),z]
    }
    const t=(Math.abs(a)-1)*right
    return [Math.sign(a)*(.409+.397*Math.sin(t)),1.735+.645*Math.cos(t),z]
  }
  for(let j=0;j<36;j++) {
    const a=j/9-2, b=(j+1)/9-2
    const l=curve(a,0), r=curve(b,0)
    const p=curve(a,-.199), q=curve(b,-.199)
    m.quad(l,p,q,r,mortars[j%3])
    // The lobes meet the surrounding stone at the underside of the archivolt.
    const border=(v:V3):V3=>{
      const t=Math.asin(v[0]/1.083)
      return [1.083*Math.sin(t),1.737+1.278*Math.cos(t),0]
    }
    m.quad(l,r,border(r),border(l),tombStone[Math.floor(j/3)%7])
    m.tri([0,1.558,-.198],q,p,0xac9d83)
  }
  for(const s of [-1,1]) {
    m.box(s*.862,.883,-.049,.121,1.747,.114,0xac9b80)
    m.box(s*.879,2.31,-.127,.181,1.17,.227,0xab9b81)
    m.box(s*.761,.873,-.146,.096,1.741,.092,joint)
    m.box(s*.612,.792,-.221,.202,1.49,.211,0xa99b85)
    m.box(s*.662,.22,-.005,.261,.451,.508,0xbcaa8f)
    m.box(s*.664,.474,-.005,.308,.076,.55,trim)
  }
  m.box(0,1.604,-.13,1.36,.207,.174,0xb3a08a)
  for(let i=-2;i<=2;i++) {
    const dx=i*.281
    m.quad([dx*.887-.118,1.712,-.182],[dx*.887+.118,1.712,-.182],
      [dx+.137,1.968,-.182],[dx-.137,1.968,-.182],tombStone[i+2])
  }
  rectangle(m,0,.026,-.204,.944,1.481,0x2e332d)
  rectangle(m,0,.117,-.194,.831,1.328,0x40544b)
  for(const s of [-1,1]) {
    rectangle(m,s*.368,.162,-.184,.048,1.217,0x364338)
    rectangle(m,0,.779+s*.578,-.178,.756,.054,0x364338)
  }
  m.box(0,.057,-.048,1.013,.114,.48,0xb3a891)
  m.push(0,0,-.19)
  panel(m,0,2.539,.044,.501,.322,4)
  m.pop()
}

function mausoleumPortal(m:MeshBuilder) {
  const opening={width:2.19,spring:1.819,rise:1.35}
  // Side benches, wall cheeks, recessed centre and projecting imposts.
  for(const s of [-1,1]) {
    m.box(s*1.967,1.553,-.17,2.066,3.62,.34,joint)
    const l=s<0?-2.99:.93
    stonework(m,l,l+2.065,.028,3.352,35+s,tombStone)
    m.box(s*.929,1.818,-.007,.171,.148,.206,trim)
    carvedBracket(m,s*1.39)
  }
  m.box(0,2.509,-.293,1.91,1.715,.144,0xb6a88f)
  m.box(0,1.544,-.302,1.92,3.67,.128,0x8c7964)
  trefoil(m)
  moulding(m,opening,0,.044,.016,.151,[shade,joint],28)
  moulding(m,opening,.044,.112,.151,.185,tombStone,28)
  moulding(m,opening,.112,.231,.185,.266,[trim,0xc6b69a,0xc9b69a],28)
  moulding(m,opening,.231,.262,.266,.159,[joint],28)
  moulding(m,opening,.262,.356,.159,.225,tombStone,28)
  moulding(m,opening,.356,.414,.225,.245,[0xcbb796,0xd7c5a9],28)
  moulding(m,opening,.414,.478,.245,.108,domeStone,28)
  moulding(m,opening,.478,.49,.108,-.002,[shade],28)
  // Masonry closes the gap behind the arch where it breaks the roofline.
  for(let i=0;i<28;i++) {
    const a=arc(opening,i/14-1,.48,-.01), b=arc(opening,(i+1)/14-1,.48,-.01)
    const c:V3=[b[0],b[1],-.21],d:V3=[a[0],a[1],-.21]
    m.quad(a,b,c,d,0xb1a487)
    if(Math.min(a[1],b[1])>3.08) {
      m.quad([a[0],3.08,-.01],[b[0],3.08,-.01],b,a,tombStone[i%7])
    }
    m.quad([b[0],1.71,-.21],[a[0],1.71,-.21],d,c,0xa4977e)
  }
}

// Block joints follow successive rings on the dome, with a slight stagger
// between adjacent courses. The base of the cap sits on a stone drum.
function masonryCupola(m:MeshBuilder) {
  m.material=course
  m.cylinder(0,3.707,0,2.08,2.08,.746,32,0xb2a38a)
  m.material=0
  m.cylinder(0,4.096,0,2.135,2.12,.123,32,0xb7a78d)
  m.cylinder(0,4.18,0,2.143,2.146,.076,32,0xc9b695)
  cap(m,4.195,1.839,1.687,32,0x817962)
  for(let i=0;i<32;i++) {
    m.push(0,0,0,i*halfTurn/16)
    m.box(0,3.964,2.047,.143,.214,.185,domeStone[i%6],0,.192)
    for(let j=0;j<3;j++) {
      m.push(0,0,0,(j%2)*halfTurn/32)
      rectangle(m,0,3.37+j*.239,2.079,.396,.223,domeStone[(i*7+j*3)%6])
      m.pop()
    }
    m.pop()
  }
  const point=(i:number,j:number,n:number,phase:number,depth:number):V3=>{
    const a=(i+phase)*halfTurn*2/n,b=j*right/10
    const r=(1.846+depth)*Math.cos(b)
    return [r*Math.sin(a),4.211+(1.695+depth)*Math.sin(b),r*Math.cos(a)]
  }
  for(let j=0;j<10;j++) {
    const n=j<6?24:16
    for(let i=0;i<n;i++) {
      const phase=(j%2)*.5
      const a=point(i,j,n,phase,0), b=point(i+1,j,n,phase,0)
      const u=point(i,j+1,n,phase,0), v=point(i+1,j+1,n,phase,0)
      const colour=domeStone[(i*13+j*5+Math.floor(i/4))%6]
      if(j===9) m.tri(a,b,[0,5.906,0],colour)
      else m.quad(a,b,v,u,colour)
      const l=point(i,j,n,phase+.032,.019),r=point(i+1,j,n,phase-.032,.019)
      const p=point(i,j+.945,n,phase+.032,.018)
      const q=point(i+1,j+.945,n,phase-.032,.018)
      m.quad(l,r,q,p,colour)
      m.quad(a,l,p,u,0x736756)
      if(j===9) m.tri(p,q,[0,5.906,0],0x857661)
      else m.quad(p,q,v,u,0x857661)
    }
  }
  m.cylinder(0,5.937,0,.046,.076,.138,10,0x938977)
}

function mausoleumWindow(m:MeshBuilder,x:number) {
  m.push(x,0,0)
  const y=.504
  const arch={width:.86,spring:1.865,rise:.418}
  rectangle(m,0,y,-.138,.86,1.37,0x36372e)
  for(let i=0;i<14;i++) {
    const a=arc(arch,i/7-1,0,-.138), b=arc(arch,(i+1)/7-1,0,-.138)
    m.tri([0,1.865,-.138],b,a,0x383629)
  }
  moulding(m,arch,0,0,-.138,.032,[shade],14)
  moulding(m,arch,0,.192,.032,.065,tombStone,14)
  m.box(0,1.767,-.007,1.224,.208,.235,0xc4b497)
  m.box(0,y,-.061,1.18,.153,.417,trim)
  for(const s of [-1,1]) m.box(s*.49,1.146,-.103,.121,1.259,.252,0xb6a68d)
  for(let i=-2;i<=2;i++) m.box(i*.151,1.104,-.014,.027,1.146,.03,iron)
  for(const h of [.839,1.292]) m.box(0,h,-.021,.876,.035,.027,iron)
  m.pop()
}

function mausoleumSide(m:MeshBuilder,double:boolean,seed:number) {
  const spans=double?[[-2.996,-1.799],[-.762,.762],[1.799,2.996]]:[[-2.996,-.513],[.513,2.996]]
  for(const [left,right] of spans) {
    m.box((left+right)/2,1.571,-.136,right-left,3.586,.272,joint)
    stonework(m,left,right,.041,3.343,seed+Math.floor(left*5),tombStone)
  }
  const windows=double?[-1.284,1.284]:[0]
  for(const x of windows) {
    m.box(x,.167,-.146,1.042,.526,.294,joint)
    m.box(x,2.832,-.156,1.041,1.055,.294,0xb0a08a)
    stonework(m,x-.513,x+.513,2.315,3.33,seed,tombStone)
    mausoleumWindow(m,x)
  }
}

function alKubakiyya(m:MeshBuilder) {
  const material=m.material
  m.push(0,0,0,kubakiyyaYaw)
  block(m,0,0,5.454,5.35,3.33,0xb6a285)
  m.box(0,.014,0,6.015,.23,6.014,0xa6937e)
  m.box(0,3.32,0,6.018,.094,6.024,0xbaad92)
  for(let side=0;side<4;side++) {
    m.push(0,0,0,side*right)
    m.push(0,0,3)
    if(side===0) mausoleumPortal(m)
    else mausoleumSide(m,side===2,881+13*side)
    // Small dark repairs and isolated tufts at the parapet.
    const rng=random(447+13*side)
    for(let i=0;i<12;i++) {
      const x=rng()*5.8-2.9
      if(side===0 && Math.abs(x)<1.18) continue
      for(let k=0;k<4;k++) {
        const b=x+.19*rng()-.095
        const y=3.36-.172*rng()
        m.tri([b-.046,3.355,.041],[b+.028,y,.041],[b+.064,3.357,.042],0x897958)
      }
      m.sphere(x,3.366,-.018,.042+.138*rng(),.013+.044*rng(),.093,weeds[i%5],5)
    }
    m.pop()
    m.pop()
  }
  masonryCupola(m)
  m.pop()
  m.material=material
}

const district:District={
  id:'jaffa',
  issue:'ATLAS-0006',
  name:'Mamilla and Jaffa Gate',
  summary:'The pedestrian street through Mamilla leads to the bent passage at Jaffa Gate. Farther west, a seasonal pool lies in the historic Muslim cemetery. The YMCA tower faces the King David Hotel, and twin towers frame Notre Dame’s chapel.',
  observations:[
    'A pointed recess frames the lower arch at Jaffa Gate.',
    'A bridge spans the glazed shopfronts of Mamilla Avenue.',
    'Two domed halls flank the YMCA’s cypress garden.'
  ],
  landmarks:[
    {
      id:'jaffa-gate', name:'Jaffa Gate · باب الخليل · שער יפו',
      lon:35.2275435,lat:31.7766282,clear:21,range:29,yaw:-1.99,
      note:'The gate inscription dates to 1538. A shallow arch sits inside the pointed recess, and the passage turns at a right angle. The carving and stone colours are approximate.',
      build:jaffaGate
    },
    {
      id:'mamilla-avenue', name:'Mamilla Avenue',
      lon:35.2264789,lat:31.7769161,clear:62,range:31,yaw:.83,
      note:'Shops, cafés and changing sculpture displays line the pedestrian street. This section follows the mapped route. The individual shop bays and artworks are illustrative.',
      build:mamilla
    },
    {
      id:'ymca-jerusalem', name:'Jerusalem International YMCA',
      lon:35.2215523,lat:31.7742883,clear:59,range:117,yaw:1.022,
      note:'The YMCA opened here in 1933. A six-winged relief rises above the garden between two domed halls. The model follows the YMCA’s published tower height of about 46 metres.',
      build:ymca
    },
    {
      id:'king-david-hotel', name:'King David Hotel',
      lon:35.2225158,lat:31.7743582,clear:50,range:112,yaw:1.29,
      note:'Two upper floors changed the hotel’s silhouette in the 1960s. The garden façade combines pink stone and a long arched terrace. The awnings and planting are illustrative.',
      build:kingDavid
    },
    {
      id:'notre-dame-centre', name:'Notre Dame of Jerusalem Center',
      lon:35.2259506,lat:31.7800022,clear:55,range:101,yaw:2.101,
      note:'The six-metre sculpture above the chapel dates to 1904. Round towers rise on either side of it. Their proportions and the garden beds are estimates from photographs.',
      build:notreDame
    },
    {
      id:'mamilla-pool', name:'Mamilla Pool · بركة مأمن الله · בריכת ממילא',
      lon:35.2206217,lat:31.7779825,clear:58,range:114,yaw:2.84,
      note:'Stone buttresses line this former reservoir in Mamilla Cemetery. Winter rain can gather on the bed. The water level and state of restoration in December 2026 are uncertain.',
      build:mamillaPool
    },
    {
      id:'al-kubakiyya', name:'Al-Kubakiyya Mausoleum · القبة الكبكية',
      lon:35.2216082,lat:31.7784723,clear:4.5,range:15,yaw:-2.24,
      note:'The inscription above the northwest doorway records a death in 1289. A stone dome rises over a square room. The sealed doorway and weathering follow later photographs.',
      build:alKubakiyya
    }
  ]
}
export default district
