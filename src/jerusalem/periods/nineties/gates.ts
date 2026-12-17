import type {MeshBuilder as Mesh,V3} from '../../../mesh.ts'
import {arch,arcade,block,cap,cross,crown,finial,flags,glass,green,honey,iron,lead,light,
  lightwell,masonry,ochre,panel,pi,round,shade,shadow,shell,stone,terracotta,windows} from './stonework.ts'

function medallion(m:Mesh,x:number,y:number,z:number,r:number){
  m.cylinder(x,y,z,r,r,.16,10,honey,0,pi/2)
  m.cylinder(x,y,z+.087,r*.76,r*.76,.11,8,light,0,pi/2)
  m.cylinder(x,y,z+.13,r*.43,r*.43,.12,6,ochre,0,pi/2)
}

function corbels(m:Mesh,x:number,y:number,z:number){
  for(let j=-1;j<=1;j++){
    for(let i=0;i<3;i++)block(m,x+j*.71,y+i*.36,z+.16+i*.15,.43,.38,.49+i*.21,honey)
  }
  block(m,x,y+1.04,z+.41,2.32,.28,1.19,light)
  block(m,x,y+1.31,z+.41,2.1,1.21,1.13,stone)
  block(m,x,y+2.48,z+.41,2.46,.27,1.33,light)
}

function portal(m:Mesh){
  m.push(0,0,0,.82)
  block(m,0,-.52,5.27,10.52,.58,10.55,flags)
  // The thick northern and eastern short walls each have a real opening.
  // A continuous ceiling begins above the arch crowns.
  block(m,-4.49,-.66,5.27,1.54,7.57,10.55,honey)
  block(m,0,-.62,9.73,10.52,7.53,1.64,honey)
  for(let i=0;i<2;i++){
    if(!i)m.push(0,0,.812,pi)
    else m.push(4.45,0,5.27,pi/2)
    for(const s of [-1,1]){
      block(m,3.84*s,-.64,0,2.82,7.58,1.63,stone)
      block(m,2.14*s,-.64,.05,.62,4.34,1.83,flags)
      block(m,2.15*s,3.49,.13,.78,.29,1.99,light)
      if(!i){
        block(m,s*3.47,-.45,.92,.62,5.74,.55,honey)
        block(m,s*3.47,5.18,1,.82,.41,.68,light)
        medallion(m,s*3.98,6.42,.93,.47)
      }
    }
    arch(m,0,3.67,.035,1.86,.94,.58,1.71,light,14,6.92)
    if(!i){
      arch(m,0,5.51,1.01,3.18,3.34,.52,.47,shell,18,undefined,.29)
      block(m,0,5.54,.91,3.91,1.24,.21,honey)
      block(m,0,5.72,1.02,3.52,.9,.1,flags)
      corbels(m,0,9.28,.78)
      for(let j=0;j<4;j++)block(m,0,5.86+j*.19,1.078,2.84,.054,.013,shade)
    }
    m.pop()
  }
  block(m,0,6.91,5.27,10.52,5.06,10.55,honey)
  crown(m,0,11.96,5.27,10.52,10.55)
  for(let i=0;i<4;i++){
    m.push(0,0,5.27,i*pi/2)
    if(i!==2)for(const s of [-1,1])panel(m,s*2.81,9.45,5.29,.34,1.12,shadow)
    block(m,0,11.63,5.28,10.51,.22,.28,light)
    m.pop()
  }
  m.pop()
}

