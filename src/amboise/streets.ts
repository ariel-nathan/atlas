import type {Point,Field} from '../layout.ts'
import {linePoint,type Street} from './plan.ts'
import {clamp} from '../math.ts'

export function rect(x:number,z:number,w:number,d:number,yaw:number):Field{return {x,z,w,d,yaw}}
export function hit(a:Field,b:Field,gap=.12){
  const dx=b.x-a.x,dz=b.z-a.z
  if(Math.abs(dx)+Math.abs(dz)>(a.w+a.d+b.w+b.d)*.71+gap*2)return false
  const c=Math.abs(Math.cos(a.yaw-b.yaw)),s=Math.abs(Math.sin(a.yaw-b.yaw))
  for(let i=0;i<2;i++){
    const curr=i?b:a, other=i?a:b
    const vx=Math.cos(curr.yaw),vz=Math.sin(curr.yaw)
    if(Math.abs(dx*vx-dz*vz)*2>curr.w+c*other.w+s*other.d+gap*2)return false
    if(Math.abs(dx*vz+dz*vx)*2>curr.d+s*other.w+c*other.d+gap*2)return false
  }
  return true
}
export type Edge={a:Point;b:Point;first:number;last:number;length:number;width:number;line:Street;bounds:Field}
export function network(lines:Street[]){
  const nodes:Point[]=[],edges:Edge[]=[]
  function node(p:Point){
    const i=nodes.findIndex(q=>q[0]===p[0]&&q[1]===p[1])
    if(i>=0)return i
    nodes.push(p)
    return nodes.length-1
  }
  for(const line of lines){
    for(let j=1;j<line.points.length;j++){
      const a=line.points[j-1],b=line.points[j]
      const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)
      const first=node(a),last=node(b)
      const bounds=rect((a[0]+b[0])*.5,(a[1]+b[1])*.5,length+.2,line.width,Math.atan2(-dz,dx))
      edges.push({a,b,first,last,length,width:line.width,bounds,line})
    }
  }
  // The historic road graph is static, so routing between junctions can be
  // solved exactly once and reused by the whole population.
  const n=nodes.length
  const distance=new Float64Array(n*n).fill(Infinity),next=new Int16Array(n*n).fill(-1)
  for(let i=0;i<n;i++){distance[i*n+i]=0;next[i*n+i]=i}
  for(const {first:a,last:b,length:d} of edges){
    distance[a*n+b]=distance[b*n+a]=d
    next[a*n+b]=b;next[b*n+a]=a
  }
  for(let k=0;k<n;k++)for(let i=0;i<n;i++){
    const dk=distance[i*n+k]
    if(!Number.isFinite(dk))continue
    for(let j=0;j<n;j++){
      const d=dk+distance[k*n+j]
      if(d<distance[i*n+j]){distance[i*n+j]=d;next[i*n+j]=next[i*n+k]}
    }
  }
  for(let i=1;i<n;i++)if(next[i]<0)throw new Error('Unconnected street at '+nodes[i])
  // A local candidate list is exact whenever a segment within the search
  // margin is found. Fall back to the full graph in outlying fields.
  const links=new Map<number,Edge[]>()
  const bin=(x:number,z:number)=>Math.floor(x/20)+512*Math.floor(z/20)
  for(const e of edges)for(let j=Math.floor(Math.min(e.a[1],e.b[1])/20)-1;j<=Math.floor(Math.max(e.a[1],e.b[1])/20)+1;j++)
    for(let i=Math.floor(Math.min(e.a[0],e.b[0])/20)-1;i<=Math.floor(Math.max(e.a[0],e.b[0])/20)+1;i++){
      const k=i+512*j,list=links.get(k)
      if(list)list.push(e)
      else links.set(k,[e])
    }
  function snap([x,z]:Point){
    let best=Infinity,e=edges[0],u=x,v=z,t=0
    const candidates=links.get(bin(x,z))??edges
    for(let pass=0;pass<2;pass++){
      const list=pass?edges:candidates
      for(const edge of list){
        const p=linePoint(x,z,edge.a,edge.b)
        if(p.d<best){best=p.d;u=p.x;v=p.z;t=p.t;e=edge}
      }
      if(best<400||list===edges)break
    }
    return {x:u,z:v,e,t}
  }
  function route(a:Point,b:Point):Point[]{
    const s=snap(a),t=snap(b)
    const path:Point[]=[[...a]]
    function add(x:number,z:number){
      const prev=path[path.length-1]
      if((x-prev[0])**2+(z-prev[1])**2>.0225)path.push([x,z])
    }
    add(s.x,s.z)
    if(s.e!==t.e){
      let d=Infinity,i=0,j=0
      for(const ia of [s.e.first,s.e.last])for(const ib of [t.e.first,t.e.last]){
        const dist=distance[ia*n+ib]+s.e.length*(ia===s.e.first?s.t:1-s.t)+t.e.length*(ib===t.e.first?t.t:1-t.t)
        if(dist<d){i=ia;j=ib;d=dist}
      }
      for(let step=0;step<n;step++){
        add(...nodes[i])
        if(i===j)break
        i=next[i*n+j]
      }
    }
    add(t.x,t.z)
    if(path.length>1&&Math.hypot(path[path.length-1][0]-b[0],path[path.length-1][1]-b[1])<.2)path.pop()
    path.push([...b])
    return path
  }
  return {edges,nodes,route,snap}
}

export function scatter(edges:Edge[],add:(p:Field)=>void,valid:(p:Field)=>boolean){
  let seed=1495
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(const {a,b,length,width,line} of edges){
    if(!line.frontage)continue
    const ux=(b[0]-a[0])/length,uz=(b[1]-a[1])/length
    for(const sign of [1,-1]){
      if(!(line.frontage&(sign>0?1:2)))continue
      for(let distance=1.1+1.9*random();distance<length-2;){
        const x=a[0]+ux*distance,z=a[1]+uz*distance
        const radial=Math.hypot(x*.96,z)
        const density=clamp(1.24-radial/288,.092,1)
        let w=4.55+random()*3.28
        if(random()>density||radial>620){distance+=8.5;continue}
        if(distance+w>length+.25){w=length-distance;if(w<4.3)break}
        const d=7.3+random()*5.6
        const offset=(width*.5+.4+random()*.45+d*.5)*sign
        const home=rect(x+w*.5*ux-uz*offset,z+w*.5*uz+ux*offset,w,d,Math.atan2(uz*sign,-ux*sign))
        if(!valid(home)){distance+=2;continue}
        add(home)
        distance+=w+.23+random()*.72
      }
    }
  }
}
