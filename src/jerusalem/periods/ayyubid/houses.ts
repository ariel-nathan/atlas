import {type M,pi,ivory,ashlar,ochre,chalk,lime,shadow,cedar,lead,red,flint,
  solid,room,panel,windows,drum,sides,shell,dome,shaft,lancet,frame,arch,gate,
  walk,steps,pitched,courses,fragments} from './stone.ts'
import {broken} from './remains.ts'

function apse(m:M,r:number,height:number){
  drum(m,r,-1.35,height+1.35,16,ashlar)
  sides(m,r,16,(j,w)=>{
    if(j>5&&j<11&&j%2===0){
      lancet(m,0,height-1.92,.029,w*.56,w*.32,shadow,2.27)
      frame(m,0,height-1.92,.048,w*.59,w*.32,.12,lime,ivory,8)
    }
  })
  drum(m,r+.16,height-.26,.35,16,ivory)
  dome(m,r+.11,height+.09,r*.48,ochre)
}

function highWindows(m:M,n:number,pitch:number,spring:number,width:number){
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*pitch
    lancet(m,x,spring,.042,width,width*.63,shadow,1.97)
    frame(m,x,spring,.067,width,width*.63,.18,ivory,ochre,8)
  }
}

export function school(m:M){
  // The inscribed western front of St Anne. The low school courts are inferred.
  room(m,0,1.2,20.26,29.34,10.08,ashlar)
  for(const x of [-6.87,0,6.87]){
    m.push(x,0,-13.38)
    apse(m,x===0?4.14:2.77,x===0?12.33:9.56)
    m.pop()
  }
  solid(m,0,.97,8.09,29.83,9.97,14.34,lime)
  pitched(m,0,.97,8.41,29.89,14.34,1.95,ochre)
  for(const s of [-1,1]){
    m.push(4.05*s,0,4.4,s*pi/2)
    highWindows(m,3,6.36,12.74,1.36)
    m.pop()
    m.push(s*10.13,0,1.18,s*pi/2)
    highWindows(m,4,6.91,7.23,1.39)
    for(let i=-2;i<=2;i++){
      solid(m,i*6.88,.27,1.24,.86,-1.27,9.48,lime)
      solid(m,i*6.88,.27,1.41,1.03,9.29,9.59,ivory)
    }
    m.pop()
  }
  m.push(0,0,-6.64)
  drum(m,5.28,13.57,3.41,8,ashlar)
  sides(m,5.28,8,()=>lancet(m,0,15.93,.04,1.13,.62,shadow,1.32))
  drum(m,5.39,16.81,.47,8,ivory)
  dome(m,4.97,17.28,3.78,lime,24,8)
  m.pop()
  m.push(0,0,15.9)
  gate(m,0,.08,0,2.83,4.87)
  for(const s of [-1,1]){
    for(let j=0;j<2;j++)shaft(m,s*(1.96+j*.47),.33,.01,3.53,.21,j===0?ivory:ochre)
    solid(m,s*4.88,.21,1.29,1.16,-1,10.11,ashlar)
    lancet(m,s*7.35,7.44,.04,1.13,.64,shadow,2.53)
  }
  for(let i=0;i<3;i++)frame(m,0,3.51,.14+i*.12,3.42+i*.64,2.59+i*.35,.28,ivory,ochre,18)
  solid(m,0,.14,1.1,.35,5.04,5.55,ivory)
  for(let i=0;i<5;i++)panel(m,0,5.082+i*.095,.329,.97,.035,flint)
  for(const x of [-1.93,0,1.93]){
    lancet(m,x,12.36,.041,1.18,.82,shadow,2.55)
    frame(m,x,12.36,.064,1.19,.84,.21,ivory,ochre)
  }
  m.pop()
  room(m,-19.29,0,6.74,34.42,5.81,ochre)
  m.push(-15.14,0,-1,pi/2)
  walk(m,6,4.63,-.44,2.62,1.72,1.69,.79)
  m.pop()
  room(m,-11.24,-21.56,22.83,7.76,6.41,lime)
  gate(m,-10,.12,-17.64,1.79,3.64)
  fragments(m,16,-14,22,7,13,1.12)
}

