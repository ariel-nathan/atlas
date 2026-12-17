import type {MeshBuilder as M,V3} from '../../../mesh.ts'
import {cottonBase,cottonStreet,hallEast,hallWest,hallLength,hallTop,highSill,lowSill} from './survey.ts'
import {
  pi,almond,sand,cream,chalk,red,basalt,rose,amber,timber,ink,jade,stone,striped,
  block,panel,rooms,grille,light,disc,arch,shade,dome,cells,medallion,portal
} from './stone.ts'

/** Barrel vault open at each crown. Intrados and outer masonry are separate
 * faces. End frames and reveals matter when looking along the passage. */
function barrel(m:M,w:number,b:number,h:number,d:number,n:number) {
  const pitch=d/n
  const p=(k:number,z:number,y=0):V3=>{
    const a=k*pi/7
    return [-Math.cos(a)*w/2,b+h*Math.sin(a)+y,z]
  }
  for(let k=0;k<7;k++){
    function span(a:number,e:number) {
      m.quad(p(k,e),p(k+1,e),p(k+1,a),p(k,a),k%2?almond:cream)
      m.quad(p(k,a,-.226),p(k+1,a,-.226),p(k+1,e,-.226),p(k,e,-.226),sand)
    }
    if(k===3){
      const slot=pitch*.14
      for(let j=0;j<=n;j++) {
        const z=j*pitch-d/2
        span(j?z-pitch/2+slot:z,j<n?z+pitch/2-slot:z)
        if(j===n)break
        for(const s of [-1,1]){
          const a=z+pitch/2+slot*s,u=p(k+1,a)
          const x=u[0],y=u[1]
          m.quad([x*s,y-.29,a],[x*s,y+.137,a],[-x*s,y+.137,a],[-x*s,y-.29,a],sand)
          m.quad([x*s,y+.137,a],[-x*s,y+.137,a],[-x*s,y+.137,a+s*.18],[x*s,y+.137,a+s*.18],chalk)
          const f=z+pitch/2
          m.quad([s*x,y-.26,f+slot*s],[s*x,y+.136,f+slot*s],[s*x,y+.136,f-slot*s],
                 [s*x,y-.26,f-slot*s],almond)
        }
      }
    }else span(-d/2,d/2)
    for(const s of [-1,1]){
      const a=s<0?k+1:k,t=k*2+1-a
      m.quad(p(a,s*d/2,-.23),p(t,s*d/2,-.23),p(t,s*d/2),p(a,s*d/2),stone[k%4])
    }
    // The projecting transverse ribs suggest successive bays without
    // thickening the full length of this shell.
    for(let j=1;j<n;j++){
      const a=j*pitch-d/2
      m.quad(p(k,a-.105,-.277),p(k+1,a-.105,-.277),p(k+1,a+.105,-.277),p(k,a+.105,-.277),cream)
    }
  }
}

function cottonPortal(m:M,east:boolean) {
  const height=east?14.58:10.611
  for(const s of [-1,1]){
    if(east)block(m,s*5.395,-3.063,-3.778,4.96,height+3.063,7.56,cream)
    else block(m,s*5.71,-1,-1.256,5.59,height+1,2.55,cream)
    for(let j=0;j<12;j++){
      block(m,3.215*s,.41*j,.142,.575,.413,.426,striped[j%4])
      if(east)block(m,6.509*s,.704*j,.064,2.627,.352,.248,j%2?basalt:red)
    }
  }
  arch(m,0,4.891,.202,5.78,2.495,.517,2.779,striped,height-.2,12)
  for(const s of [-1,1]) {
    block(m,s*3.181,4.871,-1.271,.56,height-4.897,2.613,almond)
    block(m,s*4.96,-.21,.437,.72,height+.159,.784,almond)
    block(m,s*5.563,-.19,.347,.161,height+.11,.354,basalt)
    block(m,s*4.543,.21,.903,.256,height-.28,.226,chalk)
  }
  block(m,0,height-.299,east?-3.207:-.782,east?16.013:17.294,.509,east?8.749:3.9,chalk)
  if(east){
    for(const s of [-1,1]){
      arch(m,s*3.181,7.421,.503,2.351,1.641,.319,.366,striped,0,8,.18)
      for(const y of [9.714,12.58])medallion(m,s*6.873,y,.209,.797,red)
      block(m,s*4.249,-.21,.489,.448,8.612,.549,chalk)
    }
    // Five receding tiers under a projecting pointed hood.
    cells(m,0,8.348,.208,8.381,.825,5)
    arch(m,0,7.223,1.287,8.471,5.626,.546,.479,striped,0,16)
    arch(m,0,7.308,1.361,9.643,6.082,.216,.453,[amber,chalk],0,16)
    block(m,0,13.744,.687,10.693,.363,1.504,amber)
    for(let j=-7;j<=7;j++)panel(m,j*.626,13.797,1.448,.467,.233,cream)
    for(let i=-8;i<=8;i++)block(m,.908*i,height+.164,.384,.544,.481,.511,cream)
  }else{
    block(m,0,4.875,-1.169,5.848,2.929,2.531,almond)
    for(let j=0;j<7;j++) {
      const x=(j-3)*.875
      block(m,x,4.867,.152,.876,.696,.32,striped[j%4])
      panel(m,x+.44,5.087,.318,.265,.264,striped[j%4])
    }
    arch(m,0,5.543,.496,5.829,1.951,.353,.33,[basalt,chalk])
    arch(m,0,5.108,.889,8.294,4.671,.389,.49,[cream,sand])
    disc(m,0,8.644,.171,.92,basalt,16)
    disc(m,0,8.644,.204,.663,jade,16)
  }
}

