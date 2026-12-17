import type {V3} from '../../../mesh.ts'
import {c,flag,gable,light,masonry,panel,passage,pave,right,rock,shaft,sides,
  slab,star,steps,turn,walk,well,type M} from './stone.ts'

/** Western station. The tomb stays under the western drum of the later
 * reconstruction. The surrounding ring and approach are open to the sky. */
export function aedicule(m:M) {
  slab(m,-4.8,0,26.2,40,.31,c.walk)
  pave(m,-2.41,.333,0,21.22,33,13,18,true)
  rock(m,-14.51,-10.65,8.15,16.6,6.65,3)
  rock(m,-15.69,5.41,7.61,17.21,4.24,9)
  rock(m,-11.12,15.43,11.5,7.31,3.96,19)
  for(let j=0;j<23;j++){
    if(j===8||j===19)continue
    const t=-.22-j*.123,r=12.93+.23*Math.sin(j*4)
    const h=(j%4===0?1.17:.84)+.21*Math.cos(j)
    masonry(m,r*Math.sin(t),h/2,r*Math.cos(t),1.555,h,1.44,j%4?c.cut:c.ashlar)
  }

  // The twelve bases describe a narrow ring, with a bay on the east axis.
  for(let j=0;j<12;j++){
    const t=turn*(j+.5)/12,r=6.21
    m.push(r*Math.sin(t),.33,r*Math.cos(t),t)
    masonry(m,0,.087,0,1.13,.22,1.18,c.chalk)
    shaft(m,0,.197,0,4.79,.28,j%2?c.shell:c.chalk,true)
    m.box(0,5.06,0,.99,.23,.97,c.cream)
    m.pop()
    const p=(i:number,y:number):V3=>[r*Math.sin(t+i*turn/12),y,r*Math.cos(t+i*turn/12)]
    m.beam(p(0,5.64),p(1,5.64),.39,c.cream)
    m.beam(p(0,5.89),p(1,5.89),.14,c.bronze)
  }
  m.cylinder(0,.66,0,3.01,3.01,.72,30,c.ashlar)
  m.cylinder(0,.975,0,2.99,3.03,.16,30,c.chalk)
  m.cylinder(0,2.94,0,2.51,2.53,3.84,30,c.plaster)
  for(let i=2;i<=10;i++) {
    m.push(0,0,0,right+i*turn/12)
    shaft(m,0,1.04,2.56,3.47,.183,c.chalk,i<4||i>8)
    m.pop()
  }
  m.cylinder(0,4.64,0,2.91,2.91,.31,30,c.shell)
  m.cylinder(0,4.91,0,3,2.93,.24,30,c.cream)
  m.cylinder(0,5.57,0,.51,2.92,1.13,24,c.seam)
  m.cylinder(0,6.21,0,.43,.49,.28,12,c.gold)
  m.push(0,0,0,right)
  masonry(m,0,.59,3.17,3.86,.86,2.53,c.cream)
  steps(m,0,.34,4.43,3.8,.679,3,.39)
  for(const s of sides) {
    masonry(m,s*1.58,2.63,2.86,.49,3.24,2.31,c.shell)
    shaft(m,s*1.57,1.02,4.07,3.12,.212,c.chalk,true)
  }
  panel(m,0,2.13,2.537,1.57,2.21,c.shadow)
  m.box(0,4.3,3.19,3.98,.38,2.58,c.cream)
  gable(m,0,4.56,3.14,4.05,2.87,.47,true)
  m.pop()

  // A straight colonnade crosses the ceremonial axis. The stone line is
  // 3.4 m beyond the edge of the third step. The centre remains open.
  slab(m,10.56,.51,4.53,38.91,.314,c.walk)
  pave(m,10.56,.338,.51,4.49,38.88,3,21,true)
  walk(m,10.78,.18,-7.71,-right,11.52,4.2,5.12,4,-1,true)
  walk(m,10.78,.18,8.55,-right,13.16,4.2,5.12,4,-1,true)
}

