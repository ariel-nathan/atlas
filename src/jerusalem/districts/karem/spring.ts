import type {MeshBuilder, V3} from '../../../mesh.ts'
import {PI, sin, cos, sides, lime, pale, cream, buff, ochre, mortar, shadow, deep,
  iron, bronze, courses, windowBay, arch, lathe, ring, panel, terrace, sequence} from './craft.ts'
import {orchard, bank, flowers, rail} from './garden.ts'

const enamel=0x326485, damp=0x6c7258, lip=0xbbab8d
const older=[0xc2aa87,0xc3a584,0xba9c7c,0xd1ba99,0xafa087,0xc3ab96]

function minaret(m:MeshBuilder) {
  m.push(1.31,3.58,1.23)
  m.box(0,2.05,0,3.22,4.25,3.19,buff)
  for(let i=0;i<4;i++) {
    m.push(0,0,0,i*PI/2).push(0,0,1.601)
    courses(m,3.19,4.1,61+i,.801)
    panel(m,.215,2.37,.024,.189,.595,shadow)
    m.pop().pop()
  }
  m.box(0,4.154,0,3.397,.227,3.397,cream)
  lathe(m,[
    [4.239,1.591,buff],[4.596,1.213,lime],[4.669,1.285,cream],[4.794,1.284,buff],
    [4.841,1.159,lime],[9.663,1.106,lime],[9.769,1.206,buff],[9.842,1.205,pale],
    [9.923,1.114,lime],[10.23,1.14,lime],[10.519,1.368,buff],[10.62,1.478,cream],
    [10.782,1.478,buff],[10.92,1.675,lime],[11.015,1.675,cream],[11.09,1.857,pale],
    [11.207,1.857,lime],[11.21,.876,lime],[14.042,.839,buff],[14.154,.972,lime],
    [14.272,.958,cream],[14.31,.726,buff],[14.535,.79,0x968774],[14.758,.752,0xaea38f],
    [15.002,.607,0xaea38f],[15.223,.29,0xb8b09a],[15.42,.091,bronze]
  ],16,PI/16)
  for(let i=0;i<16;i++) {
    const a=2*PI*i/16
    m.push(0,0,0,a)
    if(i%4===0) {
      panel(m,0,12.422,.865,.449,1.29,deep)
      arch(m,0,13.067,.865,.224,.257,.081,0,lime,deep,0,6)
      panel(m,0,7.27+.29*(i/4),1.143,.152,.461,shadow)
    }
    m.box(0,10.48,1.188,.281,.265,.291,cream)
    m.box(0,11.77,1.747,.062,1.156,.068,iron)
    for (const y of [11.498,12.3]) m.box(.332,y,1.682,.697,.057,.056,iron,PI/16)
    for (let j=0;j<12;j++) {
      const r=1.127-.0043*j
      panel(m,0,5.109+j*.398,r+.011,.434,.386,older[(i+7*j)%6])
    }
    m.pop()
  }
  m.cylinder(0,15.784,0,.033,.055,.888,6,bronze)
  m.sphere(0,15.667,0,.127,.137,.127,bronze,6)
  m.push(0,16.277,0,.326)
  for(let i=0;i<11;i++) {
    const a=PI*(.182+i*.149),b=a+.149*PI
    const p=(t:number):V3=>[.23*sin(t),.23*cos(t),0]
    m.beam(p(a),p(b),.041,bronze)
  }
  m.pop().pop()
}

function hall(m:MeshBuilder) {
  // The outline joins the domed room to a lower, flat-roofed range.
  m.box(-8.88,1.91,-.104,17.123,5.845,10.75,mortar)
  m.box(-8.88,4.897,-.104,17.384,.198,10.9,lime)
  m.push(-8.88,0,5.271)
  courses(m,17.1,4.81,161,.862,older)
  for(const x of [-6.37,-3,1.17,5.31]) {
    windowBay(m,x,2.109,0,.448,.845,false,shadow)
    for(const s of [-1,0,1]) panel(m,x+.229*s,2.666,.19,.033,1.096,iron)
  }
  m.pop()
  m.push(-17.445,0,-.104,-PI/2)
  courses(m,10.732,4.817,120,.94,older)
  m.pop()
  m.box(8.647,1.245,1.162,17.87,4.543,8.916,ochre)
  m.box(8.647,3.55,1.162,18.061,.169,9.106,lime)
  m.push(8.643,0,5.622)
  courses(m,17.824,3.451,402,.772,older)
  m.pop()
  m.box(9.159,5.64,-.618,16.738,4.122,5.624,mortar)
  m.box(9.159,7.728,-.618,16.961,.238,5.884,cream)
  m.push(9.159,3.645,2.194)
  courses(m,16.736,3.972,39,.793)
  for(const x of [-4.912,-2.717,.426,2.61]) {
    windowBay(m,x,1.001,0,.476,1.012,false,shadow)
    for(const s of [-1,0,1]) panel(m,x+.219*s,1.7,.19,.043,1.31,iron)
    panel(m,x,1.987,.195,.928,.041,iron)
  }
  windowBay(m,5.899,.123,0,.742,2.292,true)
  m.pop()
  m.push(17.527,3.637,-.618,PI/2)
  courses(m,5.624,3.97,341,.773)
  windowBay(m,0,1.001,0,.476,1.012,false,shadow)
  m.pop()
  m.push(17.582,0,1.162,PI/2)
  courses(m,8.916,3.417,153,.772,older)
  m.pop()
  for (let i=0;i<3;i++) {
    m.push(3.727+5.428*i,7.846,-.684)
    lathe(m,[[0,2.519,buff],[.241,2.398,0xc7b398],[.52,2.106,0xcbbba1],
      [.762,1.63,0xd7cab2],[.95,.999,0xdac9b0],[1.031,0,cream]],16)
    m.pop()
  }
  // North gallery and stair behind the rail.
  rail(m,8.678,3.635,5.538,17.789,0,enamel)
  rail(m,18.632,3.635,5.538,2.102,0,enamel)
  rail(m,19.62,3.635,4.541,1.978,PI/2,enamel)
  m.box(18.632,1.709,4.589,2.09,3.855,1.959,ochre)
  for(let j=0;j<19;j++) {
    const h=3.63-.185*j
    m.box(18.632,h/2-.221,3.47-j*.312,2.09,h+.441,.33,older[j%6])
  }
  m.beam([19.613,4.552,3.647],[19.613,.99,-2.357],.077,enamel)
  for(let j=0;j<20;j+=3) m.box(19.615,4.05-.185*j,3.47-j*.312,.061,1.003,.061,enamel)
  minaret(m)
}

