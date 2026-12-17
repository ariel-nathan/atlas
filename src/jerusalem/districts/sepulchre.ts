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
  m.push(7.21,0,0)
  m.box(.2,6.98,42.57,6.04,.58,1.59,shade)
  m.cylinder(-1.7,8.41,42.54,.27,.32,3.71,7,0x8e7355)
  m.sphere(-1.7,12.81,42.54,1.73,5.08,1.57,0x465a40,8)
  m.sphere(-1.87,15.9,42.54,1.28,3.35,1.26,0x496244,6)
  m.push(-.56,1.44,0)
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
  m.pop()
  m.pop()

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

const pearl = 0xd9cbb1, chalk = 0xe8dbc0, buff = 0xc4b395, ochre = 0x9e845f
const quarterTurn = Math.PI/2

/** A shallow moulding in the plane of a facade. r1 and r2 are the
 * outer and inner edge at their respective depths. */
function rim(m:MeshBuilder, x:number, y:number, r1:number, r2:number,
  outer:number, inner:number, color:number, n = 20) {
  for (let i=0;i<n;i++) {
    const at = (j:number,r:number,z:number):V3 =>
      [x+r*Math.cos(j*tau/n),y+r*Math.sin(j*tau/n),z]
    m.quad(at(i,r1,outer),at(i+1,r1,outer),at(i+1,r2,inner),at(i,r2,inner),color)
  }
}

function boss(m:MeshBuilder, x:number, y:number, z:number, r:number, color:number) {
  m.cylinder(x,y,z,r,r*1.07,.072,16,color,0,quarterTurn)
}

/** Outline one loop per petal, facing +Z. The steel and relief designs
 * share the construction, with the latter filling the centre of each loop. */
function petals(m:MeshBuilder,x:number,y:number,z:number,r:number,n:number,color:number,fill?:number) {
  for (let i=0;i<n;i++) {
    m.push(x,y,z,0,0,i*tau/n)
    const w = .63*r*Math.sin(Math.PI/n)
    function edge(j:number,inset:number):V3 {
      const a=tau*j/10
      return [(w-inset)*Math.sin(a),r*.54+(.46*r-inset)*Math.cos(a),0]
    }
    const stroke = Math.min(.024,w*.31)
    for (let j=0;j<10;j++) {
      const a=edge(j,0), b=edge(j+1,0), c=edge(j+1,stroke), d=edge(j,stroke)
      m.quad(b,a,d,c,color)
      if (fill!==undefined) m.tri(c,d,[0,r*.54,.03],fill)
    }
    m.pop()
  }
  boss(m,x,y,z+.012,r*.125,color)
}

/** Stone arch and wrought flower on the western street entrance. */
function omarGate(m:MeshBuilder) {
  m.push(-14.27,1.76,.19,-quarterTurn)
  const half = 1.88, rose = 0xb98668, iron = 0xc7c2b1
  // The arch has a real return down to the two door leaves.
  block(m,-half,half,-.24,.08,6.16,buff,2.93)
  for (let j=0;j<16;j++) {
    const y=j*.385
    for (const side of [-1,1]) {
      let left = y<2.94 ? .755 : 1.48
      const span = half-left
      m.box(side*(half-span/2),y+.1925,.085,span,.385,.23,j%4===1 ? rose : j%4===2 ? 0xcdad8d : cream)
    }
  }
  m.material=0
  for (const side of [-1,1]) {
    m.box(side*1.55,2.79,.207,.09,5.28,.12,pearl)
    m.box(side*1.11,1.58,.212,.083,2.43,.1,ochre)
    boss(m,side*1.46,.41,.26,.205,stone)
    rim(m,side*1.46,.41,.22,.14,.286,.35,cream,14)
    boss(m,side*1.46,.41,.35,.062,ochre)
    m.box(side*.80,1.48,-.24,.132,2.98,.67,buff)
  }
  m.box(0,.031,.027,1.85,.064,.731,cream)
  m.box(0,1.51,-.49,1.57,3.06,.12,0x423e37)
  m.box(0,2.98,-.19,1.75,.15,.57,shade)
  m.box(0,3.31,.153,1.69,.58,.17,0xdaccb4)
  for (const x of [-.675,0,.675]) m.box(x,1.54,-.12,.042,2.94,.047,iron)
  for (const h of [.11,1.58,2.95]) m.box(0,h,-.13,1.4,.048,.055,iron)
  petals(m,0,2.28,-.078,.596,10,0xeee7d6)
  for (const side of [-1,1]) {
    for (let i=0;i<4;i++) {
      const x = side*(.143+.16*i)
      const a:V3 = [side*.057,.12,-.16], b:V3 = [x*.56,1.17-i*.2,-.165]
      m.beam(a,b,.023,iron).beam(b,[x,1.73-i*.11,-.165],.024,iron)
    }
    for (let j=0;j<11;j++)
      m.box(side*.593,.22+j*.234,-.13,.11,.11,.047,iron,0,0,Math.PI*.25)
  }
  // Stepped bands and flutes form a deep border around the fan.
  light(m,0,3.56,.105,.823,3.61,1.03,0xb59975)
  arch(m,0,3.61,.108,.823,1.03,[[.05,.11,cream],[.13,.19,stone],
    [.31,.22,0xe1c8aa,true],[.41,.31,shade],[.52,.4,cream],[.62,.06,stone]],10)
  for (let j=-3;j<=3;j++) {
    m.push(0,3.64,.159,0,0,j*Math.PI/7)
    m.box(0,.465,0,.04,.61,.064,cream)
    m.cylinder(0,.697,0,.131,.158,.084,10,cream,0,quarterTurn)
    m.pop()
  }
  boss(m,0,3.64,.219,.234,cream)
  boss(m,0,3.64,.276,.118,shade)
  for (const side of [-1,1]) petals(m,side*1.129,5.024,.194,.259,7,pearl,stone)
  m.box(0,5.61,.16,3.25,.116,.17,chalk)
  boss(m,0,5.57,.256,.245,cream)
  rim(m,0,5.57,.208,.115,.296,.355,ochre,16)
  m.box(0,6.119,.188,3.98,.17,.4,pearl)
  m.tri([-1.89,6.19,.115],[1.89,6.19,.115],[0,7.2,.115],cream)
  m.tri([1.89,6.19,-.366],[-1.89,6.19,-.366],[0,7.2,-.366],buff)
  for (const side of [-1,1]) {
    m.beam([0,7.204,-.115],[side*1.99,6.119,-.115],.66,pearl,.138)
    m.beam([0,7.217,.175],[side*1.99,6.132,.175],.079,chalk)
  }
  boss(m,0,6.535,.163,.264,pearl)
  m.material=ashlar
  m.pop()
}

