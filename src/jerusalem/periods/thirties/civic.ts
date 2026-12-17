import type { M } from './craft.ts'
import { ash, block, cross, cypress, dome, glass, iron, light, ochre, pale,
  pi, row, shade, stone, terrace, tier, windowArch, wood } from './craft.ts'

/** The two visible faces in Kluger D11-017, with hands near noon. */
function clockFace(m:M){
  const y=12.52
  block(m,0,y-1.23,1.983,2.05,2.44,.06,shade,0)
  block(m,0,y-1.06,2.03,1.99,1.99,.05,0xe4d8bd,0)
  m.material=0
  for(let j=0;j<12;j++){
    const a=pi*j/6
    m.beam([.77*Math.sin(a),y+.77*Math.cos(a),2.079],
           [.92*Math.sin(a),y+.92*Math.cos(a),2.079],.064,iron)
  }
  m.cylinder(0,y,2.1,.075,.075,.083,8,iron,0,pi/2)
  m.beam([0,y,2.11],[-.29,y+.59,2.11],.069,iron)
  m.beam([0,y,2.113],[-.089,y+.48,2.113],.093,iron)
  block(m,0,y-1.31,2,2.31,.13,.22,pale)
  for(const h of [6.42,9.25]) light(m,0,h,.11,.45,shade,false,2)
}

function grating(m:M,x:number){
  windowArch(m,x,.47,2.39,3.23,shade,pale,.064,1.2,10,.22)
  row(7,.298,u=>block(m,x+u,.47,.095,.049,2.04+Math.sqrt(1.19**2-u*u),.051,iron,0))
  for(let i=0;i<4;i++) block(m,x,.73+i*.58,.103,2.38,.054,.065,iron,0)
}

export function clock(m:M){
  m.push(0,0,0,-.552)
  for(let i=0;i<3;i++){
    const x=12.73-.34*i,z=15.89-.34*i
    terrace(m,[[-2.57,-2.57],[x,-2.57],[x,z-4.02],[x-4.02,z],[-2.57,z]],
      -.99,.15+i*.15,0xcebfa8)
  }
  block(m,0,.45,0,3.95,13.99,3.95,0xd5c5a8)
  block(m,0,14.44,0,4,.12,4,pale)
  block(m,0,14.56,0,3.42,.68,3.42,0xd9c9aa)
  clockFace(m)
  m.push(0,0,0,pi/2)
  clockFace(m)
  m.pop()
  // Two shop rows around a chamfered paved landing.
  for(const long of [true,false]){
    const n=long?4:3, w=n*3.23, offset=1.94+w/2
    if(long)m.push(0,0,offset,pi/2)
    else m.push(offset,0,0)
    block(m,0,.45,0,w,4.22,3.96,pale)
    block(m,0,4.67,0,w+.14,.19,4.05,stone)
    block(m,0,4.86,0,w,.72,3.99,0xd1c2a4)
    m.push(0,0,1.98)
    row(n,3.23,x=>grating(m,x))
    m.pop()
    m.push(0,0,-1.98,pi)
    row(n,3.23,x=>windowArch(m,x,1.22,1.1,1.86,glass,stone))
    m.pop()
    m.push((long?-1:1)*w/2,0,0,(long?-1:1)*pi/2)
    grating(m,0)
    m.pop()
    row(n,3.23,(x,i)=>{
      if(long||i===n-1)dome(m,x,5.61,0,1.56,.98,0xd5c7af,12,4)
    })
    m.pop()
  }
  m.pop()
}

/** Rounded southern end of the bank. The longer range to the northwest
 * shared this block with the municipal offices. Survey 10.C. */
