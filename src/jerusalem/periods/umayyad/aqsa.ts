import {
  type Mesh, pi,ashlar,buff,chalk,marl,lead,slate,joint,cedar,shade,bronze,
  arc,block,course,cupola,face,light,opening,pillar,pitch,sill,steps,walk,
} from './stone.ts'

const verdigris = 0x365d50, gilt = 0xc79a51
const spacing = 6.8, nave = 9.8, extent = 7*spacing+nave/2

function portal(m:Mesh,w:number,principal:boolean) {
  const s = principal ? 6.24 : 4.15, r = w/2
  m.material = 0
  light(m,0,.22,.05,w+.46,s+r-.22+.23,shade)
  const leaf = w*.4
  for (const side of [-1,1]) {
    const x = side*leaf*.51
    face(m,x,.26,.084,leaf,s-.48,cedar)
    for (let i=0; i<3; i++) {
      face(m,x,.5+(s-.83)*i/3,.09,leaf-.27,(s-.83)/3-.14,bronze)
      face(m,x,.6+(s-.83)*i/3,.11,leaf-.44,(s-.83)/3-.31,cedar)
    }
    m.box(side*(r+.28),s/2,.14,.46,s,.32,chalk)
    pillar(m,side*(r+.47),.79,s,.31,principal?0xa57460:buff)
  }
  face(m,0,s-.22,.095,w,.16,gilt)
  m.push(0,s,.091)
  arc(m,0,r,.46,principal?gilt:ashlar,chalk,12)
  arc(m,.018,r+.46,.105,verdigris,verdigris,12)
  m.pop()
  m.box(0,s+r+.96,.26,w+1.71,.26,.54,buff)
  m.material = 14
}

function crossing(m:Mesh) {
  block(m,0,0,12.55,12.55,8,15.3,buff)
  block(m,0,0,12.92,12.92,15.3,15.59,chalk)
  m.material = 0
  m.cylinder(0,16.03,0,5.91,6.55,1.02,12,ashlar,pi/12)
  course(m,12,5.97,16.28,5.97,19.37,chalk)
  for (let i=0; i<12; i++) {
    m.push(0,0,0,i*pi/6)
    light(m,0,16.56,5.792,1.46,2.3,ashlar)
    light(m,0,16.68,5.824,1.23,2.06,joint)
    face(m,0,16.68,5.84,.12,2,buff)
    m.pop()
  }
  m.cylinder(0,19.31,0,6.17,5.98,.48,24,bronze)
  cupola(m,19.51,6,5.86,24,8,[slate,lead,0x797b78,0x717878],.047)
  m.cylinder(0,25.79,0,.025,.25,1.24,8,gilt)
  m.sphere(0,25.69,0,.29,.31,.29,gilt,8)
  m.material = 14
}

