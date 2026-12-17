import type {V3} from '../../../mesh.ts'
import {c,gable,light,lintel,masonry,panel,passage,pave,right,rock,shaft,
  sides,slab,star,steps,walk,well,type M} from './stone.ts'

function sanctuary(m:M){
  // Three faceted outer bays project 4.5 m past the east wall.
  m.push(27.15,3.11,0)
  const p=(i:number,h:number,r=4.5):V3=>[r*Math.sin(Math.PI*i/4),h,r*Math.cos(Math.PI*i/4)]
  for(let i=0;i<4;i++){
    m.quad(p(i,-3.59),p(i+1,-3.59),p(i+1,8.33),p(i,8.33),i%2?c.cream:c.plaster)
    m.quad(p(i,8.29,4.71),p(i+1,8.29,4.71),p(i+1,8.62,4.71),p(i,8.62,4.71),c.chalk)
    m.tri(p(i,8.62,4.84),p(i+1,8.62,4.84),[0,11.32,0],i%2?c.pan:c.fired)
    m.push(0,0,0,Math.PI*(i+.5)/4)
    light(m,0,4.16,4.169,1.35,2.93,c.blue)
    m.pop()
  }
  m.pop()
  // A raised east end leaves space over the cave. Paired, short flights
  // lead up to the sanctuary, framed by a low screen.
  masonry(m,23.68,3.87,0,6.14,1.66,10.84,c.cream)
  for(const s of sides) {
    m.push(20.61,0,s*3.93,-right)
    steps(m,0,3.12,0,2.29,1.57,8)
    m.pop()
    m.box(20.44,5.12,s*2.61,.28,.97,.3,c.chalk)
  }
  m.box(20.44,5.06,0,.245,.77,4.99,c.shell)
  m.box(20.44,5.49,0,.33,.16,5.37,c.cream)
}

/** The Eleona's stepped west front and projecting east end distinguish it
 * from the inward-facing apse and grey roof over the city's basilica. */
export function eleona(m:M) {
  slab(m,11.9,0,30.5,19,3.08,c.ashlar)
  pave(m,11.9,3.115,0,30.38,18.93,22,13,true)
  sanctuary(m)
  for(const s of sides){
    masonry(m,11.9,6.91,9.14*s,30.5,8.52,.72,c.plaster)
    m.box(11.9,11.21,s*9.16,30.78,.41,1.13,c.cream)
    for(let i=0;i<6;i++){
      const x=-.84+5*i
      shaft(m,x,3.117,5.5*s,7.4,.407,c.shell,true)
    }
    masonry(m,11.92,13.78,5.51*s,30.64,6.58,.78,c.cream)
    m.box(11.9,11.03,s*5.54,30.85,.44,1.33,c.shell)
    m.push(11.9,0,0,s>0?0:Math.PI)
    for(let i=-3;i<=3;i++) {
      light(m,4.23*i,12.92,5.904,1.72,3.05,c.indigo)
      light(m,4.23*i,7.07,9.505,1.22,2.56,c.bronze)
    }
    m.box(0,11.7,7.82,31.35,.24,4.91,c.pan,0,.227)
    m.box(0,11.21,10.16,31.5,.25,.23,c.ridge)
    m.box(0,16.58,5.84,31.11,.34,.51,c.chalk)
    m.box(0,16.27,5.84,31.11,.24,.36,c.rust)
    m.pop()
  }
  masonry(m,26.71,10.01,0,.87,14.08,11.18,c.cream)
  m.push(27.15,0,0,right)
  for(const s of sides){
    masonry(m,s*7.4,6.98,-.46,3.92,8.81,.91,c.cream)
    light(m,s*7.52,6.22,.008,1.42,3.21)
  }
  for(const x of [-2.81,0,2.81])light(m,x,13.38,0,1.62,2.41,c.blue)
  m.pop()
  m.push(-2.91,3.11,0,-right)
  passage(m,0,0,0,8.24,.91,7.64,1.83,3.67,.37)
  for(const s of sides) {
    passage(m,s*6.81,0,0,5.38,.91,7.64,1.12,3.52,.36)
    shaft(m,s*3.28,0,.85,6.84,.317,c.plaster,true)
    m.box(s*3.28,7.05,.71,1.24,.53,1.42,c.cream)
  }
  m.box(0,8,0,19.64,.55,1.48,c.cream)
  masonry(m,0,10.94,0,11.72,5.89,.91,c.plaster)
  for(const x of [-3,0,3])light(m,x,9.15,.46,1.82,3.38,c.indigo)
  m.box(0,13.65,.23,12.26,.44,.95,c.chalk)
  steps(m,0,-1.68,.48,18.85,1.68,9,.36)
  m.pop()
  gable(m,11.84,17.22,0,31.69,12.55,2.35,false,13)

  // 25 by 19 m forecourt with a separate porch facing the valley.
  slab(m,-15.85,0,25,19,1.4,c.walk)
  pave(m,-15.85,1.43,0,24.83,18.89,19,14,true)
  for(const s of sides)walk(m,-17.58,1.34,s*7.84,s>0?Math.PI:0,20.16,3.13,4.05,6,-1)
  star(m,-16.85,1.459,0,3.64,12)
  well(m,-16.85,1.47,0)
  m.push(-28.23,0,0,-right)
  slab(m,0,2.6,19,5.38,1.36,c.ashlar)
  for(let i=0;i<6;i++)shaft(m,(i-2.5)*3.54,1.364,3.33,4.71,.32,c.chalk,true)
  for(let i=-1;i<=1;i++)passage(m,i*6.28,1.38,.31,6.28,.64,4.9,i?1.24:1.63,2.66,.28,11)
  m.box(0,6.28,3.33,18.88,.42,.87,c.chalk)
  gable(m,0,6.52,1.66,19.42,4.21,.68)
  for(const s of sides) {
    m.push(s*8.51,0,2.71,s*right)
    steps(m,0,.1,0,4.93,1.26,8)
    m.pop()
  }
  m.box(0,1.83,5.17,15.8,.94,.33,c.ashlar)
  m.box(0,2.36,5.17,16,.23,.48,c.cream)
  m.pop()
}

