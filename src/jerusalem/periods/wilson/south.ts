import {
  type M, pi, stone, sand, ash, cream, chalk, shade, lead, timber,
  block, dome, drum, light, panel, recess, ring, faces, finial,
} from './masonry.ts'

/** Short vaulted houses. Variation is illustrative within surveyed blocks. */
function terrace(m:M,x:number,z:number,w:number,d:number,h:number,roof:number,turn=0) {
  m.push(x,0,z,turn)
  block(m,0,-4.23,0,w,h+4.22,d,stone)
  block(m,0,h-.07,0,w+.09,.18,d+.11,cream)
  faces(m,w,d,(i,span)=>{
    if(span>5&&i%2===0)light(m,0,h-2.34,0,.75,1.21,sand,shade,.33)
    if(span>9){
      for(const s of [-1,1])light(m,s*span*.28,h-2.29,0,.8,1.23,cream,shade,.33)
    }
    if(i===0||i===1&&d>8){
      recess(m,0,-.1,.034,1.41,2.19,timber,.4)
      ring(m,0,1.33,.06,1.41,.87,.2,cream,ash,.4,8)
    }
    if((x+z+i)%3!==0)block(m,0,h+.05,0,span,.56,.25,stone)
  })
  if(roof>0)dome(m,h+.07,Math.min(w,d)*.45,roof,0xb6a88f,12,4)
  m.pop()
}

/** The lane is about 3 m wide. Blocks on its west belong to the lower
 * street grade. The exposed retaining face also rises above the terrace. */
export function westernLane(m:M) {
  m.push(8.9,0,0,-pi/2+Math.atan(.17))
  // Local +X points south, +Z downhill to the houses on the west.
  block(m,27.85,-8.4,-1.74,178.7,20.7,3.48,ash)
  block(m,27.85,12.29,-1.74,178.9,.26,3.62,stone)
  const colors=[0xb8a386,0xc5b297,0xc2ac8d,0xccb99d,0xd7c7ac,0xb5a38a]
  let y=-.31
  for(let j=0;j<13;j++){
    const h=j<7?1.082:.79
    let x=-28
    for(let i=0;x<36;i++){
      const w=Math.min(36-x, (j<7?2.25:1.44)+(i*17+j*7)%11*.16)
      const front=j<7?.08+(i+3*j)%5*.011:.04
      if(w>.07){
        panel(m,x+w/2,y,.027,w-.04,h-.037,colors[(i+3*j)%6])
        if(j<7)block(m,x+w/2,y+.088,front,w-.061,h-.162,front*1.51,colors[(i*5+j)%6])
      }
      x+=w
    }
    y+=h
  }
  // A thin paving band separates the ordinary dwellings from the wall.
  block(m,.4,-.76,1.67,27.9,.89,3.42,sand)
  for(let i=0;i<23;i++)for(let j=0;j<3;j++){
    m.box(-12.62+1.15*i,.137,.58+j*1.04,1.131,.042,1.028,(i+j)%4?stone:sand)
  }
  block(m,.12,-1,3.3,23.73,3.73,.55,stone)
  block(m,.12,2.71,3.3,23.88,.22,.68,cream)
  block(m,12.05,-1,2.31,.71,4.02,4.53,sand)
  terrace(m,-22,6.81,14.36,13.74,7.51,1.69,pi)
  terrace(m,-20.59,18.61,11.8,9.74,6.78,0)
  terrace(m,3.62,16.73,15.46,6.68,5.74,1.4,pi)
  terrace(m,8.47,8.82,6.71,7.49,4.48,0,pi/2)
  terrace(m,-6.71,7.69,8.25,6.71,5.18,1.34)
  terrace(m,-3.61,27.8,15.48,9.79,6.75,0,-pi/2)
  terrace(m,17.34,10.91,10.58,21.63,7.82,0,pi)
  terrace(m,25.71,5.41,5.93,10.38,5.68,1.37,pi)
  terrace(m,16.04,28.35,10.87,9.8,5.88,1.61,pi)
  m.pop()
}

/** Nabi Daud on Mount Zion, the rounded caps behind the minaret and
 * an enclosed forecourt seen from the adjacent burial ground in 36b. */
export function cenacle(m:M) {
  m.push(0,0,0,.134)
  for(const [x,z,w,d,h,r] of [
    [-26.34,-8.81,11.18,17.61,7.18,0],[-16.49,-9.36,9.33,20.31,8.44,1.38],
    [-4.27,-15.82,15.42,10.33,11.12,3.17],[9.87,-11.33,12.92,18.11,10.18,2.78],
    [20.78,-10.67,9.43,16.56,9.66,1.82],[8.92,-26.68,7.42,13.13,7.26,0],
    [14.76,6.55,13.22,16.32,10.28,2.45],[2.68,10.17,10.92,14.2,8.41,0],
    [-8.33,8.52,11.17,13.5,9.59,2.43],[-13.67,18.58,7.54,6.77,6.68,0],
    [12.31,26.41,15.49,23.13,7.83,1.95],
  ])terrace(m,x,z,w,d,h,r)
  block(m,-19.82,-2,7.54,1.35,7.25,17.23,stone)
  block(m,-17.11,-2,16.09,6.69,7.25,1.05,stone)
  m.push(-19.82,0,7.51,-pi/2)
  recess(m,0,-.23,.711,2.47,3.67,shade,.21)
  ring(m,0,1.94,.761,2.47,1.5,.24,sand,cream,.21)
  m.pop()
  m.push(-.67,0,-1.18)
  block(m,0,-1.65,0,5.67,13.44,5.68,cream)
  drum(m,11.77,1.72,3.05,sand,8,1.84)
  drum(m,13.46,6.14,1.74,stone)
  drum(m,19.59,.95,1.74,sand,16,2.43)
  drum(m,20.49,.91,2.44,cream)
  drum(m,21.4,2.21,1.27,chalk)
  dome(m,23.59,1.33,1.29,lead,14,4)
  finial(m,24.76,.49)
  m.pop()
  m.pop()
}
