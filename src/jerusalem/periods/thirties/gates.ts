import type { M } from './craft.ts'
import { arcade, ash, block, dome, edge, facade, finial, lead, light, pale, pi, row, shade,
  stone, tier, windowArch, wood } from './craft.ts'
import { fixed as city } from './survey.ts'
import { damascusSquare, jaffaSquare } from './squares.ts'
import type { Point } from '../../types.ts'

function crown(m:M,w:number,d:number,h:number,pointed=false) {
  block(m,0,h,0,w+.38,.46,d+.38,pale)
  facade(m,w,d,length=>{
    const n=Math.max(2,Math.floor(length/2.43))
    row(n,length/n,x=>{
      block(m,x,h+.46,0,1.19,.8,.62,stone)
      block(m,x,h+1.26,0,.91,.19,.53,pale)
      if(pointed){
        block(m,x,h+1.45,0,.64,.45,.51,stone)
        tier(m,x,h+1.9,0,.37,.41,ash,4,.11,14,pi/4)
      }
    })
  })
}

function roundel(m:M,x:number,y:number,z:number,r:number){
  m.material=14
  m.cylinder(x,y,z,r,r,.16,12,pale,0,pi/2)
  m.cylinder(x,y,z+.098,r*.63,r*.72,.06,8,ash,0,pi/2)
}

/** Layered courses above an actual open passage. */
function entrance(m:M,width:number,h:number,d:number) {
  const r=2.23,base=3.59,rise=2.48,cap=base+rise+.59
  arcade(m,1,5.04,base,rise,d,stone,.58,11)
  for(const s of [-1,1]){
    block(m,s*(width/4+r/2+.42),-1.8,0,width/2-r-.84,cap+1.8,d,stone)
    block(m,s*2.79,-1.8,0,.57,cap+1.8,d,stone)
    block(m,s*2.72,.08,.16,.19,base,d,wood,0)
  }
  block(m,0,cap,0,width,h-cap,d,stone)
  m.push(0,0,d/2)
  for(let i=0;i<12;i++){
    const b=pi*i/12,a=pi*(i+1)/12
    m.material=14
    m.quad([2.26*Math.cos(a),base+2.48*Math.sin(a),.10],[2.26*Math.cos(b),base+2.48*Math.sin(b),.10],
           [2.63*Math.cos(b),base+2.87*Math.sin(b),.10],[2.63*Math.cos(a),base+2.87*Math.sin(a),.10],i%2?pale:ash)
  }
  block(m,0,6.86,.064,4.07,1.21,.23,pale)
  block(m,0,7.06,.198,3.62,.76,.07,ash)
  for(const s of [-1,1]){
    roundel(m,s*3.14,5.57,.1,.42)
    roundel(m,s*2.72,7.57,.1,.36)
  }
  m.pop()
}

export function jaffa(m:M) {
  jaffaSquare(m)
  m.push(0,0,0,-2.37)
  entrance(m,12.93,11.37,11.61)
  crown(m,12.93,11.61,11.37)
  block(m,0,-1.56,0,12.9,1.66,11.54,ash)
  m.pop()
}

// Small applied disks on the gate. A narrower inner ring leaves the
// pale rim visible against the surrounding ashlar.
function disk(m:M,x:number,y:number,z:number,r:number){
  m.material=14
  const p=(i:number,f:number):[number,number,number]=>
    [x+r*f*Math.cos(i*pi/5),y+r*f*Math.sin(i*pi/5),z+(1-f)*.27]
  for(let i=0;i<10;i++){
    m.quad(p(i,1),p(i+1,1),p(i+1,.68),p(i,.68),pale)
    m.tri(p(i,.68),p(i+1,.68),[x,y,z+.1],ash)
  }
}

/** The outer frame is pointed, but the actual opening is rectangular.
 * The doorway opens onto a transverse chamber. */
