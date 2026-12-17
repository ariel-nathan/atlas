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

function shopBlock(m:M,w:number,d:number,bays:number){
  body(m,0,0,12.27,w,d,0xe6d6b4,-4.5)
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
      // October clearance exposed new pale walls along David Street.
      if(face===0||face===3){
        for(const edge of sides)m.box(x+edge*1.28,1.32,.143,.128,3.09,.206,bone)
        m.box(x,3.49,.132,2.79,.183,.27,0xeadbbd)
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
  // Shorter frontage beyond the galleries in Schick’s entrance plan.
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
  at('hotel','Grand New Hotel frontage',-249,15,22,78,-.62,
    'Projecting iron balconies face David Street. Shop shades were taken down and the frontages whitewashed for the October visit. Bay widths are inferred.',hotel),
  at('court','Courtyard by the west gate',-278,103,48,179,-.98,
    'The old masonry and a slender minaret rise south of the approach. The outline simplifies the different building phases.',court)
]
