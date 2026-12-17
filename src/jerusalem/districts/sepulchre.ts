import type {MeshBuilder, V3} from '../../mesh.ts'
import type {District} from '../types.ts'

const tau = Math.PI * 2
const stone = 0xc7ae8c, cream = 0xdcc7a7, coping = 0xe3cfb0, gold = 0xd6a44e
const shade = 0x8e755d, deep = 0x342e29, glass = 0x44515b, bronze = 0x544739
const marble = [0xd5c8b5, 0xaca998, 0xc9bdab]
const tile = 0xb45d45, lead = 0x596673
const ashlar = 14, terracotta = 10
const frontage = 12.25

/** A stone block specified by edges so successive terraces share a wall. */
function block(m:MeshBuilder, left:number, right:number, back:number, front:number,
  top:number, color:number, bottom = -.8) {
  m.box((left+right)/2, (top+bottom)/2, (back+front)/2, right-left, top-bottom, front-back, color)
}

function hip(m:MeshBuilder, x:number, y:number, z:number, width:number, depth:number, rise:number) {
  const a = width/2, b = depth/2, ridge = Math.max(0, a-b)
  m.push(x,y,z)
  m.box(0,-.1,0,width,.2,depth,0x7e493b)
  m.material = terracotta
  m.quad([-a,0,b],[a,0,b],[ridge,rise,0],[-ridge,rise,0],tile)
  m.quad([a,0,-b],[-a,0,-b],[-ridge,rise,0],[ridge,rise,0],0xa8513b)
  for (const side of [-1,1]) {
    const tip:V3 = [side*ridge,rise,0]
    m.tri([a*side,0,b*side],[a*side,0,-b*side],tip,0xb86148)
    for (const end of [-1,1]) m.beam([a*side,0,b*end],tip,.13,0xcc7656)
  }
  if (ridge) m.box(0,rise,0,ridge*2,.14,.15,0xc46b50)
  m.material = ashlar
  m.pop()
}

function cross(m:MeshBuilder, y:number, h:number, w:number) {
  m.cylinder(0,y+.08,0,w*1.4,w*1.7,.2,8,0xb0813c)
  m.box(0,y+h/2,0,w,h,w,gold)
  m.box(0,y+h*.65,0,h*.68,w,w,gold)
  for (const side of [-1,1]) m.box(side*h*.34,y+h*.65,0,w,w*1.7,w*1.25,0xe3bb73)
  m.box(0,y+h,0,w*1.65,w,w*1.25,0xe3bb73)
}

/** The two convex sides meet at a shallow point. Every band follows
 * the same path, stepping out towards a viewer on the local south. */
type Band = [width:number, depth:number, color:number, fluted?:boolean]
function arch(m:MeshBuilder, x:number, spring:number, z:number, radius:number, rise:number,
  bands:Band[], divisions = 10) {
  const r = (rise*rise+radius*radius)/(2*radius)
  const angle = Math.acos(1-radius/r)
  function point(i:number, width:number, depth:number):V3 {
    const t = i <= divisions ? i : 2*divisions-i
    const a = angle*t/divisions
    const dx = radius-r+r*Math.cos(a)
    return [x + (i < divisions ? 1 : -1)*dx*(1+width/radius),
      spring + r*Math.sin(a)*(1+width/rise), z+depth]
  }
  for (let i=0;i<2*divisions;i++) {
    let a = point(i,0,0), b = point(i+1,0,0)
    for (const [width,depth,color,fluted] of bands) {
      const c = point(i+1,width,depth)
      const d = point(i,width,depth)
      if (fluted) {
        // Relief ribs only on this order. Interpolating the two edges
        // keeps the adjoining mouldings continuous with fewer vertices.
        const edge = (u:V3,v:V3,t:number,push = 0):V3 =>
          [u[0]+t*(v[0]-u[0]),u[1]+t*(v[1]-u[1]),u[2]+push]
        for (let j=0;j<3;j++) {
          const u = edge(a,b,(j+.5)/3,.045), v = edge(d,c,(j+.5)/3,.045)
          m.quad(edge(a,b,j/3),edge(d,c,j/3),v,u,color)
          m.quad(u,v,edge(d,c,(j+1)/3),edge(a,b,(j+1)/3),0xcdb28f)
        }
      } else m.quad(a,d,c,b,color)
      a = d
      b = c
    }
  }
}

/** Inset glazing or a dark opening. The cap has a point rather than a
 * half-circle, so it can sit inside a shallow two-centre archivolt. */
