import type { MeshBuilder } from '../../../mesh.ts'
import { ash, awning, base, beam, block, chalk, cream, doorway, dust, east, earth, gallery,
  house, jar, leaf, panel, red, rust, shade, sheet, steps, tree, umber, well, white } from './craft.ts'

/** High court on the northern scarp. Josephus describes a square plan here. */
export function northCourt(m: MeshBuilder) {
  for (let j=0; j<4; j++) {
    const w = 49.7-.67*j
    block(m,0,1.51*j-2.85,0,w,8.25,w,j===1 ? base : ash)
  }
  block(m,0,5.97,0,47.83,.79,47.83,chalk)
  sheet(m,0,6.39,0,47.49,47.49,dust)
  for (let i=0; i<4; i++) {
    m.push(0,6.4,0,east*i)
    const height = i===2 ? 11.61 : 8.46
    const wall = i===2 ? chalk : cream
    block(m,0,height/2,18.64,46.61,height,9.41,wall)
    m.box(0,height+.04,18.64,46.87,.39,9.84,ash)
    sheet(m,0,height+.256,18.64,46.26,9.13,dust)
    if (i===0) {
      doorway(m,0,.09,23.35,4.85,5.54,true)
      block(m,0,6.22,23.51,7.84,.68,1.25,chalk)
      steps(m,0,.08,23.36,8.76,24,.27,.51,-7.32)
    }
    for (let k=-3; k<=3; k++)
      if ((i || k) && Math.abs(k)<3) leaf(m,k*5.74,height-3.46,23.35,1.45,1.98)
    block(m,0,height+.33,23,46.72,.73,.65,chalk)
    m.push(0,0,13.94,Math.PI)
    for (let k=-2; k<=2; k++) doorway(m,k*5.48,.08,0,1.56,3.14,k%2===0)
    m.pop()
    block(m,18.49,height*.35,18.49,9.98,height*.71+5.74,9.98,ash)
    for (const x of [16.64,20.18]) {
      leaf(m,x,height*.705-.3,23.49,1.21,1.38)
      m.push(23.49,0,x,east)
      leaf(m,0,height*.705-.3,0,1.21,1.38)
      m.pop()
    }
    block(m,18.49,height*.705+2.72,18.49,10.67,.59,10.67,chalk)
    m.pop()
  }
  well(m,6,6.42,1)
  m.push(0,6.41,-9.37)
  gallery(m,0,0,0,26,6,5.53,.48)
  m.box(0,6.41,-2.54,27.7,.54,6.1,cream)
  m.pop()
}

/** Retain the rough projecting centres of the individual large blocks.
 * The western line turns at the high northwestern corner. */
function margin(m: MeshBuilder,length: number,top: number) {
  block(m,0,(top-4)*.5,0,length,top+4,5,base)
  block(m,0,top+.15,0,length+.14,.41,5.27,cream)
  for (let j=0; j<11; j++) {
    const pitch = length/(Math.round(length/2.19)+(j%3===0 ? 1 : 0))
    for (let i=0; i<Math.round(length/pitch); i++) {
      const x = (i+.5)*pitch-length/2, y = top-.59-.96*j
      const h = .91
      const v = 2.53+.024*Math.sin(i*9+j)
      m.box(x,y,v,pitch-.05,h,.18,(i+j)%3===0 ? cream : ash)
      block(m,x,y,v+.083,pitch-.38,h-.23,.21,(i+2*j)%3===1 ? base : ash)
    }
  }
}

