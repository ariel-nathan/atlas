import {
  type M, bay, block, dome, drum, faces, facets, light, panel, recess, ring,
  ash, cream, pane, sand, shade, stone, timber, umber, pi
} from './masonry.ts'

/** McDonald 32a and Pierotti VII both show stepped stonework, paired
 * finials and a rectangular lintel set inside the pointed surround. */
function crest(m:M,w:number,y:number,paired:boolean) {
  const n=Math.round(w/2.16)
  for(let i=0;i<n;i++){
    const x=((i+.5)/n-.5)*w
    block(m,x,y,0,1.53,.81,.76,stone)
    if(i%2&&i!==n-1)block(m,x,y+.81,0,.79,.46,.73,sand)
    else for(const s of paired?[-1,1]:[i?1:-1]){
      const shift=paired?.32:.45
      block(m,x+s*shift,y+.81,0,.46,.16,.51,cream)
      m.cylinder(x+s*shift,y+1.2,0,.14,.31,.44,6,stone)
      m.cylinder(x+s*shift,y+1.5,0,.035,.15,.21,6,sand)
    }
  }
}

function roundel(m:M,x:number,y:number) {
  m.push(x,y,.034,0,pi/2)
  m.cylinder(0,.023,0,.29,.31,.074,12,ash)
  m.cylinder(0,.081,0,.22,.24,.062,8,cream)
  m.cylinder(0,.126,0,.13,.14,.049,6,umber)
  m.pop()
}

export function damascus(m:M) {
  m.push(0,0,0,-2.425)
  for(const s of [-1,1]){
    m.push(s*11.78,0,.46)
    block(m,0,-3.6,0,7.69,16.95,12.28,stone)
    faces(m,7.69,12.28,(i,w)=>{
      if(i===2)return
      crest(m,w,13.29,false)
      for(const u of [-.24,.24])roundel(m,w*u,5.9)
      roundel(m,0,10.58)
    })
    m.pop()
    block(m,s*5.11,-2.72,-2.5,5.69,15.21,6.4,stone)
    m.push(0,0,.71)
    for(const x of [3.92,6.21]){
      roundel(m,x*s,6.43)
      roundel(m,x*s,10.24)
    }
    // Small projected stone ornaments above the circular motifs.
    const x=s*3.55
    block(m,x,10.92,.31,1.16,1.92,.82,sand)
    for(const i of [-1,0,1])block(m,x+.39*i,10.51,.26,.21,.43,.65,ash)
    m.cylinder(x,13.08,.32,.32,.82,.58,4,cream,pi/4)
    m.pop()
  }
  m.push(0,0,-2.5)
  bay(m,4.53,4.44,3.15,12.49,6.4,stone,.44,16)
  m.pop()
  ring(m,0,4.44,.74,4.53,3.15,.27,sand,cream,.44,24)
  ring(m,0,4.44,.76,5.08,3.42,.11,ash,ash,.44,24)
  ring(m,0,4.44,.775,5.31,3.55,.12,cream,cream,.44,24)
  for(const sign of [-1,1]){
    block(m,2.11*sign,-1.24,-1.1,.36,5.81,2.28,cream)
    block(m,1.92*sign,4.02,-1.06,.41,.47,2.14,stone)
  }
  block(m,0,4.35,-1,4.56,.78,2.12,cream)
  recess(m,0,5.12,.079,4.64,2.94,ash,.52,2.81,16)
  ring(m,0,5.17,.112,3.71,.71,.15,cream,sand,.64,10)
  block(m,0,8.25,.77,2.02,3.73,.42,sand)
  panel(m,0,8.61,1.01,1.74,3.11,cream)
  panel(m,0,8.89,1.03,1.13,2.24,ash)
  panel(m,0,9.11,1.05,.79,1.83,shade)
  for(let i=-2;i<=2;i++)block(m,i*.37,11.75,1.13,.18,.35,.57,umber)
  block(m,0,12.1,1,2.41,.15,.78,cream)
  crest(m,15.49,12.49,true)
  m.push(0,0,-5.41,pi)
  crest(m,15.49,12.49,false)
  ring(m,0,4.44,.32,4.53,3.15,.33,cream,sand)
  m.pop()
  m.pop()
}

