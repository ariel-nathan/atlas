import {type M,pi,ivory,ashlar,ochre,lime,flint,solid,panel,fragments} from './stone.ts'

// An interrupted course has two exposed ends, a rough core and a line of drafted faces.
// The profile is the number of surviving courses along a run, in order.
export function broken(m:M,x:number,z:number,yaw:number,length:number,depth:number,
                       profile:number[],h=.57){
  m.push(x,0,z,yaw)
  const step=length/profile.length
  solid(m,0,0,length,depth,-1.33,.17,flint)
  for(let k=0;k<profile.length;k++){
    const a=(k-(profile.length-1)/2)*step
    const rows=profile[k]
    if(!rows)continue
    const high=.15+h*rows
    solid(m,a,0,step,depth,.12,high,k%3?ochre:ashlar)
    for(const s of [-1,1]){
      m.push(a,0,0,s===1?0:pi)
      for(let j=0;j<rows;j++){
        const color=[ashlar,lime,ochre,ivory,ashlar][(j+k*7)%5]
        panel(m,0,.17+h*j,depth/2+.018,step-.041,h-.038,color)
        if((j+k)%3===0)panel(m,.021,.24+h*j,depth/2+.022,step-.23,h-.18,ochre)
      }
      m.pop()
    }
    if(k%3)m.box(a,high+.069,depth*(k%2?.23:-.22),step*.81,.24,depth*.4,lime,k*.06,0,.08)
  }
  m.pop()
}

function foot(m:M,size:number){
  const w=size/2
  broken(m,0,w-1.2,0,size,2.4,[1,3,2,2,5,3,2,4,6])
  broken(m,-w+1.2,0,pi/2,size-4.8,2.4,[1,2,2,1,3])
  broken(m,w-1.2,0,pi/2,size-4.8,2.4,[6,5,3,2,4,3])
  broken(m,0,-w+1.2,0,size,2.4,[3,3,1,0,1,1,2])
  fragments(m,0,0,29,size-3,size-3,1.46)
}

export function westernCourt(m:M){
  // The older mass persists, with the thirteenth-century additions stripped back.
  m.push(-1,0,-14,-.12)
  solid(m,0,0,19.9,23.16,-2.1,13.65,ochre)
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    const length=i%2?23.16:19.9,d=i%2?9.95:11.58
    for(let j=0;j<13;j++){
      const width=length/(6+j%3)
      for(let k=0;k<6+j%3;k++){
        const x=-length/2+(k+.5)*width,y=.015+j*1.05
        panel(m,x,y,d+.016,width-.051,1.016,(k+j)%2?ivory:ashlar)
        m.box(x,y+.5,d+.034,width-.28,.73,.16,(k+j*7)%4===0?lime:ashlar)
      }
    }
    m.pop()
  }
  m.push(0,13.46,0)
  solid(m,0,0,19.92,23.17,0,.31,flint)
  broken(m,1.4,10.4,0,16.78,2.28,[1,1,4,2,2,1,2,3,5])
  broken(m,8.64,1,pi/2,16.43,1.92,[5,4,3,3,1,0,1])
  broken(m,-8.71,-5.26,pi/2,11.78,1.97,[1,2,3,4,4,6,7])
  broken(m,-2.14,-10.41,0,11.35,2.1,[7,6,4,2,3,1,1])
  fragments(m,0,0,26,16.5,17,1.65)
  for(let j=0;j<8;j++)
    m.box(-6.39+j*.97,.52,-8.2+j*.32,1.61,.88,1.24,j%3?lime:ochre,.36*j,.18,.43)
  m.pop()
  m.pop()
  broken(m,-25,7,pi/2,52,2.81,[1,1,3,2,0,0,4,5,7,6,6,6,3,1,2,1,0,1])
  broken(m,-8,34,0,36,2.25,[1,3,2,2,5,3,0,1,1,4,4,6,5])
  broken(m,18,19,pi/2,17,2,[4,6,4,2,1,1,0])
  broken(m,-12,12,0,22,1.2,[1,2,4,1,1,0,1,1,1])
  fragments(m,0,21,57,44,15,1.81)
  fragments(m,-17,-9,22,10,25,1.24)
  fragments(m,13,-9,41,7,23,1.71)
}

