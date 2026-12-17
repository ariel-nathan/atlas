import type { V3 } from '../../../mesh.ts'
import { arch, c, column, doorway, flag, half, pave, portico, roof, rosette, slab, stair, stone, type M } from './forms.ts'

/** Northern sample of the western axis. The road changes direction again
 * before the forum. The colonnades stop at the edges of the block. */
export function highStreet(m:M) {
  m.push(0,0,0,.093)
  slab(m,0,0,22.4,81,.124,c.joint)
  pave(m,0,.14,0,11,81,8,43)
  for(const side of [-1,1]) {
    portico(m,side*8.03,.037,0,-side*half,79,19,5.23,5.29,true,side===1?c.cream:c.rose)
    m.box(side*5.36,.235,0,.33,.21,80.4,c.lime)
    m.box(side*5.7,.325,0,.42,.22,80.4,c.cream)
    // Alternating deep and shallow ranges behind the shaded walk.
    for(let i=0;i<6;i++) {
      const offset=(i-2.5)*13.26
      const w=6.6+.56*Math.cos(i),h=6.8+(i%3===1?3:0)
      const x=side*(10.64+w/2)
      stone(m,x,h/2-.25,offset,w,h+.53,13.23,i%2?c.sand:c.plaster)
      m.push(x,h,offset)
      if(i%3===1){
        roof(m,0,0,0,w+.41,13.49,1.32,i%2?c.clay:c.tile)
        for(let j=-1;j<2;j++)m.box(-side*w/2,-1.39,j*3.68,.094,1.3,1.2,c.blue)
      }else{
        m.box(0,.03,0,w+.23,.27,13.47,c.cream)
        for(const s of [-1,1])m.box(s*(w/2-.17),.42,0,.3,.68,13.21,c.stone)
      }
      m.pop()
    }
  }
  m.pop()
}

function publicHall(m:M) {
  // Long exterior facing the square, with a raised central roof, lights and
  // two lower aisles. No liturgical features or projecting Christian apse.
  m.push(-38,0,1,half)
  slab(m,0,0,75,25,.96,c.lime)
  stone(m,0,5.46,0,71,9.41,21.6,c.plaster)
  stone(m,0,11.55,-.45,71,5.61,11.89,c.stone)
  m.box(0,14.37,-.45,71.52,.48,12.52,c.cream)
  for(const s of [-1,1]){
    m.box(0,10.44,s*8.59-.4,72,.31,5.81,c.tile,0,s*.223)
    m.box(0,9.79,s*11.26-.4,72,.4,.49,c.cream)
    for(let i=-7;i<=7;i++) {
      const a=i*4.45
      m.box(a,12.39,s*5.96-.45,1.79,1.94,.18,c.deep)
      m.box(a,12.39,s*6.08-.45,.115,1.95,.13,c.wood)
      m.box(a,11.32,s*6.05-.45,2.09,.18,.39,c.cream)
      if(i%5===0&&s===1)doorway(m,a,.99,10.81,3.74,5.73,c.green)
      else m.box(a,6.58,s*10.8,1.78,2.46,.15,c.shadow)
    }
  }
  for(let i=-8;i<=8;i++) {
    const a=i*4.39
    m.box(a,4.91,11,.74,7.9,.83,c.cream)
    m.box(a,8.9,11,1.17,.43,.98,c.lime)
  }
  m.box(0,9.41,11,72,.69,.92,c.rose)
  m.push(0,0,-.45,half)
  roof(m,0,14.57,0,13.08,71.89,2.71,c.clay)
  m.pop()
  stair(m,0,.17,12.49,72,.79,5)
  m.pop()
}

