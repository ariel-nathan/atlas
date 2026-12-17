import type { Ground } from '../../types.ts'

/** A section through the street and the two banks. Local abscissae,
 * metres above sea level. The last coordinate on each bank is where
 * the adjustment tapers to zero against the unmodified terrain. */
type Bank=[nearX:number,nearHeight:number,farX:number,farHeight:number,edge:number]
type Section=[z:number,x:number,height:number,west:Bank,east:Bank]

// The gate's own 1935 benchmark precedes Wilson's street levels.
// The ends of each section follow the printed contours and the side
// street spot heights. They are interpolations between observations.
export const chain:[number,number]=[230.5,-5.5]
const sections:Section[]=[
  [-600,-78,758,[-96,758.3,-109,759,-150],[-21,761.4,50,765.8,150]],
  [-545,-69,755.1,[-84,756.3,-97,758.6,-132],[-26,756.3,42,761,130]],
  [-508.42,-55.99,754.02,[-71,755.4,-91,758.4,-112],[17,753.88,64,759.78,180]],
  [-493,-43,750.42,[-72,753,-97,758.6,-128],[20,751.69,64,757.86,183]],
  [-477,-29.5,746.46,[-60,750.5,-92,757.2,-139],[26,749.43,74,757.31,184]],
  [-457,-17,744.35,[-36,745.8,-81,755,-148],[60,751.5,111,756.7,185]],
  [-419,16,741.89,[-23,743.81,-74,755.3,-153],[62,746.6,121,753.2,204]],
  [-396,39,740.36,[4,743.52,-24,745.7,-156],[78.5,745.73,131,752.1,227]],
  [-382,50.5,739.75,[14,743.86,-22,746.2,-158],[96,745,135,750,248]],
  [-367,63,738.84,[18,744.32,-22,747.68,-157],[116,744.97,173,749.8,261]],
  [-332,93,737.01,[27,742.95,-20,748.3,-152],[147,742.2,217,745.4,254]],
  [-300,120,735.48,[51,742.3,-17,749.62,-151],[172,739.9,229,742.4,253]],
  [-286,134,735.18,[67,742.2,-15,750.36,-159],[194,740,235,741,263]],
  [-255,162,734.32,[90,741.52,-14,751.4,-173],[207,737.5,261,739,282]],
  [-227,180,733.65,[140,738.23,-13,752.6,-151],[236,737.17,270,739,295]],
  [-191,191,732.9,[120,741.3,-12,753.24,-104],[240,736.15,275,739,298]],
  [-156,197,732.13,[139,739.2,-5,755.7,-65],[245,736.72,279,739,301]],
  [-115,203.5,731.52,[165,738.23,5,756.66,-28],[244,735.63,290,739,311]],
  [-89,207.5,731.22,[163,735.46,5,757.24,-28],[250,735.7,295,739,316]],
  // The street rises again after Cotton. Wilson has about 2404 ft
  // at the turn, then 2423 ft at the upper crossing on Chain Street.
  [-34,215,732.74,[164,739.83,11,757,-35],[254,736.4,290,739,306]],
  [-29,224.5,733.52,[165,740.46,11,757,-35],[255,736.89,290,739,306]],
  [chain[1],chain[0],738.53,[173,743.08,12,757.31,-34],[265,738.69,290,739,305]],
  [65,237,731.4,[169,737.3,95,748,15],[254,732.56,267,733.4,278]]
]
export const valley=sections.slice(2,-1).flatMap(([z,x])=>[x,z])

function taper(t:number){
  t=Math.max(0,Math.min(1,t))
  return t*t*(3-2*t)
}

/** Preserve a narrow street bed and interpolate out to both ridges.
 * The approach outside the door and the upper platform have their
 * own, more precise controls in the terrain and architecture models. */
export function grade(base:Ground):Ground {
  return (x,z)=>{
    const y=base(x,z)
    if(x<=-173||x>=405||z<=-600||z>=65)return y
    // The approach to Bab al-Atim turns south, reaching the lower court
    // at its NW corner. Match its level before the edge of the flat pad.
    const north=-334.8-.092*(x-248)-z
    const w=taper((x-169)/78)*taper((405-x)/77)*taper((130-north)/45)*taper((north+52)/30)
    const approach=739+.178*Math.max(0,north-4.5)
    const outside=y+(approach-750-y)*w
    let j=1
    while(z>sections[j][0])j++
    const a=sections[j-1],b=sections[j]
    const t=(z-a[0])/(b[0]-a[0])
    const mix=(p:number,q:number)=>p+(q-p)*t
    const center=mix(a[1],b[1]),side=x<center?3:4,dir=side===3?-1:1
    const distance=(x-center)*dir
    const u=a[side],v=b[side],edge=(mix(u[4],v[4])-center)*dir
    if(distance>=edge)return outside
    // Keep Wilson's 21.4-foot rise from the Cotton junction to the
    // court. Introduce the common platform adjustment below the Via.
    const shift=(739-2420.4*.3048)*taper((z+286)/197)
    const bank=(mix(u[0],v[0])-center)*dir,rim=(mix(u[2],v[2])-center)*dir
    const bed=mix(a[2],b[2])+shift,low=mix(u[1],v[1])+.5*shift,high=mix(u[3],v[3])
    let height=bed
    if(distance>rim)height=high+(y+750-high)*taper((distance-rim)/(edge-rim))
    else if(distance>bank)height=low+(high-low)*(distance-bank)/(rim-bank)
    else if(distance>5)height=bed+(low-bed)*(distance-5)/(bank-5)
    // Beyond Cotton narrow the adjustment to the climb itself. The
    // upper crossing remains distinct from the Western Wall pavement.
    const climb=taper((65-z)/(65-chain[1]))*taper((x-35)/158)
    const weight=taper((z+600)/89)*Math.max(taper((65-z)/154),climb)
    const floor=y+750+(height-750-y)*weight
    const interior=floor+(approach-floor)*w
    // The first street falls diagonally away from the door. Continue
    // the short transverse sections until the forks have separated.
    if(z< -436&&x<18){
      const dx=x+61.27,dz=z+514.425
      const across=-.7508*dx+.6606*dz,inward=.6606*dx+.7508*dz
      const s=taper((22-Math.abs(across))/15)*taper((inward+5)/14)*taper((75-inward)/21)
      const mouth=754.02-.179*Math.max(0,Math.min(inward,50)-8)-.098*Math.max(0,inward-50)
      return interior+s*(mouth-interior)-750
    }
    return interior-750
  }
}