function westernCourt(m:M){
  slab(m,-28.58,0,25.19,40,.317,c.joint)
  pave(m,-28.56,.339,0,25.02,38.83,14,19,true)
  for(const side of sides) {
    walk(m,-28.48,.214,side*17.4,side<0?0:Math.PI,23.12,4.2,5.1,6,-1,true)
    flag(m,-28.69,.37,13.87*side,23,.38,c.rust)
  }
  flag(m,-36,.369,0,.39,27.31,c.rust)
  for(const x of [-33.94,-28.62,-23.29])star(m,x,.371,0,2.52)
  // A stair on the north face leads up to the outcrop at the SE corner.
  rock(m,-22.6,10.2,8.21,7.26,3.93,8)
  m.push(-22.8,0,9.8,Math.PI)
  steps(m,0,.34,1.63,2.54,3.88,19,.283)
  masonry(m,0,4.05,0,4.32,.41,3.47,c.cream)
  for(const s of sides) {
    m.box(2.03*s,4.69,0,.29,.91,3.71,c.ashlar)
    m.box(2.03*s,5.193,0,.4,.19,3.82,c.chalk)
  }
  m.box(0,4.73,-1.62,3.9,1,.32,c.ashlar)
  m.box(0,5.263,-1.61,4.33,.18,.41,c.cream)
  m.pop()
}

// Conceal the apse inside the broad west end, leaving a passage at
// either side into the open court. Twelve small bowls sit on its capitals.
function apse(m:M) {
  const center=-7.94
  for(let i=0;i<12;i++){
    const angle=-Math.PI*(i+.5)/12
    const x=center+6.37*Math.sin(angle),z=6.37*Math.cos(angle)
    shaft(m,x,.61,z,6.74,.31,c.shell)
    m.cylinder(x,7.62,z,.61,.32,.53,10,c.gold)
  }
  const p=(j:number,y:number,r=6.87):V3=>[center-r*Math.sin(Math.PI*j/18),y,r*Math.cos(Math.PI*j/18)]
  const cap=(j:number,k:number)=>p(j,8.15+6.87*Math.sin(k*Math.PI/14),6.87*Math.cos(k*Math.PI/14))
  for(let j=0;j<18;j++) {
    m.quad(p(j,.52),p(j+1,.52),p(j+1,8.15),p(j,8.15),j%2?c.ochre:c.shell)
    for(let k=0;k<6;k++){
      m.quad(cap(j,k),cap(j+1,k),cap(j+1,k+1),cap(j,k+1),j%2?c.gold:0xe0af53)
    }
    m.tri(cap(j,6),cap(j+1,6),[center,15.02,0],c.gold)
  }
  for(const s of sides) {
    masonry(m,-15.37,6.36,8.55*s,1.08,12.29,11.84,c.cream)
    masonry(m,-15.37,6.36,19.4*s,1.08,12.29,1.19,c.cream)
    masonry(m,-15.37,8.83,16.63*s,1.08,7.66,4.44,c.ashlar)
  }
  masonry(m,-15.37,11.28,0,1.08,22.67,5.55,c.cream)
  // Complete the western facing above the side aisles.
  for(const s of sides)masonry(m,-15.37,17.57,5.43*s,1.08,10.21,5.4,c.cream)
}

