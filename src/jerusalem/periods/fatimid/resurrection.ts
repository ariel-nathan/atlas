import {arcade,arch,around,brick,cedar,cream,dome,doors,flags,frame,glass,grey,jewel,lead,lime,
  old,opening,pale,panel,pi,pitched,rim,rose,shadow,shell,slab,stone,sun,wall,type Mesh} from './masonry.ts'

function brickWindow(m:Mesh,w:number,h:number) {
  opening(m,0,0,0,w,h,glass,cream,.177,11)
  frame(m,0,h-w/2,.091,0,()=>arch(m,w/2+.044,.195,.213,brick,0xbf7455,13))
  m.box(0,h*.42,.12,.12,h*.846,.12,pale)
  m.box(0,h*.61,.115,w,.09,.12,pale)
  for(const s of [-1,1])m.box(s*(w/2+.23),(h-w/2)*.5,.082,.121,h-w/2,.17,lime)
}

function apse(m:Mesh,r:number,h:number) {
  m.cylinder(0,h/2,0,r,r,h,20,lime)
  m.cylinder(0,h-.19,0,r+.24,r+.11,.36,20,cream)
  dome(m,h,r+.21,r*.58,lead,20)
  for(const i of [-1,0,1])frame(m,0,0,0,pi/2+i*pi/5,()=>{
    opening(m,0,h*.53,r,.26*r,h*.31,glass,pale,.16)
  })
}

function drum(m:Mesh,h:number,r:number,n:number) {
  m.cylinder(0,h+r*.39,0,r,r,r*.78,n,lime,pi/n)
  m.cylinder(0,h+.053,0,r+.11,r+.15,.19,n,brick,pi/n)
  const d=r*Math.cos(pi/n)
  around(m,n,d,k=>{
    if(k%2===0)opening(m,0,h+r*.157,.019,r*.268,r*.491,shadow,cream,.11)
    const x=r*Math.sin(pi/n)
    m.box(x,h+r*.37,0,.17,r*.71,.23,rose,pi/n)
    m.box(x,h+r*.37,.07,.107,r*.67,.15,cream,pi/n)
  })
  m.cylinder(0,h+r*.75,0,r+.21,r+.09,.26,n,cream,pi/n)
  dome(m,h+r*.78,r+.22,r*.66,grey,16)
}

function anastasis(m:Mesh) {
  m.material=14
  m.cylinder(0,5.81,0,17.07,17.07,15.22,48,stone)
  m.material=0
  for(const y of [.52,7.97,12.77])m.cylinder(0,y,0,17.28,17.28,.27,48,cream)
  m.cylinder(0,13.27,0,17.72,17.23,.39,48,lime)
  m.cylinder(0,13.62,0,17.73,17.76,.32,48,lead)
  m.cylinder(0,14.72,0,10.81,17.75,1.94,48,lead)
  around(m,24,0,i=>{
    m.beam([0,13.82,17.69],[0,15.77,10.72],.098,rim)
    if(i===6||i===5||i===7)return
    frame(m,0,8.69,17.076,0,()=>{
      brickWindow(m,1.99,3.1)
      jewel(m,1.94,2.97,.03,.68,.79,brick)
      jewel(m,1.94,2.97,.06,.32,.39,lime)
      panel(m,0,3.62,.033,4.17,.116,brick)
    })
    m.box(2.02,4.1,16.97,.52,7.48,.52,old,.127)
    if(i%3!==0)opening(m,0,2.91,17.09,1.49,3.81,shadow,lime,.164)
  })
  // Eastern apse and passages at either side into the open court.
  frame(m,15.57,0,0,0,()=>apse(m,5.52,10.42))
  for(const s of [-1,1])frame(m,14.7,0,8.41*s,pi/2,()=>{
    wall(m,0,0,5.12,4,.11,9.14,lime)
    opening(m,0,.24,2.02,3.52,6.98,shadow,pale,.28)
    frame(m,0,.21,2.09,0,()=>doors(m,2.7,4.39))
    m.box(0,9.24,0,5.64,.34,4.47,lead)
  })
  // Only a short section of the north gallery survives for study.
  frame(m,0,0,0,pi,()=>{
    wall(m,0,15.83,12,3.86,0,13.48,lime)
    for(const i of [-1,0,1])frame(m,i*3.67,8.58,17.78,0,()=>brickWindow(m,1.88,3.29))
    for(const s of [-1,1]) {
      jewel(m,s*1.83,11.63,17.83,.87,.86,brick)
      jewel(m,s*1.83,11.63,17.86,.46,.48,cream)
    }
    m.box(0,13.67,16,12.83,.26,4.58,lead)
  })
  m.cylinder(0,18.69,0,10.87,10.87,7.21,40,lime)
  for(const h of [15.94,21.26,21.69])m.cylinder(0,h,0,10.98,11.02,.17,40,h===21.26?brick:pale)
  around(m,20,10.876,()=>{
    frame(m,0,16.72,0,0,()=>brickWindow(m,1.57,3.71))
    m.box(1.69,18.74,-.063,.29,4.91,.31,cream,.157)
  })
  m.cylinder(0,22.11,0,11.34,11.07,.45,40,pale)
  // Open crown. Shape and pitch of this cover before the Latin rebuilding
  // remain uncertain. A dark lining suggests the space below the aperture.
  shell(m,60,[[11.42,22.34],[11.37,23.74],[10.92,25.15],[10.07,26.59],[8.96,27.8],
    [7.75,28.81],[6.4,29.53],[4.35,30.26],[2.65,30.58],[2.54,30.99],[2.27,30.99]],grey,3,rim)
  shell(m,60,[[2.27,30.99],[2.53,29.94],[7.89,26.45],[10.82,22.33]],shadow)
  m.cylinder(0,22.42,0,10.83,10.83,.14,40,0x271f1b)
}

