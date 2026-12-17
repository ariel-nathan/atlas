import type {MeshBuilder,V3} from '../../../mesh.ts'
import {PI, sin, cos, sides, lime, pale, cream, buff, ochre, mortar, shadow, bronze, glass,
  pewter, gold, panel, strip, ring, courses, quoins, arch, windowBay, terrace, lathe, cross, hipRoof} from './craft.ts'
import {orchard, cypress, flowers, bank, plaque, urn} from './garden.ts'
import {rangeBlock, campanile} from './convent.ts'

function portal(m:MeshBuilder) {
  windowBay(m,0,.908,.218,1.539,3.087,true)
  arch(m,0,3.995,.589,1.801,1.8,.38,.634,pale,undefined,0,20)
  for(const s of sides) {
    const x=2*s
    m.box(x,2.392,.287,.363,3.31,.597,lime)
    m.cylinder(x,2.399,.607,.171,.227,2.936,8,cream)
    for(const y of [1.073,3.926])m.box(x,y,.471,.743,.353,.725,pale)
    for(const y of [1.251,3.736])m.box(x,y,.471,.564,.146,.618,buff)
  }
  m.box(0,6.162,.378,4.869,.267,.791,cream)
  m.box(0,6.393,.378,5.163,.207,.977,pale)
  m.box(0,6.958,.244,2.283,.992,.369,buff)
  panel(m,0,6.944,.446,1.98,.751,pale)
  // The date on the west portal, distinct from the dates of the sanctuary.
  const segments=[[1,2],[0,1,2,3,4,5,6],[0,1,2,3,5,6],[0,2,3,5,6]]
  const strokes=[[0,1,1,1],[1,1,1,.5],[1,.5,1,0],[1,0,0,0],[0,0,0,.5],[0,.5,0,1],[0,.5,1,.5]]
  for(let i=0;i<4;i++) {
    const x=-.697+i*.388
    for(const j of segments[i]) {
      const [a,b,c,d]=strokes[j]
      strip(m,[x+.223*a,6.686+.496*b],[x+.223*c,6.686+.496*d],.462,.043,shadow)
    }
  }
}

function lancet(m:MeshBuilder,x:number) {
  m.push(x,4.514,.137)
  const r=.726,h=5.762
  panel(m,0,h/2,.047,r*2,h,glass)
  for(const s of sides) {
    m.box(s*(r+.117),h/2,.142,.235,h,.215,pale)
    const p=(i:number,u:number):V3=> {
      const a=i*PI/24
      return [s*((2*r+u)*cos(a)-r),h+(2*r+u)*sin(a),.251]
    }
    for(let i=0;i<8;i++) {
      const j=s>0?i:i+1,k=s>0?i+1:i
      const a=p(j,0),b=p(k,0),u=p(j,.233),v=p(k,.233)
      const c:V3=[a[0],a[1],.047],d:V3=[b[0],b[1],.047]
      m.tri([0,h,.047],c,d,glass)
      m.quad(a,u,v,b,i%2?cream:pale)
      m.quad(a,b,d,c,buff)
    }
    strip(m,[0,h-.925],[s*r,h],.119,.069,buff)
    strip(m,[s*r,h],[0,h+.858],.119,.069,buff)
  }
  m.tri([0,h+1.26,.247],[.119,h+1.463,.247],[-.119,h+1.463,.247],pale)
  panel(m,0,(h+1.238)/2,.115,.077,h+1.238,cream)
  for(let j=0;j<=6;j++)panel(m,0,h*j/6,.106,1.451,.052,0x98a79d)
  m.pop()
}

