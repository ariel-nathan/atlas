import type {Point} from '../../types.ts'
import {type M,pi,ivory,ashlar,ochre,chalk,lime,shadow,cedar,lead,rim,olive,bronze,flint,
  solid,room,panel,windowAt,windows,drum,sides,shell,dome,shaft,lancet,frame,arch,gate,
  walk,steps,pitched,courses} from './stone.ts'

const jade=0x446659,honey=0xc7a55e,stoneRose=0xad8166,lapis=0x445967
const terrace:Point[]=[[-69,-106],[92,-99],[75,65],[-58,65]]
export const terraceYaw=.14
const floor=4

function stair(m:M,index:number,t:number,bays:number,width:number){
  const [a,b]=terrace[index],[c,d]=terrace[(index+1)%4]
  const yaw=Math.atan2(d-b,a-c)
  const pitch=width/bays
  m.push(a+t*(c-a),0,b+t*(d-b),yaw)
  steps(m,width+1,23,0,floor,10.2)
  for(const sign of [-1,1]){
    for(let i=0;i<6;i++)
      solid(m,sign*(width/2+.77),.85+i*1.7,.6,1.73,-.55,4.32-i*.66,lime)
  }
  // Between an outer pair of piers, salvaged shafts separate the open arches.
  for(let i=0;i<=bays;i++){
    const x=(i-bays/2)*pitch
    if(!i||i===bays)solid(m,x,-.47,.92,1.28,3.93,9.63,ochre)
    else{
      shaft(m,x,-.47,floor,7.25,.23,i%2?ivory:stoneRose)
      solid(m,x,-.47,.76,.9,7.25,9.63,lime)
    }
    if(i<bays)arch(m,x+pitch/2,7.25,-.47,pitch-.76,1.91,9.63,.86,ashlar,.24)
  }
  solid(m,0,-.47,width+1.36,1.27,9.6,9.82,chalk)
  m.pop()
}

function rockFace(m:M,i:number,w:number){
  const entrance=i%2===0
  panel(m,0,.5,.013,w-.09,3.84,lime)
  for(let j=-3;j<=3;j++){
    const x=j*w/7
    const colour=(i+j+7)%2?ivory:chalk
    panel(m,x,.63,.026,2.74,3.43,colour)
    panel(m,x,.82,.032,2.45,3.07,(i*3+j+3)%4?0xcebe9f:0xc8b09b)
    panel(m,x,.99,.039,2.23,2.74,colour)
    panel(m,x,4.58,.023,2.82,3.96,(j+3*i)%3?jade:olive)
    frame(m,x,6.97,.044,1.92,1.16,.22,honey,ivory)
    if(Math.abs(j)<3){
      lancet(m,x,6.97,.058,1.91,1.15,lapis,2.05)
      lancet(m,x,6.97,.071,1.28,.77,shadow,1.95)
      for(const s of [-1,0,1])panel(m,x+s*.33,5.09,.085,.056,2.23,honey)
      for(let k=0;k<4;k++)panel(m,x,5.41+k*.48,.089,1.26,.045,ivory)
    }else{
      lancet(m,x,6.97,.064,1.87,1.12,olive,2.04)
      for(const s of [-1,1])m.box(x+s*.26,6.39,.086,.43,1.36,.024,honey,0,0,s*.37)
    }
    for(const s of [-1,1])panel(m,x+s*1.17,4.83,.052,.086,1.96,honey)
  }
  for(const [y,h,c] of [[.31,.22,flint],[4.19,.23,bronze],[4.46,.1,ivory],[8.6,.58,lapis],[9.21,.11,honey]])
    panel(m,0,y,.03,w-.05,h,c)
  for(let k=0;k<42;k++)
    panel(m,(k-20.5)*.482,8.73,.049,.23,k%3===0?.33:.19,honey)
  if(!entrance)return
  gate(m,0,.19,.117,3.53,5.19)
  for(const s of [-1,1]){
    shaft(m,s*2.51,2.66,.11,5.39,.29,stoneRose)
    shaft(m,s*2.51,.44,.11,5.39,.29,ivory)
  }
  solid(m,0,1.67,6.16,3.51,5.37,5.76,ivory)
  solid(m,0,1.67,6.41,3.69,5.76,5.91,lead)
}

