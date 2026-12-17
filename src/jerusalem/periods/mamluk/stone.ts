import type {MeshBuilder as M, V3} from '../../../mesh.ts'

export const pi=Math.PI
export const chalk=0xe2d4b7, almond=0xcbb898, sand=0xb6a080, amber=0x947859, cream=0xd6c4a4
export const red=0x9f5843, rose=0xba7860, basalt=0x534644, ink=0x362e2b, timber=0x754630
export const glass=0x365353, lead=0x717981, pewter=0x8e9492, bronze=0xb58b45, jade=0x436f67
export const striped=[red,chalk,basalt,chalk], stone=[almond,cream,chalk,cream]

/** Local elevation is measured from the foot of each piece. Façades look along +z. */
export function block(m:M,x:number,b:number,z:number,w:number,h:number,d:number,c=almond) {
  m.box(x,b+h/2,z,w,h,d,c)
}
export function panel(m:M,x:number,b:number,z:number,w:number,h:number,c:number) {
  const l=x-w/2,r=x+w/2
  m.quad([l,b,z],[r,b,z],[r,b+h,z],[l,b+h,z],c)
}
export function course(m:M,x:number,y:number,z:number,w:number,d:number,h=.19,c=chalk) {
  block(m,x,y,z,w+.28,h,d+.28,c)
}
export function rooms(m:M,x:number,z:number,w:number,d:number,h:number,c=almond,b=-1) {
  block(m,x,b,z,w,h-b,d,c)
  course(m,x,h-.14,z,w,d,.21,cream)
  for(const s of [-1,1]) {
    block(m,x,h+.06,z+s*(d/2-.12),w,.39,.26,c)
    block(m,x+s*(w/2-.12),h+.06,z,.26,.39,d-.53,c)
  }
}
export function disc(m:M,x:number,y:number,z:number,r:number,c:number,n=12) {
  for(let i=0;i<n;i++){
    const a=2*pi*i/n,b=2*pi*(i+1)/n
    m.tri([x,y,z],[x+r*Math.cos(a),y+r*Math.sin(a),z],[x+r*Math.cos(b),y+r*Math.sin(b),z],c)
  }
}
export function medallion(m:M,x:number,y:number,z:number,r:number,c=bronze) {
  disc(m,x,y,z,r,amber,16)
  disc(m,x,y,z+.01,r*.87,chalk,16)
  for(let i=0;i<8;i++){
    const p=(k:number,s:number):V3=>{
      const a=(i+k)*pi/4
      return [x+Math.cos(a)*r*s,y+Math.sin(a)*r*s,z+.023]
    }
    m.quad(p(0,0),p(-.5,.39),p(0,.82),p(.5,.39),i%2?c:basalt)
  }
  disc(m,x,y,z+.034,r*.25,jade,8)
}

type Shape=(t:number,extra:number)=>[number,number]
// t runs from one springing (-1) through the apex to the other (+1).
// Moving the centres apart turns the semicircle into a two-centred arch.
function profile(width:number,rise:number,point:number):Shape{
  const r=width/2,k=point*r,arc=Math.acos(k/(r+k)),s=Math.sin(arc)
  return (t,extra)=>{
    const a=(1-Math.abs(t))*arc
    return [Math.sign(t)*((r+k)*Math.cos(a)-k)*(1+extra/r),(rise+extra)*Math.sin(a)/s]
  }
}

/** Extruded voussoirs, soffit and optional masonry up to a level roof.
 * Every arch has a passable opening unless a backing is separately supplied. */
