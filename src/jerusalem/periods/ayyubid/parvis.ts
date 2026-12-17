import {type M,pi,ivory,ashlar,ochre,chalk,lime,shadow,cedar,lead,rim,olive,bronze,flint,red,
  solid,room,panel,windows,drum,sides,shell,dome,shaft,lancet,frame,arch,gate,
  walk,steps,pitched,courses,fragments} from './stone.ts'
import {broken} from './remains.ts'

function anastasis(m:M){
  // Behind the sloping sheets an inner timber lining turns down to the clerestory.
  drum(m,19.78,-2,2.27,36,flint)
  shell(m,19.28,.14,19.28,15.8,36,ashlar)
  shell(m,19.28,15.8,14.64,18.2,36,rim)
  shell(m,14.64,18.2,14.64,22.7,36,lime)
  shell(m,14.64,22.7,14.91,23.14,36,ivory)
  shell(m,14.91,23.14,3.97,31.53,36,lead)
  shell(m,3.97,31.53,3.97,31.91,36,rim)
  shell(m,3.97,31.91,3.61,31.91,36,ivory)
  shell(m,3.61,31.91,3.61,31.16,36,cedar)
  shell(m,3.61,31.16,13.92,22.99,36,cedar)
  shell(m,13.92,22.99,13.92,.23,36,ochre)
  for(let i=0;i<18;i++){
    const a=(2*i+1)*pi/18
    m.beam([14.89*Math.sin(a),23.17,14.89*Math.cos(a)],
      [3.98*Math.sin(a),31.56,3.98*Math.cos(a)],.108,rim)
  }
  sides(m,19.28,36,(i)=>{
    if(i%2!==0)return
    lancet(m,0,12.95,.04,1.54,.89,shadow,2.58)
    frame(m,0,12.95,.067,1.54,.89,.27,lime,ivory)
    solid(m,-1.69,.16,.53,.69,.18,14.91,ivory)
  })
  sides(m,14.64,36,i=>{
    if(i%2)return
    lancet(m,0,20.81,.018,1.53,1.08,shadow,1.97)
    frame(m,0,20.81,.05,1.58,1.09,.19,ivory,ochre)
  })
  m.push(0,0,0,pi/2)
  room(m,0,0,4.87,7.5,4.21,ivory,.18)
  drum(m,1.54,4.26,1.67,8,ochre)
  dome(m,1.47,5.93,1.36,lead,12,4)
  m.pop()
}

function tower(m:M){
  solid(m,0,0,9.57,9.57,-1.51,17.6,ashlar)
  for(const y of [7.82,16.78,23.77,30.67,37.13])
    solid(m,0,0,10.01,10.01,y,y+.47,ivory)
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    courses(m,9.54,.11,4.79,10,1.84,.76)
    for(const x of [-2.19,2.19]){
      lancet(m,x,12.73,4.81,2.11,1.27,flint,3.46)
      frame(m,x,12.73,4.84,2.13,1.28,.28,ivory,lime)
    }
    for(const s of [-1,1])shaft(m,s*4.29,4.79,8.29,16.77,.23)
    m.pop()
  }
  // Three open storeys, with the upper pair subdivided by colonnettes.
  for(const [base,top,n] of [[17.27,23.81,2],[24.22,30.69,3],[31.12,37.17,3]]){
    const pitch=7.5/n
    solid(m,0,0,9.31,9.31,base-.07,base+.22,ochre)
    for(let f=0;f<4;f++){
      m.push(0,0,4.13*Math.cos(f*pi/2),f*pi/2)
      if(f%2)m.push(0,0,4.13)
      const sr=top-(n===2?2.8:2.26)
      for(let i=0;i<n;i++){
        const x=(i-(n-1)/2)*pitch
        arch(m,x,sr,0,pitch-.48,top-sr-.57,top,1.13,lime,.184)
        if(i){
          shaft(m,x-pitch/2,0,base+.18,sr,.264,ivory)
          solid(m,x-pitch/2,0,.48,1.13,sr,top,lime)
        }
      }
      for(const s of [-1,1])solid(m,s*4.32,0,1.66,1.13,base,top,ashlar)
      if(f%2)m.pop()
      m.pop()
    }
  }
  // The top is known mainly from later views. Keep the roof simple.
  drum(m,6.71,37.58,7.52,4,lead,0)
}

