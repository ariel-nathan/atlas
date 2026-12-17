import type { MeshBuilder, V3 } from '../../../mesh.ts'
import type { Point } from '../../types.ts'
import { arch, base, c, loggia, lozenge, opening, right, roof, rosette, roundel, shaft, sides, stone } from './stone.ts'

function slab(m:MeshBuilder,x:number,z:number,w:number,d:number,color:number,y=.015) {
  m.quad([x,y,z],[x,y,z+d],[x+w,y,z+d],[x+w,y,z],color)
}

// The edges of diagonal paving blocks have to end at the straight kerb.
function crop(points:Point[],axis:0|1,edge:number):Point[] {
  const clipped:Point[]=[]
  for(let i=0;i<points.length;i++){
    const a=points[i], b=points[(i+1)%points.length]
    const keepA=edge>0?a[axis]<=edge:a[axis]>=edge
    const keepB=edge>0?b[axis]<=edge:b[axis]>=edge
    if(keepA) clipped.push(a)
    if(keepA!==keepB) {
      const ratio=(edge-a[axis])/(b[axis]-a[axis])
      clipped.push([a[0]+ratio*(b[0]-a[0]),a[1]+ratio*(b[1]-a[1])])
    }
  }
  return clipped
}

function diagonal(m:MeshBuilder,w:number,length:number) {
  const side=1.44,step=side/Math.SQRT2
  const halfW=Math.ceil(w/(2*step))+2,halfD=Math.ceil(length/(2*step))+2
  const palette=[0xbe9482,0xb48978,0xc39a86,0xcfa68c,0xb98f7d]
  for(let i=-halfW;i<=halfW;i++) for(let j=-halfD;j<=halfD;j++) {
    if((i+j)%2!==0) continue
    const x=i*step,z=j*step,d=step-.009
    let corners:Point[]=[[x-d,z],[x,z+d],[x+d,z],[x,z-d]]
    for(const s of sides) {
      corners=crop(corners,0,s*w/2)
      corners=crop(corners,1,s*length/2)
    }
    const vertex=(k:number):V3=>[corners[k][0],.017,corners[k][1]]
    for(let k=1;k<corners.length-1;k++)
      m.tri(vertex(0),vertex(k),vertex(k+1),palette[Math.abs(i*73+j*11)%5])
  }
}

function straight(m:MeshBuilder,length:number) {
  const tones=[0xb9a48a,0xcbb69b,0xbeab93,0xc4b098,0xc7ad91]
  for(let i=0,n=Math.round(length);i<n;i++){
    const d=length/n,z=-length/2+i*d
    for(let j=0;j<9;j++) {
      const x=j*1.5-(i%2?.75:0)
      if(x>=12) continue
      slab(m,Math.max(0,x)-6,z,Math.min(12,x+1.5)-Math.max(0,x)-.014,d-.012,tones[(j*23+i*i)%5])
    }
  }
}

/** The street faces the open side of each bay. Lintels vary, with hinged shutters
 * set back in shadow. These are architectural frontages only. */
function shop(m:MeshBuilder,w:number,id:number,arcade:boolean) {
  const h=5.1, door=2.52, inset=arcade?1.01:.26
  stone(m,0,h/2,-4.48,w-.03,h,.54,id%3?c.wall:c.cream)
  stone(m,w/2-.24,h/2,-2.22,.47,h,4.42,c.wall)
  m.box(0,h+.04,-2.27,w+.04,.36,4.83,c.paving)
  m.box(0,h+.32,-.18,w-.04,.43,.25,c.cream)
  if(arcade) {
    arch(m,0,-.1,w-.8,2.61,.74,.39)
  } else {
    for(const sign of sides) {
      const side=(w-door)/2
      stone(m,sign*(w+door)/4,2.53,-.38,side-.04,5.06,.76,id%5?c.wall:c.cream)
    }
    m.box(0,3.95,-.39,door,2.13,.78,c.wall)
    m.box(0,2.98,.01,door+.46,.26,.34,c.trim)
  }
  m.box(0,1.45,-inset,door+.23,2.94,.25,c.shade)
  const paint=[c.cedar,c.timber,0x566860,0x835747,0x8d6a4d][id%5]
  for(const s of sides) {
    const a=s*door*.25
    m.box(a,1.43,-inset+.16,door*.48,2.76,.11,paint)
    for(const h of [.42,2.31]) m.box(a,h,-inset+.22,door*.466,.14,.075,c.timber)
    m.box(s*.17,1.3,-inset+.26,.09,.24,.08,c.bronze)
  }
  m.box(0,.09,.04,door+.29,.18,.66,c.trim)
  if(id%3===0 && !arcade) {
    m.box(0,3.78,.07,door+.76,.86,.14,c.cedar)
    for(let i=-1;i<=1;i++) m.box(i*.84,3.78,.16,.39,.39,.1,c.ochre,0,0,Math.PI/4)
  }
}

