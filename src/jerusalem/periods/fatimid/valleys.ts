import {arcade,around,cream,doors,earth,flags,frame,grey,lime,old,opening,pale,pi,pitched,
  rose,shadow,shaft,shell,slab,stone,wall,type Mesh} from './masonry.ts'

/** Low, irregular lengths of robbed stone. The seed is local to a wall. */
export function ruin(m:Mesh,x:number,z:number,width:number,h:number,angle=0,seed=0) {
  frame(m,x,0,z,angle,()=>{
    const n=Math.ceil(width/1.47),pitch=width/n
    for(let j=0;j<n;j++) {
      const k=(j*27+seed*37)%17
      if(k===9)continue
      const level=Math.floor((.24+.76*Math.cos(k*.77)**2)*h/.28)*.28+.18
      wall(m,pitch*(j-(n-1)*.5),0,pitch-.013,.89,-1.42,level,k%2?old:stone)
      m.box(pitch*(j-(n-1)*.5),level+.074,0,pitch-.069,.15,.91,k%3?lime:rose)
    }
  })
}

function facade(m:Mesh,w:number,pyramid:boolean) {
  const d=w*.5
  around(m,4,d,()=>{
    m.box(0,.59,.12,w+.46,1.26,.37,old)
    m.box(0,1.27,.12,w+.42,.13,.51,lime)
    m.box(0,1.51,.08,w+.28,.17,.33,cream)
    for(const i of [-3,-1,1,3]) {
      const x=i*w*.133
      m.cylinder(x,4.28,.015,.279,.359,4.91,12,stone)
      m.cylinder(x,1.7,.032,.39,.41,.32,12,lime)
      for(const j of [-1,1])m.cylinder(x+.237*j,6.72,.179,.181,.181,.37,10,lime,0,pi/2)
      m.box(x,6.94,.076,.77,.174,.73,pale)
    }
    for(const s of [-1,1])m.box(s*(w/2-.19),4.29,.07,.44,5.46,.22,lime)
    m.box(0,7.17,.14,w+.43,.32,.41,cream)
    if(!pyramid)for(let i=-6;i<=6;i++) {
      m.box(i*w/13.23,7.71,.076,.27,.62,.149,old)
      for(const t of [-1,1])m.box(i*w/13.23+t*.081,7.71,.169,.048,.59,.043,lime)
    }
  })
}

export function absalomStone(m:Mesh) {
  wall(m,0,0,6.89,6.89,-2,8.07,stone)
  facade(m,6.89,false)
  slab(m,0,0,7.71,7.71,8.04,8.48,lime)
  slab(m,0,0,7.82,7.82,8.46,8.7,pale)
  wall(m,0,0,6.69,6.69,8.68,10.86,old)
  slab(m,0,0,7.17,7.17,10.84,11.14,cream)
  opening(m,0,8.94,3.37,.91,1.51,shadow,stone)
  m.cylinder(0,12.28,0,3.28,3.28,2.41,32,stone)
  m.cylinder(0,13.58,0,3.62,3.31,.29,32,lime)
  m.cylinder(0,13.87,0,3.69,3.71,.32,32,cream)
  // The lower block is rock-cut. The drum and flute-like cap rise above it.
  shell(m,32,[[3.55,14],[2.92,14.52],[2.33,15.19],[1.83,15.93],[1.39,16.87],
    [1.05,17.71],[.86,18.52],[.87,19.23],[1.13,19.68],[.83,20.03],[0,20.12]],lime)
  around(m,16,.856,()=>m.box(0,19.56,0,.21,.61,.27,stone))
  for(const s of [-1,1])ruin(m,s*5.01,-3.15,4.1,1.09,pi/2,s+2)
}

