import type {M} from './stone.ts'
import {arcade,at,body,bone,brass,buff,cedar,cross,dome,drum,ebony,facades,glass,
  hip,honey,iron,lead,lime,panel,pi,red,sides,tile,turn,windowBay,zinc} from './stone.ts'

/** Street or courtyard ranges of differing length, with the principal face on the long side. */
function range(m:M,x:number,z:number,w:number,d:number,yaw:number,floors:number,c:number,roof:number){
  m.push(x,0,z,yaw)
  const h=4.01*floors+.85
  body(m,0,0,h,w,d,c,-5)
  facades(m,w,d,(width,i)=>{
    const count=Math.max(1,Math.round(width/4.41))
    for(let k=0;k<count;k++){
      const dx=(k-(count-1)/2)*width/count
      for(let j=0;j<floors;j++){
        const entry=j===0&&k===Math.floor(count/2)&&i%2===0
        const y=4.01*j+(entry?-.11:1.06)
        if(j===0){
          windowBay(m,dx,y,0,entry?2.21:1.33,entry?2.61:1.81,.68,.14,entry?cedar:glass,false,bone,4)
        }else{
          panel(m,dx,y-.1,.039,1.66,2.51,bone)
          panel(m,dx,y,.05,1.37,2.21,glass)
          panel(m,dx,y,.076,.079,2.17,buff)
        }
      }
    }
  })
  if(roof)hip(m,0,0,h+.26,w+.75,d+.74,Math.min(3.8,d*.24),roof)
  m.pop()
}

function trinity(m:M){
  m.push(0,0,0,.13)
  body(m,0,0,11.32,37.6,15.7,lime)
  body(m,0,0,12.5,20.47,24.1,lime)
  hip(m,0,0,12.74,21,24.55,3.71,0x778783,.067)
  for(let i=-1;i<=1;i++){
    m.cylinder(18,3.29,i*6.03,3.19,3.19,12.36,12,honey)
    dome(m,18,i*6.03,9.48,3.57,2.16,0x71817d,12)
  }
  for(const s of sides){
    m.push(0,0,12.09*s,s>0?0:pi)
    for(let j=-2;j<=2;j++)windowBay(m,j*3.36,3.09,.064,1.86,5.54,1.11,.32,glass)
    m.pop()
    for(const k of sides){
      const x=k*8,z=s*9.3
      drum(m,x,z,11.98,4.46,2.63,lime,8)
      dome(m,x,z,16.56,2.87,2.89,0x667f7c,12)
      cross(m,x,z,19.32,1.64,brass)
    }
    m.push(-17.3,0,8.32*s)
    body(m,0,0,11.47,5.92,5.92,honey)
    facades(m,5.93,5.93,()=>{
      windowBay(m,0,3.12,.015,1.79,4.05,.87,.24,glass)
    })
    facades(m,4.92,4.92,()=>arcade(m,2,2.46,11.44,14.96,16.38,.99,.71,1.05))
    dome(m,0,0,16.54,3.51,3.2,0x637978,12)
    cross(m,0,0,19.58,1.86,brass)
    m.pop()
  }
  m.push(-18.84,0,0,-pi/2)
  for(let i=0;i<3;i++)windowBay(m,0,.06,i*.23,6.91-i*.96,4.37,3.49-i*.49,.29,i===2?cedar:buff)
  m.box(0,2.28,.533,.13,4.43,.11,iron)
  for(const s of sides){
    m.cylinder(s*3.87,2.46,.69,.29,.37,5.23,8,bone)
    m.box(s*3.87,5.06,.68,.94,.37,.91,honey)
  }
  m.cylinder(0,9.68,.158,1.23,1.23,.34,16,honey,0,pi/2)
  m.cylinder(0,9.68,.35,.87,.87,.11,16,glass,0,pi/2)
  m.pop()
  drum(m,0,0,14.21,7.31,7.25,lime,14)
  dome(m,0,0,21.71,7.62,6.92,0x687f7b,18)
  cross(m,0,0,28.36,2.82,brass)
  m.pop()
}

