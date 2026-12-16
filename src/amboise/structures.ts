import {Masonry,Rng,tone} from '../buildings/geometry.ts'
import type {Point} from '../layout.ts'
import {clamp,mix,smooth} from '../math.ts'
import {arch,door} from '../buildings/details.ts'
import {amasse,outerWater,climb,timberCrossing,stoneCrossing,oldChannel,grid,linePoint,castle,townWall,oldWall,riverWall,distToLine} from './plan.ts'
import {type AmboiseLayout,deck} from './layout.ts'
import {archBay,block,palace,royal,white,old,chalk,oak,pale,slate,iron,spire,scaffold} from './craft.ts'
import {hit,rect} from './streets.ts'
import {barrel} from './houses.ts'
import {supplies} from './provisions.ts'

function crossing(m:Masonry,bridge:Point[],r:Rng){
  const a=bridge[0],b=bridge[1],stone=bridge===stoneCrossing
  const dx=b[0]-a[0],dz=b[1]-a[1]
  const length=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx)
  const bays=stone?13:23, unit=length/bays
  m.at(a[0],0,a[1],yaw,()=>{
    for(let j=0;j<bays;j++){
      const left=unit*j,right=left+unit,h=deck(bridge,(j+.5)/bays)
      m.at(left+unit*.5,0,0,0,()=>{
        if(stone){
          const span=unit-2.46
          archBay(m,span,1.43,h-2.97,h-.29,5.48)
          block(m,unit*.5,-.59,0,2.54,h+.36,5.83,0xc4b397,0x827660)
          m.box(0,h-.33,0,unit+.025,.33,5.68,0xaf977b,old)
          for(const sign of [-1,1]){
            block(m,0,h-.02,sign*2.67,unit+.01,.73,.34,0xd2c3a6)
            m.box(0,h+.7,sign*2.67,unit+.015,.126,.45,0xe2d5b8)
            m.at(unit*.5,0,sign*2.66,Math.PI*.25,()=>{
              block(m,0,-.45,0,1.91,h-.78,1.91,0xb09b7d,0x7b7364)
              m.taper(0,h-1.23,0,2.1,2.1,1.09,.11,.13,0xbbae97)
            })
          }
          if(j===0)block(m,-unit*.5,0,0,2.56,h-.24,6)
        }else{
          for(const sign of [-1,0,1]){
            const z=sign*2.27
            m.drum(unit*.5,-.82,z,.236,h+.38,.187,oak,8,0x453c2c)
            m.box(0,h-.47,z,unit+.08,.27,.26,0x76583c)
            m.beam([unit*.5,2,z],[unit*.07,h-.41,z],.19,pale)
            m.beam([-unit*.5,2,z],[unit*.08,h-.39,z],.19,oak)
          }
          for(let i=0;i<24;i++)m.box((i-11.5)*unit/24,h-.2,0,unit/24-.007,.21,5.18,tone(pale,r.range(.88,1.03)),oak)
          for(const sign of [-1,1]){
            for(let i=0;i<4;i++)m.box((i-1.5)*unit/4,h-.15,sign*2.48,.14,1.21,.14,oak)
            m.box(0,h+.89,sign*2.48,unit,.12,.165,oak)
            m.box(0,h+.41,sign*2.48,unit,.08,.14,pale)
          }
        }
      })
    }
  })
}

function smallBridges(m:Masonry,l:AmboiseLayout,r:Rng){
  for(const {x,z,span,w,angle,central} of l.channels){
    m.at(x,6.213,z,angle,()=>{
      const n=Math.ceil(span/.38)
      if(central){
        archBay(m,span,-1.97,1.52,0,w+.3,11)
        m.box(0,-.091,0,span,.105,w,0x9c896d)
      }else{
        for(let j=0;j<n;j++)m.box(((j+.5)/n-.5)*span,-.14,0,span/n-.006,.149,w,tone(pale,r.range(.82,1.04)),oak)
      }
      for(const sign of [-1,1]){
        m.box(0,-.44,sign*w*.42,span,.32,.31,oak)
        for(let j=-2;j<=2;j++)m.box(sign*span*.39,-3.27,j*w*.237,.22,3.11,.23,oak,0x503522)
        if(!central){
          for(const j of [-1,0,1])m.box(j*span*.34,-.12,sign*w*.47,.115,1.08,.14,oak)
          m.box(0,.84,sign*w*.47,span*.71,.105,.115,oak)
        }
      }
    })
  }
}

