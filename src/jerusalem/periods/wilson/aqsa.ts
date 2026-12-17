import {
  type M, pi, block, bay, ring, recess, light, panel, faces, facets,
  hip, dome, drum, seams, finial, lead, darkLead, ash, cream, shade,
  pane, chalk, stone, sand, timber, umber
} from './masonry.ts'

function northPorch(m:M) {
  m.push(0,0,-36.24,pi)
  // Wilson 8a, 8b. Three pointed spans flank each side of a taller,
  // deeper middle bay. The cornice follows the step in the roofline.
  for(let i=-3;i<=3;i++){
    const centre=i===0,x=centre?0:Math.sign(i)*(8.46+(Math.abs(i)-1)*7.57)
    const w=centre?8.41:6.3,top=centre?12.31:10.49
    m.push(x,0,0)
    bay(m,w,5.18,centre?4.63:3.41,top,1.92,stone,.45,12)
    ring(m,0,5.18,.985,w,centre?4.63:3.41,.41,cream,sand,.45)
    if(centre){
      ring(m,0,5.18,1.014,w+.88,5.1,.16,ash,ash,.45)
      for(const a of [-2.9,-1.4,0,1.4,2.9])recess(m,a,10.37,1.001,.85,1.23,ash)
    }
    recess(m,0,-.27,-4.16,centre?5.5:3.3,centre?8.77:6.99,shade)
    for(const s of [-1,1]){
      const dw=centre?2.3:1.34
      panel(m,s*(dw*.51),0,-4.11,dw,centre?5.5:4.44,timber)
      for(let k=1;k<=3;k++)panel(m,s*(dw*.51),1.19*k,-4.07,dw,.106,umber)
    }
    m.box(0,top+.09,-1.57,w+1.38,.25,5.46,cream)
    for(let u=-w/2-.25;u<w/2+.53;u+=.91){
      m.box(u,top+.49,.89,.48,.57,.35,sand)
      m.cylinder(u,top+.94,.89,0,.278,.37,4,stone,pi/4)
    }
    m.pop()
  }
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const x=s*(4.63+7.56*i),h=i===0?12.32:10.51
      block(m,x,-1.2,0,1.31,h+1.2,2.11,stone)
      m.box(x,.28,0,1.56,.56,2.39,sand)
      m.box(x,5.12,0,1.65,.25,2.4,cream)
      if(!i)block(m,x,-.22,-1.37,1.39,h+.22,5.62,stone)
    }
    block(m,s*26.89,-1.1,-2.49,1.23,11.58,4.84,stone)
  }
  m.pop()
}

export function alAqsa(m:M) {
  m.push(0,0,0,.142)
  // Longitudinal nave above six lower aisles. The north porch is open.
  block(m,0,-2.5,3.88,55,12.18,71.74,stone)
  m.box(0,9.72,3.88,55.32,.29,71.87,cream)
  block(m,0,9.7,-5.92,13.68,6.71,52.41,chalk)
  m.push(0,0,-5.92)
  m.box(0,16.48,0,14.3,.23,52.97,sand)
  hip(m,16.53,14.4,53.1,2.37,0x8b8b87)
  m.pop()
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=s*(10.34+6.81*i)
      m.push(x,0,-5.98)
      hip(m,9.83,6.77,51.49,.91,0x9b9889)
      m.pop()
    }
    m.push(6.84*s,0,-6.28,pi/2*s)
    for(let i=0;i<14;i++)light(m,(i-6.5)*3.57,12.31,0,1.19,2.97,stone,pane,.06)
    m.pop()
    m.push(27.5*s,0,4.29,pi/2*s)
    for(let i=0;i<12;i++){
      const u=(i-5.5)*5.64
      light(m,u,3.94,0,1.55,3.81,cream,pane,.45,i%3===0)
      block(m,u+2.75,-.85,.27,.81,10.48,.84,sand)
    }
    m.pop()
  }
  m.push(0,0,-32.18,pi)
  for(const i of [-1,0,1])light(m,i*3.38,12.45,0,2.64,3.28,cream,pane,.1,true)
  m.pop()
  northPorch(m)
  m.push(0,0,39.78)
  for(let i=-5;i<=5;i++)light(m,i*4.71,4.42,0,1.67,3.21,sand)
  m.pop()
  m.push(0,0,25.21)
  block(m,0,9.73,0,17.85,3.51,17.86,sand)
  drum(m,13.14,5.28,8.29,chalk,16)
  facets(m,16,8.29*Math.cos(pi/16),(_,w)=>light(m,0,14.04,0,w*.47,3.43,sand,pane,.26,true))
  m.cylinder(0,18.44,0,8.68,8.56,.47,16,cream,pi/16)
  dome(m,18.63,7.95,7.91,darkLead,32,8,i=>i%4?darkLead:0x565d63)
  seams(m,18.63,7.95,7.91,32,8)
  finial(m,26.4,1.12)
  m.pop()

  // Lateral buildings on the surveyed southern edge, without the later
  // additions suggested by modern plans of this precinct.
  for(const [x,z,w,d,h] of [[-61,31.69,68,15.4,7.3],[-91,3.5,12.8,52,6.8],[38,33.58,22,11.6,6.9],
                            [49,-27.6,43.5,21.7,8.55],[33,-11.7,11.64,14.71,8.88]]){
    m.push(x,0,z)
    block(m,0,-3,0,w,h+3,d,stone)
    m.box(0,h+.02,0,w+.19,.34,d+.17,cream)
    faces(m,w,d,(_,span)=>{
      for(let i=2.5;i<span-1.2;i+=4.87)recess(m,i-span/2,2.2,.038,1.23,2.6,shade,.22)
    })
    m.pop()
  }
  m.pop()
  // Al-Kas in the lower courtyard.
  m.push(427.44-438.8,0,4.14-86.5)
  drum(m,-.73,.93,5.06,cream,24)
  drum(m,.17,.39,3.27,stone,24)
  m.cylinder(0,.54,0,2.98,2.98,.084,24,0x628180)
  m.cylinder(0,.98,0,1.65,.45,.87,20,cream)
  m.cylinder(0,1.39,0,1.53,1.53,.06,20,0x577977)
  m.pop()
}