function omarMinaret(m:MeshBuilder) {
  // The mapped point is independent of the centroid of the prayer hall.
  m.push(7.36,0,-7.03)
  const half = 1.425
  block(m,-1.68,1.68,-1.68,1.68,5.58,0xc0a886)
  block(m,-half,half,-half,half,16.41,0xd3c2a6,5.45)
  for (const h of [5.59,9.02,12.03,14.49,16.33])
    m.box(0,h,0,2.963,.095,2.963,h===9.02?0xaf9675:buff)
  m.material=0
  for (let side=0;side<4;side++) {
    m.push(0,0,0,side*quarterTurn)
    boss(m,0,7.28,half+.024,.128,0xc1a781)
    light(m,0,9.167,half+.032,.383,10.542,.405,0xb19877)
    arch(m,0,10.542,half+.04,.399,.421,
      [[.06,.06,ochre],[.11,.085,pearl],[.24,.07,stone],[.29,.008,ochre]],7)
    m.box(0,9.676,half+.041,.155,.69,.073,deep)
    for (const sign of [-1,1]) {
      m.box(.971*sign,10.525,half+.034,.938,.073,.126,buff)
      m.box(.435*sign,9.82,half+.054,.083,1.447,.132,pearl)
      const x=.308*sign
      light(m,x,12.217,half+.027,.236,13.298,.275,0xaa906d)
      arch(m,x,13.298,half+.036,.236,.275,[[.092,.047,pearl],[.142,.01,buff]],6)
      m.box(x,12.641,half+.037,.117,.647,.065,0x453829)
    }
    m.box(0,14.893,half+.019,.106,.12,.064,shade)
    boss(m,0,15.405,half+.019,.243,pearl)
    rim(m,0,15.405,.269,.194,half+.043,half+.085,0xb59d80,14)
    m.pop()
  }

  // An octagonal gallery with brackets under the flats, set back from
  // the corners of the square shaft.
  const turn = Math.PI/8, canopy=0x68473a
  m.cylinder(0,16.32,0,2.081,1.57,.55,8,0xb09a7c,turn)
  m.cylinder(0,16.588,0,2.121,2.081,.16,8,pearl,turn)
  m.cylinder(0,17.537,0,1.061,1.108,1.87,12,0xbda181)
  m.cylinder(0,18.315,0,2.198,2.205,.14,8,canopy,turn)
  m.cylinder(0,18.476,0,1.041,2.198,.206,8,0x976451,turn)
  m.cylinder(0,18.901,0,.963,1.023,.929,8,pearl,turn)
  for(let i=0;i<8;i++) {
    m.push(0,0,0,i*tau/8)
    for (const dx of [-.417,.417]) {
      m.beam([dx,15.987,1.44],[dx,16.531,1.9],.212,buff)
      m.box(dx,16.39,1.771,.241,.182,.29,pearl)
    }
    m.box(-.786,17.439,1.897,.065,1.74,.072,0x684333)
    m.box(0,17.508,1.897,1.639,.059,.081,0x918272)
    for (let j=-4;j<=4;j++) m.box(j*.158,17.084,1.897,.027,.856,.028,0xb19c7e)
    if(i%2===0) light(m,0,16.677,1.118,.236,17.714,.241,shade)
    arch(m,0,18.882,.959,.203,.209,[[.073,.052,0xb7a07d],[.098,.01,stone]],4)
    boss(m,0,18.901,.967,.102,shade)
    m.pop()
  }
  m.cylinder(0,19.373,0,1.047,.972,.157,12,0xcab495)
  const tip=shell(m,19.421,.951,.788,.131,16,4,[0xbda787,0xcbb598,0xd2bd9e])
  m.cylinder(0,tip+.136,0,.055,.119,.33,8,shade)
  // The stone crescent tapers toward two separate tips.
  const curve = (j:number):V3 => {
    const a=(j-6)*.358
    return [.261*Math.sin(a),tip+.52-.261*Math.cos(a),0]
  }
  for(let i=0;i<12;i++) m.beam(curve(i),curve(i+1),.033+.079*Math.sin(Math.PI*(i+.5)/12),pearl)
  m.material=ashlar
  m.pop()
}

