import {c,flag,gable,light,lintel,masonry,panel,passage,pave,right,shaft,sides,slab,star,turn,walk,well,type M} from './stone.ts'

/** Alternating half courses give a field of diagonal pavers right up
 * to the margins. The last triangular pieces meet the kerb. */
function road(m:M,length:number,rows:number) {
  slab(m,0,0,8,length,.14)
  const pitch=length/rows
  const palette=[c.cut,c.walk,0xc2b99f,0xdbc8b0,0xb8ac93,0xd4c2a7]
  for(let j=0;j<=rows;j++){
    const z=j*pitch-length/2
    for(let i=j%2;i<=8;i+=2) {
      const x=i-4,tint=palette[(i*3+j*5+Math.floor(i*j/7))%palette.length]
      const p=(u:number,v:number):[number,number,number]=>[x+u*.987,.152,z+v*pitch*.984]
      if(i===0||i===8){
        if(j===0||j===rows){
          if(i===8 && j===0)m.tri(p(-1,0),p(0,1),p(0,0),tint)
          else if(i===8)m.tri(p(-1,0),p(0,0),p(0,-1),tint)
          else if(j===0)m.tri(p(0,1),p(1,0),p(0,0),tint)
          else m.tri(p(0,0),p(1,0),p(0,-1),tint)
        }else if(i===0)m.tri(p(0,1),p(1,0),p(0,-1),tint)
        else m.tri(p(-1,0),p(0,1),p(0,-1),tint)
      }else if(j===0)m.tri(p(-1,0),p(0,1),p(1,0),tint)
      else if(j===rows)m.tri(p(-1,0),p(1,0),p(0,-1),tint)
      else m.quad(p(-1,0),p(0,1),p(1,0),p(0,-1),tint)
    }
  }
}

export function upper(m:M) {
  m.push(0,0,0,.093)
  slab(m,0,0,11,79,.13)
  pave(m,0,.145,0,11,79,7,62)
  for(const s of sides){
    walk(m,s*8.75,.166,0,-s*right,77.74,6.39,5.09,17,1,false,s===1?c.chalk:c.shell)
    m.box(s*5.42,.139,0,.41,.38,79,c.cream)
    for(let j=0;j<4;j++){
      const z=(j-1.5)*19.5,h=7.68+(j*7+s)%3
      masonry(m,s*14.67,h/2-.23,z,5.7,h+.44,19.42,c.plaster)
      gable(m,s*14.67,h,z,5.82,19.32,1.91)
      m.box(s*11.74,h-.39,z,.58,.53,19.42,c.cream)
    }
  }
  m.pop()
}

export function lower(m:M){
  m.push(0,0,0,.18)
  road(m,78,78)
  for(const sign of sides) {
    // Kerb and raised walk to a single file of posts on each side.
    masonry(m,4.75*sign,.06,0,1.5,.51,78,c.walk)
    m.box(4.18*sign,.28,0,.36,.13,78,c.cream)
    walk(m,sign*8.75,.167,0,-sign*right,76.86,6.48,5.28,18)
    m.push(sign*12,0,0,-sign*right)
    if(sign<0){
      masonry(m,0,5.17,-3.25,78,11.08,6.5,c.straw)
      for(let j=0;j<12;j++) {
        const x=j*6.5-35.75
        const h=10.27+1.6*Math.cos(j*3.7)
        masonry(m,x,h/2,-3.31,6.49,h,6.63,j%2?c.cut:c.straw)
        panel(m,x,2.73,.045,4.56,4.86,c.shadow)
        panel(m,x+.18,2.31,.062,3.37,3.81,j%3?c.cedar:c.oak)
        m.box(x,5.29,.15,4.89,.28,.58,c.ashlar)
        for(const s of sides)m.box(x+s*2.24,2.78,.084,.26,4.91,.24,c.joint)
        for(let k=0;k<4;k++)panel(m,x+(k-1.5)*.64,2.34,.079,.053,3.77,c.rust)
      }
    }else{
      for(const s of sides){
        masonry(m,s*22.63,4.49,-3.15,32.74,9.42,6.3,c.plaster)
        gable(m,s*22.63,9.23,-3.15,32.77,6.64,1.46)
        for(let j=0;j<6;j++) {
          const x=s*(9.13+j*5.38)
          lintel(m,x,.31,0,2.33,3.23,j%2?c.rose:c.green)
          light(m,x,7.25,0,1.14,1.39)
        }
        passage(m,s*3.12,.31,-3.15,6.24,6.3,9,1.99,3.21)
      }
      m.box(0,9.65,-3.15,13,.31,6.85,c.chalk)
    }
    m.pop()
  }
  well(m,-10.49,.334,21,.483)
  m.pop()
}

