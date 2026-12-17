import type {MeshBuilder} from '../../../mesh.ts'
import {ash,brick,coal,earth,flake,ground,heap,jar,lime,plaster,rampart,rock,timber,tufts,wall} from './masonry.ts'

function fallenFloor(m:MeshBuilder,x:number,y:number,z:number,w:number,d:number,
  yaw:number,tilt:number,roll:number){
  m.push(x,y,z,yaw,tilt,roll)
  m.box(0,-.064,0,w,.128,d,0xb49469)
  m.box(0,.011,0,w+.008,.022,d+.008,0xede0bf)
  m.pop()
}

/** Giv‘ati, Building 100, read from west (A) to east (C). */
export function givati(m:MeshBuilder){
  ground(m,0,0,17,10,.073,0x8c6b4c)
  wall(m,-7.85,-5,-7.85,5,1.3,[1.04,2.47,2.62,1.97,2.33],lime,.5,1.28)
  wall(m,7.85,-5,7.85,5,1.3,[1.2,1.87,2.68,1.65,1.53],lime,.5,1.34)
  wall(m,-7.2,-1.45,7.2,-1.45,1,[2.21,1.72,2.63,2.5,1.83,2.38],lime,.5,1.16)
  wall(m,-7.2,4.52,7.2,4.52,.96,[2.2,1.23,.6,1.22,1.79,.77,1.12],lime,.5,1.34)
  wall(m,-.55,-.95,-.55,4.04,1.3,[2.62,1.98,1.55],lime,.5,1.28)
  wall(m,3.6,-.95,3.6,4.04,1,[2.38,1.58,1.72],lime,.5,1.1)
  wall(m,-.55,-4.93,-.55,-1.95,1.3,[.43,1.26,1.88],rock,.43,1.13)
  wall(m,3.6,-4.16,3.6,-1.95,1,[.32,1.42],rock)
  heap(m,-3.8,-3,3.2,2.37,1.37,22,11,.08,earth,rock)
  heap(m,4.7,-3.43,2.9,2.46,1.2,25,34,.08)
  // Paving beneath tilted upper-floor pieces. The largest leans at 47°.
  for(let i=0;i<5;i++)for(let j=0;j<2;j++)
    m.box(-6.6+i*1.2,.133,2.61+j*.95,1.175,.12,.93,i%3?rock:lime)
  heap(m,-4.3,1.06,3.2,2.77,2.1,42,77,.14,ash,0xb59271)
  m.beam([-6.5,.16,3.57],[-3.76,2.18,.74],.2,coal,.24)
  m.beam([-6.82,.52,.09],[-4.35,2.07,1.7],.175,coal)
  fallenFloor(m,-4.33,1.7,2.04,1.74,1.55,.02,47*Math.PI/180,.027)
  fallenFloor(m,-5.73,1.37,1.16,.8,1.46,.49,-.11,.53)
  fallenFloor(m,-3.07,1.47,.18,1.12,.96,-.4,-.41,-.49)
  fallenFloor(m,-2.64,.88,1.65,.72,1.23,.34,.14,-.49)
  fallenFloor(m,-3.22,.38,3.25,1.14,.69,-.27,.27,-.13)
  fallenFloor(m,-5.26,.44,3.34,.74,.67,.44,.31,.19)
  // Room B, a bed of red fill below a slide of ashlars.
  ground(m,1.6,1.55,3.03,5,.245,0x9c5537)
  heap(m,1.57,.63,1.88,2.41,1.18,19,143,.25,0x8f6447,rock)
  for(let j=0;j<4;j++){
    m.box(.74+j*.49,.61+.27*j,.49+j*.43,1.46,.6,.72,lime,-.76+j*.17,.32,.16*j)
  }
  for(let j=0;j<3;j++)
    m.cylinder(1+j*.53,.305,3.11+.32*Math.sin(j*3.6),.193,.11,.14,10,brick)
  // Exposed rock rises to C. A short bin stands against its west wall.
  ground(m,5.65,1.56,3.1,5,.52,0x705141)
  m.box(5.82,.545,1.27,2.35,.064,4.04,coal)
  wall(m,5.04,-.8,5.04,1.81,.27,[.48,.59,.32],rock,.26,.6,.52)
  wall(m,4.1,1.69,4.92,1.69,.26,[.29,.44],rock,.27,.61,.52)
  for(let i=0;i<3;i++)jar(m,4.52,.52,-.48+i*.73,.94,.72*i)
  heap(m,6.52,.72,1.43,1.78,.84,19,5,.58,ash,earth)
  m.beam([4.63,.59,3.83],[6.96,1.23,.43],.29,coal,.2)
  m.beam([5.49,.59,3.81],[6.52,.83,1.9],.21,coal)
  heap(m,-1.46,5.71,3.89,1.94,.87,27,55)
  heap(m,8.15,4.9,2.3,2.34,.93,19,522)
  tufts(m,1.83,-5.7,11.3,1.65,15,331)
  tufts(m,-5.76,6.41,4.6,1,11,91)
}

