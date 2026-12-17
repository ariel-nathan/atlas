import type { M } from './craft.ts'
import { arcade, ash, block, cross, cypress, dome, facade, glass, iron, light,
  ochre, pale, pi, row, shade, stone, tier, windowArch, wood, zinc } from './craft.ts'

const tile=0x99573e, chalk=0xd3bea1, enamel=0x456054

/** Tiled roofs above the northern shed and the assembly hall. */
function gable(m:M,y:number,width:number,rise:number,depth:number) {
  const a=width/2
  m.material=14
  for(const side of [-1,1]){
    m.push(0,0,0,side===1?0:pi)
    m.tri([-a,y,depth/2],[a,y,depth/2],[0,y+rise,depth/2],pale)
    m.material=0
    m.box(a/2,y+rise/2,0,Math.hypot(a,rise)+.24,.17,depth+.29,tile,0,0,-Math.atan2(rise,a))
    m.beam([0,y+rise+.04,depth/2+.16],[a+.12,y-.07,depth/2+.16],.18,chalk)
    m.beam([0,y+rise+.04,depth/2+.16],[-a-.12,y-.07,depth/2+.16],.18,chalk)
    m.cylinder(0,y+rise*.43,depth/2+.06,.32,.32,.08,12,shade,0,pi/2)
    for(let j=1;j<8;j++){
      const t=j/8
      block(m,a*t,y+rise*(1-t)+.088,0,.108,.06,depth+.27,0xbd7856,0)
    }
    m.pop()
  }
  block(m,0,y+rise+.03,0,.23,.13,depth+.32,tile,0)
}

function fanlight(m:M,x:number,entry:boolean){
  const leaf=entry?0x778374:0x647565
  windowArch(m,x,.47,1.53,3.37,shade,chalk,.082,.77,8,.21)
  block(m,x,.47,.093,1.45,2.56,.04,leaf,0)
  block(m,x,3.02,.12,1.55,.074,.06,chalk,0)
  for(const side of [-1,1]){
    block(m,x+.36*side,1.39,.14,.54,1.47,.042,glass,0)
    block(m,x+.36*side,2.08,.163,.54,.062,.05,leaf,0)
    block(m,x+.36*side,1.39,.164,.054,1.47,.052,leaf,0)
  }
  m.material=0
  for(let j=1;j<6;j++){
    const theta=j*pi/6
    m.beam([x,3.04,.128],[x+.69*Math.cos(theta),3.04+.69*Math.sin(theta),.128],.043,leaf)
  }
}

