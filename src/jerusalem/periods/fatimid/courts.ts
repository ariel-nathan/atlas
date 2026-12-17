import type {Point} from '../../types.ts'
import {arch,arcade,around,blue,cream,doors,earth,flags,frame,glass,gold,green,iron,jade,jewel,lead,
  lime,old,opening,pale,panel,pi,rose,shaft,slab,stone,sun,wall,type Mesh} from './masonry.ts'
import {deck,low,plate,upper} from './controls.ts'

/** The polygons run clockwise in plan. Work from the far endpoint back so
 * that the local south face always looks out of the court. */
function sides(m:Mesh,p:Point[],fn:(side:number,w:number)=>void) {
  for(let i=0;i<p.length;i++) {
    const [x,z]=p[i],[a,b]=p[(i+1)%p.length]
    frame(m,(x+a)/2,0,(z+b)/2,Math.atan2(b-z,x-a),()=>fn(i,Math.hypot(a-x,b-z)))
  }
}

function paving(m:Mesh,p:Point[],h:number,c:number) {
  for(const [i,[x,z]] of p.entries()) {
    const [u,v]=p[(i+1)%p.length]
    m.tri([0,h,0],[u,h,v],[x,h,z],c)
  }
}

/** Bilinear groups of flags inside four surveyed corners, cut slightly
 * short of the next row so that a fine line of darker joint remains. */
function marble(m:Mesh,[nw,ne,se,sw]:Point[],h:number,cols:number,rows:number,bright:boolean) {
  const colors=bright?[0xddcdb1,0xdfd1b8,0xe0d0b5,0xdfcdb4,0xe3d5bc]:
    [0xcbb898,0xcab99d,0xc8b69a,0xccb99b,0xcdbc9f]
  function at(u:number,v:number):[number,number,number] {
    const f=(i:number)=>(1-v)*(nw[i]*(1-u)+ne[i]*u)+v*(sw[i]*(1-u)+se[i]*u)
    return [f(0),h,f(1)]
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++) {
    const a=(i+.004)/cols,b=(i+.996)/cols,x=(j+.005)/rows,z=(j+.995)/rows
    const c=colors[(i*7+j*3+Math.floor(i*j*2/11))%5]
    m.quad(at(a,z),at(b,z),at(b,x),at(a,x),c)
  }
}

/** The sheer walls extend down behind the sampled valley ground. Thin
 * exposed stretcher faces use alternating courses and unequal lengths. */
function lowerCourt(m:Mesh) {
  paving(m,plate,low,0xaf9a81)
  const [a,b,c,d,e]=plate
  const join:Point=[b[0]+(c[0]-b[0])*.15,b[1]+(c[1]-b[1])*.15]
  marble(m,[a,b,join,e],low+.008,44,11,false)
  marble(m,[e,join,c,d],low+.008,44,61,false)
  sides(m,plate,(i,w)=>{
    m.material=14
    m.quad([-w/2,-68,0],[w/2,-68,0],[w/2,low,0],[-w/2,low,0],old)
    m.material=0
    if(i>=1&&i<=3) {
      let top=low
      const tones=[0xbda17f,0xb09372,0xc2a986,0xb89d7e,0xb29876]
      for(let k=0;k<(i===3?16:30);k++) {
        const height=k<6?.91:1.19
        let x=-w/2
        for(let j=0;x<w/2;j++) {
          const span=Math.min(w/2-x,2.09+((j*3+k*7)%11)*.32)
          if(span>.12)panel(m,x+span/2,top-height+.03,.025,span-.057,height-.056,tones[(j*7+k)%5])
          x+=span
        }
        top-=height
      }
    }
    const cut=i===3?19:i===1?88.1:undefined
    function parapet(a:number,b:number) {
      if(b-a<.2)return
      wall(m,(a+b)/2,-.61,b-a,1.22,low-.1,low+1.26)
      slab(m,(a+b)/2,-.61,b-a,1.38,low+1.26,low+1.43,cream)
    }
    if(i===0) {
      // Leave the northern portico wall to the paired and triple openings.
      slab(m,0,-.53,w,1.06,-2,low,stone)
    } else if(i===2) {
      parapet(-w/2,-62.5)
      parapet(-10.5,w/2)
    } else if(cut!==undefined) {
      const x=cut
      const r=i===3?5.1:8.9
      parapet(-w/2,x-r)
      parapet(x+r,w/2)
    } else parapet(-w/2,w/2)
  })
  // Bands of paving give the entrances and the high nave a common axis.
  for(const x of [-4.5,4.5])m.box(x,low+.018,122,.38,.022,91,0xab9071)
  for(let i=0;i<31;i++)m.box(0,low+.018,77+i*3,8.6,.02,.046,0xb59f81)
  for(const [x,z] of [[-77,94],[-57,133],[36,118],[95,62],[114,-40],
    [-82,-75],[-68,-145],[18,-168],[117,-140],[112,168]]) {
    m.cylinder(x,low+.085,z,1.35,1.46,.17,12,cream)
    m.cylinder(x,low+.43,z,.81,.83,.56,12,old)
    m.cylinder(x,low+.79,z,.94,.94,.19,12,pale)
    m.cylinder(x,low+.947,z,.64,.71,.13,12,earth)
  }
}

