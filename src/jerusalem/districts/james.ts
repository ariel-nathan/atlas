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

// The museum is anchored in its court. On the ground plan the second
// component is south, in metres. Each front elevation faces local +z.
type PlanPoint = [east: number, south: number]
const oldStone = [0xbba387,0xc4a888,0xb39e86,0xd2b797,0xa99b87,0xc9b59c,0xd5c4a7]
const paving = 0xb5a690, weathered = 0xaa957e, joint = 0x8f7f70

function along(m: MeshBuilder, [x,z]: PlanPoint, [u,v]: PlanPoint, draw: (w: number)=>void) {
  m.push((x+u)/2,0,(z+v)/2,Math.atan2(z-v,u-x))
  draw(Math.hypot(x-u,z-v))
  m.pop()
}

// Clockwise convex outline viewed from above. The lower courses can lean
// out from a gallery, keeping its roof edge aligned with the measured plan.
function masonry(m: MeshBuilder, plan: PlanPoint[], lower: number, upper: number,
  color: number, scale = 1, roof = paving) {
  let x = 0, z = 0
  for (const [u,v] of plan) { x+=u/plan.length; z+=v/plan.length }
  const base = ([u,v]: PlanPoint): V3 => [x+(u-x)*scale,lower,z+(v-z)*scale]
  m.material = 14
  for (let i=0; i<plan.length; i++) {
    const a = plan[i], b = plan[(i+1)%plan.length]
    const p: V3 = [a[0],upper,a[1]], q: V3 = [b[0],upper,b[1]]
    m.quad(base(b),base(a),p,q,color)
    m.tri([x,upper,z],q,p,roof)
  }
  m.material = 0
}

// Intermittent patches of large, differently coloured blocks show through
// the smaller limestone courses. Gaps and end joints vary from row to row.
function patches(m: MeshBuilder, w: number, low: number, high: number, pitch: number) {
  m.material = 14
  for (let j=0; j<Math.floor((high-low)/pitch); j++) {
    let x = -w/2+.04
    for (let i=0; x<w/2-.25; i++) {
      const k = (19*i+37*j+i*j*13+w*3)|0
      const span = Math.min(w/2-x-.035,pitch*(1.57+(k%11)*.15))
      if ((k ^ (k>>3))%7<2) panel(m,x+span/2,low+(j+.5)*pitch,.018,span-.029,pitch-.031,oldStone[k%7])
      x+=span
    }
  }
  m.material = 0
}

// At this scale two opposite faces suffice for the thin iron strips.
function strip(m: MeshBuilder, x: number, y: number, z: number, w: number, h: number) {
  panel(m,x,y,z,w,h,iron)
  panel(m,x,y,z-.019,-w,h,iron)
}

function railing(m: MeshBuilder, w: number, y: number, z: number) {
  const n = Math.ceil(w/1.75)
  m.box(0,y+.93,z,w,.067,.073,iron)
  strip(m,0,y+.31,z,w,.043)
  for (let i=0; i<=n; i++) strip(m,(i/n-.5)*(w-.065),y+.46,z,.069,.94)
}

function skyline(m: MeshBuilder, w: number, y: number) {
  const count = Math.max(1,Math.round(w/2.58)), step = w/count
  m.box(0,y+.29,-.28,w,.62,.61,ash)
  for (let i=0; i<count; i++) {
    const x = (i-(count-1)/2)*step
    m.box(x,y+.998,-.29,.78*step,.82,.63,oldStone[(3*i+5)%7])
    panel(m,x,y+1.35,.041,.78*step,.09,weathered)
  }
}

