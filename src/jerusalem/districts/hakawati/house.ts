import type {MeshBuilder, V3} from '../../../mesh.ts'
import {arch, ashlar, bronze, clay, courses, cream, fan, glass, iron, lantern, light,
  mass, ochre, panel, pavers, paving, pi, pot, rail, right, shade, stone, tree} from './details.ts'

const west=-23.26, inner=-11.94, south=10.025, north=-17.43, east=5.315
const gallery=-8.225, terrace=1.874, mid=(inner+east)/2, depth=-3.175
const high=10.474, low=5.466, sash=0xbfa981, green=0x4d6455, lime=0xd4c7ac

// A load-bearing opening between two piers. The wall has front and back
// spandrels, a stone soffit and a projecting archivolt with individual wedges.
function span(m:MeshBuilder,r:number,spring:number,ceiling:number,thick:number) {
  const n=15
  const p=(i:number,offset:number,z:number):V3 =>
    [-Math.cos(i*pi/n)*(r+offset),spring+Math.sin(i*pi/n)*(r+offset),z]
  for(let j=0;j<n;j++) {
    const a=p(j,0,0), b=p(j+1,0,0), u=p(j,0,-thick), v=p(j+1,0,-thick)
    const ta:V3=[a[0],ceiling,0], tb:V3=[b[0],ceiling,0]
    m.quad(a,b,tb,ta,stone)
    m.quad(v,u,[u[0],ceiling,-thick],[v[0],ceiling,-thick],lime)
    m.quad(u,v,b,a,0x938068)
    const key=j===7, out=key?.357:.253, d=key?.181:.103
    const c=p(j,out,d), e=p(j+1,out,d), g=p(j,0,d), h=p(j+1,0,d)
    m.quad(g,h,e,c,key?cream:j%2?0xdac6a9:0xd1bf9f)
    m.quad(a,b,h,g,0xa58a68)
    m.quad(c,e,p(j+1,out,0),p(j,out,0),shade)
    if(key) {
      m.quad(a,g,c,p(j,out,0),ochre)
      m.quad(h,b,p(j+1,out,0),e,ochre)
    }
  }
}

// A segmental frame over two smaller lights, with a sunken stone boss.
// The paired openings follow the original west elevation, Amiri fig. 4.
function pair(m:MeshBuilder,x:number,floor:number,shutters=false) {
  m.push(x,floor,0)
  arch(m,0,0,.032,1.128,1.462,.151,.142,lime,13,true)
  for(const s of [-1,1]) {
    light(m,s*.536,.041,.065,.43,1.445,.067,sash)
    if(shutters) {
      const side=1.554*s
      m.box(side,.818,.077,.464,1.619,.118,green)
      for(let i=0;i<7;i++) panel(m,side,.147+i*.197,.144,.383,.045,0x314a3e)
      m.box(side,.126,.152,.472,.068,.039,0x67705a)
    }
  }
  m.cylinder(0,2.275,.095,.127,.127,.084,12,shade,0,right)
  m.cylinder(0,2.275,.152,.069,.069,.063,10,cream,0,right)
  m.box(0,-.067,.127,2.685,.165,.375,cream)
  m.pop()
}

function hip(m:MeshBuilder,x:number,y:number,z:number,w:number,d:number,h:number,angle=0) {
  m.push(x,y,z,angle)
  const a=w/2, b=d/2, ridge=a-b*.91
  const l:V3=[-ridge,h,0], r:V3=[ridge,h,0]
  m.material=clay
  m.quad([-a,0,b],[a,0,b],r,l,0xbb684b)
  m.quad([a,0,-b],[-a,0,-b],l,r,0xb05c45)
  m.tri([-a,0,-b],[-a,0,b],l,0xaa593f)
  m.tri([a,0,b],[a,0,-b],r,0xc47456)
  m.material=0
  m.box(0,-.099,0,w,.221,d,0xaf8f68)
  m.box(0,-.243,0,w-.193,.134,d-.18,cream)
  m.beam(l,r,.172,0xd68a5e)
  for(const s of [-1,1]) for(const t of [-1,1]) {
    m.beam([s*a,0,t*b],[s*ridge,h,0],.118,0xc37b54)
  }
  for(let i=1;i<6;i++) {
    const v=i/6
    for(const side of [-1,1]) {
      const dx=a*(1-v)+ridge*v
      m.box(0,h*v+.013,side*b*(1-v),2*dx,.032,.052,0x9d513e)
    }
  }
  m.pop()
}

