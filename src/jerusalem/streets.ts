import {drape} from './drape.ts'
import {smooth,mix} from '../math.ts'
import type {Anchor} from './registration.ts'
import type {MeshBuilder,V3} from '../mesh.ts'
import type {Ground,Point} from './types.ts'
import type {Trace} from './period.ts'

/** Survey traces remain specific to the selected year. Use draped stone
 * strips for lanes, plain earthen approaches and a continuous cap on walls.
 * Centres and edges sample the same tessellated ground as the camera. */
type Row=(w:number,h?:number)=>V3
const colors=[0xbfac92,0xc9b79c,0xcabc9f,0xc4b293,0xc8b59b]
const top=(m:MeshBuilder,a:Row,b:Row,l:number,r:number,h:number,color:number)=>
  m.quad(a(l,h),b(l,h),b(r,h),a(r,h),color)
function course(m:MeshBuilder,a:Row,b:Row,l:number,r:number,lo:number,hi:number,color:number,roof:number){
  m.quad(a(l,lo),b(l,lo),b(l,hi),a(l,hi),color)
  m.quad(a(r,lo),a(r,hi),b(r,hi),b(r,lo),color)
  top(m,a,b,l,r,hi,roof)
  m.quad(a(l,lo),a(l,hi),a(r,hi),a(r,lo),color)
  m.quad(b(l,lo),b(r,lo),b(r,hi),b(l,hi),color)
}
function wall(m:MeshBuilder,g:Ground,s:Point,t:Point,q:Trace,year:number){
  const dx=t[0]-s[0],dz=t[1]-s[1],len=Math.hypot(dx,dz)
  if(len<.01)return
  const r=q.width*.5
  const nx=dz/len,nz=-dx/len
  const height=q.height??(q.kind==='aqueduct'?2:9)
  const segments=Math.max(1,Math.ceil(len/4.55))
  const row=(k:number):Row=>{
    const x=s[0]+dx*k,z=s[1]+dz*k
    const y=g(x,z)
    return (w,h=0)=>[x+w*nx,y+h,z+w*nz]
  }
  m.material=14
  for(let i=0;i<segments;i++){
    // Extend only at bends. Interior courses must meet on one shared edge,
    // otherwise adjacent stone colours compete over a 76 mm strip.
    const a=row(i===0?-.038/len:i/segments)
    const b=row(i===segments-1?1+.038/len:(i+1)/segments)
    const color=colors[(i+Math.floor(len))%colors.length]
    const h=height-Math.min(height*.13,.59)
    course(m,a,b,-r,r,-Math.max(q.kind==='aqueduct'?8:1.8,r+.9),h,color,0xd4c4ab)
    if(q.kind==='aqueduct'){
      course(m,a,b,-r,-r*.66,h,height,color,0xc8b89b)
      course(m,a,b,r*.66,r,h,height,color,0xc8b89b)
      top(m,a,b,-r*.66,r*.66,h+.009,0x678384)
    }else{
      const wide=Math.min(r*.77,.63)
      course(m,a,b,-r-.035,-r+wide,h,height,0xbdab90,0xd5c7ad)
      course(m,a,b,r-wide,r+.035,h,height,0xbdab90,0xd5c7ad)
      if(year>=1541&&height>6.5&&r>.84){
        const side=nx*(s[0]+t[0])+nz*(s[1]+t[1])>0?r-wide:-r
        for(let j=0;j<2;j++){
          const left=row((i+.5*j+.11)/segments),right=row((i+.5*j+.37)/segments)
          course(m,left,right,side,side+wide,height-.02,height+.75,color,0xd8ccb4)
        }
      }
    }
  }
}
function way(m:MeshBuilder,g:Ground,s:Point,t:Point,q:Trace,year:number){
  const dx=t[0]-s[0],dz=t[1]-s[1],len=Math.hypot(dx,dz)
  if(len<.01)return
  const r=q.width*.5
  const nx=dz/len,nz=-dx/len
  const paved=q.kind==='street'&&year>=1912
  const isPath=q.kind==='path'
  const rail=q.kind==='rail'
  const runs=Math.ceil(len/2.3)
  const color=isPath?0xbea682:paved?year>=1945?0x8c8881:0xb5a894:rail?0xa4937a:0xcdbfa3
  m.material=rail||isPath||paved?1:7
  const overlap=Math.min(r*.18,.4)/len
  function paint(lo:number,hi:number,lift:number,tint:number,start=-overlap,end=1+overlap){
    const point=(k:number,w:number):Point=>[s[0]+dx*k+nx*w,s[1]+dz*k+nz*w]
    drape(m,[point(start,lo),point(end,lo),point(end,hi),point(start,hi)],g,lift,tint)
  }
  // Leave 1 cm between finishes where draped ribbons intersect.
  // The rails and sleepers have their own elevations above the ballast.
  const lift=rail ? .085 : q.kind==='street' ? .075 : isPath ? .055 : .065
  paint(-r,r,lift,color)
  if(!rail)return
  m.material=0
  // Gauge is measured between the inside faces. At the Jerusalem
  // end the widened wartime track changed again in June 1918.
  const inner=year<1915?.5:year<1918?.525:.7175
  const halfHead=.033
  for(const side of [-1,1]){
    const offset=side*Math.min(r-halfHead,inner+halfHead)
    paint(offset-halfHead,offset+halfHead,.215,0x554e42)
  }
  m.material=1
  for(let i=0;i<runs;i++)for(let k=0;k<3;k++){
    const f=(i+(k+.5)/3)/runs,l=Math.min(1.2,r)
    paint(-l,l,.145,0x715943,f-.094/len,f+.094/len)
  }
}
/** Join the sketched channel ends to the two matching abutments.
 * The nine arches have a level trough. The adjacent way follows an
 * indicative route, with a blend from each rim to the hillside. */
export function connection(q:Trace,ground:Ground,bridge?:Anchor){
  if(q.kind!=='aqueduct'||!bridge||(bridge.id!=='ottoman-bridge'&&bridge.id!=='eighteenth-bridge'))return {q,ground}
  const {x,z}=bridge
  const points=q.points.slice()
  for(const end of [0,points.length-1]){
    const [a,b]=points[end]
    const d=Math.hypot(x-a,z-b)
    if(Math.abs(d-30.5)>1.65)continue
    const u=x+(a-x)*30.34/d,v=z+(b-z)*30.34/d
    points[end]=[u,v]
    const base=ground(x,z)+5.22-(q.height??2)
    return {q:{...q,points},ground:(e:number,s:number)=>
      mix(base,ground(e,s),smooth(.75,23,Math.hypot(e-u,s-v)))}
  }
  return {q,ground}
}
export function trace(m:MeshBuilder,q:Trace,ground:Ground,year:number){
  const saved=m.material
  const build=q.kind==='wall'||q.kind==='aqueduct'?wall:way
  for(let j=1;j<q.points.length;j++)build(m,ground,q.points[j-1],q.points[j],q,year)
  m.material=saved
}
