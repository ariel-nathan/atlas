import type {M} from './stone.ts'
import {arcade,ashlar,at,body,bone,brass,buff,cedar,cross,crown,dome,drum,ebony,facades,glass,
  hip,honey,iron,lead,lime,panel,pi,sides,stone,turn,windowBay,zinc} from './stone.ts'

function portal(m:M,x:number,closed:boolean){
  m.push(x,0,0)
  for(let i=0;i<3;i++){
    const z=.09+i*.16
    windowBay(m,0,.07,z,4.13-.48*i,3.92,2.72-.29*i,.22,i===2?buff:ashlar,true,i%2?buff:bone,10)
    windowBay(m,0,8.19,z,4.16-.46*i,3.14,2.49-.27*i,.19,ashlar,true,bone,10)
    for(const side of sides){
      const dx=side*(2.017-.231*i)
      for(const [b,h] of [[.04,3.86],[8.17,3.09]]){
        m.cylinder(dx,b+h/2,z+.18,.131,.156,h,8,i===1?honey:bone)
        m.box(dx,b+h,z+.18,.38,.29,.38,i===1?ashlar:honey)
        m.box(dx,b+.19,z+.18,.39,.38,.39,buff)
      }
    }
  }
  windowBay(m,0,8.85,.58,1.27,2.13,1.11,.139,glass,true,lime)
  for(let i=0;i<5;i++)panel(m,i*.24-.48,8.9,.649,.033,2.45,iron)
  for(const y of [9.87,10.81])panel(m,0,y,.66,1.27,.065,bronze)
  m.box(0,8.12,.49,3.78,.31,.826,bone)
  m.box(0,4.11,.57,3.04,.46,.35,bone)
  for(let i=0;i<10;i++)m.box((i-4.5)*.291,4.15,.764,.137,.137,.086,buff,0,0,pi/4)
  if(closed){
    stone(m,0,.49,.01,3.89,2.83,.27,ashlar)
    // Ladder on the upper ledge, depicted in the period photograph.
    for(const s of sides)m.beam([s*.26,8.24,.93],[s*.26,10.75,.684],.061,cedar)
    for(let j=0;j<9;j++)m.box(0,8.43+j*.273,.907-j*.027,.61,.047,.064,cedar)
  }else{
    panel(m,0,-.1,.57,2.79,3.99,0x302e28)
    m.box(-.691,1.9,.66,1.37,3.87,.145,cedar)
    for(let i=0;i<5;i++)for(const j of [0,1]){
      m.box(-1.02+j*.643,.414+i*.75,.75,.529,.59,.09,0x583e2f)
      m.box(-1.02+j*.643,.414+i*.75,.805,.362,.427,.05,cedar)
    }
  }
  m.pop()
}
const bronze=0x806540

