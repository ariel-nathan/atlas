import type {MeshBuilder as M,V3} from '../../../mesh.ts'
import type {Point} from '../../types.ts'
import {pick} from './survey.ts'
import {
  pi,chalk,almond,sand,amber,cream,lead,pewter,red,ink,glass,stone,striped,
  block,panel,course,rooms,medallion,arch,light,door,shade,grille,shaft,arcade,
  dome,crest,portal,minaret,gable
} from './stone.ts'

function basin(m:M) {
  m.cylinder(0,.12,0,8.03,8.04,.428,28,cream)
  m.cylinder(0,.49,0,4.65,4.56,.48,24,sand)
  m.cylinder(0,.792,0,4.83,4.83,.181,24,chalk)
  m.material=15
  m.cylinder(0,.892,0,4.51,4.51,.036,24,0x496c65)
  m.material=14
  m.cylinder(0,1.18,0,.361,.82,.63,10,chalk)
  m.cylinder(0,1.61,0,.974,.27,.31,12,cream)
  for(let i=0;i<24;i++){
    m.push(0,0,0,pi*i/12)
    block(m,0,.328,5.878,.64,.369,.43,almond)
    block(m,0,.685,5.878,.743,.14,.543,chalk)
    m.pop()
  }
}

export function qibli(m:M) {
  const spacing=6.58
  block(m,0,-1,3.51,51.14,13.17,73.1,cream)
  course(m,0,12,3.5,51.42,73.3,.46)
  // Seven roof lines. High timber gable, paired lean-tos, four vaulted aisles.
  block(m,0,12.42,0,11.69,6.29,79.42,almond)
  gable(m,0,18.65,0,12.79,3.36,79.882)
  for(const s of [-1,1]) {
    m.push(5.852*s,0,-5,s*pi/2)
    for(let i=-5;i<=5;i++)light(m,i*5.31,14.902,.058,1.611,2.527,ink)
    m.pop()
    m.box(s*9.04,13.37,-4.99,6.795,.255,56.1,lead,0,0,-s*.258)
    for(let i=0;i<2;i++){
      const x=s*(15.736+i*spacing)
      for(let j=-3;j<=3;j++)dome(m,x,12.42,-4.849+j*7.91,3.216,1.057,sand,10,3)
      block(m,x+s*3.05,12.439,-4.733,.224,.346,56.81,chalk)
    }
    m.push(25.604*s,0,2.383,s*pi/2)
    for(let i=-5;i<=5;i++){
      light(m,i*6.48,6.135,.037,1.58,3.399)
      block(m,i*6.48+2.734,-.35,.248,1.05,11.53,1.46,almond)
    }
    m.pop()
  }
  block(m,0,12.404,30.33,51.3,3.187,14.929,almond)
  gable(m,0,15.55,30.33,15.34,2.85,51.794,lead,pi/2)
  m.push(0,0,30.337)
  block(m,0,15.544,0,16.771,5.379,16.436,cream)
  m.cylinder(0,22.769,0,8.32,8.32,3.94,16,almond,pi/16)
  for(let i=0;i<16;i++){
    m.push(0,0,0,i*pi/8)
    light(m,0,21.432,8.206,1.44,2.556,glass)
    m.pop()
  }
  m.cylinder(0,24.761,0,8.543,8.541,.326,24,chalk)
  dome(m,0,24.897,0,8.219,8.37,lead,30,9,pewter)
  crest(m,0,33.238,0,1.074)
  m.pop()

  m.push(0,0,-33.077,pi)
  for(let j=-3;j<=3;j++){
    const x=j?Math.sign(j)*(9.063+(Math.abs(j)-1)*spacing):0
    const w=j?2.749:4.38
    shade(m,x,.02,.034,w,4.891,1.998,ink)
    door(m,x,.135,.059,w*.886,4.684)
    arch(m,x,4.911,.275,w,1.998,.301,.313,[chalk,sand])
    for(const s of [-1,1])shaft(m,x+s*(w/2+.18),0,.253,.188,4.911)
  }
  for(const s of [-1,1]){
    const x=s*15.742
    m.push(x,0,6)
    arcade(m,3,spacing,5.05,3.351,1.129,1.316,stone,9.51)
    m.pop()
    block(m,x,9.404,3.085,20.36,.795,6.743,almond)
    for(let i=0;i<4;i++)block(m,s*(5.77+i*spacing),5.063,2.792,.788,4.473,5.716,almond)
    for(let j=0;j<2;j++)light(m,s*(2.294+j*1.868),14.58,6.781,1.012,2.233,glass)
    block(m,s*5.622,7.615,2.589,1.639,6.26,7.899,cream)
  }
  m.push(0,0,6.03)
  arcade(m,1,11.47,6.939,5.48,1.847,1.426,[chalk,sand],13.788)
  m.pop()
  block(m,0,13.782,3.451,13.428,.456,7.28,chalk)
  medallion(m,0,16.345,6.78,1.389)
  m.pop()
  m.push(-2,0,-83.03)
  basin(m)
  m.pop()
  // Adjoining medieval halls to the west.
  rooms(m,-65.826,30.622,80.674,17.85,9.46,almond)
  for(let i=0;i<9;i++){
    const x=-30.68-i*8.733
    dome(m,x,9.482,30.62,4.07,1.51,sand,8,3)
    m.push(x,0,21.684,pi)
    light(m,0,4.66,.041,1.581,2.96,ink)
    if(i%3===1)door(m,0,0,.043,2.336,3.43)
    m.pop()
  }
  minaret(m,-99.662,23.71,23,3.68)
}