function flight(m:Mesh,w:number,spans:number,triple:boolean) {
  const rise=upper-low,steps=26,tread=.524,r=.355
  for(let k=0;k<steps;k++) {
    const z=(k+.5)*tread
    const runs=triple?3:1
    for(let j=0;j<runs;j++) {
      const x=(j-(runs-1)/2)*w/runs
      slab(m,x,z,w/runs-.025,tread,low-.17,upper-k*rise/steps,k%4===1?lime:cream)
    }
  }
  if(triple)for(const s of [-1,1]) {
    m.beam([s*w/6,upper+.15,.08],[s*w/6,low+.27,tread*steps],.35,stone,.44)
  }
  const pitch=(w-.9)/spans, spring=upper+4.97, head=pitch*.5+.36
  m.push(0,0,-.55)
  for(let i=0;i<=spans;i++) {
    const x=pitch*(i-spans*.5)
    frame(m,x,upper,0,0,()=>{
      shaft(m,0,0,4.97,r,i%2?green:jade,true)
      around(m,6,r-.007,j=>{
        for(let k=0;k<6;k++) {
          const y=.49+k*.64+(j%3)*.11
          jewel(m,0,y,.006,.095,.16,(j+k)%2?lime:0x79a08a)
        }
      })
    })
    if(i===spans)break
    frame(m,x+pitch/2,spring,0,0,()=>{
      arch(m,pitch*.5-.34,.34,.74,cream,gold,11,head)
      for(const a of [0,pi])frame(m,0,0,0,a,()=>{
        for(const s of [-1,1]) {
          jewel(m,s*(pitch/2-.36),head-.37,.384,.53,.61,blue)
          jewel(m,s*(pitch/2-.36),head-.37,.39,.26,.31,sun)
        }
        panel(m,0,head-.115,.385,pitch,.095,sun)
      })
    })
  }
  m.box(0,spring+head+.13,0,w+.31,.26,1.04,cream)
  m.box(0,spring+head+.32,0,w+.47,.12,1.17,gold)
  for(let j=0;j<=spans*4;j++)m.box(w*(j/(4*spans)-.5),spring+head+.55,0,.43,.38,.58,cream)
  m.pop()
}

// Station offsets in each outside façade's own direction, in metres.
export const ascents:[number,number,number,boolean][][]=[
  [[-12,20,5,false]],[[18,10.8,3,false]],
  [[-31,17,6,true],[-9.5,11.4,3,false]],[[-56,11.4,3,false],[21,11.4,3,false]],
]

