import type {MeshBuilder, V3} from '../mesh.ts'

// Each consecutive set of sixteen includes the full range of silhouettes.
// Appearance depends on a stable mesh ID, never on position or a district.
const looks = [
  ['puffer','crop','pack'],  ['coat','bob','scarf'],   ['knit','wave','sling'],   ['coat','wrap','pack'],
  ['coat','brim','plain'],   ['puffer','bun','scarf'], ['zip','cap','pack'],      ['knit','beanie','plain'],
  ['zip','crop','scarf'],    ['skirt','bob','plain'],  ['coat','wave','sling'],   ['zip','peak','pack'],
  ['knit','bun','scarf'],    ['coat','cap','scarf'],   ['skirt','wrap','plain'],  ['puffer','wave','pack'],
] as const

// Outer layer, trousers or skirt, accessory, lining. Keep some dark silhouettes
// against the limestone alongside richer ochres, denim blues and madder reds.
const fabrics = [
  [0x327b82,0x343e53,0xe7aa51,0xe3e2d2], [0xb67d56,0x434454,0x812e3a,0xeadac3],
  [0xb44a3c,0x385270,0x632f30,0xf2cf91], [0x43536c,0x3a3a45,0xc57e73,0xe7c5a6],
  [0x282934,0x353540,0x545362,0xf4ebda], [0x91495a,0x3f5168,0xf3ca91,0xd3a676],
  [0x627854,0x3a4f62,0xb66a3f,0xe3d0a7], [0xd89a40,0x48404a,0x3a566d,0xf5dfae],
  [0x3e5980,0x544654,0xcd6040,0xf6dbc3], [0x74866e,0x4e4056,0xac4d4b,0xf4d7ae],
  [0x98412d,0x3b4356,0x4a3834,0xebc17a], [0xbac3be,0x3d5260,0x326971,0xf5e1cb],
  [0x605583,0x403e4c,0x87b5ac,0xd7cce2], [0x374b59,0x343342,0xa55044,0xe1d1b0],
  [0x344f54,0x2e303e,0xe1c8a1,0x71aa91], [0xd77842,0x43465b,0x426885,0xf3e3b6],
] as const
const complexions = [0x814b35,0xb4704d,0xe3a070,0x613b31,0xd18b64,0xf3c49d,0xa56647,0xeab38a]
const locks = [0x322526,0x241d22,0x70432c,0x442b23,0x9b623e,0x383036,0xb37c4e,0x281f1d]

function sample(id:number, channel:number) {
  let v = id ^ Math.imul(channel,0x9e3779b9)
  v = Math.imul(v ^ v>>>16,0x7feb352d)
  v = Math.imul(v ^ v>>>15,0x846ca68b)
  return ((v ^ v>>>16) >>> 0) / 4294967296
}

function shade(color:number, factor:number) {
  const channel = (shift:number) => Math.min(255,Math.round((color >>> shift & 255)*factor))
  return channel(16)<<16 | channel(8)<<8 | channel(0)
}

function style(id:number, age:number) {
  const block = id>>>4, slot = id&15
  const [cut,hair,extra] = looks[slot]
  const [coat,pants,accent,lining] = fabrics[(slot+block*5)&15]
  const grown = Math.min(1,Math.max(0,(age-3)/15))
  const h = (.535+.465*grown)*(.925+.14*sample(id,1))
  const w = (.62+.38*grown)*(.9+.23*sample(id,2))
  const body:V3 = [w,h,(.64+.36*grown)*(.93+.16*sample(id,3))]
  const size = (.80+.2*grown)*(.97+.065*sample(id,4))
  const head:V3 = [size*(.94+.13*sample(id,5)),size,size]
  const grey = age>48+sample(id,6)*28
  const color = grey ? (sample(id,7)>.45 ? 0xc0b8b0 : 0x70686a) : locks[Math.floor(8*sample(id,7))]
  const skin = complexions[(slot*5+Math.floor(8*sample(block,8)))&7]
  const beard = age>=20 && hair!=='wrap' && hair!=='bob' && hair!=='bun' && sample(id,9)<.37
  const glasses = sample(id,10)<.24
  const shoe = sample(id,11)>.52 ? 0x683f30 : 0x353342
  return {cut,hair,extra,coat,pants,accent,lining,body,head,color,skin,beard,glasses,shoe,
    part:sample(id,12)<.5 ? 1 : -1, glance:sample(id,13)*.28-.14}
}
type Style = ReturnType<typeof style>

