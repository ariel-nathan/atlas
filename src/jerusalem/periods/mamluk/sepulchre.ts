import type {MeshBuilder as M} from '../../../mesh.ts'
import {
  pi,ink,almond,sand,amber,chalk,cream,pewter,lead,stone,glass,timber,basalt,
  block,panel,rooms,light,shade,arch,arcade,shaft,dome,lathe,door,disc,minaret,course
} from './stone.ts'

function anastasis(m:M) {
  m.push(-16.431,0,-.419)
  m.cylinder(0,5.489,0,18.293,18.293,13.742,24,sand,pi/24)
  m.cylinder(0,12.75,0,14.426,18.626,.94,24,almond,pi/24)
  m.cylinder(0,17.746,0,13.469,13.469,9.051,24,cream,pi/24)
  for(let i=0;i<24;i++) {
    m.push(0,0,0,i*pi/12)
    if(i<3||i>9){
      light(m,0,5.478,18.177,1.86,4.35,ink)
      block(m,2.361,-.69,18.035,.681,12.998,.637,almond)
    }
    if(i%2) {
      shade(m,0,15.069,13.397,2.762,3.587,1.367,ink,0)
      for(const s of [-1,1])panel(m,s*.767,15.261,13.426,.396,3.519,glass)
      arch(m,0,18.656,13.563,2.762,1.367,.244,.204,stone,0,8,0)
    }else block(m,0,13.132,13.42,.714,8.496,.419,almond)
    m.pop()
  }
  m.cylinder(0,21.429,0,13.934,13.879,.288,24,almond)
  m.cylinder(0,21.957,0,14.246,14.034,.791,24,cream)
  m.cylinder(0,22.288,0,13.039,13.044,.145,24,ink)
  // Open timber cone. The annular rim must leave the oculus unobstructed.
  lathe(m,0,22.233,0,[[14.442,0],[14.472,.327],[4.252,10.417],[4.202,10.807],
    [3.937,10.807],[3.923,10.339]],32,0x826959,0x745f52,true)
  for(let i=0;i<16;i++){
    m.push(0,0,0,i*pi/8)
    m.beam([0,22.566,14.484],[0,32.706,4.244],.132,0x665042)
    m.pop()
  }
  m.pop()
}

function belfry(m:M) {
  m.push(-1.719,0,19.157)
  block(m,0,-1.34,0,10.121,16.106,10.419,sand)
  for(const b of [6.16,13.983,14.458])course(m,0,b,0,10.458,10.624,.295,chalk)
  for(let j=0;j<3;j++){
    const b=14.734+7.26*j
    block(m,0,b,0,6.711,6.905,6.711,0x504036)
    for(let i=0;i<4;i++) {
      m.push(0,b,0,i*pi/2)
      m.push(0,0,4.37)
      arcade(m,2,4.038,4.234,1.726,1.129,1.289,stone,6.802)
      block(m,0,-.225,.585,9.39,.456,.428,cream)
      for(const x of [-3.972,0,3.972]){
        block(m,x,-.318,.697,.666,4.629,.48,cream)
        block(m,x,3.984,.718,.938,.256,.78,almond)
      }
      m.pop().pop()
    }
    block(m,0,b+6.784,0,10.576,.467,10.576,sand)
    course(m,0,b+7.045,0,10.517,10.517,.246,chalk)
  }
  // Five levels including the base. The proportions of the lost cap are inferred.
  m.cylinder(0,40.391,0,.21,7.183,7.859,4,pewter,pi/4)
  for(const x of [-4.369,4.369])for(const z of [-4.369,4.369]){
    block(m,x,36.42,z,1.084,.716,1.062,almond)
    m.cylinder(x,37.981,z,.055,.637,1.89,4,chalk,pi/4)
  }
  m.pop()
}

function southernDoors(m:M) {
  m.push(10.082,0,21.551)
  for(const s of [-1,1]) {
    const x=s*3.413
    shade(m,x,.18,.076,4.292,5.2,2.497,amber)
    if(s<0)door(m,x,.18,.119,4.214,5.014)
    else for(let i=0;i<10;i++)panel(m,x,.16+i*.507,.127,4.256,.497,i%3?sand:almond)
    for(let i=0;i<3;i++){
      const z=.191+.123*i
      arch(m,x,5.806,z,4.121+i*.562,2.42+i*.33,.309,.187,i===1?[cream,sand]:stone,0,12,.375)
      for(const side of [-1,1])shaft(m,x+side*(2.237+i*.287),.1,z,.146,5.711,i===1?0xa38169:cream)
    }
    // Abstracted relief on the two carved lintels.
    block(m,x,5.123,.261,4.497,.719,.39,cream)
    for(let k=-4;k<=4;k++) {
      disc(m,x+k*.476,5.48,.469,.201,amber,8)
      disc(m,x+k*.476,5.48,.487,.145,k%2?almond:chalk,6)
    }
    light(m,x,10.586,.082,3.714,5.62,ink)
    for(const side of [-1,1])shaft(m,x+side*2.256,10.43,.247,.179,3.497)
    arch(m,x,13.936,.338,4.514,2.856,.348,.361,[cream,chalk],0,12,.43)
    panel(m,x,10.689,.102,.162,3.926,cream)
    block(m,x,10.301,.16,5.058,.278,.678,almond)
  }
  for(const h of [9.332,17.135,17.731])block(m,0,h,.161,14.344,.325,.573,cream)
  // Raised porch by Calvary, before the nineteenth-century enclosure.
  m.push(10.514,0,3.471)
  block(m,0,-.742,0,5.29,5.302,6.681,sand)
  shade(m,0,.196,3.368,1.82,1.979,1.182,ink)
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    const r=i%2?2.382:2.96
    m.push(0,4.59,r)
    arcade(m,1,i%2?5.84:4.723,2.765,1.893,.575,.642,stone,5.219)
    m.pop().pop()
  }
  block(m,0,9.743,0,5.622,.41,6.891,chalk)
  dome(m,0,10.151,0,2.565,2.583,lead)
  for(let j=0;j<17;j++){
    const h=4.551-j*.257
    block(m,-1.99,0,3.496+j*.368,1.93,h,.372,cream)
    block(m,-2.879,h,3.49+j*.368,.219,.65,.373,sand)
  }
  m.pop().pop()
}

