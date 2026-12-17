import {c,flag,gable,light,lintel,masonry,pave,right,sides,slab,star,steps,walk,well,type M} from './stone.ts'

// Stratum III. This small court and detached bath occupy only part of the
// southern ridge. The fifth-century religious complex does not appear.
export function rahel(m:M) {
  m.push(0,0,0,-.085)
  slab(m,-10,0,31,29,.14)
  pave(m,-10,0.154,0,15.84,15.9,12,13,true)
  star(m,-10,.17,0,3.02)
  for(const s of sides){
    for(let j=0;j<2;j++){
      m.push(-10,0,0,(s>0?0:Math.PI)+j*right)
      const w=j===0?30:15.95
      masonry(m,0,2.14,-11.2,w,5.37,6.47,c.plaster)
      gable(m,0,4.96,-11.2,w+.26,6.7,1.51)
      walk(m,0,.045,-6.44,0,j===0?15:9,3.11,3.68,j===0?5:3)
      for(const x of [-5.16,0,5.16])lintel(m,x,.15,-7.965,1.39,2.69)
      m.pop()
    }
  }
  well(m,-7,.157,2.65,.55)
  for(let j=0;j<2;j++){
    const h=j===0?6.78:4.81
    masonry(m,17+j*7,h/2-.23,-6,6.95,h+.52,12.12,j?c.ashlar:c.plaster)
    m.push(17+j*7,h,-6,right)
    gable(m,0,0,0,12.46,7.07,1.49,false,4)
    m.pop()
    for(const s of sides)light(m,17+j*7+s*1.69,h-2.61,.06,1.43,2.29)
  }
  slab(m,20.5,5.47,14,10.9,.18,c.cream)
  star(m,24.37,.195,5.27,2.28,6)
  m.cylinder(17.36,.53,5.42,3.28,3.28,.79,14,c.rose)
  m.cylinder(17.36,.96,5.42,3.39,3.39,.17,14,c.chalk)
  const t=m.material
  m.material=15
  m.cylinder(17.36,1.041,5.42,2.89,2.89,.04,14,c.light)
  m.material=t
  for(const s of sides){
    masonry(m,20.51+s*6.88,1.15,5.38,.6,2.43,10.78)
    masonry(m,20.51+s*4.41,1.15,10.87,5.47,2.44,.6)
  }
  m.pop()
}

// Two long north–south buildings, separated by eight metres. Only a
// narrow strip of each was excavated. The stepping and width are inferred.
export function valleyHouses(m:M){
  for(const north of [true,false]){
    const n=north?2:3,d=north?11.5:10
    for(let j=0;j<n;j++){
      const z=(north?-30.5:.5)+(j+.5)*d,y=-.26*z
      m.push(0,y+1.76,z)
      masonry(m,0,-2.02,0,16,4.54,d,c.ledge)
      const w=north?9.3:8.3,h=4.38+(j%2)*1.13,x=8-w/2
      masonry(m,x,h/2,0,w,h+.61,d-.09,c.plaster)
      gable(m,x,h+.45,0,w+.44,d+.27,1.67,false,5)
      m.push(8-w,0,0,-right)
      lintel(m,-1.46,.25,0,1.54,2.69)
      light(m,1.74,1.88,0,1.21,1.74,c.blue)
      m.pop()
      masonry(m,-7.82,.79,0,.51,1.36,d)
      if(j===0)masonry(m,-3.29,1.53,-d/2,8.67,2.89,.5,c.ashlar)
      const X=north?-4.65:-4
      flag(m,X,.263,0,15.41-w,d-.55,c.chalk)
      if(j===1)star(m,X,.276,0,2.22)
      if(j===0)well(m,X,.268,1.63,.62)
      if(j+1<n)steps(m,X,-.26*d+.25,d/2,3.6,d*.26,north?16:14,.276)
      if(j===n-1) {
        steps(m,X,-5.29,d/2,3.5,5.54,28,.247)
        lintel(m,x,.21,d/2,1.61,2.55)
        light(m,x+2.36,1.9,d/2,1.24,1.66)
      }
      m.pop()
    }
  }
  // A covered drain beneath the lane. Slabs visible in the break
  // between the houses serve as a locator for the earlier channel.
  for(let j=0;j<9;j++){
    const z=-7.15+j*.85
    m.box(-1.29,.19-.26*z,z,.92,.49,.82,j%2?c.cut:c.walk,0,.255)
  }
}
