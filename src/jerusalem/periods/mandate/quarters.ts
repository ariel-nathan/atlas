import type { M } from './craft.ts'
import { arcade, around, ash, block, dome, facade, glass, iron, light, ochre, pale, pi,
  row, shade, stone, tier, windowArch, wood, zinc } from './craft.ts'

function house(m:M,x:number,z:number,w:number,d:number,h:number,k:number) {
  const colors=[stone,0xbda186,0xc9b295,0xd2be9d,0xc0a985]
  const color=colors[k%5]
  m.push(x,0,z)
  block(m,0,-1.8,0,w,h+1.8,d,color)
  facade(m,w,d,(length,i)=>{
    const count=Math.max(1,Math.floor(length/3))
    block(m,0,h,0,length,.59,.31,color)
    if(i%2===k%2||i===1){
      row(count,length/(count+.1),(u,j)=>{
        if(j===0&&i===1&&k%3===1) windowArch(m,u,.1,1.31,2.51,wood,pale)
        else light(m,u,1.57,.69,1.11,shade,false)
        if(h>6.6) light(m,u,h-2.27,.83,1.27,k%2?glass:wood)
      })
    }
  })
  if(k%4!==1) dome(m,.13*w,h+.06,0,Math.min(w,d)*.33,.94+k%2*.45,0xd4c1a7,9,3)
  if(k%3===1) block(m,-w*.24,h,-d*.31,w*.41,1.98,d*.32,color)
  m.pop()
}

/** Width of the exposed pavement follows §II of the 1930 report.
 * This is a fragment of the quarter bounded by its two lanes. */
export function mughrabi(m:M) {
  m.push(0,0,0,Math.atan(87/478))
  block(m,-.19,-.25,0,3.98,.4,30,0xc8bba4)
  row(15,2,z=>block(m,-.19,.15,z,3.96,.016,.025,ash))
  block(m,-2.48,-.55,0,.49,3.41,30,stone)
  block(m,-2.46,2.85,0,.62,.22,30.21,pale)
  m.push(-2.23,0,0,pi/2)
  for (const x of [-8.45,6.85]){
    windowArch(m,x,.16,1.56,2.29,wood,pale)
    block(m,x,.17,.076,.075,1.83,.056,iron,0)
    for(const y of [.63,1.62]) block(m,x,y,.082,1.43,.08,.069,iron,0)
  }
  m.pop()
  block(m,-.22,-.43,15.1,4.11,3.9,.52,ash)
  block(m,.86,-.28,-15.1,1.63,3.42,.43,stone)

  // Low tiled courts, vaulted rooms and a few taller rooms behind the wall.
  const rooms = [
    [-8,-23,9,12,6.5],[-6,-11,6,8,4.1],[-7.3,0,8.5,7.6,3.8],[-7.1,11,8.1,7.5,6.7],
    [-5.2,21,7.7,11.1,5.3],[-15.7,23,11,10,7.4],[-15,-11,10,7.5,4.2],[-15.8,-4,7.1,6.5,7.1],
    [-20,-24,14,12,6.3],[-22.8,4.5,11,9,4],[-13.9,11.5,5,7.8,3.5],
    [-31.1,-20,7.1,11,4.4],[-28.4,-9,12.5,7.3,6.5],[-34.8,1.9,10.5,13,5.8],
    [-31.7,19,10.7,11.4,7.5],[-22.5,30.9,7.4,4,4.1],[-40.3,-14,8.7,9,6.6]
  ]
  rooms.forEach(([x,z,w,d,h],k)=>house(m,x,z,w,d,h,k))
  for(const [x,z,w,d] of [[-11,6.2,9,3],[-15,-16.8,9,2],[-21,12.8,9,6.3],[-26,-1.8,6,3]]){
    block(m,x,-.42,z,w,.54,d,0xb29a7b)
    block(m,x-w*.5,.1,z,.32,1.8,d,stone)
  }
  m.pop()
}