export function terrace(m:Mesh) {
  lowerCourt(m)
  paving(m,deck,upper,0xc6b597)
  marble(m,deck,upper+.008,47,61,true)
  sides(m,deck,(i,w)=>{
    wall(m,0,-.8,w,1.6,low-.21,upper-.22,stone)
    slab(m,0,-.74,w,1.59,upper-.22,upper,pale)
    for(const y of [low+.18,upper-1.4])m.box(0,y,.015,w,.21,.12,lime)
    function rail(l:number,r:number) {
      const x=(l+r)*.5
      m.box(x,upper+.46,-.3,r-l,.92,.45,jade)
      m.box(x,upper+.97,-.3,r-l,.14,.67,green)
      const n=Math.ceil((r-l)/3.21)
      for(let j=0;j<n;j++) {
        const a=l+(j+.5)*(r-l)/n
        m.box(a,upper+.45,-.3,.19,.91,.5,green)
        for(const side of [-1,1])frame(m,a,upper+.46,-.3,side>0?0:pi,()=>{
          jewel(m,.81,0,.234,.29,.33,0x82a08a)
          jewel(m,.81,0,.238,.14,.17,pale)
        })
      }
    }
    let pos=-w/2
    for(const [x,width,n,triple] of ascents[i]) {
      rail(pos,x-width/2)
      pos=x+width/2
      frame(m,x,0,0,0,()=>flight(m,width,n,triple))
    }
    rail(pos,w/2)
  })
  // Low, concentrically laid strips of dark stone around the octagon.
  for(const radius of [29.7,30.2])around(m,8,radius,()=>{
    m.box(0,upper+.014,0,2*radius*Math.tan(pi/8),.026,.17,green)
  })
}

/** Western arcade. Long bays to the south are doubled, as observed in 1047. */
function westRange(m:Mesh,a:number,b:number,count:number,double:boolean) {
  frame(m,-101,low,(a+b)*.5,-pi/2,()=>{
    const w=b-a, pitch=w/count,depth=double?10.8:5.5
    wall(m,0,2.4,w,.92,0,6.8)
    for(let i=0;i<(double?2:1);i++) {
      m.push(0,0,3-depth+5.15*i)
      arcade(m,count,pitch,double?3.84:4.68,.315)
      m.pop()
    }
    m.box(0,6.87,2.6-depth/2,w+.57,.34,depth+1.22,lime)
    m.box(0,7.13,2.6-depth/2,w+.71,.2,depth+1.32,lead)
  })
}

/** Entrance through the market, centred where the present Chain portal stands.
 * Dark gold square panels stand for inlaid work whose pattern is unknown. */
export function portalHall(m:Mesh) {
  frame(m,104,0,-65,0,()=>{
    northRange(m)
    westRange(m,-146,59.6,53,false)
    westRange(m,70.4,231.9,29,true)
    frame(m,-63.5,low,233,0,()=>{
      wall(m,0,7.74,78,1.36,0,6.9)
      arcade(m,21,3.7,4.79,.3)
      m.box(0,6.93,3.95,79,.43,9.2,cream)
      m.box(0,7.25,3.95,79.26,.25,9.48,lead)
    })
  })
  frame(m,2.9,low,0,-pi/2,()=>{
    slab(m,0,0,11,9,-3,.09,lime)
    slab(m,0,6.92,10.66,5.3,-2,.045,old)
    frame(m,0,0,6.92,0,()=>flags(m,10.46,5.21,.053,7,5))
    slab(m,0,9.86,10.71,.59,-1.41,-.095,cream)
    slab(m,0,10.43,10.84,.57,-1.49,-.219,lime)
    for(const s of [-1,1]) {
      frame(m,s*10.28,0,6.11,0,()=>{
        slab(m,0,0,9.7,6.1,-2,.04,stone)
        m.push(0,0,2.61)
        arcade(m,3,2.98,4.06,.262)
        m.pop()
        for(const x of [-4.64,4.64])wall(m,x,0,.41,5.48,0,5.74,lime)
        wall(m,0,-2.65,9.42,.56,0,5.74,stone)
        for(const x of [-3,0,3])opening(m,x,.12,-2.33,1.97,3.93,glass,cream,.16)
        m.box(0,5.8,0,10.01,.38,6.28,lime)
        m.box(0,6.08,0,10.19,.19,6.51,lead)
      })
    }
    wall(m,0,0,10.65,8.55,0,10.44)
    for(const a of [0,pi])frame(m,0,0,0,a,()=>{
      opening(m,0,.06,4.28,6.9,9.65,blue,cream,.21,15)
      frame(m,0,.13,4.31,0,()=>doors(m,5.56,6.17,true))
      frame(m,0,6.37,4.58,0,()=>arch(m,3.13,.51,.69,pale,gold,19))
      for(const s of [-1,1]) {
        shaft(m,s*3.42,4.7,6.38,.31,green,true)
        panel(m,s*4.59,.47,4.29,1,9.64,jade)
        for(let i=0;i<11;i++) {
          jewel(m,s*4.59,.96+i*.81,4.35,.68,.73,sun)
          jewel(m,s*4.59,.96+i*.81,4.39,.41,.44,blue)
        }
      }
      for(let i=-4;i<=4;i++)jewel(m,i*.47,7.26+.59*Math.cos(i*.46),4.38,.34,.48,sun)
      panel(m,0,10,4.31,8,.39,glass)
      for(let i=-17;i<=17;i++)jewel(m,i*.21,10.19,4.39,.15,.22,sun)
    })
    m.box(0,10.55,0,11.1,.39,9.4,cream)
    m.cylinder(0,11.09,0,4.08,4.21,.78,24,old)
    m.cylinder(0,11.53,0,4.32,4.33,.19,24,lime)
    let rad=4.21
    for(let k=1;k<=8;k++) {
      const next=k===8?0:4.21*Math.sqrt(1-(k/8)**2)
      m.cylinder(0,11.62+(k-.5)*.45,0,next,rad,.45,24,k%2?stone:lime)
      rad=next
    }
  })
}

