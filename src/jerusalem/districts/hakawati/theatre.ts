import type {MeshBuilder, V3} from '../../../mesh.ts'
import {arch, ashlar, bronze, courses, cream, fan, glass, iron, lantern, light, mass,
  ochre, panel, pavers, paving, pi, pot, rail, right, shade, stone, tree} from './details.ts'

const grille = 0x9f3f33, frame = 0x292f30, gold = 0xbd9051, sill = 1.025
const swivel = .21865, west = -18.54, front = 8.92, back = -6.45
const centre = (front+back)/2, end = (front-back)/2, deck = 4.91

// The three apertures span the depth of a real wall. The upper wall follows
// the same semicircle as the recessed doors, including their radial stone trim.
function spandrel(m:MeshBuilder,x:number,spring:number,r:number,n:number) {
  const pt = (i:number):V3 => [x-r*Math.cos(i*pi/n),spring+r*Math.sin(i*pi/n),0]
  for(let i=0;i<n;i++) {
    const a = pt(i), b = pt(i+1)
    m.quad(a,b,[b[0],deck,0],[a[0],deck,0],stone)
  }
}

function doorway(m:MeshBuilder) {
  const y = .239, stem = 2.281, r = 1.47, z = -.53, spring = y+stem
  arch(m,0,y,z,r,stem,.294,.728,0x28292a,17,true)
  // Two dark timber leaves with recessed panels below an iron fanlight.
  for(const s of [-1,1]) {
    const x = .73*s
    m.box(x,1.377,z+.045,1.431,2.283,.057,0x49352c)
    for(const v of [.24,.94]) {
      panel(m,x,v,z+.082,1.18,v<.5?.56:1.421,frame)
      panel(m,x,v+.059,z+.09,1.07,v<.5?.446:1.31,v<.5?0x594033:0x384447)
    }
    for(const d of [-.44,0,.44]) m.box(x+d,1.656,z+.12,.04,1.33,.042,frame)
    for(const d of [1.16,1.98,2.24]) m.box(x,d,z+.125,1.095,.036,.051,frame)
    m.box(s*.175,1.218,z+.16,.055,.48,.09,bronze)
    for(const v of [1.018,1.421]) m.cylinder(s*.175,v,z+.155,.044,.042,.136,8,gold,0,right)
    for(const v of [.49,2.038]) {
      m.box(s*1.277,v,z+.112,.286,.108,.048,iron)
      m.cylinder(s*1.182,v,z+.14,.031,.031,.041,7,gold,0,right)
    }
    m.box(s*1.417,1.35,z+.09,.083,2.31,.139,frame)
  }
  m.box(0,spring,z+.101,2*r,.151,.166,frame)
  m.box(0,1.321,z+.117,.098,2.33,.086,frame)
  fan(m,0,spring,z+.049,r-.011,12,0x837464,.23)
  for(let i=0;i<16;i++) {
    const p = (k:number):V3 => [.53*Math.cos(k*pi/16),spring+.53*Math.sin(k*pi/16),z+.08]
    m.beam(p(i),p(i+1),.051,iron)
  }
  m.cylinder(0,spring,z+.047,.24,.24,.041,16,bronze,0,right)
  m.box(0,.126,.014,3.56,.252,1.304,0xbaab94)
  m.box(0,.104,.801,3.99,.13,.427,0xd7c8ac)
}

function windowGrille(m:MeshBuilder,x:number) {
  const r=.867, spring=2.629, depth=-.29
  arch(m,x,sill,depth,r,spring-sill,.195,.436,glass,13,true)
  m.box(x,sill-.06,.056,2.32,.144,.435,cream)
  panel(m,x,sill,depth+.033,.068,spring-sill,0x232b2e)
  for(let i=-3;i<=3;i++) {
    const dx = i*.222
    m.box(x+dx,(sill+spring)/2,-.084,.042,spring-sill,.04,grille)
  }
  for(const h of [sill+.067,sill+.271,spring-.27,spring]) {
    m.box(x,h,-.064,1.731,.051,.058,grille)
  }
  for(let i=-1;i<=1;i++) {
    const c=x+i*.444
    for(const s of [-1,1]) {
      m.beam([c,1.305,-.055],[c+s*.221,1.841,-.055],.035,grille)
      m.beam([c+s*.221,1.841,-.055],[c,2.36,-.055],.035,grille)
    }
  }
  fan(m,x,spring,-.079,r,8,grille)
  for(let i=0;i<8;i++) {
    const dot = (k:number):V3 => [x+.367*Math.cos(k*pi/8),spring+.367*Math.sin(k*pi/8),-.054]
    m.beam(dot(i),dot(i+1),.045,grille)
  }
}

