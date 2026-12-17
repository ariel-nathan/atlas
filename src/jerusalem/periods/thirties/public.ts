import { streetHead } from './squares.ts'
import type { M } from './craft.ts'
import { arcade, around, ash, block, cross, dome, facade, glass, iron, lead, light, pale,
  pi, row, shade, stone, terrace, tier, windowArch, wood } from './craft.ts'

const verdigris=0x517864

/** The museum has a nearly east–west pool axis, a tower over the east
 * entrance and wings enclosing smaller open courts on either side. */
export function museum(m:M) {
  m.push(0,0,0,pi/2-.24)
  block(m,0,-2.39,0,50,2.54,62,0xd8c6a9)
  block(m,0,.15,0,6.96,.22,24,pale)
  block(m,0,.37,0,6.41,.025,23.36,0x9c9281,0)
  for(const s of [-1,1]){
    block(m,4.49*s,.15,0,.96,.17,18,0xa88a6b,0)
    block(m,s*18.41,.15,0,13.38,9.93,61.96,stone)
    block(m,s*18.41,10.08,0,13.81,.48,62.27,pale)
    block(m,s*11.68,.15,5,6.08,7.01,45,ash)
    m.push(s*8.39,.15,0,-s*pi/2)
    arcade(m,8,4.63,3.88,2.34,.98,pale,.61,7)
    m.pop()
    block(m,s*10.03,7.16,0,4.67,.36,38.29,pale)
    m.push(s*25.1,0,0,s*pi/2)
    row(10,5.8,x=>windowArch(m,x,3.01,1.61,4.83,glass,pale))
    m.pop()
    m.push(s*27.56,0,18,s*.48)
    block(m,0,-2.31,0,13.88,12.53,26.67,stone)
    block(m,0,10.22,0,14.34,.39,26.93,pale)
    m.push(0,0,13.34)
    row(3,3.24,x=>windowArch(m,x,2.31,1.67,5.42,glass,pale))
    m.pop()
    m.pop()
    // The two outlying courts have angled outer galleries.
    m.push(s*40,0,7,-s*.46)
    block(m,0,-1.4,0,7.69,10.39,40.62,stone)
    block(m,0,8.99,0,8,.37,40.94,pale)
    m.pop()
    block(m,s*30,0,-11.61,13,7.68,5.33,ash)
  }
  block(m,0,.15,-24.62,26,9.86,12.88,stone)
  block(m,0,10.01,-24.62,26.44,.45,13,pale)
  dome(m,0,10.56,-24.61,6.45,2.87,pale,16,4)
  m.push(0,.15,-31.08,pi)
  row(8,5.14,x=>windowArch(m,x,3.47,2.12,5.03,glass,pale))
  m.pop()
  m.push(0,.15,-18.08)
  windowArch(m,0,0,5.14,6.69,0x466f83,pale)
  m.pop()
  tier(m,0,.15,-14.76,1.72,.92,pale,8)
  tier(m,0,1.07,-14.76,1.51,.06,0x547d7a,8,1.51,0)
  block(m,0,0,24,20,11.1,14.81,stone)
  m.push(0,0,31.42)
  windowArch(m,0,.2,7.24,9.46,ash,pale,.15,4.17,10,.48)
  windowArch(m,0,.22,5.41,8.71,shade,pale,.22,3.26,10,.52)
  light(m,0,.21,3.7,5.18,wood,false,.28)
  m.pop()
  m.push(0,0,16.58,pi)
  windowArch(m,0,.23,5.48,8.62,shade,pale)
  m.pop()
  m.push(0,0,23.96)
  tier(m,0,11.1,0,9.7,4.32,stone,8)
  tier(m,0,15.42,0,9.99,.61,pale,8)
  tier(m,0,16.03,0,9.1,8.23,stone,8)
  tier(m,0,24.26,0,9.43,.51,pale,8)
  tier(m,0,24.77,0,8.91,1.34,ash,8)
  around(m,8,8.43,()=>{
    row(2,2.22,x=>windowArch(m,x,17.31,1.39,5.66,shade,pale))
    block(m,3.17,16.07,0,.46,8.31,.61,pale)
  })
  m.pop()
  m.pop()
}

