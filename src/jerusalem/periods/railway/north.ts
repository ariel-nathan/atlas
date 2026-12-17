import type {V3} from '../../../mesh.ts'
import type {Point} from '../../types.ts'
import type {M} from './stone.ts'
import {arcade,at,cedar,dome,hip,panel,pi,sides,stone,windowBay} from './stone.ts'

// Match the cut limestone of the adjoining curtains. Carved surfaces use
// solid colour so the masonry shader does not draw joints over the relief.
const wall=0xc8b59b, face=0xc9b79c, dressed=0xd5c7ad, light=0xdbcdb6
const shadow=0xa79479, recess=0x837663, band=0xbdab90

/** The stepped skyline alternates single stems, paired finials and low caps. */
function crown(m:M,x:number,z:number,y:number,w:number,n:number,yaw=0){
  m.push(x,y,z,yaw)
  const pitch=w/n
  m.box(0,0,0,w,.26,.73,band)
  for(let i=0;i<n;i++){
    const u=(i-(n-1)*.5)*pitch,a=pitch*.68
    stone(m,u,0,.09,1.06,a,.66,face)
    m.box(u,1.13,0,a*.72,.21,.64,dressed)
    if(i%4===1)continue
    const pair=i%2===0
    for(const s of pair?sides:[0]){
      const p=u+s*a*.235
      m.box(p,1.32,0,.36,.29,.47,wall)
      // One taper with a closed tip. Its foot sits inside the square
      // base, avoiding the hidden caps of two overlapping cylinders.
      const pt=(j:number,r:number,h:number):V3=>[p+r*Math.sin(j*2*pi/5),h,r*Math.cos(j*2*pi/5)]
      for(let j=0;j<5;j++){
        const a=pt(j,.13,1.8),b=pt(j+1,.13,1.8)
        m.quad(pt(j,.178,1.43),pt(j+1,.178,1.43),b,a,dressed)
        m.tri(a,b,[p,2.03,0],face)
      }
    }
  }
  m.pop()
}

/** Small stone projections, including the bay over the centre of the door. */
function bay(m:M,x:number,y:number,z:number,scale:number,peak:boolean){
  const a=scale
  m.push(x,y,z)
  for(const s of [-1,0,1]){
    m.box(s*.61*a,-.24*a,.41*a,.31*a,.7*a,.88*a,shadow)
    m.box(s*.61*a,-.66*a,.23*a,.3*a,.21*a,.55*a,band)
    m.box(s*.61*a,-.81*a,.12*a,.28*a,.12*a,.32*a,dressed)
  }
  m.box(0,.09*a,.45*a,1.86*a,.23*a,1.04*a,dressed)
  stone(m,0,.43*a,.19*a,1.53*a,1.66*a,.95*a,face)
  m.box(0,1.55*a,.43*a,1.86*a,.17*a,1.13*a,dressed)
  if(peak)hip(m,0,.42*a,1.69*a,1.77*a,1.05*a,.66*a,wall,0)
  else for(const s of [-1,0,1])m.box(s*.6*a,1.79*a,.73*a,.33*a,.41*a,.42*a,wall)
  m.pop()
}

/** Eight folded leaves catch the light on the circular façade bosses. */
function rosette(m:M,x:number,y:number,z:number,r:number){
  m.cylinder(x,y,z+.05,r,r,.13,12,band,0,pi/2)
  m.cylinder(x,y,z+.124,r*.86,r*.92,.075,12,dressed,0,pi/2)
  const p=(j:number,radius:number,h:number):V3=>[x+radius*Math.cos(j*pi/8),y+radius*Math.sin(j*pi/8),z+h]
  for(let i=0;i<16;i+=2){
    const a=p(i,r*.82,.166),b=p(i+1,r*.41,.166),c=p(i+2,r*.82,.166)
    m.tri(a,b,[x,y,z+.27],light).tri(b,c,[x,y,z+.27],wall)
  }
}

/** Recessed two-centre arch. A broad dressed lintel crosses the real
 * opening below it, as in the 1890s photochrom. The alley remains open. */