function amudDoor(m:M) {
  // The entry is about two metres east of the reference grid line.
  // Stop both reveals at the near wall of the transverse hall.
  block(m,-7.07,-4.34,3.37,5.86,10.21,5.06,stone)
  block(m,5.07,-4.34,3.37,9.86,10.21,5.06,stone)
  for(const s of [-1,1])block(m,-2+s*2.22,-1.4,3.39,.16,7.25,5.13,wood,0)
  block(m,0,5.87,0,20,8.77,11.8,stone)
  m.push(-2,0,5.91)
  for(const s of [-1,1]){
    block(m,s*3.38,.14,.21,.54,6.18,.46,ash)
    block(m,s*3.68,.16,.38,.19,6.33,.26,pale)
    block(m,s*3.43,6.14,.26,.91,.38,.74,pale)
    const arc=(i:number,r:number):[number,number,number]=>{
      const a=Math.acos(.33)*i/9
      return [s*(r*Math.cos(a)-1.68),6.39+.89*r*Math.sin(a),.44]
    }
    for(let i=0;i<9;i++){
      const a=arc(i,4.74),b=arc(i,5.34),c=arc(i+1,5.34),d=arc(i+1,4.74)
      m.material=14
      if(s===1)m.quad(a,b,c,d,i%2?stone:ash)
      else m.quad(b,a,d,c,i%2?stone:ash)
      m.quad(arc(i,4.62),a,d,arc(i+1,4.62),pale)
      m.quad(b,arc(i,5.46),arc(i+1,5.46),c,pale)
      m.quad([a[0],a[1],-.04],a,d,[d[0],d[1],-.04],ash)
    }
  }
  block(m,0,5.86,.11,4.51,.47,.24,ash)
  block(m,0,7.44,.11,2.56,.99,.21,pale)
  block(m,0,7.57,.23,2.25,.7,.09,ash)
  m.pop()
}

/** The two crossed bays in 10.B run east below the middle block.
 * A single vault then returns toward the inner street. All lower
 * jambs extend below the sloping pavement through the turns. */
function innerGate(m:M){
  block(m,-12.58,-5.64,-1.66,.88,11.51,5.21,stone)
  // A solid wall across the line of the outer door. The hall turns
  // along its face to the opening at u = −10.
  block(m,5.49,-5.63,-4.02,9.1,11.5,9.73,stone)
  block(m,-3.47,-5.63,-6.49,8.89,11.5,4.8,ash)
  block(m,-3.47,5.87,-7.27,8.89,2.5,2.75,stone)
  block(m,1.1,8.37,-7.26,17.8,.34,3.09,pale)
  block(m,5.47,5.87,-7.27,9.1,2.5,2.75,stone)
  // Stone returns at each turn. The timber leaves lie against the
  // jambs and the high courses continue over the low covered way.
  block(m,-2.32,-2.2,-4.03,5.8,.23,.19,stone)
  block(m,-2.32,1.85,-4.03,5.8,.18,.19,pale)
  block(m,-2.32,2.11,-4.02,5.88,.32,.24,stone)
  m.material=14
  for(let j=0;j<10;j++){
    const curve=(x:number,k:number):[number,number,number]=>
      [x,2.49+2.72*Math.sin(k*pi/10),-1.62+2.5*Math.cos(k*pi/10)]
    m.quad(curve(-12.26,j),curve(-12.26,j+1),curve(.96,j+1),curve(.96,j),ash)
  }
  // The arch and small relief at the inner end follow Salzmann's view.
  m.push(-10,-5.2,-8.8,pi)
  arcade(m,1,5.1,5.78,2.46,9.39,stone,.79,10)
  block(m,-3.82,-.56,0,1.88,10.01,9.38,stone)
  block(m,4.87,-.56,0,3.92,10.01,9.38,stone)
  for(const s of [-1,1])block(m,s*3.08,.32,4.72,.29,5.59,.28,pale)
  block(m,0,8.82,0,6.21,.63,9.38,stone)
  block(m,.96,9.45,0,11.82,.35,9.69,pale)
  disk(m,0,9.09,4.76,.38)
  for(let i=0;i<12;i++){
    const a=i*pi/12,b=(i+1)*pi/12
    const arc=(q:number,r:number):[number,number,number]=>
      [r*Math.cos(q),5.77+(r+.35)*Math.sin(q),4.9]
    m.quad(arc(a,2.26),arc(a,2.61),arc(b,2.61),arc(b,2.26),i%2?ash:pale)
  }
  m.pop()
  // A projecting rear gallery with narrow openings behind the parapet.
  m.push(0,0,-5.91,pi)
  row(7,2.61,(x,i)=>windowArch(m,x,9.3,i===3?1.72:.77,i===3?2.52:1.76,
    shade,ash,.06,i===3?.82:.42,5))
  block(m,0,8.78,.08,19.88,.28,.38,pale)
  block(m,0,12.21,.08,19.98,.31,.41,stone)
  m.pop()
}

