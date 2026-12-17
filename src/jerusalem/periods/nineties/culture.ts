import type {MeshBuilder as Mesh,V3} from '../../../mesh.ts'
import {arch,arcade,block,bronze,flags,glass,green,honey,iron,joint,lead,light,lightwell,
  masonry,ochre,palm,panel,pi,round,shadow,shell,stone,windows} from './stonework.ts'

/** Three grilles, woodwork and a deep reveal across the former cinema. */
function lobby(m:Mesh){
  const cedar=0x794028
  for(const s of [-1,1]){
    const x=s*4.72
    lightwell(m,x,1.39,.076,2.75,3.32,shadow,.44)
    arch(m,x,3.51,.14,1.36,1.23,.33,.32,light,11)
    block(m,x,1.17,.14,3.23,.24,.39,shell)
    for(const k of [-1,1])block(m,x+1.53*k,1.34,.11,.37,2.23,.34,flags)
    for(let i=-5;i<=5;i++){
      const h=2.14+1.21*Math.sqrt(1-(i/5.5)**2)
      block(m,x+i*.245,1.39,.19,.054,h,.054,iron)
    }
    for(let j=0;j<3;j++)block(m,x,1.73+j*.74,.23,2.79,.06,.061,iron)
    for(let j=0;j<5;j++){
      const a=j*pi/4
      m.beam([x,3.55,.26],[x+1.29*Math.cos(a),3.54+1.19*Math.sin(a),.26],.065,iron)
    }
    for(let j=0;j<8;j++)block(m,2.22*s,.51+j*.432,.16,.48,.409,.32,j%2?light:flags)
    block(m,2.22*s,3.79,.16,.77,.28,.48,shell)
    m.push(s*1.89,.47,.15,s*.86)
    block(m,-s*.86,0,0,1.71,3.25,.11,cedar)
    for(let i=0;i<5;i++)panel(m,-s*(.19+i*.321),.08,.069,.038,3.09,joint)
    block(m,-s*.86,1.25,.084,1.62,.117,.1,ochre)
    block(m,-s*1.39,1.17,.14,.063,.54,.11,bronze)
    m.pop()
  }
  lightwell(m,0,.46,.064,3.93,5.13,shadow,.42)
  arch(m,0,3.92,.17,1.96,1.7,.51,.45,light,16)
  for(let j=0;j<10;j++){
    const a=j*pi/9
    m.beam([0,3.93,.14],[Math.cos(a)*1.86,3.93+Math.sin(a)*1.58,.14],.064,cedar)
  }
  block(m,0,3.82,.17,4,.18,.23,cedar)
  for(let j=0;j<4;j++)block(m,0,-.27,1.81-.47*j,8.03,.41+.112*j,.51,flags)
}

export const hakawati=masonry(m=>{
  // Retain a deep windowless auditorium beyond the much lower front range.
  block(m,1,-.87,-1.61,29.83,12.29,14.91,stone)
  block(m,1,11.39,-1.61,30.47,.49,15.42,light)
  block(m,3.56,11.77,-1.61,20.27,.49,12.08,0xa49b8b)
  for(let j=0;j<11;j++)block(m,-6.37+2*j,12.21,-1.61,.11,.14,12.11,flags)
  block(m,11.75,11.87,-.04,6.43,2.39,8.11,honey)
  block(m,11.75,14.21,-.04,6.83,.45,8.53,flags)
  block(m,-4.48,-1.01,5.7,21.56,8.15,5.63,honey)
  block(m,-4.48,7.06,5.7,22.06,.36,6.23,shell)
  m.push(-5.42,0,8.54)
  lobby(m)
  for(let i=-5;i<=5;i++)lightwell(m,i*1.54,8.35,-2.61,1.02,2.27,glass)
  block(m,0,8.23,.11,19.26,.084,.096,iron)
  for(let j=-16;j<=16;j++)block(m,j*.596,7.33,.11,.061,.91,.073,iron)
  for(let i=-1;i<=1;i+=2){
    block(m,i*8.32,1.42,.08,2.04,3.02,.27,0x80432f)
    panel(m,i*8.32,1.58,.23,1.78,2.72,0xbea26f)
    panel(m,i*8.32,2.17,.25,1.77,1.47,green)
    block(m,i*7.72,5.52,.31,.086,.39,.55,bronze)
    m.sphere(i*7.72,5.41,.58,.23,.29,.23,0xffdea2,8)
  }
  m.pop()
  block(m,11.25,-1.04,6.65,9.82,5.15,2.62,light)
  windows(m,11.28,.43,8.03,3,2.88,1.78,2.82,glass,true)
  for(const s of [-1,1]){
    m.push(s*14.99+1,0,-1.41,s*pi/2)
    for(let j=-2;j<=2;j++)block(m,j*3.19,.18,.03,.37,11.15,.31,flags)
    windows(m,0,8.61,.051,4,3.22,1.07,1.64,glass)
    m.pop()
  }
  block(m,-5.32,-.66,11.51,24.34,.72,6.46,flags)
},.323)

