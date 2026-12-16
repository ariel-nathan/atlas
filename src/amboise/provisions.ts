import {type Masonry,type Rng,tone} from '../buildings/geometry.ts'
import {roof} from '../buildings/details.ts'
import type {AmboiseLayout} from './layout.ts'
import {barrel} from './houses.ts'
import {block,old,chalk,oak,white,pale,slate,iron,royal} from './craft.ts'

// Temporary works equipment. The roll records stone, bricks, slate, timber,
// cartage and hoisting. Their storage arrangement is a visual reconstruction.
function brickPile(m:Masonry,r:Rng,x:number,y:number,z:number,rows:number){
  for(const u of [-1.16,0,1.16])m.box(x+u,y-.63,z,.31,.75,1.63,oak)
  for(let i=0;i<5;i++)m.box(x,y+.12,z+(i-2)*.32,3.24,.104,.307,pale,oak)
  for(let j=0;j<rows;j++){
    // Hollow stacks. Continuous cores and individual visible edge bricks.
    const n=10-(j===rows-1?2:0)
    const odd=j%2*.13,top=y+.223+j*.123
    m.box(x,top,z,2.47,.116,1.22,0x984732)
    for(let k=0;k<n;k++)for(const side of [-1,1]){
      const tint=tone(r.pick([0xa85838,0xc16849,0xa64a36,0xb86a45]),r.range(.91,1.1))
      m.box(x+(k-4.5)*.304+odd,top,z+side*.62,.297,.117,.316,tint,tone(tint,.72))
    }
    for(let k=0;k<3;k++)for(const side of [-1,1]){
      m.box(x+side*1.365+odd,top,z+(k-1)*.312,.302,.117,.302,r.pick([0xb56b41,0xba6749,0xaa5936]))
    }
  }
}
function sawpit(m:Masonry,r:Rng,x:number,z:number,scale:number){
  m.at(x,0,z,.14,()=>{
    for(const u of [-1.51,1.51]){
      for(const side of [-1,1])m.beam([u,-.52,side*.79],[u,1.16,-side*.19],.177,oak)
      m.box(u,.54,0,.2,.13,1.22,oak)
    }
    for(let k=-1;k<=1;k++)m.box(.18*k,.961,k*.29,6.23*scale,.164,.278,tone(pale,r.range(.88,1.12)),oak)
    m.box(-.8,1.13,.03,.47,.041,.053,oak)
    m.box(-1.04,1.13,.03,.098,.12,.152,iron)
    for(let i=0;i<30;i++){
      m.box(r.range(-2,2),.028,r.range(-1.2,1.4),r.range(.084,.48),.024,.038,pale)
    }
  })
}
function cover(m:Masonry,r:Rng,bays:number,brick:boolean){
  const w=bays*3.62
  m.box(0,-.95,0,w+.4,1.04,5.75,0x9e845d,old)
  for(let i=0;i<=bays;i++){
    const x=(i-bays*.5)*3.62
    for(const v of [-1,1]){
      block(m,x,-1.43,2.49*v,.53,1.81,.53,old)
      m.box(x,.33,2.49*v,.236,3.58,.236,oak)
      m.beam([x,3.64,2.66*v],[x,5.93,0],.17,oak)
      m.beam([x,2.79,2.49*v],[x,3.78,1.62*v],.14,oak)
      if(i>0)m.beam([x,2.68,2.49*v],[x-.83,3.73,2.49*v],.145,oak)
      if(i<bays)m.beam([x,2.68,2.49*v],[x+.83,3.73,2.49*v],.145,oak)
    }
    m.box(x,3.65,0,.24,.216,5.38,oak)
    if(i===bays)continue
    for(let j=0;j<11;j++)m.box(x+.18+j*.324,.09,-2.51,.31,3.59,.126,tone(pale,r.range(.8,.99)),oak)
    m.beam([x,.41,-2.32],[x+3.62,3.51,-2.32],.133,oak)
    if(brick&&i%2===0)brickPile(m,r,x+1.68,.1,.01,5+i)
    else if(i%2===0)for(let j=0;j<8;j++)barrel(m,x+.5+(j%4)*.8,.08,1.08-Math.floor(j/4)*.83,1)
    else for(let j=0;j<25;j++){
      const y=.1+Math.floor(j/5)*.217
      m.box(x+.54+(j%5)*.624,y,.21,.607,.203,1.26,tone(chalk,r.range(.83,1.05)),old)
    }
  }
  for(const s of [-1,1])m.box(0,3.75,2.5*s,w+.37,.2,.2,oak)
  m.at(0,0,0,Math.PI*.5,()=>roof(m,{...royal,roof:brick?0x8b593e:0x645646},r,5.32,w,3.86,2.26,0,.32))
}
function rockBench(m:Masonry,r:Rng){
  for(const s of [-1,1]){
    block(m,1.53*s,-.52,0,.58,1.32,1.05,old)
    m.box(1.5*s,.78,0,.61,.16,1.14,oak)
  }
  m.box(0,.91,0,4.41,.13,1.02,pale,oak)
  block(m,-.6,1.04,0,1.27,.65,.88,chalk)
  m.box(.76,1.04,0,.35,.12,.16,oak)
  m.drum(.93,1.06,0,.153,.12,.153,0x654937,8)
  m.box(1.34,1.04,.16,.061,.056,.42,iron)
  for(let j=0;j<21;j++)m.drum(r.range(-2.6,2.6),-.1,r.range(.6,1.4),r.range(.04,.147),r.range(.13,.31),.024,white,5)
}