function buildOmar(m:MeshBuilder) {
  const old=m.material
  m.material=ashlar
  // The threshold is higher than the planted court. The street apron
  // narrows to the west face of the gate. Eleven treads descend inside.
  block(m,-15.91,-13.86,-2.43,2.72,1.76,0xc5b092)
  for (const side of [-1,1]) for (let i=0;i<10;i++) {
    const h=1.6-i*.16
    m.box(-15.184,(h-.8)/2,.145+side*(2.745+i*.34),1.45,h+.8,.34,0xcab697)
  }
  for (let i=0;i<11;i++) {
    const x=-13.93+i*.36
    block(m,x,x+.36,-1.32,1.51,1.76-.157*i,0xc9b99e)
  }
  block(m,-14.24,-8.9,-2.53,-.6,7.38,0xbda383)
  block(m,-14.24,-8.9,.978,2.59,7.38,0xb59b79)
  block(m,-14.24,-11.22,-2.16,2.34,7.38,stone,5.05)
  block(m,-10.64,6,-2.23,3.56,.102,0xcabd9e)
  block(m,-8.93,7.42,-2.85,-2.32,3.71,0xbca384)
  block(m,-8.93,7.41,-2.32,-1.82,.72,0xbba383)
  m.box(-.77,3.79,-2.55,16.58,.19,.79,pearl)
  m.box(-11.54,7.389,-1.56,5.47,.157,2.11,cream)
  m.box(-11.54,7.389,1.823,5.47,.157,1.683,cream)
  block(m,5.53,14.58,-8.671,-4.445,4.65,0xc5ae90)
  block(m,7.29,10.912,-5.24,3.1,5.71,0xb9a184)
  m.box(10.153,4.683,-6.54,9.196,.217,4.56,cream)
  m.box(9.08,5.756,-1.06,3.946,.196,8.58,coping)
  // Low, shallow roof behind the courtyard.
  block(m,-14.16,10.936,2.52,9.406,5.059,0xbfa789)
  m.box(-1.61,5.071,5.963,25.616,.241,7.243,cream)
  m.material=0
  for(let i=0;i<7;i++) {
    const x=-7.073+i*2.226
    m.cylinder(x,.746,-2.098,.073,.089,1.317,6,0x715a3d)
    m.sphere(x,1.518,-2.03,.739,.586,.35,i%2 ? 0x6d7341 : 0x6d7b55,6)
    for (const side of [-1,1]) m.sphere(x+side*.278,1.844,-1.813,.076,.083,.071,0xb57b6d,4)
  }
  m.push(-1.59,5.204,5.965)
  const a=12.595,b=3.502,h=1.05,r=a-b
  m.quad([-a,0,b],[a,0,b],[r,h,0],[-r,h,0],0xcfbca0)
  m.quad([a,0,-b],[-a,0,-b],[-r,h,0],[r,h,0],0xb9a68b)
  for (const side of [-1,1]) {
    m.tri([a*side,0,b*side],[a*side,0,-b*side],[r*side,h,0],0xc7b599)
    for (const end of [-1,1]) m.beam([a*side,0,b*end],[r*side,h,0],.083,cream)
  }
  m.pop()
  for (let side=0;side<2;side++) {
    m.push(-1.61,0,side?2.486:9.431,side*Math.PI)
    for (let i=-3;i<=3;i++) {
      const x=3.25*i
      light(m,x,1.68,0,.456,3.18,.512,0x493c33,3,0x897f62)
      arch(m,x,3.18,.032,.456,.512,[[.13,.082,cream],[.193,0,stone]],5)
      m.box(x,1.65,.027,1.25,.135,.212,stone)
    }
    if (side) {
      light(m,1.647,.11,.063,.781,2.61,.922,deep,6)
      arch(m,1.647,2.61,.071,.781,.922,[[.181,.113,pearl],[.258,.045,buff]],7)
    }
    m.pop()
  }
  for(const x of [10.16,12.58]) {
    m.push(x,0,-8.694,Math.PI)
    light(m,0,1.04,0,.438,2.93,.474,glass,3,0xb1a17e)
    arch(m,0,2.93,0,.438,.474,[[.161,.085,cream],[.224,.004,stone]],6)
    m.pop()
  }
  m.material=ashlar
  omarGate(m)
  omarMinaret(m)
  m.material=old
}