function light(m:MeshBuilder, x:number, y:number, z:number, half:number,
  spring:number, rise:number, color:number, bars = 0, metal = 0x979285) {
  m.quad([x-half,y,z],[x+half,y,z],[x+half,spring,z],[x-half,spring,z],color)
  const r = (rise*rise+half*half)/(2*half)
  const top = (dx:number) => spring + Math.sqrt(Math.max(0,r*r-(Math.abs(dx)+r-half)**2))
  for (const side of [-1,1]) {
    let p:V3 = [x+side*half,spring,z]
    const n = half > 1.2 ? 6 : 4
    for (let i=1;i<=n;i++) {
      const a = Math.acos(1-half/r)*i/n
      const q:V3 = [x+side*(half-r+r*Math.cos(a)),spring+r*Math.sin(a),z]
      m.tri([x,spring,z],side>0?p:q,side>0?q:p,color)
      p = q
    }
  }
  if (bars) {
    const spacing = half*2/(bars+1), bar = Math.min(.022,spacing*.08)
    const grille = (l:number,b:number,r:number,t:number) =>
      m.quad([l,b,z+.024],[r,b,z+.024],[r,t,z+.024],[l,t,z+.024],metal)
    for (let i=1;i<=bars;i++) {
      const dx = i*spacing-half
      grille(x+dx-bar,y,x+dx+bar,top(dx))
    }
    for (let h=y+spacing*1.33;h<spring+rise-.06;h+=spacing*1.33) {
      const reach = half-r+Math.sqrt(r*r-Math.max(0,h-spring)**2)
      grille(x-reach,h-bar,x+reach,h+bar)
    }
  }
}

/** Each seam is a narrow raised ridge with two lit faces. The wide
 * intervening panels are flat shaded and terminate at the lantern. */
function shell(m:MeshBuilder, spring:number, radius:number, rise:number, crown:number,
  ribs:number, bands:number, colors:number[]) {
  const angle = Math.acos(crown/radius)/bands
  const step = tau/ribs
  for (let j=0;j<ribs;j++) {
    function pt(row:number, offset:number, seam = 0):V3 {
      const a = (j+offset)*step
      const r = (radius+seam)*Math.cos(row*angle)
      return [r*Math.sin(a),spring+rise*Math.sin(row*angle),r*Math.cos(a)]
    }
    for (let i=0;i<bands;i++) {
      const ridge = Math.min(.05,.012*radius)
      const a = pt(i,0,ridge), b = pt(i+1,0,ridge)
      const l = pt(i,-.045), r = pt(i,.045)
      const u = pt(i+1,-.045), v = pt(i+1,.045)
      m.quad(l,a,b,u,colors[0])
      m.quad(a,r,v,b,colors[colors.length-1])
      m.quad(r,pt(i,.955),pt(i+1,.955),v,colors[(j*11+Math.floor(j/4))%colors.length])
    }
  }
  return spring+rise*Math.sin(angle*bands)
}

function anastasis(m:MeshBuilder) {
  m.push(-20.7,0,-10.1)
  m.material = ashlar
  m.cylinder(0,7.3,0,18.35,18.35,16.2,32,0xc3ad90)
  m.cylinder(0,15.52,0,18.5,18.5,.31,32,cream)
  m.cylinder(0,16.55,0,11.55,15.1,1.85,32,0xcab99f)
  m.cylinder(0,19.9,0,11.53,11.53,5.05,32,stone)
  for (let i=0;i<8;i++) {
    m.push(0,0,0,i*tau/8)
    m.box(0,19.82,11.35,3.9,4.84,.52,0xb69c7a)
    m.box(0,17.58,11.5,4,.22,.53,cream)
    m.box(0,22.16,11.5,4.5,.3,.86,shade)
    m.box(4.35,18.52,10.55,.94,2.05,.24,0x52483c,.393)
    m.pop()
  }
  m.material = 0
  m.cylinder(0,22.45,0,12.17,12.02,.38,48,0x4d5963)
  m.cylinder(0,22.7,0,11.9,12.2,.16,48,0x8a969c)
  const top = shell(m,22.72,11.86,12.7,2.76,48,8,[0x647689,0x6c7f91,0x708296,0x748393,0x7c8b97])
  m.cylinder(0,top+.25,0,2.8,2.82,.63,24,0x4a5357)
  m.cylinder(0,top+.64,0,3.12,3.12,.19,24,0x677376)
  m.cylinder(0,top+1.12,0,.4,3.12,.8,24,0x354652)
  for (let i=0;i<24;i++) {
    m.push(0,0,0,i*tau/24)
    m.beam([0,top+.75,3.12],[0,top+1.55,.34],.058,0xafad99)
    m.pop()
  }
  cross(m,top+1.52,2.65,.14)
  m.material = ashlar
  m.pop()
}

