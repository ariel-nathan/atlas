import {ORIGIN,type Ground,type Point} from '../../types.ts'
import type {V3} from '../../../mesh.ts'
import {
  type M, bay, block, panel, recess, ring, ash, cream, sand, shade, stone, timber, umber, pi
} from './masonry.ts'

// Wilson, city sheet, 1865. u follows the wall east, v points into the
// city. The 1935 sheet 10.B clarifies the vaulted passage under the hatch.
export const amudStop:Point=[-63.1,-517.2]
const yaw=.709,c=Math.cos(yaw),s=Math.sin(yaw)
export const gatePoint=(u:number,v:number):Point=>
  [amudStop[0]+c*u+s*v,amudStop[1]-s*u+c*v]
export const fork:Point=[-20.55,-457.05]
export const approach:Point=[-76.6,-538.4]
export const through:Point[]=[
  approach,gatePoint(.2,-9),gatePoint(0,-4),amudStop,gatePoint(0,3.65),
  gatePoint(0,6),gatePoint(4.2,6),gatePoint(8.55,6),gatePoint(8.55,9),
  gatePoint(8.55,16.95),gatePoint(8.55,19.4),[-39.7,-505],[-33.6,-502],
  [-30.3,-494.8],[-27.2,-485.6],[-22.65,-476.8],[-23.32,-469.4],[-20.9,-462],fork,
]
export const square:Point[]=[
  [-47.4,-509.2],[-42,-514],[-38.1,-518.3],[-31.7,-513.3],[-29.8,-506.7],
  [-39.2,-498.2],[-44.8,-505.3],
]
const ft=(value:number)=>.3048*value
const right=20.925,half=9.975
const top=16.8
const wear=0xb9a890

// The two towers project at slightly different depths. Recessed sides
// splay out by roughly 20 degrees. The gallery wall meets the rear corner.
function tower(m:M,sign:number) {
  const v=sign<0?-5.69:-5.89
  const angle=sign<0?.395:.349
  const inner=half-v*Math.tan(angle)
  const w=right-inner,z=sign<0?2.46:1.91
  block(m,sign*(inner+w/2),-4.4,(z+v)/2,w,top+4.4,z-v,stone)
  block(m,sign*(half+inner)/2,-4.4,z/2,inner-half,top+4.4,z,stone)
  // Close the wedge with a genuine angled reveal, including its cap.
  const a=sign*half,b=sign*inner,old=m.material
  m.material=14
  const l:V3=[a,top,0],r:V3=[b,top,v],p:V3=[b,top,0]
  if(sign>0){
    m.quad([a,-4.4,0],l,r,[b,-4.4,v],stone)
    m.tri(l,p,r,stone)
  }else{
    m.quad([b,-4.4,v],r,l,[a,-4.4,0],stone)
    m.tri(r,p,l,stone)
  }
  m.material=old
  m.push(sign*(inner+w/2),0,v,pi)
  crest(m,w,top,3,false)
  projection(m,sign*w*.32,9.12,2.17,3.06,true)
  reveal(m,.08,7.17,1.85)
  for(const side of [-1,1])disc(m,side*1.95,7.17,.324)
  disc(m,0,11.57,.363)
  m.pop()
  m.push(sign*right,0,(z+v)*.5,sign*pi/2)
  crest(m,z-v-.8,top,3,false)
  m.pop()
  m.push((a+b)/2,0,v/2,-sign*(pi/2+angle))
  const side=Math.hypot(v,inner-half)
  crest(m,side-.65,top,2,false)
  for(const y of [7.17,11.57]){
    reveal(m,0,y,1.54)
    for(const u of [-1.68,1.68])disc(m,u,y,.295)
  }
  m.pop()
}

// Closed solid backing, incised surrounds and projecting medallions.
// Ornament is inferred from Pierotti VII. No text has been supplied.
function reveal(m:M,x:number,y:number,h:number) {
  panel(m,x,y-h*.54,.028,.18,h,ash)
  panel(m,x,y-h*.5,.045,.088,h*.94,shade)
  panel(m,x-.01,y-.105,.058,.25,.21,shade)
}

