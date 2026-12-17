import {
  arcade, ashlar, bronze, chalk, clerestory, cream, cross, dark, dome, gold, honey,
  lead, light, limestone, oak, paving, pi, pillar, plinth, portal, ridge, rose,
  roundel, rubble, sand, seam, shade, stairs, turn, well
} from './stone.ts'
import type {M} from './stone.ts'

// The tomb lies west of the new choir. The roof is open to the sky over its centre.
function anastasis(m:M) {
  m.push(-19.6,0,0)
  m.cylinder(0,5.6,0,17.84,17.84,12.2,24,ashlar,pi/24)
  m.cylinder(0,11.72,0,18.16,18.16,.42,24,chalk,pi/24)
  m.cylinder(0,12.47,0,12.16,18.15,1.1,24,sand,pi/24)
  m.cylinder(0,18.35,0,12.12,12.12,11.7,24,honey,pi/24)
  for (const a of [-pi/2,pi]) {
    m.push(0,0,0,a).push(0,0,16.4)
    m.cylinder(0,4.6,0,4.25,4.25,9.9,12,sand,pi/12)
    m.cylinder(0,9.54,0,4.49,4.49,.28,12,chalk,pi/12)
    dome(m,9.67,4.31,1.75,ashlar,12)
    m.push(0,0,4.11)
    light(m,0,4.9,1.42,2,.73)
    m.pop().pop().pop()
  }
  for(let i=0;i<24;i++) {
    if(i>=2&&i<=10 || i===11 || i===12 || i===13 || (i>=17&&i<=19)) continue
    m.push(0,0,0,i*pi/12).push(0,0,17.7)
    light(m,0,6.3,1.34,2.32,.72,.21)
    m.pop().pop()
  }
  m.cylinder(0,14.96,0,12.31,12.31,.31,24,cream,pi/24)
  clerestory(m,12.018,12,16.26,2.06,3.32,1.24,.29)
  for(let i=0;i<12;i++) {
    m.push(0,18.56,0,(i+.5)*pi/6)
    m.box(0,0,12.04,.7,7.9,.49,sand)
    m.box(0,3.79,12.04,.91,.33,.65,cream)
    m.pop()
  }
  m.cylinder(0,22.84,0,12.27,12.27,.32,24,chalk,pi/24)
  m.cylinder(0,23.83,0,12.55,12.29,.56,24,cream,pi/24)
  // Shadowed inner lip, then the tapered outer covering with standing seams.
  m.material=0
  turn(m,32,[[2.45,34.5],[2.45,24.18],[0,24.18]],dark)
  turn(m,32,[[12.67,24.1],[2.54,34.45],[2.45,34.5]],lead)
  for(let i=0;i<16;i++) {
    m.push(0,0,0,i*pi/8)
    m.beam([0,24.17,12.66],[0,34.51,2.52],.112,seam)
    m.pop()
  }
  turn(m,32,[[2.68,34.34],[2.68,34.77],[2.41,34.77],[2.41,34.38]],bronze)
  m.material=14
  m.pop()
}

function choir(m:M) {
  // Rounded chevet, a lower ambulatory and three projecting chapel ends.
  m.box(9,6.08,0,17,12.3,25.7,sand)
  m.push(17,0,0)
  m.cylinder(0,5.9,0,12.8,12.8,12.1,20,sand,pi/20)
  m.cylinder(0,12,0,13.06,13.06,.32,20,chalk,pi/20)
  m.cylinder(0,12.78,0,8.03,13,1.23,20,ashlar,pi/20)
  for(const a of [pi*.22,pi/2,pi*.78]) {
    m.push(0,0,0,a).push(0,0,12.22)
    m.cylinder(0,4.5,0,3.41,3.41,9.22,12,honey,pi/12)
    m.cylinder(0,9.13,0,3.61,3.61,.34,12,chalk,pi/12)
    dome(m,9.3,3.5,1.36,sand,12)
    m.push(0,0,3.3)
    light(m,0,4.4,1.14,2,.6,.21,shade,true)
    m.pop().pop().pop()
  }
  m.cylinder(0,15.3,0,8.15,8.15,6,16,honey,pi/16)
  m.cylinder(0,18.34,0,8.42,8.42,.42,16,chalk,pi/16)
  dome(m,18.55,8.37,3.28,lead,16)
  clerestory(m,8,8,13.9,1.34,2.01,.77,.17)
  m.pop()
  m.box(3.3,9,0,17,18.55,37.4,sand)
  for(const s of [-1,1]) {
    m.box(3.3,18.33,14*s,17.82,.34,10.7,cream)
    m.push(3.3,0,s*14,pi/2)
    ridge(m,9.9,16.8,18.51,1.76)
    m.pop()
  }
  m.push(3.3,0,0)
  m.cylinder(0,20.9,0,8.69,8.69,5.8,16,sand,pi/16)
  m.cylinder(0,19.75,0,8.89,8.89,.32,16,cream,pi/16)
  clerestory(m,8.522,16,20.15,1.1,1.92,.69,.14)
  m.cylinder(0,23.93,0,9.1,8.81,.54,16,cream,pi/16)
  dome(m,24.19,9.03,7.39,lead,24)
  cross(m,31.55,1.1)
  m.pop()
  m.push(3.3,0,-18.71,pi)
  for (const x of [-5.1,0,5.1]) light(m,x,8.83,2.06,4.53,1.28,.34,shade,true)
  portal(m,0,2.56,3.76,true)
  m.pop()
}

