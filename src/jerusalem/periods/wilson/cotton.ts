import type {Point} from '../../types.ts'
import type {V3} from '../../../mesh.ts'
import {
  type M, pi, block, bay, ring, recess, light, panel,
  ash, cream, shade, stone, sand, timber, umber,
} from './masonry.ts'

// Wilson, Haram Grounds sheet I. Origin at the court face of Bab al-Qattanin.
// u increases east along the market, v increases south along the arcade.
// Preserve the measured differences in feet on the 738 m court datum.
const x=307.11,z=-110.54,yaw=Math.atan(.1555),c=Math.cos(yaw),s=Math.sin(yaw)
export const cottonPoint=(u:number,v=0):Point=>[x+u*c+v*s,z-u*s+v*c]
export const courtStop=cottonPoint(8.5),marketStop=cottonPoint(-99.2)
const rise=(2420.4-2406.9)*.3048/20
const court=738,street=court-(2420.4-2399.4)*.3048
const foot=court-20*rise,sill=foot+10*rise
const rust=0x9c5d49,basalt=0x514c44,wear=0xa38c73

// The modern height grid includes about ten metres of rooftop relief
// over the valley road. Fit its approaches to the 1865 spot heights too,
// so neither the west door nor the lanes meeting it sit in a deep hole.
// Rectangular supports leave gaps for the terrain interpolator.
function support(u:number,a:number,v:number,b:number,feet:number){
  return {altitude:court+(feet-2420.4)*.3048,outline:[
    cottonPoint(u,v),cottonPoint(a,v),cottonPoint(a,b),cottonPoint(u,b)]}
}
function slope(u:number,a:number,v:number,b:number,first:number,last:number,count:number,along=false) {
  const length=along?b-v:a-u
  const gap=Math.min(1.5,length/count*.58)
  const section=(length+gap)/count
  return Array.from({length:count},(_,i)=>{
    const lo=i*section,hi=lo+section-gap,level=first+(last-first)*i/(count-1)
    return along?support(u,a,v+lo,v+hi,level):support(u+lo,u+hi,v,b,level)
  })
}
export const cottonPads=[
  support(-114,-84,-13,14,2399.4),
  // Al-Wad. Sheet I marks 2402.3 by the Iron Gate road and 2406.8
  // at the old fountain. The city sheet shows the bend to the south.
  ...slope(-114,-90,-82,-14,2402.8,2399.7,6,true),
  ...slope(-114,-90,-142,-83,2407,2403,4,true),
  ...slope(-141,-100,-196,-143,2440,2408,21,true),
  ...slope(-114,-78,15,60,2399.7,2403,5,true),
  ...slope(-114,-75,61,95,2404,2432,14,true),
  // Estimated transitions to the rising lanes. Edge elevations return
  // to the shared height grid and are not additional Wilson readings.
  ...slope(-195,-149,-142,60,2472,2423,19),
  ...slope(-148,-115,-142,-83,2422,2406,10),
  ...slope(-148,-115,-82,60,2422,2401,13),
  ...slope(-193,-115,61,96,2473,2430,17),
  ...slope(-89,-17,-136,-81,2408,2419,5),
  ...slope(-89,-15,-80,-36,2404,2420,7),
  ...slope(-83,-13,-35,-9,2403,2410,5),
  ...slope(-77,-13,9,38,2404,2411,5),
  ...slope(-77,-20,39,60,2405,2420,5),
  ...slope(-74,-32,65,89,2424,2427,4),
  {altitude:street+1.22,outline:[cottonPoint(-73,-8.1),cottonPoint(-17,-8.1),
    cottonPoint(-17,8.1),cottonPoint(-73,8.1)]},
  {altitude:foot-.33,outline:[cottonPoint(-15,-7.8),cottonPoint(5.35,-7.8),
    cottonPoint(5.35,7.8),cottonPoint(-15,7.8)]},
]

/** A stone slab described by its exposed upper face in market axes. */
function paving(m:M,a:number,b:number,y:number,v:number,w:number,color:number) {
  m.quad([a,y,w],[b,y,w],[b,y,v],[a,y,v],color)
}

