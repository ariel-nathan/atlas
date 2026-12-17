import type {M} from './stone.ts'
import {arcade,ashlar,block,cypress,edge,flight,glass,mason,old,pale,panel,pi,shade} from './stone.ts'

const ivory=0xe4ded0,concrete=0xbdb5a3

function hotelWing(m:M,n:number){
  const w=n*3.71
  block(m,0,0,w,13.86,-4.84,9.66,pale)
  for(let i=0;i<3;i++){
    const y=i*3.17+.21
    block(m,0,7.73,w+.41,2.14,y,y+.19,ivory)
    for(let j=0;j<n;j++){
      const x=(j+.5-n*.5)*3.71
      panel(m,x,y+.33,6.992,2.85,2.35,j%3===0?0x60716f:glass)
      panel(m,x-.28,y+.33,7.043,.12,2.35,ivory)
      panel(m,x,y+.52,8.71,3.06,.56,0x8a9286)
      block(m,x,8.69,3.51,.19,y+1.11,y+1.22,edge)
      m.push(0,0,0,pi)
      panel(m,x,y+.9,6.998,1.58,1.67,glass)
      m.pop()
    }
  }
  for(let i=0;i<=n;i++)block(m,(i-n*.5)*3.71,7.79,.28,1.98,.3,9.81,ashlar)
  block(m,0,.84,w+1.09,16.81,9.66,10.17,edge)
  block(m,0,0,w*.51,8.2,10.17,10.91,concrete)
}

export const hotel=mason(m=>{
  // Low wings follow the ridge. The arches look west across the valley.
  m.push(0,0,0,-1.73)
  block(m,0,0,34.55,26.18,-4.25,7.7,ashlar)
  block(m,0,0,36.23,27.29,7.7,8.23,edge)
  block(m,0,0,22.71,19.64,8.23,9.91,concrete)
  for(let i=-3;i<=3;i++){
    panel(m,i*4.84,.54,13.16,4.48,5.82,glass)
    panel(m,i*4.84,.54,13.22,.19,5.82,ivory)
  }
  block(m,0,17.23,38.88,10.32,-4.17,.31,0xc7b89c)
  m.push(0,0,17.51)
  arcade(m,7,4.89,.31,4.37,2.31,1.12,.89,pale)
  m.pop()
  block(m,0,15.62,35.41,5.48,7.18,7.69,ivory)
  for(const s of [-1,1]){
    m.push(s*26.35,0,1.16)
    arcade(m,5,3.58,-.87,2.63,1.35,.74,.53,ashlar)
    block(m,0,-2.36,18.3,5.73,4.5,4.85,pale)
    m.pop()
    m.push(s*64.18,0,-3.71,-s*.091)
    hotelWing(m,16)
    m.pop()
    for(let j=0;j<3;j++)cypress(m,s*(20.92+j*5.14),9.74,-.61,5.26+j*1.25)
  }
  m.pop()
})

// A representative Nayot terrace. Alternate the stair position in each
// pair of flats, with separate garden doors at the lower landing.
export const nayot=mason(m=>{
  m.push(0,0,0,-.194)
  for(let j=0;j<10;j++){
    const k=j-4.5
    const offset=.044*k*k, h=.09*(k+4.5)
    m.push(8.2*k,h,offset,-k*.011)
    block(m,0,0,8.19,10.67,-3.41,6.37,0xc9bba6)
    block(m,0,0,8.35,11.12,6.37,6.66,concrete)
    block(m,0,0,8.17,10.87,3.16,3.32,ivory)
    block(m,0,8.25,8.2,5.85,-2.34,.06,0x8c9366)
    block(m,0,11.13,8.25,.35,.06,.86,old)
    block(m,-4.03,8.21,.23,5.86,.06,1.07,pale)
    const side=j%2===0 ? 1:-1
    for(const y of [.14,3.37]){
      panel(m,-1.19*side,y+.76,5.376,3.57,1.59,glass)
      panel(m,-1.19*side,y+.76,5.424,.104,1.59,ivory)
      panel(m,1.62*side,y+.04,5.368,1.01,2.29,j%2?0x66533f:0x475c57)
      panel(m,1.62*side,y+2.36,5.384,1.3,.14,ivory)
      panel(m,2.97*side,y+.79,5.391,.81,1.19,glass)
      m.push(0,0,-5.37,pi)
      panel(m,0,y+.77,0,3.63,1.37,glass)
      panel(m,0,y+.77,.046,.093,1.37,ivory)
      m.pop()
    }
    m.push(1.76*side,0,5.36)
    block(m,0,.63,1.79,1.24,3.16,3.36,concrete)
    m.push(0,0,1.25)
    flight(m,1.36,3.29,4.21,17,.06)
    for(const side of [-1,1]){
      m.beam([side*.67,4.12,0],[side*.67,.97,4.21],.066,shade)
      for(let i=0;i<6;i++)block(m,side*.67,.841*i,.067,.07,3.19-i*.638,4.12-i*.63,shade)
    }
    m.pop()
    m.pop()
    if(j%2===0)cypress(m,-2.91,9.63,.05,3.92+(j%3)*.68)
    m.pop()
  }
  m.pop()
})