// Each course has broad frames and raised, roughly squared centres. The
// narrower, less regular blocks above follow the later roofline.
function phasael(m: MeshBuilder) {
  m.push(18.48,0,-54.66,.414)
  const a = 10.35, b = 8.24
  masonry(m,[[-a,-b],[a,-b],[a,b],[-a,b]],-.85,7.94,weathered,1.11,joint)
  m.material = 14
  m.box(0,13.57,0,2*a,11.31,2*b,0xb6a181)
  m.box(0,24.06,0,2*a-.44,9.78,2*b-.44,0xc2ae93)
  m.material = 0
  m.box(0,19.27,0,2*a+.13,.2,2*b+.13,honey)
  m.box(0,28.97,0,2*a-.32,.15,2*b-.32,paving)
  for (let side=0; side<4; side++) {
    const w = 2*(side%2 ? b : a), depth = side%2 ? a : b
    m.push(0,0,0,side*pi/2)
    m.push(0,0,depth)
    for (let j=0; j<9; j++) {
      const y = 8.57+1.245*j
      let x = -w/2
      for (let i=0; x<w/2-.26; i++) {
        const k = j*11+i*17+side*7+i*j, far = w/2-x
        const span = far<4.65 ? far : 2.29+(k%9)*.291
        const l = x+.113, r = x+span-.123, t = y+.472, s = y-.478
        const z = .124+(k%4)*.042
        panel(m,x+span/2,y,.024,span-.043,1.20,oldStone[(k+5)%7])
        m.quad([l,s,z],[r,s,z],[r,t,z],[l,t,z],oldStone[k%7])
        m.quad([l,t,z],[r,t,z],[r+.07,t+.065,.026],[l-.07,t+.065,.026],lime)
        m.quad([l-.07,s-.07,.026],[r+.07,s-.07,.026],[r,s,z],[l,s,z],joint)
        m.quad([l-.07,s-.07,.026],[l,s,z],[l,t,z],[l-.07,t+.065,.026],weathered)
        m.quad([r,s,z],[r+.07,s-.07,.026],[r+.07,t+.065,.026],[r,t,z],ash)
        x+=span
      }
    }
    m.pop()
    m.push(0,0,depth-.22)
    patches(m,w-.46,19.45,28.91,.62)
    if (side===0 || side===3) {
      for (const x of [-3.5,3.5]) light(m,x,22.24,.022,.88,1.13)
      railing(m,w-1,29.01,-.57)
      m.box(0,29.19,-.19,w-.43,.38,.41,lime)
    } else skyline(m,w-.46,29)
    m.pop()
    m.pop()
  }
  m.box(0,29.071,0,5.28,.09,3.61,0x6b706e)
  for (const x of [-1.3,0,1.3]) m.box(x,29.135,0,.062,.048,3.63,ash)
  m.pop()
}

// Pointed pale cap above a banded cylindrical shaft. Two fine open circles
// of ironwork surround the narrower neck, with a small crescent overhead.
function minaret(m: MeshBuilder) {
  m.push(-13.34,15.19,43.28,.38)
  const n = 16
  function ring(y: number, h: number, bottom: number, top: number, color: number) {
    m.cylinder(0,y+h/2,0,top,bottom,h,n,color,pi/n)
  }
  ring(-.14,1.16,2.42,2.42,honey)
  ring(1.01,.66,2.43,1.92,chalk)
  for (let i=0; i<6; i++) {
    const y = 1.66+i*1.79, r = 1.94-i*.031
    m.material = 14
    ring(y,1.8,r,r-.031,[0xd5c4ac,0xccb99e,0xd8c8af][i%3])
    m.material = 0
    ring(y+1.49,.09,r+.043,r+.056,shade)
    ring(y+1.58,.17,r+.106,r+.069,lime)
  }
  ring(12.38,.24,1.85,1.95,honey)
  ring(12.61,.17,1.95,1.96,chalk)
  ring(12.77,1.89,1.081,1.08,0xbec1b7)
  ring(14.65,.16,1.09,1.17,0xa3a59d)
  ring(14.8,1.65,1.19,.096,0xc2c6c5)
  ring(16.44,.66,.052,.051,0x594d39)
  for (let i=0; i<n; i++) {
    m.push(0,0,0,i*2*pi/n)
    strip(m,0,13.33,1.863,.049,1.18)
    for (const y of [13.08,13.88]) strip(m,0,y,1.858,.76,.05)
    m.pop()
  }
  m.sphere(0,16.57,0,.176,.18,.176,brass,8)
  m.sphere(0,16.86,0,.121,.128,.121,brass,8)
  for (let i=0; i<9; i++) {
    const t = (i-4)*.57
    m.box(.211*Math.sin(t),17.28-.211*Math.cos(t),0,.129,.071,.061,brass,0,0,t)
  }
  m.pop()
}

