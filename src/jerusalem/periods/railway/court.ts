import type {M} from './stone.ts'
import {arcade,at,body,bone,brass,buff,cedar,crown,dome,drum,facades,glass,
  hip,honey,lead,lime,panel,pi,sides,stone,tau,turn,windowBay,zinc} from './stone.ts'

const marine=0x33647b, deep=0x294d69, aqua=0x438486, ivory=0xe2d8bf

function octagon(m:M){
  // Eight equal sides 66 ft 7 in long, with the marble ending at the tile band.
  const r=26.52,front=r*Math.cos(pi/8)
  for(const [b,t,r0,r1,c] of [
    [0,.46,r+.35,r+.35,buff],[.46,4.33,r,r,ivory],[4.33,9.55,r,r,marine],
    [9.55,9.89,r+.09,r+.09,aqua],[9.89,10.68,r,r,deep],[10.68,10.97,r+.26,r+.26,ivory],
    [10.97,11.27,r+.36,r+.36,marine],[11.27,13.21,r-.12,11.01,zinc]
  ]){
    m.cylinder(0,(t+b)/2,0,r1,r0,t-b,8,c,pi/8)
  }
  for(let i=0;i<8;i++){
    m.push(0,0,0,pi*i/4).push(0,0,front)
    for(let j=-3;j<=3;j++){
      const x=j*2.83
      // The two bays flanking the corners were already blind.
      panel(m,x,.54,.018,2.61,3.62,j%2?0xd4cab5:0xdfd6bf)
      panel(m,x,4.38,.046,2.63,5.06,j%2?marine:aqua)
      panel(m,x,9.03,.095,2.38,.18,ivory)
      for(const side of sides){
        panel(m,x+1.14*side,4.67,.087,.087,4.21,ivory)
        m.box(x+side*.7,9.51,.142,.27,.27,.083,0xb9b890,0,0,pi/4)
      }
      if(j===0&&i%2===0)continue
      const blind=Math.abs(j)===3
      windowBay(m,x,4.83,.122,1.68,2.58,1.08,.146,blind?marine:deep,true,ivory)
      windowBay(m,x,4.9,.181,1.32,2.39,1.07,.067,blind?aqua:0x294556,true,aqua)
      if(blind){
        m.box(x,6.61,.275,.83,.83,.05,marine,0,0,pi/4)
      }else{
        for(const p of [-.34,0,.34])panel(m,x+p,4.97,.241,.046,2.46,0x9eb1a6)
        for(const y of [5.8,6.69,7.34])panel(m,x,y,.249,1.34,.042,0xaebfb5)
      }
    }
    if(i%2===0){
      const length=i===0?4.84:2.98
      m.box(0,2.79,.11,3.68,5.5,.28,ivory)
      windowBay(m,0,.38,.32,2.8,3.96,1.54,.19,cedar,true,honey)
      m.box(0,2.28,.421,.08,3.87,.086,brass)
      for(const side of sides){
        for(const dz of [length-.18,.73]){
          m.cylinder(2.38*side,2.54,dz,.28,.3,4.96,8,bone)
          m.box(2.38*side,5.07,dz,.75,.48,.76,buff)
        }
        if(i!==0)stone(m,side*2.3,length/2,.13,5.28,.52,length,honey)
      }
      m.push(0,0,length-.08)
      arcade(m,1,4.66,0,5.08,7.71,2.1,.58,.82,true,ivory)
      panel(m,0,7.14,.45,5.25,.43,deep)
      m.pop()
      m.box(0,7.69,length/2,5.84,.32,length+1.18,marine)
      m.box(0,7.91,length/2,5.98,.17,length+1.31,ivory)
      hip(m,0,length/2,8.06,5.97,length+1.3,.77,lead,.28)
    }
    m.pop().pop()
  }
  // A late Ottoman roof in lead-grey. The fine tile motifs are colour, without invented text.
  drum(m,0,0,13.06,6.13,10.79,marine,16)
  for(const [h,c] of [[13.39,aqua],[18.43,deep],[18.8,ivory],[19.06,marine]]){
    m.cylinder(0,h,0,10.92,10.92,.23,16,c,pi/16)
  }
  const shell:[number,number][]=[[19.14,10.92],[21.09,10.96],[23.74,10.48],[26.16,9.12],
    [28.14,7.18],[29.75,4.42],[30.49,2.14],[30.75,0]]
  turn(m,0,0,shell,28,lead)
  for(let i=0;i<14;i++){
    m.push(0,0,0,tau*i/14)
    for(let k=1;k<shell.length;k++){
      m.beam([0,shell[k-1][0],shell[k-1][1]],[0,shell[k][0],shell[k][1]],.069,zinc)
    }
    m.pop()
  }
  crown(m,0,0,30.64,4.52)
}

