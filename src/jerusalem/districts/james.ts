import type { MeshBuilder, V3 } from '../../mesh.ts'
import type { District } from '../types.ts'

type Point = [x: number, y: number]
const pi = Math.PI
const lime = 0xcfbb9b, ash = 0xbda98e, chalk = 0xe1d0b1, honey = 0xc7ae8c
const shade = 0x8e7966, recess = 0x594b42, glass = 0x3e5055, iron = 0x343333
const brass = 0xc3924c, gold = 0xe5bc71, ivory = 0xf1e3c7, cobalt = 0x244d84
const teal = 0x338d93, ink = 0x203c64, madder = 0x9a4731, cedar = 0x754a34
const blocks = [lime, 0xdac4a1, 0xd2bea4, 0xc8b093, chalk, 0xd4bb98]

// Architectural drawings here face the viewer, with +z projecting from the wall.
function panel(m: MeshBuilder, x: number, y: number, z: number, w: number, h: number, color: number) {
  const a = w / 2, b = h / 2
  m.quad([x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z],color)
}

function stroke(m: MeshBuilder, [x,y]: Point, [u,v]: Point, z: number, w: number, color: number) {
  const k = w / (2 * Math.hypot(u-x,v-y)), a = (y-v)*k, b = (u-x)*k
  m.quad([x-a,y-b,z],[u-a,v-b,z],[u+a,v+b,z],[x+a,y+b,z],color)
}

// Spring line to crown. A raised key and tapered blocks catch the afternoon light.
function archivolt(m: MeshBuilder, x: number, y: number, z: number, r: number,
  rise: number, band: number, colors: number[], steps = 12, key = 0) {
  function point(i: number, d: number): V3 {
    const a = pi * (i / steps - .5)
    return [x + (r+d)*Math.sin(a), y + (rise+d)*Math.cos(a), z]
  }
  for (let i = 0; i < steps; i++) {
    const d = band + (Math.abs(i+.5-steps/2) < .6 ? key : 0)
    m.quad(point(i,0),point(i+1,0),point(i+1,d),point(i,d),colors[i % colors.length])
  }
}

// The soffit, both spandrels and the moulding surround a real opening.
function vault(m: MeshBuilder, x: number, spring: number, z: number, r: number,
  rise: number, depth: number, top: number, band: number, wall = lime, steps = 15) {
  const back = z-depth
  function point(i: number, plane: number): V3 {
    const a = pi * (i/steps - .5)
    return [x+r*Math.sin(a), spring+rise*Math.cos(a), plane]
  }
  for (let i = 0; i < steps; i++) {
    const a = point(i,z), b = point(i+1,z), c = point(i+1,back), d = point(i,back)
    m.quad(a,b,[b[0],top,z],[a[0],top,z],wall)
    m.quad(c,d,[d[0],top,back],[c[0],top,back],ash)
    m.quad(a,d,c,b,i%3 ? ash : honey)
  }
  archivolt(m,x,spring,z+.012,r,rise,band,blocks,steps,.07)
  archivolt(m,x,spring,z+.019,r+band,rise+band,.045,[shade],steps)
}

function lunette(m: MeshBuilder, x: number, y: number, z: number, r: number, h: number, color: number) {
  for (let i = 0; i < 12; i++) {
    const a = i*pi/12, b = (i+1)*pi/12
    m.tri([x,y,z],[x+r*Math.cos(a),y+h*Math.sin(a),z],[x+r*Math.cos(b),y+h*Math.sin(b),z],color)
  }
}

// Two curves meeting at a slight point, visible on the south chapel wall
// and in the smaller latticework set into the tiled panels by the door.
function pointed(m: MeshBuilder, x: number, y: number, z: number, r: number,
  h: number, band: number, color: number, stones: number[]) {
  function p(i: number, d: number): V3 {
    const t = i/8-1
    return [x+(r+d)*Math.sin(t*pi/2),y+(h+d)*Math.cos(t*pi/2)*(1-.42*Math.abs(t)),z]
  }
  for (let i = 0; i < 16; i++) {
    m.tri([x,y,z],p(i+1,0),p(i,0),color)
    m.quad(p(i,0),p(i+1,0),p(i+1,band),p(i,band),stones[i%stones.length])
  }
}