function minaret(m:M,x:number,z:number,h:number,round:boolean,cap:boolean) {
  m.push(x,0,z,.157)
  const shaft=h-8.02
  block(m,0,-3.5,0,5.31,14.7,5.36,sand)
  if(round){
    drum(m,10.82,2,3.21,stone,8,2.2)
    drum(m,12.8,shaft-12.8,2.19,stone,16,1.97)
  } else {
    block(m,0,10.78,0,4.62,shaft-10.46,4.63,stone)
    faces(m,4.62,4.63,()=>{
      for(let y=11.77;y<shaft-2.45;y+=4.38){
        light(m,0,y,0,1,2.26,cream,ash,.41)
        panel(m,0,y+.22,.079,.5,1.4,shade)
        m.box(0,y-.54,0,4.73,.18,.38,cream)
      }
    })
  }
  for(let i=0;i<3;i++)m.box(0,shaft-.14+.34*i,0,4.82+i*.6,.39,4.82+i*.6,i%2?ash:cream)
  block(m,0,shaft+.68,0,6.24,.66,6.24,stone)
  for(const s of [-1,1])for(const t of [-1,1])m.box(s*2.76,shaft+2.43,t*2.76,.15,2.38,.15,timber)
  m.box(0,shaft+3.52,0,6.93,.14,6.93,lead)
  hip(m,shaft+3.53,6.85,6.85,.98,darkLead)
  drum(m,shaft+1.29,4.99,1.54,chalk,10)
  facets(m,10,1.54*Math.cos(pi/10),i=>{
    if(i%2===0)recess(m,0,shaft+4.67,.028,.57,1.18,shade)
  })
  if(cap)dome(m,h-1.82,1.49,1.89,lead,14,4)
  else m.cylinder(0,h-.32,0,.065,1.78,3.18,12,darkLead)
  finial(m,h+(cap?0:1.17),.68)
  m.pop()
}


// Interior face of the long west cloister and its intermittent upper rooms.
const west=(z:number)=>273.7+.17*(z+327)
function portico(m:M,start:number,end:number,n:number) {
  const z=(start+end)*.5,span=(end-start)*Math.hypot(1,.17)/n
  m.push(west(z),0,z,pi/2+Math.atan(.17))
  block(m,0,-2,-6.53,n*span,10.38,1.63,sand)
  m.box(0,8.37,-2.95,n*span+.19,.34,7.9,cream)
  for(let i=0;i<n;i++){
    m.push((i+.5-n*.5)*span,0,0)
    bay(m,span-1.04,4.05,3.32,8.29,1.12,stone,.54,8)
    block(m,-span*.5,-2,0,1.07,10.31,1.31,stone)
    m.box(-span*.5,4.03,0,1.29,.26,1.56,sand)
    if(i===n-1)block(m,span*.5,-2,0,1.07,10.31,1.31,stone)
    if((i+1)%3===0)recess(m,0,.27,-5.67,1.69,3.15,shade)
    if(i%6!==5){
      const h=4.53+.57*(i%4===1?1:0)
      block(m,0,8.49,-3.49,span,h,7.51,i%3?stone:sand)
      for(const sign of [-1,1])light(m,sign*1.3,9.47,.27,1.12,2.12,cream)
      m.box(0,h+8.53,-3.49,span+.04,.17,7.7,cream)
      if(i%4===1){
        m.push(0,h+8.59,-3.8)
        dome(m,0,2.68,1.02,0xb8ab92,10,3)
        m.pop()
      }
    }
    m.pop()
  }
  m.pop()
}

/** Western arcade, cotton merchants' portal and distinct tower profiles.
 * The elongated court is graded as one surface by the period plan. */
