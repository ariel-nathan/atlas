import type {M} from './stone.ts'
import {arch, ashlar, block, cap, clay, crescent, disc, dusk, edge,
  glass, lead, light, mason, old, pale, panel, pi, roof, shade, smooth} from './stone.ts'

function crest(m:M,length:number,d:number,y:number){
  block(m,0,d,length,.85,y-.39,y+.33,pale)
  const n=Math.round(length/2.21)
  for(let j=0;j<n;j++){
    const x=length*((j+.5)/n-.5)
    block(m,x,d,1.16,.79,y+.33,y+1.17,ashlar)
    m.cylinder(x,y+1.3,d,.49,.75,.31,4,pale,pi/4)
  }
}

function gateway(m:M){
  // The landmark coordinate marks the outer threshold. A visitor turns
  // left within the bay to reach the square, between two open arches.
  m.push(0,0,0,.82)
  m.push(0,0,5.4)
  block(m,0,0,10.8,10.8,-1.82,.074,old)
  block(m,0,4.32,10.8,2.16,-2.18,11.94,old)
  block(m,-4.32,0,2.16,10.8,-2.12,11.94,ashlar)
  block(m,0,0,10.8,10.8,5.24,12.01,ashlar)
  for(const angle of [pi,pi/2]){
    m.push(0,0,0,angle)
    for(const s of [-1,1])block(m,s*3.59,4.29,3.62,2.22,-1.92,5.24,ashlar)
    arch(m,0,3.83,4.29,3.56,.68,5.24,2.22,pale,12)
    block(m,0,5.52,4.89,.34,4.94,5.18,edge)
    block(m,0,5.49,3.26,.21,5.35,6.25,old)
    panel(m,0,5.46,5.61,3.02,.68,0xc8b898)
    for(const x of [-1.04,0,1.04])m.cylinder(x,6.87,5.64,.29,.29,.13,8,pale,0,pi/2)
    for(const s of [-1,1]){
      block(m,s*2.16,5.54,.43,.38,.09,3.91,pale)
      block(m,s*2.16,5.54,.6,.5,3.72,4.09,edge)
      block(m,s*2.77,5.55,.43,.46,.06,6.29,ashlar)
      block(m,s*2.77,5.55,.71,.6,6.07,6.38,edge)
      // The pointed outer frame springs above the lower, flatter arch.
      const p=(i:number):[number,number,number]=>[
        s*2.77*(1-(i/7)**1.8),6.38+2.69*i/7,5.72
      ]
      for(let j=0;j<7;j++)m.beam(p(j),p(j+1),.32,j%2?ashlar:pale,.28)
    }
    for(let i=0;i<10;i++){
      const ring=(k:number,r:number):[number,number,number]=>[
        -(1.78+r)*Math.cos(pi*k/10),3.83+(.68+r)*Math.sin(pi*k/10),5.65]
      m.quad(ring(i,0),ring(i+1,0),ring(i+1,.38),ring(i,.38),i%2?old:pale)
    }
    m.pop()
  }
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    for(let row=0;row<15;row++){
      const odd=row%2===1
      for(let t=0;t<(odd?8:7);t++){
        const left=Math.max(-5.39,(t-3.5-(odd ? .5:0))*1.54)
        const right=Math.min(5.39,left+(odd&&t===0 ? .77:1.54))
        const x=(left+right)*.5
        if((i===1||i===2)&&Math.abs(x)<2.67&&row<7)continue
        panel(m,x,row*.77+.063,5.43,right-left-.038,.74,[0xb29f80,ashlar,0xbca585,0xcab697][(row*3+t)%4])
      }
    }
    crest(m,10.78,4.97,12)
    m.pop()
  }
  m.pop()
  m.pop()
}

// A small hotel façade at the head of the street. Deep ground-floor arcades,
// shuttered upper rooms and projecting iron balconies face the square.
function lodging(m:M,length:number,n:number,h:number){
  const t=length/n
  block(m,0,-10,length,20,-1.67,h,pale)
  block(m,0,-10,length+.26,20.31,h,h+.46,edge)
  block(m,0,.03,length,.37,4.31,4.63,ashlar)
  for(let i=0;i<n;i++){
    const x=(i+.5-n*.5)*t
    light(m,x,.11,.045,t*.76,2.45,1.45,i%3 ? dusk:shade,.2,ashlar)
    for(let floor=0;floor<2;floor++){
      const y=5.17+floor*3.61
      light(m,x,y,.069,1.42,1.94,.75,glass,.19,pale)
      smooth(m,()=>{
        panel(m,x,y,.082,.082,2.45,0xb5a792)
        panel(m,x,y+1.78,.088,1.43,.11,0xb5a792)
        for(const s of [-1,1])panel(m,x+s*1.22,y,.092,.48,2.02,i%2 ? 0x566c62:0x50605a)
      })
    }
  }
  for(const y of [5.09,8.74]){
    block(m,0,.5,length-.27,1.55,y-.17,y,pale)
    smooth(m,()=>{
      for(const h of [.21,.79,.97])block(m,0,1.26,length-.48,.083,y+h,y+h+.063,shade)
      for(let i=0;i<=n*6;i++){
        const x=(i/(n*6)-.5)*(length-.58)
        panel(m,x,y,1.301,.059,.98,shade)
      }
    })
  }
  for(const side of [-1,1]){
    m.push(side*length*.5,0,-10,side*pi/2)
    for(let i=-1;i<=1;i++){
      for(const y of [5.17,8.87])light(m,i*5.2,y,.05,1.53,1.96,.77,glass,.16,ashlar)
    }
    m.pop()
  }
  smooth(m,()=>roof(m,0,-10,length+.68,20.78,h+.46,2.37,clay))
}

