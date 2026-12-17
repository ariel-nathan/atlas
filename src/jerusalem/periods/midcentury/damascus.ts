import type {V3} from '../../../mesh.ts'
import type {M} from './stone.ts'
import {arch,ashlar,block,edge,glass,light,mason,old,pale,panel,pi,shade,smooth} from './stone.ts'
import {azimuth,marker,shops,streetBase,threshold} from './valley.ts'

const wall=0xb9a387, lintel=0xcbba9d
function solid(m:M,l:number,n:number,r:number,s:number,high:number,tone=ashlar,low=-5.83){
  // Omit buried undersides of the supporting walls.
  const p:V3[]=[[l,high,s],[r,high,s],[r,high,n],[l,high,n]]
  m.quad(p[0],p[1],p[2],p[3],tone)
  for(let i=0;i<4;i++){
    const a=p[i],b=p[(i+1)%4]
    m.quad([a[0],low,a[2]],[b[0],low,b[2]],b,a,tone)
  }
  if(low>0)m.quad([l,low,n],[r,low,n],[r,low,s],[l,low,s],tone)
}

// A small fan of steps on the 1935 and 1945 sheets. The two outer
// corners end against low cheeks. This precedes the large modern plaza.
function stair(m:M){
  const k=8
  function at(i:number,r:number,y:number):V3{
    const a=pi*(i/k-.5)
    return [r*Math.sin(a),y,-12.71+r*Math.cos(a)]
  }
  for(let i=0;i<k;i++){
    for(let j=0;j<9;j++){
      const r=9.65-.53*j,y=j*.19,t=y+.19
      m.quad(at(i,r,y),at(i+1,r,y),at(i+1,r,t),at(i,r,t),old)
      m.quad(at(i,r,t),at(i+1,r,t),at(i+1,r-.53,t),at(i,r-.53,t),j%2?pale:lintel)
    }
    m.tri(at(i,4.88,1.71),at(i+1,4.88,1.71),[0,1.71,-12.71],pale)
  }
  solid(m,-5,-20.8,5,-12.71,1.71,pale,-.4)
  for(const side of [-1,1]){
    block(m,side*7.28,-13.1,4.7,.8,-.43,1.89,old)
    block(m,side*5.09,-16.77,.53,7.39,-.43,1.96,ashlar)
  }
}

function crest(m:M,x:number,z:number,h:number,w:number){
  // The finials of the pre-1967 silhouette.
  const a=w/2,b=.365
  const p=(u:number,v:number,y:number):V3=>[x+a*u,h+y,z+b*v]
  for(const side of [-1,1]){
    m.quad(p(-side,side,0),p(side,side,0),p(side,side,.9),p(-side,side,.9),ashlar)
    m.quad(p(side,side,0),p(side,-side,0),p(side,-side,.9),p(side,side,.9),wall)
    m.tri(p(-side,side,.9),p(side,side,.9),p(0,0,1.56),pale)
    m.tri(p(side,side,.9),p(side,-side,.9),p(0,0,1.56),lintel)
  }
}

function tower(m:M,side:number){
  // The portal is recessed about six metres with oblique reveals.
  const q=[[9.94,0],[12.03,side<0?-5.78:-5.88],[20.93,side<0?-5.78:-5.88],
    [20.93,3.96],[9.94,3.96]]
  if(side>0)q.reverse()
  const p=(i:number,h:number):V3=>[q[i][0]*side,h,q[i][1]]
  for(let i=0;i<q.length;i++){
    const j=(i+1)%q.length
    m.quad(p(i,-4.21),p(j,-4.21),p(j,16.42),p(i,16.42),wall)
    m.quad(p(i,16.42),p(j,16.42),p(j,16.8),p(i,16.8),lintel)
    m.tri(p(i,16.8),p(j,16.8),[side*15.9,16.8,0],ashlar)
  }
  const n=side<0?-5.78:-5.88
  for(let i=0;i<4;i++)crest(m,side*(12.82+2.42*i),n+.38,16.79,1.37)
  for(let i=0;i<4;i++){
    m.push(side*20.57,0,n+2.18+2.27*i,pi/2)
    crest(m,0,0,16.79,1.36)
    m.pop()
  }
  for(let i=0;i<2;i++)crest(m,side*(10.61+i*.72),-1.18-i*2.16,16.79,1.24)
  // Individual projecting blocks break up the two broad faces.
  m.push(side*16.49,0,n,pi)
  for(let j=0;j<12;j++)for(let i=0;i<3;i++){
    const x=-3.1+i*2.74+(j%2)*.71
    if((i+j)%4)panel(m,x,.4+1.32*j,.026,2.68,1.28,(i+j)%3?0xb69e83:0xc0ab8b)
  }
  m.pop()
}

