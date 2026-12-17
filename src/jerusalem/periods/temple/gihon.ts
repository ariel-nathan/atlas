import type { MeshBuilder, V3 } from '../../../mesh.ts'
import { ash, clay, lime, olive, paving, plinth, sand, shadow, stonework, trim } from './stone.ts'

// +x is across the slope towards the wadi. The small fall along the bank and
// the transitions to the hillside are inferred from the shared relief.
const bank = -.24
const fall = .024
const across = (u: number) => -.345*u+.09*Math.max(0,-5-u)
  +.225*Math.max(0,u-5)+.12*Math.max(0,u-11)

export function springGrade(east: number, south: number) {
  const u = east*Math.cos(bank)-south*Math.sin(bank)
  const v = east*Math.sin(bank)+south*Math.cos(bank)
  return across(u)-fall*v
}

const buff = [ash,plinth,paving,0xbfaa8c,trim]

/** A rougher face for the small holdings above the substantial W100 bank. */
function retainingFace(m: MeshBuilder, x: number, top: number, z: number,
  depth: number, thickness: number, courses: number) {
  const row = thickness>1 ? .46 : .37
  const h = row*courses
  m.material = 14
  m.box(x-thickness/2,top-h/2-.5,z,thickness,h+1,depth,plinth)
  m.material = 0
  for (let i=0; i<courses; i++) {
    const count = Math.round(depth/(thickness>1 ? 1.34 : .94))+(i%3)
    const span = depth/count
    for (let j=0; j<count; j++) {
      const k = j*7+i*13
      const y = top-row*(i+.5)
      const v = z-depth/2+(j+.5)*span
      m.box(x-.06+.045*Math.cos(k),y,v,.34,row-.028,span-.04,
        buff[k%buff.length],.05*Math.sin(k),.025*Math.cos(k))
      if (i===0) m.box(x-thickness/2,top+.045,v,thickness+.03,
        .15+.055*Math.sin(k),span-.04,buff[(k+3)%buff.length],.024*Math.sin(k))
    }
  }
}

/** L106 west of the bank. The opening, depth and rim are illustrative.
 * A reddish lining surrounds the remains of the pale layer on the floor. */
function limePit(m: MeshBuilder) {
  const n = 16
  m.push(3.26,0,.43)
  const lip = (i: number, r: number, y: number): V3 => {
    const a = i*2*Math.PI/n
    return [Math.sin(a)*r,y,Math.cos(a)*r*.9]
  }
  const edge = (i: number): V3 => {
    const a = i*2*Math.PI/n
    const s = Math.sin(a), c = Math.cos(a)
    const r = 1.9/Math.max(Math.abs(s),Math.abs(c))
    return [r*s,.49,r*c]
  }
  for (let i=0; i<n; i++) {
    const a = lip(i,1.48,.65), b = lip(i+1,1.48,.65)
    const c = lip(i,1.09,-.14), d = lip(i+1,1.09,-.14)
    m.quad(a,edge(i),edge(i+1),b,0xac835c)
    m.quad(a,b,d,c,i%3===0 ? 0x99573b : clay)
    m.tri([0,-.14,0],c,d,i%4===1 ? paving : lime)
    const t = (i+.5)*2*Math.PI/n
    const [u,,v] = lip(i+.5,1.66,0)
    m.box(u,.655,v,.64,.22+.07*Math.sin(i*9),.39,buff[(i+1)%5],t,.04*Math.sin(i))
  }
  for (let k=0; k<23; k++)
    m.box(.82*Math.sin(k*3.2),-.112,.64*Math.sin(k*5.91),.14,.071,.12,
      k%4===1 ? shadow : 0xf4e8cc,k*.4)
  m.pop()
}

/** Earth spilling past the two free ends of a terrace into the natural slope. */
function shoulders(m: MeshBuilder, back: number, front: number, top: number,
  start: number, end: number, color: number) {
  for (const side of [-1,1]) {
    const z = side>0 ? end : start
    const point = (i: number, tail: boolean): V3 => {
      const x = back+(front-back)*(side>0 ? i/6 : 1-i/6)
      const run = .82+Math.max(0,top-across(x))*.69+.32*Math.cos(x*3)
      return tail ? [x,across(x)-.2,z+side*run] : [x,top,z]
    }
    for (const i of [0,6]) {
      const a = point(i,false), b = point(i,true)
      const c: V3 = [a[0],top-3.5,b[2]], d: V3 = [a[0],top-3.5,a[2]]
      if (i===0) m.quad(a,d,c,b,color)
      else m.quad(a,b,c,d,color)
    }
    for (let j=0; j<6; j++) {
      const a = point(j,false), b = point(j+1,false)
      const c = point(j,true), d = point(j+1,true)
      m.tri(a,c,b,color)
      m.tri(b,c,d,j%2 ? color : 0xa7875b)
    }
  }
}

