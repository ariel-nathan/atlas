/** The exposed prayer wall uses its own surveyed courses and paving.
 * Continue its local frame behind the gate, outside the open prayer area.
 * s increases southward along the wall and w increases west across the plaza.
 * See docs/research/core-integration.md for controls and limits. */
import type {MeshBuilder,V3} from '../mesh.ts'
import type {Point} from './types.ts'
import {smooth,mix} from '../math.ts'

export const edge={x:323.794853,z:35.132189,angle:.173443803,half:29.592753,grade:-22}
const cs=Math.cos(edge.angle),sn=Math.sin(edge.angle)
export function wallFrame(x:number,z:number):Point{
  return [(x-edge.x)*sn+(z-edge.z)*cs,(edge.x-x)*cs+(z-edge.z)*sn]
}
export const worldAt=(s:number,w:number):Point=>[edge.x+w*-cs+s*sn,edge.z+w*sn+s*cs]

// Centreline from the December extract, OpenStreetMap way 277508271, with
// the final path under the gate from 748953237. Elevations are estimates.
export const ascent:V3[]=[
  [41.01,.24,45.91],[32.34,2.46,43.83],[24.71,5.65,30.31],
  [22.09,6.77,24.68],[21.95,8.42,14.2],[21.88,9.49,5.6],
  [32.9,11.05,5.3],[33.42,11.05,.01],[33.81,11.05,-6.31]
]
export const nearby=(x:number,z:number)=>x>191&&x<375&&z> -39&&z<168

/** Keep the east edge of the excavation below the masonry skirt. The
 * overhanging stone slab supplies the sharp change that a DEM cannot draw. */
export function plazaCut(x:number,z:number,base:number){
  const [s,w]=wallFrame(x,z)
  if(w>46&&w<116&&s> -62&&s< -14){
    // Move the unresolved northwestern slope into the back of Beit HaLiba.
    const embed=smooth(46,63,w)*(1-smooth(96,116,w))*smooth(-62,-46,s)
    const edge=mix(-22,base,Math.max(1-smooth(-48,-27,s),smooth(92,111,w)))
    return mix(edge,-22+1.4*smooth(77,93,w),embed)
  }
  if(s<29||s>120||w< -15||w>38)return
  const cut=mix(-22,-25.1,smooth(48,83,s))
  const apron=mix(cut,-11,1-smooth(-12,-4,w))
  if(s<38&&w>=-6)return -22
  const blend=Math.max(smooth(19,38,w),smooth(104,120,s))
  return mix(apron,w<0?-11:base,blend)
}
export function raisedFloor(x:number,z:number,raw:number){
  if(!nearby(x,z))return raw
  const [s,w]=wallFrame(x,z)
  if(s< -20&&s>= -46&&w>=54&&w<86)return Math.max(raw,edge.grade+2.219+.0268*(w-53))
  if(s> -12&&s<65&&w>=85.5&&w<=101)return Math.max(raw,edge.grade+3.08)
  if(s>= -59&&s<115&&w<0&&w> -16)return Math.max(raw,-11)
  if(w>48||w<0||s<20||s>43)return raw
  for(let i=1;i<ascent.length;i++){
    const [a,b,c]=ascent[i-1],[u,v,t]=ascent[i]
    const ds=u-a,dw=t-c
    const k=Math.min(1,Math.max(0,((s-a)*ds+(w-c)*dw)/(ds*ds+dw*dw)))
    if((s-a-k*ds)**2+(w-c-k*dw)**2<1.29**2)return Math.max(raw,edge.grade+mix(b,v,k))
  }
  return raw
}
const ash=0xc5af90,rim=0xdfceb1,shadow=0x3a362e,iron=0x615d56,oak=0x906343,pale=0xb38b64
const limestones=[0xd2bea0,0xc8b391,0xcfb99c,0xc5b193,0xcbb190,0xdac5a9]
const pick=(i:number)=>limestones[Math.abs(i)%limestones.length]

