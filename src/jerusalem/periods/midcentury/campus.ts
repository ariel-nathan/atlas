import type {V3} from '../../../mesh.ts'
import type {M} from './stone.ts'
import {ashlar,block,disc,edge,glass,mason,old,pale,panel,pi,shade,smooth,turn} from './stone.ts'

// Ground controls © OpenStreetMap contributors, ODbL 1.0. For the first
// galleries use the 1966 plans and photographs, not the later campus plan.
// All measurements here are east / south of the Shrine, above tangent y=29.
const flags=0xd6c9af, ivory=0xebe4d4, gravel=0xc4b89e, grass=0x899660
const basalt=0x363a3b, concrete=0xbcb6a6, water=0x5e939a
const court=.30, high=6.4, offsetX=117.3045, offsetZ=143.4291

function deck(m:M,w:number,n:number,e:number,s:number,h:number,c=flags,bottom=-5.1){
  block(m,(w+e)/2,(n+s)/2,e-w,s-n,bottom,h,c)
}
function surface(m:M,w:number,n:number,e:number,s:number,y:number,c:number){
  m.quad([w,y,s],[e,y,s],[e,y,n],[w,y,n],c)
}

// A flight rising towards the south. Only risers and treads above the
// podium are needed. Exposed ends meet solid parapets or retaining walls.
function steps(m:M,x:number,z:number,w:number,run:number,lo:number,hi:number,count:number){
  for(let j=0;j<count;j++){
    const a=z+run*j/count,b=z+run*(j+1)/count
    const y=lo+(hi-lo)*j/count,t=y+(hi-lo)/count
    m.quad([x+w/2,y,a],[x-w/2,y,a],[x-w/2,t,a],[x+w/2,t,a],ashlar)
    surface(m,x-w/2,a,x+w/2,b,t,j%2?flags:pale)
  }
}

function sapling(m:M,x:number,z:number,y:number,h:number,tone:number,broad=1){
  smooth(m,()=>{
    m.push(x,y,z)
    m.cylinder(0,.21*h,0,.104,.16,.54*h,4,0x70593f)
    const r=h*broad
    turn(m,[[.02,.29*h],[r*.29,.46*h],[r*.26,.81*h],[0,h]],6,tone,0x647340)
    m.pop()
  })
}

// Polished shoulder and flared lip. The dark aperture is 6 ft 3 in across.
function fountain(m:M){
  deck(m,-15.51,-15.51,15.51,15.51,.56,0x9b9382,.29)
  smooth(m,()=>{
    const section:[number,number][]=[
      [9.94,.51],[10.49,1.08],[10.78,1.86],[10.73,2.47],[10.36,3.21],
      [9.69,3.95],[8.31,4.71],[6.55,5.32],[4.53,5.88],[3.25,6.43],
      [2.31,7.05],[1.81,7.65],[1.69,8.1],[1.86,8.48],[2.22,8.74],
      [2.31,8.98],[2.12,9.12],[.9525,9.12],[.9525,8.74]]
    surface(m,-14.97,-14.97,14.97,14.97,.61,water)
    turn(m,section,44,0xf0f0e9,0xe8e9e2)
    disc(m,0,0,.954,8.64,8.76,glass,16)
    for(const i of [4,7,10]){
      const [r,h]=section[i],[u,y]=section[i+1]
      turn(m,[[r+.018,h+.008],[.961*r+.039*u+.018,.961*h+.039*y+.008]],44,0xd3d8d4)
    }
    // Fine static arcs from the wet edge to the tiled shoulder.
    for(let i=0;i<12;i++){
      m.push(0,0,0,pi*i/6)
      const p=(t:number,d:number):V3=>[d,.64+10.82*t-6.26*t*t,13.8-6.45*t]
      for(let j=0;j<6;j++){
        const a=j/6,b=(j+1)/6
        m.quad(p(a,-.042),p(a,.042),p(b,.042),p(b,-.042),0xafd3d4)
        m.quad(p(b,-.042),p(b,.042),p(a,.042),p(a,-.042),0x95bdc1)
      }
      m.pop()
    }
  })
  for(let j=0;j<4;j++){
    m.push(0,0,0,j*pi*.5)
    deck(m,-15.52,14.96,14.96,15.52,.82,pale,.55)
    for(let i=0;i<14;i++)surface(m,-15.48+2.17*i,14.95,-13.35+2.17*i,15.54,.836,i%3?ivory:flags)
    m.push(15.08,0,15.08,.785)
    block(m,0,0,1.62,.91,.34,1.23,pale)
    m.pop()
    m.pop()
  }
}