function martyrium(m:M) {
  slab(m,8.5,0,49,40,.585,c.joint)
  pave(m,8.5,.607,0,48.74,39.71,23,20,true)
  apse(m)
  for(const s of sides) {
    // Aisles, gallery floors and the high central walls are separate.
    masonry(m,8.5,5.89,s*19.53,49,12.55,.93,c.plaster)
    for(let i=0;i<14;i++) {
      const x=-12.93+i*3.413
      masonry(m,x,3.58,s*7.69,1.08,6.13,1.19,c.shell)
      m.box(x,6.47,s*7.69,1.49,.33,1.61,c.chalk)
      shaft(m,x,.607,s*13.09,4.8,.286,i%2?c.cream:c.chalk)
      shaft(m,x,7.08,s*7.71,3.6,.26,c.chalk)
    }
    m.box(8.5,6.01,s*13.09,48.51,1.26,1.06,c.ashlar)
    m.box(8.5,6.84,s*13.38,48.52,.48,12.28,c.cream)
    masonry(m,8.5,16.624,s*7.7,48.79,11.95,.93,c.cream)
    m.box(8.5,11.24,s*7.8,49.33,.56,1.14,c.shell)
    m.box(8.5,22.14,7.78*s,49.41,.72,1.42,c.chalk)
    m.box(8.5,12.123,s*19.53,49.36,.56,1.36,c.cream)
    m.push(8.5,0,0,s===1?0:Math.PI)
    for(let j=0;j<13;j++){
      const x=(j-6)*3.68
      light(m,x,15.81,8.173,1.89,4.81,j%2?c.indigo:c.blue)
      light(m,x,7.78,20.01,1.42,3.01,c.bronze)
      m.push(x,0,7.216,Math.PI)
      panel(m,0,18.205,0,1.86,4.68,c.mint)
      panel(m,0,18.205,.023,.112,4.68,c.ashlar)
      panel(m,0,19.43,.026,1.86,.112,c.ashlar)
      m.pop()
      for(const k of [-1,1])panel(m,x+k*.731,4.05,20.02,.227,5.27,c.shell)
      panel(m,x,4.05,20.023,1.242,5.27,c.cream)
    }
    for(let j=0;j<14;j++){
      const x=(j-6.5)*3.68
      m.box(x,17.19,8.151,.45,9.42,.67,c.plaster)
      m.box(x,6.06,20.01,.64,11.82,.52,c.ashlar)
    }
    m.box(0,20.95,8.266,49.41,.29,.54,c.ochre)
    m.box(0,13.72,8.266,49.41,.43,.56,c.chalk)
    m.box(0,7.19,20.08,49.38,.35,.59,c.rust)
    // A single sloping lead roof covers both side aisles.
    m.push(0,13.51,13.9,0,.191)
    m.box(0,0,0,49.43,.33,13.11,c.lead)
    for(let k=-12;k<=12;k++)m.box(k*1.96,.19,0,.071,.09,13.08,c.seam)
    m.box(0,0,6.54,49.53,.45,.39,c.seam)
    m.pop().pop()
  }
  // Close the sloped ends of both aisle roofs. On the west a broad
  // dressed wall with paired passages faces the court over the quarry.
  for(const face of sides){
    m.push(face<0?-15.94:32.99,0,0,face*right)
    for(const s of sides){
      const a=12.4*s
      m.quad([a-4.42,12.22,0],[a+4.42,12.22,0],
        [a+4.42,s>0?12.95:14.59,0],[a-4.42,s>0?14.59:12.95,0],c.plaster)
      m.tri([s>0?16.8:-20.11,12.22,0],[s>0?20.11:-16.8,12.22,0],[16.8*s,12.96,0],c.plaster)
    }
    m.pop()
  }
  m.push(-15.934,0,0,-right)
  for(let i=-2;i<=2;i++)light(m,i*2.77,15.91,0,1.76,4.45,c.indigo)
  for(const s of sides){
    m.box(s*7.61,16.73,.13,.72,10.9,.53,c.shell)
    m.box(s*16.61,5.193,.06,4.91,.31,.44,c.cream)
    light(m,s*16.61,7.08,0,1.8,3.71,c.blue)
  }
  m.box(0,11.79,.142,39.71,.25,.54,c.cream)
  m.box(0,11.53,.092,39.47,.29,.39,c.ochre)
  m.box(0,21.72,.142,16.41,.24,.54,c.ochre)
  for(let j=-3;j<=3;j++){
    const x=j*3.68
    panel(m,x,5.44,.05,3.39,9.97,c.shell)
    panel(m,x,5.514,.067,3.08,9.46,c.chalk)
    panel(m,x,5.633,.078,2.81,9.06,c.plaster)
    light(m,x,6.73,.08,1.56,2.92,c.bronze)
  }
  m.pop()
  // Three working eastern passages and an open view down the nave.
  m.push(32.36,.605,0,right)
  passage(m,0,0,0,10.6,1.23,10.36,2.87,4.93,.5,17)
  for(const s of sides){
    passage(m,s*10.29,0,0,9.98,1.23,10.36,2.17,4.19,.42,15)
    masonry(m,s*17.56,5.18,0,4.56,10.36,1.23,c.plaster)
    for(const x of [4.06,6.59,14.28,18.49]) {
      shaft(m,s*x,0,.98,8.37,.451,c.shell,true)
      m.box(s*x,9.01,.9,1.73,1.29,1.43,c.chalk)
    }
    masonry(m,s*13.94,11.16,0,11.89,1.12,1.23,c.plaster)
  }
  m.box(0,10.16,.51,39.7,.44,1.61,c.ochre)
  m.box(0,10.62,.51,40.33,.53,1.74,c.cream)
  masonry(m,0,16.32,0,16.08,11.36,1.23,c.plaster)
  for(let j=-2;j<=2;j++)light(m,j*2.76,13.47,.62,1.87,5.21,c.indigo)
  for(const s of sides)m.box(s*7.68,16,.56,.83,10.37,.76,c.chalk)
  m.box(0,20.54,.55,15.46,.38,.79,c.ochre)
  m.pop()
  m.box(8.5,22.41,0,48.84,.3,15.67,c.ochre)
  for(let j=-6;j<=6;j++)m.box(8.5+j*3.69,22.11,0,.38,.33,15.23,c.gold)
  gable(m,8.5,22.79,0,50.15,17.08,3.43,true,25)
  m.cylinder(33.648,23.88,0,.88,.88,.15,18,c.gold,right,right)
}