export function arch(m:M,x:number,y:number,z:number,w:number,h:number,ring:number,d:number,
                     colors=stone,top=0,n=10,point=.45) {
  const curve=profile(w,h,point)
  const p=(t:number,e:number,depth:number):V3=>{
    const [u,v]=curve(t,e)
    return [x+u,y+v,z-depth]
  }
  const flat=(a:V3):V3=>[a[0],top,a[2]]
  for(let j=0;j<n;j++) {
    const t=j*2/n-1,u=(j+1)*2/n-1
    const a=p(t,0,0),b=p(u,0,0),c=p(u,ring,0),e=p(t,ring,0)
    const color=colors[j%colors.length]
    m.quad(a,b,c,e,color)
    if(d>0) {
      const f=p(t,0,d),g=p(u,0,d),i=p(u,ring,d),k=p(t,ring,d)
      if(!j)m.quad(f,a,e,k,color)
      if(j===n-1)m.quad(b,g,i,c,color)
      m.quad(f,g,b,a,color).quad(g,f,k,i,color)
      if(top>0) {
        m.quad(e,c,flat(c),flat(e),almond).quad(i,k,flat(k),flat(i),sand)
      } else m.quad(e,c,i,k,color)
    }
  }
}

export function shade(m:M,x:number,b:number,z:number,w:number,h:number,rise:number,c=ink,point=.35,n=8) {
  const curve=profile(w,rise,point)
  panel(m,x,b,z,w,h,c)
  const apex:V3=[x,b+h,z]
  const p=(i:number):V3=>{
    const [a,d]=curve(i*2/n-1,0)
    return [x+a,b+h+d,z]
  }
  for(let i=0;i<n;i++)m.tri(apex,p(i+1),p(i),c)
}

export function light(m:M,x:number,y:number,z:number,w:number,h:number,c=ink,fine=false) {
  const rise=w*.61
  shade(m,x,y,z,w,h-rise,rise,c)
  panel(m,x,y+h*.12,z+.015,w*.08,h*.79,amber)
  panel(m,x,y+h-rise-.14,z+.016,w,.105,sand)
  if(fine) {
    block(m,x,y-.11,z,w+.3,.14,.29,chalk)
    arch(m,x,y+h-rise,z+.08,w,rise,.12,.11,stone,0,6,.35)
    for(const s of [-1,1])panel(m,x+s*(w*.5+.05),y,z+.03,.13,h-rise,cream)
  }
}
export function grille(m:M,x:number,y:number,z:number,w:number,h:number,bars=5) {
  panel(m,x,y,z,w,h,ink)
  for(let k=1;k<bars;k++)panel(m,x+w*(k/bars-.5),y,z+.03,.049,h,0x918265)
  const rows=Math.round(h/w*bars)
  for(let i=1;i<rows;i++)panel(m,x,y+h*i/rows,z+.04,w,.042,0x776b53)
  for(const s of [-1,1])block(m,x+s*w/2,y,z,.1,h,.24,cream)
  block(m,x,y-.13,z,w+.34,.17,.43,chalk)
}
export function door(m:M,x:number,b:number,z:number,w:number,h:number) {
  panel(m,x,b,z,w,h,ink)
  for(const s of [-1,1]){
    const u=x+s*w*.24
    panel(m,u,b+.04,z+.012,w*.46,h-.13,timber)
    for(let i=0;i<3;i++) {
      panel(m,u,b+h*(i+.21)/3,z+.026,w*.36,h*.246,0x593627)
      panel(m,u,b+h*(i+.35)/3,z+.04,w*.298,h*.157,0x70432f)
      panel(m,u,b+h*(i+.03)/3,z+.03,w*.455,h*.028,basalt)
    }
    disc(m,x+s*w*.079,b+h*.47,z+.059,w*.035,bronze,8)
  }
}

/** Faceted muqarnas cells deepen out of the recess with each tier. */
export function cells(m:M,x:number,y:number,z:number,width:number,step:number,tiers:number) {
  for(let row=0;row<tiers;row++) {
    const n=2*(tiers-row)+3,w=width/(2*tiers+3),b=y+step*row
    for(let i=0;i<n;i++){
      const u=x+w*(i-(n-1)/2),v=z+step*(row*.38+Math.abs(i-(n-1)/2)*.12)
      const left:V3=[u-w/2,b+step,v],right:V3=[u+w/2,b+step,v]
      const front:V3=[u,b+step*1.14,v+step*.52],tip:V3=[u,b+step*.05,v+step*.31]
      m.tri(left,tip,front,(row+i)%3?chalk:cream).tri(tip,right,front,almond)
      m.tri(left,right,tip,amber)
      m.tri(left,front,right,cream)
    }
  }
}