function portals(m:M){
  for(const s of [-1,1]){
    const x=2.93*s
    // The eastern portal is now blind, with a different stone tone behind the reveal.
    panel(m,x,.21,.047,4.37,5.74,s===1?ochre:shadow)
    if(s===1){
      m.push(x,0,.072)
      courses(m,4.12,.14,0,9,.88,.63)
      m.pop()
    }else{
      for(const d of [-1,1]){
        panel(m,x+d*.984,.23,.087,1.91,5.52,cedar)
        for(let i=0;i<5;i++){
          panel(m,x+d*.98,.39+i*1.04,.121,1.6,.87,0x583d30)
          panel(m,x+d*.983,.47+i*1.04,.136,1.41,.69,0x805937)
          panel(m,x+d*.98,1.26+i*1.04,.148,1.67,.068,shadow)
        }
      }
    }
    solid(m,x,.26,4.74,.61,5.86,6.42,ivory)
    for(let i=0;i<14;i++)m.box(x+(i-6.5)*.32,6.11,.585,.186,.39,.093,lime,0,0,(i%2?1:-1)*.57)
    lancet(m,x,6.71,.061,4.27,2.51,bronze,.26)
    // Broken fields of coloured tesserae suggest the lost surface without figures.
    for(let i=-3;i<=3;i++)for(let j=0;j<6-Math.abs(i);j++){
      const u=x+i*.398+(j%2)*.148,y=6.67+j*.302
      if((i+5*j+s)%7)panel(m,u,y,.084,.35,.26,(i+j)%3?0xba8942:0xa47035)
    }
    for(const [i,w] of [4.31,4.82,5.27].entries())
      frame(m,x,6.71,.1+i*.101,w,2.54+i*.28,.196,i%2?lime:ivory,ochre,20)
    for(let j=0;j<2;j++){
      const a=x+(j-.5)*1.78
      lancet(m,a,14.53,.077,1.52,1.04,shadow,2.65)
      frame(m,a,14.53,.102,1.55,1.05,.179,ivory,ochre,10)
    }
    shaft(m,x,.211,11.73,14.46,.15)
    frame(m,x,14.54,.159,3.93,2.29,.32,chalk,ivory,16)
  }
  for(const x of [-5.66,0,5.66]){
    solid(m,x,.21,1.42,.71,.24,.79,lime)
    for(let i=0;i<3;i++)shaft(m,x+(i-1)*.39,.5,.79,6.7,.17,i===1?olive:chalk)
    solid(m,x,.26,1.54,.92,6.56,6.79,ivory)
  }
  for(const y of [10.84,17.92])solid(m,0,.16,14.45,.72,y,y+.38,ivory)
  for(let i=0;i<23;i++)solid(m,(i-11)*.607,.21,.27,.47,10.45,10.86,lime)
}

export function sepulchre(m:M){
  m.push(-17.2,0,-.54)
  anastasis(m)
  m.pop()
  // The east arm closes on a semicircle of lower roofed chapels.
  m.push(18,0,-.63)
  drum(m,15.32,-1.3,12.49,32,ochre)
  for(let i=-1;i<=1;i++){
    const angle=pi/2+i*.76
    m.push(14.41*Math.sin(angle),0,14.41*Math.cos(angle),angle)
    drum(m,4.37,-.62,9.23,12,lime)
    for(const j of [-1,0,1]){
      m.push(0,0,0,j*pi/6)
      lancet(m,0,6.55,4.25,1.09,.66,shadow,2.31)
      m.pop()
    }
    dome(m,4.39,8.61,2.26,lead,12)
    m.pop()
  }
  dome(m,15.33,11.19,3.35,rim,32)
  m.pop()
  room(m,10,0,22.81,39.5,17.97,ashlar)
  solid(m,5,19.74,14.46,1.34,-1,18.2,ashlar)
  m.push(5,0,20.42)
  portals(m)
  m.pop()
  m.push(12.33,0,-1.26)
  drum(m,11.64,17.82,2.17,8,ivory)
  drum(m,10.86,19.98,3.76,16,lime)
  sides(m,10.86,16,()=>{
    lancet(m,0,22.33,.018,1.22,.78,shadow,1.74)
    frame(m,0,22.33,.046,1.26,.79,.23,ivory,ashlar,8)
  })
  drum(m,11.22,23.61,.47,16,rim)
  dome(m,10.59,24.08,8.77,lead,32,10)
  m.pop()
  solid(m,5.17,28.14,26.29,16.16,-1.21,.17,lime)
  for(let i=0;i<7;i++)solid(m,4.91,22.17+i*1.72,13.68,.08,.16,.183,ochre)
  m.push(-7.56,0,23.32)
  tower(m)
  m.pop()
  m.push(15.86,0,23.39)
  solid(m,0,0,6.11,7.31,.16,5.85,ochre)
  solid(m,0,-3.05,5.12,1.14,5.74,12.23,ashlar)
  gate(m,0,5.84,-2.45,2.22,4.24)
  solid(m,0,0,6.38,7.83,12.16,12.37,ivory)
  for(const s of [-1,1]){
    solid(m,s*2.68,0,1.01,7.33,5.74,10.43,lime)
    shaft(m,s*2.34,3.64,5.76,9.24,.31)
  }
  arch(m,0,9.23,3.64,4.62,2.37,12.28,.69,lime,.24)
  pitched(m,0,0,6.27,8.04,12.28,1.61,lead)
  m.push(0,0,3.62)
  steps(m,3.31,31,.04,5.86,12.41)
  m.pop()
  m.pop()
  // Mixture of surviving and lost courts to the east.
  room(m,36,-17,19,9,8.18)
  room(m,42.17,2,6.72,29.26,6.16,ochre)
  broken(m,32,17.5,0,21,1.36,[1,1,2,4,3,1,0,2,3,3,1])
  fragments(m,35.1,9.47,19,6,11,.82)
}

