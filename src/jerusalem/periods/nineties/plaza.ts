import type {MeshBuilder,V3} from '../../../mesh.ts'
import type {Point} from '../../types.ts'
import {arch,arcade,block,cap,flags,glass,green,honey,iron,light,
  lightwell,masonry,ochre,palm,panel,pi,round,shade,shadow,shell,stone,windows} from './stonework.ts'

const angle=.17344
/** The origin is 16 m into the lower court. x is normal to the wall. */
export function onPlaza(x:number,z:number):Point{
  return [308.04+x*Math.cos(angle)+z*Math.sin(angle),37.89+z*Math.cos(angle)-x*Math.sin(angle)]
}

function masonryFace(m:MeshBuilder){
  // The lower seven courses have projecting bosses within a smooth margin.
  // Above them the blocks become much smaller and the wall recedes.
  block(m,21.35,-1.35,0,10.4,20.25,59.6,shade)
  m.push(16,0,0,-pi/2)
  const colors=[0xd1bda0,0xcab291,0xc5ac89,0xd8c1a0,0xcdba9c]
  for(let i=0;i<7;i++){
    const y=1.103*i-.075,z=.183-i*.028
    for(let x=-29.78,j=0;x<29.77;j++){
      const w=Math.min(29.78-x,3.1+((7*i+j*5)%9)*.41)
      const c=colors[(i*2+j*3)%5]
      block(m,x+w/2,y,z-.23,w-.035,1.078,.48,c)
      if(w>.52)block(m,x+w/2,y+.11,z+.04,w-.25,.858,.16,c)
      x+=w
    }
  }
  for(let row=0;row<21;row++){
    const y=7.64+Math.min(row,4)*.874+Math.max(0,row-4)*.458
    const h=row<4?.858:.444
    for(let x=-29.78,i=0;x<29.77;i++){
      const w=Math.min(29.78-x,(row<4?3.3:1.52)+((i*3+row*7)%9)*.13)
      panel(m,x+w/2,y,-.058-row*.003,w-.027,h,colors[(i*3+row*2)%5])
      x+=w
    }
  }
  block(m,0,18.92,-.49,59.65,.23,1.28,light)
  for(const [x,y,r] of [[-20,7.7,.88],[-19.4,7.32,.45],[-5.2,6.52,.46],[3,8.5,.58],
    [3.53,8.33,.38],[8.9,12.4,.52],[14.5,7.9,.74],[20.1,12.7,.43],[25.3,9.7,.59]]){
    m.sphere(x,y,.07,r,r*.81,r*.53,0x69734c,6)
    m.sphere(x+.13,y-r*.47,.09,r*.51,r*.77,r*.43,0x57613e,6)
  }
  m.pop()
}

function prayerTerraces(m:MeshBuilder){
  block(m,-1.9,-.71,-2.6,36,.89,54.2,flags)
  block(m,-47.1,-.9,3,48.2,3.04,67.4,0xcfbfa5)
  for(let step=0;step<11;step++){
    block(m,-19.96-step*.36,-.96,-3.8,.374,1.29+step*.18,51.4,step%2?light:flags)
  }
  for(let i=-4;i<5;i++)block(m,-1.9,.178,i*5.2,35.95,.013,.037,0xafa38f)
  for(let i=-3;i<3;i++)block(m,i*5,.181,-2.6,.032,.014,53.9,0xafa38f)
  // A light partition and a low rail leave both terraces visible.
  block(m,-2.55,.17,8.15,35.1,1.08,.14,0x978163)
  block(m,-2.55,1.25,8.15,35.14,.083,.19,iron)
  for(let i=0;i<12;i++)block(m,-19.7+i*3.12,.16,8.15,.075,1.3,.2,iron)
  for(let i=-4;i<=3;i++){
    if(i===-2||i===2)continue
    block(m,-24.26,2.08,i*5.35,.14,1.13,.14,iron)
    block(m,-24.26,3.06,i*5.35+2.65,.09,.09,5.36,iron)
  }
  for(const [x,z] of [[-59,-18],[-58,17],[-34,-22]]){
    block(m,x,2.12,z,4.2,.43,1.04,honey)
    block(m,x,2.51,z,4.36,.12,1.2,light)
  }
  for(let i=-3;i<=3;i++)block(m,-47.1,2.138,3+i*9.2,47.91,.012,.052,0xbaa888)
  for(let j=-2;j<=2;j++)block(m,-47.1+j*8.14,2.139,3,.05,.012,66.94,0xbaa888)
  palm(m,-53,2.14,26,8.9)
}

