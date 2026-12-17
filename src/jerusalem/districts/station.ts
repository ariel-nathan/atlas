import type { MeshBuilder, V3 } from '../../mesh.ts'
import type { District, Point } from '../types.ts'

// The origin is the upstairs hall, not the pin on the former goods range.
// Local +x faces David Remez Street. +z follows the platform south.
const angle = .0365
const stone = 0xcbbca3, chalk = 0xe3d5bb, cream = 0xd8c8aa, joint = 0x998c79
const blocks = [0xd6c7ac,0xc7b8a1,0xd5c2a4,0xd9cdb6,0xc8b495,0xd6c7b6,0xcdbda5]
const green = 0x285845, leaf = 0x376b52, dark = 0x16382e, metal = 0x40504d
const glass = 0x263636, brass = 0xc29553, iron = 0x413f38, zinc = 0x949c99
const boards = [0xa47853,0xae835e,0xae8062,0xb18a66,0xb18863,0xbe926c,0xa67e5d]

function face(m: MeshBuilder, x: number, y: number, z: number, w: number, h: number, color: number) {
  m.quad([x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],color)
}

// Staggered courses, with a narrow strip of the pointing left visible.
function stonework(m: MeshBuilder, width: number, h: number, seed: number) {
  const random = () => (seed = (Math.imul(1664525,seed) + 1013904223) >>> 0) / 4294967296
  for (let y=.46; y<h;) {
    const next = y+.26+random()*.14
    const top = next<h-.1 ? next : h
    for (let x=-width/2; x<width/2;) {
      const cut = x+.42+random()*.49
      const right = cut<width/2-.24 ? cut : width/2
      face(m,x+.006,y,.011+random()*.009,right-x-.012,top-y-.013,blocks[Math.floor(random()*blocks.length)])
      x = right
    }
    y = top
  }
}

// Recessed green joinery and a fanlight. The arch ring has a deep intrados,
// radial bed joints and a proud keystone. The opening plane faces local +z.
function opening(m: MeshBuilder, door: boolean, main: boolean) {
  const r = main ? .76 : .64, spring = main ? 2.98 : 2.86, base = door ? .36 : 1.19
  const depth = main ? .255 : .19, n = main ? 13 : 9
  const arc = (i: number, radius: number, z: number): V3 =>
    [Math.cos(i*Math.PI/n)*radius,spring+Math.sin(i*Math.PI/n)*radius,z]
  face(m,-r,base,.034,2*r,spring-base,glass)
  for (let i=0; i<n; i++) {
    const key = i===(n-1)/2, outer = r+(key ? .295 : .216), z = depth+(key ? .07 : .01*(i%2))
    m.tri([0,spring,.034],arc(i,r,.034),arc(i+1,r,.034),glass)
    m.quad(arc(i,r-.055,.062),arc(i,r+.01,.062),arc(i+1,r+.01,.062),arc(i+1,r-.055,.062),leaf)
    m.quad(arc(i,r,.026),arc(i,r,z),arc(i+1,r,z),arc(i+1,r,.026),joint)
    m.quad(arc(i,r,z),arc(i,outer,z),arc(i+.983,outer,z),arc(i+.983,r,z),key ? chalk : blocks[i%7])
    m.quad(arc(i,outer,z),arc(i,outer,.01),arc(i+1,outer,.01),arc(i+1,outer,z),stone)
    m.quad(arc(i+.983,r,z),arc(i+.983,outer,z),arc(i+.983,outer,.013),arc(i+.983,r,.013),joint)
  }
  for (let i=1; i<4; i++) m.beam([0,spring,.063],arc(n*i/4,r-.045,.063),.038,leaf)
  m.box(0,spring,.099,2*r,.126,.126,green)
  m.box(0,(spring+base)/2,.102,.084,spring-base,.118,leaf)
  m.box(0,base,.132,2*r+.58,.13,depth+.24,cream)
  for (const s of [-1,1]) {
    const x = s*(r+.107)
    m.box(x,(base+spring)/2,.5*depth,.233,spring-base,depth,cream)
    m.box(x,spring-.036,.14,.36,.15,depth+.09,chalk)
    if (main) for (let i=0; i<7; i++) face(m,x-.12,.51+i*.334,depth+.009,.24,.319,blocks[(i+4)%7])
    m.box(s*(r-.04),(base+spring)/2,.089,.086,spring-base,.125,green)
    if (door) {
      const w = r-.118
      face(m,s*r/2-w/2,base,.071,w,1.09,green)
      face(m,s*r/2-w/2+.052,base+.145,.077,w-.104,.726,leaf)
      face(m,s*r/2-w/2+.092,base+.19,.083,w-.184,.637,green)
      m.box(s*r/2,base+1.05,.103,r,.123,.092,leaf)
      face(m,s*r/2-.017,base+1.106,.088,.034,spring-base-1.14,leaf)
      m.box(s*.083,1.57,.184,.034,.268,.051,brass)
    } else {
      face(m,s*r/2-.018,base,.064,.036,spring-base,green)
      face(m,s*r/2-r/2,2.05,.069,r,.068,leaf)
    }
  }
}