function westFront(m:MeshBuilder) {
  m.push(-15.965,0,27.364)
  m.box(0,6.879,-.141,16.897,14.219,.457,mortar)
  m.push(0,.172,.088)
  courses(m,16.897,13.81,385,.982)
  m.pop()
  for(const s of sides) {
    for(const x of [5.57,8.019]) {
      m.box(s*x,7.167,.232,.794,13.553,.451,cream)
      quoins(m,s*x,.517,.466,13.216,.721)
      for(const [y,t,w] of [[.841,.942,1.089],[1.377,.123,.979],[12.896,.163,.987],[13.276,.56,1.192]])
        m.box(s*x,y,.274,w,t,.557,pale)
    }
    lancet(m,s*3.657)
    m.box(s*3.657,4.338,.329,2.272,.201,.598,pale)
    m.box(s*6.744,1.407,.293,1.343,2.246,.429,buff)
    urn(m,s*6.744,2.538,.359,332+s)
  }
  for(const [y,h,w,tint] of [[13.533,.291,17.167,buff],[13.837,.344,17.471,cream],[14.092,.187,17.863,pale]])
    m.box(0,y,.198,w,h,1.012,tint)
  m.tri([-8.799,14.147,.307],[8.799,14.147,.307],[0,17.846,.307],lime)
  m.tri([8.799,14.147,-.322],[-8.799,14.147,-.322],[0,17.846,-.322],buff)
  m.tri([-6.816,14.421,.345],[6.816,14.421,.345],[0,17.423,.345],cream)
  for(const s of sides) {
    m.beam([0,17.881,.122],[s*8.913,14.138,.122],.372,pale,.899)
    m.beam([0,17.621,.204],[s*8.751,13.956,.204],.125,ochre,.817)
  }
  ring(m,0,15.456,.372,.614,.614,pale)
  cross(m,0,15.001,.417,.971)
  cross(m,0,17.793,.101,2.241)
  ring(m,0,10.362,.129,1.932,1.932,shadow,24)
  ring(m,0,10.362,.173,1.857,.303,pale,24)
  ring(m,0,10.362,.195,1.449,1.449,glass,24)
  for(let i=0;i<12;i++) {
    const a=i*PI/6
    strip(m,[0,10.362],[1.478*sin(a),10.362+1.478*cos(a)],.214,.069,cream)
    ring(m,.991*sin(a+PI/12),10.362+.991*cos(a+PI/12),.227,.18,.049,0xd9b879,8)
  }
  ring(m,0,10.362,.264,.413,.413,gold)
  ring(m,0,10.362,.292,.311,.311,0x586e81)
  portal(m)
  for(let i=0;i<4;i++)m.box(0,.272+i*.169,1.089+.389*(3-i),6.161-.19*i,.243,2.059,lime)
  for(const s of sides)urn(m,3.55*s,.183,1.973,s+315)
  m.pop()
}

function nave(m:MeshBuilder) {
  m.box(-15.965,5.052,8.181,17.102,12.011,38.437,mortar)
  m.box(-15.965,12.342,8.193,10.913,3.063,37.834,buff)
  for(const s of sides) {
    m.push(-15.965+8.554*s,.136,8.18,s*PI/2)
    if(s<0) {
      courses(m,38.414,10.825,143,1.376)
      for(let j=-3;j<=3;j++) {
        windowBay(m,j*5.251,4.564,.036,.697,3.586)
        m.box(j*5.251+2.32,4.972,.177,.674,10.091,.719,cream)
      }
    }
    m.box(0,10.793,.081,38.658,.333,.619,pale)
    m.pop()
    m.push(-15.965+5.463*s,10.964,8.193,s*PI/2)
    for(let j=-3;j<=3;j++)windowBay(m,j*5.122,.481,0,.532,.926)
    m.pop()
  }
  m.push(-15.965,0,-11.049,PI)
  courses(m,17.091,11.014,742,1.581)
  for(const x of [-6.129,-2.096,2.096,6.129])windowBay(m,x,4.03,.035,.781,4.521)
  windowBay(m,-1.942,.134,.035,.89,2.333,true)
  m.pop()
  hipRoof(m,-15.965,11.062,8.179,17.434,38.41,1.433,0x9c998e)
  hipRoof(m,-15.965,13.848,8.227,11.453,38.353,2.74,0x828b8b)
  // A low raised crossing above the western range.
  m.push(-15.965,15.216,1.631)
  lathe(m,[[0,4.607,buff],[2.756,4.609,lime],[2.816,4.921,cream],[3.034,4.921,buff],
    [3.197,4.629,cream]],8,PI/8)
  for(let i=0;i<8;i++) {
    m.push(0,0,0,i*PI/4)
    panel(m,0,2.109,4.277,.875,.883,glass)
    arch(m,0,2.551,4.309,.438,.224,.09,.053,cream,glass,0,6)
    m.pop()
  }
  lathe(m,[[3.093,4.638,pewter],[3.97,4.393,pewter],[4.725,3.789,pewter],
    [5.337,2.746,pewter],[5.744,1.536,pewter],[5.936,0,pewter]],16)
  for(let i=0;i<8;i++) {
    const a=i*PI/4
    for(const [r,y,b,h] of [[4.642,3.106,4.407,4.024],[4.407,4.024,3.816,4.744],
      [3.816,4.744,2.732,5.379],[2.732,5.379,1.54,5.779],[1.54,5.779,0,5.961]])
      m.beam([sin(a)*r,y,cos(a)*r],[sin(a)*b,h,cos(a)*b],.083,0x95a39b)
  }
  cross(m,0,5.841,0,1.721,bronze)
  m.pop()
  westFront(m)
}

