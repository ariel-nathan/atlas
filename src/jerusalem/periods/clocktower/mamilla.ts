import type {V3} from '../../../mesh.ts'
import type {Point} from '../../types.ts'
import type {M} from './stone.ts'
import {at,bone,buff,dome,facades,honey,lime,pi,sides,stone,windowBay} from './stone.ts'

// Wilson's wider sheet and the surviving pool give the centre and angle.
// The 1912 guide gives 97 by 64 yards. Warren's longer measurements allow
// for a broader masonry surround, though the measured edges are uncertain.
const cx=-983.5,cz=-108,angle=Math.atan2(7,88.4),c=Math.cos(angle),s=Math.sin(angle)
const a=44.35,b=29.26,depth=5.8,bed=.14,top=bed+depth
function outline(offset:number):Point[]{
  const point=(x:number,z:number):Point=>[cx+c*x-s*z,cz+s*x+c*z]
  const w=a+offset,d=b+offset
  return [point(-w,-d),point(w,-d),point(w,d),point(-w,d)]
}
export const mamilla=outline(0)
export const mamillaBed={outline:outline(-18),altitude:768}

// At the 10 m ground spacing, keep the tessellated slope underneath the
// silt and the retaining courses. Outside the rim it meets the burial ground.
function footing(east:number,south:number){
  const r=Math.max(Math.abs(c*east+s*south)-a,Math.abs(c*south-s*east)-b)
  const rise=(v:number)=>Math.max(0,Math.min(1,v))
  // Rising ground towards the domed tomb on the northeast side.
  return 5.3*rise((r+3)/13)+4.6*rise((east-57)/26)*rise((-south-18)/29)
}

function grain(n:number){
  const f=Math.sin(n*37.317+1.32)*4271.817
  return f-Math.floor(f)
}

const sediment=[0xa67f59,0xa27c55,0xa9845e,0xb18e69,0xaf8a64,0x9c7554]
const shale=[0x8c7158,0x99826c,0x78634e,0xb19c80,0xc2a688]
const lining=[0x9c8870,0xa99271,0xc2ac8a,0xb29b7c,0xb59c7b,0x957d61]
const coping=[0xddc79e,0xd1b894,0xd8c19e,0xc9ae88,0xe3ceac,0xc2ad8d]

/** A rock floor under uneven fine sediment. The outer rows join the
 * battered bank at equal intervals and share its exact seam vertices. */
function silt(m:M){
  const nx=19,nz=11,w=a-12,d=b-12
  const nodes:V3[][]=[]
  for(let j=0;j<=nz;j++){
    const row:V3[]=[]
    for(let i=0;i<=nx;i++){
      const rim=!j||!i||j===nz||i===nx,k=nx*j+i
      const x=w*(2*i/nx-1)+(rim?0:1.66*(grain(k)-.5))
      const z=d*(2*j/nz-1)+(rim?0:1.5*(grain(k+333)-.5))
      row.push([x,rim ? .18 : bed+.062*grain(k+517),z])
    }
    nodes.push(row)
  }
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const p=nodes[j][i],q=nodes[j+1][i],r=nodes[j+1][i+1],t=nodes[j][i+1]
    const wash=Math.sin(.19*p[0]+.63*Math.cos(p[2]*.31))+.7*Math.cos(.4*p[2]-.1*p[0])
    const color=wash<-.93?5:wash<-.4?1:wash<.15?0:wash<.78?2:wash<1.25?4:3
    m.tri(p,q,r,sediment[color])
    m.tri(p,r,t,sediment[color])
  }
  // Clusters of small, angular stones on the mud, especially near the sides.
  for(let k=0;k<22;k++){
    const x=(w-2)*(2*grain(37*k)-1),z=(d-2)*(k%2?1:-1)*(.52+.46*grain(37*k+1))
    for(let j=0;j<6;j++){
      const n=100*k+4*j,r=(.09+.23*grain(n+2))/(1+.23*j)
      m.push(x+3.1*(grain(n)-.5),.177,z+2.5*(grain(n+1)-.5),grain(n+5)*pi)
      m.cylinder(0,-.028,0,r*.52,r,r*1.03+.06,5,shale[(k+j)%5])
      m.pop()
    }
  }
}

// Offset from the nominal opening, then height above the local ground datum.
type Section=[number,number]
function joint(h:number,u:number,[offset,y]:Section):V3{
  return [(h+offset)*u,y,offset]
}
function strip(m:M,h:number,lo:Section,hi:Section,n:number,palette:number[],seed:number){
  for(let j=0;j<n;j++){
    const u=2*j/n-1,v=2*(j+1)/n-1
    const color=palette[Math.floor(grain(j+seed)*palette.length)]
    m.quad(joint(h,u,lo),joint(h,u,hi),joint(h,v,hi),joint(h,v,lo),color)
  }
}

