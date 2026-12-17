import type { MeshBuilder } from '../../../mesh.ts'
import { apse, arch, base, c, loggia, lozenge, opening, right, roof, rosette, roundel, shaft, shell, sides, stone } from './stone.ts'

interface Hall {
  width:number
  length:number
  nave:number
  height:number
  bays:number
  roofColor:number
  external?:number
  grand?:boolean
}

/** The entrance faces local +z. The aisle roofs rise against a tall, separate clerestory. */
function basilica(m:MeshBuilder,{width:w,length:d,nave:n,height:h,bays,roofColor:skin,external,grand}:Hall) {
  const side=h*.54, pitch=side*.25, a=(w-n)/2, radius=Math.min(1.85,n*.105)
  const trim=skin===c.lead?c.zinc:c.ridge
  // Aisles and nave overlap slightly along their spring. The upper hall
  // steps forward to give its three front doors distinct depth.
  stone(m,0,side/2,0,w,side,d)
  stone(m,0,h/2,0,n,h,d+.28,c.cream)
  m.box(0,side-.29,0,w+.31,.42,d+.37,c.trim)
  m.box(0,side*.15,0,w+.2,.16,d+.15,c.honey)
  m.box(0,h-.28,0,n+.52,.39,d+.63,c.trim)
  m.box(0,side+pitch+.1,0,n+.18,.26,d+.38,c.honey)
  roof(m,n,d+.3,h,n*.23,skin,true)
  for(const sign of sides) {
    const x=sign*(n+a)/2, angle=-sign*Math.atan2(pitch,a)
    m.box(x,side+pitch/2,0,Math.hypot(a,pitch)+.52,.29,d+.74,skin,0,0,angle)
    m.box(sign*(w/2+.23),side-.03,0,.25,.26,d+.87,trim)
    for(const end of sides) {
      const outer=sign*w/2,inner=sign*n/2,z=end*d/2
      if(sign===end) m.tri([inner,side,z],[outer,side,z],[inner,side+pitch,z],c.cream)
      else m.tri([inner,side+pitch,z],[outer,side,z],[inner,side,z],c.cream)
    }
    m.push(0,0,0,sign*right)
    for(let i=0;i<bays;i++) {
      const t=(i+.5)/bays-.5
      opening(m,t*d,h*.717,n/2,Math.min(d/bays*.45,n*.14),h*.21)
      if(grand || i%2===0)
        opening(m,t*d,side*.46,w/2,Math.min(1.66,d/bays*.34),side*.34)
      if(grand) {
        m.box(t*d,h*.944,n/2+.058,Math.min(d/bays*.45,n*.14)+.42,.12,.23,c.marble)
        m.box(t*d,side+pitch/2+.146,(n+a)/2,.092,.06,Math.hypot(a,pitch)+.35,trim,0,Math.atan2(pitch,a))
      }
    }
    for(let i=0;i<=bays;i+=grand?1:2) {
      const x=(i/bays-.5)*(d-.69)
      m.box(x,side*.49,w/2,.48,side*.98,.45,c.cream)
      if(grand) {
        m.box(x,h*.84,n/2,.33,h*.29,.31,c.wall)
        m.box(x,h*.7,n/2,.57,.21,.5,c.trim)
      }
    }
    m.pop()
  }
  opening(m,0,.04,d/2+.14,2*radius,h*.36,true,0,!!grand)
  for(const sign of sides) {
    const x=sign*(n/2+a*.48)
    opening(m,x,.045,d/2,radius*1.35,h*.278,true,0,!!grand)
    roundel(m,x,h*.43,d/2,Math.min(radius*.55,.95))
    if(grand) {
      m.box(sign*(n/2-.49),side*.49,d/2+.26,.82,side*.98,.78,c.trim)
      opening(m,sign*n*.30,h*.72,d/2+.14,n*.109,h*.179)
    }
  }
  opening(m,0,h*.68,d/2+.14,n*.162,h*.243,false,0,!!grand)
  roundel(m,0,h+n*.066,d/2+.16,n*.059)
  if(external) apse(m,external,side*1.24,-d/2,skin,8)
  else {
    // Internal apse, with the structure's rear facing the second court.
    for(let i=-1;i<=1;i++)
      opening(m,i*n*.235,h*.7,-d/2-.14,n*.10,h*.2,false,Math.PI)
    roundel(m,0,h+n*.066,-d/2-.16,n*.058,Math.PI)
  }
}