function catholicon(m:MeshBuilder) {
  m.push(1.2,0,-10.4)
  m.cylinder(0,23.76,0,6.7,6.7,5.84,24,0xcbb395,tau/48)
  m.cylinder(0,21.17,0,6.91,6.91,.29,24,cream)
  for (let i=0;i<8;i++) {
    m.push(0,0,0,tau*i/8)
    m.material = 0
    light(m,0,21.37,6.675,.74,24.04,.9,deep,3,0x756758)
    arch(m,0,24.04,6.675,.74,.9,[[.1,.13,shade],[.27,.2,cream],[.3,.025,stone]],6)
    m.box(0,21.38,6.75,1.93,.14,.42,coping)
    for (const side of [-1,1]) m.box(side*.88,22.7,6.72,.27,2.69,.3,stone)
    m.pop()
    m.push(0,0,0,tau*(i+.5)/8)
    m.box(0,23.8,6.64,.13,5.7,.13,bronze)
    m.pop()
  }
  m.cylinder(0,26.69,0,7.2,6.8,.44,32,0x434e58)
  m.cylinder(0,26.98,0,6.32,7.2,.23,32,lead)
  const top = shell(m,27.02,6.26,7.36,1.36,28,7,[0x536472,0x596e7e,0x627686,0x687988])
  m.cylinder(0,top,0,1.48,1.61,.28,16,0x899190)
  m.cylinder(0,top+.39,0,.48,1.09,.62,16,lead)
  cross(m,top+.69,3.15,.21)
  m.material = ashlar
  m.pop()
}

/** Three side shafts on each jamb and a shared group of five. */
function colonnette(m:MeshBuilder, x:number, foot:number, z:number, h:number, tint:number) {
  const shaft = h-.78
  m.box(x,foot+.13,z,.39,.26,.39,shade)
  m.box(x,foot+.32,z,.36,.16,.36,cream)
  m.cylinder(x,foot+.4+shaft/2,z,.148,.16,shaft,6,tint)
  m.box(x,foot+h-.29,z,.32,.2,.32,shade)
  m.box(x,foot+h-.11,z,.395,.22,.412,0xb69b79)
  for (const side of [-1,1]) m.box(x+side*.116,foot+h-.175,z+.205,.115,.155,.095,stone,0,0,-side*.34)
}

