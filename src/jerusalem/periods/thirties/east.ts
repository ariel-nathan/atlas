import type { Point } from '../../types.ts'
import { fixed as city, read } from './survey.ts'
import { court, pads } from './oldCity.ts'
import type { M } from './craft.ts'
import { around, arcade, ash, block, cypress, dome, edge, facade, finial, glass, iron,
  lead, light, pale, pi, row, shade, stone, terrace, tier, windowArch, wood, zinc } from './craft.ts'

export const rock:Point=[1057,757], hall:Point=[1089,971]
const blue=0x396884, azure=0x558f9c, deep=0x315069, mosaic=0x547a8e, gold=0xb99b56
const floor=0xd3bf9e

/** This octagon still had a lead-covered roof in 1935. */
function octagon(m:M) {
  const r=20.6/(2*Math.sin(pi/8)), face=r*Math.cos(pi/8)
  tier(m,0,-.1,0,r+.33,.62,ash,8)
  tier(m,0,.52,0,r,3.87,pale,8)
  tier(m,0,4.39,0,r+.12,.23,stone,8)
  tier(m,0,4.62,0,r,3.92,mosaic,8,r,0)
  tier(m,0,8.54,0,r+.14,.72,deep,8,r+.14,0)
  tier(m,0,9.26,0,r+.22,.32,azure,8,r+.22,0)
  tier(m,0,9.58,0,r+.32,.23,pale,8)
  tier(m,0,9.68,0,r-.36,2.58,lead,8,11,0)

  around(m,8,face,i=>{
    row(7,2.87,(x,j)=>{
      // Recessed screens in five of the seven panels, blind flanking bays.
      const blind=j===0||j===6
      block(m,x,4.67,.025,2.51,3.72,.08,blue,0)
      windowArch(m,x,4.97,1.58,2.62,blind?mosaic:deep,azure,.115,1.04,6,.22)
      if(!blind) {
        light(m,x,5.2,.8,1.74,glass,false,.148)
        block(m,x,5.14,.171,.09,1.88,.074,mosaic,0)
      }
      block(m,x,.67,.052,2.66,3.55,.1,j%2?0xd4c5aa:0xd5c0a6)
      block(m,x,2.12,.111,2.66,.12,.042,ash)
      m.material=0
      m.quad([x-.23,8.91,.22],[x,8.68,.22],[x+.23,8.91,.22],[x,9.13,.22],gold)
    })
    if(i%2===0){
      windowArch(m,0,.06,3.91,5.6,shade,pale,.28,1.95,8,.46)
      light(m,0,.14,2.77,3.88,wood,false,.32)
      block(m,0,.09,.35,.13,3.94,.08,iron,0)
      for(const s of [-1,1]){
        tier(m,s*2.42,0,2.51,.26,4.68,pale,10)
        block(m,s*2.42,4.48,2.51,.79,.47,.79,stone)
      }
      block(m,0,4.91,1.81,6.23,.37,3.53,pale)
      block(m,0,5.28,1.81,6.41,.28,3.64,lead,0)
      if(i===0){
        block(m,0,5.56,1.61,4.6,1.1,2.85,blue,0)
        block(m,0,6.66,1.61,4.85,.25,2.96,pale)
      }
    }
  })
  tier(m,0,11.68,0,11.34,5.97,blue,32,11.34,0)
  for(const y of [12.2,16.92,17.53]) tier(m,0,y,0,11.49,.22,azure,32,11.49,0)
  around(m,16,11.29,()=>{
    windowArch(m,0,12.92,1.56,3.55,deep,azure,.09,1.13)
    light(m,0,13.14,.92,2.36,glass,false,.145)
    block(m,-1.8,12.5,0,.19,4.37,.18,mosaic,0)
  })
  tier(m,0,17.77,0,11.58,.32,stone,32)
  dome(m,0,18.05,0,11.38,12.67,lead,32,7,zinc)
  tier(m,0,30.37,0,1.28,.58,zinc,16,.65,0)
  finial(m,0,30.86,0,4)
}