function shuttered(m: MeshBuilder) {
  face(m,-.556,5.82,.034,1.112,1.85,glass)
  for (const s of [-1,1]) {
    m.box(s*.592,6.75,.071,.16,1.87,.201,cream)
    m.box(s*.464,6.76,.091,.097,1.81,.105,green)
    m.push(s*.855,0,.231,-s*.15)
    m.box(0,6.739,0,.517,1.782,.059,green)
    for (let i=0; i<15; i++) face(m,-.203,5.954+.106*i,.033,.406,.072,leaf)
    for (const y of [6.213,7.249]) face(m,-.22,y,.036,.44,.066,dark)
    m.pop()
  }
  m.box(0,6.76,.083,.065,1.84,.083,leaf)
  m.box(0,6.95,.086,.98,.074,.086,leaf)
  m.box(0,5.795,.15,1.51,.139,.383,chalk)
  m.box(0,7.707,.084,1.424,.212,.201,cream)
  m.box(0,7.855,.128,1.583,.098,.303,chalk)
}

// Extrude a shaped parapet from point to point. The roof follows its profile.
function crest(m: MeshBuilder, outline: Point[], base: number, depth: number) {
  for (let i=0; i<outline.length-1; i++) {
    const [a,b] = outline[i], [c,d] = outline[i+1]
    m.quad([a,base,0],[c,base,0],[c,d,0],[a,b,0],stone)
    m.quad([c,base,-depth],[a,base,-depth],[a,b,-depth],[c,d,-depth],stone)
    m.quad([a,b,0],[c,d,0],[c,d,-depth],[a,b,-depth],0xb3aea0)
    for (const z of [.045,-depth-.045]) {
      m.beam([a,b,z],[c,d,z],.173,cream,.155)
      m.beam([a,b+.126,z],[c,d+.126,z],.258,chalk,.103)
    }
  }
}

function clock(m: MeshBuilder) {
  m.push(0,3.77,.508)
  m.box(0,.645,-.072,.099,.722,.091,metal)
  m.cylinder(0,0,0,.444,.444,.11,28,metal,0,Math.PI/2)
  m.cylinder(0,0,.06,.382,.392,.031,28,0xf0e3c0,0,Math.PI/2)
  for (let i=0; i<12; i++) {
    const a = i*Math.PI/6
    m.box(.313*Math.sin(a),.313*Math.cos(a),.085,.026,.076,.012,iron,0,0,-a)
  }
  m.beam([0,0,.103],[-.148,.096,.103],.037,iron)
  m.beam([0,0,.113],[.21,.107,.113],.026,iron)
  m.cylinder(0,0,.125,.032,.032,.031,10,brass,0,Math.PI/2)
  m.pop()
}