function holy(m:M){
  m.push(0,0,0,.079)
  // Western rotunda and the eastern, smaller dome above the Greek choir.
  m.cylinder(-15,5,-3,18.7,18.7,17,24,ashlar)
  m.cylinder(-15,13.65,-3,18.97,18.97,.39,24,bone)
  m.cylinder(-15,15.18,-3,11.67,18.77,2.91,24,buff)
  drum(m,-15,-3,16.31,7.23,11.19,honey,18)
  const rings:[number,number][]=[[23.49,11.31],[24.01,11.39],[26.52,10.94],[29.08,9.63],
    [31.18,7.27],[32.49,4.62],[32.93,2.48]]
  turn(m,-15,-3,rings,24,lead)
  m.cylinder(-15,33.06,-3,2.54,2.55,.49,16,brass)
  m.cylinder(-15,33.63,-3,1.81,2.38,.71,16,0x98a5a8)
  cross(m,-15,-3,33.97,2.22,iron)
  body(m,8,-2,15.87,24,29.32,buff)
  m.cylinder(20.04,5.66,-1,10.69,10.69,14.84,16,lime)
  dome(m,20.04,-1,13.07,10.56,2.72,ashlar,16)
  drum(m,8,-1,15.89,5.11,8.12,lime,12)
  dome(m,8,-1,21.12,8.23,7.37,0xb2aa96,20)
  cross(m,8,-1,28.41,2.69,iron)
  for(const x of [-26,-13,1,14]){
    body(m,x,-21,10,14,9.9,honey)
    dome(m,x,-21,10.24,3.63,1.44,buff,8)
  }
  // Terrace chapel, partly walled facade and stone parvis.
  stone(m,0,24,-2.76,.013,24,19,0xcab693)
  body(m,0,11.6,15.33,16,9.41,lime)
  m.push(0,0,16.34)
  m.box(0,7.63,.04,16.32,.26,.49,honey)
  portal(m,-2.41,false)
  portal(m,2.41,true)
  windowBay(m,6.18,9.59,.023,1.24,1.87,1.09,.19,glass,true)
  m.box(0,15.97,.11,16.26,.053,.058,iron)
  for(let i=-16;i<=16;i++)m.box(.49*i,15.68,.071,.037,.61,.048,iron)
  m.pop()
  body(m,9.63,18.67,7.87,5.39,5.5,honey)
  windowBay(m,9.63,.07,21.46,2.17,2.53,1.15,.166,cedar,true)
  windowBay(m,9.63,4.18,21.46,2.6,1.67,1.16,.236,glass,true)
  drum(m,9.68,18.67,7.98,1.23,2,lime,8,0)
  dome(m,9.68,18.67,9.22,2.13,2.02,zinc,12)
  cross(m,9.68,18.67,11.18,1.1,iron)
  for(let i=0;i<17;i++){
    const top=3.75-.22*i
    m.box(6.05,top/2,17.74+i*.346,1.87,top,.36,i%2?lime:buff)
  }
  // The short belfry retains a pair of round-headed openings on each face.
  m.push(-12.86,0,16.1)
  body(m,0,0,16.83,9.72,10.09,honey)
  m.box(0,8.38,0,9.98,.32,10.29,bone)
  facades(m,8.14,8.14,()=>{
    m.push(0,0,0)
    arcade(m,2,3.51,16.82,20.29,22.19,1.49,1.01,1.62,false,buff)
    m.pop()
  })
  m.box(0,22.44,0,10.11,.47,10.11,lime)
  hip(m,0,0,22.72,9.72,9.72,1.51,ashlar,0)
  m.pop()
  // Low domed roof of the eastern complex.
  body(m,22.87,13.73,8.67,15.74,14.55,honey)
  for(const x of [18.49,25.48])for(const z of [10.1,16.73])dome(m,x,z,8.78,3.25,1.65,lime,8)
  m.pop()
}

function rose(m:M,r:number){
  m.cylinder(0,0,.13,r,r,.23,20,bone,0,pi/2)
  m.cylinder(0,0,.27,.86*r,.86*r,.16,20,glass,0,pi/2)
  for(let k=0;k<8;k++){
    m.push(0,0,0,0,0,k*pi/4)
    m.box(0,.46*r,.41,.076*r,.87*r,.09,buff)
    m.pop()
  }
  m.cylinder(0,0,.419,.18*r,.18*r,.09,10,honey,0,pi/2)
}

function redeemer(m:M){
  m.push(0,0,0,.101)
  body(m,0,0,10.78,38.52,19.84,honey)
  body(m,0,0,15.98,38.56,10.65,lime,10.28)
  hip(m,0,0,16.11,39,11.01,2.71,0x996143,.95)
  for(const side of sides){
    m.box(0,11.69,7.7*side,38.82,.28,5.51,0xab6845,side*.31)
    for(let i=0;i<6;i++){
      m.push(-15.52+i*6.17,0,side*9.95,side>0?0:pi)
      windowBay(m,0,4.39,0,1.53,3.22,.84,.21,glass)
      m.box(-2.85,4.82,.18,.71,9.68,.71,buff)
      windowBay(m,0,12.46,-4.55,1.53,1.68,.81,.23,glass)
      m.pop()
    }
  }
  m.cylinder(18.7,5.12,0,5.61,5.61,13.92,12,honey)
  m.cylinder(18.7,13.03,0,0,5.88,2.39,12,lead)
  drum(m,4,0,15.4,4.42,6.23,buff,12)
  dome(m,4,0,19.98,6.38,4.34,lead)
  cross(m,4,0,24.26,2.04)
  m.push(-19.36,0,0,-pi/2)
  for(let j=0;j<3;j++)windowBay(m,0,0,.15*j,5.77-j*.78,4.1,2.88-j*.41,.28,j===2?cedar:ashlar)
  m.push(0,11.32,0)
  rose(m,2.37)
  m.pop().pop()
  m.push(-13.7,0,10.1)
  body(m,0,0,29.6,7.83,7.83,lime)
  for(const h of [12,23.17,29.44])m.box(0,h,0,8.19,.34,8.19,honey)
  facades(m,7.83,7.83,()=>{
    for(const s of sides){
      m.box(s*3.44,14,.11,.85,28,.46,buff)
      for(const y of [13,24.42])windowBay(m,s*1.14,y,0,1.29,2.82,.73,.19,glass)
    }
  })
  for(const b of [29.63,35.16]){
    facades(m,6.39,6.39,()=>{
      arcade(m,3,2.13,b,b+3.21,b+4.82,.95,.64,1.32,false,honey,6)
    })
    m.box(0,b+5.19,0,8.08,.77,8.08,lime)
  }
  hip(m,0,0,40.73,8.15,8.15,5.48,lead,0)
  cross(m,0,0,46.12,2.02)
  m.pop().pop()
}