export function crossing(m:M){
  m.push(0,0,0,-.063)
  slab(m,0,0,31,30,.15)
  pave(m,0,.161,0,31,30,23,21)
  for(let j=0;j<4;j++){
    m.push(0,0,0,j*right)
    shaft(m,2.25,.16,2.25,7.14,.46,c.shell,true)
    m.box(0,7.56,2.25,5.93,.55,1.27,c.ashlar)
    m.box(0,7.91,2.25,6.11,.17,1.58,c.rust)
    m.box(0,8.16,2.25,6.38,.34,1.88,c.cream)
    m.tri([-3.25,8.33,3.25],[3.25,8.33,3.25],[0,11.62,0],c.lead)
    m.beam([-3.25,8.31,3.25],[0,11.62,0],.184,c.seam)
    m.pop()
  }
  m.cylinder(0,11.66,0,.194,.35,.51,10,c.gold)
  for(const s of sides)for(const t of sides){
    m.box(s*10.47,.32,t*10.46,9.78,.49,8.81,c.walk)
    m.box(s*7.36,.87,t*7.34,2.31,.64,2.31,c.ashlar)
    m.box(s*7.36,1.72,t*7.34,1.64,1.12,1.64,c.plaster)
    m.box(s*7.36,2.48,t*7.34,2.19,.43,2.19,c.shell)
    star(m,s*11.28,.574,t*10.8,2.02)
  }
  m.pop()
}

// The forecourt of the new church has replaced part of the old sacred
// enclosure. Retain a smaller civic court south of it and its east gate.
export function forum(m:M) {
  slab(m,0,0,103,70,.14,c.walk)
  pave(m,0,.152,0,102,69,27,21)
  for(const s of sides){
    walk(m,4,.14,s*31.26,s>0?Math.PI:0,91.1,6.73,5.91,16,-1,false,c.shell)
    walk(m,47.11,.12,s*17.65,-right,19,6.47,5.21,5,1)
    flag(m,1,.169,s*18.2,72,.67,c.rust)
    for(let i=-3;i<=3;i++){
      const x=1+10*i,z=s*23.2
      m.box(x,.47,z,2.61,.64,2.51,c.cut)
      m.box(x,1.62,z,2.07,1.73,2.07,c.ashlar)
      m.box(x,2.62,z,2.54,.29,2.57,c.chalk)
    }
  }
  m.push(48,0,0,right)
  passage(m,0,.14,0,13.92,5.84,10.08,3.52,4.45,.49)
  m.box(0,10.84,0,14,1,5.85,c.plaster)
  m.box(0,11.51,0,14.44,.38,6.46,c.cream)
  m.pop()
  // The illustrative public hall has its long side against the west.
  m.push(-48.5,0,0,right)
  masonry(m,0,5.8,0,51,12.58,17,c.plaster)
  gable(m,0,12.18,0,51.62,17.3,3.96,false,13)
  for(let j=-4;j<=4;j++) {
    light(m,j*5.52,8.56,8.5,2.18,2.77,c.blue)
    if(j%2===0)lintel(m,j*5.52,.18,8.5,2.68,4.81)
  }
  walk(m,0,.14,11.52,0,50.5,6.3,6.61,10)
  m.pop()
  // Central water basin set within contrasting bands on the pavement.
  for(const s of sides){
    flag(m,.68+s*36,.17,0,.69,36.42,c.rust)
    for(let i=0;i<6;i++){
      star(m,1+12*(i-2.5),.181,15.7*s,1.26,6)
    }
  }
  m.cylinder(1,.47,0,6.3,6.51,.64,24,c.ashlar)
  m.cylinder(1,.9,0,6.24,6.24,.28,24,c.cream)
  const old=m.material
  m.material=15
  m.cylinder(1,1.026,0,5.83,5.83,.05,24,c.green)
  m.material=old
  for(let j=0;j<12;j++){
    m.push(1,0,0,turn*j/12)
    m.box(0,1.18,6.04,3.16,.27,.56,j%2?c.plaster:c.chalk)
    m.pop()
  }
  m.cylinder(1,1.29,0,1.9,2.29,.52,12,c.cut)
  m.cylinder(1,2.4,0,.5,.8,1.72,12,c.rose)
  m.cylinder(1,3.49,0,2.36,.52,.54,16,c.chalk)
  m.cylinder(1,3.77,0,2.36,2.36,.17,16,c.cream)
}
