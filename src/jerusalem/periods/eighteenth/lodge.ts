import type { MeshBuilder, V3 } from '../../../mesh.ts'
import type { Point } from '../../types.ts'
import { valleyGrade } from './north.ts'
import { arch, ashlar, chalk, dome, face, grey, honey, mass, panel, pi, sand, shadow, timber, umber } from './stone.ts'

// Lu’lu’iyya at Bab al-Amud. See Burgoyne, no. 41, pp. 434–436.
// Local metres east and south of the door. The grade at the door is
// distinct from the inner arch of the gate, across an open forecourt.
export const entrance: Point = [-31.3,-509.9]
const slope = valleyGrade(()=>6)
const datum = slope(...entrance)
function ease(t: number) {
  const a = Math.max(0,Math.min(1,t))
  return a*a*(3-2*a)
}

// Follow the descending lane up to the property line. Inside, put the
// court on a terrace above the five entrance steps. The east and south
// edges of the terrace fall away behind the enclosure walls.
export function lodgeFooting(x: number,z: number) {
  const base = slope(entrance[0]+x,entrance[1]+z)-datum
  const porch = ease((x+5)/4)*ease((10-x)/5)*ease((8-Math.abs(z))/5)
  const outer = (1-porch)*base
  const west = Math.max(4,4+.448*(z-6))
  const south = 27.2-.245*Math.max(0,x-12)
  const terrace = ease((x-west)/5.9)*ease((south-z)/6.3)
    *ease((z+8+.14*x)/6.2)*ease((44-x+.18*z)/6)
  return outer+(.86-outer)*terrace
}

function line(m: MeshBuilder, a: Point,b: Point, make: (length:number)=>void) {
  const dx=b[0]-a[0], dz=b[1]-a[1]
  m.push((a[0]+b[0])/2,0,(a[1]+b[1])/2,Math.atan2(-dz,dx))
  make(Math.hypot(dx,dz))
  m.pop()
}

function fence(m: MeshBuilder, a: Point,b: Point, y: number,d=.61, tone=ashlar) {
  const bottom = Math.min(lodgeFooting(...a),lodgeFooting(...b),y-1)-1.65
  line(m,a,b,w=>{
    mass(m,0,bottom,0,w+.26,y-bottom,d,tone)
    mass(m,0,y-.025,0,w+.31,.17,d+.115,chalk)
  })
}

function tree(m: MeshBuilder,x: number,z: number,scale: number) {
  m.push(x,lodgeFooting(x,z),z)
  const old=m.material
  m.material=0
  m.cylinder(0,1.05*scale,0,.146*scale,.30*scale,4*scale,6,umber)
  for(let i=0;i<4;i++) {
    m.push(0,0,0,i*1.605)
    const y=scale*(3.51+.39*i)
    m.beam([0,1.52*scale,0],[0,y,1.37*scale],.194*scale,timber)
    m.sphere(0,y,1.19*scale,1.62*scale,1.42*scale,1.71*scale,
      [0x606b37,0x88864b,0x798041,0x66763b][i],6)
    m.pop()
  }
  m.pop()
  m.material=old
}

// Rectangular lights with hood, jambs and inset grille or wood shutter.
function light(m: MeshBuilder,x: number,y: number,z: number,w=.73,h=1.23,grille=true) {
  panel(m,x,y,z,w,h,grille?shadow:timber)
  for(const t of [-1,1]) panel(m,x+t*(w+.1)/2,y,z+.004,.106,h,ashlar)
  mass(m,x,y+h,z,w+.32,.16,.18,sand)
  mass(m,x,y-.12,z,w+.245,.12,.23,honey)
  for(const t of [-.29,0,.29])panel(m,x+w*t,y,z+.024,.028,h,grille?grey:shadow)
  for(const t of [.3,.69])panel(m,x,y+t*h,z+.029,w,.035,grille?grey:honey)
}

function doorway(m: MeshBuilder,x: number,y: number,z: number,span=1.24) {
  face(m,x,y,z,span,1.85,.57,shadow,.22)
  arch(m,x,y+1.85,z+.064,span,.57,.193,.071,sand,honey,.22,0,8)
  for(const side of [-1,1]) {
    mass(m,x+side*(span+.193)/2,y-.38,z,.193,2.23,.14,sand)
    panel(m,x+side*.24*span,y+.01,z+.016,span*.46,1.78,span>1.35?timber:umber)
    panel(m,x+side*.24*span,y+.026,z+.019,.017,1.75,shadow)
    for(const t of [.26,1.38])panel(m,x+side*.24*span,y+t,z+.023,span*.455,.068,shadow)
  }
}

