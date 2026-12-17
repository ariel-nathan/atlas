import type { MeshBuilder } from '../../../mesh.ts'
import { arcade, arch, ashlar, chalk, dome, face, honey, house, mass, panel,
         pi, red, roundel, sand, shadow, shaft, timber, umber, windowBay } from './stone.ts'
import { oldHall } from './town.ts'

// Walled courts have a few shaded windows towards the street and numerous
// openings towards the court. Backs are visible from the adjacent alleys.
export function range(m: MeshBuilder, x: number, z: number, yaw: number, w: number, d: number,
                      h: number, n: number, color = ashlar) {
  m.push(x,0,z,yaw)
  house(m,0,0,w,h,d,color,0,3)
  for (let j = 0; j < n; j++) {
    const a = w*((j+.5)/n-.5)
    if (j%4 === 0) {
      face(m,a,.03,d/2+.021,1.38,2.18,.67,timber,.19)
      arch(m,a,2.21,d/2+.04,1.38,.67,.15,0,chalk,honey,.19,0,6)
      panel(m,a,.27,d/2+.047,.036,1.94,umber)
    } else {
      panel(m,a,1.32,d/2+.031,1.07,1.44,shadow)
      panel(m,a,2.73,d/2+.042,1.34,.19,honey)
    }
    if (h > 7) {
      windowBay(m,a,h-3.02,d/2+.041,1.09,1.94)
      m.push(a,0,-d/2-.042,pi)
      face(m,0,h-2.86,0,.89,1.24,.41,shadow)
      panel(m,0,h-2.91,.013,1.09,.15,chalk)
      m.pop()
    }
    if (j%2 === 0) mass(m,a,h-.03,d/2+.19,.37,.33,.67,honey)
  }
  m.pop()
}

export function cypress(m: MeshBuilder, x: number, z: number, h: number) {
  const save = m.material
  m.material = 0
  m.cylinder(x,.94,z,.15,.23,2.76,7,umber)
  m.sphere(x,h*.56,z,h*.119,h*.47,h*.112,0x455838,7)
  m.sphere(x+.14,h*.78,z,h*.068,h*.32,h*.073,0x4a603d,6)
  m.material = save
}

function portal(m: MeshBuilder, yaw: number, x: number, z: number, north: boolean) {
  m.push(x,0,z,yaw)
  const high = north ? 10.44 : 8.46
  for (const s of [-1,1]) {
    mass(m,s*3.01,-2.1,-2.87,2.95,high+2.1,5.74,sand)
    for (let i = 0; i < 8; i++) {
      mass(m,s*1.77,.018+i*.46,.12,.46,.45,.26,i%2 ? chalk : red)
    }
    for (const y of [.26,3.27,6.72]) mass(m,s*3.13,y,.13,2.65,.21,.38,honey)
    roundel(m,s*2.89,4.91,.09,.57,chalk)
    roundel(m,s*2.89,4.91,.15,.38,red,8)
    panel(m,s*3.89,.46,.039,.18,5.8,honey)
  }
  arch(m,0,3.66,.19,3.07,1.88,.46,5.92,chalk,red,.21,high,12)
  mass(m,0,6.18,.12,4.08,.73,.32,honey)
  panel(m,0,6.28,.293,3.78,.52,chalk)
  if (north) {
    northLintel(m)
    for (const dx of [-2.6,0,2.6]) windowBay(m,dx,7.57,.09,1.21,2.12,true)
  }
  mass(m,0,high-.18,-2.8,9.19,.47,6.31,chalk)
  m.pop()
}

