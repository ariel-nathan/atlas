import type {V3} from '../../../mesh.ts'
import type {Point} from '../../types.ts'
import {type M,ash,bay,block,cream,dome,drum,panel,pi,ring,sand,shade,stone} from './masonry.ts'

// Wilson's environs plate, east end slightly broader and farther south.
// The shared renderer supplies one horizontal surface within this shoreline.
export const mamillaShore:Point[]=[[-1025,-140],[-936,-134],[-941,-75],[-1030,-83]]
export const mamillaStop:Point=[-986,-75]
export const kubakiyyaStop:Point=[-891.6,-166.3]

const damp=[0x726e50,0x756b4f,0x67684f,0x7d735a,0x625f46]
const exposed=[0xa99a81,0xb9a487,0xb7a588,0xc1af93,0xbbaa8e,0xab977d,0xc5b49b]
const crown=[0xd1bf9f,0xdbc9ac,0xc7b495,0xc2af90,0xd4c5a5,0xb7a384]

function pattern(seed:number){
  let n=seed
  return ()=>((n=Math.imul(n,1664525)+1013904223)>>>0)/4294967296
}
type Draw=()=>number
const pick=(r:Draw,palette:number[])=>palette[Math.floor(palette.length*r())]

/** Local x runs clockwise around each wall, positive z towards the water.
 * Terminate each course on the angle bisectors even where the two short
 * ends of the surveyed quadrilateral have different lengths. */
function side(i:number) {
  const a=mamillaShore[i],b=mamillaShore[(i+1)%4]
  const unit=(u:Point,v:Point):Point=>{
    const length=Math.hypot(v[0]-u[0],v[1]-u[1])
    return [(v[0]-u[0])/length,(v[1]-u[1])/length]
  }
  const length=Math.hypot(b[0]-a[0],b[1]-a[1])
  const [tx,tz]=unit(a,b)
  const miter=([x,z]:Point)=>(tz*x-tx*z)/(1+tx*x+tz*z)
  const lo=miter(unit(mamillaShore[(i+3)%4],a))
  const hi=miter(unit(b,mamillaShore[(i+2)%4]))
  const point=(u:number,y:number,z:number):V3=>[u-length*.5+z*(lo+(hi-lo)*u/length),y,z]
  return {length,point,yaw:Math.atan2(-tz,tx),
    x:(a[0]+b[0])*.5-mamillaStop[0],z:(a[1]+b[1])*.5-mamillaStop[1]}
}

type Wall=ReturnType<typeof side>
const face=(y:number)=>.28-.239*y

/** Render the exposed three metres of the approximately six-metre basin.
 * A dark, continuous bed of mortar closes every joint. Course colours
 * change at the splash line and the top stones have individual profiles. */
