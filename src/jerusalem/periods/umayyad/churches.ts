import {
  type Mesh, pi,tau,ashlar,buff,chalk,lime,marl,sand,clay,darkTile,capTile,lead,slate,
  joint,shade,bronze,cedar,arc,block,course,cupola,face,light,opening,pillar,pitch,sill,steps,walk,
} from './stone.ts'

function cross(m:Mesh,x:number,y:number,z:number,h:number,metal=bronze) {
  m.box(x,y+h/2,z,h*.095,h,h*.088,metal)
  m.box(x,y+h*.66,z,h*.59,h*.093,h*.095,metal)
}

function portal(m:Mesh,x:number,w:number,h:number) {
  light(m,x,.18,.04,w+.48,h+.32,marl)
  light(m,x,.18,.09,w,h,shade)
  face(m,x,.24,.14,w-.36,h-.66*w,cedar)
  face(m,x,.24,.16,.1,h-.66*w,joint)
  m.box(x,h-.66*w+.24,.21,w+.51,.19,.47,buff)
}

function apse(m:Mesh,r:number,h:number,tile:number) {
  m.cylinder(0,h/2,0,r,r,h,14,buff)
  m.cylinder(0,h-.16,0,r+.19,r+.21,.38,14,chalk)
  m.cylinder(0,h+r*.22,0,.12,r+.3,r*.45,14,tile)
  for (const side of [-1,0,1]) {
    m.push(0,0,0,(side*2+1)*pi/14)
    light(m,0,h*.46,r*Math.cos(pi/14)+.018,r*.34,h*.34,shade)
    m.pop()
  }
}

/** The nave follows local +z toward the apse. Small churches use the same
 * construction with a single door and lower side roofs. */
function basilica(m:Mesh,w:number,d:number,nave:number,h:number,tile:number,
                  tripleApse=false,inscribed=false) {
  const side=w/2, end=d/2, low=h*.606, shoulder=(w-nave)/2
  const slope=shoulder*.246, n=Math.max(4,Math.round(d/5.84))
  m.material=14
  sill(m,w+1.04,d+.87,.26)
  block(m,0,0,w,d,.26,low,buff)
  block(m,0,0,w+.27,d+.17,low-.32,low+.04,lime)
  block(m,0,0,nave,d,low-.1,h,0xcdb18d)
  block(m,0,0,nave+.41,d+.29,h-.39,h,chalk)
  pitch(m,nave+.33,d,h,nave*.234,tile,capTile,lime)
  if (!inscribed) {
    m.push(0,0,end-.25)
    apse(m,nave*.46,low*1.16,darkTile)
    m.pop()
  } else {
    for (const i of [-1,0,1]) light(m,i*1.62,low*.41,end+.058,.84,low*.35,joint)
  }
  for (const s of [-1,1]) {
    const center=s*(side+nave/2)/2
    if (tripleApse) {
      m.push(center,0,end-.47)
      apse(m,shoulder*.31,low*.92,tile)
      m.pop()
    }
    m.box(center,low+slope/2,0,Math.hypot(shoulder,slope)+.78,.26,d+.77,
      tile,0,0,-s*Math.atan(.246))
    if (w>24) {
      for (let i=1; i<n; i++) {
        const z=i*d/n-end
        m.beam([s*side,low+.14,z],[s*nave/2,low+slope+.14,z],.113,capTile)
        m.beam([s*nave/2,h+.15,z],[0,h+nave*.234+.16,z],.113,capTile)
      }
    }
    // Triangular end walls under the lean-to roofs.
    for (const sign of [-1,1]) {
      const left=s*nave/2,right=s*side
      m.tri([left,low,sign*end],[sign*s===1?right:left,sign*s===1?low:low+slope,sign*end],
        [sign*s===1?left:right,sign*s===1?low+slope:low,sign*end],buff)
    }
    m.push(0,0,0,s*pi/2)
    for (let j=0; j<n; j++) {
      const x=(j-(n-1)/2)*(d-1.89)/n
      const y=low+slope+.21, sh=Math.max(h-y-.81,1.03)
      light(m,x,y,nave/2+.057,Math.min(1.61,sh*.65),sh,joint)
      face(m,x,y,nave/2+.083,.104,sh-.11,chalk)
      light(m,x,low*.42,side+.043,Math.min(1.38,low*.24),low*.414,marl)
      light(m,x,low*.447,side+.057,Math.min(1.13,low*.19),low*.35,shade)
      if (w>25 && j%2===1) block(m,x-d/n*.52,side,.75,1.1,.21,low-.42,ashlar)
    }
    m.pop()
  }
  m.push(0,0,-end,pi)
  portal(m,0,Math.min(3.24,nave*.4),Math.min(low*.82,5.82))
  if (w>18) {
    for (const s of [-1,1]) portal(m,s*(side+nave/2)/2,2.21,Math.min(low*.73,4.43))
  }
  if (w>25) {
    for (const s of [-1,1]) {
      for (let i=0; i<3; i++) {
        const x=s*(nave/2+1.65+i*(shoulder-3.3)/2)
        light(m,x,low*.66,.031,1.51,low*.247,marl)
        light(m,x,low*.67,.061,1.21,low*.22,joint)
      }
      block(m,s*nave*.48,.13,.71,.41,.25,low-.31,ashlar)
    }
    m.box(0,low*.59,.12,w,.22,.28,chalk)
  }
  for (const i of [-1,0,1]) light(m,nave*.24*i,h*.73,.055,nave*.12,h*.195,shade)
  cross(m,0,h+.1,.14,nave*.155)
  m.pop()
}