export function station(m:M){
  m.push(0,0,0,-pi/2+.062)
  // Survey 14.C, the long northern addition and two lower wings.
  block(m,-4.9,-1.76,1.52,61.4,2.18,18.7,ash)
  block(m,-4.9,.42,10.42,61.4,.074,.72,pale)
  block(m,-4.9,.41,-6.27,61.4,.061,1.34,pale)
  block(m,0,.42,0,8.71,8.46,8.26,stone)
  block(m,0,8.88,0,8.9,.29,8.49,pale)
  // The gable in Farkash fig. 15 predates the wartime roof change.
  // Keep the photographed fanlights and the open canopy beneath it.
  block(m,0,9.17,0,9.26,.51,8.96,0xb6ac99,0)
  block(m,0,9.68,0,8.79,.15,8.44,0x958e84,0)
  for(const side of [-1,1]){
    block(m,side*4.47,9.68,0,.26,.32,8.81,pale)
    block(m,0,9.68,side*4.31,8.69,.32,.25,pale)
  }
  for (const s of [-1,1]){
    m.push(s*9.92,0,0)
    block(m,0,.42,0,11.19,4.86,6.62,stone)
    block(m,0,5.28,0,11.6,.22,7.01,pale)
    block(m,0,5.5,0,11.26,.33,6.76,stone)
    for(const side of [-1,1]){
      m.push(0,0,side*3.31,side===1?0:pi)
      row(4,2.68,x=>fanlight(m,x,false))
      m.pop()
    }
    m.pop()
    m.push(0,0,s*4.13,s>0?0:pi)
    row(3,2.58,(x,i)=>{
      fanlight(m,x,true)
      light(m,x,5.85,1.36,1.96,glass)
      block(m,x,5.85,.053,.068,1.96,.074,chalk)
      block(m,x,7.81,.055,1.53,.18,.22,pale)
      if(i!==1) block(m,x+Math.sign(x)*.99,5.88,.121,.55,1.89,.08,enamel,0)
    })
    for(const side of [-1,1]) for(let i=0;i<13;i++){
      block(m,side*(i%2?3.97:4.11),.51+i*.635,.02,i%2?.79:.51,.61,.22,pale)
    }
    m.pop()
  }
  block(m,-24.63,.42,-.4,18.34,4.32,6.34,0xbca588)
  block(m,-24.63,4.74,-.4,18.73,.29,6.7,pale)
  m.push(-24.63,0,2.78)
  row(6,2.83,x=>fanlight(m,x,false))
  m.pop()
  m.push(-24.63,0,-3.59,pi)
  row(5,3.47,(x,i)=>{
    if(i===2)fanlight(m,x,true)
    else windowArch(m,x,1.42,1.24,2.03,glass,pale)
  })
  m.pop()
  block(m,18.47,.42,0,6.02,4.28,6.42,ash)
  block(m,18.47,4.7,0,6.38,.31,6.81,pale)
  m.push(18.47,0,3.21)
  row(2,2.66,x=>fanlight(m,x,false))
  m.pop()
  m.push(18.47,0,-3.21,pi)
  row(2,2.66,x=>windowArch(m,x,1.49,1.24,2.03,glass,pale))
  m.pop()
  // Long, lightly framed platform canopy below the upper windows.
  // Steps and ramps to the open forecourt on the opposite side.
  for(const x of [-10,0,10]){
    for(let j=0;j<3;j++)block(m,x,-.39,-8.1-j*.47,7.96,.67-j*.14,.53,stone)
    block(m,x,.37,-6.27,7.94,.078,1.71,ash)
  }
  for(const s of [-1,1]){
    block(m,19.02*s,-1.7,-9.47,8.42,2,2.73,ash)
    for(const dx of [-2.87,0,2.87])cypress(m,19.02*s+dx,.3,-9.47,5.89-Math.abs(dx)*.48)
  }
  row(11,5.26,x=>{
    x-=5.95
    tier(m,x,.42,8.77,.084,4.24,iron,8,.064,0)
    block(m,x,4.42,6.42,.17,.19,6.96,iron,0)
    for(const s of [-1,1]){
      m.material=0
      m.beam([x,3.52,8.77],[x+s*1.53,4.44,8.77],.073,iron)
    }
  })
  block(m,-5.67,4.62,6.47,56.2,.16,7.08,zinc,0)
  block(m,-5.67,4.34,9.94,56.32,.35,.16,0x65716d,0)
  row(121,.46,x=>block(m,x-5.67,4.27,9.96,.18,.12,.13,enamel,0))
  for(const x of [-22,-7.68,0,7.68,17]){
    block(m,x,3.7,4.24,2.24,.58,.07,0xe2d4b7,0)
    for(let i=0;i<3;i++) block(m,x,3.79+.155*i,4.29,1.35-i*.16,.056,.042,shade,0)
  }
  m.pop()
}

/** The unroofed turntable and marked sidings in the north of 14.C. */
export function yard(m:M){
  tier(m,0,-1,0,10.41,1.06,ash,32)
  tier(m,0,.06,0,9.79,.021,iron,32,9.79,0)
  tier(m,0,.081,0,9.49,.018,0x8d7e6d,32,9.49,0)
  block(m,0,.099,0,2.95,.046,19.58,wood,0)
  // Standard gauge measured between the inner faces. Match the shared
  // draped track at the six joints along the southern end of the yard.
  const halfRail=.033,offset=1.435/2+halfRail
  for(const x of [-offset,offset]) block(m,x,.145,0,2*halfRail,.07,19.58,zinc,0)
  for(const x of [-11.6,-5.49,0,6.3,12.51,16.9]){
    const len=Math.abs(x)<10?55:73
    const z=63-len/2
    block(m,x,-2,z,2.68,2.065,len,0x9d8f77,0)
    row(Math.floor(len/.94),.94,u=>block(m,x,.065,z+u,2.4,.08,.23,wood,0))
    for(const side of [-1,1]) block(m,x+side*offset,.145,z,2*halfRail,.07,len,zinc,0)
  }
  for(const x of [-11.6,12.51,16.9]){
    block(m,x,.11,-9.96,2.62,.8,.26,wood,0)
    for(const dx of [-offset,offset]){
      m.material=0
      m.beam([x+dx,.21,-8.5],[x+dx,.85,-9.96],.11,iron)
    }
  }
  block(m,9.6,-1,-28.83,14.04,5.54,17.4,stone)
  m.push(9.6,0,-28.83)
  gable(m,4.54,14.12,2.45,17.52)
  for(const x of [-3.23,3.23]) block(m,x,0,8.72,4.59,4.18,.09,shade,0)
  m.pop()
}