export function zechariahStone(m:Mesh) {
  wall(m,0,0,5.88,5.88,-2,7.51)
  facade(m,5.88,true)
  slab(m,0,0,6.46,6.46,7.46,7.82,lime)
  m.cylinder(0,8.04,0,4.98,4.49,.47,4,cream,pi/4)
  m.cylinder(0,10.44,0,0,4.62,4.38,4,stone,pi/4)
  frame(m,-1.93,0,-13.17,-pi/2-.21,()=>{
    // A short cut into the slope suggests the older Benei Hezir façade.
    wall(m,0,-1.17,12.09,3.1,-1.82,7.08,old)
    slab(m,0,0,8.1,3.97,-1.1,.66,stone)
    m.box(0,2.81,.393,6.63,4.36,.062,shadow)
    for(const x of [-3.51,-1.21,1.21,3.51])shaft(m,x,1.44,5.3,.39,lime)
    m.box(0,5.72,.75,8.23,.87,2.44,stone)
    m.box(0,6.27,.83,8.54,.26,2.66,cream)
    for(let i=-5;i<=5;i++)m.box(i*.71,5.78,2.01,.29,.54,.15,old)
  })
}

export function maryCourt(m:Mesh) {
  slab(m,0,0,28.1,18.91,-1.42,.137,old)
  ruin(m,0,-8.67,25.11,2.6)
  ruin(m,12.5,.31,17.13,2.2,pi/2,2)
  ruin(m,-12.5,.31,17.13,1.91,pi/2,3)
  for(const s of [-1,1])ruin(m,s*8.1,8.64,8.9,1.84,0,3+s)
  // Only a low raised entrance volume is suggested over the crypt.
  wall(m,0,-4.73,11.41,6.42,.12,3.84)
  m.box(0,3.91,-4.71,11.89,.32,6.97,lime)
  opening(m,0,.13,-1.49,3.43,3.1,shadow,pale,.26)
  for(const t of [-1,1]) {
    m.box(t*2.51,.37,1.12,.59,.54,6.4,lime)
    for(let i=0;i<3;i++)shaft(m,t*5.34,1.21+2.24*i,1.72+i*.38,.37,old)
  }
}

export function springRooms(m:Mesh) {
  // The spring itself is a separate water polygon east of these rooms.
  slab(m,0,0,20.2,22.4,-2,.17,lime)
  flags(m,20.03,22.29,.182,12,17)
  for(const s of [-1,1])frame(m,0,s>0?.01:0,s*8.18,s>0?pi:0,()=>{
    wall(m,2.64,0,14.31,5.71,.16,5.01,s<0?stone:old)
    m.box(2.64,5.08,0,14.69,.26,6.1,cream)
    for(const a of [-1,1]) {
      m.box(2.64,5.47,2.66*a,14.23,.6,.35,lime)
      frame(m,2.64+a*7.17,0,0,a*pi/2,()=>opening(m,0,2.19,.02,1.07,1.62,shadow,pale))
    }
    for(let i=-1;i<=1;i++)opening(m,2.64+i*4.53,.18,2.88,2.12,3.83,shadow,lime)
    if(s>0)frame(m,2.64,.2,2.94,0,()=>doors(m,1.72,2.36))
  })
  frame(m,-7.3,0,0,pi/2,()=>{
    wall(m,0,0,10.82,5.11,.16,5.71)
    for(const i of [-1,1])opening(m,i*2.56,.18,2.59,2.02,3.29,shadow,pale)
    m.push(0,.15,4.77)
    arcade(m,3,3.28,3.29,.26)
    m.pop()
    m.box(0,5.32,3.74,11.09,.32,2.99,lime)
    m.box(0,5.79,0,11.23,.41,5.39,old)
  })
  m.cylinder(2,.31,1.78,1.16,1.21,.29,12,old)
  m.cylinder(2,.67,1.78,1,1.07,.67,12,stone)
  m.cylinder(2,1.04,1.78,.82,.85,.14,12,earth)
}