function oldWest(m:MeshBuilder) {
  m.material=ashlar
  // The stair return steps 0.72 m before the rear gallery begins.
  mass(m,west,-12.66,north,south,depth,high,0xcebd9d)
  mass(m,-12.66,inner,-16.274,south,depth,high,0xcebd9d)
  mass(m,-17.71,-12.66,-20.7,north,depth,9.115,0xc5b79d)
  m.material=0
  m.push(west,0,0,-right)
  m.box(-3.702,.54,.036,27.49,.824,.134,0xaa967f)
  for(const z of [-17.372,9.406]) courses(m,z,z+.572,.949,10.193,19)
  for(const z of [-13.375,2.002,7.262]) pair(m,z,6.317,z===2.002)
  pair(m,7.262,1.585,true)
  for(const z of [-13.374,-7.88,1.724]) light(m,z,1.416,.048,.524,1.532,.122,green,true)
  // Retain a blind outline below the balcony where the west door was closed.
  arch(m,-3.666,.265,.051,.821,2.612,.161,.162,0xb8a488,11,true)
  m.material=ashlar
  panel(m,-3.666,.276,.066,1.59,2.622,0xc2af92)
  m.material=0
  for(const h of [5.461,5.738,10.219]) {
    m.box(-3.702,h,.073,27.508,.142,.255,h===5.461?shade:cream)
  }
  const balcony=-5.769
  arch(m,balcony,5.929,.047,1.977,1.366,.147,.123,0xc3ae8c,15)
  for(const dx of [-1.129,0,1.129]) light(m,balcony+dx,5.956,.094,.478,1.794,.081,cream)
  m.box(balcony,5.806,.545,4.638,.232,1.275,stone)
  for(const s of [-1,1]) {
    const x=balcony+s*1.79
    m.box(x,5.53,.398,.413,.335,.755,ochre)
    m.box(x,5.302,.252,.295,.211,.513,shade)
    m.push(balcony+s*2.209,5.928,.571,right)
    rail(m,0,0,0,1.025,5)
    m.pop()
  }
  rail(m,balcony,5.928,1.081,4.41,20)
  for(const x of [-17.152,-10.56,-9.226,-1.266,4.559,9.745]) {
    m.box(x,8.021,.074,.189,4.501,.151,0xd5c5a8)
    m.box(x,10.105,.107,.341,.235,.258,cream)
  }
  m.pop()
  const half=(inner-west)/2
  m.push(west+half,0,south)
  courses(m,-half,-half+.546,.51,10.234,21)
  courses(m,-half+.546,half,.512,1.234,2)
  courses(m,-half+.546,half,4.203,5.194,2)
  pair(m,-2.493,6.227)
  pair(m,1.553,6.227,true)
  pair(m,-2.493,1.347,true)
  light(m,2.629,.222,.071,.628,2.175,.17,green,true)
  m.box(0,5.421,.091,half*2+.056,.217,.271,cream)
  m.box(0,.304,.114,half*2,.364,.236,shade)
  m.pop()
  m.push(west+half,0,north,pi)
  pair(m,2.471,6.261)
  light(m,2.471,1.208,.051,.615,1.651,.163,sash,true)
  m.pop()
  m.push(-15.183,0,-20.7,pi)
  for(const y of [1.141,5.375]) light(m,0,y,.046,.64,1.625,.142,green)
  m.pop()
  m.box(-15.185,9.19,-19.065,5.411,.256,3.543,cream)
  // The 2009 west photograph shows a level north end and a tiled south roof.
  mass(m,west-.16,-12.51,north-.135,-3.297,10.406,10.619,0xbfae95)
  mass(m,-12.51,inner+.16,-16.362,-3.297,10.406,10.619,0xbfae95)
  m.box(west,10.871,-10.374,.244,.581,14.27,stone)
  m.box(inner,10.871,-9.803,.244,.581,13.042,stone)
  m.box(-17.96,10.871,north,10.6,.581,.245,stone)
  hip(m,west+half,10.701,3.427,13.801,11.89,2.374,right)
}

