import {angle} from './control.ts'
import {c,flag,gable,light,lintel,masonry,panel,passage,pave,right,sides,slab,walk,well,type M} from './stone.ts'

// Two independent sequences of vault fronts. Individual crown levels are
// conjectural. The terminal arch has a wider clear span than the rest.
function series(m:M,count:number,sign:number){
  const w=76/count,r=w*.362
  for(let j=0;j<count;j++){
    m.push(6+w*(j+.5),0,sign*3,sign>0?0:Math.PI)
    masonry(m,0,3.64,0,w,9.04,6,j%3?c.ashlar:c.cut)
    panel(m,0,2.05,3.012,2*r,4.1,c.ledge)
    panel(m,0,1.96,3.025,2*r-.18,3.92,c.joint)
    const p=(k:number,t:number,z:number):[number,number,number]=>[t*Math.cos(k*Math.PI/11),4.1+t*Math.sin(k*Math.PI/11),z]
    for(let k=0;k<11;k++){
      m.tri(p(k,r,3.021),p(k+1,r,3.021),[0,4.1,3.021],c.ledge)
      m.quad(p(k,r,3.05),p(k,r+.46,3.05),p(k+1,r+.46,3.05),p(k+1,r,3.05),k%2?c.cream:c.walk)
    }
    for(const s of sides)m.box(s*(r+.23),2.04,3,.46,4.12,.32,c.ashlar)
    m.box(0,4.09,3,w,.21,.45,c.chalk)
    m.pop()
  }
}

export function causeway(m:M) {
  m.push(0,0,0,angle).push(-42,0,0)
  slab(m,0,-2,8,40,.125)
  pave(m,0,.135,-2,8,40,5,32)
  masonry(m,-14.6,3.06,0,17.2,10.24,12)
  passage(m,0,.14,0,12,12,7.85,3.85,3.22,.459,17)
  series(m,12,-1)
  series(m,11,1)
  // The fill conceals the theatre-like structure at the foot of this bay.
  passage(m,91,-2.36,0,18,12,10.33,6.57,3.06,.56,21)
  masonry(m,38.5,8.344,0,123,.31,12.3,c.cut)
  pave(m,38.5,8.511,0,123,12.2,73,8)
  for(const sign of sides){
    m.box(38.5,8.072,sign*6.11,123,.28,.46,c.cream)
    masonry(m,38.5,8.94,sign*5.84,123,.91,.54,c.ashlar)
    m.box(38.5,9.43,sign*5.84,123,.18,.79,c.chalk)
    for(let j=0;j<11;j++){
      const x=j*11.8-20
      m.box(x,9.02,sign*5.81,.95,1.17,.96,c.shell)
      m.box(x,9.67,sign*5.81,1.21,.19,1.2,c.cream)
    }
  }
  m.pop().pop()
}

// Building E, before the partition walls assigned by the excavators to
// Building F. Local centre offset from the bridge and the yard are inferred.
export function rooms(m:M){
  m.push(0,0,0,angle)
  slab(m,7,1,44,38,.157)
  pave(m,7,.171,1,44,38,24,23)
  m.push(14.5,0,-14.68)
  masonry(m,0,4.98,0,21.4,11.25,9.87,c.plaster)
  gable(m,0,10.66,0,21.91,10.36,2.48,false,11)
  for(const s of sides){
    m.push(0,0,s*4.935,s>0?0:Math.PI)
    m.box(0,5.25,0,21.67,.34,.49,c.cream)
    m.box(0,10.49,0,21.89,.37,.59,c.cream)
    for(let j=-2;j<=2;j++){
      light(m,j*4.29,6.52,0,1.89,2.93,c.blue)
      if(s>0&&Math.abs(j)===2)lintel(m,j*4.29,.164,0,1.88,3.01)
      else light(m,j*4.29,3.23,0,1.16,1.29)
    }
    m.pop()
  }
  m.pop()
  // Long shallow channels parallel the yard. Their visible portions
  // are an interpretation of drainage recorded at the lower level.
  for(const sign of sides) {
    m.push(14.5+sign*10.94,0,-7.4)
    flag(m,0,.185,0,.48,18,c.joint)
    for(let j=0;j<9;j++)flag(m,0,.21,7.98-j*1.99,.53,1.87,c.cut)
    m.pop()
  }
  walk(m,7,.08,16.36,Math.PI,41.9,5.87,4.6,10,-1)
  walk(m,26.91,.08,1,-right,24,4.39,4.6,6,-1)
  well(m,-4,.19,-4)
  m.pop()
}