export const khan=masonry(m=>{
  block(m,0,-1,0,41,1.17,46,flags)
  for(const s of [-1,1]){
    block(m,s*16.34,-1,0,9.13,10.22,45.94,s===1?stone:honey)
    block(m,s*16.34,9.11,0,9.54,.46,46.26,light)
    block(m,0,-1,s*18.36,23.76,10.87,9.62,stone)
    block(m,0,9.81,s*18.36,24.24,.46,10.09,flags)
    m.push(s*9.13,0,0,-s*pi/2)
    arcade(m,0,.13,.1,5,5.21,2.66,1.22,2.03,.92,.17)
    block(m,0,5.42,-1.17,27.34,.42,4.21,light)
    windows(m,0,1.12,-2.61,5,5.21,1.71,2.19,shadow,true)
    m.pop()
    m.push(0,0,13.54*s,s===1?pi:0)
    windows(m,0,.37,.02,5,4.47,1.85,3.53,glass,true)
    windows(m,0,6.11,.02,7,3.18,1.21,1.98,green,true)
    m.pop()
    m.push(20.95*s,0,0,s*pi/2)
    windows(m,0,4.62,.03,9,4.68,1.23,2.36,glass,true)
    for(let i=-4;i<=4;i++)block(m,i*4.69,0,.18,.66,7.51,.77,honey)
    m.pop()
  }
  lightwell(m,0,0,23.23,5.77,6.08,shadow)
  arch(m,0,4.34,23.49,2.93,1.86,.59,1.16,light,12)
  for(const s of [-1,1])block(m,s*3.21,-.44,23.47,.7,4.84,1.16,flags)
  block(m,0,.14,0,11.98,.19,14,0xbbab8d)
  round(m,-3.32,.33,-4.28,1.2,.93,stone)
  round(m,-3.32,1.21,-4.28,1.44,.25,light)
  round(m,-3.32,1.46,-4.28,.9,.027,shadow)
  palm(m,5.61,.24,7.79,7.21)
},-.1)

export const cinema=masonry(m=>{
  // Low stone volumes before the expansion to four screening rooms.
  block(m,0,-1.87,-3.24,43.91,10.78,20.55,stone)
  block(m,0,8.86,-3.24,44.72,.57,21.09,flags)
  block(m,7.57,9.36,-4.42,20.17,4.65,12.91,light)
  block(m,7.57,13.97,-4.42,20.52,.46,13.23,flags)
  block(m,-10.3,-1.51,8.74,25.58,6.51,6.73,glass)
  windows(m,-10.3,.22,12.14,11,2.29,2.11,4.13,green)
  block(m,-10.3,4.96,10.62,26.32,.47,11.36,light)
  for(let j=0;j<7;j++)block(m,-22.63+j*4.11,-.38,15.67,.41,5.39,.42,stone)
  block(m,11.03,-1.36,11.34,15.34,4.28,9.96,honey)
  block(m,11.03,2.89,11.34,15.79,.49,10.44,light)
  for(let i=0;i<6;i++)block(m,3.37+i*.79,3.32,11.26,.81,.31+i*.59,9.11,flags)
  for(let k=0;k<4;k++)lightwell(m,10.21+3.11*k,4.36,7.1,1.81,3.37,glass)
  m.push(0,0,-13.61,pi)
  windows(m,0,3.58,.13,13,3.3,1.66,3.65,green)
  for(let i=0;i<3;i++)block(m,13.6,9.35,-4.15-i*4.89,11.21,.32,3.57,lead)
  m.pop()
  block(m,-1.62,-.82,15.37,43.29,.91,7.31,flags)
  for(let i=0;i<8;i++)block(m,-10.36,-1.28,19.11+.51*i,14.71,1.33-i*.154,.57,light)
},1.21)

