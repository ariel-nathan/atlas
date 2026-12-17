import type {MeshBuilder, V3} from '../../mesh.ts'
import type {District} from '../types.ts'

// Exterior controls follow way 20216954, © OpenStreetMap contributors (ODbL 1.0).
// See docs/research/jerusalem-cross.md for phases, scale and inferred details.
type M=MeshBuilder
const {PI,sin,cos}=Math, tau=PI*2
const limestone=0xc6ac8c, ochre=0xbba082, honey=0xd2b795, ash=0xb7a38b, pale=0xddc7a7
const chalk=0xe8d7bd, worn=0x99836a, shadow=0x74604e, trim=0xcbb79d
const ink=0x302f2c, pane=0x455253, iron=0x3b403f, bronze=0x8f7048, brass=0xb79054
const wood=0x734c34, cedar=0x925f40, slate=0x656e71, zinc=0x9da29b
const ashlar=14

// Wall drawings face +z. Distances are in metres from the area centroid.
function panel(m:M,x:number,y:number,z:number,w:number,h:number,c:number) {
  const a=x-w/2,b=x+w/2
  m.quad([a,y,z],[b,y,z],[b,y+h,z],[a,y+h,z],c)
}

function line(m:M,x:number,y:number,a:number,b:number,w:number,z:number,c:number) {
  const f=w/(2*Math.hypot(a-x,b-y)),dx=(b-y)*f,dy=(x-a)*f
  m.quad([x+dx,y+dy,z],[a+dx,b+dy,z],[a-dx,b-dy,z],[x-dx,y-dy,z],c)
}

// A range can taper independently on its west and east sides.
function range(m:M,l:number,r:number,n:number,s:number,y:number,c:number,
               start=-1.29,west=l,east=r) {
  const old=m.material
  m.material=ashlar
  m.quad([l,start,n],[west,start,s],[west,y,s],[l,y,n],c)
  m.quad([west,start,s],[east,start,s],[east,y,s],[west,y,s],c)
  m.quad([east,start,s],[r,start,n],[r,y,n],[east,y,s],c)
  m.quad([r,start,n],[l,start,n],[l,y,n],[r,y,n],c)
  m.quad([west,y,s],[east,y,s],[r,y,n],[l,y,n],0xbfae97)
  m.material=0
  if (start>0) m.quad([l,start,n],[r,start,n],[east,start,s],[west,start,s],shadow)
  m.material=old
}

function ledge(m:M,x:number,y:number,w:number,c:number,h=.16,d=.22) {
  m.box(x,y,0,w,h,d*2,c)
}

function coping(m:M,w:number,y:number,c=trim) {
  ledge(m,0,y-.26,w+.06,worn,.126,.098)
  ledge(m,0,y-.091,w+.14,c,.217,.184)
}

function buttress(m:M,x:number,h:number,w:number,d:number) {
  const l=x-w/2,r=x+w/2,k=d*.41
  const old=m.material
  m.material=ashlar
  m.quad([l,-.65,d],[r,-.65,d],[r,h,k],[l,h,k],ochre)
  m.quad([l,-.65,-.09],[l,-.65,d],[l,h,k],[l,h,-.09],ash)
  m.quad([r,-.65,d],[r,-.65,-.09],[r,h,-.09],[r,h,k],limestone)
  m.material=old
  m.quad([l,h,k],[r,h,k],[r,h+.37,-.09],[l,h+.37,-.09],pale)
  m.tri([l,h,-.09],[l,h,k],[l,h+.37,-.09],ash)
  m.tri([r,h,k],[r,h,-.09],[r,h+.37,-.09],limestone)
}

// An open soffit or a filled fanlight for windows.
function arc(m:M,x:number,y:number,r:number,rise:number,band:number,
             back:number,front:number,fill:number,steps=8) {
  const p=(j:number,t:number,z:number):V3=>{
    const a=PI*j/steps
    return [x+(r+t)*cos(a),y+(rise+t)*sin(a),z]
  }
  for (let j=0;j<steps;j++) {
    const a=p(j,0,front),b=p(j+1,0,front),u=p(j,0,back),v=p(j+1,0,back)
    if (fill) m.tri([x,y,back],u,v,fill)
    m.quad(u,a,b,v,worn)
    m.quad(a,p(j,band,front),p(j+1,band,front),b,j%2?pale:honey)
  }
}