function platform(m:Masonry,l:AmboiseLayout,r:Rng){
  const top=(x:number,z:number)=>31.68+Math.max(0,x-137)*.029+smooth(240,329,x)*Math.max(0,l.height(x,z)-35.1)
  for(let i=1;i<castle.length;i++){
    const a=castle[i-1],b=castle[i],dx=b[0]-a[0],dz=b[1]-a[1]
    const length=Math.hypot(dx,dz),theta=Math.atan2(-dz,dx)
    const bays=Math.ceil(length/6.4)
    for(let j=0;j<bays;j++){
      const x=a[0]+dx*(j+.5)/bays,z=a[1]+dz*(j+.5)/bays
      if(x>302&&Math.abs(z+78)<5.72)continue
      const h=top(x,z)
      m.at(x,h,z,theta,()=>{
        const span=length/bays+.32
        block(m,0,-27,0,span,27,4.32,tone(0xd5c6aa,r.range(.96,1.04)),0x8f806c)
        for(const y of [-19,-8.1,-1.85,-.31]){
          block(m,0,y,0,span+.06,.21,4.76,0xd9caab,0xb29c7d)
        }
        block(m,0,-.24,-1.66,span+.05,1.2,.95,0xcbbca1)
        block(m,0,.95,-1.66,span+.11,.21,1.05,white)
        if(j%3===0&&x<284){
          block(m,0,-26,-2.14,1.39,24.58,1.73,0xc8b99b,0x8e7b5c)
          m.taper(0,-1.45,-2.14,1.49,1.79,1.08,1,.24,white,old)
          m.at(0,0,-2.25,Math.PI,()=>{
            for(const s of [-1,1])arch(m,s*1.52,-6.45,.03,.49,1.62,0x564c42)
          })
        }
      })
    }
  }
  // The raised entry climbs up from the southern street below the chapel.
  const a=grid(78,-40.5),b=grid(116,-35.5)
  m.at(a[0],0,a[1],-.13,()=>{
    for(let i=0;i<46;i++){
      const t=i/46,h=8.9+t*9.9
      block(m,i*.85,4,0,.86,h-4,4.42,0xcebc9f)
      block(m,i*.85,h,-1.93,.86,.83,.44)
      block(m,i*.85,h,1.93,.86,.83,.44)
      block(m,i*.85,h+.83,1.93,.88,.105,.55,white)
    }
  })
  m.at(b[0],17.8,b[1],-.13,()=>{
    for(const s of [-1,1])block(m,2.69*s,-7.21,0,1.77,10.1,5.15)
    archBay(m,3.72,2.4,1.87,6.4,5.11)
    block(m,0,6.35,0,7.28,1.43,5.17)
  })
  // Workshops, stores and yard activity in the baile.
  m.at(258,35.26,-93,.26,()=>palace(m,r,19.9,8.12,7.12,5.37,royal,false))
  // Garden scaffolds share the base of the terrace in royal.ts.
  for(const [x,z] of [[161,-85],[206,-73],[195,-54],[279,-95],[238,-47],[261,-66],[132,-72]]){
    m.at(x,l.height(x,z),z,r.range(-.43,.4),()=>{
      for(let j=0;j<6;j++)barrel(m,j%3*.74,-.13,Math.floor(j/3)*.79,.92)
      for(let j=0;j<15;j++)m.box(4.4,.04+(j%3)*.174,Math.floor(j/3)*.31,3.47,.16,.22,tone(pale,r.range(.83,1.1)),oak)
    })
  }
  for(const [x,z] of [[193,-48],[159,-127],[197,-113]]){
    m.at(x,l.height(x,z),z,-.42,()=>{
      m.box(0,0,0,.29,11.53,.3,oak)
      for(const sign of [-1,1])m.beam([0,5.73,0],[2*sign,0,1.3],.2,pale)
      m.box(1.58,10.17,0,8.8,.23,.2,pale)
      m.beam([-1.71,9.77,0],[2.4,10.16,0],.18,oak)
      m.beam([0,7.3,0],[4.7,10.28,0],.145,oak)
      m.beam([5.56,10.2,0],[5.56,3.1,0],.043,iron)
      m.box(5.56,2.89,0,1.49,.13,1.07,oak)
      m.box(5.56,3,0,.94,.56,.76,chalk)
    })
  }
}

function lowerWalls(m:Masonry,l:AmboiseLayout){
  const edges=l.streets.flatMap(s=>s.points.slice(1).map((b,i)=>[s.points[i],b] as const))
  for(const line of [oldWall,townWall,riverWall]){
    const high=line===riverWall?4.12:5.54
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)
      const angle=Math.atan2(-dz,dx),pieces=Math.ceil(length/1.95)
      const step=length/pieces
      for(let j=0;j<pieces;j++){
        const t=(j+.5)/pieces,x=a[0]+t*dx,z=a[1]+t*dz
        if(Math.hypot(x,z)<5||edges.some(([u,v])=>linePoint(x,z,u,v).d<12.5))continue
        if(l.plots.some(p=>hit(p,rect(x,z,step,1.5,angle))))continue
        const h=l.height(x,z)
        if(h<2.3||h>16.2||oldChannel(x,z)<.1)continue
        m.at(x,h,z,angle,()=>{
          block(m,0,-1.34,0,step+.15,high+1.37,1.39,0xb7a587,0x87745d)
          block(m,0,high-.22,0,step+.17,.24,1.51,0xdac8a5)
          block(m,0,high,0,1.21,.78,1.19,0xc4b08c)
        })
      }
    }
  }
}

