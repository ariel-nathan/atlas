import type { M } from './craft.ts'
import { around, ash, block, cypress, glass, iron, light, pale, pi, row, shade,
  stone, tier, windowArch, wood } from './craft.ts'

/** Holman’s 21 ft diameter, first 10 ft straight, tapering to 11 ft.
 * Model the December 1933 ruin, with a fragment of the spindle. */
export function mill(m:M){
  tier(m,0,-1.2,0,6.2,1.31,ash,18)
  tier(m,0,.11,0,3.2,3.05,0xc1ab8e,24)
  tier(m,0,3.16,0,3.2,9.75,stone,24,1.68)
  tier(m,0,12.91,0,1.74,.18,ash,24)
  tier(m,0,13.09,0,1.17,.09,shade,24)
  m.material=0
  m.beam([0,13.39,-1.77],[0,13.31,2.24],.29,iron)
  for(const z of [-1.53,1.53])block(m,0,13.16,z,.73,.43,.29,wood,0)
  around(m,4,0,i=>{
    if(i%2===0)windowArch(m,0,.11,1.16,2.22,wood,pale,3.22,.52)
    else light(m,0,.74,.66,1.34,glass,true,3.21)
    for (const y of [4.57,8.38]){
      m.push(0,y,3.22-(y-3.16)*.156,0,-.155)
      light(m,0,0,.61,1.06,shade,true)
      m.pop()
    }
  })
  for(const x of [-5.58,5.58])cypress(m,x,0,-4.01,6.22)
}

/** Long crenellated eastern front and narrow companion range. */
export function cottages(m:M){
  m.push(0,0,0,pi/2+.042)
  block(m,0,-3.5,1,118.2,3.64,10.4,ash)
  block(m,0,.14,0,117.3,4.84,7.79,stone)
  block(m,0,4.98,0,117.6,.31,8.12,pale)
  block(m,0,5.29,0,117.2,.39,7.76,0xb49a7e)
  for(const side of [-1,1]){
    m.push(0,0,side*3.91,side>0?0:pi)
    row(24,4.79,x=>{
      windowArch(m,x-.69,.23,1.17,2.83,wood,pale,.068,.53)
      windowArch(m,x+.94,.94,.95,1.99,glass,pale,.068,.53)
      if(side>0){
        tier(m,x-2.18,.14,1.69,.076,3.53,iron,6,.071,0)
        m.beam([x-2.18,2.88,1.69],[x-1.4,3.64,1.69],.063,iron)
        m.beam([x-2.18,2.88,1.69],[x-2.96,3.64,1.69],.063,iron)
      }
    })
    row(66,1.76,x=>block(m,x,5.29,-.29,.86,.93,.53,pale))
    m.pop()
  }
  m.material=0
  m.box(0,3.75,4.71,116.93,.15,2.38,0x9a5743,0,.19)
  for(const side of [-1,1]){
    block(m,53.18*side,.14,0,10.91,5.61,7.91,0xc1aa8c)
    block(m,53.18*side,5.75,0,11.23,.37,8.27,pale)
    m.push(58.66*side,0,0,side*pi/2)
    row(3,1.87,x=>windowArch(m,x,.81,.89,3.17,glass,pale))
    m.pop()
  }
  block(m,4.1,-2.19,-14.93,45.91,6.86,5.19,ash)
  block(m,4.1,4.67,-14.93,46.31,.41,5.47,0x9a624b)
  m.pop()
}
