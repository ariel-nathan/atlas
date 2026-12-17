import {
  type M, pi, stone, cream, chalk, ash, sand, shade, pane, lead, timber, umber,
  block, drum, facets, faces, column, recess, panel, ring, bay, light, dome, seams, cross
} from './masonry.ts'

/** Vertical scales estimated from Wilson 22a/b, 23a/b and Pierotti XXXI.
 * The ledge ladder appears in the photograph of the south elevation. */
function portalPair(m:M) {
  m.push(21.31,0,23.79)
  for(const side of [-1,1]){
    const x=side*2.52
    for(const level of [0,1]){
      const y=level?9.23:.17, head=level?13.13:3.79
      recess(m,x,y,.025,4.46,head-y+2.25,ash,.29,2.25,12)
      recess(m,x,y,.057,3.68,head-y+1.9,level?umber:stone,.31,1.9,12)
      for(let i=0;i<3;i++){
        const w=3.35+i*.49
        ring(m,x,head,.18+i*.035,w,1.89+i*.176,.214,
             i===1?ash:cream,i===1?sand:stone,.31,24)
        for(const sign of [-1,1])column(m,x+sign*(w*.5+.067),y,.184+i*.046,head-y,.105,i%2?ash:cream)
      }
      if(level) {
        recess(m,x,9.94,.135,2.7,4.48,pane,.42,1.31,10)
        ring(m,x,13.1,.154,2.74,1.32,.2,stone,chalk,.4,10)
        for(let k=-3;k<=3;k++)panel(m,x+k*.342,9.95,.175,.061,4.17-.12*k*k,0x958c79)
        for(let k=1;k<10;k++)panel(m,x,9.84+k*.418,.183,k===9?1.71:2.55,.06,0x8f8b7c)
      } else if(side===1){
        block(m,x,.1,.042,3.31,3.71,.15,sand)
      } else {
        panel(m,x,.11,.119,3.33,3.62,0x211f1e)
        for(const sign of [-1,1]) {
          m.box(x+1.29*sign,1.86,.17,.68,3.55,.12,0x543d32)
          for(let i=0;i<4;i++)panel(m,x+1.29*sign,.31+i*.87,.239,.51,.58,timber)
        }
      }
      if(!level){
        m.box(x,3.84,.207,3.74,.47,.24,cream)
        for(let i=-5;i<=5;i++)panel(m,x+i*.307,3.74,.34,.158,.21,sand)
      }
    }
  }
  m.box(0,7.88,.06,13.81,.33,.47,cream)
  m.box(0,8.18,.12,13.54,.14,.53,ash)
  m.box(.21,8.79,.36,10.33,.17,.91,stone)
  m.box(0,17.27,.18,13.83,.25,.62,cream)
  m.box(0,17.54,.16,14.02,.23,.72,sand)
  for(let i=-20;i<=20;i++)m.box(i*.327,17.06,.19,.155,.24,.36,stone)
  for(const y of [17.71,18.19,18.8])m.box(0,y,.08,13.42,.072,.072,shade)
  for(let i=-11;i<=11;i++)m.box(i*.577,18.22,.08,.059,1.17,.065,shade)
  for(const side of [-1,1]) {
    m.beam([2.52+side*.295,8.91,.72],[2.52+side*.295,10.67,.24],.068,timber)
  }
  for(let i=0;i<6;i++)m.box(2.52,9.04+i*.282,.692-i*.077,.66,.048,.069,0xb28451)
  m.pop()
}

function belfry(m:M) {
  m.push(8.67,0,22.6)
  block(m,0,-3.5,0,10.84,21.27,10.84,sand)
  faces(m,10.84,10.84,()=>{
    recess(m,0,4.69,.02,7.37,9.83,ash,.51,4.01,12)
    recess(m,0,4.69,.06,6.39,9.25,sand,.51,3.54,12)
    ring(m,0,10.51,.083,7.42,4.03,.31,stone,cream,.51,12)
    m.box(0,14.69,.083,10.93,.266,.44,cream)
    // Quatrefoil above the tall blind arch.
    m.cylinder(0,16.21,.06,1.15,1.15,.116,12,ash,0,pi/2)
    m.cylinder(0,16.21,.13,.98,.98,.1,12,stone,0,pi/2)
    for(let j=0;j<4;j++){
      const a=j*pi/2
      m.cylinder(.393*Math.cos(a),16.21+.393*Math.sin(a),.196,.345,.345,.09,8,shade,0,pi/2)
    }
    for(const s of [-1,1])block(m,s*4.84,0,.16,1.21,17.86,.37,stone)
  })
  m.box(0,17.79,0,11.37,.23,11.37,cream)
  faces(m,9.39,9.39,(_,w)=>{
    m.box(0,17.98,0,w+.36,.19,1.52,ash)
    for(const s of [-1,1]){
      block(m,s*4.22,17.95,0,1.91,6.66,1.58,stone)
      m.push(s*1.77,0,0)
      bay(m,3.01,21.48,1.99,24.04,1.13,sand,.46)
      ring(m,0,21.48,.62,3.03,1.99,.29,cream,stone,.46,14)
      m.pop()
    }
    for(const u of [-3.35,0,3.35]){
      block(m,u,17.9,0,.6,3.69,1.21,sand)
      column(m,u,18,.56,3.62,.21)
    }
  })
  m.pop()
}

