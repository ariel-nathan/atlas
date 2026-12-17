import type {Builder} from './masonry.ts'
import {E,W,N,band,block,courses,cream,flint,jar,pave,post,roof,room,samples,slot,steps,stone,timber} from './masonry.ts'
import {bed,ledge,scrub} from './rock.ts'
import type {Point} from '../../types.ts'

// Area A, W.555. Preserve the NE-to-SW and due-west legs in the same frame
// as the two approaching traces. The bend sits to the west of the centre.
export const corner:Point=[-6,16.5]
export const westTip:Point=[-26,16.5]
export const northTip:Point=[24,corner[1]-Math.sqrt(45*45-30*30)]

function turn(m:Builder,p:Point,q:Point,seed:number){
  const [x,z]=p,[a,b]=q,w=Math.hypot(a-x,b-z),rand=samples(seed)
  const angle=Math.atan2(z-b,a-x)
  m.push((x+a)/2,0,(z+b)/2,angle)
  // Seven metres at the foot. Slightly taper the faces to a wide rubble core.
  block(m,0,-1.44,0,w,6.57,6.54,flint[1])
  block(m,0,-1.52,0,w,1.67,6.86,flint[2])
  for(const sign of [-1,1]){
    m.push(0,0,sign*3.26,sign>0?0:N)
    m.quad([-w/2,0,.195],[w/2,0,.195],[w/2,5.13,0],[-w/2,5.13,0],flint[1])
    courses(m,w,5.13,seed+sign,.54,1.05,.038)
    m.pop()
    block(m,0,5.13,sign*2.94,w,.42,.69,flint[3])
    let from=-w/2
    while(from<w/2-.005){
      const len=Math.min(w/2-from,.66+rand()*.73)
      block(m,from+len/2,5.19,sign*2.94,len*.97,.49+rand()*.115,.74,stone[Math.floor(rand()*7)])
      from+=len
    }
  }
  pave(m,0,5.13,0,w,5.08,seed+1,1.04)
  // Exposed, uncoursed rubble of different sizes between the two faces.
  m.material=14
  for(let i=0;i<w*4.13;i++){
    const r=.13+rand()*.17
    m.push((rand()-.5)*(w-.61),5.133,(rand()-.5)*4.46,i*.87)
    const c=flint[Math.floor(rand()*7)],h=.076+rand()*.07
    const vertex=(j:number):[number,number,number]=>[Math.sin(j*N*.4)*r,.003,Math.cos(j*N*.4)*r*.86]
    for(let j=0;j<5;j++)m.tri(vertex(j),vertex(j+1),[r*.16,h,0],c)
    m.pop()
  }
  m.pop()
}

function lowWall(m:Builder,x:number,z:number,w:number,yaw:number,seed:number,h=.58){
  m.push(x,0,z,yaw)
  block(m,0,-.49,0,w,h+.49,.6,flint[1])
  for(const sign of [-1,1]){
    m.push(0,0,sign*.3,sign>0?0:N)
    courses(m,w,h,seed+sign,.31,.61,0,flint)
    m.pop()
  }
  pave(m,0,h,0,w,.6,seed,.63)
  m.pop()
}