function portal(m:M){
  m.push(0,0,0,pi)
  const span=2.87,spring=5.8,rise=3.54
  for(const s of sides){
    stone(m,s*6.423,.013,-3,9.96,7.106,.15,face)
    stone(m,s*2.474,-.595,-3,5.98,.792,.92,dressed)
    m.box(s*2.12,5.3,-.63,.31,.42,.75,face)
    for(const [x,y,r] of [[4.5,8.42,.36],[8.15,8.42,.34],[6.74,12.83,.31],[3.47,12.99,.33]]){
      rosette(m,x*s,y,.091,r)
    }
  }
  stone(m,0,-.77,5.49,10.01,5.84,.68,band)
  m.box(0,5.89,-.27,5.03,.86,.33,dressed)
  m.box(0,6.38,-.24,5.14,.13,.42,light)
  m.box(0,7.04,-.368,2.11,.86,.14,shadow)
  m.box(0,7.04,-.266,1.8,.6,.112,dressed)
  // Two shallow raised courses suggest the tablet without invented text.
  for(const y of [6.93,7.15])m.box(0,y,-.19,1.54,.082,.05,band)
  const point=(i:number,grow:number,d:number):V3=>{
    const a=Math.acos(.45/1.45),q=a*Math.min(i,24-i)/12
    return [Math.sign(i-12)*(span+grow)*(1.45*Math.cos(q)-.45),
      spring+(rise+grow)*Math.sin(q)/Math.sin(a),d]
  }
  for(let i=0;i<24;i++){
    const a=point(i,0,.087),b=point(i+1,0,.087)
    m.material=14
    m.quad(a,b,[b[0],10.04,.087],[a[0],10.04,.087],face)
    m.material=0
    m.quad(point(i,0,-.45),point(i+1,0,-.45),b,a,shadow)
    for(const [l,h,d] of [[0,.08,.123],[.08,.34,.104],[.34,.41,.127],[.41,.52,.106]]){
      m.quad(point(i,l,d),point(i+1,l,d),point(i+1,h,d),point(i,h,d),l===.08?i%2?wall:band:dressed)
    }
    const c=point(i+.5,.218,.186)
    for(const r of [0,1]){
      const u=point(i+.48,.087+r*.24,.122)
      m.tri(point(i+.05,.22,.12),u,c,light).tri(c,u,point(i+.95,.22,.12),band)
    }
  }
  m.box(0,11.76,.095,1.86,2.63,.3,band)
  m.box(0,11.87,.286,1.42,2.17,.23,dressed)
  windowBay(m,0,10.98,.4,.86,1.33,.37,.082,recess,true,light)
  for(const y of [10.34,13.23])m.box(0,y,.25,2.19,.18,.55,dressed)
  for(let i=-3;i<=3;i++)m.box(i*.286,10.14,.18,.144,.25,.34,band)
  bay(m,0,14.76,.1,.91,false)
  for(const s of sides)bay(m,s*4.74,14.09,.04,.78,true)
  m.pop()
}

/** A low inner portal projects into the city, east of the exterior axis.
 * The paired shafts, disks and serrated cornice face the descending street. */
function cityFace(m:M){
  m.push(8.5,-3.6,15.51)
  arcade(m,1,5.74,-3,4.33,9.81,1.88,2.44,1.4,true,wall,14)
  m.push(0,0,1.125)
  arcade(m,1,6.06,-3,4.44,9.72,3.16,.84,.84,true,dressed,16)
  for(const s of sides){
    m.cylinder(s*2.89,2.19,.47,.131,.164,4.51,9,light)
    for(const y of [.13,4.35])m.box(s*2.89,y,.47,.43,.32,.4,band)
    rosette(m,s*3.21,6.62,.433,.26)
  }
  rosette(m,0,8.45,.433,.32)
  m.box(0,9.61,.45,7.24,.21,.41,dressed)
  for(let i=-15;i<=15;i++)m.box(i*.228,9.44,.46,.124,.16,.234,band)
  m.pop().pop()
}

/** Each return splays outwards by about 20 degrees. The adjacent curtain
 * meets the rear half of the wing, leaving the stepped corner in relief. */