function cupola(m:M,y:number,r:number) {
  tier(m,0,y,0,r,1.29*r,pale,8)
  around(m,8,r*.93,()=>windowArch(m,0,y+r*.21,r*.38,r*.82,shade,stone))
  tier(m,0,y+r*1.29,0,r*1.06,r*.1,stone,8)
  dome(m,0,y+r*1.39,0,r*1.09,r*.88,verdigris,12,4)
  cross(m,0,y+r*2.27,0,r*.61,0xb5964e)
}

export function trinity(m:M) {
  m.push(0,0,0,.42)
  block(m,0,-1.96,0,36.1,14.72,18.68,pale)
  block(m,0,12.76,0,36.47,.41,19.07,stone)
  block(m,0,0,0,17.25,14.75,24.41,0xdac7aa)
  block(m,0,14.75,0,17.77,.46,24.91,stone)
  for(const s of [-1,1]) {
    m.push(0,0,12.21*s,s*pi/2-pi/2)
    row(3,4.57,x=>{
      windowArch(m,x,3.11,2.48,8.1,ash,pale,.12,1.77)
      windowArch(m,x,3.69,1.3,6.83,glass,pale,.17)
    })
    m.pop()
    for(const [x,z] of [[-14.4,7.02],[-6,10.01],[6,10.01],[14.4,7.02]]){
      const h=Math.abs(x)<10?15.21:13.17
      m.push(x,0,z*s)
      cupola(m,h,2.48)
      m.pop()
    }
  }
  cupola(m,15.21,6.92)
  for (const side of [-1,1]){
    m.push(0,0,side*9.35,side===1?0:pi)
    for(const sign of [-1,1]) {
      row(3,2.56,x=>windowArch(m,sign*13.29+x,3.41,1.47,6.86,glass,stone))
      block(m,sign*13.29,10.41,0,8.73,.32,.41,stone)
    }
    m.pop()
  }
  row(3,5.92,z=>{
    tier(m,18.09,0,z,3.24,8.92,stone,12)
    dome(m,18.09,8.94,z,3.26,2.38,verdigris,12,4)
  })
  m.push(-18.06,0,0,-pi/2)
  for(const s of [-1,1]){
    for(const x of [4.21,6.84]){
      windowArch(m,s*x,4.41,1.37,5.47,glass,stone,.09,.94,7,.25)
      block(m,s*x,4.23,.17,1.77,.23,.56,stone)
    }
    block(m,s*8.84,0,.19,.87,12.94,.61,stone)
    block(m,s*8.84,11.81,.24,1.16,.44,.98,pale)
    tier(m,s*3.35,.04,.23,.28,5.41,pale,8)
  }
  block(m,0,10.38,.09,18.52,.38,.43,stone)
  row(9,1.89,x=>windowArch(m,x,10.98,1.23,1.27,ash,pale))
  windowArch(m,0,.21,6.03,8.85,ash,pale,.12,3.53)
  windowArch(m,0,.24,3.57,7.04,wood,stone,.21,2.18)
  m.pop()
  m.pop()
}

export function gethsemane(m:M) {
  m.push(0,0,0,-pi/2+.15)
  block(m,0,-2.3,-1.7,26.51,11.94,34.07,0xb19980)
  block(m,0,9.64,-1.7,26.92,.44,34.41,pale)
  row(3,8.56,x=>row(4,8.1,z=>dome(m,x,10.15,z-1.71,4.06,1.97,lead,12,4)))
  facade(m,26.51,34.07,(_,i)=>{
    if(i%2===1) row(4,7.86,x=>windowArch(m,x+1.7,3.11,1.36,4.68,0x4f5061,pale))
  })
  block(m,0,-.84,18,27.26,1.22,6.1,pale)
  m.push(0,0,15.35)
  row(3,8.25,x=>{
    windowArch(m,x,.42,4.72,7.69,ash,pale,.13,2.73,9,.32)
    windowArch(m,x,.44,3.66,6.87,shade,0xa88157,.19,2.13,8,.22)
    light(m,x,.49,2.96,4.88,wood,false,.23)
    block(m,x,.5,.26,.09,4.87,.08,iron,0)
    for(const s of [-1,1]) block(m,x+s*1.83,.47,.25,.17,4.97,.29,0xc39f6c)
  })
  m.pop()
  block(m,0,10.04,17.5,26.92,.49,5.88,pale)
  m.push(0,.38,19.81)
  arcade(m,3,8.25,6.31,3.29,1.05,pale,1.06,10)
  row(4,8.25,x=>{
    tier(m,x,0,.55,.54,6.23,stone,10,.44)
    block(m,x,5.93,.52,1.53,.61,1.51,pale)
    block(m,x,10.19,.4,1.53,.61,1.51,pale)
    // Stone finials simplify the sculptural groups at this scale.
    tier(m,x,10.8,.36,.44,1.87,pale,7,.29)
  })
  m.pop()
  m.material=0
  m.tri([-13.35,10.51,19.41],[13.35,10.51,19.41],[0,14.54,19.41],0xb19250)
   .tri([-10.71,10.7,19.45],[10.71,10.7,19.45],[0,13.92,19.45],0x816b54)
  for(const s of [-1,1]){
    m.beam([s*13.45,10.51,19.45],[0,14.81,19.45],.41,pale)
    m.beam([s*10.09,10.71,19.5],[0,12.56,19.5],.19,0xc2a35a)
  }
  cross(m,0,14.75,19.45,2.11)
  m.pop()
}