export function gateOfMercy(m:Mesh) {
  frame(m,0,low,0,pi/2-.041,()=>{
    wall(m,0,0,17.9,24.3,-16,8.42,stone)
    m.box(0,8.58,0,18.5,.46,24.93,cream)
    for(const x of [-4.1,4.1])for(const z of [-7.58,0,7.58]) {
      m.cylinder(x,8.93,z,3.75,3.8,.29,16,old)
      m.cylinder(x,9.45,z,2.6,3.71,.81,16,lime)
      m.cylinder(x,10.05,z,.78,2.64,.47,16,cream)
    }
    for(const a of [0,pi])frame(m,0,0,0,a,()=>{
      for(const x of [-3.72,3.72]) {
        opening(m,x,0,12.16,5.7,7.63,iron,cream,.46,13)
        frame(m,x,5.01,12.42,0,()=>arch(m,2.87,.44,.57,cream,lime,17))
        frame(m,x,0,12.22,0,()=>doors(m,4.77,4.59,true))
      }
      for(const x of [-7.44,0,7.44])shaft(m,x,12.58,5.03,.53,rose,true)
    })
  })
}

function northRange(m:Mesh) {
  const w=Math.hypot(319,8)
  frame(m,36.5,low,-216,Math.atan2(8,319),()=>{
    wall(m,0,1.15,w,1.85,-2,6.85)
    const paired=36,triple=128
    for(const [a,b] of [[-154,paired-6],[paired+6,triple-8],[triple+8,154]]) {
      frame(m,(a+b)*.5,0,6.9,0,()=>{
        const n=Math.ceil((b-a)/4)
        arcade(m,n,(b-a)/n,6.64-(b-a)/(2*n),.31)
        m.box(0,6.93,-3.03,b-a+.69,.47,7.98,cream)
        m.box(0,7.23,-3.05,b-a+.93,.19,8.16,lead)
      })
    }
    for(const [x,n] of [[paired,2],[triple,3]])frame(m,x,0,0,0,()=>{
      wall(m,0,3.78,n*4.5+1.95,7.78,-1,8.61)
      for(let i=0;i<n;i++) {
        const u=(i-(n-1)*.5)*4.5
        for(const a of [0,pi])frame(m,u,0,3.78,a,()=>{
          opening(m,0,0,3.91,3.76,6.9,glass,pale,.28)
          frame(m,0,0,3.94,0,()=>doors(m,3.18,4.9,true))
        })
      }
      m.box(0,8.72,3.78,n*4.5+2.45,.37,8.41,cream)
    })
    frame(m,-61,0,14,0,()=>{
      around(m,8,3.1,()=>shaft(m,0,0,5.15,.32,green))
      m.cylinder(0,5.37,0,3.85,3.79,.44,8,lime,pi/8)
      m.cylinder(0,6.05,0,3.11,3.11,.98,12,stone)
      m.cylinder(0,6.97,0,2.95,3.33,1.1,16,lead)
      m.cylinder(0,8.08,0,1.97,2.95,1.14,16,lead)
      m.cylinder(0,8.92,0,0,1.97,.61,16,lead)
    })
  })
}
