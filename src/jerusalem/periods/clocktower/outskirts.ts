import type {M} from './stone.ts'
import {arcade,ashlar,at,body,bone,brass,buff,cedar,cross,dome,drum,ebony,facades,glass,
  hip,honey,iron,lead,lime,panel,pi,red,sides,stone,tau,tile,turn,windowBay,zinc} from './stone.ts'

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

function station(m:M){
  // The Schick sheet puts the passenger range east of the track. No Mandate gables.
  m.push(0,0,0,.036)
  stone(m,0,0,-2.36,.42,17.9,61.1,ashlar)
  body(m,0,0,10.49,12.03,11.57,lime,-.4)
  m.box(0,5.19,0,12.46,.31,11.92,buff)
  for(const s of sides){
    body(m,0,s*11.92,5.63,11.91,12.37,honey,-.57)
    m.push(s*6.06,0,0,s*pi/2)
    for(let i=-4;i<=4;i++){
      const x=i*3.95
      windowBay(m,x,.46,0,2.04,2.84,1.02,.21,ebony)
      m.box(x,1.88,.07,.067,2.79,.1,cedar)
      m.box(x,3.31,.066,2.01,.069,.12,buff)
      for(const dir of sides)m.box(x+dir*1.22,1.92,.077,.36,2.79,.13,0x576865)
    }
    for(const x of [-3.63,0,3.63]){
      m.box(x,7.61,.05,1.79,2.77,.27,bone)
      m.box(x,7.61,.21,1.42,2.48,.082,glass)
      m.box(x,7.61,.277,.067,2.5,.082,cedar)
      for(const dir of sides){
        m.box(x+dir*1.16,7.61,.21,.61,2.54,.18,0x47554e)
        for(let j=0;j<6;j++)panel(m,x+dir*1.16,6.58+j*.393,.307,.55,.05,0x384940)
      }
    }
    m.pop()
    m.push(0,0,s*5.8,s<0?pi:0)
    windowBay(m,0,5.86,0,1.37,2.47,.41,.13,glass)
    // Two plaques are left unlettered.
    for(const side of sides){
      m.box(2.42*side,9.27,.083,4.18,.7,.09,bone)
      panel(m,2.42*side,9.1,.145,3.7,.31,0x99876b)
    }
    m.pop()
    m.push(0,0,s*18.14,s<0?pi:0)
    for(const k of [-3.59,0,3.59])windowBay(m,k,.92,0,1.43,2.37,.71,.15,glass)
    m.pop()
    for(let i=0;i<4;i++){
      const z=s*(18.4+i*3.61)
      m.cylinder(-7.01,2.17,z,.07,.114,3.47,7,iron)
      m.cylinder(-7.01,4.09,z,.249,.103,.49,6,0xe4cf9f)
      m.cylinder(-7.01,4.42,z,.036,.296,.19,6,iron)
    }
  }
  m.pop()
  // Small turntable and stock shed. Rails beyond the apron are traces in the terrain plan.
  m.cylinder(-26,.045,-20,6.82,7.15,.27,24,ashlar)
  m.cylinder(-26,.24,-20,6.34,6.34,.16,24,iron)
  m.box(-26,.42,-20,2.86,.28,12.28,cedar)
  for(const s of sides)m.box(-26+s*.5,.58,-20,.086,.12,12.54,zinc)
  m.push(10,0,47,.084)
  body(m,0,0,4.53,9.19,19.32,buff)
  m.push(0,0,0,pi/2)
  hip(m,0,0,4.78,20,10.07,2.24,red,.91)
  for(let i=-1;i<=1;i++)panel(m,i*5.5,.09,4.66,3.37,3.8,cedar)
  m.pop().pop()
}

