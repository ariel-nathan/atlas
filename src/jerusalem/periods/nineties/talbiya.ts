import type {MeshBuilder as Mesh} from '../../../mesh.ts'
import type {Point} from '../../types.ts'
import {block,flags,glass,honey,iron,light,masonry,panel,stone} from './stonework.ts'
import {edge,terrace,tree} from './terraces.ts'

const limestone=0xd0c0a7,cement=0xa79d8e,paving=0xcabda6,course=0xb4a48d
const lawn=0x89905c

function joint(m:Mesh,[x,z]:Point,[u,v]:Point,y:number){
  const k=.042/Math.hypot(u-x,v-z),a=k*(v-z),b=k*(x-u)
  m.quad([x+a,y,z+b],[x+a,y+.056,z+b],[u+a,y+.056,v+b],[u+a,y,v+b],course)
}

/** The chord at the south-east end of the hall sets the direction of the
 * entrance. Radiating stone cheeks frame the folded concrete and glass. */
function sherover(m:Mesh){
  const hall:Point[]=[[-15,-32],[.6,-45],[17,-49],[28,-45],[34,-39],[37,-30],
    [39.7,4.2],[25,15.2],[12,21],[-9,17],[-17,9],[-19,-4]]
  terrace(m,hall,-2,16.96,course,limestone)
  terrace(m,hall,16.96,17.38,flags,light)
  // Stage house towards the uphill end.
  m.push(7,0,-25,.455)
  block(m,0,17.28,0,27.3,8.51,21.8,limestone)
  for(let j=-7;j<=7;j++)block(m,j*1.82,17.38,10.92,.24,8.44,.37,flags)
  for(const s of [-1,1]){
    block(m,13.7*s,17.37,-5.88,.84,8.32,9.82,light)
    block(m,13.37*s,18.43,5.7,.92,5.73,7.21,honey)
  }
  block(m,0,25.79,0,28.39,.47,22.64,light)
  block(m,-.31,26.23,-.14,25.92,.11,20.91,course)
  m.pop()

  // Rounded ends, incised horizontal joints and the tall ribbed return.
  const east:Point[]=[[27,-44],[33,-43],[35,-40],[43.2,6.9],[43.1,8.41],[41.7,9.35],[31,-4]]
  const south:Point[]=[[-9,15],[14,12],[29,18.2],[28.1,29.4],[27,32.7],
    [24,34],[20,33.88],[-8.5,26.12]]
  terrace(m,east,-1,19.64,limestone,light)
  terrace(m,south,-1,14.94,flags,limestone)
  for(let j=1;j<=9;j++){
    const y=1.67+1.45*j
    for(const p of [east,south]){
      for(let k=2;k<p.length-1;k++)joint(m,p[k],p[k+1],y)
    }
  }
  for(let j=0;j<8;j++)edge(m,[30+j*.74,-40],[31.3+j*.74,-28],.275,2.16,20.21,flags)
  m.push(36.5,0,13.35,.641)
  block(m,0,1.59,-2.19,16.72,5.26,2.51,0x2e4247)
  for(let tier=0;tier<2;tier++){
    for(let i=-5;i<=5;i++){
      const x=i*1.454
      panel(m,x,1.77+2.48*tier,-.91,1.35,2.31,(i+tier)%3?glass:0x586666)
      panel(m,x-.56,1.83+2.48*tier,-.88,.055,2.14,0x8f958b)
      if(!tier&&i%2===0)panel(m,x+.46,2.18,-.84,.061,1.32,honey)
    }
  }
  for(let i=-6;i<6;i++)block(m,(i+.5)*1.454,1.62,-.85,.092,5.29,.19,iron)
  block(m,0,4.08,-.69,16.13,.18,.54,iron)
  block(m,0,6.41,-.19,16.84,.55,1.83,course)
  block(m,0,6.92,-.71,17.52,10.03,2.54,cement)
  block(m,0,16.87,-.76,18,.49,3.47,flags)
  for(const s of [-1,1]){
    block(m,s*9.13,-1,-1.72,2.07,18.39,6.21,limestone)
    block(m,s*8.73,1.4,1.31,1.29,15.95,.6,light)
  }
  // Original relief study. Projecting planes shade the low entrance band.
  const old=m.material
  m.material=0
  for(let j=-6;j<=6;j++){
    const x=j*1.21,h=8.1+1.42*Math.cos(j*1.61)
    const a=h+3.74+1.08*Math.sin(j*1.23),d=1.39+.42*Math.sin(j*1.97)
    m.quad([x-.57,h,.58],[x+.33,h+.42,d],[x+.55,a-.72,d],[x-.57,a,.58],0xb7ac9b)
    m.quad([x+.33,h+.42,d],[x+.63,h-.12,.59],[x+.63,a-.69,.59],[x+.55,a-.72,d],0x807469)
    m.tri([x-.57,a,.58],[x+.55,a-.72,d],[x+.63,a-.69,.59],0xc8bcac)
  }
  m.material=old
  m.pop()
}