/** The first two close-set ranges south of the rear door. Salmon's
 * large-scale plan shows a setback on the eastern side of the lane.
 * Divide long runs where the street descends to the south. */
function innerRanges(m:M){
  function house(a:Point,b:Point,depth:number,roof:number,offset:number){
    edge(m,a,b,w=>{
      block(m,0,-8.62,-depth/2,w,8.62+roof,depth,offset%2?stone:0xb99e7e)
      block(m,0,roof,-depth/2,w+.13,.26,depth+.32,pale)
      block(m,0,roof+.26,-.09,w,.38,.31,ash)
      block(m,0,roof-.39,.06,w,.21,.25,pale)
      row(2,w/2,(x,i)=>{
        const v=(a[1]+b[1])/2+x*(b[1]-a[1])/w
        const h=-3.74+.11*(v+13.5)
        windowArch(m,x,h,w/2-1.07,3.31,(i+offset)%3?wood:0x3b3127,pale,.058,.93,5,.23)
        block(m,x,h+3.68,.1,w/2-.34,.19,.51,ash)
        light(m,x,roof-2.88,1.18,1.62,offset%2?shade:0x465456,false)
        m.material=14
        m.quad([x-.85,roof-3,.16],[x+.85,roof-3,.16],
          [x+.85,roof-2.85,.16],[x-.85,roof-2.85,.16],pale)
      })
    })
  }
  // Two rear ranges behind the western shopfronts.
  block(m,9.56,-7,-19.21,6.53,10.81,10.32,stone)
  block(m,11.48,-8,-28.87,7.97,10.66,7.42,stone)
  house([-1.22,-23.23],[-2.43,-13.86],7.21,3.17,0)
  house([-.38,-32.77],[-1.18,-23.72],7.04,2.05,1)
  house([.83,-41.54],[-.27,-33.01],6.02,1.92,2)
  house([-15.28,-22.91],[-13.67,-32.68],9.35,2.32,3)
  house([-13.41,-33.08],[-11.21,-43.07],10.87,1.88,4)
}

export function damascus(m:M) {
  m.push(0,0,0,-2.42)
  m.push(2,0,-5.9)
  damascusSquare(m)
  amudDoor(m)
  innerGate(m)
  innerRanges(m)
  crown(m,20,11.8,14.64,true)
  for(const s of [-1,1]){
    m.push(s*15.46,0,3.06,s*.045)
    if(s<0){
      // The rising east tower straddles part of the exit. Its lower
      // courses leave the transverse hall and return vault clear.
      block(m,0,5.87,0,11.05,10.93,18.11,stone)
      block(m,-1.42,-5.57,0,8.21,11.44,18.11,stone)
      block(m,4.1,-4.34,5.53,2.85,10.21,7.05,stone)
      block(m,0,3.61,5.54,11.21,.43,7.22,ash)
      block(m,-1.44,3.61,-3.53,8.36,.43,11.13,ash)
      block(m,3.86,2.51,-1.97,3.59,3.36,7.92,stone)
    }else{
      block(m,0,-4.74,0,11.05,21.54,18.11,stone)
      block(m,0,3.61,0,11.21,.43,18.3,ash)
    }
    block(m,0,14.11,0,11.26,.27,18.42,pale)
    crown(m,11.05,18.11,16.8,true)
    m.push(0,0,9.09)
    row(3,2.51,x=>{
      block(m,x,14.33,.38,1.16,1.31,.82,stone)
      block(m,x,15.64,.51,1.39,.36,1.08,pale)
    })
    disk(m,0,11.33,.06,.65)
    m.pop()
    m.pop()
  }
  m.push(-2,0,5.93)
  for(const s of [-1,1]){
    for(const [u,v,r] of [[4.58,4,.58],[4.8,6.51,.46],[4.66,8.51,.52],[3.69,10.52,.44],[1.95,11.68,.48]]) {
      disk(m,s*u,v,.09,r)
    }
    block(m,s*6.43,1.42,.21,.53,10.88,.53,pale)
    block(m,s*6.43,12.3,.21,1.08,.43,.84,ash)
  }
  row(7,1.68,x=>block(m,x,13.03,.48,.71,1.5,1.08,stone))
  block(m,0,14.23,.51,12,.42,1.23,pale)
  m.pop()
  m.pop()
  m.pop()
}

