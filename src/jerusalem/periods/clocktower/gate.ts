import type {M} from './stone.ts'
import {arcade,ashlar,at,body,bone,brass,buff,cedar,crown,dome,ebony,facades,glass,
  hip,honey,iron,lead,lime,panel,pi,red,sides,stone,tile,windowBay} from './stone.ts'

function dial(m:M,other:boolean){
  // The two time conventions are suggested by alternating faces. No time simulation.
  for(const [r,d,c] of [[.96,.07,buff],[.87,.11,bone],[.706,.15,iron],[.64,.16,0xe6d8b7]]){
    m.cylinder(0,0,d,r,r,.055,24,c,0,pi/2)
  }
  for(let k=0;k<12;k++){
    m.push(0,0,0,0,0,k*pi/6)
    m.box(0,.514,.207,k%3===0 ? .078 : .05,.171,.03,ebony)
    m.pop()
  }
  m.box(-.115,other ? -.102 : .102,.236,.06,.39,.034,ebony,0,0,other ? -.84 : .84)
  m.box(.166,.154,.234,.051,.5,.033,ebony,0,0,-.82)
  m.cylinder(0,0,.259,.074,.074,.04,10,brass,0,pi/2)
}

function clock(m:M){
  // Pale cut stone over the older rough ashlar, as in American Colony print 321.
  stone(m,0,0,-.36,1.08,4.32,4.32,bone)
  m.cylinder(0,1.46,0,2.34,3.06,.9,4,lime,pi/4)
  stone(m,0,0,1.88,10.93,3.27,3.27,bone)
  for(const [y,size,h,c] of [[1.85,3.65,.22,lime],[6.38,3.48,.19,buff],
    [10.28,3.66,.22,lime],[10.53,3.88,.23,bone],[10.78,3.76,.3,honey]]){
    m.box(0,y,0,size,h,size,c)
  }
  facades(m,3.27,3.27,(_,i)=>{
    // The clock rises in thin vertical panels. Each lancet has a pair of small shafts.
    windowBay(m,0,2.05,.075,1.34,3.14,1.07,.18,honey,true,bone,8)
    windowBay(m,0,2.18,.13,1.09,2.88,.84,.082,buff,true,bone)
    m.box(0,3.79,.166,.144,3.16,.108,cedar)
    for(let k=0;k<6;k++)m.box(0,2.43+k*.5,.232,.11,.11,.048,brass,0,0,pi/4)
    for(const side of sides){
      m.box(1.425*side,6.06,.038,.38,8.28,.24,lime)
      m.box(.64*side,3.65,.194,.14,3.26,.18,bone)
      m.box(.64*side,5.23,.2,.26,.22,.25,honey)
      m.box(.58*side,7.4,.063,.076,1.23,.061,ashlar)
      m.box(1.48*side,8.9,.103,.28,2.84,.33,bone)
      for(let k=0;k<6;k++)panel(m,1.42*side,6.54+k*.221,.184,.35,.067,buff)
    }
    m.push(0,8.91,.105)
    dial(m,i%2===1)
    m.pop()
    // Heavy corner corbels, central cartouche, crenellated coping and flagstaff sockets.
    for(const side of sides){
      m.box(side*1.58,10.19,.16,.31,.41,.43,buff,0,.34)
      m.box(side*1.57,10.66,.18,.39,.53,.34,bone)
      m.box(side*.93,11.08,.072,.3,.56,.36,bone)
      m.box(side*1.55,11.1,.102,.63,.71,.56,lime)
      m.box(side*1.55,11.52,.102,.33,.22,.4,bone)
    }
    m.box(0,11.01,.22,1.2,1.06,.28,bone)
    panel(m,0,10.56,.38,.97,.85,buff)
    m.cylinder(0,11,.41,.31,.31,.09,12,lime,0,pi/2)
    m.cylinder(0,11,.46,.215,.215,.06,10,brass,0,pi/2)
    m.box(0,11.55,.22,.68,.18,.32,lime)
    if(i%2===1)m.cylinder(1.05,12.14,1.02,.026,.047,3.17,6,iron)
  })
  m.cylinder(0,11.48,0,1,1,1.18,12,honey)
  m.cylinder(0,11.94,0,1.07,1.07,.16,12,iron)
  dome(m,0,0,12.03,1.01,.79,lead,12)
  crown(m,0,0,12.78,1.59)
}