function arch(m:MeshBuilder,x:number,y:number,z:number,width:number,spring:number){
  const r=width*.5,band=Math.max(.1,r*.145)
  m.box(x,y+spring*.5,z,width,spring,.09,shadow)
  for(const side of [-1,1]){
    m.box(x+side*(r+band*.5),y+spring*.5,z+.04,band,spring,.21,rim)
    m.box(x+side*(r+band*.5),y+spring,z+.06,band*1.52,.14,.28,ash)
  }
  const center:V3=[x,y+spring,z+.045]
  function p(i:number,radius:number,d:number):V3{
    const t=i*Math.PI/14
    return [x+radius*Math.cos(t),y+spring+radius*Math.sin(t),z+d]
  }
  for(let i=0;i<14;i++){
    m.tri(center,p(i,r,.045),p(i+1,r,.045),shadow)
    m.quad(p(i,r,.13),p(i,r+band,.13),p(i+1,r+band,.13),p(i+1,r,.13),pick(i*5))
    m.quad(p(i,r,.045),p(i,r,.13),p(i+1,r,.13),p(i+1,r,.045),ash)
  }
}

function retaining(m:MeshBuilder,a:number,b:number,base:number,height:number){
  const d=b-a
  m.box((a+b)*.5,(height+base)*.5,-1.99,d,height-base,3.72,0xa48f76)
  const n=Math.ceil((height-base)/.92)
  for(let j=0;j<n;j++){
    let last=a
    const h=(height-base)/n
    for(let k=0;last<b-.01;k++){
      const next=Math.min(b,last+1.38+((j*73+k*37+9)%23)*.079)
      if(next-last>.035)m.box((last+next)*.5,base+h*(j+.5),-.076,next-last-.021,h-.023,.155,pick(k*17+j*23))
      last=next
    }
  }
  m.box((a+b)*.5,height+.07,-.8,d,.15,1.68,rim)
}

function bridge(m:MeshBuilder){
  const half=1.27
  for(let i=1;i<ascent.length-1;i++){
    const [x,y,z]=ascent[i-1],[u,v,w]=ascent[i]
    const d=Math.hypot(w-z,u-x)
    const angle=Math.atan2(u-x,w-z)
    const grade=(v-y)/d
    const pitch=-Math.atan(grade)
    const len=Math.hypot(d,v-y)
    m.push(x,y,z,angle)
    m.box(0,(v-y)*.5-.14,d*.5,2*half,.23,len+.18,oak,0,pitch)
    const bays=Math.ceil(d/2.55)
    for(const side of [-1,1]){
      const h=side*half
      m.box(h,(v-y)*.5-.38,d*.5,.19,.42,len+.1,iron,0,pitch)
      for(const level of [.23,.72,1.16,2.32]){
        m.box(h,(v-y)*.5+level,d*.5,.105,.123,len+.12,level===1.16?pale:oak,0,pitch)
      }
      for(let k=0;k<=bays;k++){
        const a=k*d/bays,b=(k+1)*d/bays,top=grade*a
        m.box(h,top+1.02,a,.136,2.76,.138,oak)
        if(k<bays){
          for(const level of [.25,1.22])m.beam([h,top+level,a],[h,b*grade+level+.85,b],.075,pale)
          const base=-y-.39
          if(top-base>1.2){
            m.box(h,(top+base)*.5,a,.16,top-base,.16,iron)
            m.box(h,base+.29,a,.52,1.32,.57,ash)
            m.beam([h,base+.42,a],[h,grade*b-.58,b],.096,iron)
            m.beam([h,top-.55,a],[h,base+.42,b],.092,iron)
          }
        }
        if(side>0){
          m.box(0,top+2.46,a,2.79,.13,.155,pale)
          if(top>1-y)m.box(0,top-.58,a,2.83,.18,.16,iron)
        }
      }
    }
    // Boardwalk and narrow sun slats. Absence of a measured elevation means
    // bay spacing, cover and all member profiles are illustrative.
    if(i<=6){
      for(let k=0;k<Math.floor(d/.36);k++)m.box(0,grade*(k+.5)*.36+2.53,(k+.5)*.36,2.81,.052,.238,oak,0,pitch)
    }
    if(i<ascent.length-1)m.box(0,v-y-.155,d,2*half,.245,2*half,oak)
    m.pop()
  }
}

