import type {V3} from '../../../mesh.ts'
import {c,flag,masonry,panel,passage,pave,right,rock,shaft,sides,slab,steps,taper,turn,type M} from './stone.ts'

// The fascia is geometric, with a central disc and a short drop moulding.
// These details stand in for lost carving. No pseudo-inscription.
function frieze(m:M,w:number,y:number,z:number,bays:number,disc=true){
  m.box(0,y,z,w,.91,.29,c.cream)
  const step=w/bays
  for(let i=0;i<bays;i++) {
    const x=(i+.5)*step-w/2
    for(const s of [-1,0,1])panel(m,x+.114*s,y,z+.154,.069,.64,c.ledge)
    if(i>0&&disc){
      const a=x-step/2
      for(let j=0;j<8;j++){
        const p=(t:number):V3=>[a+.208*Math.cos(t*turn/8),y+.208*Math.sin(t*turn/8),z+.151]
        m.tri([a,y,z+.213],p(j),p(j+1),j%2?c.shell:c.ashlar)
      }
    }
  }
  m.box(0,y+.53,z,w+.17,.23,.5,c.chalk)
  m.box(0,y-.54,z,w+.08,.19,.46,c.cut)
}

export function kings(m:M) {
  // 26 x 27 metre sunken court. Eight and a half metres of rock rise
  // above the floor. An arched opening on the south reaches the landing.
  slab(m,0,0,26.1,27,.12,c.cut)
  pave(m,0,.144,0,25.98,26.97,11,12)
  masonry(m,0,3.81,-16.78,26,9.21,6.56,c.ledge)
  masonry(m,16.01,3.83,-2.8,6.02,9.22,34.5,c.ledge)
  masonry(m,-6.53,3.78,15.01,23.54,9.16,3.03,c.cut)
  masonry(m,14.59,3.78,15.01,8.87,9.16,3.03,c.cut)
  passage(m,7.7,0,15.01,4.95,3.03,8.11,1.54,2.99,.26)
  masonry(m,-19.27,3.77,-3.5,4.36,9.16,33.06,c.ledge)
  for(const s of sides){
    masonry(m,-15.05,3.84,10.3*s,4.15,9.22,6.44,c.cut)
    for(let j=0;j<5;j++)
      m.box(-12.95,1.61+j*1.36,10.29*s,.14,.96,5.93,j%2?c.ashlar:c.cut)
  }
  m.push(-13,0,0,right)
  steps(m,0,.15,.03,14,.59,3)
  slab(m,0,-2,14.16,4.15,.75,c.ashlar)
  panel(m,3.43,1.91,-4.07,2.16,2.31,c.shadow)
  for(const s of sides){
    shaft(m,2.41*s,.75,-.35,5.05,.395,c.shell,true)
    masonry(m,6.92*s,3.25,-.33,1.21,5.1,1.03,c.cream)
    m.box(s*7.02,5.49,-.16,1.66,.65,1.59,c.chalk)
  }
  masonry(m,0,7.09,-1.93,14.73,2.63,4.29,c.ashlar)
  m.box(0,6.08,.19,15.51,.54,.57,c.shell)
  frieze(m,15.33,6.98,.209,12)
  m.box(0,7.95,.292,15.72,.42,.71,c.cream)
  m.pop()

  // The broad approach descends eastwards. The main court and the pair
  // of openings of the east bath are visible from different directions.
  slab(m,.2,21.11,34.22,9.26,.142,c.ledge)
  let run=0
  for(let j=0;j<35;j++){
    const d=j%3===1?1.01:.416,h=(35-j)*.235
    m.box(-19.64+run+d/2,h/2+.12,21.03,d+.01,h,9,j%3?c.walk:c.ashlar)
    run+=d
  }
  m.push(14.94,0,21.13,-right)
  for(const s of sides)passage(m,s*2.36,0,0,4.72,3.97,8.21,1.23,1.71,.21,11)
  panel(m,0,2.66,-2.06,9.2,5.57,c.shadow)
  masonry(m,0,3.83,-3.11,9.4,9.22,2.18,c.ledge)
  m.pop()
  m.push(7.32,0,27.27,Math.PI)
  passage(m,0,0,0,7.74,3.58,8.12,1.38,1.82,.24,11)
  panel(m,0,2.7,-1.88,7.5,5.46,c.shadow)
  masonry(m,0,3.81,-2.51,7.7,9.22,1.24,c.ledge)
  m.pop()
  masonry(m,-8.63,3.8,27.82,24.38,9.24,4.58,c.cut)
  masonry(m,15.11,3.8,27.82,8.07,9.24,4.58,c.ledge)
  for(let i=0;i<3;i++){
    masonry(m,-15.46,8.71,-9.29+i*9.26,5.01,.76,4.42,c.ashlar)
    m.box(-15.46,9.141,-9.29+i*9.26,4.64,.22,4.13,c.cut)
  }
}