function timberHouse(m:M){
  m.box(0,1.17,0,8.1,3.75,3.52,0xbeaa8e)
  m.box(0,4,0,6.7,2.79,3.36,0xd8c49e)
  m.box(0,2.91,0,8.32,.22,4.82,cedar)
  for(let k=0;k<10;k++)m.box(0,.23+k*.268,1.76,8.1,.048,.066,0x98806a)
  for(const i of [-1,0,1]){
    const x=i*2.42
    m.box(x,1.12,1.79,1.16,2.25,.12,cedar)
    m.box(x,1.18,1.89,.96,2.17,.09,ebony)
    m.box(x*.92,4,1.7,1.09,1.71,.12,cedar)
    m.box(x*.92,4,1.76,.89,1.57,.12,glass)
    m.box(x*.92,4,1.835,.07,1.57,.07,bone)
  }
  m.box(0,3.8,2.37,8,.083,.08,iron)
  for(let i=0;i<29;i++)m.box(i*.285-3.99,3.36,2.37,.039,.87,.043,iron)
  for(const s of sides){
    m.box(s*4,3.8,0,.07,.08,4.76,iron)
    for(let i=-7;i<=7;i++)m.box(s*4,3.36,i*.308,.043,.86,.043,iron)
    m.box(s*3.39,4.22,0,.095,1.63,1.38,glass)
  }
  m.box(0,5.12,2.21,7,.112,1.24,red,0,.18)
  // Gable end visible above the gallery, with a cut-out line along both eaves.
  for(const side of sides){
    m.tri([-3.35*side,5.37,side*1.68],[3.35*side,5.37,side*1.68],[0,6.95,side*1.68],bone)
    m.box(side*1.83,6.13,0,4.09,.18,4.14,tile,0,0,-side*.447)
    for(let i=0;i<14;i++){
      m.box(side*(.14+i*.266),6.82-i*.127,2.074,.143,.25,.128,bone,0,0,.71)
    }
  }
}

function sabil(m:M){
  m.cylinder(0,-.61,0,2.24,2.49,1.92,8,ashlar,pi/8)
  m.cylinder(0,.61,0,1.98,2.05,.6,8,lime,pi/8)
  for(let i=0;i<8;i++){
    m.push(0,0,0,pi*i/4)
    m.box(0,1.97,1.61,1.34,2.14,.14,glass)
    for(let j=-2;j<=2;j++)m.box(j*.217,1.94,1.697,.038,2.11,.047,brass)
    for(let j=1;j<4;j++)m.box(0,.89+j*.525,1.705,1.32,.048,.045,brass)
    stone(m,.712,1.61,.83,3.07,.27,.27,bone)
    m.pop()
  }
  for(let i=0;i<5;i++)m.cylinder(0,3.12+i*.19,0,2.07,2.07,.19,8,i%2?buff:bone,pi/8)
  m.cylinder(0,4.08,0,2.2,2.1,.2,8,honey,pi/8)
  dome(m,0,0,4.15,1.84,1.65,bone)
  crown(m,0,0,5.79,.78)
}

function lantern(m:M,x:number,z:number){
  m.cylinder(x,1.42,z,.059,.085,3.54,7,iron)
  m.cylinder(x,.21,z,.097,.18,.59,7,iron)
  m.cylinder(x,3.52,z,.282,.143,.67,4,0xe8c995,.7)
  m.cylinder(x,3.94,z,.04,.368,.28,4,iron,.7)
  m.cylinder(x,4.12,z,.013,.067,.16,6,iron)
}