function wall(m:M,{point:p,length:w}:Wall,r:Draw){
  m.material=14
  const high=2.79
  m.quad(p(0,-.5,face(-.5)),p(w,-.5,face(-.5)),p(w,high,face(high)),p(0,high,face(high)),0x83745e)
  const levels=[-.13,.37,.78,1.21,1.59,2.02,2.42,high]
  for(let j=1;j<levels.length;j++){
    const low=levels[j-1]+.012,top=levels[j]-.012
    for(let x=0;x<w-.08;){
      let end=x+.68+r()*.94
      if(w-end<.52)end=w
      const left=x+.017,right=end-.017
      const out=.023+r()*.032
      const shade=pick(r,j===1||(j===2&&Math.sin(.8*x)>.79)?damp:exposed)
      const a=p(left,low,face(low)+out),b=p(right,low,face(low)+out)
      const c=p(right,top,face(top)+out),d=p(left,top,face(top)+out)
      m.quad(a,b,c,d,shade)
      // A worn arris on scattered projecting stones.
      if(r()<.33)m.quad(d,c,p(right,top+.012,face(top)),p(left,top+.012,face(top)),shade)
      x=end
    }
  }
  // Small remnants of several repairs sit over the coursed stone.
  for(let x=.35;x<w-3;){
    const span=Math.min(w-x-.2,1.5+r()*6.7),base=.29+r()*1.16
    const size=.53+r()*.72
    const plaster=pick(r,[0x9f937c,0xa89b81,0xaea48e,0xc0ab8c])
    const patch=(t:number,v:number)=>{
      const y=base+v*size
      return p(x+span*t,y,face(y)+.074)
    }
    const centre=patch(.5,.5)
    const points=[patch(0,.41),patch(.1,.15),patch(.28,.21),patch(.33,.025),patch(.64,.09),
      patch(.7,.24),patch(.93,.22),patch(1,.66),patch(.82,.74),patch(.69,.98),
      patch(.51,.94),patch(.43,.79),patch(.16,.95),patch(.12,.57)]
    for(let j=0;j<points.length;j++)m.tri(centre,points[j],points[(j+1)%points.length],plaster)
    x+=span+1.7+r()*5.3
  }
  // The cap is a rough walkway. Short losses reveal the bedding beneath.
  m.quad(p(0,high,face(high)),p(w,high,face(high)),p(w,high,-2.8),p(0,high,-2.8),0x9e896a)
  for(let x=0;x<w-.1;){
    let end=x+1.07+r()*1.25
    if(w-end<.63)end=w
    const top=r()<.054?2.836:2.96+r()*.074
    const z=-.205-r()*.068,back=-1.42-r()*.37
    const a=p(x+.017,top,z),b=p(end-.017,top,z),c=p(end-.017,top,back),d=p(x+.017,top,back)
    const col=pick(r,crown)
    m.quad(a,b,c,d,col)
    m.quad(p(x+.017,2.716,z),p(end-.017,2.716,z),b,a,col)
    m.quad(d,c,p(end-.017,high,back),p(x+.017,high,back),ash)
    m.quad(a,d,p(x+.017,high,back),p(x+.017,2.716,z),ash)
    m.quad(b,p(end-.017,2.716,z),p(end-.017,high,back),c,ash)
    x=end
  }
}


/** Salzmann's 1854 view shows broad projections against the eastern wall.
 * Wilson counts three reinforced sides. Their spacing here is approximate. */
function buttress(m:M,x:number,w:number,h:number,r:Draw){
  const slope=(y:number)=>1.32-.332*y
  const half=(y:number)=>w*.5-.096*y
  const corner=(s:number,y:number):V3=>[x+s*half(y),y,slope(y)]
  const foot=(s:number,y:number):V3=>[x+s*half(y),y,face(y)-.19]
  const top=h-.17
  m.quad(corner(-1,-.27),corner(1,-.27),corner(1,top),corner(-1,top),0x827962)
  m.quad(foot(-1,-.27),corner(-1,-.27),corner(-1,top),foot(-1,top),0x948269)
  m.quad(corner(1,-.27),foot(1,-.27),foot(1,top),corner(1,top),0xa89173)
  const rows=Math.ceil(top/.52)
  for(let i=0;i<rows;i++){
    const y=i*top/rows+.012,b=(i+1)*top/rows-.012
    const middle=(-.25+r()*.5)*w
    for(const s of [-1,1]){
      const tile=(h:number,outer:boolean):V3=>[x+(outer?s*(half(h)-.005):middle+s*.017),h,slope(h)+.036]
      m.quad(tile(y,s<0),tile(y,s>0),tile(b,s>0),tile(b,s<0),pick(r,i?exposed:damp))
    }
  }
  m.box(x,h-.088,(slope(top)+face(top))*.5,2*half(top)+.14,.191,.99,stone)
}

/** Two worn flights descend along the short ends from the south.
 * Widths follow McGarvey. Only traces remain at the north corners. */
function steps(m:M,w:number,end:number,width:number,r:Draw){
  const top=3.01
  for(let i=0;i<16;i++){
    const h=top-.198*i,span=width-.142*r()
    const x=end*(w*.5+.455-(i+.5)*.347)
    const z=face(h)+span*.5-.11
    const col=pick(r,i>12?damp:crown)
    m.box(x,(h-.37)*.5,z,.347,h+.37,span,col)
    if(i<15)m.box(x-end*.105,h-.036,z,.161,.099,span+.025,col+0x050502)
  }
  for(let i=0;i<4;i++){
    const h=2.69-i*.23-r()*.125
    const x=-end*(w*.5-.23-i*.41)
    m.box(x,(h-.15)*.5,.18+r()*.11,.47,h+.15,1.3-i*.11,pick(r,exposed))
  }
}

