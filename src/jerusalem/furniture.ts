import type { MeshBuilder, V3 } from '../mesh.ts'
import { Rng, tone } from '../buildings/geometry.ts'

export type Prop = 'olive' | 'palm' | 'pine' | 'cypress' | 'plane' | 'planter' | 'bench' |
  'lamp' | 'awning' | 'stall' | 'coffee' | 'produce' | 'sign' | 'bollard'

const {sin,cos,PI,hypot,atan2} = Math
const tau = 2*PI
const steel = 0x37454a, bronze = 0x987550, oak = 0xad7442, charcoal = 0x283235
const canvas = [0x9c4538,0x286b65,0x42617c,0xbc7636,0x8a3e4e]
const sides = [-1,1]

function polar(a:number,d:number,y:number):V3 {
  return [sin(a)*d,y,cos(a)*d]
}

function limb(m:MeshBuilder,a:V3,b:V3,r0:number,r1:number,col:number,n=4) {
  const x=b[0]-a[0], y=b[1]-a[1], z=b[2]-a[2]
  const length=hypot(x,y,z)
  // Recess the cut ends into the next segment at joints, especially on olives.
  const overlap=r0*.36, offset=.5-overlap/(2*length)
  m.cylinder(a[0]+x*offset,a[1]+y*offset,a[2]+z*offset,r1,r0,length+overlap,n,col,
    atan2(x,z),atan2(hypot(x,z),y))
}

// Two staggered irregular rings. The tilted shoulders get their own normals.
function foliage(m:MeshBuilder,r:Rng,p:V3,w:number,h:number,col:number,n=5) {
  const phase=r.next()*tau
  const base:V3=[0,-h*.84,0], tip:V3=[r.range(-.22,.22)*w,h,r.range(-.15,.15)*w]
  const lower:V3[]=[], upper:V3[]=[]
  for(let i=0;i<n;i++) {
    const a=phase+i*tau/n
    lower.push(polar(a,w*r.range(.82,1.13),-h*r.range(.12,.42)))
    upper.push(polar(a+PI/n,w*r.range(.57,.90),h*r.range(.33,.68)))
  }
  m.push(...p)
  for(let i=0;i<n;i++) {
    const j=(i+1)%n, tint=tone(col,r.range(.89,1.08))
    m.tri(base,lower[j],lower[i],tone(tint,.78))
      .tri(lower[i],lower[j],upper[i],tint)
      .tri(upper[i],lower[j],upper[j],tone(tint,1.03))
      .tri(upper[i],upper[j],tip,tone(tint,1.10))
  }
  m.pop()
}

function olive(m:MeshBuilder,r:Rng) {
  const s=r.range(.85,1.24), a=r.next()*tau
  const bark=r.pick([0x76553e,0x776249,0x665341])
  const leaf=r.pick([0x839061,0x819268,0x758860,0x768863])
  const knee=polar(a,.129*s,.72*s), fork=polar(a+2,.13*s,1.35*s)
  m.cylinder(0,.19*s,0,.31*s,.50*s,.38*s,7,bark,a)
  limb(m,[0,.251*s,0],knee,.35*s,.26*s,tone(bark,.91),7)
  limb(m,knee,fork,.29*s,.21*s,bark,6)
  // The ribs wind around the stock and fork out underneath the silver crown.
  for(let i=0;i<4;i++) {
    const u=a+i*PI/2+r.range(-.23,.23)
    const elbow=polar(u,s*r.range(.56,.94),s*r.range(1.53,1.95))
    const end=polar(u+.25,s*r.range(1.12,1.52),s*r.range(2.41,2.96))
    limb(m,i%2?knee:fork,elbow,.18*s,.115*s,tone(bark,r.range(.85,1.06)),5)
    limb(m,elbow,end,.13*s,.06*s,bark)
    foliage(m,r,end,1.08*s,.86*s,tone(leaf,r.range(.88,1.05)),6)
    foliage(m,r,polar(u+.68,1.14*s,end[1]-.12*s),.81*s,.57*s,leaf)
  }
  foliage(m,r,[0,3.18*s,0],1.35*s,.93*s,tone(leaf,1.04),7)
}