export function james(m:M){
  room(m,0,0,18.87,25.43,10.19,lime)
  for(const s of [-1,1]){
    m.push(9.43*s,0,0,s*pi/2)
    highWindows(m,3,7.47,8.13,1.29)
    m.pop()
  }
  for(const x of [-6.16,0,6.16]){
    m.push(x,0,-12.66)
    apse(m,x===0?3.74:2.54,9.34)
    m.pop()
  }
  room(m,0,0,11.6,11.6,13.41,ashlar,10.28)
  drum(m,5.64,13.44,4.92,12,ivory)
  sides(m,5.64,12,()=>{
    lancet(m,0,16.68,.016,1.06,.71,shadow,2.17)
    frame(m,0,16.68,.039,1.08,.72,.21,lime,ashlar,8)
  })
  drum(m,5.83,18.26,.32,12,ashlar)
  dome(m,5.49,18.58,4.73,lead,24,8)
  gate(m,0,.13,12.77,3.17,5.17)
  m.push(0,0,15.78)
  walk(m,3,4.82,-.2,2.82,2.39,1.21,.94,ivory)
  m.pop()
  solid(m,0,14.45,15.62,4.27,5.87,6.13,ochre)
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const x=s*(2.61+j*1.35)
      panel(m,x,1.52,12.84,.85,1.38,red)
      panel(m,x,1.72,12.86,.078,.96,lime)
      panel(m,x,2.28,12.87,.52,.075,lime)
    }
  }
  room(m,16,0,6.82,37.74,6.21,ashlar)
  m.push(12.53,0,-1,-pi/2)
  windows(m,0,3.49,0,7,4.32)
  m.pop()
  room(m,-16.73,-6.65,7.98,23.72,8.81,ochre)
}

export function cenacle(m:M){
  // Offset from the surviving upper room so that the open nave reads as one lost church.
  room(m,0,0,18.22,12.3,9.89,ivory)
  solid(m,0,0,18.52,12.58,4.75,5.13,ochre)
  for(const s of [-1,1]){
    m.push(0,0,6.17*s,s===1?0:pi)
    highWindows(m,3,4.42,8.37,1.66)
    gate(m,2.63,.18,.018,1.81,3.46)
    m.pop()
  }
  for(const x of [-7.91,-1.91,4.72])
    solid(m,x,6.37,1.09,.71,-1.03,9.64,lime)
  m.push(-9.15,0,3.07,-pi/2)
  gate(m,0,5.03,.022,1.48,3.09)
  m.pop()
  solid(m,-10.93,3.18,3.77,2.91,4.66,5.02,lime)
  solid(m,-12.36,3.18,.84,2.83,-1.21,4.7,ochre)
  solid(m,-10.93,2.04,3.81,.56,5,5.81,ashlar)
  m.push(-11.21,0,4.58)
  steps(m,2.91,26,0,5.01,8.39)
  m.pop()
  broken(m,-34,4.81,0,40,1.87,[1,1,2,3,1,0,0,2,1,1,3,2,1,6,6,7,5,3,1])
  broken(m,-53,-12.3,pi/2,32,2.04,[1,1,2,6,4,1,1,0,0,1,3,6,4,4,6,2,1,1])
  broken(m,-21,-28.24,0,65,2,[2,3,1,1,0,1,3,5,1,1,1,2,4,7,5,6,8,4,1,2,3,2,6])
  for(let i=0;i<7;i++){
    const a=(i+.5)*pi/7
    m.box(11+8*Math.sin(a),.48,-12.16+8*Math.cos(a),3.59,2.18+i*.28,1.89,ochre,a)
  }
  for(const z of [-5.03,-20.23])for(let i=0;i<7;i++){
    const x=3.7-i*8.01
    if(i<=1&&z===-5.03)continue
    solid(m,x,z,2.78,2.83,-1.08,.89,lime)
    solid(m,x,z,2.36,2.41,.86,1.63+((i+3)*7)%5*.85,ashlar)
  }
  fragments(m,-25,-12,58,39,27,1.48)
}