function frontage(m:MeshBuilder) {
  const cx=4.35, left=cx-.867, edge=cx+.867
  m.push(west,0,centre,-right)
  m.material=ashlar
  const bed=(deck-.34)/13
  m.material=0
  courses(m,-1.47,1.47,.34+11*bed,deck,2)
  for(const s of [-1,1]) {
    courses(m,s*cx-.866,s*cx+.866,.34+9*bed,deck,4)
    for(const [a,b] of [[1.47,left],[edge,end]]) {
      const l=s<0?-b:a, r=s<0?-a:b
      m.material=ashlar
      mass(m,l,r,-.582,0,-1.82,deck,0xbaaa91)
      m.material=0
      courses(m,l,r,.34,deck,13)
      m.box((l+r)/2,.245,.048,r-l,.29,.135,ochre)
      m.material=ashlar
    }
    mass(m,s*cx-.867,s*cx+.867,-.311,0,-1.82,sill,stone)
    mass(m,s*cx-.867,s*cx+.867,-.58,-.308,-1.82,deck,shade)
    spandrel(m,s*cx,2.629,.867,13)
    m.material=0
    courses(m,s*cx-.866,s*cx+.866,.34,sill-.09,2)
    windowGrille(m,s*cx)
    m.box(s*2.422,2.931,.12,.145,.35,.224,iron)
    m.box(s*2.422,2.81,.25,.057,.058,.44,iron)
    lantern(m,s*2.422,3.022,.411)
    m.material=0
  }
  m.material=ashlar
  spandrel(m,0,2.52,1.47,17)
  m.material=0
  doorway(m)
  m.box(0,4.519,.067,end*2+.09,.091,.152,shade)
  m.box(0,4.73,.108,end*2+.18,.292,.24,cream)
  m.box(0,4.946,.085,end*2+.269,.137,.395,0xc7b69c)
  rail(m,0,5.014,-.171,15.24,46,.916)
  for(const s of [-1,1]) {
    m.push(s*7.62,5.014,-4.482,right)
    rail(m,0,0,0,8.62,24,.916)
    m.pop()
  }
  forecourt(m)
  m.pop()
}