// A rib on each half of every portal stone, turning into the soffit.
// The later panel above the lintel is omitted.
function ribs(m: MeshBuilder) {
  const pt = (i: number,r: number,z: number): V3 => {
    const a=pi*(i/40-.5), s=Math.sin(a)
    return [(1.385+r)*s,2.93+(1.58+r)*Math.cos(a)*(1-.19*Math.abs(s)),z]
  }
  for(let i=0;i<40;i++) {
    const a=pt(i,0,.003),b=pt(i+.5,0,.056),c=pt(i+1,0,.003)
    const d=pt(i,.248,.003),e=pt(i+.5,.248,.056),f=pt(i+1,.248,.003)
    m.quad(a,b,e,d,chalk)
    m.quad(b,c,f,e,honey)
    m.quad(a,pt(i,0,-1.385),pt(i+.5,-.055,-1.385),b,sand)
    m.quad(b,pt(i+.5,-.055,-1.385),pt(i+1,0,-1.385),c,honey)
  }
}

function porch(m: MeshBuilder) {
  m.push(0,0,0,-pi/2-.184)
  const crown=5.12
  for (const t of [-1,1]) {
    mass(m,1.69*t,-1.26,-.7,.61,crown+1.26,1.4,ashlar)
    mass(m,1.07*t,-.65,-.67,.57,1.09,1.18,honey)
    mass(m,1.07*t,.416,-.67,.595,.12,1.23,chalk)
    mass(m,1.36*t,-1.13,-1.934,1.18,crown+1.13,1.07,sand)
    for(let i=0;i<6;i++)panel(m,t*1.561,.497*i,.016,.323,.483,i%2?sand:honey)
  }
  mass(m,0,2.38,-1.934,1.54,crown-2.38,1.07,ashlar)
  mass(m,0,2.36,-1.365,2.32,.32,.13,chalk)
  arch(m,0,2.93,0,2.77,1.58,.258,1.4,ashlar,sand,.19,crown,20)
  ribs(m)
  mass(m,0,crown,-1.235,4.13,.19,2.59,chalk)
  for(let i=0;i<5;i++) {
    const h=.18*(i+1)
    mass(m,0,-.53,-2.61-i*.40,1.97,.53+h,.40,i%2?sand:chalk)
  }
  mass(m,0,-.32,-8.99,2.06,1.22,9.16,sand)
  // A lateral landing serves the chamber door in the court.
  mass(m,2.82,-1.18,-9.38,3.59,2.08,2.54,sand)
  for(const t of [-1,1])mass(m,t*.985,-.81,-3.44,.22,1.96,2.1,honey)
  // Low, paired caps indicate the two vaults of the older tomb.
  mass(m,4.238,-1.5,-4.07,4.91,6.36,8.14,ashlar)
  mass(m,4.238,4.86,-4.07,5.11,.29,8.34,sand)
  for(const d of [-2.13,-6.02])dome(m,4.238,5.09,d,1.83,.55,0xbda98a,10,3)
  light(m,4.19,1.05,.025,1.01,1.45)
  m.push(1.782,0,0,-pi/2)
  light(m,-3.74,1.42,.012,.83,1.13)
  light(m,-6.13,1.42,.012,.83,1.13)
  m.pop()
  m.push(3.78,0,-8.14,pi)
  doorway(m,0,.94,.033,1.04)
  m.pop()
  m.pop()
}

function courtyard(m: MeshBuilder) {
  fence(m,[2.11,-1.54],[7.5,-1.24],2.64,.7)
  fence(m,[7.5,-1.24],[27.85,-4.35],3.12,.76)
  fence(m,[33.4,9.01],[35.81,17.81],3.24,.8)
  fence(m,[35.81,17.81],[24.8,22.24],2.83,.68)
  fence(m,[24.8,22.24],[10.64,25.33],2.67,.72)
  fence(m,[10.64,25.33],[9.45,15.57],2.38,.77)
  fence(m,[9.45,15.57],[9.25,6.59],2.54,.75)
  fence(m,[9.25,6.59],[7.01,6.41],2.71,.73)
  // A square curb at the court cistern and paving beside the trees.
  mass(m,25.6,.26,12.7,.74,1.23,.74,ashlar)
  mass(m,25.6,1.49,12.7,.87,.13,.87,chalk)
  mass(m,25.6,1.62,12.7,.51,.04,.51,shadow)
  tree(m,11.17,.31,.81)
  tree(m,17.61,-.27,1.06)
  tree(m,22.73,-1.19,.89)
  mass(m,19.09,.53,3.6,10.95,.382,4.1,sand,-.114)
  for (let j=0;j<6;j++) {
    mass(m,15.15+j*1.55,.54,1.38+j*.17,1.52,.57,.25,honey,-.114)
  }
}

