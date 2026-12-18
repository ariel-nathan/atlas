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
  stone(m,0,0,1.88,10.88,3.27,3.27,bone)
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
    // Seat both staffs inside the coping instead of floating outside it.
    if(i%2===1)m.cylinder(1,12.14,.148,.026,.047,3.17,6,iron)
  })
  m.cylinder(0,11.48,0,1,1,1.18,12,honey)
  m.cylinder(0,11.94,0,1.07,1.07,.16,12,iron)
  dome(m,0,0,12.03,1.01,.79,lead,12)
  crown(m,0,0,12.78,1.59)
}

function timberHouse(m:M){
  m.box(0,1.17,0,8.1,3.75,3.52,0xbeaa8e)
  m.box(0,4,0,6.7,2.74,3.36,0xd8c49e)
  m.box(0,2.91,0,8.32,.22,4.82,cedar)
  for(let k=0;k<10;k++)m.box(0,.23+k*.268,1.76,8.06,.048,.066,0x98806a)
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
  // Recess the side wall 25 mm behind the arcade jamb at z = -5.90.
  // Keep the back face at +5.90 and the full width of the turning passage.
  stone(m,-4.6,.0125,-2.9,10.39,3.2,11.775,ashlar)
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

// Five principal bays and a cut corner in matpc.06539 (1900–1907).
// The central lintel spans a passage between the two rear wings.
function hotel(m:M){
  const chalk=0xe9dbbd,shutter=0xc6c1a8,rail=0x746752
  m.push(0,0,0,.09)
  // The rear court flares slightly at the northern end.
  for(const s of sides){
    const w=s<0?12.8:8.38,d=s<0?14.4:18.2
    m.push(s*(w/2+1.98)+.22,0,-3.3-d/2)
    body(m,0,0,12.93,w,d,honey)
    m.push(s*w/2,0,0,s*pi/2)
    for(let k=0;k<4;k++){
      const x=(k-1.5)*3.43
      // The side shop thresholds climb with the lanes. The cornice
      // and upper windows stay level with those on the main façade.
      const sill=(s<0?[1.09,.64,.29,.12]:[.12,.32,.94,1.19])[k]
      windowBay(m,x,sill,0,2.23,2.76-sill*.65,.69,.16,cedar)
      m.box(x,sill-.23,.18,2.61,.46,.39,buff)
      m.box(x,sill,.18,2.64,.085,.44,bone)
      for(const y of [4.78,9.07]){
        panel(m,x,y,.013,1.52,2.51,chalk)
        panel(m,x,y+.14,.027,1.23,2.23,glass)
        panel(m,x,y+.17,.04,.063,2.18,bone)
        m.box(x,y-.06,.23,1.84,.14,.63,buff)
      }
    }
    m.pop()
    m.push(-s*w/2,0,0,-s*pi/2)
    for(const x of [-4,0,4]){
      windowBay(m,x,.16,.043,1.57,2.24,.701,.19,cedar)
      panel(m,x,.58,.098,1.24,1.8,ebony)
      for(const y of [5.12,9.37])windowBay(m,x,y,.024,1.23,1.61,.58,.14,glass)
    }
    m.pop().pop()
  }
  m.push(.22,0,4.88)
  for(const s of sides)stone(m,5.86*s,-4.09,-3,13.7,8.36,8.18,0xe3cda9)
  stone(m,0,-4.09,4.21,13.7,3.36,8.18,chalk)
  stone(m,-11.26,-5.31,-3,13.7,2.44,5.74,lime)
  m.material=14
  m.tri([-12.48,13.7,-2.44],[-10.04,13.7,0],[-10.04,13.7,-2.44],lime)
  m.material=0

  function balcony(x:number,y:number,w:number){
    m.box(x,y,.42,w+.13,.132,.99,bone)
    m.box(x,y+.962,.861,w,.062,.055,rail)
    for(const s of sides)m.box(x+s*w/2,y+.959,.442,.048,.053,.86,rail)
    for(let i=-3;i<=3;i++)m.box(x+i*w/6,y+.504,.861,.046,.873,.044,rail)
  }
  for(const y of [4.4,8.95,13.57]){
    m.box(0,y,.093,20.21,.194,.38,bone)
    m.box(0,y-.21,.064,20.18,.155,.28,buff)
  }
  // Paired columns and plinths frame the entrance and its upper galleries.
  for(const y of [0,4.48,9.03]){
    for(const s of sides){
      for(const dx of [0,.52]){
        const x=(1.77+dx)*s
        m.box(x,y+.43,.36,.532,1.03,.63,buff)
        m.cylinder(x,y+2.52,.36,.183,.219,3.19,7,bone)
        m.box(x,y+4.11,.36,.572,.27,.65,chalk)
      }
    }
    m.box(0,y+4.253,.348,5.21,.257,.786,bone)
    if(y>0){
      for(const s of sides)windowBay(m,.619*s,y+.04,.03,1.08,2.64,.55,.133,glass)
      balcony(0,y,2.98)
    }
  }
  for(const x of [-8.08,-4.41,4.41,8.08]){
    panel(m,x,.027,.047,2.88,3.5,cedar)
    panel(m,x,.65,.067,2.59,2.61,ebony)
    m.box(x,1.93,.092,.072,2.61,.078,shutter)
    m.box(x,3.68,.185,2.97,.482,.186,0x5e4733)
    for(const y of [4.48,9.03]){
      panel(m,x,y,.053,2.46,3.04,bone)
      panel(m,x,y+.12,.078,2.04,2.74,glass)
      for(const s of sides){
        panel(m,x+s*.802,y+.13,.095,.509,2.64,shutter)
        for(let i=0;i<6;i++)panel(m,x+s*.802,y+.89+i*.28,.116,.48,.03,0x85795e)
      }
      panel(m,x,y+.19,.105,.072,2.68,bone)
      m.box(x,y+3.13,.129,2.72,.159,.43,lime)
      balcony(x,y,2.63)
    }
    // Two shades appear in matpc.06539. Their use at all four bays in 1912 is inferred.
    const fabric=x<0?0xebddb9:0xdccbaa
    m.box(x,2.98,1.11,3.04,.073,2.24,fabric,0,.357)
    m.box(x,2.48,2.137,3.04,.265,.067,fabric)
    for(const side of sides)m.beam([x+1.49*side,2.6,2.14],[x+1.49*side,2.01,.11],.051,iron)
  }
  for(const side of sides)m.box(side*6.19,8.21,.164,6.52,.757,.17,0x594838)
  m.box(0,8.24,.773,3.83,.684,.19,cedar)
  // The diagonal window bay, visible from the gate.
  m.push(-11.26,0,-1.22,-pi/4)
  m.material=14
  panel(m,0,-3,0,2.44*Math.SQRT2,16.7,honey)
  m.material=0
  for(const y of [0,4.48,9.03]){
    windowBay(m,0,y+.12,.032,1.5,2.31,.75,.213,y?glass:cedar)
    if(y)balcony(0,y,2.14)
    m.box(0,y+4.25,.085,3.56,.17,.294,bone)
  }
  m.pop()
  m.push(-12.48,0,-5.31,-pi/2)
  windowBay(m,0,0,.038,2.67,2.61,.83,.18,cedar)
  for(const y of [4.48,9.03]){
    panel(m,0,y,.024,2.41,3.06,bone)
    panel(m,0,y+.156,.04,2.02,2.73,glass)
    for(const side of sides)panel(m,.781*side,y+.16,.06,.482,2.68,shutter)
    balcony(0,y,2.704)
  }
  m.pop()
  // Corner urns, low iron railing and the slender poles over the roof.
  m.box(0,14.46,-.21,20.06,.052,.046,iron)
  for(let j=0;j<6;j++){
    const x=(j-2.5)*3.91
    m.box(x,14.09,-.21,.48,.95,.52,lime)
    m.box(x,14.62,-.21,.617,.127,.636,bone)
    m.cylinder(x,14.86,-.21,.24,.083,.351,7,lime)
    m.cylinder(x,15.1,-.21,.065,.262,.21,7,bone)
    if(j<5){
      m.cylinder(x+1.96,15.37,-.29,.021,.043,j===2?5.39:3.79,5,iron)
      for(let i=1;i<6;i++)m.box(x+i*.653,14.104,-.21,.036,.715,.04,rail)
    }
  }
  m.pop().pop()
  // Narrower range across the street rising beside the hotel.
  m.push(24.19,0,-8.2,.185)
  body(m,0,0,11.19,10.36,26.48,honey)
  facades(m,10.36,26.48,(width,i)=>{
    if(i===1||i===2)return
    const n=i===0?3:7
    for(let j=0;j<n;j++){
      const x=width*((j+.5)/n-.5)
      windowBay(m,x,.1,.02,2.06,2.38,.81,.16,cedar)
      for(const y of [4.07,7.42]){
        panel(m,x,y,.02,1.63,2.32,bone)
        panel(m,x,y+.17,.04,1.32,2.02,glass)
        m.box(x,y-.07,.18,1.89,.14,.51,lime)
      }
    }
  })
  m.pop()
  lantern(m,-10.5,9.61)
  lantern(m,8.9,8.7)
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
  at('hotel','Grand New Hotel frontage',-278,20,17,65,-.62,
    'Baedeker lists Vester and Boulos Meo at the hotel. An earlier photograph shows two canvas shades. Extending them over all four shops in 1912 is an estimate.',hotel),
  at('court','Courtyard by the west gate',-278,103,48,179,-.98,
    'The old masonry and a slender minaret rise south of the approach. The outline simplifies the different building phases.',court)
]