/** A fan of low benches inside the dry basin. Angles leave two open aisles. */
export const amphitheatre=masonry(m=>{
  block(m,0,-1.42,0,77,1.56,108,0xbfae92)
  block(m,0,.11,-41,31.42,1.74,16.63,0x987e64)
  for(const s of [-1,1]){
    block(m,s*38.53,-1.15,0,1.74,5.73,108.33,honey)
    block(m,s*38.53,4.52,0,2.08,.39,108.61,light)
    block(m,s*15.12,.12,-43.21,.49,9.93,.49,iron)
    for(let i=0;i<8;i++)block(m,s*13.21,.14,-32.61+i*.6,3,.23*(8-i),.61,flags)
    for(let i=0;i<10;i++)block(m,s*35.93,.1,-45.8+10.73*i,4.12,1.48+(7*i)%5*.24,3.46,stone)
  }
  block(m,0,9.84,-43.21,30.64,.41,.47,iron)
  block(m,0,.13,52.24,76.5,3.17,2.54,stone)
  block(m,0,3.22,52.24,76.81,.4,2.91,light)
  for(let j=0;j<35;j++){
    const y=.16+.178*j,r=53.1+j*1.03
    const p=(x:number,h:number,t:number):V3=>[x,h,Math.sqrt((r+t)**2-x*x)-39.2]
    for(let i=-9;i<9;i++){
      const a=3.41*i+(i===-3||i===3?.74:.024),b=3.41*(i+1)-(i===-4||i===2?.74:.024)
      m.quad(p(a,y,0),p(a,y,.91),p(b,y,.91),p(b,y,0),j%4?flags:honey)
      m.quad(p(b,.12,0),p(a,.12,0),p(a,y,0),p(b,y,0),stone)
      if(j===34)m.quad(p(a,.12,.91),p(b,.12,.91),p(b,y,.91),p(a,y,.91),honey)
    }
  }
  for(let j=-6;j<=6;j++){
    block(m,j*4.3,.14,-1.07,3.86,.24,22.47,j%3?0xaaa18d:0xb7aa94)
    for(let k=0;k<8;k++)block(m,j*4.3,.35,-10+k*2.61,3.82,.13,1.16,0x8e7965)
  }
},.082)

function upperArch(m:Mesh,x:number,z:number,w:number,y:number,h:number){
  lightwell(m,x,y,z,w,h,0x466471,.48)
  arch(m,x,y+h-w*.48,z+.19,w/2,w*.48,.41,.59,light,10)
  const u=w*.45
  for(let j=-2;j<=2;j++){
    const a=j*u*.45
    panel(m,x+a,y,z+.026,.116,h-w*.48+Math.sqrt(u*u-a*a),0xb6c7bd)
  }
  for(let j=0;j<3;j++)panel(m,x,y+1.17+j*1.71,z+.04,w,.078,0xb6c7bd)
}

export const scopus=masonry(m=>{
  block(m,0,-2.1,-15.5,75,20.78,33,honey)
  block(m,0,18.59,-15.5,76,.39,33.8,flags)
  // Four residential terraces reach out toward the valley.
  for(let k=0;k<4;k++){
    const y=k*3.47,z=28.91-k*7.15
    block(m,0,-1.23,z-5.18,72.87,y+4.55,10.48,k%2?honey:stone)
    block(m,0,y+3.22,z-3.13,73.7,.44,7.66,light)
    windows(m,0,y+.21,z+.11,20,3.51,2.62,2.72,0x466471,true)
    block(m,0,y-.16,z+1.6,73.66,.39,3.23,flags)
    block(m,0,y+.2,z+3.1,73.44,.81,.24,light)
    for(let j=-10;j<=10;j++)block(m,j*3.54,y+.21,z+1.53,.27,1.79,3.07,stone)
    for(const s of [-1,1])block(m,s*36.38,y+.09,z+1.41,.44,3.33,3.56,light)
  }
  // Public room behind the high bank of glazed arches.
  block(m,-4.41,14.03,-3.54,44.79,13.76,13.91,light)
  for(let j=-3;j<=3;j++)upperArch(m,-4.4+6.23*j,3.47,5.31,16.52,9.67)
  block(m,-4.41,27.71,-3.54,45.44,.49,14.6,flags)
  block(m,0,13.86,4.28,73,.44,5.36,flags)
  for(const s of [-1,1]){
    block(m,s*31.87,15.14,-6.86,11.06,14.59,18.37,stone)
    upperArch(m,s*31.87,2.37,6.64,18.79,9.18)
    block(m,s*31.87,29.68,-6.86,11.52,.43,18.68,light)
    m.push(s*37.51,0,-14.7,s*pi/2)
    for(let i=0;i<4;i++)windows(m,0,3.99+i*3.57,0,8,3.88,2.57,2.67,glass,true)
    for(const x of [-11,-3.5,4])upperArch(m,x,.05,5.03,15.88,9.93)
    m.pop()
  }
  block(m,0,18.89,-22.61,75,8.27,18.94,stone)
  block(m,0,27.1,-22.61,75.58,.51,19.5,light)
  m.push(0,0,-32.15,pi)
  windows(m,0,19.03,.05,12,6.02,4.29,6.23,glass,true)
  m.pop()
  for(const side of [-1,1])for(let j=-1;j<=1;j++)
    palm(m,side*(41.19+1.6*j),0,13.42+8.8*j,8.7+1.13*j)
},-.6)

