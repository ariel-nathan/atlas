import type {MeshBuilder,V3} from '../../../mesh.ts'
import {PI, sin, cos, sides, cream, pale, lime, buff, ochre, mortar, deep, iron, bronze, gold,
  glass, ring, panel, strip, courses, quoins, windowBay, arch, lathe, terrace} from './craft.ts'
import {cypress, orchard, flowers, urn, bank} from './garden.ts'

const shell=0xe2d4ba, chalk=0xf5e8cd, lead=0x70877f, red=0x96533c
const yellow=0xffd869, amber=0xb77b25
const ashlar=[0xded0b8,0xe1d1b4,0xe7d6bc,0xe4d6bb,0xe4d2af]

function orthodoxCross(m:MeshBuilder,y:number,h:number) {
  const t=.069*h
  m.box(0,y+h*.499,0,t,h,t,gold)
  m.box(0,y+h*.796,0,h*.369,t,t,yellow)
  m.box(0,y+h*.601,0,h*.816,t,t,gold)
  m.box(0,y+h*.266,0,h*.511,t,t,gold,0,0,-.361)
  for(const s of sides)m.box(.377*h*s,y+h*.601,0,t,.128*h,t,amber)
}

// Go from the drum to the shoulder, then draw the gilding back to a neck.
// Changes in hue along the meridians separate folds at a grazing angle.
function gildedRoof(m:MeshBuilder,y:number,r:number,large:boolean) {
  const n=large?32:20
  const profile=[[0,.776],[.079,.876],[.214,.949],[.425,1],[.62,.987],
    [.806,.917],[.978,.794],[1.138,.607],[1.345,.352],[1.537,.192],[1.741,.107],[1.862,.083]]
  const low=[0xac7125,0xc48228,0xd9972e,0xe6a635,0xeeb541,0xf6c451,
    0xf9c84f,0xf4c045,0xe1ab36,0xdb9f2f,0xeeb031]
  const high=[0xb67c2a,0xcb8d30,0xe0a236,0xf6bb43,0xffce55,0xffdb62,
    0xffdb69,0xffd560,0xf7c44a,0xf0b43b,0xf8bd41]
  const p=(i:number,j:number):V3=>{
    const [h,w]=profile[j],a=2*PI*i/n
    return [w*r*sin(a),y+h*r,w*r*cos(a)]
  }
  for(let i=0;i<n;i++)for(let j=1;j<profile.length;j++)
    m.quad(p(i,j-1),p(i+1,j-1),p(i+1,j),p(i,j),(i%2?high:low)[j-1])
  const t=y+1.856*r
  m.cylinder(0,t,0,.126*r,.111*r,.114*r,12,amber)
  m.sphere(0,t+.156*r,0,.143*r,.171*r,.143*r,yellow,7)
  orthodoxCross(m,t+.247*r,large?2.968:1.989)
}

function bell(m:MeshBuilder,z:number) {
  m.push(0,.612,z)
  m.box(0,1.837,0,1.201,.114,.104,iron)
  m.box(0,1.607,0,.083,.412,.086,iron)
  lathe(m,[[.629,.344,bronze],[.692,.363,bronze],[.787,.253,0x9c8554],
    [1.167,.221,bronze],[1.303,.189,bronze],[1.387,0,0xad925a]],8)
  m.box(0,.575,0,.051,.311,.053,deep)
  m.sphere(0,.421,0,.094,.106,.094,deep,4)
  m.pop()
}

function tambour(m:MeshBuilder,large:boolean,open:boolean) {
  const n=large?12:8,r=large?4.538:2.063,H=large?6.292:4.747
  const a=PI/n,z=r*cos(a),half=r*sin(a)
  const w=large?.664:.462,h=H-(large?2.258:1.873),sill=.645
  lathe(m,[[-.962,r*.886,lime],[-.111,r*1.07,shell],[.126,r*1.07,chalk],
    [.196,r,cream],[.467,r,shell],[.547,r*1.041,lime],[sill,r*1.033,chalk]],n,a)
  if(!open)lathe(m,[[.632,r,shell],[H-.18,r,shell]],n,a)
  else m.cylinder(0,.567,0,r,r,.125,n,lime)
  for(let j=0;j<n;j++) {
    m.push(0,0,0,2*PI*j/n)
    const t=large?.206:.144
    arch(m,0,sill+h,z+.097,w,w*1.154,t,open?.319:.068,
      chalk,open?undefined:glass,open?H-.288-h-sill:0,8)
    if(!open) {
      panel(m,0,sill+h/2,z+.029,2*w,h,glass)
      panel(m,0,sill+h/2,z+.055,.071,h,cream)
      for(let i=1;i<=3;i++)panel(m,0,sill+h*i/3,z+.056,w*2,.053,lime)
      strip(m,[-w,sill+h],[0,sill+h+w],z+.06,.067,lime)
      strip(m,[w,sill+h],[0,sill+h+w],z+.06,.067,lime)
    } else {
      bell(m,z-.326)
      for(const s of sides) {
        const width=half-w-t
        m.box(s*(half-width/2),H*.511,z-.099,width+.064,H-.381,.387,shell)
      }
    }
    for(const s of sides) m.box(s*(w+t/2),sill+h/2,z-.038,t,h,.281,cream)
    m.box(half-.035,H*.483,z-.041,.23,H-.512,.277,chalk)
    m.box(half-.035,sill+h,z-.003,.347,.171,.366,lime)
    m.pop()
  }
  lathe(m,[[H-.493,r,buff],[H-.291,r*1.052,cream],[H-.13,r*1.05,buff],
    [H-.054,r*1.098,chalk],[H+.062,r*1.098,cream],[H+.227,r*.847,amber],
    [H+.394,r*.819,gold],[H+.487,r*.993,yellow],[H+.512,r*.732,amber]],n,a)
  gildedRoof(m,H+.451,r*(large?1.131:1.213),large)
}