function pavilion(m:M,x:number,z:number,r:number,n:number,c:number){
  m.push(x,0,z)
  m.cylinder(0,.12,0,r+.19,r+.49,.32,n,buff,pi/n)
  const edge=2*r*Math.sin(pi/n)
  for(let i=0;i<n;i++){
    m.push(0,0,0,tau*i/n).push(0,0,r*Math.cos(pi/n))
    m.cylinder(-edge/2,1.87,0,.17,.214,3.44,7,lime)
    m.box(-edge/2,3.44,0,.5,.24,.52,bone)
    m.box(0,3.79,0,edge+.14,.49,.38,c)
    m.pop().pop()
  }
  if(n===11){
    for(let i=0;i<6;i++){
      m.push(0,0,0,pi*i/3)
      m.cylinder(0,2.54,r*.46,.184,.23,4.96,7,bone)
      m.pop()
    }
    m.cylinder(0,4.69,0,3.14,r+.37,1.33,n,zinc,pi/n)
    m.cylinder(0,5.88,0,3.05,3.05,1.17,6,marine)
    m.cylinder(0,6.5,0,3.25,3.25,.18,6,ivory)
    dome(m,0,0,6.58,2.91,2.54,lead)
    crown(m,0,0,9,1.4)
  }else{
    m.cylinder(0,4.08,0,r+.38,r+.38,.25,n,c,pi/n)
    dome(m,0,0,4.16,r*.96,.86*r,lead,12)
    crown(m,0,0,4.08+.86*r,1)
  }
  m.pop()
}

function stair(m:M,x:number,z:number,yaw:number,bays:number){
  m.push(x,0,z,yaw)
  const span=3.02*bays
  for(let i=0;i<21;i++){
    const h=3.15-i*.15
    m.box(0,h/2-.08,i*.38+.19,span+.48,h+.16,.4,i%3?lime:honey)
  }
  m.push(0,0,.24)
  arcade(m,bays,3.02,3.15,6.39,8.47,1.49,.48,.73,true,bone,6)
  for(const side of sides){
    stone(m,side*span/2,0,3.16,8.71,.86,1.14,honey)
    m.beam([side*(span/2+.27),3.39,0],[side*(span/2+.27),.37,8],.29,buff,.42)
  }
  m.pop().pop()
}

function fountain(m:M){
  body(m,0,0,5.17,4.48,4.48,lime,-.79)
  facades(m,4.48,4.48,()=>{
    windowBay(m,0,1.12,.01,2.44,1.73,1.36,.19,glass,true)
    for(const i of [-2,-1,0,1,2])m.box(i*.455,2.15,.11,.054,2.11,.083,brass)
    for(const i of sides)m.cylinder(i*2.13,2.53,.02,.197,.217,4.93,8,buff)
  })
  m.cylinder(0,5.53,0,2.17,2.33,.8,8,honey)
  dome(m,0,0,5.91,2.05,2.5,buff)
  crown(m,0,0,8.3,1.02)
}