/** A section through the stepped backing, the house and its lower shelf. */
export function terraces(m:MeshBuilder){
  m.push(0,0,0,.055)
  ground(m,-.1,.3,13.34,28,1.06,earth)
  for(let i=0;i<7;i++){
    const x=-5.53-i*.97,low=1.06+i*.84
    const a=-14.17+i*.18,b=13.27-i*.41
    ground(m,x,(a+b)/2,.99,b-a,low-.032,rock)
    wall(m,x,a,x,b,.98,[.43,.86,.8,.92,.76,.82,.66],i%2?rock:0xbda47e,.46,1.23,low)
  }
  ground(m,-12.48,-1.25,1.3,21.47,6.23,earth)
  heap(m,-12.03,-2.64,1.41,5.7,.79,14,52,6.22,earth,rock)
  for(let j=0;j<6;j++)flake(m,-12.83,6.2,2.31+j*.41,.27,.21,.39,brick,j)
  // Ahiel. West pair of monoliths, eastern pair of built piers.
  const y=1.06
  ground(m,1,5,12,18,y+.08,0xbc976d)
  wall(m,-4.6,-4,-4.6,14,.8,[2.61,2.29,1.87,2.4,1.72],rock,.44,1,y)
  wall(m,6.6,-4,6.6,14,.8,[2.16,1.24,.49,1.72,1.05],rock,.46,.95,y)
  wall(m,-4.2,-3.6,6.2,-3.6,.8,[2.22,2.1,1.76,2.45],rock,.43,.9,y)
  wall(m,-4.2,13.6,-.22,13.6,.8,[1.67,1.32],rock,.43,1,y)
  wall(m,1.5,13.6,6.2,13.6,.8,[.92,.6,1.07],rock,.43,1,y)
  wall(m,-4.2,.85,.26,.85,.66,[1.99,2.15,1.57],rock,.41,.9,y)
  wall(m,1.77,.85,6.2,.85,.66,[1.74,1.33,.71],rock,.41,.9,y)
  for(const z of [3.72,8.22]){
    m.box(-.88,2.46,z,.62,2.72,.68,lime,-.04)
    m.box(-.88,3.86,z,.73,.18,.81,rock,-.04)
    wall(m,2.42,z,3.32,z,.78,[z<5?2.42:1.9],lime,.42,.93,y)
  }
  for(let i=0;i<8;i++)ground(m,-3.45,10.62-.38*i,1.41,.378,y+.22+i*.243,lime)
  m.beam([-1.05,3.78,3.65],[1.59,1.28,7.73],.28,ash,.22)
  heap(m,3.72,5.74,2.83,2.85,1.1,21,443,y+.09)
  heap(m,-1.19,10.38,2.65,2.92,.69,19,440,y+.09,earth,rock)
  for(let i=0;i<9;i++)jar(m,-3.36+(i%5)*.97,y+.08,-2.55+Math.floor(i/5)*1.18,1.03,i)
  heap(m,3.48,-1.47,2.49,1.91,1.36,21,442,y+.09,ash,rock)
  // The distinct higher Burnt Room is north of the house.
  ground(m,-.84,-9.04,8.42,8.51,2.37,rock)
  ground(m,-.97,-8.98,7.23,7.26,2.46,plaster)
  wall(m,-4.77,-13,-4.77,-5,.64,[3.13,2.47,2.65],lime,.45,1,2.37)
  wall(m,-4.45,-12.71,3.26,-12.71,.71,[3.1,2.78,1.72],lime,.47,1,2.37)
  wall(m,2.94,-12.35,2.94,-5,.64,[1.34,.48,1.17],lime,.4,.92,2.37)
  m.box(-1.79,3.99,-12.12,.68,3.12,.54,plaster)
  heap(m,-1.59,-9.05,3.97,3.31,.84,32,171,2.46,coal,ash)
  m.beam([-4.4,4.68,-10.87],[2.33,2.57,-8.78],.28,coal,.34)
  m.beam([-4.49,4.47,-9.11],[.16,2.63,-5.87],.22,ash,.3)
  wall(m,6.32,-13.61,6.32,-4,.66,[1.96,1.57,1.16],rock)
  heap(m,4.76,-9.41,2.68,4.38,1.29,18,222,1.06)
  heap(m,-4.54,14.1,3.6,2.58,1.14,23,865)
  heap(m,4.32,13.42,3.15,2.19,1.21,17,73)
  wall(m,8.04,-4,8.04,4,.71,[1.26,1.62,1.04],rock)
  heap(m,8.68,-1.63,1.22,3.29,.63,15,99)
  heap(m,7.32,9.78,2.27,4.29,1.42,20,282)
  heap(m,-8.24,13.17,4.55,2.88,2.43,26,491)
  tufts(m,8.97,5.73,2,14,19,78)
  m.pop()
}

