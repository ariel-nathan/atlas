import type {M} from './stone.ts'
import type {V3} from '../../../mesh.ts'
import {arcade, ashlar, block, cypress, disc, edge, flight, glass, mason, old,
  pale, panel, pi, shade, smooth, turn} from './stone.ts'

const ivory=0xe4ded0, concrete=0xbdb5a3, tile=0xeae9df, basalt=0x343739

// The lid of a scroll jar. A broad overhanging shoulder rises into the narrow
// re-entrant neck. A slightly raised rim surrounds the small dark roof light.
export const shrine=mason(m=>{
  m.push(0,0,0,.225)
  block(m,0,0,45.8,45.8,-2.94,.46,0xd1c5ac)
  block(m,0,0,37.6,37.6,.46,.91,0x9d9785)
  smooth(m,()=>{
    block(m,0,0,36.36,36.36,.91,.944,0x6f999c)
    const section:[number,number][]=[
      [12.51,.88],[13.12,1.64],[13.45,2.41],[13.51,3.08],[13.38,3.8],
      [12.88,4.61],[11.84,5.44],[10.33,6.13],[8.56,6.71],[6.52,7.19],
      [4.59,7.74],[3.28,8.32],[2.41,8.91],[2.06,9.45],[2.01,10.19],
      [2.19,10.57],[2.64,10.93],[2.76,11.18],[2.66,11.43],[1.88,11.46]]
    turn(m,section,64,tile,0xe4e4dc)
    disc(m,0,0,1.91,11.14,11.35,glass,24)
    // Thin concentric tile joints, following the actual shell slope.
    for(let i=2;i<15;i++){
      const [r,y]=section[i], [rr,yy]=section[i+1]
      const z=(14-i)*.0008+.006
      turn(m,[[r+z,y+z],[r+(rr-r)*.057+z,y+(yy-y)*.057+z]],64,0xd1d5cd)
    }
  })
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      block(m,18.38*s,18.38*t,2.13,2.13,.61,1.92,ashlar)
      block(m,18.38*s,18.38*t,1.79,1.79,1.92,2.16,edge)
    }
    block(m,27.14,13.52*s,11.51,18.75,-1.78,.433,pale)
  }
  // A recessed approach, with staggered solid rails along the flight.
  m.push(27.77,0,-12.54,pi)
  flight(m,6.26,.46,8.74,5)
  m.pop()
  block(m,27.86,1.51,6.38,18.54,-1.64,.067,old)
  for(let i=0;i<10;i++)for(const side of [-1,1]){
    const h=.73+(i/9)**2*2.26
    block(m,27.86+side*3.13,-7+i*1.73,.62,1.57,.04,h,pale)
  }
  block(m,27.86,10.56,6.98,1.13,-1.16,3.24,pale)
  panel(m,27.86,.08,11.16,5.31,2.67,shade)
  block(m,36.36,0,9.73,45.85,-1.94,.46,0xcabda2)
  smooth(m,()=>{
    block(m,35.16,0,2.1,20.94,.46,8.24,basalt)
    for(const side of [-1,1]){
      m.push(35.16+side*1.07,0,0,side*pi/2)
      for(let i=0;i<8;i++)for(let j=0;j<5;j++){
        panel(m,(i-3.5)*2.57,.54+j*1.52,0,2.54,1.5,[0x3e4140,0x383b3b,0x414443][(i+j*2)%3])
      }
      m.pop()
    }
  })
  for(const [i,z] of [-17,-9,5,15].entries())cypress(m,-21.35,z,.46,5.61+(i*3)%4)
  m.pop()
})

