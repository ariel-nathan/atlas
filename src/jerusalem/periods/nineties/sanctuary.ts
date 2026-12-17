import type {MeshBuilder as Mesh,V3} from '../../../mesh.ts'
import type {Point} from '../../types.ts'
import {arch,arcade,block,bronze,cap,finial,flags,glass,gold,green,honey,iron,lead,light,lightwell,
  masonry,navy,panel,pi,round,shade,shadow,shell,shellOf,stone,tile,turquoise,windows,zinc} from './stonework.ts'

export const bearing=.157
export const central:Point=[407.04,-112.89]
export function terrace(x:number,z:number):Point{
  return [central[0]+Math.cos(bearing)*x+Math.sin(bearing)*z,central[1]+Math.cos(bearing)*z-Math.sin(bearing)*x]
}

const top=3.95
const table:Point[]=[[-54,60],[74,60],[93,-103],[-69,-103],[-65,-22],[-55,-22]]

function podium(m:Mesh){
  for(let j=0;j<table.length;j++){
    const [x,z]=table[j],[u,v]=table[(j+1)%table.length]
    const a:V3=[x,top,z],b:V3=[u,top,v]
    m.tri([0,top,-38],a,b,0xc9baa0)
    m.quad([x,-.58,z],[u,-.58,v],b,a,honey)
    const yaw=Math.atan2(z-v,u-x)
    m.push((x+u)/2,top-.23,(z+v)/2,yaw)
    block(m,0,0,0,Math.hypot(x-u,z-v),.29,.54,light)
    m.pop()
  }
}

function diamond(m:Mesh,x:number,y:number,z:number,r:number,c:number){
  m.quad([x-r,y,z],[x,y-r,z],[x+r,y,z],[x,y+r,z],c)
}