function southernSide(m:MeshBuilder){
  // Stone return beside the wooden ascent and the front of the gate.
  retaining(m,edge.half,39.95,-1,18.96)
  retaining(m,39.95,114,-5,14.25)
  m.box(33.54,16.02,-2.5,7.42,8.65,5.6,ash)
  m.box(33.54,20.38,-2.5,7.76,.26,5.95,rim)
  arch(m,33.49,11.02,.35,3.04,2.6)
  m.box(33.49,16.56,.37,3.91,.23,.345,rim)
  for(let k=0;k<2;k++)m.box(33.49+(k-.5)*2.62,18,.37,.39,.72,.05,shadow)
  // Long return and the low buildings on the platform. Simplified footprint
  // of way 291836691, with its two distinct setbacks.
  for(const [south,length,west,depth,h] of [
    [66,54,-11,12,6.8],[45.9,11.8,-6.2,5,6.8],[100,28,0,10.5,8.1],[104.2,20,-10.5,23.6,8.1]
  ]){
    const y=11+h
    m.box(south,11+h/2-.1,west-depth*.5,length,h+.2,depth,0xcab796)
    m.box(south,y+.08,west-depth*.5,length+.27,.22,depth+.34,rim)
    m.box(south,y+.22,west-depth*.5,length-.67,.1,depth-.52,0xbba991)
    for(let s=south-length*.5+2;s<south+length*.5-1;s+=3.85){
      m.box(s,y-1.8,west+.03,.85,1.54,.09,shadow)
      m.box(s,y-2.63,west+.04,1.08,.15,.31,rim)
      for(let q=-1;q<2;q++)m.box(s+q*.23,y-1.8,west+.08,.046,1.59,.09,iron)
    }
  }
  // Terraced remnant next to the approach. Approximate profile only.
  for(let k=0;k<11;k++){
    const y=8.9-k*.646,d=3.45,w=4+k*2.23
    m.box(31.46+k*.34+.42*Math.sin(k*11),y*.5-.25,w,6.4+k*.61+.69*Math.cos(k*9),y+.5,d,0xae906d)
    for(let i=0;i<5;i++){
      const a=k*5+i
      m.box(28.4+k*.1+i*(1.47+.12*k),y-.14+.24*Math.sin(a),w+.39*Math.cos(a),1.75+.12*k,.79,3.24,
        pick(i+k*7),.15*Math.sin(i),.19*Math.cos(k*12),.19*Math.sin(a*17))
      m.box(28.25+k*.1+i*(1.51+.12*k),y+.22+.12*Math.sin(a),w+.3,.56+.23*Math.cos(a),.31,.72,pick(i*7),i,.17,.19)
    }
  }
  // Split the silhouette of the earthen remnant into shallow sloping faces.
  for(let j=0;j<5;j++){
    m.box(34.4+j*.82,3.32+j*.077,15.71,1.36,2.35+.37*Math.cos(j*7),24.15,
      pick(j*11),j*.038,.257+j*.007,.093*Math.cos(j*3))
  }
  // Low vestiges on the exposed side of the retaining wall.
  for(let i=0;i<8;i++){
    const s=48+i*4.45,h=1.22+.6*Math.sin(i*1.7)
    m.box(s,-2.3+h,.99+Math.sin(i),4.3,h+3.4,2.64,ash)
    m.box(s+.4,-.2+h*1.28,1,2.49,h+1.25,1.9,pick(i))
  }
  bridge(m)
}

function northernSide(m:MeshBuilder){
  // Building mass above the covered space by Wilson’s Arch. The openings
  // are readable at city scale without modeling the excavated interiors.
  retaining(m,-57,-edge.half,-1.1,16.3)
  m.box(-42.9,7.8,12.33,26.6,16.5,24.57,ash)
  m.box(-42.9,16.24,12.33,26.9,.61,24.8,rim)
  m.box(-42.9,16.58,12.33,25.65,.16,23.76,0xb9a486)
  m.box(-42.9,9.5,12.33,27.1,.41,25,rim)
  for(const [s,w,angle] of [[-29.56,0,Math.PI/2],[-56.2,24.64,0]]){
    m.push(s,0,w,angle)
    for(let i=0;i<6;i++){
      const x=-(2.13+i*4.01)*(angle?1:-1)
      arch(m,x,.12,.075,3.04,3.52)
      for(const y of [7.2,12.97]){
        m.box(x,y,.09,1.34,2.12,.14,rim)
        m.box(x,y,.18,1.08,1.87,.087,shadow)
        m.box(x,y,.251,.094,1.83,.081,oak)
        m.box(x,y,.25,1.18,.084,.085,oak)
        m.box(x,y-1.06,.22,1.69,.19,.5,ash)
      }
    }
    m.pop()
  }
}