export function khanqah(m:M){
  // Retained palace around a court, before the addition of the tall minaret.
  room(m,-13,0,8.34,26.24,10.84)
  room(m,0,-9.4,17.65,7.51,9.78,lime)
  room(m,12.72,0,8.17,26.51,8.23,ochre)
  m.push(0,0,-5.31)
  walk(m,3,4.41,-.3,3.1,2.14,1,.87)
  windows(m,0,6.76,-.317,4,3.31)
  m.pop()
  m.push(0,0,11.58)
  for(const s of [-1,1])room(m,5.72*s,0,6.37,3.4,6.19)
  arch(m,0,3.01,0,5.11,2.5,6.22,3.31,ashlar,.28)
  m.pop()
  for(const x of [-13,12.72]){
    windows(m,x,4.33,13.28,2,2.57,.75,1.67)
    m.push(x,0,-9.45)
    dome(m,3.23,x<0?10.94:8.32,1.68,ivory)
    m.pop()
  }
}

function arcadeHall(m:M,x:number,z:number,n:number,length:number,h:number){
  m.push(x,0,z)
  const w=5.36*n
  walk(m,n,5.36,-.4,3.04,2.59,2.03,1.1)
  for(const s of [-1,1])solid(m,s*w/2,-length/2,1.13,length,-1.32,6.03,ochre)
  solid(m,0,-length,w+1.13,1.38,-1.33,h,ashlar)
  solid(m,0,-length/2,w+1.31,length+1.57,6.01,6.48,lime)
  if(h>7){
    room(m,0,-length/2-1.1,w+.96,length-1.42,h,lime,6.39)
    windows(m,0,7.8,-1.793,n,5.36,1.32,1.61)
  }
  for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*5.36
    solid(m,u,-length/2,1.36,1.36,h,h+.42,ochre)
    solid(m,u,-length/2,.91,.91,h+.41,h+.46,shadow)
  }
  m.pop()
}