function octagon(m:M){
  const r=20.59/(2*Math.sin(pi/8))
  drum(m,r+.78,0,.19,8,lime)
  // A shallow stone apron changes colour at the four entrances.
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    solid(m,0,30.03,8.36,9.27,0,.073,0xcbb898)
    for(let j=-3;j<=3;j++)
      solid(m,j*1.161,30.11,1.119,9.06,.071,.085,j%3?lime:0xd2c1a5)
    m.pop()
  }
  drum(m,r,.16,9.34,8,ochre)
  sides(m,r,8,(i,w)=>rockFace(m,i,w))
  drum(m,r+.24,9.4,.28,8,ivory)
  drum(m,r+.07,9.67,.26,8,lead)
  // The conical sheets turn up against the window drum.
  shell(m,r,9.92,11.7,11.68,8,lead)
  drum(m,11.93,11.15,6.38,32,jade)
  drum(m,12.01,11.83,.44,32,honey)
  sides(m,11.93,32,i=>{
    if(i%2===0){
      frame(m,0,15.03,.052,1.91,1.17,.22,honey,ivory)
      lancet(m,0,15.03,.066,1.86,1.14,shadow,2.41)
      for(const s of [-1,0,1])panel(m,s*.41,12.7,.08,.089,2.93,olive)
    }else{
      panel(m,0,12.4,.056,.67,3.85,olive)
      m.box(0,14.4,.09,.54,1.42,.025,honey,0,0,.61)
    }
  })
  drum(m,12.08,16.73,.35,32,lapis)
  drum(m,12.12,17.14,.23,32,honey)
  drum(m,12.19,17.41,.41,32,rim)
  dome(m,11.84,17.82,12.83,lead,40,12)
  drum(m,.45,30.48,.47,12,bronze,.24)
  m.cylinder(0,31.47,0,.055,.114,1.67,9,bronze)
  for(let i=0;i<3;i++)m.sphere(0,31.12+i*.41,0,.218-i*.043,.18,.218-i*.043,bronze,8)
}

function chain(m:M){
  drum(m,8.04,0,.15,22,ivory)
  for(const [n,r,y] of [[11,7,4.63],[6,3.49,5.55]]){
    for(let i=0;i<n;i++){
      const a=(i*2+1)*pi/n
      shaft(m,r*Math.sin(a),r*Math.cos(a),.13,y,.28,i%4?ivory:stoneRose)
    }
    sides(m,r,n,(_,w)=>{
      arch(m,0,y,0,w-.63,1.62,y+2.01,.71,ashlar,.22)
      solid(m,w/2-.16,0,.32,.73,y-.01,y+2.01,lime)
      solid(m,-w/2+.16,0,.32,.73,y-.01,y+2.01,lime)
    })
  }
  drum(m,7.7,6.6,.29,11,ivory)
  shell(m,7.7,6.89,3.57,7.73,11,lead)
  drum(m,3.7,7.42,1.97,6,ochre)
  sides(m,3.7,6,()=>windowAt(m,0,7.87,0,.7,.99))
  drum(m,3.91,9.36,.25,6,ivory)
  dome(m,3.26,9.61,3.45,lead,18)
}

function gathered(m:M,lantern:boolean){
  drum(m,4.74,-.61,.86,8,lime)
  for(let i=0;i<8;i++){
    const a=(2*i+1)*pi/8
    m.push(Math.sin(a)*3.98,0,Math.cos(a)*3.98,a)
    for(const x of [-.29,0,.29])shaft(m,x,0,.23,3.12,.13,x===0?stoneRose:ivory)
    m.pop()
  }
  sides(m,3.98,8,(i,w)=>{
    arch(m,0,3.12,0,w,1.43,5.06,.45,ashlar,.16)
    if(!i){
      solid(m,0,0,1.38,.71,.22,3.14,lime)
      lancet(m,0,2.21,.382,.85,.71,flint,1.73)
    }
  })
  drum(m,4.29,5.04,.24,8,ivory)
  dome(m,3.79,5.25,3.07,lead)
  if(lantern){
    drum(m,.83,8.18,1.37,8,lime)
    sides(m,.83,8,()=>panel(m,0,8.45,.013,.34,.82,shadow))
    dome(m,.89,9.55,.86,lead,10,4)
  }
}