function northRooms(m:MeshBuilder) {
  m.material=ashlar
  mass(m,inner,5.049,-16.274,gallery,depth,10.803,0xc7b698)
  m.material=0
  m.push(-3.443,0,-16.274,pi)
  for(const x of [-5.586,0,5.586]) {
    pair(m,x,1.418)
    light(m,x,6.695,.051,1.11,1.848,.167,sash,true)
  }
  m.box(0,5.513,.119,17.123,.213,.309,cream)
  m.pop()
  hip(m,-3.446,11.018,-12.251,17.491,8.606,2.041)

  // Deep-set north gallery above the three ground-floor doorways.
  m.push(mid,0,gallery)
  const bay=(east-inner)/3
  for(let i=-1;i<=1;i++) {
    const x=i*bay
    arch(m,x,.213,.058,.848,2.329,.182,.282,i?0x493a2e:0x382f29,13,true)
    fan(m,x,2.542,.111,.81,6,sash)
    m.box(x,1.341,.105,.067,2.281,.081,bronze)
    for(const s of [-1,1]) {
      light(m,x+1.833*s,1.29,.062,.392,1.13,.069,sash)
      panel(m,x+s*.438,.411,.087,.557,1.625,0x634736)
    }
    arch(m,x,5.992,.051,2.16,1.728,.244,.271,0x685a46,15,true)
    for(const s of [-1,1]) light(m,x+s*.821,6.071,.073,.676,1.597,.098,green)
    rail(m,x,5.965,.363,4.372,15)
  }
  for(let i=0;i<=3;i++) {
    const x=bay*(i-1.5)
    m.box(x,8.056,.13,.337,4.626,.293,stone)
    m.box(x,10.369,.176,.53,.245,.432,cream)
  }
  m.box(0,5.63,.149,bay*3,.337,.541,cream)
  m.box(0,10.515,.135,bay*3,.229,.389,cream)
  m.pop()
  m.push(inner,0,-3.168,right)
  for(const u of [-2.342,2.342]) {
    light(m,u,1.226,.04,.674,1.435,.128,sash)
    pair(m,u,6.359)
  }
  m.pop()
}

function eastRooms(m:MeshBuilder) {
  const width = 15.18-east, x=east+width/2
  m.material=ashlar
  mass(m,east,15.18,gallery,terrace,depth,14.064,0xcfbfa4)
  mass(m,east,15.18,terrace,south,depth,low,stone)
  m.material=0
  m.push(east,0,-3.17,-right)
  pair(m,-2.315,1.411)
  light(m,2.17,1.191,.057,.718,1.798,.112,sash)
  light(m,.055,8.688,.077,1.299,2.326,.177,sash,true)
  m.box(0,7.811,.093,10.085,.196,.222,cream)
  m.pop()
  // A high gable rises above the south terrace, with a small round vent.
  m.push(x,0,terrace)
  for(const y of [5.767,10.067]) light(m,0,y,.049,1.121,1.789,.122,sash,true)
  m.box(0,8.911,.053,width+.166,.196,.239,cream)
  m.box(0,13.847,.117,width+.284,.213,.313,cream)
  m.tri([-width/2,14.061,0],[width/2,14.061,0],[0,15.617,0],lime)
  m.cylinder(0,14.588,.062,.425,.425,.201,16,cream,0,right)
  m.cylinder(0,14.588,.174,.327,.327,.059,16,0x796c5b,0,right)
  for(const s of [-1,1]) {
    const a:V3=[s*(width/2+.262),14.051,.25], b:V3=[0,15.717,.25]
    m.beam(a,b,.178,cream)
    m.material=clay
    const p:V3=[a[0],a[1],-10.351], q:V3=[0,b[1],-10.351]
    if(s===1) m.quad(a,p,q,b,0xb4694a)
    else m.quad(p,a,b,q,0xa3523d)
    m.material=0
  }
  m.box(0,15.717,-5.028,.168,.151,10.719,0xd2855c)
  m.pop()
  m.push(x,0,south)
  courses(m,width/2-.571,width/2,.192,5.305,12)
  courses(m,-width/2,width/2-.571,4.169,5.228,2)
  pair(m,-2.487,1.419,true)
  light(m,2.349,1.407,.041,.741,1.458,.138,green)
  m.pop()
  m.push(15.18,0,6.002,right)
  for(const i of [-2.18,2.18]) light(m,i,1.443,.054,.627,1.242,.14,green)
  m.pop()
}