function courtStairs(m:M) {
  // Sheet I shows ten nested U-shaped risers and a recessed lower landing.
  // The surveyed width expands from about 7.7 m to 14.6 m.
  paving(m,-8.05,1.2,0,-3.84,3.84,stone)
  for(let i=0;i<10;i++){
    const u=1.2+i*.435,w=3.84+.383*i,y=i*rise,h=y+rise+(i===9?.018:0)
    const d=i===9?9.65:u+.435,v=i===9?11.45:w+.383
    const tile=i%2?stone:0xbfa788
    paving(m,u,d,h,-w,w,tile)
    m.quad([u,y,-w],[u,y,w],[u,h,w],[u,h,-w],wear)
    for(const sign of [-1,1]){
      const a=sign>0?-.09:u,b=sign>0?u:-.09
      paving(m,-.09,d,h,Math.min(w*sign,v*sign),Math.max(w*sign,v*sign),tile)
      m.quad([b,y,w*sign],[a,y,w*sign],[a,h,w*sign],[b,h,w*sign],wear)
      const edge=sign>0?w:-w-.045
      paving(m,-.04,u+.045,h+.005,edge,edge+.045,cream)
    }
    // A narrow worn lip picks out each tread from above as well as below.
    paving(m,u-.012,u+.045,h+.005,-w,w,cream)
    m.quad([u-.012,h-.048,-w],[u-.012,h-.048,w],[u-.012,h,w],[u-.012,h,-w],cream)
  }
}

// A single concave muqarnas cell. The pointed lip stands clear of the
// backing, with two folded facets rising to an inset crown on each side.
function cell(m:M,w:number,h:number,d:number,light:number) {
  const p:V3[]=[[-.5*w,0,0],[-.4*w,.59*h,.07*d],[0,h,.3*d],
    [.4*w,.59*h,.07*d],[.5*w,0,0]]
  const inner:V3=[0,.23*h,-d],base:V3=[0,.02*h,-.42*d]
  for(let i=0;i<4;i++){
    m.tri(p[i+1],p[i],inner,i%2?light:ash)
    const edge=(j:number):V3=>[p[j][0],p[j][1]+.083,p[j][2]+.023]
    m.quad(p[i],p[i+1],edge(i+1),edge(i),cream)
  }
  m.tri(p[0],base,inner,umber)
  m.tri(base,p[4],inner,umber)
}

/** Staggered sets of small hoods support the half dome. The number
 * and profiles are inferred from the shadows in McDonald, pair 6a. */
function canopy(m:M) {
  const n=16,r=2.96,spring=11.67,depth=.46
  // Concave stone shell. Reverse the winding of an exterior dome so the
  // underside is visible to someone standing at the foot of the flight.
  function shell(i:number,j:number):V3{
    const a=i*pi/n,b=Math.PI*j/12,t=r*Math.cos(b)
    return [t*Math.cos(a),spring+3.24*Math.sin(b),-depth-t*Math.sin(a)]
  }
  for(let i=0;i<n;i++)for(let j=0;j<6;j++){
    const color=(i+j)%3?0xb8a68c:0xc2b196
    const p=shell(i,j),q=shell(i+1,j),a=shell(i+1,j+1),b=shell(i,j+1)
    if(j===5)m.tri(q,p,a,color)
    else m.quad(q,p,b,a,color)
  }
  // Quarter facets close the darker recess behind the pendentives.
  for(let j=0;j<4;j++){
    const radius=3.65-.22*j,count=13-j
    for(let i=0;i<count;i++){
      const a=pi*(i+.5)/count
      m.push(radius*Math.cos(a),9.24+.525*j,-depth-radius*Math.sin(a),a-pi/2)
      cell(m,1.01*pi*radius/count,.78,.41,(i+j)%2?sand:stone)
      m.pop()
    }
  }
  for(const sign of [-1,1]){
    for(let j=0;j<3;j++){
      m.push(sign*(3.56-.267*j),9.48+j*.72,-.289,-sign*.43)
      cell(m,.69,.95,.55,stone)
      m.pop()
    }
  }
}

/** Ablaq relieving arch over the lintel. A pointed centre rises above
 * shallow side lobes. The lower bands turn into the reveal. */