export function mary(m:M){
  // Raise the threshold to show the descent above the terrain skin.
  solid(m,0,-1.74,18.3,11.91,-1.49,2.39,ochre)
  m.push(0,0,4.18)
  steps(m,8.36,13,0,2.37,5.26)
  m.pop()
  solid(m,0,-2.25,10.24,4.13,2.32,9.58,ashlar)
  m.push(0,0,-.16)
  courses(m,10.22,2.43,0,12,1.67,.58)
  lancet(m,0,5.44,.093,4.14,2.4,shadow,3.06)
  for(let i=0;i<4;i++){
    const w=4.16+i*.64
    frame(m,0,5.44,.13+i*.12,w,2.42+i*.32,.279,ivory,lime,20)
    for(const s of [-1,1])
      shaft(m,s*(w/2+.15),.15+i*.12,2.38,5.42,.149,i===1?ochre:chalk)
  }
  m.pop()
  solid(m,0,-2.14,10.83,4.56,9.36,9.74,lime)
  for(const s of [-1,1])
    broken(m,s*11.13,-6.28,pi/2,19.47,2.14,[4,3,1,1,3,4,5,6,8,6,5,3,1])
  broken(m,0,-16.11,0,21.18,1.61,[2,1,1,0,0,1,1,3,2,4,5,3])
  fragments(m,0,-11.47,21,15,6,1.16)
}

export function ascent(m:M){
  // No lantern or dome above this open octagon in the 1250 reading.
  drum(m,4.81,-1.94,2.18,8,ochre)
  sides(m,4.15,8,(i,w)=>{
    arch(m,0,2.99,0,w-.72,1.43,5.04,.71,lime,.21)
    for(const s of [-1,1]){
      solid(m,s*(w/2-.18),0,.36,.72,.22,5.04,ashlar)
      shaft(m,s*(w/2-.29),.38,.21,2.97,.157)
    }
    if(i===0){
      solid(m,0,0,w,.22,.24,3.01,lime)
      lancet(m,0,1.91,.141,.91,.64,ochre,1.54)
    }
    solid(m,0,0,w+.11,.84,5,5.33,ivory)
  })
  for(let j=0;j<8;j++){
    if(j===5)continue
    const a=j*pi/4
    broken(m,16.8*Math.sin(a),16.8*Math.cos(a),a,13.77,1.04,
      j<3?[4,3,5,6,3,1,2]:[1,1,2,3,1,1,0])
  }
  fragments(m,6.72,-8.4,24,12,7,1.07)
}