function crowns(m:MeshBuilder) {
  for(const x of sides)for(const z of sides) {
    m.push(x*7.767,0,z*9.694)
    m.box(0,11.781,0,5.494,1.456,5.494,shell)
    m.box(0,12.449,0,5.704,.247,5.704,chalk)
    lathe(m,[[12.541,2.891,lime],[12.818,2.411,lead],[13.116,2.026,lead]],8,PI/8)
    m.push(0,13.516,0)
    // Local +X is south and -Z is east. Only this drum is an open belfry.
    tambour(m,false,x===1&&z===-1)
    m.pop().pop()
  }
  lathe(m,[[12.623,5.926,shell],[15.526,5.933,shell],[15.855,6.119,cream],
    [16.072,6.119,chalk],[16.659,4.716,lead]],8,PI/8)
  m.push(0,17.286,0)
  tambour(m,true,false)
  m.pop()
}

function apse(m:MeshBuilder) {
  m.push(0,0,-12.086,PI)
  const a=PI/14
  // The front half of these rings extends beyond the eastern end wall.
  lathe(m,[[-.946,3.923,lime],[1.358,3.927,buff],[1.468,4.031,cream],
    [1.647,4.031,chalk],[1.748,3.896,cream],[9.761,3.896,shell],
    [9.822,4.036,cream],[10.179,4.036,lime],[10.264,4.184,chalk],
    [10.431,4.184,cream],[10.629,4.184,amber],[11.348,4.026,gold],
    [12.073,3.517,0xefbf4f],[12.739,2.769,0xf4cb58],[13.205,1.537,yellow],
    [13.332,0,0xffd875]],14,a)
  for(let j=-3;j<=3;j++) {
    m.push(0,0,0,2*j*a)
    if(j%2===0)windowBay(m,0,3.046,3.827,.596,4.723)
    else {
      m.box(0,5.775,3.806,.592,7.968,.35,cream)
      quoins(m,0,1.811,4.008,7.882,.584)
    }
    m.pop()
  }
  m.pop()
}

function barrel(m:MeshBuilder,length:number) {
  const p=(j:number,z:number):V3=>[5.711*cos(j*PI/18),11.184+5.097*sin(j*PI/18),z]
  for(let j=0;j<18;j++) {
    m.quad(p(j,-length),p(j+1,-length),p(j+1,0),p(j,0),j%3?lead:0x778e87)
    if(j%2===0)m.beam(p(j,0),p(j,-length),.066,0x95a799)
  }
}

function gable(m:MeshBuilder,west=false,east=false) {
  arch(m,0,11.171,.179,5.239,4.651,.436,.437,chalk,shell,0,20)
  arch(m,0,11.171,.046,4.864,4.276,.165,.281,cream,shell,0,20)
  if(!east)for(const i of [-1,0,1]) {
    const x=i*1.737,h=i===0?2.485:1.833
    windowBay(m,x,11.071,-.156,.503,h)
    m.box(x,11.041,.025,1.593,.177,.598,lime)
  }
  for(let j=0;j<17;j++) {
    const a=(j+1)*PI/18
    m.box(4.535*cos(a),11.164+3.963*sin(a),-.096,.19,.247,.299,cream,0,0,a-PI/2)
  }
  m.box(0,10.713,.057,11.692,.245,.551,chalk)
  m.box(0,10.438,.045,11.472,.327,.333,lime)
  for(const x of sides) {
    m.box(x*5.124,5.911,.081,.796,8.941,.441,cream)
    m.box(x*5.124,1.702,.096,1.143,.734,.653,lime)
    m.box(x*5.124,9.913,.096,1.159,.432,.663,chalk)
    quoins(m,x*5.124,2.114,.312,7.581,.787)
  }
  if(!west&&!east) {
    windowBay(m,0,2.791,.039,1.251,5.472)
    for(const s of sides)windowBay(m,s*3.047,3.429,.039,.789,4.181)
  }
}