export function muristan(m:M){
  // Raised vault lights and an open garden divide the surviving hospital ranges.
  arcadeHall(m,-31.73,49.83,8,21,11.42)
  arcadeHall(m,21.91,49.83,9,19,6.46)
  arcadeHall(m,14.26,-25.61,8,19.41,10.93)
  arcadeHall(m,-32.67,-23.26,6,18.6,6.52)
  for(const x of [-51.97,-13.92,31.83]){
    m.push(x,0,2.56,pi/2)
    arcadeHall(m,0,0,7,7.56,9.92)
    m.pop()
  }
  // The older church of St John on the west and small adapted oratory in the northwest.
  m.push(-44.61,0,16)
  room(m,0,0,11.87,12.71,8.54,ivory)
  drum(m,4.86,8.58,2.63,8,ashlar)
  dome(m,4.45,11.21,4.19,lime)
  gate(m,0,.13,6.39,2.22,4.28)
  m.pop()
  m.push(-54.66,0,-43)
  room(m,0,0,9.43,11.37,5.43)
  dome(m,3.76,5.55,2.74,ivory)
  m.pop()
  for(const s of [-1,1]){
    broken(m,43,s*14,pi/2,21,1.48,[2,3,3,4,5,8,7,3,1,0,1])
    fragments(m,48,s*13,22,8,18,1.05)
  }
  for(let i=-1;i<=1;i++)for(const j of [-1,1]){
    solid(m,5+i*10,j*9,8,13,-.24,.53,ashlar)
    solid(m,5+i*10,j*9,7.34,12.32,.49,.56,0x877351)
    for(const side of [-1,1]){
      for(let k=-2;k<=2;k++){
        const x=5+i*10+side*1.71,z=j*9+k*2.39
        if(i===0&&k===0&&side===1){
          m.cylinder(x,1.78,z,.12,.23,2.43,7,cedar)
          m.sphere(x,3.51,z,1.68,1.52,1.91,0x596438,7)
          m.sphere(x-.86,3.17,z+.31,1.19,1.37,1.37,0x707441,6)
        }else{
          m.sphere(x,.71,z,1.17,.36,1.06,(i+j+k*3+side)%3===0?0x777948:0x666c3a,5)
        }
      }
    }
  }
}

// Three roofed routes, each with its own clear interior. Roof segments leave transverse
// bands of daylight above cross-passages. At both ends the open arch shows the section.
function shortVault(m:M,w:number,length:number,y:number,rise:number){
  // Leave true holes in the crown. Long intervals are a single quad on each side.
  const split=Math.acos(.36/(w/2)),top=y+rise*Math.sin(split)
  const angles=[0,.25,.52,.81,1.084,split,pi/2,pi-split,pi-1.084,pi-.81,pi-.52,pi-.25,pi]
  const pt=(q:number,z:number):[number,number,number]=>[Math.cos(q)*w/2,y+rise*Math.sin(q),z]
  const part=(a:number,b:number,left:number,right:number)=>{
    m.quad(pt(a,left),pt(a,right),pt(b,right),pt(b,left),ochre)
    m.quad(pt(a,left),pt(b,left),pt(b,right),pt(a,right),lime)
  }
  for(let i=0;i<angles.length-1;i++){
    const a=angles[i],b=angles[i+1]
    let cursor=-length/2
    if(i===5||i===6){
      for(let k=-3;k<=3;k++){
        const z=k*4.23
        part(a,b,cursor,z-.49)
        cursor=z+.49
      }
    }
    part(a,b,cursor,length/2)
  }
  for(let k=-3;k<=3;k++){
    const z=k*4.23
    for(const s of [-1,1]){
      solid(m,s*.449,z,.178,1.32,top-.04,5.91,ashlar)
      solid(m,0,z+s*.576,.73,.172,top,5.91,lime)
    }
  }
}

export function lanes(m:M){
  const interval=7.43,w=4.04
  for(const j of [-1,0,1]){
    m.push(j*interval,0,0)
    for(const [k,mid] of [-39,0,39].entries()){
      m.push(0,0,mid)
      shortVault(m,w,34,3.62,1.95)
      for(const s of [-1,1]){
        m.push(0,0,s*16.61,s===1?0:pi)
        arch(m,0,3.61,0,w,1.98,6.01,.82,ivory,.22)
        m.pop()
      }
      // Adjacent passages share the same solid spine of shallow stone shops.
      for(const side of [-1,1]){
        if(side===1||j===-1)
          solid(m,side*interval/2,0,interval-w,34,-1.12,5.98,k===1?lime:ashlar)
        m.push(side*w/2,0,0,-side*pi/2)
        for(let i=-4;i<=4;i++){
          const x=i*3.73
          lancet(m,x,2.37,.047,2.77,1.17,shadow,2.28)
          frame(m,x,2.37,.064,2.77,1.17,.22,ivory,ochre,8)
          panel(m,x,.18,.06,2.53,1.95,(i+k+j)%3?cedar:olive)
          panel(m,x,.35,.094,.064,1.97,flint)
          for(const q of [-1,1])panel(m,x+q*.69,1.08,.1,1.12,.084,bronze)
          if((i+side+k)%3===0)
            m.box(x,2.69,.44,2.95,.077,1.03,side===1?red:ochre,0,.18)
        }
        m.pop()
      }
      m.pop()
    }
    m.pop()
  }
}