function portals(m:MeshBuilder) {
  m.push(1.15,0,frontage)
  const west = -2.74, east = 2.74
  const face = 7.25
  block(m,-face,face,-4.5,-1.73,19.23,stone)
  block(m,-face,face,-1.75,0,19.23,0xc4a47f,5.25)
  block(m,-face,west-1.61,-1.75,0,5.25,stone)
  block(m,west+1.61,east-1.61,-1.75,0,5.25,stone)
  block(m,east+1.61,face,-1.75,0,5.25,stone)
  block(m,east-1.61,east+1.61,-1.75,-.12,5.25,0xb49a7a)
  m.material = 0
  // A real recess with narrow wooden returns. The nave itself is outside this model.
  m.box(west,2.6,-1.71,3.22,5.36,.11,0x211e1f)
  for (const side of [-1,1]) {
    m.box(west+side*1.58,2.61,-.82,.13,5.28,1.71,0x563c2d)
    for (const h of [1.06,3.98]) m.box(west+side*1.512,h,-.8,.023,.135,1.59,bronze)
  }
  m.box(west,.09,-.32,3.31,.18,2.9,0xb69e80)
  m.box(west,5.29,-.7,3.27,.16,1.56,0x544032)
  m.box(0,5.45,.11,14.44,.5,.24,0xd2b995)

  const lower:Band[] = [[.09,.21,shade],[.21,.26,coping],[.26,.16,shade],
    [.45,.27,0xcfb290],[.48,.39,coping],[.55,.39,shade],
    [.65,.45,0xd4bb9a],[.67,.54,shade],[.97,.56,cream,true],[1.05,.66,0x9e8063],[1.1,.015,shade]]
  const upper:Band[] = [[.09,.22,shade],[.33,.25,coping],[.52,.13,0xb99772],
    [.62,.38,0xe1c8a3],[.73,.3,shade],[.82,.36,0xe1c9a6],[.91,.47,stone],
    [1.21,.39,0xcfb695],[1.37,.57,coping],[1.48,.49,shade],
    [1.79,.66,cream,true],[1.88,.71,0xa28365],[1.92,.012,shade]]
  for (const x of [west,east]) {
    light(m,x,5.69,.035,1.64,5.7,1.86,x===west ? 0xb99e80 : 0xc6a987)
    arch(m,x,5.7,.045,1.64,1.86,lower)
    light(m,x,11.1,.04,.82,14.2,1.13,glass,5,0xbebcb1)
    m.box(x,11.06,.075,1.91,.12,.21,coping)
    m.box(x,10.23,.095,3.62,1.47,.24,0xb39a79)
    arch(m,x,14.2,.05,.82,1.13,upper)
    for (const side of [-1,1]) {
      m.box(x+side*.944,12.66,.14,.24,3.11,.26,cream)
      colonnette(m,x+side*1.42,10.95,.25,3.25,0xcfb99d)
    }
  }
  for (const side of [-1,1]) {
    for (let i=0;i<3;i++) colonnette(m,side*(4.54+i*.39),.12,.16+i*.19,5.12,marble[2-i])
    for (let i=0;i<2;i++) colonnette(m,side*(4.91+i*.42),9.49,.26+i*.21,4.71,stone)
  }
  for (let i=-2;i<=2;i++) colonnette(m,i*.415,.12,.58-Math.abs(i)*.18,5.12,marble[i%2===0?0:1])
  for (let i=-1;i<=1;i++) colonnette(m,i*.41,9.49,.57-Math.abs(i)*.2,4.71,0xbfa27e)

  // A break in the weathered intermediate cornice on the west.
  for (const [x,w] of [[-4.15,5.8],[2.8,8.3]]) {
    m.box(x,9.01,.21,w,.22,.52,shade)
    m.box(x,9.28,.31,w,.34,.82,0xc8b291)
    m.box(x,9.48,.36,w,.12,.92,0xd7c29f)
    for (let i=0;i<Math.floor(w/.46);i++)
      m.box(x-w/2+.24+i*.46,8.98,.48,.22,.28,.32,0xa08865)
  }
  m.box(0,18.99,.14,14.55,.28,.36,shade)
  m.box(0,19.36,-1.95,14.86,.31,4.92,coping)
  for (let i=-12;i<=12;i++) m.box(i*.576,19.08,.34,.31,.24,.2,0xcfb691)
  // The ladder rests on the projecting ledge and leans back toward the east sill.
  for (const dx of [-.255,.255]) m.beam([east+dx,9.51,.72],[east+dx,11.28,.2],.067,0x866648)
  for (let i=1;i<=5;i++) m.box(east,9.51+i*.29,.72-i*.085,.55,.055,.062,0xb8966b)
  m.material = ashlar
  m.pop()
}

function franksChapel(m:MeshBuilder) {
  m.push(9.82,0,frontage+2.05)
  block(m,-1.92,1.92,-2.15,2.03,8.82,0xc3aa8b)
  for (let i=0;i<12;i++) {
    const x = -5.67+i*.3125
    block(m,x,x+.3125,-1.97,1.16,(i+1)*.24,0xcab79d)
    m.box(x+.15,.24*(i+1),-.405,.35,.07,3.18,cream)
  }
  m.box(-2.02,1.7,1.21,.55,3.52,.39,0xb9a283)
  m.box(0,3.77,0,4.06,.34,4.33,coping)
  m.box(0,8.86,0,4.3,.38,4.5,cream)
  m.cylinder(0,9.48,0,1.77,1.77,.96,20,0xc9b08e)
  m.material = 0
  m.cylinder(0,9.98,0,1.92,1.88,.13,20,shade)
  const apex = shell(m,10,1.83,1.74,.12,12,4,[lead,0x687582,0x7c8692])
  m.cylinder(0,apex+.06,0,.07,.18,.18,8,bronze)
  arch(m,0,1.34,2.04,1.04,1.22,[[.08,.15,shade],[.24,.24,stone],[.29,0,shade]])
  m.box(0,1.41,2.08,.95,.94,.15,cream)
  m.box(0,1.41,2.17,.63,.65,.06,glass)
  for (let i=0;i<2;i++) {
    m.push(0,0,0,-i*Math.PI/2)
    const z = i ? 1.94 : 2.05
    light(m,0,3.98,z,1.33,6.63,1.56,0x413c3b,10,0x985044)
    arch(m,0,6.63,z,1.33,1.56,[[.09,.19,shade],[.28,.32,cream],[.37,.1,shade]])
    for (const side of [-1,1]) colonnette(m,side*1.57,3.85,z+.05,2.78,0xd7cbc1)
    m.pop()
  }
  m.material = ashlar
  m.pop()
}

