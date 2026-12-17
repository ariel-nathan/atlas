import type {Point} from '../../types.ts'
import type {M} from './stone.ts'
import {ashlar,at,body,bone,brass,buff,cedar,glass,honey,iron,lime,
  panel,pi,sides,stone,tile,turn,windowBay,zinc} from './stone.ts'

// The survey anchor is the upper pavilion, well north of the later freight range.
// Looking along +z leads out to the Jaffa line. The platform is on the west.
const X=-617,Z=1059,yaw=.062
const line=-9.8
export function yard(x:number,z:number):Point{
  return [X+x*Math.cos(yaw)+z*Math.sin(yaw),Z-x*Math.sin(yaw)+z*Math.cos(yaw)]
}
export const railwayPad={
  // 3.814 m above the project tangent plane, or 753.93 m at the hall.
  altitude:753.814,
  outline:[yard(-49,-78),yard(12,-78),yard(21,-31),yard(21,69),yard(-30,69),
    yard(-37,3),yard(-42,-30),yard(-48,-47)]
}

function fanlight(m:M,x:number){
  // Broad round-headed doors and short radiating bars in matpc.04577.
  const spring=3.16,r=.855
  windowBay(m,x,.42,.032,2*r,2.74,r,.174,0x383635,false,0xe7d7b9,10)
  panel(m,x,.44,.079,1.53,2.59,cedar)
  for(const s of sides){
    panel(m,x+s*.36,.65,.082,.57,.71,0x573c2c)
    panel(m,x+s*.36,1.57,.082,.56,1.25,glass)
    panel(m,x+s*.36,1.6,.092,.027,1.23,cedar)
  }
  m.box(x,3.1,.125,1.74,.101,.131,0xbba583)
  for(let i=1;i<6;i++){
    const a=pi*i/6
    m.beam([x,spring,.109],[x+r*Math.cos(a),spring+r*Math.sin(a),.109],.039,bone)
  }
  m.box(x,spring+.921,.12,.25,.25,.22,bone)
}

function stationHouse(m:M){
  const cream=0xe4d2b0,shutter=0x455f5a
  stone(m,-1.59,0,-1.42,.43,13.18,47.1,buff)
  m.box(-1.59,.421,0,13.21,.068,47.12,cream)
  for(let i=0;i<23;i++)m.box(-7.98,.436,(i-11)*2.04,.43,.086,2.01,ashlar)
  for(let j=0;j<2;j++)stone(m,5.21+.41*j,0,-.51,.32-.135*j,.42,13.38,lime)
  body(m,0,0,9.68,8.2,8.3,cream,.41)
  m.box(0,5.07,0,8.53,.23,8.57,lime)
  m.box(0,9.37,0,8.59,.14,8.68,bone)
  m.box(0,9.78,0,7.74,.12,7.84,ashlar)
  for(const s of sides){
    body(m,0,s*8.3,5.15,6.4,8.3,cream,.41)
    m.box(0,5.21,s*8.3,5.84,.14,7.8,buff)
    m.push(0,0,s*4.16,s<0?pi:0)
    windowBay(m,0,5.74,0,1.28,2.3,.44,.13,glass)
    for(const edge of sides){
      m.box(edge*2.22,8.86,.11,3.42,.55,.11,lime)
      panel(m,edge*2.22,8.75,.19,3.27,.23,0xc7b190)
    }
    m.pop()
    m.push(0,0,s*12.46,s<0?pi:0)
    // The narrow ends have rectangular lights in Vale's exterior view.
    for(const x of [-1.37,1.37]){
      m.box(x,2.43,.081,1.53,2.42,.154,lime)
      panel(m,x,1.421,.178,1.263,2.067,glass)
      m.box(x,2.398,.204,.042,2.012,.092,cedar)
      m.box(x,3.091,.207,1.219,.046,.081,cedar)
      m.box(x,1.337,.102,1.71,.135,.361,bone)
    }
    m.pop()
    m.push(0,0,0,s*pi/2)
    m.push(0,0,4.11)
    for(const x of [-2.56,0,2.56]){
      fanlight(m,x)
      m.box(x,7.04,.063,1.38,2.47,.13,lime)
      panel(m,x,5.92,.15,1.11,2.23,glass)
      m.box(x,7.05,.167,.061,2.23,.055,lime)
      m.box(x,5.83,.09,1.43,.15,.37,bone)
      for(const d of sides){
        m.box(x+d*.886,7.05,.176,.531,2.21,.099,shutter)
        for(let j=0;j<7;j++)panel(m,x+d*.886,6.1+j*.291,.232,.487,.039,0x2c4340)
      }
    }
    for(const edge of sides)for(let j=0;j<18;j++){
      m.box(edge*3.92,.68+.494*j,.025,j%2?.52:.37,.473,.13,j%2?lime:honey)
    }
    m.pop()
    for(const side of sides){
      m.push(side*8.3,0,3.22)
      for(const x of [-1.8,1.8])fanlight(m,x)
      m.box(0,4.73,.038,8.29,.11,.18,lime)
      m.pop()
    }
    m.pop()
  }
  // The forecourt fence has a broad gap on the approach to the entrance.
  for(const s of sides){
    for(const h of [.43,1.04])m.box(11,h,s*12.5,.093,.092,15,0xdacfb5)
    for(let i=0;i<=47;i++){
      const z=s*(5+15*i/47)
      m.box(11,.603,z,.108,1.38,.181,0xf0dfbe)
      m.box(11,1.29,z,.106,.132,.132,bone,0,pi/4)
    }
    m.box(11,.62,s*5,.29,1.69,.29,bone)
  }
}

