import {
  type M, pi, stone, ash, pane, shade, cream, chalk, sand, lead, darkLead, timber,
  block, bay, column, dome, drum, facets, finial, hip, panel, recess, ring, seams
} from './masonry.ts'
import type {Point} from '../../types.ts'

const blue=0x345576, turquoise=0x58868d, china=0x7399a3, lapis=0x344a62
const platform=4.55

function lozenge(m:M,x:number,y:number,z:number,w:number,c:number) {
  m.quad([x-w,y,z],[x,y-w,z],[x+w,y,z],[x,y+w,z],c)
}

function tileBays(m:M,side:number,w:number) {
  // Wilson, photos 1–3. Blind outer bays, five lights, missing west tiles,
  // marble panels below. The painted pattern is deliberately non-epigraphic.
  const west=side===6||side===5||side===7
  const width=w/7
  for(let i=0;i<7;i++) {
    const x=(i-3)*width, chipped=west&&(i+side)%3!==0
    const glaze=chipped?0xb3b09f:blue
    panel(m,x,.45,.026,width-.2,4.03,i%2?0xd3c7ae:0xdaccb6)
    panel(m,x,.84,.041,width-.55,3.22,ash)
    panel(m,x,1,.055,width-.78,2.88,i%2?0xe0d2b8:0xcfc2ab)
    for(const y of [1.05,3.84])lozenge(m,x,y,.065,.19,sand)
    panel(m,x,4.67,.031,width-.03,5.13,chipped?stone:(i%2?china:turquoise))
    recess(m,x,4.79,.069,2.42,4.58,glaze,.36,1.34,10)
    recess(m,x,4.85,.082,2.12,4.27,chipped?ash:china,.38,1.28,10)
    const blind=i===0||i===6
    if(!blind){
      recess(m,x,4.94,.097,1.72,3.9,0x33434d,.41,1.04,8)
      for(let k=-2;k<=2;k++)panel(m,x+k*.319,4.99,.112,.081,3.64-.13*k*k,chipped?ash:china)
      for(let k=1;k<=7;k++)panel(m,x,5+k*.435,.119,k===7?1.33:1.72,.07,chipped?sand:china)
    } else {
      panel(m,x,5.09,.105,1.5,2.84,chipped?stone:blue)
      for(let k=0;k<3;k++)lozenge(m,x,5.57+.92*k,.122,.42,chipped?ash:china)
    }
    panel(m,x,10.06,.047,width-.08,.69,chipped?ash:lapis)
    for(let k=-1;k<=1;k++)lozenge(m,x+k*.83,10.42,.078,.286,chipped?stone:china)
    if(i<6){
      panel(m,x+width/2,4.81,.08,.29,4.81,chipped?sand:blue)
      for(let k=0;k<5;k++)lozenge(m,x+width/2,5.23+k*.94,.112,.151,chipped?stone:chalk)
    }
  }
  panel(m,0,9.66,.094,w,.22,cream)
  panel(m,0,11.06,.062,w,.64,west?0x808987:blue)
  m.box(0,11.89,.025,w+.11,.19,.33,cream)
  if(side%2===0)porch(m,side===0)
}

function porch(m:M,south:boolean) {
  const width=south?16.7:9.32
  if(south){
    for(const sign of [-1,1])for(const dx of [1.93,3.57,6.44,8.01]){
      column(m,dx*sign,0,2.93,4.19,.237,dx>5?ash:cream)
    }
  } else {
    for(const sign of [-1,1]){
      block(m,sign*3.2,0,1.35,2.96,4.19,2.7,chalk)
      panel(m,sign*3.19,.67,2.74,1.83,2.83,sand)
      panel(m,sign*3.19,.79,2.76,1.57,2.55,cream)
      column(m,sign*1.65,0,2.7,4.2,.2)
    }
  }
  recess(m,0,.03,.19,3.43,5.43,shade,.1,1.53)
  for(const sign of [-1,1]){
    panel(m,.74*sign,.06,.225,1.45,3.75,timber)
    for(let i=0;i<3;i++)panel(m,.74*sign,.35+i*1.14,.24,1.16,.91,0x5a4438)
  }
  m.push(0,0,1.77)
  m.box(0,4.22,0,width+.57,.28,4.12,lead)
  hip(m,4.33,width+.57,4.12,1.16,lead)
  m.pop()
  // Rounded projecting canopy over the centre of each porch.
  m.push(0,0,1.82)
  bay(m,3.12,4.18,1.57,5.95,3.76,chalk,.08)
  ring(m,0,4.18,1.93,3.12,1.57,.17,cream,ash,.08)
  m.box(0,6,0,3.28,.14,3.92,lead)
  m.pop()
}