// Alternating voussoirs, deeply set shafts and plain lintels at the parvis.
function doorway(m:M,s:number) {
  m.push(s*3.62,.22,0)
  portal(m,0,3.85,4.31,true)
  m.push(0,4.31,0)
  for(let k=0;k<3;k++) {
    const r=2.43+k*.295, depth=.22+k*.091
    for (let i=0;i<16;i++) {
      const point=(j:number,t:number,z:number):[number,number,number]=>{
        const a=j*pi/16
        return [-(r+t)*Math.cos(a),(r+t)*Math.sin(a)*(1-.25*Math.abs(Math.cos(a))),z]
      }
      const a=point(i,0,depth), b=point(i+1,0,depth), c=point(i+1,.296,depth), d=point(i,.296,depth)
      m.quad(a,b,c,d,k===1?rose:i%2===0?cream:chalk)
      m.quad(a,point(i,0,-.01),point(i+1,0,-.01),b,rubble)
      m.quad(d,c,point(i+1,.296,0),point(i,.296,0),honey)
    }
    for(const side of [-1,1]) {
      m.push(side*(r+.115),-4.31,depth-.13)
      pillar(m,0,4.31,.32,k===1?rose:chalk)
      m.pop()
    }
  }
  // The two lost tympanum fields are represented in warm tesserae.
  for (let i=-3;i<=3;i++) {
    const y=1.26-Math.abs(i)*.25
    m.box(i*.38,y,.116,.265,.265,.08,i%2?rose:gold,0,0,pi/4)
  }
  m.box(0,-.01,.26,4.94,.5,.35,cream)
  // The sculpted lintel panels may postdate the dedication.
  m.box(0,-.26,.27,5.07,.12,.39,chalk)
  m.pop().pop()
}

function southTransept(m:M) {
  m.push(3.3,0,18.72)
  for (const s of [-1,1]) {
    doorway(m,s)
    light(m,s*3.62,9.37,4.04,3.14,2.91,.56,dark,true,12)
    for(const dx of [-1.47,1.47]) {
      m.push(s*3.62+dx,9.45,.162)
      pillar(m,0,3.24,.31,rose)
      m.pop()
    }
    m.box(s*3.62,12.62,.162,3.56,.19,.26,chalk)
    m.push(s*3.62,0,.156)
    for(const dx of [-.79,0,.79]) light(m,dx,9.48,.56,2.31,.49,.071,0x40454a,true)
    roundel(m,0,13.77,.58)
    m.pop()
    m.box(s*7.85,8.58,.24,.91,17.17,.56,chalk)
  }
  for (const y of [8.67,16.83]) {
    m.box(0,y,.25,17.35,.41,.82,chalk)
    m.box(0,y+.25,.27,17.63,.17,.91,cream)
    for(let i=-11;i<=11;i++) m.box(i*.72,y-.39,.255,.255,.42,.49,ashlar)
  }
  m.pop()

  // Calvary and the raised porch, with a stair descending to the parvis.
  m.box(15.44,6.39,15,7.34,13.21,12.57,honey)
  m.box(15.44,13,15,7.72,.41,12.99,chalk)
  domeAt(m,15.44,13.18,15,3.37,2.22)
  m.push(15.41,0,21.3)
  m.box(0,2.24,2.2,6.86,4.93,4.4,sand)
  m.box(0,4.64,2.2,7.31,.37,4.88,cream)
  m.push(0,4.83,.05)
  portal(m,0,2.1,2.66)
  m.pop()
  m.push(0,4.83,4.01)
  arcade(m,5.91,1,5.32,.59,.7,true)
  m.pop()
  m.box(0,10.21,2.01,7.18,.38,5.21,chalk)
  domeAt(m,0,10.4,2.06,2.48,1.87)
  m.push(0,0,4.47)
  stairs(m,4.34,8.55,4.8,24)
  for(const s of [-1,1]) m.beam([s*2.25,5.33,0],[s*2.25,.54,8.57],.46,chalk,.78)
  m.pop().pop()
}

