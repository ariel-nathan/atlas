import {plazaFixtures} from '../agriculture.ts'
import type {Layout,Point} from '../layout.ts'
import type {Resident} from '../residents.ts'

const {abs,min,max,cos,sin,sqrt,floor}=Math
const clamp=(x:number,a:number,b:number)=>min(b,max(a,x))
const extent=(p:Resident)=>p.age<6?.263:p.age<14?.318:.39
const stride=512
const key=(x:number,z:number)=>floor(x/3.2)+floor(z/3.2)*stride
const adjacent=[-stride-1,-stride,-stride+1,-1,0,1,stride-1,stride,stride+1]
type Obstacle={x:number;z:number;s:number;c:number;u:number;v:number;r:number;id:number}

/**
 * Occupied space is shared by all walkers. A reservation spreads out people
 * who choose the same destination. Lookahead then handles crossing traffic.
 * A short contact solve catches last-second turns, steps and plaza furniture.
 * The hash and scratch vectors are rebuilt each frame and carry no RNG state.
 */
export class Crowd {
  private layout:Layout
  private walls=new Map<number,Obstacle[]>()
  private homes:Obstacle[]=[]
  private fixtures:Obstacle[]=[]
  private bins=new Map<number,number>()
  private next=new Int32Array(0)
  private radii=new Float32Array(0)
  private vx=new Float32Array(0)
  private vz=new Float32Array(0)
  private oldX=new Float32Array(0)
  private oldZ=new Float32Array(0)
  private oldSpeed=new Float32Array(0)
  private points:number[]=[]
  private bookings=new Map<number,Set<Resident>>()
  private prepared=false
  private address(x:number,z:number) {return floor(x/5.5)+floor(z/5.5)*stride}
  private reserve(p:Resident,x:number,z:number) {
    const k=this.address(x,z)
    let bin=this.bookings.get(k)
    if(!bin)this.bookings.set(k,bin=new Set())
    bin.add(p)
  }
  // Avoid scanning every household for each reservation. The index is lazy,
  // and newly assigned destinations are searchable in the same time step.
  private indexBookings(people:Resident[]) {
    this.bookings.clear()
    for(const q of people) {
      if(q.task==='sleep'||q.task==='shelter')continue
      const end=q.leg<q.route.length?q.route[q.route.length-1]:undefined
      this.reserve(q,end?end[0]:q.x,end?end[1]:q.z)
    }
    this.prepared=true
  }
  constructor(layout:Layout,era:number) {
    this.layout=layout
    for(const p of layout.plots) {
      if(layout.historical?.through.includes(p.id)) continue
      const step=p.kind==='hall'||p.kind==='temple'?.45:0
      const c=cos(p.yaw),s=sin(p.yaw)
      this.index({x:p.x+s*step/2,z:p.z+c*step/2,c,s,u:p.w/2,v:(p.d+step)/2,r:0,id:p.id})
    }
    for(const f of layout.historical?[]:plazaFixtures(layout,era)) {
      const row={x:f.x,z:f.z,c:cos(f.yaw),s:sin(f.yaw),u:1.16,v:.71,r:f.well?1.08:0,id:-1}
      this.index(row)
      this.fixtures.push(row)
    }
  }
  private index(o:Obstacle) {
    if(o.id>=0) this.homes[o.id]=o
    const w=abs(o.c)*o.u+abs(o.s)*o.v+1.55, d=abs(o.s)*o.u+abs(o.c)*o.v+1.55
    for(let j=floor((o.z-d)/3.2);j<=floor((o.z+d)/3.2);j++)
      for(let i=floor((o.x-w)/3.2);i<=floor((o.x+w)/3.2);i++) {
        const k=i+j*stride,bin=this.walls.get(k)
        if(bin) bin.push(o)
        else this.walls.set(k,[o])
      }
  }
  private free(x:number,z:number,r:number) {
    if(this.layout.historical){
      if(!this.layout.historical.dry(x,z))return false
    }else if(x< -34 && this.layout.walkHeight(x,z)<.62) return false
    const bin=this.walls.get(key(x,z))
    if(!bin) return true
    for(const o of bin) {
      const dx=x-o.x,dz=z-o.z
      if(o.r>0) {
        if(dx*dx+dz*dz<(o.r+r)**2) return false
      } else {
        const u=max(0,abs(dx*o.c-dz*o.s)-o.u),v=max(0,abs(dx*o.s+dz*o.c)-o.v)
        if(u*u+v*v<r*r) return false
      }
    }
    return true
  }
  private visible(x:number,z:number,u:number,v:number,r:number) {
    const dx=u-x,dz=v-z
    const n=Math.ceil(sqrt(dx*dx+dz*dz)/.45)
    for(let i=1;i<=n;i++) if(!this.free(x+dx*i/n,z+dz*i/n,r)) return false
    return true
  }
  /** Stable golden-angle offsets keep the result independent of frame rate. */
  book(p:Resident,people:Resident[],goal:Point):Point {
    const nearby=this.points
    nearby.length=0
    const [x,z]=goal
    if(!this.prepared)this.indexBookings(people)
    const k=this.address(x,z)
    for(const offset of adjacent) {
      const bin=this.bookings.get(k+offset)
      if(!bin)continue
      for(const q of bin) {
        if(q===p || q.task==='sleep'||q.task==='shelter') continue
        const end=q.leg<q.route.length?q.route[q.route.length-1]:undefined
        const a=end?end[0]:q.x,b=end?end[1]:q.z
        if(abs(x-a)<5.5 && abs(z-b)<5.5) nearby.push(a,b)
      }
    }
    let result=goal, score=-1
    const safeGap=p.age<13?.94:1.08
    const body=extent(p)+.18
    for(let i=0;i<38;i++) {
      const r=i===0?0:.53*sqrt(i+1.9)
      const a=(i+p.id)*2.3999632297
      const u=x+cos(a)*r,v=z+sin(a)*r
      if(!this.free(u,v,body)) continue
      let gap=2
      for(let j=0;j<nearby.length;j+=2) gap=min(gap,(u-nearby[j])**2+(v-nearby[j+1])**2)
      if(gap>=safeGap*safeGap){result=i===0?goal:[u,v];break}
      const merit=gap-r*.04
      if(merit>score) {score=merit;result=i===0?goal:[u,v]}
    }
    this.reserve(p,result[0],result[1])
    return result
  }
  /** Reroute shortcut segments that cut through a stall or the village well. */
  detour(path:Point[]) {
    for(let i=0;i<path.length-1;i++) {
      const a=path[i]
      // The plaza is open, so choose a line of sight through it. Requiring
      // everyone to touch the same road junction would create a needless queue.
      if(abs(a[0])<11 && abs(a[1])<10) {
        for(let j=min(i+6,path.length-1);j>i+1;j--) {
          const [x,z]=path[j]
          if(abs(x)>11 || abs(z)>10 || !this.visible(a[0],a[1],x,z,.6)) continue
          path.splice(i+1,j-i-1)
          break
        }
      }
      const b=path[i+1]
      if(abs(a[0])>14 && abs(b[0])>14 || abs(a[1])>14 && abs(b[1])>14) continue
      for(const o of this.fixtures) {
        const dx=b[0]-a[0], dz=b[1]-a[1], l=dx*dx+dz*dz
        if(l<.6) continue
        const t=((o.x-a[0])*dx+(o.z-a[1])*dz)/l
        if(t<.04 || t>.96) continue
        const x=a[0]+dx*t-o.x,z=a[1]+dz*t-o.z
        if(x*x+z*z>2.28) continue
        const side=(x*dz-z*dx>=0?1:-1)*1.86/sqrt(l)
        const via:Point=[o.x+dz*side,o.z-dx*side]
        if(this.free(via[0],via[1],.38)) {
          path.splice(i+1,0,via)
          i++
          break
        }
      }
    }
  }
  private allocate(n:number) {
    if(this.next.length>=n) return
    const size=n+96
    this.next=new Int32Array(size)
    this.vx=new Float32Array(size)
    this.vz=new Float32Array(size)
    this.oldX=new Float32Array(size)
    this.oldZ=new Float32Array(size)
    this.oldSpeed=new Float32Array(size)
    this.radii=new Float32Array(size)
  }
  private hash(people:Resident[]) {
    this.allocate(people.length)
    this.bins.clear()
    for(let i=0;i<people.length;i++) {
      const p=people[i]
      const home=this.homes[p.home]
      const dx=p.x-home.x,dz=p.z-home.z
      // A household can share the hidden interior, including breakfast.
      // Re-enable pedestrian spacing as a resident approaches the door.
      if(abs(dx*home.c-dz*home.s)<home.u-.18 && abs(dx*home.s+dz*home.c)<home.v-.18) {
        this.radii[i]=0
        continue
      }
      const k=key(p.x,p.z)
      this.radii[i]=extent(p)
      this.next[i]=this.bins.get(k)??-1
      this.bins.set(k,i)
    }
  }
  /** Predict closest approach for people within one walking stride. */
  steer(people:Resident[],dt:number) {
    this.prepared=false
    if(dt>.48) {
      for(const p of people) {p.steer=0;p.brake=1}
      return
    }
    this.hash(people)
    const {vx,vz,radii,bins,next}=this
    for(let i=0;i<people.length;i++) {
      const p=people[i], to=p.route[p.leg]
      this.oldX[i]=p.x;this.oldZ[i]=p.z;this.oldSpeed[i]=p.speed
      vx[i]=0;vz[i]=0
      if(!to) {p.steer=0;p.brake=1;continue}
      const x=to[0]-p.x,z=to[1]-p.z
      const s=p.gait/max(.001,sqrt(x*x+z*z))
      vx[i]=x*s;vz[i]=z*s
    }
    const blend=min(1,dt*8.2)
    for(let i=0;i<people.length;i++) {
      const p=people[i]
      if(!radii[i] || p.leg>=p.route.length) continue
      let turn=0,brake=1,risk=0
      const k=key(p.x,p.z)
      for(let h=0;h<9;h++) {
        for(let j=bins.get(k+adjacent[h])??-1;j>=0;j=next[j]) {
          if(i===j) continue
          const q=people[j],dx=q.x-p.x,dz=q.z-p.z
          if(dx*dx+dz*dz>9.4) continue
          const rx=vx[i]-vx[j], rz=vz[i]-vz[j]
          const t=(dx*rx+dz*rz)/max(.01,rx*rx+rz*rz)
          if(t<0 || t>1.34) continue
          const sx=dx-rx*t,sz=dz-rz*t
          const safe=radii[i]+radii[j]+.27
          const dist=sx*sx+sz*sz
          if(dist>=safe*safe) continue
          const urgency=(1-sqrt(dist)/safe)*(1.5-t*.77)
          if(urgency<=risk) continue
          const side=(dx*vz[i]-dz*vx[i])/p.gait
          // People walking directly toward one another both keep left.
          const sign=abs(side)<.12?-1:side>0?-1:1
          turn=sign*min(1.22,urgency*1.46)
          brake=clamp(1-(urgency-.32)*.41,.66,1)
          risk=urgency
        }
      }
      p.steer+=(turn-p.steer)*blend
      p.brake+=(brake-p.brake)*blend
    }
  }
  private wallsAt(p:Resident) {
    const bin=this.walls.get(key(p.x,p.z))
    if(!bin) return
    const pad=extent(p)+.08
    for(const o of bin) {
      const dx=p.x-o.x,dz=p.z-o.z
      if(o.r>0) {
        const d=dx*dx+dz*dz,r=o.r+pad
        if(d>=r*r) continue
        const t=r/max(.001,sqrt(d))
        p.x=o.x+dx*t;p.z=o.z+dz*t
        continue
      }
      const u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c
      const a=o.u+pad-abs(u),b=o.v+pad-abs(v)
      if(a<=0 || b<=0) continue
      // Entry and exit always use the doorway, even when the destination
      // happens to be inside the footprint used for night-time shelter.
      if(o.id===p.home && abs(u)<1.1 && (p.task==='sleep' || p.task==='shelter' ||
        p.leg===1 && p.route[0] && abs(p.route[0][0]-o.x)+abs(p.route[0][1]-o.z)<o.u+o.v)) continue
      if(abs(u)>o.u && abs(v)>o.v) {
        const du=u-clamp(u,-o.u,o.u),dv=v-clamp(v,-o.v,o.v)
        const r=sqrt(du*du+dv*dv)
        if(r<pad) {
          const s=pad/max(.0001,r)-1
          p.x+=s*(o.c*du+o.s*dv);p.z+=s*(o.c*dv-o.s*du)
        }
      } else if(a<b) {
        const t=u<0?-a:a
        p.x+=o.c*t;p.z-=o.s*t
      } else {
        const t=v<0?-b:b
        p.x+=o.s*t;p.z+=o.c*t
      }
    }
  }
  private unstick(p:Resident,people:Resident[]) {
    const path=p.route,goal=path[path.length-1]
    const r=extent(p)+.04
    const finalDistance=(goal[0]-p.x)**2+(goal[1]-p.z)**2
    if(finalDistance<1.68**2 && this.visible(p.x,p.z,goal[0],goal[1],.23)) {
      // Reach a busy stall from the edge of its queue, without walking into
      // the customer at the exact spot originally chosen.
      p.route=[];p.leg=0;p.speed=0;p.activity=p.onArrival
      return
    }
    let next=p.leg
    for(let i=min(path.length-1,p.leg+4);i>p.leg;i--) {
      const [x,z]=path[i]
      if((x-p.x)**2+(z-p.z)**2>9**2 || !this.visible(p.x,p.z,x,z,r)) continue
      next=i
      break
    }
    p.leg=next
    const [x,z]=path[next],dx=x-p.x,dz=z-p.z
    const length=sqrt(dx*dx+dz*dz)
    const initial=Math.atan2(dx,dz)
    let best=Infinity,via:Point|undefined
    for(let i=0;i<36;i++) {
      const h=initial+(i%2?-1:1)*(.65+floor(i%18/2)*.25)
      const step=i<18?1.45:2.85
      const a=p.x+sin(h)*step,b=p.z+cos(h)*step
      if(!this.visible(p.x,p.z,a,b,r-.06)) continue
      const d=sqrt((a-x)**2+(b-z)**2)
      let score=d+step*.6+(this.visible(a,b,x,z,r)?0:4)
      if(d>length+2) score+=1
      const cell=key(a,b)
      for(let k=0;k<9;k++) {
        for(let j=this.bins.get(cell+adjacent[k])??-1;j>=0;j=this.next[j]) {
          const q=people[j]
          if(q===p) continue
          score+=max(0,1.3-(a-q.x)**2-(b-q.z)**2)*(q.speed>0?.8:2)
          const t=clamp(((q.x-p.x)*(a-p.x)+(q.z-p.z)*(b-p.z))/(step*step),0,1)
          const miss=(q.x-p.x-t*(a-p.x))**2+(q.z-p.z-t*(b-p.z))**2
          if(t>0) score+=max(0,.86-miss)*(q.speed>0?1.9:7)
        }
      }
      if(score<best) {via=[a,b];best=score}
    }
    if(via) path.splice(next,0,via)
    if(next>8) { path.splice(0,next-3);p.leg=3 }
    p.steer=0;p.brake=1
  }
  invalidate(){this.prepared=false}
  solve(people:Resident[],dt:number) {
    // A subsequent out-of-band migration or restore must use the new cohort.
    this.invalidate()
    this.hash(people)
    const {radii,bins,next}=this
    const adjust=min(1,dt*11)
    for(let i=0;i<people.length;i++) {
      if(!radii[i]) continue
      const p=people[i],k=key(p.x,p.z)
      const m=p.leg<p.route.length
      for(let h=0;h<9;h++) {
        for(let j=bins.get(k+adjacent[h])??-1;j>i;j=next[j]) {
          const q=people[j],r=radii[i]+radii[j]+.085
          let x=p.x-q.x,z=p.z-q.z
          if(abs(x)>=r || abs(z)>=r) continue
          const dd=x*x+z*z
          if(dd>=r*r) continue
          const n=q.leg<q.route.length
          const split=m===n?.5:m?.89:.11
          const length=sqrt(dd)
          const correction=(r-length)*(length>r-.11?adjust:1)
          const scale=correction/max(.001,length)
          if(length<.001) {
            const angle=(p.id+q.id)*2.3999632297
            x=cos(angle)*correction;z=sin(angle)*correction
          } else { x*=scale;z*=scale }
          p.x+=x*split;p.z+=z*split
          q.x-=x*(1-split);q.z-=z*(1-split)
        }
      }
    }
    for(let i=0;i<people.length;i++) {
      if(!radii[i]) continue
      const p=people[i]
      this.wallsAt(p)
      if(this.layout.historical){
        const safe=this.layout.historical.bank(p.x,p.z)
        if(safe){p.x=safe[0];p.z=safe[1]}
      }else if(p.x< -34 && this.layout.walkHeight(p.x,p.z)<.33) {
        const bridge=this.layout.bridges.find(b=>abs(b[0][1]-p.z)<3.4)
        if(bridge) p.z=bridge[0][1]+clamp(p.z-bridge[0][1],-2,2)
        else {
          const bank=this.layout.riverX(p.z)
          p.x=bank+(p.x<bank?-1:1)*(this.layout.riverWidth(p.z)/2+1.2)
        }
      }
      p.y=this.layout.walkHeight(p.x,p.z)+.035
      if(dt<.48 && p.speed>0) {
        const dx=p.x-this.oldX[i],dz=p.z-this.oldZ[i]
        const actual=min(p.gait*1.14,sqrt(dx*dx+dz*dz)/dt)
        p.speed=this.oldSpeed[i]+(actual-this.oldSpeed[i])*min(1,dt*8)
      }
      if(p.leg<p.route.length && dt<1) {
        p.probeTime+=dt
        if(p.probeTime>=1.75) {
          if((p.x-p.probeX)**2+(p.z-p.probeZ)**2<.64**2) this.unstick(p,people)
          p.probeTime=0;p.probeX=p.x;p.probeZ=p.z
        }
      }
    }
  }
}