function chain(m:M) {
  tier(m,0,-.05,0,7.42,.28,pale,11)
  around(m,11,6.77,()=>{
    tier(m,0,.23,0,.21,2.63,stone,8)
    block(m,0,.22,0,.66,.34,.64,pale)
    block(m,0,2.62,0,.63,.35,.65,pale)
  },pi/11)
  around(m,11,6.77*Math.cos(pi/11),()=>{
    const r=6.77*Math.sin(pi/11)
    for(let i=0;i<7;i++){
      const a=i*pi/7,b=(i+1)*pi/7
      const x0=-r*Math.cos(a),x1=-r*Math.cos(b)
      const y0=2.78+1.22*Math.sin(a),y1=2.78+1.22*Math.sin(b)
      m.quad([x0,y0,.17],[x1,y1,.17],[x1,4.12,.17],[x0,4.12,.17],i%2?blue:azure)
       .quad([x0,y0,-.17],[x1,y1,-.17],[x1,y1,.17],[x0,y0,.17],pale)
       .quad([x1,y1,-.17],[x0,y0,-.17],[x0,4.12,-.17],[x1,4.12,-.17],stone)
    }
  })
  around(m,6,3,i=>tier(m,0,.22,0,.26,4.07,i%2?ash:0x807963,8))
  tier(m,0,4.03,0,7.15,.62,blue,11,7.15,0)
  tier(m,0,4.65,0,7.23,.98,lead,11,3.48,0)
  tier(m,0,5.57,0,3.51,1.3,azure,6,3.51,0)
  dome(m,0,6.91,0,3.19,3.03,lead,14)
  finial(m,0,9.94,0,1.57)
}

function steps(m:M,a:Point,b:Point,locations:[number,number][]) {
  edge(m,a,b,length=>{
    for(const [q,n] of locations){
      const w=n*3.74+1.1
      m.push((q-.5)*length,0,0)
      for(let i=0;i<18;i++) block(m,0,.165,-(17.5-i)*.47,w,(i+1)*.212,.49,i%4?stone:pale)
      block(m,0,3.93,.6,w+.51,.26,1.27,pale)
      m.push(0,4.19,.64)
      arcade(m,n,3.74,3.1,1.91,.74,stone,.51)
      m.pop()
      m.pop()
    }
  })
}

function minaret(m:M,height:number,round=false) {
  const h=height-8
  if(round) tier(m,0,-1,0,2.41,h+1,stone,14,2)
  else {
    block(m,0,-.9,0,5.15,h+.9,5.15,stone)
    block(m,0,h*.5,0,5.3,.25,5.3,pale)
    facade(m,5.15,5.15,()=>windowArch(m,0,h-4.54,.93,2.51,shade,pale))
  }
  tier(m,0,h,0,2.7,1.64,ash,12,3.31)
  tier(m,0,h+1.64,0,3.49,1.12,pale,12)
  tier(m,0,h+2.76,0,1.82,3.32,stone,12)
  tier(m,0,h+6.08,0,1.95,.37,pale,12)
  dome(m,0,h+6.47,0,1.86,1.74,lead,12,3)
  finial(m,0,h+8.21,0,1.72)
}

function arcadeWalk(m:M,a:Point,b:Point,n:number) {
  edge(m,a,b,len=>{
    block(m,0,5.88,0,len,.56,6.8,stone)
    block(m,0,0,-2.91,len,5.95,.72,ash)
    m.push(0,.09,2.94)
    arcade(m,n,len/n,3.11,2.18,.77,pale,.7,4)
    m.pop()
    block(m,0,6.44,2.99,len,.59,.51,pale)
  })
}

/** Coordinates in the common 1936 and 1945 survey frame, converted once to the octagon's local
 * frame. The four sides of the enclosure are deliberately not parallel. */