function dormition(m:M){
  m.push(0,0,0,.031)
  // The central rotunda is surrounded by lower chapels, with four steep corner caps.
  m.cylinder(0,4.41,0,15.15,15.15,17.12,24,honey)
  m.cylinder(0,13.11,0,15.73,15.51,.69,24,buff)
  m.cylinder(0,14.72,0,12.83,15.53,2.86,24,lead)
  drum(m,0,0,15.83,9.6,12.64,lime,16,2)
  for(let i=0;i<16;i++){
    m.push(0,0,0,tau*i/16)
    m.box(2.42,20.58,12.14,.37,9.12,.65,buff)
    m.box(0,24.16,12.33,4.95,.21,.62,bone)
    if(i%4===0){
      m.cylinder(0,4.53,14.19,4.26,4.26,13.97,10,lime)
      m.cylinder(0,12.58,14.19,.26,4.55,2.55,10,lead)
      for(const a of [-.8,0,.8]){
        m.push(0,0,14.19,a)
        windowBay(m,0,5.2,4.3,1.21,3.97,.69,.22,glass)
        m.pop()
      }
    }
    m.pop()
  }
  m.cylinder(0,25.58,0,13.48,12.73,.81,24,bone)
  m.cylinder(0,26.46,0,12.42,13.72,.99,24,zinc)
  m.cylinder(0,32.61,0,.29,12.49,11.4,24,lead)
  for(let i=0;i<12;i++){
    m.push(0,0,0,tau*i/12)
    m.beam([0,26.87,12.65],[0,38.33,.21],.103,zinc)
    m.pop()
  }
  cross(m,0,0,38,2.38)
  for(const sx of sides)for(const sz of sides){
    const x=sx*10.41,z=sz*10.41
    m.cylinder(x,8.69,z,2.49,2.65,24,8,buff,pi/8)
    drum(m,x,z,20.69,4.28,2.58,lime,8)
    m.cylinder(x,27.86,z,.064,2.98,5.69,8,lead,pi/8)
    m.sphere(x,30.82,z,.24,.24,.24,brass,6)
  }
  // A distinct square campanile, clear of the central roof.
  m.push(23,0,18)
  body(m,0,0,29.73,8.1,8.1,honey)
  for(const h of [9.2,18.31,22,28.73])m.box(0,h,0,8.64,.31,8.64,bone)
  facades(m,8.12,8.12,()=>{
    for(const s of sides){
      m.box(3.68*s,14,.13,.68,28.23,.53,buff)
      windowBay(m,1.31*s,11.39,.09,1.11,3.64,.58,.13,glass)
    }
    m.cylinder(0,25.36,.071,1.51,1.51,.33,16,ashlar,0,pi/2)
    m.cylinder(0,25.36,.27,1.27,1.27,.17,16,bone,0,pi/2)
    m.box(-.38,25.63,.41,.094,1.06,.13,iron,0,0,.947)
    m.box(.24,25.11,.41,.103,.76,.13,iron,0,0,.79)
  })
  facades(m,6.61,6.61,()=>{
    arcade(m,3,2.2,29.72,33.45,35.17,.94,.64,1.53)
  })
  m.box(0,35.45,0,8.96,.54,8.96,bone)
  hip(m,0,0,35.78,9.42,9.42,3.73,lead,0)
  m.cylinder(0,38.83,0,2.22,2.42,3.78,8,lime)
  m.cylinder(0,43.21,0,.08,2.58,5.25,8,lead)
  m.cylinder(0,46.44,0,.059,.081,1.63,6,iron)
  m.box(0,47.17,0,1.17,.48,.21,brass,0,0,.24)
  m.pop()
  range(m,-17,25.45,39,10.81,0,3,lime,red)
  range(m,-31,8.67,24,10.8,pi/2,2,honey,tile)
  m.pop()
}