function vestibule(m:M){
  // Rectangular entrance behind the outer pointed surround, a deep
  // cross passage and a narrower vaulted return beside the first shops.
  solid(m,-10,0,-1.95,3.94,14.82)
  solid(m,2.18,0,10,3.94,14.82)
  solid(m,-1.95,0,2.18,3.94,14.82,ashlar,5.03)
  solid(m,-5.56,3.94,-3.76,12.53,7.11,wall)
  solid(m,-3.76,8.19,-1.89,12.53,7.11,wall)
  solid(m,-1.89,9.55,3.02,12.53,7.11,wall)
  solid(m,3.02,8.19,6.99,12.53,7.11,ashlar)
  solid(m,4.6,12.53,6.99,17.04,5.57)
  solid(m,10.13,3.94,12.46,17.04,5.57)
  solid(m,-3.79,3.93,10.16,8.2,7.11,wall,5.49)
  solid(m,-1.91,8.17,3.03,9.57,7.11,wall,4.89)
  arch(m,8.56,.89,12.62,3.14,1.56,5.57,8.86,pale,8)
  m.push(0,0,6.06,pi/2)
  for(const x of [-1.93,5.54])arch(m,0,3.11,x,4.29,1.88,5.58,.46,old,7)
  m.pop()
  // Inset masonry, a shadowed stall and a low counter in the recess.
  m.push(.51,0,9.54,pi)
  panel(m,0,-1.18,.02,4.41,4.26,0x2d2b26)
  for(const a of [-1,1])panel(m,a*1.87,-.9,.055,.31,3.61,0x755844)
  panel(m,0,2.69,.077,4.11,.28,0x67473a)
  for(const i of [-1,0,1])panel(m,i*.73+.42,-.47,.06,.62,.64+(i+1)*.15,i?0x6d6258:0x84705e)
  block(m,0,.37,4.05,.65,-2.12,-.45,wall)
  m.pop()
}

function entrance(m:M){
  m.push(0,0,0,pi)
  const point=(i:number,d:number):V3=>{
    const a=(i-6)*pi/16
    return [3.05*Math.sin(a),5.14+3.25*(1-Math.abs(Math.sin(a*.74)))**.6,d]
  }
  for(let j=0;j<12;j++){
    const a=point(j,.034),b=point(j+1,.034)
    const lip=([x,y]:V3):V3=>[1.137*x,y+.39,.16]
    m.quad([a[0],5.04,.034],[b[0],5.04,.034],b,a,0x8d795e)
    m.quad(a,b,lip(b),lip(a),j%2?pale:old)
    m.quad([a[0],a[1],.03],[b[0],b[1],.03],[b[0],b[1],.21],[a[0],a[1],.21],lintel)
  }
  for(const side of [-1,1]){
    block(m,side*2.81,.1,.39,.28,-.13,6.64,pale)
    block(m,side*3.21,.11,.19,.32,-.14,6.47,edge)
    for(const y of [.28,4.5,5.05])block(m,side*2.81,.22,.64,.41,y,y+.26,old)
  }
  block(m,-.1,.2,5.16,.61,4.98,5.26,edge)
  block(m,-.1,.25,2.22,.34,5.43,6.37,ashlar)
  panel(m,-.1,5.61,.44,1.8,.6,pale)
  for(const x of [-6.17,-4.04,-2.21,0,2.21,4.04,6.17]){
    const y=9.8-Math.abs(x)*.4
    const face=(j:number,r:number,d:number):V3=>[x+r*Math.cos(j*pi/4),y+r*Math.sin(j*pi/4),d]
    for(let j=0;j<8;j++){
      m.quad(face(j,.24,.12),face(j,.48,.06),face(j+1,.48,.06),face(j+1,.24,.12),edge)
      m.tri(face(j,.24,.12),face(j+1,.24,.12),[x,y,.19],j%2?old:pale)
    }
  }
  block(m,0,.11,2.02,.33,10.32,12.31,pale)
  panel(m,0,10.54,.32,1.39,1.53,glass)
  for(const x of [-5.71,0,5.71]){
    const h=x?14.31:15.26
    block(m,x,.45,2.28,1.03,h-1.8,h+.24,ashlar)
    block(m,x,.47,2.47,1.16,h+.24,h+.48,edge)
    for(const dx of [-.83,0,.83]){
      const l=x+dx-.235,r=x+dx+.235,a=h-2.65,b=h-1.78
      m.quad([l,a,.24],[r,a,.24],[r,b,.86],[l,b,.86],old)
      m.quad([l,a,.01],[l,a,.24],[l,b,.86],[l,b,.01],wall)
      m.quad([r,a,.24],[r,a,.01],[r,b,.01],[r,b,.86],wall)
      m.quad([l,a,.01],[r,a,.01],[r,a,.24],[l,a,.24],wall)
    }
    if(!x)for(const dx of [-.77,0,.77])crest(m,dx,.66,h+.47,.62)
  }
  for(const x of [-8.37,-6.14,-3.87,-1.96,1.96,3.87,6.14,8.37])crest(m,x,-.48,14.8,1.21)
  m.pop()
}

