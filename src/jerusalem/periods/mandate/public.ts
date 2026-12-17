import type { M } from './craft.ts'
import { arcade, around, ash, block, cross, dome, facade, glass, iron, lead, light, pale,
  pi, row, shade, stone, tier, windowArch, wood, zinc } from './craft.ts'

/** The museum has a nearly east–west pool axis, a tower over the east
 * entrance and wings enclosing smaller open courts on either side. */
export function museum(m:M) {
  m.push(0,0,0,pi/2-.24)
  block(m,0,-2.39,0,50,2.54,62,0xd8c6a9)
  block(m,0,.15,0,6.96,.22,24,pale)
  block(m,0,.37,0,6.41,.025,23.36,0x5a837b,0)
  for(const s of [-1,1]){
    block(m,4.49*s,.15,0,.96,.57,18,0x6c7749,0)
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

export function station(m:M) {
  m.push(0,0,0,-pi/2+.07)
  block(m,0,-1.7,3.51,70,1.93,24.11,0xb5a58f)
  block(m,0,.23,0,18.56,10,14.42,stone)
  block(m,0,10.23,0,19.21,.6,15.06,0xa59b89)
  facade(m,18.56,14.42,(w,i)=>{
    const n=i%2===0?5:3
    row(n,3.49,x=>{
      windowArch(m,x,.62,1.8,3.81,wood,pale)
      windowArch(m,x,6.36,1.53,2.83,glass,pale)
    })
    block(m,0,5.25,0,w,.27,.49,pale)
  })
  for(const s of [-1,1]){
    block(m,s*19.73,.23,0,20.91,5.21,11.63,stone)
    block(m,s*19.73,5.44,0,21.39,.49,12.32,0xa69c8d)
    for(const j of [-1,1]){
      m.push(19.73*s,0,5.82*j,j>0?0:pi)
      row(5,3.78,(x,i)=>windowArch(m,x,.43,1.99,3.81,i%2?wood:glass,pale))
      m.pop()
    }
  }
  block(m,0,4.56,10.48,65.21,.31,8.53,zinc,0)
  row(12,5.74,x=>{
    tier(m,x,.23,13.88,.12,4.33,iron,7,.12,0)
    m.material=0
    m.beam([x,3.19,13.88],[x,4.57,11.73],.11,iron)
    m.beam([x,3.19,13.88],[x+1.42,4.56,13.88],.095,iron)
  })
  m.pop()
}

const verdigris=0x517864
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

export function imperial(m:M) {
  m.push(0,0,0,-.619)
  block(m,0,-2.21,13.14,38,15.42,11.32,stone)
  block(m,0,13.21,13.14,38.57,.57,11.83,pale)
  block(m,0,0,-13.14,38,11.84,11.33,ash)
  for(const s of [-1,1]) block(m,s*13.46,0,0,11.08,12.43,15.66,stone)
  block(m,0,-1,0,16.45,1.13,15.47,0xc3b290)
  m.push(0,0,18.81)
  row(9,3.93,(x,i)=>{
    windowArch(m,x,.12,2.76,4.11,i===4?shade:wood,pale,.14,1.58)
    for(const y of [5.17,9.14]){
      windowArch(m,x,y,1.62,2.95,glass,pale)
      if(i%2!==0) continue
      block(m,x,y,.8,3.41,.22,1.62,pale)
      block(m,x,y+1.12,1.52,3.41,.1,.13,iron,0)
      row(9,.39,u=>block(m,x+u,y+.21,1.52,.057,.91,.06,iron,0))
    }
  })
  m.pop()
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