function approach(m:MeshBuilder){
  // Earth and earlier walls support the paved ascent. There is no open
  // timber trestle. Each section uses its own pair of surveyed directions.
  const spine:V3[]=[[-55,2.14,47],[-40,3.5,42],[-28,5.14,35],[-11,7.3,29],[8,9.4,29],[17,10.13,34]]
  for(let i=1;i<spine.length;i++){
    const [x,y,z]=spine[i-1],[X,Y,Z]=spine[i]
    const run=Math.hypot(X-x,Z-z),pitch=-Math.atan2(Y-y,run)
    m.push((x+X)/2,(y+Y)/2,(z+Z)/2,Math.atan2(X-x,Z-z))
    const d=run/2,k=(Y-y)/2,base=-Y-1
    for(const s of [-1,1]){
      const a:V3=[s*4.2,base,-d*s], b:V3=[s*4.2,base,d*s]
      const c:V3=[s*4.2,k*s,d*s], f:V3=[s*4.2,-k*s,-d*s]
      m.quad(a,f,c,b,s<0?honey:ochre)
    }
    m.push(0,0,0,0,pitch)
    block(m,0,-.56,0,8.67,.67,run+2.15,stone)
    for(const side of [-1,1])block(m,side*3.92,.085,0,.51,.92,run+1.64,light)
    if(i>=3){
      for(let j=-1;j<=1;j++)for(const side of [-1,1])
        block(m,side*2.52,0,j*run*.32,.17,2.74,.17,shade)
      block(m,0,2.66,0,5.61,.18,run+.33,0xaaa393)
    }
    m.pop().pop()
  }
  block(m,21.4,-1.5,62,10.4,12,65.3,honey)
  block(m,19.4,9.98,34,6.45,5.75,9.7,stone)
  block(m,19.4,15.68,34,6.76,.32,10.07,light)
  m.push(16.16,10,34,-pi/2)
  lightwell(m,0,0,.069,3.6,4.36,green)
  arch(m,0,2.92,.064,1.8,1.44,.38,.35)
  m.pop()
}

function northernEdge(m:MeshBuilder){
  // The houses and vaulted front surviving at the north edge face south.
  for(const [x,z,w,h,d] of [[-62,-37,17,13,14],[-44,-38,18,11,16],[-27,-39,16,14,17],
    [-10,-38,18,16.5,16],[7.8,-41,17.5,19,15]]){
    block(m,x,-1.1,z,w,h+1.1,d,stone)
    block(m,x,h,z,w+.35,.42,d+.37,light)
    windows(m,x,h-3.06,z+d/2,5,2.82,1.05,1.75,glass,true)
    windows(m,x,h-6.96,z+d/2,4,3.36,1.44,2.31,shadow,true)
    if(x!==-27)cap(m,x+1.3,h+.38,z,3.2,1.74,flags,10)
  }
  // Shaded porches looking over the narrower northwestern end.
  for(let i=0;i<3;i++){
    const x=-62+17.39*i
    block(m,x,5.45,-28.47,17.38,.38,3.73,light)
    for(let j=-2;j<=2;j++){
      block(m,x+j*3.47,2.14,-27.07,.4,3.33,.47,honey)
      panel(m,x+j*3.47,2.14,-29.86,2.71,3.16,shadow)
    }
    block(m,x,6.74,-26.75,17.43,.13,.12,iron)
    for(let n=-4;n<=4;n++)block(m,x+n*2.11,5.81,-26.75,.084,1.03,.098,iron)
  }
  block(m,7.98,-.42,-32.11,16,8.88,3.95,honey)
  lightwell(m,8,.09,-30.11,7.78,7.21,shadow,.42)
  arch(m,8,4.018,-29.67,3.89,3.27,.53,1.21,light,16,8.46,.12)
  for(const x of [3.68,12.32])block(m,x,-.19,-29.6,.92,4.21,1.52,stone)
  for(const [x,z,w,h] of [[-75,-16,8,11],[-78,2,13.9,13],[-79,18,16,9.85]]){
    m.push(x,0,z,pi/2)
    block(m,0,-.82,0,15,h+.82,w,honey)
    windows(m,0,h-3.36,w/2,3,3.73,1.26,1.94,glass,true)
    if(z===2)cap(m,-2,h,0,4.41,2.72,light,12)
    m.pop()
  }
}