function light(m: MeshBuilder, x: number, y: number, z: number, w: number, h: number) {
  const r = w/2, spring = y+h-r
  panel(m,x,(spring+y)/2,z+.012,w,h-r,recess)
  lunette(m,x,spring,z+.012,r,r,recess)
  panel(m,x,(spring+y)/2,z+.022,w-.15,h-r-.1,glass)
  lunette(m,x,spring-.055,z+.022,r-.075,r-.075,glass)
  archivolt(m,x,spring,z+.042,r,r,.15,blocks,9,.06)
  panel(m,x,y+h*.46,z+.045,.055,h*.89,iron)
  panel(m,x,spring-.28,z+.049,w,.055,iron)
  m.box(x,y-.035,z+.04,w+.35,.13,.24,chalk)
}

// Low parapets, discoloured slabs and a pale drip edge break up the flat roofs.
function terrace(m: MeshBuilder, x: number, y: number, z: number, w: number, d: number) {
  const columns = Math.ceil(w/1.95), rows = Math.ceil(d/2.16)
  const tones = [0xc7baa3,0xc3b69f,0xc8bea8,0xc0b69f,0xc5baa7]
  m.push(x,y,z)
  for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
    const l = w*(i/columns-.5), r = l+w/columns-.014
    const b = d*(j/rows-.5), f = b+d/rows-.014
    const k = (i*i+7*j+3*i*j+Math.floor(i/3))%tones.length
    m.quad([l,.056,f],[r,.056,f],[r,.056,b],[l,.056,b],tones[k])
  }
  for (const s of [-1,1]) {
    m.box(0,.122,s*(d/2-.093),w,.25,.198,ash)
    m.box(0,.254,s*(d/2-.093),w+.041,.053,.254,chalk)
    m.box(s*(w/2-.092),.122,0,.192,.25,d-.4,honey)
    m.box(s*(w/2-.092),.254,0,.242,.061,d-.42,lime)
  }
  m.pop()
}

function house(m: MeshBuilder, x: number, z: number, w: number, d: number, h: number, color: number) {
  m.material = 14
  m.box(x,h/2-.36,z,w,h+.72,d,color)
  m.material = 0
  m.box(x,h-.26,z,w+.15,.13,d+.15,shade)
  m.box(x,h-.11,z,w+.29,.17,d+.29,chalk)
  m.box(x,h+.018,z,w-.27,.06,d-.27,0xb7ac99)
  if (w>4) terrace(m,x,h,z,w,d)
}

// A flared, pierced arm on each side of the cross. The hanging version is visible
// from the court and has a fine central stem in the shadow of the porch.
function cross(m: MeshBuilder, x: number, y: number, z: number, length: number, color: number) {
  for (let i = 0; i < 4; i++) {
    const h = (i===2 ? .71 : .42) * length
    m.push(x,y,z,0,0,i*pi/2)
    m.box(0,h/2,0,.048*length,h,.045*length,color)
    for (const side of [-1,1]) {
      stroke(m,[0,.02],[side*.087*length,h],.023*length,.023*length,color)
      stroke(m,[side*.09*length,h],[0,h-.04*length],.023*length,.023*length,color)
    }
    m.pop()
  }
}

function crown(m: MeshBuilder) {
  // Counterpoint to the broad, almost flat shoulder, a small, fluted metal dome.
  const n = 24, metal = [0xa7b0b3,0xd5d5ca,0xadb7b7,0xc6cbca]
  function point(i: number, j: number): V3 {
    const a = i*2*pi/n, t = j*pi/12
    const r = Math.cos(t) * (i%2 ? 1.77 : 1.66)
    return [r*Math.sin(a),16.04+1.63*Math.sin(t),r*Math.cos(a)]
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 5; j++) {
      m.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),metal[i%4])
    }
    m.tri(point(i,5),point(i+1,5),[0,17.67,0],metal[i%4])
  }
  m.cylinder(0,17.65,0,.18,.31,.17,12,0x796047)
  m.sphere(0,17.82,0,.155,.18,.155,brass,8)
  cross(m,0,18.5,0,1.04,gold)
}