// Deep pointed bays lining the archaeological court. The wall behind is
// continuous. The arches, their piers and their shaded soffits project from it.
function gallery(m: MeshBuilder, a: PlanPoint, b: PlanPoint, bays: number, floor: number, top: number) {
  along(m,a,b,w=>{
    const step = w/bays, r = .36*step, rise = .94*r, spring = floor+2.43, depth = 1.33
    m.material = 14
    m.box(0,floor-.17,1.38,w,.34,3.05,paving)
    m.box(0,floor/2-.29,1.27,w,floor+.28,2.84,weathered)
    m.box(0,top-.14,.64,w+.06,.31,1.55,chalk)
    m.material = 0
    railing(m,w,top,.93)
    for (let j=0; j<bays; j++) {
      const x = step*(j-(bays-1)/2)
      const p = (i: number, d: number, z: number): V3 => {
        const t = i/4-1
        return [x+(r+d)*Math.sin(t*pi/2),spring+(rise+d)*Math.cos(t*pi/2)*(1-.42*Math.abs(t)),z]
      }
      for (let i=0; i<8; i++) {
        const u = p(i,0,depth), v = p(i+1,0,depth)
        m.quad(u,v,[v[0],top-.22,depth],[u[0],top-.22,depth],ash)
        m.quad(u,p(i,0,.012),p(i+1,0,.012),v,i%2 ? shade : 0x96806a)
        m.quad(p(i,0,depth+.015),p(i+1,0,depth+.015),p(i+1,.28,depth+.015),p(i,.28,depth+.015),blocks[i%6])
        m.tri([x,spring,.02],p(i+1,0,.02),p(i,0,.02),recess)
      }
      panel(m,x,floor+1.215,.02,r*2,2.43,recess)
      panel(m,x,floor+1.32,.036,r*1.4,2.64,j%3 ? glass : 0x77624c)
      for (const s of [-1,1]) {
        const dx = x+s*(r+step/2)/2
        const left = j===0 && s<0, right = j===bays-1 && s>0
        if (left || s>0) {
          const half = left || right
          m.box(half ? dx : x+step/2,(floor+top)/2,.653,(step/2-r)*(half ? 1 : 2),top-floor,1.354,oldStone[(j+2)%7])
        }
        panel(m,dx,spring,depth+.027,step/2-r,.157,chalk)
        panel(m,x+s*.27*r,floor+1.32,.051,.052,2.64,iron)
      }
    }
  })
}

function roofline(m: MeshBuilder, path: PlanPoint[], y: number, bottom: number) {
  for (let i=1; i<path.length; i++) {
    along(m,path[i],path[i-1],w=>{
      if (bottom<y) patches(m,w,bottom,y,.76)
      skyline(m,w,y)
    })
  }
}

function longGalleries(m: MeshBuilder) {
  const w: PlanPoint[] = [[-16.6,-32],[-11,-31],[-17.2,13.9],[-23.4,13.8]]
  masonry(m,w,-.79,12.92,0xb59f84)
  roofline(m,[w[3],w[0]],12.92,.24)
  gallery(m,w[2],w[1],9,3.36,10.12)
  along(m,w[2],w[1],width=>{
    m.push(-18.15,0,0)
    railing(m,8.84,3.35,2.82)
    m.pop()
    m.push(5.91,0,0)
    railing(m,width-11.86,3.35,2.82)
    m.pop()
  })
  const e: PlanPoint[] = [[24.4,-21],[31.35,-20.21],[24.3,15.5],[17.1,12.5]]
  masonry(m,e,-.78,12.39,0xb89f7d)
  roofline(m,[e[1],e[2]],12.39,.27)
  gallery(m,[24.01,-19.2],e[3],6,3.67,10.57)
  masonry(m,[[20.61,-25.61],[33.47,-31.2],[27.85,-17.15],[23.94,-19]],-.73,10.26,ash)
  masonry(m,[[24.4,-21],[28.72,-38.66],[38.56,-34],[37.3,-9.8],[35.8,1.2],[26,1.12]],-.81,14.23,honey)
  roofline(m,[[38.56,-34],[37.3,-9.8],[35.8,1.2],[26,1.12]],14.23,.12)
  // A small faceted volume marks the transition to the much larger tower.
  masonry(m,[[14.87,-30.4],[19.4,-33.05],[24.5,-30.99],[25.7,-24.99],[20.68,-22.74],[15.1,-25.61]],-.77,14.84,lime)
  m.cylinder(20.12,14.91,-27.88,5.1,5.13,.19,6,chalk,.083)
  m.cylinder(20.12,15.23,-27.88,1.12,1.22,.54,8,ash)
  m.cylinder(20.12,15.83,-27.88,.24,1.2,.69,8,0x99a2a1)
  along(m,[14.87,-30.4],[15.1,-25.61],()=>{
    panel(m,0,3.56,.029,1.54,4.67,recess)
    pointed(m,0,5.895,.035,.77,.91,.29,recess,blocks)
  })
}

