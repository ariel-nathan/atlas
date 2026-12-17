import type {Point} from '../../types.ts'
import type {M} from './stone.ts'
import {at,body,bone,buff,cedar,dome,facades,glass,hip,iron,panel,pi,sides,stone,windowBay} from './stone.ts'

const wall=0xd0bea4,trim=0xe0ceb0,shade=0x796653,angle=.395
function corner(m:M,x:number,z:number){
  m.push(x,0,z)
  m.cylinder(0,8.96,0,2.04,.73,1.28,8,wall,pi/8)
  m.cylinder(0,11.73,0,2.06,2.06,4.34,8,wall,pi/8)
  for(let k=0;k<8;k++){
    m.push(0,0,0,k*pi/4)
    panel(m,0,10.84,1.926,.69,1.97,glass)
    m.box(0,12.29,1.96,.78,.09,.12,trim)
    windowBay(m,0,14.33,1.11,1.31,.48,.77,.17,shade,false,trim)
    m.box(0,13.92,1.98,1.69,.129,.22,trim)
    for(const u of [-.57,0,.57])m.box(u,14.31,1.96,.19,.77,.18,wall)
    m.box(0,14.67,1.96,1.74,.124,.27,trim)
    m.pop()
  }
  m.cylinder(0,15.26,0,1.14,1.14,2.52,8,shade,pi/8)
  for(let j=0;j<8;j++){
    m.push(0,0,0,(j+.5)*pi/4)
    m.box(0,15.56,1.81,.36,1.88,.45,wall)
    m.pop()
  }
  m.cylinder(0,16.56,0,2.04,2.04,.2,8,trim,pi/8)
  dome(m,0,0,16.65,1.97,.77,bone,10)
  m.pop()
}
function bay(m:M,x:number,z:number,twin:boolean){
  panel(m,x,.07,z+.037,.79,1.42,glass)
  if(twin)for(const s of sides)windowBay(m,x+s*.71,4.06,z,.94,1.95,.61,.155,glass,false,trim)
  else windowBay(m,x,4.06,z,1.28,2.22,.66,.14,glass,false,trim)
  windowBay(m,x,10.03,z,1.17,1.88,.62,.17,glass,false,trim)
}

function hospice(m:M){
  // Only the completed wing is present. The principal entrance faces west
  // towards the Nablus road. The long elevation looks towards the square.
  m.push(0,0,0,angle)
  body(m,1.5,-.93,14.29,52.4,18.64,wall,-5)
  body(m,-17.85,-.98,14.41,14.36,26.76,wall,-5.21)
  // Recess the upper floor over the projecting west end.
  stone(m,5.11,-1.28,14.32,19.16,45.16,17.76,wall)
  m.box(5.11,19.16,-1.28,45.53,.38,18.03,trim)
  m.push(-17.48,0,-1.28,-pi/2)
  for(const x of [-6,-2,2,6])windowBay(m,x,15.47,0,1.19,1.79,.66,.139,glass,false,trim)
  m.pop()
  m.push(5.11,0,-1.28)
  facades(m,44.44,17.01,w=>{
    const n=Math.round(w/4.05)
    for(let i=0;i<n;i++){
      const u=(i-(n-1)*.5)*w/n
      m.box(u,19.6,.17,w/n*.59,.92,.57,wall)
      for(const s of sides)m.box(u+s*.41,19.57,.475,.29,.25,.041,shade)
    }
  })
  m.pop()
  for(let k=0;k<12;k++){
    const x=-22.69+4.37*k
    if(k>1)windowBay(m,x,15.29,7.62,1.08,1.69,.64,.128,glass,false,trim)
    if(k>2&&k!==8&&k!==9)bay(m,x,8.4,k%3!==1)
  }
  for(const z of [-14.37,-10.26]){
    const x=z< -12?-17.85:8.65,n=z< -12?3:9
    m.push(x,0,z,pi)
    for(let i=0;i<n;i++)bay(m,(i-(n-1)*.5)*4.19,0,i%3===1)
    m.pop()
  }
  m.push(27.72,0,-.93,pi/2)
  for(const x of [-6,-2,2,6])bay(m,x,0,false)
  m.pop()
  for(const x of [-21.8,-17.45,-13.27])bay(m,x,12.41,x===-17.45)
  // Octagonal end of the stair gallery. Arched openings descend to a
  // lower course of straight-headed windows.
  body(m,9.8,10.21,16.29,8.5,5.3,wall,-4)
  for(const y of [1.84,7.28,12.72])windowBay(m,9.06,y,12.88,3.12,2.43,1.39,.28,shade,false,trim)
  m.cylinder(15.09,7.83,10.97,3.09,3.09,22,8,wall,pi/8)
  for(let i=0;i<8;i++){
    m.push(15.09,0,10.97,i*pi/4)
    for(const y of [.58,5.07,9.63,14.39]){
      windowBay(m,0,y,2.88,.71,1.21,.47,.11,glass,false,trim)
      m.box(0,y+2.67,2.89,2.48,.123,.116,bone)
    }
    m.box(0,19.19,2.76,1.29,.84,.38,wall)
    m.pop()
  }
  // West façade. One central loggia over the porch, paired end windows
  // and two low corner domes are already visible in matpc.06657.
  m.push(-25.05,0,-.98,-pi/2)
  for(const x of [-8.89,-5.21,5.21,8.89])bay(m,x,0,Math.abs(x)<6)
  m.push(0,0,1.19)
  body(m,0,0,8.7,5.47,2.47,wall,-3.9)
  windowBay(m,0,-.64,1.23,3.27,3.64,1.53,.27,cedar,false,trim,10)
  for(const x of [-1.27,0,1.27])windowBay(m,x,5.12,1.236,1.03,1.63,.6,.14,glass,false,trim)
  m.pop()
  windowBay(m,0,9.06,.021,4.65,1.91,2.42,.364,shade,true,trim,12)
  for(let j=-5;j<=5;j++)m.box(j*.532,9.27,2.33,.19,1.1,.31,trim)
  m.box(0,9.84,2.31,5.57,.18,.41,trim)
  m.tri([-2.55,14.39,.14],[2.55,14.39,.14],[0,16.65,.14],wall)
  m.cylinder(0,14.94,.22,.54,.54,.25,10,trim,0,pi/2)
  for(const s of sides)corner(m,s*12.211,.02)
  m.pop()
  for(const [x,z,w] of [[-17.85,12.52,14.41],[-2.54,8.45,16.44],[22.91,8.45,9.51]]){
    for(const y of [3,8.92,14.12])m.box(x,y,z,w,.126,.21,trim)
  }
  // Low enclosure with a gap facing the west porch.
  stone(m,-31.7,-7.56,-4.5,.86,.59,8.89,buff)
  stone(m,-31.7,9.46,-4.5,.86,.59,15.42,buff)
  stone(m,-5.94,17.06,-4.5,.93,51.68,.59,buff)
  m.pop()
}

