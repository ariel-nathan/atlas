import {arch,around,blue,cream,doors,frame,glass,gold,green,jade,jewel,lead,lime,old,opening,
  pale,panel,pi,pitched,rim,rose,shadow,shaft,shell,slab,stone,sun,wall,dome,type Mesh} from './masonry.ts'
import {low,upper} from './controls.ts'

const radius=53.75/2,face=radius*Math.cos(pi/8),width=2*radius*Math.sin(pi/8)

/** Abstract glass foliage, with each leaf independently laid into the field.
 * All coordinates here are in the plane of one of the eight façades. */
function spray(m:Mesh,x:number,y:number,z:number,scale:number) {
  for(const s of [-1,1]) {
    const p=s*scale
    for(let i=0;i<3;i++) {
      const h=y+i*scale*.38
      const a:[number,number,number]=[x+.37*p,h+.06*scale,z]
      const b:[number,number,number]=[x+.12*p,h+.23*scale,z]
      m.quad([x,h,z],s>0?a:b,[x+.57*p,h+.34*scale,z],s>0?b:a,i===1?0x82ab88:0x639174)
      jewel(m,x+p*.52,h+.38*scale,z+.02,.15*scale,.19*scale,sun)
    }
  }
  panel(m,x,y,z+.03,scale*.059,scale*1.38,sun)
  jewel(m,x,y+scale*1.36,z+.042,scale*.29,scale*.5,pale)
}

function faceOfRock(m:Mesh,axis:boolean) {
  const bay=width/7
  panel(m,0,.48,0,width,4.2,0xa38c74)
  panel(m,0,4.6,.025,width,6.64,blue)
  for(let k=-3;k<=3;k++) {
    const x=k*bay
    if(!axis||k!==0) {
      const c=k%3?0xd6c7b3:0xc5bbad
      panel(m,x,.57,.06,bay-.12,3.98,pale)
      for(const s of [-1,1]) {
        const u=x+s*bay*.215
        panel(m,u,.72,.08,bay*.414,3.67,c)
        const v=s*.6
        if(s>0)m.quad([u-v,.79,.092],[u-v*.57,.79,.092],[u+v,3.85,.092],[u+v,4.22,.092],pale)
        else m.quad([u-v,.79,.092],[u+v,4.22,.092],[u+v,3.85,.092],[u-v*.57,.79,.092],pale)
        jewel(m,u,2.34,.106,.31,.81,0xbeae95)
      }
    }
    const blind=Math.abs(k)===3
    if(axis&&k===0)continue
    opening(m,x,5.03,.056,2.17,3.91,blind?jade:glass,0xc79b4a,.18,11)
    frame(m,x,7.885,.14,0,()=>arch(m,1.126,.2,.17,cream,gold,11))
    if(blind) {
      spray(m,x,5.48,.29,1.47)
    } else {
      panel(m,x,5.05,.123,1.77,2.89,0x314747)
      for(let i=-2;i<=2;i++) {
        const h=3.62-.092*i*i
        panel(m,x+.345*i,5.07,.15,.061,h,lime)
        for(let j=0;j<5;j++)jewel(m,x+.345*i,5.33+.6*j,.157,.2,.37,(i+j)%2?0x557877:0x695e4b)
      }
      for(const y of [5.88,6.83,7.78])panel(m,x,y,.175,1.93,.068,cream)
    }
    m.box(x,4.923,.085,bay-.39,.2,.31,cream)
    for(const s of [-1,1]) {
      const u=x+s*1.23
      m.box(u,6.39,.11,.135,2.93,.15,green)
      m.box(u,7.839,.18,.279,.154,.22,pale)
    }
    spray(m,x,9.36,.21,.83)
    jewel(m,x+1.26,9.55,.15,.46,.64,gold)
    jewel(m,x+1.26,9.55,.16,.23,.33,jade)
  }
  for(const y of [4.51,10.77,11.21]) {
    m.box(0,y,.079,width,.12,.23,sun)
    m.box(0,y-.112,.066,width,.087,.18,pale)
  }
  for(let i=0;i<48;i++) {
    const u=width*((i+.5)/48-.5)
    jewel(m,u,10.952,.11,.295,.236,i%2?cream:sun)
  }
  if(!axis)return
  opening(m,0,0,.18,4.2,7.54,glass,cream,.24,13)
  frame(m,0,.06,.24,0,()=>doors(m,3.41,5.09))
  // A shallow covered porch on paired marble shafts at each axial door.
  for(const s of [-1,1])for(const x of [2.44,3.19]) {
    shaft(m,s*x,2.61,5.45,.245,x<3?rose:green,true)
  }
  frame(m,0,5.45,2.62,0,()=>{
    arch(m,2.33,.54,.66,pale,lime,15,3.05)
    for(const s of [-1,1])wall(m,s*3.14,0,.64,.66,0,3.05,cream)
  })
  m.box(0,8.54,1.56,6.98,.31,3.14,cream)
  m.box(0,8.79,1.59,7.24,.19,3.41,lead)
  m.box(0,.038,1.54,7.21,.076,3.53,pale)
  for(const s of [-1,1])m.box(s*2.75,5.61,1.36,1.04,.32,2.45,cream)
}