/** Conjectural architectural envelope on the Muristan side of the Cardo. */
export function forum(m:M) {
  slab(m,0,0,107,91,.147,c.joint)
  pave(m,10,.17,0,85,90,38,38)
  publicHall(m)
  // The public entrance occupies an opening in the west street portico.
  // The opposite walk is uninterrupted. Both have room behind the shafts.
  slab(m,66.31,0,26.46,89,.122,c.joint)
  pave(m,68,.147,0,11.06,88.91,6,46)
  for(const s of [-1,1]) {
    portico(m,59.99,.045,26.2*s,half,34.31,8,5.17,5.27,false,c.rose)
    m.box(62.66,.207,s*26.2,.38,.28,35.26,c.lime)
    m.box(73.37,.207,s*22.19,.38,.28,44.37,c.cream)
  }
  portico(m,76.02,.045,0,-half,86.85,20,5.2,5.27,false,c.cream)
  pave(m,55.23,.174,0,3.64,88.51,2,46)
  pave(m,59.88,.177,0,5.61,17.05,4,13)
  for(const side of [-1,1]) {
    portico(m,13,.12,side*40.82,side<0?0:Math.PI,77,17,7.18,6.32,true,c.white)
    portico(m,48.64,.12,side*23.1,-half,28,7,6,5.6,false,c.rose)
    // A side walk along the hall leaves a clear view to its doors.
    for(let i=0;i<6;i++) {
      const x=-17.87,z=side*(3.48+i*5.71)
      column(m,x,.19,z,6.54,.382,c.rose)
    }
    flag(m,13,.201,side*32,56.46,.48,c.oxide)
    flag(m,13,.201,side*31.22,55.17,.19,c.white)
    flag(m,13+side*28,.201,0,.48,63.66,c.oxide)
    flag(m,13+side*27.25,.201,0,.19,62.61,c.white)
    for(const z of [-25,25]) {
      m.push(13+side*20,0,z)
      rosette(m,0,.202,0,4.92,8)
      m.box(0,.43,0,4.54,.44,4.54,c.stone)
      m.box(0,.79,0,4.04,.29,4.04,c.white)
      stone(m,0,1.71,0,3.26,1.67,3.26,c.rose)
      m.box(0,2.65,0,3.77,.32,3.77,c.lime)
      m.pop()
    }
  }
  m.box(-18.01,7.04,0,1.01,.62,66.81,c.lime)
  m.box(-21.7,7.84,0,9.73,.3,67.85,c.clay,0,0,-.119)
  // Emphasize the principal opening opposite the hall.
  m.push(48.7,0,0,half)
  arch(m,0,0,0,3.68,4.48,10.79,15.5,5.91,.57)
  for(const s of [-1,1]) for(const t of [-1,1]) {
    stone(m,s*5.63,.73,t*3.18,1.95,1.28,1.78,c.rough)
    column(m,s*5.63,1.38,t*3.18,8.84,.566,c.white,true)
    m.box(s*5.63,10.52,t*3.2,2.11,.79,2.01,c.lime)
  }
  m.box(0,11.29,0,16.27,.69,8.71,c.sand)
  roof(m,0,11.74,0,16.64,9,3.13,c.tile,true)
  m.pop()
  // Small stepped fountain. Its form and placement are illustrative.
  m.push(11,0,0)
  rosette(m,0,.209,0,13.21,16)
  m.cylinder(0,.336,0,6,6,.27,24,c.cream)
  m.cylinder(0,.604,0,5.31,5.4,.32,24,c.rough)
  m.cylinder(0,.779,0,5.56,5.56,.21,24,c.white)
  m.cylinder(0,.901,0,4.97,4.95,.055,24,c.water)
  m.cylinder(0,1.51,0,.59,.93,1.25,12,c.rose)
  m.cylinder(0,2.21,0,1.87,.59,.42,16,c.lime)
  m.cylinder(0,2.48,0,1.93,1.92,.14,16,c.gold)
  m.cylinder(0,2.56,0,1.58,1.58,.04,16,c.glint)
  m.pop()
}

function outcrop(m:M,x:number,z:number,w:number,d:number,h:number,k:number) {
  // Cut blocks are still legible at the base. Towards the crown the ledges
  // taper irregularly and merge into the surviving slope.
  const p=(i:number,j:number):V3=>{
    const a=i%10,t=2*Math.PI*a/10
    const r=1-.058*j+.095*Math.sin(a*3+k)
    return [x+w*r*Math.sin(t),j===0?-.41:h*j/3+.27*Math.sin(a+k),z+d*r*Math.cos(t)]
  }
  for(let i=0;i<10;i++){
    for(let j=0;j<3;j++)m.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),j===0?c.rough:i%3?c.stone:c.sand)
    m.tri(p(i,3),p(i+1,3),[x,h+.41,z],c.lime)
  }
}

