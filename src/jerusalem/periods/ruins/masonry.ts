import type {MeshBuilder,V3} from '../../../mesh.ts'

export const ash=0x614938, coal=0x392f29, timber=0x745136, brick=0x9c6441
export const earth=0xab8860, rock=0xb39a75, lime=0xd1b88f, plaster=0xe2cda0

/** Each piece has a local sequence so an alteration to one wall never
 * rearranges its neighbours. The gaps mark joints, generally 1–3 cm. */
export function sequence(seed:number){
  let k=Math.trunc(seed*173+319)>>>0
  return ()=>((k=(Math.imul(k,1664525)+1013904223)>>>0)/4294967296)
}

export function tone(color:number,step:number){
  const add=(v:number)=>Math.max(0,Math.min(255,(v&255)+Math.round(step)))
  return add(color>>16)<<16|add(color>>8)<<8|add(color)
}

/** Length follows a pair of plan points. The profile is an ordered
 * sequence of surviving heights, sampled in each new stone course. */
export function wall(m:MeshBuilder,ax:number,az:number,bx:number,bz:number,w:number,
  profile:number[],color=rock,course=.43,unit=1,base=0){
  const length=Math.hypot(bx-ax,bz-az)
  const random=sequence(ax*11+bz*41-az*27+bx*53+w*13)
  const crown=(x:number)=>{
    const t=Math.min(length,Math.max(0,x))/length*(profile.length-1)
    const i=Math.floor(t)
    return profile[i]+(t-i)*((profile[i+1]??profile[i])-profile[i])
  }
  m.push(ax,base,az,Math.atan2(az-bz,bx-ax))
  const high=Math.max(...profile)
  const rough=unit>1.5?.048:.023
  for(let bottom=0;bottom<high;bottom+=course){
    let x=0
    while(x<length){
      let width=unit*(.65+.68*random())
      if(x+width+.39*unit>length)width=length-x
      const mid=x+.5*width
      const top=Math.min(crown(mid),bottom+course)
      if(top-bottom>.087){
        const foot=bottom===0?-.12:bottom-.021
        const salt=random()
        const off=rough*(salt-.5)
        const shade=tone(color,random()*35-18-(bottom===0?12:0))
        m.box(mid,(foot+top)*.5,off,Math.max(.045,width-.014),top-foot,
          w+rough*(random()-.5),shade,.015*(random()-.5),0,
          top===bottom+course?0:(salt-.5)*.094)
      }
      x+=width
    }
  }
  m.pop()
}

/** Broken stones have a flat base and a split, sloping crown. */
export function flake(m:MeshBuilder,x:number,y:number,z:number,w:number,h:number,d:number,
  color:number,yaw:number){
  m.push(x,y,z,yaw)
  const a:V3=[-.52*w,0,-.35*d],b:V3=[.30*w,0,-.52*d],c:V3=[.5*w,0,.32*d],e:V3=[-.36*w,0,.53*d]
  const p:V3=[-.32*w,.8*h,-.24*d],q:V3=[.30*w,h,-.07*d],r:V3=[-.03*w,.59*h,.38*d]
  m.quad(b,a,p,q,color).tri(c,b,q,color).tri(c,q,r,tone(color,-5))
  m.tri(e,c,r,color).tri(e,r,p,tone(color,-6)).tri(a,e,p,color).tri(p,r,q,tone(color,8))
  m.quad(a,b,c,e,color)
  m.pop()
}

/** A broken, asymmetric shoulder on a shallow cone of fill. Each chip
 * belongs to one of the facets and settles into that facet's surface. */