export function municipality(m:M){
  m.push(0,0,0,.877)
  const chalk=0xd4c5a8
  block(m,0,-1.78,-17.4,14.78,15.93,34.8,stone)
  tier(m,0,-1.78,0,7.39,15.93,stone,32)
  for(const y of [1.25,6.31,13.86,14.21]){
    block(m,0,y,-17.41,15.25,.29,34.98,chalk)
    tier(m,0,y,0,7.62,.29,chalk,32)
  }
  block(m,0,14.5,-17.4,14.81,.93,34.81,stone)
  tier(m,0,14.5,0,7.39,.93,stone,32)
  for (const side of [-1,1]){
    m.push(7.39*side,0,-17.4,side*pi/2)
    row(10,3.39,(x,j)=>{
      const bank=side*x< -5
      if(bank)windowArch(m,x,.33,2.42,5.68,glass,chalk,.097,1.35,8,.34)
      else windowArch(m,x,1.58,1.34,2.88,glass,pale)
      for(const y of [7.07,10.77]){
        light(m,x,y,1.64,2.37)
        block(m,x,y,.098,.079,2.39,.097,pale)
      }
      if(j%3===0)block(m,x,6.33,.16,2.31,.29,.71,chalk)
    })
    m.pop()
  }
  for(let j=-3;j<=3;j++){
    const a=j*pi/7
    m.push(7.37*Math.sin(a),0,7.37*Math.cos(a),a)
    windowArch(m,0,.26,j===0?2.33:1.83,5.61,j===0?wood:glass,pale,.074,1.2)
    for (const y of [7.07,10.77]){
      light(m,0,y,1.74,2.37)
      block(m,0,y,.092,.09,2.39,.1,pale)
    }
    m.pop()
  }
  m.push(0,0,-34.82,pi)
  row(4,3.48,x=>{
    for(const y of [1.51,7.07,10.77])light(m,x,y,1.49,2.39)
  })
  m.pop()
  m.pop()
}

function balcony(m:M,x:number,y:number){
  block(m,x,y,.77,3.39,.27,1.73,pale)
  for(const h of [.42,1.25])block(m,x,y+h,1.47,3.32,.13,.19,pale)
  row(8,.421,t=>tier(m,x+t,y+.51,1.47,.086,.77,stone,6,.103))
  for(const side of [-1,1]){
    block(m,x+side*1.58,y+.27,.82,.2,.99,1.44,stone)
    block(m,x+side*1.38,y-.52,.49,.34,.52,.96,ash)
  }
}

function palaceElevation(m:M,n:number,portal:boolean){
  row(n,4.06,(x,j)=>{
    const centre=portal&&Math.abs(x)<5
    if(!centre)windowArch(m,x,.61,2.39,4.46,wood,pale,.087,1.37,8,.34)
    for(const y of [6.29,10.49,14.69]){
      if(y===6.29&&centre)continue
      windowArch(m,x,y,1.84,3.13,glass,pale,.086,1.05,6,.24)
      block(m,x,y,.127,.15,3.21,.18,pale)
      if(y===10.49&&j%3===1||y===6.29&&j%3===2)balcony(m,x,y-.24)
    }
    block(m,x,18.14,.03,3.28,.39,.77,pale)
    row(3,.62,u=>windowArch(m,x+u,18.86,.4,.71,ash,pale,.044,.26,5,.09))
  })
  for(const y of [5.61,9.91,14.11,18.51,19.82])
    block(m,0,y,.17,n*4.06+.45,.28,.73,pale)
}

/** The diagonal front along Mamilla, rounded corner and short return
 * follow the footprint labelled Government Offices on 9.D. */