export function cross(m:M){
  // The church crossing is the origin. Its east end is toward local negative z.
  room(m,0,1.67,17.61,24.23,9.44,ivory)
  pitched(m,0,1.67,6.28,24.52,9.55,1.76,ochre)
  gate(m,0,.21,13.81,2.04,4.17)
  for(const s of [-1,1]){
    lancet(m,s*5.8,5.23,13.81,1.04,.57,shadow,2.14)
    m.push(s*8.81,0,1.67,s*pi/2)
    highWindows(m,4,5.46,6.34,1.15)
    m.pop()
  }
  for(const x of [-5.76,0,5.76]){
    m.push(x,0,-10.39)
    apse(m,x===0?3.23:2.15,x===0?8.43:7.36)
    m.pop()
  }
  drum(m,4.92,9.41,4.37,12,ashlar)
  sides(m,4.92,12,i=>{
    if(i%2===0)lancet(m,0,12.77,.02,1.04,.57,shadow,2.31)
  })
  drum(m,5.16,13.65,.37,12,lime)
  dome(m,5.02,14.02,4.33,lead,24,8)
  for(const [x,z] of [[-5.81,-7.16],[-5.81,8.2],[5.81,8.2]]){
    m.push(x,0,z)
    drum(m,2.28,9.51,.69,8,ashlar)
    dome(m,2.24,10.2,1.71,lime)
    m.pop()
  }
  // Low cells and two short walks. Their medieval extent is uncertain.
  for(const s of [-1,1]){
    const side=s===1?21.14:-17.88
    room(m,side,1.1,8.8,49,s===1?8.12:7.43,ochre)
    m.push(side+s*4.41,0,1.1,s*pi/2)
    windows(m,0,4.72,0,8,5.41,.69,1.48)
    for(const x of [-21.3,-10.9,10.9,21.3]){
      solid(m,x,.28,1.48,.69,-.61,4.91,ashlar)
      solid(m,x,.28,1.61,.83,4.85,5.09,ivory)
    }
    m.pop()
    m.push(side-s*5.13,0,1.1,-s*pi/2)
    walk(m,7,4.59,-.21,3.59,2.72,1.63,1.04)
    m.pop()
  }
  room(m,1.63,-19.525,30.25,7.75,7.82)
  room(m,1.63,21.725,30.25,7.75,7.37)
  m.push(1.63,0,-23.43,pi)
  windows(m,0,4.68,0,5,5.11,.66,1.2)
  m.pop()
  gate(m,-3,.33,25.62,1.96,3.35)
  windows(m,1.63,5.64,25.63,6,4.17,.59,.76)
  solid(m,1.63,25.61,30.32,.42,4.73,4.99,ivory)
}

export function bethany(m:M){
  // Two levels of sacred landscape. Keep the eastern basilica partly open.
  solid(m,-15,.13,11.11,13.26,-1.82,4.32,ochre)
  gate(m,-15,.26,6.82,1.89,3.36)
  broken(m,-14.9,-4.83,0,11,1.9,[6,4,5,4,2,1],.53)
  for(const s of [-1,1]){
    broken(m,7,8.91*s,0,28,1.32,[3,4,5,3,2,2,5,7,5,3,3,1,1,3,4,4])
    for(let i=0;i<4;i++){
      const x=-3+i*5.43
      solid(m,x,4.12*s,1.21,1.35,-1,i===2?5:2.1,lime)
    }
  }
  m.push(19.31,0,0,-pi/2)
  apse(m,4.48,6.53)
  m.pop()
  broken(m,7,-18,0,37,1.51,[3,3,2,2,1,0,2,3,1,1,2,4,5,4,3])
  fragments(m,1,-.6,56,34,15,1.37)
}

export function karem(m:M){
  room(m,0,0,13.26,21.17,7.17)
  for(const s of [-1,1]){
    m.push(s*6.63,0,0,s*pi/2)
    highWindows(m,4,4.42,5.58,.89)
    m.pop()
  }
  m.push(0,0,-10.48)
  apse(m,3.88,6.74)
  m.pop()
  gate(m,0,.12,10.63,2.16,4.21)
  pitched(m,0,0,8.73,21.48,7.28,2.21,ochre)
  broken(m,13.3,-4,0,13,1.31,[4,3,1,1,2,3,5,4])
  fragments(m,11.17,2.88,23,6,6,1.51)
}