/** The south elevation with a single low dome during restoration, 28b. */
export function anne(m:M) {
  m.push(0,0,0,.375)
  block(m,-2,-2.45,0,33.82,12.75,21.21,stone)
  block(m,-2,10.27,0,34.16,.29,21.48,cream)
  block(m,-2,10.51,0,33.8,3.94,9.31,cream)
  block(m,-2,14.43,0,34.03,.28,9.55,stone)
  for(const s of [-1,1]){
    m.push(-2,0,10.61*s,s>0?0:pi)
    for(let i=0;i<4;i++){
      const x=(i-1.5)*8.4
      light(m,x,5.18,0,1.36,2.72,cream,pane,.43,true)
      light(m,x,11.25,-5.95,1.15,2.65,stone,pane,.44)
      block(m,x+3.88,-1.68,.21,1.02,11.84,.81,stone)
    }
    m.pop()
  }
  for(const i of [-1,0,1]){
    const r=i?3.05:4.83,h=i?10.28:14.46
    m.push(14.01,0,i*7.49)
    drum(m,-2.5,h+2.5,r,stone,8)
    drum(m,h,.26,r+.15,cream,8)
    facets(m,8,r*Math.cos(pi/8),j=>{
      if(j>0&&j<4)light(m,0,h*.52,0,1.04,2.84,cream,pane,.45)
    })
    m.pop()
  }
  m.push(9.04,0,0)
  drum(m,14.6,2.28,4.59,stone,12)
  facets(m,12,4.59*Math.cos(pi/12),i=>{
    if(i%3===0)recess(m,0,15,.037,.67,1.4,shade)
  })
  dome(m,16.84,4.45,3.24,ash,18,5)
  m.pop()
  m.push(-18.93,0,0,-pi/2)
  for(const s of [-1,1]){
    block(m,s*4.72,-1.43,.22,1.1,15.84,.9,cream)
    light(m,s*7.25,5.14,0,1.12,2.72,cream,pane,.46)
  }
  recess(m,0,-.41,.044,3.7,5.91,ash,.51)
  panel(m,0,-.42,.071,2.46,3.87,timber)
  panel(m,0,3.72,.084,2.08,.56,sand)
  for(let i=0;i<3;i++)ring(m,0,3.25,.064+.011*i,3.7+i*.58,2.26+i*.29,.28,i===1?ash:cream)
  light(m,0,9.07,0,1.77,4.08,stone,pane,.29,true)
  m.pop()
  m.pop()
}

/** A limestone gable, tall paired lights and a shallow east projection.
 * The small Anglican church is keyed as number 66 on Wilson's sheet. */
export function christChurch(m:M) {
  m.push(0,0,0,-.03)
  const roof=0x83756b
  block(m,-1.5,-2.08,0,20.9,11.56,10,cream)
  block(m,-1.5,9.46,0,21.1,.21,10.35,stone)
  for(const s of [-1,1]){
    const x1=s>0?-12.13:9.17,x2=s>0?9.17:-12.13
    m.quad([x1,9.59,s*5.22],[x2,9.59,s*5.22],[x2,12.84,0],[x1,12.84,0],roof)
    m.push(-1.51,0,s*5,s===1?0:pi)
    for(let j=-2;j<=2;j++){
      const x=j*4.1
      light(m,x,2.35,0,1.64,5.77,stone,0x4b555c,.69)
      ring(m,x,7.13,.071,1.83,1.24,.21,cream,sand,.65)
      panel(m,x,2.42,.069,.099,4.63,cream)
      panel(m,x,5.59,.074,1.65,.095,cream)
      block(m,x+1.91,-.54,.09,.45,9.11,.71,stone)
      block(m,x+1.91,-.81,.38,.51,4.91,.54,sand)
    }
    m.pop()
    m.push(s*10.46-1.5,0,0,s*pi/2)
    m.tri([-5.12,9.65,0],[5.12,9.65,0],[0,12.97,0],stone)
    light(m,0,5.29,0,2.61,4.96,cream,pane,.62,true)
    recess(m,0,-.31,.052,2.59,4.6,timber,.55)
    ring(m,0,2.72,.092,2.63,1.59,.27,stone,cream,.59)
    m.pop()
  }
  m.push(7.36,0,0)
  drum(m,-1.52,10.71,4.75,cream,8)
  drum(m,9.12,.38,4.88,stone,8)
  m.cylinder(0,10.29,0,.09,4.86,1.64,8,roof,pi/8)
  facets(m,8,4.75*Math.cos(pi/8),i=>{
    if(i>0&&i<4)light(m,0,2.08,0,1.79,5.73,stone,pane,.61,true)
  })
  m.pop()
  m.pop()
}