function domeAt(m:M,x:number,y:number,z:number,r:number,rise:number) {
  m.push(x,y,z)
  dome(m,0,r,rise,sand,16)
  m.pop()
}

function belfry(m:M) {
  m.push(-10.99,0,19.2)
  m.box(0,6,0,11.5,12.37,12.3,ashlar)
  m.box(0,12.19,0,11.91,.43,12.72,chalk)
  m.push(0,0,6.17)
  portal(m,0,2.45,3.25)
  roundel(m,0,8.07,1.36)
  m.pop()
  m.push(5.765,0,0,pi/2)
  for(const j of [-3.6,0,3.6]) light(m,j,6.2,1.32,2.51,.92,.22,dark,true)
  m.pop()
  // A small bell frame represents the older roof installation.
  m.push(0,12.4,0)
  for(const x of [-2.33,2.33]) for(const z of [-1.38,1.38]) m.box(x,2.09,z,.36,4.21,.36,oak)
  m.box(0,3.86,0,5.38,.45,.53,oak)
  for(const x of [-1.09,1.09]) {
    m.push(x,0,0)
    turn(m,12,[[.97,1.64],[.97,1.84],[.71,2.15],[.57,3.16],[.31,3.43],[0,3.47]],bronze)
    m.box(0,3.52,0,.16,.48,.16,bronze)
    m.pop()
  }
  ridge(m,5.78,3.98,4.19,1.33)
  m.pop().pop()
}

function canons(m:M) {
  m.push(43.31,0,-.64)
  plinth(m,0,0,28,39,.32)
  m.box(10.84,4.64,0,6.6,9.33,38.61,honey)
  m.box(10.84,9.38,0,7.05,.4,39.03,cream)
  for(const s of [-1,1]) {
    m.box(-3,4.24,s*15.88,21,8.76,7.33,ashlar)
    m.box(-3,8.63,s*15.88,21.39,.36,7.69,chalk)
    m.push(-1.81,.3,s*9.22,s>0?0:pi)
    arcade(m,17.82,5,4.22,.56,.67,true)
    m.box(0,4.41,s*1.49,18.92,.36,4.42,paving)
    m.pop()
    m.push(-3,0,s*19.57,s>0?0:pi)
    for(let j=-2;j<=2;j++) light(m,j*3.45,4.74,1.27,1.91,.73)
    m.pop()
  }
  m.push(4.77,.3,0,-pi/2)
  arcade(m,18,5,4.23,.56,.67,true)
  m.box(0,4.41,-1.51,18.6,.36,4.42,paving)
  m.pop()
  m.push(14.17,0,0,pi/2)
  for(let j=-4;j<=4;j++) light(m,j*3.77,5.21,1.12,1.83,.77)
  m.pop()
  well(m,-2,0)
  m.pop()
}

export const sepulchre=limestone(m=>{
  m.push(0,0,0,-.116)
  plinth(m,-5,-1,68,37,.1)
  plinth(m,2.25,25.82,34,25.2,.18)
  m.box(2.23,.193,28.55,16.3,.03,15.1,ashlar)
  for(let j=-3;j<=3;j++) for(let i=-3;i<=3;i++) {
    m.box(2.23+i*2.31,.213,28.55+j*2.14,2.28,.029,2.11,(i+j)%3?sand:paving)
  }
  anastasis(m)
  choir(m)
  southTransept(m)
  belfry(m)
  canons(m)
  // West edge of the forecourt and northern service chapels.
  m.box(-13.36,4.01,31.87,11.2,8.38,13.14,honey)
  m.box(-13.36,8.24,31.87,11.62,.36,13.48,chalk)
  m.push(-7.74,0,31.87,pi/2)
  for(const x of [-3.25,3.25]) portal(m,x,2.21,2.87)
  m.pop()
  m.box(-14.17,5.24,-21.6,29.66,10.99,10.46,ashlar)
  m.box(-14.17,10.79,-21.6,30.1,.4,10.84,sand)
  m.push(-14.17,0,-26.85,pi)
  for(let i=-3;i<=3;i++) light(m,i*3.95,4.54,1.61,2.66,.91,.17,shade,true)
  m.pop()
  m.push(-13.36,0,38.46)
  for(const j of [-3.1,0,3.1]) light(m,j,3.86,1.33,1.94,.77,.16)
  m.pop()
  m.pop()
})