function sunkenPatio(m:M){
  // The stair lies behind the slab. Its west face is dark and unbroken
  // from the pool. The door is visible only from inside the patio.
  deck(m,21.35,-13.4,36.1,6,-4.14,flags)
  deck(m,21.945,-9.1,23.775,9.1,8.05,basalt,-4.14)
  deck(m,21.75,-13.6,36.5,-12.64,1.05,pale)
  deck(m,35.5,-13,36.15,16,.92,pale)
  deck(m,21.76,-13.54,23.73,-9.1,.98,ashlar)
  deck(m,21.76,9.1,25.14,16,.89,ashlar)
  deck(m,23.74,6,25.08,10,.89,ashlar)
  deck(m,34.23,6,35.65,16,.89,ashlar)
  steps(m,29.65,6,9.19,10,-4.14,court,25)
  smooth(m,()=>{
    for(const side of [-1,1]){
      m.push(22.86+side*.93,0,0,side*pi/2)
      for(let i=0;i<6;i++)for(let j=0;j<5;j++){
        panel(m,(i-2.5)*3.015,.44+j*1.49,.01,2.997,1.47,(i+j*3)%4?0x393d3d:0x414443)
      }
      m.pop()
    }
    m.push(23.81,0,-2.16,pi*.5)
    panel(m,0,-4.12,0,3.68,3.65,shade)
    for(let i=-5;i<=5;i++)panel(m,i*.32,-4.06,.04,.14,3.51,0x927345)
    m.pop()
    m.push(35.46,0,-3.1,-pi*.5)
    for(let i=-3;i<=3;i++)panel(m,i*2.33,-4.04,0,2.17,3.55,i%3?glass:shade)
    m.pop()
  })
}

function meditationWalk(m:M){
  // On the west side a long wall with three open views leads back to
  // the southern terrace. The exact route of the return is uncertain.
  deck(m,-30.5,-24.5,-26,33,.19,gravel)
  for(const [a,b] of [[-24.5,-15],[-10.8,-1],[3.2,13],[17.2,33]]){
    deck(m,-30.6,a,-29.92,b,2.87,ashlar)
    deck(m,-30.71,a,-29.78,b,3.01,edge,2.87)
  }
  for(const z of [-15,-1,13])deck(m,-30.6,z,-29.92,z+4.2,.81,old)
  deck(m,-26.36,-24.45,-25.81,24,1.87,pale)
  deck(m,-30.5,-24.55,-26,-23.91,2.73,old)
}

export const shrine=mason(m=>{
  deck(m,-26,-24.5,21.98,32,court)
  deck(m,21.91,-24.5,36.1,-13.32,court)
  deck(m,21.91,15.96,36.1,32,court)
  deck(m,36.05,-24.5,88,32,court)
  for(let j=0;j<20;j++){
    const x=-25.7+j*5.65
    surface(m,x,21.8,x+.042,31.92,.313,old)
    surface(m,x,-24.45,x+.042,-20,.313,old)
  }
  fountain(m)
  sunkenPatio(m)
  meditationWalk(m)
  // A few trees beside the circular group of four stone benches, and
  // young planting in the much wider lawn on the entrance side.
  smooth(m,()=>surface(m,-25.74,-18.94,-17.68,19.5,.34,grass))
  disc(m,-21.7,1,3.81,.33,.46,flags,16)
  for(let i=0;i<4;i++){
    m.push(-21.7,0,1,i*pi*.5)
    block(m,0,2.48,3.23,.71,.46,.91,edge)
    m.pop()
  }
  smooth(m,()=>surface(m,37.2,-19.4,74.79,20.53,.35,grass))
  for(const [x,z,h] of [[-22,-14,5.31],[-20,-8,6.9],[-23,10,5.8],[-21,15,5.07]]){
    sapling(m,x,z,.32,h,0x4f663c,.43)
  }
  for(const [x,z,h] of [[45,-5,4.8],[55,9,5.76],[60,14,4.3],[65,-6,5.93],[69,4,6.75],[53,-8,5.4],[46,12,6.4]]){
    sapling(m,x,z,.32,h,0x798149)
  }
  deck(m,36.16,-19.4,37.16,20.51,.87,pale,.28)
  deck(m,74.78,-19.4,75.45,20.51,.67,pale,.29)
})