// Shallow, irregular flakes at the waterline. Their positions are inferred.
function detritus(m:M,x:number,z:number,r:Draw){
  const w=.16+r()*.63,d=.25+r()*.52
  const y=.153+r()*.29
  const tip:V3=[x+w*(r()-.5),y,z+d*(r()-.5)]
  const corners:V3[]=[[x-w,.025,z-.31*d],[x-w*.32,-.02,z+d],[x+w*.64,-.02,z+.66*d],
    [x+w,.034,z-d*.4],[x-.07,.012,z-d]]
  const color=pick(r,[ash,0x80704f,0x998264,0x93866e,sand])
  for(let i=0;i<corners.length;i++)m.tri(tip,corners[i],corners[(i+1)%corners.length],color)
}


/** Earthen bank over the renderer's level basin margin. Keep a dirt shelf
 * behind the rim. Each end uses the same profile so the four faces meet. */
function bank(m:M,{point:p,length:w}:Wall,r:Draw){
  m.material=0
  const detail=pattern(Math.floor(98731*w))
  const count=Math.ceil(w/3.8)
  const section=(i:number)=>{
    const amount=i===count||i===0?0:1
    const off=()=>amount*(r()-.5)
    const px=i*w/count
    return [p(px,2.818,-1.25),p(px,2.786+off()*.027,-2.8+off()),
      p(px,2.664+off()*.071,-6.82+off()*.9),p(px,1.925+off()*.57,-8.67+off()),
      p(px,.488+off()*.29,-11.48+off()*2.08),p(px,-.627,-13.84+off()*1.44)]
  }
  let prev=section(0)
  const soil=[0xad9674,0xb5a07d,0xaf9a77,0xb59d79,0xb7a17f]
  for(let i=1;i<=count;i++){
    const next=section(i)
    for(let j=1;j<next.length;j++){
      const base=pick(r,soil)
      m.tri(prev[j-1],next[j-1],next[j],base)
      m.tri(prev[j-1],next[j],prev[j],base)
      // Scatter a few weeds and pieces of limestone on the bank. Sample
      // the actual bank triangles so they stay rooted on the irregular slope.
      if((j===3||j===4)&&detail()>.44){
        const a=prev[j-1],b=next[j-1],c=next[j]
        const u=.04+detail()*.36,v=.14+detail()*.41
        const sample=(k:number)=>a[k]*(1-u-v)+b[k]*u+c[k]*v
        const x=sample(0),y=sample(1),z=sample(2)
        if(detail()<.4)m.box(x,y-.042,z,.26+detail()*.51,.247,.391,ash,detail(),-.28)
        else for(let t=0;t<9;t++){
          const angle=t*2.4,dx=Math.cos(angle),dz=Math.sin(angle)
          const h=.212+.295*detail(),d=.138+detail()*.394
          const tip:V3=[x+d*dx,y+h,z+d*dz]
          const left:V3=[x-.092*dz,y-.11,z+.092*dx]
          const right:V3=[x+.092*dz,y-.11,z-.092*dx]
          const color=pick(detail,[0x807d4d,0x696744,0x97914e,0xb2a060,0xa4935c])
          m.tri(left,right,tip,color)
          m.tri(right,left,tip,color)
        }
      }
    }
    prev=next
  }
}

/** Low slabs, occasional stepped monuments and paired uprights. These
 * stand for groups visible in the 1854 photograph. Positions are inferred. */
function memorial(m:M,r:Draw,style:number,foot=.39){
  const w=1.75+r()*.41,d=.71+r()*.28
  const stone=pick(r,crown)
  m.box(0,.153-foot*.5,0,w+.16,foot,d+.13,ash)
  if(style===0){
    m.box(0,.18,0,w,.153,d,stone)
    if(r()>.54)m.box(-w*.37,.351,0,.21,.31,d*.57,sand)
    return
  }
  m.box(0,.242,0,w,.214,d,sand)
  const high=style===3?.84:.25+r()*.17
  m.box(0,.328+high*.5,0,w-.172,high,d-.16,stone)
  m.box(0,.38+high,0,w-.052,.137,d-.03,pick(r,crown))
  const height=.403+high
  for(const end of [-1,1]){
    const x=end*(w*.5-.234),h=end<0?.58+r()*.22:.25+r()*.19
    const cap=style===1?.13:.21
    m.box(x,height+h*.5,0,.185,h,.322,cream)
    if(style===2&&end<0)m.cylinder(x,height+h+.085,0,.119,.24,.23,8,stone)
    else m.sphere(x,height+h,0,.098,cap,.161,cream,6)
  }
}

