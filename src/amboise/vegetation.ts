import {Masonry,Rng,tone} from '../buildings/geometry.ts'
import type {V} from '../buildings/geometry.ts'
import {oldChannel,castle,inside,distToLine,waterHeight,amasse,outerWater,riverWall,townWall,stoneCrossing,timberCrossing} from './plan.ts'
import type {AmboiseLayout} from './layout.ts'
import type {Field} from '../layout.ts'
import {hit,rect} from './streets.ts'

const {sin,cos,PI,hypot,abs,floor,max}=Math
const palette=[0x7b792d,0x758239,0x748039,0x687730,0x949134,0x8b8837,0xa78836,0xb28738,0x677935,0x90803b,0x667035,0xb25f30,0x838b39,0x777639]
const brown=0x654529

// A low, uneven crown with two interleaved rings, flat lit facets and a darker base.
function crown(m:Masonry,r:Rng,x:number,y:number,z:number,w:number,h:number,col:number,n=7){
  const top:V=[x+w*r.range(-.21,.21),y+h,z+h*r.range(-.055,.055)]
  const base:V=[x,y-h*.81,z]
  const a:V[]=[],b:V[]=[]
  const phase=r.next()*6.28
  for(let i=0;i<n;i++){
    const theta=i*2*PI/n+phase, radius=w*r.range(.83,1.15)
    a.push([x+cos(theta)*radius,y-h*r.range(.04,.44),z+sin(theta)*radius])
    b.push([x+cos(theta+.33)*radius*.79,y+h*r.range(.31,.73),z+sin(theta+.33)*radius*.8])
  }
  m.material=6.09
  for(let i=0;i<n;i++){
    const k=(i+1)%n
    const tint=tone(col,r.range(.89,1.065))
    m.face(a[i],a[k],base,null,tone(tint,.72),tone(tint,.66))
    m.face(a[k],a[i],b[i],b[k],tint,tone(tint,.83))
    m.face(b[k],b[i],top,null,tone(tint,1.1),tint)
  }
  m.material=0
}
function tree(m:Masonry,r:Rng,x:number,y:number,z:number,size:number,slim:boolean,detail:boolean){
  const color=tone(r.pick(palette),r.range(.88,1.1))
  const w=size*(slim?.13:.31),h=size*(slim?.43:.326)
  const trunk=max(.14,.026*size)
  const cy=y+size-h
  m.drum(x,y-.94,z,trunk,size*.71+.96,trunk*.55,0x856040,detail?6:4,brown)
  if(detail){
    const phase=r.next()*6.28
    for(let j=0;j<3;j++){
      const theta=j*2.094+phase
      const u=x+cos(theta)*w*.66,v=z+sin(theta)*w*.62
      const ry=cy-r.range(.05,.31)*h
      m.beam([x,y+size*.26,z],[u,ry,v],trunk*.7,brown)
      crown(m,r,u,ry,v,w*.68,h*.71,tone(color,r.range(.84,1.05)),5)
    }
  }
  crown(m,r,x,cy,z,w,h,color,detail?8:5)
}

function garden(m:Masonry,l:AmboiseLayout,f:Field,r:Rng,index:number){
  const c=cos(f.yaw),s=sin(f.yaw)
  const loc=(x:number,z:number):V=>{
    const u=f.x+c*x+s*z,v=f.z-s*x+c*z
    return [u,l.height(u,v),v]
  }
  const rows=floor(f.w/1.6)
  const crop=index%3===0?0x947042:index%3===1?0x9f9b44:0x7e8843
  const dirt=tone(0x765336,r.range(.93,1.18))
  for(let j=0;j<rows;j++){
    const x0=f.w*(j/rows-.5),x1=x0+f.w/rows
    for(let k=0;k<10;k++){
      const z=f.d*(k/10-.5)
      const a=loc(x0,z),b=loc(x1,z),u=loc(x0,z+f.d*.1),v=loc(x1,z+f.d*.1)
      m.material=4
      const raise=(p:V):V=>[p[0],p[1]+.10,p[2]]
      m.face(raise(a),raise(u),raise(v),raise(b),tone(dirt,r.range(.9,1.02)))
      m.material=0
      const left=loc(x0+.65,z),right=loc(x0+.65,z+f.d*.1)
      const h=index%3===2?.76:.31
      m.beam([left[0],left[1]+h,left[2]],[right[0],right[1]+h,right[2]],.49,tone(crop,r.range(.82,1.13)),h)
      if(index%3===2){
        m.box(left[0],left[1]-.2,left[2],.09,1.32,.09,0x8d6543)
        m.beam([left[0],left[1]+1,left[2]],[right[0],right[1]+1,right[2]],.065,0x8e724f)
      }
    }
  }
  for(const d of [-1,1])for(let i=0;i<2;i++){
    let last:V|undefined
    const count=Math.ceil((i?f.w:f.d)/3)
    for(let j=0;j<=count;j++){
      const [x,y,z]=i?loc(f.w*(j/count-.5),d*f.d*.5):loc(d*f.w*.5,f.d*(j/count-.5))
      m.box(x,y-.31,z,.12,1.36,.12,0x8c6d4a,brown)
      if(last&&!(i===1&&d===1&&abs(j/count-.5)<.12)){
        for(const dy of [.38,.83])m.beam([x,y+dy,z],[last[0],last[1]+dy,last[2]],.09,0x846244)
      }
      last=[x,y,z]
    }
  }
}