export function sanctuary(m:M) {
  const [x,z]=city(...rock)
  m.push(-x,0,-z)
  const rim=read(city,court)
  const [,ne,se,sw,west]=rim
  terrace(m,rim,-2,.105,floor,ash)
  for(let i=0;i<rim.length;i++) {
    edge(m,rim[i],rim[(i+1)%rim.length],len=>{
      const top=i===1||i===2?3.1:1.47
      block(m,0,-24,0,len+.29,24+top,1.38,ash)
      block(m,0,top-.19,0,len+.46,.36,1.63,pale)
      if(i===1||i===2) row(Math.floor(len/3.2),3.2,u=>block(m,u,top+.16,0,1.35,.72,1.3,stone))
    })
  }
  // A separate flat of lower ground meets the exposed face of the
  // western retaining masonry at the short pavement.
  edge(m,sw,west,len=>{
    const yMid=905
    m.push((yMid-793)*(-len/478),0,-.76)
    // Six large courses above the pavement in the 1884 survey, p. 187.
    // Fit both bands between the two modelled grades and the parapet.
    const foot=pads[1].altitude-pads[0].altitude-.16
    const colors=[0xd6bd96,0xcdb797,0xe0caac,0xd2b999,0xdcc3a1]
    let y=foot
    for(let j=0;j<13;j++) {
      const large=j<6, pitch=large?1.15:(1.29-foot-6*1.15)/7
      const w=large?3.94:2.56, h=pitch-.025
      row(large?9:14,w+.035,(u,i)=>{
        const x=u+(j%2)*w*.39
        const colour=colors[(i+2*j)%colors.length]
        block(m,x,y,0,w,h,.29,colour)
        if(large) block(m,x,y+.09,-.158,w-.21,h-.18,.049,colour)
      })
      y+=pitch
    }
    m.pop()
  })
  grounds(m)

  // Upper platform and all eight sets of free-standing arcades.
  const upper=read(city,[969,660,1139,639,1144,814,996,835])
  terrace(m,upper,.1,4.06,0xdbc9ac,stone)
  const [a,b,c,d]=upper
  steps(m,a,b,[[.32,3],[.71,3]])
  steps(m,b,c,[[.62,5]])
  steps(m,c,d,[[.22,3],[.47,3]])
  steps(m,d,a,[[.06,3],[.31,4],[.93,4]])
  for(const [p,q] of [[a,b],[b,c],[c,d],[d,a]]) {
    edge(m,p,q,len=>block(m,0,4.06,.55,len,.04,.55,0xc2ad90))
  }
  m.push(x,4.06,z,.135)
  // Pale paving strips follow the four approaches.
  around(m,4,0,i=>{
    const reach=[35,48,65,27][i]
    for(const s of [-1,1]) block(m,3.52*s,.01,27+reach/2,.24,.03,reach,0xc6b293)
  })
  octagon(m)
  m.pop()
  const place=(u:number,v:number,y:number,draw:()=>void,yaw=.14)=>{
    const [e,s]=city(u,v)
    m.push(e,y,s,yaw)
    draw()
    m.pop()
  }
  place(1096,751,4.06,()=>chain(m))
  for (const [u,v,r] of [[1015,732,4.3],[1001,708,3.5],[980,814,3.27],[1005,559,3.45],[942,563,3.51]]) {
    place(u,v,v>660&&v<775?4.06:.11,()=>{
      tier(m,0,0,0,r,3.72,pale,8)
      tier(m,0,3.72,0,r+.2,.36,ash,8)
      dome(m,0,4.16,0,r-.2,r*.81,lead,10,3)
      finial(m,0,4.16+r*.81,0,1.31)
    })
  }
  place(1075,883,.1,()=>{
    tier(m,0,0,0,6.84,.33,ash,24)
    tier(m,0,.32,0,5.45,.91,pale,24)
    tier(m,0,1.23,0,4.9,.06,0x637f74,24,4.9,0)
    tier(m,0,1.29,0,.53,.98,stone,12)
    tier(m,0,2.27,0,1.42,.48,ash,16,2.1)
  })
  arcadeWalk(m,city(904,534),city(1220,504),46)
  arcadeWalk(m,city(942,745),city(910,565),28)
  arcadeWalk(m,city(961,847),city(944,762),12)
  place(899,544,0,()=>minaret(m,32))
  place(1180,510,0,()=>minaret(m,27,true))
  place(964,839,0,()=>minaret(m,27))
  place(998,1018,0,()=>minaret(m,23))
  place(1225,649,0,()=>{
    block(m,0,0,0,32,7,20,stone)
    for(const q of [-8,-1,6]) dome(m,q,7,0,3,2,pale,10,3)
  })
  place(1003,978,0,()=>block(m,0,-.4,0,15,8,61,stone))
  place(1029,1009,0,()=>block(m,0,-.3,0,68,8,18,stone))
  for (let i=0;i<12;i++) for(let j=0;j<3;j++){
    const u=948+i*18+j*6,v=552+j*16+(i%3)*3
    if((u<1088||u>1103)&&u>1015) place(u,v,.1,()=>cypress(m,0,0,0,7+(i*j)%5))
  }
  for (const [u,v] of [[980,885],[990,903],[1000,927],[1013,899],[1025,915],[1034,924],[1127,851],
    [1137,872],[1115,866],[1150,607],[1172,689],[1170,752],[1199,844],[1188,886],[1200,921]]) {
    place(u,v,.1,()=>cypress(m,0,0,0,7+(v%5)))
  }
  // The east and south lengths also support the long exposed retaining
  // faces. Their masonry descends beneath the varying terrain.
  edge(m,ne,se,len=>block(m,0,-38,0,len,15,1.38,ash))
  edge(m,se,sw,len=>block(m,0,-38,0,len,15,1.38,ash))
  m.pop()
}

/** Seven bays with lower flanks. The centre roof and dome are offset
 * toward the south end of the prayer hall, above the longitudinal axis. */