function square(m:M,w:number,d:number,h:number){
  masonry(m,0,h/2-.31,0,w,h+.65,d,c.cut)
  m.box(0,.44,0,w+.41,.98,d+.41,c.ledge)
  for(let i=0;i<4;i++) {
    const span=i%2?d:w,side=i%2?w/2:d/2
    m.push(0,0,0,i*right)
    for(const s of sides){
      masonry(m,s*(span/2-.27),h/2,side,.51,h,.38,c.ashlar)
      shaft(m,s*span*.192,1.02,side-.056,h-2.34,.31,c.plaster,true)
    }
    frieze(m,span+.53,h-.74,side+.13,5)
    m.pop()
  }
  m.box(0,h+.21,0,w+.92,.44,d+.92,c.cream)
}

export function absalom(m:M){
  slab(m,0,0,11.73,12.67,.12,c.ledge)
  m.push(0,0,0,.16)
  square(m,6.78,6.77,8.23)
  m.box(0,9.03,0,6.97,1.28,6.91,c.cut)
  m.box(0,9.83,0,7.26,.37,7.27,c.cream)
  panel(m,0,8.59,3.471,1.26,1.5,c.shadow)
  m.cylinder(0,10.29,0,3.27,3.41,.65,20,c.ashlar)
  for(let j=0;j<5;j++)m.cylinder(0,10.891+j*.594,0,3.01,3,.587,20,j%2?c.plaster:c.ashlar)
  m.cylinder(0,13.73,0,3.44,3.19,.46,20,c.cream)
  m.cylinder(0,14.06,0,3.51,3.54,.22,20,c.cut)
  // Concave cone below the carved finial.
  const r=(i:number)=>.42+3.06*(1-i/7)**1.79
  for(let i=0;i<7;i++)taper(m,0,14.16+i*.703,0,r(i),r(i+1),.703,i%2?c.ashlar:c.cream,20)
  for(let j=0;j<8;j++){
    m.push(0,19.28,0,j*turn/8)
    m.box(0,0,.37,.309,.87,.26,c.shell,0,.49)
    m.pop()
  }
  m.cylinder(0,19.64,0,.28,.42,1.03,12,c.cream)
  m.pop()
  rock(m,7.74,3.78,4.8,13.77,6.61,15)
  rock(m,4.47,-8.38,7.5,7.21,6.97,6)
}

export function kidron(m:M){
  // A cut porch to the north, an independent rock-cut marker to the south.
  m.push(0,0,0,.019)
  m.push(0,0,10.94)
  slab(m,0,0,10.41,9.77,.18,c.ledge)
  square(m,5.09,5.51,7.08)
  for(let s=0;s<4;s++){
    m.push(0,0,0,s*right)
    const w=s%2?3.19:2.94,d=s%2?2.94:3.19
    m.tri([-w,7.44,d],[w,7.44,d],[0,12.14,0],s%2?c.cut:c.ashlar)
    m.pop()
  }
  m.pop()
  rock(m,6.87,5.24,4.63,18.43,9.11,7)
  rock(m,5.71,-9.7,6.49,18.97,8.41,21)
  rock(m,1.59,-18.01,11.21,7.17,9.5,1)
  m.push(-1.5,0,-11.87,-right)
  slab(m,0,-.8,14,7.91,2.61,c.cut)
  steps(m,0,.12,3.17,7.55,2.52,12)
  masonry(m,0,4.12,-4.07,14,9.17,1.93,c.ledge)
  for(const s of sides){
    panel(m,s*2.21,3.84,-3.097,1.44,2.5,c.shadow)
    taper(m,s*1.63,2.629,.79,.41,.32,3.77,c.plaster,12)
    m.box(s*1.63,6.471,.79,1.07,.31,.99,c.cream)
    masonry(m,s*5.68,4.41,-1.02,3.26,9.32,5.69,c.cut)
    m.box(s*4.02,4.56,.89,.89,4.15,.94,c.ashlar)
  }
  masonry(m,0,7.81,-.97,8.56,2.38,4.98,c.ashlar)
  frieze(m,9.24,7.47,1.51,8,false)
  flag(m,0,8.99,-.96,8.51,4.96,c.cut)
  m.pop().pop()
}