function bell(m:MeshBuilder, x:number, size:number) {
  const y = 25.83
  m.box(x,y-.44,-1,.13,.88,.13,bronze)
  m.cylinder(x,y-.85,-1,.25*size,.43*size,.52,12,0x6d6754)
  m.cylinder(x,y-1.44,-1,.43*size,.51*size,.66,12,0x524d43)
  m.cylinder(x,y-1.89,-1,.51*size,.71*size,.24,12,0x807961)
  m.cylinder(x,y-2.07,-1,.71*size,.72*size,.13,12,bronze)
  m.sphere(x,y-2.23,-1,.12,.22,.12,bronze)
}

/** Arched wall above a real opening, with a soffit facing into the bay. */
function belfryArch(m:MeshBuilder, x:number) {
  const spring = 25.24, r = 1.08
  function edge(i:number):V3 {
    return [x-r*Math.cos(i*Math.PI/10),spring+r*Math.sin(i*Math.PI/10),5]
  }
  for (let i=0;i<10;i++) {
    const a = edge(i), b = edge(i+1)
    m.quad(a,b,[b[0],27.9,5],[a[0],27.9,5],0xc5b192)
    m.quad(a,[a[0],a[1],4],[b[0],b[1],4],b,shade)
    m.quad([b[0],b[1],4],[a[0],a[1],4],[a[0],27.9,4],[b[0],27.9,4],stone)
  }
  arch(m,x,spring,5,r,r,[[.08,.13,shade],[.25,.17,cream],[.27,.01,shade]],6)
  m.box(x,22.66,4.68,2.29,.28,1.25,coping)
}

function belfry(m:MeshBuilder) {
  m.push(-11.15,0,7.61)
  block(m,-5,5,-5,5,22.52,0xc8b79f)
  for (const y of [18.48,20.82,22.44,27.85,28.31])
    m.box(0,y,0,10.26,.21,10.26,y===20.82 ? shade : cream)
  m.box(0,28.09,0,10,1.33,10,0xb6a285)
  m.box(0,24.92,2.81,6.61,5.2,.12,0x3d3833)
  for (const dx of [-1,1]) for (const dz of [-1,1])
    m.box(dx*3.72,25.19,dz*3.72,2.56,5.53,2.56,0xc8b496)
  for (let i=0;i<4;i++) {
    m.push(0,0,0,i*tau/4)
    m.box(0,25.19,4.5,.56,5.53,1,stone)
    for (const side of [-1,1]) belfryArch(m,side*1.36)
    for (const x of [-2.5,0,2.5]) {
      m.box(x,23.96,5.06,.29,2.5,.27,cream)
      m.box(x,25.19,5.11,.5,.19,.41,coping)
    }
    if (i < 2) {
      m.material = 0
      light(m,0,10.3,5.02,2.62,13.58,3.02,0x534b42)
      light(m,0,10.4,5.05,2.06,11.11,2.02,0x2a2624)
      arch(m,0,13.58,5.02,2.62,3.02,[[.21,.21,shade],[.48,.26,cream],[.55,.01,stone]])
      m.material = ashlar
      for (const side of [-1,1]) m.box(side*3.72,15.11,5.08,1.79,11.5,.44,0xc5b298)
      m.box(0,10.48,5.26,5.7,.46,.77,coping)
    }
    m.pop()
  }
  m.material = 0
  m.push(0,0,4.92)
  m.box(0,25.94,-1,8.4,.28,.29,bronze)
  bell(m,-1.36,1)
  bell(m,1.36,.84)
  m.pop()
  hip(m,0,28.86,0,10.64,10.54,1.88)
  m.pop()
}

/** Pitched roofs are the exception. Most of the walls end at a flat
 * terrace with a shallow coping, below the two principal drums. */
