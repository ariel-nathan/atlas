import type {MeshBuilder,V3} from '../../../mesh.ts'
import {ash,earth,flake,ground,heap,lime,rampart,rock,sequence,tone,tufts,wall} from './masonry.ts'

export function spring(m:MeshBuilder){
  // Outer width 17 m. The old enclosure still frames a narrow north–south void.
  rampart(m,-5.5,-8,-5.5,8,6,[3.23,4.12,3.76,3.48,2.15],.91,1.82)
  rampart(m,5.5,-8,5.5,8,6,[2.04,1.29,.65,1.59,2.64],.91,1.8)
  rampart(m,-2.5,-6.5,2.5,-6.5,3,[3.28,2.56,2.16],.88,1.58)
  rampart(m,-2.5,6.5,2.5,6.5,3,[1.79,1.12,1.65],.83,1.36)
  ground(m,0,0,5.07,10,.023,0x706653)
  // Rock lip over the water. Dark cavity, no projection of the tunnels above ground.
  m.box(-2.39,.96,-.55,.32,1.83,2.12,0x39372e)
  m.box(-2.06,1.86,-.55,1.03,.39,2.91,0x87735c)
  flake(m,-2.31,1.97,-.74,1.46,.84,2.51,rock,.11)
  for(const z of [-2.02,.94])flake(m,-1.96,0,z,1.36,2.18,1.53,rock,-.2)
  m.material=15
  m.box(-.54,.062,-.37,3.71,.032,6.05,0x47645d)
  m.box(.61,.062,3.14,.98,.032,1.02,0x47645d)
  m.material=14
  for(let j=0;j<7;j++)flake(m,1.48,-.03,-3.09+j*.87,.89,.43,.97,rock,j)
  heap(m,-.54,4.61,2.41,1.32,.54,12,56,.02,0x857255,rock)
  heap(m,6.46,-1.39,5.03,3.32,1.09,29,419,0,earth,rock)
  heap(m,8.48,4.57,3.72,4.94,1.35,26,79)
  heap(m,-4.76,7.73,4.46,3.81,1.37,26,82)
  for(let i=0;i<7;i++)
    flake(m,-8.66,-.14,-6.54+i*2.19,4.45,3.43+.84*Math.sin(i),3.76,rock,i*.6)
  tufts(m,1.78,.21,.79,4.61,13,34,.055)
  tufts(m,-.29,-4.08,3.17,.78,12,39,.029)
  tufts(m,9.15,-5.51,1.44,2.51,9,79)
}

export function dam(m:MeshBuilder){
  // Central 19 m section below a worn crown. Upright east face W001 and
  // upstream sloping W114. Most of the elevation is beneath the silt.
  m.push(0,0,0,-.19)
  m.box(.53,-2.91,0,8.27,10.72,19,0x947657)
  wall(m,4.5,-9.5,4.5,9.5,1,[2.27,2.73,2.81,2.36,2.65],rock,.51,1.31)
  for(let i=0;i<5;i++){
    const x=-4.35+.25*i
    wall(m,x,-9.5,x,9.5,1.33,[.51],i%2?0xb49673:lime,.54,1.24,.51*i)
  }
  const random=sequence(161)
  for(let i=0;i<7;i++){
    const x=-2.53+i
    wall(m,x,-9.5,x,9.5,1,[.24,.32+.16*random(),.21,.34],
      i%2?rock:0xa78c68,.53,1.12,2.33)
  }
  for(let i=0;i<37;i++)
    flake(m,random()*7.26-3.26,2.48,random()*18-9,.79,.23+random()*.24,.62,rock,i)
  // The line likely continued beyond the exposed section. Lower ends are
  // conjectural and disappear progressively beneath irregular earth banks.
  for(const sign of [-1,1]){
    rampart(m,.17,sign*9.5,.17,sign*18.07,9.54,[2.35,1.6,1.03,.47],.57,1.58)
    heap(m,.31,sign*16.65,6.4,5.23,1.59,57,83+sign)
    heap(m,5.44,sign*10.56,3.51,4.91,1.4,22,18+sign)
    tufts(m,6.24,sign*6.98,1.58,4.39,19,88+sign)
  }
  heap(m,-5.22,-6.64,2.34,5.62,.78,17,83,0,0x9b7e5a,rock)
  tufts(m,-5.77,4.55,.84,4.98,22,87)
  m.pop()
}

/** The roll and hollow cornice turn three corners. A fourth flat face
 * closes the hidden east edge. The lost cap has a conjectural pitch. */