export function rock(m:M){
  const base=terrace.map(([x,z]):[number,number,number]=>[x,floor,z])
  m.quad(base[0],base[3],base[2],base[1],0xd6c5a7)
  for(let i=0;i<4;i++){
    const a=base[i],b=base[(i+1)%4]
    m.quad([a[0],-1,a[2]],a,b,[b[0],-1,b[2]],ashlar)
  }
  m.push(0,floor,0)
  for(const [x,z,w,d] of [[0,50,9,30],[0,-68.42,8,67.31],[54.68,-.21,41,7.61],[-48.23,.3,28,8]]){
    solid(m,x,z,w,d,-.06,.018,0xd2bfa0)
    if(d>w)for(const s of [-1,1])solid(m,x+s*(w/2-.11),z,.23,d,0,.024,ashlar)
    else for(const s of [-1,1])solid(m,x,z+s*(d/2-.11),w,.23,0,.024,ashlar)
  }
  m.pop()
  stair(m,0,.428,3,11.7)
  stair(m,1,.61,5,20.25)
  stair(m,2,.256,3,11.09)
  stair(m,2,75/133,4,15.43)
  stair(m,3,.384,4,14.81)
  stair(m,3,.949,3,11.15)
  m.push(0,floor,0)
  octagon(m)
  m.push(38.63,0,0)
  chain(m)
  m.pop()
  m.push(-38.9,0,-29)
  gathered(m,true)
  m.pop()
  m.pop()
}

export function grammar(m:M){
  // The front of the early school faces north. Both lateral rooms stand proud of it.
  solid(m,0,0,21.4,6.68,4,4.16,lime)
  for(const s of [-1,1]){
    m.push(s*8.09,0,0)
    room(m,0,0,5.21,6.34,9.18,ashlar,4.11)
    gate(m,0,4.16,3.18,1.37,3.35)
    m.push(0,0,-3.18,pi)
    for(const e of [-1,1])windowAt(m,e*.97,5.48,0,.54,1.46)
    m.pop()
    drum(m,2.62,9.22,.69,8,ivory)
    dome(m,2.37,9.91,1.95,lime)
    m.pop()
  }
  solid(m,0,-2.59,10.99,.96,4.08,9,ashlar)
  m.push(0,0,1.37)
  walk(m,3,3.61,4.14,6.8,1.72,1.07,.56)
  m.pop()
  solid(m,0,-.67,11.01,4.63,8.96,9.23,ochre)
}

export function musa(m:M){
  // A stone platform with a clear approach on the north.
  solid(m,0,0,14.28,16.54,-1,1.13,ochre)
  solid(m,0,0,14.63,16.87,1.13,1.31,ivory)
  m.push(0,0,-8.4,pi)
  steps(m,4.73,8,0,1.31,3.31)
  m.pop()
  const a=3.82,top=7.54
  for(let i=0;i<4;i++){
    const ang=i*pi/2
    m.push(Math.sin(ang)*a,0,Math.cos(ang)*a,ang)
    solid(m,0,-.41,7.64,.82,1.31,top,ashlar)
    courses(m,7.61,1.36,0,11,1.3,.53)
    if(i!==2){
      for(const s of [-1,1]){
        const x=s*2.08
        windowAt(m,x,2.86,.03,.95,1.54,4)
        solid(m,x,.081,1.43,.24,2.65,2.82,chalk)
        solid(m,x,.081,1.43,.24,4.48,4.67,ivory)
        frame(m,x,4.71,.057,1.02,.54,.13,lime,ivory)
        panel(m,x,4.77,.052,.84,.12,flint)
      }
    }else{
      gate(m,0,1.32,.04,1.74,3.74)
      for(const s of [-1,1])shaft(m,s*1.27,.16,1.33,3.88,.15)
      solid(m,0,.08,1.84,.19,5.53,6.38,chalk)
      for(let j=0;j<5;j++)panel(m,0,5.61+.144*j,.18,1.51,.053,ochre)
      solid(m,0,.16,2.06,.36,6.39,6.55,lime)
    }
    m.pop()
  }
  m.push(0,0,3.72)
  drum(m,1.14,1.3,3.73,12,ashlar)
  drum(m,1.27,5.03,.2,12,lime)
  dome(m,1.13,5.23,.82,ivory,12,4)
  m.pop()
  solid(m,0,0,7.96,7.96,top-.07,top+.23,lime)
  drum(m,3.92,top+.22,1.08,8,ochre)
  sides(m,3.92,8,(_,w)=>courses(m,w-.07,top+.23,0,2,.91,.53))
  drum(m,4.07,top+1.3,.21,8,chalk)
  dome(m,3.45,top+1.51,3.76,ivory,28,10)
}