function street(m:MeshBuilder,k:'west'|'east') {
  const east=k==='east',bays=east?14:24,spacing=east?4:4.5,L=spacing*bays
  const road=east?11:12,half=east?11.75:11.25,d=half-road/2
  base(m,half*2+9.58,L,.125,c.grout)
  m.push(0,.125,0)
  if(east) diagonal(m,road,L)
  else straight(m,L)
  for(const s of sides) {
    // On the valley street the eastern stoa opens twice towards the plateau.
    const flowerWalk=east && s===1
    const color=flowerWalk?c.marble:c.paving
    const center=s*(road/2+d/2)
    m.box(center,.111,0,d,.23,L,color)
    m.box(s*(road/2+.09),.151,0,.33,.174,L,c.cream)
    for(let i=0;i<=bays;i++) {
      const z=-L/2+i*spacing
      m.push(s*(road/2+.37),.23,z)
      shaft(m,0,0,5,.322,(i+2)%5?c.cream:c.wall,!east || i%2===0)
      m.box(s*(d/2-.3),5.36+d*.09,0,d+.34,.28,.22,c.timber,0,0,s*.18)
      m.pop()
      if(i===bays) continue
      const mid=z+spacing/2
      if(flowerWalk) {
        for(const a of sides) rosette(m,center,.236,mid+a*.91,.67)
      } else {
        for(const a of sides) slab(m,center-d*.44,mid+(a<0?-spacing/2:0)+.012,d*.88,spacing/2-.037,
          (i+a)%3?0xc3ae93:0xb9a58b,.234)
      }
      if((flowerWalk && Math.abs(mid)===14) || (east && s===-1 && Math.abs(mid)===2)) continue
      m.push(s*half,.22,mid,-s*right)
      shop(m,spacing,i+(s+1)*2,!east && s===1)
      if((s===1 && (i===0 || (east && (i===4 || i===11)))) ||
          (s===-1 && (i===bays-1 || (east && i===5))))
        stone(m,-spacing/2+.14,2.53,-2.22,.34,5.06,4.6)
      m.pop()
    }
    m.box(s*(road/2+.38),5.49,0,.62,.53,L+.73,c.timber)
    m.box(s*(half-.09),5.88,0,.45,1.16,L+.34,c.cedar)
    m.box(center,5.82+d*.09,0,d+.86,.27,L+.72,east?c.red:c.tile,0,0,s*.18)
    m.box(s*(road/2-.28),5.83,0,.21,.26,L+.79,c.ridge)
    for(let j=0;j<bays;j++)
      m.box(center,5.971+d*.09,-L/2+(j+.5)*spacing,d+.77,.064,.088,c.ridge,0,0,s*.18)
  }
  m.pop()
}

export function westernCardo(m:MeshBuilder) {
  street(m,'west')
}

export function easternCardo(m:MeshBuilder) {
  m.push(0,0,0,.187)
  street(m,'east')
  m.pop()
}

/** The north gate and the freestanding column at the division of the two streets. */
export function columnSquare(m:MeshBuilder) {
  const old=m.material
  m.material=14
  m.cylinder(0,-.69,0,31.75,31.75,1.63,32,c.paving)
  m.material=old
  m.cylinder(0,.153,0,17.44,17.48,.09,32,c.rose)
  m.cylinder(0,.189,0,16.68,16.68,.054,32,c.cream)
  for(let i=0;i<16;i++) {
    m.push(0,0,0,i*Math.PI/8)
    lozenge(m,0,.231,13.5,1.79,3.24,i%2?c.rose:c.ochre)
    m.pop()
  }
  // The restored arc is broken at the three street mouths.
  for(const k of [-4,-3,-2,3,4]) {
    const angle=k*Math.PI/6
    m.push(Math.sin(angle)*26.95,.14,Math.cos(angle)*26.95,angle+Math.PI)
    loggia(m,13.72,4.55,3,5.13,c.cream,c.tile)
    m.pop()
  }
  m.push(0,.14,-28.41)
  arch(m,0,0,5.56,4.83,4.35,.91,0,true)
  for(const s of sides) {
    arch(m,s*5.82,0,2.95,3.78,4.26,.68)
    stone(m,11.18*s,5,0,6.42,10.12,5.12,c.cream)
    m.box(11.18*s,10.12,0,6.72,.42,5.47,c.trim)
    m.box(11.18*s,10.42,0,6.36,.29,5.18,c.honey)
    roundel(m,11.18*s,6.55,2.57,1.23)
    stone(m,s*5.82,7.44,0,4.29,2.87,4.29,c.cream)
  }
  m.box(0,8.91,0,16.43,.46,4.69,c.trim)
  m.pop()
  for(let i=0;i<4;i++)
    m.cylinder(0,.33+i*.33,0,3.93-i*.48,3.95-i*.48,.34,12,c.trim)
  stone(m,0,2.57,0,3.12,2.26,3.12,c.honey)
  for(let i=0;i<4;i++) {
    m.push(0,0,0,i*right)
    m.box(0,2.57,1.56,2.11,1.39,.16,c.cream)
    m.pop()
  }
  m.box(0,3.66,0,3.46,.42,3.46,c.trim)
  m.push(0,3.86,0)
  shaft(m,0,0,13.34,1.038,c.marble)
  m.pop()
  m.cylinder(0,17.41,0,1.26,1.43,.42,12,c.cream)
}