function cornice(m:MeshBuilder){
  const rim=(y:number,f:number):V3[]=>[
    [-2.5-f,y,2.76+f],[2.5+f,y,2.76+f],[2.5+f,y,-3.04],[-2.5-f,y,-3.04]
  ]
  const sections=[[2.92,0],[2.953,.089],[2.993,.125],[3.048,.106],[3.07,.017],
    [3.18,.041],[3.27,.079],[3.36,.15],[3.46,.28],[3.72,.28]]
  let prior=rim(2.92,0)
  for(const [y,f] of sections.slice(1)){
    const next=rim(y,f)
    for(let j=0;j<4;j++){
      const k=(j+1)%4
      m.quad(prior[j],prior[k],next[k],next[j],y>3.46?0xe2c99c:lime)
    }
    prior=next
  }
  m.quad(prior[0],prior[1],prior[2],prior[3],0xd8bd8e)
  const apex:V3=[0,6.34,0]
  const corners:V3[]=[[-2.41,3.72,2.65],[2.41,3.72,2.65],[2.41,3.72,-2.65],[-2.41,3.72,-2.65]]
  for(let i=0;i<4;i++)m.tri(corners[i],corners[(i+1)%4],apex,0xd2b689)
}

export function silwan(m:MeshBuilder){
  m.push(0,0,0,-Math.PI/2)
  ground(m,0,.57,7.51,9.13,2.39,rock)
  ground(m,0,3.94,8.43,2.31,1.03,0xac8c66)
  ground(m,-1.08,5.42,8.52,1.01,.46,0xb69b77)
  m.push(0,2.39,0)
  // Front silhouette narrows to a ledge above the opening, slightly
  // south of centre. The lintel recess is blank.
  m.box(0,1.46,-.355,5,2.92,5.37,lime)
  m.box(-.932,1.46,2.545,3.136,2.92,.43,lime)
  m.box(1.908,1.46,2.545,1.184,2.92,.43,lime)
  m.box(.976,1.945,2.545,.68,1.95,.43,lime)
  m.box(.976,.11,2.545,.68,.22,.43,lime)
  m.box(.976,.595,2.338,.68,.75,.023,0x3a332b)
  m.box(.976,.181,2.926,1.22,.123,.41,rock)
  m.box(.976,1.52,2.767,1.38,.63,.024,0x987b58)
  m.box(.976,1.51,2.78,1.305,.55,.02,0xc6a579)
  cornice(m)
  m.pop()
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const x=s*(5.88+.38*Math.cos(i)),z=-3.95+i*2.34
      ground(m,x,z,2.82,2.43,4.39-.66*i,0xa78d69)
      flake(m,x,4.18-.66*i,z,3.11,1.48,2.94,rock,i)
    }
    heap(m,3.89*s,4.62,2.41,3.13,1.79,18,191+s)
    tufts(m,s*4.22,6.91,2.11,1.24,9,39+s)
  }
  ground(m,0,-5.71,9.03,1.75,5.1,rock)
  for(let i=0;i<6;i++)flake(m,-4.1+i*1.62,4.97,-5.68,2.62,1.48,2.91,rock,i)
  m.pop()
}

export function hinnom(m:MeshBuilder){
  // A cut court with a low opening. Only the entrance to the underground
  // chambers is visible. There is no modern cut across the roof.
  m.push(0,0,0,1.11)
  ground(m,.27,2.65,8.68,6.97,.135,0xb59972)
  ground(m,0,-4.22,13.58,6.73,3.91,rock)
  ground(m,-3.61,-.49,5.96,.87,3.36,lime)
  ground(m,3.62,-.49,6.02,.87,3.36,lime)
  m.box(0,2.485,-.495,1.29,1.75,.88,lime)
  m.box(0,.99,-.835,1.23,1.42,.052,0x423729)
  m.box(0,1.51,-.46,1.49,.15,1.07,0x967956)
  for(let k=0;k<3;k++)ground(m,0,.27+k*.41,1.94,.41,.61-k*.155,lime)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const x=s*(5.16+j*.34),z=.72+1.81*j
      ground(m,x,z,2.74,1.82,2.39-j*.56,tone(rock,j*4))
      flake(m,x,2.21-j*.56,z,3.27,1.17,1.91,rock,j)
    }
    heap(m,7.19*s,1.7,3.24,5.13,1.96,22,37+s)
    tufts(m,3.04*s,4.82,1.24,2.21,13,76+s)
  }
  heap(m,-1.43,-4.19,5.61,3.52,.91,24,841,3.91,earth,rock)
  tufts(m,4.83,-4.62,2.57,3.18,24,39,3.91)
  // A smaller neighbouring cutting, left sealed.
  ground(m,7.69,-3.72,2.21,6.16,2.61,rock)
  m.box(7.48,1.04,-.59,1.33,1.28,.17,ash)
  m.box(7.48,1.03,-.49,1.25,1.2,.14,lime)
  heap(m,7.67,.14,1.7,1.73,.85,14,519)
  m.pop()
}
