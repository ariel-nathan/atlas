import type {MeshBuilder} from '../../../mesh.ts'
import type {Point} from '../../types.ts'
import {PI, sin, cos, sides, pale, lime, cream, buff, mortar, deep, bronze, iron, gold,
  brick, courses, quoins, panel, strip, ring, sequence, arch, windowBay, terrace, cross, hipRoof} from './craft.ts'
import {cypress, orchard, rail, flowers, urn, bank, plaque} from './garden.ts'
import {campanile, rangeBlock} from './convent.ts'

const clay=0x99482d, ochreGold=0xd7a450, blue=0x32607a

// A new, nonfigurative interpretation. Two settlements are linked by a
// winding path. Cypress, prickly pear and terraces give the panel scale.
function mosaic(m:MeshBuilder) {
  m.push(0,11.474,.137)
  m.box(0,0,0,13.956,8.26,.232,pale)
  panel(m,0,0,.129,13.567,7.867,clay)
  panel(m,0,0,.135,13.449,7.761,gold)
  panel(m,0,0,.141,13.181,7.493,blue)
  panel(m,0,0,.149,12.707,7.019,ochreGold)
  const random=sequence(7168)
  for(let i=0;i<35;i++) {
    const x=(i-17)*.368
    for(const s of sides) {
      strip(m,[x-.184,s*3.534],[x,s*3.716],.154,.056,gold)
      strip(m,[x,s*3.716],[x+.184,s*3.534],.154,.056,cream)
    }
  }
  for(const s of sides)for(let i=0;i<21;i++) {
    const y=(i-10)*.351
    strip(m,[s*6.373,y+.173],[s*6.532,y],.155,.057,gold)
    strip(m,[s*6.532,y],[s*6.373,y-.173],.155,.057,cream)
  }
  for(let i=0;i<156;i++) {
    const j=-6.192+random()*12.39
    panel(m,j,.168+random()*3.253,.151,.147,.087,i%2?0xe2bb68:0xe7a958)
  }
  ring(m,0,1.764,.164,1.114,1.114,0xf3cc68,24)
  ring(m,0,1.764,.169,.884,.043,pale,24)
  for(let i=0;i<16;i++) {
    const a=i*PI/8,b=i%2?.456:.742
    strip(m,[0,1.764],[b*cos(a),1.764+b*sin(a)],.173,.089,pale)
  }
  function ridge(h:number[],z:number,tint:number) {
    for(let j=0;j<h.length-1;j++) {
      const l=(j/(h.length-1)-.5)*12.58, r=l+12.58/(h.length-1)
      m.quad([l,-3.412,z],[r,-3.412,z],[r,h[j+1],z],[l,h[j],z],tint)
    }
  }
  ridge([1.381,.714,1.214,.782,.447,.813,.399,.907,1.412],.184,0x947162)
  ridge([.662,.966,.165,.736,-.045,.152,.804,.62,1.174],.188,0xad7860)
  ridge([-.592,-.245,-.498,.025,.184,-.603,-.195,.543,.391],.196,0x63724e)
  ridge([-1.87,-1.594,-.82,-1.162,-1.834,-1.612,-.988,-.712,-1.124],.203,0x869256)
  ridge([-2.321,-1.981,-2.474,-1.934,-2.613,-2.707,-1.909,-1.538,-1.152],.208,0x506443)
  const trail:Point[]=[[-4.671,-1.254],[-3.225,-1.513],[-1.787,-2.321],[-.576,-2.257],
    [.798,-1.581],[1.351,-.918],[2.762,-.822],[3.688,-.295],[4.333,-.19]]
  for(let j=1;j<trail.length;j++) {
    strip(m,trail[j-1],trail[j],.211,.632,cream)
    strip(m,trail[j-1],trail[j],.219,.367,blue)
    ring(m,...trail[j],.213,.314,.314,cream,8)
    ring(m,...trail[j],.221,.182,.182,blue,8)
  }
  for(const s of sides) {
    for(let j=0;j<7;j++) {
      const x=s*(3.172+.383*j),w=.481+.421*random(),h=.437+.774*random()
      const y=s*.455+.241*Math.sin(j*1.412)-.254-(j%2)*.661,z=.241+.013*j
      panel(m,x,y+.5*h,z,w,h,j%2?pale:lime)
      m.tri([x-.55*w,y+h,z+.003],[x+.55*w,y+h,z+.003],[x-.07,y+h+.361,z+.003],clay)
      panel(m,x,y+.641*h,z+.005,.147,.228,deep)
    }
    for(const [u,y,h] of [[5.905,-.691,3.144],[2.677,-.31,1.838],[2.272,-.457,1.173]]) {
      const x=u*s
      m.tri([x-.191,y,.341],[x+.191,y,.341],[x,y+h,.341],0x324d3b)
      strip(m,[x,y],[x,y+h*.722],.345,.031,buff)
    }
    for(let j=0;j<19;j++) {
      const x=s*(3.836+2*random()),y=-3.241+1.193*random()
      ring(m,x,y,.349,.144,.144,j%2?0x487853:0x67844e,7)
      panel(m,x,y+.135,.358,.091,.071,clay)
    }
  }
  m.box(0,-4.417,.065,13.964,.592,.313,buff)
  panel(m,0,-4.417,.239,13.663,.431,clay)
  for(let j=0;j<17;j++)panel(m,(j-8)*.733,-4.417,.246,.393+random()*.254,.079,gold)
  m.pop()
}