// Inlaid stone paving. An eight-point medallion and alternating kite shapes
// suggest the photographed patterned court without reproducing its artwork.
function forecourt(m:MeshBuilder) {
  m.material=pavers
  mass(m,-7.83,7.83,-.07,13.95,-1.85,.1,0xcebea6)
  m.material=0
  const rust=0xa26b4d, grey=0x797b71
  for(const s of [-1,1]) {
    paving(m,s*6.39,.124,6.975,.36,12.77,grey)
    paving(m,s*6.007,.12,6.975,.118,12.26,rust)
    paving(m,0,.124,6.975+s*6.205,12.42,.36,grey)
    paving(m,0,.12,6.975+s*5.87,11.89,.119,rust)
    for(let j=-2;j<=2;j++) {
      for(const u of [-1,1]) {
        const x=4.88*s, z=6.975+j*2.032
        m.push(u>0?x:z-6.975,.128,u>0?z:6.975+x,u>0?0:right)
        const r=.55
        m.quad([0,0,r],[r,0,0],[0,0,-r],[-r,0,0],(j+s)%2?rust:grey)
        m.pop()
      }
    }
  }
  const p=(step:number,r:number):V3 =>
    [Math.sin(step*pi/8)*r,.137,6.975+Math.cos(step*pi/8)*r]
  for(let j=0;j<16;j++) {
    m.tri(p(0,0),p(j,1),p(j+1,1),j%2?rust:grey)
    m.quad(p(j,1.08),p(j,j%2?1.61:3.38),p(j+1,j%2?3.38:1.61),p(j+1,1.08),
      j%2?0xb98053:0x99694a)
    m.quad(p(j,3.53),p(j,3.71),p(j+1,3.71),p(j+1,3.53),grey)
  }
  for(const x of [-7.64,7.64]) {
    const d = x>0?5.95:12.93
    m.material=ashlar
    m.box(x,.22,d/2,.35,1.38,d,stone)
    m.material=0
    m.box(x,.936,d/2,.445,.118,d+.045,cream)
    for(const z of [.465,d-.24]) {
      m.box(x,.69,z,.622,1.29,.608,0xbfad92)
      m.box(x,1.361,z,.743,.135,.715,cream)
    }
  }
  for(const j of [-1,1]) pot(m,j*2.37,.106,.862,.91)
  pot(m,6.027,.106,1.63,1.14)
  m.cylinder(-5.6,.311,8.21,1.18,1.12,.435,10,ochre)
  m.cylinder(-5.6,.53,8.21,1.243,1.243,.101,10,cream)
  m.cylinder(-5.6,.583,8.21,1.056,1.056,.034,10,0x735a45)
  tree(m,-5.6,.556,8.21,1.27)
}

// Deep upper reveals on the set-back storey. Each casement has its own hood.
function casement(m:MeshBuilder,x:number,y:number,w:number,h:number) {
  panel(m,x,y,.035,w,h,0x323837)
  for(const s of [-1,1]) {
    panel(m,x+s*w*.244,y+.086,.059,w*.425,h-.172,glass)
    m.box(x+s*(w/2+.039),y+h/2,.088,.109,h+.06,.195,0xd7c8ae)
  }
  m.box(x,y+h+.063,.147,w+.372,.151,.362,cream)
  m.box(x,y-.053,.116,w+.319,.145,.251,stone)
  m.box(x,y+h*.743,.087,w,.052,.07,iron)
  m.box(x,y+h/2,.089,.054,h,.066,iron)
}

function hallSide(m:MeshBuilder,south:boolean) {
  m.push(1.96,0,south?front:-9.89,south?0:pi)
  for(let j=0;j<=5;j++) {
    const x = (j-2.5)*4.51
    m.material=ashlar
    m.box(x,3.746,.071,.404,7.57,.214,0xc0aa8e)
    m.material=0
    m.box(x,.381,.128,.541,.686,.295,ochre)
    m.box(x,7.5,.139,.572,.206,.308,cream)
    if(j===5) continue
    const c=x+2.255
    casement(m,c,5.695,2.181,1.128)
    if(j===0||j===4) {
      light(m,c,1.377,.038,.565,1.27,.139,iron)
    } else {
      // The long blind wall of the auditorium has a shallow recessed field.
      panel(m,c,1.054,.019,3.43,3.516,0x9b876b)
      m.material=ashlar
      panel(m,c,1.111,.031,3.329,3.363,stone)
      m.material=0
      m.box(c,4.539,.067,3.49,.109,.136,0xd6c3a5)
    }
  }
  m.box(0,.351,.033,23,.411,.106,shade)
  m.box(0,4.907,.084,23.21,.207,.215,cream)
  m.box(0,7.725,.14,23.33,.255,.297,0xdecaad)
  m.box(0,8.368,.063,23.17,.157,.22,cream)
  m.pop()
}