function porch(m:MeshBuilder) {
  const front=15.754, width=7.54, post=.923, half=width/2
  m.push(mid,0,0)
  m.material=ashlar
  mass(m,inner-mid,east-mid,terrace,south,depth,low,0xd3bea0)
  m.material=0
  m.push(0,0,south)
  for(const s of [-1,1]) {
    courses(m,s*5.901-2.259,s*5.901+2.259,4.139,5.227,2)
  }
  for(const s of [-1,1]) pair(m,s*5.901,1.358,true)
  arch(m,0,.181,.047,1.732,2.157,.319,.42,0x302e27,15,true)
  for(const s of [-1,1]) {
    panel(m,s*.775,.214,.094,1.395,2.19,0x533f31)
    panel(m,s*.775,.566,.116,1.121,1.691,0x43504d)
    m.box(s*.148,1.167,.194,.057,.509,.135,bronze)
  }
  fan(m,0,2.338,.127,1.691,10,sash)
  m.pop()
  m.push(0,0,terrace,pi)
  for(const u of [-5.693,0,5.693]) {
    arch(m,u,.187,.042,1.507,2.14,.257,.329,0x413b2e,13,true)
    for(const s of [-1,1]) panel(m,u+s*.714,.348,.116,1.205,1.903,glass)
    fan(m,u,2.327,.086,1.477,7,green)
  }
  m.pop()
  const near=south+.034, far=front-post
  for(const side of [-1,1]) {
    const x=side*(half-post/2)
    for(const z of [near+post/2,front-post/2]) {
      m.material=ashlar
      m.box(x,2.232,z,post,5.815,post,stone)
      m.material=0
      m.box(x,.506,z,1.116,.745,1.116,ochre)
      m.box(x,.937,z,1.056,.133,1.056,cream)
      for(const v of [1.32,1.751,2.634,3.062,3.495,3.928,4.36,4.792]) {
        m.box(x,v,z,post+.019,.027,post+.019,0xb0997c)
      }
      m.box(x,2.261,z,1.077,.205,1.077,cream)
      m.box(x,4.97,z,1.106,.257,1.106,0xe0cdab)
    }
    m.push(side*half,0,(near+post+far)/2,side*right)
    span(m,(far-near-post)/2,2.444,5.235,post)
    m.pop()
  }
  m.push(0,0,front)
  span(m,half-post,1.964,5.235,post)
  m.pop()
  mass(m,-half-.238,half+.238,south-.153,front+.276,5.141,5.46,cream)
  mass(m,-half-.116,half+.116,south-.136,front+.124,5.456,5.578,0xb5a28a)
  const z=(south+front)/2
  m.cylinder(0,4.784,z,.038,.036,.73,7,iron)
  lantern(m,0,4.078,z)
  for(const s of [-1,1]) {
    m.box(s*3.282,2.541,front+.192,.069,.061,.412,iron)
    lantern(m,s*3.282,2.787,front+.328)
    pot(m,s*2.417,.158,front+.423,1.142)
    pot(m,s*4.351,.158,front-.169,1.331)
  }
  // Layered ivy along the front ledge, leaving the full arch readable.
  for(let i=0;i<19;i++) {
    const x=i*.401-3.594, y=5.596-.162*Math.sin(i*1.09)
    m.sphere(x,y,front+.241,.383,.26,.36,i%3?0x586d39:0x76834a,5)
    if(i<4||i>14) m.sphere(x,y-.278,front+.29,.257,.349,.176,0x46572f,5)
  }
  m.pop()

  // The low terrace extends over the bay added to the southeast corner.
  mass(m,inner-.149,15.325,terrace-.136,south+.174,5.326,5.592,cream)
  m.material=pavers
  mass(m,inner+.149,15.114,terrace+.073,south-.141,5.587,5.652,0xcaba9f)
  m.material=0
  for(const z of [2.338,9.553]) paving(m,1.597,5.668,z,26.511,.25,0xb39c7e)
  for(const x of [-11.447,14.695]) paving(m,x,5.669,5.958,.239,6.99,0xb39c7e)
  for(const x of [-9.979,-5.664,2.665,12.57]) pot(m,x,5.659,9.102,.846)
  for(const z of [south,terrace]) {
    const n=z===south?7:5, end=z===south?15.18:east
    const w=(end-inner)/n
    for(let i=0;i<=n;i++) {
      const x=inner+w*i
      m.box(x,6.091,z,.303,1.019,.323,stone)
      m.box(x,6.611,z,.384,.125,.405,cream)
      if(i<n) {
        rail(m,x+w/2,5.629,z,w-.182,10,.844,0x5c5a48)
        if(z===south) for(let j=0;j<5;j++) {
          const a=x+.093+j*(w-.186)/5, b=a+(w-.186)/5
          for(const s of [-1,1]) m.beam([a,6.106+.305*s,z],[b,6.106-.305*s,z],.027,iron)
        }
      }
    }
  }
  m.push(15.146,5.631,5.968,right)
  rail(m,0,0,0,8.113,24,.844,0x5c5a48)
  m.pop()
}