// A static Baldwin Mogul. The tops of the shared railway traces are 0.215 m
// above the graded surface. Centre the tyres on the rails, including the pony.
// A metre between inside faces. Match the atlas rail head width and
// centre each wheel tread on its rail, at ±0.533 m from the track axis.
const head=.066,centre=.5+head/2
const track=.215,paint=0x263035,steel=0x767d7a,oxide=0x7f3726
function wheels(m:M,z:number,r:number,spokes=false){
  const h=track+r
  m.cylinder(0,h,z,.078,.078,1.41,7,iron,0,0,pi/2)
  for(const s of sides){
    m.push(s*centre,h,z,s*pi/2)
    m.cylinder(0,0,0,r,r,.134,16,steel,0,pi/2)
    m.cylinder(0,0,.068,r-.043,r-.043,.029,16,0x242328,0,pi/2)
    if(spokes){
      for(let i=0;i<6;i++)m.box(0,0,.093,.045,2*r-.087,.045,0x665649,0,0,i*pi/6)
      m.cylinder(0,0,.107,.102,.102,.073,9,iron,0,pi/2)
    }
    m.pop()
  }
}

function cabRoof(m:M,z:number,y:number,width:number,length:number,c:number){
  for(let j=-3;j<=3;j++){
    const x=j*width/7,h=.13*j*j/9
    m.box(x,y-h,z,width/7+.033,.073,length,c,0,0,-j*.078)
  }
}

