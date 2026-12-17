import type { MeshBuilder, V3 } from '../../../mesh.ts'
import { kidron } from './places.ts'
import { ash, awning, base, block, chalk, cream, doric, dust, earth, jar, night,
  panel, rust, shade, sheet, steps, tree, umber } from './craft.ts'

/** Cut limestone with a rough brow and partly detached final course. */
function ledge(m: MeshBuilder,x: number,z: number,w: number,d: number,h: number) {
  m.box(x,(h-3.4)/2,z,w,h+3.4,d,base)
  const n = Math.ceil(w/2.76), courses = Math.ceil(h/2.67)
  for (let j=0; j<courses; j++) {
    const bottom = j*h/courses, v = h/courses
    for (let k=0; k<n; k++) {
      const a = x+w*((k+.5)/n-.5), p = Math.sin(k*7.6+j*5.13)
      const upper = j===courses-1
      m.box(a,bottom+v/2,z+d/2+.06,w/n+.07,v+.05,
        .52+.3*p,upper ? ash : (k+j)%2 ? 0xbfa688 : 0xb59e81,.057*p)
      if (upper) {
        m.box(a,h-.016,z+d/2-.63,w/n*.99,.64+.29*p,2.04,ash,.16*p,.058*p)
        m.box(a,h+.23,z+d/2-.74,w/n*.62,.4+.19*p,1.68,cream,.24*p)
      }
    }
  }
  sheet(m,x,h+.04,z,w-.04,d-.03,0xb59c78)
}

export function cuttings(m: MeshBuilder) {
  ledge(m,-.21,-14.11,44.51,8.64,8.36)
  ledge(m,-17.24,-1.35,10.82,16.89,6.01)
  ledge(m,-14.78,10.66,6.51,7.39,4.38)
  ledge(m,18.94,-2,6.2,15.96,5.38)
  ledge(m,17.68,8.01,8.47,4.48,2.49)
  m.box(0,-.45,0,44.14,1.41,32.32,dust)
  // Fractures in sawn beds and incomplete removal of individual blocks.
  for (const [x,z,n,rows] of [[-7.21,-6.5,5,3],[8.27,-5.26,5,4],[-4.41,10.77,5,3]]) {
    for (let j=0; j<rows; j++) for (let k=0; k<n; k++) {
      const a = x+(k-2)*2.12,b = z+(j-1)*1.41
      const h = .89+.58*(rows-j)+(k%3===0 ? .44 : 0)
      m.box(a,(h-.62)/2,b,2.07,h+.62,1.36,(k+j)%2 ? ash : cream)
      sheet(m,a,h+.027,b,1.99,1.31,(k+j)%2 ? cream : chalk)
      if ((k+j)%3===0) for (let r=-2; r<=2; r++)
        sheet(m,a+r*.29,h+.045,b,.086,.37,base)
    }
  }
  for (let i=0; i<56; i++) {
    const x = 11+2.9*Math.cos(i*4.12), z = 8+4.3*Math.sin(i*2.34)
    m.box(x,.31,z,.35+.19*Math.sin(i),.28,.49,i%3 ? ash : chalk,i*.4,.36*i)
  }
  // Isolated spur. Its precise profile at this date cannot be recovered.
  for (let j=0; j<5; j++) m.box(-2.92,1.07+1.55*j,.56,6.1-j*.41,1.61,5.85-.61*j,
    j%2 ? base : ash,.13*Math.sin(j))
  tree(m,-18.2,6.03,-2.14,1,.94)
}

function triglyphs(m: MeshBuilder,width: number,count: number,height: number,z: number) {
  const gap = width/(count-1)
  m.box(0,height,z-.14,width+.54,.59,.36,cream)
  for (let j=0; j<count; j++) {
    const x = -width/2+j*gap
    m.box(x,height,z+.073,.48,.62,.139,chalk)
    for (const k of [-1,0,1]) panel(m,x+k*.135,height-.235,z+.15,.052,.48,base)
    m.box(x,height-.36,z+.029,.54,.089,.22,ash)
  }
  m.box(0,height+.43,z,width+.97,.23,.7,chalk)
}

// Beyond the cut porch the slope meets the back and shoulders of the cliff.
export function cliffGrade(dx: number,dz: number) {
  const [x,z] = kidron.local(dx,dz)
  const rear = Math.max(0,-z-Math.max(1.2,9-Math.abs(x)*.69))
  return Math.min(12.4,.97*rear)+Math.max(0,Math.abs(x)-17)*.17-.068*Math.max(0,z-7)
}