/** Sanctuaries and courts use a shared base grade. The upper terrace is part of this mesh. */
function rock(m:M){
  m.push(0,0,0,.14)
  // The 1936 sheet, revised in 1945, shows a taper in the east side of
  // the upper paving and a noticeably longer approach from the north.
  const point=(u:number,v:number,y:number):[number,number,number]=>
    [-61+6*v+(153-24*v)*u,y,-102+163*v]
  const corners=[[0,0],[1,0],[1,1],[0,1]]
  const prev=m.material
  m.material=14
  for(let i=0;i<4;i++){
    const [x,z]=corners[i],[a,b]=corners[(i+1)%4]
    m.quad(point(a,b,-.76),point(x,z,-.76),point(x,z,2.92),point(a,b,2.92),buff)
    m.quad(point(a,b,2.92),point(x,z,2.92),point(x,z,3.15),point(a,b,3.15),bone)
  }
  m.material=prev
  m.quad(point(0,0,3.15),point(0,1,3.15),point(1,1,3.15),point(1,0,3.15),0xd8c8ac)
  for(let i=0;i<19;i++)for(let j=0;j<17;j++){
    const color=[0xd8c9aa,0xd9caae,0xd9c8ac,0xd7c7aa,0xdbcaad][(j*7+i*13+i*j)%5]
    const a=j/17,b=(j+.99)/17,c=i/19,d=(i+.99)/19
    m.quad(point(a,c,3.159),point(a,d,3.159),point(b,d,3.159),point(b,c,3.159),color)
  }
  // Stair count by side according to route 4e, p. 53.
  stair(m,3,61,0,5)
  stair(m,47,61,0,3)
  stair(m,81.1,-3,pi/2-.11,3)
  stair(m,-60.5,-89,-pi/2+.037,3)
  stair(m,-56.95,6,-pi/2+.037,4)
  stair(m,-55.34,51,-pi/2+.037,3)
  stair(m,-5,-102,pi,4)
  stair(m,45,-102,pi,3)
  m.push(0,3.15,0)
  octagon(m)
  pavilion(m,42,-1,6.7,11,marine)
  pavilion(m,-39,-29,2.27,8,bone)
  pavilion(m,-44,-9,2.64,8,buff)
  pavilion(m,-17,-46,3.36,8,honey)
  for(const x of [-48,-27,15,65]){
    body(m,x,-94.14,4.32,10.6,6.89,lime,-.15)
    for(let k=-1;k<=1;k++)windowBay(m,x+k*3.11,.34,-90.64,1.34,1.9,.81,.125,k?glass:cedar,true)
  }
  // Summer pulpit on the south rim.
  stone(m,14,50,.01,2.86,3.43,3.43,lime)
  for(let i=0;i<14;i++)m.box(14,1.41-.1*i,48.17-.3*i,1.62,2.82-.2*i,.327,bone)
  m.push(14,2.79,50)
  pavilion(m,0,0,1.64,8,bone)
  m.pop().pop().pop()
  m.push(-77,0,46,.15)
  fountain(m)
  m.pop()
  // A handful of raised stone prayer platforms and shallow basins in the lower court.
  for(const [x,z,a] of [[-85,-55,.16],[-80,6,.1],[111,-61,.133],[119,32,.165],
    [108,90,.2],[-44,121,.175],[75,-129,.122],[-74,-143,.12]]){
    m.push(x,0,z,a)
    stone(m,0,0,-.62,.47,13.1,8.44,honey)
    m.box(0,.51,0,13.3,.14,8.61,bone)
    m.box(0,.92,4.11,4.43,.74,.33,buff)
    m.pop()
  }
  // The round basin between the platform and Aqsa.
  m.cylinder(18,.24,117,5.11,5.39,.73,22,honey)
  m.cylinder(18,.73,117,4.41,4.24,.28,22,bone)
  m.cylinder(18,.89,117,4,4,.055,22,0x577b7e)
  m.cylinder(18,1.14,117,.22,.66,.63,9,buff)
  m.cylinder(18,1.49,117,1.17,.4,.33,10,lime)
}

function aqsa(m:M){
  m.push(0,0,0,.177)
  // Nave, stepped aisle roofs, projecting porch to the north, crossing near the south end.
  body(m,0,0,8.42,54.8,79.97,honey,-1.3)
  for(const s of sides){
    body(m,s*11.35,0,10.77,10.32,79.98,lime,-.45)
    m.box(s*21.91,9.21,0,12.46,.35,80.3,zinc,0,0,-s*.139)
    m.box(s*11.58,11.64,0,10.67,.35,80.37,lead,0,0,-s*.154)
    m.push(s*27.4,0,0,s*pi/2)
    for(let k=-5;k<=5;k++)windowBay(m,k*6.65,3.01,.08,1.41,2.28,.99,.17,glass,true)
    m.pop()
    m.push(s*6.64,0,0,s*pi/2)
    for(let k=-6;k<4;k++)windowBay(m,k*5.8,12.67,.112,1.31,1.76,.87,.15,glass,true)
    m.pop()
  }
  body(m,0,0,16.29,13.35,80.03,lime,8.35)
  m.push(0,0,0,pi/2)
  hip(m,0,0,16.56,80.6,13.97,2.51,lead,.97)
  m.pop()
  body(m,0,28,15.92,54.68,16.44,lime,8.18)
  hip(m,0,28,16.15,55.27,16.88,2.75,zinc,.89)
  for(const s of sides){
    m.push(0,0,s*36.24,s>0?0:pi)
    for(const i of [-3,-2,2,3])windowBay(m,i*7.25,11.52,.09,1.21,2.53,.95,.21,glass,true)
    m.pop()
  }
  m.push(0,0,-40,pi)
  for(let k=-3;k<=3;k++){
    windowBay(m,k*7.5,-.02,.134,2.75,3.65,1.42,.26,cedar,true,ivory)
    m.box(k*7.5,1.76,.258,.079,3.6,.08,brass)
  }
  for(const x of [-3,0,3])windowBay(m,x,11.34,.211,1.49,2.71,.91,.22,glass,true)
  m.push(0,0,5.92)
  arcade(m,7,7.5,-.32,4.07,8.85,3.55,1.35,1.59,true,honey,10)
  for(const s of sides){
    stone(m,s*4.13,.53,0,9.48,1.18,1.4,bone)
    stone(m,s*25.95,-3.13,-.55,8.85,1.11,5.62,honey)
  }
  m.box(0,9.18,-2.57,54,.47,7.74,buff)
  m.box(0,9.65,-2.57,10,.51,8.39,lime)
  for(let i=-3;i<=3;i++)panel(m,i*7.5,8.13,.829,6.2,.33,buff)
  for(let k=-3;k<=3;k++)dome(m,k*7.45,-2.58,k?9.42:9.89,2.64,1.18,bone,10)
  m.pop().pop()
  drum(m,0,28,17.71,4.32,9.08,buff,16)
  dome(m,0,28,22.18,8.88,8.57,lead,22)
  crown(m,0,28,30.67,2.47)
  body(m,-41.72,30,8.81,28.5,18,honey,-.59)
  for(let k=0;k<5;k++){
    dome(m,-31.5-k*5.31,26,8.92,2.51,1.21,lime,8)
    dome(m,-31.5-k*5.31,34,8.92,2.51,1.21,buff,8)
  }
  m.pop()
}