export function upper(m:MeshBuilder){
  // The exposure follows the slope. Three longitudinal divisions at
  // the south end include the small, deceptively clean space 17063.
  m.push(0,0,0,-.115)
  ground(m,0,0,5.13,35,.11,earth)
  wall(m,-2.32,-17.5,-2.32,-6.42,.62,[1.34,2.3,2.45,1.78],rock,.38,.8)
  wall(m,2.21,-17.5,2.21,-6.42,.61,[1.89,1.49,.67,1.12],rock,.4,.81)
  for(const z of [-17.18,-13.82,-10.09,-6.72])
    wall(m,-2.02,z,1.9,z,.6,[1.77,1.98,1.05],rock,.38,.77)
  // Only the middle room of this building had a visible layer of
  // burnt timber and crushed jars. The outer rooms remain subdued.
  heap(m,-.09,-15.64,2.18,1.44,.77,14,67,.12,earth,rock)
  ground(m,0,-11.95,3.84,3.1,.18,plaster)
  heap(m,-.42,-12.14,2.01,1.45,.79,22,17,.18,ash,0xb4855e)
  m.beam([-2.05,1.49,-11.52],[1.9,.29,-12.32],.16,coal)
  m.beam([-2.08,1.15,-12.5],[1.19,.25,-10.75],.18,coal)
  m.box(.19,.88,-11.7,.73,.14,.83,plaster,.31,.43,.23)
  for(let i=0;i<4;i++)jar(m,1.44,.18,-12.93+i*.62,.86,i+.61)
  heap(m,.11,-8.4,1.81,1.42,.47,12,65,.12,earth,rock)
  m.push(0,.45,0)
  ground(m,.02,.3,4.62,12.6,.11,earth)
  wall(m,-1.91,-5.6,-1.91,6.39,.62,[1.14,1.93,1.56,1.27],rock,.38,.77)
  wall(m,2.11,-5.6,2.11,6.39,.57,[1.13,.64,1.24],rock,.38,.74)
  for(const z of [-4.13,.76,5.47])wall(m,-1.6,z,1.83,z,.63,[1.38,.63],rock,.38,.74)
  heap(m,.16,3.27,2.01,2.63,1.44,32,270,.12,earth,rock)
  heap(m,-.13,-1.96,1.7,2.23,.43,13,197,.12)
  m.pop()
  // The floor of 17063 was roughly a metre above that of 17049.
  ground(m,-.51,11.76,4.97,11.45,1.11,rock)
  m.push(0,1.01,0)
  wall(m,-2.49,6.33,-2.49,17.5,1,[1.25,2.03,1.67],rock,.39,.74)
  wall(m,-.97,7.16,-.97,14.02,.57,[1.44,1.65,1.11],rock,.37,.76)
  wall(m,1.6,7.16,1.6,14.02,.57,[.92,.74,.51],rock,.37,.76)
  for(const z of [7.45,9.65,11.45,13.42])
    wall(m,-.7,z,1.3,z,.6,[1.83,1.34,.91],rock,.36,.67)
  ground(m,.3,10.55,2,1.2,.168,plaster)
  heap(m,.34,8.52,1.19,.94,1.02,16,312,.12)
  heap(m,-1.55,11.48,.49,4.57,1.04,10,319,.12)
  heap(m,.23,14.6,1.32,1.58,.45,9,312,.12)
  m.pop()
  rampart(m,7.28,-12.37,7.28,4.73,4,[3.45,4.28,3.16,2.97,2.64,1.47],.61,1.56)
  wall(m,9.27,-10.93,10.85,-10.93,1.97,[3.69,2.81],lime,.54,1.08)
  m.box(9.305,1.42,-5.95,.087,1.89,5.41,plaster)
  m.box(9.305,1.07,-2.21,.089,1.23,2.06,0xd9c194)
  heap(m,9.51,-1.77,3.65,5.31,1.55,33,766,0,earth,rock)
  heap(m,7.35,4.91,3.25,3.11,1.23,25,455)
  heap(m,8.01,-9.79,2.86,2.81,.92,16,253)
  heap(m,-2.99,2.1,2.91,4.83,.84,24,583)
  heap(m,-3.79,-10.84,2.42,5.62,1.59,23,59)
  heap(m,-4.01,11.8,2.32,4.21,1.13,16,191)
  tufts(m,3.81,2.8,1.59,24,22,34)
  tufts(m,-3.7,-.3,1.14,23.2,19,72)
  m.pop()
}

