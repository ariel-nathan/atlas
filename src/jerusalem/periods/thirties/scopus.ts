import type { M } from './craft.ts'
import type { Point } from '../../types.ts'
import { ash, block, cypress, dome, facade, glass, light, pale, row, shade, stone,
  terrace, tier, windowArch, wood } from './craft.ts'

/** Lopsided U west of the Scopus road, reading room in its high block.
 * The survey labels this building separately from the earlier campus. */
export function library(m:M){
  m.push(0,0,0,-2.429)
  block(m,0,-1.93,0,43.35,16.28,14.23,stone)
  for(const y of [1.43,6.39,13.82])block(m,0,y,0,43.68,.47,14.66,pale)
  facade(m,43.35,14.23,(w,i)=>{
    row(i%2?3:11,w/(i%2?3:11),(x,j)=>{
      if(i===0&&Math.abs(x)<5)return
      windowArch(m,x,7.22,2.38,5.44,glass,pale,.09,1.21,8)
      block(m,x,7.26,.157,.11,5.51,.18,stone)
      if(i===2&&j%2)windowArch(m,x,.07,2.19,5.17,shade,pale)
      else light(m,x,2.06,1.86,3.17)
    })
  })
  block(m,0,0,7.98,11.95,15.23,3.02,0xc9b397)
  m.push(0,0,9.5)
  windowArch(m,0,.7,4.19,5.09,wood,pale,.17,2.13,10,.47)
  row(3,2.69,x=>windowArch(m,x,7.36,1.83,5.44,shade,pale))
  for (let j=0;j<5;j++)block(m,0,-1,2.38-.48*j,9.13,1.13+j*.15,.5,stone)
  m.pop()
  for(const side of [-1,1]){
    const w=side>0?27.78:13.16
    m.push(16.54*side,0,-7.11-w/2)
    block(m,0,-1.92,0,10.28,13.01,w,0xc9b49a)
    block(m,0,11.09,0,10.62,.47,w+.32,pale)
    block(m,0,11.56,0,10.36,.66,w+.08,stone)
    facade(m,10.28,w,width=>{
      row(Math.floor(width/3.34),3.37,x=>{
        light(m,x,2.41,1.49,2.39)
        windowArch(m,x,6.49,1.62,3.07)
      })
    })
    m.pop()
  }
  tier(m,0,14.35,1.91,7.12,2.17,stone,24)
  tier(m,0,16.52,1.91,7.41,.37,pale,24)
  dome(m,0,16.89,1.91,7.21,3.51,0xd2c1a5,24)
  m.pop()
}

/** 1931–33 paired columns beside the stage. The plan shows a wide
 * segment of concentric tiers, with the gap opening east to the valley. */
export function theatre(m:M){
  m.push(0,0,0,1.188)
  const at=(r:number,a:number):Point=>[r*Math.sin(a),47-r*Math.cos(a)]
  function fan(inner:number,outer:number,angle:number,y:number,col:number){
    for(let i=0;i<18;i++){
      const a=(i-9)*angle/9,b=(i-8)*angle/9
      terrace(m,[at(outer,a),at(outer,b),at(inner,b),at(inner,a)],-2,y,col,ash)
    }
  }
  fan(29,39,.437,.41,pale)
  fan(39,42,.437,.24,0xbca98c)
  for(let i=0;i<16;i++)fan(42+i*1.1,43.1+i*1.1,.482,.61+i*.36,i%2?stone:0xd1b99a)
  fan(59.6,62.67,.482,6.37,pale)
  for(const side of [-1,1]){
    m.push(19.88*side,0,8.31,-side*.486)
    block(m,0,-1.71,0,6.03,7.42,9.34,stone)
    block(m,0,5.71,0,6.51,.42,9.79,pale)
    m.push(0,0,-4.69,Math.PI)
    windowArch(m,0,.07,2.34,4.18,shade,pale)
    m.pop()
    m.pop()
    for (let i=0;i<3;i++){
      const a=side*(.162+i*.107),[x,z]=at(30.91,a)
      m.push(x,.41,z,-a)
      block(m,0,0,0,3.36,.48,1.48,pale)
      for(const s of [-1,1]){
        tier(m,s*.61,.48,0,.49,.25,ash,12)
        tier(m,s*.61,.73,0,.358,4.53,pale,12,.29)
        tier(m,s*.61,5.26,0,.34,.31,pale,12,.53)
        block(m,s*.61,5.57,0,1.05,.22,1.05,stone)
      }
      block(m,0,5.79,0,3.37,.69,1.17,pale)
      block(m,0,6.48,0,3.43,.27,1.37,stone)
      m.pop()
    }
    for(const i of [0,1,2])cypress(m,side*(27.52+i*2.14),0,5.37-i*6.73,7.24)
  }
  m.pop()
}
