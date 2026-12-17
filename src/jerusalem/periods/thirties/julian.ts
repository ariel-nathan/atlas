import type { M } from './craft.ts'
import { arcade, around, ash, block, cypress, dome, facade, glass, iron, lead, light,
  pale, pi, row, shade, stone, tier, windowArch, wood, zinc } from './craft.ts'

function colonnadedHall(m:M) {
  block(m,0,-1.87,0,22.86,14.34,38.7,stone)
  block(m,0,12.47,0,23.42,.49,39.28,pale)
  block(m,0,12.96,0,22.87,.64,38.78,ash)
  m.push(0,0,19.35)
  row(3,5.31,x=>{
    windowArch(m,x,1.59,3.63,8.19,shade,pale,.07,1.86,8,.29)
    windowArch(m,x,1.61,3.19,7.89,glass,ash,.13,1.57,8,.15)
    for(const s of [-1,1]) block(m,x+s*.5,1.62,.19,.1,7.38,.08,stone)
  })
  m.pop()
  for (const s of [-1,1]){
    m.push(s*11.43,0,0,s*pi/2)
    row(8,4.38,x=>windowArch(m,x,5.74,2.42,4.94,glass,pale))
    m.pop()
  }
  tier(m,0,13.23,1,10.89,3.59,stone,24)
  m.push(0,0,1)
  around(m,12,10.79,()=>{
    windowArch(m,0,13.77,1.47,2.46,glass,pale)
    block(m,0,13.79,.15,.09,2.18,.09,pale)
  })
  m.pop()
  tier(m,0,16.82,1,11.25,.39,pale,24)
  dome(m,0,17.26,1,11.28,6.77,0x868783,24,5,0xa3a09a)
}

function ymcaTower(m:M) {
  const buff=0xc8b597
  block(m,0,14.76,0,12.94,25.3,12.94,buff)
  for(const y of [17.4,28.52,39.3,40.23]) block(m,0,y,0,13.41,.44,13.41,pale)
  facade(m,12.94,12.94,()=>{
    for(const s of [-1,1]) {
      block(m,s*5.43,17.72,.21,1.18,21.71,.72,stone)
      block(m,s*5.43,28.62,.27,1.46,.49,.85,pale)
    }
    row(3,1.82,x=>{
      windowArch(m,x,19.87,1.05,5.05,glass,ash,.15,.63)
      block(m,x,19.81,.17,1.39,.19,.43,pale)
      windowArch(m,x,30.94,1.45,6.78,shade,pale,.13,.91,8,.21)
      block(m,x,30.86,.19,1.67,.29,.43,pale)
    })
    for(const s of [-1,1]) tier(m,s*.93,30.89,.3,.14,6.05,pale,7)
    row(4,1.2,x=>light(m,x,27.1,.47,.59,shade,false))
  })
  around(m,4,8.17,()=>{
    tier(m,0,39.86,0,.71,2.18,pale,8)
    dome(m,0,42.08,0,.74,.87,lead,9,3)
  },pi/4)
  tier(m,0,40.67,0,5.67,.96,stone,16)
  dome(m,0,41.67,0,5.51,4.66,0x8c8e88,20,5,zinc)
}

/** On the west side of Julian's Way. Court faces roughly east.
 * The principal tower is 152 ft (46.33 m) over the court datum. */
export function ymca(m:M) {
  m.push(0,0,0,pi/2+.127)
  block(m,0,-1.5,14.64,81,1.68,51,0xcab497)
  block(m,0,-2,-7,62,18.67,26.04,stone)
  block(m,0,16.67,-7,62.7,.48,26.62,pale)
  block(m,0,17.15,-7,62.3,.63,26.17,ash)
  m.push(0,0,6.02)
  for(const s of [-1,1]){
    row(5,3.65,x=>{
      for(const y of [7.72,11.86]){
        windowArch(m,s*19+x,y,1.83,2.54,glass,pale,.08,1)
        block(m,s*19+x,y,.13,.085,2.59,.07,pale)
      }
    })
  }
  row(3,4.41,x=>{
    windowArch(m,x,.26,3.42,6.21,wood,pale,.16,1.86)
    windowArch(m,x,8.28,2.87,6.31,glass,pale,.14,1.73,8,.28)
    block(m,x,8.33,.22,.1,5.89,.09,stone)
  })
  m.pop()
  m.push(0,0,-20.02,pi)
  row(16,3.65,x=>{
    for(const y of [2.1,7.1,12.1]) light(m,x,y,1.59,2.61,glass,true)
  })
  m.pop()
  ymcaTower(m)

  for(const s of [-1,1]){
    m.push(s*39.65,0,9.17)
    colonnadedHall(m)
    m.pop()
    m.push(s*27.19,.23,20.09,-s*pi/2)
    arcade(m,7,3.79,3.25,1.89,.91,pale,.51)
    m.pop()
    m.push(s*18.99,.23,10.17)
    arcade(m,5,3.92,3.25,1.89,.91,pale,.51)
    m.pop()
    block(m,s*18.63,5.95,8.19,19.39,.48,4.76,stone)
    block(m,s*29.11,5.95,20.11,4.58,.48,27.62,stone)
    block(m,s*16.91,.19,26.51,17.88,.32,21.63,0x798250,0)
    row(6,3.73,v=>cypress(m,s*22.91,.51,26.73+v,6.7+(Math.abs(v)%3)))
    row(3,4.42,v=>block(m,s*12.63,.51,26.51+v,4.14,.44,1.17,0x526740,0))
  }
  m.push(0,.28,11.74)
  arcade(m,3,5.37,4.04,2.64,1.08,pale,.83,9)
  m.pop()
  block(m,0,7.57,9.33,17.33,.42,5.86,pale)
  for (let i=0;i<6;i++) block(m,0,.19,12.45+(5-i)*.46,16.4,.14*(i+1),.49,stone)
  block(m,0,.18,32.56,8.37,.16,14.69,pale)
  block(m,0,.36,32.56,7.72,.07,13.94,0x637e76,0)
  m.pop()
}