function synagogue(m:M,high:boolean){
  const width=high?16.6:21.2,depth=high?18.68:22.7,h=high?13.5:11.19
  m.push(0,0,0,high ? .19 : .122)
  body(m,0,0,h,width,depth,high?honey:lime)
  facades(m,width,depth,(w,side)=>{
    const n=high?3:4
    for(let k=0;k<n;k++){
      const x=(k-(n-1)/2)*w/(n+.5)
      windowBay(m,x,.6,.03,1.65,2.27,.87,.21,side===0&&k===1?cedar:glass,true)
      windowBay(m,x,5.11,.04,2.28,3.38,1.22,.22,glass)
      m.box(x,6.91,.12,.11,3.68,.09,bone)
      if(high)windowBay(m,x,10.69,.05,1.31,1.19,.72,.14,glass)
    }
    for(const dir of sides)m.box(dir*(w/2-.5),h/2,.133,.83,h,.51,buff)
  })
  m.box(0,4.43,0,width+.43,.21,depth+.43,bone)
  const r=high?7.58:9.03
  const base=h+(high?2.29:1.72)
  m.cylinder(0,(h+base)/2,0,r+.4,r+.58,base-h,16,lime,pi/16)
  drum(m,0,0,base,5.15,r,honey,high?12:16)
  const shell=high?6.78:6.11
  dome(m,0,0,base+5.3,r+.17,shell,high?zinc:0xa9a493,20)
  m.cylinder(0,base+5.46+shell,0,.52,.83,.51,10,bone)
  if(!high){
    // Small arcaded gallery on the west.
    m.push(-width/2-2.08,0,0,-pi/2)
    arcade(m,4,4.1,-2,3.21,5.16,1.53,.81,1.18)
    m.box(0,5.27,-1.02,17.39,.29,3.41,ashlar)
    m.pop()
  }
  m.pop()
}

export const oldCity=[
  at('sepulchre','Church of the Holy Sepulchre',-122,-165,30,116,.13,
    'Two arches face the forecourt. One is closed. The western dome has a small glazed opening above its lead roof.',holy),
  at('redeemer','Church of the Redeemer',-42,-99,20,133,-1.13,
    'The tall Lutheran belfry beside the Muristan opened with the church in 1898. Two tiers of arcades rise over the roofs.',redeemer),
  at('hurva','Hurva Synagogue',36,186,15,78,-.56,
    'The large dome of the 1864 synagogue stood west of Tiferet Yisrael. The roof finish is inferred.',m=>synagogue(m,false)),
  at('tiferet','Tiferet Yisrael Synagogue',125,180,14,79,.61,
    'The 1872 synagogue rises in stages to the dome seen in the 1914 roofscape. The window tracery and proportions are approximate.',m=>synagogue(m,true))
]