function crossing(m: MeshBuilder) {
  const bays = 18, r = 4.73, plane = r*Math.cos(pi/bays), width = 2*r*Math.sin(pi/bays)
  m.box(0,12.067,0,10.51,.112,10.95,lime)
  m.box(0,12.14,0,10.26,.079,10.69,0xcebfa5)
  m.cylinder(0,12.18,0,4.83,4.94,.18,bays,ash,pi/bays)
  m.cylinder(0,13.57,0,r,r,2.83,bays,honey,pi/bays)
  for (let i = 0; i < bays; i++) {
    m.push(0,0,0,i*2*pi/bays)
    const open = i%3===0, w = width/2-.19
    const color = open ? 0x394449 : 0xc6b598
    panel(m,0,13.12,plane+.015,2*w,1.95,color)
    lunette(m,0,14.095,plane+.015,w,.67,color)
    archivolt(m,0,14.095,plane+.03,w,.67,.13,[chalk,lime],9)
    if (open) {
      panel(m,0,13.41,plane+.035,.05,2.48,iron)
      for (const y of [12.85,13.53,14.1]) panel(m,0,y,plane+.039,w*2,.045,iron)
    }
    m.box(width/2,13.24,plane,.21,2.18,.23,lime)
    m.box(width/2,14.2,plane,.31,.16,.3,chalk)
    m.pop()
  }
  m.cylinder(0,14.91,0,4.88,4.75,.15,bays,shade,pi/bays)
  m.cylinder(0,15.05,0,4.99,4.87,.16,bays,0xcba680,pi/bays)
  m.cylinder(0,15.47,0,2.3,4.99,.71,bays,0xe0d6bd,pi/bays)
  m.cylinder(0,15.92,0,2.27,2.15,.23,bays,ash,pi/bays)
  m.cylinder(0,16.04,0,2.4,2.34,.12,bays,chalk,pi/bays)
  crown(m)
}

function belfry(m: MeshBuilder) {
  // On the 1931 Matson plate the bell and the little pitched roof occupy
  // the east end of the main roof, slightly south of the axis.
  m.push(2,11.98,-11.85)
  m.box(-2.58,.78,0,3.24,1.6,2.47,honey)
  m.box(-2.58,1.58,0,3.38,.12,2.61,chalk)
  for (const s of [-1,1]) {
    m.box(-2.58,1.97,s*.69,3.44,.117,1.56,0xcbbaa2,0,s*.455)
    m.push(-2.61,.11,s*1.235,s<0 ? pi : 0)
    light(m,0,.23,0,.49,1.06)
    m.pop()
  }
  m.tri([-4.2,1.61,-1.31],[-4.2,1.61,1.31],[-4.2,2.27,0],lime)
  m.cylinder(0,.16,0,1.7,1.73,.38,6,ash)
  m.cylinder(0,.43,0,1.62,1.75,.17,6,chalk)
  m.cylinder(0,1.65,0,.33,.47,.86,10,0x756046)
  m.cylinder(0,1.24,0,.46,.63,.17,10,brass)
  m.sphere(0,1.12,0,.105,.17,.105,iron)
  m.box(0,2.3,0,.1,1.03,.1,iron)
  for (let i = 0; i < 6; i++) {
    m.push(0,0,0,(i+.5)*pi/3)
    m.box(.76,1.5,1.32,.32,2.05,.32,chalk,pi/6)
    vault(m,0,2.32,1.45,.61,.49,.33,3,.075,lime,9)
    m.pop()
  }
  m.cylinder(0,3,0,1.78,1.68,.2,6,chalk)
  m.cylinder(0,4.43,0,.085,1.77,2.7,6,0xe1d6bc)
  cross(m,0,6.08,0,.58,brass)
  m.pop()
}

// The glazed wall panels use the same six-petal flower at two scales.
// Each petal has a dark fold. Thin grout lines keep the underlying squares visible.
function flower(m: MeshBuilder, x: number, y: number, z: number, r: number, dark: boolean) {
  for (let i = 0; i < 6; i++) {
    const a = i*pi/3, u = r*Math.cos(a), v = r*Math.sin(a)
    const tip: V3 = [x+u,y+v,z], base: V3 = [x+.12*u,y+.12*v,z]
    m.tri(base,[x+.62*u+.25*v,y+.62*v-.25*u,z],tip,dark ? teal : cobalt)
    m.tri(base,tip,[x+.62*u-.25*v,y+.62*v+.25*u,z],dark ? ivory : teal)
  }
  panel(m,x,y,z+.004,r*.31,r*.31,dark ? gold : madder)
}

function tiles(m: MeshBuilder, x: number, y: number, z: number, cols: number, rows: number, unit: number) {
  const w = cols*unit, h = rows*unit
  m.box(x,y,z,w+.12,h+.12,.085,ink)
  panel(m,x,y,z+.047,w+.045,h+.045,ivory)
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const a = x+(i-(cols-1)/2)*unit, b = y+(j-(rows-1)/2)*unit
    const dark = (j+i)%2===0
    panel(m,a,b,z+.052,unit-.013,unit-.013,dark ? cobalt : 0xb1d1bc)
    flower(m,a,b,z+.059,.46*unit,dark)
  }
}

function scroll(m: MeshBuilder, x: number, y: number, z: number, size: number, dir: number) {
  function point(i: number): Point {
    const a = i*.45, r = size*(1-i/18)
    return [x+dir*r*Math.sin(a),y-r*Math.cos(a)]
  }
  for (let i = 0; i < 15; i++) stroke(m,point(i),point(i+1),z,.038,brass)
}