function windowLight(m:M,x:number,y:number,w:number,h:number,arched=false) {
  const r=w/2,spring=y+h
  panel(m,x,y,.016,w,h,ink)
  panel(m,x,y+.069,.029,w-.117,h-.107,pane)
  for (const s of [-1,1]) {
    const u=x+s*r,a=s>0?.016:.122,b=s>0?.122:.016
    panel(m,u+s*.071,y,.122,.142,h,s>0?trim:pale)
    m.quad([u,y,a],[u,y,b],[u,spring,b],[u,spring,a],worn)
  }
  if (arched) arc(m,x,spring,r,r,.141,.016,.122,pane,6)
  else panel(m,x,spring,.121,w+.316,.185,pale)
  panel(m,x,y-.13,.211,w+.393,.13,trim)
  m.quad([x-r-.196,y,.211],[x+r+.196,y,.211],[x+r+.196,y,0],[x-r-.196,y,0],pale)
  for (let j=-1;j<=1;j++)
    panel(m,x+j*r*.502,y,.074,.039,h+(arched?r*(j?.85:1):0),iron)
  panel(m,x,y+.51*h,.078,w,.038,iron)
  if (arched) panel(m,x,spring-.025,.089,w,.052,iron)
}

function slot(m:M,x:number,y:number,w=.38,h=.86) {
  panel(m,x,y,.022,w,h,shadow)
  panel(m,x,y+.025,.034,w-.063,h-.091,ink)
  panel(m,x,y-.098,.045,w+.18,.099,pale)
  panel(m,x,y+h,.045,w+.159,.16,trim)
}

function timberDoor(m:M,x:number,y:number,w:number,h:number) {
  panel(m,x,y,.027,w,h,ink)
  const p=(w-.067)/8
  for (let j=0;j<8;j++) {
    const u=x+(j-3.5)*p
    panel(m,u,y+.032,.048,p-.009,h-.058,j%3?wood:0x81553d)
  }
  for (const s of [-1,1]) {
    m.box(x+s*(w/2+.106),y+h/2,.039,.215,h,.249,pale)
    for (const t of [.17,.8]) {
      panel(m,x+s*w*.324,y+t*h,.063,w*.344,.061,iron)
      panel(m,x+s*w*.186,y+t*h-.023,.068,.043,.107,iron)
    }
  }
  m.box(x,y+h+.148,.035,w+.57,.303,.258,honey)
  m.box(x,y-.064,.062,w+.6,.128,.412,trim)
  m.box(x+w*.124,y+h*.469,.075,.086,.21,.082,bronze)
}

function bay(m:M,x:number,r:number,spring:number,rise:number,h:number,d:number,
             band=.208,front=.027) {
  arc(m,x,spring,r,rise,band,-d,front,0)
  const p=(i:number,z:number):V3=>[x+r*cos(PI*i/8),spring+rise*sin(PI*i/8),z]
  for (let k=0;k<8;k++) {
    const a=p(k,0),b=p(k+1,0)
    m.quad(b,a,[a[0],h,0],[b[0],h,0],limestone)
    m.quad(p(k,-d),p(k+1,-d),[b[0],h,-d],[a[0],h,-d],ash)
  }
}

function arcade(m:M,w:number,n:number,spring:number,rise:number,h:number,d:number) {
  const span=w/n,r=(span-.56)*.5
  for (let j=0;j<=n;j++) {
    const x=j*span-w/2
    m.box(x,h*.5,-d*.5,.56,h,d,limestone)
    m.box(x,.342,-d*.5,.732,.483,d+.17,ochre)
    m.box(x,spring-.113,-d*.5,.713,.226,d+.155,pale)
    if (j<n) bay(m,x+span*.5,r,spring,rise,h,d)
  }
  m.box(0,h,-d*.5,w+.636,.187,d+.256,pale)
}

type Ring=[y:number,radius:number,c:number]
function round(a:number,r:number,y:number):V3 {
  return [sin(a)*r,y,cos(a)*r]
}

function profile(m:M,n:number,y:number,r:number,steps:Ring[]) {
  for (const [h,t,c] of steps) {
    for (let i=0;i<n;i++) {
      const a=i*tau/n,b=(i+1)*tau/n
      if (h>=y) m.quad(round(a,r,y),round(b,r,y),round(b,t,h),round(a,t,h),c)
      else m.quad(round(a,t,h),round(b,t,h),round(b,r,y),round(a,r,y),c)
    }
    y=h
    r=t
  }
}

function finial(m:M,y:number,s:number) {
  m.push(0,y,0,PI/2)
  m.cylinder(0,.116*s,0,.164*s,.204*s,.232*s,10,bronze)
  m.sphere(0,.287*s,0,.127*s,.127*s,.127*s,brass,6)
  m.box(0,s,0,.066*s,1.43*s,.068*s,iron)
  m.box(0,1.231*s,0,.955*s,.075*s,.076*s,iron)
  for (const t of [-1,1]) m.sphere(.481*s*t,1.231*s,0,.063*s,.063*s,.063*s,bronze,5)
  m.sphere(0,1.703*s,0,.07*s,.07*s,.07*s,bronze,5)
  m.pop()
}