export function renderApproach(m:MeshBuilder){
  m.push(edge.x,edge.grade,edge.z,edge.angle-Math.PI/2)
  // Extend the platform *under* the existing upper court to bridge the
  // coarse terrain cells. The open section has its own detailed masonry.
  m.box(28.5,4.87,-8.97,173,12.24,14.96,0xc2ad90)
  m.box(28.5,10.94,-8.97,173,.16,14.96,0xd4c6ab)
  northernSide(m)
  southernSide(m)
  haliba(m)
  upperEdge(m)
  prayerArea(m)
  m.pop()
}

/** The centre sits over the dig west of the plaza. The overall dimensions
 * approximate the published floor area and footprint of the excavation.
 * The elevation and spacing of openings are a design interpretation. */
function haliba(m:MeshBuilder){
  const stone=0xe0d0b8,panel=0xa7805b,steel=0x544e46,shade=0x383a35
  m.push(-28.45,3.10,98.38,Math.PI)
  m.box(0,-2.3,0,34.32,4.56,26.2,ash)
  m.box(-.1,-.08,0,34.36,.16,26.6,rim)
  m.box(.16,1.74,-1.43,33.6,3.49,23.48,0x675241)
  // Recessed ground floor with a distinct shadow across its east face.
  for(let i=0;i<9;i++){
    const a=-14.85+i*3.71
    m.box(a,1.61,10.32,3.62,3.15,.16,shade)
    if(i===1||i===2||i===7){
      for(const t of [-.84,.84]){
        m.box(a+t,1.46,10.43,1.62,2.82,.12,0x476065)
        m.box(a+t,1.46,10.51,.06,2.81,.06,0x87897d)
      }
    }else{
      for(let k=0;k<11;k++)m.box(a-1.57+.315*k,1.59,10.49,.29,3.05,.12,k%3===0?oak:panel)
    }
  }
  for(let i=0;i<8;i++){
    const x=-16.3+i*4.65
    m.box(x,1.74,12,.22,3.56,.27,steel)
    m.box(x,3.11,11.92,.34,.38,2.48,steel)
  }
  m.box(0,3.4,12.24,34.12,.48,1.58,steel)
  // Light limestone upper storeys. A recessed top and sheltered openings
  // keep the roofline distinct from the older irregular fabric above.
  m.box(0,7.53,0,34,8.01,26.2,stone)
  m.box(0,3.69,0,34.32,.43,26.54,rim)
  for(const y of [4.10,7.85,10.92])m.box(0,y,13.12,34.06,.077,.08,0xc0ac94)
  for(let level=0;level<2;level++){
    for(let i=0;i<10;i++){
      const x=-14.88+i*3.31,y=level*3.43+5.95
      if(level===0&&(i===0||i===9))continue
      m.box(x,y,13.15,1.91,1.74,.16,0xbbab97)
      m.box(x,y+.041,13.246,1.65,1.52,.09,shade)
      m.box(x,y+.041,13.294,.089,1.53,.06,steel)
      m.box(x,y-.86,13.21,2.13,.118,.43,rim)
      m.box(x,y+.83,13.21,2.11,.126,.29,rim)
    }
    for(let i=0;i<6;i++){
      const z=10.41-3.74*i,y=level*3.47+5.93
      m.box(-17.04,y,z,.14,1.91,1.6,0xb8a78e)
      m.box(-17.14,y,z,.08,1.61,1.28,shade)
      m.box(-17.14,y-.95,z,.37,.109,1.82,rim)
    }
  }
  m.box(0,11.54,0,34.65,.36,26.62,rim)
  m.box(0,11.73,0,33.46,.10,25.71,0xb9ac97)
  m.box(6.6,12.42,-5.85,13.9,1.58,8.28,stone)
  m.box(6.6,13.28,-5.85,14.23,.19,8.62,0xd0c1aa)
  for(const side of [-1,1]){
    m.box(0,11.95,side*13.03,34.52,.56,.37,stone)
    m.box(17.02*side,11.95,0,.34,.56,26,stone)
  }
  for(let k=0;k<24;k++)m.box(-16.1+1.4*k,12.42,13.03,.044,.44,.044,iron)
  m.box(0,12.62,13.03,32.31,.046,.06,iron)
  m.pop()
}