/** A broad, low prayer hall facing the open northern court. One reading of Aqsa II. */
function hall(m:Mesh) {
  const side = extent+.42
  sill(m,side*2+2,67,.28)
  block(m,0,0,side*2,65,.27,8.1,buff)
  block(m,0,0,side*2+.41,65.44,7.8,8.16,chalk)
  block(m,0,0,side*2+.18,65.16,.28,.69,marl)
  for (const s of [-1,1]) {
    m.push(0,0,0,s*pi/2).push(0,0,side)
    for (let i=-5; i<=5; i++) {
      const x=i*5.68
      light(m,x,3.51,.039,1.88,3.1,ashlar)
      light(m,x,3.67,.069,1.61,2.78,joint)
      face(m,x,3.68,.09,.135,2.74,chalk)
      m.box(x-2.71,4.2,.19,.56,7.67,.44,ashlar)
    }
    m.pop().pop()
  }
  for (let i=-7; i<=7; i++) {
    const x = i===0 ? 0 : i*spacing+Math.sign(i)*(nave-spacing)/2
    const w = i===0 ? nave : spacing
    if (i!==0) {
      m.push(x,0,-8.6)
      pitch(m,w+.11,48.1,8.09,1.49, i%2?0x7a7974:0x707374,slate)
      m.pop()
    }
    m.push(x,0,-32.5,pi)
    portal(m,i===0?4.6:3.14,i===0)
    m.pop()
    m.push(x,0,32.5)
    for (const s of [-1,1]) light(m,s*1.08,4.75,.026,.93,2.07,joint)
    m.pop()
  }
  // Transept interrupting the north–south aisle roofs.
  m.push(0,0,23.79,pi/2)
  block(m,0,0,17.59,extent*2,7.82,9.68,ashlar)
  pitch(m,17.52,extent*2+.6,9.65,2.42,lead,slate)
  for (let i=-14; i<=14; i++) {
    if (Math.abs(i)<2) continue
    for (const s of [-1,1]) m.beam([0,12.2,i*3.5],[8.85*s,9.75,i*3.5],.091,slate)
  }
  m.pop()
  block(m,0,-6.2,nave+1,53,7.91,13.12,chalk)
  m.push(0,0,-6.2)
  for (let i=-10; i<=10; i++) {
    for (const s of [-1,1]) m.beam([0,15.36,i*2.5],[5.5*s,13.19,i*2.5],.105,lead)
  }
  pitch(m,nave+1,53.2,13.1,2.12,slate,bronze)
  m.pop()
  for (const s of [-1,1]) {
    m.push(s*(nave/2+.5),0,-6.2,s*pi/2)
    for (let i=0; i<12; i++) {
      const x=(i-5.5)*4.15
      light(m,x,10.12,.021,1.42,2.18,shade)
      face(m,x,10.16,.06,.09,2,buff)
    }
    m.pop()
  }
  m.push(0,0,-32.76,pi)
  face(m,0,9.87,.05,10.67,.57,verdigris)
  for (let i=-2; i<=2; i++) light(m,i*1.85,10.71,.06,1.05,1.84,joint)
  m.box(0,12.96,.16,10.98,.29,.37,gilt)
  m.pop()
  m.push(0,0,23.7)
  crossing(m)
  m.pop()

  // Timber shade roof with a taller central bay. Its form is hypothetical.
  block(m,0,-35.39,side*2+2,5.94,-.78,.28,chalk)
  m.push(0,0,-37.48)
  for (const side_ of [-1,1]) {
    const c = side_*(spacing*3.5+nave/2)
    for (let i=0; i<=7; i++) {
      pillar(m,c+spacing*(i-3.5),0,4.73,.39,i%2?0xcab69f:0xb69479)
      if (i===7) continue
      m.push(c+spacing*(i-3),0,0)
      opening(m,spacing,4.73,.69,buff,9,2.47)
      m.pop()
    }
    m.box(c,7.59,0,spacing*7+.65,.33,.86,verdigris)
    m.box(c,7.89,-.02,spacing*7+.78,.21,.95,chalk)
    m.box(c,8.15,2.26,spacing*7+.87,.24,5.96,lead,0,-.085)
  }
  opening(m,nave,4.73,.79,chalk,12,3.97)
  m.push(0,4.73,-.43,pi)
  arc(m,0,nave/2,.22,bronze,gilt,12,3.97)
  m.pop()
  m.box(0,9.15,0,nave+.88,.41,.95,verdigris)
  m.box(0,9.53,2.22,nave+1.38,.24,6,slate,0,-.083)
  m.push(0,0,-.82,pi)
  steps(m,side*2+2,.28,2,.42)
  m.pop().pop()
}

export function congregational(m:Mesh) {
  m.material = 14
  hall(m)
}

/** The lower esplanade around the elevated shrine. Open east side, shaded
 * western and northern galleries, short southern runs beside the hall. */