// West galleries look east, north galleries look south. A draught of the
// surviving street axes fixes the ends, while the rhythm of bays is inferred.
function strip(m:M,[x,z]:Point,a:Point,b:Point,bays:number,upper:boolean) {
  const w=Math.hypot(a[0]-b[0],a[1]-b[1])/bays
  m.push((a[0]+b[0])/2-x,0,(a[1]+b[1])/2-z,Math.atan2(a[1]-b[1],b[0]-a[0]))
  block(m,0,-1.55,-6.58,w*bays,9.35,2.63,sand)
  block(m,0,7.449,-3.617,w*bays,.566,8.319,cream)
  for(let j=0;j<=bays;j++){
    const u=(j-bays/2)*w
    block(m,u,-.481,0,1.133,4.764,1.282,almond)
    block(m,u,4.062,0,1.405,.228,1.576,chalk)
    if(!j)continue
    const x=u-w/2
    // Intrados, front spandrel and narrow stone rim, visible from the court.
    const p=(k:number,f:number):V3=>[x+(w-1.13)*.5*Math.sin(k*pi/6),4.235+2.968*Math.cos(k*pi/6),f]
    for(let k=-3;k<3;k++) {
      const a=p(k,.64),b=p(k+1,.64)
      m.quad(p(k,-.64),p(k+1,-.64),b,a,amber)
      m.quad(a,b,[b[0],7.476,.64],[a[0],7.476,.64],j%2?cream:almond)
      const rim=(v:V3):V3=>[v[0],v[1]+.257,.66]
      m.quad([a[0],a[1],.66],[b[0],b[1],.66],rim(b),rim(a),k%2===0?sand:chalk)
    }
    block(m,u,4.257,0,1.135,3.219,1.281,almond)
    if(j===1)block(m,u-w,4.257,0,1.135,3.219,1.281,almond)
    if(j%3===1)door(m,x,0,-5.228,1.425,2.859)
    else panel(m,x,1.59,-5.221,1.232,2.172,ink)
    if(upper) {
      const h=[6.119,6.119,7.04,5.33][Math.floor(j/3)%4]
      const face=j%4===2?-.801:.154
      block(m,x,7.967,face-6.2,w,h,12.4,j%2?almond:cream)
      block(m,x,7.96+h,face-6.151,w,.27,12.59,chalk)
      for(const s of [-1,1])light(m,x+s*w*.205,9.102,face+.035,1.228,2.218,ink)
      if(j%4===3)dome(m,x,8.157+h,-4.37,2.974,1.869,sand,10,3)
    }
  }
  m.pop()
}
export const northwest=pick(1749,1662), northeast=pick(2174,1619)
export const iron=pick(1798,1904), chain=pick(1831,2099)
export function ghawanima(m:M) {
  strip(m,northwest,pick(1749,1659),pick(1855,1646),10,true)
  strip(m,northwest,pick(1873,1644),pick(1993,1632),12,true)
  strip(m,northwest,pick(1766,1769),pick(1749,1661),10,true)
  minaret(m,0,0,38.5,5.139,true)
  // Small pavilion of Solomon between the north portico and the court.
  m.push(56.34,0,19.139,.12)
  m.cylinder(0,2.942,0,5.471,5.471,6.121,8,almond,pi/8)
  for(let i=0;i<8;i++){
    m.push(0,0,0,i*pi/4)
    light(m,0,i?1.81:.013,5.09,i?1.145:2.167,i?2.246:3.49)
    m.pop()
  }
  dome(m,0,5.99,0,4.913,4.116,lead,14)
  m.pop()
}
export function asbat(m:M) {
  strip(m,northeast,pick(2013,1629),pick(2190,1616),16,false)
  minaret(m,0,0,27.27,4.069)
}
export function hadid(m:M) {
  for(const [u,v,a,b,n] of [[1789,1899,1770,1793,11],[1801,1960,1793,1915,5],
                            [1814,2025,1808,1988,3]]){
    strip(m,iron,pick(u,v),pick(a,b),n,true)
  }
  m.push(-2.752,0,1.991,pi/2+.177)
  block(m,0,5.192,-2.791,11.477,7.064,8.29,almond)
  for(const s of [-1,1]){
    block(m,4.549*s,-1,-2.519,2.355,6.551,8.123,sand)
    for(let j=0;j<9;j++)block(m,3.634*s,j*.475,1.677,1.052,.48,.453,striped[j%4])
    grille(m,3.462*s,8.138,1.421,1.411,2.454)
  }
  arch(m,0,4.279,1.833,6.32,3.481,.562,.534,striped)
  medallion(m,0,9.938,1.43,.841)
  m.pop()
}