function lintel(m:M) {
  block(m,0,5.22,-5.59,4.28,.64,.92,ash)
  for(let i=-4;i<=4;i++){
    const a=i*.422
    m.quad([a-.201,5.89,-5.112],[a+.201,5.89,-5.112],
      [a+.222,6.22,-5.112],[a-.222,6.22,-5.112],i%2?basalt:cream)
  }
  for(let j=0;j<4;j++){
    const y=6.22+.31*j
    panel(m,0,y,-5.102,3.95,.31,j%2?cream:basalt)
  }
  for(const sign of [-1,1]){
    ring(m,sign*1.16,7.46,-5.085,1.57,.91,.34,cream,basalt,.14,7)
    panel(m,sign*1.16,7.46,-5.097,1.88,.12,basalt)
  }
  recess(m,0,7.45,-5.074,1.76,1.65,ash,.29,1.25,10)
  ring(m,0,7.85,-5.054,1.76,1.25,.36,cream,basalt,.29,10)
  panel(m,0,7.53,-5.04,.86,.54,shade)
  for(let i=-1;i<=1;i++)panel(m,i*.227,7.53,-5.025,.063,.54,umber)
}

// Portal local +z looks out towards the Dome of the Rock.
function courtFace(m:M) {
  for(const sign of [-1,1]){
    // Back cheeks pierced by the gate. The leaves fold against the jambs.
    block(m,sign*4.81,-3.27,-6.61,6.25,19.04,2.86,stone)
    m.box(sign*1.66,2.56,-5.96,.102,5.09,1.54,timber)
    for(let i=0;i<5;i++)m.box(sign*1.597,.47+i*1.044,-5.96,.044,.084,1.56,basalt)
    block(m,sign*5.884,-3.27,-2.53,4.1,18.93,5.28,stone)
    block(m,sign*3.98,-.12,-.49,.72,9.68,.92,sand)
    block(m,sign*3.23,-.09,-2.48,1.24,.64,4.87,sand)
    m.box(sign*3.23,.59,-2.48,1.33,.17,4.89,cream)
    // Three receding shoulders lead to the crown.
    for(let i=0;i<3;i++)block(m,sign*(3.8-i*.142),9.65+.682*i,-2.61,
      .86+.28*i,5.87-i*.682,5.32,i%2?sand:stone)
    m.box(sign*5.86,5.49,.16,4.27,.12,.18,cream)
    m.box(sign*5.86,5.35,.16,4.27,.09,.12,ash)
    m.box(sign*3.77,5.44,-2.63,.22,.14,5.25,cream)
    m.box(sign*3.74,5.34,-2.63,.18,.07,5.25,ash)
    for(let i=0;i<4;i++)m.box(sign*(3.42+.14*i),9.23-.18*i,-.22,.21,.35,.34,sand)
    // Masonry on the gallery side of the recess and high paired openings.
    block(m,sign*8.78,-3.28,-1.17,2.56,16.83,8.41,sand)
    block(m,sign*8.33,11.38,1.37,3.23,4.52,3.47,stone)
    for(let j=0;j<5;j++)panel(m,sign*8.33,11.67+j*.82,3.124,3.23,.34,umber)
    for(const offset of [-.45,.45])light(m,sign*8.33+offset,12.71,3.153,.76,1.53,sand,shade,.31,true)
    m.box(sign*8.33,15.92,1.37,3.5,.2,3.73,cream)
  }
  block(m,0,5.22,-6.61,3.41,10.64,2.86,sand)
  m.push(0,0,-.16)
  bay(m,5.88,11.67,3.24,15.87,.66,stone,.15,16)
  m.pop()
  ring(m,0,11.67,.201,5.88,3.24,.32,rust,cream,.15,16)
  ring(m,0,11.67,.216,6.52,3.56,.21,cream,cream,.15,16)
  ring(m,0,11.67,.227,6.94,3.77,.18,umber,umber,.15,16)
  block(m,0,14.99,-3.26,7.45,.91,5.72,sand)
  block(m,0,9.49,-4.72,7.73,5.61,1.04,ash)
  m.box(0,15.88,-3.86,15.81,.36,8.31,sand)
  for(let i=0;i<10;i++){
    const h=.29+.11*((3*i)%4)
    block(m,-7.05+i*1.566,15.91,-.19,1.548,h,.55,wear)
  }
  lintel(m)
  canopy(m)
}

export function cottonPortal(m:M) {
  m.push(x,sill-court,z,yaw)
  courtStairs(m)
  m.push(0,0,0,pi/2)
  courtFace(m)
  m.pop()
  m.pop()
}