export function sepulchre(m:M) {
  block(m,8.805,-.711,32.252,33.89,.875,24.264,0xcfbea2)
  anastasis(m)
  block(m,10.07,-1.136,.093,14.81,19.176,42.862,almond)
  block(m,14.325,-1.246,-.14,27.9,15.223,22.271,cream)
  block(m,20.925,-1.126,15.497,8.196,14.85,12.036,sand)
  m.cylinder(25.213,5.434,-.144,13.944,13.944,12.73,18,almond,pi/18)
  m.cylinder(25.213,11.972,-.144,8.343,14.277,.811,18,cream,pi/18)
  m.cylinder(25.213,13.93,-.144,8.449,8.449,4.041,12,sand)
  m.cylinder(25.213,16.725,-.144,.121,8.654,1.613,12,pewter)
  for(const a of [.862,pi/2,pi-.862]){
    m.push(25.213,0,-.144,a)
    m.cylinder(0,3.849,13.337,3.71,3.71,9.038,10,sand)
    m.cylinder(0,9.18,13.337,.08,3.993,1.639,10,almond)
    light(m,0,3.914,17.113,1.197,3.079)
    m.pop()
  }
  course(m,10.07,18,.093,15.028,43.058,.49)
  m.cylinder(10.416,20.146,0,8.379,8.379,5.29,16,almond,pi/16)
  for(let j=0;j<16;j++){
    m.push(10.416,0,0,pi*j/8)
    light(m,0,18.894,8.255,1.474,2.922,ink)
    m.pop()
  }
  m.cylinder(10.416,22.68,0,8.615,8.615,.428,16,chalk)
  dome(m,10.416,22.858,0,8.488,7.985,lead,24,8,pewter)
  southernDoors(m)
  belfry(m)
  rooms(m,-5.436,31.792,10.268,15.133,8.646,almond)
  for(let j=-1;j<=1;j++){
    m.push(-.268,0,31.792+j*4.734,pi/2)
    shade(m,0,.22,.041,2.152,2.93,1.515,timber)
    arch(m,0,3.15,.233,2.152,1.515,.271,.236,stone)
    m.pop()
  }
  // Two small surrounding courts. The minaret tops have comparable elevations.
  rooms(m,-24.386,-25.278,22.71,12.521,9.426,cream)
  rooms(m,-7.344,43.86,17.542,8.071,8.377,cream)
  minaret(m,-27.982,-27.881,25.241,3.389)
  minaret(m,-5.77,43.563,25.241,3.475)
  rooms(m,32.223,21.231,14.131,15.131,7.176,almond)
  dome(m,32.223,7.269,21.231,4.267,3.471,sand)
  m.push(25.116,0,21.41,-pi/2)
  light(m,3.057,2.268,.073,1.199,2.386,basalt)
  door(m,6.418,.23,.046,1.731,2.762)
  m.pop()
}

export function muristan(m:M) {
  // Roofed remnant of the southeast hall with three openings to the sky.
  for(let i=0;i<4;i++){
    m.push(10.211,0,9.24+i*7.29)
    arcade(m,4,6.816,3.697,3.092,1.132,1.272,[cream,almond],7.514)
    m.pop()
  }
  block(m,10.211,7.449,20.265,28.387,.564,23.599,almond)
  for(let i=-1;i<=1;i++){
    block(m,10.211+6.816*i,8.006,19.995,2.066,.173,2.074,cream)
    block(m,10.211+6.816*i,8.154,19.995,1.686,.066,1.695,ink)
  }
  for(const [x,z,n,yaw] of [[-3.423,4.916,2,pi/2],[21.778,5.417,4,pi/2],
                             [-17.857,-7.107,2,0],[9.786,-22.583,3,0]]){
    m.push(x,0,z,yaw)
    arcade(m,n,5.663,3.677,2.731,1.129,1.459,[sand,almond])
    m.pop()
  }
  for(let i=0;i<5;i++)for(let j=0;j<4;j++) {
    const h=1.269+.778*((i*39+j*7)%5)
    block(m,-23.636+7.11*i,-.63,-20.51+7.309*j,1.442,h,1.323,sand)
  }
}