export function palace(m:M){
  m.push(0,0,0,-2.609)
  block(m,0,-2,0,77.48,22.1,12.57,stone)
  block(m,0,20.1,0,74.12,.21,10.64,0xb7a084)
  m.push(0,0,6.3)
  palaceElevation(m,19,true)
  block(m,0,0,.46,10.41,9.96,1.12,pale)
  windowArch(m,0,.11,5.28,6.93,wood,ash,1.05,3.07,18,.74)
  m.material=14
  const voussoir=(j:number,r:number):[number,number,number]=>[
    r*Math.cos(j*pi/19),3.96+(r+.4)*Math.sin(j*pi/19),1.19]
  for(let i=0;i<19;i++){
    m.quad(voussoir(i,2.64),voussoir(i,3.55),voussoir(i+1,3.55),voussoir(i+1,2.64),i%2?ash:pale)
  }
  for(const sign of [-1,1]){
    for(let i=0;i<8;i++)block(m,sign*3.11,i*.492,1.15,.91,.49,.24,i%2?pale:ash)
    tier(m,sign*4.41,0,1.23,.37,9.46,stone,12)
    block(m,sign*4.41,9.46,1.21,1.2,.51,1.12,pale)
  }
  block(m,0,8.18,1.15,6.17,1.01,.33,ochre)
  block(m,0,8.29,1.33,5.82,.81,.05,stone)
  block(m,0,9.62,.81,10.96,.51,2.3,pale)
  m.pop()
  m.push(0,0,-6.29,pi)
  row(17,4.37,x=>{
    for(const y of [1.36,6.36,10.51,14.69])light(m,x,y,1.38,2.49)
  })
  m.pop()
  m.pop()
  // The eastern and rear returns enclose two small light courts.
  block(m,35.7,-2,1.09,11.17,21.98,36.57,stone)
  m.push(41.31,0,1.09,pi/2)
  palaceElevation(m,9,false)
  m.pop()
  tier(m,33.48,-1.9,-17.62,7.78,21.96,stone,28)
  for(let j=0;j<5;j++){
    const a=pi/2+.196+j*.363
    m.push(33.48+7.78*Math.sin(a),0,-17.62+7.78*Math.cos(a),a)
    for(const y of [1.31,6.29,10.49,14.69])windowArch(m,0,y,1.32,2.98,glass,pale)
    m.pop()
  }
  for(const y of [5.61,9.91,14.11,18.51,19.82])tier(m,33.48,y,-17.62,8.13,.28,pale,28)
  m.push(19.51,0,21.16,.267)
  block(m,0,-1.56,0,33.46,14.87,6.57,ash)
  block(m,0,13.31,0,33.8,.32,6.89,pale)
  m.pop()
  m.push(3.11,0,12.27,.53)
  block(m,0,-1.47,0,24.71,10.91,10.21,stone)
  block(m,0,9.44,0,25.26,.37,10.46,pale)
  m.pop()
}

/** Terra Sancta College fronts the diagonal crossing at the head
 * of King George Avenue. The south wing bounds a recreation ground. */
export function college(m:M){
  m.push(0,0,0,2.352)
  function range(w:number,d:number,n:number){
    block(m,0,-2,0,w,15.36,d,stone)
    for(const y of [1.57,5.1,9.14,13.11])block(m,0,y,0,w+.34,.26,d+.36,pale)
    block(m,0,13.37,0,w,.99,d,0xd4bd9c)
    for(const sign of [-1,1]){
      m.push(0,0,sign*d/2,sign<0?pi:0)
      row(n,3.17,x=>{
        light(m,x,1.86,1.39,2.31)
        light(m,x,5.75,1.39,2.57)
        windowArch(m,x,9.86,1.47,2.68)
      })
      m.pop()
    }
  }
  range(43.54,13.54,13)
  for (const side of [-1,1]){
    const w=side>0?23.16:36.12
    m.push(side*15.23,0,-6.72-w/2,side*pi/2)
    range(w,13.11,side>0?7:11)
    m.pop()
  }
  m.push(20.35,0,5.3,.763)
  block(m,0,-2,0,14.1,17.71,8.18,pale)
  block(m,0,15.71,0,14.58,.38,8.6,ash)
  m.push(0,0,4.1)
  windowArch(m,0,.12,3.47,5.36,wood,stone)
  row(3,2.41,x=>windowArch(m,x,7.01,1.44,4.21,glass,stone))
  m.pop()
  tier(m,0,16.09,0,2.01,2.71,stone,8,1.72)
  cross(m,0,18.8,0,2.16)
  m.pop()
  for(const s of [-1,1])row(4,5.09,z=>cypress(m,s*6,0,z-19,7.61))
  m.pop()
}
