import type {Ground,Point} from '../../types.ts'
import type {Period} from '../../period.ts'

// Survey of Palestine sheet 10.B. U increases east along the façade,
// V inward. The site marker is inside the gate at (−56, −513).
export const azimuth=40.7*Math.PI/180
const c=Math.cos(azimuth),s=Math.sin(azimuth)
// Projected landmark position and the sampled height of the terrain
// triangle at that point. This differs slightly from the 752.25 m pad.
export const marker={x:-55.99559,z:-513.00036,y:752.11345}
export const threshold={x:-63.1,z:-517.2,y:753.72}
export function gatePoint(u:number,v:number):Point{
  return [threshold.x+c*u+s*v,threshold.z-s*u+c*v]
}

export const fork:Point=[-17,-457]
export const innerLane:Point[]=[
  gatePoint(0,-3.06),gatePoint(0,6.03),gatePoint(8.54,6.03),gatePoint(8.54,17.1),
  [-41.2,-503.9],[-36,-496.2],[-28.3,-485.5],[-22.9,-475.8],[-20.4,-466.1],fork
]
export const wad:Point[]=[fork,[-8.6,-449.3],[17,-421.7],[39,-396],[50.5,-382],
  [63,-367],[89,-336.6],[93,-332],[120,-300],[134,-286],[171,-238],[180,-227],[193,-207],
  [194.32,-196],[196,-182],[197,-156],[200.8,-132],[203.5,-115],[207.5,-89],[218,-66],[241,-8]]

// V, centre U, pavement (m), extent of the street floor left and right.
// Wilson's levels establish the descent. Broaden the floor towards Khan
// al-Zeit after the fork and close it down as the street meets the lower
// lane by the eastern precinct. See the brief for controls and inferences.
const bars=[
  [18,4,750.42,24,22],[32,6,749.04,23,21],[57,5,746.46,22,20],
  [76,-4,744.35,21,20],[103,-1,743.13,29,16],[127,-1,741.96,31,15],
  [159,-1,740.42,24,15],[177,-2,739.75,17,15],[196,-2,738.84,15,15],
  [242,-2,737.01,15,15],[284,-3,735.48,15,15],[304,-1,735.18,15,15],
  [358,-5,734.08,15,15],[378,-5,733.65,15,15],[400,-11,733.25,15,15],
  [425,-26,732.63,15,15],[443,-38,732.13,15,15],[479,-60,731.52,15,15],
  [501,-74,731.22,15,15],[538,-86,730.46,15,15],[565,-96,729.6,14,12],
  [584,-101,729.06,8,12]
]

function section(v:number){
  const j=bars.findIndex(b=>b[0]>=v)
  if(j<0)return bars[bars.length-1]
  if(j===0)return bars[0]
  const a=bars[j-1],b=bars[j],t=(v-a[0])/(b[0]-a[0])
  return a.map((x,i)=>x+(b[i]-x)*t)
}

// Blend the shoulders to the shared surface. Heights from the survey
// enter as metres above sea level. The terrain itself uses tangent y.
function fade(t:number){
  const k=Math.max(0,Math.min(1,t))
  return k*k*(3-2*k)
}

export function marketGrade(base:Ground):Ground{
  return (x,z)=>{
    const h=base(x,z)
    if(x< -180||x>358||z< -575||z>128)return h
    const dx=x-threshold.x,dz=z-threshold.z,u=c*dx-s*dz,v=s*dx+c*dz
    if(v<0||v>648)return h
    const [,centre,y,left,right]=section(v)
    const off=u-centre
    const across=off<0?-off-left:off-right
    const weight=fade(v/29)*fade((648-v)/63)*(1-fade(across/83))
    const floor=h+weight*(y-750-h)
    // On the western shoulder the first cross streets along Khan
    // al-Zeit rise again. Wilson labels them 2440, 2453 and 2457 ft.
    if(z< -451||z> -193||u> -10||Math.abs(x+22)>54)return floor
    const west=fade((z+451)/24)*fade((-193-z)/116)*fade((-10-u)/16)
      *(1-fade((Math.abs(x+22)-7)/47))
    const feet=z< -417?2440+2*Math.min(1,(-417-z)/34)
      :z< -359?2440+13*(z+417)/58
      :2453+4*Math.min(1,(z+359)/50)
    return floor+west*(feet*.3048-750-floor)
  }
}

