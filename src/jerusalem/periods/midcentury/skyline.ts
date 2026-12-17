import type {M} from './stone.ts'
import {arcade, arch, ashlar, block, cap, cross, cypress, disc, dusk,
  edge, flight, glass, lead, light, mason, old, pale, panel, pi, roof, shade, smooth, turn} from './stone.ts'

export const damascus=mason(m=>{
  m.push(0,0,0,-2.48)
  block(m,0,0,35.8,15.84,-2.63,.08,old)
  arch(m,0,4.29,0,5.32,2.49,10.96,13.49,ashlar,12)
  block(m,0,0,15.17,13.49,10.96,12.54,ashlar)
  for(const side of [-1,1]){
    block(m,side*5.19,0,5.06,13.49,-2.71,11.06,ashlar)
    block(m,side*12.19,1.82,9.31,17.72,-2.84,14.44,old)
    block(m,side*12.19,1.82,9.6,17.94,14.42,14.78,pale)
    for(const a of [0,side*pi/2,pi]){
      m.push(side*12.19,0,1.82,a)
      const w=Math.abs(a)===pi/2 ? 17.72:9.31
      const d=w>10 ? 4.66:8.88
      for(let j=0;j<13;j++){
        const n=w>10?7:4
        for(let i=0;i<n;i++)panel(m,w*((i+.5)/n-.5),j*1.07+.2,d+.06,w/n-.056,1.03,[ashlar,old,0xb49f82][(i+j*2)%3])
      }
      for(let j=0;j<Math.round(w/2);j++){
        const x=w*((j+.5)/Math.round(w/2)-.5)
        block(m,x,d-.27,1.21,.85,14.76,15.69,ashlar)
        m.cylinder(x,15.95,d-.27,0,.87,.59,4,pale,pi/4)
      }
      m.pop()
    }
    for(const x of [2.89,4.16])block(m,side*x,6.91,.34,.42,.09,4.58,edge)
    for(let i=0;i<4;i++)block(m,side*(3.29+1.12*i),6.85,.91,.57,10.46,11.13,pale)
  }
  block(m,0,6.92,12.1,.61,11.02,11.46,edge)
  block(m,0,6.89,4.21,.45,7.22,8.39,pale)
  panel(m,0,7.36,7.129,3.86,.88,old)
  for(let i=0;i<14;i++){
    const ring=(k:number,r:number):[number,number,number]=>[-r*Math.cos(pi*k/14),4.29+r*Math.sin(pi*k/14),6.993]
    m.quad(ring(i,2.66),ring(i+1,2.66),ring(i+1,3.14),ring(i,3.14),i%2 ? old:edge)
  }
  for(const x of [-4.85,-2.42,0,2.42,4.85]){
    const y=9.08-Math.abs(x)*.31
    m.cylinder(x,y,6.94,.43,.43,.37,8,pale,0,pi/2)
    m.cylinder(x,y,7.15,.26,.26,.08,8,old,0,pi/2)
  }
  m.pop()
})

