import type { Point } from '../../types.ts'
import type { V3 } from '../../../mesh.ts'
import { c, column, doorway, flag, half, pave, roof, rosette, slab, stair, stone, type M } from './forms.ts'
import { axis, valley } from './valley.ts'

export const perimeter:Point[]=[valley(100,-312),[557,-352],[620,108],valley(100,171)]
export const overlook:Point=[452,-76]
export const summit:Point=[417,-111]

function ledge(m:M,a:Point,b:Point,seed:number) {
  const dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz)
  m.push(a[0],0,a[1],Math.atan2(-dz,dx))
  const n=Math.round(w/5.42),step=w/n
  stone(m,w/2,-9.81,.39,w+.13,19.72,2.67,c.rough)
  for(let i=0;i<n;i++){
    const h=1.01+.57*Math.cos(.42*i+seed)+.23*Math.sin(2.56*i)
    m.box((i+.5)*step,h/2-1.49,.31,step-.027,h+3,2.66,i%4?c.stone:c.sand)
    if((i+seed)%13<7)m.box((i+.5)*step,h+.087,.32,step-.054,.22,2.82,c.lime)
    // Interrupted courses of drafted blocks on the outside face.
    if(i%4!==0)m.box((i+.49)*step,-1.35,-1.013,.8*step,1.46,.31,c.stone)
  }
  m.pop()
}

function rubble(m:M,x:number,z:number,n:number,t:number) {
  m.push(x,0,z,t)
  for(let i=0;i<n;i++){
    const a=i*2.406,r=Math.sqrt(i)
    const u=Math.sin(a+.16),v=Math.cos(a-.08)
    const w=1.18+.56*Math.cos(6*i+2.6),h=.58+.22*u
    m.box(2.45*r*u,.26+.18*v,.99*r*v,w,h,1.21+v*.53,i%3?c.sand:c.rough,
      2*a,v*.33,u*.46)
  }
  m.pop()
}

/** Low traces of the lost architecture break the plane without restoring
 * the old portico, stepped courts or a perimeter of intact buildings. */
export function terrace(m:M) {
  m.push(-overlook[0],0,-overlook[1])
  for(let i=0;i<3;i++)ledge(m,perimeter[i],perimeter[i+1],i)
  ledge(m,perimeter[3],valley(100,7.63),3)
  ledge(m,valley(100,-7.63),perimeter[0],4)
  m.push(216,0,6,axis)
  stone(m,100.41,-5,0,2.19,9.83,15.6,c.stone)
  slab(m,110.2,0,22,15.13,.112,c.joint)
  pave(m,110.2,.134,0,21.95,15,12,8)
  for(const s of [-1,1]) {
    stone(m,105,.69,s*8,9.75,1.78,1.43,c.lime)
    m.box(104.97,1.65,8*s,9.92,.22,1.69,c.cream)
    stone(m,109.2,1.38,s*8,1.87,3.15,2.02,c.stone)
    m.box(109.2,3.08,s*8,2.21,.34,2.28,c.lime)
  }
  for(const [x,z,w,d,h] of [
    [140,112,51,1.23,.94],[167,105,1.67,14.46,1.27],[180,99,22.4,1.66,.85],
    [327,-121,1.57,58,.92],[320,-91,15,1.18,1.13],[315,-111,1.16,35,1.35],
    [159,-269,55,2.23,1.37],[186,-256,1.71,27,1.72],[128,-261,1.36,19,1.83],
    [163,-247,18,1.21,1.32],[151,-244,1.15,9.6,.67],[171,-237,4.51,1.08,.8],
    [219,-212,32.3,1.14,.73],[202,-205,1.81,12.33,.91],[271,98,58,1.39,.82]
  ])stone(m,x,h/2-.44,z,w,h+.88,d,c.stone)

  for(const [x,z,n,t] of [
    [152,-248,14,.5],[147,-164,17,.87],[318,-127,15,-.8],
    [151,109,19,.31],[237,141,18,-.4],[276,119,17,.5],[347,146,13,-1.31],
    [188,68,8,1.8],[213,-29,16,-.7],[284,-173,13,.86],[302,-239,13,.39],
    [214,-195,15,-.95],[146,-117,19,-1.31],[196,-89,11,.27],[133,28,14,.32],
    [184,24,16,.12],[344,-14,12,1.24],[198,-252,9,.37],[260,-135,11,.4]
  ])rubble(m,x,z,n,t)

  for(const [x,z,seed] of [[143,-204,4],[252,63,3],[185,123,6],[287,-27,12]]) {
    for(let j=0;j<7;j++)for(let i=0;i<17;i++) {
      if(Math.cos(i+j*seed)+.5*Math.sin(j*2+i*.7)<-.44)continue
      flag(m,x+2.17*i,.118,z+j*1.46,2.148,1.446,(i+j)%5?c.paving:c.sand)
    }
  }
  for(let j=0;j<21;j++) {
    const x=129+j*11.31
    if(j%5===1||j%7===3)continue
    stone(m,x,.17,153,2.03,.72,2.11,c.rough)
    if(j%3!==0)m.cylinder(x,.59,153,.78,.91,.48,10,c.stone)
    if(j%4===3)m.cylinder(x+1.38,.43,149,.66,.72,3.43,9,c.lime,.54,half)
  }
  m.pop().pop()
}