function octagon(m:Mesh){
  const half=24.85,cos=Math.cos(pi/8)
  round(m,0,0,0,(half+.41)/cos,.48,light,8)
  round(m,0,.46,0,half/cos,4.16,0xd3c9b8,8)
  round(m,0,4.58,0,half/cos,7.37,tile,8)
  round(m,0,9.18,0,(half+.17)/cos,.24,turquoise,8)
  round(m,0,11.91,0,(half+.29)/cos,.27,light,8)
  round(m,0,12.13,0,half/cos,.71,lead,8,16.7)
  for(let i=0;i<8;i++){
    m.push(0,0,0,i*pi/4)
    m.push(0,0,half)
    m.material=0
    panel(m,0,9.58,.036,20.55,1.67,navy)
    panel(m,0,11.21,.042,20.51,.17,0x82b6b4)
    panel(m,0,4.65,.045,20.52,.23,0x8eb4a9)
    for(let k=-3;k<=3;k++){
      const x=k*2.94
      panel(m,x,.57,.023,2.78,3.94,k%2?0xbdb2a1:0xdccfba)
      panel(m,x,.78,.037,2.55,3.49,k%2?0xd3c8b9:0xccbfa9)
      panel(m,x,4.91,.03,2.76,4.12,k%2?navy:0x3b7292)
      lightwell(m,x,5.14,.068,2.32,3.7,0x86bdbd,.48)
      lightwell(m,x,5.25,.095,1.99,3.31,Math.abs(k)<3?glass:tile,.47)
      for(const dx of [-.4,0,.4])panel(m,x+dx,5.28,.109,.065,3.14,0x6ba0a3)
      for(let j=0;j<4;j++)panel(m,x,5.68+j*.56,.118,1.95,.059,0x72979b)
      for(const pos of [-.91,0,.91]){
        diamond(m,x+pos,10.36,.072,.404,turquoise)
        diamond(m,x+pos,10.36,.099,.205,pos?shell:gold)
      }
      diamond(m,x,8.94,.092,.177,light)
    }
    m.material=14
    if(i%2===0){
      // The south canopy rests on columns, the other portals are vaulted.
      lightwell(m,0,.27,.176,3.22,4.82,shadow)
      panel(m,0,.45,.198,2.67,4.01,green)
      panel(m,0,.45,.217,.102,3.96,bronze)
      for(const e of [-1,1]){
        round(m,e*2.92,0,2.76,.38,4.92,light,8)
        block(m,e*2.92,4.84,2.76,.96,.4,.96,shell)
      }
      if(i===0){
        block(m,0,5.21,1.62,8.62,.48,4.21,0x6b796d)
        block(m,0,5.66,1.61,9.09,.18,4.52,bronze)
      }else{
        arch(m,0,5.16,1.61,2.48,1.95,.64,3.62,light,10,8.06,.18)
        block(m,0,8,1.61,6.56,.34,3.81,lead)
      }
      for(let j=0;j<3;j++)block(m,0,j*.143,4.44-j*.49,7.7,.148,.58,shell)
    }
    m.pop().pop()
  }
  m.material=0
  round(m,0,12.31,0,12.44,7.86,tile,32)
  for(let i=0;i<16;i++){
    m.push(0,0,0,i*pi/8)
    lightwell(m,0,13.79,12.45,2.68,4.75,turquoise,.45)
    lightwell(m,0,13.89,12.48,2.23,4.27,navy,.46)
    for(const x of [-.49,0,.49])panel(m,x,13.95,12.52,.093,3.89,0x8ab4b2)
    for(let j=0;j<5;j++)panel(m,0,14.32+.65*j,12.53,2.03,.07,0x8eb8ad)
    m.pop()
  }
  for(const [y,c] of [[13.11,0xb4c6ac],[18.63,0x81b1ad],[19.56,gold]])
    round(m,0,y,0,12.61,.28,c,32)
  // The 1994 copper and nickel plates have a bright, newly gilded surface.
  const profile:Point[]=[[20,11.89],[20.42,12.02],[22.65,12.22],[24.89,12.11],[27,11.5],
    [29,10.51],[30.84,9.17],[32.51,7.52],[33.7,5.57],[34.67,3.36],[35.34,.93],[35.43,0]]
  shellOf(m,0,0,0,profile,48,0xf0b32f,0xffd369,1)
  // Fine circumferential joints on the lower courses.
  for(let j=1;j<10;j++){
    const [h,r]=profile[j],[H,R]=profile[j+1]
    for(const t of [0,.5]){
      const y=h+t*(H-h),s=r+t*(R-r)
      shellOf(m,0,0,0,[[y,s+.037],[y+.038,s+.037+.038*(R-r)/(H-h)]],48,0xbf8226)
    }
  }
  round(m,0,35.27,0,1.13,.28,bronze,16)
  finial(m,0,35.44,0,5.08)
  m.material=14
}

function chain(m:Mesh){
  m.push(38.6,top,0)
  round(m,0,0,0,7.49,.32,light,11)
  for(const [r,n,h] of [[6.64,11,3.34],[3.44,6,4.34]]){
    for(let j=0;j<n;j++){
      const a=j*2*pi/n
      const x=r*Math.sin(a),z=r*Math.cos(a)
      round(m,x,.31,z,.267,h,light,7,.196)
      block(m,x,h+.23,z,.62,.32,.62,stone)
      m.push(0,h+.54,0,a+pi/n)
      const span=r*Math.sin(pi/n)
      arch(m,0,0,r*Math.cos(pi/n),span-.223,1.24,.223,.5,light,6,1.7,.24)
      m.pop()
    }
  }
  m.material=0
  round(m,0,5.57,0,7.27,1.19,lead,11,3.55)
  round(m,0,6.7,0,3.58,1.72,tile,6)
  round(m,0,8.34,0,3.62,.28,turquoise,6)
  cap(m,0,8.59,0,3.15,2.93,lead,14,zinc)
  finial(m,0,11.46,0,1.82)
  m.material=14
  m.pop()
}

export const dome=masonry(m=>{
  podium(m)
  m.push(0,top,0)
  octagon(m)
  m.pop()
  chain(m)
},bearing)