// Cross-sections are given bottom to top. Place a flat panel at the front so
// seams, buttons and facial features sit on the fabric or face at both LODs.
type Row = [y:number, halfWidth:number, halfDepth:number, z?:number, x?:number, bandBelow?:number]
const rings = new Map<number,[number,number][]>()
function ring(n:number) {
  let points = rings.get(n)
  if (points) return points
  const rx = n%4 ? 1 : Math.cos(Math.PI/n), rz = Math.cos(Math.PI/n)
  points = []
  for (let i=0;i<n;i++) {
    const a = (2*i+1)*Math.PI/n
    points.push([Math.sin(a)/rx,Math.cos(a)/rz])
  }
  rings.set(n,points)
  return points
}
function at([x,y,z]:V3, [w,h,d]:V3):V3 { return [x*w,y*h,z*d] }

// A continuous faceted surface avoids gaps at bent elbows and knees. Caps are
// optional where another layer hides an end. Use the caller's transform stack.
function loft(m:MeshBuilder, scale:V3, n:number, color:number, rows:Row[], caps=3,
  shape?:(v:V3,level:number,u:number,t:number)=>void) {
  const points = ring(n)
  let lower:V3[] = []
  rows.forEach(([y,rx,rz,z=0,x=0,band=color],level) => {
    const upper = points.map(([u,t]) => {
      const v:V3 = [x+rx*u,y,z+rz*t]
      shape?.(v,level,u,t)
      return at(v,scale)
    })
    if (level) for (let i=0;i<n;i++) {
      const j = (i+1)%n
      m.quad(lower[i],lower[j],upper[j],upper[i],band)
    }
    if (level===0 && (caps&1)) {
      for (let i=1;i<n-1;i+=2) m.quad(upper[0],upper[i+2],upper[i+1],upper[i],color)
    }
    if (level===rows.length-1 && (caps&2)) {
      for (let i=1;i<n-1;i+=2) m.quad(upper[0],upper[i],upper[i+1],upper[i+2],band)
    }
    lower = upper
  })
}

function panel(m:MeshBuilder,s:V3,color:number,a:V3,b:V3,c:V3,d:V3) {
  m.quad(at(a,s),at(b,s),at(c,s),at(d,s),color)
}

// Phase zero is double support with the +X shoe in front. An adult advances
// about 1.20 m per cycle. Match the stance velocity at either end of swing.
function leg(m:MeshBuilder,a:Style,near:boolean,side:number,cycle:number,walking:boolean,
  hip:number,sway:number,hem:number) {
  const s = a.body, x = side*.093
  const p = cycle*2%1, returning = walking && cycle>=.5
  const lift = returning ? .125*Math.sin(Math.PI*p)**2 : 0
  const travel = returning ? 2*(p*p*(3-2*p)-p*(1-p)*(1-2*p))-1 : 1-2*p
  const z = walking ? .30*travel : side*.031
  const pitch = returning ? .22*s[1]/s[2]*Math.sin(Math.PI*2*p)*Math.sin(Math.PI*p) : 0
  const ankle = .087+lift
  const dy = hip-ankle
  const bend = Math.sqrt(Math.max(0,.404**2/(dy*dy+z*z)-.25))
  const ky = (hip+ankle)*.5+z*bend, kz = z*.5+dy*bend
  // End the inside leg at the cloth rather than drawing knees through a skirt.
  const skirt = a.cut==='skirt', long = skirt || a.cut==='coat'
  const topY = long ? hem+.024 : hip-.021
  const topZ = skirt ? z+(kz-z)*Math.min(1,(topY-ankle)/(ky-ankle)) :
    kz*(hip-topY)/(hip-ky)
  const rows:Row[] = [[ankle-.014,.061,.072,z,x]]
  if (near) rows.push([ankle+.026,.064,.075,z+(kz-z)*.075,x,shade(a.pants,.81)])
  if (!skirt) {
    if (near) rows.push([.47*ankle+.53*ky,.071,.083,.47*z+.53*kz,x+.22*sway])
    rows.push([ky,.070,.079,kz,x+.5*sway])
  }
  rows.push([topY,long ? .067 : .072,long ? .077 : .073,topZ,x*(long ? 1 : .87)+(skirt ? .26 : .85)*sway])
  loft(m,s,near ? 8 : 4,a.pants,rows,0)

  // Rotate the raised shoe on its ankle. The support shoe remains flat.
  m.push(x*s[0],ankle*s[1],z*s[2],side*.066,pitch)
  if (near) {
    const sole = a.shoe===0x353342 ? 0xd8cfb9 : 0x392a2b
    loft(m,s,8,sole,[
      [-.087,.066,.139,.054],[-.061,.07,.141,.054],
      [-.021,.068,.137,.051,0,a.shoe],[.023,.064,.089,.002,0,a.shoe],
      [.046,.061,.075,0,0,shade(a.shoe,.76)],
    ])
    for (const t of [0,.016]) {
      panel(m,s,shade(a.shoe,1.69),[-.024,-.003+t,.152-t*2.2],[.024,-.003+t,.152-t*2.2],
        [.024,.002+t,.141-t*2.2],[-.024,.002+t,.141-t*2.2])
    }
  } else loft(m,s,4,a.shoe,[[-.087,.066,.139,.054],[.025,.061,.103,.024]])
  m.pop()
}

