import type {MeshBuilder as Mesh,V3} from '../../../mesh.ts'
import type {Point} from '../../types.ts'
import {arch,block,flags,honey,iron,light,lightwell,masonry,panel,pi,round,
  shade,shadow,shell,stone} from './stonework.ts'
import {corbels,medallion} from './gates.ts'
import {terrace} from './terraces.ts'
import {angle,approach,gate} from './valley.ts'

// All dimensions start at the centre of the outer opening. Heights are
// relative to 753 m at the map pin under the transverse vault.
const base=-3.66
const half=19.95/2,limit=41.85/2
const roof=15.8
function wall(m:Mesh,x0:number,x1:number,z0:number,z1:number,y:number,color=stone,foot=base){
  block(m,(x0+x1)/2,foot,(z0+z1)/2,x1-x0,y-foot,z1-z0,color)
}

function parapet(m:Mesh,x:number,v:number,width:number,count:number,tall:boolean){
  block(m,x,roof,v,width,.3,.94,light)
  block(m,x,roof+.29,v,width,.65,.74,honey)
  const pitch=width/count
  for(let i=0;i<count;i++){
    const u=x+(i-(count-1)/2)*pitch
    block(m,u,roof+.93,v,1.16,.88,.72,stone)
    // Several flame ornaments were missing or damaged. The central
    // gunport decoration destroyed in 1967 had yet to be replaced.
    if(tall&&Math.abs(u)>.5&&i!==1){
      block(m,u,roof+1.8,v,.59,.19,.54,light)
      m.cylinder(u,roof+2.17,v,.122,.247,.58,4,honey,pi/4)
    }
  }
}

function towers(m:Mesh){
  for(const side of [-1,1]){
    const length=side<0?6.15:6.27
    const tip=half+length*Math.sin(pi/9),b=-length*Math.cos(pi/9)
    const outline:Point[]=[[half,0],[tip,b],[limit,b],[limit,2.25],[half,2.25]]
    if(side<0)outline.reverse()
    terrace(m,outline.map(([u,v])=>[u*side,v]),base,roof,flags,honey)
    const x=(limit+tip)/2,w=limit-tip
    parapet(m,x*side,b+.37,w,4,true)
    parapet(m,x*side,1.93,w,4,false)
    m.push(side*(limit-.36),0,(2.25+b)/2,pi/2)
    parapet(m,0,0,2.25-b,4,false)
    m.pop()
    m.push(side*(half+tip)*.5,0,b/2,side*7*pi/18)
    parapet(m,0,.36,length,3,false)
    m.pop()
    m.push(x*side,0,b,pi)
    corbels(m,0,11.65,0)
    panel(m,0,13.09,1,.22,.75,shadow)
    block(m,0,8.25,.08,w+.08,.24,.25,light)
    block(m,0,7.79,.06,w+.02,.13,.17,shade)
    for(const u of [-2.64,2.64]){
      panel(m,u,9.28,.014,.49,2.04,light)
      panel(m,u,9.43,.027,.19,1.62,shadow)
    }
    lightwell(m,0,5.24,.024,1.49,2.12,shade)
    panel(m,0,5.63,.054,.31,1.27,shadow)
    m.pop()
  }
}

