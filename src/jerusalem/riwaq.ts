import type {MeshBuilder,V3} from '../mesh.ts'
import {cotton} from './cotton.ts'

/** Court edge under and above the west portico.
 * Local x runs north, z projects into the court and y is relative to
 * its paving. The two end points inside each run are the outer pier
 * centres. See the 1:500 plan and map controls in core-integration.md. */
const limestone=0xcfbea0,face=0xdacbb2,shade=0xb7a68d,lime=0xe6d6b9
const grey=0x907f6b,mahogany=0x794b3e,iron=0x373831,glaze=0x3c4645
const arcade=[0xc5b596,0xcfbda0,0xcab997,0xd5c7ab,0xc4b092]

export const northPiers=[
  7.28,13.18,18.6,23.7,28.53,33.67,38.78,43.97,
  49.61,54.49,59.64,64.82,70.29,75.54,80.09,84.79,
  89.62,94.62,99.47,104.4,109.1,114.59,119.99,124.78
]
const southPiers=[-21.08,-15.03,-7.31]
export const archFoot={iron:46.79,ablution:-18.25}

function block(m:MeshBuilder,left:number,right:number,base:number,top:number,back:number,front:number,tone:number){
  m.box((left+right)/2,(base+top)/2,(back+front)/2,right-left,top-base,front-back,tone)
}

/** Open two-centred arch, with the keystone above a real curved soffit.
 * Use a segmented intrados to shade the underside and frame the view
 * down the passage. The voussoirs project slightly past the spandrel. */
function arch(m:MeshBuilder,x:number,spring:number,r:number,rise:number,top:number,front:number,depth:number,border:number,n:number,tint=0){
  const h=.22*r,radius=r+h
  const f=rise/Math.sqrt(radius*radius-h*h)
  const angle=Math.acos(h/radius)
  const back=(a:V3,d=depth):V3=>[a[0],a[1],front-d]
  const crown=(a:V3):V3=>[a[0],top,a[2]]
  const xy=(i:number,dr:number,project:number):V3=>{
    const t=angle*(1-Math.abs(i/n-1)),s=i<n?-1:1
    const u=i===n?0:r-radius*(1-Math.cos(t))
    return [x+s*u*(1+dr/r),spring+f*(radius+dr)*Math.sin(t),front+project]
  }
  const split=border*.39
  const mat=m.material
  for(let i=0;i<2*n;i++){
    const a=xy(i,0,0),b=xy(i+1,0,0),c=xy(i,0,split),d=xy(i+1,0,split)
    const p=xy(i,border,split),q=xy(i+1,border,split)
    const color=tint===1?(i%2?lime:grey):tint===2?(i%2?face:mahogany):arcade[(i+3*n)%arcade.length]
    m.material=0
    m.quad(c,d,q,p,color).quad(p,q,back(q,0),back(p,0),shade)
    m.material=mat
    m.quad(back(p,0),back(q,0),crown(back(q,0)),crown(back(p,0)),limestone)
    m.quad(back(b),back(a),crown(back(a)),crown(back(b)),shade)
    m.quad(c,back(a),back(b),d,shade)
  }
  m.material=mat
}

// A pair of intersecting pointed vaults. At a fixed height the opening
// is the union of two strips. Stitch the corners of the strips, leaving
// the passage along the wall open all the way up to its own crown.
function vault(m:MeshBuilder,x:number,r:number){
  const half=2.015,centre=-3.965
  const theta=Math.acos(.22/1.22)
  function ring(k:number):V3[]{
    const t=theta*k/8
    const w=k===8?0:1.22*Math.cos(t)-.22,y=2.7+2.38*Math.sin(t)/Math.sin(theta)
    const a=x-r*w,b=x+r*w,c=centre-half*w,d=centre+half*w
    return [[a,y,c],[b,y,c],[b,y,d],[a,y,d]]
  }
  // From each springing corner, one vault extends sideways to
  // meet the next transverse arch and the other to the outer rim.
  const rings=Array.from({length:9},(_,i)=>ring(i))
  const sides:V3[]=[[0,0,-5.98],[x+r,0,0],[0,0,-1.95],[x-r,0,0]]
  for(let i=0;i<4;i++){
    const rim=(p:V3):V3=>i%2?[sides[i][0],p[1],p[2]]:[p[0],p[1],sides[i][2]]
    for(let j=0;j<8;j++){
      const a=rings[j],b=rings[j+1]
      for(let k=0;k<2;k++){
        const p=a[(i+k)%4],q=b[(i+k)%4]
        const color=i%2?0xbeae96:0xcab99d
        if(!j){
          if(k)m.tri(q,rim(q),p,color)
          else m.tri(p,rim(q),q,color)
        }else if(k)m.quad(q,rim(q),rim(p),p,color)
        else m.quad(p,rim(p),rim(q),q,color)
      }
    }
  }
}