// The lower city-side front has a nested stone surround and a round
// plaque. The arched openings above it recede into the higher gallery.
function inner(m:M){
  const ring=(i:number,r:number,d:number):V3=>{
    const a=i*pi/8
    return [8.56-r*Math.cos(a),.89+r*Math.sin(a)**1.2,17.05+d]
  }
  for(let i=0;i<8;i++){
    m.quad(ring(i,1.57,.027),ring(i+1,1.57,.027),ring(i+1,1.97,.18),ring(i,1.97,.18),i%2?edge:pale)
    m.quad(ring(i,1.97,.18),ring(i+1,1.97,.18),ring(i+1,2.54,.08),ring(i,2.54,.08),old)
  }
  for(const a of [-1,1]){
    panel(m,8.56+a*1.77,-3.46,17.18,.4,4.35,pale)
    panel(m,8.56+a*2.255,-3.46,17.13,.57,4.35,old)
  }
  const coin=(i:number):V3=>[8.56+.39*Math.cos(i*pi/4),4.57+.39*Math.sin(i*pi/4),17.1]
  for(let i=0;i<8;i++)m.tri(coin(i),coin(i+1),[8.56,4.57,17.29],i%2?edge:pale)
  panel(m,8.53,5.26,17.09,7.86,.31,pale)
  light(m,0,10.11,3.97,5.41,1.38,2.03,0x695b4b)
  for(const side of [-1,1]){
    light(m,side*5.23,11.39,3.97,1.59,.97,1.03,shade)
    light(m,side*15.42,6.57,3.99,4.52,2.09,2.19,0x72634f)
  }
}

function shopfronts(m:M){
  const canvas=[0x85745f,0xbc9b6b,0x66786f,0x9b634d]
  smooth(m,()=>{
    for(const [i,{points:[a,b]}] of shops.entries()){
      const x=b[0]-a[0],z=b[1]-a[1],span=Math.hypot(x,z)
      const n=Math.max(2,Math.round(span/3.74)),w=span/n
      m.push(a[0]-marker.x,0,a[1]-marker.z,-Math.atan2(z,x))
      for(let j=0;j<n;j++){
        const k=(i+j)%4,t=(j+.5)/n,dx=t*span
        const y=streetBase(a[0]+x*t,a[1]+z*t)
        panel(m,dx,y-.62,.06,w*.77,3.58,k===1?0x67473a:shade)
        panel(m,dx,y+3.88,.069,1.17,1.41,k%2?glass:shade)
        const l=dx-w*.46,r=dx+w*.46,h=y+3.27
        m.quad([l,h-.62,1.25],[r,h-.62,1.25],[r,h,.03],[l,h,.03],canvas[k])
        m.quad([l,h,.03],[r,h,.03],[r,h-.62,1.25],[l,h-.62,1.25],canvas[k])
      }
      m.pop()
    }
  })
}

export const damascus=mason(m=>{
  // Offset the exterior threshold from the retained interior stop. Its
  // paving is 1.61 m above the local terrain at the marker inside.
  m.push(threshold.x-marker.x,threshold.y-marker.y,threshold.z-marker.z,azimuth)
  stair(m)
  tower(m,-1)
  tower(m,1)
  vestibule(m)
  entrance(m)
  inner(m)
  m.pop()
  shopfronts(m)
})