export const jaffa=mason(m=>{
  gateway(m)
  m.push(21.17,0,-17.38,.36)
  lodging(m,27.18,6,12.15)
  m.pop()
  m.push(62.23,0,-18.5,.02)
  lodging(m,29.74,6,12.86)
  m.pop()
})

function tower(m:M,x:number,z:number,w:number,d:number,h:number){
  m.push(x,0,z)
  block(m,0,0,w,d,-3.26,h,old)
  block(m,0,0,w+.4,d+.4,h-.43,h+.04,pale)
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    const span=i%2===0?w:d, face=(i%2===0?d:w)*.5
    crest(m,span,face-.29,h)
    for(let j=0;j<Math.floor(h/1.37);j++){
      const l=Math.ceil(span/(j<7?3.19:2.11)), offset=j%2===0?0:.5
      for(let k=0;k<l;k++){
        const a=(k+offset)*span/l, b=Math.min(span,(k+1+offset)*span/l)
        panel(m,(a+b-span)*.5,j*1.37,face+.056,b-a-.084,1.29,[0xb49e80,0xbda689,0xb7a084,0xc1ac8d][(j*3+k)%4])
      }
    }
    m.pop()
  }
  m.pop()
}

export const david=mason(m=>{
  m.push(0,0,0,-.19)
  block(m,0,6,59,78,-3.1,.09,0xbca884)
  block(m,-27,6,7.9,65,-4.16,9.23,old)
  block(m,26,5,9,64,-4.28,10.75,ashlar)
  block(m,0,-26.35,50,11,-3.27,9.83,old)
  block(m,0,38.72,50,13,-3.29,10.22,old)
  tower(m,21,-24,19.41,19.68,21.19)
  tower(m,-23,-21,15.14,17.2,13.79)
  tower(m,-22.37,39.41,16.94,15.39,12.08)
  tower(m,23,36.23,14.33,15.64,14.83)
  m.push(0,0,-26.13,pi)
  crest(m,38,5.76,9.9)
  m.pop()
  m.push(-27,0,8,-pi/2)
  crest(m,52,3.59,9.15)
  m.pop()
  for(let i=0;i<4;i++){
    const x=-10.46+i*6.62
    light(m,x,1.51,-20.76,2.31,3.72,1.34,dusk,.23,pale)
  }
  block(m,-3.68,-15.62,21,5.4,.05,1.31,ashlar)
  for(let j=0;j<3;j++){
    block(m,-5.17+j*6.23,1.83,1.74,19.47,.03,1.03+j*.26,pale)
  }
  for(const side of [-1,1]){
    m.push(0,0,side===1?39.57:-26.17,side===1?0:pi)
    for(let i=0;i<9;i++)light(m,-11+i*2.83,4.63,5.77,1.27,2.66,.77,dusk,.17,pale)
    m.pop()
  }
  block(m,17.54,3.2,7.43,21.44,-1.86,7.43,ashlar)
  m.push(13.78,0,4,-pi/2)
  for(let i=-1;i<=1;i++)light(m,i*5.74,.25,.034,3.51,2.84,1.64,dusk,.25,pale)
  m.pop()
  cap(m,18.72,8.61,7.43,3.6,1.91,old)
  // The Ottoman minaret, visible above the southwest corner.
  m.push(-16.37,0,39.18)
  block(m,0,0,6.68,6.68,11.7,16.57,ashlar)
  m.cylinder(0,17.44,0,2.34,4.52,1.76,8,pale,pi/8)
  disc(m,0,0,2.3,18.25,28.43,ashlar,16)
  for(const y of [18.41,27.68,28.21])disc(m,0,0,2.41,y,y+.21,pale,16)
  m.cylinder(0,29.13,0,3.54,2.26,1.38,16,ashlar,pi/16)
  disc(m,0,0,3.68,29.81,30.16,pale,16)
  disc(m,0,0,3.55,30.16,31.02,old,16)
  disc(m,0,0,3.58,31.02,31.19,edge,16)
  disc(m,0,0,1.79,30.16,35.18,ashlar,12)
  for(let i=0;i<8;i++){
    m.push(0,0,0,i*pi/4)
    disc(m,0,2.95,.114,31.14,33.65,old,6)
    m.pop()
  }
  smooth(m,()=>m.cylinder(0,33.97,0,1.73,3.74,.91,16,lead))
  disc(m,0,0,1.93,35.14,35.53,pale,12)
  cap(m,0,0,35.48,1.87,1.74,ashlar)
  crescent(m,37.19,1.31)
  m.pop()
  m.pop()
})