function anastasis(m:Mesh) {
  m.material = 14
  m.cylinder(0,-.43,0,17.71,17.96,1.52,32,ashlar)
  m.cylinder(0,6.71,0,17.28,17.28,12.93,32,buff,pi/32)
  for (let i=0; i<4; i++) {
    m.push(0,0,0,i*pi/2)
    if (i===1) {
      m.push(0,0,17.11)
      for (let j=-1; j<=1; j++) {
        m.push(j*3.37,0,-Math.abs(j)*.24)
        portal(m,0,2.58,5.31)
        m.pop()
      }
      m.pop()
    } else {
      m.push(0,0,16.3)
      apse(m,4.73,10.17,darkTile)
      m.pop()
    }
    m.pop()
  }
  for (let i=0; i<32; i++) {
    m.push(0,0,0,i*pi/16)
    if (i%8>1 && i%8<7) {
      light(m,0,7.88,17.24,1.5,3.78,marl)
      light(m,0,8.07,17.27,1.21,3.42,shade)
    }
    m.pop()
  }
  m.cylinder(0,12.77,0,17.63,17.59,.39,32,chalk)
  course(m,32,17.85,13.01,10.18,15.85,lead)
  m.cylinder(0,18.39,0,10.81,10.81,6.48,16,lime,pi/16)
  for (let i=0; i<16; i++) {
    m.push(0,0,0,i*pi/8).push(0,0,10.62)
    light(m,0,16.13,.014,2.29,4.32,marl,8)
    light(m,0,16.29,.038,1.93,3.91,shade,8)
    face(m,0,16.35,.05,.12,3.79,buff)
    face(m,0,19.14,.07,1.89,.12,buff)
    m.box(0,16.02,.08,2.52,.21,.32,chalk)
    m.pop().pop()
  }
  m.cylinder(0,21.04,0,10.93,10.83,.47,32,0x965941)
  m.cylinder(0,21.54,0,11.16,10.93,.49,32,chalk)
  cupola(m,21.76,11.09,8.96,24,7,[slate,lead,0x797c7c,0x696d72],.044)
  m.cylinder(0,30.79,0,.56,.88,.43,12,bronze)
  cross(m,0,30.95,0,2.26)
}

/** Three full-depth arches between wall piers, front toward +z. */
function entrance(m:Mesh,w:number) {
  for (const x of [-8.3,0,8.3]) {
    const r=x===0 ? 2.55 : 1.85
    m.push(x,0,0)
    for (const s of [-1,1]) pillar(m,s*r,.72,4.5,.33,s===1 ? chalk : 0xbd967d)
    opening(m,r*2,4.5,1.24,buff,12)
    m.push(0,4.5,.65)
    arc(m,0,r,.32,chalk,marl,12)
    m.pop()
    block(m,0,0,r*2,1.24,4.78+r,7.68,lime)
    m.pop()
  }
  for (const s of [-1,1]) {
    block(m,s*4.5,0,3.92,1.26,0,7.68,ashlar)
    block(m,s*(w/2+10.15)/2,0,w/2-10.15,1.26,0,7.68,ashlar)
  }
  block(m,0,0,w+.34,1.87,7.68,7.97,chalk)
  block(m,0,0,w+.48,2.12,7.97,8.16,darkTile)
}