function pine(m:MeshBuilder,r:Rng) {
  const h=r.range(6.9,10.8), a=r.next()*tau, bark=r.pick([0x815c43,0x704e37])
  const leaf=r.pick([0x496839,0x567240,0x456444])
  const knee=polar(a,.035*h,h*.35), trunk=polar(a,.065*h,h*.63)
  const apex:V3=[trunk[0],.86*h,trunk[2]]
  m.cylinder(0,.03*h,0,.024*h,.032*h,.06*h,6,bark)
  limb(m,[0,.036*h,0],knee,h*.024,h*.016,bark,6)
  limb(m,knee,trunk,h*.018,h*.012,tone(bark,.91),5)
  limb(m,trunk,apex,h*.014,h*.007,bark)
  for(let i=0;i<5;i++) {
    const u=a+i*2.4, spread=(.23-i*.016)*h, y=(.56+i*.059+r.range(-.026,.026))*h
    const end=polar(u,spread,y)
    limb(m,i<3?knee:trunk,end,.011*h,.004*h,bark)
    foliage(m,r,end,h*.146,h*.095,tone(leaf,r.range(.83,1.07)),6)
    foliage(m,r,polar(u+.36,spread*.72,y+.045*h),h*.132,h*.115,leaf)
  }
  foliage(m,r,apex,.167*h,.14*h,tone(leaf,1.09),6)
}

function cypress(m:MeshBuilder,r:Rng) {
  const h=r.range(6.6,11.4), w=h*r.range(.083,.126), a=r.next()*tau
  const leaf=r.pick([0x345745,0x365436,0x40593c,0x3d6348])
  m.cylinder(0,.17*h,0,.011*h,.021*h,.34*h,6,0x695440)
  foliage(m,r,[0,.50*h,0],w*.94,h*.443,leaf,9)
  for(let i=0;i<10;i++) {
    const y=.247+i*.057, k=1.11-.61*y
    foliage(m,r,polar(a+i*2.4,w*.59*k,h*y),w*k*r.range(.47,.68),
      h*r.range(.149,.228),tone(leaf,r.range(.80,1.14)))
  }
  foliage(m,r,[0,.832*h,0],w*.458,.168*h,tone(leaf,1.08),7)
}

function plane(m:MeshBuilder,r:Rng) {
  const h=r.range(6.3,9.1), a=r.next()*tau
  const bark=0xb4a68d, patch=0x8b806b, leaf=r.pick([0xbf864a,0xb08b47,0xc29850])
  const fork=polar(a,.023*h,.264*h)
  m.cylinder(0,h*.026,0,h*.029,h*.043,h*.052,6,patch)
  limb(m,[0,.027*h,0],fork,h*.03,h*.022,bark,6)
  // December foliage leaves the upper forks visible.
  for(let i=0;i<5;i++) {
    const u=a+i*2.4, spread=i===4?.090:r.range(.19,.31)
    const knot=polar(u,spread*.58*h,r.range(.423,.597)*h)
    const end=polar(u+.28,spread*h,(i===4?.97:r.range(.71,.91))*h)
    const twig=polar(u-.428,(spread+.084)*h,end[1]*.945)
    limb(m,fork,knot,.018*h,.013*h,i%2?patch:bark,5)
    limb(m,knot,end,.013*h,.004*h,bark)
    limb(m,knot,twig,.009*h,.002*h,patch,3)
    limb(m,twig,polar(u-.53,(spread+.117)*h,twig[1]+h*.096),.004*h,0,patch,3)
    limb(m,twig,polar(u-.29,(spread+.148)*h,twig[1]+h*.044),.004*h,0,patch,3)
    limb(m,end,polar(u+.51,(spread+.077)*h,end[1]+h*.082),.005*h,0,patch,3)
    limb(m,end,polar(u+.04,(spread+.025)*h,end[1]+h*.136),.005*h,0,patch,3)
    m.material=6.09
    if(i%2===0) foliage(m,r,end,h*r.range(.087,.152),h*.09,leaf,4)
    else if(r.next()>.14) foliage(m,r,twig,h*.103,h*.072,tone(leaf,.88),4)
    m.material=0
  }
}