/** A line of round arches with an open back and a visible stone soffit.
 * Piers stop at spring level. Corner blocks complete the four-sided tower. */
function gallery(m:MeshBuilder,count:number,left:number,sill:number,spring:number,top:number,
  z:number,depth:number,pier:number) {
  const bay=left*2/count, radius=(bay-pier)/2
  for (let j=0;j<count;j++) {
    const x = -left+bay*(j+.5)
    const cut = (i:number):V3 => [x-radius*Math.cos(Math.PI*i/8),spring+radius*Math.sin(Math.PI*i/8),z]
    for (let i=0;i<8;i++) {
      const a=cut(i), b=cut(i+1)
      const c:V3=[a[0],a[1],z-depth], d:V3=[b[0],b[1],z-depth]
      m.quad(a,b,[b[0],top,z],[a[0],top,z],pearl)
      m.quad(a,c,d,b,ochre)
      m.quad(d,c,[c[0],top,z-depth],[d[0],top,z-depth],buff)
    }
    if(j) {
      const u = x-bay/2
      m.box(u,(top+spring)/2,z-depth/2,pier,top-spring,depth,pearl)
      m.box(u,spring-.059,z-depth/2,pier+.135,.142,depth+.15,chalk)
      m.box(u,sill+.091,z-depth/2,pier+.133,.212,depth+.065,buff)
      m.cylinder(u,(spring+sill)/2,z-depth/2,pier*.43,pier*.495,spring-sill,8,pearl)
    }
  }
}

// Repeated corbel tables beneath the ledges and roof.
function corbels(m:MeshBuilder,y:number,z:number,count:number,span:number) {
  const w=span/count
  for(let i=0;i<count;i++) {
    const x=(i-(count-1)/2)*w
    const r=w*.421
    light(m,x,y-.112,z+.018,r,y,r,0xa5977e)
    arch(m,x,y,z+.022,r,r,[[w*.081,.106,pearl]],4)
    m.box(x+w/2,y-.082,z+.072,w*.218,.218,.196,buff)
  }
}

function redeemerTower(m:MeshBuilder) {
  m.push(-16.89,0,7.89)
  const half=3.856
  block(m,-half,half,-half,half,19.22,0xd2c2a7)
  block(m,-3.68,3.68,-3.68,3.68,28.641,0xd7c7af,19.216)
  for(const h of [12.72,19.19,28.469,34.782,38.226]) {
    m.box(0,h-.108,0,8.03,.174,8.03,buff)
    m.box(0,h+.063,0,8.19,.174,8.19,chalk)
  }
  // Through openings in the paired belfry and four-light upper arcade.
  for (const [n,sill,spring,top,face,span,pier] of [
    [2,29.366,31.81,34.73,3.667,2.446,.379],[4,35.168,36.64,38.18,3.852,2.714,.275]
  ]) {
    const edge=span-pier/2, corner=3.85-edge
    m.box(0,sill-.361,0,7.619,.773,7.619,pearl)
    for (const side of [-1,1]) for (const end of [-1,1])
      m.box(side*(edge+corner/2),(top+sill)/2,end*(edge+corner/2),corner,top-sill,corner,pearl)
    for (let i=0;i<4;i++) {
      m.push(0,0,0,i*quarterTurn)
      gallery(m,n,span,sill,spring,top,face,.855,pier)
      if(n===2) {
        m.box(0,sill+.086,3.694,4.805,.157,.767,chalk)
        m.box(0,sill+.565,3.538,4.53,.05,.059,bronze)
        m.box(0,sill+.873,3.538,4.53,.05,.059,bronze)
        corbels(m,33.81,face,5,4.55)
      } else corbels(m,37.609,face,9,7.58)
      m.pop()
    }
  }
  m.material=0
  for (let i=0;i<4;i++) {
    m.push(0,0,0,i*quarterTurn)
    // A deep blind bay containing a single slit and small round light.
    for(const side of [-1,1]) {
      m.material=ashlar
      m.box(side*3.048,23.838,3.688,1.654,9.051,.354,pearl)
      m.material=0
      const x=side*1.292
      light(m,x,13.398,3.887,.806,16.515,.81,0xb9ab90)
      arch(m,x,16.515,3.891,.806,.81,[[.156,.109,pearl],[.223,.031,buff]],6)
      m.box(x,15.101,3.925,.327,1.684,.071,0x9b896e)
    }
    corbels(m,27.391,3.68,5,4.444)
    light(m,0,22.514,3.698,.659,25.622,.696,0x8d7b64)
    arch(m,0,25.622,3.715,.659,.696,[[.142,.131,chalk],[.252,.072,buff]],6)
    for(const side of [-1,1])
      m.box(side*.317,23.669,3.762,.175,2.151,.075,0x4c4036)
    boss(m,0,25.607,3.764,.284,0x514638)
    rim(m,0,25.607,.368,.273,3.813,3.84,buff,12)
    m.pop()
  }
  // Three bells hang behind the recessed paired lights.
  m.push(0,6.986,1.581)
  m.box(0,25.894,-1,6.51,.228,.301,bronze)
  bell(m,-1.361,1.066)
  bell(m,1.361,.902)
  m.pop()
  m.push(0,6.986,-.29)
  m.box(0,25.891,-1,6.51,.228,.301,bronze)
  bell(m,0,.768)
  m.pop()

  // Light stone pyramid, each horizontal course laid separately.
  m.box(0,38.394,0,8.577,.236,8.577,0xb0a48c)
  for(let side=0;side<4;side++) {
    m.push(0,0,0,side*quarterTurn)
    for(let j=0;j<11;j++) {
      const a=4.289-.38*j, b=a-.38, h=38.512+j*.63
      m.quad([-a,h,a],[a,h,a],[b,h+.63,b],[-b,h+.63,b],j%3===1?0xd3c2a5:pearl)
    }
    m.pop()
  }
  m.cylinder(0,45.551,0,.169,.255,.316,8,pearl)
  m.box(0,46.158,0,.134,1.077,.133,0x403e37)
  m.box(0,46.313,0,.866,.124,.126,0x403e37)
  for (const side of [-1,1]) m.box(.392*side,46.313,0,.096,.258,.126,0x403e37)
  m.box(0,46.683,0,.221,.1,.147,0x403e37)
  m.pop()
}