export function davidGate(m:MeshBuilder) {
  // West–east road. The opening is east of the later Jaffa Gate.
  base(m,66,29.5,.16,c.paving)
  m.push(0,.16,0)
  for(let j=0;j<16;j++) for(let i=0;i<72;i++)
    slab(m,-32.4+i*.9,-4.4+j*.55,.89,.54,(i+3*j)%7?0xc4ae91:0xbba587)
  m.push(-19,0,0,-right)
  arch(m,0,0,6.9,4.78,5.38,1.31,0,true)
  stone(m,0,10.47,0,9.6,1.74,5.4,c.wall)
  m.box(0,11.4,0,9.99,.34,5.74,c.trim)
  for(const s of sides) {
    stone(m,s*9.38,5.62,0,9.19,11.24,7.11,c.cream)
    m.box(s*9.38,10.97,0,9.49,.5,7.41,c.honey)
    m.box(s*9.38,11.42,0,9.66,.43,7.59,c.trim)
    m.box(s*9.38,1.26,0,9.48,2.52,7.39,c.dark)
    // Paired arcaded panels and a moulded stone band face the approach.
    for(let k=0;k<2;k++) {
      opening(m,s*(7.65+3.35*k),5.15,3.57,1.48,3.56)
      opening(m,s*(7.65+3.35*k),5.15,-3.57,1.48,3.56,false,Math.PI)
    }
  }
  for(const s of sides) {
    m.box(0,10.52,s*2.74,6.38,1.06,.22,c.honey)
    for(let i=-2;i<=2;i++) m.box(i*1.15,10.52,s*2.89,.43,.43,.09,c.marble,0,0,Math.PI/4)
  }
  m.pop()
  m.push(10.17,0,-5.38)
  loggia(m,44.62,4.7,10,5.04,c.cream,c.red)
  m.pop()
  m.push(10.17,0,5.38,Math.PI)
  loggia(m,44.62,4.7,10,5.04,c.wall,c.tile)
  m.pop()
  for(const s of sides) {
    m.box(10.19,.1,7.49*s,44.75,.21,5.01,c.cream)
    m.box(10.19,.08,4.64*s,44.72,.17,.68,c.trim)
    for(let i=0;i<5;i++)
      opening(m,-7.37+i*8.81,.22,s*9.57,2.57,3.55,true,s>0?Math.PI:0)
  }
  m.pop()
}

/** A quieter northern reach. Two distinct sections align with the other western
 * Cardo evidence. The intervening gaps leave crossing streets open. */
export function upperCardo(m:MeshBuilder) {
  m.push(0,0,0,.096)
  base(m,23.36,135,.135,c.paving)
  for(const side of sides) {
    m.push(side*6.37,.24,0,-side*right)
    loggia(m,135,4.81,30,5,side>0?c.cream:c.wall,c.tile)
    m.box(0,-.015,-2.26,135,.21,5.18,c.cream)
    for(let i=0;i<30;i++) {
      const x=(i-14.5)*4.5
      const shade=i%4===0?c.timber:0x885d47
      m.box(x,1.54,-4.31,2.53,3.01,.08,shade)
      m.box(x,3.02,-4.27,2.91,.19,.2,c.cream)
      if(i%2===0) m.box(x,1.78,-4.24,.1,2.65,.06,c.timber)
    }
    m.pop()
  }
  m.pop()
}
