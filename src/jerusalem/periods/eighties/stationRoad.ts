import {arch,arcade,block,cap,cross,flags,glass,green,honey,iron,light,lightwell,
  masonry,palm,panel,pi,round,shadow,shell,stone,windows} from './workshop.ts'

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

export const khan=masonry(m=>{
  block(m,0,-1,0,41,1.17,46,flags)
  for(const s of [-1,1]){
    block(m,s*16.34,-1,0,9.13,10.22,45.94,s===1?stone:honey)
    block(m,s*16.34,9.11,0,9.54,.46,46.26,light)
    block(m,0,-1,s*18.36,23.76,10.87,9.62,stone)
    block(m,0,9.81,s*18.36,24.24,.46,10.09,flags)
    m.push(s*9.13,0,0,-s*pi/2)
    arcade(m,0,.13,.1,5,5.21,2.66,1.22,2.03,.92,.17)
    block(m,0,5.42,-1.17,27.34,.42,4.21,light)
    windows(m,0,1.12,-2.61,5,5.21,1.71,2.19,shadow,true)
    m.pop()
    m.push(0,0,13.54*s,s===1?pi:0)
    windows(m,0,.37,.02,5,4.47,1.85,3.53,glass,true)
    windows(m,0,6.11,.02,7,3.18,1.21,1.98,green,true)
    m.pop()
    m.push(20.95*s,0,0,s*pi/2)
    windows(m,0,4.62,.03,9,4.68,1.23,2.36,glass,true)
    for(let i=-4;i<=4;i++)block(m,i*4.69,0,.18,.66,7.51,.77,honey)
    m.pop()
  }
  lightwell(m,0,0,23.23,5.77,6.08,shadow)
  arch(m,0,4.34,23.49,2.93,1.86,.59,1.16,light,12)
  for(const s of [-1,1])block(m,s*3.21,-.44,23.47,.7,4.84,1.16,flags)
  block(m,0,.14,0,11.98,.19,14,0xbbab8d)
  round(m,-3.32,.33,-4.28,1.2,.93,stone)
  round(m,-3.32,1.21,-4.28,1.44,.25,light)
  round(m,-3.32,1.46,-4.28,.9,.027,shadow)
  palm(m,5.61,.24,7.79,7.21)
},-.1)
