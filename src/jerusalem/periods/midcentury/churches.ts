import type {M} from './stone.ts'
import {arch, ashlar, block, bronze, cap, clay, cross, disc, dusk, edge,
  flight, glass, lead, light, mason, old, pale, panel, pi, roof, shade, smooth, turn} from './stone.ts'

function drum(m:M,r:number,y:number,h:number,n:number){
  const face=r*Math.cos(pi/n)
  disc(m,0,0,r,y,y+h,ashlar,n)
  disc(m,0,0,r+.17,y+.14,y+.53,pale,n)
  disc(m,0,0,r+.31,y+h-.43,y+h,edge,n)
  for(let i=0;i<n;i++){
    m.push(0,0,0,2*pi*i/n)
    light(m,0,y+.89,face+.039,1.52,h-2.77,.88,glass,.18,pale,6)
    panel(m,0,y+.95,face+.075,.097,h-2.22,ashlar)
    for(let k=1;k<4;k++)panel(m,0,y+.88+(h-2.56)*k/4,face+.087,1.5,.087,ashlar)
    m.pop()
  }
}

function rotunda(m:M){
  disc(m,0,0,17.61,-1.68,15.27,old,24)
  disc(m,0,0,17.85,14.84,15.53,pale,24)
  for(let i=0;i<24;i++){
    m.push(0,0,0,pi*i/12)
    light(m,0,9.51,17.51,1.23,2.39,.73,dusk,.16,ashlar,4)
    m.pop()
  }
  smooth(m,()=>m.cylinder(0,16.07,0,11.3,17.87,1.21,24,0x8b8c88,pi/24))
  drum(m,11.42,16.16,6.36,16)
  smooth(m,()=>{
    turn(m,[[11.62,22.51],[11.37,24.63],[10.49,26.88],[9.22,28.8],[7.45,30.52],
      [5.52,31.76],[3.26,32.53],[2.71,32.6]],32,0x727b83,0x79838a)
    disc(m,0,0,2.78,32.36,32.62,shade,20)
    for(let k=0;k<12;k++){
      const a=k*pi/6
      disc(m,2.41*Math.sin(a),2.41*Math.cos(a),.09,32.58,33.55,bronze,6)
    }
    m.cylinder(0,33.87,0,.91,2.94,.77,16,lead)
    cross(m,34.23,1.94)
  })
}

function portal(m:M,x:number,open:boolean){
  m.push(x,0,0)
  light(m,0,.27,.045,4.17,4.23,2.18,open?dusk:0xbdaa8e,.33,ashlar,10)
  // Successive stone orders above the twin openings. The eastern one is walled up.
  for(const sign of [-1,1]){
    for(let i=0;i<3;i++){
      const px=sign*(2.23+i*.231)
      disc(m,px,.23,.121,.29,4.51,i===1?old:pale,8)
      block(m,px,.23,.3,.36,4.27,4.58,edge)
    }
  }
  for(let i=0;i<13;i++){
    const point=(k:number,r:number):[number,number,number]=>[-r*Math.cos(k*pi/13),4.51+r*Math.sin(k*pi/13),.29]
    m.quad(point(i,2.47),point(i+1,2.47),point(i+1,2.78),point(i,2.78),i%2 ? old:pale)
  }
  block(m,0,.17,4.5,.32,4.21,4.66,pale)
  if(open){
    for(const sign of [-1,1]){
      panel(m,sign*.96,.26,.092,1.84,3.89,0x523f30)
      for(let j=0;j<4;j++)panel(m,sign*.96,.58+.93*j,.103,1.65,.11,0x826245)
    }
  }else for(let i=1;i<11;i++)panel(m,0,.27+i*.39,.081,4.05,.027,old)
  light(m,0,8.17,.082,4.14,3.11,2.26,shade,.38,pale,10)
  panel(m,0,8.17,.123,.23,4.96,pale)
  for(const sign of [-1,1]){
    light(m,sign*1.07,8.17,.156,1.56,2.87,.96,glass,.091,ashlar)
    panel(m,sign*1.07,8.17,.173,.076,3.57,old)
  }
  m.pop()
}

function bell(m:M){
  block(m,0,0,9.83,10.51,-1.24,21.82,old)
  for(const y of [8.1,13.83,20.6,21.54])block(m,0,0,10.16,10.84,y,y+.31,pale)
  for(let j=0;j<4;j++){
    m.push(0,0,0,j*pi/2)
    const outer=j%2===0 ? 5.32:4.97
    for(const x of [-2.14,2.14]){
      light(m,x,14.56,outer,3.23,3.51,1.72,shade,.24,pale)
      for(const a of [-.78,.78])light(m,x+a,14.57,outer+.044,1.22,2.87,.84,dusk,.13,old)
      disc(m,x,outer+.23,.18,14.45,18.16,pale,8)
      light(m,x,9.12,outer,1.77,2.1,1.03,old,.22,ashlar)
    }
    m.pop()
  }
  smooth(m,()=>roof(m,0,0,10.37,10.94,21.84,1.32,clay))
}

