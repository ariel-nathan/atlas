import {c,flag,light,masonry,panel,pave,right,rock,shaft,sides,slab,star,steps,taper,walk,type M} from './stone.ts'

function water(m:M,x:number,y:number,z:number,w:number,d:number,tint=c.pool){
  const t=m.material
  m.material=15
  flag(m,x,y,z,w,d,tint)
  m.material=t
}

// The itinerary distinguishes two pools here. Eusebius describes their
// colonnades in the past tense. Leave only broken lines of bases and drums.
function remnant(m:M,x:number,z:number,yaw:number,w:number,n:number,k:number){
  m.push(x,1.43,z,yaw)
  for(let i=0;i<=n;i++){
    const X=w*(i/n-.5),v=(i*5+k)%13
    if(v===1||v===6)continue
    if(v===8){
      shaft(m,X,0,0,4.32,.284,c.shell)
      continue
    }
    m.box(X,.124,0,.89,.248,.89,c.cream)
    m.cylinder(X,.336,0,.31,.395,.177,9,c.ashlar)
    if(v<=5)m.cylinder(X,.53+v*.143,0,.277,.29,.21+v*.286,8,c.chalk)
    if(v===3)m.cylinder(X+1.5,.3,.45,.288,.269,1.54,9,c.shell,.24,0,right)
  }
  m.pop()
}

export function bethesda(m:M) {
  m.push(0,0,0,-.071)
  slab(m,0,0,63,6.5,1.43,c.walk)
  pave(m,0,1.44,0,62,6.48,29,5)
  remnant(m,0,0,0,49,14,4)
  for(const sign of sides){
    const N=sign<0,w=N?53:52,d=N?40:47,z=sign*(3.25+d/2)
    water(m,0,.16,z,w,d,N?c.deep:0x608279)
    for(const flank of sides) {
      slab(m,flank*(w/4+15.75),z,(63-w)/2,d,1.43,c.walk)
      m.box(flank*(w/2+.23),1.54,z,.54,.22,d,c.chalk)
      m.box(flank*31.36,1.84,z,.51,.86,d,c.cut)
      remnant(m,flank*(w/2+1.29),z,right,d-2,d<45?11:13,flank*2+6+sign)
    }
    const cap=sign*(d+5.75)
    slab(m,0,cap,63,5,1.43,c.walk)
    m.box(0,1.54,sign*(d+3.44),w,.22,.5,c.chalk)
    m.box(0,1.64,sign*(d+8.03),63,.46,.48,c.ashlar)
    m.box(0,1.56,sign*3,w,.26,.49,c.cream)
    remnant(m,0,cap,0,w-2,14,2+sign)
  }
  // Southern pool has broad, submerged treads on its western side.
  m.push(-26,0,27,right)
  steps(m,0,.05,0,31,1.38,8,.55)
  m.pop()
  for(const s of sides){
    m.push(s*31.5,0,0,s*right)
    steps(m,0,0,0,5.8,1.43,8)
    m.pop()
  }
  for(let j=0;j<5;j++){
    const x=35+(j%2)*4,z=10+6.4*j
    rock(m,x+2,z-2,5,3,1.42+Math.sin(j),j)
    slab(m,x,z,4.3,2.63,.32,c.cut)
    water(m,x,.34,z,3.59,2,c.light)
    for(const s of sides)m.box(x+2*s,.42,z,.37,.38,2.62,c.chalk)
  }
  m.pop()
}

// A quadriporticus is recorded in 333. Its dimensions and the position
// of the columns around the upper outlet are illustrative.
export function siloam(m:M){
  m.push(0,0,0,.085)
  water(m,0,.15,0,15,6.6,c.green)
  for(const s of sides){
    slab(m,0,s*5,22.2,3.42,.97,c.walk)
    slab(m,s*9.3,0,3.6,6.6,.97,c.walk)
    walk(m,0,.81,s*5,s<0?0:Math.PI,21.4,3.19,3.33,8,-1)
    walk(m,s*9.34,.81,0,-s*right,5.63,3.34,3.33,2,-1)
    m.box(0,1.055,s*3.34,15,.19,.28,c.cream)
    m.box(s*7.6,1.055,0,.28,.19,6.58,c.cream)
  }
  m.push(7.5,0,0,-right)
  steps(m,0,.02,0,5.8,.94,6,.45)
  m.pop()
  steps(m,0,0,6.68,9,.97,6)
  for(let i=0;i<6;i++)rock(m,i*4-10,-8,5.6,4.4,1.9+Math.cos(i)*.68,i)
  // Dark tunnel mouth below the western walk.
  m.push(-7.477,0,0,right)
  panel(m,0,.544,0,1.14,.751,c.shadow)
  panel(m,0,.35,.008,.8,.376,c.deep)
  water(m,0,.168,.74,.81,1.47,c.deep)
  m.pop()
  m.pop()
}