export function samwil(m:M){
  // Short sections of the broad retaining platform and the shell of the abbey.
  broken(m,0,31,0,88,2.6,[2,3,1,4,4,5,3,2,1,2,3,4,8,6,6,4,1,2,2,3,5,6,5,7,8,5,4])
  broken(m,-44,3,pi/2,53,2.6,[3,3,1,1,2,4,4,3,3,5,7,5,3,2,1,1,1])
  room(m,1,-1,31.84,16.72,7.21,ochre)
  m.push(16.7,0,-1,-pi/2)
  apse(m,5.04,7.1)
  m.pop()
  broken(m,-16,0,pi/2,18.22,2.41,[3,4,5,3,2,1,1,2,3,4])
  broken(m,27.41,4,pi/2,27.35,1.94,[2,1,2,3,5,4,3,1,0,0,2,2])
  gate(m,1,.27,7.39,2.12,4.72)
  windows(m,1,5.3,7.39,6,4.86,.83,1.29)
  fragments(m,1,20,41,53,12,1.31)
}

export function absalom(m:M){
  // Monolithic lower square with a separate circular upper monument.
  solid(m,0,0,6.81,6.81,-2,7.94,ashlar)
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    solid(m,0,3.44,6.75,.22,.6,1.41,ivory)
    for(const x of [-2.64,-1.38,1.38,2.64])shaft(m,x,3.39,1.39,6.25,.278,lime)
    for(let j=-4;j<=4;j++)panel(m,j*.74,6.54,3.43,.27,.64,ochre)
    m.pop()
  }
  solid(m,0,0,7.62,7.62,7.72,8.21,lime)
  solid(m,0,0,5.89,5.89,8.21,10.36,ashlar)
  drum(m,2.92,10.36,2.12,20,lime)
  drum(m,3.22,12.44,.58,20,ivory,3.36)
  for(const [r,y,q,t] of [[3.35,13.02,1.98,14.78],[1.98,14.78,1.16,16.72],[1.16,16.72,.62,19.36]])
    shell(m,r,y,q,t,24,lime)
  drum(m,.62,19.35,.77,12,ivory,.96)
}

export function tombs(m:M){
  m.push(-2,0,7)
  solid(m,0,0,5.61,5.61,-1.8,6.79,ivory)
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    for(const x of [-2.14,-.86,.86,2.14])shaft(m,x,2.76,.79,5.78,.232,lime)
    m.pop()
  }
  solid(m,0,0,6.32,6.32,6.59,7.02,ochre)
  drum(m,4.46,7,4.96,4,lime,0)
  m.pop()
  m.push(0,0,-8.61,-pi/2)
  solid(m,0,-3.51,15,6.86,-2.91,10.7,ochre)
  panel(m,0,1.86,.016,10,5.16,shadow)
  for(const x of [-1.92,1.92])shaft(m,x,.18,1.84,7.12,.48,ashlar)
  solid(m,0,.09,11.47,1.31,6.91,7.84,ivory)
  for(let j=-7;j<=7;j++)panel(m,j*.72,7.1,.76,.24,.53,ashlar)
  m.pop()
}

export function lodging(m:M){
  // Small court grouped around a shaded entrance and a storage jar.
  room(m,0,-7.63,22.81,7.12,7.51,ashlar)
  room(m,-8.46,3.33,5.91,14.74,4.18,ivory)
  room(m,8.64,3.33,5.54,14.77,5.86,ochre)
  m.push(0,0,-3.29)
  walk(m,3,3.51,-.16,2.27,1.67,1.52,.79)
  windows(m,0,5.47,-.711,3,3.36,.73,1.16)
  m.pop()
  for(const s of [-1,1])solid(m,s*4.07,9.91,3.69,1.31,-.63,3.61,lime)
  arch(m,0,2.26,9.91,4.54,1.09,3.82,1.29,lime,.21)
  solid(m,0,9.91,11.45,1.49,3.56,3.84,ashlar)
  for(const x of [-3.32,3.32])gate(m,x,.09,-4.04,1.32,2.71)
  m.push(-4.31,0,3.17)
  drum(m,.19,-.06,.71,12,red,.34)
  drum(m,.34,.65,.28,12,red,.17)
  drum(m,.18,.91,.13,12,cedar)
  m.pop()
}