function jaffa(m:M){
  // The control is the outer arch. The tower centre and the turn into the
  // city are about six metres further along the diagonal street.
  m.push(4.15,0,4.15,pi/4)
  stone(m,-4.6,0,-2.9,10.39,3.2,11.8,ashlar)
  // The sunlit jambs frame a shadowed return. Keep the L-shaped arch open in both directions.
  stone(m,.49,3.24,-1.4,7.29,6.88,.08,0x8b765d)
  stone(m,-3,-.29,-1.4,7.29,.08,7.12,0x786654)
  stone(m,2.66,-3.42,-1.24,7.29,1.47,.42,0x8e7657)
  stone(m,-.5,-.11,-1.33,.12,5.14,6.19,0x8a785f)
  for(let i=0;i<6;i++){
    const x=-5.96+i*.59
    const y=i%2 ? 8.08 : 4.43
    stone(m,x,-5.93,y,y+.49,.57,.12,i%2 ? honey : buff)
  }
  stone(m,1.57,4.57,-2.9,10.39,9.14,2.66,buff)
  stone(m,0,0,7.35,10.42,12.25,11.87,buff)
  m.push(0,0,-4.78,pi)
  arcade(m,1,5.03,-1.7,4.9,7.46,2.24,1.37,2.24,true,buff,12)
  m.box(0,7.78,1.19,1.94,.4,.17,lime)
  m.box(0,8.89,1.41,1.29,1.12,.8,honey)
  m.box(0,9.55,1.41,1.44,.21,.96,bone)
  hip(m,0,1.41,9.65,1.4,.94,.65,lime,0)
  m.pop()
  m.push(5.01,0,-.31,pi/2)
  arcade(m,1,5.61,-1.7,4.78,7.5,2.36,1.39,2.26,true,lime,10)
  m.pop()
  stone(m,4.62,-4.78,-2.9,10.39,3.04,2.26,buff)
  stone(m,8.45,-4.78,-2.9,9.49,4.62,2.29,honey)
  for(const s of sides){
    m.box(2.01*s,2.56,-5.97,.31,5.16,.25,honey)
    m.box(.49*s,8.2,-6.29,.165,.43,.43,ashlar,-.06)
  }
  for(let i=0;i<3;i++)m.box(6.6+1.83*i,9.88,-4.78,1.05,.82,.94,buff)
  facades(m,11.43,11.14,(_,i)=>{
    for(let k=-2;k<=2;k++){
      stone(m,k*2.47,0,10.35,11.19,1.31,.8,k%2?buff:honey)
    }
    if(i===3){
      for(const x of [-3.2,3.2]){
        m.cylinder(x,8.03,.5,.27,.27,.18,10,lime,0,pi/2)
      }
      windowBay(m,.2,3,.54,1.98,1.48,1.11,.12,ashlar,true)
    }
  })
  m.push(-3.24,10.41,2.81)
  clock(m)
  m.pop()
  m.push(-8.01,0,1,-pi/2)
  timberHouse(m)
  m.pop()
  // Small shops in the lee of the gate and the freestanding water pavilion.
  m.push(10,0,-7.75,pi)
  m.box(0,1.12,0,7.5,3.41,2.96,cedar)
  m.box(0,2.68,.73,8.3,.13,4.6,0x966c48,0,.14)
  for(let i=-1;i<=1;i++)panel(m,i*2.54,0,1.52,2.11,2.3,ebony)
  m.pop()
  m.pop()
  m.push(3,0,30.8)
  sabil(m)
  m.pop()
  // A narrow timber frontage along the north-west approach.
  m.push(-26.6,0,-30.8,-.76)
  body(m,0,0,7.02,18,7.4,lime)
  for(let k=-2;k<=2;k++){
    windowBay(m,k*3.44,.02,3.76,2.47,2.19,.97,.14,cedar)
    windowBay(m,k*3.44,3.78,3.74,1.21,1.94,.62,.17,glass)
    m.box(k*3.44,3.27,4.94,3.42,.13,2.49,0xb19572,0,.225)
    m.beam([k*3.44,2.98,6.01],[k*3.44,2.37,3.73],.067,iron)
  }
  m.box(0,3.72,4.28,18,.17,1.35,buff)
  m.box(0,4.6,4.91,18,.08,.08,iron)
  for(let i=-18;i<=18;i++)m.box(i*.494,4.19,4.91,.046,.81,.046,iron)
  hip(m,0,0,7.23,18.63,8,1.9,red)
  m.pop()
  lantern(m,-17.5,-4.3)
  lantern(m,18,-.8)
}

function shopBlock(m:M,w:number,d:number,bays:number){
  body(m,0,0,12.27,w,d,lime,-4.5)
  m.box(0,4.12,0,w+.42,.22,d+.42,buff)
  stone(m,0,d/2+.62,-1.62,.21,w+.17,1.26,bone)
  stone(m,-w/2-.64,.53,-1.62,.22,1.31,d+1.39,lime)
  m.box(0,8.1,0,w+.36,.24,d+.36,buff)
  facades(m,w,d,(width,face)=>{
    const n=face%2===1?Math.floor(d/3.45):bays
    const step=width/n
    for(let j=0;j<n;j++){
      const x=step*(j-(n-1)/2)
      windowBay(m,x,-.28,.02,2.28,2.68,.82,.18,j%2?ebony:cedar)
      for(const floor of [4.31,8.36]){
        windowBay(m,x,floor,0,1.33,2,.61,.17,glass)
        m.box(x,floor+.97,.05,.074,2,.095,bone)
        for(const s of sides){
          m.box(x+s*.973,floor+.96,.12,.42,1.95,.13,0x526465)
        }
      }
      if(face===0||face===3){
        const color=[0x9a623e,0xbfa882,0x738078][j%3]
        m.box(x,3.29,1.21,step-.11,.096,2.41,color,0,.24)
        m.box(x,2.89,2.35,step-.11,.27,.071,color)
        m.beam([x,3.01,2.3],[x,2.67,0],.067,iron)
        m.beam([x,4.07,1.1],[x,3.67,0],.086,iron)
        for(const edge of [-1,1]){
          const u=x+(step/2-.11)*edge
          m.beam([u,3.53,.16],[u,3.41,2.4],.053,iron)
          m.beam([u,3.53,.16],[u,2.91,2.4],.053,iron)
          m.beam([u,2.92,.16],[u,3.41,2.4],.053,iron)
        }
      }
    }
    if(face===0||face===3){
      for(const h of [4.18,8.18]){
        m.box(0,h,.68,width+.07,.135,1.44,buff)
        m.box(0,h+.96,1.35,width,.069,.077,iron)
        for(let i=1;i<4*n;i++)m.box(width*(i/(4*n)-.5),h+.537,1.35,.047,.89,.052,iron)
      }
    }
  })
  stone(m,0,0,12.29,12.77,w-.28,d-.28,honey)
  m.box(0,12.79,0,w-.97,.1,d-.97,ashlar)
}