function rotunda(m:MeshBuilder) {
  const count=24,step=2*Math.PI/count
  const r=17.6, drum=10.5
  // Multiple sill heights separate the retained enclosing wall from the restored upper stage.
  const mat=m.material
  m.material=14
  shell(m,count,r,r,0,12.5,c.cream,step/2)
  m.material=mat
  m.cylinder(0,.36,0,r+.18,r+.28,.61,count,c.honey,step/2)
  m.cylinder(0,12.35,0,r+.41,r+.17,.44,count,c.trim,step/2)
  shell(m,count,r+.48,drum,12.52,2.86,c.lead,step/2)
  shell(m,count,drum+.16,drum+.16,15.23,.54,c.trim,step/2)
  shell(m,count,drum,drum,15.57,6.83,c.wall,step/2)
  m.cylinder(0,22.31,0,drum+.45,drum,.58,count,c.trim,step/2)
  // Curving timber roof. The metal seams follow the polygon joints.
  const cover=[[10.96,22.59],[10.17,25.02],[8.44,27.22],[6.29,28.87],[3.47,29.98],[1.1,30.44]]
  for(let j=1;j<cover.length;j++) {
    const [ra,ya]=cover[j-1],[rb,yb]=cover[j]
    shell(m,count,ra,rb,ya,yb-ya,c.lead,step/2)
    for(let i=0;i<count;i+=2) {
      m.push(0,0,0,(i+.5)*step)
      m.beam([0,ya,ra],[0,yb,rb],.124,c.zinc)
      m.pop()
    }
  }
  m.cylinder(0,30.45,0,.72,1.14,.43,12,c.bronze)
  m.sphere(0,30.89,0,.43,.45,.43,c.brass,8)
  for(let i=0;i<count;i++) {
    m.push(0,0,0,i*step)
    if(i%6!==0) opening(m,0,5.54,r*Math.cos(step/2),1.93,4.26)
    if(i%2===0) opening(m,0,16.36,drum*Math.cos(step/2),1.48,4.95,false,0,true)
    else m.box(0,18.99,drum*Math.cos(step/2),.54,6.54,.28,c.cream)
    m.pop()
  }
  // The north and south apses have rectangular exteriors.
  for(const sign of sides) {
    const z=sign*17.82
    stone(m,0,5.53,z,8.36,11.06,5.4,c.cream)
    m.box(0,10.97,z,8.66,.4,5.74,c.trim)
    m.push(0,0,z,sign===1?0:Math.PI)
    roof(m,8.42,5.58,11.13,1.28,c.lead)
    for(let j=-1;j<=1;j++) opening(m,j*2.42,5.18,2.7,1.41,3.97)
    m.pop()
  }
  m.push(-15.53,0,0,right)
  apse(m,5.36,10.31,0,c.lead)
  m.pop()
  m.push(0,0,0,right)
  for(let j=-1;j<=1;j++)
    opening(m,j*3.4,0,j?16.84:r*Math.cos(step/2),j?1.86:3.52,j?4.43:6.5,true,0,true)
  m.pop()
}