function palm(m:MeshBuilder,r:Rng) {
  const h=r.range(4.8,8), a=r.next()*tau, bark=r.pick([0x946945,0x866747])
  const k=h*.041, s=r.range(.91,1.1)
  m.cylinder(0,.31,0,k*1.05,k*1.43,.62,7,bark)
    .cylinder(0,h-.45,0,k*1.56,k*.97,.66,7,tone(bark,.84))
    .cylinder(0,h-.10,0,k*.93,k*1.61,.36,7,0x897047)
  // Alternating facets give the shaft a hint of old leaf bases.
  const ring=(j:number,i:number)=>polar((i+.5*(j%2))*PI/3,k*(1-j*.022),
    .52+(h-1.19)*j/6)
  for(let j=0;j<6;j++) for(let i=0;i<6;i++) {
    const l=ring(j,i), u=ring(j,i+1), e=ring(j+1,i+j%2)
    m.tri(l,u,e,tone(bark,r.range(.90,1.12)))
      .tri(e,u,ring(j+1,i+j%2+1),tone(bark,r.range(.99,1.18)))
  }
  // Each side of a folded frond sweeps back in pointed leaflets.
  for(let i=0;i<18;i++) {
    const tier=i<7?0:i<13?1:2
    const length=s*r.range(.82,1.13)*[2.28,2.12,1.39][tier]
    const rise=s*([-1.01,.41,1.33][tier]+r.range(-.29,.34))
    const green=tone([0x6d743e,0x557541,0x738942][tier],r.range(.9,1.13))
    const curve=(t:number)=>rise*t+s*(4.02-tier*.88)*t*(1-t)
    m.push(0,h-.15+tier*.067,0,a+i*2.4)
    for(let j=0;j<3;j++) {
      const t=j/3, next=t+1/3, width=s*[.34,.421,.224][j]
      const p:V3=[0,curve(t),length*t], q:V3=[0,curve(next),length*next]
      for(const side of sides) {
        const tip:V3=[side*width,curve(next)-.23,length*(next+.083)]
        const edge:V3=[side*width*.74,curve(t)-.13,length*(t+.024)]
        const paint=side>0?green:tone(green,.83)
        if(side>0) m.tri(p,q,tip,paint).tri(p,tip,edge,paint)
        else m.tri(p,tip,q,paint).tri(p,edge,tip,paint)
      }
    }
    m.pop()
  }
}

function planter(m:MeshBuilder,r:Rng) {
  const rust=r.pick([0xa35936,0x92482d,0x996043]), soil=0x563f2b
  m.box(0,.034,0,1.02,.068,.54,tone(rust,.55))
    .box(0,.253,0,1.16,.416,.64,rust)
    .box(0,.467,0,1.09,.02,.57,soil)
  for(const side of sides) {
    m.box(0,.473,.311*side,1.18,.052,.04,tone(rust,1.13))
      .box(.57*side,.474,0,.04,.05,.586,tone(rust,.89))
  }
  for(let i=0;i<3;i++) {
    const x=(i-1)*.365, z=i%2?.079:-.067, y=r.range(.62,.72)
    foliage(m,r,[x,y,z],.291,.31,r.pick([0x5d733f,0x6b803b,0x788648]))
    for(let j=0;j<4;j++) {
      const u=x+r.range(-.155,.155), v=z+r.range(-.116,.116)
      const top:V3=[u,r.range(y+.28,y+.41),v]
      limb(m,[x,y,z],top,.013,.008,0x687533,3)
      m.sphere(u,top[1],v,.04,.078,.04,r.pick([0xbb8caa,0xe6cdc3,0x93588a]),4)
    }
  }
}

function bench(m:MeshBuilder,r:Rng) {
  // Recessed plinth, broken joints on the mosaic top and a raked back.
  const slab=r.pick([0x725946,0x795c4e,0x775f50]), tile=[0xc39d77,0xcca984,0xb08b69,0xd4b992]
  m.box(0,.092,0,1.53,.184,.405,tone(slab,.72))
    .box(0,.286,0,1.88,.238,.548,slab)
    .box(0,.407,0,1.888,.03,.554,0x795d4e)
  for(let row=0;row<3;row++) {
    const count=row===1?9:10, width=1.89/count
    for(let j=0;j<count;j++) m.box(-.945+(j+.5)*width,.436,(row-1)*.185,
      width-.005,.036,.181,r.pick(tile))
  }
  for(const d of sides) {
    const x=d*.812
    m.beam([x,.30,-.255],[x,.843,-.336],.043,bronze,.042)
      .beam([x,.64,-.302],[x,.64,.18],.061,bronze,.032)
      .beam([x,.64,.17],[x,.451,.211],.061,bronze,.034)
  }
  m.push(0,.653,-.248,0,-.15)
    .box(0,0,-.013,1.79,.371,.062,slab)
  for(let j=0;j<12;j++) m.box((j-5.5)*.15,0,.022,.145,.392,.04,r.pick(tile))
  m.pop()
}