function eastChapels(m:Mesh) {
  // East wall of the triportico. Three independent units keep the court open.
  for(let i=-1;i<=1;i++)frame(m,43.36,0,8.17*i,0,()=>{
    const h=i===0?8.31:7.31
    wall(m,0,0,8.33,8.15,.08,h)
    frame(m,4,0,0,0,()=>apse(m,2.76,h-.82))
    frame(m,0,0,0,pi/2,()=>pitched(m,8.13,8.56,h,1.76,lead,rim,4))
    frame(m,-4.19,0,0,-pi/2,()=>{
      opening(m,0,.22,0,3.32,5.29,shadow,cream,.22)
      frame(m,0,.24,.08,0,()=>doors(m,2.44,3.33))
      jewel(m,0,h-.96,.12,.88,.92,brick)
    })
  })
  frame(m,38.71,.21,0,-pi/2,()=>{
    m.push(0,0,2.59)
    arcade(m,6,4.05,3.76,.29)
    m.pop()
    m.box(0,6.02,1.23,24.88,.29,4.01,lead,0,.06)
  })
}

function parvis(m:Mesh) {
  for(let i=0;i<3;i++)frame(m,9.91,0,20.2+7.75*i,0,()=>{
    // Baptistery wing. The chapels overlook the west edge of the parvis.
    wall(m,0,0,11.13,7.74,.08,8.81,i===1?lime:stone)
    m.box(0,8.95,0,11.67,.35,7.79,old)
    m.box(0,9.16,0,11.72,.16,7.75,lead)
    drum(m,9.27,i===1?3.65:3.16,12)
    frame(m,5.59,0,0,pi/2,()=>{
      opening(m,0,.22,0,3.31,5.01,cedar,pale,.24)
      frame(m,0,.18,.063,0,()=>doors(m,2.55,2.93))
      for(const s of [-1,1])frame(m,s*1.73,5.72,0,0,()=>brickWindow(m,1.09,1.83))
      m.box(0,5.41,.07,7.76,.24,.33,cream)
    })
  })
  // A single portal faces the south. A visitor turns west inside.
  frame(m,25.6,0,13.75,0,()=>{
    for(const s of [-1,1])wall(m,s*4.25,0,4.93,4.62,.11,8.54,stone)
    frame(m,0,4.88,0,0,()=>arch(m,1.81,.48,4.63,cream,rose,13,3.78))
    for(const s of [-1,1]) {
      m.box(s*2.1,2.55,2.38,.56,4.73,.39,cream)
      opening(m,s*4.68,3.57,2.34,.91,2.76,glass,cream)
      jewel(m,s*2.46,7.44,2.41,.68,.72,brick)
    }
    m.box(0,8.73,0,13.79,.43,5.08,cream)
    m.box(0,9.07,0,14.05,.28,5.31,lead)
  })
  frame(m,36.34,0,18.28,0,()=>{
    wall(m,0,0,8.1,12.38,.11,11.66)
    m.box(0,5.57,0,8.56,.47,12.64,pale)
    m.box(0,11.71,0,8.58,.33,12.73,lead)
    drum(m,11.87,3.54,10)
    for(const i of [-1,1])opening(m,i*1.46,7.39,6.22,1.53,3.36,glass,cream,.15)
    frame(m,3.96,0,.92,0,()=>apse(m,2.63,9.17))
  })
  for(let i=0;i<19;i++)slab(m,30.67,24-i*.495,2.94,.502,.14,.43+i*.279,lime)
}

