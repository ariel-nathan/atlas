import type {MeshBuilder} from '../../../mesh.ts'
import {PI, sin, cos, sides, lime, pale, cream, buff, mortar, shadow, deep, iron, glass, bronze,
  gold, pewter, strip, panel, ring, courses, quoins, arch, cross, lathe} from './craft.ts'
import {rail} from './garden.ts'

// Recessed shutters in the adjoining ranges of the two Franciscan houses.
export function rangeFace(m:MeshBuilder,w:number,h:number,count:number,floors:number,seed:number) {
  courses(m,w,h,seed,1.93)
  const step=w/count,level=h/floors
  for(let j=0;j<floors;j++) {
    const y=(j+.473)*level, height=Math.min(1.766,level*.466)
    for(let i=0;i<count;i++) {
      const x=(i+.5)*step-w/2
      const open=(7*i+5*j+seed)%11
      panel(m,x,y,.024,1.337,height+.35,cream)
      panel(m,x,y,.038,1.071,height+.178,shadow)
      panel(m,x,y,.043,.96,height,open%2?glass:deep)
      panel(m,x,y,.051,.061,height,lime)
      panel(m,x,y+.218,.056,.967,.063,lime)
      for(const s of sides) {
        const closed=open===1||open===4
        const u=x+s*(closed?.241:.806)
        panel(m,u,y,.064,.453,height,0x525e54)
        panel(m,u,y,.069,.343,height-.189,open===3?0x789693:0x637c70)
      }
      panel(m,x,y-height/2-.115,.074,1.442,.128,buff)
    }
  }
}

export function rangeBlock(m:MeshBuilder,x:number,z:number,w:number,d:number,h:number,
                           bays:number[],floors:number,tiled=false) {
  m.push(x,0,z)
  m.box(0,h/2-.472,0,w,h+.944,d,mortar)
  for(let i=0;i<4;i++) {
    if(!bays[i])continue
    m.push(0,0,0,i*PI/2).push(0,0,i%2?w/2:d/2)
    const length=i%2?d:w
    rangeFace(m,length,h,bays[i],floors,83+i)
    for(const s of sides) quoins(m,s*(length/2-.27),.19,.081,h-.29,.538)
    m.pop().pop()
  }
  m.box(0,h-.38,0,w+.153,.302,d+.153,buff)
  m.box(0,h-.147,0,w+.481,.247,d+.481,cream)
  if(!tiled) {
    m.box(0,h,0,w+.351,.167,d+.351,0xb9b0a1)
    for(const s of sides) {
      m.box(0,h+.183,s*(d/2-.131),w,.312,.261,lime)
      m.box(s*(w/2-.131),h+.183,0,.261,.312,d-.523,lime)
    }
  }
  m.pop()
}

function clock(m:MeshBuilder,z:number) {
  ring(m,0,-2.382,z,1.563,1.563,buff,24)
  ring(m,0,-2.382,z+.018,1.451,1.451,deep,24)
  ring(m,0,-2.382,z+.036,1.354,1.354,pale,24)
  for(let i=0;i<12;i++) {
    const a=i*PI/6
    strip(m,[1.054*sin(a),-2.382+1.054*cos(a)],[1.226*sin(a),-2.382+1.226*cos(a)],z+.057,.085,deep)
  }
  strip(m,[0,-2.382],[.743,-1.702],z+.068,.068,iron)
  strip(m,[0,-2.382],[-.579,-1.947],z+.071,.119,deep)
  ring(m,0,-2.382,z+.086,.098,.098,bronze,8)
}