function northGalleries(m: MeshBuilder) {
  const n: PlanPoint[] = [[-23.9,-56.3],[-7.92,-46.86],[-16.6,-32],[-32.3,-43.7]]
  masonry(m,n,-.82,17.41,0xb5a085)
  // Bracketed projections sit over the pale stone band.
  roofline(m,[n[2],n[3],n[0],n[1]],17.41,13.64)
  for (let i=0; i<4; i++) {
    along(m,n[(i+1)%4],n[i],w=>{
      m.box(0,12.85,-.27,w,.38,.93,chalk)
      m.box(0,12.53,-.25,w,.21,.74,shade)
      patches(m,w,.38,12.49,.78)
      if (i!==1) light(m,0,7.55,.079,.92,1.37)
      for (const s of [-1,1]) {
        m.box(s*w*.369,14.29,.26,2.48,2.65,.74,honey)
        for (const offset of [-.76,0,.76]) m.box(s*w*.369+offset,12.68,.28,.46,.84,.73,lime,0,.21)
      }
    })
  }
  masonry(m,[[-12.7,-50.2],[6.54,-58.6],[11.37,-46.3],[-7.5,-38.42]],-.76,11.12,ash)
  roofline(m,[[-12.7,-50.2],[6.54,-58.6]],11.12,.48)
  masonry(m,[[-16.68,-32.1],[-8.26,-46.27],[-3.2,-40.3],[-11,-30.7]],-.78,10.71,lime)
  gallery(m,[-11,-30.7],[-3.2,-40.3],3,2.14,8.18)
  gallery(m,[-7.5,-38.42],[11.37,-46.3],4,2.11,8.23)
  masonry(m,[[10,-45],[22,-52],[30,-39],[20,-28]],-.77,9.91,weathered)
  masonry(m,[[19.97,-38.2],[27.69,-53.17],[32.46,-51.13],[39.64,-34],[26.2,-25.87]],-.77,13.46,honey)
}

function easternPortal(m: MeshBuilder) {
  m.push(39.12,0,-42.52,1.97)
  // A tall arch with a second, lower stone surround opens onto the bridge.
  for (const s of [-1,1]) {
    m.box(s*5.77,5.51,-3.15,5.12,12.46,6.37,ash)
    m.box(s*3.42,5.72,.14,.45,4.55,.42,lime)
    m.box(s*3.46,7.99,.14,.7,.23,.49,chalk)
  }
  vault(m,0,7.95,.056,3.21,2.88,4.88,11.74,.39,lime,13)
  for (const s of [-1,1]) {
    m.push(s*5.85,0,.046)
    patches(m,4.85,.34,11.62,.62)
    m.pop()
  }
  m.box(0,11.81,-2.72,16.87,.24,5.95,honey)
  skyline(m,16.48,11.9)
  m.box(0,1.4,-1.87,6.48,4.36,3.98,ash)
  m.box(0,6.94,-2.02,6.44,6.93,.53,weathered)
  m.push(0,0,-1.72)
  panel(m,0,5.34,.012,3.55,3.93,recess)
  pointed(m,0,7.305,.02,1.775,1.41,.33,recess,blocks)
  for (const s of [-1,1]) m.box(s*1.95,5.41,.068,.35,3.84,.21,chalk)
  m.pop()
  m.push(0,0,5.4,pi/2)
  vault(m,0,1.12,2.93,3.17,1.77,5.86,3.49,.32,ash,13)
  for (const s of [-1,1]) {
    m.box(s*4.26,1.36,0,2.18,4.26,5.86,honey)
    m.box(0,3.89,s*2.65,10.88,.81,.54,lime)
    m.box(0,4.31,s*2.65,11.02,.13,.61,chalk)
  }
  m.box(0,3.54,0,10.78,.11,5.83,paving)
  for (let i=-8; i<=8; i++) panel(m,i*.61,3.69,2.942,.59,.15,blocks[(i+9)%6])
  m.pop()
  m.pop()
}