function windowBay(m:MeshBuilder,x:number,y:number,z:number,r:number,paired:boolean){
  const old=m.material
  m.material=0
  const width=paired?2*r+.12:r
  block(m,x-width-.1,x+width+.1,y-.13,y+.03,z-.1,z+.15,lime)
  block(m,x-width-.08,x+width+.08,y+1.4,y+1.49,z-.04,z+.09,shade)
  for(const k of paired?[-1,1]:[0]){
    const u=x+k*(r+.089)
    block(m,u-r,u+r,y+.04,y+1.4,z,z+.02,glaze)
    block(m,u-r+.04,u+r-.04,y+.04,y+1.32,z+.02,z+.045,0x45504e)
    block(m,u-.034,u+.034,y,y+1.4,z+.045,z+.09,iron)
    for(const a of [.55,1.29])block(m,u-r,u+r,y+a,y+a+.054,z+.04,z+.078,iron)
    const a:V3=[u,y+1.38,z+.024]
    const edge=(i:number,b:number):V3=>[u-(r+b)*Math.cos(i*Math.PI/8),y+1.38+(r+b)*Math.sin(i*Math.PI/8),z+.024+b*.36]
    for(let i=0;i<8;i++){
      m.tri(a,edge(i+1,0),edge(i,0),iron)
      m.quad(edge(i,0),edge(i+1,0),edge(i+1,.118),edge(i,.118),i%2?face:shade)
    }
  }
  m.material=old
}

function pier(m:MeshBuilder,x:number,w:number){
  block(m,x-w,x+w,-3.28,2.71,-1.95,-.04,limestone)
  block(m,x-w-.054,x+w+.054,-.05,.47,-2.06,.048,shade)
  block(m,x-w-.1,x+w+.1,.44,.56,-2.1,.089,face)
  block(m,x-w-.077,x+w+.077,2.46,2.56,-2.05,.064,shade)
  block(m,x-w-.12,x+w+.12,2.54,2.72,-2.093,.129,lime)
}

// Horseshoe arch at Bab al-Hadid. 3 m between the vertical jambs,
// 5 m above the paving. Curvature above the springing is conjectural.
function ironArch(m:MeshBuilder,x:number,r:number){
  const theta=1.905,rad=r/Math.sin(theta),centre=5-rad+.04
  const old=m.material
  const pt=(i:number,extend:number,z:number):V3=>{
    const a=theta*(i/12-1)
    return [x+(rad+extend)*Math.sin(a),centre+(rad+extend)*Math.cos(a),z]
  }
  const y=centre+rad*Math.cos(theta)
  for(const side of [-1,1]){
    const c=x+side*(r+.214)
    block(m,c-.214,c+.214,2.155,y+.016,-7.65,-5.9,limestone)
  }
  for(let j=0;j<24;j++){
    const a=pt(j,0,-5.82),b=pt(j+1,0,-5.82),c=pt(j+1,.232,-5.82),d=pt(j,.232,-5.82)
    const p=pt(j,0,-7.65),q=pt(j+1,0,-7.65)
    m.material=0
    m.quad(a,b,c,d,j%2?limestone:face)
    m.material=old
    m.quad(a,p,q,b,shade)
    m.quad(d,c,pt(j+1,.232,-5.98),pt(j,.232,-5.98),limestone)
    // Only fill the masonry between the opening and the ceiling.
    // Below the widest point the outer belt projects onto the wall.
    if(j>=2&&j<22){
      m.quad(q,p,[p[0],5.92,p[2]],[q[0],5.92,q[2]],face)
      const u=pt(j,0,-5.97),v=pt(j+1,0,-5.97)
      m.quad(u,v,[v[0],5.92,v[2]],[u[0],5.92,u[2]],face)
    }
  }
}