function stalls(m:M){
  // Tiled shelters and a low double trough appear in the same photograph
  // as the finished hospice. Bay counts and tenancy are unknown.
  m.push(0,0,0,.47)
  for(const [x,w,d,h] of [[-12.4,10.73,7.01,3.42],[-1.55,10.69,7.33,3.03],[10.66,13.65,7.17,3.34]]){
    stone(m,x,0,-3.31,h,w,d,wall)
    hip(m,x,0,h+.05,w+.62,d+.58,1.82,0xa45e47,.47)
    for(let i=0;i<3;i++){
      const u=x+(i-1)*w/3
      panel(m,u,-1.4,d/2+.035,w*.277,3.96,i===1?shade:cedar)
      for(const g of [-1,0,1])m.box(u+g*w*.075,1.27,d/2+.073,.061,2.39,.05,0x5b4938)
      m.box(u,2.69,d/2+.98,w*.304,.099,2.04,0xc7b899,0,.242)
      for(const s of sides)m.beam([u+s*w*.127,1.71,d/2+.08],[u+s*w*.127,2.46,d/2+1.73],.068,iron)
    }
  }
  for(let j=0;j<2;j++){
    m.push(1.25*j-2.1,0,11.1,-.51)
    for(const z of [-2.29,0,2.29])stone(m,0,z,-1.7,.78,.65,.38,wall)
    for(const s of sides)m.box(s*.39,.812,0,.133,.37,5.02,buff)
    m.box(0,.677,0,.76,.161,4.99,shade)
    m.pop()
  }
  m.pop()
}

const point=(x:number,z:number):Point=>[-62.1+x*Math.cos(angle)+z*Math.sin(angle),-632.8-x*Math.sin(angle)+z*Math.cos(angle)]
export const hospicePad={outline:[point(-28,-16),point(29,-16),point(29,15),point(-28,15)],altitude:761.84}
export const marketPad={outline:[[-79,-578],[-44,-596],[-36,-584],[-70,-565]] as Point[],altitude:758.39}
export const paul=[
  at('paulus','St Paul’s Hospice',-62.1,-632.8,16,82,.04,
    'The new German Catholic hospice opened in 1908. Its west porch and corner domes face the Nablus road. Only part of the projected complex was completed.',hospice),
  at('lot','Market outside Bab al-Amud',-57.8,-580.4,12,55,.33,
    'Low tiled shops shade one side of the open lot. An early photograph also shows two narrow troughs in the square. Their exact positions are uncertain.',stalls)
]