function gallery(m:M,w:number,y:number,d:number) {
  block(m,0,y,d,w,.33,1.46,pale)
  block(m,0,y+1.29,d+.69,w,.094,.1,iron,0)
  row(23,w/22,x=>block(m,x,y+.33,d+.69,.059,.97,.06,iron,0))
  for (const i of [-1,1]) block(m,i*w/2,y+.32,d,.11,1,.11,iron,0)
}

export function hurva(m:M) {
  m.push(0,0,0,.012)
  block(m,0,-1.6,0,18.98,14.9,19.52,0xc7b396)
  block(m,0,13.3,0,19.44,.48,19.94,pale)
  block(m,0,13.78,0,19.04,.39,19.58,stone)
  facade(m,18.98,19.52,(_,i)=>{
    // Pale reveals around each of the four high lunettes.
    windowArch(m,0,4.41,12.26,8.35,ash,pale,.095,5.76,16,.51)
    row(5,2.08,(x,j)=>{
      const h=5.88-.83*Math.pow(j-2,2)
      windowArch(m,x,5.62,1.19,h,glass,pale,.18,.79,7,.26)
      block(m,x,5.61,.226,.08,h-.46,.07,stone)
      block(m,x,5.45,.18,1.52,.19,.31,pale)
    })
    for(const sign of [-1,1]){
      block(m,sign*8.23,0,.19,1.47,13.3,.53,pale)
      block(m,sign*8.23,12.64,.25,1.82,.42,.68,stone)
      windowArch(m,sign*6.8,1.08,.92,2.11,shade,pale)
    }
    if(i===0||i===3){
      m.push(0,0,2.61)
      arcade(m,5,2.82,2.32,1.4,.93,stone,.56)
      m.pop()
      block(m,0,4.31,1.63,15.01,.32,3.06,pale)
      gallery(m,14.92,4.6,2.37)
      row(3,3.47,x=>windowArch(m,x,0,2.01,3.57,wood,pale))
    }
  })
  tier(m,0,14.17,0,9.52,1.29,stone,24)
  tier(m,0,15.46,0,9.73,.4,pale,24)
  dome(m,0,15.94,0,9.48,8.08,0xd9ccb4,24,6,0xc4b699)
  tier(m,0,23.96,0,.76,.4,ash,10,.47)
  block(m,-11.4,-1,1,3.47,8.41,12.8,stone)
  block(m,-11.4,7.41,1,3.87,.27,13.36,pale)
  row(4,3.1,z=>dome(m,-11.4,7.77,1+z,1.44,.77,0xcbb89c,8,3))
  m.pop()
}

export function tiferet(m:M) {
  m.push(0,0,0,-.31)
  block(m,0,-1.2,0,15.62,13.89,17.6,0xbba185)
  for(const y of [3.7,7.7,12.69]) block(m,0,y,0,16.03,.27,18,pale)
  facade(m,15.62,17.6,(w,i)=>{
    for(const sign of [-1,1]) block(m,sign*(w/2-.41),0,.22,.82,13.09,.53,stone)
    row(5,2.38,(x,j)=>{
      windowArch(m,x,.65,1.29,2.58,i===0&&j===2?wood:shade,stone)
      windowArch(m,x,4.52,1.29,2.66,shade,pale)
      windowArch(m,x,8.59,1.52,3.21,glass,pale,.1,1.02)
      block(m,x,8.56,.153,.076,2.71,.07,stone)
    })
    if(i===0||i===3){
      gallery(m,12.92,7.81,.71)
      row(5,2.48,x=>block(m,x,7.13,.36,.32,.68,.76,ash))
    }
  })
  tier(m,0,12.96,0,7.61,1.46,stone,16)
  around(m,16,7.49,()=>light(m,0,13.31,.53,.69,shade,false))
  tier(m,0,14.42,0,7.81,.33,pale,16)
  dome(m,0,14.76,0,7.49,6.53,0xa7a093,20,6,zinc)
  tier(m,0,21.24,0,.91,.51,ochre,10,.47)
  m.pop()
}