function front(m:Mesh){
  // Projecting jambs leave a tall recess. The straight inner lintel and
  // stone panel sit well behind two pointed, concentric carved bands.
  wall(m,-half,-3.48,0,3.9,roof)
  wall(m,3.48,half,0,3.9,roof)
  wall(m,-3.48,-1.85,.72,3.9,5.39,honey)
  wall(m,2.19,3.48,.72,3.9,5.39,honey)
  wall(m,-3.48,3.48,.72,3.9,roof,stone,5.39)
  wall(m,-3.48,3.48,0,.73,roof,stone,11.82)
  m.push(0,0,0,pi)
  arch(m,0,6.19,-.36,3.5,4.88,.56,.77,light,16,11.84,.36)
  arch(m,0,6.19,.055,3.55,4.92,.23,.21,shell,16,undefined,.36)
  for(const u of [-3.78,3.78]){
    block(m,u,1.03,.042,.54,5.19,.25,light)
    block(m,u,5.95,.122,.85,.34,.41,shell)
  }
  for(const u of [-2.36,2.05])block(m,u,1.02,-.67,.35,4.47,.26,honey)
  block(m,-.17,5.34,-.58,4.73,.23,.39,light)
  block(m,-.17,5.62,-.667,4.06,.65,.19,honey)
  block(m,0,6.54,-.588,2.19,.93,.34,honey)
  panel(m,0,6.69,-.41,1.8,.6,shell)
  for(const y of [6.8,7.03])panel(m,0,y,-.397,1.67,.089,shade)
  for(const side of [-1,1]){
    medallion(m,side*2.51,6.95,-.609,.52)
    medallion(m,side*4.89,9.71,.081,.61)
    medallion(m,side*3.09,11.04,.062,.45)
    for(const u of [5.79,8.56]){
      panel(m,u*side,4.88,.014,.53,2.43,light)
      panel(m,u*side,5.12,.029,.19,1.88,shadow)
    }
    corbels(m,side*6.87,11.3,0)
    panel(m,side*6.87,12.89,.99,.24,.69,shadow)
  }
  corbels(m,0,11.84,0)
  panel(m,0,13.26,.99,.67,.95,shadow)
  block(m,0,15.36,0,2*half,.22,.34,light)
  for(const y of [7.83,8.19])for(const u of [-7.2,7.2])block(m,u,y,.026,5.48,.092,.124,light)
  for(let i=1;i<16;i++){
    const a=i*pi/16,k=Math.cos(a),h=6.19+5.29*Math.sin(a)*(1-.36*Math.abs(k))
    panel(m,3.91*k,h,.041,.154,.15,shade)
  }
  m.pop()
  parapet(m,0,.46,2*half,9,true)
  parapet(m,0,3.51,2*half,9,false)
  // Gallery as seen from within the city.
  for(const u of [-8.1,-5,5,8.1]){
    lightwell(m,u,10.37,3.931,1.15,2.67,shade)
    panel(m,u,10.81,3.966,.22,1.73,shadow)
  }
  lightwell(m,0,8.4,3.965,4.98,4.77,shade,.52)
  arch(m,0,10.53,4.07,2.47,2.66,.31,.31,light,10,undefined,.23)
  panel(m,0,10.31,4.011,.97,1.81,shadow)
}

function passage(m:Mesh){
  // Survey of Palestine 10.B. First an eastward traverse across the
  // back of the recess, then a narrower exit looking into the city.
  wall(m,-5.47,-3.66,3.9,12.55,6.93,honey)
  wall(m,-3.66,-1.82,8.04,12.55,6.93)
  wall(m,-1.82,2.98,9.56,12.55,6.93)
  m.push(.58,0,9.549,pi)
  panel(m,0,-.32,0,4.79,5.47,0x635345)
  m.pop()
  wall(m,2.98,4.61,8.04,12.55,6.93)
  wall(m,4.61,7.01,8.04,17.08,5.18)
  wall(m,10.11,12.51,3.9,17.08,5.18,honey)
  wall(m,9.94,12.51,2.25,3.9,roof,honey)
  wall(m,-5.47,10.12,3.9,8.04,6.93,stone,5.27)
  wall(m,-1.82,2.98,8.04,9.56,6.93,honey,5.27)
  wall(m,-5.68,4.83,12.35,12.72,7.15,light,6.76)
  wall(m,7.01,10.11,8.04,16.18,5.18,honey,3.73)
  arch(m,8.56,.61,16.63,1.55,1.85,.5,.92,light,12,5.18,.31)
  arch(m,8.56,.73,17.23,2.06,2.76,.39,.38,honey,12,undefined,.32)
  for(const u of [6.3,10.82])block(m,u,-2.65,17.18,.39,3.41,.36,honey)
  medallion(m,8.56,4.44,17.18,.34)
  block(m,8.56,5.18,16.92,8.27,.25,.67,light)
  // Rooms abut the east side of the gate. Leave an open stair between them.
  wall(m,12.51,19.93,2.25,7.24,5.53)
  wall(m,12.51,19.93,8.84,17.08,5.53)
  for(let j=0;j<12;j++)wall(m,12.51+j*.62,13.13+j*.62,7.24,8.84,3.08-j*.235,honey)
  for(const x of [14.08,16.22,18.36])lightwell(m,x,1.74,17.102,.91,1.65,shadow)
  // A continuous stone landing, a sloping traverse and three flights on
  // the final descent. The two 90-degree turns remain open at head height.
  m.quad([-1.88,1.05,-.1],[-1.88,.78,3.93],[2.21,.78,3.93],[2.21,1.05,-.1],flags)
  wall(m,-3.67,2.23,3.89,8.07,.78,flags,-.19)
  wall(m,-1.82,2.98,8.04,9.57,.74,honey,-.22)
  m.quad([2.21,.79,3.9],[2.21,.79,8.06],[7.04,.05,8.06],[7.04,.05,3.9],light)
  wall(m,7.01,10.14,3.9,8.7,.06,flags,-.94)
  for(let j=0;j<15;j++){
    const low=8.7+j*.56
    wall(m,7,10.12,low,low+.56,.045-.169*j,j%5===0?light:flags,-3.21)
  }
}

