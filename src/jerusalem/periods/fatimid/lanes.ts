import {arcade,arch,brick,cedar,cream,dome,doors,earth,flags,frame,iron,lime,old,opening,pale,panel,
  pi,rose,shadow,shaft,slab,stone,wall,type Mesh} from './masonry.ts'

/** A reused arched crossing, in local north–south orientation. The width
 * between the jambs also controls the street strokes through these models. */
function crossing(m:Mesh,w:number,d:number,h:number,north:boolean) {
  const r=w/2
  for(const s of [-1,1]) {
    const x=s*(r+3.12)
    wall(m,x,0,6.24,d,-1.65,h,stone)
    m.box(x,h+.145,0,6.41,.36,d+.27,cream)
    for(const z of [-1,1]) {
      frame(m,x,0,z*d/2,z>0?0:pi,()=>{
        for(let i=0;i<5;i++)for(let k=-1;k<=1;k++) {
          const u=k*1.93+(i%2)*.21
          m.box(u,.42+i*.8,.017,1.86,.768,.12,
            (i+k)%3===0?old:(k%2?stone:lime))
        }
        if(north) {
          m.box(0,4.29,.11,5.94,.33,.41,cream)
          for(const i of [-1,1])opening(m,i*1.23,5.05,.035,.94,2.01,shadow,lime,.18)
        } else {
          panel(m,0,5.3,.04,4,1.52,old)
          panel(m,0,5.4,.09,3.83,1.32,lime)
        }
      })
    }
  }
  const spring=north?4.23:4.56
  frame(m,0,spring,0,0,()=>arch(m,r,.74,d,lime,stone,17,h-spring))
  for(const a of [0,pi])frame(m,0,0,0,a,()=>{
    for(const s of [-1,1]) {
      const x=s*(r+.51)
      m.box(x,spring/2,d/2+.129,.91,spring,.49,old)
      m.box(x,spring,d/2+.192,1.23,.34,.66,cream)
      m.box(x,.32,d/2+.13,1.21,.63,.66,lime)
    }
    frame(m,0,spring,d/2+.23,0,()=>arch(m,r+.06,.82,.55,cream,stone,17))
    frame(m,0,spring,d/2+.22,0,()=>arch(m,r+.87,.16,.37,old,rose,17))
    m.box(0,h-.63,d/2+.13,w+12.6,.39,.49,cream)
  })
  m.box(0,h+.18,0,w+.36,.4,d+.34,pale)
  for(const s of [-1,1])m.box(0,h+.74,s*(d/2-.26),w+12.42,.84,.63,stone)
}

/** Public front of the northern fork. Old shafts appear in short lengths
 * of porch on the two sides of the street. */
export function northGate(m:Mesh) {
  slab(m,0,7,26.4,24,-1.6,.121,lime)
  frame(m,0,0,7,0,()=>flags(m,26.36,23.97,.131,13,21))
  crossing(m,6.28,7.44,9.13,true)
  for(const s of [-1,1])frame(m,s*10.48,0,11.47,-s*pi/2,()=>{
    wall(m,0,0,13.79,4.56,.09,5.72)
    for(let i=-1;i<=1;i++)opening(m,4.32*i,.13,2.29,2.89,4.1,cedar,cream,.17)
    m.push(0,.12,4.51)
    arcade(m,4,3.28,3.48,.23)
    m.pop()
    m.box(0,5.55,1.25,14.46,.39,7.8,old)
    m.box(0,5.83,1.25,14.12,.24,7.6,lime)
    for(const a of [0,pi])frame(m,0,0,0,a,()=>{
      opening(m,0,2.35,2.29,1.21,2.08,shadow,cream)
      m.box(0,6.16,2.17,13.88,.43,.36,stone)
    })
  })
}