export function jaffa(m:M){
  // Road is local +z. At the break, one tall flank and part of an arch spring survive.
  for(const s of [-1,1]){
    const n=s===1?7:13
    broken(m,9.42*s,0,0,9.3,3.11,s===1?[5,7,6,2,2,1]:[2,3,6,7,11,13])
    broken(m,8.5*s,-6.1,pi/2,9.15,2.43,s===1?[4,2,1,3,4]:[7,6,6,4,2])
    solid(m,s*5.46,.13,1.64,3.56,-1.52,n*.54,ashlar)
    solid(m,s*5.46,.13,1.97,3.83,n*.54-.32,n*.54,lime)
    fragments(m,s*10.7,4.75,21,9.25,4.96,1.26)
  }
  for(let i=0;i<3;i++)
    m.box(-5.19+.23*i,7.16+.59*i,.32,1.07,.63,2.48,i%2?ivory:ochre,0,0,-.21*i)
}
export function north(m:M){
  broken(m,-12.54,0,0,14,4.54,[2,4,7,5,4,6,8,8,11])
  broken(m,13.23,-.4,0,15.35,3.34,[6,6,4,7,2,2,0,2,2,1])
  broken(m,-7,-9.35,pi/2,14,2.9,[10,7,7,5,2,1,3,3,1])
  solid(m,-7,-2.99,3.32,2.54,-1.65,6.41,lime)
  broken(m,9,-8,pi/2,11.71,2.76,[6,5,4,4,3,2,3])
  broken(m,12.7,-15.23,0,12.9,2.3,[2,3,0,1,1,1])
  for(const s of [-1,1]){
    fragments(m,11.32*s,5.91,34,10,6.34,1.61)
    fragments(m,12.2*s,-9,24,9,11,1.12)
  }
}
export function south(m:M){
  foot(m,23)
  broken(m,-19,10.29,0,15,2.16,[1,0,1,2,1,2,4,3,1,1])
  broken(m,17.71,10.29,0,12.42,2.16,[4,2,1,1,1,4,3,2])
  fragments(m,2,15,37,32,6,1.6)
}
export function northwest(m:M){
  foot(m,11.8)
  broken(m,15,-3.41,0,18.2,2.63,[3,4,6,6,6,5,5,5,3,1,2,1])
  fragments(m,15,1.28,29,16,4,1.21)
}
export function eastern(m:M){
  broken(m,0,0,0,53,3.72,[1,1,0,1,4,4,5,6,7,7,6,5,2,3,7,5,4,4,1,2,3,3,0,1,1])
  broken(m,3.42,8.27,pi/2,12.84,2.4,[2,3,1,0,3,4,6])
  fragments(m,1,7.63,79,44,10,1.54)
}

export function stephen(m:M){
  // Low foundations and a partial curved east end at the former extramural church.
  for(const s of [-1,1]){
    broken(m,0,s*9.2,0,31,1.42,[2,2,1,0,1,4,1,1,1,0,0,2,2,1,2,0,1,1])
    for(let i=0;i<5;i++){
      const x=11.8-6*i
      solid(m,x,4.31*s,1.74,1.71,-1,.48,lime)
      m.cylinder(x,.66,4.31*s,.63,.63,(i*3%5)*.14+.61,9,ashlar)
    }
  }
  for(let i=0;i<6;i++){
    const a=(i+.5)*pi/6
    m.box(15.1+4.63*Math.sin(a),.14,4.63*Math.cos(a),2.53,1.45+i*.21,1.21,ochre,a)
  }
  fragments(m,2,0,51,27,15,1.08)
}