function westernDoors(m:MeshBuilder) {
  m.push(0,0,15.847)
  courses(m,11.263,10.923,194,1,ashlar)
  gable(m,true)
  for(const s of sides) {
    windowBay(m,s*3.527,1.42,.038,.739,2.915,true)
    windowBay(m,s*3.527,6.063,.039,.544,2.176)
  }
  windowBay(m,0,1.42,.046,1.618,3.354,true)
  for(const s of sides) {
    const x=2.113*s
    m.cylinder(x,3.104,.489,.239,.344,3.342,12,pale)
    for(const y of [1.657,4.703]) {
      m.box(x,y,.384,.913,.436,.986,cream)
      m.box(x,y+.248,.384,.822,.142,.948,chalk)
    }
    m.cylinder(x,3.026,.514,.273,.279,.248,10,buff)
  }
  arch(m,0,4.77,.753,1.882,1.932,.49,.756,chalk,undefined,0,18)
  arch(m,0,4.77,.831,2.369,2.411,.116,.624,cream,undefined,0,16)
  for(const [r,w,c,z] of [[1.279,1.279,buff,.136],[1.195,1.195,pale,.173],
    [1.056,1.056,red,.189],[.872,.872,0x455d6a,.198],[.72,.053,gold,.216]])
    ring(m,0,8.665,z,r,w,c,20)
  for(let j=0;j<12;j++)ring(m,.96*cos(j*PI/6),8.665+.96*sin(j*PI/6),.221,.062,.062,yellow,6)
  m.push(0,8.009,.294)
  orthodoxCross(m,0,1.196)
  m.pop()
  m.pop()
}

function church(m:MeshBuilder) {
  m.box(0,5.075,0,21.916,12.234,24.31,mortar)
  m.box(0,5.074,13.937,11.271,12.236,3.815,mortar)
  m.box(0,.181,0,22.192,2.357,24.771,buff)
  m.box(0,1.41,0,22.471,.243,24.989,chalk)
  m.box(0,11.193,0,22.258,.18,24.623,lead)
  for(const s of sides) {
    m.push(0,0,s*12.157,s<0?PI:0)
    courses(m,21.912,11.19,113+s,1.458,ashlar)
    for(const u of sides) {
      const x=u*8.271
      windowBay(m,x,3.127,.038,1.019,4.301)
      m.box(x,2.974,.166,3.229,.18,.491,cream)
      m.box(x,10.619,.104,5.421,.392,.483,cream)
      for(const k of sides)quoins(m,x+u*k*2.174,1.531,.114,8.937,.576)
    }
    if(s<0)gable(m,false,true)
    m.pop()
    m.push(s*10.961,0,0,s*PI/2)
    courses(m,24.283,11.165,772+s,1.31,ashlar)
    for(const u of sides) {
      m.box(9.197*u,10.659,.062,6.015,.383,.426,pale)
      for(const k of sides) {
        const x=8.919*u+k*1.416
        windowBay(m,x,3.18,.052,.774,4.957)
        m.box(x,2.989,.145,2.106,.222,.462,cream)
      }
      m.box(u*11.624,5.993,.052,.518,8.928,.398,cream)
    }
    gable(m)
    m.pop()
  }
  m.push(0,0,15.941)
  barrel(m,28.173)
  m.pop()
  m.push(11.071,0,0,PI/2)
  barrel(m,22.142)
  m.pop()
  for(const s of sides) {
    m.push(s*5.637,1.547,13.943,s*PI/2)
    courses(m,3.808,9.596,346+s,1.082,ashlar)
    windowBay(m,0,2.283,.041,.694,4.223)
    m.box(0,.036,.059,3.804,.34,.311,cream)
    m.pop()
  }
  westernDoors(m)
  apse(m)
  crowns(m)
}

function court(m:MeshBuilder) {
  terrace(m,[[16.867,-19.146],[-15.951,-19.146],[-15.951,14.432],
    [-11.631,19.031],[-7.446,24.586],[10.518,24.586],[16.867,17.982]],
    -1.181,.161,0xd1be9c,ochre)
  m.box(0,.717,16.196,12.174,1.154,1.172,lime)
  for(let j=0;j<7;j++) {
    const z=16.877+.377*j,h=1.19-.169*j
    m.box(0,.159+h/2,z,12.186+.299*j,h,.443,j%2?cream:pale)
  }
  for(const s of sides) {
    const x=s*6.441
    m.box(x,.717,17.786,.733,1.379,2.844,lime)
    m.box(x,1.46,17.786,.893,.177,3.033,pale)
    urn(m,x,1.54,18.397,s+841)
    bank(m,14.865*s,.177,.751,28.682,.728,773+s,-s*PI/2)
    for(let j=0;j<5;j++)cypress(m,s*15.363,.163,-11.124+5.902*j,6.183+(j*3)%5,415+j+s)
    for(let j=0;j<3;j++)flowers(m,x,.154,20.104+j*.83,.649,127+j)
    orchard(m,s*10.431,.179,16.611,1.146,366+s)
  }
  for(let j=-3;j<=3;j++)m.box(1.287*j,.166,22.122,.053,.016,4.927,buff)
}

export function gorny(m:MeshBuilder) {
  m.push(0,0,0,-PI/2+.006)
  court(m)
  church(m)
  m.pop()
}