export function sepulchre(m:Mesh) {
  m.material=14
  block(m,-21.2,0,36.87,41.35,-1.33,.21,sand)
  m.push(-47.1,0,0)
  anastasis(m)
  m.pop()
  // West court, with the chapel by Calvary on its southeastern side.
  for (const s of [-1,1]) {
    m.push(-19.74,.14,s*16.57,s>0?pi:0)
    walk(m,s>0?19:26,3.59,s>0?4:6,4.91,darkTile)
    m.pop()
  }
  m.push(-12.11,.2,12.38,-pi/2)
  basilica(m,9.28,10.78,5.08,10.57,darkTile)
  m.pop()
  // The basilica stood higher than the inner court, on substructures.
  block(m,21.5,0,59.74,41.63,-1.25,2.83,marl)
  m.push(21.5,2.74,0,-pi/2)
  basilica(m,40.5,58.5,13.3,18.47,clay)
  m.pop()
  block(m,56.42,0,11.84,41.58,-1.24,2.98,buff)
  for (const s of [-1,1]) {
    m.push(56.46,2.98,s*16.88,s>0?pi:0)
    walk(m,10.54,3.24,3,4.27,darkTile)
    m.pop()
  }
  m.push(60.3,2.97,0,pi/2)
  entrance(m,41.4)
  m.pop()
  m.push(62,0,0,pi/2)
  steps(m,24,2.99,16,.31)
  m.pop()
  // The three outdoor memorials in Willibald's account, under a pent roof.
  m.push(53.68,2.95,10.14)
  for (const x of [-2.65,2.65]) pillar(m,x,0,3.09,.151)
  for (let i=-1; i<=1; i++) cross(m,i*1.46,.21,-.73,i===0 ? 2.5 : 1.96,cedar)
  m.box(0,3.39,-1.3,6.26,.26,3.53,darkTile,0,.17)
  m.pop()
}

export function nea(m:Mesh) {
  m.push(0,0,0,pi/2)
  basilica(m,52,75,18.6,21.76,0xa96547,true)
  block(m,0,-51.15,52.19,27.91,-1.61,.19,sand)
  for (const s of [-1,1]) {
    m.push(s*21,.14,-51.28,-s*pi/2)
    walk(m,26.7,4.28,6,5.44,darkTile)
    m.pop()
    pillar(m,s*6.62,-45,11.6,.81,0xae755c)
  }
  m.push(0,.18,-64.07,pi)
  entrance(m,52)
  m.pop().pop()
}

export function holyZion(m:Mesh) {
  m.push(0,0,0,pi/2)
  basilica(m,39.6,54.8,15,17.48,darkTile)
  for (const s of [-1,1]) {
    block(m,s*16.45,-30.8,6.53,7,.09,9.73,sand)
    m.push(s*16.45,0,-30.8)
    pitch(m,6.94,7.27,9.72,1.75,clay)
    m.pop()
  }
  m.push(0,.01,-32.21,pi)
  for (let i=-3; i<=3; i++) pillar(m,i*4.18,0,6.54,.45)
  m.box(0,7.15,-2.43,27.15,.29,5.7,darkTile,0,.22)
  m.pop().pop()
}

export function probatica(m:Mesh) {
  m.push(0,0,0,pi/2)
  basilica(m,20,50,8.32,12.2,clay)
  m.pop()
}

export function gethsemane(m:Mesh) {
  m.push(0,0,0,pi/2)
  basilica(m,16.7,24.89,7.8,9.37,darkTile,true)
  m.pop()
}

/** Shrines outside the walls. Both restored profiles are illustrative. */
export function ascension(m:Mesh) {
  m.material=14
  m.cylinder(0,-.45,0,17.54,17.77,1.26,24,ashlar)
  m.cylinder(0,.21,0,16.86,16.93,.22,24,chalk)
  m.cylinder(0,.36,0,4.1,4.1,.12,24,sand)
  const r=16.51, n=24
  for (let i=0; i<n; i++) {
    m.push(0,0,0,i*tau/n)
    const w=2*r*Math.tan(pi/n)
    if (i===18) {
      m.push(0,0,r)
      opening(m,w,4.62,.79,ashlar)
      block(m,0,0,w,.79,7.04,8.17,ashlar)
      m.pop()
    } else {
      block(m,0,r,w+.16,.81,.13,8.17,buff)
      if (i>13 && i<23) {
        light(m,0,4.62,r+.44,1.54,2.59,shade)
        m.push(0,0,r-.44,pi)
        light(m,0,4.62,0,1.54,2.59,shade)
        m.pop()
      }
    }
    if (i%2===1) {
      pillar(m,0,9.84,7.14,.46,i%4===1?lime:0xab7960)
      block(m,0,9.84,1.28,1.26,7.14,8.35,ashlar)
    }
    m.pop()
  }
  for (const z of [-14.2,14.2]) pillar(m,0,z,6.37,.52,0xd6cab7)
  course(m,24,17.33,8.06,9.4,9.15,darkTile)
  course(m,24,9.4,8.95,17.33,7.86,cedar)
  course(m,24,17.33,7.86,17.33,8.06,capTile)
  course(m,24,9.4,9.15,9.4,8.33,ashlar)
  course(m,24,10.68,8.33,10.68,8.92,lime)
  course(m,24,9.4,8.33,10.68,8.33,cedar)
  m.push(16.2,0,0)
  apse(m,4.62,7.24,darkTile)
  m.pop()
  m.material=0
  m.cylinder(0,.51,0,1.51,1.51,.25,12,bronze)
  m.cylinder(0,1.72,0,.12,.21,2.31,10,bronze)
  m.box(0,2.94,0,.77,.16,.77,bronze)
  m.box(0,3.32,0,.46,.65,.46,0xd8b46e)
  m.box(0,3.71,0,.63,.13,.63,bronze)
}

