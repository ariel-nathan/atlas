import type {MeshBuilder, V3} from '../../../mesh.ts'
import {PI, sin, cos, sequence, cream, buff, iron, lime, ochre, cedar, panel} from './craft.ts'

const cypressLeaves=[0x344934,0x415737,0x3b5237,0x40533c,0x485d3a]
const orchardLeaves=[0x515f31,0x76813e,0x596e3b,0x637438,0x587040]
const oliveLeaves=[0x66724d,0x8c9466,0x777e54,0x79835a,0x839069]

// Narrow evergreens break the long courses of pale terrace walls.
export function cypress(m:MeshBuilder,x:number,y:number,z:number,h:number,seed:number) {
  const rand=sequence(seed), r=h*(.083+rand()*.043)
  m.cylinder(x,y+.13*h,z,.081,.157,.276*h,6,0x664c34)
  const ring=(v:number,w:number):V3[]=>Array.from({length:7},(_,i)=>{
    const a=2*PI*i/7, radial=r*w*(.846+.282*rand())
    return [x+sin(a)*radial+v*v*r*.19,y+(v+.045*rand())*h,z+cos(a)*radial]
  })
  let low=ring(.094,.22)
  for(const [v,w] of [[.165,.91],[.31,1],[.49,.82],[.62,.706],[.785,.489],[.914,.219]]) {
    const high=ring(v,w)
    for(let i=0;i<7;i++) {
      const j=(i+1)%7,c=Math.floor(rand()*5)
      m.tri(low[i],low[j],high[i],cypressLeaves[c])
      m.tri(high[i],low[j],high[j],cypressLeaves[(c+2)%5])
    }
    low=high
  }
  for(let i=0;i<7;i++)
    m.tri(low[i],low[(i+1)%7],[x+r*.225,y+h,z],0x4c643f)
}

export function orchard(m:MeshBuilder,x:number,y:number,z:number,size:number,seed:number,lemon=false) {
  const rnd=sequence(seed),leaves=lemon?orchardLeaves:oliveLeaves
  m.push(x,y,z,2*PI*rnd())
  const fork:V3=[.11*size,1.03*size,-.14*size]
  m.beam([-.063,-.083,.07],fork,.369*size,0x6b5038)
  for(let i=0;i<6;i++) {
    const a=2*PI*i/6,d=size*(.9+.31*rnd())
    const b:V3=[sin(a)*d*.702,(1.39+.337*rnd())*size,cos(a)*.702*d]
    const t:V3=[sin(a)*d,b[1]+.69*size,cos(a)*d]
    m.beam(fork,b,.165*size,cedar)
    m.beam(b,t,.103*size,0x644d39)
    for(let j=0;j<2;j++) {
      const s=.61+.41*rnd()
      m.sphere(t[0]*(1-j*.4),t[1]+j*size*.611,t[2]*(1-j*.47),
        s*size,.83*s*size,s*size,leaves[(i*2+j)%5],5)
    }
    if(lemon) for(let j=0;j<3;j++) {
      const r=(.587+.203*rnd())*size
      const u=a+.9*rnd()-.45
      m.sphere(t[0]+r*sin(u),t[1]-.162+rnd()*.32,t[2]+r*cos(u),.07,.096,.07,0xe2b332,4)
    }
  }
  m.pop()
}

export function flowers(m:MeshBuilder,x:number,y:number,z:number,scale:number,seed:number) {
  const random=sequence(seed)
  for(let i=0;i<13;i++) {
    const angle=2*PI*i/13,l=scale*(.29+random()*.44),t=l*.31
    const p:V3=[x+l*sin(angle),y+l*(.19+random()),z+l*cos(angle)]
    const a:V3=[x+t*cos(angle),y-.036,z-t*sin(angle)]
    const b:V3=[x-t*cos(angle),y-.036,z+t*sin(angle)]
    m.tri(a,b,p,orchardLeaves[i%5]).tri(b,a,p,oliveLeaves[i%5])
    if(i%3===0) {
      const [u,v,w]=p
      const c=i%2?0xbd5147:0xe29871
      m.tri([u-.084,v+.066,w],[u,v-.064,w+.033],[u+.084,v+.066,w],c)
      m.tri([u-.078,v+.06,w],[u+.078,v+.06,w],[u,v-.079,w-.082],c)
    }
  }
}

export function urn(m:MeshBuilder,x:number,y:number,z:number,seed:number) {
  m.cylinder(x,y+.238,z,.363,.201,.495,8,0xa5593e)
  m.cylinder(x,y+.474,z,.385,.384,.093,8,0xcb7b51)
  m.cylinder(x,y+.516,z,.334,.331,.025,8,0x7a624a)
  flowers(m,x,y+.535,z,.758,seed)
}

export function rail(m:MeshBuilder,x:number,y:number,z:number,w:number,yaw=0,tint=iron) {
  m.push(x,y,z,yaw)
  const n=Math.ceil(w/1.63)
  for(let j=0;j<=n;j++) m.box(w*(j/n-.5),.483,0,.067,1.025,.068,tint)
  for(const h of [.254,.599,.968]) m.box(0,h,0,w,.054,.061,tint)
  m.pop()
}

// Ceramic panels along the courts. The lines indicate layout only.
export function plaque(m:MeshBuilder,x:number,y:number,z:number,w:number,h:number,seed:number) {
  const random=sequence(seed)
  const edge=[0x33678b,0x376c69,0x904f37,0x425689][seed%4]
  m.box(x,y,z,w,h,.061,edge)
  panel(m,x,y,z+.041,w-.076,h-.081,0xf3e6cc)
  for(const s of [-1,1]) {
    panel(m,x+s*(w/2-.095),y,z+.049,.018,h-.19,edge)
    panel(m,x,y+s*(h/2-.095),z+.049,w-.19,.018,edge)
  }
  panel(m,x,y+.364*h,z+.052,.453*w,.051,edge)
  for(let j=0;j<11;j++)
    panel(m,x,y+(.26-.058*j)*h,z+.054,w*(.398+.309*random()),.021,edge)
}

// Random lengths and broken faces distinguish the rough fieldstone banks
// from the long, regular courses of a façade.
export function bank(m:MeshBuilder,x:number,y:number,z:number,w:number,h:number,seed:number,yaw=0) {
  const random=sequence(seed),tones=[ochre,0xb79773,0xb5a080,buff,0x9d8163,0xc09e7b]
  m.push(x,y,z,yaw)
  m.box(0,h/2-.146,-.245,w,h+.292,.49,0x8e765a)
  const n=Math.ceil(h/.417),row=h/n
  for(let j=0;j<n;j++) {
    let a=-w/2
    while(w/2-a>.046) {
      let d=Math.min(w/2-a,.455+random()*.881)
      if(w/2-a-d<.23) d=w/2-a
      const t=.041+random()*.077,k=.042+random()*.093
      const l=a+.012,r=a+d-.012,b=row*j+.008
      const top=b+row-.023,tone=tones[Math.floor(random()*tones.length)]
      m.quad([l,b,t],[r,b,t],[r-k,top,t],[l+.036,top,t],tone)
      m.quad([l+.036,top,t],[r-k,top,t],[r,top+.02,0],[l,top+.02,0],buff)
      a+=d
    }
  }
  m.box(0,h+.061,-.217,w+.086,.151,.718,seed%2?lime:cream)
  m.pop()
}
