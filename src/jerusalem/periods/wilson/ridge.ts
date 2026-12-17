import {
  type M, block, drum, faces, facets, light, panel, recess, ring, cross, dome, bay,
  hip, merlons, stone, ash, cream, chalk, sand, lead, darkLead, timber, shade, pane, pi,
} from './masonry.ts'

/** Wilson's number 57. The west vestibule projects beyond the main square. */
export function hurva(m:M) {
  m.push(0,0,0,-.04)
  block(m,0,-2.4,0,18.4,3.18,17.8,ash)
  block(m,0,.74,0,17.9,11.7,17.4,chalk)
  block(m,0,12.4,0,18.08,.57,17.54,cream)
  block(m,0,12.95,0,18.56,.27,17.93,chalk)
  faces(m,17.9,17.4,(i,width)=>{
    const span=width-5.6
    recess(m,0,.85,.04,span,11.23,0xb5a187,0,5.78,16)
    ring(m,0,6.3,.077,span,5.78,.41,cream,chalk,0,20)
    for(const s of [-1,1]){
      const x=s*(width/2-1.25)
      block(m,x,.8,.11,2.5,12.58,.48,cream)
      block(m,x,12.6,.12,2.8,.5,.64,chalk)
      block(m,x,6.11,.14,2.63,.26,.61,sand)
      light(m,x,9.6,.37,.56,1.68,stone)
    }
    for(let j=-2;j<=2;j++){
      const h=j===0?3.94:Math.abs(j)===1?3.46:1.94
      light(m,j*2.03,7,.1,1.17,h,chalk,0x495153,0,true)
      light(m,j*2.03,3.94,.1,1.1,1.96,cream,pane,0,true)
    }
    block(m,0,6.12,.155,span,.25,.3,cream)
    for(let j=-1;j<=1;j++)light(m,j*3.45,.8,.1,1.65,2.63,chalk,j===0&&i===3?timber:pane,0)
  })
  // West loggia, modelled through the three arches to the doors behind.
  m.push(-10.23,0,0,-pi/2)
  block(m,0,-1,0,14.9,1.83,3.53,stone)
  for(let j=0;j<4;j++)block(m,(j-1.5)*4.55,.79,1.48,.93,4.17,.62,cream)
  for(const x of [-4.55,0,4.55]){
    m.push(x,0,1.48)
    bay(m,3.62,2.88,1.8,4.97,.62,cream,0)
    ring(m,0,2.88,.335,3.62,1.8,.21,stone,chalk,0)
    m.pop()
  }
  block(m,0,4.89,0,15,.39,3.8,chalk)
  for(let i=0;i<4;i++)block(m,0,-.4,2.17+i*.33,6,1.17-.2*i,.37,stone)
  m.pop()
  drum(m,13.18,2.84,8.1,chalk,16)
  facets(m,16,8.1*Math.cos(pi/16),()=>{
    light(m,0,13.61,0,1.21,1.78,stone,pane,0,true)
    block(m,1.52,13.17,0,.34,2.76,.3,cream)
    block(m,0,13.18,.37,3.39,.17,.8,stone)
    for(let i=0;i<6;i++)m.box((i-2.5)*.571,13.66,.7,.055,.81,.055,shade)
    m.box(0,14.09,.7,3.47,.064,.071,shade)
  })
  drum(m,15.81,.34,8.25,cream,24,8.42)
  dome(m,16.15,8.28,7.95,0xc6bfae,32,8)
  m.pop()
}

