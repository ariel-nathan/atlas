import type {MeshBuilder as Mesh} from '../../../mesh.ts'
import {block,flags,honey,light,pi,round,stone} from './stonework.ts'
import {edge,terrace,tree} from './terraces.ts'

const paving=0xd1c4aa,lawn=0x8c9260,earth=0x9e9b68,gravel=0xd7cbb1

/** The east lawn, level walks and sheltered seats outside the Shrine.
 * Local origin at the centre of the ceramic lid. */
export function shrineGarden(m:Mesh){
  const stoneEdge=0xb69e7e
  // Narrow limestone walks, with a wider entry from the north-east.
  block(m,28.85,-1,-21.4,95.7,1.41,3.97,paving)
  block(m,28.85,-1,23.26,95.7,1.42,7.69,paving)
  block(m,32.62,-1,0,8.06,1.43,38.86,paving)
  block(m,-19.73,-.89,1.84,3.07,1.3,43.13,paving)
  block(m,81,-2.35,-7.01,8.61,2.78,71.82,paving)
  for(let j=0;j<13;j++){
    const x=j*7.16-12.2
    block(m,x,.41,-21.39,.043,.017,3.95,stoneEdge)
    block(m,x,.42,23.24,.043,.017,7.64,stoneEdge)
  }
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const x=i*11-11
      block(m,x,.405,s<0?-23.35:26.87,10.87,.44,.43,flags)
    }
  }
  // Grass falls towards the grove. The top and the uphill return carry
  // contrasting surfaces so the slope reads even in a vertical view.
  const finish=m.material
  m.material=0
  m.quad([36.65,.96,-19.43],[36.65,.47,19.43],[76.7,.47,19.43],[76.7,.96,-19.43],lawn)
  m.quad([36.65,.01,-19.43],[36.65,.96,-19.43],[76.7,.96,-19.43],[76.7,.01,-19.43],earth)
  m.material=finish
  edge(m,[36.48,-19.44],[36.48,19.43],.71,-1,1.43,stone)
  edge(m,[36.48,-19.44],[36.48,19.43],.79,1.42,1.56,light)
  edge(m,[76.56,-19.44],[76.56,19.43],.39,-1,1.03,stone)
  terrace(m,[[-38,-18],[-21,-21],[-21,21],[-40,25],[-43,6]],-1,.51,earth,stone,true)
  edge(m,[-21,-21],[-21,21],.66,-.65,.81,light)
  for(const [x,z,h,r] of [[-32,-11,5.3,2.9],[-29,-5,4.9,2.1],[-38,3,7.64,1.3],
    [-37,9,6.91,1.24],[-35,18,4.9,1.96],[45,15,5.41,2.91],[69,13,5.31,2.31]]){
    tree(m,x,.51,z,h,r)
  }

  // An open circular floor and exactly four long sitting stones.
  terrace(m,[[-21,27.1],[41,27.1],[59,48],[42,69],[2,74],[-24,56]],-1.33,.32,lawn,stone,true)
  edge(m,[5,27.06],[5,34.81],2.82,.28,.42,paving)
  edge(m,[5,34],[-1,44],2.81,.28,.42,paving)
  edge(m,[-1,44],[21,49],2.73,.28,.41,paving)
  edge(m,[20.1,49],[41,50],2.71,.28,.41,paving)
  edge(m,[40.1,50],[67,40.68],2.71,-.74,.41,paving)
  edge(m,[41,49.9],[67,60],2.51,-.72,.42,paving)
  round(m,-1,.29,44,6.95,.18,light,32)
  round(m,-1,.45,44,6.54,.05,paving,32)
  for(let i=0;i<4;i++){
    m.push(-1,0,44,.58+i*pi/2)
    block(m,0,.5,4.9,4.76,.49,.82,0xc0ad91)
    m.pop()
  }
  for(const [x,z,h,r] of [[-16,37,5.1,2.7],[-11,40,6.8,2.9],[-8,33,6.34,2.61],
    [-6,52,5.91,2.7],[1,55,6.36,3.11],[9,52,5.18,2.1],[9,39,5.91,2.11],
    [19,42,6.07,2.55],[24,40,5.7,2.24],[28,56,7.41,2.96],[32,53.98,7.11,1.35],
    [37,56,7.83,1.32],[24,60,5.41,2.91],[34,64,5.2,2.62],[14,66,6,2.48]]){
    tree(m,x,.32,z,h,r)
  }
}

function northStair(m:Mesh){
  // The long outdoor climb predates the glazed passage and flanking
  // colonnades. Landings between the individual flights remain open.
  const width=16.8,walk=77
  let z=40.5,y=.43
  block(m,walk,-.7,34.7,width,1.13,11.6,flags)
  for(let i=0;i<5;i++){
    const h=y+6*.16
    for(let k=0;k<6;k++)block(m,walk,-.71,z+(k+.5)*.56,width,.71+y+(k+1)*.16,.561,light)
    for(const side of [-1,1]){
      const x=walk+side*(width/2+.42)
      block(m,x,-1,z+10.61,.88,1.72+h,21.23,stone)
      block(m,x,h+.71,z+10.6,.97,.17,21.12,flags)
    }
    z+=3.36
    block(m,walk,-.83,z+8.92,width,h+.83,17.84,paving)
    for(let t=1;t<=5;t++)block(m,walk,h,z+2.94*t,width-.11,.02,.054,honey)
    z+=17.84
    y=h
  }
  block(m,walk,-.9,152.38,18.56,6.13,11.76,paving)
}

/** The northern portions of five bowed retaining walls, stepping down
 * to the west. The spacing and exact curvature are hypothetical. */
export function hillGarden(m:Mesh){
  const rim=(row:number,z:number)=>-35+17.4*row+.0047*(z-129)**2
  const top=(row:number)=>.68+row*.922
  for(let i=0;i<5;i++){
    const y=top(i)
    for(let j=0;j<14;j++){
      const z=79+j*7,u=z+7,x=rim(i,z),v=rim(i,u)
      terrace(m,[[x,z],[x+17.39,z],[v+17.39,u],[v,u]],-2.24,y,
        i%2===0?gravel:0xcfc1a6,0xb3926f,true)
      edge(m,[x,z],[v,u],.46,y-.04,y+.148,stone)
    }
  }
  // Pale gravel gives way to a group of rectilinear screens on the
  // higher platform. Bare bases indicate scale without copying works.
  for(const [row,z,w,d] of [[0,138,4,4],[1,105,5,3.6],[2,147,4,4],[3,96,4.2,3.2],[4,117,5,4]]){
    block(m,rim(row,z)+8.64,top(row),z,w,.31,d,light)
  }
  for(const [i,z] of [[0,114],[1,161],[2,96],[3,133]]){
    tree(m,rim(i,z)+8.46,top(i),z,4.1+i*.16,2.07)
  }
  terrace(m,[[50,74],[66.8,74],[66.8,177],[51.9,177]],-.85,4.49,paving)
  edge(m,[52,108],[62,108],.73,4.49,7.21,stone)
  edge(m,[52,108],[52,122],.63,4.49,7.21,stone)
  edge(m,[51.94,151],[58.5,151],.61,4.49,6.41,0x625950)
  for(let j=0;j<5;j++){
    block(m,55+j*2.48,4.49,131,.93,1.96,.86,light)
  }
  northStair(m)
}
