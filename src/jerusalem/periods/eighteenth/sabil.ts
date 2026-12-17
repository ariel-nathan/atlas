import type { MeshBuilder, V3 } from '../../../mesh.ts'
import { arch, ashlar, chalk, dome, grey, honey, house, mass, panel, pi, red, roundel,
         sand, shadow, timber, umber, water, windowBay } from './stone.ts'

// The two street rooms are small enough that their windows, grilles,
// mouldings and troughs should be readable in a single close view.
function grille(m: MeshBuilder, x: number, y: number, z: number, width: number, h: number) {
  panel(m,x,y,z,width,h,shadow)
  for (let j = -2; j <= 2; j++) {
    mass(m,x+j*width*.186,y,z+.026,.021,h,.021,grey)
  }
  for (let j = 0; j < 5; j++) {
    mass(m,x,y+(.083+.21*j)*h,z+.043,width,.025,.021,grey)
  }
}

function doors(m: MeshBuilder, x: number, z: number, dir: number) {
  m.push(x,.02,z,dir)
  panel(m,0,0,0,.87,1.91,timber)
  for (const sign of [-1,1]) mass(m,.493*sign,-.05,.017,.12,1.98,.155,chalk)
  for (const k of [-2,-1,0,1,2]) panel(m,k*.162,.02,.012,.011,1.88,umber)
  mass(m,0,1.88,.024,1.17,.189,.16,honey)
  grille(m,0,2.18,.01,.47,.42)
  m.pop()
}

export function shurbaji(m: MeshBuilder) {
  house(m,0,0,4.47,4.16,4.28,ashlar)
  dome(m,0,4.38,0,2.12,.8,sand,14,4)
  doors(m,-2.253,0,-pi/2)
  m.push(0,0,2.162)
  for (const i of [-1,1]) {
    const x = i*.643
    grille(m,x,.83,.026,1.08,1.48)
    for (const end of [-1,1]) {
      for (let j = 0; j < 7; j++) {
        mass(m,x+end*.596,.83+j*.21,.07,.127,.211,.117,j%2 ? chalk : red)
      }
    }
    for (let j = -2; j <= 2; j++) {
      panel(m,x+j*.246,2.3,.11,.247,.174,j%2 ? red : chalk)
    }
    mass(m,x,.686,.136,1.32,.131,.36,chalk)
    for (const k of [-1,1]) mass(m,x+k*.48,.41,.119,.141,.28,.21,honey)
  }
  mass(m,0,.01,.014,2.96,.31,.26,honey)
  arch(m,0,2.34,.144,2.81,1.12,.235,.138,red,chalk,.17,0,12)
  arch(m,0,2.34,.128,3.29,1.36,.093,.105,honey,chalk,.17,0,12)
  for (const side of [-1,1]) mass(m,side*1.58,.24,.081,.33,2.1,.14,chalk)
  mass(m,0,2.56,.052,1.49,.545,.081,honey)
  panel(m,0,2.62,.111,1.36,.41,chalk)
  m.pop()
  house(m,4.42,-.53,4.43,6.57,5.31,honey)
  windowBay(m,4.4,.05,2.148,2.79,3.61,false,timber,.14)
  windowBay(m,4.4,4.41,2.149,1.12,1.48,true)
}

export function khalidi(m: MeshBuilder) {
  // The grille is set back 70 cm behind the outer arch.
  house(m,0,-.35,2.76,3.94,3.12,sand)
  doors(m,-1.398,-.33,-pi/2)
  for (const side of [-1,1]) {
    mass(m,1.17*side,-1.42,1.552,.44,5.36,.72,ashlar)
    grille(m,.421*side,1,1.231,.741,1.03)
    mass(m,.81*side,.71,1.449,.12,.23,.46,chalk)
    for (let j = 0; j < 6; j++) {
      mass(m,side*1.07,.41+j*.31,1.925,.231,.305,.116,[grey,chalk,red][j%3])
    }
    mass(m,side*1.281,.2,1.926,.128,3.56,.16,honey)
    for (let j = 0; j < 7; j++) {
      m.box(side*1.281,.45+j*.316,2.013,.078,.078,.04,ashlar,0,0,pi/4)
    }
  }
  mass(m,0,.05,1.481,1.76,.68,.54,honey)
  mass(m,0,.71,1.733,1.75,.21,.118,chalk)
  panel(m,0,2.089,1.239,1.33,.41,honey)
  arch(m,0,2.27,1.918,1.9,1.13,.237,.71,red,grey,.23,3.94,14)
  arch(m,0,2.27,2.011,2.37,1.37,.121,.141,chalk,honey,.23,0,14)
  for (const t of [-1.04,-.54,.54,1.04]) {
    m.box(1.241*Math.sin(t),2.27+1.424*Math.cos(t)*(1-.23*Math.abs(Math.sin(t))),
      2.022,.087,.087,.021,0x297484,0,0,pi*.25)
  }
  mass(m,0,3.84,1.47,2.95,.29,1.17,chalk)
  house(m,3.76,-.04,4.77,8.28,3.83,ashlar)
  windowBay(m,3.61,.07,1.91,2.35,3.29,false,timber,.16)
  for (const side of [-1,1]) windowBay(m,3.78+side*1.13,5.01,1.902,1.01,1.89,true)
}

