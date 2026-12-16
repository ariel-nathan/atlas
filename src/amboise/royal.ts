import {type Masonry,type Plot,type Rng,tone} from '../buildings/geometry.ts'
import {arch,door,roof} from '../buildings/details.ts'
import {casement,archBay,scaffold,block,palace,spire,royal,white,old,chalk,glass,oak,pale} from './craft.ts'
import {saintHubert,church} from './chapels.ts'

function piles(m:Masonry,r:Rng,x:number,y:number,z:number,width:number,count:number){
  for(let i=0;i<count;i++){
    const row=Math.floor(i/width)
    m.box(x+(i%width)*.77+(row%2)*.16,y+row*.335,z+r.range(-.12,.12),.74,.33,r.range(.36,.56),tone(chalk,r.range(.89,1.06)),old)
  }
}
function tower(m:Masonry,r:Rng){
  // An incomplete cylinder at the Petit Fort, open to the sky. The course
  // count and staging are explicitly marked as inferred in the field guide.
  const radius=10.61
  for(let j=0;j<28;j++){
    const theta=j*Math.PI/14
    m.at(Math.sin(theta)*radius*.883,0,Math.cos(theta)*radius*.883,theta,()=>{
      const h=5.15+(j>11&&j<23?1.49:j>6?.58:0)
      block(m,0,-2,0,2.34,h+2,2.45,0xe2d8bb)
      if(j%3===0)block(m,0,h,.57,2.21,.38,.65)
      if(j%4===0)arch(m,0,1.22,1.246,.65,2.1,glass)
    })
  }
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6
    m.at(10.73*Math.sin(a),0,10.73*Math.cos(a),a,()=>scaffold(m,5.74,4.67))
  }
  m.at(-3,0,13,.02,()=>piles(m,r,0,0,0,5,14))
}
function gate(m:Masonry,r:Rng){
  for(const s of [-1,1]){
    block(m,2.75*s,-3.5,0,1.74,6.42,5.84,0xb4a386,0x8a755d)
    for(let i=0;i<6;i++)block(m,s*2.16,.48*i,0,.49,.446,6.1,0xd2c1a7)
  }
  archBay(m,3.88,2.88,1.83,5.25,5.84)
  block(m,0,5.24,0,7.22,4.18,5.84,0xd2bfa1)
  block(m,0,5.17,0,7.46,.18,5.99,white)
  for(const yaw of [0,Math.PI])m.at(0,0,0,yaw,()=>{
    m.at(0,0,2.92,0,()=>casement(m,0,6.32,1.05,1.85))
    m.at(0,5.33,3.04,0,()=>scaffold(m,7.35,4.26))
  })
  for(let j=-3;j<=3;j++){
    m.box(j,9.46,0,.115,.15,6.34,oak)
    if(j<0||j===3)block(m,j,9.42,-2.41,.98,.54,.81)
  }
  m.drum(-3.4,0,-1.94,1.21,9.52,1.08,0xc2b399,12,old)
  spire(m,-3.4,9.52,-1.94,1.29,3.5)
  piles(m,r,-3.3,9.48,2.5,5,9)
}
function oldResidence(m:Masonry,r:Rng){
  // The courtyard west of the dividing ditch, in the frame of map 4.
  m.at(-20.1,0,5.64,1.49,()=>palace(m,r,28.2,7.21,7.58,5.2,royal,false))
  m.at(1.65,0,27.22,-.49,()=>palace(m,r,42.3,7.97,9.8,6.3))
  m.at(26.08,0,11.68,1.44,()=>palace(m,r,46.1,10.66,10.48,7.53))
  m.at(15.99,0,-11.35,.129,()=>palace(m,r,19.3,8.11,10.26,5.84))
  m.at(-9.8,0,-9.38,.14,()=>{
    block(m,0,0,0,28,5.6,6.11)
    block(m,0,5.47,0,28.43,.33,6.52,white)
    m.box(0,5.76,0,27.6,.24,6.1,0xbea889)
    for(const s of [-1,1]){
      m.at(0,0,s*3.05,s===1?0:Math.PI,()=>{
        for(let j=-4;j<=4;j++){
          arch(m,j*3,.41,.045,2.08,4.17,old)
          arch(m,j*3,.48,.083,1.81,3.94,0x534635)
          block(m,j*3,5.89,.06,.32,1.17,.32,white)
        }
        block(m,0,6.97,0,28,.14,.28,white)
      })
    }
  })
  for(const [x,z,radius,height] of [[-15,20,2.5,10.64],[20,-7.5,2.4,11],[20,27,2.32,11.71],[8,-4.99,2.04,10]]){
    m.material=14;m.drum(x,-1,z,radius,height,radius,chalk,12,old);m.material=0
    spire(m,x,height-1,z,radius+.18,radius*2.6)
  }
}
function terrace(m:Masonry,r:Rng,p:Plot){
  block(m,0,-2.41,1.59,p.w,2.31,p.d-1.24,old,0x8c785a)
  m.at(-17,-.11,14.2,0,()=>scaffold(m,13,3.56))
  m.at(0,.52,1.49,0,()=>{
    const zones=[-19,-3,13]
    for(let i=0;i<3;i++){
      const x=zones[i]
      m.box(x,-.83,-1,14.92,.41,19.7,0x806143)
      for(const side of [-1,1])m.box(x+side*7.4,-1,0,.29,.8,20.22,0xcab690)
      m.box(x,-1,10,14.81,.71,.37,0xdacda4)
      for(let j=0;j<14;j++)m.drum(x+r.range(-6,6),-.61,r.range(-9.9,9.9),r.range(.34,1.36),r.range(.31,1.67),.22,r.pick([0x887254,0x907053,0x9b7f5d]),7,0x735038)
    }
    for(let i=0;i<25;i++)m.box((i%5)*.31+23,-.69+Math.floor(i/5)*.23,0,.27,.204,6.7,pale,oak)
    piles(m,r,-13,-.46,9.57,9,27)
    // One stone pillar is recorded in October. A dressed shaft sits on
    // trestles without presuming that a gallery was completed here.
    m.at(3,-.61,11.73,0,()=>{
      for(const x of [-.91,.91]){
        m.box(x,-.61,0,.38,1.14,1.54,oak)
        for(const s of [-1,1])m.box(x,.51,.39*s,.39,.22,.25,pale)
      }
      m.beam([-1.47,.92,0],[1.36,.92,0],.77,white)
      for(const x of [-1.58,1.49]){
        block(m,x,.41,0,.31,1.02,1.04)
        block(m,x*.88,.45,0,.13,.95,.96,white)
      }
      m.box(0,.55,0,2.67,.057,.83,old)
    })
  })
}
export function buildRoyal(m:Masonry,p:Plot,r:Rng,id:string){
  switch(id){
    case 'parish':case 'denis':case 'collegiate':church(m,p,r,id);return true
    case 'chapel':saintHubert(m,r);return true
    case 'gate':gate(m,r);return true
    case 'minimes':tower(m,r);return true
    case 'keep':oldResidence(m,r);return true
    case 'hall':{
      palace(m,r,p.w,p.d,13.75,10.26)
      m.at(-19.12,0,-.02,0,()=>palace(m,r,7.5,14.2,15,8.42))
      m.at(6.41,0,p.d*.52,0,()=>{
        m.material=14;m.drum(0,0,0,3.38,14.6,3.33,chalk,8,old);m.material=0
        spire(m,0,14.6,0,3.51,8.1,8)
        for(let j=0;j<3;j++)arch(m,0,1.2+j*4.2,3.33,.74,2.49,glass,true)
      })
      m.at(0,0,-p.d*.54,Math.PI,()=>scaffold(m,22,10.4))
      return true
    }
    case 'virtues':{
      palace(m,r,p.w,p.d,11.9,8.52,royal,true,false)
      m.at(0,-1,p.d*.5+.33,0,()=>scaffold(m,42,12.77))
      for(const s of [-1,1]){
        m.at(21.5*s,0,4,0,()=>{
          m.drum(0,0,0,2.74,12.73,2.72,chalk,10,old)
          block(m,0,12.57,0,4,.44,4)
        })
      }
      return true
    }
    case 'garconnet':{
      m.material=14
      m.drum(0,-1.41,0,5.29,26.58,4.94,chalk,20,0xa59479)
      for(const y of [7.11,17.25,23.63,25])m.drum(0,y,0,5.16,.31,5.22,white,20,old)
      m.material=0
      for(let j=0;j<10;j++){
        const a=j*Math.PI/5
        m.at(Math.sin(a)*4.99,0,Math.cos(a)*4.99,a,()=>{
          for(let i=0;i<3;i++)arch(m,0,3.2+i*7,.089,.85,2.74,glass)
          block(m,0,25.13,0,3.32,.87,.44)
        })
      }
      m.at(0,.22,5.15,0,()=>door(m,royal,0,0,1.8,3.3,true))
      return true
    }
    case 'lions':{
      for(const s of [-1,1]){
        block(m,s*4.1,-4,0,4.3,12.7,8.4)
        m.drum(s*5.13,-3.2,3.6,2.65,13.69,2.5,chalk,12,old)
        spire(m,s*5.13,10.49,3.6,2.83,5.8)
      }
      archBay(m,4,2.59,2.6,7.2,8.45)
      m.at(0,7.1,0,0,()=>roof(m,royal,r,11.3,8.33,1.54,4.93,2.2,.35))
      return true
    }
    case 'garden':terrace(m,r,p);return true
    default:return false
  }
}