export function northernDome(m:M){gathered(m,false)}

export function silsila(m:M){
  // Twin arched entrances seen from the city, spanned by a short vaulted porch.
  for(const s of [-1,1]){
    const x=s*3.96
    solid(m,x,-2.62,7.92,1.08,-1.51,9.12,ashlar)
    gate(m,x,.08,-2.06,3.53,5.84)
    for(const sign of [-1,1])shaft(m,x+sign*2.63,1.78,-.26,4.36,.39,sign>0?ivory:stoneRose)
    arch(m,x,4.36,1.78,5.26,3.27,8.37,1.16,ashlar,.32)
    frame(m,x,4.36,2.39,5.97,3.67,.14,ivory,ochre,20)
    for(const e of [-1,1])solid(m,x+e*3.35,1.78,1.44,1.16,4.36,8.37,lime)
  }
  solid(m,0,0,16.35,5.73,8.19,8.53,ivory)
  for(const s of [-1,1])solid(m,s*8.25,-.14,1.42,5.6,-1.19,8.54,ochre)
  m.push(0,0,-3.17,pi)
  for(const s of [-1,1])gate(m,s*3.93,0,0,3.71,5.95)
  m.pop()
}

export function mercy(m:M){
  solid(m,0,0,15.37,20.73,-8,10.38,ashlar)
  courses(m,15.34,.24,10.37,13,1.67,.74)
  for(const s of [-1,1]){
    const x=3.34*s
    lancet(m,x,5.27,10.421,4.81,2.53,shadow,5.23)
    for(const f of [-1,1]){
      panel(m,x+f*1.01,.07,10.43,1.97,5.14,cedar)
      for(const h of [.31,2.37,4.71])panel(m,x+f*1.13,h,10.44,1.69,.12,bronze)
    }
    frame(m,x,5.27,10.45,4.82,2.53,.63,lime,ivory,16)
    frame(m,x,5.27,10.48,4.09,2.19,.22,ashlar,ivory)
    for(const e of [-1,1])shaft(m,x+e*2.51,10.43,-.34,5.3,.31)
    for(let j=0;j<3;j++){
      m.push(x,0,(j-1)*6.42)
      drum(m,3.23,10.35,.27,12,lime)
      dome(m,3.08,10.62,1.08,ochre,12,4)
      m.pop()
    }
  }
  solid(m,0,0,15.8,21.34,10.31,10.62,ivory)
}

function porch(m:M){
  // Keep the two flanking bays. The four outer extensions belong to a later reading.
  for(const s of [-1,1]){
    arch(m,s*8.82,5.31,3.84,5.61,3.06,9.12,2.28,ashlar,.33,ivory)
    solid(m,s*8.82,1.78,6.78,7.03,9.1,9.46,lime)
    for(const x of [5.36,12.25]){
      solid(m,s*x,1.82,1.13,5.9,-.17,9.12,ashlar)
      for(const d of [-.37,.37])shaft(m,s*x+d,4.8,.01,5.31,.246,d>0?stoneRose:ivory)
    }
  }
  arch(m,0,5.44,3.86,9.44,5.5,13.71,2.36,ashlar,.33,lime)
  frame(m,0,5.44,5.073,10.2,5.91,.31,ivory,ochre,36)
  frame(m,0,5.44,5.085,10.96,6.36,.13,bronze,lime,36)
  for(const sign of [-1,1]){
    solid(m,sign*5.54,3.86,1.67,2.38,5.44,13.71,ashlar)
    for(const x of [3.61,4.65]){
      lancet(m,x*sign,11.39,5.11,.73,.46,ochre,1.36)
      frame(m,x*sign,11.39,5.13,.75,.47,.115,chalk,ivory,10)
    }
  }
  solid(m,0,1.9,12.95,7.22,13.57,13.91,lime)
  for(let i=-5;i<=5;i++){
    solid(m,i*1.11,5.01,.41,.43,13.88,14.34,ivory)
    m.cylinder(i*1.11,14.5,5.01,0,.27,.42,4,lime,pi/4)
  }
  solid(m,0,5.06,2.02,.17,11.95,12.62,chalk)
  m.push(0,.01,1.8)
  dome(m,3.49,13.89,2.82,ivory,20,7)
  m.pop()
}