export function greatPools(m:Mesh) {
  for(const z of [-9.03,9.03])ruin(m,-.62,z,38,2.11,0,11+z)
  for(const z of [-4.7,4.7])for(let i=0;i<6;i++) {
    const x=i*3.81-18.36
    shaft(m,x,z,1.43+Math.cos(1+i*3)**2*2.71,.36,stone)
  }
  slab(m,9.59,0,15.49,10,-1.76,.14,lime)
  wall(m,9.59,0,13.7,9,.1,5.42,stone)
  m.cylinder(16.4,2.21,0,3.06,3.09,4.56,12,lime)
  m.cylinder(16.4,5.03,0,0,3.21,1.28,12,grey)
  frame(m,9.59,0,0,pi/2,()=>pitched(m,9.04,13.92,5.5,1.73,grey))
  frame(m,2.72,0,0,-pi/2,()=>opening(m,0,.18,0,2.14,3.91,shadow,pale))
  for(const x of [5.66,9.59,13.52])opening(m,x,2.29,4.51,1.07,2.39,glassColor,cream)
}
const glassColor=0x3f4645

export function holySion(m:Mesh) {
  ruin(m,-24,0,25,2.32,pi/2)
  for(const s of [-1,1]) {
    ruin(m,-2,s*12.29,43.54,2.72,0,4+s)
    for(let i=0;i<8;i++) {
      const h=.24+4.73*Math.cos((3+s)*i+.3)**4
      if(h<1.3)continue
      shaft(m,i*4.55-16,s*5.44,h,.41,i%2?old:rose)
    }
    for(let k=0;k<8;k++) {
      m.box(13-k*3.67,.37*Math.sin(k+s)**2,s*(7.66+(k%3)),1.42,.85,.86,
        k%2?old:stone,k*1.91,.07,k*.04)
    }
  }
  frame(m,17.81,0,0,pi/2,()=>around(m,16,5.71,i=>{
    if(i>4&&i<12)return
    wall(m,0,0,2.22,1.19,-1.61,1.32+Math.cos(i*1.61)**2*1.96)
  }))
  for(const z of [-8.94,8.94])ruin(m,18.24,z,6.76,2.37,pi/2,1)
}

export function brokenCourts(m:Mesh) {
  for(const z of [-15.4,9.1,15.4])ruin(m,0,z,62,1.84,0,2+Math.round(Math.abs(z)))
  for(const x of [-30.04,-21.78,22.37,30.46])ruin(m,x,0,29.5,2.22,pi/2,1+Math.round(Math.abs(x)))
  for(const x of [-18.08,-11.74,13.68,21.08])wall(m,x,3.55,.63,11,-1.21,1.1,old)
  for(let j=0;j<6;j++) {
    const x=-14.5+j*5.82
    if(j%3!==1)shaft(m,x,-8.37,1.55+(j%2)*1.85,.4,lime)
  }
  wall(m,-24.77,-9.26,8.42,8.93,-1,4.63,old)
  slab(m,-24.77,-9.26,8.69,9.23,4.62,4.89,earth)
  opening(m,-24.74,0,-4.77,1.96,3.31,shadow,cream)
}

/** Coping and fragments of the upper masonry. The visible water is a
 * smaller independent polygon, inset from the measured later envelope. */
export function westernReservoir(m:Mesh) {
  const banks=[[-48,-34],[48,-29.5],[48,36.5],[-48,27]]
  for(let j=0;j<4;j++) {
    const [x,z]=banks[j],[u,v]=banks[(j+1)%4]
    const w=Math.hypot(x-u,z-v),n=Math.round(w/2.46)
    frame(m,(x+u)/2,0,(z+v)/2,Math.atan2(z-v,u-x),()=>{
      for(let k=0;k<n;k++) {
        const a=w*((k+.5)/n-.5),h=.74+.17*Math.sin(j*1.3+k*1.84)
        wall(m,a,0,w/n-.024,.89,-2,h,(j+k)%4?old:stone)
        if((k*2+j)%9!==0)m.box(a,h+.09,0,w/n-.038,.17,.94,lime)
      }
      for(let k=1;k<=4;k++) {
        const a=w*(k/5-.5)
        for(let t=0;t<3;t++)m.box(a,.06+t*.15,1.95-.57*t,4.31,.18+t*.17,.58,stone)
      }
    })
  }
}