export function tankiz(m:M) {
  strip(m,chain,pick(1856,2228),pick(1829,2113),12,false)
  m.push(.183,0,0,.171)
  // Joined entrances of Silsila and Sakina flanked by a school and a minaret.
  m.push(2.417,0,0,pi/2)
  arcade(m,2,5.864,4.782,3.122,1.143,6.804,[almond,chalk],8.91)
  m.pop()
  minaret(m,-2.665,-8.752,30.43,4.246,true)
  rooms(m,-10.777,18.431,32.054,23.194,14.369,cream)
  rooms(m,-10.777,29.724,23.359,8.581,16.493,almond,9.61)
  m.push(-11.721,0,6.755,pi)
  portal(m,0,0,.051,6.321,9.032,3)
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const x=s*(5.593+4.141*i)
    grille(m,x,1.277,.089,1.992,2.392)
    light(m,x,7.113,.08,1.399,3.093,glass)
    panel(m,x,5.162,.032,3.921,.333,red)
  }
  m.pop()
  for(let j=0;j<5;j++) {
    m.push(5.288,0,9.478+4.168*j,pi/2)
    light(m,0,8.079,.04,1.691,3.24,glass)
    m.pop()
  }
  m.cylinder(-10.777,14.779,17.634,3.153,3.54,1.13,8,cream,pi/8)
  m.cylinder(-10.777,15.371,17.634,2.894,2.894,.074,8,glass,pi/8)
  // The small southern pavilion stands on a low raised terrace.
  block(m,17.849,-.473,19.107,14.901,.851,14.672,cream)
  rooms(m,17.849,19.107,7.915,7.919,6.096,almond)
  m.push(17.85,0,15.107,pi)
  door(m,0,.389,.082,1.633,2.978)
  m.pop()
  dome(m,17.849,6.12,19.107,3.787,3.393,lead)
  m.pop()
}

export function mercy(m:M) {
  rooms(m,0,0,21.466,16.77,10.236,almond,-5.24)
  for(const s of [-1,1]){
    const x=s*4.452
    shade(m,x,-1.455,8.414,7.275,5.794,3.657,amber,0)
    for(let i=0;i<8;i++)panel(m,x,-1.433+i*.698,8.464,7.1,.659,sand)
    arch(m,x,4.339,8.763,7.275,3.657,.722,.562,stone,0,14,0)
    arch(m,x,4.339,8.872,7.163,3.65,.164,.383,[chalk],0,14,0)
    for(const side of [-1,1])shaft(m,x+3.965*side,-1.91,8.715,.364,6.242)
    light(m,x,8.687,8.415,.637,1.17)
    dome(m,x,10.296,0,3.957,1.84,cream,10,3)
  }
}