function passenger(m: MeshBuilder) {
  // North and south extensions on either side of the two-storey hall.
  for (const [a,b,count] of [[-31.25,-4.15,7],[4.15,20.1,4]]) {
    const z = (a+b)/2, d = b-a
    m.box(0,2.19,z,6.4,5.18,d,joint)
    m.box(0,.402,z,6.446,.436,d+.046,0xa7947c)
    m.box(0,4.689,z,6.66,.163,d+.205,chalk)
    m.box(0,4.913,z,6.48,.307,d+.09,cream)
    m.box(0,5.066,z,6.77,.138,d+.271,0xb9b6a9)
    for (const side of [-1,1]) {
      m.push(side*3.2,0,z,side*Math.PI/2)
      stonework(m,d,4.607,count)
      for (let i=0; i<count; i++) {
        m.push(d*((i+.5)/count-.5),0,0)
        opening(m,i%3===1,false)
        m.pop()
      }
      m.pop()
    }
    m.push(0,0,z<0 ? a : b,z<0 ? Math.PI : 0)
    stonework(m,6.4,4.6,count)
    for (const x of [-1.44,1.44]) {
      m.push(x,0,0)
      opening(m,false,false)
      m.pop()
    }
    m.pop()
  }

  m.box(0,4.323,0,8.2,9.534,8.3,joint)
  m.box(0,4.791,0,8.55,.24,8.58,cream)
  m.box(0,4.971,0,8.76,.124,8.76,chalk)
  m.box(0,8.577,0,8.49,.202,8.563,cream)
  m.box(0,8.752,0,8.68,.163,8.763,chalk)
  for (const s of [-1,1]) {
    m.push(4.1*s,0,0,s*Math.PI/2)
    stonework(m,8.3,9.09,134+s)
    for (const x of [-2.568,0,2.568]) {
      m.push(x,0,0)
      opening(m,true,true)
      shuttered(m)
      m.pop()
    }
    for (const x of [-3.937,3.937]) for (let i=0; i<17; i++) {
      m.box(x,.682+.47*i,.057,i%2 ? .356 : .495,.449,.158,blocks[(i+1)%7])
    }
    m.box(0,9.259,.091,1.288,.422,.142,0xb39e81)
    m.box(0,9.271,.18,1.135,.278,.074,cream)
    // The deeper platform shelter frames the western openings.
    if (s<0) clock(m)
    m.pop()
    m.push(0,0,4.15*s,s<0 ? Math.PI : 0)
    m.material = 14
    m.box(0,7.128,-.016,8.186,3.995,.067,stone)
    m.material = 0
    m.pop()
  }
  m.push(4.1,0,0,Math.PI/2)
  crest(m,[[-4.15,9.09],[-3.34,9.27],[-2.47,9.62],[-1.3,10.24],[-.6,10.497],
    [0,10.574],[.6,10.497],[1.3,10.24],[2.47,9.62],[3.34,9.27],[4.15,9.09]],9.09,8.2)
  m.pop()
  m.push(3.2,0,0,Math.PI/2)
  // Concave shoulders bracket an oculus on each side. Extrusion runs into
  // the wing so the rounded infill also reads from the platform.
  for (const s of [-1,1]) {
    const scroll: Point[] = [[4.15,7.645],[4.46,7.126],[4.977,6.66],[5.7,6.288],
      [6.497,6.067],[7.046,5.798],[7.487,5.421],[7.679,5.119]]
    crest(m,s>0 ? scroll : scroll.reverse().map(([x,y])=>[-x,y]),5.119,6.4)
    for (const z of [0,-6.4]) {
      const out = z===0 ? 1 : -1
      m.cylinder(s*5.173,5.724,z,.474,.474,.222,20,chalk,0,Math.PI/2)
      m.cylinder(s*5.173,5.724,z+.116*out,.344,.344,.026,20,dark,0,Math.PI/2)
    }
  }
  m.pop()
}

