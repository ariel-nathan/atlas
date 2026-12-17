import {MeshBuilder,type V3} from '../mesh.ts'
import {clamp,mix,smooth} from '../math.ts'

/** +u is east along the public passage, +v is across it towards the north.
 * The measured gate turns another 4.5° and continues through the retaining
 * wall. The mapped street stops at the BACK of the gate.
 *
 * The total rise is an estimate from the later Wilson observations.
 * Twenty risers at the court end, four on the al-Wad side. See the
 * integration brief for the separate evidence and the metre conversion. */
export const cotton={
  yaw:Math.PI/2+.100585,
  gateYaw:Math.PI/2+Math.atan2(1.35,7.46),
  mouth:46.83,length:Math.hypot(1.35,7.46),half:47.25,
  // Levels relative to the standard 739 m lower court, working from
  // the 2420.4, 2406.9, 2406.2/3 and 2399.4 ft marks on Wilson I.
  centre:-11-14.15*.3048-.042,
  court:-11,sill:-11-6.75*.3048,low:-11-13.5*.3048,
  lane:-11-21*.3048,rise:13.5*.3048/20
}
const {yaw,gateYaw,mouth,half,length,centre,low,sill,lane,court,rise}=cotton
const sin=Math.sin(yaw),cos=Math.cos(yaw),sg=Math.sin(gateYaw),cg=Math.cos(gateYaw)
const gx=mouth*sin,gz=mouth*cos
const start=mouth-7.2,insideTread=.496,westTread=.36
const landing=length+1.21,wing=3.85,run=.438,sideRun=.383
const outer=landing+run*9,outerHalf=wing+sideRun*9
const westSlope=(centre+.042-(lane+.72))/half,eastSlope=(low-centre-.042)/start
const shade=0xbeaf96,ash=0xc9b99e,face=0xd7c9ac,lime=0xe1d7be,dark=0x857a69
export const streetLevel=(u:number)=>centre+u*(u<0?westSlope:eastSlope)
export function passageFrame(dx:number,dz:number){
  return {u:dx*sin+dz*cos,v:dx*cos-dz*sin,d:(dx-gx)*sg+(dz-gz)*cg,w:(dx-gx)*cg-(dz-gz)*sg}
}

/** Sample the terrain *below* the paving. A tread can be much narrower
 * than the 2.5 m terrain triangles. The apron bridges a recessed bed with
 * space for their full diagonal, including where the gate turns. */
export function passageSupport(dx:number,dz:number,base:number){
  const {u,v,d,w}=passageFrame(dx,dz)
  if(u< -122||u>78||Math.abs(v)>78)return base
  const along=streetLevel(u)
  if(d> -9&&Math.abs(w)<17){
    // Close against the court grade at the outer edge of the paving.
    const outerDistance=Math.max(d-landing,Math.abs(w)-wing)
    const upper=mix(sill-.24,court,smooth(3.9,6.8,outerDistance))
    const bed=mix(Math.min(along,low-.046),upper,smooth(-5.5,.5,d))
    const shoulder=1-smooth(10.7,15.9,Math.abs(w))
    const southern=mix(base,court,smooth(-5,3,d))
    return mix(southern,bed,Math.max(shoulder,smooth(1,6,d)))
  }
  // Allow the low damped valley to continue along al-Wad rather than
  // raising a sharp wall where the last shops meet the lane.
  const street=mix(lane-.023,along,smooth(-half+1.5,-half+6.8,u))
  const core=1-smooth(10.7,35,Math.abs(v))
  const west=1-smooth(7,51,Math.abs(u+half))
  const apron=1-smooth(6,62,-half-u)
  const depth=Math.max(core,west*(1-smooth(14,75,Math.abs(v))))*apron
  return mix(base,street,depth*(1-smooth(mouth-8,mouth+2,u)))
}

/** The camera follows the finished surfaces rather than the recessed bed.
 * Return the step top at the eye and at the focus of the lens. */
export function passageWalk(dx:number,dz:number,base:number){
  if(dx< -52||dx>74||dz< -140||dz>29)return base
  const {u,v,d,w}=passageFrame(dx,dz)
  // The vaulted western portico is above the same recessed stair bed.
  if(d>=length-7.49&&d<length&&((w>=7.86&&w<125.35)||(w<=-7.86&&w> -21.64)))return court+.045
  if(Math.abs(dz)>22)return base
  if(d>=length&&d<outer+6.8&&Math.abs(w)<outerHalf+6.56){
    const progress=Math.max((d-landing)/run,(Math.abs(w)-wing)/sideRun)
    return progress>9?court+.021:sill+rise*clamp(Math.ceil(progress),0,9)
  }
  if(d>=-.001&&d<length&&Math.abs(w)<3.4)return sill
  if(u>=start&&u<=half&&Math.abs(v)<2.7)return low+rise*clamp(Math.ceil((u-start)/insideTread),0,10)
  if(u>=-half&&u<=half&&Math.abs(v)<7.06)return streetLevel(u)+.042
  if(u< -half&&u>=-half-4*westTread&&Math.abs(v)<2.25)return lane+.18*clamp(Math.ceil((u+half)/westTread)+4,0,4)
  return base
}