/** Hotel Citadel. Salmon 1936 no. 31 and 1945 no. 45. The main
 * entrance faces the square. The diagonal lane passes the west corner. */
export function imperial(m:M) {
  streetHead(m)
  const shutter=0x687567, linen=0xe3d4b3
  m.push(0,0,0,.09)
  const balcony=(x:number,y:number,w:number)=>{
    block(m,x,y,.42,w,.16,.88,pale)
    block(m,x,y+.99,.86,w,.09,.074,iron,0)
    for(const s of [-1,1])block(m,x+s*w/2,y+.99,.43,.061,.09,.86,iron,0)
    row(6,(w-.12)/5,(u,i)=>{
      block(m,x+u,y+.16,.86,.047,.8,.056,iron,0)
      if(i<5) m.beam([x+u,y+.18,.86],[x+u+(w-.12)/5,y+.93,.86],.041,iron)
    })
  }
  const upper=(x:number,y:number,arched=false)=>{
    if(arched)windowArch(m,x,y+.18,1.24,2.59,glass,pale,.074,.63)
    else {
      light(m,x,y+.18,1.51,2.46)
      block(m,x,y+2.67,.08,1.98,.2,.32,pale)
      for(const s of [-1,1]){
        block(m,x+s*.82,y+.18,.084,.15,2.46,.16,pale)
        block(m,x+s*.578,y+.18,.079,.39,2.45,.074,shutter,0)
      }
    }
    block(m,x,y+.18,.1,.071,2.11,.09,pale)
    balcony(x,y,arched?1.58:2.39)
  }
  const shop=(x:number)=>{
    light(m,x,.32,2.92,3.19,shade)
    for(const dx of [-.69,.69]){
      block(m,x+dx,.32,.08,.079,3.18,.08,wood,0)
      block(m,x+dx,.33,.09,1.29,.61,.09,wood,0)
    }
    block(m,x,3.72,.09,3.31,.48,.16,shutter,0)
    m.material=0
    m.box(x,2.98,.87,3.26,.096,1.93,linen,0,.51,0)
    block(m,x,2.33,1.69,3.28,.23,.08,linen,0)
    for(const s of [-1,1])m.beam([x+s*1.56,2.18,.15],[x+s*1.56,2.46,1.66],.065,iron)
  }
  // The solid lintel spans a free passage through the shop floor.
  terrace(m,[[-11,-3.7],[-1.58,-3.7],[-1.58,3.7],[-9.25,3.7],[-11,1.95]],-1.43,4.19,stone,stone)
  block(m,6.29,-1.43,0,9.42,5.62,7.4,stone)
  block(m,0,-.66,0,3.17,.77,8.17,ash)
  terrace(m,[[-11,-3.7],[11,-3.7],[11,3.7],[-9.25,3.7],[-11,1.95]],4.19,13.31,stone,stone)
  terrace(m,[[-11.2,-3.91],[11.2,-3.91],[11.2,3.91],[-9.32,3.91],[-11.2,2.03]],13.31,13.66,pale,pale)
  m.push(0,0,3.7)
  for(const y of [4.22,8.73,12.79])block(m,.81,y,0,20.31,.24,.42,pale)
  for(const x of [-7.27,-3.71,3.71,7.27]){
    shop(x)
    for(const y of [4.83,9.01])upper(x,y)
  }
  for(const s of [-1,1]){
    for(const x of [1.47,1.96]){
      block(m,x*s,0,.14,.49,.61,.67,ash)
      tier(m,x*s,.61,.18,.214,3.21,pale,8,.19)
      block(m,x*s,3.82,.14,.51,.31,.68,pale)
    }
    tier(m,s*1.35,4.61,.15,.203,3.84,pale,9)
    tier(m,s*1.35,8.98,.15,.203,3.52,pale,9)
  }
  block(m,0,4.06,.18,4.58,.25,.81,pale)
  for(const y of [4.83,9.01]){
    for(const x of [-.44,.44])windowArch(m,x,y+.17,.72,2.54,glass,pale,.075,.39)
    balcony(0,y,2.18)
  }
  for(const x of [-8.94,-5.48,-1.89,1.89,5.48,9.83]){
    block(m,x,13.66,-.21,.69,.81,.69,stone)
    tier(m,x,14.47,-.21,.19,.35,pale,8,.34)
    tier(m,x,14.82,-.21,.34,.28,pale,8,.21)
  }
  block(m,.81,13.66,-.21,20.17,.56,.42,stone)
  m.pop()
  // Chamfered corner over the old shopfront, visible in Matson 15155.
  m.push(-10.125,0,2.825,-pi/4)
  windowArch(m,0,.67,1.37,3.01,wood,pale,.07,.74)
  for(const y of [4.83,9.01])upper(0,y,true)
  m.pop()
  // A short return beside the clipped corner also overlooks the Latin lane.
  m.push(-11,0,-.87,-pi/2)
  for(const x of [-1.29,1.29]){
    windowArch(m,x,.37,1.37,3.08,wood,pale)
    for(const y of [4.83,9.01])upper(x,y,true)
  }
  for(const y of [4.22,8.73,12.79])block(m,0,y,0,5.68,.23,.32,pale)
  m.pop()
  m.push(11,0,0,pi/2)
  for(const x of [-1.81,1.81]){
    light(m,x,.31,2.4,3.27,wood)
    for(const y of [5.18,9.34])light(m,x,y,1.23,2.11)
  }
  m.pop()
  // Shop courts behind the central passage. Leave the passage open
  // throughout, with galleries directed inward and shutters on both lanes.
  block(m,0,-1.2,-13.32,4.12,1.31,19.25,0xcab697)
  for(const s of [-1,1]){
    const len=s===1?21.21:16.32
    const w=s===1?8.56:11.3
    const x=s*(2.02+w/2),z=-3.68-len/2
    block(m,x,-1.62,z,w,13.04,len,stone)
    block(m,x,11.42,z,w+.25,.33,len+.28,pale)
    block(m,x,11.75,z,w,.47,len,ash)
    m.push(s*2.02,0,z,-s*pi/2)
    row(s>0?5:4,3.89,u=>{
      windowArch(m,u,.21,2.19,3.42,wood,pale)
      for(const y of [4.93,8.51])light(m,u,y,1.22,2.07)
    })
    m.pop()
    m.push(s*(w+2.02),0,z,s*pi/2)
    row(s>0?6:5,3.1,u=>{
      light(m,u,.4,1.89,3.11,wood)
      for(const y of [4.98,8.67])light(m,u,y,1.23,1.99)
    })
    m.pop()
  }
  m.pop()
}