// Muted silhouettes and gold ground stand in for the porch paintings.
function fresco(m: MeshBuilder, x: number, y: number, r: number, h: number, center: boolean) {
  lunette(m,x,y,.028,r,h,center ? 0xa95139 : 0xb87946)
  archivolt(m,x,y,.035,r,h,.087,[0x533c31],15)
  m.box(x,y-.035,.077,r*2+.21,.135,.19,chalk)
  const n = center ? 7 : 3, step = r*1.69/n
  for (let i = 0; i < n; i++) {
    const dx = (i-(n-1)/2)*step, b = x+dx
    const t = h*Math.sqrt(1-dx*dx/(r*r))*.82
    const color = [0x3f544f,0xc28b50,0x443c36,0xe4d1a7][i%4]
    m.quad([b-.45*step,y+.06,.053],[b+.43*step,y+.06,.053],
      [b+.24*step,y+t*.84,.053],[b-.21*step,y+t*.84,.053],color)
    m.tri([b-.45*step,y+.06,.055],[b+.1*step,y+.06,.055],[b,y+t*.76,.055],0x754a37)
    stroke(m,[b-.21*step,y+t*.76],[b+.24*step,y+t*.55],.059,.032,gold)
    stroke(m,[b-.24*step,y+t*.31],[b+.22*step,y+t*.62],.061,.047,honey)
    m.cylinder(b,y+t-.05,.062,.29*step,.29*step,.014,9,gold,0,pi/2)
    m.cylinder(b,y+t-.1,.074,.18*step,.18*step,.012,8,0xc69064,0,pi/2)
  }
}

// Door, screen and sounding boards are three distinct layers under the arch.
function entrance(m: MeshBuilder) {
  m.push(0,0,12)
  fresco(m,0,3.35,3.04,2.73,true)
  for (const s of [-1,1]) {
    fresco(m,s*6.1,3.14,1.32,1.29,false)
    tiles(m,s*2.11,1.75,.066,4,8,.346)
    tiles(m,s*1.085,1.48,.09,1,9,.286)
    panel(m,s*2.11,1.24,.141,.945,1.72,0x583727)
    pointed(m,s*2.11,2.1,.142,.473,.52,.072,0x583727,[brass,0x91613c])
    for (let j = -4; j <= 4; j++) {
      const h = 2.18-.016*j*j
      panel(m,s*2.11+j*.104,.41+h/2,.147,.023,h,0xab7845)
      panel(m,s*2.11,1.43+j*.21,.15,.938,.026,0x966139)
    }
    m.box(s*.85,1.42,.135,.17,2.65,.25,chalk)
    m.box(s*.85,2.71,.16,.25,.2,.28,ash)
    m.box(s*.85,.24,.16,.25,.27,.28,ash)
    scroll(m,s*.64,3.1,.21,.31,s)
  }
  m.box(0,1.47,.054,1.7,2.86,.16,recess)
  for (let i = -5; i < 6; i++) {
    m.box(.137*i,1.45,.162,.143,2.52,.062,i%2 ? 0xaf7253 : 0xcd8b68)
  }
  m.box(0,2.67,.218,1.65,.13,.12,cedar)
  m.box(0,2.91,.134,2.36,.21,.23,0x87644a)
  m.cylinder(0,3.26,.214,.385,.385,.11,12,brass,0,pi/2)
  m.cylinder(0,3.26,.274,.32,.32,.057,12,ink,0,pi/2)
  flower(m,0,3.26,.31,.3,true)
  for (const s of [-1,1]) {
    const x = s*2.23, z = 1.1
    for (const offset of [-.74,.74]) m.box(x+offset,4.3,z,.029,5.8,.026,iron)
    m.box(x,1.47,z,2.08,s>0 ? .25 : .145,.12,s>0 ? cedar : 0x514843)
  }
  m.pop()
  m.box(0,.136,12.65,2.72,.21,1.32,chalk)
  m.box(0,.089,13.5,3.16,.13,.6,ash)
}