export const ymca=mason(m=>{
  m.push(0,0,0,1.24)
  block(m,0,0,44,22,-3.7,15.64,pale)
  block(m,0,0,44.82,22.73,15.64,16.11,edge)
  for(const s of [-1,1]){
    block(m,15.74*s,11.52,10.46,2.44,-1.15,13.1,ashlar)
    for(let k=0;k<3;k++){
      const x=s*(12.64+k*3.08)
      light(m,x,.69,12.82,2.21,4.41,.97,dusk,.23,pale)
      for(const y of [7.33,10.27,13.41])panel(m,x,y,y<13?12.84:11.08,1.71,1.97,glass)
    }
    m.push(s*32.15,0,3.79)
    arcade(m,5,3.97,-1.29,3.44,1.73,.85,.59,pale)
    block(m,0,-1.63,21.09,4.78,5.69,6.09,edge)
    m.pop()
    m.push(s*53,0,11)
    block(m,0,0,22,38,-3.53,9.33,ashlar)
    block(m,0,0,22.3,38.4,9.33,9.74,edge)
    disc(m,0,6.18,10.63,8.97,12.38,pale,16)
    smooth(m,()=>cap(m,0,6.18,12.38,10.69,5.14,0x9b8a73,20))
    for(let j=-2;j<=2;j++)light(m,j*3.58,2.09,19.09,2.14,3.53,1.41,glass,.21,pale)
    for(let i=-3;i<=3;i++)for(const wall of [-1,1]){
      m.push(wall*11.08,0,i*4.97,wall*pi/2)
      light(m,0,2.15,0,2.23,3.54,1.31,glass,.19,pale)
      m.pop()
    }
    m.pop()
    for(let i=0;i<4;i++)cypress(m,s*(10.24+i*6.76),20.34,-.86,5.16+(i%2)*2.24)
  }
  block(m,0,9.11,14.84,14.03,-2.19,18.83,pale)
  m.push(0,0,16.13)
  for(let i=-1;i<=1;i++)light(m,i*4.41,.71,.089,3.81,3.51,2.06,dusk,.29,ashlar)
  for(let j=0;j<3;j++)for(let i=-1;i<=1;i++)light(m,i*4.28,7.21+3.41*j,.079,1.72,1.73,.87,glass,.21,edge)
  block(m,0,.17,15.24,.72,6.48,6.87,edge)
  flight(m,14,.71,3.93,5)
  m.pop()
  block(m,0,8.71,11.24,10.42,18.83,34.41,ashlar)
  for(let i=0;i<4;i++){
    m.push(0,0,8.71,i*pi/2)
    const d=i%2===0?5.29:5.69
    for(const x of [-3,0,3]){
      light(m,x,21.27,d,1.71,8.53,1.12,old,.23,pale)
      light(m,x,23.07,d+.12,.81,6.42,.66,shade)
    }
    m.pop()
  }
  disc(m,0,8.71,8.07,34.41,35.16,edge,8)
  disc(m,0,8.71,5.12,35.16,41.54,old,8)
  for(let i=0;i<8;i++){
    m.push(0,0,8.71,i*pi/4)
    light(m,0,35.62,4.82,2.74,3.51,1.32,dusk,.22,pale)
    disc(m,0,6.75,.24,35.16,40.5,pale,8)
    m.pop()
  }
  disc(m,0,8.71,7.15,40.48,41.31,pale,8)
  disc(m,0,8.71,4.83,41.31,42.36,edge,12)
  cap(m,0,8.71,42.36,4.86,3.97,old,20)
  m.pop()
})

export const rockefeller=mason(m=>{
  m.push(0,0,0,-.27)
  block(m,0,0,87,44,-4.91,.22,0xcdbb9f)
  for(const s of [-1,1]){
    block(m,0,s*18.51,72,12.61,-4.4,9.66,pale)
    block(m,0,s*18.51,72.44,13.07,9.66,9.98,edge)
    m.push(0,0,-s*9.16,s===1?0:pi)
    arcade(m,11,4.86,.22,3.57,2.02,.76,.58,ashlar)
    block(m,0,-1.43,54.33,4.24,6.13,6.47,pale)
    m.pop()
    block(m,s*34.16,0,15.3,42,-4.45,11.29,pale)
    for(const sign of [-1,1]){
      disc(m,s*33.57,sign*17.36,9.42,-4.77,12.24,ashlar,8)
      disc(m,s*33.57,sign*17.36,9.7,11.92,12.46,pale,8)
    }
    m.push(0,0,24.91*s,s===1 ? 0:pi)
    for(let k=-6;k<=6;k++)light(m,k*3.97,3.85,0,1.18,2.77,.83,glass,.16,ashlar)
    m.pop()
  }
  block(m,0,0,38.64,6.83,.22,.5,edge)
  smooth(m,()=>block(m,0,0,37.84,5.98,.5,.57,0x769a95))
  // An octagonal tower over the entry hall on the eastern side.
  m.push(34.16,0,0,pi/2)
  disc(m,0,0,10.26,9.81,20.58,pale,8)
  disc(m,0,0,10.68,20.58,21.12,edge,8)
  disc(m,0,0,8.44,21.12,23.28,ashlar,8)
  for(let i=0;i<8;i++){
    m.push(0,0,0,i*pi/4)
    for(const x of [-1.61,1.61])light(m,x,15.91,9.53,1.87,2.33,.92,shade,.15,ashlar)
    m.pop()
  }
  light(m,0,.46,7.72,6.16,4.77,3.13,dusk,.47,ashlar,10)
  m.pop()
  m.pop()
})