// The arc returns past its diameter before it springs off the capital.
function horseshoe(m: MeshBuilder) {
  const p = (i: number, outer: boolean, z: number): V3 => {
    const a = (i/14-.5)*1.159*pi, r = outer ? .669 : .54
    return [r*Math.sin(a),1.86+r*Math.cos(a),z]
  }
  for (let i = 0; i < 14; i++) {
    const a = p(i,false,.73), b = p(i+1,false,.73)
    const c = p(i+1,true,.73), d = p(i,true,.73)
    const e = p(i,false,.52), f = p(i+1,false,.52)
    m.quad(a,b,c,d,i%2 ? chalk : sand)
    m.quad(a,e,f,b,honey)
    m.quad(e,p(i,true,.52),p(i+1,true,.52),f,ashlar)
    if (i && i < 13) {
      m.quad(d,c,[c[0],2.544,.73],[d[0],2.544,.73],sand)
      m.quad(p(i+1,true,.52),p(i,true,.52),[d[0],2.544,.52],[c[0],2.544,.52],ashlar)
    } else m.quad(d,c,p(i+1,true,.52),p(i,true,.52),honey)
  }
}

export function budayri(m: MeshBuilder) {
  mass(m,6.21,-.38,3.45,10.91,.94,8.28,ashlar)
  mass(m,6.21,.56,3.45,10.98,.16,8.32,chalk)
  m.push(5.87,.72,7.26,pi)
  mass(m,0,0,0,2.65,2.68,.54,sand)
  windowBay(m,0,0,.29,1.38,2.31,false,honey,.14)
  mass(m,0,2.63,0,2.86,.18,.71,chalk)
  m.pop()
  for (let i = 0; i < 4; i++) mass(m,.49-i*.32,-.22,5.69,.33,.95-i*.184,2.61,sand)
  mass(m,0,-.21,0,1.63,.32,1.63,honey)
  mass(m,.627,.11,0,.23,2.41,1.37,ashlar)
  for (const dz of [-.61,.61]) {
    for (const dx of [-.61,.61]) {
      m.push(dx,0,dz)
      m.cylinder(0,.215,0,.162,.184,.21,10,chalk)
      m.cylinder(0,.94,0,.119,.129,1.26,10,sand)
      for (let j = 0; j < 4; j++) {
        const y = .42+j*.289
        m.cylinder(0,y,0,.135,.136,.031,10,honey)
        m.push(0,y,0,dz < 0 ? pi : 0)
        if (dz < 0) {
          m.tri([-.082,.04,.135],[.082,.04,.135],[0,.173,.135],honey)
          m.tri([-.061,.202,.135],[0,.13,.135],[.061,.202,.135],chalk)
        } else {
          for (const side of [-1,1]) {
            m.quad([0,.051,.131],[side*.061,.102,.131],[side*.088,.209,.131],[0,.148,.131],chalk)
          }
          panel(m,0,0,.14,.016,.16,honey)
        }
        m.pop()
      }
      m.cylinder(0,1.584,0,.178,.115,.12,8,chalk)
      mass(m,0,1.63,0,.362,.12,.362,honey)
      m.pop()
    }
  }
  for (const yaw of [0,-pi/2,pi]) {
    m.push(0,0,0,yaw)
    horseshoe(m)
    m.pop()
  }
  mass(m,0,2.51,0,1.59,.13,1.59,chalk)
  m.cylinder(0,2.697,0,.741,.758,.14,12,honey)
  dome(m,0,2.76,0,.694,.519,sand,14,5)
  m.push(.089,0,.05,pi/2)
  panel(m,0,1.47,.667,.82,.52,honey)
  panel(m,0,1.511,.676,.74,.43,chalk)
  for (const x of [-.52,.52]) roundel(m,x,1.73,.68,.071,chalk,8)
  m.pop()
  mass(m,-.147,.093,0,.42,.58,.86,honey)
  mass(m,-.147,.67,0,.43,.08,.89,chalk)
  mass(m,-.147,.746,0,.316,.012,.763,water)
}