/** Anastasis, three-sided inner court, Martyrium and stepped eastern entry. */
export function sepulchre(m:MeshBuilder) {
  base(m,133,47,.72,c.paving,-10.5)
  m.push(0,.72,0)
  m.push(-53,0,-1)
  rotunda(m)
  m.pop()
  m.push(9.5,0,0,right)
  basilica(m,{width:40,length:49,nave:15,height:22,bays:10,roofColor:c.lead,grand:true})
  m.pop()
  for(const sign of sides) {
    m.push(-26.6,0,sign*15.3,sign>0?Math.PI:0)
    loggia(m,22.93,4.64,5,5.08,c.marble,c.lead)
    m.pop()
    m.push(44,0,sign*15.4,sign>0?Math.PI:0)
    loggia(m,19.9,4.37,5,4.84,c.marble)
    m.pop()
  }
  m.push(-18.73,0,0,-right)
  loggia(m,29.96,3.54,7,5.08,c.marble,c.lead,false)
  m.pop()
  // Stone left above the court, with a small canopy over its summit.
  m.push(-24.9,0,10.5)
  m.cylinder(0,1.63,0,2.14,3.3,3.26,7,c.honey)
  m.cylinder(0,3.57,0,2.03,2.31,.85,7,c.cream)
  m.push(0,3.99,0)
  for(const a of sides) for(const b of sides) shaft(m,1.32*a,1.32*b,2.66,.16,c.marble,false)
  m.cylinder(0,3.13,0,.16,2.63,1.02,4,c.bronze,Math.PI/4)
  m.pop().pop()
  rosette(m,-27.5,.019,-2.25,4.37)
  rosette(m,42.4,.019,0,5.53)
  m.push(53.34,0,0,right)
  for(const s of sides) {
    arch(m,s*5.05,0,3,3.37,1.48,.61)
    stone(m,s*11.21,3.06,0,8.0,6.12,1.44)
    roundel(m,s*11.26,3.76,.72,1.04)
    m.box(s*11.21,6.17,0,8.32,.32,1.64,c.trim)
  }
  arch(m,0,0,4.86,4.58,1.64,.72,0,true)
  roof(m,6.4,1.83,7.82,1.12,c.tile)
  m.pop().pop()
  for(let i=0;i<4;i++)
    m.box(56.34+i*.64,.335-i*.092,0,.67,.67-i*.145,23-i*.11,c.marble)
  // Paired porticoes frame the stair. Preserve the opening in the west walk
  // that is prominent in the Madaba vignette.
  base(m,23.28,63.14,.082,c.paving,68)
  m.push(74.34,.13,0,-right)
  loggia(m,62.76,4.84,14,5.01,c.marble,c.tile)
  for(let j=0;j<7;j++) opening(m,(j-3)*8.86,.08,-4.335,2.31,3.42,true)
  m.pop()
  for(const sign of sides) {
    m.push(61.66,.13,sign*21.48,right)
    loggia(m,19.87,4.72,4,5.01,c.marble,c.tile)
    m.pop()
  }
}

/** Justinian's church. West-facing atrium and front arch precede the long hall. */
export function nea(m:MeshBuilder) {
  base(m,137.5,64.6,1.19,c.paving,-1.5)
  // Courses continue down the southeast face of the artificial terrace.
  stone(m,43,-2.5,20.5,48,7.35,23,c.honey)
  for(let i=0;i<6;i++)
    stone(m,23+i*8,-2.51,31.98,1.04,7.28,.9,c.dark)
  m.push(0,1.19,0)
  m.push(11,0,0,-right)
  basilica(m,{width:57.72,length:74,nave:20,height:26.8,bays:14,roofColor:c.red,external:7.45,grand:true})
  m.pop()
  for(const side of sides) {
    // Lower lateral stoas outside the side aisles.
    m.push(10.9,0,side*31.62,side>0?0:Math.PI)
    loggia(m,73.67,2.63,14,6.61,c.porphyry,c.tile,false)
    m.pop()
  }
  m.push(-35.76,0,0,-right)
  loggia(m,52,9.62,10,8.37,c.porphyry,c.red,false,10.5)
  m.pop()
  m.box(-50.68,.034,0,28,.064,52,c.rose)
  for(const s of sides) {
    m.push(-50.5,.063,s*19.95,s>0?Math.PI:0)
    loggia(m,27.92,6.01,6,6.35,c.porphyry)
    m.pop()
    m.box(-49.7,.077,s*16.61,19.2,.025,.69,c.marble)
    m.box(-49.7,.077,s*15.79,19.2,.025,.34,c.porphyry)
    m.box(-49.7+s*9.38,.077,0,.68,.03,33.22,c.marble)
    m.push(-37.08,0,s*4.78)
    shaft(m,0,0,10.92,.86,c.porphyry)
    m.pop()
  }
  // The pair of giant columns carries a second arch in front of the narthex.
  m.push(-37.08,10.92,0,-right)
  arch(m,0,0,8.1,.24,1.92,1.48,0,true)
  roof(m,11.15,1.97,5.93,1.98,c.red)
  roundel(m,0,6.56,1,.54)
  m.pop()
  for(const k of [-1,0,1]) rosette(m,-49.7,.092,k*10.41,k?3.55:4.52)
  m.push(-59.1,.061,0,right)
  loggia(m,38.78,4.69,8,6.35,c.porphyry,c.tile,false,8.8)
  m.pop()
  m.push(-64.14,0,0,-right)
  arch(m,0,0,8,6.1,2.1,1.25,0,true)
  for(const side of sides) {
    arch(m,side*12,0,5,4.26,2,.9)
    stone(m,side*6.97,4.33,0,3.43,8.66,1.77,c.cream)
    stone(m,side*20.7,3.92,0,10.62,7.84,1.78,c.wall)
    m.box(side*20.7,7.9,0,10.69,.26,2.16,c.trim)
    roundel(m,side*6.94,6.55,.89,1.03)
    for(let j=0;j<2;j++) opening(m,side*(18+j*4.76),3.43,.9,1.76,2.71)
  }
  m.box(0,11.51,0,10.76,.41,2.54,c.honey)
  roof(m,10.72,2.36,11.72,2.26,c.red)
  roundel(m,0,12.44,1.19,.53)
  m.pop().pop()
  for(let i=0;i<6;i++) {
    const h=1.14-i*.184
    m.box(-70.51-i*.58,h/2,0,.59,h,34.28-i*.2,c.marble)
  }
}