function minaret(m:M,x:number,z:number,h:number,circular=false){
  m.push(x,0,z,.145)
  stone(m,0,0,-.89,8.4,5.17,5.17,honey)
  if(circular){
    m.cylinder(0,8.82,0,2.04,2.95,1.23,8,lime)
    m.cylinder(0,(9.22+h)/2,0,1.59,2.04,h-9.22,14,lime)
  }else{
    stone(m,0,0,8.36,h,4.04,4.04,lime)
    for(const v of [9,.66*h,h-1.4])m.box(0,v,0,4.38,.43,4.38,buff)
    facades(m,4.04,4.04,()=>{
      for(const y of [10,h-5.3])windowBay(m,0,y,0,.81,2.37,.54,.15,glass,true)
    })
  }
  m.cylinder(0,h+.08,0,3.08,2.01,1.92,12,honey)
  m.cylinder(0,h+1.27,0,3.1,3.1,.72,12,bone)
  m.cylinder(0,h+3.01,0,1.41,1.62,3.58,12,buff)
  m.cylinder(0,h+4.58,0,1.72,1.72,.42,12,lime)
  dome(m,0,0,h+4.75,1.74,1.82,lead,12)
  crown(m,0,0,h+6.53,1.67)
  m.pop()
}

function porticoes(m:M){
  // World coordinates are convenient for fitting the long wings to a single pad.
  m.push(-291,0,187)
  for(const [x,z,n,a] of [[301,-180,7,1.388],[279,-277,8,1.388],
    [327,-3,6,1.388],[343,56,7,1.388],[377,-334,9,.117],[517,-350,8,.117]]){
    m.push(x,0,z,a)
    arcade(m,n,7.22,-.49,4.42,8.65,3.11,1.05,2.34,true,buff,6)
    m.box(0,8.7,-3.4,n*7.22+.32,.42,9.12,lime)
    stone(m,0,-6.67,-.65,8.71,n*7.22,2.62,honey)
    for(let k=0;k<n;k+=2){
      dome(m,(k-(n-1)/2)*7.22,-3.4,8.9,2.86,1.13,honey,8)
    }
    m.pop()
  }
  minaret(m,266,-310,29.5)
  minaret(m,322,-38,20)
  minaret(m,344,106,18.1)
  minaret(m,476,-343,20.1,true)
  m.pop()
}

export const precinct=[
  at('rock','Dome of the Rock',407,-113,76,177,-.49,
    'Blue tile above pale marble, a grey dome, and eight flights of stairs mark the upper terrace. The open Dome of the Chain stands to the east.',rock),
  at('aqsa','Al-Aqsa prayer hall',435,82.5,51,149,2.81,
    'Seven arches open to the courtyard. The stepped roofs and the dome over the south end represent the hall before its later repairs.',aqsa),
  at('porticoes','Arcades of the Haram',291,-187,9,152,1.71,
    'Arcaded stretches and four minarets mark the north and west edges. The heights and the tops of the shafts are approximate.',porticoes)
]