// The upper plaza sits on the shoulder of the hill. Preserve the fall
// towards the grove and the outer flanks instead of grading the entire
// compound to the height of the entrance. Coordinates are relative to the
// museum landmark, whereas the architectural drawing uses the Shrine.
function profile(x:number,z:number){
  const spine=Math.max(0,Math.min(5.9,(z-55)*.064))-Math.max(0,z-216)*.074
  return spine-Math.max(0,65-x)*.084-Math.max(0,x-119)*.061
}
export function galleryFooting(east:number,south:number){
  return profile(east+offsetX,south+offsetZ)-5.9
}

// The corner of each umbrella is high. Four folded quadrants drain to
// the single center column. Base module 1.4 m, structural span 11.2 m.
const span=11.2
function shell(m:M,x:number,z:number,y:number){
  m.push(x,y,z)
  const d=5.585
  for(let k=0;k<4;k++){
    m.push(0,0,0,k*pi*.5)
    m.tri([0,0,0],[0,.09,d],[d,.41,d],k%2?ivory:0xcfc8b9)
    m.tri([0,0,0],[d,.41,d],[d,.09,0],k%2?0xddd6c7:0xd5cfc2)
    panel(m,0,-.15,d,11.17,.24,ivory)
    m.tri([-d,.09,d],[0,.09,d],[-d,.41,d],ivory)
    m.tri([0,.09,d],[d,.09,d],[d,.41,d],ivory)
    m.pop()
  }
  m.pop()
}

// Smooth clerestory inset between a pale stone box and concrete roof.
// Lift some northern rooms above a deeply shaded glazed lower storey.
function pavilion(m:M,x:number,z:number,n:number,k:number,floor:number,h:number){
  const w=n*span,d=k*span,y=floor+h
  block(m,x,z,w-2.52,d-2.52,-6.62,floor+.17,old)
  block(m,x,z,w-1.26,d-1.26,floor+2.27,y-1.14,0xd6c6a9)
  smooth(m,()=>{
    block(m,x,z,w-2.06,d-2.06,y-1.14,y-.03,glass)
    block(m,x,z,w-2.1,d-2.1,floor+.17,floor+2.32,shade)
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){
      shell(m,x+(i+.5-n/2)*span,z+(j+.5-k/2)*span,y)
    }
  })
  for(let j=0;j<4;j++){
    m.push(x,0,z,j*pi/2)
    const count=j%2?k:n, face=(j%2?w:d)*.5
    for(let i=0;i<count;i++){
      const u=(i+.5-count*.5)*span
      panel(m,u,floor+.28,face-.99,span-2.46,1.92,glass)
      for(const dx of [-3.2,0,3.2])panel(m,u+dx,floor+.2,face-.94,.17,2.07,pale)
    }
    m.pop()
  }
}

function passage(m:M,x:number,z:number,w:number,d:number,t:number){
  block(m,x,z,w-.38,d-.38,-5.4,t-3.01,ashlar)
  block(m,x,z,w-.39,d-.39,t-3.01,t-.33,glass)
  block(m,x,z,w,d,t-.33,t,concrete)
  for(const side of [-1,1]){
    m.push(x,0,z,side*pi/2)
    for(let i=1;i<d/3.35;i++)panel(m,-d/2+i*3.35,t-3.01,w*.5-.13,.14,2.69,edge)
    m.pop()
  }
}

function approach(m:M){
  // Five short flights alternate with long landings, beginning at the
  // lower east lawn. The side strips close each stair above the slope.
  for(let i=0;i<5;i++){
    const a=32+i*22.4, lo=court+1.22*i, hi=lo+1.22
    deck(m,74.1,a,85.9,a+11,lo,flags,-2)
    steps(m,80,a+11,11.8,3.5,lo,hi,7)
    deck(m,74.1,a+14.5,85.9,a+22.4,hi,flags,-2)
    // Break the western parapet beside the lower garden path and again
    // where the outdoor gallery meets the fourth landing.
    function parapet(x:number,n:number,s:number){
      block(m,x,(n+s)/2,1.34,s-n,-2,hi+.24,pale)
      block(m,x,(n+s)/2,1.37,s-n,hi+.24,hi+.35,edge)
    }
    parapet(86.55,a,a+22.4)
    if(i===0||i===3){
      const n=i===0?35.9:115.7
      parapet(73.45,a,n)
      parapet(73.45,n+4.2,a+22.4)
    }else parapet(73.45,a,a+22.4)
  }
  deck(m,71.21,35.9,74.1,40.1,court,flags,-2)
  deck(m,61.7,115.7,74.1,119.9,5.29,gravel,-2)
  deck(m,71.5,144,113.5,184,high,flags,-2.1)
  deck(m,113.47,152,127,177,high,flags,-2.1)
  deck(m,113.47,177,117.03,184,high,flags,-2.1)
  deck(m,66.47,168,71.58,173,6.53,gravel,-2.1)
  for(let i=0;i<8;i++)surface(m,71.7,145.8+5*i,113.39,145.86+5*i,high+.018,old)
  for(let i=0;i<8;i++)surface(m,75.6+5*i,144.4,75.65+5*i,183.9,high+.016,old)
  deck(m,88,177,103,181,high+.43,pale,high)
  smooth(m,()=>deck(m,88.25,177.24,102.75,180.77,high+.47,water,high+.42))
}

