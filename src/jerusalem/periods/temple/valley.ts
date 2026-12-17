import { ash, chamber, east, front, lime, paving, plinth, row, sand, shadow, stonework,
  trim, wood } from './stone.ts'

export const valley = { lon: 35.23459, lat: 31.77219 }
export const ledge = { lon: 35.23323, lat: 31.77999 }
export const grade = .103

// Measure down the same rotated axis used for the sixteen five-metre beds.
const fall = (i: number) => i*.57+.026*Math.max(i-10,0)**2
export function ascentGrade(east: number, south: number) {
  const along = east*Math.sin(grade)+south*Math.cos(grade)
  // Hold the last bed level where the path continues down the valley.
  return fall(8)-fall(Math.max(0,Math.min(15,8+along/5)))
}

/** One stretch of the Tyropoeon ascent, with bare fill between runs of flags. */
export const ascent = stonework(m => {
  m.push(0,0,0,grade)
  for (let i=0; i<16; i++) {
    const z = -37.5+i*5
    const y = 5.1-fall(i)
    m.box(0,y-4.17,z,9.47,8,5,sand)
    for (let j=0; j<4; j++) {
      // The advancing edges are interpretive. Only the corridor is continuous.
      const complete = (i<5 || i>12) && (j<2 || i<3)
      if (!complete && (i*3+j)%5!==0) continue
      m.box(-2.8+1.87*j,y-.16,z-1.22,1.83,.37,2.48,i%2===0 ? trim : paving)
      if (complete) m.box(-2.8+1.87*j,y-.30,z+1.26,1.83,.37,2.42,ash)
    }
    for (const side of [-1,1]) {
      m.box(3.96*side,y,z,.46,.51,5,plinth)
      m.box(4.48*side,y-.1,z,.57,.42,4.98,paving)
    }
    if (i%2===1) {
      for (const sign of [-1,1]) {
        if (sign===1 && i===7 || sign===-1 && i===11) continue
        m.push(10.56*sign,y-.18,z-2.5,-east*sign)
        const h = (sign>0 ? 10.2 : 7.21)+(i%3)*1.34
        chamber(m,0,-2.8,0,9.85,h,11.58,sign>0 ? trim : ash)
        front(m,0,.18,5.83,3.03,3.08,wood)
        front(m,0,.18,5.88,2.57,2.9,shadow)
        m.box(0,3.39,5.97,3.83,.42,.54,lime)
        for (const u of [-3.13,3.13]) {
          front(m,u,1.64,5.82,1.17,1.41,shadow)
          m.box(u,1.6,5.94,1.42,.15,.37,trim)
        }
        if (sign>0) {
          for (const u of [-2.12,0,2.12]) front(m,u,5.29,5.84,1.14,1.55,shadow)
          m.box(0,4.67,6.29,8.08,.31,1.54,wood)
        }
        // Small upper rooms and timber shades vary the stepped roofline.
        if ((i+sign)%4===0) {
          chamber(m,sign*.88,h-2.45,-2.85,5.15,2.3,4.63,paving)
          front(m,sign*.88,h-2.29,-.49,1.35,1.94,wood)
        } else {
          for (const side of [-1,1]) {
            for (const u of [-1,1]) m.box(2.87*side,h-1.74,1.73*u,.18,2.14,.18,wood)
            m.box(2.87*side,h-.62,0,.22,.18,4.41,wood)
          }
          for (let k=-3; k<=3; k++) m.box(0,h-.47,k*.62,6.51,.16,.26,wood)
        }
        for (const r of [-1,1]) {
          m.push(4.94*r,0,0,east*r)
          for (const u of [-3,0,3]) front(m,u,h-5,.02,1.13,1.47,plinth)
          m.pop()
        }
        m.pop()
      }
    }
  }
  for (let i=0; i<4; i++) {
    for (let k=0; k<3-i%2; k++) m.box(2,1.63-i*.57+k*.24,-7+5*i,2.11,.24,1.27,trim,.07*i)
  }
  m.pop()
})

/** Exterior skyline at the northwestern rock scarp. Sizes and roofline are approximate. */
export const northernRock = stonework(m => {
  m.push(0,0,0,.14)
  m.box(0,-.84,0,61.6,15,49.6,plinth)
  m.box(0,6.93,0,61.88,.66,50.22,paving)
  for (const sign of [-1,1]) {
    chamber(m,24*sign,7.21,0,11.93,13.1,46.1,trim)
    chamber(m,0,7.21,18*sign,36.1,12.69,10.04,ash)
    for (let i=-4; i<=4; i++) {
      m.push(0,0,0,sign===1 ? 0 : Math.PI)
      front(m,i*3.82,15.36,23.09,1.44,2.78,shadow)
      m.pop()
    }
    for (const k of [-1,1]) {
      const h = sign===1 && k===1 ? 27 : 18.76
      chamber(m,24*sign,7.1,18*k,13.15,h,13.21,trim)
      m.box(24*sign,h+6.52,18*k,13.95,.82,14.01,lime)
      for (let j=0; j<4; j++) {
        m.push(24*sign,7.1,18*k,j*east)
        for (const u of [-3,0,3]) front(m,u,h-5,6.66,1.34,2.69,plinth)
        m.pop()
      }
    }
    m.push(0,7.18,9.33*sign)
    row(m,0,0,35.13,9,6.34,.45)
    m.box(0,6.54,1.5*sign,36.12,.65,4.93,lime)
    m.pop()
  }
  m.pop()
})