function gate(m:MeshBuilder,x:number,w:number){
  // Short rear openings opposite the alley mouths.
  const a=w*.5
  for(const side of [-1,1]){
    const c=x+side*(a+.213)
    block(m,c-.213,c+.213,.006,2.17,-7.64,-5.94,face)
    block(m,c-.213,c+.213,2.02,2.18,-7.71,-5.81,lime)
  }
  if(x===archFoot.iron)ironArch(m,x,a)
  else arch(m,x,2.15,a,a*1.22,5.88,-5.96,1.67,.22,8,1)
  block(m,x-a-1.22,x+a+1.22,-1.89,.044,-7.64,-5.84,shade)
}

function lower(m:MeshBuilder,piers:number[],opening:number,span:number,first:number,last:number){
  const half=(i:number)=>i===0||i===piers.length-1?.56:piers===southPiers?.87:.624
  // A stepped stone plinth hides only the coarse ground behind the piers.
  m.material=7
  block(m,first,last,-3.44,.045,-7.49,0,0xc5b39a)
  m.material=14
  const gap=span/2+(opening===archFoot.iron?.085:0)
  block(m,first,opening-gap,-3.49,5.89,-7.48,-5.99,shade)
  block(m,opening+gap,last,-3.49,5.89,-7.48,-5.99,shade)
  gate(m,opening,span)
  for(let i=0;i<piers.length;i++){
    const a=piers[i],left=a+half(i)
    pier(m,a,half(i))
    block(m,a-half(i),left,2.69,5.91,-1.95,-.039,face)
    m.push(a,0,-3.965,Math.PI/2)
    arch(m,0,2.7,2.015,2.38,5.89,half(i),2*half(i),.083,8)
    m.pop()
    if(i===piers.length-1)break
    const b=piers[i+1],right=b-half(i+1),mid=(left+right)*.5
    const r=(right-left)*.5
    arch(m,mid,2.7,r,2.38,5.91,-.04,1.91,.195,8)
    vault(m,mid,r)
    if(Math.abs(mid-opening)>3){
      if(i%3===1){
        for(const k of [-1,1])windowBay(m,mid+.83*k,.84,-5.98,.445,false)
      }else{
        const w=i%4===0?.82:.65
        block(m,mid-w,mid+w,.053,2.45,-6.02,-5.959,0x395448)
        block(m,mid-.027,mid+.027,.07,2.44,-5.96,-5.88,0x253d36)
        block(m,mid-w-.17,mid+w+.17,2.43,2.67,-6.05,-5.84,limestone)
      }
    }
  }
  block(m,first,last,5.89,6.13,-7.56,.063,face)
  block(m,first,last,6.11,6.25,-7.61,.174,lime)
}

// In the 1865 photograph, the first paired window above the gate sits
// in alternating pale and dark courses. Vary upper rooms in groups.
function house(m:MeshBuilder,lo:number,hi:number,height:number,z:number,count:number,paired:boolean,tone:number,bands=false){
  block(m,lo,hi,6.24,height,-7.47,z,tone)
  if(bands){
    const rows=Math.floor((height-6.24)/.368)
    for(let k=1;k<rows;k+=2)block(m,lo,hi,6.24+.368*k,6.24+.368*(k+1),z,z+.028,grey)
  }
  block(m,lo-.06,hi+.06,height-.21,height,-7.63,z+.12,face)
  block(m,lo-.1,hi+.1,height,height+.136,-7.68,z+.17,lime)
  block(m,lo,hi,height+.132,height+.59,z-.34,z-.06,limestone)
  block(m,lo-.025,hi+.025,height+.58,height+.69,z-.4,z-.01,lime)
  for(let i=0;i<count;i++){
    const x=lo+(hi-lo)*(i+.5)/count
    windowBay(m,x,height-(paired?2.85:2.7),z+(bands?.034:.007),paired?.423:.51,paired)
  }
}

