import type {MeshBuilder,V3} from '../../../mesh.ts'
import {ash,earth,ground,heap,lime,plaster,rock,sequence,timber,tone,tufts,wall} from './masonry.ts'

/** Stretcher courses over a continuous, recessed core. Course ends lie
 * behind the corner of the adjoining face. */
function dressed(m:MeshBuilder,w:number,h:number,seed:number,rough:boolean){
  const random=sequence(seed),depth=rough?.056:.034
  const rows=Math.round(h/(rough?.72:.56)),rise=h/rows
  for(let j=0;j<rows;j++){
    const b=rise*j+.01,t=rise*(j+1)-.01
    let from=-w*.5
    while(from<w*.5){
      const a=from
      from+=rough?1.13+random()*.71:1.23+random()*1.21
      if(from>w*.5-.55)from=w*.5
      const d=depth+random()*.011
      m.quad([a+.014,b,d],[from-.01,b,d],[from-.01,t,d],[a+.014,t,d],
        tone(rough?rock:lime,random()*24-12-(j<1?12:0)))
    }
  }
}

function roof(m:MeshBuilder,w:number,d:number,y:number,seed:number){
  m.box(0,y+.14,0,w+.38,.28,d+.38,0xb5996e)
  m.box(0,y+.3,0,w+.19,.08,d+.19,tone(0xc2a675,15*Math.sin(seed*2.9)))
  for(const sign of [-1,1]){
    m.box(0,y+.52,sign*(d-.4)*.5,w,.49,.4,lime)
    m.box(sign*(w-.4)*.5,y+.52,0,.4,.49,d-.8,lime)
  }
  // A low kerb around a small roof opening. Interrupt the long rows
  // of flat roofs with access and occasional repair patches.
  if(w>9&&d>8&&seed%3!==0){
    const x=(seed%2?1:-1)*(w/2-2.69),z=d/2-2.28
    m.box(x,y+.36,z,1.91,.065,1.47,ash)
    for(const s of [-1,1]){
      m.box(x+1.01*s,y+.51,z,.18,.36,1.67,lime)
      m.box(x,y+.51,z+.78*s,1.89,.36,.17,lime)
    }
    for(let j=0;j<3;j++)m.box(x-.71+j*.28,y+.44,z,.26,.13,1.67,timber)
  }
  if(w>12&&d>8){
    const side=seed%2===0?1:-1
    m.box(side*(w/2-2.43),y+.354,-d/2+2.22,2.81,.033,1.98,0xad9169,.09)
    for(let j=0;j<3;j++)m.box(side*(w/2-2.33),y+.39,-d/2+1.72+j*.48,2.36,.055,.093,0xbfa073,.09)
  }
  for(let i=-w/2+.72;i<w/2-.38;i+=1.29)
    m.box(i,y-.081,0,.21,.195,d+.42,timber)
}

/** A roofed rectangle with two real reveals at the principal opening.
 * Rotating the whole wing turns its front face towards its courtyard. */
function wing(m:MeshBuilder,x:number,z:number,w:number,d:number,h:number,
  facing:number,opening:number,seed:number,rough=false){
  m.push(x,0,z,facing)
  const stone=rough?0x927657:0xae9169
  m.box(0,h/2,-.54,w,h,d-1.08,stone)
  const lintel=Math.min(3.83,h*.7)
  if(opening){
    for(const side of [-1,1]){
      const span=(w-opening)/2,c=side*(span+opening)/2
      m.box(c,h/2,(d-1.08)/2,span,h,1.08,stone)
      m.push(c,0,d/2)
      dressed(m,span,h,seed+side,rough)
      m.pop()
    }
    m.box(0,(lintel+h)/2,(d-1.08)/2,opening,h-lintel,1.08,stone)
    m.box(0,lintel/2,d/2-1.06,opening,lintel,.08,0x44382b)
    m.box(0,lintel+.23,d/2-.34,opening+.96,.46,1.02,plaster)
    m.box(0,.105,d/2-.4,opening+.47,.21,1.52,plaster)
    for(const side of [-1,1]){
      m.box(side*(opening+.38)/2,lintel/2,d/2-.23,.38,lintel,.78,lime)
      m.box(side*(opening-.18)/2,lintel/2,d/2-.91,.18,lintel,.23,timber)
    }
  }else{
    m.box(0,h/2,(d-1.08)/2,w,h,1.08,stone)
    m.push(0,0,d/2)
    dressed(m,w,h,seed,rough)
    m.pop()
  }
  for(const side of [-1,1]){
    m.push(side*w/2,0,0,side*Math.PI/2)
    dressed(m,d,h,seed+side*7,rough)
    m.pop()
  }
  m.push(0,0,-d/2,Math.PI)
  dressed(m,w,h,seed+42,rough)
  m.pop()
  if(h>4.3){
    for(let b=opening*.5+1.78;b<w/2-.82;b+=3.72){
      for(const s of [-1,1]){
        m.box(b*s,h-1.12,d/2+.063,.53,.69,.048,ash)
        m.box(b*s,h-1.52,d/2+.092,.73,.11,.17,lime)
      }
    }
  }
  roof(m,w,d,h,seed)
  m.pop()
}