function upperEdge(m:MeshBuilder){
  // Paved strip beneath the western retaining edge. Keep the upper plaza
  // geometry from the district author untouched along this mating surface.
  m.box(14.65,1.09,93.83,52.4,3.99,16.68,0xd1c1a9)
  m.box(52.23,.78,95.35,23.7,4.61,13.21,0xd1c1a9)
  for(let i=0;i<17;i++){
    const at=-10.8+i*4.49
    const high=13.41+1.45*Math.sin(i*.49)
    m.box(at,high/2,106,4.59,high,10.5,ash)
    for(let j=0;j<5;j++){
      m.box(at+.13*Math.sin(i+j),3.6+j*1.95,100.61+.1*Math.sin(i*7+j),
        4.58,1.91,.76,pick(i+j*17))
    }
    m.box(at,high-.31,106.4,4.64,.77,11.99,pick(i*7))
  }
  for(let k=0;k<6;k++){
    const s=6+k*5.57
    m.box(s,4.14,99.37,5.12,2.27,.58,rim)
    for(let r=0;r<9;r++)m.box(s-2.11+r*.53,4.04,99.01,.48,1.69,.25,oak)
    m.box(s,5.32,99.25,5.37,.19,1.07,rim)
  }
  // A run of steps at the southwest end lets the surrounding footpaths
  // meet the upper paving instead of terminating at a vertical skirt.
  for(let k=0;k<22;k++){
    const h=3.03-k*.145
    m.box(60+.778*k,(h-1)*.5,79.16,1.06,h+1,10.42,pick(4*k))
  }
  for(let k=0;k<19;k++){
    const h=2.72-k*.15
    m.box(59.59+.502*k,(h-1)*.5,67.24,.61,h+1,13.45,pick(k))
  }
  // Extend the stone paving as far as the contemporary visitor building.
  for(let i=0;i<18;i++){
    const w=53.92+1.84*i,y=2.19+.0268*(w-53)
    for(let j=0;j<12;j++){
      const s=-21.18-2.09*j
      m.box(s,(y-1)*.5,w,2.098,y+1,1.844,pick(i*11+j*7))
    }
  }
  m.box(-45.36,4.21,69.84,1.19,3.9,33.7,ash)
  m.box(-45.33,6.2,69.84,1.46,.25,34.12,rim)
  for(let k=0;k<15;k++){
    const h=2.16-k*.149
    m.box(-32.71,(h-1)*.5,52.68-k*.527,23.86,h+1,.54,pick(k+4))
  }
  for(let k=0;k<9;k++){
    const w=53.4+k*3.74
    m.box(-45.36,6.62,w,.46,1.26,.37,rim)
  }
  m.box(-45.36,7.14,69.62,.11,.11,33.81,iron)
}

function prayerArea(m:MeshBuilder){
  // The movable screen and rails are approximations of the ordinary
  // arrangement. They do not model any specific event or crowd.
  for(let i=0;i<16;i++){
    const w=.88+i*1.71
    m.box(8.3,.64,w,.088,1.11,1.67,0x74624d)
    m.box(8.3,.81,w-.84,.123,1.49,.09,iron)
    m.box(8.3,1.55,w,.12,.078,1.71,iron)
    m.box(8.3,.11,w-.84,.61,.1,.27,iron)
    for(let j=0;j<7;j++)m.box(8.3,1.32,w-.74+.239*j,.06,.46,.046,iron)
    for(const side of [-1,1])m.box(8.3+side*.054,.63,w,.035,.77,1.41,oak)
  }
  for(const w of [27.7,34.66]){
    const h=w<28?.055:1.73
    for(let i=0;i<30;i++){
      if(i===2||i===3||i===10||i===11||i===22||i===23||i===28||i===29)continue
      const s=-21.43+1.48*i
      m.box(s,h+.51,w,.083,1.14,.085,iron)
      m.box(s+.74,h+.21,w,1.47,.054,.054,iron)
      m.box(s+.74,h+1.04,w,1.47,.068,.08,iron)
      for(let q=1;q<=9;q++)m.box(s+.153*q,h+.59,w,.037,.82,.037,iron)
    }
  }
}