function roof(m:MeshBuilder) {
  // Successive parapets leave the low forecourt terrace visible from above.
  m.material=0
  m.material=pavers
  mass(m,west,-9.54,back,front,4.877,4.993,0xb5aa98)
  m.material=0
  for(let i=0;i<6;i++) {
    const x=west+.859+i*1.174
    for(const z of [-6.042,8.51]) paving(m,x,5.008,z,1.146,.409,0xcbbca8)
  }
  for(const z of [back,front]) m.box(-14.04,4.965,z,9.12,.122,.241,cream)
  mass(m,-9.54,13.46,-9.89,front,7.944,8.017,0xb7ac97)
  for(const z of [-9.787,8.817]) m.box(1.96,8.165,z,23,.431,.202,0xc9b595)
  for(const x of [-9.443,13.363]) m.box(x,8.16,-.485,.194,.438,18.411,stone)
  m.material=ashlar
  mass(m,-10.84,-5.61,-6.061,8.203,4.95,9.293,0xd4c3a5)
  m.material=0
  m.push(-10.84,0,1.071,-right)
  for(const x of [-5.48,-2.74,0,2.74,5.48]) casement(m,x,6.332,1.556,1.928)
  m.box(0,5.413,.041,14.32,.186,.209,shade)
  m.box(0,8.83,.058,14.36,.087,.158,ochre)
  m.pop()
  m.box(-8.225,9.367,1.071,5.626,.191,14.704,0xded3ba)
  m.box(-8.225,9.481,1.071,5.281,.081,14.43,0xada695)
  // Shallow raised roof above the hall, set back from its limestone walls.
  m.material=ashlar
  mass(m,-5.6,12.68,-8.718,7.714,7.987,9.673,0xbbab94)
  m.material=0
  for(const z of [-8.74,7.736]) {
    m.push(3.54,0,z,z>0?0:pi)
    for(let j=-3;j<=3;j++) {
      const x=j*2.425
      panel(m,x,8.63,.014,1.705,.613,iron)
      for(let k=0;k<3;k++) m.box(x,8.732+k*.194,.055,1.764,.053,.107,0x696c61)
    }
    m.pop()
  }
  m.box(3.54,9.717,-.502,18.68,.178,16.83,cream)
  m.box(3.54,9.875,-.502,18.29,.143,16.38,0xaa9d8b)
  for(const z of [-8.702,7.698]) m.box(3.54,10.013,z,18.357,.449,.174,stone)
  for(const x of [-5.626,12.706]) m.box(x,10.013,-.502,.171,.449,16.578,0xd8ccaf)
  for(const x of [-2.3,1.461,5.253,9.023]) m.box(x,9.978,-.502,.065,.069,16.281,0x958e81)
  for(const x of [-5.31,12.39]) for(const z of [-8.438,7.426]) {
    m.box(x,10.128,z,.339,.339,.354,0xcab694)
  }
}

export function theatre(m:MeshBuilder) {
  const saved=m.material
  m.push(0,0,0,swivel)
  m.material=ashlar
  mass(m,-17.963,-9.54,back,front,-1.82,deck,stone)
  mass(m,-9.54,13.46,-9.89,front,-1.82,7.975,0xd0bda0)
  mass(m,13.46,18.11,-3.49,front,-1.82,6.358,0xc4b495)
  m.material=0
  frontage(m)
  hallSide(m,true)
  hallSide(m,false)
  for(const s of [-1,1]) {
    m.push(-14,0,s>0?front:back,s>0?0:pi)
    for(const x of [-2.005,2.005]) light(m,x,1.426,.04,.668,1.341,.164,frame,true)
    m.box(0,.3,.095,8.971,.355,.211,ochre)
    m.box(0,4.677,.083,8.932,.214,.198,cream)
    m.pop()
  }
  m.push(18.11,0,2.715,right)
  for(const x of [-4.215,0,4.215]) {
    casement(m,x,4.251,1.74,1.102)
    m.box(x-1.8,2.948,.071,.247,5.891,.19,stone)
  }
  m.box(0,.486,.046,12.521,.64,.158,ochre)
  m.box(0,5.927,.093,12.602,.127,.244,cream)
  m.pop()
  mass(m,13.46,18.22,-3.59,9.02,6.281,6.518,0xd6c7ac)
  mass(m,13.64,18.009,-3.28,8.72,6.509,6.558,0xaca290)
  roof(m)
  m.pop()
  m.material=saved
}