/** Carved volutes and the incised central triangle on the court side. */
function column(m:MeshBuilder,x:number,z:number){
  m.push(x,0,z)
  m.box(0,.25,0,1.16,.5,1.13,rock)
  m.box(0,1.95,0,.76,3.02,.78,plaster)
  m.box(0,3.46,0,1.04,.18,.97,lime)
  m.box(0,3.78,0,1.54,.58,.82,plaster)
  m.box(0,4.11,0,1.73,.17,.97,lime)
  for(const s of [-1,1]){
    const origin:V3=[0,3.51,.425],tip:V3=[s*.36,4.03,.425]
    m.beam(origin,tip,.041,earth)
    for(const [radius,dz,c] of [[.223,.44,0xb39b71],[.174,.47,plaster],[.071,.5,0xb39b71]])
      m.cylinder(s*.5,3.78,dz,radius,radius,.06,12,c,0,Math.PI/2)
  }
  m.pop()
}

/** A double wall divided into short rooms. Some have no roof. */
function cells(m:MeshBuilder,x:number,z:number,w:number,d:number,n:number,h:number,seed:number){
  const width=w/n
  m.push(x,0,z)
  const random=sequence(seed)
  for(const side of [-1,1]){
    m.box(0,h/2,side*(d-.84)/2,w,h,.84,0xaa8e68)
    m.push(0,0,side*d/2,side>0?0:Math.PI)
    dressed(m,w,h,seed+side,false)
    m.pop()
    m.box(0,h+.09,side*(d-.84)/2,w+.15,.18,.97,lime)
  }
  for(let i=0;i<=n;i++){
    const c=-w/2+i*width
    const depth=d-1.68
    m.box(c+(i===0?.36:i===n?-.36:0),h/2,0,.72,h,depth,rock)
    if(i===n)break
    const length=width-.72
    m.box(c+width/2,.05,0,length,.1,depth,earth)
    const roofed=i===0||i===3||random()>.79
    const timbers=roofed?5:Math.floor(random()*4)
    for(let k=0;k<timbers;k++)
      m.box(c+.58+(width-1.16)*k/4,h+.16,0,.28,.2,d+.12,timber)
    if(roofed){
      m.box(c+width/2,h+.39,0,width-.038,.29,d+.12,0xb6996d)
      m.box(c+width/2,h+.59,d/2-.18,width,.28,.4,lime)
    }else{
      heap(m,c+width*.5,-1.02,width*.43,depth*.31,.59,7,seed+i,.1)
    }
  }
  m.pop()
}

/** Generic pruned trees. No species is projected from the later pollen. */
function tree(m:MeshBuilder,x:number,z:number,seed:number,scale:number){
  const random=sequence(seed)
  const prior=m.material
  m.material=0
  m.push(x,0,z,seed*.43)
  m.cylinder(0,scale*.86,0,.13*scale,.21*scale,scale*1.81,7,0x65513b)
  for(let i=0;i<4;i++){
    const t=Math.PI*.5*i
    const p:V3=[Math.cos(t)*scale,(2.6+random()*.78)*scale,Math.sin(t)*scale]
    m.beam([0,1.48*scale,0],p,.14*scale,0x5a4a36)
    m.sphere(...p,1.32*scale,1.16*scale,1.39*scale,tone(0x687036,random()*25-11),6)
  }
  m.sphere(0,3.74*scale,0,1.47*scale,1.17*scale,1.48*scale,0x7a803f,7)
  m.pop()
  m.material=prior
}