function frontage(m:Mesh,x:number,z:number,w:number,d:number,h:number,yaw:number){
  m.push(x,0,z,yaw)
  block(m,0,-1.8,0,w,h+1.8,d,honey)
  block(m,0,h,0,w+.81,.45,d+.61,shell)
  const n=Math.round(w/3.6),pitch=w/n
  for(let k=0;k<2;k++){
    m.push(0,0,0,k===0?0:pi)
    windows(m,0,5.54,d*.5,n,pitch,1.63,2.73,green,true)
    if(h>12)windows(m,0,10.19,d*.5,n,pitch,1.37,2.15,glass,true)
    for(let j=0;j<n;j++){
      const a=(j+.5-n/2)*pitch
      lightwell(m,a,.11,d*.5+.04,pitch*.75,3.84,j%2?shadow:glass)
      if(k===0){
        m.box(a,3.61,d/2+.65,pitch*.92,.16,1.54,j%3?0x897856:0x786055,0,.23)
        if(j%2===0){
          block(m,a,5.14,d*.5+.43,2.46,.21,1.13,light)
          block(m,a,6.09,d*.5+.96,2.36,.09,.08,iron)
          for(let i=-2;i<=2;i++)block(m,a+.57*i,5.31,d*.5+.96,.05,.85,.06,iron)
        }
      }
    }
    m.pop()
  }
  for(const side of [-1,1]){
    m.push(side*w/2,0,0,side*pi/2)
    windows(m,0,5.6,0,3,d/4,1.57,2.65,green,true)
    windows(m,0,10,0,3,d/4,1.34,2.22,glass,true)
    lightwell(m,0,0,.04,3.7,4.39,shadow)
    m.pop()
  }
  block(m,0,h+.42,-d*.24,w*.62,2.95,d*.46,stone)
  block(m,0,h+3.34,-d*.24,w*.63,.38,d*.48,light)
  m.pop()
}

export const jaffa=masonry(m=>{
  portal(m)
  // The historic hotels retain the line of the inner square.
  frontage(m,24.91,-19.14,30.11,14.78,13.1,.34)
  frontage(m,58.55,-20.12,33.2,15.92,12.88,.01)
  block(m,30.36,-.82,-3.46,43.28,.88,11.4,flags)
  block(m,6.14,-.81,-12.93,20.37,.88,12.76,flags)
  round(m,41.18,0,-7,.6,4.35,stone,8)
  round(m,41.18,4.28,-7,.71,.3,light,8)
})