export const citadelCentre:Point=[331,984]

function tower(m:M,w:number,d:number,h:number) {
  block(m,0,-3.21,0,w,4.17+3.21,d,ash)
  block(m,0,4.17,0,w+.17,.42,d+.17,pale)
  block(m,0,4.59,0,w+.04,h-4.59,d+.04,stone)
  crown(m,w,d,h)
  facade(m,w,d,length=>{
    const n=Math.floor(length/4.8)
    if(n>0) row(n,length/n,x=>windowArch(m,x,h-3.88,.92,1.9,shade,ash))
  })
}

export function citadel(m:M) {
  const [cx,cz]=city(...citadelCentre)
  m.push(-cx,0,-cz)
  function place(u:number,v:number,yaw:number,fn:()=>void){
    const [x,z]=city(u,v)
    m.push(x,0,z,yaw)
    fn()
    m.pop()
  }
  function segment(u:number,v:number,e:number,s:number,h:number,width=3.45){
    edge(m,city(u,v),city(e,s),len=>{
      // Stack the two courses so the end faces don't cover each other.
      block(m,0,-3.7,0,len+1,2.28+3.7,width,ash)
      block(m,0,2.28,0,len+1,h-2.28,width+.03,stone)
      block(m,0,h,0,len+1.32,.32,width+.36,pale)
      row(Math.floor(len/2.76),2.76,x=>block(m,x,h+.32,0,1.34,1.1,width,stone))
    })
  }
  segment(303,951,357,926,12.1)
  segment(356,926,368,952,12.1)
  segment(364,948,360,982,12.1)
  segment(358,987,346,1028,10.43)
  segment(346,1028,302,1024,10.42)
  segment(302,1024,313,952,11.66)
  segment(290,950,272,1050,4.22,2.71)
  segment(272,1050,312,1054,5.77,2.71)
  segment(308,1052,312,1028,6.63,3.26)
  segment(362,966,382,966,5.28,5.09)
  place(301,948,-.54,()=>tower(m,14.84,16.32,15.4))
  place(366,948,.44,()=>{
    tower(m,21.67,17.63,19.75)
    // Deep basal masonry and two distinct roof levels.
    block(m,0,-2,0,22.56,10.58,18.47,ash)
    block(m,0,8.58,0,22.44,.37,18.31,pale)
    block(m,-4,19.75,0,9.76,2.1,12.89,stone)
    block(m,-4,21.85,0,10.02,.34,13.37,pale)
  })
  place(360,990,.038,()=>tower(m,10.94,13.12,14.32))
  place(347,1028,-.08,()=>tower(m,9.78,10.14,14.46))
  place(299,1029,.04,()=>{
    tower(m,11.92,24.36,12.03)
    row(3,6,x=>dome(m,0,12.41,x,2.82,1.12,pale,9,3))
  })
  place(308,1041,.08,()=>{
    block(m,0,-1,0,7.36,13.45,7.36,stone)
    tier(m,0,12.45,0,4.44,1.84,ash,8,2.61)
    tier(m,0,14.29,0,2.47,10.83,stone,16,2.18)
    tier(m,0,25.12,0,2.22,1.33,ash,16,3.33)
    tier(m,0,26.45,0,3.42,1.17,pale,16)
    tier(m,0,27.62,0,1.81,5.8,stone,14)
    tier(m,0,33.42,0,2.06,.37,pale,14)
    dome(m,0,33.86,0,1.99,1.74,lead,14)
    finial(m,0,35.6,0,1.64)
  })
  place(335,991,.09,()=>{
    block(m,0,-1,0,32,1.16,45,0xb49c79)
    block(m,-9,.16,0,2.2,1.31,29.5,ash)
    block(m,1,.16,10,17,1.82,2.34,stone)
    block(m,3,.16,-12,8,1.44,1.86,pale)
    block(m,12,.16,-5,2,1.15,16,ash)
  })
  m.pop()
}