// Tile the dome in narrow gores and pick out their raised seams.
function dome(m:M,n:number,y:number,r:number,h:number,tones:number[],seams:boolean) {
  const steps=seams?6:4
  const pt=(a:number,j:number,gap=0):V3=>{
    const t=j*PI/(steps*2)
    return round(a,r*Math.max(0,cos(t))+gap,y+h*sin(t)+gap)
  }
  for (let i=0;i<n;i++) {
    const a=i*tau/n,b=(i+1)*tau/n
    for (let j=0;j<steps;j++) {
      const c=tones[(i*7+Math.floor(j/2))%tones.length]
      if (j===steps-1) m.tri(pt(a,j),pt(b,j),[0,y+h,0],c)
      else m.quad(pt(a,j),pt(b,j),pt(b,j+1),pt(a,j+1),c)
      if (seams) {
        // A constant transverse width keeps both flanks planar at each joint.
        const edge=(j:number,s:number):V3=>{
          const [x,y,z]=pt(a,j)
          return [x+s*.044*cos(a),y,z-s*.044*sin(a)]
        }
        const p=pt(a,j,.034)
        if (j===steps-1) {
          m.tri(edge(j,-1),p,[0,y+h+.031,0],zinc)
          m.tri(p,edge(j,1),[0,y+h+.031,0],slate)
        } else {
          const q=pt(a,j+1,.034)
          m.quad(edge(j,-1),p,q,edge(j+1,-1),zinc)
          m.quad(p,edge(j,1),edge(j+1,1),q,slate)
        }
      }
    }
  }
}

function churchDome(m:M) {
  m.push(2.63,0,-4.84)
  m.material=ashlar
  profile(m,12,10.212,5.164,[
    [10.93,5.164,ash],[11.228,4.886,pale],[15.46,4.886,limestone]
  ])
  m.material=0
  for (let i=0;i<12;i++) {
    const a=(i+.5)*tau/12
    m.push(...round(a,4.886*cos(PI/12),0),a)
    windowLight(m,0,11.841,.867,2.006,true)
    arc(m,0,13.846,.772,.768,.127,0,.14,0)
    m.box(-1.082,13.315,.069,.277,4.207,.197,trim)
    m.box(-1.082,14.978,.085,.382,.193,.259,pale)
    m.pop()
  }
  profile(m,24,15.304,4.913,[
    [15.435,4.99,worn],[15.607,5.063,pale],[15.734,5.092,slate],
    [15.974,5.018,0x81746b]
  ])
  dome(m,32,15.974,5.018,4.144,[0x8b7c70,0x8d7d72,0x948579,0x86786d,0x908279],true)
  finial(m,20.049,1.14)
  m.pop()
}

function church(m:M) {
  // Three apses close the east end. The west door opens onto the paved court.
  range(m,-10.91,12.55,-13.64,3.95,10.375,honey)
  for (const j of [-1,0,1]) {
    const r=j?2.348:3.241,h=j?8.265:9.654
    m.push(12.41,0,j*5.736-4.84)
    m.material=ashlar
    profile(m,16,-1.18,r,[[h,r,limestone]])
    m.material=0
    m.cylinder(0,h+.062,0,r+.106,r+.076,.225,16,pale)
    dome(m,16,h+.157,r,.343*r,[trim,ash,0xb29b7e],false)
    m.push(0,0,0,PI/2)
    m.push(0,0,r)
    windowLight(m,0,4.7,.649,1.535,true)
    m.pop().pop().pop()
  }
  for (const s of [-1,1]) {
    m.push(.82,0,s===1?3.95:-13.64,s===1?0:PI)
    coping(m,23.46,10.481)
    for (let j=-2;j<=2;j++) {
      const x=j*4.363
      windowLight(m,x,6.13,1.131,1.788,true)
      if (j%2===0) buttress(m,x+1.684,4.95,1.014,.636)
      slot(m,x,3.125,.44,1.112)
    }
    m.pop()
  }
  m.push(-10.91,0,-4.84,-PI/2)
  coping(m,17.59,10.46)
  timberDoor(m,0,.573,2.016,2.559)
  arc(m,0,3.45,1.286,1.228,.288,.018,.275,0x7b5b46,12)
  arc(m,0,3.45,1.582,1.516,.135,.018,.174,0,12)
  // Small tree motif recalled above the church threshold.
  m.box(0,3.921,.103,.079,.869,.086,bronze)
  for (const s of [-1,1]) {
    line(m,0,3.78,s*.551,4.064,.073,.11,bronze)
    m.sphere(s*.519,4.132,.112,.227,.257,.043,0x707552,6)
    m.box(s*1.433,1.95,.119,.297,2.982,.31,honey)
    m.box(s*1.433,3.339,.125,.457,.216,.406,pale)
    m.box(s*2.021,3.196,.071,.818,.463,.197,chalk)
    windowLight(m,s*5.396,3.791,.934,1.884,true)
    windowLight(m,s*5.396,7.187,.956,1.513,true)
  }
  m.sphere(0,4.351,.113,.277,.302,.048,0x788356,6)
  for (let i=0;i<3;i++) m.box(0,.172+i*.135,.84-.32*i,4.085-.3*i,.135,.424,pale)
  m.pop()
  for (const [x,z,r] of [[-5.516,-10.451,2.168],[-5.53,.694,2.153],[9.524,-10.397,2.248]]) {
    m.push(x,0,z)
    m.cylinder(0,10.631,0,r,r,.557,12,honey)
    dome(m,12,10.907,r,1.513,[0xbda890,0xc3ae95,0xc9b69c],false)
    m.pop()
  }
  churchDome(m)
}