function bank(m:M,w:number,side:number){
  const h=w/2,n=side%2?11:19
  // Irregular deposits at the foot of the stones soften the change in slope.
  const slope:Section[]=[[-12,.18],[-9,.45],[-6,.89],[-4,1.44],[-2.5,2.03]]
  for(let i=1;i<slope.length;i++){
    strip(m,h,slope[i-1],slope[i],n,i===4?[0x82674d,0x8c7051,0x7c624e]:sediment,i*67+side)
  }
  m.material=14
  const profile:Section[]=[[-2.5,2.03],[-1.52,2.46],[-1.43,2.76],[-.92,3.35],[-.64,4.14],
    [-.34,5.02],[-.23,5.51],[.04,5.58],[3.42,5.46],[3.66,4.18],[3.86,-.52]]
  for(let i=1;i<profile.length;i++){
    const colors=i===8?coping:i<=3?shale:lining
    strip(m,h,profile[i-1],profile[i],2*n+i%3,colors,side*300+i*47)
  }
  m.material=0
  strip(m,h,[3.55,4.52],[7.55,3.74],n,[0x927956,0x998062,0x8a7456],side*90)
  // Short slabs meet at mitred corners. Heavily worn lengths have lower tops.
  const count=Math.round(w/1.52)
  for(let j=0;j<count;j++){
    const k=side*67+j,u=2*j/count-1+.016/h,v=2*(j+1)/count-1-.016/h
    const z=-.24-.15*grain(k),back=1.49+.25*grain(248+k)
    const y=top-.08*grain(33+k)-(grain(k+108)>.94 ? .16 : 0)
    const A=joint(h,u,[z,y]),B=joint(h,v,[z,y]),C=joint(h,v,[back,y-.026]),D=joint(h,u,[back,y-.026])
    const E=joint(h,u,[z,5.44]),F=joint(h,v,[z,5.44]),G=joint(h,v,[back,5.44]),H=joint(h,u,[back,5.44])
    const color=coping[Math.floor(grain(k+210)*coping.length)]
    m.quad(A,D,C,B,color)
    m.quad(E,A,B,F,buff)
    m.quad(H,G,C,D,honey)
    m.quad(E,H,D,A,lining[k%6])
    m.quad(F,B,C,G,lining[k%6])
  }
  buttresses(m,side)
  if(side%2)stairs(m,side===1)
}

/** Inward-projecting stone supports on the south and west in Baedeker's
 * 1898 description, and on the east in Salzmann's view towards Jaffa Gate. */
function buttresses(m:M,side:number){
  const centers=[[-33,-20.4,-6.8,6.8,20.5,33.2],[-18.7,-6.2,7.2,19.6],[],[-19.2,-6.5,6.2,18.5]]
  centers[side].forEach((x,i)=>{
    const k=17*side+i,w=1.13+.22*grain(k+3),h=5.41-.38*grain(k)
    const profile=[
      [w+.35,1.17,-3.68],[w+.35,2.17,-3.68],[w+.18,2.36,-3.26],
      [w+.14,2.72,-3.23],[w+.08,3.73,-2.92],[w,4.47,-2.69],[w,h,-2.41]
    ]
    m.material=14
    for(let j=1;j<profile.length;j++){
      const [lo,y,z]=profile[j-1],[hi,v,t]=profile[j]
      const A:V3=[x-lo,y,z],B:V3=[x+lo,y,z],C:V3=[x+hi,v,t],D:V3=[x-hi,v,t]
      const color=j<3?shale[(k+j)%5]:lining[(k+j)%6]
      m.quad(A,D,C,B,color)
      m.quad(A,[x-lo,y,.08],[x-hi,v,.08],D,color)
      m.quad(B,C,[x+hi,v,.08],[x+lo,y,.08],color)
    }
    m.material=0
    m.box(x,h+.065,-1.24,2*w+.1,.16,2.55,coping[(k+1)%6])
  })
  if(side===1){
    // Recess in the exposed skin at the east end, above the accumulated mud.
    stone(m,0,-1.56,2.48,3.19,.91,.67,buff)
    m.box(0,2.795,-1.912,.52,.51,.07,0x44372b)
    m.box(0,3.135,-1.64,1.06,.17,.71,lime)
  }
}

function stairs(m:M,east:boolean){
  // McGarvey measured 7 ft at the southeast and 5½ at the southwest.
  // The upper treads project from the wall. The bottom runs into the silt.
  const width=(east?7:5.5)*.3048,sign=east?1:-1
  for(let i=0;i<21;i++){
    const x=sign*(1.29+i*.399-b),y=5.74-i*.164
    const chipped=i===9||i===16||i===18&&!east
    const depth=width+(chipped ? -.34 : .08*grain(i))
    const z=-.36-i*.049-depth/2
    stone(m,x,z,1.63,y-.125,.4,depth,lining[(i+1)%6])
    m.box(x,y-.062,z-.035,.407,.131,depth+.09,coping[(i+3)%6])
  }
  for(let i=0;i<4;i++){
    const x=sign*(b-3.4-i*.46)
    stone(m,x,-1.78,1.55,3.21-i*.18,.485,1.63+grain(i)*.38,lining[i])
  }
}