/** A *possible* Capitolium. Two columns stand in antis. Coin iconography
 * supplies the suggestion of a porch alone. No identifiable ruins specify
 * this footprint, roof or position. */
export function capitolium(m:M) {
  m.push(0,0,0,axis-half)
  const h=3.07
  slab(m,0,0,25.62,37.23,.46,c.rough)
  stone(m,0,1.7,0,24.51,2.65,36.6,c.stone)
  m.box(0,.81,0,24.97,.39,36.91,c.lime)
  m.box(0,2.82,0,25.09,.28,36.91,c.lime)
  m.box(0,2.999,0,25.48,.18,37.42,c.cream)
  pave(m,0,3.113,10,24.93,16.68,13,9)
  stair(m,0,.11,18.59,14.48,2.98,16,.43)
  for(const s of [-1,1]){
    stone(m,s*8.26,1.58,21.59,1.94,3.18,7.09)
    m.box(s*8.26,3.31,21.59,2.24,.31,7.38,c.cream)
    stone(m,s*8.26,3.94,24.18,2.09,1.04,2.1,c.rose)
    m.box(s*8.26,4.57,24.18,2.41,.28,2.37,c.white)
    column(m,s*3.93,h,15.36,10.48,.767,c.white,true)
    stone(m,s*9.56,h+5.23,10.28,1.31,10.46,11.87,c.lime)
    m.box(s*9.56,h+5.31,16.21,1.96,10.62,.94,c.cream)
    m.box(s*9.56,h+.64,16.21,2.17,1.28,1.12,c.stone)
    m.box(s*9.56,h+9.99,16.21,2.33,.97,1.36,c.white)
  }
  stone(m,0,h+5.27,-5.26,20.46,10.56,21.23,c.lime)
  doorway(m,0,h,5.39,5.51,8.38,c.green)
  for(const s of [-1,1]) {
    for(let i=0;i<4;i++)m.box(s*1.41,4.9+i*1.64,5.55,2.22,1.23,.09,c.bronze)
    for(let j=0;j<6;j++) {
      const z=-14.97+j*4.94
      m.box(s*10.24,8.19,z,.62,10.26,1.42,c.cream)
      m.box(s*10.24,3.71,z,.97,1.27,1.77,c.lime)
      m.box(s*10.24,12.89,z,.97,.98,1.94,c.white)
      if(j<5) {
        m.box(s*10.263,7.91,z+2.46,.18,7.89,3.06,c.rose)
        m.box(s*10.39,7.91,z+2.46,.14,7.46,2.69,c.plaster)
      }
    }
    for(let i=-2;i<=2;i++)m.box(i*3.14,13.53,s*11.67,.57,.24,9.63,c.wood)
  }
  m.box(0,13.87,.27,21.72,.69,33.47,c.lime)
  m.box(0,14.55,.27,21.68,.71,33.51,c.oxide)
  for(let j=-10;j<=10;j++)m.box(j,14.54,17.05,.18,.58,.17,c.gold)
  m.box(0,15.11,.27,22.39,.47,34.11,c.cream)
  roof(m,0,15.48,.27,23.14,34.69,4.33,c.tile,true)
  for(const x of [-11.22,0,11.22]) {
    const top=x?15.71:19.92
    m.box(x,top+.18,17.55,.63,.39,.69,c.lime)
    m.cylinder(x,top+.67,17.55,.18,.32,.63,9,c.bronze)
    m.sphere(x,top+1.07,17.55,.245,.245,.245,c.gold,7)
  }
  slab(m,0,34,29,17,.107,c.sand)
  pave(m,0,.129,34,28.91,16.94,17,11)
  rosette(m,0,.152,34,5.67,12)
  m.pop()
}
