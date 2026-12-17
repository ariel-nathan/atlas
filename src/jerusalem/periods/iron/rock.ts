import type {Builder} from './masonry.ts'
import type {Point} from '../../types.ts'
import type {V3} from '../../../mesh.ts'
import {flint,samples,stone} from './masonry.ts'

// A compact limestone exposure with slanted shoulders. The plan runs
// clockwise from above, with +Z south. Connections use shared coordinates.
export function ledge(m:Builder,x:number,y:number,z:number,rx:number,h:number,rz:number,
                      seed:number,color=flint[2]){
  const rand=samples(seed)
  m.push(x,y,z,rand()*.35-.18)
  const rim:V3[]=[],base:V3[]=[],n=7
  for(let i=0;i<n;i++){
    const a=i*Math.PI*2/n,u=(.85+rand()*.23)*Math.sin(a),v=(.94+rand()*.16)*Math.cos(a)
    const taper=.72+rand()*.18
    rim.push([rx*(u*taper-.06),h*(.79+.22*rand()),rz*v*taper])
    base.push([rx*u,-.26,rz*v])
  }
  m.material=14
  const top:V3=[-.12*rx,h,.08*rz]
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    m.tri(top,rim[i],rim[j],color)
    m.tri(base[i],base[j],rim[j],color)
    m.tri(base[i],rim[j],rim[i],color)
  }
  m.pop()
}

// A small patch of exposed bedding without a rectangular perimeter.
export function bed(m:Builder,points:Point[],h:number,color:number){
  m.material=14
  for(let i=0;i<points.length;i++){
    const [x,z]=points[i],[u,v]=points[(i+1)%points.length]
    m.tri([0,h,0],[x,h,z],[u,h,v],color)
    m.quad([x,-.67,z],[u,-.67,v],[u,h,v],[x,h,z],color)
  }
}

export function scrub(m:Builder,x:number,y:number,z:number,r:number,seed:number){
  const rand=samples(seed)
  m.material=0
  for(let i=0;i<5;i++){
    const a=i*2.39,h=r*(.46+rand()*.34)
    const dx=x+Math.cos(a)*r*.47,dz=z+Math.sin(a)*r*.47
    m.sphere(dx,y+h*.47,dz,.55*r,h*.68,r*.49,[0x71774a,0x808050,0x646c43,0x999254,0x848854][i],5)
  }
  m.material=14
  m.cylinder(x+r*.83,y+.09,z+r*.52,r*.24,r*.48,.47,5,stone[3],seed)
}