/** The three basilicas on the valley rims have smaller, open forecourts. */
function forecourt(m:MeshBuilder,w:number,length:number,bays:number,h:number,
    motif:'diamond'|'border'|'round'|'bands'|'paving') {
  for(const sign of sides) {
    m.push(0,0,sign*(w/2-3),sign>0?Math.PI:0)
    loggia(m,length,3,bays,h,c.cream,c.red)
    m.pop()
  }
  for(const sign of sides) stone(m,-length/2,.96,sign*(w/4+1.25),.7,1.92,w/2-2.5)
  arch(m,-length/2,0,4.1,2.97,1.24,.54,-right)
  const r=Math.min(w*.22,length*.28)
  if(motif==='round') {
    m.cylinder(0,.014,0,r,r,.042,16,c.rose)
    m.cylinder(0,.037,0,r*.9,r*.9,.018,16,c.marble)
    for(let j=0;j<8;j++) {
      m.push(0,.054,0,j*right/2)
      lozenge(m,0,0,r*.52,r*.35,r*.69,j%2?c.bronze:c.sea)
      m.pop()
    }
    lozenge(m,0,.054,0,r*.44,r*.44,c.porphyry)
  } else if(motif==='border') {
    for(const s of sides) {
      m.box(0,.019,(w/2-4.16)*s,length-1,.035,.29,c.rose)
      for(let i=-4;i<=4;i++)
        lozenge(m,i*length*.097,.052,s*(w/2-4.99),.96,1.31,i%2?c.honey:c.sea)
    }
    rosette(m,0,.027,0,r*.67)
  } else if(motif==='bands') {
    for(let i=-2;i<=2;i++) {
      m.box(0,.014,i*1.29,length-.51,.036,.19,c.marble)
      for(let j=-2;j<=2;j++) lozenge(m,j*2.71,.036,i*1.29,.97,.93,c.rose)
    }
  } else if(motif==='diamond') rosette(m,0,.027,0,r)
  else for(let i=-3;i<=3;i++) for(let j=-3;j<=3;j++)
    m.box(i*1.18,.018,j*1.26,1.15,.045,1.23,(i+j)%2?c.paving:c.cream)
}

export function sion(m:MeshBuilder) {
  base(m,90,44,.27,c.wall)
  m.push(7,.27,0,-right)
  basilica(m,{width:34,length:60,nave:12,height:19.4,bays:10,roofColor:c.tile,external:5.54})
  m.pop()
  m.push(-33,.27,0)
  forecourt(m,34,20,4,4.3,'round')
  m.pop()
  // A lower independent range beside the south aisle.
  stone(m,17,2.83,19.48,26,5.43,4.93)
  m.push(17,5.54,19.48,right)
  roof(m,5,26,0,1.01,c.red)
  m.pop()
  for(let i=0;i<5;i++) opening(m,7+i*5,2.24,21.945,1.25,2.12)
}

export function stephen(m:MeshBuilder) {
  base(m,61,38,.35,c.paving)
  m.push(8,.35,0,-right)
  basilica(m,{width:24,length:34,nave:9.2,height:13.36,bays:6,roofColor:c.red,external:3.9})
  m.pop()
  m.push(-19,.35,0)
  forecourt(m,24,20,4,3.96,'border')
  m.pop()
  m.push(-1,.35,-14.88)
  loggia(m,53,3.1,11,4.05,c.rose,c.tile)
  m.pop()
  // The church has a plain, enclosing monastic range rather than a bell tower.
  stone(m,-3,2.48,15.03,46,4.66,5.87,c.wall)
  m.box(-3,4.85,15.03,46.48,.31,6.21,c.cream)
  for(let j=0;j<8;j++) m.box(-23+5.42*j,3.01,17.98,.86,1.56,.19,c.shade)
}