export function qibli(m:M){
  solid(m,0,2,54.82,72.23,-2,10.12,ashlar)
  solid(m,0,2,55.37,72.57,9.92,10.29,lime)
  for(const s of [-1,1]){
    m.push(s*27.41,0,-2,s*pi/2)
    windows(m,0,7.01,0,12,5.16,.85,1.67)
    m.pop()
    for(const x of [10.55,17.3,24.14])
      pitched(m,s*x,1.9,6.61,72.18,10.29,1.83,x===10.55?lead:ochre)
  }
  solid(m,0,-9.39,14.3,49.41,10.12,15.26,lime)
  pitched(m,0,-9.39,14.72,49.89,15.26,3.12,lead)
  for(const s of [-1,1]){
    m.push(7.15*s,0,-9.43,s*pi/2)
    for(let i=-4;i<=4;i++)
      lancet(m,i*5.16,13.47,.018,1.31,.77,shadow,1.32)
    m.pop()
  }
  m.push(0,0,25.44)
  solid(m,0,0,20.8,22.96,10.23,14.17,lime)
  drum(m,10.3,14.14,4.35,16,ivory)
  sides(m,10.3,16,()=>{
    lancet(m,0,16.57,.035,1.21,.68,shadow,1.48)
    frame(m,0,16.57,.054,1.23,.7,.14,lime,ochre,8)
  })
  drum(m,10.53,18.39,.54,16,rim)
  dome(m,10.16,18.93,9.16,lead,36,11)
  m.pop()
  m.push(0,0,-34.13,pi)
  gate(m,0,.15,.01,4.58,6.27)
  for(const s of [-1,1])for(const x of [8.83,16.6,24])
    gate(m,s*x,.1,.01,2.92,5.22)
  m.push(0,0,1.84)
  porch(m)
  m.pop()
  m.pop()
  // A reused low range runs west. The Romanesque east apse survives at the opposite end.
  room(m,-50.4,29.93,45.6,14.33,7.67,ochre)
  m.push(-50.4,0,22.75,pi)
  windows(m,0,3.62,0,10,4.28,.94,1.87)
  m.pop()
  m.push(27.32,0,29.67,pi/2)
  drum(m,4.51,-1.38,9.26,14,lime)
  dome(m,4.48,7.82,1.88,ochre,14)
  m.pop()
  m.push(29.54,0,-17.52,pi/2)
  solid(m,0,0,7.81,4.69,-.67,10.29,lime)
  for(let i=0;i<12;i++){
    const a=pi*i/6
    m.box(1.28*Math.cos(a),6.45+1.28*Math.sin(a),2.38,1.26,.28,.081,shadow,0,0,a)
  }
  m.cylinder(0,6.45,2.45,.73,.73,.16,12,ochre,0,pi/2)
  m.pop()
}

export function northPorch(m:M){
  walk(m,5,4.68,-.09,3.42,2.47,2.19,1.01)
  solid(m,0,-2.61,24.79,3.19,-1.24,6.49,ochre)
  solid(m,0,-1.71,24.94,5.81,6.42,6.78,lime)
  for(const x of [-9.36,-4.68,0,4.68,9.36])gate(m,x,.12,-1.012,2.47,4.04)
}

export function ablution(m:M){
  drum(m,6.78,-1,.99,24,ochre)
  drum(m,6.34,-.05,.23,24,ivory)
  drum(m,4.17,.17,.72,24,lime)
  drum(m,4.37,.89,.17,24,ivory)
  const old=m.material
  m.material=0
  drum(m,3.91,1.02,.052,32,0x588180)
  m.material=old
  drum(m,.42,.99,.74,12,ochre)
  drum(m,1.09,1.69,.3,16,lime,1.41)
  sides(m,4.37,12,()=>panel(m,0,.47,.011,.16,.28,bronze))
}