function lamp(m:MeshBuilder,r:Rng) {
  const h=r.range(4.20,4.88), coat=tone(steel,r.range(.89,1.13))
  m.box(0,.045,0,.372,.09,.372,charcoal)
    .cylinder(0,.25,0,.111,.149,.403,8,coat)
    .cylinder(0,.447,0,.119,.124,.043,8,0x788084)
    .cylinder(0,h/2+.116,0,.061,.092,h-.555,8,coat)
    .cylinder(0,h-.214,0,.054,.102,.295,8,charcoal)
  for(const side of sides) {
    m.push(0,h-.228,0,side*PI/2,-.23)
      .box(0,0,.333,.117,.072,.699,coat)
      .box(0,.025,.577,.186,.058,.458,coat)
      .box(0,-.022,.59,.146,.038,.39,charcoal)
    m.material=8
    m.box(0,-.041,.594,.121,.016,.34,0xffedbf)
    m.material=0
    m.pop()
  }
}

function bollard(m:MeshBuilder,r:Rng) {
  const paint=tone(steel,r.range(.87,1.1))
  m.box(0,.282,0,.15,.564,.15,paint)
    .box(0,.597,0,.14,.068,.14,0xe0dcc7)
    .box(0,.663,0,.15,.074,.15,paint)
}

function sign(m:MeshBuilder,r:Rng) {
  const paint=r.pick([0x285958,0x315574,0x365956]), ivory=0xf6e5c3
  m.cylinder(0,.088,0,.069,.109,.176,8,steel)
    .cylinder(0,1.364,0,.042,.048,2.58,8,steel)
    .cylinder(0,2.66,0,.04,.056,.054,8,bronze)
  for(const side of sides) {
    const y=side>0?2.444:2.110
    m.box(.176*side,y,0,.89,.291,.124,steel)
    for(const front of [0,PI]) {
      const arrow=front===0?side:-side
      m.push(0,y,0,front)
        .box(.176*arrow,0,.062,.866,.263,.013,ivory)
        .box(.176*arrow,0,.069,.843,.241,.008,paint)
        .box(.351*arrow,0,.077,.217,.026,.01,ivory)
      for(const d of sides)
        m.box(.449*arrow,d*.032,.078,.101,.026,.011,ivory,0,0,-arrow*d*.76)
      // Pictograms remain legible in a street view without fictional labels.
      if(side===1) {
        m.box(0,-.037,.078,.028,.117,.01,ivory)
        for(const dx of [-.043,0,.043])
          m.cylinder(dx,dx===0?.047:.012,.079,.049,.049,.012,7,ivory,0,PI/2)
      } else {
        m.box(0,-.021,.079,.134,.079,.012,ivory)
          .box(0,-.078,.079,.19,.014,.01,ivory)
          .box(.081,-.016,.077,.047,.05,.008,ivory)
        for(const x of [-.032,.025]) m.box(x,.058,.079,.011,.05,.01,ivory,0,0,.32)
      }
      m.pop()
    }
  }
}

// Independent canopy and spice stall share a light steel frame and sewn valance.
function awning(m:MeshBuilder,r:Rng) {
  const dye=r.pick(canvas), neutral=r.pick([0xe3d3ab,0xebdcbf,0xdcc7a0])
  const height=(z:number)=>2.6-.28*z
  for(const d of sides) {
    const x=d*1.119
    for(const z of [-.711,.711]) {
      const h=height(z)-.055
      m.box(x,h/2,z,.048,h,.048,steel)
        .box(x,.052,z,.111,.104,.111,charcoal)
    }
    m.beam([x,height(-.85)-.086,-.85],[x,height(.85)-.086,.85],.051,steel)
      .beam([x,1.99,.711],[x,2.514,0],.032,steel)
      .box(0,height(d*.716)-.051,d*.716,2.37,.08,.061,steel,0,atan2(.28,1))
  }
  const front=height(.87)
  for(let i=0;i<9;i++) {
    const x=(i-4)*.288, l=x-.144, u=x+.144
    const paint=tone(i%2?neutral:dye,r.range(.974,1.035))
    // Low middle seam gives the canvas a slight sag between the rails.
    for(const z of [-.87,0]) {
      const y=height(z)-(z===0?.046:0), q=z+.87, v=height(q)-(q===0?.046:0)
      m.quad([l,v,q],[u,v,q],[u,y,z],[l,y,z],paint)
    }
    const hem=front-.179
    m.quad([l,hem,.87],[u,hem,.87],[u,front,.87],[l,front,.87],paint)
      .quad([l+.065,hem-.061,.87],[u-.065,hem-.061,.87],[u,hem,.87],[l,hem,.87],paint)
  }
  m.box(0,front-.133,.873,2.592,.017,.011,tone(neutral,.91))
  // Two short pendant lights clear the aisle and illuminate the counter.
  for(const d of sides) {
    const x=d*.872
    m.cylinder(x,2.206,.709,.011,.011,.31,4,charcoal)
      .cylinder(x,2.077,.709,.036,.121,.112,7,tone(dye,.75))
    m.material=8
    m.sphere(x,2.024,.709,.064,.077,.064,0xffe5ac,5)
    m.material=0
  }
}