export const western=masonry(m=>{
  masonryFace(m)
  prayerTerraces(m)
  northernEdge(m)
  approach(m)
},angle)

/** Porat Yosef. A deep residential range rises behind successive arched
 * levels on the downhill elevation. */
export const porat=masonry(m=>{
  block(m,0,-3,0,49,3.09,28,shade)
  block(m,0,0,-7,46,20.6,16,honey)
  for(let i=0;i<3;i++){
    const h=i*5.36,z=13.3-i*4.9
    block(m,0,h,z-5.2,47,5.45,9.25,stone)
    for(let j=-3;j<=3;j++){
      lightwell(m,j*6.43,h+.4,z-.537,4.89,4.53,glass,.46)
      panel(m,j*6.43,h+.42,z-.497,.165,4.48,0xaca594)
    }
    for(let t=-12;t<=12;t++)block(m,t*1.82,h+5.47,z+.29,.09,.88,.09,iron)
    block(m,0,h+6.33,z+.3,44.42,.11,.11,iron)
    arcade(m,0,h,z,7,6.43,2.73,1.05,1.95,.74)
    block(m,0,h+5.185,z-1.43,46.66,.31,4.48,light)
  }
  for(const j of [-1,0,1]){
    const x=14.72*j,offset=j===0?0:2.64
    block(m,x,16,-5,13.91,7+offset,16.5,flags)
    windows(m,x,18.38+offset,3.25,3,3.84,2.35,3.18,glass,true)
    cap(m,x,23+offset,-4.2,5.46,2.83,light)
    for(let k=0;k<3;k++)block(m,x+(k-1)*3.8,22.89+offset,2.26,2,.48,1.92,shell)
  }
  for(const s of [-1,1]){
    block(m,23.62*s,-.44,-6,3.16,22.34,16.74,honey)
    m.push(25.21*s,0,-5,s*pi/2)
    for(let f=0;f<4;f++)windows(m,0,4.61+f*4.25,0,4,3.47,1.65,2.1)
    m.pop()
  }
},1.42)

export const excavations=masonry(m=>{
  // Fragments belong to several periods. Their heights give a sense of
  // exposed masonry, with broken corners rather than complete palace rooms.
  block(m,0,-1.5,0,88,1.64,63,0xb49975)
  block(m,0,-.24,-32.42,92,20.78,5.1,honey)
  for(let row=0;row<11;row++){
    const y=row*1.47+1.34
    for(let j=0;j<12;j++)panel(m,(j-5.5)*7.59,y,-29.83,7.54,1.43,row%3===0?stone:0xc0a88b)
  }
  for(let step=0;step<20;step++){
    const width=step<8?33:44
    block(m,20.1,.13,-9.2-step*1.08,width,.34+step*.297,1.13,step%3===0?flags:light)
  }
  for(const [x,z,w,d] of [[-38,0,2,47],[-13,-3,1.8,32],[-22,22,34,1.91],
    [2,10,1.54,28],[-26,8,23,1.6],[-27,-9,22,1.4],[16,22,27,1.43],
    [-24,0,1.4,17],[14,12,21,1.3],[27,10,1.4,20],[37,15,1.51,26]]){
    const n=Math.ceil(Math.max(w,d)/3.28)
    for(let i=0;i<n;i++){
      const p=(i+.5)/n-.5
      block(m,x+(w>d?p*w:0),.12,z+(d>w?p*d:0),w>d?w/n:w,.87+((i+Math.abs(x))%5)*.36,d>w?d/n:d,i%2?stone:honey)
    }
  }
  for(let i=0;i<35;i++){
    const x=-35+(i*11)%34,z=20-(i*13)%43
    m.box(x,.48,z,1.7,.76,1.09,i%3?light:ochre,.53*i,.11*(i%3),.22*(i%2))
  }
  for(let j=0;j<5;j++){
    round(m,-34.1+j*5,.12,3.92,.73,.49,light,8)
    round(m,-34.1+j*5,.61,3.92,.53,.44+j*.33,stone,8)
  }
},.16)