function muristan(m:M){
  m.push(0,0,0,.086)
  // Short bays around the new square. Open lanes continue on four sides.
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    for(const side of sides){
      m.push(side*8.33,0,-15.62)
      const h=(i+side)%2?8.34:5.56
      body(m,0,0,h,11.9,6.34,i%2?buff:lime,-2)
      for(let k=-1;k<=1;k++){
        const x=k*3.92
        windowBay(m,x,.09,3.23,3.05,2.43,1.54,.17,k===0?ebony:cedar)
        panel(m,x,.17,3.3,2.83,2.31,0x514437)
        if(h>6)windowBay(m,x,5.06,3.23,1.12,1.44,.61,.13,glass)
        if(k!==0){
          m.box(x,3.12,4.03,3.72,.1,1.72,side>0?0xae916a:0x817969,.22)
          m.beam([x,2.88,4.78],[x,2.18,3.15],.073,iron)
        }
      }
      m.pop()
    }
    m.pop()
  }
  m.cylinder(0,.04,0,3.04,3.62,.42,8,ashlar,pi/8)
  m.cylinder(0,.53,0,2.55,2.81,.64,8,lime,pi/8)
  m.cylinder(0,.9,0,2.66,2.52,.18,8,bone,pi/8)
  m.cylinder(0,1.01,0,2.32,2.36,.061,8,0x628489,pi/8)
  for(const x of sides)for(const z of sides){
    m.cylinder(x*1.15,2.19,z*1.15,.185,.221,2.77,8,lime)
    m.box(x*1.15,3.61,z*1.15,.62,.31,.62,bone)
    m.cylinder(x*1.15,4.38,z*1.15,.03,.41,1.22,8,buff)
  }
  m.box(0,3.86,0,3.57,.31,3.57,lime)
  m.cylinder(0,4.21,0,1.38,1.62,.57,8,ashlar)
  dome(m,0,0,4.49,1.41,1.43,bone,12)
  crown(m,0,0,5.91,.98)
  m.pop()
}

function damascus(m:M){
  m.push(0,0,0,pi+.728)
  stone(m,0,0,8.09,13.53,17.84,8.07,honey)
  for(const s of sides){
    stone(m,s*6.05,0,-3.77,9,6.04,8.07,honey)
    m.push(0,0,s*3.05,s>0?0:pi)
    arcade(m,1,6.09,-2.77,4.52,8.77,3.11,1.46,2.17,true,lime,12)
    windowBay(m,0,9.16,1.07,1.21,2.16,.69,.17,ashlar,true)
    for(const k of sides){
      m.cylinder(k*3.32,8.84,1.18,.36,.36,.25,10,bone,0,pi/2)
    }
    m.pop()
    m.push(12.37*s,0,1.33)
    stone(m,0,0,-4,15.27,8.11,11.18,buff)
    m.box(0,14.91,0,8.32,.34,11.34,lime)
    facades(m,7.38,10.44,w=>{
      const count=Math.round(w/2.21)
      for(let i=0;i<count;i++){
        const x=(i-(count-1)/2)*w/count
        stone(m,x,0,15.25,16.09,1.27,.75,honey)
        m.box(x,16.28,0,.74,.43,.71,lime)
        m.box(x,16.57,0,.33,.25,.48,buff)
      }
    })
    m.box(-s*3.01,12.78,6.01,1.7,2,.97,honey)
    hip(m,-s*3.01,6.01,13.87,1.75,1.09,.86,bone,0)
    m.pop()
  }
  for(let k=-3;k<=3;k++){
    m.box(k*2.41,14.05,3.67,1.37,1.04,.84,buff)
    m.box(k*2.41,14.69,3.67,.68,.41,.67,lime)
  }
  m.pop()
}

oldCity.push(
  at('muristan','Muristan fountain',-101,-53,22,57,-.19,
    'The new square and its fountain date to the 1903 market. Only the inner shop fronts are drawn individually.',muristan),
  at('damascus','Damascus Gate',-59,-514,18,68,-2.56,
    'Four roads meet on the open ground outside Bab al-Amud. The streets inside divide toward the central lanes and the valley.',damascus)
)

/** Smaller exterior portals fill the gaps between terrain-following wall lines.
 * The street plan is diagrammatic and omits the interiors of gatehouses. */