export const scales=masonry(m=>{
  m.push(0,0,-60)
  for(const [side,t,count] of [[0,.38,5],[0,.86,3],[1,.51,4],[2,.33,3],[2,.75,3],
    [3,.5,3],[5,.27,4],[5,.88,3]]){
    const [x,z]=table[side],[u,v]=table[(side+1)%table.length]
    m.push(x+t*(u-x),0,z+t*(v-z),Math.atan2(z-v,u-x))
    const width=count*3.66+1.78
    for(let j=0;j<18;j++){
      block(m,0,-.42,7.63-j*.431,width,.42+(j+1)*top/18,.458,j%3?flags:light)
    }
    for(const d of [-1,1]){
      m.box(d*(width*.5+.23),2.3,3.76,.51,.73,8.94,stone,0,.465)
      block(m,d*count*1.83,top-.12,0,1.57,5.84,1.33,stone)
      block(m,d*count*1.83,top+5.64,0,1.82,.33,1.62,shell)
    }
    for(let k=1;k<count;k++){
      const X=(k-count/2)*3.66
      round(m,X,top,0,.34,3.32,light,7,.25)
      block(m,X,top+3.15,0,.81,.31,.94,shell)
    }
    for(let k=0;k<count;k++){
      const X=(k+.5-count/2)*3.66
      arch(m,X,top+3.4,0,1.5,1.68,.33,.84,light,6,top+5.62,.25)
    }
    block(m,0,top+5.59,0,width-.16,.38,1.32,light)
    if(side===0&&count===5){
      block(m,0,top+5.94,0,1.9,2.16,.64,stone)
      round(m,0,top+8.08,0,.97,.21,light,4)
      m.cylinder(0,top+7.08,.344,.69,.69,.072,12,shell,0,pi/2)
      m.beam([0,top+7.08,.398],[.22,top+6.89,.96],.084,iron)
    }
    m.pop()
  }
  // The circular fountain is about 120 m south of the octagon.
  m.push(.65,0,120.9)
  for(let j=0;j<3;j++)round(m,0,-.35,0,6.74-j*.49,.48+j*.16,flags,20)
  round(m,0,.42,0,2.72,.74,shell,20)
  round(m,0,1.141,0,2.42,.036,0x659398,20)
  round(m,0,1.15,0,.43,1.29,light,10)
  round(m,0,2.33,0,.42,.64,light,12,1.19)
  for(let i=0;i<20;i++){
    m.push(0,0,0,i*pi/10)
    block(m,0,.38,4.27,.63,.54,.53,light)
    block(m,0,1.06,2.66,.062,.94,.062,green)
    m.pop()
  }
  m.pop().pop()
},bearing)