/** Robinson’s Arch. Work was in progress across the 1994–96 seasons.
 * Do not expose all seventy metres of the eventual clearance. */
export const robinson=masonry(m=>{
  block(m,-.5,-1.3,0,28.51,1.42,44,0xb0936d)
  // The enclosure continues from the ascent built in western().
  block(m,15.11,-1.5,-4.63,4.16,6.55,36.42,honey)
  for(let j=0;j<5;j++){
    for(let i=0;i<6;i++)block(m,13.07,-.13+j*1.01,-19.51+i*5.87,.44,.98,5.84,j%3?stone:honey)
  }
  // Fit the raised western face to the adjoining ascent at plaza datum
  // (+5 m here). Surviving springers project over the open street.
  for(let j=0;j<10;j++){
    for(let i=0;i<6;i++){
      const z=-19.52+i*5.87
      block(m,17.82,5.01+j*1.02,z,.52,1.008,5.859,j%3?stone:honey)
      block(m,17.53,5.17+j*1.02,z,.13,.715,5.52,j%3?flags:stone)
    }
  }
  for(let j=0;j<3;j++){
    block(m,16.67-j*.47,9.22+j*.91,-.67,2.11+j*.83,.92,14.83,j%2?light:stone)
    for(let k=-1;k<=1;k++)block(m,15.59-j*.89,9.31+j*.91,-.67+k*4.89,.11,.75,4.69,flags)
  }
  // An interrupted section of pavement between kerbs 8.5 m apart.
  for(let i=0;i<21;i++){
    const z=i*1.82-18.2
    for(let j=0;j<3;j++){
      if((i===2||i===3||i===15)&&j!==2||i+j===20)continue
      block(m,4.84+2.833*j,.114,z,2.795,.221+((3*i+j*7)%5)*.018,1.79,i%3?flags:light)
    }
    for(const side of [-1,1]){
      if((i+side)%7===2)continue
      block(m,7.68+side*4.56,.108,z,.59,.54+.03*(i%4),1.8,stone)
    }
  }
  for(let i=0;i<14;i++)for(let j=0;j<3;j++){
    const n=i*3+j,x=2.4+j*3.73+(i*3%5)*.28
    if((i>3&&i<10)||n%9===2)continue
    m.box(x,1.05+(n%4)*.1,-18+i*2.79,2.6+(n%3)*.44,1.17+(n%2)*.24,1.86, n%3?honey:light,n*.39,.13*(n%4),-.19*(n%3))
  }
  // Projecting pier and short, broken property walls west of the street.
  for(let j=0;j<4;j++){
    block(m,-4.86,.09+1.03*j,-1.72,4.27-j*.21,1.01,11.92-j*.36,j%2?stone:honey)
    for(let k=-1;k<=1;k++)block(m,-2.86,.16+1.03*j,-1.72+k*3.67,.35,.84,3.51,light)
  }
  m.push(-2.66,.18,-1.72,pi/2)
  for(let j=0;j<4;j++)lightwell(m,(j-1.5)*2.82,.06,.02,1.97,2.33,shadow)
  m.pop()
  for(let i=-3;i<=3;i++)block(m,-6.41,.11,i*5.81,12.91,.94+(4+i)%3*.31,1.16,honey)
  for(const s of [-1,1])block(m,-12,.02,10.9*s,1.16,1.97,18.79,stone)
},angle)