export function davidGate(m:Mesh) {
  slab(m,8.5,0,27,23,-1.51,.139,0xc3ac8d)
  frame(m,8.5,0,0,0,()=>flags(m,26.91,22.97,.147,16,19))
  frame(m,0,0,0,pi/2,()=>crossing(m,6.55,8.9,9.92,false))
  frame(m,14.44,0,-8.67,0,()=>{
    wall(m,0,0,16.63,5.21,0,8.42)
    m.push(0,.14,4.97)
    arcade(m,4,3.93,3.23,.29)
    m.pop()
    for(let i=-2;i<=2;i++) {
      if(i%2===0)opening(m,3.07*i,.16,2.63,2.16,3.67,shadow,pale,.13)
      opening(m,i*3.08,5.91,2.63,1.06,1.94,shadow,lime,.11)
    }
    m.box(0,5.67,4.03,16.85,.45,3.79,old)
    m.box(0,8.54,0,16.92,.37,5.69,pale)
    m.box(0,8.86,2.43,16.84,.46,.34,stone)
  })
  // The stepped base of earlier masonry survives in the quarter to the south.
  frame(m,8.91,0,17.95,0,()=>{
    wall(m,0,0,14.92,12.44,-2,5.42,old)
    for(let i=0;i<5;i++)for(let j=0;j<6;j++) {
      m.box((j-2.5)*2.45,.53+i*1.01,6.25,2.37,.95,.34,(i+j)%3?stone:lime)
    }
    wall(m,0,0,13.19,10.57,5.41,8.19,stone)
    m.box(0,8.23,0,13.72,.37,11.05,lime)
    m.box(-.55,8.61,-4.93,12.28,.51,.61,old)
    m.box(6.19,8.57,1.18,.81,.42,7.81,old)
  })
}

function shutters(m:Mesh,variant:number) {
  opening(m,0,.12,0,2.92,3.77,shadow,lime,.26,9)
  if(variant%4===0) {
    frame(m,0,.13,.057,0,()=>doors(m,2.66,2.46))
  } else {
    for(const s of [-1,1]) {
      frame(m,s*1.41,.1,.071,s*.55,()=>{
        m.box(-s*.36,1.19,0,.74,2.31,.13,variant%2?cedar:earth)
        for(let k=-1;k<=1;k++)m.box(-s*.36,1.19+k*.86,.09,.72,.094,.094,iron)
      })
    }
    m.box(0,.62,.35,2.47,1.07,.65,old)
    m.box(0,1.23,.38,2.69,.16,.77,cream)
  }
  m.box(0,3.26,1.2,4.19,.14,2.56,variant%3?0x915d3b:0xa87546,0,.214)
  for(const s of [-1,1])m.beam([1.56*s,2.23,.07],[1.56*s,2.98,2.14],.124,cedar)
  for(let i=0;i<6;i++)m.box((i-2.5)*.651,3.32,1.24,.069,.132,2.65,cedar,0,.214)
  if(variant%4===1)m.box(0,2.76,2.45,3.78,.5,.088,brick)
}

/** A 72 m segment. The joins and open slots in upper storeys vary
 * independently on each side of the older paved axis. */
export function marketStreet(m:Mesh) {
  slab(m,0,0,25.43,72,-1.78,.081,0xac9d85)
  flags(m,8.3,72,.098,6,62)
  for(const s of [-1,1])frame(m,s*8.41,0,0,-s*pi/2,()=>{
    const spans=s===1?[3,4,2,4,3]:[5,3,4,4]
    let cursor=-36
    for(const [k,bays] of spans.entries()) {
      const width=bays*4.5
      const h=7.88+((k*3+bays)%5)*.27
      frame(m,cursor+width/2,0,0,0,()=>{
        wall(m,0,0,width-.064,8.51,-1.27,4.59,k%2?stone:lime)
        m.box(0,4.53,0,width,.31,8.88,cream)
        wall(m,0,-.52,width-.12,7.38,4.56,h,k%3?stone:rose)
        for(let j=0;j<bays;j++) {
          const x=4.5*(j-(bays-1)*.5)
          frame(m,x,0,4.27,0,()=>shutters(m,k+j+(s>0?1:0)))
          for(const i of [-1,1]) {
            opening(m,x+i*.64,5.42,3.2,.86,1.85,shadow,cream,.088)
            m.box(x+i*.64,6.24,3.24,.073,1.56,.17,cedar)
          }
          if((j+k)%4===0)m.box(x,5.36,3.57,3.03,.21,.93,cedar)
        }
        m.box(0,h+.07,-.52,width,.24,7.84,old)
        m.box(0,h+.27,-.52,width-.05,.19,7.6,lime)
        for(const a of [-1,1])m.box(0,h+.52,-.52+3.54*a,width-.08,.42,.34,stone)
        if(k===1)dome(m,h+.36,2.45,1.22,lime,12)
      })
      cursor+=width
    }
    for(let j=0;j<=16;j++) {
      const x=(j-8)*4.47
      if(j%4===1)shaft(m,x,6.51,3.06,.184,old)
      m.box(x,.167,4.31,.11,.08,1.06,old)
    }
  })
}