export const aqsa=masonry(m=>{
  block(m,0,-.87,1.56,55.43,11.17,77.48,stone)
  block(m,0,10.23,1.69,55.91,.42,77.76,light)
  block(m,0,10.61,.65,10.82,4.68,70.3,honey)
  block(m,0,15.25,.65,11.3,.56,71.25,zinc)
  for(const e of [-1,1]){
    for(let i=1;i<=3;i++){
      const x=e*(5.35+(i-.5)*7.36)
      block(m,x,10.53,1.7,7.28,.83,75.38,zinc)
      for(let j=-3;j<=3;j++)block(m,x,11.32,2.43+j*10.28,7.18,.13,.22,0x727d80)
    }
    m.push(27.735*e,0,1.4,e*pi/2)
    windows(m,0,6.14,0,15,4.83,1.4,2.78,glass,true)
    windows(m,0,1.71,0,11,6.44,1.79,2.99,shadow,true)
    for(let i=-7;i<=7;i++)block(m,4.84*i,0,.175,.49,10.3,.42,light)
    m.pop()
    m.push(5.439*e,0,0,e*pi/2)
    windows(m,0,11.96,0,12,5.37,1.52,2.49,glass,true)
    m.pop()
  }
  // The western wing follows the south wall toward the Islamic Museum.
  block(m,-43.5,-.61,30.2,32,9.42,18.6,honey)
  block(m,-43.5,8.76,30.2,32.3,.56,18.93,light)
  m.push(-43.5,0,20.9,pi)
  windows(m,0,2.35,0,6,5.16,2.34,3.7,glass,true)
  m.pop()
  // Seven green doors behind the raised north portico.
  m.push(0,0,-37.22,pi)
  for(let i=-3;i<=3;i++){
    lightwell(m,i*7.85,0,.08,3.42,5.65,green,.45)
    panel(m,i*7.85,.13,.125,.11,4.38,bronze)
    if(i!==0)lightwell(m,i*7.85,7.43,.08,1.42,1.96,glass)
  }
  for(const side of [-1,1]){
    arcade(m,side*16.03,-.18,3.15,3,7.57,5.02,1.53,3.4,1.06,.26)
    block(m,side*16,9.01,1.76,23.4,.59,4.11,light)
    for(let i=0;i<9;i++)block(m,side*(5.84+2.44*i),9.51,3.16,.51,.55,.78,light)
    for(const a of [3.36,4.13]){
      round(m,a*side,-.15,4.12,.44,5.81,light,9,.36)
      block(m,a*side,5.59,4.12,.95,.56,1.11,stone)
    }
  }
  arch(m,0,6.14,4,3.06,4.17,.84,1.27,light,16,11.39,.32)
  for(const s of [-1,1])m.beam([0,14.11,4],[5.04*s,10.73,4],.49,light,1.86)
  m.tri([-5.04,10.72,4.2],[5.04,10.72,4.2],[0,14.1,4.2],honey)
  m.pop()
  block(m,0,10.59,28.76,17.19,5.79,17.32,light)
  round(m,0,16.23,28.76,6.61,1.19,shade,16)
  const meridian:Point[]=[[17.22,6.24],[18.42,6.38],[20.39,6.03],[22.31,5.19],[24.02,4.03],[25.59,2.31],[26.55,.42],[26.61,0]]
  shellOf(m,0,0,28.76,meridian,30,0x535965,0x79818a,1)
  finial(m,0,26.51,28.76,3.25)
},.17)

/** Surviving west riwaq, grouped into ranges to frame a walk across the court. */
export const westWalk=masonry(m=>{
  m.push(0,0,0,pi/2)
  for(let j=0;j<6;j++){
    const x=(j-2.5)*31.44
    block(m,x,-.67,-4.43,31.41,1,12.34,flags)
    arcade(m,x,.28,1.53,6,5.24,4.07,1.21,2.56,.85,.23)
    block(m,x,7.47,-3.98,31.53,.59,12.66,light)
    block(m,x,.21,-8.39,31.44,7.62,3.55,honey)
    if(j===1||j===4){
      lightwell(m,x,.31,-6.57,3.91,5.76,green,.43)
      arch(m,x,4.32,-6.49,2.04,2.29,.41,.79,light,12,undefined,.18)
    }
    windows(m,x,2.44,-6.58,6,5.24,1.78,2.92,glass,true)
    const h=[5.77,6.97,5.43,7.12,4.56,6.92][j]
    block(m,x,7.93,-4.73,31.25,h,11.07,j%2?stone:honey)
    windows(m,x,9.33,.83,9,3.24,1.53,2.71,glass,true)
    block(m,x,7.91+h,-4.63,31.47,.44,11.31,light)
    if(j!==4)for(let i=-1;i<=1;i++)cap(m,x+9.33*i,8.31+h,-4.71,4.22,1.83,flags,10)
  }
  m.pop()
},bearing)