function northernRooms(m:Mesh) {
  frame(m,27.37,.16,-13.85,0,()=>{
    wall(m,0,-2.12,23.67,.97,0,5.93)
    m.push(0,0,1.86)
    arcade(m,6,3.83,3.72,.27)
    m.pop()
    m.box(0,5.94,0,24,.29,5.28,lead,0,.066)
  })
  wall(m,-3,-29.84,39.31,6.61,.08,7.79)
  m.box(-3,7.93,-29.84,39.72,.29,6.83,old)
  for(let j=-4;j<=4;j++)opening(m,j*3.83-3,4.08,-26.51,1.43,2.77,shadow,pale,.11)
  frame(m,17,-.04,-21.8,0,()=>{
    wall(m,0,0,17,8.66,0,7.81,lime)
    frame(m,0,0,0,pi/2,()=>pitched(m,8.69,17,7.92,1.83,lead,rim,7))
    frame(m,8.22,0,0,0,()=>apse(m,3.11,7.18))
    for(const j of [-2,-1,0,1,2])opening(m,j*3,4.05,4.36,1.21,2.55,glass)
  })
}

export function sepulchre(m:Mesh) {
  slab(m,9,-4,65,61,-1.3,.133,0xc4ad90)
  slab(m,25.57,28.13,20.5,24.3,-1.28,.163,0xd9c6aa)
  slab(m,10.21,33,11.72,14.1,-1.35,.16,lime)
  slab(m,42.74,.41,17.63,33,-1.13,.169,stone)
  frame(m,25.57,0,28.13,0,()=>flags(m,20.42,24.21,.172,11,15))
  frame(m,27.57,0,0,0,()=>flags(m,18.42,20.85,.145,12,14))
  // Paving dividing the chapels from the centre of the court.
  for(const x of [21.51,35.01])m.box(x,.16,0,.35,.045,21.51,rose)
  for(const z of [-10.65,10.65])m.box(28.21,.16,z,13.71,.045,.35,rose)
  for(let j=0;j<9;j++)m.box(24.22,.18,17+j*2.64,16.7,.037,.074,old)
  anastasis(m)
  eastChapels(m)
  parvis(m)
  northernRooms(m)
}

export function saintJohn(m:Mesh) {
  slab(m,0,0,18.33,17.66,-1.4,.18,lime)
  wall(m,-.7,0,10,9,.14,6.27)
  wall(m,-6.92,0,2.93,14.21,.15,5.37)
  m.box(-6.92,5.49,0,3.27,.29,14.55,old)
  frame(m,-8.41,0,0,-pi/2,()=>{
    frame(m,0,.19,0,0,()=>doors(m,2.54,3.11))
    for(const s of [-1,1])opening(m,4.68*s,2.11,.07,1,2.27,shadow,cream)
  })
  for(const a of [0,-pi/2,pi/2])frame(m,.14,0,0,a,()=>{
    frame(m,4.05,0,0,0,()=>apse(m,3.66,5.18))
  })
  m.box(-.7,6.35,0,10.19,.26,9.46,cream)
  dome(m,6.39,4.04,1.76,old,16)
  m.cylinder(0,8.18,0,.36,.63,.19,8,sun)
}