function stall(m:MeshBuilder,r:Rng) {
  awning(m,r)
  const paint=r.pick([0x285b5b,0x704239,0x37516b]), top=0xd0a06a
  m.box(0,.108,.327,1.879,.216,.676,0x543e30)
    .box(0,.487,.327,2.025,.721,.774,paint)
    .box(0,.863,.327,2.105,.072,.843,top)
    .box(0,.991,.103,2.001,.20,.39,tone(oak,.83))
    .box(0,1.097,.103,2.019,.035,.415,top)
  for(const dx of [-.942,0,.942]) m.box(dx,.484,.724,.05,.664,.03,oak)
  for(const y of [.183,.795]) m.box(0,y,.726,1.93,.048,.031,oak)
  const spices=[0xaa3423,0xb4964b,0x849244,0xd58617,0x914a38,0xd7ac62,0x824342,0x896232]
  const offset=Math.floor(r.next()*spices.length)
  for(let i=0;i<8;i++) {
    const x=(i%4-1.5)*.495, z=i<4?.515:.098, y=i<4?.899:1.114
    const tint=spices[(offset+i)%spices.length], h=r.range(.142,.244)
    const bowl=r.pick([0xac8960,0xc5ad87,0xc8b28e])
    m.cylinder(x,y+.087,z,.204,.161,.174,9,bowl)
      .cylinder(x,y+.166,z,.218,.212,.048,9,tone(bowl,1.15))
      .cylinder(x,y+.186+h/2,z,0,.195,h,9,tint)
    if(i%3===0) m.beam([x+.063,y+.184,z],[x+.189,y+.35,z-.083],.026,oak,.047)
  }
}

// A flat equator and two narrow shoulders round out the produce in each tray.
function fruit(m:MeshBuilder,r:Rng,x:number,z:number,color:number) {
  const size=r.range(.091,.102)
  m.push(x,.148,z,r.next()*tau,0,r.range(-.15,.15))
  const top:V3=[0,size*.88,0], bottom:V3=[0,-size*.88,0]
  for(let i=0;i<5;i++) {
    const a=tau*i/5, b=tau*(i+1)/5
    const p=polar(a,size,-.027), q=polar(b,size,-.027)
    const u=polar(a,size*.87,.049), v=polar(b,size*.87,.049)
    m.tri(bottom,q,p,tone(color,.86)).quad(p,q,v,u,color).tri(u,v,top,tone(color,1.08))
  }
  m.pop()
}

function produce(m:MeshBuilder,r:Rng) {
  const frame=r.pick([0x27574f,0x364c54,0x715440])
  for(const x of [-.686,.686]) {
    m.box(x,.316,.328,.069,.632,.072,frame)
      .box(x,.416,-.328,.069,.832,.072,frame)
      .box(x,.205,0,.055,.06,.667,frame)
  }
  // The inclined deck and all its contents rotate about a single pivot.
  m.push(0,.715,0,0,.293)
    .box(0,0,0,1.862,.116,.958,tone(oak,.76))
    .box(0,.065,0,1.812,.024,.915,0x61452d)
  for(const x of [-.921,-.307,.307,.921]) m.box(x,.120,0,.026,.139,.938,oak)
  for(const z of [-.47,0,.47]) m.box(0,.123,z,1.87,.146,.028,oak)
  const colors=[0xe38922,0xb64024,0x8ea13e,0xd3b52d,0xb33b37,0x72903c]
  const offset=Math.floor(r.next()*colors.length)
  for(let i=0;i<6;i++) {
    const x=(i%3-1)*.614, z=i<3?.233:-.233, tint=colors[(offset+i)%colors.length]
    for(let j=0;j<6;j++) {
      const u=x+(j%3-1)*.192, v=z+(j<3?.095:-.095)
      fruit(m,r,u,v,tone(tint,r.range(.87,1.14)))
    }
    const cx=x+.095*r.pick(sides)
    m.push(0,.104,0)
    fruit(m,r,cx,z,tint)
    m.tri([cx,.224,z],[cx+.061,.241,z+.019],[cx+.093,.246,z-.033],0x586c32)
    m.pop()
  }
  m.pop()
}