function pitched(m:MeshBuilder,x:number,z:number,yaw:number,w:number,d:number,h:number,rise:number) {
  const a=w/2,b=d/2
  m.push(x,h,z,yaw)
  m.tri([-a,0,b],[a,0,b],[0,rise,b],pearl)
  m.tri([a,0,-b],[-a,0,-b],[0,rise,-b],pearl)
  m.material=0
  for (const side of [-1,1]) {
    m.quad([a*side,0,b*side],[a*side,0,-b*side],[0,rise,-b*side],[0,rise,b*side],0x655f58)
    m.beam([0,rise,b],[a*side,0,b],.196,pearl,.202)
    m.beam([0,rise,-b],[a*side,0,-b],.196,pearl,.202)
    m.box(a*side,-.015,0,.226,.154,d+.26,0x60574d)
  }
  m.pop()
  m.material=ashlar
}

function redeemerCupola(m:MeshBuilder) {
  m.push(8.98,0,0)
  m.cylinder(0,19.549,0,5.568,5.568,5.659,8,pearl,Math.PI/8)
  m.cylinder(0,22.269,0,5.737,5.639,.26,8,buff,Math.PI/8)
  m.material=0
  for (let i=0;i<8;i++) {
    m.push(0,0,0,i*tau/8)
    light(m,0,18.815,5.161,.443,20.503,.47,0x4b4f4d,2,0x786e5d)
    arch(m,0,20.503,5.165,.443,.47,[[.089,.094,chalk],[.215,.052,0xcab79b]],6)
    m.box(0,18.832,5.174,1.176,.105,.263,cream)
    m.pop()
  }
  m.cylinder(0,22.468,0,5.673,5.821,.197,8,0x484340,Math.PI/8)
  m.cylinder(0,22.577,0,5.277,5.343,.138,32,0x4b4641)
  const tip=shell(m,22.602,5.265,4.78,.33,32,7,[0x3e4243,0x4a4f54,0x515558,0x464b4f])
  m.cylinder(0,tip+.08,0,.175,.373,.241,12,0x584939)
  m.box(0,tip+1.014,0,.113,1.846,.107,0xb88942)
  m.box(0,tip+1.318,0,1.295,.113,.107,gold)
  for(let i=0;i<16;i++) {
    const pt=(j:number):V3=>[.394*Math.cos(j*tau/16),tip+1.318+.394*Math.sin(j*tau/16),0]
    m.beam(pt(i),pt(i+1),.065,gold)
  }
  m.material=ashlar
  m.pop()
}

