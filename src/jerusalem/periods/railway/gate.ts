import type {M} from './stone.ts'
import {arcade,ashlar,at,body,bone,buff,cedar,crown,ebony,facades,glass,
  hip,honey,iron,lead,lime,panel,pi,red,sides,stone,windowBay} from './stone.ts'

function timberKiosk(m:M){
  // Low boards and shuttered stalls in the last views before the cutting.
  m.box(0,1.15,0,7.93,3.47,3.39,0xb7956f)
  m.box(0,2.92,.31,8.34,.22,4.36,cedar)
  for(let k=0;k<10;k++)m.box(0,.23+k*.251,1.71,7.97,.04,.063,0x967a5c)
  for(const x of [-2.46,0,2.46]){
    m.box(x,1.14,1.79,1.32,2.43,.12,cedar)
    m.box(x,1.19,1.89,1.14,2.24,.091,ebony)
    for(const s of sides)m.box(x+.89*s,1.25,1.81,.477,2.22,.09,0x675441)
  }
  for(const s of sides)m.beam([s*3.56,2.82,2.37],[s*3.56,2.12,1.77],.113,cedar)
  m.box(0,3.04,.25,8.28,.131,4.37,0x91755a)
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
  m.push(-8.01,0,1,-pi/2)
  timberKiosk(m)
  m.pop()
  // Small shops in the lee of the arch.
  m.push(10,0,-7.75,pi)
  m.box(0,1.12,0,7.5,3.41,2.96,cedar)
  m.box(0,2.68,.73,8.3,.13,4.6,0x966c48,0,.14)
  for(let i=-1;i<=1;i++)panel(m,i*2.54,0,1.52,2.11,2.3,ebony)
  m.pop()
  m.pop()
  // Fill retained by a low limestone parapet along the outside of the bend.
  // It follows the northern lip of the residual ditch, as in Schick's plan.
  // Pick up the descent toward the Bethlehem road, with extra foundation depth
  // at the southwest corner where the shared 10 m terrain bends into the valley.
  const rim=[[-26,34,-4.17],[-19.5,32.7,-2.83],[-13,31.4,-.951],[-9,29.09,-.2],[-4,26.2,0],
    [5.1,24.26,0],[12.8,18.95,0],[16.7,16.27,0]]
  for(let i=1;i<rim.length;i++){
    const [x,z,h]=rim[i-1],[u,v,g]=rim[i]
    const length=Math.hypot(x-u,z-v),n=Math.ceil(length/1.17),w=length/n
    m.push(x,0,z,Math.atan2(z-v,u-x))
    for(let j=0;j<n;j++){
      const y=h+(g-h)*(j+.5)/n,dx=w*(j+.5)
      stone(m,dx,0,y-2.65,y+.762,w+.018,1.02,j%2?ashlar:buff)
      m.box(dx,y+.851,0,w-.01,.187,1.13,bone)
    }
    m.pop()
  }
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
    // Schick records bare shop fronts after the October clearance.
    m.box(x,3.37,.148,2.92,.087,.265,bone)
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
  wing(-29,-35.7,15.51,13.78,11,-.567)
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
  at('jaffa','Jaffa Gate and the new road',-327.4,41.2,15,74,-1.98,
    'The Ottoman gate still turns at a right angle. Carriages now pass alongside, across a partly filled ditch. The new opening is just weeks old.',jaffa),
  at('hotel','Grand New Hotel frontage',-278,20,17,65,-.62,
    'Paired columns frame a passage under the five-bay hotel. Shop shades were taken down and frontages whitewashed for the October visit. Heights are estimated.',hotel),
  at('court','Courtyard by the west gate',-278,103,48,179,-.98,
    'The old masonry and a slender minaret rise south of the approach. The outline simplifies the different building phases.',court)
]