/** The front and its towers face back across the long court, with
 * a perpendicular wing along Suleiman Road opposite New Gate. */
export function notreDame(m:M) {
  m.push(0,0,0,2.16)
  block(m,0,-2,18.21,98,2.08,44.6,0xc0aa88)
  block(m,0,-2,0,98.8,19.9,15.3,0xd2ba9a)
  block(m,0,17.9,0,99.22,.47,15.68,pale)
  block(m,0,18.37,0,98.94,.77,15.42,stone)
  for(const s of [-1,1]){
    m.push(s*42.17,0,24.17)
    block(m,0,-2.9,0,14.46,20.82,33.57,stone)
    block(m,0,17.92,0,14.86,.54,33.97,pale)
    m.push(0,0,16.79)
    row(3,3.54,x=>{
      for(const y of [1.21,5.51,9.81,14.11]) windowArch(m,x,y,1.36,2.48,glass,pale)
    })
    m.pop()
    for(const side of [-1,1]){
      m.push(7.23*side,0,0,side*pi/2)
      row(9,3.38,x=>{
        for(let k=0;k<4;k++) light(m,x,1.04+k*4.3,1.41,2.51,glass,false)
      })
      m.pop()
    }
    m.pop()
  }
  for(const s of [-1,1]){
    m.push(0,0,7.65*s,s>0?0:pi)
    for(const side of [-1,1]) {
      row(7,3.21,x=>{
        for(let i=0;i<4;i++){
          if(i===0) windowArch(m,x+22.9*side,1,1.53,2.9,shade,pale)
          else light(m,x+22.9*side,1.04+4.27*i,1.47,2.45,glass,false)
        }
      })
    }
    for (const y of [4.32,8.59,12.86]) block(m,0,y,0,98.9,.25,.48,pale)
    m.pop()
  }
  for(const s of [-1,1]){
    m.push(s*9.08,0,8.36)
    tier(m,0,-1,0,4.54,26.11,stone,16)
    for(const y of [4.41,13.24,19.35,24.91]) tier(m,0,y,0,4.76,.43,pale,16)
    around(m,12,4.36,()=>windowArch(m,0,20.39,1.14,3.57,shade,pale,.11))
    around(m,12,4.38,()=>block(m,0,25.33,0,1.17,1.02,.81,pale))
    m.pop()
  }
  block(m,0,.1,9.73,12.97,20.22,6.65,stone)
  m.push(0,0,13.08)
  windowArch(m,0,.14,7.12,9.47,ash,pale,.07,3.74,11,.4)
  windowArch(m,0,.16,5.93,8.31,wood,pale,.15,3.07,11,.41)
  m.material=14
  m.cylinder(0,14.21,.09,3.45,3.45,.32,20,pale,0,pi/2)
   .cylinder(0,14.21,.28,2.91,2.91,.15,20,glass,0,pi/2)
  for(let i=0;i<8;i++) m.box(0,14.21,.44,.14,5.81,.13,pale,0,0,pi*i/8)
  m.pop()
  // Reduced silhouette of the roof sculpture and its high pedestal.
  tier(m,0,20.32,9.92,3.48,4.77,pale,8,2.08)
  tier(m,0,25.09,9.92,1.83,4.93,0xbda886,8,.74)
  m.sphere(0,30.37,9.92,.77,.82,.76,stone,8)
  m.pop()
}