function redeemerApse(m:MeshBuilder,side:number) {
  const x=side?12.777:15.842,r=side?3.595:4.605,h=side?7.889:11.161
  m.push(x,0,side*7.654)
  m.cylinder(0,(h-.8)/2,0,r,r,h+.8,20,pearl)
  m.cylinder(0,h,0,r+.162,r+.049,.255,20,buff)
  m.material=0
  m.cylinder(0,h+.573,0,.163,r+.262,.942,20,0x615e59)
  for(let j=-4;j<=4;j++) {
    m.push(0,0,0,quarterTurn+j*tau/20)
    if (!(j%2)) {
      m.box(0,(h-.796)/2,r,.576,h-.77,.419,0xd4c5a8)
      m.box(0,h-.664,r,.674,.262,.539,chalk)
    } else {
      light(m,0,h-4.602,r+.021,.464,h-2.552,.506,glass,2,bronze)
      arch(m,0,h-2.552,r+.058,.464,.506,[[.126,.104,chalk],[.226,.03,stone]],5)
    }
    m.box(0,h-.221,r+.101,.221,.339,.244,pearl)
    m.pop()
  }
  m.material=ashlar
  m.pop()
}

function redeemerWest(m:MeshBuilder) {
  m.push(-20.286,0,0,-quarterTurn)
  const wood=0x614332
  // Three-quarter-metre returns frame the pair of timber doors.
  block(m,-4.791,-1.56,-1.146,0,16.368,pearl)
  block(m,1.56,4.791,-1.146,0,16.368,pearl)
  block(m,-1.56,1.56,-1.146,0,16.368,pearl,4.021)
  for(const sign of [-1,1]) {
    m.box(sign*3.583,5.11,.486,1.274,10.67,1.032,0xd5c7ae)
    m.box(sign*3.583,10.429,.48,1.398,.282,1.2,pearl)
    m.box(sign*3.583,.416,.549,1.47,.885,1.187,buff)
    m.box(sign*4.415,13.336,.115,.743,5.889,.263,0xd8c7ad)
  }
  m.box(0,.127,.604,5.951,.254,2.875,0xc1af93)
  m.box(0,.277,.285,5.541,.143,2.396,pearl)
  m.box(0,4.272,.025,5.12,.483,.552,pearl)
  m.box(0,10.273,.04,8.799,.468,2.12,pearl)
  for(let j=-5;j<=5;j++) m.box(j*.514,9.867,.55,.324,.438,.853,buff)
  m.material=0
  for(const sign of [-1,1]) {
    const x=sign*.817
    m.box(x,2.165,-.443,1.496,3.727,.255,wood)
    for(let j=-3;j<=3;j++) m.box(x+j*.195,2.176,-.307,.013,3.587,.033,0x463126)
    for(const h of [.42,1.097,2.435,3.45]) {
      m.box(x,h,-.262,1.433,h===2.435?.203:.093,.099,0x443a32)
      for (const u of [-1,1]) {
        const a=x+u*.472
        m.box(a,h,-.209,.122,.127,.049,0x806348,0,0,.785)
        if(h!==.42) rim(m,a,h+.093,.143,.107,-.245,-.186,bronze,9)
      }
    }
    boss(m,x-sign*.504,1.772,-.226,.103,0xa98248)
    for (let j=0;j<3;j++) colonnette(m,sign*(1.723+.372*j),.335,-.166+.278*j,3.727,j===1?buff:pearl)
  }
  colonnette(m,0,.35,-.105,3.709,pearl)
  // Carved tympanum with a small animal relief in a roundel.
  light(m,0,4.385,.076,1.677,4.465,1.677,0xb8a88d)
  for(let row=0;row<5;row++) for(let j=-6;j<=6;j++) {
    const x=.231*j,y=.279*row+.152
    if (x*x+y*y>2.373 || x*x+(y-.781)**2<.452) continue
    m.box(x,y+4.491,.113,.117,.117,.059,pearl,0,0,.785)
  }
  arch(m,0,4.484,.128,1.688,1.688,[[.122,.185,shade],[.229,.276,chalk],
    [.293,.125,buff],[.466,.346,pearl],[.578,.19,ochre],[.713,.429,chalk],[.879,.228,buff],
    [1.01,.548,pearl],[1.113,.46,cream],[1.202,.016,buff]],10)
  boss(m,0,5.289,.174,.656,pearl)
  rim(m,0,5.289,.624,.541,.221,.268,stone,24)
  m.sphere(0,5.307,.253,.302,.165,.094,buff)
  m.sphere(-.267,5.445,.273,.116,.103,.081,cream)
  for(const side of [-1,1]) m.box(.132*side,5.123,.261,.049,.217,.076,buff)
  m.box(.073,5.321,.345,.038,.847,.052,chalk,0,0,-.3)
  m.tri([.168,5.515,.349],[.411,5.577,.349],[.201,5.712,.349],chalk)
  // The wheel is set deep inside the broad circular reveal.
  boss(m,0,13.295,.015,1.535,0x776650)
  rim(m,0,13.295,1.833,1.554,.091,.39,cream,32)
  rim(m,0,13.295,1.554,1.297,.39,.078,0x9b846b,32)
  boss(m,0,13.295,.118,1.148,pearl)
  for(let i=0;i<8;i++) {
    m.push(0,13.295,.164,0,0,i*tau/8)
    boss(m,0,.737,0,.235,glass)
    rim(m,0,.737,.281,.208,.064,.027,stone,12)
    m.pop()
  }
  boss(m,0,13.295,.173,.351,glass)
  rim(m,0,13.295,.434,.341,.213,.28,chalk,16)
  m.pop()
  m.material=ashlar
}