function screen(m: MeshBuilder) {
  m.push(0,0,17.41)
  m.box(0,4,0,6.75,.086,.082,iron)
  m.box(0,4.021,.054,2.44,.144,.054,ink)
  for (const s of [-1,1]) {
    m.box(s*1.1,2.04,0,.088,3.98,.093,iron)
    for (let i = 0; i < 8; i++) {
      const x = s*(1.22+.271*i)
      m.box(x,1.09,0,.038,2.04,.044,iron)
      m.box(x,2.09,0,.093,.093,.049,brass,0,0,pi/4)
    }
    for (const h of [.26,1.63,1.93]) m.box(s*2.21,h,0,2.2,.065,.066,iron)
    for (let i = 0; i < 4; i++) {
      const x = s*(1.365+i*.54)
      scroll(m,x,1.13,.034,.264,s)
      scroll(m,x,1.13,.038,-.264,-s)
    }
    scroll(m,s*.73,3.61,.066,.357,s)
    scroll(m,s*.48,4.31,.051,.324,s)
    scroll(m,s*1.25,4.29,.051,.31,-s)
    scroll(m,s*.85,4.53,.049,-.29,s)
    scroll(m,s*.27,4.71,.051,.219,-s)
    scroll(m,s*.91,3.21,.048,.173,s)
    scroll(m,s*.48,3.77,.051,.19,-s)
    stroke(m,[s*.67,4.7],[s*.96,4.02],.048,.038,gold)
    flower(m,s*.74,4.41,.068,.153,false)
    stroke(m,[0,4.78],[s*.77,4.05],.042,.046,brass)
  }
  archivolt(m,0,2.88,.034,1.05,1.05,.069,[iron],16)
  m.box(0,3.52,.01,.026,.92,.026,brass)
  cross(m,0,2.85,.048,.93,ivory)
  m.pop()
}

function narthex(m: MeshBuilder) {
  m.push(-.43,0,0)
  entrance(m)
  const bays = [[0,3.31,3.63,2.89],[6.08,1.28,3.45,1.45],[-6.08,1.28,3.45,1.45]]
  for (const [x,r,y,h] of bays) {
    vault(m,x,y,17.99,r,h,1.21,7.23,.31,lime,19)
    if (x!==0) {
      for (let j = 0; j < 9; j++) {
        const a = (j-4)*.263
        const height = 3.45+1.45*Math.sqrt(1-a*a/(r*r))
        m.box(x+a,height/2,17.4,.039,height,.05,iron)
      }
      for (const y of [.3,1.82,3.45]) m.box(x,y,17.4,2.63,.066,.081,iron)
      archivolt(m,x,3.45,17.44,r*.78,1.15,.051,[brass],13)
    }
    light(m,x,8.24,18,1.16,2.45)
  }
  for (const s of [-1,1]) {
    for (const [x,w,d] of [[4.055,1.49,1.21],[8.015,1.31,6]]) {
      const z = 18-d/2
      m.material = 14
      m.box(s*x,3.28,z,w,7.89,d,ash)
      m.material = 0
      m.box(s*x,.3,z,w+.19,.55,d+.16,honey)
      m.box(s*x,.59,z,w+.26,.12,d+.21,chalk)
      for (const y of [3.35,3.52]) m.box(s*x,y,z,w+.25,.146,d+.17,y>3.4 ? chalk : lime)
      for (let j = 0; j < 6; j++) {
        panel(m,s*x,1+j*.405,18.012,w-.038,.39,blocks[(j+2)%blocks.length])
      }
    }
    for (let j = 0; j < 4; j++) light(m,s*(1.85+j*.92),8.5,18,.58,1.94)
  }
  // Vaulted porch remains open underneath a shallow upper gallery.
  m.material = 14
  m.box(0,9.42,14.98,17.34,4.39,6.04,honey)
  m.material = 0
  m.box(0,7.21,14.98,17.63,.2,6.34,chalk)
  m.box(0,11.56,15,17.69,.28,6.33,lime)
  m.box(0,11.77,15,17.53,.15,6.2,ash)
  terrace(m,0,11.84,15,17.27,5.82)
  screen(m)
  m.pop()
}

function lattice(m: MeshBuilder, x: number, y: number, z: number, w: number, h: number) {
  m.push(x,y,z)
  panel(m,0,0,.014,w+.18,h+.22,shade)
  panel(m,0,0,.022,w,h,0x3b4544)
  m.box(0,h/2+.085,.064,w+.3,.17,.19,lime)
  m.box(0,-h/2,.16,w+.22,.1,.39,ash)
  for (const s of [-1,1]) m.box(s*w/2,0,.154,.064,h,.31,iron)
  for (let i = -3; i <= 3; i++) panel(m,i*w/7,0,.316,.031,h,iron)
  for (let i = -2; i <= 2; i++) panel(m,0,i*h/5,.321,w,.032,0x665741)
  m.pop()
}