function coffee(m:MeshBuilder,r:Rng) {
  const paint=r.pick(canvas), ivory=0xf0ddba, brass=0xb7864b, silver=0xb9bcb1
  // Footprint includes two running wheels and two small feet at the handle.
  for(const d of sides) {
    const z=.364*d
    m.cylinder(-.492,.196,z,.196,.196,.071,12,charcoal,0,PI/2)
      .cylinder(-.492,.196,z,.144,.144,.078,10,silver,0,PI/2)
      .cylinder(-.492,.196,z,.073,.073,.09,8,steel,0,PI/2)
      .cylinder(-.492,.196,z,.033,.033,.105,6,brass,0,PI/2)
      .box(.555,.116,z*.77,.067,.232,.063,steel)
      .box(.818,.792,z*.78,.298,.044,.043,steel)
  }
  m.box(.955,.792,0,.054,.062,.611,oak)
    .box(0,.52,0,1.427,.704,.67,tone(paint,.71))
    .box(0,.548,.34,1.375,.52,.024,paint)
    .box(0,.903,0,1.54,.09,.76,oak)
    .box(0,.954,0,1.56,.035,.78,silver)
  for(const x of [-.661,.661]) m.box(x,.545,.354,.028,.566,.02,brass)
  for(const y of [.282,.812]) m.box(0,y,.356,1.34,.026,.022,brass)
  m.cylinder(0,.547,.36,.197,.197,.023,12,brass,0,PI/2)
    .cylinder(0,.547,.369,.167,.167,.024,12,ivory,0,PI/2)
  for(const d of sides) m.sphere(.042*d,.55,.386,.041,.096,.016,0x764734,5)

  // Low espresso machine, drip tray, group heads and a grinder with a hopper.
  m.box(.081,1.132,-.145,.562,.322,.286,steel)
    .box(.081,1.311,-.049,.588,.153,.454,paint)
    .box(.081,1.388,-.049,.588,.022,.454,brass)
    .box(.081,.998,.069,.557,.05,.314,charcoal)
    .box(.081,1.026,.097,.538,.014,.224,silver)
  for(const x of [-.062,.222]) {
    m.cylinder(x,1.221,.079,.061,.051,.064,7,silver)
      .beam([x,1.202,.097],[x+.059,1.202,.276],.027,charcoal)
      .cylinder(x,1.316,.183,.028,.028,.028,7,brass,0,PI/2)
      .cylinder(x,1.084,.083,.050,.036,.105,7,ivory)
      .cylinder(x,1.138,.083,.044,.044,.006,7,0x67402b)
  }
  m.box(.542,1.092,-.112,.176,.244,.202,charcoal)
    .cylinder(.542,1.27,-.112,.115,.066,.144,8,0x684330)
    .cylinder(.542,1.353,-.112,.12,.12,.026,8,brass)
  for(const x of [-.55,-.394]) {
    const n=r.range(.158,.246)
    m.cylinder(x,.972+n/2,.146,.061,.043,n,8,ivory)
      .cylinder(x,.973+n,.146,.064,.064,.018,8,paint)
  }

  // Offset parasol with a fluted edge and a brass finial.
  m.cylinder(-.32,1.76,-.273,.024,.024,1.614,7,brass)
    .cylinder(-.32,2.573,-.273,.042,.066,.121,7,brass)
    .push(-.32,2.53,-.273)
  for(let i=0;i<10;i++) {
    const a=tau*i/10, b=tau*(i+1)/10, col=i%2?ivory:paint
    const left=polar(a,1.122,-.326), right=polar(b,1.122,-.326)
    const hem=polar((a+b)/2,1.094,-.488)
    m.tri([0,0,0],left,right,col)
      .tri(left,hem,right,tone(col,.89))
      .beam([0,-.02,0],polar(a,1.09,-.338),.018,steel)
  }
  m.pop()
}

const models:Record<Prop,(m:MeshBuilder,r:Rng)=>void> = {
  olive,palm,pine,cypress,plane,planter,bench,lamp,awning,stall,coffee,produce,sign,bollard,
}

/** Local metres at ground level. The public face points south (+Z). */
export function emitProp(m:MeshBuilder,kind:Prop,seed:number):void {
  const saved=m.material
  m.material=0
  models[kind](m,new Rng(seed))
  m.material=saved
}