function locomotive(m:M){
  // Train looking north, from the pilot at z=-.95 to the rear coupler at +12.
  wheels(m,.32,.283)
  for(const z of [1.86,3.13,4.4])wheels(m,z,.432,true)
  m.box(0,.92,2.88,.91,.39,6.18,paint)
  m.box(0,1.19,3.02,2.07,.113,6.29,0x414344)
  m.box(0,.94,-.18,2.19,.236,.23,oxide)
  for(const s of sides){
    m.beam([0,.34,-1.01],[s*.945,.34,-.74],.087,steel)
    for(let i=0;i<=6;i++)m.beam([s*i*.15,.849,-.21],[s*i*.15,.35,-1+i*.043],.042,iron)
    m.cylinder(s*.752,.75,1.01,.234,.234,.764,10,iron,0,pi/2)
    m.cylinder(s*.752,.75,.598,.174,.174,.046,10,steel,0,pi/2)
    m.box(s*.738,.715,3.13,.087,.102,2.79,steel)
    m.beam([s*.796,.739,1.32],[s*.796,.58,3.12],.075,0xb8b3a3)
    for(const z of [1.86,3.13,4.4])m.cylinder(s*.821,.711,z,.081,.081,.081,8,brass,0,0,pi/2)
    m.beam([s*.93,.998,-.23],[s*.65,1.98,.56],.052,steel)
  }
  m.cylinder(0,1.937,2.37,.741,.741,4.61,18,paint,0,pi/2)
  for(const z of [.127,.91,2.07,3.4,4.38])m.cylinder(0,1.937,z,.768,.768,.084,16,brass,0,pi/2)
  m.cylinder(0,1.94,.011,.581,.581,.118,16,0x1c2426,0,pi/2)
  m.cylinder(0,1.94,-.059,.157,.157,.084,10,brass,0,pi/2)
  m.box(0,2.96,.096,.691,.71,.47,paint)
  m.cylinder(0,2.96,-.169,.271,.271,.092,12,brass,0,pi/2)
  m.cylinder(0,2.96,-.229,.221,.221,.042,12,0xebe2bd,0,pi/2)
  m.cylinder(0,3.285,.681,.205,.147,1.27,11,iron)
  m.cylinder(0,3.91,.681,.229,.229,.062,11,paint)
  for(const z of [1.87,3.23]){
    m.cylinder(0,2.87,z,.33,.32,.67,10,iron)
    m.cylinder(0,3.19,z,.22,.348,.148,10,steel)
    m.cylinder(0,3.29,z,.117,.123,.134,9,brass)
  }
  m.cylinder(0,3.478,3.23,.049,.058,.37,7,brass)
  m.box(0,1.67,5.26,2.36,.912,1.89,paint)
  m.box(0,2.77,4.37,2.38,1.48,.13,paint)
  for(const s of sides){
    panelWindow(m,s)
    for(const z of [4.43,5.18,5.97])m.box(s*1.13,2.71,z,.11,1.57,.09,paint)
    m.box(s*1.14,3.4,5.23,.14,.282,1.91,paint)
    m.box(s*1.175,2.014,5.23,.09,.082,1.91,brass)
    m.box(s*1.13,1.12,5.85,.43,.06,.72,steel)
    m.box(s*1.18,.82,5.85,.34,.06,.72,steel)
    m.box(s*1.204,.97,5.85,.053,.39,.55,iron)
  }
  cabRoof(m,5.23,3.57,2.75,2.43,0x424a47)
  // Separate tender with a raised rim and shallow dark load.
  for(const z of [7.37,8.35,10.31,11.29])wheels(m,z,.287)
  m.box(0,.88,9.33,1.61,.156,6.31,iron)
  m.box(0,1.59,9.33,2.357,1.287,4.89,0x374347)
  m.box(0,2.27,9.33,2.424,.104,5,paint)
  m.box(0,2.39,8.55,1.857,.149,2.92,0x29292b)
  for(const s of sides){
    m.box(s*.991,2.43,8.6,.083,.413,3.1,iron)
    m.box(s*1.186,1.27,9.33,.05,.041,4.86,brass)
    for(const z of [7.27,9.34,11.42])m.box(s*1.19,1.65,z,.074,1.16,.072,iron)
  }
  m.cylinder(0,2.397,10.91,.34,.34,.15,8,iron)
}

function panelWindow(m:M,s:number){
  m.box(s*.724,2.773,4.29,.688,.92,.054,brass)
  m.box(s*.724,2.773,4.255,.596,.83,.038,glass)
}