function lantern(m: MeshBuilder, x: number, y: number, z: number) {
  m.push(x,y,z)
  m.beam([0,.55,0],[0,.36,.48],.056,iron)
  m.box(0,.27,.47,.033,.24,.033,iron)
  m.cylinder(0,.16,.47,.057,.189,.15,6,iron)
  m.material = 8
  m.cylinder(0,-.036,.47,.13,.094,.28,6,0xc29b5e)
  m.material = 0
  m.cylinder(0,-.24,.47,.147,.051,.135,6,iron)
  m.pop()
}

function marble(m: MeshBuilder) {
  // Two panels recorded by Bourjekian. The second, long narrow stone is lower.
  m.box(0,5.39,.041,.54,.545,.083,0xa69f90)
  m.box(0,5.047,.043,.805,.13,.089,0xdcd4bf)
  for (let i = 0; i < 5; i++) panel(m,0,5.23+.081*i,.09,.44-i%2*.074,.024,0x8f8779)
  panel(m,0,5.05,.093,.71,.02,0xb9ae9a)
}

// Entering from the road, a deep stone arch gives way to a much lower doorway.
// The dimensions of the recess are inferred from Shmuliko's street photograph.
function streetPortal(m: MeshBuilder) {
  m.push(-5.72,0,33.13)
  const w = 2.81, spring = 4.38
  vault(m,0,spring,0,w,2.82,2.3,8.72,.34,lime,25)
  archivolt(m,0,spring,.03,w+.39,3.21,.12,[chalk],25)
  archivolt(m,0,spring,.036,w+.51,3.33,.08,[honey],25)
  for (const s of [-1,1]) {
    m.box(s*3.135,2.05,.08,.64,4.58,.28,lime)
    m.box(s*3.135,4.38,.106,.86,.196,.39,chalk)
    m.box(s*3.135,.19,.102,.75,.39,.34,honey)
    for (let i = 0; i < 9; i++) panel(m,s*3.13,.635+i*.423,.23,.59,.405,blocks[i%6])
    lantern(m,s*3.14,2.98,.2)
    // Paired shallow recesses inside the tall street arch.
    m.push(s*w,0,-1.21,-s*pi/2)
    panel(m,0,1.68,.022,1.16,3.02,honey)
    lunette(m,0,3.19,.022,.58,.63,honey)
    archivolt(m,0,3.19,.036,.58,.63,.165,blocks,11,.06)
    for (const side of [-1,1]) m.box(side*.668,1.58,.057,.15,3.19,.16,lime)
    m.pop()
  }
  m.push(0,0,-2.3)
  for (const s of [-1,1]) {
    m.material = 14
    m.box(s*1.955,3.44,-3.27,1.71,8.06,6.54,ash)
    m.material = 0
    m.box(s*1.02,1.08,-.68,.092,2.07,1.32,cedar)
  }
  vault(m,0,2.28,0,1.1,.436,6.54,7.46,.253,ash)
  m.box(0,4.062,.025,2*w,.16,.237,honey)
  for (let i = -10; i <= 10; i++) m.box(i*.256,4.105,.147,.16,.16,.117,i%2 ? lime : chalk,0,0,pi/4)
  m.box(0,3.41,.032,2.21,.621,.082,shade)
  panel(m,0,3.41,.081,2.117,.543,chalk)
  // Two decorative separators in place of a modern lettered sign.
  for (const s of [-1,1]) flower(m,s*.77,3.41,.095,.17,true)
  cross(m,0,3.436,.101,.3,iron)
  marble(m)
  m.pop()
  m.pop()
}

function relief(m: MeshBuilder, x: number, y: number, z: number, color: number) {
  m.push(x,y,z)
  m.box(0,0,.025,.73,1.04,.15,shade)
  panel(m,0,0,.114,.65,.962,color)
  for (const s of [-1,1]) {
    panel(m,s*.29,0,.121,.033,.88,shade)
    for (let i = 0; i < 4; i++) {
      const a = s*.239, b = i*.193-.34
      stroke(m,[a,b],[a-s*.078,b+.081],.128,.031,shade)
      stroke(m,[a-s*.078,b+.081],[a,b+.169],.128,.031,shade)
    }
  }
  cross(m,0,.119,.139,.51,recess)
  flower(m,0,-.296,.141,.129,false)
  m.pop()
}