function magdalene(m:M){
  body(m,0,0,7.23,25,14.6,bone,-5)
  body(m,0,0,11.81,13.6,15.2,lime)
  for(const s of sides){
    m.push(0,0,s*7.69,s>0?0:pi)
    for(let k=-1;k<=1;k++){
      windowBay(m,4*k,3.51,0,2.37,3.88,1.89,.24,glass,true)
      windowBay(m,4*k,9.13,0,3.08,.62,1.81,.28,honey,true,bone)
    }
    m.pop()
  }
  for(const [x,z,b,r] of [[0,0,11.72,3.57],[-5,-5,10.95,2.17],[5,-5,10.95,2.17],
    [-5,5,10.95,2.17],[5,5,10.95,2.17],[-10,0,7.31,2.04],[10,0,7.31,2.04]]){
    const h=b+r*1.47
    drum(m,x,z,b,r*1.47,r*.86,bone,8)
    turn(m,x,z,[[h,.85*r],[h+r*.23,r],[h+r*.62,r*1.06],[h+r,r*.79],
      [h+r*1.31,r*.43],[h+r*1.75,0]],12,0xab9262)
    cross(m,x,z,h+r*1.66,r*.82,brass)
  }
}

function olives(m:M){
  body(m,0,0,25,9.61,9.61,honey,-3.91)
  for(const y of [8.2,16.4,24.8])m.box(0,y,0,10.06,.39,10.06,lime)
  facades(m,9.62,9.62,()=>{
    for(const y of [9.7,17.64])windowBay(m,0,y,.062,2.41,4.61,1.47,.26,glass)
    for(const s of sides)m.box(s*4.11,12,.1,.77,24,.51,buff)
  })
  for(let k=0;k<3;k++){
    const b=25+8.51*k,d=9.42-k*1.35
    facades(m,d-1.4,d-1.4,()=>{
      arcade(m,1,d-1.4,b,b+4.12,b+7.93,2.91,1.71,1.48)
    })
    m.box(0,b+8.24,0,d+.66,.57,d+.66,bone)
  }
  m.cylinder(0,52.05,0,2.71,3.92,3.36,8,buff)
  m.cylinder(0,57.91,0,.22,3.36,8.46,8,lead)
  cross(m,0,0,61.86,2.48)
  m.push(31,0,9,.14)
  body(m,0,0,12.28,25.27,15.68,honey,-5.12)
  hip(m,0,0,12.46,26,16.37,3.53,lead)
  drum(m,0,0,14.67,4.92,6.29,bone,12)
  dome(m,0,0,19.73,6.54,5.77,zinc)
  cross(m,0,0,25.43,2.19,brass)
  m.pop()
}

export const outskirts=[
  at('trinity','Trinity Cathedral',-770,-505,26,94,-1.09,
    'Dedicated in 1872, the domed church stands among the courts and hostels of the Russian compound.',trinity),
  at('magdalene','St Mary Magdalene',934,-211,14,77,-.97,
    'Seven domes rise above the slope east of Gethsemane. Their finishes are inferred.',magdalene),
  at('ascension','Ascension bell tower',1526,-219,28,196,-.52,
    'The new carriage road follows the ridge to this Russian convent tower at al-Tur. Its position on the ridge is approximate.',olives)
]