function burialGround(m:M,i:number,r:Draw,yaw:number){
  const clusters=[
    [-40,-36.9,-33.5,-14.8,-11,4.3,7.4,10.63,30,33.1,36.45,39.4],
    [-23,-20,-18,-3.9,-2,14.8,17.4,22.5],
    [-36,-32.2,-26.8,-23.5,-13.5,13,16.2,30.2,33.27,36.7],
    [-21.5,-19.2,-17.45,-14.8,-6.3,-4.32,3.3,5.67,7.55,10.3,20,22.35],
  ]
  m.material=14
  for(const [j,x] of clusters[i].entries()){
    const tall=(i===3&&j===3)||(i===2&&j===7)
    const z=-3.54-2.02*r()
    m.push(x,2.716,z,-yaw+.25+(r()-.5)*.24)
    memorial(m,r,tall?3:r()>.42?0:r()>.67?2:1)
    m.pop()
  }
  // Break up the shelf with lower clusters of stones and old spalls.
  // Offset these groups toward the foot of the bank on its flatter sides.
  if(i===2||i===1){
    const xStart=i===2?-38:-19
    for(let j=0;j<5;j++){
      const x=xStart+3.08*j+.3*r()
      m.push(x,0,-13.74-.95*r(),-yaw+.24+r()*.16)
      memorial(m,r,j===1?1:0)
      m.pop()
    }
  }
  for(let j=0;j<23;j++){
    m.material=0
    const x=clusters[i][Math.floor(r()*clusters[i].length)]-1.33+r()*2.49
    const z=-5.99-r()*.29
    const color=pick(r,[ash,sand,0xa08d71,0x927d64,0xa39674])
    m.box(x,2.709,z,.19+r()*.38,.11+r()*.14,.14+r()*.29,color,r()*2,r()*.32,r()*.31)
  }
}

export function mamilla(m:M){
  const previous=m.material
  for(let i=0;i<4;i++){
    const frame=side(i),r=pattern((i+31)*681233)
    const {length:w,yaw}=frame
    m.push(frame.x,0,frame.z,yaw)
    wall(m,frame,r)
    if(i!==0){
      const count=i===2?6:4
      for(let j=0;j<count;j++){
        const position=(j+.5)*w/count-w*.5
        buttress(m,position,2.52+r()*.56,2.22+r()*.61,r)
      }
    }
    if(i===1)steps(m,w,1,7*.3048,r)
    if(i===3)steps(m,w,-1,5.5*.3048,r)
    m.material=0
    for(const x of [-w*.374,w*.148,w*.408]){
      for(let j=0;j<6;j++)detritus(m,x+(r()-.5)*3.96,.42+r(),r)
    }
    bank(m,frame,r)
    burialGround(m,i,r,yaw)
    m.pop()
  }
  m.material=previous
}

/** Wilson's small hachured square by the cemetery track. The northern
 * arch and its suspended supports follow Clermont-Ganneau's period view. */