function neighborhoodGate(yaw:number,span:number,h:number,form:'new'|'flower'|'lions'|'zion'|'dung'){
  return (m:M)=>{
    m.push(0,0,0,yaw)
    const depth=form==='dung' ? 2.62 : form==='new' ? 3.2 : 5.76
    const spring=form==='dung' ? 2.52 : 3.54
    const top=spring+span*.76
    const width=12.65
    const front=depth/2
    const tone=form==='new' ? lime : honey
    arcade(m,1,span+1.41,-2.6,spring,top,span*.57,1.41,depth,form!=='new',tone,12)
    for(const s of sides){
      const w=(width-span)/2-1.33
      stone(m,s*(width-w)/2,0,-4,top,w,depth,tone)
    }
    stone(m,0,0,top,h,width,depth,tone)
    m.box(0,h-.39,0,width+.31,.26,depth+.32,lime)
    for(let i=-2;i<=2;i++){
      m.box(i*2.55,h+.33,front-.38,1.37,.77,.88,tone)
      m.box(i*2.55,h+.81,front-.38,1.19,.22,.73,bone)
    }
    if(form==='dung'){
      // The 1936 street plan shows an opening in the west face of this
      // projecting stone porch. Keep a continuous elbow under the vaulted roof.
      stone(m,2.47,3.33,-4,8.3,1.32,4.16,buff)
      stone(m,0,5.05,-4,8.3,6.26,1.18,buff)
      stone(m,0,3.1,4.27,8.31,6.22,4.2,honey)
      // Shadow inside both returns, without closing the corner between them.
      stone(m,1.81,2.82,-.32,4.21,.078,3.08,0x79654d)
      stone(m,-.26,4.43,-.32,4.21,4.22,.085,0x826e55)
      m.push(-2.57,0,2.89,-pi/2)
      arcade(m,1,3.02,-2.16,2.44,4.35,1.21,.75,1.16,true,buff,10)
      m.box(0,4.57,.62,1.51,.54,.19,lime)
      m.pop()
      m.box(0,8.32,3.37,6.56,.32,4.91,lime)
      m.box(0,8.56,3.37,6.26,.16,4.52,honey)
    }else if(form==='new'){
      m.box(0,top+.59,front+.05,3.32,.88,.25,buff)
      m.box(0,top+.59,front+.2,3.01,.59,.08,bone)
    }else{
      windowBay(m,0,top+.44,front+.09,1.13,1.29,.72,.23,ashlar,true)
      for(const s of sides){
        const x=s*(span/2+1.4)
        m.cylinder(x,top-.44,front+.13,.54,.54,.28,10,bone,0,pi/2)
        m.cylinder(x,top-.44,front+.27,.41,.41,.15,10,buff,0,pi/2)
        if(form==='flower'){
          for(let i=0;i<8;i++){
            const a=i*pi/4
            m.box(x+.21*Math.sin(a),top-.44+.21*Math.cos(a),front+.37,.083,.32,.11,bone,0,0,-a)
          }
        }else if(form==='lions'){
          // The paired stone reliefs are suggested by a few shallow carved volumes.
          for(let k=0;k<2;k++){
            const u=x+1.27*k*s
            m.box(u,top-1.84,front+.11,.88,.29,.19,lime)
            m.box(u-s*.37,top-1.59,front+.12,.29,.34,.22,bone)
            for(const f of sides)m.box(u+.28*f,top-2.09,front+.12,.129,.31,.21,bone)
          }
        }
      }
    }
    m.pop()
  }
}

function goldenGate(m:M){
  m.push(0,0,0,pi/2-.12)
  body(m,0,0,11.24,18.2,10.84,honey,-5)
  for(const s of sides){
    const x=3.36*s
    for(let k=0;k<3;k++){
      windowBay(m,x,-.46,5.45+.11*k,5.61-.51*k,4.86,3.11-.25*k,.24,k%2?ashlar:buff,false,bone,12)
    }
    m.box(x,4.38,5.86,5.04,.28,.21,lime)
    m.box(s*7.62,6.22,5.51,1.11,13.28,.83,lime)
    m.box(s*7.62,12.69,5.51,1.42,.54,1.16,bone)
  }
  m.pop()
}

oldCity.push(
  at('new','New Gate',-456,-256,8,53,-2.55,
    'A late Ottoman arch breaks the northwestern wall across from the pilgrims’ hostels.',neighborhoodGate(pi+.49,4.6,10.99,'new')),
  at('flower','Herod’s Gate',254,-661,8,54,-2.6,
    'A short street climbs to this small gate near the gardens along the north wall.',neighborhoodGate(pi+.24,3.46,11.77,'flower')),
  at('lions','St Stephen’s Gate',561,-426,8,54,1.18,
    'Two pairs of reliefs flank the arch. The road leads down to Gethsemane.',neighborhoodGate(pi/2-.07,4.31,12.81,'lions')),
  at('zion','Zion Gate',-129,459.5,8,58,.34,
    'The southern lane continues outside the wall onto Mount Zion. Only the outward elevation is suggested.',neighborhoodGate(.024,3.96,12.13,'zion')),
  at('dung','Dung Gate',301,240,8,42,-1.19,
    'A narrow west arch led around a corner under the outer porch. The maps and photographs predate the later widening.',neighborhoodGate(.17,2.09,10.37,'dung')),
  at('golden','Golden Gate',581,-217,12,61,1.29,
    'Two filled arches face the valley. The paired openings and the raised corner piers follow the 1912 guide.',goldenGate)
)