function marcusSquare(m:Mesh){
  // The main platform turns the corner into a raised promenade along Chopin.
  terrace(m,[[42,8.1],[89,10.2],[89,28],[60.4,45.7],[25.8,40.83],[26.5,18.55]],
    -1.2,1.64,paving,limestone)
  terrace(m,[[-9,20],[27,29.71],[25.8,40.83],[-10,32.33]],-.82,1.64,paving)
  for(let i=0;i<6;i++)edge(m,[30+8*i,19.4],[30+8*i,36.1],.071,1.64,1.663,course)
  for(let i=0;i<5;i++)edge(m,[42,12+i*5.7],[83,13.94+i*5.7],.065,1.64,1.668,course)
  for(let j=0;j<10;j++){
    block(m,89.3+j*.568,-1.25,20.05,.591,2.74-.15*j,15.17,flags)
  }
  for(const s of [-1,1]){
    block(m,92.2,-1.1,20.05+7.84*s,6.7,2.62,.57,limestone)
    block(m,92.2,1.48,20.05+7.84*s,6.79,.17,.68,flags)
  }
  block(m,97.15,-.8,20.05,5.35,.93,17.11,paving)
  // Beds below the plaza and the planted edge by the box office.
  const p:Point[]=[[42,-15],[79,-12.3],[87.6,-5.2],[89,10.2],[42,8.1]]
  terrace(m,p,-1,1.45,lawn,stone,true)
  edge(m,[42,8.1],[89,10.2],.49,1.42,2.18,limestone)
  edge(m,[89,-5],[89,10.2],.54,-.1,2.08,flags)
  edge(m,[45,-5],[81,-3.3],.81,1.45,2.69,stone)
  for(const [x,z,h,r] of [[46,-8.1,8,1.4],[50,-8.2,7.3,1.3],[61,-9,6.7,2.34],
    [67,-8.2,5.9,2.3],[75,-7,6.3,2.2],[51,3.4,5.8,2.32],[57,4,5.1,2],[78,4.9,5.74,2.52],
    [85,6,4.99,1.92]])tree(m,x,1.43,z,h,r)
  for(let i=0;i<3;i++)block(m,49+13*i,1.635,9.31+.59*i,5.29,.48,.64,light)
  terrace(m,[[28,40.91],[60.4,45.7],[78,35],[57.61,51.9],[25,47.4]],-.9,.91,lawn,stone,true)
  edge(m,[25,47.4],[57.61,51.9],.64,-.86,1.5,flags)
  for(const x of [31,39,46])tree(m,x,.9,41.71+x*.091,4.7+x*.023,1.72)
  edge(m,[-10,32.3],[25.8,40.83],.82,.01,2.23,limestone)
  terrace(m,[[-10,32.51],[25.8,41.09],[24.3,45.93],[-11,36.6]],-.85,.36,lawn,stone,true)
  edge(m,[-11,36.6],[24.3,45.93],.52,.03,.67,light)
  for(let i=0;i<3;i++)tree(m,-3.6+i*10,.36,36.21+i*2.57,4.2+i*.21,1.53)
  // A free composition of folded concrete on the plaza indicates the
  // relation between the 1971 outdoor work and the portal relief.
  m.push(71,1.64,27,-1.41)
  block(m,0,0,0,5.23,.29,3.89,flags)
  for(let i=0;i<4;i++){
    m.push(i*1.07-1.52,.22,i%2*.82,i*.74,0,i%2?-.13:.18)
    block(m,0,0,0,1.13,2.62+(3*i)%4,.61,i%2?cement:course)
    m.pop()
  }
  m.pop()
}