export function customs(m:M){
  m.push(0,0,0,-pi/2+.058)
  block(m,0,-2.11,0,54.1,7.41,22.18,ash)
  block(m,0,5.3,0,54.62,.39,22.57,pale)
  block(m,0,5.69,0,54.26,.51,22.26,stone)
  block(m,0,-1,12.68,53.4,1.57,3.6,stone)
  for(const sign of [-1,1]){
    m.push(0,0,sign*11.1,sign>0?0:pi)
    row(10,5.15,(x,i)=>{
      if(i%3===1)windowArch(m,x,.49,2.66,3.99,wood,pale)
      else { light(m,x,2.1,2.1,1.27,shade);block(m,x,2.1,.089,.11,1.27,.074,stone) }
    })
    m.pop()
  }
  m.pop()
}

export function khan(m:M){
  m.push(0,0,0,-.11)
  block(m,0,-2.5,4,34,2.71,18.51,0xb6a38c)
  block(m,0,-1.9,5,33.79,8.17,8.58,stone)
  block(m,0,6.27,5,34.15,.27,8.98,pale)
  m.push(0,0,9.29)
  row(7,4.54,(x,j)=>windowArch(m,x,.17,j===1?3.19:1.32,j===1?4.39:2.81,j===1?wood:shade,chalk))
  m.pop()
  m.push(0,0,.43,pi)
  arcade(m,7,4.68,2.65,2.14,.96,pale,.86)
  m.pop()
  m.push(15,0,-6,.51)
  block(m,0,-1.77,0,9.85,9.36,20,ash)
  block(m,0,7.59,0,10.03,.32,20.23,pale)
  row(4,4.6,z=>dome(m,0,7.98,z,2.28,.94,chalk,9,3))
  for(const s of [-1,1]){
    m.push(0,0,s*10,s>0?0:pi)
    row(3,2.7,x=>windowArch(m,x,3.89,1.06,2.51,shade,stone))
    m.pop()
  }
  m.pop()
  block(m,4,-2,-17,17.58,8.41,6.41,stone)
  block(m,4,6.41,-17,17.95,.34,6.97,pale)
  block(m,-16,-1,-7,.91,3.54,20.91,ash)
  block(m,-10,-1,-17,11.41,3.54,.91,ash)
  m.push(11.76,0,-4.39,.51-pi/2)
  row(3,4.48,x=>windowArch(m,x,.49,1.89,3.71,wood,pale))
  m.pop()
  m.push(4,0,-13.79)
  row(4,4.06,x=>windowArch(m,x,.29,2.38,4.22,shade,pale))
  m.pop()
  for(const z of [-11,-5])cypress(m,-13,0,z,6.72)
  m.pop()
}

/** Low dome and short campanile of the 1930 Scottish church.
 * Assembly axis points southeast toward the edge of the ridge. */
export function scots(m:M){
  m.push(0,0,0,.748)
  block(m,0,-2,1,17,2.12,45,ash)
  block(m,0,-2,-8,14.03,12.06,24.36,stone)
  block(m,0,10.06,-8,14.48,.42,24.79,pale)
  tier(m,0,10.49,-8,6.34,1.67,stone,20)
  dome(m,0,12.2,-8,6.09,2.95,0xbfae94,20,5)
  for(const side of [-1,1]){
    m.push(7*side,0,-7,side*pi/2)
    row(6,3.41,x=>windowArch(m,x,3.68,1.24,4.15,glass,pale))
    m.pop()
  }
  m.push(0,0,-20.23,pi)
  windowArch(m,0,.15,3.24,5.17,wood,pale,.14,1.85)
  row(3,1.53,x=>windowArch(m,x,6.34,.72,2.11,glass,pale))
  m.pop()
  block(m,4.48,-2,9.6,29.4,11.53,11.23,0xc7b094)
  block(m,4.48,9.53,9.6,29.7,.37,11.69,pale)
  m.push(4.48,0,15.23)
  row(7,3.74,x=>{
    windowArch(m,x,.87,1.21,2.52,shade,pale)
    windowArch(m,x,5.66,1.23,2.79,glass,pale)
  })
  m.pop()
  m.push(-8.3,0,4.92)
  block(m,0,-1.56,0,5.04,15.16,5.14,ochre)
  block(m,0,13.6,0,5.31,.29,5.41,pale)
  facade(m,5.04,5.14,()=>row(2,1.76,x=>windowArch(m,x,10.57,1.04,2.41,shade,stone)))
  block(m,0,13.89,0,5.19,1.42,5.29,stone)
  cross(m,0,15.31,0,2.41)
  m.pop()
  // Hospice windows on the ends and retaining edge of the forecourt.
  for(const s of [-1,1]){
    m.push(4.48+14.71*s,0,9.6,s*pi/2)
    row(3,3.11,x=>{
      windowArch(m,x,1.19,1.23,2.45,shade,pale)
      windowArch(m,x,5.76,1.23,2.53,glass,pale)
    })
    m.pop()
  }
  block(m,0,-1.99,22.94,17.24,2.91,.56,pale)
  row(4,4.12,x=>cypress(m,x,0,20.79,5.39))
  m.pop()
}
/** Preserve the Templer assembly hall as a separate outline
 * from the two neighbouring school blocks. */
