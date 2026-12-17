import {around,brick,cream,dome,doors,frame,glass,grey,lead,lime,old,opening,pale,pi,
  pitched,rose,shadow,shaft,slab,stone,wall,type Mesh} from './masonry.ts'
import {ruin} from './valleys.ts'

function cupola(m:Mesh,r:number,h:number,main:boolean) {
  const n=main?12:8
  m.cylinder(0,h+r*.41,0,r,r,r*.83,n,lime,pi/n)
  m.cylinder(0,h+r*.82,0,r+.22,r+.11,.26,n,cream,pi/n)
  around(m,n,r*Math.cos(pi/n),i=>{
    if(i%2&&!main)return
    opening(m,0,h+r*.124,.016,r*.256,r*.527,glass,rose,.131)
  })
  dome(m,h+r*.85,r+.19,r*.84,lead,main?24:16)
}

export function monastery(m:Mesh) {
  slab(m,0,0,41,45,-1.8,.17,0xc8ae8e)
  // Three aisles, smaller domes in the outer bays and a high central drum.
  frame(m,3,0,0,0,()=>{
    wall(m,0,0,22.14,16.16,.16,7.4,stone)
    wall(m,0,0,22.2,7.13,7.4,10.23,lime)
    m.box(0,7.58,0,22.58,.39,16.61,old)
    for(const s of [-1,1]) {
      frame(m,0,0,0,s===1?0:pi,()=>{
        for(let j=-2;j<=2;j++) {
          opening(m,j*4.03,3.12,8.1,1.42,2.76,glass,cream,.15)
          opening(m,j*4.03,8.08,3.58,1.09,1.68,shadow,pale,.09)
        }
        for(let j=-2;j<=2;j++)m.box(j*4.22,6.28,8.23,1.14,.12,.17,brick)
      })
      frame(m,-1,0,s*5.83,0,()=>cupola(m,1.87,7.78,false))
      m.cylinder(11,3.42,s*5.55,2.22,2.29,6.94,12,lime)
      domeAt(m,11,6.87,s*5.55,2.28)
    }
    m.cylinder(11,4.27,0,3.28,3.28,8.62,16,stone)
    domeAt(m,11,8.59,0,3.34)
    frame(m,0,0,0,pi/2,()=>pitched(m,7.27,22.4,10.29,.97,grey))
    frame(m,0,0,0,0,()=>cupola(m,3.62,10.82,true))
    frame(m,-7.46,0,0,0,()=>cupola(m,2.48,10.84,false))
    frame(m,-11.14,0,0,-pi/2,()=>{
      opening(m,0,.19,0,3.63,5.98,shadow,cream,.24)
      frame(m,0,.21,.07,0,()=>doors(m,2.72,3.61))
      for(const s of [-1,1])opening(m,5.52*s,3.44,0,1.37,2.83,glass,pale)
      m.box(0,6.39,.94,6.42,.36,2.51,stone)
      for(const s of [-1,1])shaft(m,2.79*s,1.76,6.28,.32,rose)
    })
  })
  for(const s of [-1,1])frame(m,0,0,s*18.58,s>0?pi:0,()=>{
    wall(m,-2.77,0,34.13,6.21,.1,5.58)
    m.box(-2.77,5.71,0,34.53,.32,6.74,old)
    for(let j=-3;j<=3;j++)opening(m,j*4.6-2.77,.27,3.12,1.79,3.06,shadow,pale)
  })
  for(const s of [-1,1]) {
    wall(m,-18.16,s*9.04,3.23,12.73,.11,4.61)
    m.box(-18.16,4.73,s*9.04,3.54,.36,12.81,lime)
  }
  ruin(m,19.62,-2.7,34,2.03,pi/2)
  for(let j=0;j<5;j++)m.box(14.88+j*.11,.55,12.5+j*1.51,2.47,.58,1.23,stone,.18*j)
}
function domeAt(m:Mesh,x:number,y:number,z:number,r:number) {
  frame(m,x,0,z,0,()=>dome(m,y,r,r*.47,grey,12))
}

export function onOlivet(m:Mesh) {
  m.cylinder(0,-.48,0,15.63,15.61,1.28,36,old)
  around(m,28,15.31,i=>{
    if(i===21||i===20||i===22||i===5||i===7)return
    const h=.48+3.31*Math.cos(i*2.15)**2
    wall(m,0,0,3.37,1,-1,h,i%3?stone:old)
  })
  around(m,16,8.86,i=>{
    if(i%5!==0)shaft(m,0,0,1.36+Math.sin(i*.89)**2*2.62,.38,i%3?lime:rose)
  })
  m.cylinder(0,.27,0,3.6,3.72,.26,12,cream)
  m.cylinder(0,.42,0,2.84,2.99,.17,12,old)
  m.box(.41,.59,-.31,2.47,.44,1.76,stone,.421)
}

export function lazarium(m:Mesh) {
  // The later of the Byzantine churches was 27 × 16 m excluding its atrium.
  slab(m,0,0,27,16,-1.3,.14,lime)
  for(const s of [-1,1]) {
    ruin(m,0,s*7.56,27,4.13,0,5+s)
    for(let j=0;j<5;j++) {
      const h=1.73+Math.cos(2.14*j+s)**2*3.57
      shaft(m,-10.75+j*4.3,s*3.68,h,.341,cream)
    }
    wall(m,10.83,s*5.43,4.85,4.09,.13,4.42,stone)
    m.box(10.83,4.58,s*5.43,5.13,.32,4.38,old)
    ruin(m,-20.71,s*7.39,13.87,2.03,0,1+s)
    ruin(m,-13,s*5.06,5.07,2.13,pi/2,1+s)
  }
  frame(m,9.57,0,0,pi/2,()=>around(m,16,3.06,i=>{
    if(i<=4||i>=12)wall(m,0,0,1.21,.92,.12,3.92)
  }))
  slab(m,-20.57,0,14.14,15.47,-1.42,.096,old)
  wall(m,-29.1,-2.42,4.07,8.12,-1.25,4.1,old)
  frame(m,-27.03,0,-2.42,pi/2,()=>opening(m,0,.1,0,1.61,2.54,shadow,pale))
}

export function octagons(m:Mesh) {
  m.cylinder(0,-.59,0,19.76,19.78,1.38,8,old,pi/8)
  for(const r of [6.42,12.14,17.91])around(m,8,r,i=>{
    if(i===6&&r>10)return
    const w=2*r*Math.tan(pi/8)
    for(const s of [-1,1])ruin(m,s*w*.299,0,w*.378,1.45+(i%2)*.74,0,i+1+s)
    if(r<8)shaft(m,w*.47,0,1.23+Math.cos(i*.87)**2*1.92,.38,cream)
  })
  m.box(0,.48,0,3.81,.82,2.47,stone,.17)
}