// The width and position of the public passage are estimates. Lower
// remains lie to its east, about four metres below the Ottoman opening.
function bridge(m:Mesh){
  wall(m,-4.41,4.41,-21.12,0,1.04,flags,.26)
  wall(m,-8.96,-4.41,-6.07,.02,1.01,stone,-.82)
  wall(m,4.02,4.41,-21.1,.03,.38,honey,base)
  for(const side of [-1,1]){
    block(m,4.26*side,.98,-12.92,.34,.29,16.34,honey)
    block(m,4.26*side,1.98,-12.92,.084,.102,16.34,iron)
    for(let j=0;j<9;j++)block(m,4.26*side,1.2,-4.9-2*j,.097,.84,.09,iron)
  }
  // One side of the pedestrian bridge crosses the older masonry.
  for(const x of [-2.65,2.65])block(m,x,1.038,-10.54,.22,.019,20.88,light)
  wall(m,-5.9,5.9,-24.54,-21.09,1.04,flags,.44)
  wall(m,3.98,5.69,-21.09,-18.93,1.04,honey,base)
  wall(m,-4.8,-3.98,-20.41,-5.96,1.07,honey,-.35)
}

const edge=(i:number,r:number,y:number):V3=>{
  const a=i*pi/24
  return [r*Math.sin(a),y,-24.5-r*Math.cos(a)]
}
function tread(m:Mesh,i:number,start:number,end:number,low:number,height:number,tint:number){
  const a=edge(i,start,height),b=edge(i+1,start,height)
  const d=edge(i,end,height),e=edge(i+1,end,height)
  m.quad(a,b,e,d,tint)
  m.quad(edge(i,start,low),edge(i+1,start,low),b,a,honey)
  if(i===-12)m.quad(edge(i,end,.32),edge(i,start,.32),a,d,stone)
  if(i===11)m.quad(edge(i+1,start,.32),edge(i+1,end,.32),e,b,stone)
}

function steps(m:Mesh){
  // Three bands of broad limestone seats, split by narrower flights.
  for(let i=-12;i<12;i++){
    m.tri([0,1.04,-24.5],edge(i+1,4.1,1.04),edge(i,4.1,1.04),flags)
    const flight=i===-8||i===-7||i===-1||i===0||i===6||i===7
    let y=1.04,r=4.1
    for(let j=0;j<9;j++){
      const span=j%3===2?2.32:1.33
      if(flight){
        tread(m,i,r,r+span/2,y,y+.13,shell)
        tread(m,i,r+span/2,r+span,y+.13,y+.26,light)
      }else tread(m,i,r,r+span,y,y+.26,j%3===2?light:flags)
      y+=.26
      r+=span
    }
    m.quad(edge(i,r,y),edge(i+1,r,y),edge(i+1,21.31,3.46),edge(i,21.31,3.46),light)
    m.quad(edge(i,21.31,3.46),edge(i+1,21.31,3.46),edge(i+1,21.31,.32),edge(i,21.31,.32),honey)
  }
  // Walks down either side of the seating join the bridge landing.
  for(const side of [-1,1]){
    m.push(0,0,-24.5,side<0?pi:0)
    const z=side*4.06
    const left:V3=[4,1.07,0],right:V3=[21.31,3.46,0]
    const a:V3=[4,1.07,z],b:V3=[21.31,3.46,z]
    if(side>0)m.quad(left,a,b,right,flags)
    else m.quad(a,left,right,b,flags)
    if(side>0)m.quad([4,-.7,z],[21.31,-.7,z],b,a,honey)
    else m.quad([21.31,-.7,z],[4,-.7,z],a,b,honey)
    m.pop()
  }
  // The sabil's shape and the spacing of the excavated stones are schematic.
  round(m,0,1.04,-24.5,1.21,.21,stone,8)
  round(m,0,1.25,-24.5,.59,.44,honey,8)
  round(m,0,1.69,-24.5,.83,.24,light,8)
  round(m,0,1.93,-24.5,.54,.016,shade,8)
}