export function ophel(m:MeshBuilder){
  m.push(0,0,0,.192)
  ground(m,0,1,28,14,.64,earth)
  wall(m,-13.36,-6,-13.36,8,1.26,[1.72,3.42,3.17,1.95],rock,.62,1.26)
  wall(m,-12.73,-5.33,12.73,-5.33,1.34,[2.12,2.85,3.43,3.08,1.49,2.11],lime,.58,1.36)
  wall(m,13.36,-6,13.36,8,1.26,[1.91,2.29,1.36,.83],rock,.58,1.38)
  for(const x of [-9,-4,1,6]){
    ground(m,x,-1.79,4.16,5.58,.72,0x71513b)
    wall(m,x+2.5,-4.68,x+2.5,1.52,.84,[2.76,2.46,1.14],rock,.47,1)
    wall(m,x-2.1,1.34,x+.64,1.34,.77,[1.94,1.33],lime,.43,1)
  }
  for(let j=0;j<7;j++)jar(m,-10.21+1.2*(j%3),.72,-3.75+1.59*Math.floor(j/3),1.64,j*.52)
  heap(m,-3.9,-1.87,2.16,3.1,1.4,18,33,.75,ash,brick)
  m.beam([-6.44,2.12,-3.74],[-1.68,.79,1.18],.38,coal)
  heap(m,3.11,-1.54,2.63,3.33,1.99,28,73,.73,ash,rock)
  heap(m,9.96,2.88,3.35,4.33,1.34,17,23,.65)
  heap(m,-7.71,5.04,4.17,2.96,.63,19,8,.66)
  for(let i=0;i<3;i++)ground(m,.54,8.32+i*.58,5.21,.57,.61-.23*i,lime)
  wall(m,-12.73,7.53,-2.07,7.53,.88,[1.74,1.2,.87],rock)
  wall(m,3.17,7.53,12.71,7.53,.88,[1.07,1.44,1.03],rock)
  tufts(m,3.48,4.48,4.7,3.19,11,56,.64)
  m.pop()
}

/** The texts support destruction high on the ridge. Even this broken
 * foundation is conjectural. No gate, temple furniture or monumental deck. */
export function summit(m:MeshBuilder){
  ground(m,0,0,29.89,9.96,.127,0x6f5241)
  wall(m,-15,-5,9.72,-5,1.82,[1.38,1.64,.68,.24,1.11,1.68,.74],rock,.57,1.67)
  wall(m,-15,5,-5.61,5,1.82,[.92,1.73,.61],rock,.55,1.68)
  wall(m,2.81,5,14.9,5,1.82,[.22,1.21,.47],rock,.57,1.59)
  wall(m,-14.09,-4.08,-14.09,4.08,1.82,[1.6,1.25,1.33],lime,.56,1.5)
  heap(m,-6.82,.71,7.36,5.74,1.84,66,13,.14,ash,rock)
  heap(m,4.7,-1.24,6.97,4.92,1.25,42,713,.14,coal,0x926f52)
  heap(m,12.48,-3.44,5.01,4.97,1.07,36,9)
  heap(m,-13.61,5.47,5.45,4.44,1.25,36,52)
  m.beam([-12.98,.46,2.52],[-3.94,1.42,-.74],.46,coal)
  m.beam([-2.03,.26,-3.17],[9.42,.56,2.01],.38,coal,.51)
  for(let i=0;i<6;i++)m.box(14.38+i*.54,.43,5.97-1.58*i,1.91,.88,1.47,lime,i*.35,.09,.14)
  wall(m,19.64,-13.2,19.64,-6.34,1.38,[.36,.98,.69],rock,.51,1.39)
  wall(m,-19.39,-13.2,-5.74,-13.2,1.38,[.43,.76,.22],rock,.47,1.39)
  tufts(m,-1.77,9.04,29.1,3.3,32,80)
  tufts(m,3.55,-9.64,17.32,3.94,17,50)
  m.material=0
  m.box(-.34,.154,3.1,2.05,.09,1.17,timber,.41)
}