export function supplies(m:Masonry,l:AmboiseLayout,r:Rng){
  const rest=(x:number,z:number,a:number,draw:()=>void)=>m.at(x,l.height(x,z),z,a,draw)
  // Occupy some of the outer bailey with low, open carpentry and stone
  // shelters, without importing permanent ranges from a later plan.
  rest(228,-37,2.98,()=>cover(m,r,5,true))
  rest(258,-35,-1.79,()=>cover(m,r,4,false))
  rest(288,-108,1.32,()=>cover(m,r,3,true))
  rest(221,-47,-.19,()=>sawpit(m,r,0,0,1))
  rest(230,-45,-.19,()=>rockBench(m,r))
  rest(250,-48,.28,()=>brickPile(m,r,0,0,0,9))
  rest(187,-76,-.9,()=>rockBench(m,r))
  rest(166,-77,.31,()=>sawpit(m,r,0,0,1.3))
  rest(198,-102,.25,()=>rockBench(m,r))
  rest(137,-150,.53,()=>brickPile(m,r,0,0,0,10))
  rest(145,-150,.57,()=>rockBench(m,r))
  rest(176,-20,-.14,()=>sawpit(m,r,0,0,1.26))
  rest(201,-54,.07,()=>{
    // Stacked slate raised off the earth on boards.
    for(let k=0;k<6;k++){
      const x=(k%3)*1.04,z=Math.floor(k/3)*1.01
      m.box(x,-.4,z,.92,.58,.93,oak)
      for(let j=0;j<18;j++)m.box(x,.18+j*.042,z,r.range(.78,.89),.04,.86,tone(slate,r.range(.82,1.28)))
    }
  })
  // Split logs with square-cut beams high enough above soil to season.
  for(const [x,z,a] of [[243,-32,.3],[280,-114,1.26],[161,-75,-.4],[213,-52,.14],[107,-151,.48]]){
    rest(x,z,a,()=>{
      for(const sign of [-1,1])m.box(sign*2.28,-.57,0,.42,.83,2.6,oak)
      for(let j=0;j<24;j++)m.box(r.range(-.43,.43),.25+Math.floor(j/6)*.272,(j%6-2.5)*.39,r.range(7.7,8.36),.263,.363,tone(pale,r.range(.76,1.12)),oak)
    })
  }
}