function southernGalleries(m: MeshBuilder) {
  const foot: PlanPoint[] = [[-33.9,13],[-20.5,13.69],[-19.9,44.9],[-36.2,41.7]]
  const s: PlanPoint[] = foot.map(([x,z])=>[-27.625+(x+27.625)*.91,28.3225+(z-28.3225)*.91])
  masonry(m,foot,-.77,8.11,weathered)
  masonry(m,s,8.1,9.97,shade,1/.91)
  masonry(m,s,9.95,15.41,0xb49b7d)
  roofline(m,[s[2],s[3],s[0],s[1]],15.41,10.2)
  for (let i=2; i<=4; i++) {
    along(m,s[(i+1)%4],s[i%4],w=>{
      m.box(0,10.03,-.19,w,.21,.62,honey)
      const count = i===3 ? 3 : 1
      for (let j=0; j<count; j++) {
        const x = w*((j+.5)/count-.5)
        m.box(x,13.69,.29,2.63,3.39,.96,honey)
        for (const d of [-.85,0,.85]) m.box(x+d,11.74,.28,.55,.88,.74,ash,0,.3)
        panel(m,x,13.83,.79,2.42,.125,lime)
      }
    })
  }
  for (let i=2; i<=4; i++) {
    along(m,foot[(i+1)%4],foot[i%4],w=>{
      m.box(0,8.14,-.24,w,.17,.77,ash)
      patches(m,w,.3,8.08,.83)
    })
  }
  along(m,s[2],s[1],w=>{
    m.box(0,15.72,-.22,w,.66,.55,lime)
    patches(m,w,11.55,15.39,.77)
    for (const x of [-8.6,0,8.6]) light(m,x,12.48,.047,.91,1.61)
  })
  const base: PlanPoint[] = [[-20.77,38.24],[-7.5,37.4],[-7.9,39.9],[-13.5,51],[-19.9,44.9]]
  masonry(m,base,-.83,15.2,ash)
  roofline(m,[base[2],base[3],base[4]],15.2,.39)
  masonry(m,[[-21.94,20.5],[-7.43,24.72],[-7.5,39.79],[-21.91,41.54]],-.8,11.4,honey)
  along(m,[-7.43,24.72],[-21.94,20.5],w=>{
    patches(m,w,.52,11.29,.77)
    light(m,1.54,6.36,.04,1.09,1.65)
    light(m,-2.26,6.36,.04,1.09,1.65)
    m.box(0,10.39,.12,w,.23,.31,chalk)
    m.box(0,10.21,.05,w,.13,.23,shade)
  })
  const south: PlanPoint[] = [[-11.2,25.3],[7.2,30.1],[9.6,35],[-8.14,31.54]]
  masonry(m,south,-.73,12.04,ash)
  roofline(m,[south[2],south[3]],12.04,.34)
  gallery(m,[5.45,29.645],[-7.9,26.15],3,3.38,9.66)
  masonry(m,[[17.1,12.5],[24.31,14.74],[23.06,20.6],[15,26.73],[9.6,35],[7.2,30.1]],-.78,12.38,lime)
  gallery(m,[17.1,12.5],[7.2,30.1],4,3.69,10.16)
  roofline(m,[[24.31,14.74],[23.06,20.6],[15,26.73],[9.6,35]],12.38,.17)
  masonry(m,[[11.03,22.26],[16.02,24.03],[13.7,31.9],[8.97,30.58]],-.8,17.34,ash)
  roofline(m,[[11.03,22.26],[16.02,24.03],[13.7,31.9],[8.97,30.58],[11.03,22.26]],17.34,12.54)
  gallery(m,[-20.27,20.7],[-20.46,13.69],1,3.38,10.2)
  minaret(m)
}