function disc(m:M,x:number,y:number,r:number) {
  const p=(i:number,d:number,z:number):V3=>[x+d*Math.cos(i*pi/5),y+d*Math.sin(i*pi/5),z]
  for(let i=0;i<10;i++){
    m.quad(p(i,r,.012),p(i+1,r,.012),p(i+1,r*.8,.113),p(i,r*.8,.113),i>4?umber:cream)
    m.tri(p(i,r*.8,.113),p(i+1,r*.8,.113),[x,y,.078],i%2?sand:ash)
  }
}

function projection(m:M,x:number,y:number,w:number,h:number,pyramid:boolean){
  const roof=y+h
  block(m,x,y,.49,w,h,.98,stone)
  panel(m,x,y+.39,1.005,.114,h*.55,shade)
  for(const sign of [-1,0,1]){
    block(m,x+sign*w*.36,y-.87,.32,.165*w,.9,.63,ash)
    block(m,x+sign*w*.36,y-.45,.44,.187*w,.47,.89,sand)
  }
  if(pyramid){
    const a:V3=[x-w/2,roof,.99],b:V3=[x+w/2,roof,.99]
    const d:V3=[x-w/2,roof,-.05],e:V3=[x+w/2,roof,-.05],peak:V3=[x,roof+w*.56,.43]
    m.tri(a,b,peak,cream);m.tri(b,e,peak,stone);m.tri(e,d,peak,sand);m.tri(d,a,peak,wear)
  }else m.box(x,roof,.49,w+.23,.22,1.13,cream)
}

function crest(m:M,w:number,y:number,count:number,paired:boolean) {
  const width=w/count*.68
  for(let i=0;i<count;i++){
    const x=w*((i+.5)/count-.5)
    block(m,x,y,-.37,width,.96,.74,stone)
    if(i%2===1){
      block(m,x,y+.95,-.37,width*.59,.38,.74,sand)
      continue
    }
    for(const side of paired?[-1,1]:[i===0?-1:1]){
      const a=x+side*width*.265
      block(m,a,y+.96,-.37,.46,.23,.52,cream)
      m.cylinder(a,y+1.44,-.37,.065,.262,.61,5,sand)
    }
  }
}

// McDonald 32a, Pierotti VII. The lintelled door sits behind the larger
// pointed outer order. A small relieving arch and blank slab are above it.
function front(m:M){
  const h=15.46
  m.push(0,0,0,pi)
  for(const sign of [-1,1]){
    block(m,sign*(half+3.07)*.5,-4.4,-1.91,half-3.07,h+4.4,3.82,stone)
    block(m,sign*2.573,-3,-2.42,1.008,8.74,2.8,sand)
    // The leaves stand open against the jambs.
    m.box(sign*2.025,2.73,-2.7,.106,5.57,2.08,timber)
    for(const y of [.41,2.37,4.86])m.box(sign*1.948,y,-2.7,.056,.11,2.01,shade)
    for(const y of [7.22,11.56]){
      for(const u of [4.72,8.32])disc(m,u*sign,y,.339)
      reveal(m,sign*6.5,y,1.82)
    }
    projection(m,sign*5.07,13.63,1.31,1.83,true)
    block(m,sign*.714,9.78,.112,.16,2.49,.23,cream)
  }
  m.push(0,0,-.54)
  bay(m,6.14,5.69,3.86,h,1.08,stone,.41,18)
  m.pop()
  ring(m,0,5.69,.065,6.14,3.86,.18,sand,cream,.41,28)
  ring(m,0,5.69,.094,6.5,4.04,.18,cream,ash,.41,30)
  ring(m,0,5.69,.117,6.86,4.22,.12,sand,sand,.41,26)
  // Wilson p. 55, McDonald 26a and 32a. The semicircular crown of
  // the earlier gateway just shows above the fill, east of the door.
  ring(m,-6.69,-.47,.045,4.38,2.19,.54,sand,ash,0,12)
  ring(m,-6.69,-.47,.046,5.46,2.73,.078,umber,umber,0,12)
  for(let i=0;i<6;i++)panel(m,-8.23+i*.607,.23,.037,.585,.46,i%3?sand:wear)
  block(m,0,5.67,-2.42,6.15,h-5.67,2.8,sand)
  m.box(0,5.88,-.993,4.5,.57,.19,cream)
  panel(m,0,6.27,-.993,1.8,.6,stone)
  ring(m,0,6.18,-.947,3.93,.62,.2,cream,ash,.4,10)
  panel(m,0,9.94,.039,1.26,2.22,ash)
  panel(m,0,10.09,.063,.784,1.9,shade)
  m.box(0,9.89,.151,1.73,.14,.34,cream)
  projection(m,0,13.53,1.71,2.35,false)
  crest(m,2*half,h,9,true)
  m.pop()
}