/** Bayt al-Sharq. The two stairs return onto one raised balcony. The
 * tracery is a simplified radial grille under a pitched central gable. */
export const orient=masonry(m=>{
  block(m,0,-1,5.01,24.4,1.15,24.8,flags)
  block(m,0,-.8,0,22.8,10.06,13.54,stone)
  block(m,0,9.21,0,23.21,.47,13.98,light)
  for(const s of [-1,1]){
    m.push(0,0,0,s<0?pi:0)
    m.quad([-11.86,9.6,7.22],[11.86,9.6,7.22],[8.29,12.7,0],[-8.29,12.7,0],0xa55f4b)
    m.tri([11.86,9.6,7.22],[11.86,9.6,-7.22],[8.29,12.7,0],0x995843)
    for(let i=-9;i<=9;i++){
      m.beam([i*1.25,9.62,7.22],[i*.906,12.72,0],.067,0xbd7357)
    }
    m.push(11.46,0,0,pi/2)
    for(const h of [1.01,5.71])windows(m,0,h,.02,4,3.01,1.22,2.53,glass,h<3)
    m.pop()
    m.pop()
    const x=7.63*s
    for(let j=-1;j<=1;j++){
      const u=x+j*2.64
      lightwell(m,u,.96,6.81,1.36,2.31,shadow)
      panel(m,u,5.6,6.83,1.26,2.67,glass)
      block(m,u,5.45,6.9,1.62,.17,.36,light)
      block(m,u,8.25,6.9,1.62,.17,.36,light)
      for(const d of [-1,1])block(m,u+.92*d,5.62,6.87,.5,2.56,.087,shell)
    }
    // Two flights flare out from the central landing.
    for(let j=0;j<22;j++){
      const u=s*(2.66+j*.326),h=4.24-.191*j
      block(m,u,.11,8.47,.347,h,2.14,j%2?flags:light)
      block(m,u,h+.1,9.45,.062,.95,.07,iron)
    }
    m.beam([2.19*s,5.45,9.45],[9.61*s,1.23,9.45],.106,iron)
    block(m,2.53*s,.13,9.74,.44,4.18,.58,honey)
  }
  block(m,0,0,7.24,7.31,10.08,1.48,light)
  m.tri([-3.65,10.08,7.99],[3.65,10.08,7.99],[0,14.29,7.99],light)
  for(const s of [-1,1]){
    const x=s*3.98
    m.quad([x,9.89,8.29],[0,14.48,8.29],[0,14.48,.31],[x,9.89,.31],0x995843)
    m.beam([x,9.89,8.27],[0,14.49,8.27],.23,flags)
  }
  lightwell(m,0,4.48,8.02,3.38,4.05,0x5e4536)
  arch(m,0,7.26,8.1,1.72,1.34,.39,.32,flags,14)
  lightwell(m,0,9.31,8.04,4.52,2.36,0x395f64,.49)
  arch(m,0,9.48,8.07,2.23,2.19,.22,.28,stone)
  for(let j=0;j<=12;j++){
    const a=j*pi/12
    m.beam([0,9.48,8.15],[2.21*Math.cos(a),9.48+2.15*Math.sin(a),8.15],.087,flags)
  }
  block(m,0,4.14,9.04,5.12,.39,2.59,light)
  block(m,0,5.47,10.21,5.04,.1,.11,iron)
  for(let j=-9;j<=9;j++)block(m,j*.274,4.46,10.21,.056,1.05,.08,iron)
  for(const s of [-1,1]){
    block(m,s*5.91,-.14,16.41,7.83,.97,.57,honey)
    block(m,s*2.26,.17,16.41,.69,2.61,.79,light)
    for(let j=0;j<16;j++)block(m,s*(2.87+j*.43),.82,16.41,.089,1.56,.083,iron)
    block(m,s*6.32,2.17,16.41,7.61,.113,.103,iron)
  }
},1.85)