function arm(m:MeshBuilder,a:Style,near:boolean,side:number,swing:number) {
  const s = a.body
  const angle = -.13-side*.32*swing
  const ey = .419-.278*Math.cos(angle), ez = .278*Math.sin(angle)
  const wrist = angle+.30, wy = ey-.242*Math.cos(wrist), wz = ez+.242*Math.sin(wrist)
  const x = side*.237, r = a.cut==='puffer' ? .078 : .067
  const rows:Row[] = [[wy,.044,.055,wz,x]]
  if (near) rows.push([wy+.049,.05,.061,wz-.047*Math.sin(wrist),x,shade(a.coat,.76)])
  rows.push([ey,r*.88,r,ez,x])
  if (near) rows.push([.4,r,r+.006,0,.208*side])
  rows.push([.453,.042,.055,0,.19*side])
  loft(m,s,near ? 6 : 4,a.coat,rows,2)
  const hand:Row[] = [[wy-.113,.024,.032,wz+.03,x-side*.008]]
  if (near) hand.push([wy-.068,.037,.047,wz+.019,x])
  hand.push([wy+.007,.033,.041,wz,x])
  loft(m,s,near ? 6 : 4,a.skin,hand,1)
  if (near) m.sphere(...at([x-.028*side,wy-.048,wz+.045],s),.017*s[0],.035*s[1],.02*s[2],a.skin,4)
}

function hemline(m:MeshBuilder,a:Style,near:boolean,hem:number,hip:number,sway:number,swing:number) {
  if (a.cut!=='skirt') return
  const width = .267, depth = .194+Math.abs(swing)*.175
  const cloth = a.pants
  const rows:Row[] = [[hem,width,depth,.05,sway*.5]]
  if (near) {
    rows.push([hem+.02,width-.001,depth-.002,.05,sway*.5,shade(cloth,.8)])
    rows.push([hem+.037,width-.002,depth-.005,.05,sway*.5,a.lining])
  }
  rows.push([hip-.048,.164,.121,0,sway])
  loft(m,a.body,near ? 8 : 6,cloth,rows,1)
  if (near) {
    for (let i=-2;i<=2;i++) {
      const x = i*.03+sway*.5
      const z = depth+.048, fall = (z-.121)/(hip-.048-hem-.037)
      panel(m,a.body,a.lining,[x,hem+.045,z-.008*fall],[x+.011,hem+.062,z-.025*fall],
        [x,hem+.079,z-.042*fall],[x-.011,hem+.062,z-.025*fall])
    }
  }
}