function garden(m:MeshBuilder) {
  m.material=pavers
  mass(m,inner,east,gallery,terrace,depth,.145,0xc8b89c)
  // The service road clips the southeast corner of the drive at an angle.
  const apron:V3[]=[[-19.28,.141,18.226],[8.125,.141,18.226],
    [15.616,.141,south-.012],[-19.28,.141,south-.012]]
  m.quad(apron[0],apron[1],apron[2],apron[3],0xcdbc9e)
  for(let j=0;j<4;j++) {
    const a=apron[j], b=apron[(j+1)%4]
    m.quad([a[0],depth,a[2]],[b[0],depth,b[2]],b,a,shade)
  }
  m.material=0
  m.push(mid,0,-3.177)
  for(const side of [-1,1]) {
    paving(m,side*7.61,.166,0,.203,8.617,0x8c7761)
    paving(m,0,.168,side*4.414,15.399,.191,0x8c7761)
    for(const t of [-1,1]) {
      const x=side*4.174, z=t*2.516
      paving(m,x,.17,z,4.872,1.838,shade)
      paving(m,x,.188,z,4.491,1.515,0x8f795d)
      for(const k of [-1,1]) {
        m.sphere(x+k*1.706,.409,z,.509,.391,.607,k<0?0x58633b:0x77834f,6)
      }
      if(t===side) tree(m,x,.153,z,1.222,true)
      else pot(m,x,.179,z,1.233)
    }
  }
  // Cut octagonal stone basin, narrow inner lip and a raised bowl.
  m.cylinder(0,.216,0,1.327,1.432,.168,8,shade,pi/8)
  m.cylinder(0,.431,0,1.161,1.251,.406,8,0xc4ac85,pi/8)
  m.cylinder(0,.673,0,1.24,1.24,.135,8,cream,pi/8)
  m.cylinder(0,.751,0,1.077,1.077,.031,8,0x416f72,pi/8)
  m.cylinder(0,.985,0,.174,.284,.637,9,0x92785b)
  m.cylinder(0,1.292,0,.512,.161,.216,12,0xbfa47c)
  m.cylinder(0,1.41,0,.448,.448,.035,12,0x608586)
  m.cylinder(0,1.517,0,.069,.14,.186,8,bronze)
  m.pop()
  for(const x of [-17.482,-13.448,4.68,7.816]) {
    m.box(x,.341,13.477,2.615,.41,4.195,0xad9475)
    m.box(x,.571,13.477,2.689,.123,4.254,cream)
    m.box(x,.646,13.477,2.383,.063,3.926,0x67543b)
    for(const z of [12.294,13.553,14.745]) {
      m.sphere(x,.981,z,.858,.641,.797,z<13?0x627844:0x4c643a,6)
    }
    if(x===-17.482||x===7.816) tree(m,x,.655,13.465,1.457)
  }
}