// A line of iron posts, branching brackets and a sloping metal roof over the
// old western platform. A break in the roof preserves the modern through walk.
function veranda(m: MeshBuilder, a: number, b: number, bays: number) {
  const z = (a+b)/2, d = b-a
  m.box(-6.617,4.533,z,7.146,.104,d,0x8f958d,0,0,.082)
  m.box(-10.066,4.203,z,.169,.239,d,metal)
  m.box(-9.455,4.041,z,.139,.264,d,green)
  m.box(-3.533,4.636,z,.189,.269,d,metal)
  for (let i=0; i<=bays; i++) {
    const dz = a+.469+(d-.938)*i/bays
    m.push(-9.462,0,dz)
    m.box(0,2.157,0,.139,3.895,.139,metal)
    m.box(0,.489,0,.337,.426,.337,joint)
    m.box(0,.736,0,.268,.116,.268,green)
    m.box(0,3.024,0,.205,.127,.207,green)
    m.beam([-.624,4.106,0],[6.528,4.69,0],.155,metal,.147)
    m.beam([0,2.95,0],[1.977,4.279,0],.097,green)
    m.beam([0,3.636,0],[1.829,4.263,0],.059,green)
    if (dz>20.11 && dz<30.2) {
      m.box(5.934,2.453,0,.158,4.563,.158,metal)
      m.box(5.934,.485,0,.37,.513,.353,joint)
    }
    m.beam([4.197,4.515,0],[dz>20.11 && dz<30.2 ? 5.934 : 6.528,3.393,0],.105,metal)
    if (i>0) m.beam([0,2.989,0],[0,4.075,-1.311],.085,metal)
    if (i<bays) m.beam([0,2.989,0],[0,4.075,1.311],.085,metal)
    if (i%2) {
      m.box(2.609,4.018,0,.041,.517,.041,iron)
      m.cylinder(2.609,3.753,0,.061,.356,.193,10,metal)
      m.cylinder(2.609,3.582,0,.161,.105,.166,8,0xffdf9c)
    }
    m.pop()
  }
}

// Southern warehouse envelope. Sliding timber panels interrupt the run of
// glazed doors. Low double pitches and raised clerestories read from above.
function goods(m: MeshBuilder) {
  m.material = 14
  m.box(7,2.18,58,19.984,6.741,55.58,stone)
  m.material = 0
  m.box(7,.221,58,20.174,.532,55.788,joint)
  m.box(7,5.456,58,20.274,.246,55.839,cream)
  for (const side of [-1,1]) {
    m.push(7+10*side,0,58,side*Math.PI/2)
    for (let i=-4; i<=4; i++) {
      m.push(6.04*i,0,0)
      m.box(0,2.178,.041,4.169,3.963,.127,iron)
      m.box(0,4.238,.093,4.647,.183,.212,cream)
      m.box(0,3.396,.117,3.907,.103,.142,metal)
      for (let j=0; j<5; j++) {
        const x = (j-2)*.775
        face(m,x-.363,3.475,.118,.723,.488,i%2 ? 0x687c7c : 0x596b6a)
        const timber = (i*side+4)%3===0
        face(m,x-.351,.509,.121,.702,2.792,timber ? 0x744934 : glass)
        if (timber) for (const dx of [-.2,0,.2]) face(m,x+dx-.013,.511,.128,.026,2.771,0x512e20)
      }
      if ((i*side+4)%3===0) {
        m.beam([-1.787,.624,.175],[1.79,3.262,.175],.121,0xa57752)
        for (const y of [.647,3.175]) m.box(0,y,.172,3.803,.147,.09,0xa57752)
      }
      m.pop()
    }
    m.pop()
    m.push(7,0,58+27.79*side,side===1 ? 0 : Math.PI)
    for (const x of [-5,5]) {
      m.tri([x-5,5.548,0],[x+5,5.548,0],[x,6.576,0],stone)
      face(m,x-2.407,.431,.057,4.814,3.545,0x633b2b)
      m.box(x,4.08,.148,5.166,.212,.213,cream)
      for (let j=-2; j<=2; j++) face(m,x+j*.929-.395,4.566,.037,.79,.548,glass)
      for (let j=-5; j<=5; j++) face(m,x+j*.425-.025,.44,.071,.05,3.531,0x976344)
    }
    m.pop()
    for (const x of [2,12]) {
      m.box(x+2.54*side,6.076,58,5.296,.125,56.127,0x94857a,0,0,-side*.203)
      m.box(x+.674*side,6.661,58,.144,.554,31.862,glass)
    }
  }
  for (const x of [2,12]) {
    m.box(x,6.618,58,1.342,.556,31.949,0x73685d)
    m.box(x,6.979,58,1.862,.176,32.233,0xc7b59d)
    for (let i=-5; i<=5; i++) m.box(x,6.624,58+3.043*i,1.602,.62,.089,cream)
  }
  m.box(18.954,4.665,58,4.067,.143,55.534,0xaaa79c,0,0,-.125)
  for (let i=-4; i<=4; i++) m.box(20.418,1.786,58+6.055*i,.172,5.292,.172,metal)
}