// Distances measured west of the court face. The four small steps at
// al-Wad are reported later, not individually drawn by Wilson.
const westEnd=-99.2,inner=-15.29
const grades=[
  [westEnd+1.44,.72],
  [-50.7,(2406.3-2399.4)*.3048],
  [-35.2,(2406.2-2399.4)*.3048],
  [inner,foot-street],
]
function height(u:number){
  for(let i=1;i<grades.length;i++){
    const [a,y]=grades[i-1],[b,h]=grades[i]
    if(u<=b)return y+(h-y)*Math.max(0,(u-a)/(b-a))
  }
  return foot-street
}

function marketPaving(m:M) {
  // Keep both portals physically open. An ascending stone mesh supplies
  // all visible treads and paving over the lower terrain supports.
  for(let i=0;i<4;i++){
    block(m,westEnd+i*.36+.18,-.34,0,.36,.34+.18*(i+1),4.93,i%2?stone:sand)
  }
  for(let i=1;i<grades.length;i++){
    const [a,y]=grades[i-1],[b,h]=grades[i]
    const n=Math.ceil((b-a)/1.54)
    for(let j=0;j<n;j++){
      const u=a+(b-a)*j/n,v=a+(b-a)*(j+1)/n
      const low=y+(h-y)*j/n,high=y+(h-y)*(j+1)/n
      m.quad([u,low,2.83],[v,high,2.83],[v,high,-2.83],[u,low,-2.83],j%3?sand:0xb39e83)
    }
  }
  // The lower courses span the whole lane. The northern and southern
  // edges then draw in, leaving a narrower approach through the jambs.
  for(let i=0;i<10;i++){
    const u=inner+.53*i,h=foot-street+(i+1)*rise,w=i<3?5.4:4.56
    block(m,u+.265,1.32,0,.53,h-1.32,w,i%3?sand:stone)
    if(i===9)paving(m,u+.53,-8.04,h,-2.28,2.28,stone)
  }
  for(const sign of [-1,1]){
    block(m,-10.87,.55,sign*2.49,.54*10.46,4.19,.45,sand)
  }
}

// The backing wall closes the rear and adjoining courses cover the
// bottom. Only the three exposed sides and cap need their own faces.
function facing(m:M,x:number,y:number,w:number,h:number,d:number,z:number,color:number) {
  const l=x-w/2,r=x+w/2,t=y+h,f=z+d
  panel(m,x,y,f,w,h,color)
  m.quad([l,y,z],[l,y,f],[l,t,f],[l,t,z],color)
  m.quad([r,y,f],[r,y,z],[r,t,z],[r,t,f],color)
  paving(m,l,r,t,z,f,color)
}

/** A heavy rusticated front on al-Wad with a low second arch in its
 * reveal. Pierotti, 1864, p. 74, describes the coarse face and empty shops. */
function westFront(m:M) {
  m.push(westEnd,0,0,-pi/2)
  for(const sign of [-1,1]){
    block(m,sign*5.25,-.84,-1.17,5.38,11.48,2.44,stone)
    for(let i=0;i<11;i++){
      const w=1.5+(i%3)*.21
      facing(m,sign*(2.59+w*.5),-.045+i*.645,w,.612,.135,.05,i%2?stone:sand)
      panel(m,sign*(3.534+w),-.05+i*.645,.076,1.83,.618,i%3?ash:sand)
    }
    light(m,sign*5.14,7.68,.087,.97,1.59,sand,shade,.32,true)
  }
  m.push(0,0,-.42)
  bay(m,5.13,4.84,3.12,10.64,.98,sand,.39,12)
  m.pop()
  ring(m,0,4.84,.115,5.13,3.12,.57,stone,cream,.39,14)
  // Recessed band around a shallower segmental head.
  m.push(0,0,-1.75)
  bay(m,5.13,4.36,.91,10.37,1.74,stone,.06,10)
  m.pop()
  ring(m,0,4.36,-.852,5.13,.91,.62,ash,sand,.06,12)
  ring(m,0,6.49,-.83,1.84,.95,.33,ash,stone,.22,8)
  recess(m,0,6.21,-.84,1.79,1.22,shade,.22,.95,8)
  m.box(0,10.61,-1.1,16.17,.29,2.85,cream)
  m.pop()
}

/** A longitudinal barrel, transverse pointed ribs and open roof lights.
 * The east end is enclosed by two higher crossing vaults. */