export function westernCorner(m: MeshBuilder) {
  m.push(-5,0,0,-east)
  margin(m,54,10.07)
  m.pop()
  m.push(19.51,0,-24.49,Math.PI)
  margin(m,44.17,10.07)
  m.pop()
  block(m,-6,3.74,-24.47,17.7,19.57,17.7,ash)
  m.push(-6,0,-24.47)
  for (let k=0; k<4; k++) {
    m.push(0,0,0,k*east)
    block(m,0,13.68,8.67,17.96,.49,1.02,chalk)
    const courses = k===2 || k===3 ? 14 : 4
    for (let j=0; j<courses; j++) {
      for (let i=0; i<8; i++) {
        const x = (i-3.5)*2.2, y = 12.91-j
        m.box(x,y,8.87,2.11,.94,.19,cream)
        block(m,x,y,8.98,1.78,.69,.21,(i+2*j)%5 ? ash : base)
      }
    }
    m.pop()
  }
  sheet(m,0,13.56,0,16.91,16.91,dust)
  m.pop()
  house(m,11,.34,-8,13.2,8.98,4.1,.035)
  house(m,24,.28,-8.48,11.14,9.3,3.96,-.09,cream,true)
  sheet(m,12.5,.15,6,16.24,13.11,dust)
  awning(m,7,.18,.81,5.9,3.27)
  tree(m,22,.12,11,1)
  well(m,8,.16,9)
}

/** The Jericho precedent only guides the proportions of the central space. */
export function highHouse(m: MeshBuilder) {
  m.push(0,0,0,east)
  block(m,0,-3.18,0,49.41,8.24,40.1,base)
  block(m,0,1,0,49.92,.69,40.49,chalk)
  sheet(m,0,1.39,0,49.31,40.23,0xc6aa87)
  sheet(m,0,1.43,0,25,18,0xe3cfad)
  for (const s of [-1,1]) {
    sheet(m,12.14*s,1.46,0,.31,17.78,red)
    sheet(m,0,1.46,8.63*s,24.61,.31,red)
    m.push(18.21*s,1.41,0,-east*s)
    // Raised plaster panels in the two wings facing the court.
    block(m,0,3.22,0,29.1,6.47,11.42,cream)
    block(m,0,6.5,0,29.61,.56,11.97,chalk)
    sheet(m,0,6.82,0,28.7,11.41,dust)
    for (const k of [-2,-1,0,1,2]) {
      const x = k*5.55
      if (k%2) doorway(m,x,.04,5.76,2.38,3.71,true)
      else {
        panel(m,x,.38,5.79,4.11,4.97,rust)
        panel(m,x,.74,5.81,3.38,4.24,white)
        panel(m,x,1.02,5.84,3,3.6,0xc49676)
      }
    }
    m.push(0,0,0,Math.PI)
    for (let i=-3; i<=3; i++)
      leaf(m,i*4.11,3.47,5.74,1.03,1.54)
    m.pop()
    m.pop()
    leaf(m,s*22.25,4.21,14.58,1.42,1.83)
  }
  block(m,0,6.56,-14.23,24.98,10.42,10.46,cream)
  m.box(0,11.77,-14.23,25.51,.61,11.09,chalk)
  sheet(m,0,12.12,-14.24,24.67,10.54,dust)
  doorway(m,0,1.54,-8.98,4.11,5.32,true)
  gallery(m,0,1.42,-6.07,5.81,1,5.84,.72,true)
  m.box(0,9.1,-7.47,8.48,.52,3.99,cream)
  for (const i of [-2,-1,1,2]) leaf(m,i*5.27,6.48,-8.95,1.46,2.16)
  // An unroofed terrace looks down the hill towards the precinct.
  m.box(0,1.86,19.86,49.12,.83,.56,ash)
  block(m,0,2.38,19.86,49.63,.29,.73,cream)
  for (const s of [-1,1]) {
    house(m,17.17*s,1.42,16.85,7.76,4.51,4.13,0,ash,true)
    gallery(m,s*6.11,1.43,14.17,8.26,2,5.06,.46)
    gallery(m,s*6.11,1.43,18.44,8.26,2,4.31,.46,true)
    m.box(s*6.11,7.45,16.31,9.72,.47,5.37,cream)
    sheet(m,s*6.11,7.71,16.31,9.36,5.01,dust)
    m.push(s*24.66,1.36,-.45,s*east)
    steps(m,0,.03,0,4.73,8,.17,.51,-3.84)
    m.pop()
  }
  m.pop()
}