function outcrop(m: MeshBuilder,side: number) {
  // Vary the thickness and the depth of each exposed bed. The cut front
  // near the porch gives way to irregular ledges away from the entrance.
  const end = side<0 ? 27 : 29
  const column = (i: number,j: number): V3 => {
    const t = i/12
    const x = 4.12+(end-4.12)*t
    const brow = 14.35+.93*Math.sin(.82*i)-10.8*t*t*t
    const y = -2.94+(brow+2.94)*[0,.205,.32,.49,.574,.75,.845,.884,1][j]
    const depth = 2.59+.74*Math.cos(i*.87+side)+.43*Math.cos(j*3.51)
      +t*3.7*Math.sin(i*1.29)-t*t*5.43
    return [side*x,y,depth]
  }
  function patch(a: V3,b: V3,c: V3,d: V3,tone: number) {
    if (side>0) m.quad(a,b,c,d,tone)
    else m.quad(d,c,b,a,tone)
  }
  const tones = [0xa28a6f,0xba9f7d,0xc5ac87,0xb89d7e,0xc8ad88,0xbba384,0xac9276,0xc4a987]
  const back = ([x,y]: V3): V3 => [x,Math.min(12.4,y),-19]
  for (let i=0; i<12; i++) {
    for (let j=0; j<8; j++) {
      patch(column(i,j),column(i+1,j),column(i+1,j+1),column(i,j+1),tones[j])
      if (i===0 || i===11) {
        const u = i===0 ? 0 : 12, a = column(u,j), b = column(u,j+1)
        if (i) patch(a,back(a),back(b),b,base)
        else patch(back(a),a,b,back(b),base)
      }
    }
    const a = column(i,8), b = column(i+1,8)
    patch(a,b,back(b),back(a),0xb79e7e)
    const p = column(i,1)
    m.box(p[0],p[1]+.12,p[2]+.21,1.4,1.77,2.3,i%2 ? ash : base,.4*i,.27)
    if (i>1 && i%3===0) m.sphere(a[0],a[1]-.21,a[2]-1.33,1.49,1.84,1.54,0x888345,6)
  }
}

/** A possible first phase only. No later inscription or southern monolith. */
export function hezir(m: MeshBuilder) {
  outcrop(m,-1)
  outcrop(m,1)
  m.box(0,5.55,-10.98,8.43,17.55,13.3,0xb59978)
  m.box(0,10.25,-.91,8.43,8.21,7.04,ash)
  m.box(0,-.51,-.88,10.37,2.4,8.04,cream)
  panel(m,0,.72,-4.29,8.38,5.43,base)
  panel(m,0,.73,-4.25,1.64,2.11,shade)
  m.box(0,2.98,-4.24,2.22,.24,.27,cream)
  for (const side of [-1,1]) {
    const x = side*3.83
    m.box(x,3.13,1.88,.83,5.32,1.15,cream)
    m.box(x,5.53,1.94,1.01,.37,1.29,chalk)
    doric(m,side*1.32,.68,1.93,4.99,.506)
    m.box(side*2.78,.79,-4.03,2.41,.36,.59,ash)
  }
  m.box(0,6,1.98,8.48,.76,1.48,chalk)
  m.box(0,6.28,2.67,8.82,.14,.29,cream)
  triglyphs(m,7.64,10,6.72,2.72)
  for (let i=0; i<4; i++)
    m.box(0,7.55+i*1.73,2.6,8.44,.16,.29,base)
  for (const s of [-1,1]) for (let j=0; j<42; j++) {
    const x = s*(5.08+14.12*Math.abs(Math.sin(1.77*j)))
    const z = 3.97+2.23*Math.sin(j*1.44)
    m.box(x,.11,z,.82+.22*Math.cos(j),.83,1.08,j%3 ? ash : base,j*.13,.22)
  }
}