function serviceTerrace(m:Mesh){
  terrace(m,[[-26,-42],[2,-49],[18,-51],[30,-48],[42,-27],[42,-13],[-27,-13]],-1.7,2.17,course)
  for(let j=0;j<3;j++){
    edge(m,[-24,-42-j*2.8],[7,-48-j*2.8],.79,-.91,2.45+j*.71,light)
  }
  for(let j=0;j<4;j++)tree(m,-21+j*3.88,2.17,-39.1-j*.54,6.4+j*.37,1.13)
}

/** February 1986. Three auditoria behind a single second entrance. */
function crownWing(m:Mesh){
  const wing:Point[]=[[-63.9,9.6],[-50,-15],[-36.2,-11],[-25,-34],[-14,-31],[-8,-15],
    [-8,16.5],[-19.1,18.8],[-43,22],[-56.3,20.4],[-61,16.81]]
  terrace(m,wing,-1.64,13.9,course,limestone)
  const back:Point[]=[[-47,-8],[-34,-11.6],[-24,-29],[-8,-25],[-10,10],[-39,14]]
  terrace(m,back,13.7,19.56,flags,stone)
  m.push(-24,0,-7,.245)
  block(m,0,19.42,0,18.81,2.82,27.63,limestone)
  block(m,0,22.15,0,19.24,.42,28.3,light)
  block(m,.7,22.56,-5.6,12.43,.42,7.2,course)
  m.pop()

  // A lower rounded end around the auditorium and the Cerier planting.
  const returnWall:Point[]=[[-59,8],[-29,6],[-23,10],[-20,15],[-19.3,21.7],
    [-20.5,24.8],[-23,26.73],[-28,26.71],[-45.4,23.51],[-53.4,21.2],[-58,17]]
  terrace(m,returnWall,-1,13.32,flags,light)
  for(let j=0;j<6;j++){
    for(let k=3;k<returnWall.length-1;k++)joint(m,returnWall[k],returnWall[k+1],2.4+1.82*j)
  }
  m.push(-14.05,0,17.65,.22)
  block(m,0,2.04,.33,10.74,10.71,1.44,0x2e444a)
  for(let i=-3;i<=3;i++){
    const x=i*1.44
    for(let j=0;j<4;j++)panel(m,x,2.37+2.49*j,1.09,1.36,2.37,i%3===0?0x425d61:glass)
    block(m,x+.73,2.21,1.15,.087,10.34,.26,iron)
  }
  for(let j=1;j<4;j++)block(m,0,2.33+2.49*j,1.26,10.25,.14,.41,iron)
  block(m,0,12.55,.58,11.66,.97,2.32,limestone)
  // Broad shallow tiers flare towards Chopin. Leave narrow planted breaks.
  block(m,0,-.13,3.44,11.94,2.35,4.65,flags)
  for(let j=0;j<12;j++){
    const d=5.95+j*.85,w=12.42+j*1.19
    block(m,0,-.44,d,w,2.49-j*.165,.88,j%3===1?paving:flags)
    for(const s of [-1,1]){
      block(m,s*(w/2+.64),-.8,d,1.26,3.25-j*.165,.89,limestone)
    }
    if(j%3===2)tree(m,-w/2-.74,2.36-j*.165,d,2.84,.84)
  }
  block(m,0,-1,17.93,27,1.23,3.97,paving)
  // Long faces and shadows stand in for the outdoor work by this door.
  for(let s of [-1,1])m.box(s*.59+3,4.51,4.77,.51,4.75,1.43,cement,.93*s)
  m.pop()
  terrace(m,[[-56,21.19],[-26,26.63],[-24,34.64],[-58,26.68]],-.64,.96,lawn,stone,true)
  edge(m,[-58,26.68],[-24,34.64],.6,-.69,1.42,limestone)
  for(let j=0;j<3;j++)tree(m,-51+4.85*j,.93,25.1+1.17*j,4.3+j*.54,1.59)
  m.push(-31,0,29.7,-.28)
  block(m,0,.84,0,2.51,.53,2.32,limestone)
  block(m,0,1.35,0,.93,5.67,.82,light)
  block(m,0,7.02,0,.71,.73,.64,limestone)
  block(m,0,7.71,0,1.33,.28,.52,cement)
  m.pop()
}

export const theatre=masonry(m=>{
  serviceTerrace(m)
  sherover(m)
  marcusSquare(m)
  crownWing(m)
})
