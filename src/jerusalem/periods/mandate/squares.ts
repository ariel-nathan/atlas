import type { V3 } from '../../../mesh.ts'
import type { Point } from '../../types.ts'
import type { M } from './craft.ts'
import { ash, block, edge, iron, light, pale, row, shade, stone, terrace, windowArch, wood } from './craft.ts'
import { city } from './survey.ts'

const road=0x8c8881

/** Street-facing bays. A stepped sill keeps each stall level on the rise.
 * The last shops at Jaffa Road have the shallow tile roofs in Matson 18819. */
function shops(m:M,a:Point,b:Point,n:number,depth:number,y0:number,y1:number,tile=false) {
  edge(m,a,b,length=>{
    const pitch=length/n,h=tile?4.04:4.48
    row(n,pitch,(x,i)=>{
      const y=y0+(y1-y0)*(i+.5)/n
      m.push(x,y,0)
      block(m,0,-1.36-y,-depth/2,pitch,1.36+y+h,depth,i%3===1?0xcbb699:stone)
      block(m,0,-.44,.57,pitch,.56,1.16,ash)
      block(m,0,h-.19,-depth/2,pitch,.23,depth+.41,pale)
      const span=pitch-.69
      if(tile) light(m,0,.12,span,2.95,i%2?shade:wood,false)
      else windowArch(m,0,.12,span,3.46,i%4===1?wood:0x362f29,pale,.048,.96,7,.24)
      for(const side of [-1,1]){
        block(m,side*(span/2-.14),.14,.076,.27,2.5,.14,i%2?0x48605d:wood,0)
        block(m,side*(pitch/2-.13),.1,.07,.27,2.43,.14,pale)
      }
      if(i%3!==1){
        const tint=[0xbea16d,0xb9744c,0xdac6a0,0x849487,0xd6b580][i%5]
        m.push(0,3.2,.08,0,.30)
        block(m,0,0,.93,span+.34,.065,1.87,tint,0)
        block(m,0,-.21,1.85,span+.34,.23,.064,tint,0)
        m.pop()
        m.material=0
        for(const s of [-1,1]){
          const e=s*(span*.5+.12)
          m.beam([e,2.16,.09],[e,2.68,1.82],.071,iron)
        }
        if(!tile){
          block(m,-.34,.12,.48,span*.69,.71,.84,wood,0)
          block(m,-.34,.83,.48,span*.75,.12,.96,0xb28759,0)
        }
      }
      if(tile) block(m,0,3.4,.12,span*.72,.4,.25,shade,0)
      else {
        block(m,0,h,-depth+.17,pitch,.36,.34,ash)
        block(m,0,h,.03,pitch,.36,.34,stone)
      }
      m.pop()
    })
    if(tile){
      const x=length/2+.1,z=depth+.27,d=h+.04
      const a:V3=[-x,d,.27],b:V3=[x,d,.27],c:V3=[x,d,-z],e:V3=[-x,d,-z]
      const left:V3=[-x+3.2,d+1.32,-depth/2],right:V3=[x-3.2,d+1.32,-depth/2]
      m.material=0
      m.quad(a,b,right,left,0xa96145).tri(b,c,right,0xb96c50)
       .quad(c,e,left,right,0xb3674e).tri(e,a,left,0x98573f)
      m.beam(left,right,.19,0xc98260)
    }
  })
}

function pave(m:M,rows:number[][]){
  m.material=1
  for(let i=1;i<rows.length;i++) {
    const [a,b,c]=rows[i-1],[d,e,f]=rows[i]
    m.quad([a,.132,b],[a,.132,c],[d,.132,f],[d,.132,e],road)
  }
}

// Divide the long street apron at a shared edge, so that each half
// stays within its building's 62 m minimum visibility radius.
export function streetHead(m:M) {
  m.push(278,0,-20)
  pave(m,[[-276,26.4,40.5],[-262,25,39],[-241,25,36],[-235,26,35],[-230,24.8,29.6]])
  m.pop()
}

/** Pave across the street ribbons at the two entrances. The inner sweep
 * continues along the moat to the hotel and the head of David Street. */
