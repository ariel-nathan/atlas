import {ledge,scrub} from './rock.ts'
import type {Builder} from './masonry.ts'
import {E,W,N,block,courses,flint,samples,stone} from './masonry.ts'

function reeds(m:Builder,x:number,y:number,z:number,seed:number){
  const rand=samples(seed)
  m.material=0
  for(let i=0;i<11;i++){
    const dx=rand()-.5,dz=rand()-.5
    m.push(x+dx*.3,y,z+dz*.3,i*1.27)
    const h=.29+rand()*.61
    m.tri([-.049,0,0],[.049,0,0],[dx*.8,h,dz*.63],i%2?0x79814c:0x8a8754)
    m.tri([.049,0,.004],[-.049,0,.004],[dx*.8,h,dz*.63],0x71734a)
    m.pop()
  }
}

// Megalithic courses with broken crests, shown after the partial collapse.
// No functioning earlier passage or second parallel defensive line.
function boulders(m:Builder,x:number,z:number,length:number,depth:number,
                  yaw:number,tiers:number[],seed:number){
  const rand=samples(seed)
  m.push(x,0,z,yaw)
  m.material=14
  block(m,0,-1.48,0,length,1.6,depth,flint[2])
  const n=tiers.length,w=length/n,course=.94
  for(let j=0;j<n;j++){
    const at=(j+.5)*w-length/2
    for(let k=0;k<tiers[j];k++){
      const t=k*course,h=k===tiers[j]-1?course*(.68+rand()*.36):course
      // Deep blocks at the broken edge expose a credible rubble core.
      block(m,at,t-.02,0,w-.017,h+.019,depth-.31,flint[(j+k)%7])
      for(const s of [-1,1]){
        const d=.35+rand()*.3
        m.push(at,t,s*(depth/2-d/2),s>0?0:N)
        block(m,0,0,0,w-.051,h-.046,d,stone[Math.floor(rand()*7)],(rand()-.5)*.075)
        if(rand()<.64)block(m,0,h*.08,d/2,w*.9,h*.78,.081,flint[Math.floor(rand()*7)])
        m.pop()
      }
      if(k!==tiers[j]-1)continue
      const divisions=Math.ceil(depth/1.23)
      for(let i=0;i<divisions;i++){
        ledge(m,at+(rand()-.5)*.54,t+h-.08,(i+.49)*depth/divisions-depth/2,
          w*.63,.18+rand()*.48,.73+rand()*.15,seed*31+j*100+i,flint[Math.floor(rand()*7)])
      }
    }
  }
  m.pop()
}

export function spring(m:Builder){
  // 17 x 16 m outer work. The cave is evoked by a low overhang to the west.
  // The small blue-grey surface remains local to the opening.
  boulders(m,-5.52,0,16,5.96,E,[4,4,5,5,5,4,4,3,2],22)
  boulders(m,5.52,0,16,5.96,E,[1,1,2,2,2,3,4,4,4],7)
  boulders(m,0,-6.51,5.13,2.98,N,[4,4,3],41)
  boulders(m,0,6.51,5.13,2.98,0,[2,1,1],67)
  block(m,0,-.57,0,5.15,.72,10.19,flint[0])
  block(m,-.8,.147,-.04,3.08,.13,6.08,0x476c65,0,15)
  block(m,-2.44,.24,-.68,.31,1.84,2.14,0x393930)
  block(m,-2.15,2.07,-.68,.99,.43,2.98,0x93836c)
  const rand=samples(356)
  // Exposed cave lip and irregular rock shelf above the spring.
  for(let i=0;i<10;i++){
    const z=-7.91+i*1.61
    ledge(m,-9.43,0,z,2.42,2.87+rand()*2.08,2.44,431+i,flint[i%7])
    ledge(m,-10.99,0,z-.42,2.78,1.69+rand()*1.32,2.02,524+i,stone[i%7])
    ledge(m,-4.1,0,z,1.58,1.83+rand()*1.59,1.81,74+i,flint[i%7])
    if(i%3===0)scrub(m,-10.63,2.12,z,.95,531+i)
  }
  ledge(m,-2.31,2.12,-.65,1.37,.68,2.42,194,flint[4])
  for(const x of [-1.91,-.37,1.41])ledge(m,x,.09,4.28,1.31,.62,1.32,Math.round(x*42),stone[3])
  scrub(m,-6.22,0,9.16,1.19,45)
  scrub(m,10.41,0,-6.18,1.01,74)
  for(let j=0;j<80;j++){
    const a=j*2.39,r=Math.sqrt(rand()),k=.21+rand()*.61
    const x=8.87+Math.cos(a)*r*3.98,z=5.06+Math.sin(a)*r*5.6
    if(x<8.57&&z<7.94)continue
    m.material=14
    m.cylinder(x,.19,z,k*.66,k,k*.72,5,flint[j%7],a)
  }
  for(let i=0;i<11;i++){
    m.material=14
    m.cylinder(.72,.275,-2.87+.59*i,.21,.347,.348,6,stone[i%7],i)
  }
  for(let k=0;k<5;k++)reeds(m,.91,.24,k*.54-1.59,92+k)
}