function belfry(m:MeshBuilder,r:number,john:boolean) {
  const k=john?.452:.492
  const open=r-k-.216
  for(const x of sides)for(const z of sides) {
    m.box(x*(r-k/2),2.19,z*(r-k/2),k,4.382,k,lime)
    for(const y of [.361,2.095])m.box(x*(r-k/2),y,z*(r-k/2),k+.186,.202,k+.186,pale)
  }
  for(let i=0;i<4;i++) {
    m.push(0,0,0,i*PI/2)
    if(john) {
      arch(m,0,2.092,r,open,1.713,.216,k,cream,undefined,2.337)
      rail(m,0,.119,r+.331,2*r+.692)
    } else {
      const a=(r-k)/2+.06
      arch(m,-a,2.46,r,a-.216,.948,.156,k,cream,undefined,1.966)
      arch(m,a,2.46,r,a-.216,.948,.156,k,cream,undefined,1.966)
      m.box(0,2.19,r-k/2,.251,4.382,k,cream)
      m.box(0,2.418,r-k/2,.392,.149,k+.07,pale)
      m.box(0,.339,r-k/2,2*r,.532,k,lime)
    }
    for(let j=-3;j<=3;j++)m.box(j*r*.271,4.203,r,.261,.278,.21,lime)
    m.pop()
  }
  m.box(0,3.426,0,r*2,.299,.245,deep)
  m.box(0,2.989,0,.128,.919,.181,iron)
  lathe(m,[[.932,.72,bronze],[1.08,.84,bronze],[1.25,.667,0x977f50],
    [1.632,.536,bronze],[2.258,.472,bronze],[2.452,.382,0xa79265],[2.589,0,bronze]],12)
  m.cylinder(0,1.03,0,.066,.064,.873,6,deep)
  m.sphere(0,.715,0,.141,.166,.141,deep,5)
  for(const [y,t,w,c] of [[4.425,.236,.229,buff],[4.583,.184,.468,pale],[4.729,.124,.36,lime]])
    m.box(0,y,0,r*2+w,t,r*2+w,c)
}

export function campanile(m:MeshBuilder,x:number,z:number,john:boolean) {
  const y=john?21.74:18.36, r=john?2.561:2.246
  m.push(x,y,z)
  m.box(0,-y/2-.34,0,2*r,y+.676,2*r,mortar)
  for(let i=0;i<4;i++) {
    m.push(0,0,0,i*PI/2).push(0,-y,r)
    courses(m,2*r,y,7+i,1.097)
    for(const s of sides) {
      quoins(m,s*(r-.234),.24,.06,y-.357,.463)
      m.box(s*(r-.293),y*.5,.025,.517,y-.281,.132,cream)
    }
    if(!john||i===0) {
      for(let n=0;n<3;n++) {
        const h=3.591+n*4.167
        panel(m,0,h,.098,.427,1.412,deep)
        arch(m,0,h+.706,.157,.215,.277,.117,.087,cream,deep,0,6)
      }
    }
    m.pop()
    if(john)clock(m,r+.112)
    else for(let j=-1;j<=1;j++) {
      panel(m,.71*j,-2.812,r+.094,.361,1.981,shadow)
      arch(m,.71*j,-1.821,r+.157,.182,.227,.081,.058,pale,shadow,0,6)
    }
    m.pop()
  }
  for(const h of [-y+1,-9,-4.664,-.572])m.box(0,h,0,2*r+.322,.239,2*r+.322,cream)
  m.box(0,-.162,0,2*r+.53,.631,2*r+.53,buff)
  m.box(0,.052,0,2*r+(john?1.001:.657),.213,2*r+(john?1.001:.657),pale)
  belfry(m,r,john)
  const tip=john?11.322:10.293
  lathe(m,[[4.773,r+.164,bronze],[5.416,r*.754,pewter],[5.651,r*.75,pewter],
    [5.772,r*.796,0x506b68],[tip,.137,john?0x4c6e70:0x538079],[tip+.12,0,0x829a87]],8,PI/8)
  for(let i=0;i<8;i++) {
    const a=(i+.5)*PI/4
    m.beam([.796*r*sin(a),5.772,.796*r*cos(a)],[.134*sin(a),tip,.134*cos(a)],.076,0x869d90)
  }
  m.sphere(0,tip,0,.212,.234,.212,gold,6)
  cross(m,0,tip+.07,0,1.829,john?bronze:iron)
  m.pop()
}