// Short ridged roof lights break up the otherwise flat convent roofs.
function roofLight(m:MeshBuilder,x:number,y:number,z:number,depth:number) {
  m.push(x,y,z)
  m.box(0,.235,0,3.326,.402,depth,lime)
  for(const s of sides) {
    m.box(s*.738,.802,0,1.659,.155,depth-.206,0x78908c,0,0,-s*.477)
    for(let i=0;i<=5;i++)
      m.box(s*.738,.826,(i/5-.5)*(depth-.184),1.735,.203,.097,cream,0,0,-s*.477)
    m.tri([-s*1.557,.397,s*(depth/2-.123)],[s*1.557,.397,s*(depth/2-.123)],
      [0,1.211,s*(depth/2-.123)],buff)
  }
  m.box(0,1.189,0,.193,.178,depth,buff)
  m.pop()
}

function gate(m:MeshBuilder) {
  m.push(-5.61,.183,37.662)
  courses(m,7.439,8.242,59,1.25)
  windowBay(m,0,.085,.063,1.442,2.914,true)
  for(const x of [-2.18,0,2.18])windowBay(m,x,5.606,.064,.487,1.181)
  for(const s of sides) {
    m.box(s*1.954,1.503,.186,.513,3.009,.345,pale)
    m.box(s*1.954,3.007,.263,.743,.272,.563,lime)
    m.box(s*1.954,.297,.26,.719,.611,.49,buff)
    plaque(m,s*2.909,1.728,.072,1.07,1.262,57+s)
  }
  arch(m,0,2.998,.422,1.724,1.715,.489,.389,cream,undefined,0,14)
  m.box(0,5.186,.214,5.298,.23,.513,pale)
  cross(m,0,8.562,.034,1.408)
  m.pop()
}

function court(m:MeshBuilder) {
  terrace(m,[[-26.75,43.403],[-21.851,47.91],[20.713,47.91],[24.608,38.78],
    [24.608,19.089],[-26.75,19.089]],-1.126,.176,0xd6c8b1,buff)
  // Bands in the paving join the church to the opposite panel wall.
  for(const x of [-22.451,-18.928,-12.994,-9.31,-1.796,3.019,7.939,12.991,17.094])
    m.box(x,.178,36.45,.124,.014,19.288,lime)
  for(let j=0;j<9;j++)m.box(-.61,.179,29+j*1.977,43.644,.015,.089,buff)
  m.push(-.379,.174,47.004,PI)
  bank(m,0,.012,.236,39.43,2.615,273)
  for(let i=-9;i<=9;i++)plaque(m,i*2.013,1.526,.394,1.573,1.575,63+i)
  m.pop()
  bank(m,-26.356,.171,34.001,17.835,1.368,117,-PI/2)
  for(let j=0;j<5;j++)cypress(m,-24.964,.17,26.445+3.806*j,7.63+(j%3)*1.866,1020+j)
  bank(m,7.269,.195,37.312,14.203,.507,495)
  m.box(7.269,.472,35.973,14.183,.568,1.884,0x837347)
  for(let i=0;i<=10;i++)flowers(m,.939+i*1.269,.776,36.78,.746,345+i)
  for(const x of [1.992,7.545,12.451])orchard(m,x,.763,35.698,1.723,4350+Math.round(x))
  for(let i=0;i<4;i++) {
    const x=18.646+i%2*3.837,z=33.482+Math.floor(i/2)*6.315
    cypress(m,x,.175,z,8.141+i*.702,271+i)
  }
  for(const x of [-10.83,-.771,15.841])urn(m,x,.176,38.345,574)
}

export function john(m:MeshBuilder) {
  m.push(0,0,0,-PI/2-.366)
  court(m)
  // Way 550508378 repeats part of the larger way. Build the lower wing once.
  m.push(5.119,0,-26.601,.014)
  rangeBlock(m,0,0,16.403,41.456,7.243,[0,10,4,10],2)
  m.pop()
  rangeBlock(m,7.337,9.664,29.67,32.491,11.028,[8,8,6,0],3)
  rangeBlock(m,-5.61,31.516,7.44,12.265,8.547,[0,3,0,3],2)
  gate(m)
  roofLight(m,2.203,11.046,9.451,8.147)
  roofLight(m,14.605,11.046,9.451,8.147)
  for(const z of [-17.336,-36.819])roofLight(m,5.256,7.288,z,8.029)
  rangeBlock(m,19.86,28.739,4.633,6.348,7.679,[1,2,0,2],2)
  nave(m)
  campanile(m,-5.616,22.517,true)
  m.pop()
}