function portico(m:MeshBuilder) {
  m.push(0,.715,-3.308)
  courses(m,17.539,5.339,848,1.163,[0xbdab90,0xae9c86,0xb7a387,0xc9b197])
  m.pop()
  m.box(0,.416,-1.597,17.664,.519,3.713,lime)
  for(let i=0;i<3;i++)m.box(0,.276+.144*i,.712-.303*i,16.992,.198,1.063,i%2?lime:cream)
  for(const x of [-5.228,0,5.228]) {
    arch(m,x,3.413,.131,2.179,1.997,.316,.707,cream,undefined,2.737,16)
    windowBay(m,x,.749,-3.311,x===0?1.173:.726,x===0?2.442:2.143,x===0)
  }
  for(const x of [-7.842,-2.614,2.614,7.842]) {
    m.box(x,4.681,-.223,.253,2.899,.716,lime)
    m.cylinder(x,2.15,-.174,.247,.314,2.494,12,cream)
    m.box(x,.932,-.184,.979,.512,1.093,buff)
    m.box(x,1.226,-.184,.794,.119,.956,pale)
    m.box(x,3.215,-.184,.814,.239,.942,lime)
    m.box(x,3.387,-.184,.969,.154,1.106,pale)
    urn(m,x,.692,.731,76+Math.round(x))
  }
  for(const s of sides) {
    m.box(s*8.342,3.337,-1.636,.873,5.653,3.291,mortar)
    m.push(s*8.339,.623,.028)
    courses(m,.871,5.594,137+s,1)
    m.pop()
  }
  m.box(0,6.124,-1.527,17.776,.252,3.72,cream)
  m.box(0,6.372,-1.527,18.046,.244,4.083,pale)
  m.box(0,5.97,-1.671,17.203,.149,2.884,0xa1917e)
  for(const s of sides)urn(m,s*7.16,.186,1.456,736+s)
}

function upperChurch(m:MeshBuilder) {
  const half=8.796,length=37.133
  m.push(-3.196,0,16.949)
  m.box(0,2.577,-20.23,half*2,7.063,33.837,mortar)
  m.box(0,11.37,-length/2,half*2,10.079,length,mortar)
  m.push(0,6.446,0)
  courses(m,half*2,9.915,836,1.084)
  m.pop()
  portico(m)
  mosaic(m)
  for(const s of sides) {
    m.box(s*8.077,11.357,.055,.883,10.018,.237,lime)
    quoins(m,s*8.077,6.455,.184,9.894,.841)
    m.push(half*s,6.506,-length/2,s*PI/2)
    courses(m,length,9.847,347+s,1.511)
    for(let j=0;j<6;j++) {
      const x=(j-2.5)*5.791
      if(s<0&&j===4)windowBay(m,x,.124,.047,1.031,2.897,true)
      else windowBay(m,x,2.307,.047,.924,4.374)
      m.box(x+2.463,4.804,.133,.849,9.602,.435,cream)
    }
    m.box(0,-.26,.17,length,.378,.638,cream)
    m.box(0,9.671,.085,length+.495,.287,.416,pale)
    m.pop()
    m.push(s*half,0,-20.215,s*PI/2)
    courses(m,33.809,6.105,337+s,1.653)
    m.pop()
    m.push(0,0,s>0?0:-length,s>0?0:PI)
    if(s<0) {
      courses(m,half*2,16.372,951,1.891)
      for(const x of [-4.977,0,4.977])windowBay(m,x,8.917,.074,1.147,4.254)
    }
    m.tri([-half,16.335,.023],[half,16.335,.023],[0,19.893,.023],cream)
    m.box(0,16.294,.057,17.811,.267,.313,lime)
    for(const k of sides)m.beam([k*9.222,16.143,.146],[0,19.917,.146],.373,pale,.479)
    for(let j=-5;j<=5;j++) {
      const h=2.368-.332*Math.abs(j)
      panel(m,j*1.025,16.467+h/2,.079,.326,h,0x886d55)
      panel(m,j*1.025,16.467+h/2,.085,.189,h-.098,deep)
    }
    m.pop()
    const a=s*9.335
    const near=s>0?.513:-37.545,far=s>0?-37.545:.513
    m.quad([0,19.964,far],[0,19.964,near],[a,16.226,near],[a,16.226,far],brick)
    for(let j=1;j<=26;j++) {
      const t=j/26
      m.box(a*t,19.966-3.738*t,-18.516,.087,.094,38.136,j%3?0xc47951:0xd1875d)
    }
  }
  m.box(0,19.969,-18.514,.319,.243,38.121,0xcb7448)
  cross(m,0,19.843,.093,1.796,bronze)
  m.pop()
}