function jacket(m:MeshBuilder,a:Style,near:boolean,bottom:number,swing:number) {
  const {body:s,cut,coat,lining} = a
  const puff = cut==='puffer', knit = cut==='knit' || cut==='skirt'
  const shadow = shade(coat,.72)
  const depth = puff ? .167 : .145
  const long = cut==='coat'
  const flare = .188+.051*Math.abs(swing)
  const rows:Row[] = long ? [[bottom,.224,flare,.039]] : [[-.068,.209,.156]]
  if (near) {
    if (long) rows.push([bottom+.021,.222,flare-.005,.038,0,shadow])
    rows.push([-.027,.193,.15,0,0,long?coat:shadow])
    if (puff) {
      // Stitched baffles bulge between narrow, shadowed joins.
      for (let i=0;i<4;i++) {
        const y = .102*i
        rows.push([y+.023,.207,depth],[y+.076,.195,depth-.011,0,0,shade(coat,.94)])
      }
    } else {
      rows.push([.148,.172,.133])
      if (knit) rows.push([.29,.195,.143],[.318,.198,.144,0,0,lining],
        [.327,.2,.145],[.34,.201,.145,0,0,lining])
    }
  }
  rows.push([.414,.209,depth],[.488,.094,.081])
  loft(m,s,near ? 8 : 6,coat,rows)
  const scarf = a.extra==='scarf' || a.hair==='wrap'
  loft(m,s,near ? 8 : 4,scarf ? a.accent : a.skin,[[.465,.081,.074],[.57,.072,.068]],0)
  if (!near) return
  if (cut==='coat') {
    m.tri(at([-.059,.435,.147],s),at([0,.217,.145],s),at([.059,.435,.147],s),lining)
    for (const k of [-1,1]) {
      const p:V3 = [k*.083,.465,.129], q:V3 = [k*.109,.397,.145]
      const r:V3 = [k*.011,.195,.149], t:V3 = [k*.042,.44,.155]
      if (k>0) panel(m,s,shade(coat,1.27),r,q,p,t)
      else panel(m,s,shade(coat,1.27),r,t,p,q)
      for (let j=0;j<3;j++) {
        const y = .035+j*.075
        m.box(...at([k*.042,y,.151-y*.066],s),.017*s[0],.017*s[1],.011*s[2],0xba9058)
      }
    }
  } else if (!knit) {
    for (let i=1;i<rows.length-1;i++) {
      const [y0,,d0] = rows[i-1], [y1,,d1] = rows[i]
      panel(m,s,shadow,[-.008,y0,d0+.002],[.008,y0,d0+.002],[.008,y1,d1+.002],[-.008,y1,d1+.002])
    }
    m.box(...at([0,.393,depth+.005],s),.018*s[0],.04*s[1],.009*s[2],lining)
    if (!puff) {
      loft(m,s,8,shadow,[[.402,.108,.073,-.112],[.487,.147,.077,-.102],[.522,.11,.053,-.093]])
    }
  }
  if (!knit && a.extra!=='pack') for (const k of [-1,1]) {
    m.beam(at([k*.078,.047,puff ? .162 : .147],s),at([k*.139,.093,puff ? .115 : .096],s),
      .014*s[0],shadow)
  }
  if (!scarf) loft(m,s,8,knit?shadow:lining,[[.454,.107,.113],[.494,.091,.092]],2)
}

function accessories(m:MeshBuilder,a:Style,near:boolean,swing:number) {
  const {body:s,extra,accent,hair} = a
  const dark = shade(accent,.70)
  if (extra==='pack') {
    if (near) {
      loft(m,s,8,accent,[[.014,.114,.064,-.196],[.065,.151,.088,-.198],
        [.307,.15,.087,-.195],[.367,.101,.055,-.182]])
      m.box(...at([0,.135,-.285],s),.22*s[0],.137*s[1],.035*s[2],dark)
      m.box(...at([0,.175,-.306],s),.194*s[0],.013*s[1],.008*s[2],shade(accent,1.23))
      for (const k of [-1,1]) {
        const puff = a.cut==='puffer'
        const strap:V3[] = [[k*.103,.357,-.173],[k*.105,.477,-.087],[k*.105,.477,.077],
          [k*.104,.401,puff ? .167 : .145],[k*.131,.113,puff ? .145 : .113],[k*.17,.081,.052]]
        for (let i=1;i<strap.length;i++)
          m.beam(at(strap[i-1],s),at(strap[i],s),.031*s[0],dark,.024*s[0])
      }
    } else m.box(...at([0,.189,-.197],s),.268*s[0],.346*s[1],.161*s[2],accent)
  }
  if (extra==='sling') {
    m.box(...at([.125,.017,.153],s),.181*s[0],.156*s[1],.096*s[2],accent,0,.06,-.065)
    if (near) {
      m.beam(at([-.111,.45,.116],s),at([-.061,.354,.151],s),.036*s[0],dark,.021*s[0])
      m.beam(at([-.061,.354,.151],s),at([.111,.074,.157],s),.036*s[0],dark,.021*s[0])
      m.box(...at([.125,.057,.201],s),.185*s[0],.079*s[1],.015*s[2],dark,0,.06,-.065)
      m.box(...at([.118,.023,.213],s),.024*s[0],.026*s[1],.01*s[2],0xe1ae62)
    }
  }
  if (extra==='scarf' || hair==='wrap') {
    const rows:Row[] = [[.432,.133,.132,.011]]
    if (near) rows.push([.472,.151,.144,.013,0,dark],[.509,.142,.133,.02])
    rows.push([.539,.109,.112,.016])
    loft(m,s,near ? 8 : 4,accent,rows,2)
    if (near) {
      const x = .044+.029*swing
      loft(m,s,4,accent,[[.174,.042,.013,.178,x],[.197,.042,.013,.178,x],
        [.216,.042,.013,.177,x,shade(accent,1.21)],[.409,.042,.015,.17,.044],
        [.486,.044,.016,.136,.037]])
    }
  }
}