export function augusta(m:M) {
  m.push(0,0,0,-.235)
  block(m,0,-2,0,40.31,2.14,76.44,0xb9a584)
  for(const s of [-1,1]) {
    block(m,s*14.82,-2.91,0,11.79,17.83,76.53,stone)
    block(m,s*14.82,14.92,0,12.4,.61,77.02,pale)
    block(m,0,0,s*29.63,18.34,13.14,16.96,ash)
    for(const sign of [-1,1]){
      m.push(s*14.82+sign*5.9,0,0,sign*pi/2)
      row(13,5.24,x=>{
        light(m,x,1.53,1.72,2.81,shade,false)
        windowArch(m,x,7.82,1.95,3.67,glass,pale)
      })
      m.pop()
    }
  }
  block(m,-8,0,40,20.34,16.79,18.58,stone)
  block(m,-8,16.79,40,20.8,.51,19,pale)
  m.push(-8,0,49.29)
  row(3,4.96,x=>windowArch(m,x,8.11,2.57,6.37,glass,pale))
  windowArch(m,0,.14,4.36,6.36,wood,pale)
  block(m,0,7.04,0,20.46,.36,.42,pale)
  m.pop()
  m.push(-18.17,0,43,-pi/2)
  row(3,3.66,x=>windowArch(m,x,8.11,1.89,6.37,glass,pale))
  m.pop()
  m.push(-12.77,0,35.03)
  block(m,0,-1,0,9.18,42.12,9.18,pale)
  for(const h of [19.12,28.44,35.03,41.12]) block(m,0,h,0,9.81,.42,9.8,ash)
  facade(m,9.18,9.18,()=>{
    for(const y of [21.54,29.96,36.09]){
      row(2,2.72,x=>windowArch(m,x,y,1.77,4.19,shade,stone))
    }
  })
  tier(m,0,41.54,0,7.03,10.41,lead,4,.13,0)
  cross(m,0,51.96,0,1.96)
  m.pop()
  m.pop()
}