export function cottonGate(m:M) {
  m.push(-310,0,111)
  for(const [start,end,n] of [[-328,-253,11],[-248,-167,12],[-162,-120,6],[-102,-43,9]]){
    portico(m,start,end,n)
  }
  m.push(west(-111),0,-111,pi/2+Math.atan(.17))
  block(m,0,-1.3,-4.41,18.63,16.84,8.83,stone)
  recess(m,0,.01,.067,8.71,14.43,ash,.27,4.39,14)
  ring(m,0,10.05,.117,8.71,4.39,.37,cream,umber,.27,18)
  for(let i=0;i<4;i++){
    ring(m,0,9.87-i*.67,.133,7.8-i*1.12,3.91-i*.56,.32,stone,cream,.27)
  }
  recess(m,0,.13,.151,4.48,7.89,shade,.21,2.14)
  ring(m,0,5.88,.171,4.61,2.13,.43,ash,cream,.21)
  panel(m,0,4.51,.185,4.47,.77,cream)
  for(const sign of [-1,1]){
    block(m,sign*5.85,-.4,.41,2.56,10.47,.82,stone)
    block(m,sign*5.85,9.83,.43,2.72,.42,.9,cream)
    for(let j=0;j<3;j++)panel(m,sign*7.78,12+j*1.18,.054,2.95,.49,ash)
    for(const i of [7.37,8.25])recess(m,sign*i,12.29,.078,.7,1.71,pane)
  }
  m.pop()
  m.push(337.65,0,-66.4,.14)
  block(m,0,-1,0,5.88,9.94,5.88,cream)
  faces(m,5.88,5.88,()=>{
    recess(m,0,.37,.035,3.02,4.17,ash)
    ring(m,0,2.73,.073,3.05,1.82,.26,cream,sand)
    panel(m,0,.89,.071,1.73,1.64,shade)
    m.box(0,.49,.28,3.56,.48,.83,sand)
    for(const s of [-1,1])lozengeBand(m,s*1.53,6.1)
  })
  m.box(0,8.83,0,6.27,.33,6.27,sand)
  drum(m,8.86,1.25,2.92,cream,12)
  dome(m,10,2.88,3.47,ash,16,6)
  finial(m,13.43,.72)
  m.pop()
  minaret(m,271.5,-327.77,36.1,false,true)
  minaret(m,318.2,-36.1,30.5,false,false)
  minaret(m,343.22,103.5,24.1,false,false)
  minaret(m,442.31,-352.91,26.71,true,false)

  // A few flat-roofed rooms and projecting domes at the northern edge.
  for(const [x,z,w,d,h] of [
    [306,-342,57,10.3,9.4],[344,-344.5,17.42,8.4,10.07],
    [369,-347.6,24,8.63,8.31],[413,-350,43.1,8.86,9.06],
    [469,-355,34.4,9,8.3],[525,-357,69.8,11.16,9.4]
  ]){
    m.push(x,0,z,.075)
    block(m,0,-3,0,w,h+3,d,stone)
    for(let u=2.6;u<w-.9;u+=4.52){
      light(m,u-w/2,h-3.17,d/2,1.02,1.87,sand)
      if(u<13)recess(m,u-w/2,.05,d/2+.043,1.54,2.85,shade)
    }
    m.box(0,h+.06,0,w+.18,.23,d+.23,cream)
    m.push(0,0,0)
    dome(m,h+.15,3.27,1.32,ash,12,3)
    m.pop()
    m.pop()
  }
  m.pop()
}

function lozengeBand(m:M,x:number,y:number) {
  for(let i=0;i<3;i++)m.box(x,y+i*.72,.02,.49,.49,.092,i%2?cream:ash,0,0,pi/4)
}

export function goldenGate(m:M) {
  m.push(0,0,0,pi/2+.117)
  block(m,0,-7.4,0,16.52,13.34,25.13,stone)
  m.box(0,6,0,16.91,.32,25.54,cream)
  block(m,0,6,10.73,16.59,3.22,3.63,sand)
  for(const sign of [1,-1]){
    m.push(0,0,sign*12.58,sign===1?0:pi)
    for(const side of [-1,1]){
      recess(m,side*3.06,-3.43,.06,5.32,7.86,ash,.1,2.51)
      recess(m,side*3.06,-3.43,.08,4.83,7.36,sand,.1,2.29)
      for(let i=0;i<3;i++)ring(m,side*3.06,1.93,.13+i*.01,5.29+.38*i,2.51+.19*i,.19,i%2?ash:cream,i%2?ash:cream,.1)
    }
    for(let i=-1;i<=1;i++){
      block(m,i*6.21,-5.21,.166,.72,7.12,.65,stone)
      m.box(i*6.21,1.92,.31,1.21,.31,.94,cream)
    }
    if(sign===1)for(let i=-4;i<=4;i++)block(m,i*1.9,9.15,-.48,1.14,.88,.92,stone)
    m.pop()
  }
  for(const s of [-1,1])for(let i=0;i<3;i++){
    m.push(s*3.59,6.12,i*6.76-8)
    dome(m,0,3.25,1.04,sand,12,3)
    m.pop()
  }
  m.pop()
}