export function heap(m:MeshBuilder,x:number,z:number,a:number,b:number,h:number,
  n:number,seed:number,base=0,soil=earth,chip=lime){
  const random=sequence(seed)
  const top:V3=[x+a*(random()-.5)*.27,base+h,z+b*(random()-.5)*.27]
  const rim:V3[]=[],shoulder:V3[]=[]
  const count=13
  for(let i=0;i<count;i++){
    const t=Math.PI*2*i/count,k=.83+random()*.22
    const dx=a*k*Math.sin(t),dz=b*k*Math.cos(t)
    const step=.38+random()*.27
    rim.push([x+dx,base-.07,z+dz])
    shoulder.push([x+dx*step,base+h*(.53+random()*.26),z+dz*step])
  }
  const facets:[V3,V3,V3][]=[]
  for(let i=0;i<count;i++){
    const j=(i+1)%count
    facets.push([top,shoulder[i],shoulder[j]],
      [shoulder[i],rim[i],rim[j]],[shoulder[i],rim[j],shoulder[j]])
  }
  for(const [p,q,r] of facets)m.tri(p,q,r,tone(soil,random()*14-7))
  for(let i=0;i<n;i++){
    const [p,q,r]=facets[Math.floor(random()*facets.length)]
    const u=Math.sqrt(random()),v=random()
    const at=(axis:number)=>(1-u)*p[axis]+u*(v*q[axis]+(1-v)*r[axis])
    const w=Math.min(Math.min(a,b)*.44,.18+random()*.74)
    const cx=at(0),cy=at(1)-.16*w,cz=at(2)
    if(i%7===0&&w>.48){
      m.box(cx,cy+w*.21,cz,w*1.26,w*.53,w*.8,tone(chip,-8),random()*5.8,
        random()*.56-.28,random()*.69-.31)
    }else{
      flake(m,cx,cy,cz,w,w*(.46+random()*.41),w*(.58+random()*.54),
        tone(chip,random()*50-26),random()*6)
    }
  }
}

/** Front portion of a jar, with a discontinuity at its broken shoulder. */
export function jar(m:MeshBuilder,x:number,y:number,z:number,size:number,turn:number){
  m.push(x,y,z,turn)
  const color=tone(brick,12*Math.cos(turn*7))
  const prior=m.material
  m.material=0
  m.cylinder(0,size*.2,0,size*.266,size*.13,size*.4,9,color)
  m.cylinder(0,size*.405,0,size*.25,size*.256,size*.014,9,ash)
  for(let j=0;j<7;j++){
    const a=j*(2*Math.PI/9),b=(j+1)*(2*Math.PI/9)
    const point=(t:number,high:boolean,inner:boolean):V3=>{
      const r=size*((high?.228:.266)-(inner?.028:0))
      return [r*Math.sin(t),size*(high?.6+.145*Math.sin(2*t+.67):.39),r*Math.cos(t)]
    }
    const p=point(a,false,false),q=point(b,false,false),r=point(b,true,false),s=point(a,true,false)
    const v=point(a,true,true),w=point(b,true,true)
    m.quad(p,q,r,s,color).quad(s,r,w,v,tone(color,26))
    m.quad(point(b,false,true),point(a,false,true),v,w,tone(color,-39))
  }
  m.material=prior
  m.pop()
}

/** Small plants are rooted in cracks along edges, away from bare floors. */
export function tufts(m:MeshBuilder,x:number,z:number,w:number,d:number,n:number,seed:number,base=0){
  const random=sequence(seed),prior=m.material
  m.material=0
  for(let i=0;i<n;i++){
    const a=x+w*(random()-.5),b=z+d*(random()-.5)
    const h=.18+random()*.54
    for(let j=0;j<5;j++){
      const t=random()*Math.PI*2,c=Math.cos(t),s=Math.sin(t)
      const l=h*(.45+random()*.63)
      const low:V3=[a-.072*s,base-.04,b+.072*c],high:V3=[a+.072*s,base-.04,b-.072*c]
      const tip:V3=[a+.31*c,base+l,b+.31*s]
      const shade=tone(j%3?0x8b8649:0x777338,random()*40-18)
      m.tri(low,high,tip,shade).tri(high,low,tip,shade)
    }
  }
  m.material=prior
}

/** Small elevated floor patches and cut rock need a buried lower edge. */
export function ground(m:MeshBuilder,x:number,z:number,w:number,d:number,y:number,color:number){
  m.box(x,.5*y-.35,z,w,y+.7,d,color)
}

/** Two faces against a rougher core. The shorter central sections keep
 * the wall's broken crown visible across its whole thickness. */
export function rampart(m:MeshBuilder,ax:number,az:number,bx:number,bz:number,w:number,
  crest:number[],course=.62,unit=1.37){
  const length=Math.hypot(bx-ax,bz-az),skin=Math.min(w*.31,unit*.72)
  m.push(ax,0,az,Math.atan2(az-bz,bx-ax))
  for(const sign of [-1,1]){
    const z=sign*(w-skin)/2
    wall(m,0,z,length,z,skin,crest,sign<0?lime:rock,course,unit)
  }
  const inner=w-2*skin
  const n=Math.ceil(inner/1.32)
  for(let i=0;i<n;i++){
    const z=((i+.5)/n-.5)*inner
    wall(m,0,z,length,z,inner/n,crest.map(h=>Math.max(.19,h-.17)),0xa98d6c,
      Math.max(course,1.38),unit*.83)
  }
  m.pop()
}