export function kathisma(m:Mesh) {
  m.material=14
  m.cylinder(0,-.41,0,20.96,21.13,1.27,8,ashlar,pi/8)
  m.cylinder(0,3.38,0,20.47,20.47,6.44,8,buff,pi/8)
  m.cylinder(0,6.55,0,20.78,20.78,.37,8,chalk,pi/8)
  course(m,8,21.12,6.77,8.33,9.59,darkTile)
  course(m,8,15.83,8.04,8.34,9.71,clay)
  m.cylinder(0,11.38,0,8.76,8.76,4.35,8,lime,pi/8)
  for (let i=0; i<8; i++) {
    m.push(0,0,0,i*pi/4)
    if (i%2===0 && i!==2) {
      m.push(0,0,18.99)
      portal(m,0,2.38,4.52)
      m.pop()
    }
    for (const s of [-1,1]) {
      light(m,s*4.75,2.91,18.95,1.17,2.29,joint)
      light(m,s*1.46,10.04,8.14,1.38,2.76,shade)
    }
    m.pop()
  }
  m.push(18.12,0,0)
  apse(m,5.38,6.6,darkTile)
  m.pop()
  m.cylinder(0,13.53,0,8.8,8.98,.44,8,chalk,pi/8)
  cupola(m,13.75,8.05,5.84,16,6,[darkTile,clay,0xb06b4d],0)
  cross(m,0,19.5,0,1.97)
}

export function precinctChurch(m:Mesh) {
  m.push(0,0,0,pi/2)
  basilica(m,25,39,10.45,12.08,clay)
  m.pop()
  for (const s of [-1,1]) {
    block(m,-4,s*23,49,7,-1.41,4.7,ashlar)
    block(m,-4,s*23,49.7,7.45,4.68,4.96,chalk)
    m.push(-4,0,s*19.47,s===1?pi:0)
    for (let i=-3; i<=3; i++) light(m,i*6.44,.27,.061,1.61,2.69,shade)
    m.pop()
  }
}

/** Late Lazarium. The excavated church stands east of an open atrium.
 * The low dome follows one proposed reading of its buttresses. */
export function lazarium(m:Mesh) {
  m.push(6,0,0,pi/2)
  basilica(m,17.5,26,8.25,9.62,clay,false,true)
  for (const side of [-1,1]) {
    for (const s of [-1,1]) block(m,s*8.92,side*4.21,1.29,.97,-.28,5.71,ashlar)
    block(m,side*4.17,0,.51,8.41,7.17,11.93,buff)
  }
  block(m,0,0,8.29,8.29,9.21,11.86,buff)
  block(m,0,0,8.99,8.99,11.86,12.12,lime)
  m.cylinder(0,12.91,0,3.88,3.88,1.64,12,ashlar,pi/12)
  for (let i=0;i<12;i++) {
    m.push(0,0,0,i*pi/6)
    light(m,0,12.27,3.77,.77,1.27,joint)
    m.pop()
  }
  m.cylinder(0,13.72,0,4.07,4.07,.26,12,chalk,pi/12)
  cupola(m,13.85,4.01,2.39,16,5,[darkTile,clay,0x9f5c43],0)
  cross(m,0,16.19,0,1.22)
  m.pop()

  m.push(8,0,11.53,pi/2)
  sill(m,6.57,16.23,.23)
  block(m,0,0,6.14,15.72,.23,5.25,ashlar)
  pitch(m,6.61,15.72,5.21,1.16,darkTile,capTile)
  m.push(0,0,-7.86,pi)
  portal(m,0,1.76,3.67)
  m.pop().pop()

  block(m,-17,0,19.3,18.46,-1.51,.08,sand)
  for (const s of [-1,1]) {
    m.push(-17,0,s*5.8,s===1?pi:0)
    walk(m,17.28,2.84,5,3.22,clay)
    m.pop()
  }
  m.push(-26,0,0,-pi/2)
  for (const s of [-1,1]) {
    block(m,s*5.15,0,7.3,.86,-1.12,4.19,buff)
    block(m,s*1.74,.47,.49,.31,.11,2.46,ashlar)
  }
  opening(m,3,2.4,.86,buff)
  block(m,0,0,17.89,1.11,4.19,4.43,lime)
  m.push(0,2.4,.48)
  arc(m,0,1.49,.27,lime,ashlar)
  m.pop().pop()
}