function shrine(m:M) {
  m.push(0,platform,0,.18)
  const a=24.78,r=a/Math.cos(pi/8)
  drum(m,-.28,12.28,r,stone,8)
  drum(m,-.16,.63,r+.47,ash,8)
  drum(m,4.41,.28,r+.14,chalk,8)
  facets(m,8,a,(i,w)=>tileBays(m,i,w))
  // The annular roof is low behind the parapet. Reflect light in narrow
  // metal panels around a drum with sixteen light and lozenge pairs.
  m.cylinder(0,12.31,0,11.58,r-.15,.66,8,lead,pi/8)
  facets(m,8,24.63,(_,w)=>{
    for(let i=-6;i<=6;i++){
      const x=i*w/13
      m.quad([x-.05,12.03,0],[x+.05,12.03,0],[x*.434+.05,12.68,-13.93],[x*.434-.05,12.68,-13.93],0x808587)
    }
  })
  drum(m,12.34,5.74,11.68,china,32)
  for(const [y,rad,c] of [[12.52,11.92,cream],[12.81,11.84,blue],[17.34,11.81,blue],[17.71,12.04,cream],[17.96,12.15,lead]]){
    m.cylinder(0,y,0,rad,rad,.22,32,c,pi/32)
  }
  facets(m,32,11.68*Math.cos(pi/32),(i,w)=>{
    const faded=i>17&&i<30&&(i%3!==0)
    panel(m,0,13.03,.026,w-.09,4.1,faded?sand:turquoise)
    if(i%2) {
      lozenge(m,0,15.12,.06,.92,faded?ash:chalk)
      lozenge(m,0,15.12,.08,.57,faded?sand:blue)
    } else {
      recess(m,0,13.19,.058,1.5,3.76,faded?ash:lapis)
      recess(m,0,13.4,.08,1.12,3.37,pane)
      panel(m,0,13.4,.113,.096,3.16,china)
      for(let j=1;j<=4;j++)panel(m,0,13.33+.66*j,.12,1.14,.081,china)
    }
  })
  const colors=[0x60676c,0x656c71,0x666e73,0x646b70]
  dome(m,18.01,11.45,12.85,lead,56,10,i=>colors[i%4])
  seams(m,18.01,11.45,12.85,56,10)
  finial(m,30.8,1.87)
  m.pop()
}

/** The outer colonnade has eleven bays, the inner drum six supports. */
function chain(m:M) {
  m.push(448.1,platform,-116.65,.16)
  drum(m,-.16,.31,7.38,cream,11)
  facets(m,11,6.43,(i,w)=>{
    column(m,-w/2,.13,0,3.87,.256,i%3?cream:ash)
    bay(m,w,4,1.32,5.77,.52,stone,.06,8)
    ring(m,0,4,.29,w,1.32,.18,cream,ash,.06,10)
    m.box(0,3.96,0,w+.11,.16,.42,timber)
    if(i===0)block(m,0,.14,-.26,w-.51,3.91,.57,stone)
  })
  m.cylinder(0,5.92,0,3.56,7.39,.51,11,lead,pi/11)
  facets(m,6,2.54,(_,w)=>column(m,-w/2,.07,0,5.72,.23))
  drum(m,6.08,1.76,3.32,0xb4b7a7,6)
  m.cylinder(0,7.81,0,3.52,3.42,.22,6,darkLead,pi/6)
  dome(m,7.87,2.98,2.82,lead,20,5,i=>i%3?lead:darkLead)
  finial(m,10.62,.56)
  m.pop()
}

/** Public landmark around 410.3, -112 in Wilson's registered ground plan. */
export function domeOfTheRock(m:M) {
  shrine(m)
  m.push(-410.3,0,112)
  court(m)
  chain(m)
  m.pop()
}