export function quarry(m:M) {
  outcrop(m,-22.4,-.97,11.3,15.28,5.62,11)
  outcrop(m,-27.6,-13,5.42,6.15,3.52,12)
  outcrop(m,6,17.72,8,6.29,5.85,8)
  outcrop(m,13,19,5.93,5,3.18,3)
  // Transverse near the rock face. The two long walls are 22 m apart.
  slab(m,3,0,37,22,1.39,c.rough)
  pave(m,3,1.413,0,35.2,21.2,22,13)
  for(const s of [-1,1]) {
    stone(m,2.7,1.13,s*11,38.07,3.18,s===1?1.8:1.5)
    m.box(2.7,2.78,s*11,38.42,.23,s===1?2:1.72,c.cream)
    for(let j=0;j<6;j++)m.box(-13+6.28*j,2.2,s*11,1.1,1.52,2.14,c.lime)
    stone(m,20.94,2.28,s*7.42,1.37,5.28,6.14,c.plaster)
    m.box(20.94,4.99,s*7.42,1.61,.32,6.29,c.lime)
  }
  m.push(0,0,0,half)
  stone(m,0,3.21,-14.28,22.6,8.12,2.41,c.stone)
  m.box(0,7.31,-14.28,23.14,.45,3,c.cream)
  for(let i=-2;i<=2;i++){
    const x=i*4.1
    m.box(x,4.26,-13.01,3.62,4.56,.16,c.rose)
    m.box(x,4.26,-12.9,3.17,4.09,.13,c.plaster)
  }
  portico(m,0,1.38,-10.18,0,20,5,4.82,4.77,false,c.cream)
  stair(m,0,.15,21.45,9.71,1.25,8)
  for(const s of [-1,1]){
    column(m,s*4.43,1.39,21,4.88,.33,c.white,true)
    m.box(s*5.29,.86,23.09,.58,1.63,3.29,c.stone)
    m.box(s*5.29,1.73,23.09,.77,.16,3.41,c.cream)
  }
  m.box(0,6.49,21,10.72,.47,1.5,c.lime)
  roof(m,0,6.83,21,11.2,2.67,1.96,c.clay)
  rosette(m,0,1.44,2,5.72,10)
  m.box(0,1.58,2,3.84,.31,3.16,c.cream)
  m.box(0,1.83,2,3.38,.22,2.71,c.stone)
  m.box(0,2.48,2,2.61,1.1,2.14,c.rose)
  m.box(0,3.16,2,3.33,.29,2.7,c.white)
  m.pop()
}

/** An interpretation of the four monoliths later preserved near café
 * Bashoura. Keep both axes open from one side of the crossing to the other. */
export function crossroads(m:M) {
  slab(m,0,0,35.4,28.7,.121,c.joint)
  pave(m,0,.143,0,35.25,28.54,21,19)
  rosette(m,0,.171,0,6.42,12)
  for(const x of [-2.25,2.25]) for(const z of [-2.25,2.25]) {
    stone(m,x,.44,z,1.59,.84,1.59,c.stone)
    m.box(x,.89,z,1.69,.23,1.69,c.white)
    column(m,x,1.01,z,7.05,.479,c.rose,true)
  }
  m.box(0,8.3,0,6.1,.58,6.1,c.cream)
  m.box(0,8.81,0,5.91,.49,5.91,c.red)
  m.box(0,9.14,0,6.42,.26,6.42,c.white)
  for(let j=0;j<4;j++) {
    m.push(0,0,0,j*half)
    for(let k=-3;k<=3;k++) m.box(k*.78,8.83,2.98,.26,.32,.08,c.gold)
    m.tri([-3.3,9.26,3.3],[3.3,9.26,3.3],[0,11.19,0],j%2?c.tile:c.clay)
    m.beam([3.31,9.26,3.31],[0,11.19,0],.173,c.edge)
    m.pop()
  }
  m.cylinder(0,11.38,0,.23,.39,.47,9,c.bronze)
  m.sphere(0,11.81,0,.303,.31,.303,c.gold,8)
  for(const sign of [-1,1]) {
    portico(m,11.8*sign,.13,12.14,Math.PI,9.68,3,3.68,4.12,true)
    flag(m,11.83*sign,.167,-8.29,9.57,.39,c.oxide)
  }
}