function church(m:MeshBuilder) {
  // Upper choir, east apse, ambulatory and north transept.
  m.cylinder(17,6.9,-10.43,13.3,13.3,15.4,24,0xbea788)
  m.cylinder(17,14.69,-10.43,13.48,13.48,.32,24,cream)
  m.cylinder(17,17.21,-10.43,8.08,8.08,5.12,20,stone)
  m.cylinder(17,19.83,-10.43,8.29,8.29,.26,20,coping)
  // Upper apse lights, over wider blind arches on the curved lower wall.
  for (let i=-2;i<=2;i++) {
    m.push(17,0,-10.43,Math.PI/2+i*tau/12)
    light(m,0,15.62,8.11,.5,17.91,.6,glass,2)
    light(m,0,8.21,13.34,1.56,11.17,1.73,i%2 ? 0xa88a68 : shade)
    arch(m,0,11.17,13.37,1.56,1.73,[[.09,.15,cream],[.33,-.11,stone]],6)
    for (const side of [-1,1]) m.box(side*1.71,9.72,13.24,.28,3.04,.54,0xceba9a)
    m.pop()
  }
  block(m,-8,17,-26,6.35,15.06,stone)
  block(m,-16,23,-31.8,-21,13.23,0xbea789)
  block(m,-6.7,17.3,-18.73,-1.83,20.75,0xc0a786)
  block(m,-5.86,8.13,-25.2,7.87,20.93,0xc7aa88)
  for (const [x,z,w,d] of [[-5.86,-8.75,.35,33.8],[8.13,3,.35,10],[8.13,-22,.35,7.5],
    [1.12,-25.2,14.16,.35],[1.12,7.87,14.16,.35],[12.81,-1.83,9.56,.35],[12.81,-18.73,9.56,.35]])
    m.box(x,21.11,z,w,.58,d,cream)
  for (const side of [-1,1]) {
    light(m,1.15+side,17.34,7.9,.53,18.7,.58,glass,2,bronze)
    m.box(1.15+side*6.21,19.16,7.96,.58,3.76,.47,0xbca17c)
  }
  // Calvary side and shoulder immediately above the Franks' Chapel.
  block(m,8.37,19.4,-.9,12.11,16.68,stone)
  block(m,19.4,30.1,-2.3,11.22,12.41,0xb29a7c)
  m.box(14,16.84,5.65,11.41,.35,13.47,cream)
  light(m,10.36,11.4,12.13,.92,13.82,1.1,glass,4)
  arch(m,10.36,13.82,12.16,.92,1.1,[[.12,.16,shade],[.41,.3,cream],[.46,.02,shade]])
  for (const x of [14.9,17.6]) light(m,x,9.8,12.13,.62,11.7,.86,deep,3,bronze)
  // Northern rooms and the terraces west of the Rotunda.
  block(m,-28,-7,-33.3,-23.3,14.41,0xc6b196)
  m.push(1.13,0,-25.23,Math.PI)
  for (const x of [-3.8,-1.9,1.9,3.8]) light(m,x,16.34,.02,.53,18.34,.63,glass,2)
  m.pop()
  m.push(3,0,-31.82,Math.PI)
  m.box(0,13.31,-1.23,40.29,.22,2.78,0xcbb89b)
  for (let i=0;i<8;i++) light(m,-16.1+i*4.64,9.72,.02,.61,11.04,.74,glass)
  m.pop()
  block(m,-34,-22,1.5,11.55,14.1,0xc8b293)
  block(m,-23,-15,5.6,11.56,13.73,stone)
  m.box(-28,14.2,6.5,12.53,.26,10.62,cream)
  m.box(-17.57,14.08,-29.73,20.94,1.1,7.4,cream)
  for (let i=0;i<7;i++) {
    const x = -32.49+i*2.48
    m.box(x,12.01,11.59,.83,1.06,.1,glass)
    m.box(x,11.42,11.68,1.03,.13,.28,cream)
  }
}

function paving(m:MeshBuilder) {
  const colors = [0xc6b499,0xc8b9a4,0xbbae99,0xc2b39e,0xcab8a3,0xc0ad96]
  m.material = 0
  block(m,-4.69,12.99,12.07,37.49,.045,0xa9977e)
  const stride = 17.68/13
  for (let row=0;row<26;row++) {
    const start = -4.69-(row%2)*stride/2
    const z = 12.07+row*.977
    for (let i=0;i<13+row%2;i++) {
      const a = Math.max(-4.69,start+i*stride)+.012, b = Math.min(12.99,start+(i+1)*stride)-.012
      const c = colors[(row*7+i*3+i*row+Math.floor(i/3))%colors.length]
      m.quad([a,.065,z+.962],[b,.065,z+.962],[b,.065,z],[a,.065,z],c)
    }
  }
  m.material = ashlar
  for (let i=0;i<4;i++) block(m,-4.75,13,37.49+.38*i,37.87+.38*i,.16*(i+1),cream)
  block(m,-13,13,39.01,41.2,.64,0xbbaa92)
  m.box(8.7,.4,38.02,1.47,.087,2.31,0xae9576,0,-.26)
}