function deck(m: MeshBuilder) {
  m.material = 7
  m.box(-1.754,-.434,-5.675,16.992,1.554,51.98,cream)
  m.box(6.966,-.047,-4.703,.478,.522,50.034,stone)
  m.box(7.408,-.126,-4.703,.449,.486,50.034,cream)
  for (let i=0; i<22; i++) m.box(6.561,.351,-30.275+i*2.339,.239,.032,2.307,stone)
  m.box(5.491,.348,0,1.918,.022,7.064,0xd9c9aa)
  m.box(-5.423,-.242,21.581,9.602,1.109,2.538,stone)
  m.box(5.492,-.48,58.129,31.469,1.637,56.232,stone)
  m.box(-5.44,-.215,28.218,9.621,1.039,3.567,stone)
  m.box(-5.167,-.06,24.627,10.169,.459,3.857,cream)
  m.material = 0
  m.box(-22.825,-.247,9.5,25.15,1.132,101,0x906d52)
  for (let i=0; i<404; i++) {
    const z = -41+i*.25
    for (let j=0; j<4; j++) {
      const x = -35.4+j*6.2875
      m.quad([x,.337,z],[x,.337,z+.241],[x+6.277,.337,z+.241],[x+6.277,.337,z],boards[(i*5+j*3+(i%3))%7])
    }
  }
  for (const x of [-12.215,-22.481]) for (const s of [-1,1]) {
    const rail = x+s*.7525
    m.box(rail,.335,9.5,.126,.027,100.913,iron)
    m.box(rail,.355,9.5,.07,.018,100.94,zinc)
  }
  for (const z of [-30,-22,-14,-6,2,10,18,26,34,42,50,58,66,74,82]) {
    if (z!==26) {
      m.box(-10.197,.352,z,.114,.037,7.924,0xb19e76)
      m.box(-9.864,.353,z,.171,.037,7.928,0xc2ab79)
    }
  }
}

function winterRoof(m: MeshBuilder) {
  const count = 16, bays = 8
  function point(i: number, j: number, dy=0): V3 {
    const theta = (i/count-.5)*2.1
    return [-22.712+13.598*Math.sin(theta),.337+10.3-10.56*(1-Math.cos(theta))+dy,17+j*4.75]
  }
  for (let j=0; j<=bays; j++) {
    for (let i=0; i<count; i++) {
      const a = point(i,j), b = point(i+1,j)
      m.beam(point(i,j,-.037),point(i+1,j,-.037),.169,zinc,.177)
      if (j===bays) continue
      const c = point(i+1,j+1), d = point(i,j+1)
      m.quad(a,d,c,b,(i+j)%3 ? 0xe4ded1 : 0xefe8d8)
      m.quad(b,c,d,a,0xd2caba)
      if (i%4===0) m.beam(point(i,j,-.166),point(i,j+1,-.166),.128,0x727e7b)
    }
    for (const i of [0,count]) {
      const [x,y,z] = point(i,j)
      m.box(x,(y+.32)/2,z,.196,y-.32,.179,0x778581)
      m.box(x,.57,z,.39,.524,.345,0xb7ad97)
      m.beam([x,4.313,z],point(i===0 ? 1 : count-1,j,-.105),.118,zinc)
      if (j===bays) continue
      m.box(x,y-.026,z+2.375,.186,.218,4.754,zinc)
      const trim = [0x557776,0x9b4c33,0xc49b4f,0x68898a][j%4]
      m.box(x,4.983,z+2.375,.046,.517,4.55,trim)
      m.box(x,4.77,z+2.375,.054,.043,4.553,0xf1d7aa)
    }
  }
}

function bench(m: MeshBuilder, x: number, y: number, z: number, side: number) {
  m.push(x,y,z,side*Math.PI/2)
  for (const end of [-.828,.828]) {
    m.box(end,.229,0,.141,.454,.44,metal)
    m.beam([end,.223,-.16],[end,.91,-.304],.067,metal)
  }
  for (let i=0; i<4; i++) m.box(0,.472,.187-.125*i,2.177,.078,.111,boards[i])
  for (let i=0; i<2; i++) m.box(0,.728+.146*i,-.195-i*.029,2.177,.127,.071,boards[4+i],0,-.205)
  m.pop()
}