export function kubakiyya(m:M){
  const original=m.material,r=pattern(1289)
  m.push(0,0,0,.36)
  block(m,0,-1.15,0,6.31,1.25,6.27,ash)
  block(m,0,.09,.4,6.08,3.99,5.24,stone)
  m.push(0,0,0,pi)
  // A recessed doorway within the projecting arch. No modern barrier.
  panel(m,0,.093,2.242,1.14,1.88,shade)
  for(const s of [-1,1]){
    block(m,s*.655,.1,2.34,.18,1.98,.222,cream)
    block(m,s*2.193,.068,2.639,1.694,4.03,.864,stone)
    block(m,s*1.455,1.977,3.155,.352,.163,.372,cream)
    block(m,s*1.455,1.876,3.135,.253,.122,.25,sand)
    m.cylinder(s*1.455,1.791,3.116,.15,.074,.204,8,cream)
    m.cylinder(s*1.455,1.605,3.116,.074,.091,.19,8,sand)
  }
  block(m,0,1.942,2.37,1.56,.266,.294,cream)
  for(const s of [-1,1])for(let j=0;j<9;j++){
    const y=.118+.433*j
    const x=s*(2.207+.115*Math.sin(1.23*j))
    panel(m,x,y,3.087,1.119+.09*Math.sin(2*j),.41,j%3===0?0xc3b195:0xcfbea1)
  }
  m.push(0,0,2.64)
  bay(m,2.7,2.088,1.49,4.096,.876,stone,.294,14)
  m.pop()
  ring(m,0,2.088,3.098,2.7,1.49,.162,cream,stone,.294,16)
  ring(m,0,2.088,3.117,3.022,1.658,.083,sand,ash,.294,16)
  ring(m,0,2.088,3.15,3.164,1.73,.086,cream,cream,.294,16)
  // The worn right corner and low stonework against it.
  for(let j=0;j<8;j++){
    const y=.096+.418*j
    block(m,3.071+(7-j)*.074,y,2.852,.516+r()*.15,.407,.78+r()*.24,pick(r,exposed))
  }
  m.pop()
  for(const s of [-1,1]){
    // Two barred lights in the opposite wall.
    const x=s*1.47
    panel(m,x,.79,3.047,.862,1.327,shade)
    block(m,x,.634,3.067,1.19,.151,.171,cream)
    block(m,x,2.114,3.07,1.324,.214,.16,sand)
    for(let i=-1;i<=1;i++)m.box(x+i*.221,1.452,3.081,.037,1.33,.037,0x554e42)
    for(let i=1;i<5;i++)m.box(x,.787+i*.264,3.086,.872,.032,.029,0x5a5349)
    m.push(s*3.04,0,0,s*pi/2)
    for(let y=.185;y<3.9;y+=.455){
      for(let j=0;j<5;j++){
        const x=(j-2)*1.14
        if(r()<.63)panel(m,x,y,.025,.98+r()*.13,.42,pick(r,exposed))
      }
    }
    m.pop()
  }
  drum(m,4.045,.567,3.012,sand,8)
  drum(m,4.589,.142,3.066,stone,8)
  drum(m,4.692,.148,2.782,cream,20)
  m.material=14
  dome(m,4.815,2.629,2.859,stone,28,9,()=>pick(r,[0xcdbfa8,0xd6c5a9,0xccb99c,0xd5c3a6,0xc9b697]))
  for(const [x,z,t,rise] of [[-5.95,-1.86,2,0],[-6,.11,0,0],[-5.81,2.086,0,0],
    [.125,5.19,2,0],[3.36,5.45,1,.21],[5.794,.432,0,.24]]){
    m.push(x,rise,z,.033)
    memorial(m,r,t)
    m.pop()
  }
  m.pop()
  // Groups on the descending ground between the tomb and the pool. The
  // third ordinate fits the local terrain relative to the mausoleum door.
  const groups=[
    [-921,-143,-4.05,2],[-921.5,-145.3,-3.85,0],
    [-905,-158,.69,0],[-908,-156.3,.96,0],[-909.4,-154.2,.92,0],
    [-908.1,-151.7,.57,0],[-904.4,-153.8,.51,0],[-903,-151.5,.79,0],
    [-892,-153.2,.88,0],[-892.4,-150.9,1.18,0],[-895.2,-151.8,.97,0],
    [-889.3,-150.7,1.32,0],[-890.6,-147.7,1.21,0],
    [-901,-141.3,.37,0],[-903.8,-140.5,-.06,1],[-905,-136.7,-.48,0],
    [-904.2,-134.1,-.55,0],[-907.1,-131.2,-1.13,0],[-903.5,-131.9,-.59,1],
    [-909.7,-136.6,-1.12,0],[-912,-119,-2.37,2],[-912.4,-117.3,-2.48,0],
    [-912.2,-114.9,-2.52,0],[-909,-119.5,-1.84,0],[-908.2,-116.4,-1.89,0],
    [-904.4,-118.1,-1.44,1],
  ]
  for(const [x,z,rise,form] of groups){
    m.push(x-kubakiyyaStop[0],rise,z-kubakiyyaStop[1],.236+r()*.119)
    memorial(m,r,form,.636)
    m.pop()
  }
  m.material=original
}