function coach(m:M){
  const wood=0x70452d
  for(const z of [-4.86,-3.48,3.48,4.86])wheels(m,z,.319)
  m.box(0,.972,0,2.37,.215,13.7,paint)
  m.box(0,2.084,0,2.544,2.02,11.81,wood)
  for(const s of sides){
    m.push(s*1.29,0,0,s*pi/2)
    for(let i=-6;i<=6;i++){
      const x=.896*i
      panel(m,x,1.987,.007,.731,.925,0xc58251)
      panel(m,x,2.054,.014,.61,.804,0x202c30)
      panel(m,x,2.657,.022,.61,.021,steel)
      panel(m,x,1.256,.012,.04,.621,cedar)
    }
    for(const y of [1.167,1.903,2.996])m.box(0,y,.02,11.906,.072,.054,honey)
    m.pop()
    m.box(0,2.09,s*5.94,.806,2.021,.104,cedar)
    m.box(0,2.437,s*6.003,.636,.749,.054,glass)
    m.box(0,1.49,s*6.806,1.974,.063,.062,iron)
    for(const d of sides){
      m.box(d*.957,2.056,s*6.772,.077,2.13,.074,iron)
      m.box(d*1.13,.75,s*6.39,.48,.089,.674,iron)
      m.box(d*1.004,.947,s*6.39,.05,.385,.559,iron)
    }
  }
  cabRoof(m,0,3.237,2.75,13.769,zinc)
  m.box(0,3.36,0,1.527,.189,11.861,0x6e624e)
  m.box(0,3.485,0,1.761,.118,12.141,0xb2aca0)
  for(let i=-3;i<=3;i++)m.cylinder(0,3.607,i*1.64,.086,.131,.191,6,iron)
}

/** A pitched timber roof with a raised central strip on the long engine shed. */
function pitched(m:M,x:number,z:number,w:number,d:number,y:number,rise:number,c:number){
  const a=w/2
  m.push(x,y,z)
  for(const s of sides){
    m.quad([0,rise,-s*d/2],[0,rise,s*d/2],[s*a,0,s*d/2],[s*a,0,-s*d/2],c)
    m.tri([-s*a,0,s*d/2],[s*a,0,s*d/2],[0,rise,s*d/2],cedar)
    m.box(s*a,0,0,.14,.16,d,cedar)
  }
  m.box(0,rise,0,.21,.14,d+.1,c)
  m.pop()
}

function terminus(m:M){
  m.push(0,0,0,yaw)
  stationHouse(m)
  // The early glass negative has two coaches at the platform and a
  // separate engine on the turntable. Axle and body dimensions follow Vale.
  for(const z of [-7.09,7.09]){
    m.push(line,0,z)
    coach(m)
    m.pop()
  }
  // Pickets, gables and projecting eaves visible beyond the north end of the house.
  m.push(1,0,-29,pi/2)
  stone(m,0,0,-1.72,.29,7.32,12.86,honey)
  body(m,0,0,3.43,5.54,10.81,lime,.21)
  for(const s of sides){
    m.box(2.4*s,3.46,0,2.84,.135,13.16,cedar)
    for(const z of [-5.74,0,5.74])m.box(3.44*s,1.83,z,.11,3.22,.11,cedar)
  }
  m.box(0,1.77,5.47,1.43,2.86,.11,cedar)
  pitched(m,0,0,7.86,13.23,3.57,1.29,tile)
  m.pop()
  // Short three-bay goods store visible southeast of the passenger house on Schick.
  m.push(2.76,0,48.5)
  body(m,0,0,4.61,8.56,15.73,buff)
  pitched(m,0,0,10,16.61,4.79,2.19,0x866353)
  for(const s of sides){
    m.push(s*4.35,0,0,s*pi/2)
    for(let i=-1;i<=1;i++){
      m.box(i*4.97,1.99,.011,3.27,3.68,.176,cedar)
      m.box(i*4.97,2.04,.11,.07,3.55,.073,iron)
      m.box(i*4.97,3.86,.036,3.61,.22,.26,bone)
    }
    m.pop()
  }
  m.pop().pop()
}

