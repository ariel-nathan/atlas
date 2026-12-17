import {c,flag,light,lintel,masonry,panel,passage,pave,right,shaft,sides,slab,star,turn,walk,type M} from './stone.ts'

function bays(m:M,span:number,side:number,h:number,d:number) {
  const a=span+3.5,b=side+2.95,total=a+2*b
  passage(m,0,.14,0,a,d,h,span/2,h*.45,.54,17)
  for(const s of sides) {
    const x=s*(a+b)/2
    passage(m,x,.14,0,b,d,h,side/2,h*.354,.367,11)
    for(const face of sides) {
      m.push(0,0,face*d/2,face===1?0:Math.PI)
      for(const px of [a*.5,total/2-.64]){
        m.box(s*px,h*.5,.157,.784,h-.15,.43,c.cut)
        m.box(s*px,h-.19,.264,1.17,.47,.618,c.cream)
        m.box(s*px,.63,.212,1.02,1,.58,c.ashlar)
      }
      m.box(x,h*.756,.075,b*.566,h*.16,.181,c.shell)
      panel(m,x,h*.756,.177,b*.513,h*.132,c.ashlar)
      panel(m,x,h*.756,.183,b*.472,h*.11,c.walk)
      m.pop()
    }
  }
  m.box(0,h+.57,0,total+.51,.37,d+.78,c.chalk)
  m.box(0,h+.861,0,total+.64,.21,d+.95,c.rose)
  masonry(m,0,h+1.57,0,total,1.22,d,c.cream)
  m.box(0,h+2.33,0,total+.45,.31,d+.61,c.shell)
}

function tower(m:M,s:number){
  m.push(16.85*s,0,0)
  masonry(m,0,6.68,0,8.3,14.48,13.5)
  m.box(0,1.56,0,8.55,.57,13.82,c.ledge)
  m.box(0,9.87,0,8.59,.34,13.85,c.cream)
  m.box(0,13.95,0,8.77,.38,13.92,c.cream)
  for(let j=0;j<4;j++){
    const w=j%2?13.5:8.3
    m.push(0,0,0,j*right).push(0,0,j%2?4.15:6.75)
    masonry(m,0,14.62,-.21,w,.94,.42,c.cut)
    m.box(0,15.16,-.21,w+.18,.154,.57,c.cream)
    for(const sign of sides)light(m,sign*w*.24,10.68,0,1.05,2.23)
    if(j===0)lintel(m,0,.18,0,1.46,2.63)
    if(j!==3)for(let k=0;k<7;k++)panel(m,(k%2?-.19:.13)*w,2.43+k,.03,.052,.98,c.joint)
    m.pop().pop()
  }
  m.pop()
}

// The northern gate is a point of continuity with the second century.
// Keep the fork south of the column and leave an open eastern exit.
export function northern(m:M) {
  slab(m,0,-26.6,42,14,.14)
  slab(m,0,1,51,44,.14)
  pave(m,0,.152,1,51,44,25,22)
  m.push(0,0,-27)
  bays(m,10,3,11.56,7.23)
  for(const s of sides)tower(m,s)
  m.pop()
  m.push(0,0,2)
  for(let j=0;j<40;j++){
    const p=(k:number,r:number):[number,number,number]=>[r*Math.sin(turn*k/40),.164,r*Math.cos(turn*k/40)]
    m.quad(p(j,10),p(j+1,10),p(j+1,9.33),p(j,9.33),j%2?c.rose:c.chalk)
  }
  for(const s of sides){
    star(m,7.33*s,.169,0,1.34)
    star(m,0,.169,7.33*s,1.34)
  }
  for(let j=0;j<3;j++)m.cylinder(0,.32+.34*j,0,3.5-.49*j,3.5-.49*j,.34,12,j===2?c.chalk:c.cut)
  masonry(m,0,2.62,0,3.06,2.84,3.06,c.cream)
  m.box(0,4.16,0,3.56,.36,3.56,c.shell)
  for(let j=0;j<4;j++){
    m.push(0,0,0,j*right)
    panel(m,0,2.61,1.538,2.31,1.92,c.ashlar)
    panel(m,0,2.61,1.545,2.15,1.77,c.chalk)
    m.pop()
  }
  shaft(m,0,4.34,0,14.83,.965,0xdac2a2,true)
  m.box(0,19.39,0,3.12,.45,3.12,c.cream)
  m.cylinder(0,19.88,0,1.1,1.27,.56,12,c.ashlar)
  m.pop()
  walk(m,-23,.05,-5,right,27,4.22,4.49,7,-1)
  walk(m,-18.64,.05,16,.978,14.7,4.2,4.49,4,-1)
  walk(m,21.86,.05,-12,-right,11.5,4.2,4.49,3,-1)
}