export function grow(l:AmboiseLayout){
  const m=new Masonry(425000),r=new Rng(583490)
  const edges=l.streets.flatMap(s=>s.points.slice(1).map((b,j)=>{
    const a=s.points[j],dx=b[0]-a[0],dz=b[1]-a[1]
    return rect((a[0]+b[0])/2,(a[1]+b[1])/2,hypot(dx,dz)+2.1,s.width+.85,Math.atan2(-dz,dx))
  }))
  const clear=[rect(-8,-2,12,6,-.49),...edges,...l.plots,...l.fields,rect(89,-30,136,16,-.14),rect(139,-158,132,33,.48),rect(172,-182,83,35,.54),rect(-410,303,38,59,-1.46)]
  const spacing=new Set<number>()
  function plant(x:number,z:number,size:number,slender=false,important=false){
    if(abs(x)>1660||abs(z)>1660)return
    const y=l.height(x,z),radius=hypot(x,z)
    if(y<waterHeight(x,z)+.69||y<.99||oldChannel(x,z)<.21)return
    const key=floor(x/5)+floor(z/5)*2000
    if(spacing.has(key))return
    if(radius<820){
      if(inside(x,z,castle)||distToLine(x,z,castle)<1.8)return
      const w=size*(slender?.23:.36)
      const t=rect(x,z,w,w,0)
      if(clear.some(p=>hit(t,p)))return
      if(distToLine(x,z,riverWall)<1.71||distToLine(x,z,townWall)<1.61)return
      if(y-l.height(x+1,z)>1.5||l.height(x,z+1)-y>1.6)return
    }
    spacing.add(key)
    tree(m,r,x,y,z,size,slender,important||radius<380)
  }
  // A few trees behind each frontage, orchards beyond the enclosures.
  for(const p of l.plots){
    if(p.kind!=='home'&&p.kind!=='workshop')continue
    const h=hypot(p.x,p.z),thick=h<135?.41:.77
    const c=cos(p.yaw),s=sin(p.yaw)
    const back=p.d*.5+r.range(2.1,7.1)
    if(r.next()<thick)plant(p.x-s*back,p.z-c*back,r.range(4.6,9.8),r.next()<.14)
    if(h<320&&r.next()<.64){
      const dx=r.range(-.35,.35)*p.w
      const x=p.x-s*(back-1.64)+c*dx,z=p.z-c*(back-1.64)-s*dx
      const y=l.height(x,z)
      if(abs(y-p.y)<1.2&&!clear.some(b=>hit(b,rect(x,z,1.06,1.06,0))))
        crown(m,r,x,y+.47,z,r.range(.6,1.5),r.range(.6,1.3),r.pick(palette),6)
    }
  }
  for(let outer=0;outer<137;outer++){
    const x=r.range(-1450,1450),z=r.range(-1280,1340)
    if(hypot(x,z)<150)continue
    const amount=r.range(9,40)
    if(outer%4===0){
      for(let i=0;i<amount;i++)plant(x+sin(outer)*i*8+r.range(-1.6,1.6),z+cos(outer)*i*8+r.range(-1.6,1.6),r.range(6,13),outer%8===0)
    }else for(let i=0;i<amount;i++)plant(x+r.range(-80,80),z+r.range(-70,70),r.range(5,12))
  }
  for(const [x,z,w,d] of [[65,150,9,6],[-122,266,9,7],[214,138,7,6],[195,196,8,5],[218,-52,7,4],[-332,263,6,9],[391,-164,8,9],[-398,76,11,5],[32,-375,6,3]]){
    for(let i=0;i<w;i++)for(let j=0;j<d;j++){
      if(r.next()<.18)continue
      plant(x+7.41*i-1.2*j+r.range(-1,1),z+j*7.03+1.6*i+r.range(-1,1),r.range(4.23,7.46))
    }
  }
  // Irregular gallery vegetation on the two islands and both riverbanks.
  for(let j=0;j<525;j++){
    const x=r.range(-658,769),z=-222-x*.473+r.pick([-173,-121,142,128,-360])+r.range(-41,37)
    if(yard(x,z))continue
    plant(x,z,r.range(5,14),r.next()<.36)
  }
  function yard(x:number,z:number){return x>68&&x<238&&z<-81&&z>-247}
  for(const line of [amasse,outerWater])for(let j=1;j<line.length;j++){
    const [x0,z0]=line[j-1],[x1,z1]=line[j]
    for(let f=.01;f<1;f+=.059){
      const x=x0+f*(x1-x0),sign=r.next()<.5?-1:1,z=z0+f*(z1-z0)+sign*r.range(3.3,6.5)
      const p=rect(x,z,1.23,1.23,0)
      if(clear.some(q=>hit(q,p)))continue
      if(r.next()<.21)plant(x,z,r.range(4,10.2),r.next()<.39,true)
      else crown(m,r,x,l.height(x,z)+.4,z,r.range(.33,1.47),r.range(.32,1.19),r.pick(palette),5)
    }
  }
  for(let i=0;i<3500;i++){
    const x=r.range(-630,630),z=r.range(-640,262),y=l.height(x,z)
    const dh=y-waterHeight(x,z)
    if(dh<.1||dh>3.67||distToLine(x,z,stoneCrossing)<3.5||distToLine(x,z,timberCrossing)<2.9||yard(x,z))continue
    if(i%4>0)crown(m,r,x,y,z,r.range(.52,2.19),r.range(.61,1.94),r.pick(palette),5)
    else m.drum(x,y-.34,z,1.34,.87,.55,0xa99e79,6,0x736c5a)
  }
  for(let j=0;j<l.fields.length;j++)garden(m,l,l.fields[j],r,j)
  return m.build()
}