function hotelBalcony(m:M,x:number,y:number,z:number) {
  block(m,x,y,z+.62,3.61,.28,1.36,pale)
  block(m,x,y+1.29,z+1.24,3.22,.12,.11,iron,0)
  row(7,.51,u=>block(m,x+u,y+.28,z+1.24,.055,1.03,.055,iron,0))
}

/** Original long pink-stone elevations, before later roof additions. */
export function hotel(m:M) {
  const rose=0xc49a82, trim=0xe0bba0
  m.push(0,0,0,-pi/2+.042)
  block(m,0,-2.61,0,89.54,25.73,29.28,rose)
  for(const h of [5.88,9.3,19.7,22.68]) block(m,0,h,0,90.13,.39,29.87,trim)
  block(m,0,23.12,0,89.8,.36,29.48,0xc4a991)
  block(m,0,23.48,0,80,.31,25.26,0xb39983)
  facade(m,89.54,29.28,(width,i)=>{
    const n=i%2?7:22
    row(n,3.91,(x,j)=>{
      const pier=j%3===0
      const center=i===0&&Math.abs(x)<10
      if(!center) windowArch(m,x,.49,2.1,4.64,shade,trim,.09,1.23,6,.27)
      for(let k=0;k<5;k++){
        const y=6.77+3.27*k
        light(m,x,y,1.49,2.23,glass,false,.061)
        block(m,x,y-.08,.08,1.79,.15,.28,trim)
        if(!center&&pier&&k%2===1) hotelBalcony(m,x,y-.17,.07)
      }
    })
    for(const s of [-1,1]){
      block(m,s*(width/2-1.27),0,.13,.54,22.82,.34,trim)
      block(m,s*(width/2-1.97),0,.13,.31,22.82,.34,trim)
    }
  })
  // Raised entrance bay and the low three-arched porch.
  block(m,0,-.43,15.41,19.07,24.97,2.23,rose)
  block(m,0,24.54,15.41,19.69,.41,2.71,trim)
  m.push(0,0,16.53)
  row(5,3.39,x=>{
    for(let k=0;k<5;k++) light(m,x,6.76+k*3.31,1.7,2.24,glass)
  })
  row(3,5.32,x=>windowArch(m,x,.39,3.71,4.61,wood,trim))
  m.pop()
  block(m,0,5.69,19.06,17.61,.47,5.89,trim)
  m.push(0,.13,21.28)
  arcade(m,3,5.39,2.56,2.49,1.09,trim,.97,8)
  m.pop()
  block(m,0,23.79,6.2,10.93,4.39,10.83,rose)
  block(m,0,28.18,6.2,11.59,.45,11.51,trim)
  // Garden elevation and terrace.
  block(m,0,-3.05,-19.79,71,3.44,10.27,ash)
  block(m,0,.4,-24.72,71.32,.93,.62,trim)
  for(const s of [-1,1]) for(let i=0;i<6;i++)
    block(m,s*(35.8+i*.53),-2,-20,1.2,2.35-i*.32,8.36,stone)
  m.pop()
}
/** Track perimeter measured across 9.D and 13.B. Its midline is
 * about 445 m long. The plan shows a narrow terrace on the west. */
export function stadium(m:M){
  m.push(0,0,0,.099)
  function oval(r:number,y:number,col:number){
    const half=53.8
    block(m,0,-2,0,2*r,2+y,2*half,col,0)
    for(const sign of [-1,1]){
      m.push(0,0,sign*half,sign===1?0:pi)
      for(let i=0;i<24;i++){
        const a=i*pi/24,b=(i+1)*pi/24
        const x0=r*Math.cos(a),z0=r*Math.sin(a)
        const x1=r*Math.cos(b),z1=r*Math.sin(b)
        m.tri([0,y,0],[x1,y,z1],[x0,y,z0],col)
        m.quad([x0,-2,z0],[x0,y,z0],[x1,y,z1],[x1,-2,z1],ash)
      }
      m.pop()
    }
  }
  oval(42.37,.18,0x9e633e)
  oval(36.47,.24,0xdac2a1)
  oval(35.93,.29,0x8e955b)
  block(m,0,.29,0,63.92,.045,.13,pale,0)
  for(const side of [-1,1]){
    block(m,31.81*side,.29,0,.15,.05,101.51,pale,0)
    block(m,0,.29,50.68*side,63.82,.05,.15,pale,0)
    block(m,0,2.73,50.68*side,7.41,.14,.14,pale,0)
    for(const u of [-3.66,3.66])block(m,u,.29,50.68*side,.13,2.44,.14,pale,0)
    row(4,9.09,z=>cypress(m,side*36.47,0,z+side*77.12,7.22))
  }
  for(let i=0;i<8;i++)
    block(m,-42.96-i*.71,-1.52,0,.73,2.01+i*.39,75.43,stone)
  m.pop()
}