function wing(m:M,s:number){
  const length=s>0?6.27:6.15,depth=length*Math.cos(pi/9),set=length*Math.sin(pi/9)
  const inner=9.975,outer=20.925,x0=inner+set,x1=(x0+outer)/2,w=outer-x0
  const back=s<0?3.49:3.86
  stone(m,s*x1,(back-depth)/2,-4.03,16.49,w,depth+back,wall)
  stone(m,s*(inner+set/2),back/2,-3,16.48,set+.04,back+.045,wall)
  // Close the wedge between the rectangular upper room and its angled side.
  const p=(x:number,y:number,z:number):V3=>[s*x,y,z]
  const a=p(inner,-3,0),b=p(x0,-3,-depth),c=p(x0,16.49,-depth)
  const e=p(inner,16.49,0),f=p(x0,16.49,0)
  m.material=14
  if(s>0)m.quad(a,e,c,b,face).tri(e,f,c,dressed)
  else m.quad(b,c,e,a,face).tri(c,f,e,dressed)
  m.material=0
  m.push(s*x1,0,-depth,pi)
  m.box(0,16.56,0,w+.12,.38,.68,face)
  bay(m,s*(w/2-.53),12.35,.017,1.22,true)
  for(let j=0;j<3;j++){
    for(let i=-1;i<=1;i++){
      const x=i*2.36+(j%2-.5)*.44
      m.box(x,j*.61+.4,.06,2.32,.59,.2,band)
      m.box(x,j*.61+.4,.161,2.16,.467,.104,face)
    }
  }
  crown(m,0,-.27,16.8,w,4)
  m.pop()
  crown(m,s*(outer-.29),(back-.31-depth)/2,16.8,depth+back-.95,5,pi/2)
  crown(m,s*(inner+set/2+.22),-depth/2,16.8,length-.28,3,pi/2-s*pi/9)
  // On the city side the roof steps down in front of the tall corners.
  crown(m,s*(outer+inner)*.5,back-.32,16.71,outer-inner,5)
  m.box(s*(outer+inner)*.5,16.46,back-.32,outer-inner,.32,.71,face)
  // The east wing continues farther into the city than the west one.
  const edge=s<0?6.74:11.13,u=s<0?-7.49:11.65,width=s<0?4.59:9.22
  stone(m,u,(edge+back)/2,s<0?-4.87:6.15,11.68,width,edge-back+.06,wall)
  if(s>0)stone(m,14.425,(edge+back)/2,-5.84,6.18,3.67,edge-back,wall)
  m.box(u,11.67,edge-.26,width,.23,.67,dressed)
  if(s>0)for(const x of [9.02,11.76,14.5]){
    windowBay(m,x,7.77,edge+.01,1.43,.67,.61,.18,recess,true,dressed)
  }
}

/** Old road spoil banks and low field walls seen on both sides of the
 * approach. The raised masonry beside the entrance survives above grade. */
function apron(m:M){
  // The dust-covered apron fans out at road level below the junction.
  m.material=7
  m.quad([-1.83,.036,0],[1.83,.036,0],[5.54,.036,-7.73],[-5.54,.036,-7.73],0xcdbfa3)
  m.material=0
  for(const s of sides){
    const x=s*10.53
    m.push(x,0,-12.86,-s*.133)
    for(let i=0;i<8;i++){
      const z=5.81-1.65*i,h=.63+i*.092+(s>0?.41:0)
      stone(m,0,z,-1.12,h,.83,1.69,band)
      m.box(0,h+.058,z,.89,.13,1.59,i%3?dressed:face)
    }
    m.pop()
    // Loose stone and low irregular shoulders are schematic, not a paving grid.
    for(let i=0;i<24;i++){
      const a=(i*31)%23,u=s*(7.15+.66*Math.sin(i*9.73)+a*.151)
      const z=-5.66-(i*7%23)*.51,k=.4+.25*Math.sin(i*18.27)
      m.box(u,k*.16,z,1.64+k,k+.33,.96+.62*k,i%3===1?wall:band,i*.68,.12*Math.sin(i),.127)
    }
  }
}

/** Four webs meet along groins from each corner. At the turn, the open
 * side of one vault has the same sprung profile as the next. The second
 * leg falls with the passage, right down to the inner arch. */
