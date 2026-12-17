import {type Plot,type Masonry,type Rng,tone} from '../buildings/geometry.ts'
import type {Style} from '../buildings/style.ts'
import {buildDwelling} from '../buildings/homes.ts'
import {door,roof} from '../buildings/details.ts'
import {buildRoyal} from './royal.ts'
import {block,casement,old,slate,chalk,oak,pale,iron,royal} from './craft.ts'

export function barrel(m:Masonry,x:number,y:number,z:number,scale=1){
  const w=.32*scale
  m.drum(x,y,z,w*.86,.46*scale,w,0x97663b,9,0x624432)
  m.drum(x,y+.46*scale,z,w,.44*scale,w*.86,0xb38353,9,0x96683f)
  for(const l of [.13,.47,.78]){
    const radius=w*(l===.47?1.014:.924)
    m.drum(x,y+l*scale,z,radius,.041*scale,radius,iron,9)
  }
}
function stall(m:Masonry,r:Rng,x:number,z:number,colour:number){
  m.at(x,0,z,0,()=>{
    for(const sign of [-1,1]){
      for(const t of [-1,1])m.box(sign*1.13,-.79,t*.77,.085,t===1?2.95:3.56,.085,oak)
      m.beam([sign*1.13,2.18,.83],[sign*1.13,2.8,-.84],.085,oak)
    }
    for(let j=0;j<5;j++){
      const left=-1.27+.508*j,right=left+.507
      const paint=tone(j===1||j===3?colour:0xd7c8a5,r.range(.96,1.03))
      m.face([left,2.11,.99],[right,2.11,.99],[right,2.84,-.92],[left,2.84,-.92],paint)
      m.panel((left+right)/2,1.92,.99,.505,.205,paint,tone(paint,.84))
    }
    m.box(0,-.68,.45,2.39,1.4,.76,0xb08751,oak)
    for(let j=-1;j<=1;j++){
      const color=r.pick([0x993f2d,0xce993c,0x687335,0x94502a,0xb79a60,0xa88f40])
      m.box(j*.74,.71,.48,.71,.086,.65,oak)
      for(let i=0;i<8;i++)m.drum(j*.74+i%4*.16-.24,.78,.29+Math.floor(i/4)*.28,.086,.16,.073,tone(color,r.range(.78,1.24)),5)
    }
    barrel(m,.83,-.22,-.32,.91)
  })
}
function market(m:Masonry,r:Rng){
  for(let i=0;i<5;i++)stall(m,r,(i-2)*2.81,1.18,[0x77453a,0xa7703d,0x5d7271,0x914831,0x88774b][i])
}
function workingYard(m:Masonry,r:Rng,id:string){
  if(id==='port'||id==='lodge'){
    for(const x of [-4.25,-1.42,1.42,4.25])for(const z of [-2.26,2.26]){
      m.box(x,-1.54,z,.178,4.54,.174,oak)
      m.beam([x,3.06,z],[x,2.28,z*.63],.112,pale)
    }
    m.at(0,0,0,Math.PI/2,()=>roof(m,{...royal,roof:0x87614a},r,4.95,9.44,3.14,1.96,0,.31,false))
    m.box(0,-.71,0,9.51,.79,4.84,pale,oak)
    for(let j=-4;j<5;j++)m.box(j,.096,-2.12,.972,1.24,.1,0x936846,oak)
  }
  if(id==='port'){
    for(let i=0;i<9;i++)barrel(m,-4.65+i%5*.72,.08,-1+Math.floor(i/5)*.77,.8+i%3*.1)
  }
  if(id==='stone'||id==='yard'){
    for(const x of [-3.53,0,3.53])for(const z of [-1.33,1.13])m.box(x,-3.3,z,.29,3.3,.38,oak)
    for(let i=-7;i<=7;i++)m.box(i*.56,-.225,0,.547,.19,3.43,0x8d6848,oak)
    m.box(0,-.45,0,8.24,.29,3.22,oak)
  }
  const span=id==='port'?5:9
  for(let j=0;j<4;j++)for(let i=0;i<span-j;i++){
    const x=(id==='port'?1.22:-3.68)+i*.76+j*.29
    block(m,x,-.07+j*.46,id==='port'?-1.17:-.84+r.range(-.064,.062),.72,.44,.82,tone(chalk,r.range(.82,1.12)))
  }
  if(id!=='port')for(let j=0;j<9;j++)m.box(-.34,.02+(j%3)*.17,.62+Math.floor(j/3)*.26,6.52,.137,.22,tone(pale,.92+.04*j),oak)
}
function mill(m:Masonry,r:Rng,s:Style){
  block(m,0,-3.8,0,8.48,4.62,6.93,old)
  m.box(0,.8,0,8.48,4.83,6.93,s.wall,0x98805f)
  m.at(0,.82,3.49,0,()=>{
    for(const x of [-4,-2.4,-.8,.8,2.4,4])m.box(x,0,0,.135,4.87,.12,oak)
    door(m,s,0,0,1.37,2.01)
    for(const x of [-2.69,2.69])casement(m,x,1.73,1.04,1.43,oak)
  })
  m.at(0,0,0,Math.PI*.5,()=>roof(m,s,r,7,8.74,5.67,4.2,0,.23))
}
export function amboiseBuilding(m:Masonry,p:Plot,s:Style,r:Rng,smoke:(x:number,y:number,z:number)=>void,id?:string){
  if(id&&buildRoyal(m,p,r,id))return
  if(id==='market'){market(m,r);return}
  if(id==='port'||id==='lodge'||id==='stone'||id==='yard'){workingYard(m,r,id);return}
  const near=Math.hypot(p.x,p.z)<215
  s.region='touraine'
  s.form='gable'
  s.framed=r.next()<(near?.76:.54)
  s.wood=r.pick([0x5e4632,0x75523b,0x774734,0x5a3b30,0x654636])
  s.stone=r.pick([0xbcaa8e,0xb4a185,0xc6b291])
  s.wall=r.pick([0xe5d4b1,0xece0c8,0xd5bc93,0xc8aa83,0xefdfbc,0xf0e0c7,0xdfccaa])
  s.shutter=r.pick([0x784c3b,0x5f6758,0x5d5344,0x766243,0x795045])
  s.roof=r.pick([0x865240,0x9c5c40,0x97563b,0x754f42,0x924f39,0x886058,0x965f4e,0x776353,0x5a6068,0x485465,0x675852])
  if(id==='mill'){mill(m,r,s);return}
  if(id==='council'||id==='store')s.roof=slate
  const kind=id==='clerk'||id==='store'?'home':id==='council'?'workshop':p.kind
  buildDwelling(m,{...p,kind},s,r,smoke)
  if(near&&r.next()<.51)barrel(m,p.w*.33,-.12,p.d*.5+.36,r.range(.73,1.03))
}
