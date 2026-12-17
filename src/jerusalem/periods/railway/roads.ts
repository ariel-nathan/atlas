import type {M} from './stone.ts'
import {at,body,bone,buff,cedar,ebony,glass,honey,iron,lime,panel,
  pi,sides,stone,windowBay} from './stone.ts'

function lamp(m:M,x:number){
  m.cylinder(x,1.68,9.65,.049,.087,3.97,7,iron)
  m.cylinder(x,.26,9.65,.143,.19,.72,7,iron)
  m.cylinder(x,3.77,9.65,.221,.107,.36,6,iron)
  m.cylinder(x,4.24,9.65,.331,.189,.67,4,0xe7c68a,pi/4)
  m.cylinder(x,4.74,9.65,.117,.419,.31,4,iron,pi/4)
  m.cylinder(x,4.95,9.65,.031,.061,.18,5,iron)
}

// The American Colony photograph 04611 looks up the Jaffa Road.
// Low scalloped awnings remain here, beyond the cleared street inside the walls.
function terrace(m:M){
  m.push(0,0,0,-.797)
  const wash=0xe5d6b7
  body(m,0,0,8.54,37.61,9.23,wash,-4.6)
  m.box(0,4.06,0,38.05,.27,9.7,buff)
  m.box(0,8.07,0,37.88,.177,9.52,honey)
  m.box(0,8.47,0,38.14,.21,9.76,lime)
  for(let k=-4;k<=4;k++){
    const x=k*4.12
    windowBay(m,x,-.15,4.67,2.913,2.68,.96,.217,ebony)
    for(const s of sides){
      m.box(x+s*1.241,1.27,4.797,.531,2.796,.15,cedar)
      for(let j=0;j<6;j++)panel(m,x+s*1.241,.117+j*.424,4.886,.48,.042,0x483629)
    }
    m.box(x,3.32,5.988,4.07,.126,2.79,k%3?0xb4a083:0x8d7e62,0,.152)
    for(let j=0;j<11;j++){
      const u=x+(j-5)*.354
      m.tri([u-.166,3.11,7.35],[u,2.81,7.35],[u+.166,3.11,7.35],bone)
    }
    for(const s of sides){
      m.beam([x+s*1.91,3.028,7.35],[x+s*1.91,3.85,4.76],.063,iron)
      windowBay(m,x+s*.841,4.33,4.606,1.16,2.34,.334,.18,glass)
      m.box(x+s*.837,5.49,4.691,.04,2.26,.079,bone)
      m.box(x+s*.837,5.69,4.694,1.126,.056,.073,bone)
      const u=x+s*1.684
      m.box(u,5.62,4.756,.421,2.59,.112,0x546663)
      for(let i=0;i<11;i++)panel(m,u,4.427+i*.221,4.819,.392,.029,0x324849)
    }
    if(k%2===0){
      m.box(x,4.214,5.4,3.98,.211,1.722,lime)
      m.box(x,5.23,6.21,3.97,.053,.076,iron)
      for(let j=-8;j<=8;j++)m.box(x+j*.235,4.764,6.21,.042,.969,.045,iron)
      for(const s of sides){
        m.box(x+s*1.89,5.23,5.42,.053,.066,1.53,iron)
        m.beam([x+s*1.83,3.79,4.69],[x+s*1.83,4.169,5.848],.123,iron)
      }
    }
  }
  for(const s of sides){
    m.push(s*18.88,0,0,s*pi/2)
    for(const x of [-2.92,0,2.92]){
      windowBay(m,x,.78,0,1.19,1.87,.682,.162,glass)
      windowBay(m,x,4.91,0,1.26,1.98,.56,.182,glass)
    }
    m.pop()
    lamp(m,11.43*s)
  }
  // The decoration was short-lived. Only a short length with branches
  // remains to convey Schick's account of the street in October.
  for(const x of [-15,-5,5,15]){
    m.cylinder(x,3.02,8.51,.07,.111,6.78,8,cedar)
    m.cylinder(x,6.543,8.51,.022,.133,.263,6,bone)
    if(x<15)for(let j=0;j<15;j++){
      const t=j/15,u=t+1/15
      const y=5.719-5.48*t*(1-t),v=5.719-5.48*u*(1-u)
      m.beam([x+t*10,y,8.51],[x+u*10,v,8.51],.126,0x67704e)
      m.box(x+t*10,y-.044,8.512,.247,.316,.21,j%2?0x75835a:0xa59359,.2,.19,j*.31)
    }
  }
  // Party wall and the smaller set-back shop across the road.
  m.push(-5,0,33,pi)
  body(m,0,0,7.85,17.61,10.8,honey,-4.85)
  m.box(0,4.121,5.76,17.91,.24,1.31,lime)
  for(const i of [-2,-1,0,1,2]){
    const x=i*3.32
    windowBay(m,x,-.31,5.427,2.13,2.66,1.06,.203,cedar)
    windowBay(m,x,4.67,5.427,1.47,1.99,.58,.153,glass)
  }
  stone(m,0,0,7.912,8.758,16.93,10.33,buff)
  m.pop().pop()
}

export const jaffaRoad=at('street','Jaffa Road shopfronts',-490,-85,17,76,-.37,
  'Balconies and shutters line the road outside the walls. Lamps and garlands recall the decorations for the October visit. The exact shop site and colours are uncertain.',terrace)