export function eleona(m:MeshBuilder) {
  base(m,65.6,25.5,1.2,c.wall)
  m.push(11.5,1.2,0,-right)
  basilica(m,{width:19,length:30.5,nave:8.37,height:12.69,bays:6,roofColor:c.tile,external:4.5})
  m.pop()
  m.push(-16.25,1.2,0)
  forecourt(m,19,25,5,3.94,'bands')
  m.pop()
  for(let i=0;i<7;i++) {
    const h=1.16-i*.162
    m.box(-32.83-i*.52,h/2,0,.56,h,7.74+i*.28,c.trim)
  }
}

function water(m:MeshBuilder,x:number,z:number,w:number,d:number,y:number) {
  // Sunken beds, with a few facets under the edge of the court.
  m.box(x,y-.13,z,w,.27,d,0x547a75)
  for(const sign of sides) {
    stone(m,x+sign*w*.5,y+.24,z,.86,.74,d+.16,c.wall)
    stone(m,x,y+.24,z+sign*d*.5,w+.95,.75,.86,c.cream)
  }
  for(let j=0;j<5;j++)
    m.box(x+w*.24*Math.sin(j*30),y+.012,z+d*.32*Math.cos(j*35),w*.17,.009,.13,0x729289,.08*Math.sin(j))
}

export function siloam(m:MeshBuilder) {
  base(m,51,35,.17,c.wall)
  m.push(6,3.83,-6.82,-right)
  basilica(m,{width:17,length:27,nave:7.9,height:11.73,bays:5,roofColor:c.red,external:3.35})
  m.pop()
  stone(m,6,1.96,-8.2,27,3.74,13.86,c.wall)
  water(m,5.91,6.97,24,15.26,.23)
  for(let i=0;i<5;i++) arch(m,-4.95+i*5.43,1.35,4.44,.79,.85,.48)
  // The low band of arcades marks the support of the projecting aisle.
  m.box(5.92,3.68,1.33,27.18,.36,1.23,c.trim)
  m.push(5.93,.17,15.36,Math.PI)
  loggia(m,29.44,1.92,7,3.21)
  m.pop()
  for(let j=0;j<10;j++) {
    const h=3.77-j*.181
    m.box(-7.78-j*.52,h/2,-6.75,.54,h,13.34,c.cream)
  }
  stone(m,-19,1.05,-6.94,12.5,1.88,17.12)
  m.push(-19,1.99,-6.91)
  forecourt(m,16.89,11.37,3,3.21,'paving')
  m.pop()
  for(let j=0;j<10;j++) m.box(-25.44-j*.41,.94-j*.09,-6.91,.42,1.88-j*.18,5.34,c.trim)
}

export function probatica(m:MeshBuilder) {
  base(m,78,67,.13,c.dark)
  for(const sign of sides) water(m,-13.7,sign*16.39,46.7,28.1,.21)
  // A west approach along the wall between the two basins.
  stone(m,-13.5,1.88,0,48.76,3.55,4.22,c.wall)
  stone(m,23.53,1.89,0,26.77,3.56,28.1,c.cream)
  for(const sign of sides) for(let j=0;j<4;j++)
    arch(m,-5.93+j*4.74,sign*8.15,3.65,1.02,1.09,.54)
  m.box(1.19,3.45,0,19.1,.48,17.76,c.trim)
  for(const s of sides) {
    stone(m,24.94,.97,s*32.49,28.03,1.61,.58,c.wall)
    stone(m,38.1,.95,s*22.92,.54,1.6,19.44,c.cream)
    for(let i=0;i<18;i++) {
      const h=3.51-i*.185
      m.box(20.43,h/2,s*(14.37+i*.48),11.22,h,.49,c.wall)
    }
  }
  m.push(1.19,3.69,0)
  forecourt(m,17.5,19,4,3.71,'diamond')
  m.pop()
  m.push(24.25,3.67,0,-right)
  basilica(m,{width:18,length:22,nave:7,height:11.69,bays:5,roofColor:c.tile})
  m.pop()
  // Side chapel on the northern bank.
  m.push(22.51,3.66,-11.53,-right)
  stone(m,0,2.28,0,5.06,4.56,14,c.wall)
  roof(m,5.09,14,4.64,1.02,c.red)
  opening(m,0,0,7,1.34,2.65,true)
  m.pop()
  for(let j=0;j<19;j++) {
    const h=3.6-j*.18
    m.box(-37.89-j*.39,h/2,0,.41,h,4.21,c.cream)
  }
}