function dial(m:M,x:number) {
  m.push(x,14.757,0)
  const p=(a:number,r:number,z=.218):V3=>[r*cos(a),r*sin(a),z]
  for (let j=0;j<16;j++) {
    const a=j*tau/16,b=(j+1)*tau/16
    m.tri([0,0,.218],p(a,.465),p(b,.465),0xe3d6bf)
    m.quad(p(a,.465),p(a,.535),p(b,.535),p(b,.465),iron)
    m.quad(p(a,.535),p(a,.63,0),p(b,.63,0),p(b,.535),pale)
  }
  for (let j=0;j<12;j++) {
    const a=j*tau/12
    line(m,.358*cos(a),.358*sin(a),.437*cos(a),.437*sin(a),.029,.227,ink)
  }
  line(m,0,0,.302,.203,.038,.234,ink)
  line(m,0,0,-.218,.164,.046,.238,ink)
  m.pop()
}

function towerFace(m:M) {
  for (const s of [-1,1]) {
    dial(m,s*.762)
    // Pilasters, capitals and a stepped sill on each side of the clock stage.
    for (const y of [11.025,16.223]) {
      const dx=y<16?2.09:1.948
      m.box(s*dx,y+1.947,.038,.575,3.894,.355,trim)
      m.box(s*dx,y+1.966,.256,.353,3.397,.129,chalk)
      m.box(s*dx,y+.295,.219,.655,.291,.326,pale)
      m.box(s*dx,y+3.623,.221,.539,.127,.309,limestone)
      m.box(s*dx,y+3.793,.189,.743,.213,.44,chalk)
    }
    windowLight(m,s*.686,11.682,.647,1.226,true)
  }
  ledge(m,0,13.735,5.546,pale,.148,.285)
  // The chamber is truly open. A bronze bell hangs inside the stone arch.
  bay(m,0,1.238,19.267,1.473,21.366,.587)
  arc(m,0,19.267,1.523,1.733,.117,-.031,.158,0,12)
  for (const s of [-1,1]) {
    m.box(s*1.409,17.719,.091,.324,3.094,.279,pale)
    m.box(s*1.418,19.253,.175,.476,.175,.384,chalk)
    m.box(s*1.433,16.521,.127,.569,.352,.354,ash)
  }
  panel(m,0,16.931,-.21,2.511,.056,iron)
  panel(m,0,16.363,-.21,2.511,.043,iron)
  for (let i=-4;i<=4;i++) panel(m,i*.259,16.204,-.235,.036,.77,iron)
  m.box(0,20.86,.121,.288,.531,.186,chalk)
  arc(m,0,21.791,1.632,.653,.173,.022,.263,honey,12)
  panel(m,0,21.686,.033,3.277,.115,honey)
  m.box(0,22.069,.152,.111,.487,.106,chalk)
  m.box(0,22.112,.155,.416,.101,.1,chalk)
}

function belfry(m:M) {
  m.push(-8.056,0,-4.84)
  range(m,-2.593,2.593,-2.593,2.593,15.341,limestone,10.347)
  m.box(0,10.771,0,5.676,.542,5.676,ash)
  m.box(0,11.057,0,5.883,.176,5.883,pale)
  for (const [y,w,h,c] of [
    [15.377,5.428,.226,trim],[15.569,5.672,.162,worn],[15.732,5.878,.191,trim],
    [15.951,6.062,.273,pale],[16.135,5.952,.142,ash],[21.403,5.341,.154,worn],
    [21.553,5.595,.188,trim],[21.772,5.849,.244,pale]
  ]) m.box(0,y,0,w,h,w,c)
  for (let j=0;j<4;j++) {
    m.push(0,0,0,j*PI/2)
    m.box(1.915,18.737,1.915,1.355,5.263,1.355,honey)
    m.push(0,0,2.593)
    towerFace(m)
    m.pop()
    m.box(2.339,22.049,2.339,.59,.425,.59,trim)
    m.sphere(2.339,22.424,2.339,.196,.227,.196,pale,6)
    m.pop()
  }
  m.box(0,20.557,0,.253,.31,4.092,wood)
  profile(m,14,20.499,.128,[
    [20.077,.124,iron],[19.915,.438,bronze],[19.664,.537,bronze],
    [18.74,.735,0xa17b42],[18.498,.907,bronze],[18.419,.931,brass],[18.397,.717,ink]
  ])
  m.cylinder(0,18.947,0,.107,.099,1.458,7,iron)
  m.sphere(0,18.16,0,.18,.218,.18,bronze,6)
  m.cylinder(0,22.053,0,2.364,2.487,.595,16,limestone)
  profile(m,20,22.181,2.436,[
    [22.363,2.534,pale],[22.503,2.451,slate],[22.717,2.267,0x83837c],
    [22.995,2.03,zinc],[23.591,1.931,0x90958e],[24.191,1.705,0x868d88],
    [24.716,1.319,zinc],[25.094,.706,0x8b918a],[25.243,.421,slate],
    [25.379,.361,pale]
  ])
  m.cylinder(0,25.409,0,.348,.381,.252,12,trim)
  finial(m,25.498,1.02)
  m.pop()
}