/** Short, broken plots with earthen beds and low vegetation. The number of
 * terraces, what grew here and the extent still in cultivation are unknown. */
function plot(m: MeshBuilder, x: number, start: number, end: number,
  width: number, planted: boolean) {
  const z = (start+end)/2, depth = end-start
  const top = across(x-width)+.23
  const back = x-width
  const soil = planted ? 0x99754e : 0xa8895a
  m.material = 0
  m.box((x+back)/2,top-1.8,z,width,3.6,depth,soil)
  shoulders(m,back,x-.38,top,start,end,soil)
  retainingFace(m,x,top,z,depth,.63,6)
  for (let i=0; i<3; i++) {
    const u = back+.72+i*.98
    m.box(u,top+.043,z,.83,.105,depth-.8,i===1 ? 0x866545 : 0x926d48)
    for (let j=0; j<5; j++)
      m.box(u+.31*Math.cos(j*7.3),top+.099,start+1.14+j*depth/6,.23,.05,.72,
        j%2 ? 0xa38059 : 0x775c3c,j*.14)
    if (!planted) continue
    for (let j=0; j<Math.floor(depth-1); j++) {
      if ((i*3+j)%7===0) continue
      m.sphere(u+.1*Math.sin(j),top+.18,start+1.01+j,.39,.28+.11*Math.sin(i+j),.53,
        [0x7b803e,0x808b4b,0x9b9a59][(j+i)%3],6)
    }
  }
  if (!planted) {
    olive(m,back+1.83,top+.055,z-.19*depth,.92,.74)
    olive(m,back+2.44,top+.055,z+.23*depth,.73,1.73)
  }
}

export const springBank = stonework(m => {
  m.push(0,0,0,bank,Math.atan(fall))
  // A patch of earth cut around the installation, resting against W100.
  m.material = 0
  for (const [a,b,c,d] of [[-1,1.36,-13,13],[5.16,6.1,-13,13],
    [1.36,5.16,-13,-1.47],[1.36,5.16,2.33,13]]) {
    m.box((a+b)/2,-1.01,(c+d)/2,b-a,3,d-c,0xac835c)
  }
  shoulders(m,-1,6.1,.49,-13,13,0xac835c)
  retainingFace(m,8.1,.48,0,26.2,2,7)
  limePit(m)
  // Irregular fallen blocks in the fill and pottery fragments near the rim.
  for (let j=0; j<52; j++) {
    const k = j*3.27, size = .25+.55*Math.abs(Math.sin(k))
    const u = .26+.87*Math.cos(k)+Math.abs(Math.sin(k*3))
    const z = 2.71*Math.sin(k*4)+(j%2 ? 6.4 : -6)
    m.box(u,.47+.13*Math.sin(k),z,size,size*.76,size*1.21,buff[j%5],k,.23*Math.sin(k),.31)
  }
  for (let i=0; i<23; i++) {
    const z = 5.7+Math.sin(i*.53)*2.7
    m.box(3.8+1.4*Math.sin(i*4),.525,z,.22,.089,.16,i%4 ? clay : trim,i*.3)
  }
  // Alluvium on the channel side. Water depth at this date is unknown.
  for (let j=-14; j<14; j++) {
    const channel = (v: number): V3 => [13.12+1.21*Math.cos(v*.79),-2.64+.018*Math.sin(v*2),v]
    const lip = (v: number): V3 => [8,-1.87-.08*Math.max(0,Math.abs(v)-11),v]
    m.quad(lip(j+1),channel(j+1),channel(j),lip(j),j%5===0 ? 0xbda47e : 0xc2aa84)
  }
  for (let i=0; i<70; i++) {
    const u = 8.32+2.55*(1+Math.sin(5.4*i))
    const size = .17+.37*Math.abs(Math.sin(i*1.81))
    m.sphere(u,across(u)+.079,13.7*Math.sin(i*.97),size,.58*size,.8*size,i%3 ? sand : ash,5)
  }
  plot(m,-.65,-12.3,1.82,4.52,true)
  plot(m,-1.4,3.1,15.8,4.55,false)
  plot(m,-5.19,-17.2,-3,4.67,false)
  plot(m,-5.98,-1.6,9.81,4.62,true)
  plot(m,-10.76,-11.9,4.33,4.55,true)
  m.pop()
})