export const citadel=masonry(m=>{
  block(m,4,-1.21,0,48,1.36,62,0xb69e79)
  const walls=[
    [-23,-7,10,70,12.5,-.14],[31,4,10.66,68,13.27,.22],
    [1,-41,52,10.3,13.67,.28],[1,33.7,49.2,10.07,13.2,.31]
  ]
  for(const [x,z,w,d,h,a] of walls){
    m.push(x,0,z,a)
    block(m,0,-2.02,0,w,h+2.02,d,stone)
    crown(m,0,h,0,w,d)
    for(const side of [-1,1]){
      const along=d>w,span=along?d:w
      m.push(0,0,0,(side<0?pi:0)+(along?pi/2:0))
      for(let j=0;j<8;j++){
        const line=(along?w:d)/2
        lightwell(m,(j-3.5)*span/8,7.53,line+.046,.66,1.93,shade)
      }
      m.pop()
    }
    m.pop()
  }
  for(const [x,z,a,w,d,h] of [[-19,-36,.18,15.75,14.25,16],[15,-49,.27,20.71,16.53,27.86],
    [32,-25,.22,14.21,17.03,16.22],[28,29,.26,17.03,14.42,16.59],[-13.4,41.62,.33,17.34,15.85,14.39]]){
    m.push(x,0,z,a)
    block(m,0,-1.69,0,w,h+1.69,d,honey)
    crown(m,0,h,0,w,d)
    for(let j=0;j<4;j++){
      m.push(0,0,0,j*pi/2)
      const width=j%2?d:w,edge=(j%2?w:d)*.5
      windows(m,0,h-3.92,edge,3,width/4,.76,1.87,shadow,true)
      if(h>20)for(let i=0;i<7;i++){
        const n=i%2?4:5
        for(let k=0;k<n;k++)panel(m,((k+.5)/n-.5)*width,1.42+i*1.69,edge+.051,width/n-.071,1.637,(i+k)%3?stone:flags)
      }
      m.pop()
    }
    m.pop()
  }
  m.box(-27.27,4.62,32.06,9.37,11.53,19.98,honey,-.49)
  m.box(31,5.84,-38.04,11.04,14.2,15.37,stone,.2)
  m.box(15.4,5.39,30.73,12.33,12.37,12.54,honey,.28)
  round(m,28,-1.75,-48,10.12,19.33,stone,6)
  round(m,28,17.41,-48,10.46,.68,light,6)
  m.push(-13.4,14.35,43.26)
  round(m,0,0,0,2.63,2.23,light,8,2.12)
  round(m,0,2.19,0,1.89,8.05,stone,14,1.65)
  for(let k=0;k<6;k++)round(m,0,3.08+k*1.29,0,1.98-k*.04,.12,shade,14)
  round(m,0,10.15,0,1.7,.96,light,14,2.34)
  round(m,0,11.07,0,2.3,.89,honey,14)
  round(m,0,11.93,0,1.36,2.68,light,14)
  round(m,0,14.49,0,1.62,2.47,lead,14,.26)
  finial(m,0,16.87,0,1.75)
  m.pop()
  for(let i=0;i<12;i++){
    const a=.23+i*.24
    block(m,11.1+12.31*Math.cos(a),0,6.71+12.31*Math.sin(a),2.77,1.3+i%4*.42,2.91,honey)
  }
  for(let i=0;i<5;i++)block(m,-1.3,0,-22.2+i*5.13,12.3-i,1.08+.56*i,2.25,ochre)
  // Narrow visitor walks skirt the exposed foundations in the museum court.
  for(const [x,z,d,a] of [[-10,-7.7,47,.12],[5.3,15.64,38,1.48],[20.87,-8.07,41,.15]]){
    m.push(x,0,z,a)
    block(m,0,3.61,0,2.26,.29,d,0x897158)
    for(const s of [-1,1]){
      block(m,s,4.93,0,.1,.11,d,iron)
      for(let j=0;j<=12;j++)block(m,s,.09,d*(j/12-.5),.12,4.87,.12,iron)
    }
    m.pop()
  }
})

