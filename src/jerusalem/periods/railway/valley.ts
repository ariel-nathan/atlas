import {ORIGIN,type Ground} from '../../types.ts'

// Wilson’s levels on al-Wad with interpolated bends, in feet. The correction grows from zero at
// the northern junction to 1.26 m at the level of the Cotton Market.
const levels=[
  [-29,-485,2451],[-23,-475,2449],[-21,-465,2445.7],[-17,-457,2442.1],
  [39,-396,2429],[50.5,-382,2427],[63,-367,2424],
  [93,-332,2418],[120,-300,2413],[134,-286,2412],[161,-263,2409.8],
  [180,-227,2407],[197,-156,2402],[203.5,-115,2400],[207.5,-89,2399]
].map(([x,z,h])=>[x,z,h*.3048+1.26*Math.max(0,z+457)/368])
// Interpolate up to the existing road grade south of the Cotton Market.
levels.push([212,-60,734.47],[221,-23,738.69],[215,1,739.85],[221,35,741.95])

// Each cross-section rises into the neighbouring streets and returns to
// the shared elevation model. The west bank includes the separate line of
// the bazaar. The far flank heights only control blending at the edges.
const backs=[
  // z, west limit and level, bazaar x and level, east limit and level
  [-485,-72,755.36,-39,747.54,32,755.43],[-455,-64,756.3,-26,744.53,52,754.7],
  [-416,-91,760.7,-24,743.79,108,753.46],
  [-380,-101,762.91,-22,745.13,139,751.83],
  [-350,-117,764.77,-20,746.7,172,750.52],
  [-310,-108,766.32,-17,749.44,266,739],
  [-252,-87,767.23,-15,752.02,276,739],
  [-217,-58,765.81,-9,757.63,281,739],
  [-180,-14,762.87,45,755.63,286,739],
  [-140,57,758.51,89,755.03,295,739],
  [-88,98,756.28,112,753.61,304,739],
  [-42,105,756.42,118,754.11,314,739],
  [0,109,756.18,125,754.13,322,739],
  [35,120,756.13,143,754.47,321,739.03]
]
function interpolate(rows:number[][],z:number){
  const i=Math.max(1,rows.findIndex(r=>r[0]>=z))
  const a=rows[i-1],b=rows[i],t=(z-a[0])/(b[0]-a[0])
  return a.map((p,j)=>p+(b[j]-p)*t)
}
const axis=levels.map(([x,z,h])=>[z,x,h])
function section(z:number){
  const [,x,h]=interpolate(axis,z)
  const [,west,westH,bazaar,bazaarH,east,eastH]=interpolate(backs,z)
  return {x,h,west,westH,bazaar,bazaarH,east,eastH}
}

function ramp(start:number,end:number,value:number){
  const t=Math.max(0,Math.min(1,(value-start)/(end-start)))
  return t*t*(3-2*t)
}
function mix(a:number,b:number,u:number){return a+(b-a)*u}

// North of the gate, Wilson’s 2491 and 2481 ft points define the
// descending road. The width, crossfall and intervening grades are estimates.
const north=[
  [-664,-117,765.53],[-645,-112,763.91],[-635,-106,762.39],[-625,-105,760.72],
  [-615,-101,759.26],[-605,-96,758.62],[-595,-96,757.99],[-585,-96,757.11],
  [-574,-93,756.21],[-565,-91,755.78],[-555,-89,755.24],[-545,-82,754.64],
  [-536,-78,754.37],[-518,-62,754.02],[-490,-46,753.85]
]
function approach(x:number,z:number,original:number){
  const [,centre,h]=interpolate(north,z)
  const d=Math.abs(x-centre),rise=Math.max(0,d-11)*(x<centre?.111:.091)
  const weight=ramp(-664,-637,z)*ramp(-490,-517,z)*ramp(82,41,d)
  return mix(original,h+rise-ORIGIN.height,weight)
}

// The neighbouring streets share the same banks. Blend back into the
// elevation model in the west and meet the 739 m platform in the east.
export function valleyGrade(base:Ground):Ground{
  return (x,z)=>{
    const original=base(x,z)
    if(x> -200&&x<40&&z>=-664&&z<=-490)return approach(x,z,original)
    if(z< -485||z>35||x< -120||x>325)return original
    const q=section(z)
    if(x<=q.west||x>=q.east)return original
    const t=Math.min(ramp(-485,-473,z),ramp(35,1,z))
    let height=q.h
    if(x<q.x-9){
      const join=Math.min(q.bazaar,q.x-9)
      if(x<join){
        const u=(join-x)/(join-q.west)
        const west=mix(q.bazaarH,q.westH,u)
        height=mix(west,original+ORIGIN.height,ramp(.54,1,u))
      }else height=mix(q.h,q.bazaarH,(q.x-9-x)/(q.x-9-join))
    }
    if(x>q.x+10){
      const u=(x-q.x-10)/(q.east-q.x-10)
      const east=mix(q.h,q.eastH,u)
      // Fade the eastern ridge only once these sections reach the flat enclosure.
      height=mix(east,original+ORIGIN.height,ramp(.52,1,u)*(1-ramp(-310,-252,z)))
    }
    return mix(original,height-ORIGIN.height,t)
  }
}