export function hollow(m:M){
  m.push(0,0,0,.085)
  for(let j=0;j<3;j++){
    const x=j===1?8:-12,z=j*4-13
    steps(m,x,j*.15,z,17,.55,3,.61)
    slab(m,x,z-1.1,17,2.2,j*.15+.55,c.cut)
  }
  for(let i=0;i<26;i++) {
    const a=i*1.31,b=i*3.67
    rock(m,Math.cos(a)*18,-15+Math.sin(b)*4,2+i%5,2+i%3,.47+i%4*.24,i)
  }
  for(let i=0;i<10;i++){
    const x=17+Math.cos(i)*2
    masonry(m,x,.085,i*2.25-6,1.27,.62,1.94,c.soil)
  }
  const h=.12,t=m.material
  m.material=15
  const edge=(i:number):[number,number,number]=>{
    const a=i*Math.PI/8,r=1+.21*Math.cos(5*a)
    return [11*r*Math.sin(a),h,6+7*r*Math.cos(a)]
  }
  for(let j=0;j<16;j++)m.tri([0,h,6],edge(j),edge(j+1),0x667d64)
  m.material=t
  m.pop()
}

// A barrel roof with stepped brick ribs over the adjoining halls. The
// excavated swimming pool is open, so the southern bench remains visible.
function vault(m:M,x:number,z:number,w:number,d:number,h:number) {
  masonry(m,x,h/2,z,w,h,d,c.plaster)
  for(const sign of sides){
    m.push(x,0,z+sign*d/2,sign>0?0:Math.PI)
    m.box(0,h-.13,0,w+.51,.38,.69,c.cream)
    for(const X of [-1,0,1])light(m,X*.29*w,h-3.48,0,w*.175,2.74,c.blue)
    for(const X of sides)m.box(X*w*.46,h/2-.26,0,.56,h-.54,.64,c.ashlar)
    m.pop()
  }
  const r=w/2+.18,point=(i:number,Z:number,b=.0):[number,number,number]=>{
    const a=i*Math.PI/18
    return [x+(r+b)*Math.cos(a),h+(r+b)*Math.sin(a),z+Z]
  }
  for(let i=0;i<18;i++){
    const s=d/2+.17
    m.quad(point(i,s),point(i,-s),point(i+1,-s),point(i+1,s),i%2?0xac573d:c.pan)
    for(const sign of sides){
      const a=sign>0?i:i+1,b=sign>0?i+1:i
      m.tri(point(a,sign*s),point(b,sign*s),[x,h,z+sign*s],c.cream)
      m.quad(point(a,sign*s,.01),point(b,sign*s,.01),point(b,sign*s+.01,-.44),point(a,sign*s+.01,-.44),i%2?c.cut:c.chalk)
    }
    for(const Z of [-d*.45,0,d*.45])
      m.quad(point(i,Z+.11,.073),point(i,Z-.11,.073),point(i+1,Z-.11,.073),point(i+1,Z+.11,.073),c.ridge)
  }
}

export function baths(m:M){
  slab(m,0,0,33,32,.16,c.ashlar)
  m.push(0,.16,0)
  // 12 × 9 m is a lower bound plus a modest continuance outside the trench.
  flag(m,0,.014,0,12,9,c.cream)
  for(const s of sides) {
    masonry(m,s*8.1,.83,0,4.2,1.74,9.04,c.joint)
    masonry(m,0,.83,s*6.7,20.4,1.74,4.4,c.joint)
    m.box(s*6.2,1.81,0,.4,.25,9.8,c.chalk)
    m.box(0,1.81,s*4.7,12,.25,.4,c.chalk)
    walk(m,s*8.38,1.55,0,-s*right,16.5,3.73,4.8,5,-1,false,c.rose)
    star(m,s*4.2,1.714,6.53,1.27)
    m.push(0,0,s*8.9,s===1?0:Math.PI)
    steps(m,0,0,0,10,1.7,9)
    m.pop()
  }
  water(m,0,.61,0,12,9,c.light)
  // Bench 0.85 m high and deep. Three 2.4 m seats between four piers.
  m.box(0,.425,4.075,9,.85,.85,c.cream)
  for(const x of [-4.05,-1.35,1.35,4.05]){
    m.box(x,1.32,4,.3,1.07,.71,c.shell)
    m.box(x,1.91,4,.36,.12,.76,c.cream)
  }
  m.cylinder(0,1.28,4.35,.145,.145,.86,10,c.fired)
  m.cylinder(0,1.715,4.35,.095,.095,.012,10,c.shadow)
  vault(m,-13.82,0,7.14,22,6)
  vault(m,13.82,2.6,7.14,15.9,6)
  m.push(0,0,-16,right)
  vault(m,0,0,8.74,29,8.21)
  m.pop()
  for(const s of sides) {
    m.push(0,0,-16+4.382*s,s===1?0:Math.PI)
    m.box(0,7.94,0,29.45,.38,.51,c.cream)
    m.box(0,4.12,0,29.31,.24,.39,c.rose)
    for(let i=-3;i<=3;i++){
      light(m,i*3.86,4.94,0,1.86,2.27,c.blue)
      if(i%2===0)panel(m,i*3.86,1.78,.033,2.31,3.56,c.oak)
    }
    m.pop()
    const x=s*10.1,z=12.2
    taper(m,x,0,z,2.4,2.37,4,c.cream,14)
    m.cylinder(x,4.19,z,2.59,2.62,.38,14,c.ashlar)
    m.cylinder(x,5.36,z,.27,2.73,2,14,c.fired)
    m.cylinder(x,6.48,z,.29,.39,.28,10,c.gold)
  }
  m.pop()
}