function depot(m:M){
  m.push(0,0,0,yaw)
  m.push(25.2,0,-1)
  // The rails run straight through two bays. A pitched lantern admits light.
  for(const s of sides){
    stone(m,s*6.91,0,-1.36,1.13,.54,19.2,ashlar)
    m.box(s*6.91,2.96,0,.38,3.91,19.1,0x8e6946)
    m.push(s*7.12,0,0,s*pi/2)
    for(let i=-3;i<=3;i++){
      m.box(i*2.66,2.78,.09,1.28,1.67,.21,cedar)
      panel(m,i*2.66,2.09,.21,1.12,1.38,glass)
      m.box(i*2.66,2.78,.237,.062,1.38,.056,iron)
      m.box(i*2.66,2.78,.24,1.12,.063,.057,iron)
    }
    m.pop()
  }
  for(const t of sides){
    const x=t*3.45
    for(let j=0;j<25;j++)m.box(x,.09,-8.19+j*.72,2.18,.115,.211,cedar)
    for(const s of sides)m.box(x+s*centre,.176,.484,head,.078,17.97,steel)
  }
  for(const x of [-6.9,0,6.9])stone(m,x,9.28,-.6,4.89,1.31,.74,buff)
  m.box(0,4.69,9.28,13.99,.49,.65,cedar)
  m.box(0,2.07,-9.28,13.98,5.54,.46,cedar)
  m.box(0,4.86,0,14.06,.16,19.1,0x453728)
  pitched(m,0,0,15.59,20.11,4.97,2.54,0x6c6d6b)
  m.box(0,7.27,0,3.06,1.21,17.96,glass)
  pitched(m,0,0,3.63,18.21,7.89,.77,0x787976)
  // An indicative turntable, turned across the lead as in matpc.06532.
  m.pop()
  m.push(0,0,0,.56)
  // The shallow pit, circular running rail and coping indicate the
  // mechanism without cutting a trench into the shared terrain grid.
  m.cylinder(0,-.416,0,6.93,6.93,.916,40,0x665847)
  turn(m,0,0,[[.03,6.94],[.142,6.94],[.142,6.69],[.03,6.69]],40,ashlar)
  turn(m,0,0,[[.036,6.17],[.102,6.17],[.102,6.087],[.036,6.087]],40,steel)
  m.cylinder(0,.084,0,.67,.67,.092,16,iron)
  m.box(0,.156,0,2.931,.056,13.12,0x675440)
  for(const s of sides){
    m.box(s*centre,.2,0,head,.043,13.42,steel)
    m.box(s*1.42,1.012,0,.046,.045,12.76,iron)
    for(let i=-3;i<=3;i++)m.box(s*1.42,.59,i*2.12,.051,.85,.054,iron)
  }
  m.push(0,.006,-5.58)
  locomotive(m)
  m.pop().pop().pop()
}

// Landmarks use geographic coordinates, but the tracks use tangent metres.
// At this latitude a plain at(X,Z) places the hall 45.51 mm west and
// 19.23 mm north after WGS84 projection. Correct that difference so the
// 66 mm running surfaces stay under the centres of the wheel treads.
const [east,south]=yard(-38.45,-59)
export const railwayStops=[
  at('station','Jaffa railway terminus',X+.04551,Z+.01923,16,69,-1.71,
    'The original passenger hall stands north of the store. Two early coaches stand beside the west platform. The position follows the surviving upper pavilion.',terminus),
  at('shed','Steam engine and turntable',east+.045,south+.02175,10,34,-1.48,
    'An early photograph shows one of the railway’s American engines on a turntable. The exact position and the arrangement of the sidings are estimates.',depot)
]