function octagon(m:Mesh) {
  m.cylinder(0,5.73,0,radius,radius,11.54,8,lime,pi/8)
  m.cylinder(0,.225,0,radius+.45,radius+.55,.51,8,cream,pi/8)
  around(m,8,face+.022,k=>faceOfRock(m,k%2===0))
  m.cylinder(0,11.53,0,radius+.37,radius+.05,.42,8,cream,pi/8)
  m.cylinder(0,11.86,0,radius+.61,radius+.66,.26,8,lead,pi/8)
  m.cylinder(0,13,0,12.55,radius+.61,2.03,8,lead,pi/8)
  around(m,8,0,()=>{
    for(let j=-5;j<=5;j++) {
      const t=j/11
      m.beam([t*21,12,25.34],[t*9.53,14.06,11.56],.058,rim)
    }
  })
  const r=11.61
  m.cylinder(0,17.63,0,r,r,8.63,48,jade)
  m.cylinder(0,14.15,0,11.83,11.83,.33,48,lime)
  around(m,16,r,k=>{
    opening(m,0,15.25,.022,2.26,4.58,glass,cream,.225,13)
    for(const i of [-1,0,1])panel(m,i*.527,15.28,.099,.119,4.32-.18*Math.abs(i),lime)
    for(const y of [16.21,17.29,18.36])panel(m,0,y,.105,2.21,.091,pale)
    m.box(0,15.12,.076,2.81,.21,.42,pale)
    frame(m,0,18.71,.17,0,()=>arch(m,1.215,.21,.181,sun,gold,11))
    if(k%2===0)jewel(m,0,20.44,.112,.45,.55,sun)
  })
  around(m,16,r,()=>{
    spray(m,0,16.75,.09,1.22)
    spray(m,0,18.59,.09,.99)
    for(const y of [15.6,16.12,20.45])jewel(m,0,y,.125,.38,.4,gold)
  },pi/16)
  for(const y of [14.63,20.91,21.63])m.cylinder(0,y,0,r+.16,r+.14,.16,48,sun)
  m.cylinder(0,21.29,0,r+.08,r+.12,.49,48,blue)
  m.cylinder(0,21.92,0,11.99,11.85,.31,48,cream)
  // Slightly swelling timber outer shell above the cylindrical drum.
  shell(m,64,[[12,22.07],[12.05,22.48],[11.98,23.86],[11.75,25.17],[11.27,26.55],
    [10.69,27.91],[9.79,29.18],[8.82,30.32],[7.48,31.37],[6.12,32.27],[4.55,33.05],
    [2.83,33.64],[1.31,34.01],[0,34.14]],lead,2,0xa3aeb5)
  m.cylinder(0,34.22,0,.23,.83,.46,16,gold)
  m.cylinder(0,34.85,0,.08,.15,1.17,12,gold)
  m.sphere(0,34.78,0,.32,.34,.32,sun,12)
}

/** A reading of the Chain pavilion's eight columns and six inner piers. */
function chain(m:Mesh) {
  m.cylinder(0,.119,0,7.41,7.42,.24,16,pale)
  const R=6.46,half=R*Math.sin(pi/8)
  around(m,8,R,()=>shaft(m,0,0,4.21,.257,green,true),pi/8)
  around(m,8,R*Math.cos(pi/8),i=>{
    frame(m,0,4.21,0,0,()=>arch(m,half-.31,.31,.55,cream,rose,11,2.6))
    if(i===0)frame(m,0,.18,0,pi,()=>{
      wall(m,0,0,4.47,.81,0,6.55)
      opening(m,0,.19,.41,2.49,3.75,jade,pale,.18,11)
      frame(m,0,2.66,.56,0,()=>arch(m,1.34,.18,.23,sun,gold,13))
    })
  })
  around(m,6,3.49,()=>{
    wall(m,0,0,.73,.73,.18,6.93,cream)
    m.box(0,6.96,0,.89,.36,.9,rose)
  },pi/6)
  m.cylinder(0,6.9,0,7.23,7.21,.32,8,cream,pi/8)
  m.cylinder(0,7.46,0,3.95,7.42,.86,8,lead,pi/8)
  m.cylinder(0,8.67,0,3.84,3.84,1.99,12,jade,pi/12)
  around(m,12,3.724,()=>{
    opening(m,0,8,.014,.78,1.26,glass,pale,.11)
    m.box(0,9.45,.1,1.97,.12,.33,sun)
  })
  dome(m,9.63,3.97,3.57,lead,24)
  m.cylinder(0,13.22,0,.09,.3,.32,8,gold)
}