function hotel(m:M){
  m.push(0,0,0,.073)
  shopBlock(m,28,15,8)
  m.pop()
  m.push(6,0,-15.8,.073)
  body(m,0,0,10.9,12,19,honey)
  m.pop()
  // Shorter frontage beyond the galleries in the photograph looking back to the clock.
  m.push(-31,0,5.51,.108)
  body(m,0,0,7.28,15.93,7.8,honey)
  facades(m,10.31,7.8,(width,i)=>{
    if(i===1||i===2)return
    for(const k of [-1,0,1]){
      const x=width*.297*k
      windowBay(m,x,.08,.09,1.95,2.09,.75,.139,cedar)
      m.box(x,5.41,.19,1.33,2.1,.45,bone)
      panel(m,x,4.59,.47,1.08,1.65,glass)
      m.box(x,5.41,.49,.06,1.65,.05,bone)
    }
    m.box(0,3.44,.51,width+.63,.2,1.4,buff)
  })
  hip(m,0,0,7.46,16.84,8.85,1.48,0x8b7963,.41)
  m.pop()
  lantern(m,-13,9)
  lantern(m,14,9)
}

function court(m:M){
  // Only the public skyline and broad courtyard envelope are represented.
  function wing(x:number,z:number,w:number,d:number,h:number,yaw=0){
    m.push(x,0,z,yaw)
    stone(m,0,0,-6,h,w,d,ashlar)
    m.box(0,h,0,w+.21,.27,d+.21,buff)
    // The broad older courses pick up a different colour at the corners.
    for(const s of sides){
      for(const q of sides){
        const a=s*(w/2-.67),b=q*(d/2-.62)
        for(let i=0;i<Math.floor(h/1.48);i++){
          const y=1.48*i+.36
          stone(m,a,b,y,y+.67,1.46,1.39,i%2 ? 0xbca381 : 0xae997c)
        }
      }
    }
    facades(m,w-.87,d-.87,(width)=>{
      const n=Math.floor(width/3)
      for(let j=0;j<n;j++)stone(m,(j-(n-1)/2)*width/n,0,h+.06,h+1.14,1.57,1.02,buff)
    })
    m.pop()
  }
  // Broad masses and the inner court after Wilson and the 1936 street sheet.
  wing(-27,-36,16,14,11,-.51)
  wing(-21,-27,13,15,10,.55)
  wing(4,-47,51,10,10,.43)
  wing(35,-44,20,21,14,.4)
  wing(35,-44,15,14,18,.4)
  wing(42,-18,11,37,10,.02)
  wing(31,8,17,27,10,.27)
  wing(19,25,15,14,9,.19)
  wing(0,27,27,10,8,-.12)
  wing(-15,38,13,19,11)
  wing(-27,43,20,10,8,-.07)
  wing(-34,15,10,52,10,.09)
  wing(-29,-14,14,13,10)
  m.push(-14,0,35)
  m.cylinder(0,14.1,0,1.68,2.03,12.8,12,honey)
  m.cylinder(0,20.55,0,2.52,1.68,1.49,12,bone)
  m.cylinder(0,21.6,0,2.52,2.52,.85,12,ashlar)
  m.cylinder(0,23.5,0,1.24,1.34,4,12,lime)
  m.cylinder(0,26.18,0,.22,1.48,1.84,12,lead)
  crown(m,0,0,27,1.58)
  m.pop()
}

export const gates=[
  at('jaffa','Jaffa Gate and the four dials',-327.4,41.2,15,74,-1.98,
    'The clock stands on the gate. Below it, a separate road beside the arched passage passes a domed fountain. Tower dates differ by a year, 1907 or 1908.',jaffa),
  at('hotel','Grand New Hotel frontage',-249,15,22,78,-.62,
    'An arcaded ground floor, fabric shades and projecting iron balconies face David Street. The exact shop widths are inferred.',hotel),
  at('court','Courtyard by the west gate',-278,103,48,179,-.98,
    'The old masonry and a slender minaret rise south of the approach. The outline simplifies the different building phases.',court)
]