const slope=2/58.75, eastX=(z:number)=>27.87-slope*(z+34)
const eastAngle=PI/2-Math.atan(slope)
const gateZ=18.731, gateR=.794

function entrance(m:M) {
  m.push(eastX(gateZ),0,gateZ,PI/2)
  // Join the rising court to the walk. The narrow vaulted bay passes through
  // the east range to the timber sounding board on the right.
  m.material=ashlar
  m.box(0,.046,-3.377,1.59,.145,9.894,ash)
  m.material=0
  m.box(0,.087,.858,2.674,.157,1.233,trim)
  bay(m,0,gateR,1.836,.713,3.174,8.305,.311,.195)
  for (const s of [-1,1]) {
    const x=gateR*s
    for (let i=0;i<5;i++) m.box(x+s*.165,.316+i*.326,.041,.339,.319,.322,i%2?pale:honey)
    m.box(x+s*.153,1.775,.077,.455,.176,.391,chalk)
    m.box(x+s*.369,.995,.035,.112,1.669,.149,trim)
    m.box(x,1.145,-.614,.09,2.023,.732,wood)
    for (const h of [.449,1.694]) m.box(x,h,-.619,.132,.083,.715,iron)
  }
  m.box(0,3.161,.09,2.735,.157,.387,pale)
  m.box(0,2.898,.211,.389,.371,.13,trim)
  m.box(0,2.919,.288,.053,.257,.042,bronze)
  m.box(0,2.961,.291,.196,.049,.043,bronze)
  m.box(.687,1.603,-5.427,.135,.227,2.842,cedar)
  for (const s of [-1,1]) m.box(.687,1.885,-5.427+s,.031,.494,.037,iron)
  m.pop()
}

function eastWing(m:M) {
  const n=-34,s=24.79,mid=-6.51,l=17.75
  const wall=(a:number,b:number,top:number,tint:number,floor=-1.282)=>
    range(m,l,eastX(a),a,b,top,tint,floor,l,eastX(b))
  wall(n,mid,16.596,limestone)
  wall(mid,gateZ-gateR,11.362,ochre)
  wall(gateZ+gateR,s,11.362,ochre)
  wall(gateZ-gateR,gateZ+gateR,11.362,ochre,3.144)
  entrance(m)
  m.push(eastX(0),0,0,eastAngle)
  for (const z of [-32.46,-21.824,-11.23,-4.82,5.712,14.066,22.77])
    buttress(m,-z,z<mid?9.577:5.624,z<mid?1.49:1.08,z<mid?.94:.786)
  for (let j=0;j<7;j++) {
    const x=8.428+j*3.985
    windowLight(m,x,13.199,1.053,1.553,true)
    windowLight(m,x,9.709,.812,1.386)
    if (j%3!==1) slot(m,x-.829,5.127)
  }
  m.push(20.26,0,0)
  coping(m,27.523,16.658)
  ledge(m,0,12.153,27.674,trim,.221,.201)
  m.pop()
  m.push(-9.134,0,0)
  coping(m,31.313,11.437)
  for (let i=0;i<9;i++) {
    const x=(i-4)*3.392
    windowLight(m,x,7.727,.812,1.38,i%3===1)
    if (i>1&&i!==5) slot(m,x,4.538,.339,.824)
  }
  m.pop()
  m.pop()
  m.push(l,0,-19.853,-PI/2)
  for (let j=-2;j<=2;j++) {
    const x=j*4.827
    windowLight(m,x,12.105,1.026,1.755,true)
    slot(m,x,7.197,.73,1.223)
  }
  coping(m,27.41,16.65)
  m.pop()
  m.push(l,0,10.191,-PI/2)
  coping(m,28.96,11.43)
  for (let j=-2;j<=2;j++) windowLight(m,j*4.74,6.407,1.042,1.68)
  timberDoor(m,.12,.268,1.61,2.314)
  m.pop()
}