export function ramat(m:MeshBuilder){
  // Main platform x −27.75 to +56.25, z −36 to +36. The square
  // projecting tower occupies the older western side. All units metres.
  ground(m,14.25,0,84,72,1.66,0xa98a63)
  ground(m,-42,0,28.5,28.5,1.66,0x967959)
  m.push(0,1.66,0)
  wing(m,-42,0,28.5,28.5,6.62,0,2.79,1,true)
  m.push(-44.73,6.96,-1.67)
  wing(m,0,0,15.73,13.19,3.43,.0,1.67,5,true)
  m.pop()
  // Inner court 30 × 24 m. Chalk floors stop at the edges of the wings.
  m.box(2.25,.038,0,30,.076,24,0xd9c195)
  wing(m,-20.25,0,24,15,5.98,Math.PI/2,2.49,21)
  wing(m,22.75,-7.19,9.62,11,4.51,-Math.PI/2,1.89,31)
  wing(m,22.75,7.19,9.62,11,4.51,-Math.PI/2,1.89,32)
  for(let i=0;i<7;i++)
    m.box(18.16+i*1.52,4.26,0,.31,.42,5.73,timber)
  m.box(22.75,4.6,0,11,.29,5.63,earth)
  // The court passage is interior. There is no later stone-paved gate.
  m.box(22.75,.027,0,11,.054,4.76,0xcdb289)
  cells(m,.25,-30.47,56,11.06,8,3.78,11)
  wing(m,1.61,-18.47,33.26,12.94,6.55,0,3.24,6)
  wing(m,-21.385,-18.47,12.73,12.94,4.45,0,1.86,16)
  wing(m,23.745,-18.47,9.01,12.94,4.45,0,1.86,17)
  for(const x of [-5.09,-1.74,4.96,8.31])column(m,x,-10.07)
  m.box(1.61,4.34,-10.07,15.77,.3,.62,timber)
  for(let i=0;i<15;i++)m.box(-5.97+i*1.08,4.55,-10.64,.18,.24,3.39,timber)
  m.box(1.61,4.79,-10.62,16.11,.24,3.26,earth)
  m.box(1.61,4.958,-9.02,16.23,.148,.33,plaster)
  wing(m,-15.48,18.43,24.54,12.86,4.44,Math.PI,2.18,43)
  wing(m,15.62,18.43,25.26,12.86,4.88,Math.PI,2.09,47)
  cells(m,-15.48,30.43,24.54,11.14,4,3.32,67)
  wing(m,15.62,30.43,25.26,11.14,3.63,0,1.87,68)
  // Eastern court 21 × 60 m. Its north and south margins are kept low.
  m.box(38.75,.037,0,21,.074,60,0xd0b489)
  wing(m,38.75,-33,21,6,3.27,0,1.81,34)
  wing(m,38.75,33,21,6,3.01,Math.PI,1.57,35)
  // The thicker eastern line is solid. The adjoining ledge and its
  // access are conjectural where the later trench removed the wall.
  for(const sign of [-1,1]){
    const z=19.5*sign
    m.box(52.75,.41,z,7,.82,33,rock)
    m.box(54.24,2.09,z,4.02,4.18,33,rock)
    for(const side of [-1,1]){
      m.push(54.24+2.01*side,0,z,side*Math.PI/2)
      dressed(m,33,4.18,71+side+sign*5,false)
      m.pop()
    }
    wall(m,55.71,3*sign,55.71,36*sign,.95,[.63,.8,.45,.7],lime,.42,1.49,4.18)
    m.box(54.24,2.11,3.09*sign,4.03,4.22,.31,lime)
    for(let j=0;j<4;j++)m.box(48.99-j*.5,.39-j*.095,5.05*sign,.51,.83-j*.19,4.09,lime)
  }
  for(const z of [-2.71,2.71])m.box(52.75,1.79,z,7,3.58,.65,rock)
  m.box(52.75,3.78,0,7.29,.4,6.34,plaster)
  for(let i=0;i<4;i++){
    m.box(-.12,.1,12.51+i*5.79,6.2,.2,.98,0xb5976d)
    m.box(-.12,.17,12.51+i*5.79,5.92,.16,.76,lime)
  }
  tufts(m,33.46,26.62,8.2,3.48,17,27,.074)
  m.pop()
  for(let i=0;i<7;i++){
    ground(m,56.58+i*.61,0,.604,5.38,1.53-.219*i,lime)
    ground(m,-.12,36.33+i*.6,6.24,.594,1.59-.226*i,lime)
    ground(m,-42,14.56+i*.57,4.37,.565,1.61-.227*i,lime)
  }
  // South of the tower, one pool and part of the garden water system.
  ground(m,-43.01,26.96,24.58,15.63,.27,0x9a7753)
  wall(m,-38.18,23,-38.18,30.86,1.13,[1.08],lime,.55,1.7)
  for(const [a,b] of [[23,27.32],[27.68,30.86]])
    wall(m,-50.41,a,-50.41,b,1.13,[1.08],lime,.55,1.7)
  m.box(-50.41,.96,27.5,1.13,.24,.36,lime)
  wall(m,-49.48,23.53,-38.74,23.53,1.06,[1.08],lime,.55,1.78)
  wall(m,-49.84,30.33,-38.74,30.33,1.06,[1.08],lime,.55,1.78)
  m.material=15
  m.box(-44.29,.61,26.91,11.13,.07,5.82,0x435b50)
  m.material=14
  m.box(-38.81,.84,26.91,.18,.59,5.76,plaster)
  for(const [a,b] of [[24.03,27.32],[27.68,29.79]])m.box(-49.77,.84,(a+b)/2,.18,.59,b-a,plaster)
  m.box(-44.29,.84,29.74,11.02,.59,.18,plaster)
  m.box(-44.14,.84,24.12,10.68,.59,.18,plaster)
  // Pool 2. A narrow white-stone outlet turns west at the northwest
  // corner, with a 30 cm drop. A second drain leaves through the west wall.
  function gutter(x:number,z:number,y:number,length:number,turn=0){
    m.push(x,0,z,turn)
    ground(m,0,0,length,.35,y-.1,rock)
    for(const s of [-1,1])ground(m,0,s*.11,length,.12,y,plaster)
    m.pop()
  }
  gutter(-49.66,23.64,1.02,1.19,Math.PI/2)
  gutter(-50.11,22.89,1.02,.9)
  m.box(-50.69,.99,22.89,.26,.28,.24,0xb07150)
  m.box(-50.69,1.133,22.89,.12,.012,.12,ash)
  gutter(-52.74,22.89,.72,3.84)
  gutter(-50.33,27.5,.56,1.33)
  gutter(-53.11,27.5,.53,4.23)
  // Pockets along the cut rock west and north of the tower.
  wall(m,-62.37,-25.92,-62.37,32.41,.72,[.84,1.2,.67,.93],rock,.54,1.86)
  wall(m,-62.37,-26.28,-29.48,-26.28,.73,[.88,1.18,.81],rock,.56,1.83)
  for(const [i,x] of [-58.88,-51.93,-44.61,-36.28,-30.99].entries()){
    tree(m,x,-20.16+i*.34,i+5,1.09+.36*Math.sin(i+.45))
    tufts(m,x,-21.64,4.16,1.31,7,48+i)
  }
  for(const [i,z] of [-10.81,-1.28,7.33,15.76,25.36,34.78].entries()){
    tree(m,-59.03+.57*Math.sin(i),z,i+12,1.26+.29*Math.cos(i))
    tufts(m,-59.15,z,1.67,3.42,6,18+i)
  }
  for(const [i,x] of [-51.47,-40.81,-31.81].entries())tree(m,x,37.24,i+2,.92+.13*i)
  tufts(m,-52.92,27.05,2.06,11.74,27,23,.27)
  tufts(m,-43.67,21.11,16.28,2.07,22,32,.27)
  tufts(m,-34.64,32.62,4.58,1.55,14,40,.27)
}