/** A Kentish mill on the ridge above Birket es Sultan. */
export function mill(m:M) {
  const iron=0x484443, wood=0xa77b59
  drum(m,-2.3,2.72,5.41,ash,24,5.14)
  drum(m,.42,14.81,5.09,stone,24,3.28)
  for(let i=0;i<4;i++){
    const h=3.66*i+.43, r=5.09-i*.45
    for(let j=0;j<4;j++){
      const a=j*pi/2+pi/12
      m.push((r-.015)*Math.sin(a),h,(r-.015)*Math.cos(a),a,-.117)
      if(i===0&&j===1){
        recess(m,0,0,.04,1.63,2.72,timber,.04)
        for(let k=0;k<3;k++)panel(m,0,.24+k*.71,.08,1.51,.085,iron)
        ring(m,0,1.73,.09,1.63,.99,.19,cream,sand,.04)
        for(const s of [-1,1])block(m,s*.944,.01,.03,.18,1.78,.15,cream)
      } else light(m,0,1.23,0,.71,1.13,cream,pane,.02,true)
      m.pop()
    }
  }
  drum(m,14.74,.53,3.42,cream,24,3.58)
  drum(m,15.25,.52,3.49,iron,24)
  dome(m,15.76,3.51,2.8,darkLead,24,6, i=>i%2?darkLead:lead)
  m.push(0,16.21,0,-1.22)
  m.box(0,0,0,.52,.49,9.61,timber)
  m.box(0,-.44,-3.96,1.74,.19,3.15,wood)
  // Tail fan and its open frame.
  for(let i=0;i<2;i++){
    const s=i*2-1
    m.beam([s*.81,-.35,-5.4],[s*.64,2.7,-4.4],.154,timber)
    m.beam([s*.81,-.35,-2.6],[s*.64,2.7,-4.4],.154,timber)
  }
  m.push(.84,2.53,-4.42,pi/2)
  m.box(0,0,-.84,.18,.18,2,iron)
  for(let i=0;i<8;i++){
    m.push(0,0,0,0,0,i*pi/4)
    m.box(0,.75,0,.074,1.53,.074,wood)
    m.box(.158,1.19,0,.37,.76,.065,cream,0,.42)
    m.pop()
  }
  m.pop()
  m.box(0,0,4.63,.88,.82,.49,iron,0,0,.54)
  for(let i=0;i<4;i++){
    m.push(0,0,4.77,0,0,.54+i*pi/2)
    m.box(0,5.15,0,.215,10.3,.23,timber)
    for(const x of [-.53,.55,1.12,1.68])m.box(x,6.36,0,.076,7.84,.096,wood)
    for(let j=0;j<15;j++)m.box(.58,2.44+.555*j,.035,2.33,.072,.076,cream)
    for(let j=0;j<24;j++)m.box(.851,2.67+.319*j,-.018,1.53,.168,.048,0xcdb994,0,-.4)
    m.pop()
  }
  m.pop()
}

export function cottages(m:M) {
  const blue=0x425862, tile=0x995f48, pale=0xb48768
  m.push(0,0,0,.038)
  block(m,0,-3,0,9.24,3.49,124.6,ash)
  block(m,0,.43,0,7.13,4.12,123.5,cream)
  block(m,0,4.54,0,7.39,.43,123.8,stone)
  merlons(m,7.23,123.4,4.92,1.42,.46)
  hip(m,4.89,6.62,122,1.14,tile)
  // Iron post verandah facing the city, and a cornice with keystones.
  m.push(3.57,0,0,pi/2)
  block(m,0,-2.8,1.34,123,3.3,2.89,stone)
  m.box(0,3.88,1.5,122,.16,3.26,blue,0,.12)
  m.box(0,3.69,3.1,122,.29,.14,blue)
  for(let i=0;i<19;i++){
    const x=(i-9)*6.71
    m.cylinder(x,2.1,2.81,.076,.087,3.28,6,blue)
    block(m,x,.51,2.81,.37,.56,.37,stone)
    for(const s of [-1,1])m.beam([x,3.12,2.81],[x+s*.55,3.81,2.81],.052,blue)
    if(i===18)continue
    const center=x+3.355
    light(m,center,.5,0,1.31,2.58,stone,timber,.04)
    for(const s of [-1,1]){
      light(m,center+1.75*s,1.46,0,.98,1.68,sand,blue,.03,true)
      panel(m,center+2.53*s,1.46,.05,.43,1.3,0x557375)
    }
  }
  for(let i=0;i<3;i++)block(m,0,-.6,2.89+.29*i,10.4,.94-i*.16,.38,stone)
  m.pop()
  // Doorway plaques are undecorated at this scale.
  for(const z of [-60,0,60]){
    block(m,3.41,4.25,z,.42,2.03,4.28,cream)
    block(m,3.64,4.78,z,.1,1.16,3.71,pale)
    block(m,3.42,6.25,z,.74,.23,4.64,stone)
  }
  m.push(-3.59,0,0,-pi/2)
  for(let i=0;i<18;i++)light(m,(i-8.5)*6.71,1.58,0,1.24,1.76,stone,blue,.05)
  m.pop()
  block(m,-12,-1.08,-8,3.3,4.24,40,stone)
  block(m,-8,-1,-8,1.31,2.78,30,sand)
  m.pop()
}