function vault(m:M,left:number,right:number,start:number,end:number,
  spring=3.8,endSpring=spring,rise=1.69,endRise=rise){
  const a=Math.acos(.45/1.45)
  for(const across of [false,true])for(const side of sides)for(const half of sides){
    const p=(i:number,edge:boolean):V3=>{
      const t=i*a/7,u=1.45*Math.cos(t)-.45,w=edge?1:u
      const x=((across?side*w:half*u)+1)/2,z=((across?half*u:side*w)+1)/2
      const y=spring+(endSpring-spring)*z+(rise+(endRise-rise)*z)*Math.sin(t)/Math.sin(a)
      return [left+(right-left)*x,y,start+(end-start)*z]
    }
    for(let i=0;i<7;i++){
      const a=p(i,false),b=p(i+1,false),c=p(i+1,true),d=p(i,true)
      const flip=(half*side<0)!==across
      if(i===0){
        if(flip)m.tri(a,b,c,shadow)
        else m.tri(a,c,b,shadow)
      }else if(flip)m.quad(a,b,c,d,band)
      else m.quad(a,d,c,b,band)
    }
  }
}

/** Plan from the 1935 10.B sheet, compared with Wilson. The front is at
 * V = 0. Positive U goes left as seen from outside the door. */
function halls(m:M){
  function block(left:number,right:number,start:number,end:number,top:number){
    stone(m,(left+right)/2,(start+end)/2,-5.84,top,right-left,end-start,wall)
  }
  // Outer faces and the full-thickness back wall of the blind recess.
  block(-9.975,-2.078,.064,3.86,10)
  block(2.078,9.975,.064,3.86,10)
  block(-5.54,-3.8,3.86,8.1,7.14)
  block(-5.54,-2.078,8.1,12.46,6.21)
  block(-2.078,2.078,9.58,12.46,6.21)
  block(2.078,6.85,8.1,12.46,6.21)
  block(4.41,6.85,12.46,14.81,6.21)
  block(10.15,12.59,3.86,14.81,6.21)
  // The low adjoining range and two arched bays on the opposite
  // side show against the higher parapet in the 1854 city view.
  block(12.59,16.26,11.13,16.89,2.31)
  block(16.26,19.69,3.86,16.89,2.31)
  m.box(16.14,2.39,16.75,7.27,.19,.48,dressed)
  stone(m,14.41,17.51,-6,-.11,3.55,1.25,wall)
  windowBay(m,-7.46,3.16,6.75,2.8,1.27,1.33,.15,recess,true,wall)
  windowBay(m,-7.46,7.93,6.75,2.8,1.68,1.55,.15,recess,true,wall)
  m.box(.655,6.26,12.43,12.54,.22,.41,dressed)
  // Stone above the vaults. The exit range has a separate, lower roof.
  stone(m,0,4.89,5.5,7.13,19.95,7.6,wall)
  stone(m,0,9.14,5.5,6.21,4.156,1.84,wall)
  stone(m,8.5,9.88,5.5,6.21,3.3,9.86,wall)
  stone(m,10.07,4.45,5.5,8.12,.19,1.19,face)
  m.box(8.5,6.26,12.55,8.19,.18,4.7,face)
  // The front lintel is flat. Its reveal closes against the first
  // pointed vault, including the corners above the folded leaves.
  const arch=(i:number):V3=>{
    const a=Math.acos(.45/1.45),t=a*Math.min(i,14-i)/7
    return [Math.sign(i-7)*2.078*(1.45*Math.cos(t)-.45),3.8+1.69*Math.sin(t)/Math.sin(a),1.098]
  }
  for(let i=0;i<14;i++){
    const a=arch(i),b=arch(i+1)
    m.quad(b,a,[a[0],5.5,1.098],[b[0],5.5,1.098],face)
  }
  // The last vault descends and ends on the curve of the inner arch.
  vault(m,-2.078,2.078,1.1,3.86)
  vault(m,-3.8,-2.078,3.86,8.1)
  vault(m,-2.078,2.078,3.86,8.1)
  vault(m,-2.078,2.078,8.1,9.58)
  vault(m,2.078,6.85,3.86,8.1)
  vault(m,6.85,10.15,3.86,8.1)
  vault(m,6.85,10.15,8.1,14.81,3.8,.73,1.69,1.88)
  // A raised course follows the spring of each bay.
  for(const s of sides){
    m.box(s*1.965,2.51,1.38,.204,5.57,1.85,0x554436)
    m.box(s*2.08,3.74,2.64,.26,.19,2.47,dressed)
    m.box(s*2.079,3.74,8.83,.26,.19,1.52,dressed)
    m.box(4.464,3.74,5.98+s*2.12,4.8,.19,.27,dressed)
    for(const u of [2.078,6.85])m.box(u,3.53,5.98+s*2.12,.447,.26,.37,band)
  }
  stone(m,-3.51,5.98,-3,.12,.6,3.94,band)
  m.box(-3.51,.15,5.98,.68,.17,4.03,dressed)
  stone(m,0,9.32,-3,-.234,4.15,.533,band)
  m.box(0,-.185,9.29,4.16,.178,.66,dressed)
  m.box(0,3.74,9.51,4.19,.19,.2,dressed)
}