export function kathisma(m:MeshBuilder) {
  const n=8,phi=Math.PI/n, r=19/Math.cos(phi)
  const prev=m.material
  m.material=14
  m.cylinder(0,2.41,0,r,r,7.6,n,c.cream,phi)
  m.material=prev
  m.cylinder(0,6.17,0,r+.29,r+.06,.43,n,c.trim,phi)
  m.cylinder(0,7.24,0,13.87,r+.53,1.73,n,c.tile,phi)
  m.cylinder(0,8.29,0,13.84,13.84,.82,n,c.wall,phi)
  m.cylinder(0,9.29,0,8.77,14.01,1.23,n,c.red,phi)
  m.cylinder(0,11.88,0,8.87,8.87,4.46,n,c.cream,phi)
  m.cylinder(0,14.11,0,9.25,8.92,.36,n,c.trim,phi)
  shell(m,n,9.37,0,14.26,3.35,c.tile,phi)
  m.sphere(0,17.56,0,.31,.34,.31,c.brass,8)
  for(let i=0;i<8;i++) {
    m.push(0,0,0,i*phi*2)
    for(const a of sides)
      opening(m,a*1.52,10.56,8.87*Math.cos(phi),1.23,2.47)
    if(i%2===0 && i!==2) {
      opening(m,0,.02,19,2.1,3.86,true)
      roundel(m,0,5.02,19,.65)
    }
    if(i!==2) for(const sign of sides)
      opening(m,sign*4.42,2.35,19,1.17,2.12)
    m.pop()
  }
  m.push(0,0,0,-right)
  apse(m,3.65,5.46,-18.36,c.tile,8)
  m.pop()
}

/** Open centre at the Ascension shrine. Concentric ring and outward-facing porches. */
export function imbomon(m:MeshBuilder) {
  const n=16,t=2*Math.PI/n
  m.cylinder(0,-.44,0,11.67,11.89,1.24,n,c.wall)
  m.push(0,.18,0)
  for(let i=0;i<n;i++) {
    m.push(0,0,0,i*t)
    shaft(m,0,5.61,5.27,.33,c.marble,false)
    if(i%4) {
      stone(m,0,2.72,8.96,3.73,5.44,.61,c.cream)
      opening(m,0,2.35,9.275,1.09,2.22)
    } else arch(m,0,8.91,2.43,3.39,.79,.6)
    m.box(0,5.41,7.33,3.56,.49,3.8,c.trim)
    m.pop()
  }
  shell(m,16,9.71,4.83,5.61,1.88,c.red,t*.5)
  shell(m,16,4.83,9.71,7.47,-1.89,c.timber,t*.5)
  m.cylinder(0,.2,0,1.44,1.6,.41,7,c.cream)
  m.pop()
}

/** A modest, self-contained basilica west of the city, with a southern chapel. */
export function westernMonastery(m:MeshBuilder) {
  base(m,48,35,.23,c.paving)
  m.push(12.6,.23,-3.38,-right)
  basilica(m,{width:12.7,length:15,nave:6.7,height:9.82,bays:4,roofColor:c.red})
  m.pop()
  stone(m,8.95,2.31,5.04,7.7,4.31,3.6)
  m.push(8.95,4.46,5.04,right)
  roof(m,3.7,7.7,0,.85,c.tile)
  m.pop()
  opening(m,5.09,.23,5.04,1.42,2.55,true,-right)
  m.push(-5.95,.23,-3.31)
  forecourt(m,15.3,22,5,3.46,'border')
  m.pop()
  stone(m,0,2.41,-14.11,45.34,4.59,6.24,c.cream)
  m.box(0,4.83,-14.11,45.7,.25,6.34,c.wall)
  stone(m,0,2.37,13.39,45.34,4.52,7.47,c.wall)
  m.box(0,4.76,13.39,45.74,.31,7.61,c.paving)
  for(let j=0;j<7;j++) {
    const x=-19.15+6.28*j
    opening(m,x,.31,9.65,1.4,2.67,true,Math.PI)
    m.box(x,2.72,17.13,.94,1.44,.11,c.shade)
  }
}