// Three palace portals on the older frontage immediately west of the
// Ottoman entrance. Recesses and stone inlay are suggested in relief.
function palace(m: MeshBuilder) {
  m.push(-8.81,0,-30.24,pi)
  for (const j of [-1,0,1]) {
    m.push(j*9.01,0,0)
    const pitch = j ? 2.31 : 2.85
    face(m,0,.02,.036,4.44,j ? 4.21 : 3.69,j ? 2.13 : 1.91,honey,.12)
    panel(m,0,.04,.064,pitch,3.17,timber)
    panel(m,0,.04,.094,.052,3.18,umber)
    for (const side of [-1,1]) {
      for (let k = 0; k < 9; k++) {
        panel(m,2.41*side,.08+k*.46,.115,.44,.453,k%2 ? red : chalk)
      }
      mass(m,2.63*side,.08,.047,.14,4.17,.31,ashlar)
      mass(m,side*(pitch/2+.14),0,.081,.26,3.33,.16,chalk)
    }
    for (let i = -4; i <= 4; i++) {
      panel(m,.42*i,3.2,.133,.414,.29,i%2 ? shadow : chalk)
    }
    if (j === 0) {
      for (let k = -2; k <= 2; k++) {
        arch(m,k*.89,3.73+.93*Math.cos(k*.64),.169,.89,.54,.14,0,chalk,red,0,0,6)
      }
    } else {
      arch(m,0,4.21,.17,4.44,2.13,.44,0,chalk,red,.12,0,14)
      if (j < 0) {
        for (let k = 0; k < 4; k++) {
          for (let i = k-4; i <= 4-k; i++) {
            m.cylinder(i*.438,5.12+.29*k,.14+k*.05,.235,.07,.39,5,i%2 ? sand : chalk)
          }
        }
      }
    }
    roundel(m,0,4.044,.123,.465,chalk)
    roundel(m,0,4.044,.182,.328,0x405552)
    m.pop()
  }
  roundel(m,4.53,5.84,.09,.99,honey)
  roundel(m,4.53,5.84,.16,.88,chalk)
  roundel(m,4.53,5.84,.25,.68,shadow)
  for (const j of [-2,-1,0,1,2]) {
    panel(m,4.53+j*.221,5.34,.305,.041,.96,ashlar)
    panel(m,4.53,5.84+j*.221,.31,.96,.039,ashlar)
  }
  m.pop()
}

function northLintel(m: MeshBuilder) {
  // The Ottoman entry turns a straight lintel into a trefoil hood.
  mass(m,0,3.44,0,3.34,2.66,.17,honey)
  mass(m,0,3.2,.09,3.9,.44,.51,chalk)
  for (const s of [-1,1]) {
    arch(m,s*1.16,3.68,.29,1.42,.93,.2,0,chalk,ashlar,0,0,8)
    m.beam([s*.67,4.41,.29],[s*.87,4.89,.29],.17,chalk)
  }
  arch(m,0,4.86,.31,1.62,.91,.19,0,chalk,ashlar,.13,0,10)
  roundel(m,0,3.41,.367,.386,honey,12)
  for (let j = 0; j < 8; j++) {
    const a = j*pi/4
    roundel(m,.225*Math.sin(a),3.41+.225*Math.cos(a),.419,.117,chalk,6)
  }
  roundel(m,0,3.41,.478,.142,red,8)
}

function kitchenSteps(m: MeshBuilder) {
  // A higher west court and a smaller room subdivide the area between
  // bakery doors and the northern entrance.
  mass(m,-7.33,.035,-9.71,14.68,.64,7.03,ashlar)
  for (let j = 0; j < 4; j++) {
    mass(m,.186+j*.37,.031,-9.62,.38,.49-j*.126,6.75,sand)
  }
  mass(m,3.21,.021,-15.11,4.18,4.22,5.61,ashlar)
  mass(m,3.21,4.24,-15.11,4.44,.23,5.89,chalk)
  dome(m,3.21,4.47,-15.11,1.9,.81,sand,10,3)
  windowBay(m,3.21,.08,-12.28,1.46,2.83,false,timber)
  for (const z of [-19.8,-8.77]) {
    mass(m,6.16,.04,z,1.57,.72,1.41,honey)
    mass(m,6.16,.76,z,1.74,.12,1.58,chalk)
    mass(m,6.16,.882,z,1.44,.02,1.27,0x8e866c)
  }
}