function redeemerNorth(m:MeshBuilder) {
  m.push(-6.828,0,-11.156,Math.PI)
  // An open porch with a deep soffit, between the two lengths of railing.
  for(const side of [-1,1]) {
    block(m,side*4.288-1.044,side*4.288+1.044,-.339,2.584,11.928,0xccbc9e)
    m.box(side*3.369,2.556,1.41,.447,5.863,2.839,buff)
    m.box(side*3.328,5.494,1.414,.596,.225,2.875,pearl)
  }
  const radius=3.268
  const pt=(i:number,z:number):V3=>[radius*Math.cos(i*Math.PI/16),5.654+radius*Math.sin(i*Math.PI/16),z]
  for(let i=0;i<16;i++) {
    const a=pt(i,2.582), b=pt(i+1,2.582), u=pt(i,-.2),v=pt(i+1,-.2)
    m.quad(b,a,[a[0],11.928,2.582],[b[0],11.928,2.582],0xbfab8b)
    m.quad(b,v,u,a,0x9e876c)
  }
  m.box(0,11.986,1.175,10.743,.201,3.004,pearl)
  m.box(0,.162,1.035,6.766,.324,3.561,buff)
  m.material=0
  arch(m,0,5.654,2.579,radius,radius,[[.172,.142,stone],[.345,.224,buff,true],[.491,.08,ochre]],10)
  m.material=ashlar
  light(m,0,.3,.059,2.941,5.061,2.937,0xbfab91)
  arch(m,0,5.061,.082,2.942,2.949,[[.142,.077,stone],[.229,.02,buff]],9)
  m.box(0,4.147,.161,3.902,.318,.231,buff)
  m.material=0
  light(m,0,.316,.114,1.681,4.188,1.714,0x867359)
  arch(m,0,4.188,.155,1.681,1.714,[[.163,.172,pearl],[.326,.061,buff]],9)
  for (const side of [-1,1]) {
    m.box(side*1.782,2.33,.201,.384,4.054,.421,stone)
    for(const h of [4.18,1.917,.612]) m.box(side*1.782,h,.25,.676,.222,.552,buff)
    petals(m,side*3.929,8.403,2.64,.546,7,buff,cream)
  }
  m.box(0,1.996,.129,3.242,3.52,.154,0x544337)
  for(let j=-13;j<=13;j++) {
    m.box(j*.231,1.924,2.227,.044,3.207,.044,0xbaaf8b)
    m.cylinder(j*.231,3.587,2.227,0,.065,.237,4,0x95805b)
  }
  for (const side of [-1,1]) {
    m.beam([0,4.401,2.238],[side*1.406,3.361,2.238],.074,buff)
    m.box(side*1.352,1.903,2.241,.083,3.188,.061,pearl)
  }
  m.box(0,4.45,2.236,.094,1.106,.091,buff)
  m.box(0,4.685,2.235,.603,.09,.091,buff)
  rim(m,0,4.672,.194,.148,2.269,2.287,cream,12)
  for(const h of [.42,1.117,3.296]) m.box(0,h,2.227,6.319,.081,.081,0xbaa885)
  for(let j=-3;j<=3;j++) {
    const x=j*.903
    m.box(x,11.622,2.619,.438,.578,.392,buff)
    m.box(x,11.792,2.733,.606,.224,.461,pearl)
  }
  // Simple flanking boundary piers and slender iron pickets.
  for (const [a,b] of [[-22.754,-5.298],[5.291,12.978]]) {
    m.box((a+b)/2,.418,2.363,b-a,1.417,.562,0xd6c7ae)
    m.box((a+b)/2,1.127,2.363,b-a,.157,.693,pearl)
    m.box((a+b)/2,2.496,2.363,b-a,.07,.073,buff)
    for(let j=a+.39;j<b;j+=.282) {
      for(const sign of [-1,1]) {
        const left = j-sign*.021, right=j+sign*.021
        m.quad([left,1.209,2.382],[right,1.209,2.382],[right,2.716,2.382],[left,2.716,2.382],0xad996e)
        m.tri([j-sign*.051,2.714,2.382],[j+sign*.051,2.714,2.382],[j,2.877,2.382],0xb19d79)
      }
    }
    for(let j=a+.138;j<=b;j+=4.232) {
      m.box(j,1.496,2.396,.471,3.192,.623,pearl)
      m.cylinder(j,3.191,2.396,.095,.512,.241,4,cream,Math.PI/4)
    }
  }
  m.pop()
  m.material=ashlar
}