function face(m:MeshBuilder,a:Style,near:boolean) {
  const {head:s,skin,color,hair,glasses,accent,part} = a
  const drape = hair==='wrap' || hair==='bob'
  const cloth = hair==='wrap' ? accent : color
  const wave = hair==='wave'
  const covered = hair==='beanie' || hair==='brim' || hair==='peak'
  const radius = covered ? .121 : drape || wave ? .145 : .132
  const rows:Row[] = [[-.132,.062,.074,.02]]
  if (near) rows.push([-.097,.094,.099,.013])
  rows.push([-.029,.119,.122,.001])
  const edge = rows.length
  rows.push([.069,.122,.122])
  if (near) rows.push([.075,radius,covered ? .124 : .137,-.001,0,cloth],
    [.119,radius*.93,covered ? .109 : .129,-.01,0,shade(cloth,1.06)])
  else if (!drape && !covered) rows.push([.112,radius*.94,.124,-.006,0,cloth])
  if (hair==='cap') {
    rows.push([.143,.102,.106,-.013,0,cloth],[.168,.078,.079,-.024,0,accent],[.182,.038,.04,-.034,0,accent])
  } else rows.push([wave ? .184 : .16,.074,.075,-.01,wave ? .024*part : 0,cloth])
  // Share the hairline with the forehead. Compress the skin rings at the nape.
  loft(m,s,near ? 8 : 6,skin,rows,3,(v,i,u,t)=>{
    if (!i || i>edge+(near ? 1 : 0)) return
    const dip = (near ? .142 : .108)*Math.min(1,(1-t)*.73)-part*u*.019
    v[1] -= dip*Math.min(1,i/edge)
  })
  if (drape) {
    const rows:Row[] = [[-.16,.134,.084,-.047]]
    if (near) rows.push([-.041,.146,.109,-.038])
    rows.push([.073,.133,.114,-.029])
    loft(m,s,near ? 8 : 6,cloth,rows,3)
  }
  const ink = 0x302329, brow = shade(color,.71)
  if (!near) {
    for (const x of [-.041,.041])
      panel(m,s,ink,[x-.011,-.019,.125],[x+.011,-.019,.125],[x+.011,.009,.125],[x-.011,.009,.125])
    return
  }
  for (const k of [-1,1]) {
    if (hair!=='wrap' && hair!=='bob') m.sphere(...at([.118*k,-.03,0],s),.024*s[0],.04*s[1],.026*s[2],skin,5)
    const x = k*.042, z = .125
    // An ink-coloured iris and a small offset catchlight hold up in profile.
    loft(m,s,6,ink,[[-.021,.005,.003,.123,x],[-.014,.011,.005,.124,x],
      [.002,.011,.005,.124,x],[.009,.005,.003,.124,x]])
    m.box(...at([x-.003,.001,z+.004],s),.005*s[0],.006*s[1],.002*s[2],0xffefd7)
    panel(m,s,brow,[x-.021,.022+k*.002,z],[x+.021,.022-k*.002,z-.002],
      [x+.021,.03-k*.002,z-.002],[x-.021,.03+k*.002,z])
    if (glasses) {
      const y = -.008
      for (const t of [-1,1]) {
        m.box(...at([x,y+.025*t,.135],s),.063*s[0],.005*s[1],.006*s[2],ink)
        m.box(...at([x+.03*t,y,.135],s),.005*s[0],.05*s[1],.006*s[2],ink)
      }
      m.beam(at([x+.03*k,.003,.135],s),at([.129*k,.003,.009],s),.005*s[0],ink)
    }
  }
  if (glasses) m.box(...at([0,.003,.135],s),.024*s[0],.005*s[1],.006*s[2],ink)
  const l = at([-.014,-.044,.121],s), r = at([.014,-.044,.121],s)
  const bridge = at([0,.001,.122],s), tip = at([0,-.039,.149],s)
  m.tri(l,tip,bridge,skin).tri(tip,r,bridge,shade(skin,.91)).tri(l,r,tip,shade(skin,.78))
  if (a.beard) {
    loft(m,s,8,color,[[-.144,.055,.072,.032],[-.116,.097,.098,.021],
      [-.083,.109,.108,.009]],1,(v,i,u,t)=>{
      if (i===2) v[1] += .048*(1-t)
    })
  }
  const lip = shade(skin,.57)
  panel(m,s,lip,[-.026,-.069,.12],[0,-.076,.121],[0,-.068,.121],[-.026,-.064,.12])
  panel(m,s,lip,[0,-.076,.121],[.026,-.069,.12],[.026,-.064,.12],[0,-.068,.121])
}