function niches(m:MeshBuilder) {
  m.push(8.54,0,5.65)
  // Three stone hollows with different water staining below the spouts.
  for(let i=0;i<3;i++) {
    const x=(i-1)*2.347
    m.push(x,0,0)
    panel(m,0,1.092,.023,1.818,1.612,shadow)
    arch(m,0,1.898,.519,.909,.841,.244,.496,cream,shadow)
    for(const s of sides) {
      m.box(s*1.035,1.07,.256,.241,1.673,.523,buff)
      m.box(s*1.021,1.904,.278,.329,.126,.61,lime)
    }
    for(let j=0;j<5;j++) for(let k=0;k<3;k++)
      panel(m,(k-1)*.599,.557+j*.29,.046,.589,.277,j<2?0x74684e:0x85765f)
    const rnd=sequence(i*17+29)
    for(let j=0;j<21;j++) {
      const x=(rnd()-.5)*1.66
      const t=1.576-rnd()*.881
      m.tri([x,.369,.064],[x+.047,t,.064],[x-.012,t,.064],j%3?damp:0x676048)
    }
    ring(m,0,1.373,.102,.172,.172,0x3b463e)
    m.cylinder(0,1.373,.36,.063,.075,.611,9,bronze,0,PI/2)
    m.cylinder(0,1.318,.662,.065,.066,.163,9,bronze)
    m.cylinder(0,.942,.662,.021,.048,.625,6,0x99c5c4)
    m.sphere(0,.646,.662,.19,.046,.16,0xc5d4c6,6)
    m.pop()
  }
  m.box(0,.386,.641,7.191,.513,1.372,damp)
  m.box(0,.381,1.294,7.246,.576,.241,lip)
  m.box(0,.655,1.294,7.297,.108,.286,lime)
  for(const s of sides) m.box(3.516*s,.473,.719,.211,.534,1.386,buff)
  m.box(0,.649,.654,6.811,.016,1.042,0x548888)
  m.box(0,3.13,.167,7.646,.14,.61,buff)
  m.pop()
}

function springCourt(m:MeshBuilder) {
  // Keep the wedge between HaMa’ayan Street and the public plaza open.
  terrace(m,[[20.433,3.86],[-1.67,3.88],[-1.67,11.451],[2.88,14.746],
    [3.865,23.112],[16.366,15.211],[21.372,10.197]],-.666,.152,0xd2bda0,ochre)
  m.box(8.74,.162,9.31,16.643,.037,5.201,0xc3ad90)
  for(let j=0;j<7;j++) for(let i=0;i<14;i++) {
    const x=1.253+1.139*i+(j%2)*.283,z=7.138+j*.723
    const at=(dx:number,dz:number):V3=>[x+dx,.19,z+dz]
    m.quad(at(-.558,.354),at(.558,.354),at(.558,-.354),at(-.558,-.354),older[(i+3*j)%6])
  }
  m.push(8.53,0,11.228)
  for(let i=0;i<4;i++) {
    const x=-i*.201,z=i*1.88,h=.401-.058*i
    m.box(x,h-.107,z,.432,.194,1.89,0x47828b)
    for(const s of sides)m.box(x+.324*s,h-.114,z,.222,.28,1.922,lip)
  }
  m.box(0,.362,-2.102,2.217,.434,2.464,lip)
  m.box(0,.582,-2.102,1.889,.042,2.097,0x618f91)
  for(const s of sides) m.box(1.006*s,.601,-2.102,.272,.121,2.466,lime)
  m.pop()
  // Stone bench and a pair of lemon trees at the edges of the paving.
  for(const x of [1.061,15.62]) {
    const z=x<10?10.839:12.46
    m.box(x,.356,z,2.385,.484,2.039,ochre)
    m.box(x,.619,z,2.472,.116,2.157,cream)
    m.box(x,.682,z,2.121,.027,1.798,0x756246)
    orchard(m,x,.683,z,.92,Math.round(95+x*23),true)
    for(let i=0;i<3;i++) flowers(m,x-.71+.7*i,.695,z+.651,.429,i+19)
  }
  m.box(12.628,.593,12.505,3.319,.233,.732,lime)
  for(const s of sides)m.box(12.628+s*.982,.357,12.505,.459,.412,.647,buff)
  bank(m,1.828,.151,12.605,3.349,.613,92,-.447)
}

export function spring(m:MeshBuilder) {
  m.push(0,0,0,-PI+.041)
  springCourt(m)
  hall(m)
  niches(m)
  m.pop()
}