export function broadWall(m:Builder){
  turn(m,westTip,corner,52)
  turn(m,corner,northTip,109)
  // Close the wedge on the inside of the change in direction. Keep all the
  // courses within the width of the two intersecting walls.
  m.push(corner[0],0,corner[1])
  m.material=14
  m.cylinder(0,1.89,0,3.29,3.47,6.46,14,0xb89f83)
  for(let j=0;j<10;j++){
    const r=3.43-j*.021
    m.cylinder(0,.245+j*.51,0,r,r+.065,.492,12,stone[(j+2)%7],j*.17)
  }
  for(let i=0;i<4;i++)block(m,Math.sin(i*.235)*2.94,5.13,Math.cos(i*.235)*2.94,.76,.61,.72,stone[1+i],i*.235)
  m.pop()
  // The northern range of L.363 is truncated. Align the surviving returns
  // with each other, keeping their broken ends visible beside the later work.
  block(m,-9.9,-.74,8.4,15.74,.85,8.86,0xa58d70)
  lowWall(m,-9.84,3.9,16,0,22,.73)
  for(const [i,x] of [-17.56,-12.58,-7.69,-2.16].entries()){
    const end=Math.min(13.3,16.5-(x+6)*1.118-4.38)
    lowWall(m,x,(end+4.12)/2,end-4.12,E,i+12,.51+i*.12)
  }
  lowWall(m,-12.64,12.87,9.9,0,45,.38)
  pave(m,-15.1,.11,7.72,4.05,6.58,47)
  const rand=samples(83)
  for(let i=0;i<38;i++){
    const x=-16.67+rand()*14.21,z=9+rand()*3.59
    if(z>16.5-(x+6)*1.118-4.7)continue
    m.material=14
    m.cylinder(x,.18,z,.14+rand()*.085,.23+rand()*.08,.13+rand()*.22,5,flint[i%7],rand()*3)
  }
  // Roofed courtyard inside the wall. A broad back room and two parallel
  // wings leave a long middle bay open to the sky.
  m.push(15.61,0,12.02,-.36)
  block(m,0,-.95,0,12.36,1.09,16.07,0xa98d6d)
  room(m,0,.14,-5.88,12,4.14,4.17,0,0xbc9f80,26)
  room(m,-4.11,.14,2.14,11.78,3.71,3.43,E,0xc8ac89,25)
  room(m,4.21,.14,2.16,11.81,3.48,3.38,W,0xc2aa87,5)
  for(const side of [-1,1]){
    block(m,side*1.94,.14,7.68,2.3,2.15,.46,stone[2])
    for(let i=0;i<3;i++)post(m,side*1.86,.14,-2.86+4.96*i,.14,3.09)
    block(m,side*1.86,3.15,1.98,.25,.26,11.93,timber,0,0)
  }
  pave(m,0,.14,.4,2.13,7.45,28,.71)
  for(let i=0;i<4;i++)jar(m,1.27,.14,4.75+i*.61,.8+i*.092)
  m.pop()
}

export function givati(m:Builder){
  // Three square rooms, west to east. A single continuous roof, before the
  // later addition of an upper floor. The open area lies to the north.
  block(m,0,-1.42,0,19.29,1.97,15.16,0xae9474)
  band(m,-9.645,-.12,0,15.16,.67,W,24)
  pave(m,-.44,.55,-2.55,12.71,5.94,27,.93)
  for(let i=0;i<3;i++){
    const x=5.81*(i-1)
    room(m,x,.55,3.64,5.79,6.21,4.56,N,stone[[1,4,2][i]],12+i,true)
    band(m,x,.55,6.745,5.79,1.73,0,43+i)
    slot(m,x,3.14,6.745,.83,.55)
    for(const j of [-1,1])block(m,x+j*2.16,.55,.30,.52,3.91,.64,cream)
  }
  m.push(0,0,3.64)
  roof(m,17.65,6.72,5.11,.34,0xb8a182)
  m.pop()
  // Offset the north wall at its break. The continuation lies outside the
  // portion that can be restored securely.
  block(m,3.87,.55,-7.08,10.44,1.93,.76,0xb09b80)
  block(m,-6.71,.55,-7.08,4.45,2.23,.76,0xb09b80)
  block(m,8.81,.55,-3.48,.71,2.28,6.47,stone[0])
  block(m,-8.85,.55,-3.47,.71,1.19,6.49,stone[0])
  band(m,3.87,.55,-6.7,10.44,1.92,0,13)
  band(m,-6.71,.55,-6.7,4.45,2.23,0,83)
  for(let j=0;j<3;j++)post(m,.44+j*3.45,.55,-4.27,.13,2.68)
  block(m,3.86,3.12,-4.27,9.36,.21,.26,timber,0,0)
  m.push(3.86,0,-5.46)
  roof(m,9.38,3.11,3.58,.14)
  m.pop()
  steps(m,-2.88,0,-7.56,2.85,.55,3,.36,N)
  for(let i=0;i<4;i++)jar(m,7.66,.55,-2.32-i*.61,1.03+i*.049)
  // Only a short section of the channel's capstones is visible.
  const rand=samples(99)
  for(let i=0;i<15;i++){
    block(m,-10.29,-.52,i*1.08-7.5,1.81+rand()*.17,.63+rand()*.068,1.055,
      flint[Math.floor(rand()*7)],rand()*.035-.019)
  }
}

