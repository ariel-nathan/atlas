import {arch,block,cap,cross,flags,glass,honey,iron,light,lightwell,
  masonry,panel,pi,round,shadow,shell,stone,windows} from './stonework.ts'

/** St Andrew's. The church occupies the northwestern end of the folded
 * footprint. The centre of the whole group is the origin of the visit. */
export const andrew=masonry(m=>{
  const grey=0x998f7b,ochre=0xae9c7d
  block(m,-11,-1.53,-18.17,16.3,13.11,17.38,grey)
  block(m,-11,11.49,-18.17,16.71,.56,17.91,light)
  round(m,-11,11.93,-18.27,6.49,1.74,ochre,16)
  round(m,-11,13.5,-18.27,6.77,.38,flags,16)
  cap(m,-11,13.81,-18.27,6.22,3.41,0xe0dcd0,24,flags)
  for(const s of [-1,1]){
    m.push(-11,0,-18.17+8.75*s,s===1?0:pi)
    for(let j=-2;j<=2;j++){
      lightwell(m,j*2.75,5.64,0,1.13,3.67,glass,.49)
      panel(m,j*2.75,5.67,.04,.09,3.31,flags)
      panel(m,j*2.75,6.8,.05,1.13,.12,flags)
    }
    m.pop()
    m.push(-11+8.19*s,0,-18.17,s*pi/2)
    windows(m,0,5.36,0,5,2.54,1.08,3.28,glass,true)
    m.pop()
  }
  // A shallow apse projects on the city side.
  round(m,-4.41,.02,-18.1,4.19,9.72,grey,12)
  cap(m,-4.41,9.71,-18.1,4.21,2.31,light,16)
  block(m,-3.37,-1.44,1.8,13.31,11.94,22.83,ochre)
  block(m,-3.37,10.39,1.8,13.52,.63,23.22,flags)
  block(m,11.15,-1.52,13.23,24.4,12.91,13.43,grey)
  block(m,11.15,11.31,13.23,24.78,.54,13.87,flags)
  for(const s of [-1,1]){
    m.push(-3.37+s*6.72,0,1.45,s*pi/2)
    windows(m,0,1.41,0,7,2.9,1.09,2.41,shadow,true)
    windows(m,0,6.65,0,7,2.9,1.09,2.41,glass,true)
    m.pop()
    m.push(11.15,0,13.23+6.74*s,s===1?0:pi)
    windows(m,0,.57,0,7,3.14,1.72,3.44,shadow,true)
    windows(m,0,6.56,0,7,3.14,1.43,2.91,glass,true)
    block(m,0,5.94,.52,18.35,.29,1.34,honey)
    block(m,0,7.1,1.16,18.32,.097,.12,iron)
    for(let j=-9;j<=9;j++)block(m,j,6.23,1.16,.08,.94,.1,iron)
    m.pop()
  }
  // The belfry and recessed entrance break the line of the guest house.
  m.push(-6.51,0,-6.74)
  block(m,0,-1.21,0,6.71,21.53,6.71,grey)
  block(m,0,15.19,0,7.26,.39,7.26,light)
  block(m,0,20.24,0,7.18,.61,7.18,flags)
  for(let i=0;i<4;i++){
    m.push(0,0,0,i*pi/2)
    windows(m,0,16.14,3.41,2,2.41,1.45,3.21,shadow,true)
    block(m,0,20.82,3.43,7,.67,.41,stone)
    m.pop()
  }
  cross(m,0,20.81,0,2.91)
  m.pop()
  m.push(-10.13,0,4.51,-pi/2)
  lightwell(m,0,.19,0,3.4,4.34,shadow)
  arch(m,0,3.33,.06,1.7,1.24,.39,.63,light)
  for(let i=-4;i<=4;i++)panel(m,i*.42,5.11,.06,.39,.43,i%2?0x386b8f:shell)
  m.pop()
},.61)