export function civilWorks(l:AmboiseLayout) {
  const m=new Masonry(200000),r=new Rng(15027)
  crossing(m,stoneCrossing,r);crossing(m,timberCrossing,r)
  smallBridges(m,l,r)
  platform(m,l,r)
  lowerWalls(m,l)
  highRoad(m,r)
  landing(m,r)
  supplies(m,l,r)
  return m.build()
}


// Worn steps above the Amasse valley, and the approach across the eastern
// ditch. Width, stairs and timberwork are inferred from a modern profile.
function highRoad(m:Masonry,r:Rng){
  for(let j=1;j<=4;j++){
    const a=climb[j-1],b=climb[j],dx=b.p[0]-a.p[0],dz=b.p[1]-a.p[1]
    const slope=b.h-a.h,length=Math.hypot(dx,dz),n=Math.ceil(slope/.2)
    m.at(a.p[0],a.h,a.p[1],Math.atan2(dx,dz),()=>{
      for(let i=0;i<n;i++){
        const h=slope*(i+.5)/n,v=length*(i+.5)/n
        block(m,0,h-.86,v,3.63,1.02,length/n+.016,tone(0xb8a586,r.range(.89,1.10)))
        for(const sign of [-1,1]){
          block(m,sign*1.82,h-1.36,v,.48,2.07,length/n+.03,0xb4a687)
          block(m,sign*1.82,h+.71,v,.54,.11,length/n+.035)
        }
      }
    })
  }
  m.at(316,0,-78.06,0,()=>{
    for(let i=0;i<64;i++){
      const x=i*.447,h=43.95+x*.022
      m.box(x,h-.241,0,.437,.24,5.53,tone(0x997453,r.range(.89,1.15)),oak)
      for(const s of [-1,1]){
        if(i%4===0)m.box(x,h-.76,s*2.62,.185,1.92,.18,oak)
        if(i%14===3){
          m.box(x,34.53,s*1.94,.4,h-35,.4,oak)
          m.beam([x,40.1,s*1.94],[x+2.58,h-.43,s*1.86],.23,pale)
          m.beam([x,40.1,s*1.94],[x-2.58,h-.43,s*1.86],.23,oak)
        }
      }
    }
    for(const s of [-1,1])for(let i=0;i<4;i++){
      const x=i*7.15+3.4,h=43.95+x*.022
      m.box(x,h+1.04,s*2.62,7.18,.16,.17,pale)
      m.box(x,h+.45,s*2.62,7.18,.14,.15,oak)
      m.box(x,h-.65,s*1.95,7.18,.51,.47,oak)
    }
  })
}

// Timber face at the waterline, its short unloading stages set into the bank.
function landing(m:Masonry,r:Rng){
  const yaw=.49
  m.at(116,0,-163,yaw,()=>{
    for(let j=0;j<126;j++){
      const x=(j-62.5)*.428
      m.box(x,1.33,-14.9,.417,.18,7.05,tone(0x94714f,r.range(.88,1.09)),oak)
    }
    for(let j=0;j<=24;j++){
      const x=(j-12)*2.22
      for(const z of [-18.13,-15.6,-12.2]){
        const h=z===-18.13?2.27:1.3
        m.drum(x,-.69,z,.236,h+.76,.206,tone(0x654831,r.range(.9,1.1)),8,0x48311f)
      }
      if(j%3===0){
        m.box(x,1.51,-18.11,1.1,.164,.22,oak)
        for(let i=0;i<3;i++)m.drum(x,1.68+.093*i,-18.13,.249,.079,.249,0xc09563,9)
      }
    }
    for(let k=0;k<8;k++)for(const z of [-18.18,-15.45,-12.63]){
      m.box((k-3.5)*6.75,1.03,z,6.77,.32,.26,oak)
    }
    // Open gaps between the cargo piles give access to the slipway.
    for(const x of [-23,-12,6,21]){
      for(let j=0;j<7;j++)barrel(m,x+j%4*.8,1.51,-14.6-Math.floor(j/4)*.91,r.range(.84,1.1))
    }
    // Stone on the two unloading stages follows the live works ledger.
    for(let j=0;j<26;j++)m.box(-13+j%4*.32,.73+(j%3)*.19,-11.4+Math.floor(j/4)*.33,.3,.18,4.83,pale,oak)
  })
}