export function damascus(m:M){
  // Pivot at the outer threshold. Local x runs north-east and +z goes
  // into the city. The site marker remains in the first chamber.
  m.push(-2.6,0,-3,.73)
  stone(m,0,4.32,9.94,14.47,19.95,8.71,face)
  halls(m)
  stone(m,0,.31,14.41,14.84,19.95,.73,face)
  stone(m,0,8.35,14.41,14.84,19.95,.73,face)
  crown(m,0,.31,14.86,19.95,8)
  crown(m,0,8.35,14.86,19.95,9)
  // Upper arches visible over the low inner portal in Salzmann’s photograph.
  windowBay(m,-2.36,10.34,8.73,4.18,1.24,1.88,.23,recess,true,dressed,12)
  for(const x of [-6.64,1.94,6.82])windowBay(m,x,11.74,8.73,1.18,1.01,.57,.13,recess,true,dressed)
  portal(m)
  cityFace(m)
  for(const s of sides)wing(m,s)
  apron(m)
  shopLane(m)
  // A low wall and sparse foliage occupy the small plot on the west.
  stone(m,-11.76,13.34,-4.73,-1.84,8.09,.73,band)
  stone(m,-7.93,17.04,-4.76,-2.41,.63,7.91,wall)
  for(const [x,z,r] of [[-11.35,17.2,1.83],[-14.77,20.83,1.38],[-11.01,23.82,1.14]]){
    m.cylinder(x,-3.3,z,.103,.22,4.27,7,0x795d46)
    for(let k=0;k<5;k++){
      const u=x+Math.sin(k*2.51)*r*.73,v=z+Math.cos(k*2.51)*r*.71
      m.beam([x,-2.62,z],[u,-.86,v],.105,0x6d5944)
      m.sphere(u,-1.2+Math.sin(k*1.37)*.38,v,r,r*.88,r*.91,k%2?0x828153:0x70784b,6)
    }
  }
  m.pop()
}

/** Low premises on the falling street. The west front appears as a
 * continuous edge on Wilson’s plan. Individual door bays are estimates. */
function shopLane(m:M){
  for(const [u,z,h,k,yaw,n] of [
    [4.13,23.12,-4.16,.28,1.545,3],
    [4.02,35.04,-5.57,.33,1.249,4],
    [-.16,47.58,-6.77,.2,1.249,4],
    [17.93,23.46,-4.16,.28,-1.90,3],
    [12.49,35.05,-5.57,.33,-1.89,4],
    [8.23,47.53,-6.77,.2,-1.90,4]
  ]){
    m.push(u,h,z,yaw)
    for(let i=0;i<n;i++){
      const x=(i-(n-1)*.5)*3.18
      m.push(x,x*k*Math.sin(yaw)/3.18,0)
      stone(m,0,-2.18,-2.53,3.64,3.178,4.36,wall)
      m.box(0,3.66,-2.12,3.17,.162,4.68,dressed)
      windowBay(m,0,-.35,.013,2.43,2.39,.82,.16,i%2?cedar:0x4e4439,true,dressed)
      m.box(0,.48,.11,2.3,.95,.35,i%2?band:cedar)
      m.box(0,.96,.163,2.49,.09,.52,dressed)
      if(i%3!==2){
        m.box(0,3.04,.57,3.13,.094,1.2,i%2?0xc1aa89:0xd1c2a6,0,.113)
        for(const s of sides)m.beam([s*1.34,2.41,.14],[s*1.34,2.94,1.04],.069,cedar)
      }
      m.pop()
    }
    m.pop()
  }
}