function crown(m:MeshBuilder,a:Style,near:boolean) {
  const {head:s,hair,part,color,accent} = a
  if (near && (hair==='wave' || hair==='crop' || hair==='bun')) {
    m.push(...at([.035*part,.097,.094],s),0,.11,-.31*part)
    loft(m,s,8,shade(color,1.1),[[-.043,.064,.034],[.008,.093,.05],[.059,.058,.035]])
    m.pop()
  }
  if (hair==='bun') {
    m.sphere(...at([0,.1,-.136],s),.084*s[0],.079*s[1],.074*s[2],color,near ? 7 : 4)
  } else if (hair==='peak' || hair==='beanie') {
    const peak = hair==='peak'
    const rows:Row[] = [[peak ? .072 : .028,.144,.146]]
    if (near) rows.push([.091,.144,.146,0,0,shade(accent,.78)],[.135,.129,.13])
    else rows.push([.11,.138,.14])
    rows.push([peak ? .178 : .208,.065,.068,-.02])
    loft(m,s,near ? 8 : 4,accent,rows,2)
    if (peak) m.box(...at([0,.068,.141],s),.194*s[0],.016*s[1],.136*s[2],accent,0,.12)
  } else if (hair==='brim') {
    const felt = 0x292832
    m.cylinder(...at([0,.076,0],s),.196*s[0],.198*s[0],.014*s[1],near ? 12 : 6,felt)
    const rows:Row[] = [[.075,.138,.142]]
    if (near) rows.push([.113,.135,.139,0,0,0x46404a])
    rows.push([.196,.104,.116])
    loft(m,s,near ? 8 : 4,felt,rows,2)
  }
}

/**
 * Add one fictional resident facing +Z, in metres, with a sole at local y=0.
 * Phase is in radians, age is in years. Cache consecutive IDs starting at zero
 * and use the same ID and age for both detail levels and every animation pose.
 */
export function emitPedestrian(m:MeshBuilder,id:number,phase:number,walking:boolean,detail:0|1,age=34):void {
  const a = style(id,age), near = detail===1
  const cycle = ((phase/(2*Math.PI))%1+1)%1
  const step = walking ? Math.sin(phase) : 0
  const swing = walking ? Math.cos(phase) : 0
  const hip = walking ? .825+.045*step*step : .872
  const sway = .023*step
  const hem = (a.cut==='skirt' ? .32 : .626)+.018*step*step
  const material = m.material
  m.material = 9
  leg(m,a,near,1,cycle,walking,hip,sway,hem)
  leg(m,a,near,-1,(cycle+.5)%1,walking,hip,sway,hem)
  hemline(m,a,near,hem,hip,sway,swing)
  const s = a.body
  const breath = walking ? 0 : .004*Math.cos(phase)
  m.push(...at([sway,hip+breath,0],s),.074*swing,walking ? .044 : .01)
  jacket(m,a,near,hem-hip,swing)
  accessories(m,a,near,swing)
  for (const k of [-1,1]) arm(m,a,near,k,swing)
  const glance = a.glance+(walking ? -.05*swing : .17*Math.sin(phase))
  m.push(0,.534*s[1]+.124*a.head[1],.017*s[2],glance,-.039+.018*step)
  face(m,a,near)
  crown(m,a,near)
  m.pop().pop()
  m.material = material
}