export function eastern(m:M) {
  m.push(0,0,0,.149-right)
  slab(m,0,0,25.6,14,.14)
  pave(m,0,.15,0,25.6,14,16,10)
  bays(m,8.25,2.91,10.2,5.3)
  for(const s of sides){
    for(const sign of sides)shaft(m,5.77*s,.15,sign*3.35,9.73,.443,c.shell)
    m.box(5.77*s,10.19,0,1.52,.63,8.12,c.cream)
  }
  m.pop()
}

function shell(m:M,x:number,y:number,z:number){
  const p=(i:number,r:number):[number,number,number]=>[x+r*Math.cos(i*Math.PI/14),y+r*Math.sin(i*Math.PI/14),z+.072]
  for(let i=0;i<14;i++){
    m.tri(p(i,.99),p(i+1,.99),[x,y,z+.09],i%2?c.chalk:c.cut)
    m.quad(p(i,.99),p(i+1,.99),p(i+1,1.16),p(i,1.16),c.cream)
  }
  panel(m,x,y-.574,z+.048,2,1.15,c.ledge)
  m.box(x,y-1.26,z+.16,2.57,.21,.58,c.cream)
}

export function court(m:M){
  m.push(0,0,0,.159)
  slab(m,0,0,54,41,.14)
  pave(m,0,.15,0,54,41,31,25)
  m.push(-18,0,0,-right)
  bays(m,5.37,2.59,8.58,3.11)
  for(const sign of sides){
    shell(m,7.21*sign,6.42,1.69)
    shaft(m,4.25*sign,.16,2.04,8.29,.449,c.chalk,true)
    m.box(4.25*sign,8.68,1.92,1.47,.49,1.48,c.chalk)
  }
  m.pop()
  for(const sign of sides){
    walk(m,3.3,.02,17.21*sign,sign>0?Math.PI:0,43.82,5.16,4.79,10,-1)
    for(let j=0;j<4;j++)flag(m,3.3,.169,(10+.34*j)*sign,41,.25,j%2?c.shell:c.plaster)
  }
  m.pop()
}

export function west(m:M) {
  m.push(0,0,-16,-right)
  slab(m,0,4,23,22,.161)
  pave(m,0,.175,4,23,22,12,15)
  passage(m,0,.17,4,14.71,5.64,9.67,3.78,4.11,.6,17)
  masonry(m,0,10.99,4,14.71,1.78,5.64,c.plaster)
  m.box(0,11.97,4,15.28,.32,6.17,c.cream)
  for(const sign of sides){
    for(const z of [.55,7.45])shaft(m,5.63*sign,.17,z,9.65,.52,c.shell,true)
    m.box(5.63*sign,10.03,4,1.74,.47,8.43,c.chalk)
  }
  m.pop()
  // Drafted faces below a patched and truncated upper storey.
  m.push(7,0,19,.047)
  masonry(m,0,6.64,0,19.48,14.59,19.34,c.ledge)
  for(let i=0;i<4;i++){
    m.push(0,0,0,right*i)
    for(let j=0;j<10;j++){
      const w=(i%2?19.34:19.48)/(7+j%2)
      for(let k=0;k<7+j%2;k++){
        const x=(k-3-.5*(j%2))*w,z=i%2?9.74:9.67
        panel(m,x,.71+j*1.39,z+.021,w-.023,1.357,c.ashlar)
        panel(m,x,.71+j*1.39,z+.035,w-.243,1.12,(k+j)%3?c.straw:c.cut)
      }
    }
    m.pop()
  }
  masonry(m,2.1,15.83,-1,13.33,4,14.71,c.plaster)
  m.box(2.1,17.91,-1,13.84,.28,15.29,c.cream)
  for(const sign of sides){
    m.push(2.1,0,-1+sign*7.36,sign===1?0:Math.PI)
    for(const x of [-4,0,4])light(m,x,14.55,0,1.32,2.55)
    m.pop()
  }
  m.pop()
  walk(m,22,0,9.5,-right,30,4.2,4.22,7,1)
}