function planter(m: MeshBuilder, x: number, z: number, tall: boolean) {
  m.push(x,0,z)
  m.cylinder(0,.4,0,.405,.256,.677,10,0xb36b47)
  m.cylinder(0,.69,0,.45,.43,.157,10,0xcf8860)
  m.cylinder(0,.768,0,.37,.37,.038,10,0x604237)
  if (tall) {
    m.cylinder(0,1.3,0,.069,.105,1.16,6,cedar)
    m.sphere(0,2.08,0,.523,1.08,.52,0x455846,7)
    m.sphere(.038,2.96,-.05,.39,1.18,.43,0x536748,7)
    m.cylinder(.033,3.91,-.05,.024,.315,1.47,7,0x586947)
  } else {
    for (let i = 0; i < 9; i++) {
      m.push(0,.769,0,2*pi*i/9)
      const h = .34+.11*(i%3)
      const tip: V3 = [0,h,.552]
      m.tri([0,0,0],[-.156,.32,.25],tip,0x81915b)
      m.tri([0,0,0],tip,[.156,.32,.25],0x536d4e)
      m.pop()
    }
  }
  m.pop()
}

function court(m: MeshBuilder) {
  m.box(2.12,-.349,22.86,27.09,.783,22.57,0x93826c)
  // Rectangular pavers in broken bond, with a warm apron in front of the gate.
  const stone = [0xc0af96,0xb9a991,0xcbbca3,0xb7ac99,0xc6b497]
  for (let j = 0; j < 21; j++) for (let i = 0; i < 19; i++) {
    const x = i-10.3+(j%2)*.5, z = 12.27+j*.59
    const color = stone[(i*7+j*3+Math.floor((j*i)%7))%stone.length]
    m.quad([x-.491,.056,z+.286],[x+.491,.056,z+.286],[x+.491,.056,z-.286],[x-.491,.056,z-.286],color)
  }
  for (let i = -4; i <= 4; i++) for (let j = 0; j < 8; j++) {
    const x = -5.72+i*.599, z = 30.48+j*.472
    m.quad([x-.291,.055,z+.229],[x+.291,.055,z+.229],[x+.291,.055,z-.229],[x-.291,.055,z-.229],
      (i+j)%3 ? chalk : 0xcda47d)
  }
  house(m,-10.14,20.97,2.55,6.62,8.52,lime)
  house(m,11.69,25.56,8.04,15.12,8.23,ash)
  m.push(7.67,0,21.26,-pi/2)
  for (const side of [-1,1]) {
    relief(m,side*1.8,1.67,.01,honey)
    light(m,side*1.8,4.62,0,.85,1.88)
  }
  light(m,0,.49,0,1.51,2.33)
  m.pop()
  m.push(-8.865,0,21.27,pi/2)
  for (let i = -2; i <= 2; i++) relief(m,i*1.03,1.72,.013,blocks[i+2])
  for (const side of [-1,1]) light(m,side*1.67,4.62,0,.87,1.92)
  m.pop()
  planter(m,-8.05,23.15,true)
  planter(m,-7.21,22.91,false)
  planter(m,6.86,18.88,true)
  planter(m,6.09,18.65,false)
  planter(m,6.5,23.32,false)
}

function frontage(m: MeshBuilder) {
  // Keep one clear, continuous opening through to the narrow court behind.
  for (const [l,r] of [[-11.42,-8.53],[-2.91,7.67]]) {
    const x = (l+r)/2, w = r-l
    m.material = 14
    m.box(x,4,28.71,w,9.44,8.84,lime)
    m.material = 0
    m.box(x,.197,28.71,w,.371,8.94,honey)
  }
  m.box(-5.72,8.06,27.56,5.62,1.22,6.54,lime)
  m.box(-1.875,8.676,28.71,19.4,.176,9.11,chalk)
  m.box(-1.875,8.78,28.71,19.17,.087,9.01,ash)
  for (const x of [-10.12,-1.03,2.5,5.53,9.85,13.14]) {
    const z = x<7 ? 33.13 : 33.12
    lattice(m,x,5.43,z,.94,1.57)
    if (x>4 || x<-9) lattice(m,x,2.24,z,.62,.88)
  }
  for (const x of [-1.02,2.15,5.37]) {
    m.push(x,0,24.29,pi)
    light(m,0,4.67,0,1.14,2.29)
    relief(m,0,1.94,.017,x>0 ? chalk : honey)
    m.pop()
  }
  terrace(m,-1.875,8.819,28.71,19.13,8.79)
  m.push(-11.42,0,27.6,-pi/2)
  for (const offset of [-5.95,-2.77,.39,3.67]) {
    lattice(m,offset,5.43,0,.83,1.53)
    if (offset>0) lattice(m,offset,2.1,0,.55,.73)
  }
  m.pop()
  streetPortal(m)
  m.push(-5.72,0,24.29,pi)
  archivolt(m,0,2.28,.014,1.1,.436,.22,blocks,11,.086)
  for (const s of [-1,1]) {
    m.box(s*1.21,1.19,.039,.22,2.25,.089,honey)
    relief(m,s*1.97,1.47,.011,lime)
  }
  m.box(0,3.62,.033,1.67,.92,.075,chalk)
  for (let i = 0; i < 5; i++) panel(m,0,3.35+i*.14,.082,1.23+(i%3)*.069,.025,shade)
  m.pop()
  tiles(m,1.63,1.8,33.17,7,3,.344)
  lantern(m,3.53,2.95,33.15)
  planter(m,3.2,33.64,false)
}

