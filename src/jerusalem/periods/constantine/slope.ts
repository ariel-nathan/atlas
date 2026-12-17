import {c,flag,gable,light,lintel,masonry,panel,passage,pave,right,shaft,sides,slab,star,steps,walk,well,type M} from './stone.ts'

function painted(m:M,x:number,y:number,z:number,width:number){
  m.push(x,y,z)
  panel(m,0,1.65,.014,width,3.3,c.ochre)
  panel(m,0,.36,.019,width,.68,c.rust)
  for(let j=0;j<3;j++){
    const X=(j-1)*width*.313
    panel(m,X,1.92,.024,width*.286,2.32,j%2?c.cream:c.pan)
    panel(m,X,1.92,.031,width*.24,2.11,j%2?c.green:c.rust)
    panel(m,X,1.92,.044,width*.012,2.09,c.ochre)
  }
  panel(m,0,3.27,.04,width,.097,c.cream)
  m.pop()
}

// Two interlacing ribbons on a white ground. The original design is
// known from a fragment in an east room. No pattern is traced.
function guilloche(m:M,x:number,y:number,z:number){
  flag(m,x,y,z,5,4,c.rust)
  flag(m,x,y+.009,z,4.86,3.86,c.soot)
  flag(m,x,y+.018,z,4.68,3.68,c.chalk)
  for(const s of sides){
    for(let j=0;j<36;j++){
      const p=(i:number,b:number):[number,number,number]=>{
        const a=i*Math.PI/6
        return [x-2.14+i*4.28/36,y+.038+s*.009*Math.cos(a),z+s*.465*Math.sin(a)+b]
      }
      m.quad(p(j,.111),p(j+1,.111),p(j+1,-.111),p(j,-.111),s===1?c.rust:c.soot)
    }
    flag(m,x,y+.023,z+s*1.28,4.29,.137,c.rust)
  }
  for(let j=0;j<6;j++)star(m,x-1.78+.712*j,y+.03,z,.204,6)
}

function range(m:M,x:number,z:number,yaw:number,width:number,depth:number,n:number,h:number) {
  m.push(x,0,z,yaw)
  masonry(m,0,h/2,0,width,h,depth,c.plaster)
  gable(m,0,h,0,width+.37,depth+.42,depth*.178,false,n*2)
  for(let j=0;j<n;j++){
    const X=width*((j+.5)/n-.5)
    lintel(m,X,0,depth/2,1.38,2.43,j%2?c.green:c.oak)
    if(j%2===0)light(m,X,3.11,depth/2,1,1.36)
    else painted(m,X+width/(n*3),0,depth/2,width/(n*3)-.08)
    if(j%2){
      m.push(X,0,-depth/2,Math.PI)
      light(m,0,2.77,0,1.22,1.69)
      m.pop()
    }
  }
  m.pop()
}

export function mansion(m:M){
  m.push(0,0,0,.08)
  // Western basement and a rock-backed east terrace carry one living
  // floor at a common height above the street on the south.
  slab(m,-10.25,0,30.5,42,3.58,c.ashlar)
  slab(m,15.25,0,20.5,42,3.58,c.ledge)
  for(let i=0;i<8;i++){
    m.push(-25.5,0,-18.3+i*5.2,-right)
    if(i===4||i===6)lintel(m,0,.12,0,1.65,2.46)
    else light(m,0,1.84,0,1,.99)
    m.pop()
  }
  for(const s of sides){
    m.push(0,0,s*21,s===1?0:Math.PI)
    m.box(0,3.47,0,51.45,.24,.53,c.cream)
    for(let j=0;j<4;j++)panel(m,s*(j*5.2-21),2.13,.016,1.38,.65,c.soot)
    m.pop()
  }
  steps(m,-8.75,0,21.08,5.3,3.58,19,.329)
  for(const s of sides){
    m.box(-8.75+2.86*s,2.12,24.21,.48,.68,7.38,c.cut,0,.506)
  }
  m.push(0,3.58,0)
  // About 240 square metres in the open. The later white surface covers
  // an earlier planted area. The two collecting points remain.
  flag(m,-8.75,.014,1.25,21.5,21.5,c.chalk)
  for(const sign of sides){
    walk(m,-8.75,.01,1.25+sign*9.25,sign>0?Math.PI:0,20.54,2.93,3.85,7,0,false,c.shell)
    walk(m,-8.75+sign*9.25,.01,1.25,-sign*right,14.67,2.93,3.85,4,0,false,c.shell)
    well(m,-8.75+4.95*sign,.016,1.25-4.95*sign,.568)
    for(const s of sides){
      flag(m,-8.75,.028,1.25+s*(7.44+sign*.093),14.93,.09,sign>0?c.cut:c.joint)
      flag(m,-8.75+s*(7.44+sign*.093),.028,1.25,.09,14.93,sign>0?c.cut:c.joint)
    }
  }

  // West row and two banks of north rooms.
  range(m,-22.5,1.25,right,21.5,6,4,5.44)
  range(m,0,-12.245,0,51,5.49,8,5.85)
  range(m,0,-18.01,Math.PI,51,5.96,8,5.03)
  // Open, axial south door leads straight into the western peristyle.
  range(m,-18.625,16.5,Math.PI,13.75,9,2,5.29)
  range(m,9.875,16.5,Math.PI,31.25,9,5,5.71)
  passage(m,-8.75,0,16.5,6,9,5.72,1.72,3.18)
  gable(m,-8.75,6.05,16.5,6,9.3,1.39)
  for(const s of sides)shaft(m,-8.75+2.33*s,-.08,21.31,5.67,.343,c.rose)
  m.box(-8.75,5.81,21.61,5.88,.42,1.42,c.cream)
  // Eastern court is uncolonnaded. A little of the room pavement shows
  // through a recessed opening, as distinct from the open yard.
  range(m,4.75,1.25,right,21.5,5.5,4,5.58)
  range(m,22.25,-5.29,-right,8.42,6.5,2,5.22)
  range(m,22.25,7.68,-right,8.64,6.5,2,5.22)
  pave(m,13.25,.021,1.25,11.5,21.46,9,16,true)
  masonry(m,25.25,2.61,.14,.5,5.22,6.44,c.cream)
  m.push(25,0,.14,-right)
  painted(m,0,0,0,6.44)
  m.pop()
  guilloche(m,21.61,.024,.14)
  for(const s of sides)shaft(m,19.26,.02,.14+s*2.2,4.69,.31,c.chalk)
  m.box(19.26,5,.14,.74,.58,6.49,c.cream)
  m.push(22.25,0,.14,-right)
  gable(m,0,5.38,0,6.49,6.89,1.15)
  m.pop()
  m.pop()
  m.pop()
}