// An illustrative negative space at the site of the much later church.
// Each shelf is built up from ground, leaving an open floor between scarps.
export function quarry(m:Builder){
  const rand=samples(140)
  m.push(0,0,0,-.21)
  bed(m,[[-17,8.8],[-8,9.7],[-4,8.54],[2,9.62],[4,8.84],[9,9.72],[13,7.38],
    [14,4.74],[12.5,1.92],[15,-2.5],[16,-9],[2,-10.4],[-11,-9.5],[-15,-3.3]],.087,0xc0a485)
  // Long seams and short vertical extraction cuts in a stepped face.
  for(let i=0;i<13;i++){
    const x=(i-6)*2.58,front=-2.86-rand()*3.73
    const top=3.58+Math.cos(i*.95)*.84+rand()*.92
    const shelf=.52+rand()*1.36
    block(m,x,-1.07,(-12.7+front)/2,2.583,top+1.07,12.7+front,stone[(i+3)%7])
    block(m,x,-1.31,front+1.17,2.582,1.31+shelf,2.35,stone[(i+1)%7])
    for(let j=0;j<3;j++){
      const y=shelf+.28+(top-shelf-.59)*j/3
      block(m,x,y,front+.027,2.58,.097,.074,flint[4])
    }
    for(let j=0;j<4;j++)block(m,x-.94+j*.66,shelf,front+1.14,.054,.016,2.19,flint[2])
    ledge(m,x,0,-12.23,2.7,top+.53,2.65,15+i,flint[i%7])
    ledge(m,x+.51,0,-14.87,2.8,top*.72,2.92,42+i,stone[i%7])
    ledge(m,x-.27,0,-16.6,2.23,top*.43,2.82,126+i,flint[(3+i)%7])
    if(i%2)scrub(m,x+.22,top,-10.22,.89,100+i)
  }
  for(let i=0;i<7;i++){
    const w=1.96+rand()*3.43,z=i*2.19-4.42
    block(m,-17+w/2,-1.36,z,w,3.07+rand()*1.35,2.21,stone[i])
    block(m,-16.94+w,-.98,z,1.97,1.44+rand()*.44,2.14,stone[(i+1)%7])
    ledge(m,-17.55,0,z,3.44,3.89-rand()*1.17,2.57,213+i)
    ledge(m,-18.82,0,z-.69,2.91,1.21,3.75,256+i,stone[i%7])
  }
  // A group of large blocks still integral to a low bed of limestone.
  block(m,5.63,-.53,5.42,9.67,.82,5.08,0x988569)
  for(let i=0;i<7;i++)for(let j=0;j<4;j++){
    if(i+j<3||i===3&&j>1)continue
    block(m,1.59+i*1.35,.29,3.62+j*1.21,1.28,.54+.045*j,1.16,stone[(i+2*j)%7])
  }
  for(let i=0;i<12;i++){
    const z=-11.6+i*1.79
    ledge(m,16.13+rand()*1.56,0,z,3.17,(12-i)*.37,3.55,90+i,flint[i%7])
    if(i%3===0)scrub(m,15.17,0,z+1.53,1.06,20+i)
  }
  for(let i=0;i<10;i++)ledge(m,-16.46+rand()*6.6,0,8.83+rand()*2.22,1.79,rand()*1.21,1.68,343+i,flint[i%7])
  for(let i=0;i<63;i++){
    const a=rand()*Math.PI*2,r=rand()*3
    m.material=14
    const k=.21+rand()*.38
    m.cylinder(-6+Math.sin(a)*r,.113,
      3.55+Math.cos(a)*r,.49*k,k,k*.73,5,flint[i%7],a)
  }
  m.pop()
}