function vault(m:M,a:number,b:number,y:number,h:number,cross:boolean) {
  const u=(a+b)*.5,t=y+h,l=cross?1.09:.44
  // Split at the ridge for an unobstructed shaft of daylight.
  const arc=(x:number,i:number):V3=>{
    const phi=i*pi/10
    return [x,y+h*Math.sin(phi),-2.71*Math.cos(phi)]
  }
  for(let i=0;i<10;i++) {
    const face=(p:number,q:number)=>m.quad(arc(p,i),arc(q,i),arc(q,i+1),arc(p,i+1),i%3?0xb29e85:ash)
    if(i===4||i===5){
      face(a,u-l)
      face(u+l,b)
    }else face(a,b)
  }
  for(const sign of [-1,1]){
    paving(m,sign>0?u+l:a,sign>0?b:u-l,t+.44,-.84,.84,wear)
    paving(m,a,b,t+.44,sign>0?.84:-2.71,sign>0?2.71:-.84,sand)
    // Each light well has four inward-facing surfaces.
    const p=sign>0?u+l:u-l,q=sign>0?u-l:u+l
    m.quad([p,t-.18,.84*sign],[q,t-.18,.84*sign],[q,t+.44,.84*sign],[p,t+.44,.84*sign],stone)
    m.quad([p,t-.18,-.84*sign],[p,t-.18,.84*sign],[p,t+.44,.84*sign],[p,t+.44,-.84*sign],sand)
    // Interior corner facets below each end of the vault.
    const v=sign*2.7,r=sign*.83
    const left:V3=[a,y,v],right:V3=[b,y,v],top:V3=[u,t-.17,r]
    if(cross){
      if(sign>0)m.tri(left,top,right,sand)
      else m.tri(right,top,left,ash)
    }
  }
  m.push(a,y-1.12,0,pi/2)
  bay(m,5.32,1,2.37,h+1.42,.34,stone,.38,8)
  m.pop()
}

function market(m:M) {
  const start=westEnd+2.45,end=-8.04,span=(end-start)/30
  for(const sign of [-1,1]){
    m.push((start+end)*.5,0,sign*2.65,sign<0?0:pi)
    block(m,0,-1,-3.13,end-start,11.21,4.34,sand)
    block(m,0,4.69,-.49,end-start,5.52,1.03,stone)
    for(let i=0;i<30;i++){
      const u=(i-14.5)*span
      const pos=(start+end)*.5-u*sign
      const y=height(pos)
      if(pos>inner)continue
      // Uneven, recessed bays with a few remaining shutters. Interrupt the
      // run for the passage north and the approaches to the baths.
      const side=sign<0?Math.abs(pos+50)<1.5:Math.abs(pos+34)<1.5||Math.abs(pos+46)<1.5
      const color=side?0x38312d:i%4===0?timber:shade
      facing(m,u-span*.5,-.37,.49,5.1,1.03,-.975,sand)
      facing(m,u,y-.26,span-.21,.44,1.11,-1.025,ash)
      recess(m,u,y+.18,-.938,span-.6,4.56-y,color,.22,.58,5)
      if(side||i%4===0){
        block(m,u,y+2.34,-.39,span-.16,.28,1.04,cream)
        if(!side)for(const offset of [0,.81])panel(m,u,y+.69+offset,-.912,span-.73,.085,umber)
      }
    }
    for(let j=0;j<5;j++){
      const u=(j-2)*span*6,h=j%2===0?1.3:.53
      block(m,u,10.18,-2.76,6*span,h,4.89,j%2?stone:sand)
      for(let k=0;k<4;k++)panel(m,u+(k-1.5)*4.27,10.31,-.301,.64,.34,shade)
    }
    m.pop()
  }
  for(let j=0;j<15;j++){
    const a=start+2*j*span,b=a+2*span
    vault(m,a,b,5.1+.81*j/14,2.95,j>12)
  }
  // The stair vestibule has higher reveals.
  for(const sign of [-1,1]){
    block(m,-11.81,-.61,sign*3.22,7.6,6.82,1.21,stone)
  }
  // Close the roof end against the court portal wall, including the
  // gap between the lower ridge of the last bay and the stone lintel.
  block(m,-8.18,8.82,0,.35,1.35,5.56,stone)
}

export function cottonMarket(m:M) {
  m.push(x-marketStop[0],0,z-marketStop[1],yaw)
  marketPaving(m)
  westFront(m)
  market(m)
  m.pop()
}