export function galleries(m:Mesh) {
  m.material = 14
  // Local z runs south, zero at the center of the Rock.
  function stretch(x:number,z:number,u:number,v:number,bays:number) {
    m.push((x+u)/2,0,(z+v)/2,Math.atan2(z-v,u-x))
    walk(m,Math.hypot(x-u,z-v),6.5,bays,4.12,0x89847a,true)
    m.pop()
  }
  stretch(-134,-245,-18,-237.33,21)
  stretch(-8,-236.66,160,-225.5,30)
  for (const [z,v] of [[-229,-120],[-110,-25],[-13,79],[88,225]]) {
    stretch(-135,v,-135,z,Math.round((v-z)/5.4))
  }
  stretch(-57,228,-132,228,14)
  stretch(131,228,57,228,14)
  // Modest coping along the unroofed edge.
  m.push(154.55,0,2,-Math.atan2(34,468))
  block(m,0,0,1.02,469,-1,1.38,ashlar)
  block(m,0,0,1.19,469,1.38,1.55,chalk)
  m.pop()
}

/** Four illustrative paved approaches to the steps. The outer court remains open. */
function paving(m:Mesh) {
  const flags=[0xc7b190,0xcbb490,0xc5ac8b,0xc9b18c,0xd2b995,0xcbb28f,0xc2aa88]
  function path(x:number,z:number,u:number,v:number,w:number) {
    const len=Math.hypot(u-x,v-z), rows=Math.round(len/1.58), count=Math.round(w/2.26)
    const dx=w/count, dz=len/rows
    m.push((x+u)/2,0,(z+v)/2,Math.atan2(u-x,v-z))
    function flag(l:number,r:number,from:number,to:number,color:number) {
      m.quad([l,.061,to],[r,.061,to],[r,.061,from],[l,.061,from],color)
    }
    for (let row=0;row<rows;row++) {
      const from=row*dz-len/2, to=from+dz
      const offset=(row%2)/2
      for (let k=0;k<count+offset;k++) {
        const l=Math.max(0,k-offset)*dx-w/2, r=Math.min(count,k+1-offset)*dx-w/2
        flag(l,r,from,to,flags[(k*19+row*row+row*3*k)%flags.length])
      }
      for (const s of [-1,1]) {
        const a=s*(w/2+.18)
        flag(a-.18,a+.18,from,to,row%3===0 ? 0xa78e73 : 0xad9476)
      }
    }
    m.pop()
  }
  m.material=14
  path(0,54,0,150,11)
  path(0,150,0,162,108)
  path(0,-56,-13,-235,6)
  path(-52,0,-134,-19,6)
  path(63,0,145,0,4)
}

/** The outer six metres of the terrace bridge the edge of the terrain pad.
 * A tall skirt lets the shared ground hide the buried portion on each slope. */
export function terrace(m:Mesh) {
  const outline = [[-143,-253],[172,-232],[138,236],[-142,236]]
  const inside = [[-136,-246],[164,-225],[131,229],[-135,229]]
  m.material = 14
  for (let i=0; i<4; i++) {
    const j = (i+1)%4, [x,z] = outline[i], [u,v] = outline[j]
    const [a,b] = inside[i], [c,d] = inside[j]
    m.quad([x,-46,z],[x,.11,z],[u,.11,v],[u,-46,v],ashlar)
    m.quad([x,.11,z],[a,.055,b],[c,.055,d],[u,.11,v],sandstone)
    const length=Math.hypot(u-x,v-z)
    m.push((x+u)/2,0,(z+v)/2,Math.atan2(v-z,x-u))
    m.box(0,-.25,0,length,.72,.53,buff)
    m.box(0,-1.03,0,length,.36,.32,marl)
    m.box(0,-5.05,0,length,.54,.19,sandstone)
    if (i===2) {
      block(m,0,0,length,.89,.08,1.37,ashlar)
      block(m,0,0,length,1.17,1.37,1.59,chalk)
    }
    m.pop()
  }
  paving(m)
  galleries(m)
}

const sandstone = 0xc3a789