function platform(m:MeshBuilder){
  // Raised mastaba north of the Cotton Gate. Wilson shows a narrower
  // south end. Rail and curved iron niche follow the modern description.
  m.material=7
  block(m,12.98,21.84,.016,.255,5.62,12.92,0xd8cbb0)
  block(m,21.84,41.23,.016,.255,5.62,15.08,0xd8cbb0)
  block(m,12.57,12.98,.035,.133,6.11,9.2,limestone)
  m.material=0
  for(const [a,b,z] of [[13.22,21.79,12.78],[21.93,41.17,14.93]]){
    for(const h of [.39,.88])block(m,a,b,h,h+.04,z-.028,z+.028,iron)
    const v=Math.ceil((b-a)/1.74)
    for(let i=0;i<=v;i++)m.box(a+(b-a)*i/v,.59,z,.05,.684,.05,iron)
  }
  const arc=(i:number,h:number):V3=>{
    const t=Math.PI*i/10
    return [13-.64*Math.sin(t),h,9.66+.69*Math.cos(t)]
  }
  for(let i=0;i<10;i++){
    for(const y of [.33,.96,1.74])m.beam(arc(i,y),arc(i+1,y),.042,iron)
    m.beam(arc(i,.25),arc(i,1.76),.039,iron)
  }
  m.beam(arc(10,.25),arc(10,1.76),.039,iron)
  for(let i=0;i<10;i++){
    const top=(j:number):V3=>[13,1.74+.7*Math.sin(Math.PI*j/10),9.66+.69*Math.cos(Math.PI*j/10)]
    m.beam(top(i),top(i+1),.048,iron)
  }
}

function adjoining(m:MeshBuilder){
  lower(m,northPiers,archFoot.iron,3,7.86,125.35)
  lower(m,southPiers,archFoot.ablution,2.39,-21.64,-7.86)
  // The continuous school fabric begins beyond Bab al-Mathara.
  block(m,-38.84,-21.64,-1.6,6.27,-7.51,.034,limestone)
  block(m,-38.84,-21.64,5.95,6.22,-7.54,.19,lime)
  for(let i=0;i<3;i++){
    const x=-25.44-5.15*i
    windowBay(m,x,1.54,.04,.55,true)
    block(m,x-1.52,x+1.52,3.84,4.02,.015,.29,face)
  }
  // Roof heights are visual estimates independent of the default map
  // wall height. Groups follow the pitch of the masonry piers.
  house(m,-38.8,-21.64,11.58,-.04,4,true,limestone)
  house(m,-21.64,-13.06,10.52,-.51,2,false,face)
  house(m,-13.06,-7.84,11.4,-.27,1,true,limestone)
  house(m,7.86,13.18,10.97,-.06,1,true,face,true)
  house(m,13.18,33.67,11.28,-.46,4,true,limestone)
  house(m,33.67,49.61,10.44,-.31,5,false,face)
  house(m,49.61,64.82,11.93,-.11,4,true,limestone)
  house(m,64.82,84.79,10.63,-.52,6,false,face)
  house(m,84.79,104.4,11.54,-.27,4,true,limestone)
  house(m,104.4,125.34,10.41,-.15,5,false,face)
  // Return over the north wing of the Cotton Gate itself.
  block(m,4.73,7.86,8.5,10.97,-6.09,-.037,face)
  for(let i=0;i<6;i+=2)block(m,4.73,7.86,8.74+i*.368,9.108+i*.368,-.045,-.022,grey)
  block(m,4.73,7.86,10.75,10.97,-6.14,.065,face)
  block(m,4.68,7.86,10.97,11.1,-6.17,.11,lime)
  windowBay(m,6.3,8.944,-.014,.37,true)
  // Continue the court paving up to the finished stone apron.
  m.material=7
  const edge=3.85+.383*9+6.56
  block(m,-38.62,-edge,-.61,.047,0,7.94,0xcdbda5)
  block(m,edge,125.25,-.44,.047,0,5.66,0xcdbda5)
  platform(m)
}

/** The gate-centred addition belongs to the market’s draw call, but
 * stays out of the building footprint used to clear the adjoining alleys. */
export function renderRiwaq(m:MeshBuilder,x:number,z:number){
  const material=m.material
  const {yaw,gateYaw,mouth,length,court}=cotton
  const gx=x+mouth*Math.sin(yaw)+length*Math.sin(gateYaw)
  const gz=z+mouth*Math.cos(yaw)+length*Math.cos(gateYaw)
  m.push(gx,court,gz,gateYaw)
  adjoining(m)
  m.pop()
  m.material=material
}