/** Recessed doorway, alternating lintel keys, coloured inlay, star and benches. */
export function portal(m:M,x:number,y:number,z:number,w:number,h:number,tiers=3) {
  m.push(x,y,z)
  const r=w*.35
  panel(m,0,0,.05,w*.94,h*.67,amber)
  shade(m,0,.08,.064,w*.77,h*.65,r,sand)
  for(const s of [-1,1]) {
    for(let j=0;j<12;j++)block(m,s*w*.45,j*h*.055,.24,w*.125,h*.055,.5,striped[j%4])
    block(m,s*w*.319,0,.14,w*.045,h*.56,.23,chalk)
    block(m,s*w*.29,0,.39,w*.20,.46,.73,cream)
    block(m,s*w*.29,.46,.41,w*.215,.11,.8,chalk)
    panel(m,s*w*.297,h*.224,.212,w*.089,h*.176,basalt)
    for(let i=0;i<3;i++)medallion(m,s*w*.297,h*(.244+i*.063),.22,w*.039)
  }
  door(m,0,.025,.10,w*.397,h*.389)
  for(let j=0;j<7;j++){
    const k=w*.074
    block(m,(j-3)*k,h*.39,.146,k,h*.045,.15,striped[j%4])
    panel(m,(j-2.69)*k,h*.407,.231,k*.66,h*.015,striped[j%4])
  }
  medallion(m,0,h*.535,.112,Math.min(h*.084,w*.154))
  cells(m,0,h*.645,.12,w*.735,h*.218/tiers,tiers)
  arch(m,0,h*.66,.6,w*.775,r,w*.119,.46,striped,0,14)
  block(m,0,h-.23,.31,w*1.057,.18,.76,cream)
  m.pop()
}

export function shaft(m:M,x:number,y:number,z:number,r:number,h:number,c=cream,n=8) {
  m.cylinder(x,y+h*.5,z,r*.83,r,h,n,c)
  m.cylinder(x,y+.105,z,r*1.12,r*1.4,.21,n,almond)
  m.cylinder(x,y+h-.22,z,r*1.42,r*.85,.34,n,chalk)
  block(m,x,y+h-.1,z,r*2.82,.145,r*2.82,sand)
}
export function arcade(m:M,n:number,pitch:number,h:number,rise:number,pier:number,d:number,c=stone,
                       top=0,columns=false) {
  for(let j=0;j<=n;j++) {
    const x=(j-n/2)*pitch
    if(j>0)arch(m,x-pitch/2,h,d/2,pitch-pier,rise,pier*.5,d,c,top,8)
    if(columns&&j&&j<n)shaft(m,x,0,0,pier*.355,h)
    else {
      block(m,x,-.65,0,pier,h+.65,d,cream)
      block(m,x,h-.19,0,pier+.24,.19,d+.24,chalk)
      block(m,x,-.13,0,pier+.16,.44,d+.16,sand)
    }
  }
  if(top>0)block(m,0,top-.18,0,pitch*n+pier+.18,.25,d+.22,chalk)
}