export const sepulchre=mason(m=>{
  m.push(0,0,0,.108)
  // West rotunda and smaller dome over the eastern nave.
  m.push(-16.19,0,-1)
  rotunda(m)
  m.pop()
  block(m,11.96,-.9,33.22,28.77,-1.37,14.52,ashlar)
  disc(m,27.13,-2.6,10.17,-1.56,14.64,pale,16)
  disc(m,27.13,-2.6,10.41,14.47,14.92,ashlar,16)
  for(let i=1;i<=7;i++){
    m.push(27.13,0,-2.6,i*pi/8)
    light(m,0,8.17,10.02,1.21,3.16,.8,dusk,.24,ashlar)
    block(m,-1.83,10,.54,.74,.22,14.36,ashlar)
    m.pop()
  }
  cap(m,26.81,-2.6,14.89,8.36,2.64,old,16)
  m.push(8.99,0,-.41)
  drum(m,8.71,14.36,6.36,12)
  smooth(m,()=>{
    cap(m,0,0,20.7,8.82,7.21,lead,24)
    disc(m,0,0,.75,27.71,28.26,bronze)
    cross(m,28.26,2.02)
  })
  m.pop()

  // Northern chapels and adjoining low convent rooms on the eastern terrace.
  block(m,3.75,-17.12,22.19,12.1,-1.31,10.41,pale)
  block(m,29.57,1.35,28.47,33.85,-1.56,6.14,old)
  block(m,33.48,13.41,18.23,7.52,6.14,9.1,ashlar)
  for(let i=0;i<4;i++)cap(m,26.84+i*4.36,13.19,9.1,2.13,1.33,pale)
  disc(m,39.23,2.15,4.12,6.14,9.1,ashlar,10)
  cap(m,39.23,2.15,9.1,4.11,2.84,0xbda98d)
  block(m,7,23.31,35.3,20.4,-1.32,.17,0xcab99f)
  for(let j=0;j<6;j++)block(m,7,25.1+1.41*j,34.9,.045,.169,.178,old)
  block(m,5.27,11.52,15.62,10.27,-1.14,15.02,ashlar)
  block(m,5.27,11.52,15.86,10.44,15.02,15.47,pale)
  m.push(5.27,0,16.66)
  block(m,0,.18,15.9,.58,7.79,8.16,edge)
  portal(m,-3.47,true)
  portal(m,3.47,false)
  // Wooden ladder below the eastern upper window.
  smooth(m,()=>{
    for(const x of [3.51,4.01])m.beam([x,8.17,.55],[x,10.83,.15],.07,0x8f673f)
    for(let i=0;i<8;i++)m.box(3.76,8.39+i*.32,.517-.048*i,.55,.052,.06,0x906c41)
  })
  m.pop()
  m.push(-7.66,0,16.21)
  bell(m)
  m.pop()
  block(m,-16.58,20.77,11.2,12.69,-1.26,7.73,ashlar)
  for(const x of [-19,-14.71])cap(m,x,22,7.73,2.23,1.49,old)
  for(const x of [-18.9,-14.4])light(m,x,.25,27.19,2.1,3.33,1.29,dusk,.24,pale)
  for(const x of [27,31,35,39])light(m,x,2.91,18.34,1.17,1.26,.71,dusk,.17,pale)
  // Raised side chapel against the eastern end of the main façade.
  m.push(16.82,0,17.64)
  block(m,0,0,7.18,6.34,-1.22,4.84,pale)
  for(let side=0;side<4;side++){
    m.push(0,0,0,side*pi/2)
    const d=side%2===0 ? 2.81:3.17
    arch(m,0,8.06,d,4.8,2.09,10.43,.58,ashlar)
    for(const x of [-2.83,2.83])block(m,x,d,.91,.58,4.84,10.43,pale)
    m.pop()
  }
  block(m,0,0,7.33,6.49,10.43,10.73,edge)
  cap(m,0,0,10.73,3.14,2.37,old)
  m.push(0,0,3.13)
  flight(m,3.8,4.67,7.69,21,.17)
  m.pop()
  m.pop()
  m.pop()
})

function belfry(m:M,w:number,base:number,top:number){
  for(let j=0;j<4;j++){
    m.push(0,0,0,j*pi/2)
    m.push(0,0,w*.5-.41)
    for(const s of [-1,1]){
      block(m,s*(w*.5-.48),0,.96,.85,base,top,pale)
      arch(m,s*(w*.25-.18),top-2.26,0,w*.5-1.12,1.43,top,.85,edge)
    }
    disc(m,0,0,.26,base,top-1.85,ashlar,8)
    m.pop()
    m.pop()
  }
  block(m,0,0,w+.62,w+.62,top,top+.54,edge)
}