// Two parallel, barrel-vaulted chambers behind the Ottoman front.
// The date of the paired doors and the outer roof finish are uncertain.
function eastRooms(m: MeshBuilder) {
  line(m,[27.61,-4.08],[33.49,9.09],w=>{
    mass(m,0,-1.28,-5.01,w,7.03,10.02,ashlar)
    mass(m,0,5.75,-5.01,w+.15,.22,10.18,sand)
    for (const t of [-1,1]) {
      const x=t*w*.25
      doorway(m,x,.89,.031,1.32)
      for(const j of [-1,1])light(m,x+2.02*j,1.93,.036,.77,1.38)
      mass(m,x,4.14,.023,1.08,.55,.08,honey)
      panel(m,x,4.21,.066,.91,.41,ashlar)
      const pt=(i:number,z:number):V3=>[x+2.91*Math.sin(pi*(i/10-.5)),
        5.967+1.01*Math.sin(pi*i/10),z]
      for(let i=0;i<10;i++) {
        m.quad(pt(i,-.58),pt(i+1,-.58),pt(i+1,-9.5),pt(i,-9.5),0xbfa888)
        m.tri([x,5.967,-.58],pt(i+1,-.58),pt(i,-.58),sand)
        m.tri([x,5.967,-9.5],pt(i,-9.5),pt(i+1,-9.5),ashlar)
      }
    }
    mass(m,0,5.94,-.13,w+.04,.46,.37,ashlar)
    mass(m,0,6.39,-.13,w+.13,.13,.48,chalk)
  })
}

// Parcel corners turn with the street and neighboring roofs.
function range(m: MeshBuilder, parcel: Point[], base: number, top: number) {
  const at=(i:number,y:number):V3=>[parcel[i][0],y,parcel[i][1]]
  for (let i=0;i<4;i++) {
    const j=(i+1)%4
    m.quad(at(i,base),at(i,top),at(j,top),at(j,base),i===3?ashlar:sand)
    line(m,parcel[i],parcel[j],w=>mass(m,0,top-.02,0,w+.22,.34,.33,honey))
  }
  m.quad(at(3,top),at(2,top),at(1,top),at(0,top),sand)
}

// A house beside the tomb and lower frontage down to the fork.
// Only the relative order at the head is documented in 1555.
function houseByDoor(m: MeshBuilder) {
  const corner: Point = [-1.51,7.61], end: Point = [4.94,15.31]
  range(m,[corner,[8.95,8.36],[9.25,15.31],end],-2.98,3.63)
  line(m,corner,end,w=>{
    doorway(m,-.32,-.76,.044,1.49)
    mass(m,-.32,-1.67,.21,1.83,.91,.56,sand)
    mass(m,-.32,-1.67,.65,1.97,.735,.37,honey)
    light(m,2.97,1.03,.049)
    light(m,-2.64,1.21,.049)
    mass(m,0,3.455,.046,w+.11,.15,.22,chalk)
  })
  const a: Point = [.45,9.64], b: Point = [4.31,14.32]
  range(m,[a,[7.85,9.13],[8.19,14.31],b],3.57,7.43)
  line(m,a,b,()=>{
    for(const t of [-1,1])light(m,1.14*t,4.71,.038,1.05,1.54,false)
  })
}

function room(m: MeshBuilder,a: Point,b: Point,depth: number,height: number,tint: number,
              door=0,upper=false) {
  const y=lodgeFooting((a[0]+b[0])/2,(a[1]+b[1])/2)
  line(m,a,b,w=>{
    mass(m,0,y-3.02,-depth/2,w,height+3.02,depth,tint)
    mass(m,0,y+height-.18,-depth/2,w+.15,.22,depth+.14,honey)
    mass(m,0,y+height+.04,-depth/2,w-.14,.107,depth-.12,chalk)
    mass(m,0,y+height+.08,-.21,w-.08,.38,.39,tint)
    doorway(m,door,y+.17,.046,1.41)
    mass(m,door,y-.73,.191,1.81,.9,.51,sand)
    // The upper windows sit behind a projecting stone sill.
    if(upper) {
      mass(m,0,y+4.52,.045,w*.64,.15,.43,chalk)
      for(const t of [-1,0,1])mass(m,t*w*.24,y+4.26,.04,.19,.27,.29,honey)
    } else {
      for(const t of [-1,1]) mass(m,t*1.21,y+height-.55,.074,.28,.33,.33,sand)
    }
    for(const t of [-1,1]) {
      if (w>6.3) light(m,t*(w*.326),y+1.61,.023,.74,.93)
      if(upper)light(m,t*w*.176,y+4.78,.024,.97,1.61,false)
      m.push(w*t/2,0,-depth/2,t*pi/2)
      if(upper)light(m,0,y+4.81,.023,.73,1.39)
      else panel(m,0,y+2.51,.022,.34,.46,shadow)
      m.pop()
    }
  })
}

