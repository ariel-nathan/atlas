import type {Point} from '../../types.ts'
import {angle,perimeter,platform,valley} from './control.ts'
import {c,flag,masonry,panel,pave,rock,sides,slab,type M} from './stone.ts'

function rim(m:M,a:Point,b:Point,seed:number) {
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)
  const n=Math.round(length/6.83),w=length/n
  m.push(a[0],0,a[1],Math.atan2(-dz,dx))
  masonry(m,length/2,-10.91,0,length+.25,21.94,3.14,c.cut)
  for(let i=0;i<n;i++){
    const x=w*(i+.5),t=i+seed
    const h=.153+Math.abs(.65+.79*Math.cos(t*.169)+.626*Math.sin(t*1.63))
    masonry(m,x,h/2-.12,0,w-.01,h+.3,3.13,i%3?c.cut:c.straw)
    m.push(x,0,-1.583,Math.PI)
    for(let j=0;j<3;j++){
      const y=h-.61-1.27*j
      panel(m,0,y,0,w-.043,1.21,c.ashlar)
      panel(m,0,y,.013,w-.26,1,j%2?c.straw:c.cut)
    }
    m.pop()
  }
  m.pop()
}

export function terrace(m:M){
  m.push(-platform[0],0,-platform[1])
  for(let i=0;i<3;i++)rim(m,perimeter[i],perimeter[i+1],i*27)
  rim(m,perimeter[3],valley(100,7.7),79)
  rim(m,valley(100,-7.7),perimeter[0],21)
  m.push(216,0,6,angle)
  masonry(m,100.83,-5,0,2,9.97,15.51,c.ashlar)
  slab(m,111.4,0,22.8,15.4,.122)
  pave(m,111.4,.135,0,22.8,15.4,11,9)
  for(const sign of sides){
    // Interrupted traces of pavement and foundations near the southern
    // and northern edges. Keep the upper terrace largely open.
    for(let j=0;j<8;j++){
      const x=139+j*21,z=sign>0?137:-277
      slab(m,x,z,19.7,11,.093,c.walk)
      if(j!==3)masonry(m,x,.38,z+sign*5.74,16.48,.98,2.41)
      if(j%2)masonry(m,x-8.1,.6,z,1.65,1.48,9.4,c.ledge)
    }
    for(let j=0;j<5;j++){
      const x=112+11*j,z=sign*(28+9*j)
      for(let k=0;k<6;k++){
        m.box(x+3*Math.cos(k),.47,z+6*Math.sin(k),1.81,.95,2.32,k%2?c.cut:c.walk,j*k,.194*Math.cos(k),.26*Math.sin(j))
      }
    }
  }
  m.pop().pop()
}

export function rockCourt(m:M) {
  // The pilgrim distinguishes the monuments from a pierced stone. The
  // masonry stands represent reported monuments with no figure restored.
  m.push(0,0,0,angle)
  slab(m,0,0,61,42,.123,c.straw)
  pave(m,11, .134,0,32,35,15,15)
  for(const sign of sides){
    m.push(15+sign*2.28,.132,sign*7.8)
    for(let j=0;j<3;j++)m.box(0,.14+j*.28,0,5.16-j*.63,.28,4.87-j*.63,j%2?c.cut:c.ashlar)
    masonry(m,0,2.22,0,3.53,2.78,3.09,c.cream)
    m.box(0,3.66,0,4.25,.37,3.91,c.shell)
    m.box(0,3.91,0,3.67,.21,3.36,c.cream)
    for(const face of sides){
      m.push(0,0,face*1.55,face>0?0:Math.PI)
      panel(m,0,2.2,.01,2.78,1.97,c.cut)
      panel(m,0,2.2,.025,2.61,1.78,c.walk)
      m.pop()
    }
    m.pop()
  }
  rock(m,-4,1,20,15,1.68,9)
  rock(m,-10,2,11,11,1.15,3)
  rock(m,-2,-6,13,6,1.05,11)
  for(let j=0;j<4;j++)rock(m,-22+j*6,-16+Math.cos(j)*1.5,6.5,4,.83+Math.cos(j*.94)*.24,j)
  for(let j=0;j<13;j++){
    const x=7+j*1.49
    m.box(x,.34,16.34,1.39,.78,1.38,j%2?c.cut:c.ashlar,.18*Math.cos(j))
  }
  flag(m,1,.136,15,9,1.24,c.cream)
  m.pop()
}