function rotunda(m:M) {
  drum(m,-3,16.55,18.43,stone,32)
  drum(m,13.42,.49,18.58,cream,32)
  drum(m,13.81,6.57,12.21,stone,24)
  facets(m,24,12.21*Math.cos(pi/24),(i,w)=>{
    const blind=i>7&&i<17
    light(m,0,14.77,0,w*.49,3.84,sand,blind?ash:pane,.17)
    if(i%2===0)block(m,-w/2,13.86,.19,.73,6.37,.94,cream)
  })
  m.cylinder(0,20.15,0,12.66,12.37,.48,24,ash,pi/24)
  // Pierotti I, note VII for pl. XXXI. Patches of bare timber on the
  // southwest interrupt the soft grey skin. Leave a dark grated oculus.
  const radius=12.12,rise=10.77,hole=2.57,top=20.33+rise*Math.sqrt(1-(hole/radius)**2)
  dome(m,20.33,radius,rise,lead,48,9,(i,j)=>{
    const worn=(i>=36&&i<47)&&(j<[1,2,2,3,2,1,2,3,4,2,1][i-36])
    return worn?(i%3?0x817060:0x716459):(i%4?0x808486:0x76797b)
  },hole)
  seams(m,20.33,radius,rise,48,9,hole)
  m.cylinder(0,top-.54,0,hole+.13,hole+.33,.76,32,shade)
  m.cylinder(0,top-.12,0,hole+.29,hole+.34,.22,32,ash)
  m.cylinder(0,top,0,hole,hole,.045,32,0x252525)
  for(let i=-5;i<=5;i++){
    const t=i*.44,len=2*Math.sqrt(hole*hole-t*t)
    m.box(0,top+.109,t,len,.064,.068,0x786f5f)
    m.box(t,top+.168,0,.068,.063,len,0x786f5f)
  }
}

function greekDome(m:M) {
  m.push(20.32,0,0)
  drum(m,15.9,6.88,7.82,chalk,16)
  facets(m,16,7.82*Math.cos(pi/16),(i,w)=>{
    if(i%2===0)light(m,0,18.36,.01,w*.48,2.83,cream,pane,0,true)
    block(m,-w*.5,16.27,.035,.29,6.36,.22,stone)
    for(let k=-1;k<=1;k++)m.box(k*w/3,22.37,.19,.23,.43,.34,sand)
  })
  m.cylinder(0,22.82,0,8.11,8,.38,16,stone,pi/16)
  dome(m,22.89,7.57,7.25,0xb2ada4,32,7,i=>i%4?0xb8b1a9:0xaea79f)
  m.cylinder(0,30.12,0,1.21,1.7,.64,16,sand)
  cross(m,30.42,1.68)
  m.pop()
}


function chapelSteps(m:M) {
  m.push(30.48,0,25.13)
  block(m,0,-2.6,0,5.34,7.52,5.86,stone)
  for(let i=0;i<21;i++){
    const y=(21-i)*.231
    m.box(0,y/2,3.05+i*.294,2.24,y,.319,i%2?sand:stone)
  }
  for(const side of [-1,1]) {
    m.beam([side*1.15,5.27,2.85],[side*1.15,.62,9.17],.29,cream,.47)
    for(let i=0;i<3;i++)block(m,side*1.14,(2-i)*1.69,3+i*2.24,.32,1.41,.36,stone)
  }
  m.box(0,5.03,0,5.63,.32,6.11,cream)
  block(m,0,5.16,-.51,4.72,4.41,4.84,sand)
  recess(m,0,5.16,1.95,2.39,3.61,shade)
  for(const side of [-1,1])column(m,1.6*side,5.16,2.18,2.53,.232)
  ring(m,0,7.25,2.28,2.57,1.56,.37,cream,sand)
  m.box(0,9.59,-.51,5.23,.31,5.28,cream)
  drum(m,9.72,.85,2.17,chalk,10)
  dome(m,10.54,2.21,1.62,stone,14,4)
  m.pop()
}