function augusta(m:M){
  // Long hospice range, projecting end wings and a steep church roof beside the tower.
  m.push(0,0,0,.214)
  range(m,4,-22,82,15,0,3,lime,red)
  range(m,-32,3,60,14,pi/2,3,honey,red)
  range(m,40,2,59,15,pi/2,3,buff,tile)
  range(m,8,24,39.8,13.8,0,2,lime,red)
  body(m,-8,22,18.7,31,17,honey)
  hip(m,-8,22,18.92,32.19,18.24,7.97,red,.99)
  m.cylinder(8.01,5.29,22,7.77,7.77,15.86,16,buff)
  m.cylinder(8.01,16.06,22,.1,8.19,5.86,16,red)
  for(let k=-2;k<=2;k++)windowBay(m,-9+k*5,5.28,30.57,2.19,6.13,1.22,.36,glass)
  m.push(-32,0,33.04)
  windowBay(m,0,.16,.021,3.42,4.01,1.91,.4,cedar)
  windowBay(m,0,6.61,.061,6.51,3.59,3.33,.46,glass)
  for(let i=-2;i<=2;i++)m.box(i*1.07,9,.193,.157,5.35,.21,bone)
  m.pop()
  m.push(-24,0,29)
  body(m,0,0,40.79,11.21,11.21,buff,-4.29)
  facades(m,11.21,11.21,()=>{
    for(let j=-1;j<=1;j++)windowBay(m,j*1.7,29.82,.043,1.06,5.65,.58,.14,glass)
    for(const s of sides)m.box(s*4.94,20,.02,.94,40,.34,lime)
  })
  facades(m,9.23,9.23,()=>arcade(m,4,2.31,40.72,43.52,45.16,.92,.72,1.86))
  m.box(0,45.56,0,12.35,.8,12.35,lime)
  hip(m,0,0,46.04,13.19,13.19,4.13,red,0)
  body(m,0,0,51.28,7.36,7.36,honey,47.64)
  facades(m,7.37,7.37,()=>{
    for(const j of [-2,-1,0,1,2])panel(m,1.25*j,49.41,.076,.74,1.45,glass)
  })
  hip(m,0,0,51.54,9.62,9.62,6.05,red,0)
  cross(m,0,0,57.49,2.71)
  m.pop().pop()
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
  at('station','Jaffa railway terminus',-600,1116.5,36,114,-1.02,
    'Opened in 1892, the station still has a flat parapet and low side wings. Its platform and turntable follow an early glass negative.',station),
  at('dormition','Dormition on Mount Zion',-187,532,35,146,-.91,
    'A conical roof, four turrets and a separate bell tower shape the southern skyline. The church was completed in 1910.',dormition),
  at('augusta','Augusta Victoria hospice',1743,-1061,51,209,.39,
    'The hospice and church were dedicated in 1910. Work continued into 1914, so only the principal ranges are shown.',augusta),
  at('trinity','Trinity Cathedral',-770,-505,26,94,-1.09,
    'Dedicated in 1872, the domed church stands among the courts and hostels of the Russian compound.',trinity),
  at('magdalene','St Mary Magdalene',934,-211,14,77,-.97,
    'Seven domes rise above the slope east of Gethsemane. Their finishes are inferred.',magdalene),
  at('ascension','Ascension bell tower',1526,-219,28,196,-.52,
    'The Russian convent tower at al-Tur is a separate landmark from the new German hospice farther north. Its position on the ridge is approximate.',olives)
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
  // Stepped pedestal and a simplified silhouette for the high rooftop ornament.
  m.box(0,18.97,7.34,8.81,1.66,6.53,lime)
  m.box(0,20.51,7.34,5.67,1.47,4.76,buff)
  m.cylinder(0,23.52,7.34,1.03,1.87,4.65,8,bone)
  m.cylinder(0,26.32,7.34,.54,1.32,1.19,8,lime)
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
    'The long pilgrims’ hospice stands across the street from the New Gate. Its paired towers and rooftop ornament are simplified.',notreDame),
  at('cottages','Mishkenot Sha’ananim',-576.8,662.3,10,154,1.04,
    'The long line of cottages lies downslope from the windmill. Its direction follows the 1865 survey. The roof finish is inferred.',cottages),
  at('montefiore','Windmill above the valley',-643.3,606.3,9,84,1.92,
    'The mill no longer worked. A stone row descends beside it above the Sultan’s Pool. The state of the cap is uncertain.',montefiore)
)

/** A small illustrative group. The archival account distinguishes these timber
 * houses from the much denser limestone districts closer to the centre. */
function plots(m:M){
  m.push(0,0,0,-.232)
  for(const [x,z,yaw,w,d,colour] of [
    [-10,-7,.09,7.26,5.52,0x9d8164],[6,-9,-.04,7.7,5.26,0xb39673],
    [-6,8,pi-.13,6.49,4.87,0xa28b77],[12,11,pi-.02,7.2,5.02,0xab8e66]
  ]){
    m.push(x,0,z,yaw)
    stone(m,0,0,-2.87,.56,w+.39,d+.41,buff)
    m.box(0,1.96,0,w,2.87,d,colour)
    facades(m,w,d,(width,i)=>{
      for(let j=0;j<=10;j++)panel(m,0,.6+.27*j,.022,width,.032,0x816750)
      for(const s of sides){
        m.box(s*(width/2-.03),2,.033,.13,3.01,.13,cedar)
        if(i%2===0){
          m.box(s*width*.292,2,.079,1.04,1.27,.11,cedar)
          panel(m,s*width*.292,1.458,.159,.87,1.08,glass)
          m.box(s*width*.292,2,.167,.043,1.07,.047,lime)
        }
      }
    })
    m.box(0,1.6,d/2+.086,1.13,2.15,.143,cedar)
    for(let i=0;i<3;i++)stone(m,0,d/2+.21+.34*i,-.93,.55-.18*i,1.44,.36,honey)
    hip(m,0,0,3.46,w+.77,d+.83,1.73,0x806757,.97)
    m.pop()
  }
  m.pop()
}

outskirts.push(
  at('plots','Givat Shaul garden plots',-3698,-1266,24,69,.57,
    'Small timber houses appeared on the western ridge from about 1910. Their grouping and exact site are conjectural.',plots)
)
