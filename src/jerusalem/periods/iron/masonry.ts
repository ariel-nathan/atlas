import type {MeshBuilder, V3} from '../../../mesh.ts'

export type Builder = MeshBuilder
export const E = Math.PI/2, W = -E, N = Math.PI
export const stone = [0xbba283,0xd1b998,0xcbb291,0xbca589,0xd4c1a4,0xb9a38f,0xc6ad8d]
export const flint = [0x94836d,0xa28d79,0xb29b80,0xb59b7f,0xbca788,0xa9957c,0xbda993]
export const timber=0x66432c, shade=0x392f2a, cream=0xd8c4a1, clay=0xb49b7b, plaster=0xe0cfad

// The same physical landmarks must have identical joints after a date switch.
export function samples(seed:number){
  return ()=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    return seed/4294967296
  }
}

export function block(m:Builder,x:number,base:number,z:number,w:number,h:number,d:number,
                      color:number,yaw=0,material=14){
  m.material=material
  m.box(x,base+h/2,z,w,h,d,color,yaw)
}

// A lightly battered face. The back of each stone is let into the backing wall.
// Joints wander horizontally and vertically. One indexed quad per exposed bevel.
export function courses(m:Builder,width:number,height:number,seed:number,
                        rowHeight=.49,length=.97,batter=0,palette=stone){
  const rand=samples(seed),rows=Math.max(1,Math.round(height/rowHeight)),rise=height/rows
  m.material=14
  for(let r=0;r<rows;r++){
    const y=r*rise+.012,t=(r+1)*rise-.012
    const u=(height-y)*batter,v=(height-t)*batter
    const count=Math.max(1,Math.round(width/length+rand()-.5))
    let prev=-width/2
    for(let j=1;j<=count;j++){
      const end=j===count?width/2:width*((j+rand()*.54-.27)/count-.5)
      const a=prev+.012,b=end-.012,c=palette[Math.floor(rand()*palette.length)]
      const inset=Math.min((b-a)*.1,.05),relief=.025+rand()*.064
      const p:V3=[a,y,u+relief],q:V3=[b,y,u+relief]
      const s:V3=[a+inset*rand(),t-rand()*.034,v+relief],f:V3=[b-inset*rand(),t-rand()*.034,v+relief]
      const l:V3=[a,y,u-.007],k:V3=[a,t,v-.007],e:V3=[b,t,v-.007],g:V3=[b,y,u-.007]
      m.quad(p,q,f,s,c).quad(s,f,e,k,c).quad(l,p,s,k,c).quad(q,g,e,f,c)
      prev=end
    }
  }
}

// A band of irregular limestone facing, on the side looking towards +Z.
export function band(m:Builder,x:number,y:number,z:number,w:number,h:number,yaw:number,seed:number){
  m.push(x,y,z,yaw)
  courses(m,w,h,seed)
  m.pop()
}

export function steps(m:Builder,x:number,y:number,z:number,w:number,rise:number,
                      n:number,run:number,yaw=0){
  m.push(x,y,z,yaw)
  for(let i=0;i<n;i++){
    const t=rise*(n-i)/n
    block(m,0,-.14,(i+.5)*run,w,t+.14,run+.005,stone[(i+3)%stone.length])
    block(m,0,t-.068,(i+.57)*run,w+.025,.071,run+.05,cream)
  }
  m.pop()
}

// Flat earth over timber. The beam tips project beyond the wall and stop
// below a low rim. A shallow gutter discharges over the back edge.
export function roof(m:Builder,w:number,d:number,y:number,rim:number,tint=clay){
  block(m,0,y-.28,0,w+.14,.13,d+.16,timber,0,0)
  const count=Math.max(3,Math.floor(w/.84))
  for(let i=0;i<count;i++){
    const x=w*((i+.5)/count-.5)
    block(m,x,y-.29,0,.175,.19,d+.44,0x8c6040,0,0)
  }
  block(m,0,y-.15,0,w+.25,.15,d+.27,tint,0,0)
  if(rim<=0)return
  for(const sign of [-1,1]){
    block(m,sign*(w/2-.095),y,0,.24,rim,d+.04,0xcbb490)
    block(m,0,y,sign*(d/2-.09),w-.43,rim+.021,.23,cream)
  }
  block(m,w*.28,y+.03,-d*.5-.23,.31,.17,.81,0xad9274)
  block(m,w*.28,y+.118,-d*.5-.46,.15,.09,.54,0x635842)
}