// Seen from the west, each riser is followed by a level tread. The two
// eastern flights sit on opposite sides of the landing under the portal.
function flight(m:M,z:number,base:number,count:number,rise:number,r:number,step:number,ends=false){
  for(let j=0;j<count;j++){
    const a=z+j*step,b=a+step,y=base+j*rise,h=y+rise
    m.quad([r,y,a],[-r,y,a],[-r,h,a],[r,h,a],j%3?sand:almond)
    m.quad([-r,h,b],[r,h,b],[r,h,a],[-r,h,a],j%3?cream:chalk)
    if(ends){
      m.quad([r,base-.21,b],[r,base-.21,a],[r,h,a],[r,h,b],sand)
      m.quad([-r,base-.21,a],[-r,base-.21,b],[-r,h,b],[-r,h,a],almond)
    }
  }
}

// The easternmost bay has a groined intrados. The two vaults intersect on
// the diagonals. The narrow end arches close the gap above the barrel.
function gateChamber(m:M) {
  const point=(i:number,j:number):V3=>{
    const u=i/4,v=j/4
    return [2.951*u,5.81+1.683*Math.sqrt(1-Math.max(u*u,v*v)),-11.205+3.645*v]
  }
  for(let i=-4;i<4;i++)for(let j=-4;j<4;j++){
    const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1)
    if(i+j===-1)m.quad(b,c,d,a,cream)
    else m.quad(a,b,c,d,almond)
  }
  // Close the upper face looking into the street and the back of the hood.
  block(m,0,7.484,-11.205,6.032,2.086,7.29,sand)
  for(const s of [-1,1]){
    block(m,s*5.383,-3.062,-11.2,4.973,12.61,7.3,almond)
    block(m,s*2.24,-.196,-6.792,1.108,4.13,1.535,cream)
  }
  block(m,0,3.88,-6.792,5.974,3.681,1.535,almond)
  block(m,0,3.77,-6.052,3.921,.281,.251,chalk)
  for(let i=-3;i<=3;i++){
    block(m,i*.526,4.069,-5.994,.522,.37,.181,i%2?basalt:cream)
  }
  block(m,0,7.544,-4.131,6.015,6.83,7.059,sand)
  function shoulder(i:number,z:number):V3{
    const t=i*pi/7
    return [-2.986*Math.cos(t),2.01+3.681*Math.sin(t),z]
  }
  for(let i=0;i<7;i++){
    const a=shoulder(i,-14.853),b=shoulder(i+1,-14.853)
    m.quad(b,a,[a[0],9.563,a[2]],[b[0],9.563,b[2]],almond)
    m.quad(a,b,[b[0],5.816,b[2]],[a[0],5.816,a[2]],cream)
  }
}