export function assembly(m:M){
  m.push(0,0,0,-.798)
  block(m,0,-1.62,0,10.57,8.47,20.93,stone)
  block(m,0,6.85,0,10.93,.39,21.22,pale)
  gable(m,7.24,10.86,3.07,21.44)
  for (const s of [-1,1]){
    m.push(5.29*s,0,0,s*pi/2)
    row(5,3.76,x=>{
      windowArch(m,x,1.49,1.48,4.08,glass,pale,.09,.78,8,.22)
      block(m,x,1.49,.136,.11,4.1,.09,pale)
    })
    row(19,1.08,x=>block(m,x,6.49,.071,.37,.36,.23,pale))
    m.pop()
  }
  m.push(0,0,10.46)
  windowArch(m,0,.21,2.34,4.23,wood,pale,.11,1.21,9,.33)
  for(const x of [-3.06,3.06])windowArch(m,x,1.53,1.23,3.29)
  m.pop()
  tier(m,0,-1.69,-10.38,3.42,7.71,stone,14)
  tier(m,0,6.02,-10.38,3.57,1.62,tile,14,.24)
  m.push(0,0,8.91)
  block(m,0,9.36,0,2.17,3.27,2.17,ash)
  facade(m,2.17,2.17,()=>windowArch(m,0,10.77,1.09,1.39,shade,pale))
  block(m,0,12.63,0,2.37,.18,2.37,pale)
  tier(m,0,12.81,0,1.88,1.67,tile,4,.12)
  m.pop()
  for(const s of [-1,1])cypress(m,6.96*s,0,7.81,8.69)
  m.pop()
}

/** Harrison's 1937 printing works. On 14.C the three rear projections
 * are of unequal depth and the east wall bends along the road. */
export function press(m:M) {
  const frame=0x637068, sill=0xd4c3a7
  m.push(0,0,0,.062)
  function band(n:number,pitch:number,y:number,h:number,entry=false) {
    row(n,pitch,(x,i)=>{
      if(entry&&i===Math.floor(n/2)) {
        light(m,x,.14,pitch*.75,y+h-.14,wood)
        block(m,x,0,.09,.089,y+h,.08,sill)
        block(m,x,y+h+.19,.83,pitch+.71,.19,1.74,sill)
        for(const z of [.22,.77,1.32])block(m,x,-.38,z,pitch+.62,.54-.21*z,.56,stone)
        return
      }
      const w=pitch*.73
      light(m,x,y,w,h,i%4===0?shade:glass)
      for(const dx of [-1,1])block(m,x+dx*w/6,y,.07,.075,h,.08,frame,0)
      block(m,x,y+h*.69,.07,w,.08,.09,frame,0)
    })
  }
  function volume(w:number,d:number,h:number) {
    block(m,0,-2.18,0,w,h+2.18,d,stone)
    block(m,0,h,0,w+.32,.23,d+.32,sill)
    block(m,0,h+.23,0,w,.2,d,0xaba491,0)
    for(const s of [-1,1]){
      block(m,0,h+.23,s*(d-.31)/2,w,.59,.31,sill)
      block(m,s*(w-.31)/2,h+.23,0,.31,.59,d-.62,sill)
    }
  }
  volume(45.72,13.51,8.85)
  m.push(0,0,-6.76,pi)
  band(13,3.42,.95,2.41,true)
  band(13,3.42,5.41,2.26)
  block(m,0,4.26,0,45.95,.16,.31,sill)
  m.pop()
  for(const s of [-1,1]){
    m.push(s*22.86,0,0,s*pi/2)
    band(3,3.63,1.19,2.41)
    band(3,3.63,5.39,2.26)
    m.pop()
  }
  for(const [x,z,w,d,h,yaw] of [
    [-26.71,11.99,10.26,16.88,6.09,0],
    [.49,18.42,13.37,23.48,6.69,-.029],
    [23.39,13.31,9.21,16.06,6.19,-.208]
  ]) {
    m.push(x,0,z,yaw)
    volume(w,d,h)
    for(const s of [-1,1]){
      m.push(s*w/2,0,0,s*pi/2)
      band(Math.floor(d/3.43),3.37,1.78,3.19)
      m.pop()
    }
    m.push(0,0,d/2)
    band(3,w/3.22,1.46,3.46,true)
    m.pop()
    m.pop()
  }
  for(const s of [-1,1]){
    m.push(s*12.8,0,6.76)
    band(3,3.54,.95,2.41)
    band(3,3.54,5.41,2.26)
    m.pop()
  }
  m.pop()
}