export function imaret(m: MeshBuilder) {
  palace(m)
  kitchenSteps(m)
  mass(m,0,-2.41,0,46,2.45,55,0xcbbc9e)
  // South of the covered passage the khan wraps a second, lower court.
  range(m,-18.84,12.84,pi/2,26.62,8.33,7.74,6)
  range(m,18.84,12.84,-pi/2,26.62,8.33,6.81,6,honey)
  range(m,-13.77,27.09,pi,18.55,6.22,8.31,4)
  range(m,13.77,27.09,pi,18.55,6.22,8.31,4)
  portal(m,0,0,30.21,false)
  for (const side of [-1,1]) {
    m.push(side*11.1,0,12.2,-side*pi/2)
    arcade(m,5,4.49,2.58,1.77,.89,chalk,ashlar)
    mass(m,0,5.09,-1.92,23.43,.42,5.17,sand)
    mass(m,0,5.51,-1.92,23.61,.17,5.32,chalk)
    m.pop()
    m.push(side*7.83,0,-1.25)
    arcade(m,3,4.31,2.87,1.73,1.01,chalk,honey)
    mass(m,0,5.23,-2.13,13.66,.52,5.61,ashlar)
    m.pop()
  }
  arch(m,0,3.04,-.73,2.74,1.45,.47,5.24,chalk,ashlar,.1,5.73)
  range(m,-18.84,-12.21,pi/2,23.41,8.33,10.67,5)
  range(m,18.84,-12.21,-pi/2,23.41,8.33,7.81,5)
  range(m,-8.81,-27.04,0,28.39,6.34,10.42,6,honey)
  range(m,18.73,-27.04,0,8.66,6.34,9.31,2,honey)
  portal(m,pi,9.91,-30.21,true)
  // North kitchen range, twin bakery ovens, and the court fountain.
  house(m,-6.82,-18.49,15.61,5.83,10.92,sand)
  for (const x of [-10.52,-3.26]) {
    dome(m,x,6.05,-18.76,3.47,2.38,ashlar,12,4)
    m.cylinder(x,8.96,-18.76,.51,.78,1.34,8,honey)
    m.cylinder(x,9.57,-18.76,.72,.72,.18,8,chalk)
    m.cylinder(x,9.67,-18.76,.48,.48,.045,8,shadow)
    windowBay(m,x,.04,-12.99,2.51,3.44,false,timber,.18)
    roundel(m,x,4.47,-12.98,.36,shadow)
  }
  m.push(-14.63,.66,-9.12,pi/2)
  windowBay(m,0,.68,0,1.97,2.94,false,honey,.18)
  arch(m,0,2.5,.136,2.19,1.31,.26,.21,red,chalk,.18)
  mass(m,0,.09,.21,2.41,.69,.63,sand)
  mass(m,0,.79,.27,2.57,.13,.73,chalk)
  m.pop()
  for (const x of [-21,-16.7]) {
    for (const z of [-5,-9.43]) dome(m,x,10.9,z,1.88,.89,sand,8,3)
  }
  cypress(m,11.31,-9.61,8.87)
}

export function saviour(m: MeshBuilder) {
  mass(m,0,-2.25,0,48.12,2.29,38.69,0xcaba9e)
  range(m,-19.41,-1.12,pi/2,33.98,9.62,10.13,7)
  range(m,-.24,-16.77,0,29.48,7.13,11.07,6,honey)
  range(m,18.67,.26,-pi/2,39.22,9.95,12.36,7)
  range(m,-13.5,16.85,pi,21.45,7.59,8.61,4,sand)
  range(m,8.31,16.85,pi,11.31,7.59,8.59,2,sand)
  m.push(0,0,17.11)
  arcade(m,1,5.29,3.28,2.36,6.97,chalk,honey,true)
  m.pop()
  // A compact east-facing chapel before the later tall Latin church.
  house(m,-2.54,-6.73,21.19,8.54,10.46,ashlar)
  house(m,-2.54,-6.73,21.19,10.81,5.34,sand)
  m.cylinder(7.94,3.78,-6.73,3.61,3.61,9.72,14,honey)
  dome(m,7.94,8.61,-6.73,3.66,1.65,sand,14,4)
  for (let i = -2; i <= 2; i++) {
    windowBay(m,-2.41+4*i,3.63,-1.46,1.57,3.48,true)
    roundel(m,-2.41+4*i,9.76,-4.031,.49,shadow,8)
  }
  m.push(-2.48,0,.87)
  arcade(m,4,4.63,3.72,1.71,.96,chalk,sand,true,true)
  mass(m,0,6.24,-1.24,19.62,.47,3.59,sand)
  m.pop()
  // A timber-framed shade on the roof. The low parapet leaves a clear
  // line across the church to the eastern sanctuary.
  for (const side of [-1,1]) {
    for (const dz of [-7,0,7]) mass(m,18.66+3.13*side,12.58,dz,.127,2.63,.127,timber)
    mass(m,18.66+3.13*side,15.19,0,.16,.19,14.21,timber)
    mass(m,18.66+4.84*side,12.58,0,.21,.6,39.22,sand)
  }
  for (let j = 0; j < 20; j++) {
    const z = (j-9.5)*.75
    for (const side of [-1,1]) {
      m.box(18.66+side*1.76,15.57,z,3.58,.054,.751,j%5 ? 0xd4c4a2 : 0xa77757,0,0,-side*.19)
    }
  }
  for (const dx of [-1.22,1.22]) mass(m,dx,6.22,20.61,.19,.56,.18,chalk)
  for (const [x,z,h] of [[-11,8,10],[-6.41,9.14,8.74],[9.96,5.56,11.23]]) cypress(m,x,z,h)
}