// At Area G a house is let into the stepped fabric. The visible portion is
// an illustrative section through the upper terraces.
export function stepped(m:Builder){
  m.push(0,0,0,E-.09)
  const rand=samples(196)
  bed(m,[[-16,12],[-7,14],[5,13],[14,10],[14,-8],[7,-14],[-13,-11]],.123,0xb19a7b)
  // Courses change direction across the centre of the mantle. House
  // terraces interrupt the lower courses rather than floating on the slope.
  for(let k=0;k<11;k++){
    const y=.09+k*.676,z=6.62-k*1.18
    const left=-14.22+rand()*.69+k*.3,right=15.81-k*.38-rand()*.85
    const w=right-left,d=12.7+z
    const c=(left+right)/2
    block(m,c,y-.14,z-d/2,w,.81,d,flint[k%7])
    band(m,c,y,z,w,.68,0,33+k)
    pave(m,c,y+.67,z-.56,w,1.12,135+k,1.13)
    for(const side of [1,-1]){
      const x=side===1?right:left
      band(m,x,y,z-.76,1.5,.68,side*E,76+k)
      if(k%3===1)ledge(m,x+side*.59,0,z-1.15,1.85,y+.47,1.79,40+k,flint[k%7])
    }
  }
  block(m,.44,0,-9.27,21.7,7.54,6.63,0xa98e70)
  block(m,.44,7.54,-12.23,21.66,.74,.58,stone[1])
  // An exterior stair climbs the higher of the two terraces.
  block(m,-6.82,-1.12,3.07,12.1,5.08,16.27,0xa99173)
  band(m,-6.82,.09,11.205,12.1,3.86,0,15)
  room(m,-6.82,3.96,-1.64,11.75,4.8,4.18,0,0xcbb79c,54)
  room(m,-10.75,3.96,5.87,3.84,9.95,3.41,0,stone[0],62)
  room(m,-2.88,3.96,5.87,3.84,9.95,3.46,0,stone[3],24)
  for(const sign of [-1,1]){
    for(let i=0;i<4;i++){
      const x=-6.82+sign*1.44,z=1.45+i*2.93
      block(m,x,3.96,z,.45,2.93,.46,0xb9a384)
      band(m,x,3.96,z+.23,.45,2.93,0,55+i)
      block(m,x,6.89,z,.61,.18,.62,0xd3bd99)
    }
    block(m,-6.82+sign*1.44,7.05,5.89,.28,.31,10.08,timber,0,0)
  }
  pave(m,-6.82,3.96,5.33,2.31,7.85,35,.9)
  steps(m,-6.82,.123,11.24,3.67,3.84,14,.29)
  // Maintain a second family of rooms lower down the eastern slope.
  block(m,7.58,-.94,9.11,11.99,2.07,9.63,0xb29874)
  band(m,7.58,.09,13.925,11.99,1.04,0,135)
  room(m,7.57,1.13,8.03,11.68,6.83,3.7,0,0xbfa68a,21)
  for(let i=0;i<3;i++)slot(m,13.41,2.93,5.99+i*2.14,.46,.58,E)
  steps(m,7.58,0,13.92,3.35,1.13,6,.33)
  for(let i=0;i<3;i++)jar(m,3.08+i*.61,1.13,12.05,.94)
  for(const [i,x] of [-14.2,15.65].entries())scrub(m,x,0,9.8,1.18,46+i)
  m.pop()
}

// A buttressed stretch of the western margin. Only the middle fifteen
// metres refer to the reported exposure beneath the later Kishleh.
export function western(m:Builder){
  block(m,0,-1.39,0,4.35,6.02,27.8,flint[1])
  for(const side of [-1,1]){
    m.push(side*2.17,0,0,side*E)
    courses(m,27.8,4.63,71+side,.59,1.23,0,stone)
    m.pop()
    block(m,side*1.89,4.63,0,.56,.47,27.82,stone[2])
  }
  pave(m,0,4.63,0,3.19,27.72,55,.78)
  for(const z of [-6,5.7]){
    block(m,-2.86,-.66,z,1.48,4.65,2.51,flint[1])
    band(m,-3.6,0,z,2.51,3.99,W,245)
    for(const s of [-1,1])band(m,-2.86,0,z+1.255*s,1.45,3.98,s<0?N:0,43+s)
    block(m,-2.86,3.99,z,1.52,.17,2.61,stone[2])
  }
  // Worked bedrock outside the line of houses, interrupted by natural scarps.
  const rand=samples(92)
  for(let i=0;i<9;i++){
    const z=i*2.89-11.5
    const x=-8.8+rand()*2
    block(m,x,-.65,z,4.2,.95+rand()*.77,2.82,stone[(i+4)%7])
    ledge(m,x-2.31,0,z,2.28,.76+rand(),2.19,92+i,flint[i%7])
    if(i%4===1)scrub(m,x-3.21,.47,z,.96,5+i)
  }
  // Domestic rooms are a contextual illustration of settlement on the crest.
  block(m,12.41,-.97,.37,12.71,1.15,20.82,0xb49b7d)
  room(m,12.6,.18,-7.43,12.08,4.45,4.18,0,0xcab18c,34)
  room(m,16,.18,1.51,12.93,5.29,3.74,W,0xd0bba1,51)
  lowWall(m,6.45,.19,10.85,E,5,1.27)
  lowWall(m,6.45,9.13,3,E,3,1.17)
  lowWall(m,12.61,10.49,12.65,0,15,1.21)
  pave(m,10.28,.18,-3.2,5.61,3.61,45,.91)
  for(let j=0;j<3;j++)post(m,10.94,.18,-3.2+j*4.27,.16,2.94)
  block(m,10.94,3.12,1.03,.23,.17,10.6,timber,0,0)
  m.push(11.97,0,1.08,E)
  roof(m,10.83,2.64,3.53,.15,0xa58561)
  m.pop()
  for(let j=0;j<4;j++)jar(m,7.47,.18,2.08-j*.62,.88+.06*j)
}