// The 1965–68 addition follows the outside corners of OSM way 275617413.
// Keep its squared windows and floor bands distinct from the older galleries.
function wingFace(m:MeshBuilder,length:number,bays:number,terraces:boolean) {
  const step=length/bays, w=Math.min(2.508,step*.636)
  for(let row=0;row<5;row++) {
    const y=.873+row*3.042
    m.box(0,y-.716,.041,length+.084,.156,.133,0xd6c4a9)
    for(let i=0;i<bays;i++) {
      const x=(i-(bays-1)/2)*step, wide=terraces&&i%3===1&&row>0
      const h=wide?2.213:1.586, bottom=y-(wide?.615:0)
      panel(m,x,bottom,.033,w,h,0x343c39)
      for(const s of [-1,1]) {
        const tint=(row*3+i+s)%4===0?0x8b978f:0x485a5e
        panel(m,x+s*w*.245,bottom+.075,.061,w*.444,h-.141,tint)
      }
      panel(m,x,bottom,.075,.069,h,0xc7bdab)
      panel(m,x,y+1.19,.078,w,.071,0xb9b293)
      m.box(x,y+1.658,.111,w+.212,.149,.26,cream)
      if(wide) {
        m.box(x,bottom-.057,.524,w+.569,.202,1.223,stone)
        m.box(x,bottom+.317,1.025,w+.488,.626,.186,0xd2c4ae)
        for(const s of [-1,1]) m.box(x+s*(w/2+.198),bottom+.299,.51,.163,.642,1.124,lime)
        rail(m,x,bottom+.57,1.035,w+.524,6,.377)
      } else m.box(x,bottom-.039,.116,w+.185,.111,.242,0xbba890)
    }
  }
  m.box(0,15.126,.093,length-.115,.269,.246,cream)
}

function newWing(m:MeshBuilder) {
  const w=5.049, e=28.19, n=-34.546, s=1.874, t=15.43
  m.material=ashlar
  mass(m,w,e,n,gallery,depth,t,0xd2c2a6)
  mass(m,15.18,e,gallery,s,depth,t,0xcdbc9e)
  m.material=0
  m.push((w+e)/2,0,n,pi)
  wingFace(m,e-w,6,true)
  m.pop()
  m.push(e,0,(n+s)/2,right)
  wingFace(m,s-n,9,false)
  m.pop()
  m.push(w,0,(n-16.274)/2,-right)
  wingFace(m,-16.274-n,5,false)
  m.pop()
  m.push((15.18+e)/2,0,s)
  wingFace(m,e-15.18,3,true)
  m.pop()
  // Follow the elbow in the plan so that the old gable remains exposed.
  for(const [a,b,c,d] of [[w,e,n,gallery],[15.18,e,gallery,s]]) {
    mass(m,a,b,c,d,15.393,15.499,0xb7ad97)
    for(const x of [a+.139,b-.139]) m.box(x,15.772,(c+d)/2,.245,.697,d-c,stone)
    m.box((a+b)/2,15.772,d-.147,b-a,.703,.248,cream)
  }
  m.box((w+e)/2,15.772,n+.147,e-w,.703,.247,cream)
  m.material=ashlar
  mass(m,9.557,17.693,-25.061,-18.175,15.473,16.782,0xc7b898)
  m.material=0
  mass(m,9.434,17.812,-25.192,-18.058,16.763,16.988,0xe0d0b4)
}

export function mainHouse(m:MeshBuilder) {
  const saved=m.material
  oldWest(m)
  northRooms(m)
  eastRooms(m)
  porch(m)
  newWing(m)
  garden(m)
  m.material=saved
}