function slab(m:MeshBuilder,x:number,width:number,z0:number,z1:number,bottom:number,top:number,color:number){
  m.box(x,(top+bottom)*.5,(z0+z1)*.5,width,top-bottom,z1-z0,color)
}
function flight(m:MeshBuilder,count:number,z0:number,w:number,bottom:number,height:number,tread:number){
  for(let k=0;k<count;k++){
    const z=z0+tread*k
    slab(m,0,w,z,z+tread,bottom-.36,bottom+height*(k+1),k%3===1?ash:face)
  }
}

/** Stepped U-shaped court entrance. Return treads meet the forward
 * flight in the same plane. No overlapping horizontal faces. */
function returnStair(m:MeshBuilder){
  const floor=sill-centre
  slab(m,0,wing*2,length,landing,floor-1.19,floor,shade)
  for(let i=1;i<=9;i++){
    const z=landing+(i-1)*run, width=wing+sideRun*i, y=floor+i*rise
    slab(m,0,width*2,z,z+run,floor-1.2,y,i%3===2?ash:face)
    for(const side of [-1,1])slab(m,side*(width-sideRun*.5),sideRun,length,z,floor-1.22,y,i%3===1?ash:face)
  }
  const apron=court-centre+.021
  m.material=7
  // Dimensional field paving, including the bridge over the low terrain.
  slab(m,0,2*outerHalf,outer,outer+6.8,floor-1.19,apron,0xcdbda5)
  for(const side of [-1,1])slab(m,side*(outerHalf+3.28),6.56,length,outer+6.8,floor-1.18,apron,0xcdbda5)
  m.material=14
}

/** There is a small change of gradient halfway through the arcade.
 * Split the long faces of the paving and the barrel at that hinge. The
 * reveals, interlocking stones and thirty skylights retain their dimensions. */
export function inclineHall(m:MeshBuilder){
  const {vertices:v,indices}=m.build()
  const extra:number[]=[],out:number[]=[]
  const intersections=new Map<number,number>()
  const cut=(a:number,b:number)=>{
    if(a>b){const old=a;a=b;b=old}
    const key=a*v.length+b,previous=intersections.get(key)
    if(previous!==undefined)return previous
    const i=10*a,j=10*b
    const t=v[i+2]/(v[i+2]-v[j+2])
    const index=(v.length+extra.length)/10
    for(let k=0;k<10;k++)extra.push(k===2?0:mix(v[i+k],v[j+k],t))
    intersections.set(key,index)
    return index
  }
  function clip(a:number,b:number,c:number){
    const first=cut(a,b),last=cut(c,a)
    out.push(a,first,last,first,b,c,first,c,last)
  }
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2]
    const u=v[a*10+2],w=v[b*10+2],z=v[c*10+2]
    if(Math.min(u,w,z)>=0||Math.max(u,w,z)<=0){out.push(a,b,c);continue}
    if(u===0||w===0||z===0){
      if(u===0){const e=cut(b,c);out.push(a,b,e,a,e,c)}
      else if(w===0){const e=cut(c,a);out.push(b,c,e,b,e,a)}
      else {const e=cut(a,b);out.push(c,a,e,c,e,b)}
    }else if((u<0)===(w<0))clip(c,a,b)
    else if((w<0)===(z<0))clip(a,b,c)
    else clip(b,c,a)
  }
  const vertices=new Float32Array(v.length+extra.length)
  vertices.set(v);vertices.set(extra,v.length)
  for(let i=0;i<vertices.length;i+=10){
    const s=vertices[i+2]<0?westSlope:eastSlope
    vertices[i+1]+=s*vertices[i+2]
    const a=vertices[i+3],b=vertices[i+4],c=vertices[i+5]-s*b
    const f=1/(Math.sqrt(a*a+b*b+c*c)||1)
    vertices[i+3]=a*f;vertices[i+4]=b*f;vertices[i+5]=c*f
  }
  return {vertices,indices:new Uint32Array(out)}
}