/** The hatched route turns east across the chamber, then inward again.
 * Its short recess and rear return follow the dashed vaults on 10.B. */
function chamber(m:M) {
  const x=8.55,h=6.92
  block(m,-4.67,-4.82,6.03,1.91,h+4.82,4.55,stone)
  block(m,11.30,-5.32,10.06,2.06,h+5.32,12.76,stone)
  // Shallow recess opposite the first gate. It blocks a straight crossing.
  block(m,.57,-4.97,10.89,12.37,h+4.97,2.99,stone)
  for(const [u,w] of [[-3.76,3.72],[4.83,3.89]])block(m,u,-4.97,8.8,w,h+4.97,1.23,stone)
  block(m,5.65,-5.32,14.32,2.28,h+5.32,4.15,stone)
  // Close the outer flanks behind the splayed faces.
  block(m,-7.83,-4.21,3.18,4.51,12.7,1.52,sand)
  block(m,11.07,-4.49,2.96,2.23,h+4.49,2.21,sand)
  m.push(3.31,0,6.01,pi/2)
  bay(m,4.43,4.51,2.02,h,14,stone,.35,10)
  m.pop()
  m.push(.48,0,8.8)
  bay(m,4.83,3.95,2.28,h,1.25,stone,.3,10)
  m.pop()
  // Two stone benches in the recesses, kept clear of both bends.
  block(m,-3.18,-2.11,6.11,1.22,1.94,3.82,ash)
  m.box(-3.18,-.12,6.11,1.25,.13,3.91,cream)
  block(m,.49,-2.04,8.96,4.39,1.7,.93,ash)
  m.box(.49,-.28,8.96,4.47,.17,.97,cream)
  // The portal on the square has a second pointed arch in front of
  // the smaller vault. The roundel is visible in Salzmann's 1854 print.
  m.push(x,0,12.27)
  bay(m,3.54,.92,2.26,h,8.35,stone,.35,12)
  ring(m,0,.92,4.21,3.54,2.26,.25,cream,sand,.35,14)
  ring(m,0,.92,4.23,4.04,2.51,.13,sand,ash,.35,14)
  m.pop()
  for(const sign of [-1,1])block(m,x+sign*3.07,-5.22,16.71,1.48,h+5.22,.63,stone)
  m.push(x,0,16.72)
  bay(m,4.66,1.52,2.94,h,.63,stone,.4,14)
  ring(m,0,1.52,.35,4.66,2.94,.24,stone,sand,.4,14)
  m.pop()
  m.push(x,0,17.094)
  disc(m,0,5.54,.34)
  m.pop()
  // Low flat roof, with the higher arcaded walk well behind it.
  m.box(8.42,h+.02,14.66,8.03,.23,4.84,sand)
  m.box(3.34,h+.02,8.05,18.1,.23,8.59,sand)
  m.box(8.43,h+.14,16.91,8.13,.27,.59,cream)
  m.box(.14,h+.11,12.19,11.76,.24,.46,cream)
  block(m,-1.66,4.65,3.62,7.61,h-4.65,.48,stone)
  block(m,8.55,3.84,8.32,3.48,h-3.84,.31,sand)
  gallery(m)
}

// Salt print, Met 2005.100.373.147. Deep arches with the narrow
// openings of the outer wall visible in shadow. The lower tower
// recesses are shallow relief where the vault interiors are uncertain.
function gallery(m:M){
  const top=15.39
  for(const side of [-1,1]){
    block(m,side*3.41,6.92,5.46,1.48,top-6.92,3.42,stone)
    block(m,side*7.8,6.92,5.46,4.38,top-6.92,3.42,stone)
    m.push(side*4.88,0,5.46)
    bay(m,1.46,11.7,1.16,top,3.42,sand,.25,8)
    panel(m,0,9.46,-1.58,.27,2.23,shade)
    m.pop()
    // Recesses beneath the two flanking tower walks.
    const face=side<0?2.46:1.91
    m.push(side*16.68,0,face)
    for(const y of [1.85,7.02]){
      recess(m,0,y,.04,4.16,4.14,umber,.25,2.25)
      ring(m,0,y+1.89,.052,4.16,2.25,.35,sand,stone,.25,10)
      panel(m,0,y+.38,.072,.27,1.84,shade)
      m.box(0,y-.13,.08,8.3,.24,.46,cream)
    }
    recess(m,0,12.38,.04,1.05,1.57,shade)
    crest(m,7.98,16.8,3,false)
    m.pop()
  }
  m.push(0,0,5.46)
  bay(m,5.34,9.64,3.29,top,3.42,stone,.38,12)
  panel(m,0,9.98,-1.59,.84,2.18,shade)
  ring(m,0,9.64,1.74,5.34,3.29,.27,sand,stone,.38,12)
  m.pop()
  m.push(0,0,7.16)
  crest(m,19.91,top,9,false)
  m.pop()
}