export function post(m:Builder,x:number,y:number,z:number,r:number,h:number,paint=timber){
  m.material=14
  m.cylinder(x,y+.13,z,r*1.27,r*1.39,.26,10,cream)
  m.material=0
  m.cylinder(x,y+(h+.04)/2,z,r*.86,r,h-.44,10,paint)
  m.cylinder(x,y+h-.27,z,r*1.2,r*.89,.17,10,0x95683d)
  block(m,x,y+h-.19,z,r*2.87,.19,r*2.44,0x74472b,0,0)
}

// A real setback keeps the doorway in shade in a low oblique view.
export function door(m:Builder,w:number,h:number,depth:number){
  block(m,0,0,-depth,w+.06,h,.08,shade,0,0)
  const boards=Math.ceil(w/.23)
  for(let i=0;i<boards;i++){
    const x=((i+.5)/boards-.5)*w
    block(m,x,.04,-depth+.061,w/boards-.016,h-.075,.09,
      [0x674430,0x7c5436,0x704832,0x784f34][i%4],0,0)
  }
  for(const sign of [-1,1]){
    block(m,sign*(w+.19)*.5,0,-depth/2+.024,.19,h,depth+.09,0xd0ba9a)
    for(const f of [.21,.75]){
      block(m,sign*w/4,h*f,-depth+.12,w*.46,.115,.07,0x4a3529,0,0)
    }
  }
  block(m,0,h,0,w+.89,.23,.42,timber,0,0)
  block(m,0,-.055,.12,w+.49,.11,.52,stone[1])
}

export function slot(m:Builder,x:number,y:number,z:number,w:number,h:number,yaw=0){
  m.push(x,y,z,yaw)
  block(m,0,0,.018,w,h,.048,shade,0,0)
  for(const sign of [-1,1])block(m,sign*(w/2+.039),-.04,.058,.085,h+.06,.125,0xb49979)
  block(m,0,-.094,.088,w+.25,.095,.18,cream)
  block(m,0,h,.081,w+.27,.12,.18,timber,0,0)
  if(w>.74)block(m,0,.002,.069,.085,h,.11,0x775237,0,0)
  m.pop()
}

export function room(m:Builder,x:number,base:number,z:number,w:number,d:number,h:number,
                     yaw=0,tint=0xcab28e,seed=20,sharedRoof=false){
  m.push(x,base,z,yaw)
  const gap=1.13,wing=(w-gap)*.5,f=d/2
  block(m,0,-.55,-.25,w,h+.34,d-.5,tint)
  block(m,0,-.54,f-.25,w,.54,.5,flint[2])
  block(m,0,2.15,f-.25,w,h-2.36,.5,tint)
  for(const sign of [-1,1]){
    const c=sign*(w+gap)*.25
    block(m,c,0,f-.25,wing,2.15,.5,tint)
    band(m,c,0,f,wing,.78,0,seed+(sign+1))
    if(w>4.4)slot(m,c*1.12,1.78,f,.54,.46)
  }
  m.push(0,0,f)
  door(m,gap,2.15,.43)
  m.pop()
  if(!sharedRoof)roof(m,w,d,h,.31,stone[seed%stone.length])
  m.pop()
}

// Fieldstone paving in patches, allowing the bedding to show between slabs.
export function pave(m:Builder,x:number,y:number,z:number,w:number,d:number,seed:number,scale=.78){
  const rand=samples(seed)
  const nx=Math.max(1,Math.round(w/scale)),nz=Math.max(1,Math.round(d/(scale*.8)))
  m.material=14
  for(let i=0;i<nz;i++){
    const p=z+d*(i/nz-.5)+.016,q=z+d*((i+1)/nz-.5)-.016
    let l=x-w/2
    for(let j=1;j<=nx;j++){
      const r=x+w*((j+(j===nx?0:rand()*.58-.29))/nx-.5),t=y+.009+rand()*.009
      m.quad([l+.02,t,q],[r-.024,t,q],[r-.01,t,p],[l+.015,t,p],stone[Math.floor(rand()*7)])
      l=r
    }
  }
}

export function jar(m:Builder,x:number,y:number,z:number,k=1,c=0xac6843){
  m.material=0
  const ring=(a:number,b:number,r:number,s:number,col:number)=>
    m.cylinder(x,y+(a+b)/2*k,z,s*k,r*k,(b-a)*k,9,col)
  ring(0,.4,.092,.227,c)
  ring(.4,.575,.227,.109,c)
  ring(.575,.661,.109,.084,c)
  ring(.66,.703,.109,.106,0xc58455)
  ring(.701,.706,.075,.075,shade)
  for(const s of [-1,1]){
    const a=x+k*.245*s
    m.beam([x+k*.123*s,y+k*.55,z],[a,y+k*.54,z],.04*k,c)
    m.beam([a,y+k*.54,z],[x+k*.205*s,y+k*.35,z],.04*k,c)
  }
}