/** A lathed shell with a genuine opening when its last radius is nonzero. */
export function lathe(m:M,x:number,y:number,z:number,profile:[number,number][],n:number,c:number,
                      alt=c,inside=false) {
  const p=(j:number,k:number):V3=>{
    const [r,b]=profile[k],a=2*pi*(j%n)/n
    return [x+r*Math.sin(a),y+b,z+r*Math.cos(a)]
  }
  for(let k=1;k<profile.length;k++)for(let j=0;j<n;j++){
    const a=p(j,k-1),b=p(j+1,k-1),u=p(j+1,k),v=p(j,k)
    if(!profile[k][0])m.tri(a,b,u,j%2?alt:c)
    else m.quad(a,b,u,v,j%2?alt:c)
    if(inside)m.quad(b,a,v,u,amber)
  }
}
export function dome(m:M,x:number,y:number,z:number,r:number,h:number,c=cream,n=12,bands=4,alt=c) {
  const arc:[number,number][]=[]
  for(let j=0;j<bands;j++){
    const a=j*pi/(2*bands)
    arc.push([r*Math.cos(a),h*Math.sin(a)])
  }
  arc.push([0,h])
  lathe(m,x,y,z,arc,n,c,alt)
}
export function crest(m:M,x:number,y:number,z:number,k=1) {
  m.cylinder(x,y+k*.54,z,.054*k,.106*k,1.35*k,8,bronze)
  for(const [a,r] of [[.1,.25],[.51,.186],[.84,.118]])m.sphere(x,y+k*a,z,k*r,k*r*1.17,k*r,bronze,7)
  // Open crescent, facing out from each side.
  const p=(j:number,f:number):V3=>{
    const a=(j-6)*pi/8,r=(.28+f*.112*(1-Math.abs(j-6)/6))*k
    return [x+Math.sin(a)*r,y+1.52*k-Math.cos(a)*r,z]
  }
  for(let j=0;j<12;j++){
    const a=p(j,1),b=p(j+1,1),u=p(j+1,0),v=p(j,0)
    m.quad(a,b,u,v,bronze).quad(v,u,b,a,bronze)
  }
}
export function gable(m:M,x:number,y:number,z:number,w:number,h:number,d:number,c=lead,yaw=0) {
  m.push(x,y,z,yaw)
  const slope=Math.atan2(2*h,w)
  for(const s of [-1,1]) {
    m.box(s*w/4,h/2,0,Math.hypot(w/2,h)+.17,.26,d+.34,c,0,0,-s*slope)
    m.tri([-s*w/2,0,s*d/2],[s*w/2,0,s*d/2],[0,h,s*d/2],sand)
  }
  block(m,0,h-.05,0,.22,.22,d+.4,pewter)
  m.pop()
}
export function minaret(m:M,x:number,z:number,h:number,w:number,rich=false) {
  m.push(x,0,z)
  const b=h-7.12
  block(m,0,-1,0,w,b+1,w,cream)
  for(const y of [.31,.63,.924]) course(m,0,y*b,0,w,w,.29,sand)
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    for(const y of [.2,.52,.805])light(m,0,y*b,w/2+.034,w*.132,w*.329,basalt)
    if(rich) {
      for(const s of [-1,1])panel(m,s*w*.415,.14,w/2+.028,.16,b-.21,sand)
      arch(m,0,.775*b,w/2+.12,w*.72,w*.638,.18,.19,[amber,cream],0,8)
      medallion(m,0,b*.432,w/2+.04,w*.214,red)
    }
    m.pop()
  }
  for(let i=0;i<3;i++)course(m,0,b+i*.27,0,w+i*.61,w+i*.61,.29,i%2?sand:almond)
  block(m,0,b+.8,0,w+1.8,.27,w+1.8,chalk)
  block(m,0,b+1.07,0,w*.632,3.6,w*.632,almond)
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    block(m,0,b+1.05,w/2+.72,w+1.6,.83,.17,cream)
    for(let j=-1;j<=1;j++)block(m,j*(w*.5+.72),b+1.06,w/2+.72,.17,3.06,.17,amber)
    light(m,0,b+1.17,w*.316+.032,.77,2.47)
    m.pop()
  }
  block(m,0,b+4.11,0,w+2.02,.28,w+2.02,amber)
  block(m,0,b+4.39,0,w+1.89,.16,w+1.89,cream)
  m.cylinder(0,b+4.97,0,w*.318,w*.331,.85,8,almond,pi/8)
  dome(m,0,b+5.39,0,w*.321,1.73,cream)
  crest(m,0,h,0,.53)
  m.pop()
}