/** A deliberately hypothetical shelter on the crest. Evidence comes
 * from transitional refuse downslope, not a house with a known plan. */
export function crest(m:MeshBuilder){
  m.push(0,0,0,.061)
  ground(m,-.76,-.51,11.32,11.28,.27,earth)
  // Older yard and side rooms. Most walls finish below the lintel.
  wall(m,-6.13,-1.48,-6.13,5.22,.63,[1.64,1.13,.55],rock,.4,.87)
  wall(m,-5.8,4.91,-1.59,4.91,.62,[.63,.89,.67],rock,.39,.86)
  wall(m,.24,4.91,4.61,4.91,.62,[.46,1.29,.72],rock,.41,.81)
  wall(m,4.61,-6.13,4.61,4.61,.62,[1.42,.67,1.28,.46,1.16],rock,.41,.81)
  wall(m,1.22,-5.86,4.3,-5.86,.58,[1.64,1.08],rock,.4,.88)
  wall(m,1.22,-1.73,4.3,-1.73,.58,[1.1,.79],rock,.4,.87)
  wall(m,-5.81,1.32,-2.29,1.32,.62,[1.43,.73],rock,.42,.83)
  heap(m,-4.39,3.09,1.86,1.68,.72,17,67,.27)
  heap(m,2.96,-3.62,1.44,2.13,.78,16,257,.27,earth,rock)
  // Reused footings, patched upper wall, an open doorway and rough
  // plaster over the joint. The beams span just one small chamber.
  for(const [a,b,c,d] of [[-6.13,-6.13,-6.13,-1.48],[.93,-6.13,.93,-1.48],
    [-5.82,-5.82,.62,-5.82],[-5.82,-1.79,-2.94,-1.79],[-1.61,-1.79,.62,-1.79]]){
    wall(m,a,b,c,d,.62,[1.31],rock,.44,.91)
    wall(m,a,b,c,d,.56,[1.53],0xc6a275,.383,.79,1.31)
  }
  m.box(-2.27,2.54,-1.79,1.96,.24,.72,timber)
  m.box(-2.27,2.79,-1.79,1.47,.27,.56,earth)
  m.box(-2.27,.35,-1.74,1.39,.16,.7,lime)
  m.box(-4.44,2.07,-1.492,2.77,1.42,.063,0xc7ad83)
  m.box(-.49,2.07,-1.492,2.19,1.42,.063,0xcbb18a)
  m.box(-2.27,.303,-3.86,6.49,.076,3.44,0xb18e61)
  for(let j=0;j<9;j++)m.box(-6.11+j*.89,2.91,-3.76,.19,.2,5.21,timber)
  for(let j=0;j<20;j++)m.box(-2.57,3.05,-6.12+j*.245,7.65,.1,.206,0x987146)
  m.box(-2.57,3.19,-3.8,7.74,.21,4.99,0xba9567)
  for(const s of [-1,1])m.box(-2.57+s*3.62,3.39,-3.8,.29,.24,4.73,lime)
  m.box(-2.57,3.38,-6.04,7.22,.23,.27,rock)
  m.box(-2.57,3.317,-3.14,2.77,.057,1.34,earth,.04)
  ground(m,-.7,5.48,1.99,.54,.18,lime)
  // The jars and bowl edges show scale. No specific excavated object
  // has been reconstructed at this spot.
  const colors=[0x9a5f40,0xb67549,0xc2926a]
  for(let j=0;j<4;j++){
    const x=-.72+j*.68
    m.cylinder(x,.41,-.53,.25,.13,.23,10,colors[j%3])
    m.cylinder(x,.528,-.53,.22,.23,.02,10,ash)
  }
  jar(m,3.62,.27,.04,1.08,1.3)
  jar(m,3.44,.27,.97,.94,.77)
  heap(m,5.21,.67,2.46,4.92,.67,38,930,0,0x93704f,brick)
  for(let j=0;j<9;j++)flake(m,6.93+.35*Math.sin(j),-.03,-2.13+.65*j,.34,.17,.23,colors[j%3],j)
  tufts(m,4.82,5.98,3.74,1.96,13,70)
  tufts(m,-5.71,6.01,3.29,1.42,8,74)
  m.pop()
}