// The 1865 hatching separates the two lanes below the square. Short
// masses follow that narrowing strip and the fall of the street. Their
// divisions, doorways and low roof heights are estimated from Salzmann.
function roofs(m:M){
  for(const [x,v,w,d,y,h] of [
    [2.92,21.52,5.78,6.11,-5.61,-.98],
    [3.52,28.26,7.88,7.28,-6.56,-.62],
    [3.23,36.11,8.12,8.35,-7.5,-.98],
    [1.81,44.13,5.35,7.61,-8.73,-2.31],
    [.88,51.03,3.18,5.99,-9.55,-3.67],
  ]){
    block(m,x,y,v,w,h-y,d,stone)
    m.box(x,h+.024,v,w+.14,.16,d+.15,sand)
    m.box(x,h+.22,v-d*.5+.11,w,.29,.25,cream)
    m.box(x,h+.22,v+d*.5-.11,w,.29,.25,cream)
    for(const side of [-1,1]){
      const u=x+side*w/2
      m.box(u-side*.12,h+.22,v,.23,.29,d-.47,stone)
      m.push(u,0,v,side*pi/2)
      const base=height(u,v)-ft(2473.3)
      if(side===1){
        recess(m,0,base-.37,.034,1.22,2.74,shade,.27)
        panel(m,0,base-.41,.045,1.04,2.24,timber)
        ring(m,0,base+1.63,.075,1.22,.74,.19,cream,ash,.27,8)
      }
      for(const a of [-1,1])panel(m,a*d*.312,h-1.51,.026,.35,.77,shade)
      m.pop()
    }
  }
}

export function damascus(m:M) {
  m.push(0,0,0,yaw)
  tower(m,-1)
  tower(m,1)
  front(m)
  chamber(m)
  roofs(m)
  m.pop()
}