// Shapira, p. 29. Use the northern two-storey projection as the origin.
// Local x follows the length of the platform south, positive z faces west.
function passengerHall(m:M){
  block(m,0,0,8.2,8.3,.23,8.26,ashlar)
  for(const y of [4.43,8.04])block(m,0,0,8.48,8.57,y,y+.22,edge)
  for(const side of [-1,1]){
    m.push(0,0,0,side===1?0:pi)
    for(const x of [-3.88,3.88])block(m,x,4.16,.33,.24,.26,8.08,pale)
    // Three ground arches and a row of tall shuttered windows above.
    for(const x of [-2.44,0,2.44]){
      light(m,x,.28,4.17,1.62,2.67,.87,dusk,.19,pale,10)
      panel(m,x,.32,4.21,1.48,2.54,0x4e4132)
      panel(m,x,.32,4.24,.075,2.58,old)
      panel(m,x,2.86,4.23,1.66,.093,old)
      panel(m,x,5.36,4.18,1.16,1.98,glass)
      panel(m,x,5.36,4.22,.066,1.98,ashlar)
      panel(m,x,6.53,4.22,1.16,.085,ashlar)
      for(const sign of [-1,1]){
        block(m,x+sign*.85,4.22,.43,.09,5.36,7.34,0x555f52)
        for(let k=0;k<6;k++)panel(m,x+sign*.85,5.52+k*.29,4.28,.39,.039,0x393e38)
      }
      block(m,x,4.19,1.45,.32,5.24,5.36,edge)
      block(m,x,4.19,1.48,.24,7.34,7.46,pale)
    }
    // Shallow gable over the tall central bay.
    for(const s of [-1,1])m.beam([s*4.36,8.42,4.43],[0,10.33,4.43],.19,pale,.19)
    m.cylinder(0,8.92,4.45,.36,.36,.13,16,pale,0,pi/2)
    m.cylinder(0,8.92,4.53,.26,.26,.12,16,shade,0,pi/2)
    m.pop()
    m.push(0,0,0,side*pi/2)
    panel(m,0,5.32,4.14,1.27,2.03,glass)
    block(m,0,4.15,1.54,.26,5.15,5.29,edge)
    block(m,0,4.15,1.51,.18,7.37,7.59,pale)
    m.pop()
  }
  m.push(0,0,0,pi/2)
  smooth(m,()=>roof(m,0,0,8.74,8.68,8.26,1.98,0x938d84))
  m.pop()
}

function stationWing(m:M,x:number,w:number,bays:number){
  m.push(x,0,0)
  block(m,0,0,w,6.4,.23,4.57,pale)
  block(m,0,0,w+.14,6.59,4.38,4.62,edge)
  smooth(m,()=>block(m,0,0,w+.14,6.62,4.62,4.78,0x99938a))
  for(const side of [0,pi]){
    m.push(0,0,0,side)
    for(let j=0;j<bays;j++){
      const at=(j+.5-bays*.5)*w/bays
      const door=j%3===1
      light(m,at,door ? .29:1.02,3.24,1.44,door ? 2.58:1.85,.75,door?dusk:glass,.16,ashlar,8)
      panel(m,at,door ? .29:1.02,3.27,.069,door ? 2.56:1.82,old)
      panel(m,at,2.83,3.28,1.43,.073,old)
      if(!door)block(m,at,3.25,1.83,.28,.92,1.04,edge)
    }
    m.pop()
  }
  m.pop()
}

// Separate, broad southern goods building. Its roof and bay rhythm are
// estimates. The survey label “Custom House” sits here, south of the hall.
function goodsBuilding(m:M){
  m.push(48.2,0,-9.47)
  block(m,0,2.08,44.54,23.42,-1.81,.57,old)
  block(m,0,0,43.62,19.28,.57,5.61,ashlar)
  for(const side of [-1,1]){
    smooth(m,()=>roof(m,0,side*4.89,44.41,9.78,5.61,1.32,0x918477))
    m.push(0,0,0,side===1?0:pi)
    for(let j=-3;j<=3;j++){
      const x=j*6.12
      block(m,x,9.69,3.41,.23,.59,3.81,shade)
      for(const s of [-1,1])panel(m,x+s*.85,.62,9.82,1.63,2.96,0x78604d)
      panel(m,x,4.29,9.72,3.17,.63,glass)
      block(m,x,9.78,3.87,.26,3.73,3.97,pale)
    }
    m.pop()
  }
  m.pop()
}

