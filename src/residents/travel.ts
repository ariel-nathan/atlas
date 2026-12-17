import { entrance, type Layout, type Plot, type Point } from '../layout.ts'
import { plazaStops } from '../agriculture.ts'
import { venues, type Job } from './jobs.ts'

const {sin,cos,atan2,abs,hypot,min,max,floor} = Math

export interface Walker {
  x:number; y:number; z:number; yaw:number; speed:number
  route:Point[]; leg:number; gait:number; lane:number; steer:number; brake:number
  probeX:number; probeZ:number; probeTime:number
}

function pointAt(p:Plot, i:number):Point {
  // Stagger stops along the frontage and keep the doorway itself clear.
  const slot = (i * .61803398875) % 1 - .5
  const [x,z] = entrance(p, .72 + (i%3)*.34)
  return [x+cos(p.yaw)*slot*p.w*.50, z-sin(p.yaw)*slot*p.w*.50]
}

export class Streets {
  readonly layout:Layout
  private nearby=new Map<number,Plot[]>()
  private slot(x:number,z:number){return floor(x/10)+512*floor(z/10)}
  readonly homes:Plot[]
  readonly plotsByKind:Record<string,Plot[]> = {}
  readonly stops:Point[][] = []
  readonly stalls:Point[] = []
  readonly well?:Point
  readonly benches:Point[] = []
  readonly outskirts:Point[] = []
  readonly river:Point[] = []
  readonly gates:Point[] = []
  constructor(layout:Layout, era:number) {
    this.layout=layout
    for (const p of layout.plots) {
      ;(this.plotsByKind[p.kind]??=[]).push(p)
      this.stops[p.id] = Array.from({length:12},(_,i)=>pointAt(p,i))
      if(layout.historical?.through.includes(p.id)) continue
      const r=hypot(p.w,p.d)*.5+.8
      for(let j=floor((p.z-r)/10);j<=floor((p.z+r)/10);j++)
        for(let i=floor((p.x-r)/10);i<=floor((p.x+r)/10);i++){
          const k=i+512*j,list=this.nearby.get(k)
          if(list)list.push(p)
          else this.nearby.set(k,[p])
        }
    }
    this.homes = this.plotsByKind.home ?? layout.plots
    if(layout.historical){
      const {stops,seats,stalls,fishing}=layout.historical
      for(const key in stops){
        const [x,z]=stops[key]
        this.stops[+key]=Array.from({length:12},(_,i)=>[x+(i%4-1.5)*.49,z+(Math.floor(i/4)-1)*.54])
      }
      this.benches.push(...seats)
      this.stalls=stalls
      this.river.push(...fishing)
    }
    const {well,stalls}=layout.historical?{well:undefined,stalls:this.stalls}:plazaStops(layout,era)
    this.well=well
    this.stalls=stalls
    // Offset from the crossing so people at leisure don't block the main road.
    for (let i=0; !layout.historical && i<112; i++) {
      const a=i*2.3999632297, r=3.6+(i%9)*.60
      const x=r*cos(a), z=r*sin(a)*.86
      if ([...stalls,...(well?[well]:[])].every(([u,v]) => (x-u)**2+(z-v)**2>2.25))
        this.benches.push([x,z])
    }
    for (const path of layout.roads) {
      for(let j=0;j<path.length;j+=3) {
        const pt=path[j]
        if(hypot(...pt)>49 && layout.height(...pt)>.7) this.outskirts.push(pt)
      }
    }
    if (!this.outskirts.length) this.outskirts.push([0,0])
    for (let j=-45;!layout.historical&&j<49;j+=1.7) {
      if (layout.bridges.some(b=> abs(b[0][1]-j)<4.7)) continue
      const x = layout.riverX(j)+layout.riverWidth(j)*.5+1.3
      if (this.clear(x,j)) this.river.push([x,j])
    }
    for (const f of layout.fields) {
      this.gates.push([f.x+sin(f.yaw)*(f.d*.5+.75),f.z+cos(f.yaw)*(f.d*.5+.75)])
    }
  }
  private clear(x:number,z:number) {
    const rows=this.nearby.get(this.slot(x,z))
    if(!rows)return true
    for(const p of rows) {
      const dx=x-p.x,dz=z-p.z
      if(abs(dx)>p.w+p.d || abs(dz)>p.w+p.d) continue
      const c=cos(p.yaw),s=sin(p.yaw)
      if(abs(dx*c-dz*s)<p.w*.5+.44 && abs(dx*s+dz*c)<p.d*.5+.44) return false
    }
    return true
  }
  door(id:number,i:number):Point {
    const list = this.stops[id]
    return list?.[i%list.length] ?? this.benches[i%this.benches.length]
  }
  workplace(job:Job,i:number,home:number):number {
    const options=venues[job]
    for(let j=0;j<options.length;j++) {
      const sites = this.plotsByKind[options[(j+i)%options.length]]
      if(sites?.length) return sites[floor(i/options.length)%sites.length].id
    }
    return home
  }
  market(i:number):Point {
    if(this.layout.historical&&i%5!==0)return this.benches[(i*71)%this.benches.length]
    if (this.stalls.length && i%3===0) {
      const [x,z]=this.stalls[floor(i/3)%this.stalls.length]
      const a=i*2.3999632297
      return [x+cos(a)*.54,z+sin(a)*.54]
    }
    const venues = this.plotsByKind.market
    if(venues?.length && i%2===0) return this.door(venues[floor(i/2)%venues.length].id,floor(i/2))
    return this.benches[i%this.benches.length]
  }
  field(i:number):Point[] {
    const index=i%this.gates.length, f=this.layout.fields[index]
    const gate=this.gates[index]
    const inside=min(f.d*.72,2.5+(floor(i/this.gates.length)%6)*1.55)
    return [gate, [gate[0]-sin(f.yaw)*inside,gate[1]-cos(f.yaw)*inside]]
  }
  path(p:Walker, to:Point, extra?:Point, exit?:Point) {
    const path=this.layout.route(exit??[p.x,p.z],to)
    // Offsets on the street network only. Final approaches, narrow corners
    // and crop gates remain untouched to prevent people walking through walls.
    for (let i=1;i<path.length-1;i++) {
      const a=path[i-1], b=path[i], c=path[i+1]
      const dx=c[0]-a[0], dz=c[1]-a[1], len=hypot(dx,dz)
      if (len < .8) continue
      const shift=p.lane*(i===1 || i===path.length-2 ? .42 : 1)/len
      const x=b[0]+dz*shift,z=b[1]-dx*shift
      if (!this.clear(x,z)) continue
      b[0]=x;b[1]=z
    }
    if(exit) path.unshift([p.x,p.z])
    if(extra) path.push(extra)
    p.route=path;p.leg=1
    p.probeX=p.x;p.probeZ=p.z;p.probeTime=0
  }
  /** Spend up to seconds on this journey and return the unused part. */
  walk(p:Walker,seconds:number, pace:number) {
    let remain=seconds
    pace*=p.brake
    while (remain>0 && p.leg<p.route.length) {
      const b=p.route[p.leg], dx=b[0]-p.x,dz=b[1]-p.z
      const len=Math.sqrt(dx*dx+dz*dz)
      if(len<.84 && p.leg<p.route.length-1 && seconds<.5) {
        p.leg++
        continue
      }
      if(len>.001) {
        const dodge=seconds<.5?p.steer:0
        const sx=dx+dz*dodge,sz=dz-dx*dodge
        const heading=atan2(sx,sz)
        let turn=heading-p.yaw
        if (turn>Math.PI) turn-=2*Math.PI
        else if (turn< -Math.PI) turn+=2*Math.PI
        p.yaw+=turn*min(1,remain*9)
        if(p.yaw>Math.PI) p.yaw-=2*Math.PI
        if(p.yaw< -Math.PI) p.yaw+=2*Math.PI
        if (remain*pace<len) {
          const t = remain*pace/(len*Math.sqrt(1+dodge*dodge))
          p.x+=sx*t;p.z+=sz*t
          remain=0
          break
        }
        remain=max(0,remain-len/pace)
      }
      p.x=b[0];p.z=b[1];p.leg++
    }
    if(p.leg<p.route.length) p.speed=pace
    else {p.speed=0;p.route=[];p.leg=0}
    p.y=this.layout.walkHeight(p.x,p.z)+.035
    return remain
  }
}