export const redeemer=mason(m=>{
  m.push(0,0,0,.052)
  block(m,0,0,36,18,-1.45,9.1,pale)
  block(m,0,0,36,9.3,9.1,12.15,ashlar)
  disc(m,17.32,0,5.44,-1.39,9.48,pale,12)
  smooth(m,()=>{
    roof(m,0,0,36.8,18.5,9.1,1.99,lead)
    roof(m,0,0,36.79,9.66,12.12,2.11,lead)
    cap(m,17.32,0,9.48,5.48,2.34,lead)
  })
  for(const side of [-1,1]){
    m.push(0,0,side*9.06,side===1?0:pi)
    for(let j=-3;j<=3;j++)light(m,j*4.78,3.23,0,1.36,3.04,.78,glass,.21,edge)
    m.pop()
  }
  m.push(-18.04,0,0,-pi/2)
  light(m,0,0,.046,3.84,3.46,2.12,dusk,.37,pale,10)
  for(const x of [-2.51,2.51])disc(m,x,.31,.24,0,3.75,old)
  m.cylinder(0,8.93,.061,2.22,2.22,.2,24,old,0,pi/2)
  m.cylinder(0,8.93,.21,1.94,1.94,.13,24,glass,0,pi/2)
  for(let i=0;i<6;i++)m.box(0,8.93,.35,.15,3.91,.13,pale,0,0,i*pi/6)
  m.cylinder(0,8.93,.39,.44,.44,.16,12,edge,0,pi/2)
  m.pop()
  m.push(-11.71,0,-6.96)
  block(m,0,0,7.68,7.68,-1.33,28.13,pale)
  for(const y of [12,20.24,27.84])block(m,0,0,8.15,8.15,y,y+.34,edge)
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    for(const y of [14.16,22.23])light(m,0,y,3.89,1.13,2.82,.57,dusk,.11,ashlar)
    m.pop()
  }
  belfry(m,7.68,28.13,34.29)
  belfry(m,7.68,34.83,39.61)
  smooth(m,()=>{
    m.cylinder(0,41.23,0,0,5.83,2.23,4,lead,pi/4)
    cross(m,42.34,1.63)
  })
  m.pop()
  m.pop()
})

export const dormition=mason(m=>{
  m.push(0,0,0,-.09)
  disc(m,0,0,11.02,-1.54,13.48,pale,24)
  for(let i=0;i<6;i++){
    const a=i*pi/3
    m.push(0,0,0,a)
    disc(m,0,10.16,3.98,-1.23,9.41,ashlar,12)
    smooth(m,()=>cap(m,0,10.16,9.41,4.16,2.77,lead))
    for(const j of [-1,0,1]){
      m.push(0,0,10.16,j*pi/6)
      light(m,0,3.58,3.89,1.06,2.77,.71,glass,.19,pale)
      m.pop()
    }
    m.pop()
  }
  drum(m,10.16,12.89,7.69,16)
  smooth(m,()=>{
    turn(m,[[10.65,20.56],[10.38,21.76],[5.41,32.66],[2.57,37.24],[0,39.67]],24,lead,0x5f676e)
    cross(m,39.47,2.28)
  })
  for(let i=0;i<4;i++){
    const a=pi*.25+i*pi*.5,x=Math.sin(a)*10.42,z=Math.cos(a)*10.42
    disc(m,x,z,2.19,4.17,24.26,ashlar,10)
    disc(m,x,z,2.4,23.89,24.29,edge,10)
    m.cylinder(x,26.77,z,0,2.49,5.03,10,lead)
  }
  // The convent and detached bell tower lie southwest of the round church.
  for(const [x,z,yaw] of [[-11.43,18.51,0],[-23.92,8.26,pi/2]]){
    m.push(x,0,z,yaw)
    block(m,0,0,22.13,9.97,-1.44,9.46,ashlar)
    smooth(m,()=>roof(m,0,0,22.64,10.51,9.46,2.04,clay))
    for(const side of [0,pi]){
      m.push(0,0,0,side)
      for(const x of [-8.31,-4.15,0,4.15,8.31]){
        light(m,x,4.19,5.01,1.73,2.49,1.02,glass,.16,pale)
        light(m,x,.37,5.01,1.91,2.19,.96,dusk,.16,pale)
      }
      m.pop()
    }
    m.pop()
  }
  m.push(-28.43,0,32.31)
  block(m,0,0,8.95,8.95,-1.38,29.24,pale)
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    for(const x of [-1.21,1.21])light(m,x,13.62,4.54,1.38,5.16,.74,shade,.23,ashlar)
    m.cylinder(0,24.71,4.53,1.98,1.98,.19,20,dusk,0,pi/2)
    m.cylinder(0,24.71,4.65,1.72,1.72,.1,20,edge,0,pi/2)
    m.box(0,25.32,4.77,.14,1.42,.09,dusk)
    m.box(.43,24.69,4.77,1.09,.14,.11,dusk)
    m.pop()
  }
  belfry(m,8.95,29.23,35.64)
  m.cylinder(0,40.24,0,0,6.94,8.21,4,lead,pi/4)
  cross(m,44.29,2.23)
  m.pop()
  m.pop()
})