// Broken wall courses terminate at different heights. The little arch is
// open on both sides and has a pointed inner edge and a chipped outer run.
function gardenArch(m: MeshBuilder) {
  m.push(-2.39,1.89,3.38,2.94)
  for (const s of [-1,1]) {
    m.box(s*2.99,.65,0,1.25,1.38,1.16,honey)
    for (let j=0; j<5; j++) {
      m.box(s*(2.94-.018*j),1.54+.409*j,0,.917-.031*j,.398,.99-.036*j,oldStone[(j+2*s+2)%7])
    }
  }
  function p(i: number, outer: boolean, z: number): V3 {
    const t = i/8-1, d = outer ? .48+.042*((i*7)%5) : 0
    return [(2.49+d)*Math.sin(t*pi/2),3.38+(2.82+d)*Math.cos(t*pi/2)*(1-.36*Math.abs(t)),z]
  }
  for (let i=0; i<16; i++) {
    const a=p(i,false,.42), b=p(i+1,false,.42), c=p(i+1,true,.42), d=p(i,true,.42)
    const u=p(i,false,-.42), v=p(i+1,false,-.42), w=p(i+1,true,-.42), t=p(i,true,-.42)
    m.quad(a,b,c,d,oldStone[i%7])
    m.quad(v,u,t,w,oldStone[(i+4)%7])
    m.quad(u,v,b,a,shade)
    m.quad(d,c,w,t,i%2 ? ash : lime)
  }
  m.pop()
}

function fragments(m: MeshBuilder, a: PlanPoint, b: PlanPoint, y: number, depth: number) {
  along(m,a,b,w=>{
    const n = Math.ceil(w/1.34), step = w/n
    m.box(0,y/2,0,w,y,depth,weathered)
    m.push(0,0,depth/2)
    patches(m,w,.32,y,.48)
    m.pop()
    for (let i=0; i<n; i++) {
      const x = (i-(n-1)/2)*step, k = (i*31+Math.floor(w*7))%13
      const h = .31+.068*(k%6)
      m.box(x,y+h*.47,0,step-.057,h,depth*(.9+(k%4)*.06),oldStone[k%7],(k-6)*.021,0,(k%4-2)*.042)
      if (k<4) m.box(x+.157,y+h+.143,0,.71,.39,depth*.86,oldStone[k+2],.146*k,0,-.096)
    }
  })
}

function olive(m: MeshBuilder, x: number, z: number, height: number, y=.23) {
  m.push(x,y,z,x*.31+z*.22)
  const h = height, stem = 0x664d35
  m.beam([0,0,0],[-.061*h,h*.41,0],h*.093,stem)
  for (let i=0; i<3; i++) {
    m.push(-.06*h,0,0,i*2.094)
    m.beam([0,h*.32,0],[0,h*.64,h*.19],h*.066,stem)
    m.sphere(0,(.625+.053*i)*h,h*.183,.306*h,.277*h,.254*h,[0x556645,0x6c7855,0x405644][i],6)
    if (i===2) m.sphere(.04*h,.858*h,h*.107,.238*h,.167*h,.262*h,0x76805d,6)
    m.pop()
  }
  m.pop()
}