function northWing(m:M) {
  range(m,-20.66,17.75,-32.556,-21.087,14.932,honey)
  for (const [x,w,n] of [[-8.363,15.052,-39.78],[16.042,11.252,-37.686]]) {
    const h=x>0?13.673:15.829
    range(m,x-w/2,x+w/2,n,-32.524,h,ash)
    m.push(x,0,n,PI)
    coping(m,w,h+.017)
    buttress(m,-w*.38,7.2,1.29,.942)
    buttress(m,w*.38,7.2,1.29,.942)
    for (let j=-1;j<=1;j++) {
      windowLight(m,j*w*.292,h-3.456,.857,1.486,true)
      slot(m,j*w*.231,h-7.588,.477,1.048)
    }
    m.pop()
  }
  m.push(-1.455,0,-21.087)
  coping(m,38.444,15.001,pale)
  ledge(m,0,10.726,38.393,trim)
  for (let j=-4;j<=4;j++) {
    windowLight(m,j*4.106,11.418,1.176,1.628,true)
    windowLight(m,j*4.106,7.426,.916,1.619)
    if (j%3) slot(m,j*4.106,3.32,.613,1.138)
    else timberDoor(m,j*4.106,.338,1.12,2.185)
  }
  m.pop()
  m.push(-2.083,0,-18.622)
  arcade(m,34.436,8,2.663,1.545,4.726,.79)
  m.box(0,4.866,-1.171,34.92,.271,2.639,pale)
  m.box(0,5.346,-.008,34.873,.716,.32,honey)
  ledge(m,0,5.766,34.956,trim,.129,.222)
  m.pop()
}

function westWing(m:M) {
  range(m,-28.309,-20.58,-34.278,26.371,10.271,limestone,-1.297,-28.17,-20.58)
  range(m,-20.63,-11.472,14.942,26.48,9.355,ash)
  m.push(-28.233,0,-3.97,-PI/2+.00229)
  coping(m,60.579,10.395)
  for (const [x,h,w] of [[-28,6.317,1.469],[-20,7.029,2.127],[-9,6.301,1.626],
    [4,6.042,1.912],[15.23,6.926,1.76],[25.471,6.719,1.748]]) buttress(m,x,h,w,1.225)
  for (let j=0;j<13;j++) {
    const x=j*4.524-27.49
    if (j%4===1) windowLight(m,x,7.31,.775,1.128,true)
    else slot(m,x,7.355+(j%3)*.312,.543,1.207)
  }
  for (const [x,y] of [[-24,4.334],[-14.778,5.711],[-1.583,4.022],[19.603,4.927]])
    slot(m,x,y,.416,.85)
  m.pop()
  m.push(-20.58,0,-3.384,PI/2)
  coping(m,35.79,10.355)
  for (let i=-3;i<=3;i++) {
    windowLight(m,i*4.658,6.113,.819,1.514)
    if (i%3===1) timberDoor(m,i*4.658,.266,1.312,2.221)
    else slot(m,i*4.658,1.46,.576,1.087)
  }
  m.pop()
  for (const s of [-1,1]) {
    m.push(-24.46,0,s===1?26.375:-34.276,s===1?0:PI)
    coping(m,7.82,10.331)
    windowLight(m,.042,7.018,.84,1.224)
    m.pop()
  }
  m.push(-16.061,0,26.488)
  for (const j of [-2,2]) slot(m,j,6.613,.728,1.318)
  buttress(m,0,6.221,1.27,.841)
  coping(m,9.273,9.472)
  m.pop()
}

function southCourt(m:M) {
  range(m,-11.527,-4.071,14.968,42.112,8.512,ochre)
  range(m,15.329,22.467,24.76,41.717,8.093,limestone,-1.27,15.329,22.181)
  range(m,-4.071,15.329,35.817,41.921,7.116,ash)
  m.push(5.618,0,35.817,PI)
  coping(m,19.374,7.17)
  for (const x of [-6.532,0,6.532]) timberDoor(m,x,.273,1.125,2.05)
  m.pop()
  m.push(5.592,0,33.551,PI)
  arcade(m,18.558,4,2.734,1.549,4.852,.654)
  m.box(0,4.953,-1.224,19.226,.159,2.538,pale)
  m.pop()
  for (const s of [-1,1]) {
    const h=s===1?8.512:8.093
    m.push(s===1?-4.071:15.329,0,32.368,s*PI/2)
    coping(m,14.961,h+.049)
    for (const j of [-1,0,1]) windowLight(m,j*3.948+1.239*s,4.754,.796,1.321,true)
    m.pop()
  }
  m.push(-11.527,0,34.22,-PI/2)
  coping(m,15.812,8.593)
  buttress(m,5.915,4.946,1.336,.841)
  for (const x of [-4.951,1.37]) windowLight(m,x,5.054,.755,1.285)
  m.pop()
  m.push(22.324,0,33.26,PI/2-.0169)
  coping(m,16.94,8.179)
  for (const x of [-5.977,-3.792,1.739,5.862]) slot(m,x,5.214,.652,1.207)
  m.pop()
  for (const [x,z,w,h] of [[-7.799,42.112,7.456,8.512],[5.629,41.921,19.4,7.116],[18.755,41.717,6.852,8.093]]) {
    m.push(x,0,z)
    coping(m,w,h+.031)
    if (w>10) {
      for (const t of [-1,1]) {
        buttress(m,t*7.621,5.129,1.579,.982)
        windowLight(m,t*3.512,4.207,.612,1.171)
      }
      slot(m,.24,4.429)
    } else windowLight(m,0,h-3.276,.806,1.287,true)
    m.pop()
  }
  m.push(-7.791,0,14.968,PI)
  timberDoor(m,.547,.289,1.239,2.118)
  coping(m,7.537,8.584)
  m.pop()
}