function portalShutters(m:MeshBuilder){
  for(const side of [-1,1]){
    // Paired shutters are swung back into the vestibule.
    m.push(side*1.431,0,2.089,side*.035)
    m.box(0,1.994,0,.117,3.958,1.25,0x2f6451)
    for(let i=0;i<=6;i++)m.box(-side*.068,1.99,-.552+i*.184,.02,3.9,.033,0x28503f)
    for(const y of [.36,1.74,3.39]){
      m.box(-side*.086,y,0,.039,.132,1.24,0x213d35)
      for(const z of [-.528,-.282,.046,.31,.528])
        m.box(-side*.111,y,z,.037,.046,.046,0xb09252)
    }
    m.pop()
  }
}

function barrel(m:MeshBuilder){
  const arch=(k:number,d:number):V3=>{
    const phi=Math.PI*k/16
    return [2.54*Math.cos(phi),4.31+2.21*Math.sin(phi),d]
  }
  for(let i=0;i<16;i++){
    const a=arch(i,-.8),b=arch(i+1,-.8),c=arch(i+1,2.9),d=arch(i,2.9)
    m.quad(a,d,c,b,i%4===0?shade:ash)
    m.quad(b,a,[a[0],6.74,a[2]],[b[0],6.74,b[2]],ash)
  }
}

/** Build on the measured market axis, then turn with way 723954927 to
 * reach the outer edge of the distinct gate footprint (way 291836677). */
export function cottonEntrance(m:MeshBuilder,canopy:(mesh:MeshBuilder)=>void){
  const before=m.material
  m.material=14
  m.push(0,0,0,yaw)
  const pavement=lane-centre
  flight(m,4,-half-4*westTread,4.48,pavement,.18,westTread)
  // Skirt off the lower road. Leave the seven-piece lintel above it.
  slab(m,0,14.09,-half+.015,-half+6.4,pavement-1,pavement+.55,ash)
  for(const s of [-1,1])slab(m,s*4.65,4.82,-half-.27,-half+.2,pavement-.7,pavement+.727,face)
  flight(m,10,start,5.26,low-centre,rise,insideTread)
  // Mitre the landing to the turned threshold. An axis-aligned joint
  // would leave a sliver of daylight at one jamb and coplanar faces at the other.
  const y=sill-centre,end=start+10*insideTread
  const c=Math.cos(gateYaw-yaw),s=Math.sin(gateYaw-yaw)
  const jamb=(x:number):V3=>[x*c+.22*s,y,mouth+.22*c-x*s]
  const a:V3=[-2.63,y,end],b=jamb(-2.63),e=jamb(2.63),f:V3=[2.63,y,end]
  m.quad(a,b,e,f,face)
  const below=(p:V3):V3=>[p[0],low-centre-.14,p[2]]
  m.quad(b,a,below(a),below(b),face)
  m.quad(f,e,below(e),below(f),face)
  m.pop()

  m.push(gx,sill-centre,gz,gateYaw)
  // A short corridor pierced through the wall ends in the deep recess.
  slab(m,0,6.91,.22,length,-2.17,0,shade)
  barrel(m)
  for(const side of [-1,1]){
    slab(m,side*5.21,5.34,-.58,2.91,-2.31,8.5,ash)
    slab(m,side*5.73,4.3,2.9,length,-2.43,10.36,ash)
    slab(m,side*5.73,4.3,2.9,length+.13,10.36,10.63,lime)
    // Broad piers flanking the door and a bench on each return.
    slab(m,side*2.415,2.33,2.56,3.35,-.04,4.02,face)
    slab(m,side*3.09,.86,3.28,length-.24,0,.386,shade)
    slab(m,side*3.05,.99,3.28,length-.2,.386,.478,lime)
    slab(m,side*5.86,4.54,length-.19,length+.11,3.86,4.04,lime)
    slab(m,side*5.86,4.54,length-.19,length+.12,9.78,10.03,lime)
  }
  slab(m,0,5.08,-.8,3.48,6.74,8.5,shade)
  slab(m,0,4.6,2.46,3.46,4,6.76,ash)
  slab(m,0,2.86,3.22,3.58,4,4.19,dark)
  m.material=0
  portalShutters(m)
  m.material=14
  m.push(0,0,length)
  canopy(m)
  m.box(0,11.76,-2.29,7.8,.395,4.82,face)
   .box(0,12.02,-2.29,8.02,.156,4.98,lime)
  m.pop()
  // Continued vault over the opening. The return walls support the
  // shallow half dome, without masonry across the line of sight.
  for(const side of [-1,1]){
    slab(m,side*3.405,.355,3.35,length-1.037,-.06,7.356,ash)
    slab(m,side*3.57,.71,2.8,length-.82,7.23,11.64,face)
  }
  slab(m,0,6.55,2.74,length-4.1,7.28,11.582,ash)
  m.pop()
  m.push(gx,0,gz,gateYaw)
  returnStair(m)
  m.pop()
  m.material=before
}