function fountain(m:M){
  // Front looks north-northwest toward the fork. The small shaded shops
  // run back with al-Wad. The trough is left dry.
  m.push(0,0,0,pi+.356)
  stone(m,0,-.41,-1.65,4.02,4.49,3.29,wall)
  m.box(0,4.04,-.41,4.63,.17,3.42,dressed)
  dome(m,0,-.05,4.09,1.844,1.075,0xe1d8bd,14)
  m.push(0,0,1.68)
  arcade(m,1,3.91,-1.58,2.03,4.06,1.69,.58,.91,true,face,14)
  for(const s of sides){
    for(let j=0;j<5;j++)m.box(1.963*s,.206+j*.397,.462,.566,.385,.047,j%2?band:0xa48e78)
    const x=.667*s
    panel(m,x,.49,-.431,.89,1.31,0x393b35)
    for(let k=0;k<5;k++)m.box(x,.6+k*.26,-.387,.88,.03,.041,shadow)
    for(let k=0;k<3;k++)m.box(x+(k-1)*.267,1.15,-.391,.032,1.31,.038,shadow)
    stone(m,x,-.072,-.48,.43,1.182,.74,dressed)
    m.box(x,.43,-.06,1.07,.03,.68,shadow)
    m.box(x,.49,.24,1.24,.16,.15,light)
  }
  m.box(0,2.65,-.389,.78,.51,.138,band)
  m.box(0,2.65,-.29,.67,.431,.076,dressed)
  m.pop().pop()
  m.push(5.13,.2,5.31,pi-.728)
  for(let i=-1;i<=1;i++){
    const x=3.15*i
    stone(m,x,0,-2.21,3.98,3.145,5.41,face)
    windowBay(m,x,-.1,2.713,2.37,2.13,.67,.17,i?cedar:0x4d453f,true,dressed)
    m.box(x,3.06,3.38,3.145,.114,1.55,i?0xc4ab8d:0xa8907a,0,.17)
  }
  m.box(0,4.05,0,9.57,.19,5.55,dressed)
  m.pop()
}
export const shurbaji=at('shurbaji','Al-Shurbaji fountain',-19.4,-449.2,6,33,-2.896,
  'The domed fountain stands where the descending street divides. A 1686 endowment linked its upkeep to shops. The date when water ceased to flow is uncertain.',fountain)

// The terrain grid is 5 m here. Short terraces distribute the drop through
// the gateway and the change back to the citywide elevation model.
const c=Math.cos(.73),s=Math.sin(.73)
export function bandAt(u:number,v:number):Point{return [-61.6+c*u+s*v,-517-s*u+c*v]}
function bench(outline:Point[],altitude:number){return {outline,altitude}}
function course(w:number,a:number,b:number,h:number,left=-w){
  return bench([bandAt(left,a),bandAt(w,a),bandAt(w,b),bandAt(left,b)],h)
}
function strip(x:number,z:number,w:number,h:number,d=4.3){
  return bench([[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]],h)
}
// As the streets leave the gate, the surveyed depression is deeper than
// the coarse terrain. Step the banks back up beneath the flanking houses.
function valley(x:number,z:number,w:number,h:number,west:number,east:number){
  return [strip(x,z,w,h),strip(x-w-7.5,z,6.7,h+west),strip(x+w+7.5,z,6.7,h+east)]
}
export const northPads=[
  // Wilson BM 2473.3 ft and the Survey of Palestine’s 754.02 m mark.
  course(21.2,-15.4,4.48,754.02),
  course(14.7,-24,-18.4,754.37),
  // The hall falls slightly to the east. The longer leg then drops
  // through the lower portal to Wilson’s 2462 ft spot.
  course(1.17,5,6.9,753.96,-17),
  course(5.55,5,6.9,753.7,1.36),
  course(17,5,6.9,753.2,5.77),
  course(2,8,10.7,753.45,-17),
  course(5.55,8,10.7,752.96,2.2),
  course(17,8,10.7,752.55,5.77),
  course(22.5,11.9,14.9,751.57,-16),
  course(23.9,16.1,19.5,750.42,-15),
  course(23.4,22,25.5,749.63,-14.7),
  course(20.3,29,33.7,748.8,-14.3),
  course(16.9,38,42.1,747.92,-14.7),
  course(14.6,45,49.7,747.17),
  ...valley(-23,-475,12,746.46,2.21,2.16),
  ...valley(-21,-465,15,745.47,2.74,2.61),
  strip(-16,-455,22,744.35)
]