// The markers evoke the setting shown by Salzmann and Fenn. They convey
// scale and grave forms without identifying particular burials.
function markers(m:M){
  const groups=[
    [-65,-21,4],[-68,2,3],[-62,21,3],[-36,-50,4],[-11,-57,3],
    [22,-54,4],[48,-55,3],[61,-18,3],[65,7,2],[-32,46,2]
  ]
  groups.forEach(([u,v,n],k)=>{
    for(let j=0;j<n;j++){
      const key=k*13+j,high=key%4===0
      const x=u+2.2*grain(key)+.43*j,z=v+2.26*j+grain(key+87)
      const yaw=.22+.26*grain(key+2)
      // The west and northeast clusters rise with the ends of the shelf.
      const ledge=(k===1&&j>0)||(k===2&&j===2)||(k===6&&j>0)
      m.push(x,ledge?5.49:5.3,z,yaw)
      stone(m,0,0,-1.4,.12,2.44,1.09,lining[key%6])
      stone(m,0,0,.09,.26,2.22,.89,coping[key%6])
      const h=high ? .66 : .34
      stone(m,0,0,.25,h,1.99,.7,lining[(key+1)%6])
      if(high)m.box(0,h,0,2.11,.13,.82,bone)
      if(key%6!==1)for(const side of sides){
        if(side===1&&key%3)continue
        const y=h+(side===1 ? .42 : .66+.39*grain(key+6)),color=coping[(key+3)%6]
        m.box(side*.86,(h+y)/2,0,.19,y-h,.38,color)
        if(high)m.cylinder(side*.86,y+.095,0,.035,.22,.22,6,color)
        else m.cylinder(side*.86,y,0,.192,.192,.193,8,color,0,0,pi/2)
      }
      m.pop()
    }
  })
  // A few rough stones and clumps of low growth between the marker groups.
  for(let i=0;i<36;i++){
    const x=i%2?(grain(i+4)-.5)*124:(i%4?1:-1)*(63+4*grain(i+5))
    const z=i%2?-45-6*grain(i+1):23-51*grain(i+2)
    m.push(x,footing(c*x-s*z,s*x+c*z)-.05,z,grain(i)*pi)
    m.cylinder(0,-.23,0,.28,.52,.71,6,shale[i%5])
    if(i%3)for(let j=0;j<5;j++){
      m.push(0,0,0,j*2*pi/5)
      m.cylinder(.32,.16,0,.06,.22,.65+grain(i+j)*.33,5,j%2?0x858054:0x74754a,0,0,-.5)
      m.pop()
    }
    m.pop()
  }
}

// Al-Kubakiyya at the eastern edge of the cemetery. Its six metre
// square, northwest portal and rounded roof come from a separate survey
// control and remain independent of the reservoir's angle.
function kubakiyya(m:M){
  m.push(91.9,9.9,-58.3,pi+.36)
  stone(m,0,-.06,-1.7,4.16,6,5.88,0xb39c7c)
  stone(m,0,0,-1.1,.32,6.17,6.16,0xa39072)
  stone(m,0,0,4.16,4.33,6.15,6.15,lime)
  m.material=14
  m.cylinder(0,4.59,0,2.92,2.96,.6,16,buff)
  m.material=0
  m.cylinder(0,4.92,0,3.01,3.01,.15,16,lime)
  dome(m,0,0,4.97,2.79,2.87,0xd5c29e,20)
  // The projecting moulding ends on two corbels above the door.
  windowBay(m,0,1.99,2.9,3.03,.16,1.56,.24,0x806d57,true,lime,14)
  windowBay(m,0,1.99,2.95,2.46,.16,1.31,.18,0xa78f71,true,bone,14)
  m.box(0,1.02,2.933,1.15,1.93,.09,0x392f28)
  m.box(0,1.98,3.04,1.68,.28,.3,honey)
  for(const sign of sides){
    stone(m,sign*.68,3.02,.12,1.87,.23,.26,lime)
    m.box(sign*1.55,1.99,3.02,.53,.21,.59,bone)
    m.cylinder(sign*1.55,1.73,3.04,.23,.075,.37,7,honey)
    m.box(sign*1.28,1.96,-3.02,.76,1.23,.08,0x463d34)
    for(const j of [-1,0,1])m.box(sign*1.28+.19*j,1.96,-3.08,.047,1.24,.047,0x675b4f)
    for(const j of [-1,1])m.box(sign*1.28,1.96+.69*j,-3.11,1.01,.17,.26,lime)
  }
  m.box(0,.15,3.34,1.93,.3,.74,buff)
  m.box(0,.06,3.79,2.24,.17,.43,honey)
  m.pop()
}

function dryPool(m:M){
  m.push(0,0,0,-angle)
  silt(m)
  facades(m,a*2,b*2,(width,side)=>bank(m,width,side))
  markers(m)
  m.pop()
  kubakiyya(m)
}

export const mamillaStop={
  ...at('mamilla','Mamilla Pool',cx,cz,32,139,-1.94,
    'Winter rains fed this pool. A dry interval exposes the worn steps and patched lining. Al-Kubakiyya stands northeast of the rim. The silt and burial groups are inferred.',dryPool),
  footing
}
