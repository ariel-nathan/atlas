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
// Bowed stone retaining walls, derived from the staggered contours in
// Interiors, p. 111. Each band catches the light at its outer, western face.
// The wall crests follow broad bands in the source DEM. Keep the original
// hillside below instead of using the interpolated floors of the pavilions.
function terrace(m:M,east:number,start:number,end:number,width:number,sag:number,drift:number,top:number,tail:number,tone:number){
  const n=15
  function row(i:number){
    const t=i/n,z=start+(end-start)*t
    const x=east+t*drift, w=x-width-sag*Math.sin(pi*t)**.72
    const h=top+t*(tail-top)
    const at=(u:number,y:number):V3=>[u,y,z]
    return {a:at(w,-11),b:at(w,h+.12),c:at(w+.72,h+.12),d:at(w+.72,h-.15),
      e:at(x,h),f:at(x,-11)}
  }
  let a=row(0)
  for(let i=0;i<n;i++){
    const b=row(i+1)
    m.quad(a.a,b.a,b.b,a.b,i%3?old:ashlar)
    m.quad(a.b,b.b,b.c,a.c,pale)
    m.quad(a.c,b.c,b.d,a.d,old)
    m.quad(a.d,b.d,b.e,a.e,tone)
    m.quad(a.e,b.e,b.f,a.f,ashlar)
    if(i===0)m.quad(a.a,a.b,a.e,a.f,old)
    if(i===n-1)m.quad(b.f,b.e,b.b,b.a,old)
    a=b
  }
}
function garden(m:M){
  terrace(m,61,78,120,16,5,1,4.6,5.55,gravel)
  terrace(m,64,120,151,10,7,-1,5.55,6.57,0xcaba98)
  terrace(m,69,151,199,15,20,-3,6.57,6.46,gravel)
  terrace(m,38,126,173,20,17,-2,5.97,5.65,0xb8ab90)
  terrace(m,3,76,124,25,21,-4,3.65,3.53,gravel)
  terrace(m,-2,162,209,22,30,-5,2.64,.16,0xb9aa8c)
  // Young planting on the shaded edges of the open terraces.
  for(const [x,z,y,h] of [[-10,84,3.58,5.9],[-8,89,3.56,4.1],[-21,113,3.43,6.31],
                           [39,169,6.41,5.78],[44,165,6.46,4.09],[24,146,5.72,5.4]]){
    sapling(m,x,z,y,h,0x67723e,.84)
  }
  // Thick screens and plinths in the outdoor gallery above the first wall.
  for(const [x,z,w,d] of [[48,88,1.6,1.5],[49,94,1.8,.9],[44.3,98,1.91,1.7],[48,102,3.4,1.24],[52,108,1,2.1]]){
    block(m,x,z,w,d,4.41,5.04+(z-78)*.023,pale)
  }
  deck(m,48,78.91,55,79.7,7.26,ashlar,-4)
  deck(m,53.83,78,55.1,104,7.36,ashlar,-4)
  deck(m,55,78,62,79,7.21,pale,-4)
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