// The original museum galleries are composed in 12 m units. On each unit
// four shallow ruled surfaces pitch inwards towards one central support.
function shell(m:M,x:number,z:number,y:number){
  m.push(x,y,z)
  for(let k=0;k<4;k++){
    m.push(0,0,0,k*pi*.5)
    m.tri([-5.98,.46,5.98],[5.98,.46,5.98],[0,0,0],0xcdc7b7)
    m.quad([-5.98,0,5.98],[5.98,0,5.98],[5.98,.46,5.98],[-5.98,.46,5.98],ivory)
    m.pop()
  }
  m.pop()
}
function pavilion(m:M,x:number,z:number,n:number,k:number,base:number,h:number){
  const w=n*12, d=k*12, roof=base+h
  block(m,x,z,w-2.42,d-2.42,-4.57,base+1.82,old)
  block(m,x,z,w-.86,d-.86,base+1.82,roof-1,0xcdbda1)
  smooth(m,()=>{
    block(m,x,z,w-1.48,d-1.48,roof-1,roof,glass)
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){
      shell(m,x+(i+.5-n*.5)*12,z+(j+.5-k*.5)*12,roof)
    }
  })
  for(let j=0;j<4;j++){
    m.push(x,0,z,j*pi/2)
    const count=j%2===0?n:k, face=(j%2===0?d:w)*.5
    for(let i=0;i<count;i++){
      const q=(i+.5-count*.5)*12
      block(m,q,face-.94,.47,.48,base-.47,roof,concrete)
      panel(m,q,base+.17,face-1.19,10.04,1.46,glass)
      panel(m,q+2.77,base+.17,face-1.15,.14,1.46,ivory)
      panel(m,q-2.77,base+.17,face-1.15,.14,1.46,ivory)
    }
    m.pop()
  }
}

// Curved retaining walls form an amphitheatre of gravel below the galleries.
// The artwork itself falls outside the building reconstruction.
function garden(m:M){
  m.push(-49,0,18,-1.54)
  // Continue the paving under the center and down the two outer edges.
  block(m,0,0,62,18,-4.73,.18,0xb4a68a)
  for(let band=0;band<4;band++){
    const r=19+band*7.2, base=3.83-band*1.09
    function point(i:number,d:number,h:number):V3{
      const t=(i/20-.5)*1.92
      return [Math.sin(t)*d,h,Math.cos(t)*d]
    }
    for(let i=0;i<20;i++){
      if(band===0){
        m.tri(point(i,r-7.24,base-.32),point(i+1,r-7.24,base-.32),[0,base-.32,0],0xc7b99d)
      }
      if(i===0||i===19){
        const idx=i===0 ? 0:20
        const a=i===0?r:r-7.24, b=i===0?r-7.24:r
        m.quad(point(idx,a,-4.7),point(idx,b,-4.7),point(idx,b,base-.32),point(idx,a,base-.32),old)
      }
      m.quad(point(i,r,-4.7),point(i+1,r,-4.7),point(i+1,r,base),point(i,r,base),old)
      m.quad(point(i,r,base),point(i+1,r,base),point(i+1,r-.67,base),point(i,r-.67,base),pale)
      m.quad(point(i,r-.46,base-.32),point(i+1,r-.46,base-.32),point(i+1,r-7.24,base-.32),point(i,r-7.24,base-.32),0xc7b99d)
    }
  }
  m.pop()
}

export const galleries=mason(m=>{
  m.push(0,0,0,.225)
  block(m,0,0,95.42,96.11,-4.25,.04,0xb4a68a)
  for(const [x,z,n,k,base,h] of [
    [6,-30,3,3,.02,8],[-24,-18,2,3,.13,6.87],
    [36,-24,2,2,.22,6.73],[18,6,3,3,.86,9.28],
    [-26,18,3,3,1.28,8.86],[12,36,2,2,.65,6.93],
    [36,36,2,2,.17,6.11]
  ])pavilion(m,x,z,n,k,base,h)
  m.push(-4.77,0,19.12)
  flight(m,7,1.57,14.39,10,.04)
  m.pop()
  garden(m)
  for(let j=0;j<8;j++)cypress(m,-51,41-j*10,0,4.2+(j*3)%5)
  m.pop()
})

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
