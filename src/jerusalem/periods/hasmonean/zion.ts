import type { MeshBuilder } from '../../../mesh.ts'
import { ash, base, block, chalk, cream } from './craft.ts'
import { zion } from './places.ts'

// The section is placed at the published excavation control. Only short
// lengths survive here. The long faces and their connection are inferred.
export function zionGrade(dx: number,dz: number) {
  const [x,z] = zion.local(dx,dz)
  const cross = Math.sign(z)*Math.max(0,Math.abs(z)-2.4)
  return -.022*x-.385*cross
}

function stonework(m: MeshBuilder,length: number,rise: number,first: number,last: number,
  height: number,pitch: number) {
  for (let j=first; j<=last; j++) {
    const n = Math.round(length/pitch)+(j%2)
    for (let i=0; i<n; i++) {
      const k = Math.abs(i*19-j*73)
      const unit = length/n
      const x = (i+.5)*unit-.5*length
      const y = rise-(j+.5)*height
      const c = k%5===1 ? cream : k%7===0 ? 0xbda581 : ash
      // A flush dressed face and the small raised centre are separate.
      const w = unit*.5-.014,h = height*.5-.012
      m.quad([x-w,y-h,.013],[x+w,y-h,.013],[x+w,y+h,.013],[x-w,y+h,.013],c)
      if (j<last-1) block(m,x,y,.038,2*w-.159,2*h-.141,.114+.051*Math.cos(k),
        k%4===0 ? 0xb8a283 : k%3===1 ? 0xd1bb9b : 0xc2ac8a)
    }
  }
}

export function southWall(m: MeshBuilder) {
  block(m,0,1.38,0,36.02,12.29,4.8,base)
  block(m,0,7.625,0,36.07,.3,4.96,cream)
  for (const s of [-1,1]) {
    const length = s>0 ? 13.4 : 12.9
    m.push(s*(18-length/2),0,2.4)
    stonework(m,length,7.5,0,18,.5,.811)
    m.pop()
  }
  block(m,-.25,1.26,2.27,9.7,16.1,8.47,base)
  block(m,-.25,9.49,2.27,10.01,.44,8.71,cream)
  m.push(-.25,0,6.51)
  stonework(m,9.7,9.3,0,23,.55,.886)
  m.pop()
  for (const s of [-1,1]) {
    m.push(-.25+s*4.85,0,4.46,s*Math.PI/2)
    stonework(m,4.13,9.3,0,23,.55,.84)
    m.pop()
  }
  // On the descent a stepped shelf has been worked into the bedrock.
  for (let j=0; j<7; j++) {
    for (let i=0; i<6; i++) {
      const x = -17.1+2.21*i, z = 3.7+2.11*j
      const top = .52-.82*j+.31*Math.cos(i*3+j*5)
      block(m,x,top-1.69,z,2.235,3.38,2.14,(i+j)%3===1 ? ash : 0xb69d7c)
      if (i+j===4 || (i+j*7)%5===1)
        block(m,x-.21,top+.22,z,1.63,.44,1.74,(i+j)%4 ? chalk : cream)
    }
  }
  for (let i=0; i<66; i++) {
    const x = 8.94+8.47*Math.sin(1.6*i), z = 8.93+3.58*Math.sin(i*2.71)
    const top = -x*.022-(z-2.4)*.385
    m.box(x,top+.07,z,.53+.38*Math.cos(i),.54,.46,
      i%4 ? ash : base,.41*i,.33*Math.cos(i),.24*Math.sin(i))
  }
}