function stairs(m:M,x:number,z:number,a:number,bays:number,width:number,length:number) {
  const count=22, span=width/bays
  m.push(x,0,z,a)
  for(let i=0;i<count;i++){
    const step=length/count, h=(count-i)*platform/count
    m.box(0,h/2-.11,(i+.5)*step-.37,width+.4,h+.18,step+.026,i%3?stone:cream)
  }
  // Wilson's photographs 2a and 4b show relatively thin screens, with
  // heavier end piers. Keep the stairs visible between the columns.
  m.push(0,platform,-.95)
  for(let i=0;i<=bays;i++){
    const u=i*span-width/2
    if(!i||i===bays)block(m,u,-.58,0,1.14,7.76,1.44,stone)
    else column(m,u,0,0,3.85,.28,i%2?chalk:stone)
    if(i===bays)break
    m.push(u+span/2,0,0)
    bay(m,span,3.85,2.19,7.18,.77,stone,.38,8)
    for(const turn of [0,pi]){
      m.push(0,0,0,turn)
      ring(m,0,3.85,.413,span,2.19,.21,cream,sand,.38,8)
      if(i)lozenge(m,-span/2,5.81,.442,.34,ash)
      m.pop()
    }
    m.pop()
  }
  m.box(0,7.25,0,width+1.46,.21,1.25,cream)
  m.pop()
  m.pop()
}

function pavilion(m:M,x:number,z:number,r:number,h:number,n:number) {
  m.push(x,platform,z)
  drum(m,-.15,.29,r+.42,cream,n)
  facets(m,n,r*Math.cos(pi/n),(_,w)=>{
    column(m,-w/2,.05,0,h*.59,r*.067)
    bay(m,w,h*.59,h*.26,h,.32,stone,.31,6)
  })
  m.cylinder(0,h,0,r+.31,r+.22,.21,n,cream,pi/n)
  dome(m,h+.105,r,r*.87,lead,14,4)
  finial(m,h+r*.86,.42)
  m.pop()
}

function summerPulpit(m:M) {
  m.push(412.2,platform,-50.1,.18)
  block(m,0,0,0,1.67,2.26,1.61,cream)
  for(let i=0;i<11;i++)m.box(0,1.13-.099*i,-.93-.276*i,1.28,2.25-.198*i,.283,stone)
  for(const s of [-1,1]) {
    m.beam([s*.72,.71,-3.81],[s*.72,2.91,-.55],.16,chalk)
    for(const z of [-.6,.6])column(m,s*.63,2.26,z,1.72,.1)
  }
  m.box(0,4.02,0,1.87,.2,1.85,cream)
  dome(m,4.1,.88,.96,lead,12,4)
  finial(m,5.02,.32)
  m.pop()
}

function court(m:M) {
  const corners:Point[]=[[338,-204],[486.6,-222.7],[490.3,-60.2],[361.2,-39.85],[346.6,-108.5],[337,-186]]
  const old=m.material
  for(let i=0;i<corners.length;i++){
    const [x,z]=corners[i], [u,v]=corners[(i+1)%corners.length]
    m.material=14
    m.quad([x,-.9,z],[x,platform,z],[u,platform,v],[u,-.9,v],sand)
    m.tri([410,platform,-112],[u,platform,v],[x,platform,z],0xcabda6)
    m.material=old
  }
  for(const [x,z,yaw,n,w,d] of [
    [423,-49.53,.158,4,15.5,14.75],[464,-56.03,.158,3,10.77,10.83],
    [489.08,-123,1.548,3,11.61,13.28],
    [438.87,-216.47,pi+.127,3,10.11,8.21],[396.2,-211.15,pi+.127,3,11.37,7.52],
    [337.8,-196,-pi/2+.067,4,15.87,13.68],
    [349,-97.76,-pi/2+.208,4,14.72,15.2],[359.1,-49.04,-pi/2+.21,3,10.36,10.14]
  ])stairs(m,x,z,yaw,n,w,d)
  summerPulpit(m)
  pavilion(m,365.43,-138.6,3.36,5.41,8)
  pavilion(m,362.59,-196.32,1.63,3.09,8)
  pavilion(m,341.57,-187.58,1.61,3.36,6)
  for(const [x,z,w,d,a,h] of [
    [371,-43.8,22.82,5.44,.17,3.79],[354.7,-156.1,8.45,9.4,.14,4.43],
    [344.3,-118.86,6,11,.18,4.45],[370.3,-210.97,19,5.4,.13,4.58],
    [408.16,-215.42,9,4.62,.13,3.98],[428.63,-217.43,8,5.57,.13,4.77],
    [485,-63,5,6.56,.12,3.12],[486.94,-173,5.96,6,0,3.9]
  ]){
    m.push(x,0,z,a)
    block(m,0,-.83,0,w,h+platform+.83,d,stone)
    m.box(0,h+platform+.03,0,w+.23,.21,d+.23,cream)
    for(const sign of [0,pi]){
      m.push(0,platform,0,sign)
      for(let u=2.1;u<w-1.26;u+=3.67)recess(m,u-w/2,.12,d*.5+.03,1.44,2.69,shade)
      m.pop()
    }
    m.pop()
  }
}