function minaret(m:M,x:number,z:number,h:number) {
  m.push(x,0,z)
  block(m,0,-2.5,0,4.28,h-4.39,4.28,sand)
  faces(m,4.28,4.28,()=>{
    for(let y=9.7;y<h-10;y+=4.37){
      light(m,0,y,.025,1.47,2.58,cream,ash,.44)
      recess(m,0,y+.28,.094,.71,1.65,shade)
      m.box(0,y-.73,.04,4.34,.29,.4,stone)
    }
  })
  m.box(0,h-6.74,0,4.96,.42,4.96,cream)
  block(m,0,h-6.65,0,5.39,1.25,5.39,stone)
  faces(m,5.42,5.42,()=>{
    for(let i=-6;i<=6;i++)panel(m,i*.392,h-6.44,.037,.127,.85,ash)
  })
  drum(m,h-5.59,4.02,1.83,cream,8)
  facets(m,8,1.83*Math.cos(pi/8),()=>light(m,0,h-4.77,.02,.73,2.44,stone,shade,.46))
  drum(m,h-1.64,.22,1.97,sand,8)
  dome(m,h-1.45,1.48,1.93,lead,12,4)
  m.cylinder(0,h+.79,0,.058,.099,.92,6,umber)
  m.pop()
}

/** The two courtyards are on different levels. To the east a small dome
 * lights the lower chapel through the roof of the Ethiopian courtyard. */
function easternCourt(m:M) {
  m.push(55,0,7.55)
  block(m,0,-4.5,0,33,14.58,27.87,sand)
  m.box(0,10.08,0,33.08,.21,28.01,0xb5a88e)
  for(const [x,z,w,d,h] of [[0,-10.65,32.8,6.45,4.19],[13.92,2,5.07,20.34,4.28],
                            [-5.52,11.34,21.96,4.77,4.61],[9.32,11.5,8.56,4.55,3.45]]){
    block(m,x,10.13,z,w,h,d,stone)
    m.box(x,h+10.19,z,w+.24,.15,d+.25,cream)
    if(w<d)continue
    m.push(x,10.2,z,z<0?0:pi)
    for(let u=1.92;u<w-1.41;u+=4.08)recess(m,u-w/2,.16,d/2+.067,1.33,2.59,shade)
    m.pop()
  }
  drum(m,10.16,2.98,3.84,cream,12)
  facets(m,12,3.84*Math.cos(pi/12),()=>recess(m,0,10.97,.055,.79,1.69,pane,.11))
  dome(m,13.1,3.78,1.97,stone,16,4)
  cross(m,15,.86)
  m.pop()
}

export function holySepulchre(m:M) {
  m.push(0,0,0,.124)
  m.push(-20.35,0,0)
  rotunda(m)
  // Main arcade and apse. The southern transept has its own dressed face.
  block(m,20.55,-3,0,28.5,19.63,35.63,stone)
  block(m,23.89,-3,18.76,22.63,20.29,10.03,stone)
  block(m,22.08,15.71,.12,16.81,2.34,30.85,sand)
  m.push(32.26,0,0)
  drum(m,-2.9,18.03,11.47,stone,20)
  drum(m,15.04,.35,11.77,cream,20)
  dome(m,15.18,10.87,2.32,ash,20,3)
  facets(m,20,11.47*Math.cos(pi/20),i=>{
    if(i<2||i>8)return
    light(m,0,8.51,0,1.61,4.12,sand,pane,.33)
  })
  m.pop()
  greekDome(m)
  portalPair(m)
  belfry(m)
  chapelSteps(m)
  easternCourt(m)
  // Stepped roofs of the west chapels and northern convent ranges.
  for(const [x,z,w,d,h] of [
    [7.34,34.86,14.46,16.53,8.64],[5.14,40.22,9.83,6.43,10.12],
    [-11.73,-21.07,13.75,12.06,14.37],[4.96,-21.29,20.47,11.18,12.84],
    [2.75,-29.42,43.23,6.56,13.73],[26.01,-20.33,25.15,7.98,12.44],
    [38.15,32.97,13.96,20.37,10.67],[48.49,32.91,7.67,18.68,10.18]
  ]){
    m.push(x,0,z)
    block(m,0,-3.5,0,w,h+3.5,d,stone)
    m.box(0,h,0,w+.31,.28,d+.28,cream)
    faces(m,w,d,(_,span)=>{
      for(let u=2;u<span-1.35;u+=4.22)recess(m,u-span/2,h-3.75,.037,1.23,2.32,pane,.25)
    })
    for(let u=3.5;u<w-2.68;u+=7.49){
      m.push(u-w/2,h+.094,0)
      dome(m,0,2.88,1.23,sand,12,3)
      m.pop()
    }
    m.pop()
  }
  block(m,22.18,-1.6,33.67,16.6,1.76,21.08,0xbfb194)
  for(const x of [14.53,30.96]){
    m.push(x,0,35.94,x<20?pi/2:-pi/2)
    for(const u of [-3.12,3.12]){
      recess(m,u,.16,.147,3.97,4.88,ash,.23,1.89)
      recess(m,u,.16,.182,2.71,3.65,shade,.24)
    }
    m.pop()
  }
  minaret(m,8.08,42.37,29.32)
  minaret(m,-13.39,-21.6,26.52)
  m.pop()
  m.pop()
}