function cypress(m:M,x:number,z:number,h:number,r:number) {
  m.push(x,0,z)
  m.cylinder(0,.817,0,.102,.215,2.077,6,0x624a35)
  profile(m,8,h*.073,.119,[
    [h*.213,r*.829,0x394831],[h*.349,r,0x415338],[h*.624,r*.806,0x44593b],
    [h*.843,r*.479,0x495f3e],[h,.037,0x546747]
  ])
  m.pop()
}

function olive(m:M,x:number,z:number,r:number,a:number) {
  m.push(x,0,z,a)
  m.beam([0,-.257,0],[.212,1.639,.127],.373,0x6c5944)
  for (let j=0;j<4;j++) {
    const b=j*PI/2,arm=round(b,.818*r,(2.104+.367*(j%3))*r)
    m.beam([.174,1.165,.075],arm,.173,0x725d44)
    m.sphere(...arm,r*1.091,r*(j%2?.936:1.165),r*1.048,[0x70794e,0x82875e,0x727d58,0x68774f][j],6)
  }
  m.pop()
}

function flowers(m:M,x:number,z:number) {
  m.push(x,.143,z)
  profile(m,7,0,.194,[[.496,.304,0x9c5536],[.528,.344,0xc97951],[.597,.347,0xb46546]])
  m.sphere(0,.716,0,.383,.253,.389,0x5d7344,6)
  for (const s of [-1,1]) m.sphere(s*.181,.902,s*.124,.109,.122,.105,0xc24e62,5)
  m.pop()
}

function gardens(m:M) {
  for (const [x,z,h,r] of [[-17.88,-15.623,14.92,.986],[-17.206,9.494,12.395,.828],
    [11.944,30.139,11.227,.974],[9.951,31.212,8.254,.735],[-30.886,20.496,13.147,.969]])
    cypress(m,x,z,h,r)
  for (const [x,z,r,a] of [[-33.991,11.301,1.101,.815],[-38.609,6.073,.883,.294],
    [-34.257,-3.844,1.236,1.341],[-39.303,-13.86,1.012,.619],[-35.557,-20.04,.92,2.131]])
    olive(m,x,z,r,a)
  m.push(-32.417,0,-4.365,-PI/2)
  for (let i=0;i<14;i++) {
    const x=(i-6.5)*2.39
    m.box(x,.172,.119*sin(i),2.418,.797,.619,i%3?ochre:ash)
    m.box(x,.621,.119*sin(i),2.371,.16,.726,i%2?trim:pale)
  }
  m.pop()
  for (const [x,z] of [[-11.865,-7.229],[-11.866,-2.501],[14.286,19.967],[13.469,20.337],
    [8.613,32.376],[-2.142,30.827]]) flowers(m,x,z)
}