export function westernTomb(m: MeshBuilder) {
  // Three successive open spaces advance from south to north.
  m.box(0,-.93,0,6.06,2.07,22.1,ash)
  sheet(m,0,.135,0,5.66,22.02,dust)
  for (const side of [-1,1]) {
    ledge(m,side*5.63,-6.81,5.64,8.52,4.63)
    ledge(m,side*5.62,.083,5.84,5.26,2.65)
    block(m,side*2.66,1.4,-1.12,.55,2.88,8.91,cream)
    block(m,side*2.72,.64,7.06,.62,1.38,7.95,ash)
    for (const z of [2.98,7.37]) {
      block(m,side*1.92,1.04,z,1.66,2.37,.56,cream)
      m.box(side*1.92,2.31,z,1.83,.29,.76,chalk)
    }
  }
  sheet(m,0,.175,-1.1,4.74,8.11,cream)
  block(m,0,2.04,-10.37,5.84,4.23,1.21,base)
  panel(m,0,.18,-9.741,1.21,1.88,night)
  for (const side of [-1,1]) {
    block(m,side*2.64,2.09,-7.55,.54,4.48,4.6,ash)
    block(m,side*2.62,4.11,-5.52,.73,.55,.86,chalk)
  }
  doric(m,0,.18,-5.54,4.09,.394)
  m.box(0,4.57,-8.03,6.04,.59,5.84,cream)
  m.box(0,4.93,-8.03,6.44,.21,6.31,chalk)
  // A reconstruction of the crown using a stack of tapered stone courses.
  for (let j=0; j<12; j++) {
    const h = .352, w = (12-j)*.488
    block(m,0,5.19+j*h,-8.01,w,h+.009,w,j%2 ? ash : cream)
  }
  tree(m,-6.58,2.73,.72,1,.81)
  tree(m,6.22,.06,7.69,3,.73)
}

function kiln(m: MeshBuilder) {
  block(m,0,.55,0,7.38,2.44,7.57,base)
  for (let i=0; i<14; i++) {
    m.push(0,0,0,Math.PI*2*i/14)
    block(m,0,1.19,3.45,1.65,1.92,.6,i%3===0 ? ash : base)
    m.pop()
  }
  // A low cap of baked clay. The original upper fabric was lost.
  m.cylinder(0,2.08,0,3.39,3.4,.62,18,rust)
  m.cylinder(0,2.97,0,2.76,3.39,1.19,18,0xbc6842)
  m.cylinder(0,3.96,0,1.61,2.76,.82,18,0xb96042)
  m.cylinder(0,4.5,0,.63,1.61,.27,18,0xbf744c)
  m.cylinder(0,4.66,0,.5,.5,.07,14,night)
  panel(m,0,.02,3.81,1.11,1.49,shade)
  m.box(0,1.64,3.79,1.88,.29,.61,ash)
  steps(m,2.48,1.72,3.73,1.69,8,.205,.389,-.5)
}

export function ceramics(m: MeshBuilder) {
  sheet(m,0,.15,0,34,24.09,0xb89268)
  m.push(-5,.11,-3.43)
  kiln(m)
  m.pop()
  for (const sign of [-1,1]) {
    const x = 9.83+3.47*sign
    block(m,x,.54,0,.86,2.31,22.14,base)
    block(m,x,1.67,0,1.03,.26,22.19,ash)
    const z = 6.88+sign*2.2
    block(m,-10.79,.28,z,7.16,1.08,4.37,cream)
    sheet(m,-10.77,.86,z,6.13,3.61,sign>0 ? 0x667d6c : 0x97704d)
    for (const s of [-1,1]) {
      m.box(-10.78,1.02,z+s*1.99,7.16,.41,.35,chalk)
      m.box(-10.78+3.38*s,1.02,z,.41,.41,3.88,chalk)
    }
  }
  for (let j=0; j<5; j++) {
    m.box(9.85,.29+.07*j,-8.48+4.17*j,6.46,.78+.14*j,4.5,0x98644b)
    for (let k=0; k<30; k++) {
      const x = 9.91+2.67*Math.sin(k*3.77+j)
      const z = -8.48+4.17*j+1.82*Math.cos(k*4.73)
      m.box(x,.69+.14*j,z,.35+.23*Math.sin(k*2),.21,.38,
        k%3 ? rust : earth,.35*k,.26*k)
    }
  }
  awning(m,1.41,.18,6.8,7.92,6.29)
  m.box(1.29,.6,6.69,6.82,.89,2.61,umber)
  for (let j=0; j<3; j++) for (let i=0; i<8; i++)
    jar(m,-1.62+i*.83,1.03,5.86+.83*j,.74+.11*Math.cos(i*5.3),i%3 ? rust : 0xb66a47)
  for (let i=0; i<12; i++) jar(m,2.25*(i%2)+1.27,.15,-8.01+1.37*Math.floor(i/2)+.51*(i%2),1)
}