function shelter(m:Mesh,piers:boolean) {
  slab(m,0,0,5.33,5.33,-.1,.14,pale)
  for(const s of [-1,1])for(const t of [-1,1]) {
    if(piers)wall(m,s*2,t*2,.61,.61,.13,3.75,cream)
    else shaft(m,s*2,t*2,3.75,.24,rose,true)
  }
  around(m,4,2,()=>frame(m,0,3.74,0,0,()=>arch(m,1.72,.28,.54,cream,stone,9,2.08)))
  if(!piers)frame(m,0,0,2,pi,()=>{
    wall(m,0,0,3.64,.49,.12,5.76)
    opening(m,0,.23,.25,1.68,3,jade,pale)
  })
  m.box(0,5.89,0,5,.22,5,cream)
  m.cylinder(0,6.21,0,2.34,2.43,.51,8,stone,pi/8)
  dome(m,6.43,2.36,2.14)
}

export function shrines(m:Mesh) {
  frame(m,0,upper,0,0,()=>{
    octagon(m)
    frame(m,37.47,0,0,0,()=>chain(m))
    frame(m,-37,0,-31,0,()=>shelter(m,false))
    frame(m,-37,0,-20,0,()=>shelter(m,true))
  })
}

function brassDoor(m:Mesh,x:number,z:number,size:number,bronze:boolean) {
  frame(m,x,0,z,0,()=>{
    opening(m,0,.05,0,size+1,7.86,shadow,cream,.25,13)
    frame(m,0,.08,.05,0,()=>doors(m,size,5.01,bronze))
    for(const s of [-1,1])shaft(m,s*(size/2+.61),.26,5.31,.235,s<0?green:rose,true)
    frame(m,0,5.29,.27,0,()=>arch(m,size/2+.39,.39,.49,pale,lime,13))
  })
}

/** Seven north–south aisles. Nave width 13 m, each lower aisle 6.5 m. */
export function prayerHall(m:Mesh) {
  m.push(0,low,0)
  wall(m,0,0,52,73,-2,9.04,stone)
  m.box(0,8.93,0,52.46,.36,73.42,cream)
  // Late porch omitted. Five entrances and a pair of high lights.
  frame(m,0,0,-36.5,pi,()=>{
    for(const u of [-16.25,-9.75,0,9.75,16.25])brassDoor(m,u,0,u===0?4.62:3.45,u===0)
    for(const s of [-1,1]) {
      for(const j of [-1,1])opening(m,s*22.75+j*.972,3.67,0,1.51,3.63,glass,cream,.18)
      m.box(s*25.16,4.46,.215,.89,8.82,.51,lime)
    }
  })
  for(const s of [-1,1]) {
    frame(m,26*s,0,0,s*pi/2,()=>{
      for(let k=0;k<11;k++) {
        const x=73*(k-5)/11
        if(s===1&&k>0)brassDoor(m,x,0,3.01,false)
        else for(const t of [-1,1])opening(m,x+t,4.06,0,1.27,3.32,glass,pale)
        m.box(x-3.06,4.42,.18,.44,8.84,.4,lime)
      }
    })
    for(let j=0;j<3;j++) {
      frame(m,s*(9.75+j*6.5),0,0,0,()=>pitched(m,6.5,73,9.12,.88,lead,rim,22))
    }
  }
  wall(m,0,0,13,73,9.02,14.73,lime)
  for(const s of [-1,1])frame(m,s*6.5,0,0,s*pi/2,()=>{
    for(let j=0;j<11;j++) {
      const x=73*(j-5)/11
      if(s*x< -20)continue
      for(const a of [-1,1])opening(m,x+a*1.03,10.48,0,1.55,3.13,glass,pale,.164)
      m.box(x-3,12.04,.14,.48,5.32,.33,cream)
    }
    m.box(0,14.58,.08,73,.27,.36,pale)
  })
  for(const a of [0,pi])frame(m,0,0,0,a,()=>{
    for(let k=-2;k<=2;k++)opening(m,k*2.04,10.32,36.53,1.3,3.76-.33*Math.abs(k),glass,cream,.17)
    if(a===0)for(const s of [-1,1])for(let j=0;j<3;j++) {
      for(const t of [-1,1])opening(m,s*(9.75+j*6.5)+t,4.01,36.52,1.34,3.62,glass,pale)
    }
  })
  frame(m,0,0,-7.6,0,()=>pitched(m,13.41,57.8,14.83,3.19,lead,rim,26))
  frame(m,0,0,28.42,0,()=>{
    wall(m,0,0,15.27,15.15,9.13,17.22)
    m.box(0,17.32,0,15.72,.35,15.6,cream)
    m.cylinder(0,19.16,0,7.26,7.26,3.44,24,old)
    around(m,16,7.26,()=>{
      opening(m,0,17.91,.04,1.32,2.45,glass,cream,.16)
      panel(m,0,18,.14,.1,2.19,lime)
    })
    m.cylinder(0,20.8,0,7.54,7.55,.32,32,cream)
    shell(m,48,[[7.61,20.97],[7.65,21.73],[7.48,23.19],[6.99,24.6],
      [6.17,25.88],[5.1,26.94],[3.59,27.92],[2,28.53],[0,28.8]],lead,2)
    m.cylinder(0,29,0,.13,.47,.52,12,gold)
    m.sphere(0,29.36,0,.2,.26,.2,sun)
  })
  m.pop()
}