export function jaffaSquare(m:M) {
  const [x,z]=city(285,921)
  m.push(-x,0,-z)
  pave(m,[
    [-370,5,22],[-362,10,29],[-356,15,38],[-351,20,51],[-344,25,52],
    [-338,27,54],[-330,29,57],[-323,32,57],[-316,34,54],[-310,32,51],
    [-296,29,46],[-282,27,41],[-276,26.4,40.5]
  ])
  // Paving blocks under the pedestrian arch and the shop-side walk.
  edge(m,[-334.26,27.11],[-317.5,44.34],len=>{
    row(13,len/13,(x,i)=>{
      block(m,x,.095,0,len/13,.087,3.47,i%2?0xbca586:0xc6ad8b)
    })
  })
  edge(m,[-344.08,22.72],[-329.4,36.38],len=>{
    block(m,0,-.13,1.18,len,.34,2.34,stone)
    block(m,0,.15,2.22,len,.11,.29,pale)
  })
  shops(m,[-357.65,12.5],[-344,23],4,5.82,.12,.12,true)
  // A low parapet separates traffic from the open moat.
  const path:Point[]=[[-319,55.1],[-309,50.4],[-293,45.7],[-277,41.8],[-258,39.3]]
  for(let i=1;i<path.length;i++)edge(m,path[i-1],path[i],len=>{
    block(m,0,-.81,0,len+.07,1.68,.51,ash)
    block(m,0,.87,0,len+.1,.24,.72,pale)
    block(m,0,.145,1.02,len+.18,.105,1.8,stone)
  })
  edge(m,[-285.8,27.37],[-266,25.2],len=>{
    block(m,0,.135,1.1,len,.134,2.2,stone)
    block(m,0,.2,2.19,len,.1,.24,pale)
  })
  m.pop()
}

/** The curved risers are drawn on both editions. Individual riser
 * heights and the division into radial paving stones are estimates. */
function flight(m:M){
  const rim=(i:number,j:number,y:number):V3=>{
    const t=i/10,s=j/8-1
    return [-1-1.75*t+(8.47+2.1*t)*s,y,12.78+7.92*t-(2.56+1.23*t)*s*s]
  }
  m.material=14
  for(let i=0;i<10;i++){
    const y=.165+i*.17
    for(let j=0;j<16;j++){
      const a=rim(i,j,y+.17),b=rim(i,j+1,y+.17)
      m.quad(rim(i,j,y),rim(i,j+1,y),b,a,ash)
      m.quad(a,rim(i+1,j,y+.17),rim(i+1,j+1,y+.17),b,(i+j)%3?0xd6c29e:0xc8b490)
    }
    for(const j of [0,16]){
      const a=j?i+1:i,b=j?i:i+1
      m.quad(rim(a,j,-.28),rim(b,j,-.28),rim(b,j,y+.17),rim(a,j,y+.17),stone)
    }
  }
  // The upper step is curved. Complete the spaces at its two sides
  // before beginning the gradual rise to the crossroads.
  for(let j=0;j<16;j++){
    const a=rim(10,j,1.865),b=rim(10,j+1,1.865)
    m.material=1
    m.quad(a,[a[0],1.865,22],[b[0],1.865,22],b,road)
  }
  for(const s of [-1,1]) {
    const a=rim(10,s>0?16:0,1.865),b=s>0?8.3:-18
    const near:V3=[b,1.865,a[2]],far:V3=[b,1.865,22]
    m.material=1
    const back:V3=[a[0],1.865,22]
    if(s>0)m.quad(a,back,far,near,road)
    else m.quad(a,near,far,back,road)
    m.material=14
    m.quad([a[0],0,a[2]],[b,0,a[2]],near,a,ash)
    const toe=rim(0,s>0?16:0,.165)
    edge(m,[toe[0],toe[2]],[a[0],a[2]],len=>{
      for(let j=0;j<5;j++) {
        const x=(j-2)*len/5,h=.86+.34*j
        block(m,x,-.34,0,len/5+.01,h+.34,.51,ash)
        block(m,x,h,0,len/5+.03,.15,.69,pale)
      }
    })
  }
}