/** Broken courtyards on the western ridge. W124 gives only a short wall line. */
export function newQuarter(m: MeshBuilder) {
  for (const [x,z,w,d,yaw,k] of [[-14,-9.81,14,13,-.08,0],[6.1,-11,17,15,0,1],
    [15.5,10,15,14,.019,2],[-7.47,10.61,16.4,13.49,-.015,3]]) {
    m.push(x,0,z,yaw)
    const h = 3.49+.19*k
    sheet(m,0,.12,0,w,d,k%2 ? 0xb89872 : dust)
    house(m,0,.13,-d/2+2.31,w,4.62,h,0,ash,k%2===0)
    house(m,-w*.5+2.23,.13,2.19,d-4.79,4.46,k===1 ? 6.39 : h+.51,east,cream)
    block(m,w*.5-.35,.66,2.3,.6,1.32,d-4.61,ash)
    for (const s of [-1,1]) block(m,(w*.25+.57)*s,.58,d*.5,w*.5-1.19,1.38,.56,base)
    if (k%2) {
      tree(m,2.22,.17,2,k,.73)
      well(m,-1.29,.18,-.46)
    } else {
      awning(m,w*.2,.14,0,4.65,3.11,.04)
      for (let j=0; j<5; j++) jar(m,w*.2-1.69+j*.84,.15,0,.77,j%2 ? rust : earth)
    }
    m.pop()
  }
  block(m,0,.77,0,2.2,1.65,1.1,base)
  for (let k=0; k<5; k++)
    for (let j=0; j<3; j++)
      m.box(-.726+.72*j,.17+.32*k,.57,.68,.294,.15,(j+k)%2 ? ash : cream)
}

export function fills(m: MeshBuilder) {
  // Tilt the runs to the southeast. The former building is covered.
  for (let i=0; i<5; i++) {
    const z = i*6.28-12.56, top = 2.38-.93*i
    m.box(0,top-3.93,z,30.5,7.86,6.28,i%2 ? earth : 0xb6936d)
    block(m,0,top-.48,z+2.8,30.71,1.21,.74,base)
    for (let j=0; j<24; j++) {
      const x = Math.sin(j*3.73)*14.6, u = z+2.18*Math.sin(4.3*j+i)
      m.box(x,top+.06,u,.14+.24*Math.abs(Math.sin(j)),.13,.21,
        j%4===1 ? rust : j%4 ? ash : earth,j)
    }
    if (i===2 || i===0) {
      for (const k of [-1,1]) {
        m.push(k*5.7,top,z)
        m.cylinder(0,.046,0,1.84,1.97,.16,11,0x645041)
        m.cylinder(0,.64,0,.71,1.15,1.13,10,rust)
        m.cylinder(0,1.23,0,.76,.75,.15,10,earth)
        m.cylinder(0,1.31,0,.54,.57,.06,10,shade)
        jar(m,1.69,.13,.32,.88)
        m.pop()
      }
    }
  }
  block(m,-9,3.19,-12,10.92,1.66,1.11,ash)
  for (let i=0; i<11; i++)
    m.box(-14+i,3.83,-11.4,.96,.53,.32,i%3===1 ? base : ash,.05*Math.sin(i))
  awning(m,9.84,2.4,-12.6,6.4,4.38)
  m.box(9.92,3.11,-13.44,5.74,.24,1.18,beam)
  for (const k of [-1,1]) m.box(9.92+2.28*k,2.73,-13.44,.41,.72,1,umber)
}

export function fillGrade(dx: number,dz: number) {
  return -.148*Math.max(-15,Math.min(15,dx*Math.sin(.16)+dz*Math.cos(.16)))
}