export const damascus=masonry(m=>{
  // The stepped public space of 1981. A fan of broad stone treads leads
  // down to the lower forecourt, with narrower risers at the approach.
  const edge=(i:number,r:number,y:number):V3=>{
    const a=i*.085
    return [r*Math.sin(a),y,8+r*Math.cos(a)]
  }
  for(let i=-15;i<15;i++){
    const base=11.23
    const a=edge(i,base,.094),b=edge(i+1,base,.094)
    m.tri([0,.094,8],a,b,flags)
    for(let j=0;j<12;j++){
      const r=base+.98*j,h=.11+.257*(j+1)
      const x=edge(i,r,h),y=edge(i+1,r,h),w=edge(i+1,r+.98,h),z=edge(i,r+.98,h)
      m.quad(x,z,w,y,j%3===1?light:flags)
      m.quad(x,y,edge(i+1,r,h-.289),edge(i,r,h-.289),stone)
      if(i===-1||i===0||i===-10||i===9){
        const R=r-.49,h2=h-.122
        m.quad(edge(i,R,h2),edge(i,r,h2),edge(i+1,r,h2),edge(i+1,R,h2),shell)
        m.quad(edge(i,R,h2),edge(i+1,R,h2),edge(i+1,R,h2-.144),edge(i,R,h2-.144),stone)
      }
      if(j===11)m.quad(z,edge(i,r+.98,-1),edge(i+1,r+.98,-1),w,honey)
      if(i===-15)m.quad(z,x,edge(i,r,-1),edge(i,r+.98,-1),honey)
      if(i===14)m.quad(y,w,edge(i+1,r+.98,-1),edge(i+1,r,-1),honey)
    }
  }
  block(m,0,-.91,11.7,16.52,.99,23.07,flags)
  for(const e of [-1,1]){
    block(m,e*12.57,-1.41,1.42,9.44,15.46,13.66,honey)
    crown(m,e*12.57,14.04,1.42,9.44,13.66)
    block(m,e*5.17,-1.32,-1.7,5.7,13.91,5.2,stone)
    block(m,e*2.26,-.53,-1.73,.68,4.91,5.23,honey)
    block(m,e*4.2,.09,2.56,.94,5.85,3.11,honey)
    for(let j=0;j<4;j++){
      block(m,e*12.57,7.77+j*.84,8.33,9.67,.26,.42,light)
    }
    block(m,e*12.57,5.4,8.26,2.16,2.34,.39,light)
    panel(m,e*12.57,5.74,8.48,.68,1.51,shadow)
    corbels(m,e*12.57,10.76,8.33)
    for(let j=0;j<4;j++){
      const x=e*(8.85+j*2.45)
      block(m,x,15.44,8.04,1.41,.55,.57,stone)
      block(m,x,15.91,8.04,.94,.5,.53,flags)
    }
  }
  block(m,0,4.19,-1.72,5.07,8.39,5.17,stone)
  block(m,0,12.5,-1.72,16.53,.56,5.56,light)
  arch(m,0,4.27,1.12,1.91,.23,.48,.73,honey)
  arch(m,0,5.78,2.86,3.71,3.92,.94,2.48,light,18,10.85,.27)
  for(let i=0;i<3;i++)corbels(m,(i-1)*5.52,10.63,i===1?3.4:1.46)
  block(m,0,10.68,2.51,9.36,2.16,2.3,honey)
  block(m,0,5.54,1.04,4.46,1.21,.36,flags)
  for(const x of [-2.61,2.61])medallion(m,x,6.79,1.34,.64)
  for(const x of [-6.2,6.2]){
    lightwell(m,x,1.08,.95,1.85,4.7,shade)
    arch(m,x,4.72,1.21,.97,1.21,.38,.65)
  }
  // Broken walls in the archaeological garden beside the eastern tower.
  block(m,-21.44,-.8,4.7,7.41,.91,15.8,0xae926b)
  for(let i=0;i<10;i++)block(m,-22.3+i%2*.78,-.32,-1.21+i*1.17,1.3,.92+i%3*.23,1.31,honey)
  for(let j=0;j<4;j++)block(m,-22.3+j*1.21,.12,6.69,1.22,1.24+.16*(j%2),1.21,stone)
},.7243-pi)

export const james=masonry(m=>{
  block(m,0,-.67,0,29.6,12.46,25.5,honey)
  block(m,0,11.76,0,30.17,.49,26.07,light)
  round(m,0,12.1,0,6.43,3.98,flags,12)
  round(m,0,15.99,0,6.76,.43,shell,12)
  cap(m,0,16.32,0,6.53,3.13,lead,16,0x7f8e92)
  cross(m,0,19.39,0,2.22)
  for(let i=0;i<12;i++){
    m.push(0,12.5,0,i*pi/6)
    lightwell(m,0,.17,6.28,1.49,2.59,glass)
    m.pop()
  }
  m.push(-14.88,0,0,-pi/2)
  arcade(m,0,0,2.44,5,4.21,3.36,1.22,1.96,.62,.23)
  block(m,0,5.8,1.72,22.27,.51,3.9,light)
  windows(m,0,7.42,0,6,3.73,1.23,2.71,glass,true)
  block(m,0,-.37,11.11,24.77,.47,18.1,flags)
  m.pop()
  block(m,11,12.19,0,5,4.4,5,stone)
  for(let j=0;j<4;j++){
    m.push(11,16.51,0,pi*j/2)
    arcade(m,0,0,2.06,1,3.52,2.14,.53,1.36,.48)
    m.pop()
  }
  m.cylinder(11,21.6,0,.13,4.23,1.71,4,terracotta,pi/4)
  cross(m,11,22.41,0,1.33)
})