function cottonStairs(m:M) {
  const west=lowSill-cottonBase,market=hallTop-cottonBase,gate=highSill-cottonBase,court=739-cottonBase
  flight(m,-98.14,cottonStreet-cottonBase,4,.18,2.905,.36,true)
  block(m,0,west-1.26,-95.45,5.879,1.26,2.5,cream)
  // The inner stair rises to a landing beneath the arch. Tread widths and
  // bench profiles are illustrative. Al-Umari describes the lateral seats.
  flight(m,hallEast,market,10,.205,2.913,.48)
  block(m,0,-.655,-5.025,5.958,gate+.655,10.05,almond)
  // Wilson's 1:500 ground plan shows the court approached on three sides.
  // The landings wrap round the foot of the stair, with stone seats inside.
  block(m,0,-.655,.6,7.691,gate+.655,1.22,almond)
  for(let j=0;j<10;j++){
    const a=1.21+.44*j,b=a+.44,r=3.845+.385*j,t=r+.385
    const y=gate+j*.205,h=y+.205,col=j%3?cream:chalk
    m.quad([r,y,a],[-r,y,a],[-r,h,a],[r,h,a],sand)
    m.quad([-t,h,b],[t,h,b],[r,h,a],[-r,h,a],col)
    m.quad([r,y,0],[r,y,a],[r,h,a],[r,h,0],almond)
    m.quad([r,h,0],[r,h,a],[t,h,b],[t,h,0],col)
    m.quad([-r,y,a],[-r,y,0],[-r,h,0],[-r,h,a],almond)
    m.quad([-r,h,a],[-r,h,0],[-t,h,0],[-t,h,b],col)
  }
  block(m,0,-.521,7.805,21.8,court+.569,4.39,cream)
  for(const s of [-1,1]){
    block(m,s*9.296,-.526,2.804,3.202,court+.568,5.612,almond)
    block(m,s*2.612,gate-.026,-1.94,.697,.461,3.774,sand)
    block(m,s*2.612,gate+.431,-1.94,.798,.127,3.83,chalk)
  }
}

export function cotton(m:M) {
  // Gate depth and both street ends are referenced to the eastern façade.
  cottonStairs(m)
  m.push(0,highSill-cottonBase,0)
  cottonPortal(m,true)
  gateChamber(m)
  m.pop()
  m.push(0,lowSill-cottonBase,-96.7,pi)
  cottonPortal(m,false)
  m.pop()
  const rise=hallTop-lowSill,slope=Math.atan2(rise,hallLength),length=Math.hypot(hallLength,rise)
  m.push(0,(lowSill+hallTop)/2-cottonBase,(hallEast+hallWest)/2,0,-slope)
  block(m,0,-1.174,0,6.071,1.174,length,almond)
  barrel(m,5.968,4.062,3.681,length,30)
  const pitch=length/30
  for(const s of [-1,1]){
    block(m,s*5.595,-1.411,0,5.392,6.965,length,almond)
    block(m,s*5.563,5.518,0,5.674,.194,length+.1,cream)
    for(let i=0;i<30;i++) {
      m.push(2.892*s,0,(i-14.5)*pitch,-s*pi/2)
      shade(m,0,.143,.034,2.499,2.51,.962,i%4?timber:ink,.2,6)
      panel(m,0,.221,.051,2.427,2.25,i%3?0x513329:0x372e28)
      for(const j of [-1,1]) {
        panel(m,j*.986,.323,.079,.265,2.223,amber)
        panel(m,j*.986,.818,.084,.288,.069,basalt)
        panel(m,j*.986,2.016,.084,.288,.069,basalt)
      }
      if(!(i%6))medallion(m,0,3.337,.095,.22)
      // Only the projecting faces of the stringcourse are visible.
      panel(m,0,2.693,.249,2.591,.153,cream)
      m.quad([-1.295,2.693,.012],[1.295,2.693,.012],[1.295,2.693,.249],[-1.295,2.693,.249],sand)
      m.pop()
    }
  }
  m.pop()
  // Keep the adjacent bath roof level while the covered street descends.
  m.push(0,hallTop-cottonBase-.395,(hallEast+hallWest)/2)
  rooms(m,-14.611,8.612,12.727,25.013,7.013,almond)
  for(const z of [2.685,14.458]){
    dome(m,-14.489,7.101,z,5.282,3.666,sand,12,4)
    for(let i=0;i<8;i++)m.cylinder(-14.489+Math.cos(i*pi/4)*2.451,10.361,z+Math.sin(i*pi/4)*2.451,.193,.23,.239,6,glassBlue)
  }
  m.pop()
}
const glassBlue=0x658681

