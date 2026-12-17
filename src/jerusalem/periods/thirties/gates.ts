import type { M } from './craft.ts'
import { arcade, ash, block, dome, edge, facade, finial, lead, pale, pi, row, shade,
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
    m.quad([2.26*Math.cos(a),base+2.48*Math.sin(a),.08],[2.26*Math.cos(b),base+2.48*Math.sin(b),.08],
           [2.63*Math.cos(b),base+2.87*Math.sin(b),.08],[2.63*Math.cos(a),base+2.87*Math.sin(a),.08],i%2?pale:ash)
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

/** The outer frame is pointed, but the actual opening is rectangular.
 * Keep the central passage free all the way through the block. */
function amudDoor(m:M) {
  for(const s of [-1,1]){
    block(m,s*6.07,-1.77,0,7.86,7.64,11.8,stone)
    block(m,s*2.22,.15,.02,.16,5.7,11.75,wood,0)
  }
  block(m,0,5.87,0,20,8.77,11.8,stone)
  m.push(0,0,5.91)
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
      m.beam(a,d,.13,pale)
      m.beam(b,c,.13,pale)
      m.quad([a[0],a[1],-.04],a,d,[d[0],d[1],-.04],ash)
    }
  }
  block(m,0,5.86,.11,4.51,.47,.24,ash)
  block(m,0,7.44,.11,2.56,.99,.21,pale)
  block(m,0,7.57,.23,2.25,.7,.09,ash)
  m.pop()
}

export function damascus(m:M) {
  m.push(0,0,0,-2.42)
  damascusSquare(m)
  amudDoor(m)
  // The inner elevation has a second, round arch and a medallion.
  // Its depth is abbreviated to preserve the short descending lane.
  m.push(0,0,-6.57,pi)
  arcade(m,1,5.1,3.45,2.58,1.38,stone,.79,11)
  for(const s of [-1,1]){
    block(m,s*3.6,-.82,0,1.42,9.12,1.5,stone)
    block(m,s*3.08,-.46,.76,.29,4.52,.28,pale)
  }
  block(m,0,6.62,0,6.21,1.68,1.52,stone)
  block(m,0,8.3,0,8.91,.29,1.78,pale)
  roundel(m,0,7.4,.8,.51)
  for(let i=0;i<12;i++){
    const a=i*pi/12,b=(i+1)*pi/12
    const stoneEdge=(q:number,r:number):[number,number,number]=>
      [r*Math.cos(q),3.55+(r+.18)*Math.sin(q),.88]
    m.quad(stoneEdge(a,2.62),stoneEdge(a,3.04),stoneEdge(b,3.04),stoneEdge(b,2.62),i%2?ash:pale)
  }
  m.pop()
  crown(m,20,11.8,14.64,true)
  block(m,0,-1.3,1,41.79,1.46,14.2,ash)
  for(const s of [-1,1]){
    m.push(s*15.46,0,3.06,s*.045)
    block(m,0,-1.8,0,11.05,18.6,18.11,stone)
    block(m,0,3.61,0,11.21,.43,18.3,ash)
    block(m,0,14.11,0,11.26,.27,18.42,pale)
    crown(m,11.05,18.11,16.8,true)
    m.push(0,0,9.09)
    row(3,2.51,x=>{
      block(m,x,14.33,.38,1.16,1.31,.82,stone)
      block(m,x,15.64,.51,1.39,.36,1.08,pale)
    })
    roundel(m,0,11.33,.06,.65)
    m.pop()
    m.pop()
  }
  m.push(0,0,5.93)
  for(const s of [-1,1]){
    for(const [u,v,r] of [[4.58,4,.58],[4.8,6.51,.46],[4.66,8.51,.52],[3.69,10.52,.44],[1.95,11.68,.48]]) {
      roundel(m,s*u,v,.09,r)
    }
    block(m,s*6.43,1.42,.21,.53,10.88,.53,pale)
    block(m,s*6.43,12.3,.21,1.08,.43,.84,ash)
  }
  row(7,1.68,x=>block(m,x,13.03,.48,.71,1.5,1.08,stone))
  block(m,0,14.23,.51,12,.42,1.23,pale)
  m.pop()
  m.pop()
}

export const citadelCentre:Point=[331,984]

function tower(m:M,w:number,d:number,h:number) {
  block(m,0,-3.21,0,w,h+3.21,d,ash)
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
      block(m,0,-3.7,0,len+1,h+3.7,width,ash)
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