function approach(m:MeshBuilder) {
  terrace(m,[[27.635,.377],[-26.631,.377],[-26.631,22.924],[-16.41,23.444],
    [4.331,25.184],[5.029,27.874],[15.667,28.317],[27.635,19.974]],-1.194,.183,0xd2c3ab,buff)
  for(let j=0;j<19;j++)
    m.box(-9.948,.187,12.045+j*.571,29.107,.018,.056,buff)
  // North stair and raised walk to the upper church.
  m.box(-13.819,3.35,-.162,3.622,6.531,13.916,lime)
  const start=6.788, step=.323,rise=6.41/36
  for(let j=0;j<36;j++) {
    const h=6.408-j*rise,z=start+(j+.5)*step
    m.box(-13.861,.212+h/2,z,3.673,h,step,j%3?cream:lime)
    m.box(-15.764,h/2+.079,z,.428,h+.412,step,buff)
    if(j%4===0)m.box(-15.779,h+.677,z,.071,1.137,.071,iron)
  }
  m.beam([-15.777,7.731,start],[-15.777,1.318,start+step*36],.097,iron)
  rail(m,-15.598,6.624,2.606,8.624,PI/2)
  m.box(-20.374,1.273,6.433,9.613,2.352,8.191,buff)
  bank(m,-20.41,.183,10.784,9.669,2.255,92)
  m.box(-20.388,2.472,6.302,8.743,.096,7.895,0x887b56)
  for(const [x,z,h] of [[-23.688,5.433,12.838],[-21.32,8.293,10.532],[-18.003,6.26,13.64]])
    cypress(m,x,2.537,z,h,Math.round(-x*8))
  orchard(m,-23.151,.184,15.074,1.543,131)
  for(let j=0;j<8;j++)flowers(m,-24.111+1.088*j,2.529,9.755,.821,638+j)
  for(let j=0;j<6;j++)
    cypress(m,15.428+j*2.048,.185,20.582-j*.203,9.252+(5*j)%4,659+j)
  bank(m,-26.158,.18,12.916,18.664,1.669,355,-PI/2)
  for(const [x,z,w,yaw] of [[-19.564,22.509,12.354,PI-.024],[-1.165,23.774,12.844,PI-.083]]) {
    m.push(x,.187,z,yaw)
    bank(m,0,.011,.249,w,2.368,392)
    for(let i=0;i<7;i++)plaque(m,(i-3)*1.751,1.357,.435,1.493,1.721,351+i)
    m.pop()
  }
  // A pair of open iron leaves beneath a cross.
  m.push(-10.472,.187,22.992,-.074)
  for(const s of sides) {
    m.box(3.091*s,1.681,0,.786,3.376,.921,lime)
    m.box(3.091*s,3.392,0,1.013,.201,1.215,pale)
    m.sphere(3.091*s,3.743,0,.296,.322,.296,buff,6)
    m.push(2.699*s,0,0,-1.218*s)
    for(let i=0;i<13;i++) {
      const x=-s*(i+.5)*.205,h=2.449+.337*cos(i*PI/12)
      m.box(x,h/2+.03,0,.041,h,.051,iron)
      m.box(x,h+.097,0,.084,.082,.069,bronze,0,0,PI/4)
    }
    for(const y of [.244,.612,1.837,2.046])m.box(-s*1.345,y,0,2.682,.061,.079,iron)
    m.pop()
    m.beam([3.096*s,3.143,0],[.057,4.022,0],.091,iron)
  }
  cross(m,0,3.973,0,1.029,iron)
  m.pop()
}

export function visit(m:MeshBuilder) {
  m.push(0,0,0,-PI/2-.562)
  approach(m)
  upperChurch(m)
  for(const [x,z,w,d,h,front,right,back,left] of [
    [-18.391,-8.648,12.811,23.046,9.186,3,0,4,6],
    [11.199,-9.827,11.253,20.813,9.799,0,5,3,0],
    [20.164,9.533,13.219,17.775,10.408,4,4,4,0],
    [9.611,9.444,8.115,18.254,8.355,0,0,0,0]
  ]) {
    rangeBlock(m,x,z,w,d,h,[front,right,back,left],2,true)
    hipRoof(m,x,h,z,w+.488,d+.484,2.329)
  }
  rangeBlock(m,9.591,22.311,7.982,10.349,5.471,[0,3,0,3],1)
  m.push(9.591,.163,27.49)
  courses(m,7.98,5.043,647,1.129)
  windowBay(m,0,.133,.043,1.168,2.775,true)
  for(const s of sides)plaque(m,s*2.591,1.997,.086,1.235,1.518,675+s)
  m.pop()
  campanile(m,9.449,22.767,false)
  m.pop()
}