function remains(m:Mesh){
  // The eastern Roman opening has a round head, in contrast to the
  // pointed frame above the Ottoman lintel. Its tunnel is not modelled.
  m.push(8.88,0,-2.52,pi)
  wall(m,-2.19,2.21,-2.62,-.27,.92,honey)
  lightwell(m,0,-3.28,-.245,2.71,3.48,shadow,.5)
  arch(m,0,-1.22,0,1.34,1.34,.43,.51,stone,12)
  for(const x of [-1.55,1.55])block(m,x,-3.38,0,.44,2.16,.53,honey)
  block(m,0,.55,-.08,3.5,.21,.67,light)
  m.pop()
  wall(m,7.39,11.22,-12.19,-2.72,-2.53,flags)
  for(let i=0;i<6;i++)block(m,12.82+i%2*.57,-3.1,-5.7-i*1.39,1.84,1.54+i%3*.28,1.37,honey)
  for(let j=0;j<5;j++)block(m,5.6+j*.079,-2.8,-7.32-j*1.22,.94,1.29+.17*(j%2),1.16,stone)
  // The photograph on p. 18 of the JMCC volume shows an exterior
  // stair below the bridge. Its run and exact riser count are estimates.
  wall(m,5.12,7.49,-19.41,-18.95,1.04,honey)
  wall(m,10.27,15.45,-19.41,-18.95,1.04,honey)
  for(let j=0;j<24;j++){
    const v=-20.45+j*.35,y=1.54-.172*j
    wall(m,7.49,10.27,v,v+.35,y,j%6===0?light:flags)
    if(j%3===0)for(const x of [7.55,10.21])block(m,x,y-.14,v+.17,.065,1.01,.083,iron)
  }
  for(const x of [7.55,10.21]){
    const a:V3=[x,2.51,-20.45],b:V3=[x,-1.62,-12.05]
    const u:V3=[x,2.41,-20.45],v:V3=[x,-1.72,-12.05]
    m.quad(a,u,v,b,iron)
    m.quad(b,v,u,a,iron)
  }
}

// The stair opens into a short paved court. The bordering roofs are
// illustrative so that the closely built inner face remains legible.
function innerCourt(m:Mesh){
  const seams=[[17.11,-2.34],[19.5,-2.48],[23.7,-2.63],[27.7,-2.88],[31.2,-3.13]]
  for(let i=1;i<seams.length;i++){
    const [z,y]=seams[i-1],[v,h]=seams[i]
    m.quad([1.39,y,z],[1.39,h,v],[11.41,h,v],[11.41,y,z],i%2?flags:light)
  }
  m.push(1.44,0,21.48,pi/2)
  for(let j=0;j<4;j++){
    const x=(j-1.5)*3.42
    const top=1.96
    wall(m,x-1.71,x+1.71,-3.98,0,top,honey)
    block(m,x,top,-1.86,3.43,.24,4.39,light)
    lightwell(m,x,-2.31,.025,2.46,3.16,shadow)
    panel(m,x,-2.25,.046,2.13,2.32,shade)
    for(let k=-2;k<=2;k++)panel(m,x+.4*k,-2.24,.055,.061,2.31,shadow)
  }
  m.pop()
  m.push(11.53,0,20.31,-pi/2)
  wall(m,-3.19,3.19,-4.1,0,1.58,honey)
  block(m,0,1.58,-1.87,6.61,.27,4.73,light)
  for(const x of [-1.61,1.61]){
    lightwell(m,x,-2.44,.024,2.17,3.16,shadow)
    panel(m,x,-2.36,.043,1.92,2.14,shade)
  }
  m.pop()
}

export const damascus=masonry(m=>{
  const [x,z]=gate(0,0)
  m.push(x-approach[0],0,z-approach[1],angle)
  towers(m)
  front(m)
  passage(m)
  innerCourt(m)
  bridge(m)
  steps(m)
  remains(m)
  m.pop()
})