export const terminus=mason(m=>{
  m.push(0,0,0,-pi/2+.062)
  block(m,-5.74,2.17,53.4,14.52,-2.36,.25,old)
  block(m,-5.74,9.26,53.4,.34,.25,.34,pale)
  passengerHall(m)
  stationWing(m,-17.75,27.3,9)
  stationWing(m,12.1,16,5)
  // The lean-to covers the west platform. Its reach past the wing face
  // is 5.94 m. The closely spaced braces stay under the edge of the roof.
  smooth(m,()=>{
    for(let j=0;j<=12;j++){
      const x=-30.83+j*4.17
      disc(m,x,8.29,.096,.25,4.06,shade,8)
      m.beam([x,3.16,8.29],[x,4.07,6.69],.09,shade)
      m.beam([x,3.21,8.29],[x,4.07,9.01],.09,shade)
      m.beam([x,3.99,9.1],[x,4.38,3.07],.095,shade)
    }
    block(m,-5.79,8.27,52,.17,3.89,4.06,shade)
    m.box(-5.79,4.25,6.1,52,.17,6.09,lead,0,.066)
    block(m,-5.79,9.1,52,.13,3.98,4.21,0x555f60)
  })
  goodsBuilding(m)
  m.pop()
})

function onion(m:M,x:number,z:number,y:number,r:number){
  m.push(x,y,z)
  disc(m,0,0,r*.82,-r*.41,r*1.56,pale,12)
  disc(m,0,0,r*.87,r*1.39,r*1.59,edge,12)
  for(let i=0;i<6;i++){
    m.push(0,0,0,i*pi/3)
    light(m,0,r*.21,.81*r,.36*r,.78*r,.22*r,shade,.064*r,ashlar,4)
    m.pop()
  }
  m.push(0,r*1.59,0)
  smooth(m,()=>{
    turn(m,[[r*.69,0],[r,.33*r],[1.05*r,.72*r],[.97*r,1.05*r],[.64*r,1.49*r],[.26*r,1.94*r],[0,2.62*r]],16,0xc79f53,0xcfa960)
    cross(m,r*2.47,r*.97)
  })
  m.pop()
  m.pop()
}

export const magdalene=mason(m=>{
  m.push(0,0,0,-1.52)
  block(m,0,0,21.2,21.3,-3.71,10.72,pale)
  block(m,0,0,21.88,21.91,10.61,10.93,edge)
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    for(const x of [-6.97,0,6.97]){
      m.cylinder(x,10.76,10.38,3.34,3.34,.76,16,pale,0,pi/2)
      light(m,x,9.56,10.79,5.97,1.25,3.18,ashlar,.42,pale,8)
      light(m,x,3.33,10.83,1.89,3.84,1.24,glass,.25,edge)
    }
    m.pop()
  }
  disc(m,0,0,5.49,10.9,13.71,pale,12)
  onion(m,0,0,13.7,3.92)
  for(const side of [-1,1]){
    for(const z of [-6.37,6.37])onion(m,6.47*side,z,10.96,2.46)
    block(m,4.38*side,11.94,3.68,3.84,-2.57,9.11,pale)
    onion(m,4.38*side,11.94,9.11,1.39)
  }
  block(m,0,12.59,8.24,5.24,-2.11,6.26,ashlar)
  light(m,0,.31,15.27,3.51,3.25,1.98,dusk,.32,pale)
  smooth(m,()=>cap(m,0,12.56,6.26,3.61,2.07,lead))
  m.pop()
})

export const ascension=mason(m=>{
  block(m,0,0,10.53,10.53,-3.35,17.44,pale)
  for(let i=0;i<3;i++){
    const base=17.44+i*10.58, r=5.94-i*.43
    disc(m,0,0,r,base,base+10.57,pale,8)
    disc(m,0,0,r+.52,base,base+.63,ashlar,8)
    for(let j=0;j<8;j++){
      m.push(0,0,0,j*pi/4)
      light(m,0,base+1.43,r*.924+.059,2.25,5.91,1.47,dusk,.27,edge)
      for(const side of [-1,1])disc(m,side*1.66,r*.924+.056,.21,base+.66,base+9.81,ashlar,6)
      m.pop()
    }
  }
  disc(m,0,0,5.74,48.93,49.81,edge,8)
  smooth(m,()=>{
    turn(m,[[5.57,49.81],[5.01,50.67],[2.56,53.63],[1.57,55.96],[1.54,58.64],[0,61.45]],8,lead,0x636a6f)
    cross(m,61.42,2.58)
  })
})