export const damYaw=-.19
export function dam(m:Builder){
  // In section the masonry continues below impounded water. The full eleven
  // metres would be misleading above the modern terrain surface.
  m.push(0,0,0,damYaw)
  const top=3.23,length=41.6
  block(m,.65,top-11,0,8.7,11,length,0x9f876b)
  m.push(5,0,0,E)
  courses(m,length,top,16,.51,1.05,0,stone)
  m.pop()
  // W114's sloping reinforcement lies on the upstream side. A continuous
  // stone backing fills the joints between the projecting courses.
  const half=length/2
  m.material=14
  m.quad([-5,0,-half],[-5,0,half],[-3.7,top,half],[-3.7,top,-half],flint[1])
  m.tri([-5,0,half],[-3.7,0,half],[-3.7,top,half],flint[3])
  m.tri([-5,0,-half],[-3.7,top,-half],[-3.7,0,-half],flint[3])
  m.push(-3.7,0,0,W)
  courses(m,length,top,76,.52,1.17,1.3/top,stone)
  m.pop()
  // Rubble crest between shoulders. No surrounding later stair flights.
  const rand=samples(25)
  for(let i=0;i<8;i++){
    let z=-half
    const x=.65+(i-3.5)*8.7/8
    while(z<half-.001){
      const d=Math.min(.69+rand()*.72,half-z)
      block(m,x,top-.035,z+d/2,1.064,.12+rand()*.092,.968*d,flint[Math.floor(rand()*7)],(rand()-.5)*.048)
      z+=d
    }
  }
  for(const s of [-1,1]){
    block(m,.38,-1.4,s*21.62,10.47,3.74,2.49,flint[3])
    block(m,.64,-1.4,s*23.7,10.83,2.57,2.29,flint[5])
    for(let j=0;j<34;j++){
      const a=j*2.35,r=Math.sqrt(rand())*2.92,k=.23+rand()*.72
      const x=5.91+Math.sin(a)*r,z=s*(21.68+Math.cos(a)*r)
      m.material=14
      m.cylinder(x,.125,z,k*.59,k,k*.95,6,stone[j%7],a)
    }
    for(let i=0;i<12;i++){
      const x=-5.91-rand()*3.42,z=s*(16.5+rand()*6.48)
      reeds(m,x-.71,.025,z-.31,133+i)
      ledge(m,x,0,z,.24+rand()*.74,.23+rand()*.66,.59+rand()*.17,201+i,flint[i%7])
    }
    for(let i=0;i<6;i++)ledge(m,6.19+rand()*.84,0,s*(15+i*1.75),2.21,.77+rand()*1.38,2.15,101+i,stone[i%7])
    scrub(m,7.56,0,s*11.24,1.14,254)
    scrub(m,-6.38,0,s*23.16,.83,322)
  }
  m.pop()
}