// Inside the footprint the general landmark support takes precedence
// over the valley. Continue the same fall through the inner opening.
export function gateFooting(east:number,south:number){
  const v=s*(east+marker.x-threshold.x)+c*(south+marker.z-threshold.z)
  return (v<18?threshold.y-Math.max(0,v)*3.3/18:section(v)[2])-752.25
}

export const valley:NonNullable<Period['pads']>=[]
// The step fan sits between a high forecourt and a low threshold.
// Small separate levels carry the two turns through the gatehouse.
for(const [a,b,h] of [[-26,-17,755.31],[-16.8,1.8,threshold.y],[2,5.71,753.02],
    [5.9,9.7,752.25],[9.9,13.7,751.57],[13.9,17.99,750.58]]){
  valley.push({outline:[gatePoint(-22,a),gatePoint(24,a),gatePoint(24,b),gatePoint(-22,b)],altitude:h})
}

// The first edge of each shop row fronts the lane. The survey fixes the
// approximate block outlines. Shop widths, heights and canopies are inferred.
export const shops:NonNullable<Period['buildings']>=[]
function row(height:number,...points:Point[]){
  shops.push({points,height,kind:'stone'})
}
row(8.8,[-39.4,-494.1],[-45.1,-502.2],[-54.3,-495.2],[-48.7,-487.2])
row(7.95,[-31.6,-483.3],[-39.3,-493.9],[-48.4,-487.2],[-44.1,-480.1],[-40.7,-477.9])
row(9.4,[-26.7,-474.2],[-31.55,-483.1],[-40.6,-477.7],[-36.5,-470.8])
row(8.2,[-22.2,-460.1],[-26.6,-474.1],[-36.4,-470.6],[-34.5,-459.8])
row(7.8,[-39.2,-508.2],[-32.7,-498.7],[-24,-504.6],[-30.6,-513.8])
row(10.2,[-32.6,-498.5],[-24.9,-487.8],[-15.7,-494],[-23.9,-504.4])
row(8.6,[-24.8,-487.6],[-19.2,-477.4],[-9.4,-481.8],[-15.7,-493.7])
row(7.2,[-19.1,-477.3],[-16.6,-467.4],[-5.9,-471.3],[-9.3,-481.6])
row(9,[-16.5,-467.2],[-12.5,-457.4],[-2.6,-461.7],[-5.8,-471.1])
row(9.8,[-27.6,-442.3],[-28.3,-454.4],[-40.2,-455.2],[-40.6,-441.6])
row(8.7,[-7.8,-454.4],[1.2,-444.6],[10.3,-452.1],[2.6,-461.5])
row(9,[-8.2,-442.3],[-17.3,-451.3],[-20.1,-449.1],[-19.7,-439.4],[-11.3,-438.9])

// Side buildings beside the inner opening and the rear court.
export const flanks:NonNullable<Period['buildings']>=[
  {height:7.7,kind:'stone',points:[gatePoint(12.58,4.1),gatePoint(19.78,4.1),
    gatePoint(19.78,16.9),gatePoint(12.58,16.9)]},
  {height:6.6,kind:'stone',points:[[-67.9,-491.5],[-57.2,-498.9],[-49.7,-487.2],[-60.8,-481.2]]},
  {height:8,kind:'stone',points:[[-60.6,-480.9],[-49.5,-486.6],[-44.8,-479.2],[-54.4,-469.1]]},
  {height:8.7,kind:'stone',points:[[-46.4,-474.7],[-40.5,-477.2],[-36.9,-470.8],[-35.2,-459.8],[-45.2,-459.7]]},
  {height:8.5,kind:'stone',points:[[-36,-517.5],[-24.8,-527.2],[-18,-519.6],[-27.6,-511.9]]}
]

export function streetBase(x:number,z:number){
  return section((x-threshold.x)*s+(z-threshold.z)*c)[2]-marker.y
}