function tree(m: MeshBuilder, x: number, y: number, z: number, h: number, potted=false) {
  m.push(x,y,z,z*.722)
  if (potted) {
    m.cylinder(0,.371,0,.452,.321,.771,9,0xa36142)
    m.cylinder(0,.708,0,.485,.481,.123,9,0xc0855d)
    m.cylinder(0,.778,0,.428,.418,.022,9,0x5a4536)
  }
  m.cylinder(0,h*.292-.1,0,h*.014,h*.027,h*.63,7,0x6f5542)
  m.beam([0,h*.31,0],[h*.201,h*.64,0],.124,0x705442)
  m.beam([0,h*.41,0],[-h*.177,h*.68,-h*.073],.093,0x634735)
  m.sphere(-h*.124,h*.639,0,h*.245,h*.196,h*.234,0x5b683e,7)
  m.sphere(h*.147,h*.696,0,h*.228,h*.187,h*.244,0x798148,7)
  m.sphere(0,h*.808,-h*.065,h*.236,h*.188,h*.246,0x8a8e58,7)
  m.pop()
}

function gardens(m: MeshBuilder) {
  for (const z of [-27.137,-18.331,-6.221,6.543,15.577]) {
    tree(m,5.787,.34,z,3.078+.209*Math.sin(z),true)
  }
  for (const side of [-1,1]) {
    const z = 3.606*side
    m.box(5.271,.577,z,.601,.476,.631,0xa96648)
    m.sphere(5.288,.924,z,.447,.256,.507,0x697947,7)
    for (let i=0; i<5; i++) {
      const a = i*2*Math.PI/5
      m.sphere(5.261+.248*Math.cos(a),1.082,z+.233*Math.sin(a),.122,.132,.139,i%2 ? 0xb74429 : 0xce7f3b,5)
    }
  }
  for (const z of [-38,-21,-4,13]) {
    tree(m,-33.97,.335,z,4.537,true)
    bench(m,-33.519,.338,z+3.086,1)
  }
  for (const z of [-28,-13,2,15,35,50]) bench(m,-8.713,.343,z,1)
}

// Grade is continuous at the slab edge and the start of the surviving park
// rail. The terrain registration uses the very same function in world axes.
function grade(z: number) { return -1.63*Math.min(1,Math.max(0,(z-60)/60)) }

function band(m: MeshBuilder, a: Point, b: Point, left: number, right: number, y: number, color: number) {
  const [x,z] = a, [u,v] = b, h = grade(z)+y, k = grade(v)+y
  m.quad([x+left,h,z],[u+left,k,v],[u+right,k,v],[x+right,h,z],color)
}

function kerb(m: MeshBuilder, a: Point, b: Point, edge: number) {
  const [x,z] = a, [u,v] = b, h = grade(z)+.113, k = grade(v)+.113
  const p: V3 = [x+edge,h,z], q: V3 = [u+edge,k,v]
  const start = edge<0 ? q : p, end = edge<0 ? p : q
  m.quad(start,end,[end[0],end[1]-.49,end[2]],[start[0],start[1]-.49,start[2]],0x8d826e)
}