export function mawlawi(m: MeshBuilder) {
  range(m,-7.45,0,pi/2,17.91,6.04,6.36,4,sand)
  range(m,2.63,-5.68,0,14.42,6.82,9.23,3)
  house(m,2.59,.21,11.98,7.38,10.61,honey)
  m.push(1.03,7.58,-.7)
  house(m,0,0,6.97,4.52,6.71,sand)
  dome(m,0,4.76,0,3.04,1.19,ashlar,12,4)
  for (const yaw of [0,pi]) {
    m.push(0,0,0,yaw)
    windowBay(m,0,1.27,3.38,1.23,2.12,true)
    m.pop()
  }
  for (const side of [-1,1]) {
    m.push(side*3.51,0,0,side*pi/2)
    windowBay(m,0,.04,0,1.37,2.85,false,timber)
    mass(m,0,-.04,.48,2.51,.13,1.24,umber)
    m.pop()
  }
  m.pop()
  house(m,5.48,5.78,3.79,9.33,3.81,ashlar)
  m.push(5.48,9.58,5.78)
  shaft(m,13.6,2.59,10.07)
  m.pop()
  for (const x of [-1.32,1.55]) windowBay(m,x,.07,5.56,1.65,3.41,false,timber,.2)
}

export function hurva(m: MeshBuilder) {
  mass(m,0,-1.42,0,27.46,1.46,25.19,0xb9a687)
  for (const [x,z,yaw,w,h] of [
    [-12.81,0,-pi/2,24,3.7],[12,2.1,pi/2,20.4,2.58],[0,-12,pi,26,1.6],
    [-8.51,11.71,0,8.47,4.44],[7.41,11.71,0,9.51,3.19],[-3.56,-5.24,0,15,2.16]
  ]) {
    m.push(x,0,z,yaw)
    mass(m,0,-1.2,0,w,h+1.2,.94,honey)
    for (let j = 0; j < 7; j++) {
      mass(m,w*(j-3)/7,h,0,w/7-.015,.35+(j*5%7)*.157,.93,ashlar)
    }
    m.pop()
  }
  m.push(-7.82,0,3.52,pi/2)
  arcade(m,2,4.4,2.32,1.71,1.08,ashlar,honey)
  m.pop()
  for (let j = 0; j < 24; j++) {
    mass(m,Math.sin(j*2.71)*7.79,-.06,Math.cos(j*1.16)*8.24,.89,.2+.11*(j%5),.51,
      j%2 ? ashlar : honey,j*.64)
  }
  cypress(m,9.6,-7.73,6.32)
}

export function ramban(m: MeshBuilder) {
  // The old hall was closed in 1586. Its later use and the extent
  // of the surviving vaults in the eighteenth century are uncertain.
  oldHall(m)
  for (const z of [-2.21,2.21]) mass(m,-8.08,-.42,z,.58,3.96,2.26,honey)
}

export function sephardi(m: MeshBuilder) {
  // Low interlocking vaults just above the lane. The later exterior
  // cornices, raised roofs and large restored windows have been left off.
  for (const [x,z,w,d,h] of [
    [0,5.51,22.91,7.11,4.97],[-7.68,-3.98,7.56,11.71,4.27],
    [3.78,-.45,15.31,4.83,3.95],[3.78,-6.51,15.31,7.34,4.55]
  ]) {
    house(m,x,z,w,h,d,ashlar,0,2.61)
    const bays = Math.ceil(w/6.5)
    for (let i = 0; i < bays; i++) {
      const dx = (i+.5)*w/bays-w/2
      dome(m,x+dx,h+.23,z,Math.min(d,w/bays)*.455,.96,sand,10,3)
      if (z > 4 || z < -3) {
        m.push(x+dx,0,z,z < 0 ? pi : 0)
        windowBay(m,0,1.95,d*.5+.03,1.18,1.84,true)
        m.pop()
      }
    }
  }
  m.push(-11.55,0,0,-pi/2)
  for (const dz of [-6.15,-3.28,3.61,6.32]) windowBay(m,dz,1.79,.02,1.11,1.86,true)
  windowBay(m,0,0,.06,1.77,2.76,false,timber)
  arch(m,0,1.74,.15,1.81,1.06,.22,.18,chalk,honey,.14)
  m.pop()
  for (const z of [-7.02,-4.12,3.97,6.91]) {
    m.push(11.51,0,z,pi/2)
    windowBay(m,0,2.26,0,1.21,1.73,true)
    m.pop()
  }
}