/** Common rectangular lintel, set behind a taller relieving arch. */
function lintel(m:M,w:number,h:number,opening:number,spring:number,rise:number,depth:number,
                turn=0) {
  if(turn){
    const t=1.66
    m.push(0,0,(depth-t)/2)
    lintel(m,w,h,opening,spring,rise,t)
    m.pop()
    block(m,0,-2.6,-(depth-t)/2,w,h+2.6,t,stone)
    block(m,-turn*(w-t)/2,-2.6,0,t,h+2.6,depth-2*t,stone)
    m.push(turn*(w-t)/2,0,0,turn*pi/2)
    lintel(m,depth-t*2,h,4.16,3.65,2.25,t)
    m.pop()
    block(m,0,6.76,0,w,h-6.61,depth-.07,cream)
    return
  }
  bay(m,opening,spring,rise,h,depth,stone,.47,14)
  const z=depth/2
  for(const s of [-1,1]){
    const pier=(w-opening)/2
    block(m,(pier+opening)*.5*s,-2.85,0,pier,h+2.85,depth,stone)
    block(m,s*(opening/2-.16),-1.39,-.22,.37,spring+1.39,depth-.86,cream)
    m.box(s*(opening/2+.14),spring,z,.55,.21,.37,cream)
  }
  block(m,0,spring-.15,-.28,opening,.54,depth-.82,cream)
  recess(m,0,spring+.36,z-.67,opening+.1,rise-.16,sand,.47,rise-.18,14)
  ring(m,0,spring,z+.042,opening,rise,.22,cream,sand,.47,14)
  ring(m,0,spring,z+.066,opening+.45,rise+.21,.21,cream,cream,.47,14)
  block(m,0,h-.04,0,w+.15,.18,depth+.18,cream)
}

export function zion(m:M) {
  m.push(0,0,0,-.32)
  lintel(m,15.1,11.36,4.12,4.42,2.5,9.42,1)
  m.push(0,0,4.71)
  for(const s of [-1,1]){
    const x=s*4.81
    recess(m,x,1.17,.052,1.52,2.67,ash,.48)
    recess(m,x,1.21,.078,1.28,2.39,sand,.48)
    for(let j=0;j<3;j++)ring(m,x,2.84,.114+.011*j,1.58+.41*j,1.07+.2*j,.179,j===1?ash:cream,stone,.49)
    for(const [a,b] of [[4.82,4.91],[3.46,6.35],[5.77,8.91]])roundel(m,s*a,b)
    block(m,x,8.61,.08,.77,.14,.51,ash)
    block(m,x,8.75,.16,.77,.14,.73,sand)
    block(m,x,8.89,.27,.78,.16,.91,cream)
  }
  roundel(m,0,8.01)
  crest(m,15.1,11.46,false)
  m.pop()
  m.pop()
}

/** Pairs of small carved felines, reduced to a few planes each. */
function relief(m:M,x:number,y:number,facing:number) {
  const c=0xb19b7e
  m.push(x,y,.079)
  m.box(0,0,0,1.03,.34,.16,c)
  m.box(-.42*facing,.096,0,.23,.41,.19,c)
  m.box(-.53*facing,.29,0,.33,.27,.2,c)
  m.box(-.65*facing,.22,.11,.17,.11,.11,ash)
  for(const s of [-1,1]){
    m.box(.4*s*facing,-.229,0,.14,.32,.14,c,0,0,-.24*facing)
    m.box((.4*s-.12)*facing,-.38,0,.24,.13,.16,c)
  }
  m.beam([.49*facing,.09,0],[.67*facing,.33,0],.09,c)
  m.beam([.67*facing,.33,0],[.47*facing,.42,0],.095,c)
  m.pop()
}

export function lions(m:M) {
  m.push(0,0,0,pi/2+.1)
  lintel(m,15.21,10.43,4.11,4.21,2.37,9.84,-1)
  m.push(0,0,4.92)
  for(const s of [-1,1]){
    relief(m,3.33*s,5.31,s)
    relief(m,4.99*s,5.31,s)
    roundel(m,6.07*s,5.29)
    roundel(m,6.07*s,7.26)
    roundel(m,1.54*s,7.2)
  }
  block(m,0,7.59,.2,2.52,.26,.8,cream)
  block(m,0,7.83,.35,1.99,1.73,.85,sand)
  for(let i=0;i<4;i++)block(m,(i-1.5)*.53,7.17,.19,.27,.43,.51,ash)
  m.tri([-1.17,9.54,.81],[1.17,9.54,.81],[0,10.26,.81],stone)
  m.push(0,0,-.35)
  crest(m,15.18,10.51,false)
  m.pop()
  m.pop()
  m.pop()
}

export function dung(m:M) {
  m.push(0,0,0,.149)
  m.push(0,0,-.51,pi)
  lintel(m,7.95,8.42,2.65,2.87,1.58,2.13)
  light(m,0,5.49,1.09,.93,1.41,cream,shade,.44,true)
  m.pop()
  // A small outer block is present on the original sheet and in the
  // historical views discussed by de Tarragon, figures 3 and 6–10.
  block(m,0,-2.12,4.96,6.12,10.63,1.3,sand)
  block(m,2.42,-2.13,2.57,1.27,10.64,3.55,stone)
  block(m,0,4.68,2.68,6.13,3.87,3.71,stone)
  block(m,0,8.51,3.16,6.32,.21,5.11,cream)
  light(m,0,5.38,5.62,1.17,1.7,stone,shade,.37)
  m.push(-2.44,0,2.57,-pi/2)
  lintel(m,3.53,8.54,2.34,2.78,1.4,1.24)
  m.pop()
  m.pop()
}