function westWall(m:MeshBuilder) {
  m.push(-4.66,0,25,Math.PI/2)
  // Graduated chapel roofs, looking over the west edge of the court.
  block(m,-12.9,12.76,-13.93,0,5.28,0xbba388)
  block(m,-12.9,12.76,-13.93,-1.51,8.33,0xbda486,5.28)
  block(m,-12.9,8.86,-13.93,-4.46,13.71,0xbca988,8.33)
  m.box(-2.02,13.8,-9.19,22.04,.22,9.71,cream)
  m.box(0,5.26,-.77,25.94,.24,1.86,cream)
  m.box(0,8.33,-2.95,25.93,.18,3.11,cream)
  for (const x of [-9.05,2.4,9.61]) {
    m.cylinder(x,3.47,-1.31,1.52,1.56,7.53,12,0xc1ab8d)
    m.cylinder(x,7.25,-1.31,1.58,1.62,.13,12,cream)
    light(m,x,2.97,.26,.37,4.06,.51,deep,2,0x83745f)
  }
  light(m,-3.73,3.12,.02,.39,4.07,.59,deep,2)
  light(m,6.16,.07,.03,.71,2.24,.85,deep)
  arch(m,6.16,2.24,.06,.71,.85,[[.12,.13,shade],[.31,.16,cream],[.33,.02,stone]],6)
  for (const x of [-4.66,5.88]) {
    light(m,x,5.34,-1.48,1.55,5.77,1.98,shade)
    arch(m,x,5.77,-1.44,1.55,1.98,[[.14,.24,stone],[.34,.28,cream],[.37,.02,shade]],7)
  }
  light(m,-8.43,8.61,-4.43,.72,10.32,.94,glass,3)
  m.pop()
}

function eastWall(m:MeshBuilder) {
  m.push(12.95,0,25,-Math.PI/2)
  block(m,-13.97,3.2,-10.74,0,11.1,0xc3a789)
  block(m,3.2,9.4,-8.45,0,15.1,0xbba484)
  block(m,9.4,14.17,-8.45,-1.1,14.95,0xbda78e)
  block(m,9.4,14.17,-1.11,.22,15.1,cream,10.14)
  m.box(-5.45,11.23,-5.37,17.66,.31,11.04,cream)
  hip(m,8.7,15.21,-4.14,11.61,9.53,1.47)
  for (const x of [-6.1,-4.87,-3.64]) light(m,x,5.76,.04,.38,x===-4.87?7.81:7.43,.5,glass,2)
  m.box(-4.87,5.68,.04,3.71,.15,.29,coping)
  for (const x of [-7.72,-3.32,6.21]) {
    light(m,x,.08,.04,.88,2.45,.96,deep,4,0x6d5545)
    arch(m,x,2.45,.05,.88,.96,[[.12,.15,shade],[.36,.23,cream],[.4,.02,stone]],6)
    m.box(x,.2,.29,2.05,.29,.62,0xcab79c)
    for (const dx of [-1,1]) m.box(x+dx*1.07,1.25,.11,.37,2.4,.25,stone)
  }
  // Pale shutters, projecting room and a short iron balcony.
  for (const x of [6.16,11.77]) {
    const z = x<9 ? .04 : -1.06
    light(m,x,5.43,z,.96,7.88,1.04,0xb0a68a,3,0xd4c5ab)
    arch(m,x,7.88,z,.96,1.04,[[.15,.09,cream],[.19,0,shade]],6)
    m.box(x,12.57,.27,1.97,2.39,.12,glass)
    for (const side of [-1,1]) m.box(x+side*(x<9?.54:1.34),12.57,.39,.92,2.49,.16,0xcbc2aa)
    m.box(x,11.31,.34,2.42,.17,.43,cream)
  }
  m.box(11.8,5.37,-.24,4.58,.29,1.93,coping)
  m.box(11.8,6.59,.65,4.58,.07,.09,0xb6a894)
  for (let i=0;i<10;i++) m.box(9.65+i*.48,6.03,.65,.038,1.1,.038,0xb7aa94)
  m.pop()
}