function railwayPark(m: MeshBuilder) {
  // 231125550 continues the footpath. The former rails turn onto a different
  // bearing on 231125552. Interpolate along each segment to keep the curves.
  const eastX = (z: number) => -33.88+16.28*(z-70.21)/118.62
  const east: Point[] = [[-34.78,63.1],[-33.88,70.21],[eastX(120),120],[eastX(182),182]]
  const west: Point[] = [[-37.1,120],[-34.04,140.3],[-33.17,143.89],[-28.54,155.46],
    [-26.81,160.13],[-26.81+12.97*(182-160.13)/64.01,182]]
  m.material = 7
  const toe = grade(63.1)+.142
  m.quad([-35.397,.337,60],[-36.045,toe,63.1],[-33.515,toe,63.1],[-32.867,.337,60],stone)
  m.quad([-35.397,.337,60],[-35.397,-.4,60],[-36.045,-.4,63.1],[-36.045,toe,63.1],joint)
  m.quad([-32.867,.337,60],[-33.515,toe,63.1],[-33.515,-.4,63.1],[-32.867,-.4,60],joint)
  for (let i=1; i<east.length; i++) {
    const a = east[i-1], b = east[i]
    kerb(m,a,b,3.648)
    if (i<=2) kerb(m,a,b,-4.765)
    band(m,a,b,-1.265,1.265,.13,0x9e917b)
    band(m,a,b,-1.133,1.133,.142,0xd1bea1)
    band(m,a,b,1.265,3.648,.108,0x949055)
    if (i<=2) band(m,a,b,-4.765,-1.265,.105,0x949055)
  }
  m.material = 0
  for (let i=1; i<west.length; i++) {
    const a = west[i-1], b = west[i]
    const [x,z] = a, [u,v] = b
    band(m,a,b,-1.755,1.755,.132,0xa59c8c)
    band(m,a,b,-3.914,-1.755,.11,0x888249)
    kerb(m,a,b,-3.914)
    m.quad([x+1.755,grade(z)+.111,z],[u+1.755,grade(v)+.111,v],
      [eastX(v)-1.265,grade(v)+.111,v],[eastX(z)-1.265,grade(z)+.111,z],0x959354)
    // Timber-impressed concrete between the two preserved steel lines.
    const count = Math.ceil((v-z)/.489)
    const point = (j: number): Point => [x+(u-x)*j/count,z+(v-z)*j/count]
    for (let j=0; j<count; j++) {
      band(m,point(j),point(j+.932),-.716,.716,.149,[0xaa8969,0xbe9673,0xb38f6c,0xac9073][j%4])
    }
    for (const sign of [-1,1]) {
      const r = sign*.7525
      band(m,a,b,r-.066,r+.066,.16,iron)
      band(m,a,b,r-.035,r+.035,.171,zinc)
    }
  }
  for (const z of [73,85,99,115,129,142,155,167,179]) {
    tree(m,eastX(z)+2.611,grade(z)+.077,z,4.88+Math.sin(z)*.482)
    if (z<120) tree(m,eastX(z)-3.806,grade(z)+.087,z,5.247)
    if (z%2) bench(m,eastX(z-2.374)+1.812,grade(z-2.374)+.093,z-2.374,-1)
  }
  for (const [x,z] of west) tree(m,x-2.828,grade(z)+.094,z,5.173+.441*Math.cos(x))

  // A small timber pergola on the strip between the two paths.
  m.push(-30.316,grade(132)+.107,132,.152)
  for (const x of [-1.563,1.563]) {
    for (const z of [-2.922,2.922]) m.box(x,1.351,z,.141,2.779,.141,metal)
    m.box(x,2.746,0,.197,.261,6.922,0x704c33)
  }
  for (let i=-7; i<=7; i++) m.box(0,2.964,i*.454,3.922,.187,.173,boards[(i+7)%7])
  bench(m,-1.174,0,0,1)
  bench(m,1.174,0,0,-1)
  m.pop()
}

const firstStation = {
  id: 'first-station',
  name: 'First Station',
  lon: 35.224488, lat: 31.76745,
  clear: 16, range: 83, yaw: angle+Math.PI/2+.22,
  note: 'Three arched doors face the street. The taller hall stands north of the former goods sheds. The high fabric roof over the deck shows a possible winter arrangement.',
  footing(east: number, south: number) {
    return grade(Math.sin(angle)*east+Math.cos(angle)*south)
  },
  build(m: MeshBuilder) {
    const previous = m.material
    m.push(0,0,0,angle)
    deck(m)
    passenger(m)
    goods(m)
    veranda(m,-31.64,22.719,11)
    veranda(m,26.528,85.959,12)
    winterRoof(m)
    gardens(m)
    railwayPark(m)
    m.pop()
    m.material = previous
  },
}

const station: District = {
  id: 'station',
  name: 'First Station and Railway Park',
  issue: 'ATLAS-0036',
  summary: 'The 1892 passenger hall and its lower wings survive beside a timber deck. The station closed in 1998 and reopened for cultural use in 2013. A planted path follows the railway south.',
  observations: [
    'Round vents punctuate the stone shoulders beside the upstairs windows.',
    'Iron brackets spread beneath the platform roof.',
    'Two steel rails frame a strip of timber-patterned concrete in the park.',
  ],
  landmarks: [firstStation],
}

export default station