function notreDame(m:M){
  m.push(0,0,0,2.167)
  range(m,0,0,93,14.17,0,4,lime,0)
  range(m,40,22,30.46,13,pi/2,4,honey,0)
  range(m,-40,22,30.46,13,pi/2,4,buff,0)
  body(m,0,5.49,18.2,16.61,10.82,bone)
  m.push(0,0,10.97)
  for(let k=-1;k<=1;k++)windowBay(m,k*3.77,-.11,0,2.94,4.26,1.67,.22,cedar)
  for(let k=-1;k<=1;k++)windowBay(m,k*3.77,8.52,0,1.73,4.53,1.38,.23,glass,true)
  m.box(0,7.16,1.21,14,.41,2.86,honey)
  for(let k=-11;k<=11;k++)m.box(k*.58,7.86,2.56,.27,1.03,.27,bone)
  m.box(0,8.41,2.56,13.51,.14,.44,bone)
  m.pop()
  for(const s of sides){
    m.push(8.1*s,0,8.32)
    body(m,0,0,22.8,5.44,6.31,bone)
    for(let k=0;k<3;k++){
      windowBay(m,0,3.07+k*6.49,3.21,1.38,3.81,.92,.22,glass,true)
      m.box(0,8.54+k*6.49,0,5.62,.34,6.62,buff)
    }
    facades(m,4.52,4.52,()=>arcade(m,2,2.26,22.78,25.93,27.49,1.11,.68,.96,true))
    m.box(0,27.77,0,5.96,.4,5.96,honey)
    m.cylinder(0,29.69,0,0,3.26,3.43,8,lime,pi/8)
    cross(m,0,0,31.19,1.28)
    m.pop()
  }
  // Leave the gap between the towers open until the statue was lifted in 1904.
  m.pop()
}

function montefiore(m:M){
  // Unused mill, represented with a simple weathered cap. No conjectural modern sweeps.
  const previous=m.material
  m.material=14
  m.cylinder(0,4.52,0,3.24,4.11,14.42,18,buff)
  m.material=previous
  for(const [h,r] of [[1.27,3.97],[7.68,3.56],[11.5,3.45]])m.cylinder(0,h,0,r,r,.24,18,bone)
  m.cylinder(0,11.91,0,3.59,3.46,.31,18,cedar)
  dome(m,0,0,12.02,3.47,2.41,0x575756,16)
  for(const angle of [0,pi/2,pi,pi*1.5]){
    m.push(0,0,0,angle)
    panel(m,0,1,3.97,.84,1.23,cedar)
    panel(m,0,5.09,3.81,.79,1.12,glass)
    panel(m,0,9.12,3.45,.76,1.43,ebony)
    m.pop()
  }
}

// Wilson plots the row several dozen metres downslope. Give it its own grade.
function cottages(m:M){
  m.push(0,0,0,-pi/2+.045)
  body(m,0,0,5.21,109.4,8.91,honey,-6)
  hip(m,0,0,5.4,110.47,10.11,2.62,tile,.92)
  for(const s of sides){
    m.push(0,0,4.51*s,s<0?pi:0)
    for(let i=-12;i<=12;i++){
      const x=i*4.17
      windowBay(m,x,.17,.02,1.14,2.49,.86,.19,cedar,true)
      panel(m,x+1.45,1.13,.074,.87,1.68,glass)
      m.box(x-1.93,2.05,.37,.13,4.16,.19,iron)
      m.box(x,4.21,.44,4.19,.15,1.31,red,.16)
    }
    m.pop()
  }
  body(m,0,12.31,4.3,34.3,6.78,buff,-4)
  hip(m,0,12.31,4.53,35.41,7.82,1.84,tile,.85)
  for(let k=-4;k<=4;k++)windowBay(m,k*3.74,.14,15.78,1.16,2.28,.68,.16,k%3?glass:cedar)
  m.pop()
}

outskirts.push(
  at('notre-dame','Notre Dame de France',-489,-325,54,158,2.49,
    'The long pilgrims’ hospice stands across the street from the New Gate. Pilgrims have stayed here since 1888. The state of the upper works is uncertain.',notreDame),
  at('cottages','Mishkenot Sha’ananim',-576.8,662.3,10,154,1.04,
    'The long line of cottages lies downslope from the windmill. Its direction follows the 1865 survey. The roof finish is inferred.',cottages),
  at('montefiore','Windmill above the valley',-643.3,606.3,9,84,1.92,
    'The mill no longer worked. A stone row descends beside it above the Sultan’s Pool. The state of the cap is uncertain.',montefiore)
)