function wings(m:M){
  // Interiors, October 1966, pp. 108–111. Northern archaeology wing.
  for(const args of [
    [105.4,66.4,2,2,1.19,8.09],[105.4,105.6,1,2,4.43,6.72],
    [138.1,94.4,1,1,1.93,9.59],[143.7,105.6,1,1,2.5,8.63],
    [132.5,111.2,1,1,3.98,8.64],[149.3,128,1,1,3.52,8.63],
    [132.5,128,1,1,4.88,7.78],[143.7,144.8,1,1,4.59,8.17],
    [116.4,143.2,1,1,5.74,6.9],
    // Southern art wing, beginning with the taller central group.
    [126.9,189.6,2,2,5.84,13],[149.3,195.2,1,1,4.66,9.21],
    [154.9,212,1,1,4.27,7.68],[143.7,212,1,1,4.62,8.27],
    [149.3,223.2,1,1,3.85,9.02],[138.1,223.2,1,1,4.49,8.23],
    [149.3,256.8,1,1,1.58,7.68],[132.5,262.4,1,1,2.35,7.58]
  ]){
    const [x,z,n,k,base,h]=args
    pavilion(m,x,z,n,k,base,h)
  }
  // Offset roof cells stand above a lower network of enclosed galleries.
  for(const [x,z,w,d,h] of [
    [98.3,86,6.61,19.7,6.07],[121.44,100.8,23.19,10.75,8.34],
    [132.55,119.36,10.47,6.41,9.69],[141.35,127.41,7.11,9.28,8.96],
    [141.68,136.57,5.67,7.19,9.04],[128.61,145.1,34.14,8.28,10.65],
    [126.59,163.47,10.45,33.24,11.36],[141.05,188.55,16.4,8.31,10.37],
    [148.78,204.19,9.34,6.54,9.33],[141.6,239.86,19.14,23.45,8.94],
    [140.58,255.91,8.34,9.62,7.38]
  ])passage(m,x,z,w,d,h)
}
// The gallery columns register the staggered arcs in Interiors, October
// 1966, p. 111. Ashton counts five. Three reach the edge of the garden,
// two sit farther up the slope. The smaller screen court is distinct.
// Each section runs left to right, increasing east. Gravel meets the foot
// of the next retaining wall, or continues directly when its rise is zero.
// Heights are estimates in the same frame as the two courts above.
//
// South | west x,top | middle x,base,rise | upper x,base,rise | court and east y
const sections=[
  [ 65,-18, .82,    5,2.05,0,   23.5,2.74,0,   .38,.47],
  [ 71,-24,1.12,    5,3.12,0,   23.5,3.93,0,  3.23,1.2],
  [ 78,-29, .86,    5,3.59,0,   23.5,4.33,0,  4.4,1.44],
  [ 83,-37,1.33,    5,3.48,0,   23.5,4.45,0,  4.49,1.79],
  [ 90,-43,1.85,    5,3.61,0,   23.5,4.58,0,  4.62,2.23],
  [ 96,-46.6,2.14,  5,3.72,0,   23.5,4.7,0,   4.74,2.7],
  [103,-47.8,2.21,  4,3.78,0,   23.5,4.86,0,  4.91,3.16],
  [110,-46.8,1.98,  2,3.72,0,   23.5,5,0,     5.08,3.52],
  [116,-43,1.67,    0,3.55,0,   23.5,5.15,0,  5.25,4.24],
  [120,-40,1.35,   -2,3.47,0,   23.5,5.28,0,  5.33,4.62],
  [124,-35, .89,   -4,3.28,0,     24,5.29,0,  5.48,4.58],
  [128,-29, .39, -5.4,3.05,0,   24.8,5.36,0,  5.73,4.74],
  [132,-31, .11,  -10,2.51,.8,    26,5.42,0,  5.97,5.03],
  [137,-34,-.32,  -14,1.98,1.61,  28,5.44,0,  6.18,5.46],
  [142,-37,-.84,-16.1,1.6,2.31,   30,5.55,0,  6.32,5.86],
  [147,-40,-1.55,-16.9,1.3,2.67,  31,5.6,0,   6.44,6.34],
  [151,-42,-2.12,-16.4,1.22,2.62, 32,5.56,0,  6.53,6.4],
  [154,-44,-2.62,-15.5,1.26,2.41, 33,5.42,0,  6.57,6.4],
  [157,-45.7,-3.16,-14,1.36,2.04,29.7,5.19,.62,6.58,6.4],
  [160,-47,-3.38,-12.1,1.47,1.61,28.1,4.98,1.08,6.59,6.4],
  [164,-53,-3.11, -9,1.76,.79,    27,4.86,1.37,6.6,6.4],
  [167,-56,-2.77,-5.4,2.11,0,   26.9,4.78,1.48,6.61,6.4],
  [171,-59,-2.56, -4,2.02,0,    27.5,4.75,1.41,6.6,6.4],
  [175,-60.8,-2.52,-3,1.92,0,   30.2,4.79,.72,6.58,6.4],
  [178,-61.6,-2.59,-2,1.83,0,     33,4.98,0,  6.57,6.4],
  [182,-61.8,-2.72,-1,1.73,0,     34,4.98,0,  6.55,6.4],
  [188,-60.4,-3,    0,1.61,0,     35,4.9,0,   6.47,6.44],
  [194,-57.2,-3.48, 1,1.43,0,     36,4.7,0,   6.33,6.36],
  [199,-52,-4.35,   2,1.33,0,     37,4.56,0,  6.13,6.21],
  [203,-47,-5.43,   3,1.62,0,     38,4.46,0,  6.01,6.12],
  [215,-30,-3.45,   7,1.36,0,     39,4.28,0,  5.72,5.84],
  [227,-15,-2.18,  11,1.21,0,     40,4.03,0,  5.27,5.43],
  [241, -2,-1.38,  16,1.13,0,     41,3.62,0,  4.74,4.88],
  [250,  4,-1.17,  19,1.14,0,     42,3.23,0,  4.32,4.46],
  [257, .2,-.53,   20, .96,0,     42,2.88,0,  3.91,4.01],
  [264,-2.5,-.27,  21, .82,0,     42,2.51,0,  3.51,3.62],
  [270,-3.6,-.22,  22, .68,0,     42,2.12,0,  3.05,3.21],
  [276,-2.1,-.39,  23, .39,0,     42,1.66,0,  2.58,2.73],
  [282, 1.4,-.76,  24, .03,0,     42,1.09,0,  2.02,2.18],
  [288, 7.5,-1.23, 26,-.56,0,     42, .49,0,  1.31,1.43],
  [294,16.3,-2.09, 29,-1.3,0,     43,-.22,0,   .49,.63],
  [298, 25,-2.99,  34,-2.06,0,    45,-.91,0,  -.12,-.01],
  [304, 29,-3.93,  40,-2.79,0,    48,-2.15,0,-1.64,-1.35]
]