function garden(m: MeshBuilder) {
  masonry(m,[[-12.8,-32.1],[-7.93,-42],[14,-49],[26,-30],[26,-20],[18,13],
    [8.5,31.6],[-13.5,27.7],[-21.8,21.4],[-21,13.6]],-.74,.235,weathered,1,0xcbbda5)
  // The northern stage and short flights of broad steps down to the garden.
  m.push(1.4,0,-28.61,.386)
  m.box(0,.49,0,16.43,.74,11.31,ash)
  m.box(0,.911,0,16.54,.12,11.46,0xbaa07c)
  for (let i=0; i<4; i++) m.box(0,.56-i*.079,5.92+i*.39,14.53,.54-i*.126,.42,blocks[i+1])
  for (let j=-5; j<=5; j++) {
    m.quad([-8.21,.987,j-.465],[8.21,.987,j-.465],[8.21,.987,j-.505],[-8.21,.987,j-.505],0xa78a6a)
  }
  m.pop()
  // A low, pale ring of gravel in the southern half of the court.
  m.push(2.32,0,15.82,.26)
  m.cylinder(0,1.32,0,5.06,5.23,2.23,24,oldStone[1])
  m.cylinder(0,2.44,0,5.11,5.16,.26,24,chalk)
  m.cylinder(0,2.57,0,4.82,4.82,.094,24,0xd8c7ab)
  for (let i=0; i<24; i++) {
    m.push(0,0,0,i*pi/12)
    for (let j=1; j<=4; j++) {
      const r = j+.031*((i+j)%7)
      m.tri([-.06,2.62,r],[.11,2.62,r],[.038,2.667,r-.17],oldStone[(3*i+j)%7])
    }
    m.pop()
  }
  m.pop()

  masonry(m,[[-8.6,-14.74],[1.41,-10.6],[3.8,1.64],[1.39,7.29],[-7.18,6.91]],.19,1.92,oldStone[4],1.017,0xbaad95)
  gardenArch(m)
  fragments(m,[-8.43,-14.43],[-7.72,-3.61],2.02,1.26)
  fragments(m,[-7.86,-11.63],[1.56,-8.51],2.47,1.64)
  fragments(m,[-7.58,-6.22],[2.7,-3.02],2.29,1.38)
  fragments(m,[-7.29,-.52],[-5.4,4.13],2.77,1.15)
  fragments(m,[.62,3.83],[1.91,-3.05],2.49,1.16)
  fragments(m,[5.81,-12.83],[8.88,-1.08],1.62,1.33)
  fragments(m,[6.03,-11.63],[13.9,-13.75],1.51,1.04)
  fragments(m,[7.28,6.87],[13.64,3.27],1.86,1.47)
  masonry(m,[[-13.12,9.92],[-7.63,8.01],[-1.18,10.74],[-3.04,20.58],[-8.26,22.12],[-15.18,19.46]],.19,1.04,honey,1,0x7e884b)
  masonry(m,[[9.1,-9.31],[16.73,-10.96],[14.31,.91],[10.61,1.42]],.18,.84,ash,1,0x7a8049)
  for (const [x,z,h,y] of [[-10.1,15,7.62,1],[-5.3,17.8,4.78,1],[-2.3,22.4,5.36,.19],[10.77,12.26,5.72,.22],
    [12.2,-4.9,6.17,.78],[-10.3,.42,4.81,.2],[11.19,-21.6,5.03,.2],[11.2,-32.1,4.17,.2]]) olive(m,x,z,h,y)
  for (const [x,z,y,r] of [[-9.08,10.71,1,1.1],[-5.83,18.4,1,.88],[9.77,-7.92,.81,.78],[10.87,-2.28,.81,1.13],
    [1.87,21.3,.21,1.11],[-4.26,12.44,1,.88],[9.3,11.1,.21,1.26],[7.73,-17.2,.2,.77]]) {
    for (let i=0; i<5; i++) m.sphere(x+(i-2)*r*.81,y+.39*r,z+.16*(i%2),r,r*(.69+.14*(i%3)),r*.84,
      [0x495735,0x596336,0x688056,0x3f5735,0x647438][i],5)
  }
  // A shaded crossing among the older fragments.
  m.push(.05,0,-13.68,2.91)
  vault(m,0,1.51,1.46,1.92,.96,3.51,2.98,.26,ash,11)
  for (const s of [-1,1]) m.box(s*2.63,1.49,-.29,1.42,2.98,3.51,lime)
  m.box(0,3.07,-.29,6.73,.21,3.74,honey)
  m.box(0,3.18,-.32,5.95,.08,3.01,0x7e884b)
  m.pop()
  // Narrow flights tie the platforms and round garden together.
  for (const [x,z,y,yaw] of [[-9.54,-22.7,3.36,1.43],[18.57,-6.64,3.67,-1.36],[7.11,14.57,2.62,1.84]]) {
    m.push(x,0,z,yaw)
    const n = Math.ceil((y-.23)/.2)
    for (let j=0; j<n; j++) {
      const h = y-(y-.23)*j/n
      m.box(0,h/2,j*.336,2.48,h,.341,j%2 ? lime : ash)
    }
    m.pop()
  }
}