export function aqsa(m:M) {
  m.push(0,0,0,.147)
  block(m,0,-1,2.6,56,12.21,73.2,stone)
  block(m,0,11.21,2.6,56.6,.47,73.8,pale)
  for(const s of [-1,1]) {
    block(m,17.6*s,11.68,2.6,20.55,.09,71.84,0xb29d84)
    row(5,3.97,x=>block(m,s*17.7+x,11.77,2.6,.11,.09,71.69,ash))
    row(3,17.72,z=>block(m,17.52*s,11.77,2.6+z,20.56,.07,.19,ash))
  }
  block(m,0,11.68,1,14,4.95,72,stone)
  const slope=Math.atan2(2.7,7.58)
  for(const s of [-1,1]) {
    m.material=0
    m.box(3.79*s,17.9,0,8.2,.46,73,lead,0,0,-s*slope)
    m.push(7*s,0,0,s*pi/2)
    row(13,5.1,x=>windowArch(m,x,12.9,1.43,2.24,glass,pale))
    m.pop()
    m.push(28*s,0,3,s*pi/2)
    row(10,6.77,x=>windowArch(m,x,5.48,1.82,3.55,shade,pale))
    m.pop()
  }
  m.push(0,.15,-37.92,pi)
  arcade(m,7,7.82,5.12,4.76,1.68,pale,1.52,8)
  block(m,0,10.39,-1.94,56.96,.81,6.17,stone)
  block(m,0,11.2,-1.9,57.26,.36,6.4,pale)
  row(7,7.82,x=>windowArch(m,x,.1,4.4,7.61,wood,ash,-3.82,2.72))
  m.pop()
  m.push(0,0,-35.1,pi)
  row(3,3.27,x=>windowArch(m,x,12.5,1.68,3.02,glass,pale))
  m.pop()
  tier(m,0,14.8,24,10.73,5.36,stone,16)
  m.push(0,0,24)
  around(m,16,10.54,()=>windowArch(m,0,17.21,1.39,2.59,glass,pale))
  m.pop()
  tier(m,0,20.16,24,10.88,.62,pale,16)
  dome(m,0,20.87,24,10.62,10.34,lead,24,6,zinc)
  finial(m,0,31.21,24,2.81)
  m.pop()
}

/** Tree groups, rough ground and traversing walks are particularly clear
 * on Matson 4333–4334. These are visual estimates of the early 1930s planting pattern. */
function grounds(m:M) {
  const plots:[number,number[]][]=[
    [0x98915d,[912,544, 1075,524, 1077,553, 918,569]],
    [0x99965f,[1089,525, 1203,518, 1206,544, 1094,588]],
    [0xb39f77,[1090,591, 1205,549, 1213,604, 1092,621]],
    [0xaaa06a,[1154,642, 1208,630, 1235,710, 1165,738]],
    [0xaca371,[1165,740, 1234,715, 1248,858, 1172,870]],
    [0xb6a674,[1174,880, 1251,861, 1258,904, 1175,925]],
    [0x91895d,[1010,840, 1057,833, 1062,867, 1016,875]],
    [0x9c9862,[1081,831, 1144,821, 1146,848, 1089,864]],
    [0x948e5b,[974,869, 1060,889, 1063,922, 990,939]],
    [0xa9986e,[1150,690, 1158,699, 1160,816, 1149,822]]
  ]
  for(const [color,uv] of plots) terrace(m,read(city,uv),.11,.175,color)
  const walks=[
    [910,548,1078,531], [1084,525,1086,652], [1042,533,1044,650],
    [1079,650,1092,650], [917,622,977,680], [945,759,997,755],
    [968,854,1075,883], [1075,883,1083,935], [1069,822,1075,883],
    [1145,738,1248,722], [1217,648,1238,877], [1225,607,1141,625]
  ]
  for(const [u,v,e,s] of walks) edge(m,city(u,v),city(e,s),len=>block(m,0,.175,0,len,.05,3.91,0xc9b497))

  const trees = [
    [924,562],[958,552],[977,558],[993,548],[1027,548],[1115,542],[1133,541],[1176,535],
    [1156,616],[1156,659],[1159,684],[1163,746],[1162,796],[1177,842],
    [1001,888],[1034,898],[1041,917],[1015,922],[999,916],[1029,854],[1112,842],[1133,836]
  ]
  for(const [u,v] of trees){
    const [x,z]=city(u,v), h=4+(v%3)*.69
    tier(m,x,.17,z,.27,h*.72,wood,6,.21,0)
    m.material=0
    m.sphere(x,h*.87,z,2.13,2.51,2.61,0x627449,7)
     .sphere(x+1.42,h*.88,z-.51,1.83,1.87,1.82,0x6c784b,6)
  }
  // Flat-roofed rooms punctuate the northern arcade. The survey
  // does not specify which bays had an upper floor.
  for(const [u,v,w] of [[930,531,28],[993,526,18],[1022,523,32],[1161,511,25]]) {
    const [x,z]=city(u,v)
    m.push(x,6.48,z,.093)
    block(m,0,0,0,w,3.92,6.61,stone)
    block(m,0,3.92,0,w+.35,.32,6.93,pale)
    row(Math.floor(w/3.16),3.02,t=>windowArch(m,t,.74,1.1,2.21,shade,pale,3.34))
    m.pop()
  }
}