function buildRedeemer(m:MeshBuilder) {
  const old=m.material
  m.material=ashlar
  block(m,-19.437,15.742,-4.755,4.755,16.372,pearl)
  block(m,-20.231,12.973,-11.15,-4.723,11.743,0xd5c4a8)
  block(m,-19.223,13.01,4.742,11.15,11.729,0xcdbda4)
  block(m,4.708,13.265,-11.495,11.495,16.373,pearl)
  m.box(0,11.774,-8.01,25.796,.155,6.427,buff)
  m.box(0,11.774,8.01,25.796,.155,6.427,buff)
  pitched(m,-2.276,0,-quarterTurn,9.725,36.19,16.374,2.112)
  pitched(m,8.98,0,0,8.62,23.109,16.376,1.832)
  for(const side of [-1,1]) {
    m.push(0,0,side*11.154,side===1?0:Math.PI)
    m.box(-7.212*side,.719,.021,24.035,.624,.194,0xc1b29a)
    m.box(-7.212*side,1.051,.092,24.105,.109,.219,pearl)
    m.box(-7.212*side,8.748,.021,24.012,.09,.121,buff)
    m.box(8.971*side,16.198,.399,8.921,.221,.413,0xe0d4ba)
    for(const x of [-16.514,-13.776,-.349,2.178]) {
      light(m,x*side,5.696,.026,.752,8.729,.856,0x514940,3,0x6c6659)
      arch(m,x*side,8.729,.037,.752,.856,[[.064,.098,buff],[.172,.153,chalk,true],[.256,.065,buff]],6)
      for (const dx of [-.861,.861]) m.box(x*side+dx,7.221,.07,.111,3.028,.183,pearl)
      m.box(x*side,5.65,.051,2.026,.135,.224,pearl)
    }
    for(const x of [5.059,12.929]) m.box(x*side,8.15,.452,.635,16.424,.572,pearl)
    for(const x of [7.737,10.223]) {
      light(m,x*side,10.678,.368,.708,13.584,.722,glass,3,0x786851)
      arch(m,x*side,13.584,.375,.708,.722,[[.12,.11,chalk],[.244,.02,stone]],6)
    }
    m.pop()
    m.push(13.282,0,side*7.669,quarterTurn)
    light(m,0,10.193,.027,.551,12.963,.601,glass,3,0x806b50)
    arch(m,0,12.963,.031,.551,.601,[[.138,.137,chalk],[.233,.034,buff]],5)
    m.box(0,10.164,.033,1.739,.152,.269,pearl)
    m.pop()
  }
  m.push(-20.272,0,-7.681,-quarterTurn)
  light(m,0,5.483,.064,.683,8.824,.746,glass,3,bronze)
  arch(m,0,8.824,.069,.683,.746,[[.186,.192,chalk],[.301,.069,buff]],6)
  m.box(-3.122,5.796,.059,.726,11.962,.493,pearl)
  m.box(0,11.739,-4.118,7.024,.274,8.72,pearl)
  m.pop()
  for(const side of [-1,0,1]) redeemerApse(m,side)
  redeemerCupola(m)
  redeemerWest(m)
  redeemerNorth(m)
  redeemerTower(m)
  m.material=old
}

const district:District = {
  id:'sepulchre',
  name:'Christian Quarter',
  issue:'ATLAS-0002',
  summary:'A red roof caps the Holy Sepulchre’s bell tower. Across the court stands the square minaret of the Mosque of Omar. A pale stone pyramid tops the Redeemer’s tower farther east.',
  observations:[
    'A short ladder rests below the window above the sealed doorway.',
    'An eight-sided balcony crowns the square minaret.',
    'Four arches line each face below the Redeemer’s pointed roof.'
  ],
  landmarks:[{
    id:'holy-sepulchre',
    name:'Church of the Holy Sepulchre',
    lon:35.22974, lat:31.77837, clear:42, range:106, yaw:.19,
    note:'The larger dome covers the Rotunda. The smaller one rises over the Greek Orthodox choir. Roof heights and the rooms lining the forecourt are approximate.',
    build
  },{
    id:'mosque-of-omar',
    name:'Mosque of Omar',
    lon:35.22965, lat:31.77788, clear:14, range:47, yaw:-1.97,
    note:'The square shaft has single and paired recesses below an octagonal balcony. The terrace level and the minaret height above the lane are approximate.',
    build:buildOmar
  },{
    id:'lutheran-redeemer',
    name:'Lutheran Church of the Redeemer',
    lon:35.23056, lat:31.77789, clear:22, range:79, yaw:-2.22,
    note:'The southwest tower has a pale stone roof. The dome over the crossing is darker. The 1898 plan guides the aisles and apses, with roof heights estimated from photographs.',
    build:buildRedeemer
  }]
}

export default district