function southWall(m:MeshBuilder) {
  // Broken bases at the head of the steps and a passage west to the lane.
  m.push(4.46,0,41.12,Math.PI)
  block(m,-8.63,8.56,-2.52,0,6.73,0xbdab91)
  block(m,-8.63,-2.83,-2.52,0,10.54,0xccb698,6.73)
  m.box(2.9,6.71,-1.22,11.71,.27,2.87,coping)
  m.box(-5.69,10.61,-1.2,6.1,.22,2.89,cream)
  for (const x of [-7,-3.3,.4,4.1,7.8]) {
    m.box(x,.47,2.67,.87,.35,.75,stone)
    m.cylinder(x,.71,2.67,.34,.43,.23,8,0xb59d7d)
    m.cylinder(x,.92,2.67,.25,.33,x===4.1?.34:.19,8,cream)
  }
  for (const x of [-7.48,-4.41]) light(m,x,6.2,.04,.61,8.08,.71,glass,4)
  for (const x of [1.59,6.29]) light(m,x,3.59,.04,.49,4.8,.54,deep,4)
  light(m,-1.89,.64,.04,.7,2.99,.98,deep)
  m.box(-1.89,2.86,.18,1.71,.58,.34,cream)
  m.pop()

  // A palm and a narrow evergreen break the skyline beyond the steps.
  m.material = 0
  m.box(.2,6.98,42.57,6.04,.58,1.59,shade)
  m.cylinder(-1.7,8.41,42.54,.27,.32,3.71,7,0x8e7355)
  m.sphere(-1.7,12.81,42.54,1.73,5.08,1.57,0x465a40,8)
  m.sphere(-1.87,15.9,42.54,1.28,3.35,1.26,0x496244,6)
  m.cylinder(2.1,8.69,42.64,.28,.25,4.21,7,0x876549)
  for (let i=0;i<11;i++) {
    m.push(2.1,10.8,42.64,i*tau/11)
    const high = .84+(i%3)*.41
    const leaf = i%2 ? 0x68794b : 0x586942
    const left:V3 = [-.53,high-.18,1.47], right:V3 = [.53,high-.18,1.47]
    const tip:V3 = [0,high-.89,2.85]
    m.tri([0,0,0],left,right,leaf).tri(tip,right,left,leaf)
    m.tri([0,0,0],right,left,leaf).tri(tip,left,right,leaf)
    m.pop()
  }

  // A shop bay faces the lane beyond the last chapel.
  m.push(-11.4,.64,37.92)
  m.box(0,1.42,0,3.08,2.86,.13,0x493832)
  m.box(0,2.89,.41,3.75,.09,1.15,0x8d473e,0,.21)
  m.box(0,.47,.3,2.68,.94,.57,0x865d3e)
  for (const h of [.98,1.6]) {
    m.box(0,h,.29,2.93,.09,.66,0xab7a4e)
    for (let i=0;i<8;i++) m.box(i*.32-1.12,h+.19,.23,.22,.29+(i%3)*.04,.18,
      i%4 ? 0xddba7c : 0xb36346)
  }
  m.pop()
}

function build(m:MeshBuilder) {
  const old = m.material
  m.push(0,0,0,-.04)
  m.material = ashlar
  church(m)
  anastasis(m)
  catholicon(m)
  belfry(m)
  portals(m)
  franksChapel(m)
  paving(m)
  westWall(m)
  eastWall(m)
  southWall(m)
  m.pop()
  m.material = old
}

const district:District = {
  id:'sepulchre',
  name:'Christian Quarter',
  issue:'ATLAS-0002',
  summary:'Pilgrims cross a limestone court to the Church of the Holy Sepulchre. A red roof caps the bell tower, and two grey domes rise over the terraces behind it.',
  activities:[
    'Crossing the church courtyard on foot',
    'Pointing out the ladder above the sealed doorway',
    'Arranging candles in a shop by the steps',
    'Pausing to listen to the bells',
    'Meeting a guide in the Christian Quarter'
  ],
  landmarks:[{
    id:'holy-sepulchre',
    name:'Church of the Holy Sepulchre',
    lon:35.22974, lat:31.77837, clear:42, range:106, yaw:.19,
    note:'The larger dome covers the Rotunda. The smaller one rises over the Greek Orthodox choir. Roof heights and the rooms lining the forecourt are approximate.',
    build
  }]
}

export default district
