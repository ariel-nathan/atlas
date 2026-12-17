import type {MeshBuilder, V3} from '../../mesh.ts'
import type {District} from '../types.ts'

// © OpenStreetMap contributors, ODbL 1.0. Controls and version links in
// docs/research/jerusalem-jaffa.md. Local +Z runs southeast at both sites.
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

const district:District={
  id:'jaffa',
  issue:'ATLAS-0006',
  name:'Mamilla and Jaffa Gate',
  summary:'Mamilla’s shopfronts give way to a paved plaza. The old pedestrian route bends inside Jaffa Gate, beside the wider opening made in 1898.',
  activities:[
    'Meeting a walking group under Jaffa Gate’s pointed arch',
    'Arranging fruit on a cart beside the gate',
    'Setting café tables along Mamilla Avenue',
    'Stopping to look at an outdoor sculpture',
    'Following the bend in the gate toward the market'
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
    }
  ]
}
export default district