// Small changes of level and coping separate the flat roofs of the ranges.
function terraces(m:M) {
  const lip=(x:number,z:number,y:number,w:number,yaw=0)=>{
    m.push(x,0,z,yaw)
    m.box(0,y+.172,0,w,.362,.274,ash)
    ledge(m,0,y+.388,w+.061,pale,.104,.306)
    m.pop()
  }
  for (const s of [-1,1]) {
    lip(-24.42+3.412*s,-3.73,10.271,59.968,PI/2)
    lip(-7.8+3.3*s,28.495,8.512,26.456,PI/2)
    lip(.819,-4.845+s*8.439,10.375,22.845)
    lip(-1.455,-26.82+s*5.403,14.932,37.861)
    lip(22.244,-20.249+s*13.342,16.596,8.478)
    lip(21.997,9.156+s*15.266,11.362,7.716)
    lip(5.622,38.878+s*2.731,7.116,18.262)
  }
  lip(17.978,-20.244,16.596,26.977,PI/2)
  lip(27.031,-20.244,16.596,26.977,eastAngle)
  lip(26.012,9.139,11.362,30.763,eastAngle)
  lip(17.992,9.139,11.362,30.763,PI/2)
  for (const [x,z,w,y] of [[-8.363,-39.235,14.172,15.829],[16.042,-37.112,10.322,13.673]])
    lip(x,z,y,w)
  // Discreet terrace upstands, kept below the skyline of the church.
  for (const [x,y,z,w] of [[-24.361,10.271,-23.674,5.15],[-7.736,8.512,19.15,5.03],
    [21.983,11.362,-1.797,5.713],[-12.187,14.932,-27.183,7.744]]) {
    range(m,x-w/2,x+w/2,z-2.873,z+2.873,y+2.185,limestone,y-.022)
    m.box(x,y+2.229,z,w+.232,.163,6.024,pale)
    m.push(x,0,z+2.873)
    slot(m,-w*.241,y+.76,.528,.914)
    slot(m,w*.241,y+.76,.528,.914)
    m.pop()
  }
  // Low wrought-iron railing along the north gallery.
  for (const t of [0,.327]) m.box(-2.082,6.049+t,-18.621,34.719,.042,.054,iron)
  for (let j=-23;j<=23;j++) panel(m,-2.082+.745*j,5.804,-18.62,.051,.574,iron)
}

function paving(m:M) {
  const slab=(x:number,z:number,w:number,d:number,h:number,c:number)=>{
    const l=x-w/2,r=x+w/2,n=z-d/2,s=z+d/2
    m.quad([l,h,s],[r,h,s],[r,h,n],[l,h,n],c)
  }
  // Continuous runs of large flags turn at the court instead of stopping at a wall.
  m.material=ashlar
  m.box(-1.48,-.49,-3.079,38.29,1.244,36.141,0xb7a590)
  m.box(6.832,-.491,20.034,21.894,1.248,10.108,0xbeac94)
  m.box(5.636,-.49,30.405,19.433,1.244,10.927,0xc2b098)
  m.material=0
  const slabs=[0xc8b59a,0xcaba9f,0xcbb79e,0xc4b297,0xcdbca3]
  for (let i=0;i<23;i++)
    slab(-15.19+1.412*i,8.696,1.398,2.341,.157,slabs[(i*7)%5])
  for (let i=0;i<17;i++) {
    slab(-15.19,-15.131+1.37*i,2.309,1.356,.155,slabs[i%5])
    slab(5.587,10.416+1.326*i,2.373,1.312,.163,slabs[(i+1)%5])
  }
  for (let i=0;i<7;i++)
    slab(7.585+1.557*i,gateZ,1.544,1.749,.151,slabs[(i+2)%5])
  slab(-12.932,-4.84,2.131,2.284,.166,pale)
  slab(17.143,gateZ,1.198,1.753,.159,trim)
  // Borders around the planted courts. The benches leave a clear passage.
  for (const [x,z,w,d] of [[11.622,29.908,5.445,4.384],[.266,25.728,5.482,7.461]]) {
    m.box(x,.223,z,w,.289,d,0x7f714c)
    for (const s of [-1,1]) {
      m.box(x,.368,z+s*d/2,w+.341,.451,.362,trim)
      m.box(x+s*w/2,.373,z,.339,.46,d,pale)
    }
    for (const s of [-1,1]) {
      m.push(x+s*.902,0,z+s*.857)
      m.sphere(0,.576,0,1.089,.634,.816,0x727e4d,6)
      m.sphere(.536,.819,.167,.772,.621,.827,0x587044,6)
      m.pop()
    }
  }
  for (const [x,z] of [[.291,21.026],[-14.179,13.863],[11.624,26.573]]) {
    m.box(x,.606,z,2.552,.181,.592,pale)
    for (const s of [-1,1]) m.box(x+s*.857,.332,z,.283,.432,.469,ochre)
  }
}

function monastery(m:M) {
  const prior=m.material
  m.material=0
  northWing(m)
  westWing(m)
  eastWing(m)
  southCourt(m)
  church(m)
  belfry(m)
  terraces(m)
  paving(m)
  gardens(m)
  m.material=prior
}

const cross:District={
  id:'cross',issue:'ATLAS-0040',name:'Valley of the Cross',
  summary:'A domed Georgian church stands in a fold of the Rehavia valley. The Greek Orthodox school added upper rooms and a bell tower to the monastery in the nineteenth century.',
  observations:[
    'The church dome rises above three lower roof caps.',
    'An open stone belfry stands over the west church door.',
    'A narrow arch leads from the east path to the paved courts.'
  ],
  landmarks:[{
    id:'monastery-of-the-cross',name:'Monastery of the Cross',
    lon:35.2082523,lat:31.7720294,clear:24,range:132,yaw:-.52,
    note:'The central church dates largely to the eleventh century. The square bell tower and taller school ranges are nineteenth-century additions. Roof heights and the court layout are approximate.',
    build:monastery
  }]
}
export default cross