export function moza(m:MeshBuilder){
  // The hall follows the excavators' symmetrical estimate. The exposed
  // northern wall has greater mass than the conjectural southern return.
  ground(m,-4.45,0,18,13,1.16,rock)
  ground(m,9.95,0,10.78,12.96,.47,0xcab590)
  m.push(-4.45,1.16,0,Math.PI/2)
  wing(m,0,-1.86,13,14.28,4.93,0,1.6,121,true)
  wall(m,5.49,5.28,5.49,9,2.02,[4.87,4.89],rock,.57,1.38)
  wall(m,-5.76,5.28,-5.76,9,1.48,[3.8,2.21,1.28],rock,.57,1.38)
  for(const x of [-2.04,2.04]){
    m.cylinder(x,.14,8.12,.3,.36,.28,10,lime)
    m.cylinder(x,2.31,8.12,.235,.26,4.12,9,timber)
    m.box(x,4.44,8.12,.69,.22,.66,lime)
  }
  m.box(0,4.68,8.12,10.04,.31,.42,timber)
  for(let j=0;j<7;j++)m.box(-1.73+j*.98,4.92,7.19,.19,.21,4.05,timber)
  m.box(1.21,5.089,7.17,7.11,.192,3.76,earth)
  m.pop()
  for(let i=0;i<3;i++)ground(m,4.84+i*.58,0,.574,6.57,1.03-.226*i,lime)
  wall(m,4.54,-6.12,15.34,-6.12,.73,[2.57,1.8,1.07],rock,.5,1.16)
  wall(m,4.54,6.12,15.34,6.12,.73,[1.53,.81,1.18],rock,.43,1.12)
  wall(m,15.02,-5.76,15.02,-1.67,.66,[1.31,1.01],rock)
  wall(m,15.02,1.67,15.02,5.76,.66,[1.05,.67],rock)
  ground(m,10.53,-.18,7.89,7.47,.509,0xd2bd98)
  heap(m,5.61,4.74,2.83,1.69,1.15,17,40,.47)
  heap(m,14.13,-4.47,2.41,2.87,1.22,23,85,.47)
  for(let i=0;i<2;i++)ground(m,15.66+.54*i,0,.54,3.34,.31-.158*i,lime)
  tufts(m,10.32,4.59,4.9,1.36,13,81,.47)
  tufts(m,8.72,-4.73,5.2,1.74,17,131,.47)
}