// Join one section to the next across the entire garden. The low and
// high points of an inner wall coincide at either end, giving a continuous
// gravel ramp round it. Only the exposed, downhill side receives stone.
function garden(m:M){
  const outer=(z:number)=>z>=78&&z<=128||z>=160&&z<=203||z>=250&&z<=298
  const soil=0xaf995f, capstone=0xd5be93, grit=0xd6c9af
  function row([z,w,top,x,lo,step,u,base,rise,h,end]:number[]){
    const at=(a:number,b:number):V3=>[a,b,z]
    const west=at(w,top),mid=at(x,lo),upper=at(u,base)
    // A cap and face terminate in one shared vertex at the spring of
    // each arc. This keeps the adjoining gravel strip watertight.
    const rim=at(w+.65,top+.04)
    const landing=at(step?x+.59:x,lo+step),high=at(rise?u+.62:u,base+rise)
    const edgeX=z<145?72.95:z<=184?71.62:69.5
    // Ease both outer edges down into the surrounding slope. On the
    // east the pavement and edge of the stair conceal the upper seam.
    const apron=outer(z)?at(w-1.28,top-7.2):at(w-3.8,top-1.94)
    const heel=at(edgeX+3,end-1.1)
    function path(a:V3,b:V3,d:number){
      const t=d/(b[0]-a[0])
      return at(b[0]-d,b[1]+t*(a[1]-b[1]))
    }
    return {apron,west,rim,mid,landing,upper,high,heel,
      lowBrow:at(step?x+.24:x,lo+step),topBrow:at(rise?u+.24:u,base+rise),
      pathA:path(rim,mid,5.6),pathB:path(rim,mid,3),
      pathC:path(landing,upper,5.78),pathD:path(landing,upper,3.1),
      court:at(62,h),edge:at(edgeX,end)}
  }
  let a=row(sections[0])
  for(let i=1;i<sections.length;i++){
    const b=row(sections[i]),z=(b.west[2]+a.west[2])/2
    const join=(p:keyof typeof a,q:keyof typeof a,c:number)=>m.quad(a[p],b[p],b[q],a[q],c)
    const face=i%3===1?0xb59870:0xbda179
    join('apron','west',outer(z)?face:soil)
    join('west','rim',outer(z)?capstone:soil)
    join('rim','pathA',0xc2b494)
    join('pathA','pathB',grit)
    if(z>128&&z<167){
      join('pathB','mid',0xbeb08e)
      join('mid','lowBrow',face)
      join('lowBrow','landing',capstone)
    }else join('pathB','landing',0xbeb08e)
    join('landing','pathC',gravel)
    join('pathC','pathD',grit)
    if(z>154&&z<178){
      join('pathD','upper',0xc6b99d)
      join('upper','topBrow',face)
      join('topBrow','high',capstone)
    }else join('pathD','high',0xc6b99d)
    join('high','court',z<122?flags:0xcabb9c)
    join('court','edge',z<115?0xa9a071:0xc8b998)
    if(z>184)join('edge','heel',soil)
    a=b
  }
  // A small number of young olives on the open gravel. Taller crowns
  // must not be mistaken for gallery roofs when grading the hillside.
  for(const [x,z,y,h] of [[-13,91,2.78,4.27],[-21,111,2.49,4.67],
                           [-31,181,-.73,5.07],[18,198,2.41,4.52]]){
    sapling(m,x,z,y,h,0x79804f,1.14)
  }
  // Larger bases on the open slope, small plinths in the screen court.
  for(const [x,z,w,d,h] of [[-18,103,5.8,4.8,3.62],[8,152,4.3,4.2,5.39],
      [-38,176,4.75,5.4,-.24],[10,258,5.42,4.22,.91],
      [55,200,9.3,10.1,6.64],[48,216,9.1,9.3,5.88],[53,228,10.7,10.5,5.74],
      [34,88,1.6,1.5,4.97],[48,92,1.8,.9,5.08],[37,99,1.91,1.7,5.19],
      [45,106,3.4,1.24,5.39],[32,113,1,2.1,5.59]]){
    block(m,x,z,w,d,h-2,h,pale)
  }
  deck(m,24.74,77.91,59.3,78.7,7.57,ashlar,-4)
  deck(m,24.65,78,25.4,118.6,7.76,ashlar,-4)
  deck(m,53.83,78,55.1,99,7.36,pale,-4)
  // Curved screen distinct from the earth-retaining bows farther west.
  function screen(i:number,r:number,y:number):V3{
    const angle=.22*(i-3.5)
    return [58-r*Math.cos(angle),y,120+r*Math.sin(angle)]
  }
  for(let i=0;i<7;i++){
    const a=screen(i,9.64,4.1),b=screen(i,9.64,7.62),c=screen(i,8.96,7.62),d=screen(i,8.96,4.1)
    const e=screen(i+1,9.64,4.1),f=screen(i+1,9.64,7.62),g=screen(i+1,8.96,7.62),h=screen(i+1,8.96,4.1)
    m.quad(a,e,f,b,ashlar)
    m.quad(b,f,g,c,pale)
    m.quad(c,g,h,d,ashlar)
    if(i===0)m.quad(a,b,c,d,old)
    if(i===6)m.quad(e,h,g,f,old)
  }
  for(let i=0;i<3;i++){
    const z=83.7+i*7.72
    deck(m,57.21,z,61.03,z+.83,5.67+i*.18,ashlar,-3.9)
  }
}

export const galleries=mason(m=>{
  m.push(-offsetX,-5.9,-offsetZ)
  approach(m)
  wings(m)
  garden(m)
  m.pop()
})
