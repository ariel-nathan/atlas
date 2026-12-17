import type { MeshBuilder, V3 } from '../../../mesh.ts'
import type { Point } from '../../types.ts'
import { c, right, stone } from './stone.ts'

// Approximate corners of the inherited esplanade. Coordinates refer to the
// period origin, with the anchor at the natural summit, not the polygon centre.
export const perimeter:Point[]=[[231,-334],[545,-370],[595,96],[320,147]]
export const summit:Point=[417,-111]

function rock(m:MeshBuilder,x:number,z:number,w:number,d:number,h:number,color:number,seed:number) {
  // Two unequal rings suggest bedrock, with cut and weathered edges. Avoid
  // boxes and smooth domes which would read as intact roofed structures.
  const ring=(i:number,upper:boolean):V3=>{
    const k=i%8,t=k*right/2
    const s=(upper?.72:1)*(.94+.11*Math.sin(k*143+seed))
    return [x+w*(Math.sin(t)*s+(upper?.07:0)), upper?h*(.89+.12*Math.sin(k*67-seed)):-.36,z+d*Math.cos(t)*s]
  }
  for(let i=0;i<8;i++) {
    const a=ring(i,false),b=ring(i+1,false),p=ring(i,true),q=ring(i+1,true)
    m.tri(a,b,p,c.dark)
    m.tri(p,b,q,i%3?c.wall:c.honey)
    m.tri(p,q,[x,h*1.05,z],color)
  }
}

function debris(m:MeshBuilder,x:number,z:number,bearing:number,count:number) {
  m.push(x,0,z,bearing)
  for(let i=0;i<count;i++) {
    const u=Math.sin(i*15.36+count),v=Math.cos(i*37.17-count)
    const dx=u*(i+1)*.66,dz=v*(i+.5)*.54
    const s=.35+.42*(1+u)
    m.box(dx,.03,dz,1.56*s,.38+s*.33,.9*s,i%3?c.wall:c.honey,
      .48+i*.34,v*.32,u*.31)
    if(i%4===0) m.box(dx+1,.07,dz+2,.75,.32,.52,c.dark,v,.09,.13)
  }
  m.pop()
}

/** Low retaining ledges with discontinuous coping. The elevation pad is
 * responsible for the sustained height of the platform above the valley. */
function ledge(m:MeshBuilder,a:Point,b:Point,index:number) {
  const x=b[0]-a[0],z=b[1]-a[1],length=Math.hypot(x,z)
  const count=Math.round(length/7),pitch=length/count
  m.push(a[0]-summit[0],0,a[1]-summit[1],Math.atan2(-z,x))
  stone(m,length/2,-5.95,.82,length,12.08,1.84,c.dark)
  for(let j=0;j<count;j++) {
    const h=.64+.34*Math.cos(index+j*.3)+.12*Math.sin(j*16)
    const x=(j+.5)*pitch
    m.box(x,h/2-1.45,.81,pitch-.018,h+2.91,1.91,j%5?c.wall:c.honey)
    if((j+index*3)%9<6)
      m.box(x,h+.05,.89,pitch-.053,.19,1.88,j%3?c.cream:c.wall)
  }
  m.pop()
}

export function platform(m:MeshBuilder) {
  for(let j=0;j<4;j++) ledge(m,perimeter[j],perimeter[(j+1)%4],j)

  // Width and visibility of any exposed rock are necessarily uncertain.
  rock(m,0,0,7.55,9.43,1.75,c.cream,8)
  rock(m,-3.4,5.24,4.05,6.41,1.13,c.wall,3)
  rock(m,6.04,-3.41,4.22,6.39,.97,c.wall,1)
  rock(m,-6.78,-1.09,4.57,2.71,.74,c.honey,2)
  m.push(0,0,0,.18)
  // Fragments are grouped in the north. Their relationship is speculative.
  for(const [x,z,w,d,h] of [
    [-73,-174,39,1.16,1.54],[-64,-164,1.07,20,1.17],[-89,-167,1.18,12,1.8],
    [-68,-155,8.3,1.26,.77],[-54,-155,9.1,1.14,.69],[-45,-162,1.34,9.2,.96],
    [-33,-181,19.72,.9,.67],[23,-201,14,1.07,1.05],[32,-194,1.15,14.75,.76],
    [44,-183,1.19,19.55,.93],[52,-188,12.97,1.42,1.33],
  ]) stone(m,x,h/2-.29,z,w,h+.58,d,c.wall)
  for(let k=0;k<3;k++) for(let i=0;i<6-k;i++)
    m.box(-85+2.01*i,.048,-170+1.46*k,1.96,.22,1.41,(i+k)%3?c.paving:c.cream)
  for(const [x,z,t,n] of [
    [-44,-158,.3,14],[-85,-161,.9,11],[45,-194,.57,17],[-120,-66,.64,12],
    [88,-32,.12,12],[-63,89,.54,11],[67,145,.53,12],[111,211,-.72,14],
    [-11,5,.4,8],[17,-14,-1.12,9],[-89,208,.29,14],
  ]) debris(m,x,z,t,n)
  m.pop()
}