function cathedral(m: MeshBuilder) {
  house(m,-.43,-3.35,19.94,30.7,11.97,lime)
  house(m,-10.92,3.14,2.2,6.5,9.95,ash)
  house(m,12.615,-.375,6.25,36.75,8.72,honey)
  house(m,9.1,14.99,1.73,6.02,10.09,ash)
  house(m,-9.73,15.02,1.19,6.12,10.73,honey)

  // Three blind arches recall the enclosed south porch.
  m.push(15.74,0,0,pi/2)
  for (const x of [-9,0,9]) {
    panel(m,x,2.01,.017,6.92,4.02,ash)
    pointed(m,x,4.02,.032,3.46,3.19,.39,ash,blocks)
    for (const s of [-1,1]) {
      m.box(x+s*3.655,2.01,.092,.39,4.02,.23,lime)
      m.box(x+s*3.655,4.03,.117,.57,.19,.29,chalk)
    }
    lattice(m,x,3.64,.03,.87,1.02)
  }
  for (let i = 0; i < 144; i++) {
    const x = -17.79+i*.254
    if (i%13===0) m.box(x,9.36,-.28,.072,1.25,.072,iron)
    else panel(m,x,9.36,-.276,.039,1.18,0x635950)
  }
  m.box(.38,9.88,-.28,36.47,.061,.057,iron)
  for (const x of [-28.54,-24.17,-19.78]) {
    lattice(m,x,5.59,-.03,.9,1.61)
    lattice(m,x,1.88,-.03,.64,.89)
  }
  m.pop()

  // The upper nave remains visible above the lower chapel roof.
  for (const s of [-1,1]) {
    m.push(-.43+s*9.97,0,0,s*pi/2)
    for (const j of [-1,0,1]) {
      const x = (j*8.64+2.2)*s
      light(m,x,9.13,0,j===0 ? 1.21 : .98,j===0 ? 2.24 : 1.94)
      if (s<0 && j!==0) light(m,x,4.24,0,1.16,2.43)
    }
    m.pop()
  }
  m.push(0,0,-18.7,pi)
  for (const x of [-6.18,.43,6.85]) {
    light(m,x,7.43,0,.91,2.33)
    m.box(x-2.55,5.39,.08,.57,11.46,.38,ash)
    m.box(x-2.55,11.12,.124,.68,.233,.48,chalk)
  }
  m.pop()
  m.push(-12.02,0,3.14,-pi/2)
  for (const x of [-1.24,1.24]) light(m,x,5.21,0,.91,1.82)
  m.pop()
  m.push(-.43,0,-.35)
  crossing(m)
  belfry(m)
  m.pop()
  narthex(m)
}

const james: District = {
  id: 'james',
  name: 'Armenian Quarter',
  issue: 'ATLAS-0005',
  summary: 'St James Cathedral rises above a walled court in the southwestern Old City. A narrow passage leads from Armenian Patriarchate Road to a porch of carved stone, iron scrolls and glazed tiles.',
  activities: [
    'Listening for the sounding boards at St James',
    'Carrying a library book across the Armenian Quarter',
    'Meeting a neighbour beneath the limestone arch',
    'Looking closely at the carved crosses in the courtyard',
    'Carrying a wrapped ceramic bowl along Armenian Patriarchate Road'
  ],
  landmarks: [{
    id: 'st-james',
    name: 'Cathedral of St James',
    lat: 31.77455,
    lon: 35.22908,
    clear: 18,
    range: 66,
    yaw: -.78,
    note: 'A wooden board and an iron one call worshippers to prayer. The west porch follows a nineteenth-century plan and later photographs. The belfry position and painted details are approximate.',
    build(m) {
      const material = m.material
      // Face west, then apply the surveyed 2.52° southerly tilt of the east axis.
      m.push(0,0,0,-pi/2-2.52*pi/180)
      m.material = 0
      court(m)
      cathedral(m)
      frontage(m)
      m.material = material
      m.pop()
    }
  }]
}
export default james