export const qaytbay=masonry(m=>{
  block(m,0,-.48,0,10.82,.67,11.85,flags)
  round(m,0,.19,0,4.63,.26,light,8)
  block(m,0,.43,0,4.8,6.18,4.6,light)
  for(let j=0;j<4;j++){
    m.push(0,0,0,j*pi/2)
    const d=j%2?2.4:2.3
    for(let k=0;k<8;k++)panel(m,0,.59+.71*k,d+.022,j%2?4.45:4.68,.31,0xb59274)
    if(j===1){
      panel(m,0,.45,d+.06,1.91,4.29,green)
      for(let i=-2;i<=2;i++)panel(m,i*.33,.45,d+.08,.04,4.27,shade)
    }else{
      panel(m,0,1.04,d+.05,2.61,3.72,shadow)
      for(let i=-4;i<=4;i++)panel(m,i*.29,1.05,d+.07,.047,3.73,bronze)
      for(let i=0;i<14;i++)panel(m,0,1.24+i*.26,d+.078,2.6,.05,bronze)
      block(m,0,.7,d+.25,2.97,.36,.65,honey)
    }
    round(m,d-.16,.39,d-.19,.26,5.25,flags,8)
    block(m,d-.16,5.56,d-.19,.68,.36,.72,stone)
    block(m,0,4.75,d,3.1,.44,.41,shell)
    block(m,0,5.57,d,4.69,.42,.29,shade)
    block(m,0,6.34,d,4.86,.41,.43,light)
    lightwell(m,0,7.03,2.09,.7,1.16,shadow)
    m.pop()
  }
  round(m,0,6.63,0,2.26,1.94,honey,8)
  round(m,0,8.51,0,2.42,.3,light,12)
  shellOf(m,0,0,0,[[8.76,2.19],[9.31,2.2],[10.22,1.98],[10.81,1.6],[11.39,.88],[11.94,.28],[12,0]],24,stone,flags,1)
  finial(m,0,11.9,0,1.14)
},bearing)

/** At the southwest corner, the two museum halls meet beneath a minaret. */
export const fakhriyya=masonry(m=>{
  block(m,-.4,-1.42,-15.47,11.21,9.59,36.23,honey)
  block(m,-.4,8.08,-15.47,11.62,.48,36.62,light)
  block(m,11.86,-1.16,7.71,35.65,9.14,11.21,stone)
  block(m,11.86,7.92,7.71,35.94,.56,11.62,flags)
  for(const s of [-1,1]){
    m.push(12.66,0,s===1?13.36:2.067,s===1?0:pi)
    windows(m,0,3.45,0,7,4.18,1.48,2.89,glass,true)
    m.pop()
  }
  m.push(5.23,0,-17.02,pi/2)
  for(let i=-2;i<=2;i++){
    lightwell(m,i*6.18,.07,.07,3.23,4.36,green)
    arch(m,i*6.18,3.29,.15,1.74,1.45,.27,.45,light,10,undefined,.17)
    lightwell(m,i*6.18,5.62,.07,1.28,1.92,glass)
  }
  m.pop()
  for(const z of [-27,-17,-7])cap(m,-.46,8.51,z,4.71,1.97,flags)
  block(m,0,7.35,0,4.11,8.65,4.11,light)
  for(let j=0;j<4;j++){
    m.push(0,0,0,j*pi/2)
    for(const s of [-1,1])block(m,1.91*s,8.71,1.97,.34,6.61,.34,honey)
    lightwell(m,0,11.04,2.07,.71,1.71,shadow)
    block(m,0,14.13,2.081,3.41,.41,.23,stone)
    for(let i=-2;i<=2;i++)block(m,i*.814,14.66,2.19,.49,.93,.71,stone)
    for(let i=-3;i<=3;i++)block(m,i*.82,16.01,2.48,.06,1.41,.09,iron)
    block(m,0,17.33,2.48,5.06,.12,.12,iron)
    block(m,2.36,15.91,2.36,.14,3.07,.14,bronze)
    m.pop()
  }
  block(m,0,15.5,0,5.24,.56,5.24,flags)
  round(m,0,16.02,0,1.42,3.07,honey,8)
  block(m,0,18.91,0,5.46,.36,5.46,lead)
  round(m,0,19.25,0,1.79,.79,flags,8)
  cap(m,0,20.01,0,1.84,1.83,lead,14,zinc)
  finial(m,0,21.8,0,1.7)
},.16)