export function upperChurch(m:M){
  // An illustrative single hall within a court. No monumental tower or
  // broad five-aisled church on the ridge at this date.
  m.push(0,0,0,.073)
  slab(m,0,0,34,22,.22,c.cut)
  pave(m,-8.91,.245,0,15.84,21.85,12,16)
  masonry(m,6,4.42,0,19.87,9.76,12.28,c.plaster)
  m.box(6,9.32,0,20.18,.38,12.58,c.cream)
  gable(m,6,9.63,0,20.71,13.18,2.14,false,8)
  for(const s of sides) {
    m.push(6,0,s*6.157,s<0?Math.PI:0)
    for(let j=-2;j<=2;j++) {
      light(m,j*3.77,5.45,0,1.36,2.67,c.bronze)
      m.box(j*3.77,2.79,.03,2.12,3.42,.09,c.ashlar)
      panel(m,j*3.77,2.79,.081,1.91,3.21,c.cream)
    }
    m.pop()
    masonry(m,1.89,2.31,s*8.31,19.54,5.12,4.34,c.ashlar)
    m.box(1.89,5.31,s*8.37,19.83,.22,4.86,c.pan,0,.21*s)
    m.push(-7.89,0,s*8.27,-right)
    lintel(m,0,.242,0,1.54,2.68)
    m.pop()
  }
  m.push(-3.95,0,0,-right)
  steps(m,0,.24,.02,4.9,.97,6)
  lintel(m,0,1.19,.012,3.39,4.06,c.green)
  for(const x of [-3.18,0,3.18])light(m,x,6.01,.014,1.33,2.31,c.indigo)
  walk(m,0,.19,4.01,0,11,3.77,4.65,3)
  m.pop()
  well(m,-12.68,.24,7)
  m.pop()
}

export function cave(m:M) {
  m.push(0,0,0,.37)
  slab(m,0,4.9,28.8,14.23,.16,c.soil)
  for(const [x,z,w,d,h] of [[-11,-4,10,12,6.7],[9,-5.21,13,13.55,5.14],[1,-9.61,14,8,7.21]])
    rock(m,x,z,w,d,h,x)
  masonry(m,-.15,2.17,-2.43,9.83,5.86,3.89,c.cut)
  m.box(-.19,5.19,-2.45,10.92,.46,4.65,c.ashlar)
  panel(m,-1,1.21,-.477,1.92,2.23,c.shadow)
  for(const s of sides)masonry(m,-1+s*1.23,1.56,1.16,.51,3.52,3.71,c.cut)
  masonry(m,-1,3.43,1.32,3.21,.52,3.94,c.ledge)
  m.box(-1,.27,3,2.61,.35,.74,c.ashlar)
  for(const [x,z] of [[-9.85,7.06],[8.61,6.7]]) {
    masonry(m,x,2.46,z,7.22,5.84,7.67,c.ashlar)
    m.box(x,5.42,z,7.55,.31,7.92,c.cream)
    for(const s of sides)m.box(x,5.82,z+s*3.63,7.3,.68,.33,c.straw)
    m.push(x,0,z+3.84)
    lintel(m,.79,.18,0,1.31,2.31)
    light(m,-1.81,2.04,0,1.25,1.47)
    m.pop()
    m.push(x,0,z,x>0?-right:right)
    for(let j=-1;j<2;j++)light(m,j*2.34,2.93,3.62,1.18,1.25)
    m.pop()
  }
  for(const s of sides){
    masonry(m,s*4.83,.73,4.43,.71,1.56,11.38,c.cut)
    m.box(s*4.83,1.51,4.43,.78,.19,11.42,c.cream)
  }
  well(m,3.04,.15,8.45)
  m.pop()
}