// Profiles across the descent on the city sheet. Each row specifies v
// in metres and pairs of u (metres), height (feet). The outer columns
// describe interpolated shoulders beneath the adjoining roof blocks.
// Street readings and their registration are listed in the brief.
const profiles:[number,Point[]][]=[
  // Nablus road, the western path and the banks outside the towers.
  [-151,[[-83,2515],[-10,2508],[42,2504],[96,2513]]],
  [-101,[[-87,2506],[-16,2498],[38,2491],[66,2501],[103,2512]]],
  [-59,[[-82,2498],[-32,2490],[-8,2481],[24,2481],[59,2498],[96,2510]]],
  [-47,[[-82,2497],[-33,2489],[-9,2479],[12,2479],[49,2498],[91,2510]]],
  [-19,[[-80,2494],[-32,2488],[-8,2475],[8,2475],[21,2486.8],[89,2508]]],
  [-4,[[-80,2493],[-26,2482],[-7,2473.3],[7,2473.3],[20,2485.2],[89,2506]]],
  // 2473.3 at the jamb, 2462 on the inside. Infer a descending passage
  // between them. Keep the turn and jambs level across the walking width.
  [0,[[-72,2492],[-24,2480],[-6,2473.3],[7,2473.3],[22,2483],[88,2505]]],
  [3.75,[[-72,2491],[-24,2477],[-5,2473.3],[1,2473.3],[8,2470.6],[24,2474],[45,2484],[88,2504]]],
  [6,[[-72,2490],[-24,2475],[-5,2472],[1,2472],[8,2469],[13,2469],[26,2472],[45,2481],[88,2504]]],
  [10,[[-72,2490],[-24,2472],[-3,2470.5],[1,2470.5],[8,2466.3],[13,2466.3],[26,2470.5],[44,2478],[84,2502]]],
  [17,[[-78,2490],[-43,2473],[-30,2466],[-4,2462],[17,2462.75],[40,2476],[86,2501]]],
  // Inside square and parallel lane, then the junction below the gate.
  [34,[[-79,2489],[-36,2468],[-4,2457],[18,2457],[47,2479],[85,2498]]],
  [58,[[-81,2488],[-42,2461],[-14,2449],[17,2449],[55,2477],[88,2496]]],
  [76,[[-82,2487],[-44,2457],[-17,2446],[-11,2442.1],[10,2442.1],[20,2443],[64,2478],[91,2495]]],
  // The western road bottoms at 2440 and then climbs south. The central
  // trough tracks al-Wad through the 2427 and 2424 marks to the hospice.
  [99,[[-96,2489],[-76,2480],[-48,2453],[-36,2440],[-28,2440],[-10,2438],[13,2438],[42,2459],[88,2491]]],
  [122,[[-106,2490],[-73,2466],[-50,2448],[-11,2435],[13,2435],[50,2462],[89,2489]]],
  [145,[[-178,2508],[-111,2490],[-70,2451.9],[-38,2446],[-11,2431],[13,2431],[39,2451],[83,2481],[112,2494]]],
  [158,[[-178,2505],[-116,2488],[-76,2458],[-36,2447],[-10,2429],[13,2429],[33,2446],[83,2478],[112,2494]]],
  [176,[[-177,2506],[-120,2486],[-87,2464],[-27,2444],[-10,2427],[13,2427],[35,2450],[80,2477],[112,2492]]],
  [196,[[-184,2505],[-149,2490],[-110,2467],[-60,2453],[-11,2424],[14,2424],[58,2466],[100,2481]]],
  [242,[[-202,2493],[-166,2481],[-141,2463.8],[-110,2456],[-89,2448],[-48,2441],[-10,2418],[14,2418],[73,2464],[105,2480]]],
  // Taper into the Haram sheet I datum (+0.26 m on the 738 m platform).
  [284,[[-211,2493],[-178,2476],[-141,2470],[-121,2468],[-84,2453],[-53,2428],[-10,2413.4],[13,2413.4],[68,2446],[104,2470]]],
  [304,[[-211,2495],[-170,2478],[-117,2474],[-76,2457],[-26,2427],[-9,2412.5],[13,2412.5],[63,2435],[106,2458]]],
  [348,[[-200,2491],[-125,2476],[-72,2466],[-29,2423],[-10,2409.9],[11,2409.9],[70,2425],[112,2424]]],
  [382,[[-108,2477],[-74,2452],[-27,2418],[-9,2407.7],[12,2407.7],[94,2421],[130,2423]]],
  [410,[[-98,2471],[-63,2437],[-27,2411],[-9,2406],[19,2406],[80,2418],[110,2421]]],
]

function across(row:Point[],u:number){
  if(u<=row[0][0])return row[0][1]
  for(let i=1;i<row.length;i++){
    const [a,h]=row[i-1],[b,k]=row[i]
    if(u<=b)return h+(k-h)*(u-a)/(b-a)
  }
  return row[row.length-1][1]
}

function height(u:number,v:number){
  for(let i=1;i<profiles.length;i++){
    const [b,right]=profiles[i]
    if(v>b)continue
    const [a,left]=profiles[i-1],h=across(left,u)
    return ft(h+(across(right,u)-h)*(v-a)/(b-a))
  }
  return ft(across(profiles[profiles.length-1][1],u))
}

// The normal landmark bench would otherwise flatten both vaulted turns.
export const amudFooting:Ground=(dx,dz)=>height(c*dx-s*dz,s*dx+c*dz)-ft(2473.3)

export function upperValley(base:Ground):Ground{
  return (x,z)=>{
    const y=base(x,z)
    if(x< -340||x>350||z< -760||z> -40)return y
    const dx=x-amudStop[0],dz=z-amudStop[1],u=c*dx-s*dz,v=s*dx+c*dz
    if(v< -151||v>410)return y
    const left=140+90*Math.max(0,Math.min(1,(v-85)/150,(380-v)/42))
    const right=132+32*Math.max(0,Math.min(1,(v-30)/110))
    if(u< -left||u>right)return y
    const weight=Math.min(1,(v+151)/46,(410-v)/42,(u+left)/46,(right-u)/42)
    return y+(height(u,v)-ORIGIN.height-y)*weight*weight*(3-2*weight)
  }
}