export function damascusSquare(m:M){
  block(m,0,-.63,10.04,19.84,.795,6.9,ash)
  flight(m)
  const section=(v:number,h:number,west:number,east:number):V3[]=>
    [[west,h,v],[east,h,v]]
  const sections=[
    section(22,1.865,8.3,-18),section(34,2.03,14.65,-22.57),
    section(50,2.28,24.05,-28.45),section(62,2.61,28.65,-32.78),
    section(67,2.93,27.77,-33.69),section(71,3.18,20.31,-28.46)
  ]
  for(let i=1;i<sections.length;i++){
    const [a,b]=sections[i-1],[c,d]=sections[i]
    m.material=1
    m.quad(a,b,d,c,road)
    for(const [l,r] of [[a,c],[d,b]]){
      m.material=14
      m.quad([l[0],l[1]-.87,l[2]],[r[0],r[1]-.87,r[2]],r,l,ash)
    }
  }
  // The shops were taken down in September 1937. Low coping and a
  // short secondary flight survive at the cut bank in Matson 21601.
  // The paved square meets a cut bank. Leave a recess for the
  // secondary stair so the coping does not run across its first step.
  for(let i=1;i<sections.length-1;i++){
    const [u,h,v]=sections[i-1][0],[x,y,z]=sections[i][0]
    m.material=14
    m.beam([u,h+.21,v],[x,y+.21,z],.57,ash)
    m.beam([u,h+.57,v],[x,y+.57,z],.24,pale)
  }
  const top=3.47,soil=0xb6a07c
  const lip:Point[]=[[-21.2,14.5],[-18.02,22],[-21.8,31.53],
    [-23.62,36.71],[-28.53,50],[-31.21,57]]
  const stair:Point[]=[[-26.19,29.99],[-28.01,35.17]]
  terrace(m,[[-46,14.5],...lip.slice(0,3),stair[0],[-46,29.99]],.47,top,soil)
  terrace(m,[[-46,29.99],...stair,[-46,35.17]],.47,top,soil)
  terrace(m,[[-46,35.17],stair[1],...lip.slice(3),[-43,52]],.47,top,soil)
  for(const i of [0,1,3,4])edge(m,lip[i],lip[i+1],w=>{
    block(m,0,top,0,w+.14,.22,.57,pale)
  })
  edge(m,lip[2],lip[3],w=>{
    for(let i=0;i<8;i++){
      block(m,0,1.3,.28+.58*i,w,.91+.18*i,.59,i%2?pale:stone)
    }
  })
  // Single sapling to the right of the door in Matson 21602.
  m.material=0
  m.beam([4.7,.12,7.16],[4.48,4.84,7.92],.15,wood)
  for(const s of [-1,1]){
    m.beam([4.62,2.03,7.29],[4.66+s*.98,4.29,7.91],.1,wood)
    m.sphere(4.66+s*.59,3.98+s*.27,7.82,.72,1.08,.76,s>0?0x5c6b4b:0x697952,6)
  }
  m.sphere(4.48,5.19,7.93,.97,1.26,.86,0x738459,7)
}

/** The pointed block between Nablus Road and the Street of the Prophets.
 * Surveyed footprints. The openings and storey heights are illustrative. */
export function fork(m:M){
  m.push(112,0,592)
  const corner:Point[]=[[-117.9,-595.3],[-101.8,-604.3],[-94.9,-588.8],[-105.4,-581.2]]
  terrace(m,corner,-1.86,8.02,stone)
  for(const [i,a] of corner.entries())edge(m,corner[(i+1)%4],a,w=>{
    const n=i===2?3:4
    block(m,0,3.78,0,w,.24,.32,pale)
    block(m,0,7.62,0,w,.24,.39,pale)
    block(m,0,8,-.13,w,.5,.34,ash)
    block(m,0,8.5,-.13,w+.1,.12,.49,pale)
    row(n,w/n,(x,j)=>{
      windowArch(m,x,4.84,1.31,2.04,0x435053,pale,.062,.62)
      if(i===1||i===2){
        light(m,x,-.53,2.75,3.73,j===0?wood:shade,false)
        block(m,x,3.19,.1,3.07,.34,.31,pale)
        block(m,x,1.97,.12,2.75,.12,.16,wood,0)
        block(m,x,-.57,.13,.14,2.54,.17,wood,0)
      }else light(m,x,1.38,1.27,1.96)
    })
  })
  // Each frontage steps uphill with the road. Preserve the narrowing
  // end facing the fork and the angled strip of open ground behind.
  function rowHouses(y:number,n:number,points:Point[]){
    terrace(m,points,-1.72,y+4.32,stone)
    edge(m,points[3],points[2],w=>{
      block(m,0,y+4.27,.04,w,.34,.46,pale)
      row(n,w/n,(x,i)=>{
        light(m,x,y-.25,w/n-.69,3.45,i%2?wood:shade,false)
        block(m,x,y+3.2,.093,w/n-.39,.29,.28,ash)
        block(m,x,y+2.43,.08,w/n-.63,.1,.17,wood,0)
        m.material=0
        m.box(x,y+2.56,.78,w/n-.29,.078,1.61,i%2?0xd4bb8c:0x9d8260,0,.34)
      })
    })
  }
  rowHouses(2.81,4,[[-148.1,-612.9],[-131.8,-604.5],[-137.4,-593],[-153.7,-601]])
  rowHouses(1.17,2,[[-132.8,-601],[-124,-596.7],[-128.1,-588.2],[-136.7,-592.7]])
  rowHouses(.26,4,[[-123.9,-594.9],[-112,-583.7],[-113.3,-580.5],[-127.2,-587.8]])
  m.pop()
}