export function threeLanes(m:M) {
  for(const lane of [-1,0,1]){
    const x=lane*9.132
    m.push(x,0,0)
    // Two shared openings between the three parallel rows.
    for(const [z,d] of [[-49,44],[0,46],[49,44]]) {
      m.push(0,0,z)
      const spring=4.34+lane*.212
      barrel(m,3.454,spring,1.864,d,9)
      for(const s of [-1,1]) {
        block(m,s*3.111,-1,0,2.811,spring+1.326,d,almond)
        block(m,s*3.092,spring+.286,0,2.866,.276,d,chalk)
        for(let j=-4;j<=4;j++){
          m.push(1.685*s,0,j*d/9,-s*pi/2)
          const w=d/9-.54
          panel(m,0,.149,.067,w,2.721,j%3===0?ink:timber)
          panel(m,0,2.843,.08,w+.181,.258,sand)
          panel(m,0,.217,.087,w*.095,2.624,amber)
          for(const y of [.65,2.26])panel(m,0,y,.113,w,.093,basalt)
          m.pop()
        }
      }
      for(const s of [-1,1]){
        m.push(0,0,s*(d/2-.139),s<0?pi:0)
        arch(m,0,spring,.164,3.427,1.782,.332,.339,[sand,chalk],0,8,.15)
        for(const t of [-1,1])block(m,1.864*t,-.38,0,.313,spring+.435,.508,cream)
        m.pop()
      }
      m.pop()
    }
    if(lane<1)for(const [z,d,h] of [[-56,19,9],[-37,13,8.3],[7,21,10.1],[37,14,8.66],[58,19,9.11]]){
      rooms(m,4.565,z,5.627,d,h+lane*.69,cream,4.167)
      if(d>17)dome(m,4.565,h+lane*.69+.062,z,2.481,1.243,sand,8,3)
    }
    m.pop()
  }
}

// Facing the stepped lane from its south side. Local x increases westwards.
export function palace(m:M) {
  rooms(m,0,-5.95,53.458,11.751,12.57,almond)
  rooms(m,22.31,-21.067,9.111,18.541,10.891,cream)
  rooms(m,-21.71,-21.12,9.952,18.616,10.783,almond)
  rooms(m,0,-34.291,53.481,8.597,11.936,almond)
  block(m,0,-.54,-20,53,.72,37.286,almond)
  rooms(m,5.769,-20.76,10.274,18.61,13.746,cream)
  for(let k=-2;k<=2;k++)dome(m,k*10,12.648,-6.527,4.484,1.979,k%2?almond:sand,10,3)
  for(let j=-7;j<=7;j++) {
    const x=j*3.453
    light(m,x,9.593,.01,1.093,2.197,ink)
    if(Math.abs(j)%5===2)grille(m,x,1.455,.053,1.828,3.267)
  }
  block(m,0,8.999,-.01,53.477,.263,.306,chalk)
  for(const [x,w,h,b,n] of [[-17.374,6.69,8.92,0,4],[.369,5.189,7.311,.102,2],[17.316,5.91,7.796,.72,2]]){
    block(m,x,-.24,.106,w+1.607,h+b+.278,.532,cream)
    for(let i=0;i<4;i++)block(m,x,b*.25*i,1.591-i*.267,w,.187,.276,sand)
    portal(m,x,b,.398,w,h,n)
    for(const sign of [-1,1]) {
      for(let j=0;j<16;j++)panel(m,x+sign*(w/2+.363),j*(h+b)/16,.422,.424,(h+b)/16,j%2?rose:cream)
      block(m,x+sign*(w/2+.697),0,.423,.166,h+b,.244,basalt)
    }
  }
  // The domed memorial is across the lane to the north.
  rooms(m,12.24,11.358,10.4,11.51,8.49,cream)
  m.cylinder(12.24,9.106,11.358,4.491,5.019,1.247,8,almond,pi/8)
  dome(m,12.24,9.709,11.358,4.175,3.917,cream,14,5)
  m.push(12.24,0,5.588,pi)
  for(const s of [-1,1]){
    grille(m,s*2.208,1.189,.119,2.335,2.34,7)
    arch(m,s*2.208,3.72,.289,2.467,1.796,.288,.242,striped)
    medallion(m,s*2.208,4.67,.116,.395)
  }
  m.pop()
  rooms(m,21.738,12.7,8.867,10.288,7.691,almond)
}