function street(m: MeshBuilder) {
  houseByDoor(m)
  fence(m,[5.31,15.71],[9.22,24.6],2.46,.72)
  fence(m,[9.21,24.59],[10.59,25.31],2.46,.7)
  line(m,[5.31,15.71],[9.22,24.6],()=>{
    doorway(m,0,-1.78,.412,1.18)
    mass(m,0,-2.62,.57,1.55,.84,.54,sand)
    light(m,2.74,.57,.392,.71,.94)
  })
  room(m,[10.63,27.16],[13.14,33.16],7.17,7.42,sand,0,true)
  room(m,[13.26,33.85],[14.47,39.27],7.22,4.43,ashlar,.24)
  // At the mouth of the side lane the plot tapers to the east.
  const a: Point = [15.42,46.73], b: Point = [25.53,40.01]
  range(m,[a,[14.42,40.06],[22.92,38.29],b],-6.8,.89)
  line(m,a,b,w=>{
    doorway(m,.84,-3.97,.033,1.38)
    mass(m,.84,-5.26,.19,1.8,1.29,.54,chalk)
    for(const t of [-1,1]) light(m,t*.313*w,-2.57,.034,.84,1.08)
  })
  // The uncertain western court stays low against the gate.
  fence(m,[-13.47,9.36],[-25.41,10.04],2.92,.7)
  fence(m,[-25.41,10.04],[-23.21,21.27],3.54,.66)
  fence(m,[-13.47,9.36],[-8.91,14.85],2.16,.72)
  fence(m,[-7.64,16.47],[-4.23,20.56],1.47,.72)
  fence(m,[-4.23,20.56],[-23.21,21.27],2.61,.67)
  tree(m,-14.36,13.31,1.07)
  room(m,[-16.15,19.49],[-16.79,14.39],5.33,3.23,ashlar)
  dome(m,-19.11,lodgeFooting(-16.47,16.94)+3.34,17.27,2.26,.79,sand,10,4)
  room(m,[-1.42,27.55],[-4.36,21.67],10.24,5.22,sand)
  room(m,[2.37,35.82],[-1.11,28.39],8.06,7.59,ashlar,.25,true)
  room(m,[4.37,43.76],[2.91,37.79],10.61,5.04,honey,-.2)
  fence(m,[4.79,44.13],[6.08,48.33],-1.28,.69)
  fence(m,[6.08,48.33],[-6.97,48.06],-1.18,.67)
}

// Smaller walls lead away from the inner court. A short western lane
// runs behind the frontage. The 1854 photograph shows the lower roofs,
// enclosed plots and trees, without fixing the earlier boundaries.
function margins(m: MeshBuilder) {
  fence(m,[-28.85,7.31],[-40.69,12.92],4.69,.88)
  fence(m,[-40.69,12.92],[-43.8,22.14],5.49,.83)
  fence(m,[-43.8,22.14],[-32.11,25.78],5.63,.79)
  fence(m,[-32.11,25.78],[-30.96,19.22],4.73,.76)
  fence(m,[-30.53,16.81],[-28.85,7.31],4.26,.76)
  tree(m,-35.22,16.07,1.13)
  tree(m,-40.16,20.07,.84)
  // The two sides of the public passage into the lodge.
  fence(m,[-1.21,-4.43],[-3.14,-10.42],2.97,.72)
  fence(m,[-3.14,-10.42],[5.67,-13.77],3.91,.88)
  fence(m,[5.67,-13.77],[8.59,-2.27],3.53,.75)
  tree(m,1.24,-6.35,1.05)
  // Articulate the returns at the entrances to the gardens.
  for(const [x,z] of [[-13.51,9.79],[-8.86,15.09],[-7.67,16.73]]) {
    const y=lodgeFooting(x,z)
    mass(m,x,y-.75,z,.79,2.64,.79,honey)
    mass(m,x,y+1.87,z,.95,.15,.95,chalk)
  }
}

export function lodge(m: MeshBuilder) {
  porch(m)
  courtyard(m)
  eastRooms(m)
  street(m)
  margins(m)
}