function cupola(m:M,x:number,z:number,y:number,r:number,h:number,n:number) {
  m.push(x,y,z)
  drum(m,0,h,r,chalk,n)
  drum(m,h*.18,.28,r+.18,stone,n)
  facets(m,n,r*Math.cos(pi/n),(_,w)=>{
    light(m,0,h*.27,0,w*.49,h*.59,stone,pane,0)
    block(m,w*.42,.24,0,.19,h-.27,.33,cream)
  })
  drum(m,h-.2,.36,r+.18,cream,n,r+.41)
  drum(m,h+.13,.26,r+.34,darkLead,n*2)
  dome(m,h+.38,r+.35,r*.96,lead,n*2,6,i=>i%2?lead:darkLead)
  cross(m,h+.33+r*.94,r*.38+.53)
  m.pop()
}

/** Eppinger's ten domes. The main body of the church is complete, still
 * several years before the dedication. See the brief for the roof hypothesis. */
export function trinity(m:M) {
  m.push(0,0,0,.458)
  block(m,-3.65,-1.91,0,35.7,11.97,17.77,cream)
  block(m,-3.65,9.94,0,36,.44,18.02,stone)
  block(m,-3.65,10.36,0,35.85,.18,17.84,lead)
  for(const s of [-1,1]){
    m.push(-3.65,0,s*8.9,s*pi/2-pi/2)
    for(let j=1;j<16;j++){
      const x=(j-8)*2.22
      light(m,x,2.47,0,1.23,4.93,chalk,pane,0,true)
      ring(m,x,6.67,.083,1.46,.79,.19,stone,sand,0,8)
    }
    m.pop()
  }
  for(const s of [-1,1]){
    m.push(4,0,s*8.49)
    drum(m,-2,12.48,4.61,stone,14)
    drum(m,10.4,.24,4.81,cream,14)
    facets(m,14,4.61*Math.cos(pi/14),(i,w)=>{
      if(Math.cos(i*2*pi/14)*s>0)light(m,0,2.48,0,w*.53,5.41,cream,pane,0,true)
    })
    dome(m,10.6,4.64,3.12,lead,14,4)
    m.pop()
    // Pair of belfries at the west end, above octagonal shoulders.
    m.push(-17.92,0,s*10.29)
    block(m,0,-2.14,0,7.14,13.73,6.6,stone)
    faces(m,7.14,6.6,()=>{
      light(m,0,2,0,2.33,5.34,cream,pane,0,true)
      ring(m,0,6.1,.084,2.71,1.41,.26,chalk,cream,0)
      for(const hand of [-1,1])block(m,hand*2.62,-.18,0,.63,10.7,.52,cream)
    })
    block(m,0,10.51,0,7.52,.51,6.95,chalk)
    drum(m,11,2,3.94,cream,8,2.86)
    cupola(m,0,0,12.83,2.87,5.68,8)
    m.pop()
    for(const dx of [-1,1])cupola(m,3+dx*6.81,s*6.67,10.32,2.13,4.47,8)
  }
  for(let j=-1;j<=1;j++){
    m.push(j?13.15:14.16,0,j*5.66)
    drum(m,-2.2,11.42,j?2.87:3.61,stone,12)
    facets(m,12,(j?2.87:3.61)*Math.cos(pi/12),i=>{
      if(i>0&&i<6)light(m,0,2.63,0,.79,3.85,cream,pane,0)
    })
    drum(m,9.1,.46,j?3:3.84,cream,12)
    cupola(m,0,0,9.4,j?2.59:3.17,1.85,8)
    m.pop()
  }
  m.push(-21.51,0,0,-pi/2)
  recess(m,0,.34,.09,4,5.46,timber,0)
  ring(m,0,3.38,.13,4,2.44,.42,stone,cream,0)
  for(let i=0;i<4;i++)block(m,0,-.76,i*.41,7.42,1.25-i*.13,.49,stone)
  block(m,0,7.41,-.12,13.98,.41,.92,chalk)
  for(const i of [-1,0,1])light(m,i*1.73,7.98,0,.97,1.68,stone,pane,0)
  m.pop()
  m.push(3,0,0)
  drum(m,10.28,1.21,7.22,stone,8,6.22)
  cupola(m,0,0,11.38,5.72,7.28,16)
  m.pop()
  m.pop()
}