function approach(m:M){
  slab(m,44.99,0,23.99,39.77,.574,c.walk)
  pave(m,44.98,.598,0,23.86,39.41,14,21,true)
  m.push(55.34,.598,0,right)
  passage(m,0,0,0,8.52,2.85,8.67,2.43,4,.47,15)
  for(const s of sides){
    passage(m,10.29*s,0,0,12.06,2.85,8.67,1.96,3.38,.42,13)
    masonry(m,s*17.86,4.12,0,3.09,9.04,2.96,c.ashlar)
    for(const x of [3.64,7.17,13.5,17.27]){
      m.box(s*x,.56,1.63,1.7,1.16,1.44,c.cut)
      shaft(m,s*x,1.15,1.91,6.38,.418,c.chalk,true)
      m.box(s*x,7.83,1.63,1.55,.71,2.25,c.shell)
    }
  }
  m.box(0,8.36,1.73,38.85,.45,1.91,c.cream)
  m.box(0,9.37,0,39.45,.95,3.28,c.ashlar)
  m.box(0,9.98,0,39.69,.31,3.69,c.chalk)
  steps(m,0,-.46,1.58,38.31,.45,3,.49)
  m.pop()
  for(const s of sides){
    walk(m,44,.499,s*17.34,s>0?Math.PI:0,17.9,4.58,5.61,5,1,true,c.shell)
    flag(m,44.53,.623,13.95*s,17.36,.27,c.indigo)
    well(m,48.91,.619,s*7.08,.52)
  }
  star(m,44.44,.64,0,4,12)
  // A modest northern annex with a reservoir mouth, deliberately leaving
  // the baptismal installation and its interior unspecified.
  masonry(m,-14.52,3.07,-24.68,20.44,7.18,8.27,c.cream)
  gable(m,-14.52,6.77,-24.68,21.16,8.89,1.51,true)
  m.push(-14.52,0,-28.83,Math.PI)
  for(let i=-2;i<3;i++)light(m,i*3.7,2.81,0,1.47,2.55,c.bronze)
  m.pop()
  well(m,-31,.29,-24)
}
export function holySepulchre(m:M) {
  westernCourt(m)
  martyrium(m)
  approach(m)
}