// The low glass volume sits well inside the separate west wall. Its flat
// roof and fine vertical fins contrast with the warmer stone courses.
function pavilion(m: MeshBuilder) {
  m.push(-28.08,0,-8.53,-1.424)
  m.box(0,-.31,.84,29.27,.858,14.71,0xbba88f)
  m.box(0,1.91,-.65,22.86,3.59,5.19,0x395561)
  m.box(0,3.77,.09,23.28,.24,7.03,0x514f4a)
  m.box(0,3.93,.11,23.37,.12,7.09,0xa19b8e)
  m.box(0,3.993,.16,22.72,.039,6.36,0xd4c6a8)
  for (let i=-8; i<=8; i++) {
    const x=i*1.344
    m.box(x-.67,1.92,2.027,.081,3.55,.24,0x575f59)
    panel(m,x,1.97,1.967,1.21,3.16,[0x557783,0x607b83,0x415e65][(i+9)%3])
    panel(m,x,.78,1.984,1.21,.77,0x49646a)
    m.quad([x-.603,2.58,1.992],[x+.604,2.98,1.992],[x+.604,3.47,1.992],[x-.603,3.47,1.992],0x708889)
    if (i%3===0) m.box(x-.67,1.92,3.37,.089,3.61,.11,0x424540)
  }
  m.box(0,1.24,2.036,22.84,.071,.073,iron)
  m.box(0,3.04,2.046,22.87,.069,.073,iron)
  for (let i=0; i<3; i++) {
    const x = -12.38+i*2.16
    m.box(x,3.47,5.26,.073,6.77,.074,0x5b635e)
    m.box(x+.69,6.71,5.26,1.48,.06,.065,iron)
    m.box(x+.75,4.63,5.26,1.31,4.12,.072,[0xbb3225,0xba3628,0xbc3027][i])
    panel(m,x+.16,4.63,5.308,.125,4.08,0xd64b3d)
    for (let j=0; j<3; j++) panel(m,x+.75,5.98-j*.178,5.315,.77-j*.12,.073,ivory)
  }
  for (const x of [4.74,9.4]) {
    m.cylinder(x,1.36,5.57,.043,.047,2.56,6,0x705444)
    m.cylinder(x,2.7,5.57,.117,1.83,.48,8,0xe3d5b5)
    m.cylinder(x,2.411,5.57,1.83,1.83,.11,8,0xcfc1a8)
    m.cylinder(x,.892,5.57,.68,.68,.056,8,cedar)
    for (const s of [-1,1]) {
      m.box(x,.341,5.57+s*.98,1.28,.416,.46,0x84573a)
      m.box(x,.566,5.57+s*.98,1.37,.081,.54,0xb38b61)
    }
  }
  for (const x of [-12.41,-6.52,1.49,12.37]) olive(m,x,7.13,3.96,.08)
  m.pop()
}

const james: District = {
  id: 'james',
  name: 'Armenian Quarter',
  issue: 'ATLAS-0005',
  summary: 'Near Jaffa Gate the Tower of David museum wraps around an archaeological garden. Farther south on Armenian Patriarchate Road, a narrow passage opens onto the tiled porch of St James Cathedral.',
  observations: [
    'Blue and green tiles frame the doorway at St James.',
    'Two sounding boards hang beneath the high west arch.',
    'The museum minaret has six stone bands and a pointed cap.',
    'A freestanding stone arch rises above the garden.'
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
  },{
    id: 'tower-of-david',
    name: 'Tower of David Jerusalem Museum',
    lat: 31.776,
    lon: 35.228,
    clear: 25,
    range: 139,
    yaw: -1.87,
    note: 'At the northeast corner, large courses of stone carry the Phasael terrace. The Ottoman minaret rises on the opposite side. The garden and changes of level are approximate.',
    build(m) {
      const material = m.material
      m.material = 0
      phasael(m)
      northGalleries(m)
      longGalleries(m)
      southernGalleries(m)
      easternPortal(m)
      garden(m)
      pavilion(m)
      m.material = material
    }
  }]
}
export default james
