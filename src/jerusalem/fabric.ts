import type { MeshBuilder, V3 } from '../mesh.ts'
import type { Style, Use } from './period.ts'

/** Metres about the centre of a plot, +Z towards the street before yaw.
 * The caller supplies centre ground elevation and an unsigned integer seed. */
export type House = {
  x:number, y:number, z:number, yaw:number, w:number, d:number,
  floors:number, seed:number, use:Use, landing?:number
}

type Rect = {l:number, r:number, back:number, front:number}
type Roof = 'court' | 'terrace' | 'dome' | 'vault' | 'hip' | 'gable' | 'step'
const stone = [0xc6ad90,0xb9a082,0xd1baa0,0xc8b496,0xbba58d,0xd0b28d,0xbca690,0xc5b395]
const lime = [0xd2c2aa,0xbdae9d,0xc6b6a3,0xceb99c,0xb8aa95,0xd5c6b4,0xc3b6a2,0xcabaa5]
const terrace = [0xad957b,0xbbac95,0xc5b39b,0xa99782,0xc5b099,0xb9a186]
const fired = [0x986047,0xab7251,0x99634e,0xa96b53,0x996149,0xb17b57]
const clay = [0xab5741,0xa7644b,0xb87552,0x994f3b,0xa45643,0xb1664e]
const shutters = [0x45645c,0x57605a,0x516c72,0x665446,0x436057,0x745340]
const timber = [0x77523a,0x634736,0x724735,0x6c5340]
const shadow = 0x352c29
const reveal = 0xe0cbb0
const skirt = -3.15

// Independent samples prevent a new window detail from changing a roof.
function sample(seed:number, channel:number) {
  let a = seed + Math.imul(channel,0x9e3779b9) | 0
  a = Math.imul(a ^ a>>>16,0x7feb352d)
  a = Math.imul(a ^ a>>>15,0x846ca68b)
  return ((a ^ a>>>16) >>> 0) / 4294967296
}

function walls(m:MeshBuilder, {l,r,back:b,front:f}:Rect, lo:number, hi:number, c:number) {
  m.quad([l,lo,f],[r,lo,f],[r,hi,f],[l,hi,f],c)
  m.quad([r,lo,b],[l,lo,b],[l,hi,b],[r,hi,b],c)
  m.quad([l,lo,b],[l,lo,f],[l,hi,f],[l,hi,b],c)
  m.quad([r,lo,f],[r,lo,b],[r,hi,b],[r,hi,f],c)
}

function top(m:MeshBuilder, {l,r,back:b,front:f}:Rect, y:number, c:number) {
  m.quad([l,y,f],[r,y,f],[r,y,b],[l,y,b],c)
}

// A deep open court and a shallow inset roof have the same topology.
function rim(m:MeshBuilder, a:number, b:number, h:number, cut:Rect, c:number) {
  const {l,r,back:u,front:v} = cut
  m.quad([-a,h,b],[a,h,b],[r,h,v],[l,h,v],c)
  m.quad([a,h,-b],[-a,h,-b],[l,h,u],[r,h,u],c)
  m.quad([-a,h,-b],[-a,h,b],[l,h,v],[l,h,u],c)
  m.quad([a,h,b],[a,h,-b],[r,h,u],[r,h,v],c)
}

// Shallow domestic roof crown. Two rings with eight flat facets each
// leave a rounded profile at city scale without a drum or tall finial.
function dome(m:MeshBuilder, x:number, z:number, y:number, radius:number, rise:number, c:number) {
  m.material = 0
  const p:V3 = [x,y+rise,z]
  let a:V3 = [x,y,z+radius], b:V3 = [x,y+rise*.73,z+radius*.67]
  const first = a, second = b
  for (let i=1; i<=8; i++) {
    const u = Math.sin(i*Math.PI/4)*radius, v = Math.cos(i*Math.PI/4)*radius
    const d:V3 = i===8 ? first : [x+u,y,z+v]
    const e:V3 = i===8 ? second : [x+u*.67,y+rise*.73,z+v*.67]
    m.quad(a,d,e,b,c).tri(b,e,p,c)
    a=d
    b=e
  }
}

// A low barrel over one room. The two ends close against the terrace.
function vault(m:MeshBuilder, x:number, z:number, y:number, a:number, b:number, c:number) {
  m.material = 0
  m.push(x,y,z)
  const rise = a*.47
  const row = (v:number):V3[] => [[-a,0,v],[-a*.62,rise*.72,v],[0,rise,v],[a*.62,rise*.72,v],[a,0,v]]
  const front = row(b), back = row(-b)
  for (let i=0; i<4; i++)
    m.quad(front[i],front[i+1],back[i+1],back[i],c)
  for (let i=1; i<4; i++) {
    m.tri(front[0],front[i+1],front[i],c)
    m.tri(back[0],back[i],back[i+1],c)
  }
  m.pop()
}

function pitched(m:MeshBuilder, a:number, b:number, y:number, rise:number, hip:boolean, c:number) {
  // Work along the longer side of the roof. The eave closes underneath
  // so the street camera can look up past the wall.
  if (b>a) {
    m.push(0,0,0,Math.PI/2)
    const t=a
    a=b
    b=t
  } else m.push(0,0,0)
  a+=.18
  b+=.18
  const ridge = hip ? Math.max(.28,a-b*.86) : a
  const l:V3 = [-ridge,y+rise,0], r:V3 = [ridge,y+rise,0]
  m.material = 0
  m.quad([-a,y-.12,-b],[a,y-.12,-b],[a,y-.12,b],[-a,y-.12,b],0x5d4336)
  walls(m,{l:-a,r:a,front:b,back:-b},y-.12,y,0x78503d)
  m.material = 10
  m.quad([-a,y,b],[a,y,b],r,l,c)
  m.quad([a,y,-b],[-a,y,-b],l,r,c)
  if (!hip) m.material = 14
  m.tri([-a,y,-b],[-a,y,b],l,hip ? c : 0xc1ab92)
  m.tri([a,y,b],[a,y,-b],r,hip ? c : 0xc1ab92)
  m.pop()
  return ridge
}

function fragment(m:MeshBuilder, a:number, z:number, w:number, lo:number, hi:number,
  c:number, seed:number, blocks:number) {
  // Seat every remaining block on a surviving course. Ground elevation
  // elsewhere in the plot is unknown and can fall away on a hillside.
  if (blocks) {
    const width=Math.min(1.35,w/blocks*.9)
    const gap=w-width*blocks
    const split=1+Math.floor(sample(seed,31)*(blocks-1))
    for (let i=0;i<blocks;i++) {
      const t=(width*(i+.5)+gap*(i<split ? .12 : .91))/w
      const y=lo+(hi-lo)*t
      const depth=Math.abs(hi-lo)*width/w+.15
      const rise=.13+.22*sample(seed,i)
      m.box(a+w*(t-.5),y+(rise-depth)/2,z,width,rise+depth,.53,stone[(seed+i)&7])
    }
    return
  }
  const f=z+.28, b=z-.28, l=a-w/2, r=a+w/2
  m.quad([l,skirt,f],[r,skirt,f],[r,hi,f],[l,lo,f],c)
  m.quad([r,skirt,b],[l,skirt,b],[l,lo,b],[r,hi,b],c)
  m.quad([l,skirt,b],[l,skirt,f],[l,lo,f],[l,lo,b],c)
  m.quad([r,skirt,f],[r,skirt,b],[r,hi,b],[r,hi,f],c)
  m.quad([l,lo,f],[r,hi,f],[r,hi,b],[l,lo,b],0xb6a080)
}

function ruins(m:MeshBuilder, a:number, b:number, seed:number, c:number, detail:0|1) {
  const rise=1.25+sample(seed,0)*1.45
  const side=seed&1 ? -1 : 1
  for (let layer=0;layer<=detail;layer++) {
    fragment(m,0,-b+.28,a*2-.06,side>0 ? rise : .61,side>0 ? .61 : rise,c,seed,layer*6)
    m.push(side*(-a+.28),0,.28,Math.PI/2)
    fragment(m,b*.24,0,b*1.52-.62,.58,rise*.92,c,seed+6,layer*4)
    m.pop()
    fragment(m,side*a*.39,b-.33,a*.99,.37,.8+sample(seed,1),c,seed+10,layer*3)
  }
}

// All facade relief is drawn facing local +Z. The offset between layers is
// large enough to resolve after the metre coordinates are packed as floats.
function panel(m:MeshBuilder, x:number, y:number, z:number, w:number, h:number, c:number) {
  const l=x-w/2, r=x+w/2
  m.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],c)
}

function light(m:MeshBuilder, x:number, y:number, z:number, w:number, h:number, c:number, arch=0) {
  const t=y+h-arch, s=t+arch*.69
  panel(m,x,y,z,w,h-arch,c)
  if (arch && arch<.61) {
    const u=t+arch*.5, v=t+arch*.87
    m.quad([x-w*.5,t,z],[x+w*.5,t,z],[x+w*.433,u,z],[x-w*.433,u,z],c)
    m.quad([x-w*.433,u,z],[x+w*.433,u,z],[x+w*.25,v,z],[x-w*.25,v,z],c)
    m.tri([x-w*.25,v,z],[x+w*.25,v,z],[x,t+arch,z],c)
  } else if (arch) {
    m.quad([x-w*.5,t,z],[x+w*.5,t,z],[x+w*.35,s,z],[x-w*.35,s,z],c)
    m.tri([x-w*.35,s,z],[x+w*.35,s,z],[x,t+arch,z],c)
  }
}

function entrance(m:MeshBuilder, x:number, arch:number, wood:number, modern:boolean, trim:number) {
  const w=modern ? 1.53 : 1.22
  light(m,x,-.08,.018,w+.41,2.57+arch*.65,trim,arch)
  light(m,x,-.08,.037,w+.13,2.39+arch*.65,shadow,arch)
  // Return the stone jambs to the deeply shaded opening.
  const spring=2.34-arch*.35
  for (const side of [-1,1]) {
    const post=x+side*(w*.5+.065)
    const u=post+side*.14
    const leaf=x+side*w*.245
    const a=side>0 ? .015 : .155, b=side>0 ? .155 : .015
    panel(m,post+side*.07,.03,.155,.14,spring-.03,trim)
    m.quad([post,.03,a],[post,.03,b],[post,spring,b],[post,spring,a],0xb49c7c)
    m.quad([u,.03,b],[u,.03,a],[u,spring,a],[u,spring,b],0xb49c7c)
    m.quad([post,spring,b],[u,spring,b],[u,spring,a],[post,spring,a],trim)
    panel(m,leaf,-.05,.061,w*.46,2.08,wood)
    if (modern) {
      panel(m,leaf,.96,.072,w*.36,.86,0x364242)
      panel(m,leaf,1.26,.088,w*.38,.06,0xb2aa99)
    } else {
      panel(m,leaf,.49,.075,w*.45,.085,0x493529)
      panel(m,leaf,1.62,.075,w*.45,.085,0x493529)
    }
  }
  panel(m,x,1.95,.076,w,.083,0x492f23)
  panel(m,x+.11,.91,.087,.067,.16,0xbf9558)
  m.box(x,.046,.12,w+.37,.17,.28,0xb29c80)
  if (!arch) m.box(x,2.48,.112,w+.65,.18,.268,modern ? 0xded3bd : 0xb8a288)
  else {
    const t=2.335+arch*.65
    m.quad([x-.08,t,.066],[x+.08,t,.066],[x+.14,t+.23,.066],[x-.14,t+.23,.066],0xb69b7a)
  }
}

function lights(m:MeshBuilder, x:number, y:number, n:number, w:number, h:number, arch:number, frame:boolean) {
  const pitch=w*1.26
  for (let i=0;i<n;i++) {
    const u=x+(i-(n-1)/2)*pitch
    if (frame) light(m,u,y-.08,.018,w+.17,h+.18,reveal,arch+.05)
    light(m,u,y,.042,w,h,shadow,arch)
  }
  panel(m,x,y-.11,.065,n*pitch+.1,.12,0xa48b71)
}

function balcony(m:MeshBuilder, x:number, y:number, w:number, rail:number) {
  m.box(x,y,.125,w,.14,.294,0xdac9af)
  panel(m,x,y+.14,.249,w-.12,.33,0xb8ab98)
  panel(m,x,y+.74,.26,w-.12,.06,rail)
  for (let i=-1;i<=1;i++)
    panel(m,x+i*(w*.5-.09),y+.08,.259,.052,.68,rail)
}

// A few projecting timber bays in the later Old City. The screen reads
// as a dark reveal behind a light lattice, even in an oblique view.
function oriel(m:MeshBuilder, y:number, wood:number) {
  m.box(0,y+1.53,.111,2.02,1.94,.25,wood)
  panel(m,0,y+.86,.25,1.84,1.47,shadow)
  for (let i=-3;i<=3;i++)
    panel(m,i*.24,y+.86,.267,i===0 ? .095 : .044,1.47,0xa57a51)
  for (let i=1;i<=5;i++)
    panel(m,0,y+.86+i*.236,.279,1.84,i===3 ? .088 : .045,0xa57a51)
  panel(m,0,y+.62,.266,1.93,.12,0x452e22)
  panel(m,0,y+2.39,.269,2.04,.12,0x553a29)
}

function frontage(a:number,floors:number,seed:number,modern:boolean,villa:boolean){
  const count=Math.max(2,Math.min(floors>=3 ? 4 : 5,Math.floor(2*a/(modern ? 2.85 : 2.48))))
  const bay=2*a/count
  const middle=(count-1)*.5
  const center=villa || modern
  const entry=Math.round(sample(seed,12)*(count-1))
  const door=center ? 0 : (entry-middle)*bay
  return {count,bay,middle,center,entry,door}
}

function facade(m:MeshBuilder, a:number, pitch:number, floors:number, seed:number, style:Style,
  modern:boolean, villa:boolean, village:boolean, setback:number, slots:number, detail:0|1) {
  const classical=style==='hasmonean' || style==='herodian' || style==='roman'
  const early=style==='byzantine' || style==='umayyad'
  const medieval=style==='medieval' || style==='mamluk'
  const paired=!classical && !early && !modern && !medieval
  const wood=timber[seed&3]
  const paint=shutters[(seed>>>3)%6]
  const {count,bay,middle,center,entry,door}=frontage(a,floors,seed,modern,villa)
  const pair=floors>1 && a>3.3 && !village && (villa || (paired && sample(seed,15)<.69))
  const aperture=modern ? 0x435152 : shadow
  // Reserve the last few faces at city scale for the primary openings.
  // The jambs, arches and door leaves go over these at street scale.
  m.material=0
  panel(m,door,.04,.011,1.2,1.99,shadow)
  if (floors>1) {
    const y=pitch*(floors-1)
    for (let j=0;j<count && slots>1;j++) {
      const x=((j%2 ? count-1-(j>>1) : j>>1)-middle)*bay
      if (pair && Math.abs(x)<2.31) continue
      panel(m,x,y+1.04,.01-setback,modern ? 1.8 : .73,medieval ? .7 : early ? .94 : 1.04,aperture)
      slots--
    }
  }
  if (!detail) return
  const arch=classical || modern || (early && sample(seed,13)<.47) ? 0 : medieval ? .73 : .57
  const wide=medieval && sample(seed,14)<.43
  const trim=villa && style!=='late-ottoman' && sample(seed,20)<.4 ? 0xc89179 : reveal
  entrance(m,door,arch,modern ? paint : wood,modern,trim)
  if(style==='mamluk'&&sample(seed,31)<.16&&!village){
    for(const dir of [-1,1])for(let k=0;k<3;k++)
      panel(m,door+dir*.745,.18+k*.58,.16,.14,.25,0x926752)
  }
  for (let i=0;i<floors;i++) {
    const upper=i>0, y=i*pitch
    const group=pair && i===floors-1
    if (setback && i===floors-1) m.push(0,0,-setback)
    if (group && !villa && style!=='ottoman' && sample(seed,19)<.3)
      oriel(m,y,wood)
    else if (group) {
      lights(m,0,y+.81,villa ? 3 : 2,.73,1.72,.41,true)
      if (villa) balcony(m,0,y+.58,3.1,0x453f36)
    }
    if (modern && upper && !village && (floors<=3 || i===1))
      balcony(m,0,y+.39,Math.min(4.8,a*1.33),0x4c5551)
    for (let j=0;j<count;j++) {
      const x=!upper && center && count===2 ? (j ? 1 : -1)*a*.67 : (j-middle)*bay
      if (!upper && (center ? Math.abs(x)<1.5 : j===entry)) continue
      if (group && Math.abs(x)<2.31) continue
      if (modern) {
        const w=Math.min(bay*.72,!upper ? 2*(Math.abs(x)-1.1) : 2.18,2.18)
        const bottom=upper ? y+.81 : y+1.05
        panel(m,x,bottom-.07,.017,w+.16,1.52,0xe1d4c2)
        panel(m,x,bottom,.038,w,1.35,aperture)
        panel(m,x+w*.09,bottom,.063,.065,1.35,0xb5afa2)
        if (!upper) panel(m,x,bottom,.062,w,.19,0x596868)
      } else if (!upper && wide) {
        const w=Math.min(1.8,bay*.65)
        lights(m,x,.15,1,w,2.51,.82,true)
        if ((seed+j)%3) panel(m,x,.11,.056,w*.87,1.66,wood)
      } else if (!upper && !villa) {
        // Small high lights on the street allow a more open court inside.
        const w=classical ? .53 : .67
        light(m,x,1.6,.028,w,.8,shadow,early ? .26 : 0)
        panel(m,x,1.49,.041,w+.12,.105,0xb49a78)
        if (!early) panel(m,x,2.39,.043,w+.25,.17,reveal)
        if ((seed+j)%3) panel(m,x,1.6,.059,.066,.75,wood)
      } else {
        const h=villa ? 1.55 : 1.23
        const w=villa ? .89 : .77
        if ((early || medieval) && upper && !village) {
          lights(m,x,y+1,1,w,h+.17,medieval ? .65 : .38,false)
          if (floors<3 && (seed+j)%3) panel(m,x,y+1,.057,.07,1.31,wood)
        } else {
          panel(m,x,y+.86,.016,w+.17,h+.17,reveal)
          panel(m,x,y+.94,.036,w,h,shadow)
          const shutter=villa ? paint : wood
          if ((seed+j+i)%4===0 || village) {
            panel(m,x,y+.94,.051,w*.92,h*.94,shutter)
            panel(m,x,y+.94,.068,.044,h*.94,shadow)
          } else if (floors<=3) {
            for (const sign of [-1,1])
              panel(m,x+sign*(w*.5+.18),y+.94,.055,.28,h,shutter)
          }
        }
      }
    }
  }
  if (setback) m.pop()
}

function secondary(m:MeshBuilder, length:number, pitch:number, floors:number, modern:boolean,
  sparse:boolean, seed:number, cut:number) {
  const offset=(sample(seed,16)-.5)*.62
  for (let i=0;i<floors;i++) {
    const shift=i===floors-1 ? cut/2 : 0
    const span=length-2*Math.abs(shift)
    const bays=Math.max(1,Math.min(4,Math.floor(span/(sparse ? 4.1 : 3.45))))
    for (let j=0;j<bays;j++) {
      if (!modern && !i && bays>1 && (seed+j)%2===0) continue
      const x=(j-(bays-1)/2)*span/bays+offset+shift
      const y=i*pitch+(modern || i ? 1.07 : 1.58)
      const w=modern ? 1.5 : i ? .82 : .54
      const h=modern ? 1.21 : i ? 1.18 : .7
      panel(m,x,y,.027,w,h,modern ? 0x455354 : shadow)
      if (floors<=2)
        panel(m,x,y-.1,.049,w+.17,.11,0xdcc7a9)
    }
  }
}

// Courtyard and terrace types are analogies for the two ridge settlements.
// Use a separate shell so no later villa, shutter or vault can enter these dates.
const earth=[0xc39873,0xb99873,0xb9916e,0xc3a27e,0xb38a69,0xc59f7c,0xbb976e,0xcba886]
const earlyEntry=(iron:boolean,seed:number,a:number)=>iron?0:(sample(seed,9)-.5)*a*.85
function earlyHouse(m:MeshBuilder,h:House,iron:boolean,tint:number,detail:0|1){
  const {seed}=h,a=h.w*.5,b=h.d*.5
  const footprint={l:-a,r:a,back:-b,front:b}
  const pitch=(iron?3.14:3.02)+sample(seed,2)*.21
  const height=pitch*Math.max(1,Math.round(h.floors))
  const plinth=(iron?.74:.51)+sample(seed,3)*.21
  const court=a>=3.75&&b>=4.1&&sample(seed,4)<(iron?.7:.48)
  const timberTint=timber[seed&3]
  const x=iron?0:(sample(seed,5)-.5)*a*.3
  const w=a*(iron?.34:.41),d=b*(iron?.49:.36)
  const cut=court?{l:x-w,r:x+w,back:-d,front:d}:{l:-a+.32,r:a-.32,back:-b+.32,front:b-.32}
  const base=court?.17:height-.24
  const door=earlyEntry(iron,seed,a)
  const coating=iron?stone[(tint+3)&7]:earth[tint]
  walls(m,footprint,skirt,plinth,stone[(tint+1)&7])
  m.material=0
  walls(m,footprint,plinth,height,coating)
  rim(m,a,b,height,cut,terrace[tint%6])
  walls(m,cut,height,base,iron?0xa18b73:0x946e50)
  top(m,cut,base,court?0x9b7959:earth[(tint+4)&7])
  panel(m,door,-.02,b+.01,1.06,2,shadow)
  for(const sign of [-1,1])panel(m,sign*a*.67,height-1.38,b+.012,.37,.52,shadow)
  if(!detail)return

  // Timber lintel, raised threshold and a single plank door.
  m.box(door,.05,b+.115,1.27,.18,.28,0xb09979)
  m.box(door,2.05,b+.075,1.56,.16,.23,timberTint)
  for(let i=-2;i<=2;i++)panel(m,door+i*.18,.13,b+.035,.168,1.72,timberTint)
  for(const y of [.41,1.45])panel(m,door,y,b+.056,.96,.09,0x483228)
  for(let i=0;i<4;i++){
    const length=i%2?b:a,edge=i%2?a:b
    m.push(0,0,0,i*Math.PI/2)
    // Short ends of beams at the roof line and small ventilation slots.
    const n=Math.min(8,Math.ceil(length/1.03))
    for(let j=0;j<n;j++)panel(m,length*((j+.5)*2/n-1),height-.48,edge+.022,.14,.13,timberTint)
    if(i!==0)for(const sign of [-1,1]){
      const u=sign*length*.53
      panel(m,u,height-1.42,edge+.014,.31,.54,shadow)
      panel(m,u,height-.88,edge+.032,.58,.1,timberTint)
    }
    panel(m,0,plinth-.09,edge+.021,length*2,.087,0x9e8164)
    m.pop()
  }
  if(!court)return
  panel(m,x,base,-d+.05,1.09,1.88,shadow)
  panel(m,x,base+1.88,-d+.075,1.36,.15,timberTint)
  // The interior rows are an interpretation of a pillared plan. Their
  // spanning beams give the well a long axis even in the overhead view.
  if(iron){
    for(const side of [-1,1]){
      const u=side*(w-.28)
      for(const step of [-1,0,1]){
        const lower=base+.12,upper=height-.34
        m.box(u,(lower+upper)/2,step*d*.78,.31,upper-lower,.34,stone[(tint+1)&7])
        m.box(u,base+.06,step*d*.78,.44,.12,.48,0xc9af91)
      }
      m.box(u,height-.24,0,.35,.2,d*2,timberTint)
    }
  }else{
    // One small hearth in a larger open court. Leave the centre free.
    m.cylinder(x+w-.68,base+.29,d-.73,.34,.48,.58,8,0xa35e3c)
    m.cylinder(x+w-.68,base+.59,d-.73,.23,.23,.025,8,shadow)
  }
}

// 'dense' favours inherited Old City forms even in the later scenes.
// Weights are artistic choices, independent of generated plot density.
function form(style:Style, seed:number, use:Use, a:number, b:number, floors:number) {
  const n=sample(seed,1), rural=use==='village', core=use==='dense'
  const suburb=use==='suburb'
  const recent=style==='mandate' || style==='midcentury' || style==='contemporary'
  const modern=recent && n<(core ? (style==='contemporary' ? .065 : .026) : rural ? .125 :
    style==='contemporary' ? (suburb ? .96 : .84) :
    style==='midcentury' ? (suburb ? .88 : .71) : (suburb ? .51 : .39))
  const villa=!modern && (recent || style==='late-ottoman') &&
    sample(seed,2)<(core ? .091 : rural ? .13 : suburb ? .88 : .72)
  const old=style==='ottoman' || style==='late-ottoman' || recent
  const roofRoll=sample(seed,3)
  let roof:Roof='terrace'
  if (villa) roof=roofRoll<.79 ? 'hip' : 'terrace'
  else if (!modern) {
    if (style==='mamluk' && roofRoll<.27) roof='vault'
    else if (old && roofRoll<.36) roof='dome'
    else if (old && roofRoll<.5) roof='vault'
    else if ((style==='byzantine' && roofRoll<.26) || (style==='umayyad' && roofRoll<.074)) roof='gable'
    else if (a>=4 && b>=4.35 && sample(seed,4)<(rural ? .18 : old ? .52 :
      style==='medieval' ? .4 : style==='roman' ? .71 : style==='hasmonean' ? .64 : .6)) roof='court'
  }
  if (roof==='terrace' && floors>1 && !villa && sample(seed,17)<(modern ? .27 : .59)) roof='step'
  return {modern,villa,roof}
}

// The compact worker path shares the exact period-specific roof draw,
// channel samples and original palettes with the detailed shell.
export const shellChoices={form,sample,stone,lime,earth,terrace,clay,fired} as const

/** Local X of the front threshold. Keep terrain placement in step with
 * the facade, including off-centre openings. Ruins have no door. */
export function threshold(h:Omit<House,'y'>,style:Style){
  const a=h.w*.5
  if(style==='bronze'||style==='iron')return earlyEntry(style==='iron',h.seed,a)
  const floors=Math.max(1,Math.round(h.floors))
  const {modern,villa}=form(style,h.seed,h.use,a,h.d*.5,floors)
  return frontage(a,floors,h.seed,modern,villa).door
}

function house(m:MeshBuilder, h:House, style:Style, detail:0|1) {
  const {seed,use}=h
  const a=h.w/2, b=h.d/2
  const footprint={l:-a,r:a,back:-b,front:b}
  const colours=Math.floor(sample(seed,21)*4294967296)
  const tint=colours&7
  m.material=14
  if (use==='ruin') return ruins(m,a,b,seed,stone[tint],detail)

  if(style==='bronze'||style==='iron')return earlyHouse(m,h,style==='iron',tint,detail)
  const rural=use==='village'
  const floors=Math.max(1,Math.round(h.floors))
  const {modern,villa,roof}=form(style,seed,use,a,b,floors)
  const hellenistic=style==='hasmonean'
  const pitch=(hellenistic ? 3.04 : modern ? 3.08 : villa ? 3.75 : rural ? 3.31 : 3.54)+sample(seed,5)*.32
  const height=pitch*floors
  const wall=modern || villa ? lime[tint] : stone[tint]
  const deck=hellenistic ? [0xa28a6f,0xa68b68,0xb59b7c,0xb39979][(colours>>>8)&3] : terrace[(colours>>>8)%6]
  const tile=(roof==='gable' ? fired : clay)[(colours>>>18)%6]
  const side=sample(seed,6)<.5 ? -1 : 1
  const extent=Math.min(a,b)
  const sloped=roof==='hip' || roof==='gable'
  const rise=sloped ? extent*(.33+sample(seed,7)*.16) : 0
  const setback=roof==='step' ? b*(.46+sample(seed,18)*.38) : 0
  const start=m.vertexCount
  let court:Rect|undefined, room:Rect|undefined
  let base=height, roomHeight=0, ridge=0

  if (modern && (style==='midcentury' || style==='contemporary') && sample(seed,8)<.49) m.material=0
  walls(m,footprint,skirt,sloped ? height-.12 : setback ? height-pitch : height,wall)
  if (sloped) {
    ridge=pitched(m,a,b,height,rise,roof==='hip',tile)
  } else if (setback) {
    const upper={...footprint,front:b-setback}
    base=height-pitch
    walls(m,upper,base,height,wall)
    m.material=0
    top(m,upper,height,deck)
    top(m,{...footprint,back:b-setback},base,lime[tint])
    const parapet={...footprint,back:b-.24}
    walls(m,parapet,base,base+.51,wall)
    top(m,parapet,base+.51,reveal)
  } else if (roof==='dome' || roof==='vault') {
    m.material=0
    top(m,footprint,height,deck)
    const c=lime[(tint+3)%8]
    const radius=Math.min(extent*.76,2.3+sample(seed,7)*1.12)
    const x=(a-radius)*.63*side, z=(b-radius)*(sample(seed,8)*1.5-.75)
    if (roof==='dome') dome(m,x,z,height,radius,radius*(.36+sample(seed,9)*.19),c)
    else vault(m,x,z,height,radius*.83,Math.min(radius*1.14,b-Math.abs(z)-.1),c)
  } else {
    const open=roof==='court'
    if (open) {
      const x=side*(a-2)*.19, z=(sample(seed,7)-.5)*(b-2)*.34
      const w=a*(.28+sample(seed,8)*.13), d=b*(.29+sample(seed,9)*.12)
      court={l:x-w,r:x+w,back:z-d,front:z+d}
      base=.22
    } else base=height-(modern ? .3 : .42)
    const cut=court ?? {l:-a+.23,r:a-.23,back:-b+.23,front:b-.23}
    rim(m,a,b,height,cut,open || hellenistic ? deck : reveal)
    walls(m,cut,height,base,0x9d8873)
    m.material=open ? 14 : 0
    top(m,cut,base,open ? 0x98816c : deck)

    // An offset upper room sits on a terrace or over the rear range of
    // the court. Its footprint never bridges the open well.
    if (sample(seed,10)<(hellenistic ? .13 : open ? .46 : modern ? .76 : .54)) {
      const w=Math.min(4.85,a*1.07), d=Math.min(3.55,b*.91)
      const x=(a-.39-w*.5)*side
      const z=open ? -b+.12 : -b+.43
      room={l:x-w/2,r:x+w/2,back:z,front:Math.min(z+d,(court?.back ?? b)-.12)}
      roomHeight=height+(modern ? 1.81 : 1.38)+sample(seed,11)*.51
      m.material=14
      walls(m,room,open ? height : base,roomHeight,wall)
      m.material=0
      top(m,room,roomHeight,hellenistic ? deck : lime[(tint+5)%8])
    }
  }

  const slots=Math.floor((80-(m.vertexCount-start))/4)
  m.push(0,0,b)
  facade(m,a,pitch,floors,seed,style,modern,villa,rural,setback,slots,detail)
  m.pop()
  if (!detail) return
  if (sloped) {
    m.box(0,height+rise,0,ridge*2,.13,.16,0x874932,b>a ? Math.PI/2 : 0)
  } else if (roof==='vault' || roof==='dome') {
    const coping={...footprint,back:b-.17}
    walls(m,coping,height,height+.19,wall)
    top(m,coping,height+.19,reveal)
  }
  for (let i=1;i<4;i++) {
    m.push(i===1 ? a : i===3 ? -a : 0,0,i===2 ? -b : 0,i*Math.PI/2)
    secondary(m,i===2 ? h.w : h.d,pitch,floors,modern,rural||use==='dense',seed+i,(2-i)*setback)
    m.pop()
  }
  if (room) {
    const x=(room.l+room.r)/2
    panel(m,x,roomHeight-.97,room.front+.02,1.02,.59,shadow)
    panel(m,x,roomHeight-.98,room.front+.04,.083,.61,wall)
    panel(m,x,roomHeight-.38,room.front+.04,1.33,.12,reveal)
  }

  if (court) {
    const x=(court.l+court.r)/2, z=(court.back+court.front)/2
    for (let i=0;i<4;i++) {
      m.push(i===1 ? court.l : i===3 ? court.r : x,0,
        i===0 ? court.back : i===2 ? court.front : z,i*Math.PI/2)
      panel(m,0,base,.035,.99,2.01,i&1 ? timber[seed&3] : shadow)
      panel(m,0,2.23,.069,1.26,.18,reveal)
      if (floors>1) panel(m,0,height-2.26,.036,1.2,1.26,shadow)
      m.pop()
    }
    // A short strip of poles shades the inner edge. Stay within the
    // court and keep the opposing entrances unobstructed.
    if(hellenistic && floors===1 && court.r-court.l>3 && court.front-court.back>3 && sample(seed,34)<.32){
      const timberTint=timber[seed&3],edge=court.back+1.1
      const span=court.r-court.l-.14
      for(const s of [-1,1])m.box(x+span*.45*s,base+1.19,edge,.11,2.38,.11,timberTint)
      m.box(x,base+2.39,edge,span,.12,.11,timberTint)
      for(let i=0;i<6;i++)m.box(x+(i/5-.5)*span*.94,base+2.51,edge-.48,.104,.105,1.28,timberTint)
    }
    if (style==='roman' && court.r-court.l>3 && court.front-court.back>3 && sample(seed,32)<.25) {
      // A short porch along the inner range of a larger court.
      const dz=court.front-.72,span=court.r-court.l-.16
      for(const sign of [-1,1]){
        const dx=x+sign*span*.34
        walls(m,{l:dx-.15,r:dx+.15,back:dz-.15,front:dz+.15},base,base+2.42,0xe0c8ac)
      }
      m.box(x,base+2.51,dz+.27,span,.18,.9,0xd8bda3)
    }
    m.box(x,base+.21,z,.66,.42,.66,0xc6ad88)
    panel(m,x,base+.05,z+.35,.46,.21,0x826958)
  }

  if (modern && style==='contemporary' && roof==='terrace' && a>=3 && b>=3 &&
      sample(seed,33)<.41 && (room?.front??-b)<=-.18){
    // The dark sloping surface collects heat for the water cylinder.
    // Choose the side clear of any stairwell and face geographical south.
    m.push(-side*(a-1.72),base,1.27,-h.yaw)
    m.quad([-.55,.07,.74],[.55,.07,.74],[.55,1,-.74],[-.55,1,-.74],0x405466)
    m.quad([-.55,1,-.74],[.55,1,-.74],[.55,0,-.74],[-.55,0,-.74],0x777468)
    m.tri([-.55,.07,.74],[-.55,1,-.74],[-.55,0,-.74],0x746d5d)
    m.tri([.55,.07,.74],[.55,0,-.74],[.55,1,-.74],0x746d5d)
    m.cylinder(0,1.225,-.7,.26,.26,1.15,5,0xe6e1d4,0,0,Math.PI/2)
    m.pop()
  }

  // Strong eaves and a dark setback at the foot help the block read
  // in a raking view from the street, even on a shaded wall.
  m.push(0,0,-setback/2)
  const depth=b-setback/2
  const lip={l:-a-.08,r:a+.08,back:-depth-.08,front:depth+.08}
  walls(m,lip,height-.32,height-.16,sloped ? 0x98745b : hellenistic ? deck : reveal)
  rim(m,a+.08,depth+.08,height-.16,{l:-a,r:a,front:depth,back:-depth},sloped ? 0x856044 : hellenistic ? deck : reveal)
  m.pop()
  walls(m,{l:-a-.025,r:a+.025,back:-b-.025,front:b+.025},-.34,.32,0x9e896f)
}

/** Detail 0 is the structural prefix of detail 1. Roof and wall vertices
 * are bit-identical on both sides of the distance threshold. */
export function emitHouse(m:MeshBuilder, h:House, style:Style, detail:0|1):void {
  if (h.use!=='dense' && h.use!=='residential' && h.use!=='suburb' &&
      h.use!=='village' && h.use!=='ruin') return
  const material=m.material
  m.push(h.x,h.y,h.z,h.yaw)
  house(m,h,style,detail)
  if(detail&&h.landing&&h.landing>.14&&h.use!=='ruin'){
    // Run the treads along the wall. The same 30 cm projection as
    // the sill keeps them inside the reserved eaves.
    const x=threshold(h,style),count=Math.min(4,Math.ceil(h.landing/.205))
    const base=-h.landing-.31
    m.material=14
    for(let i=0;i<count;i++){
      const top=.025-i*h.landing/count
      const u=i?x+(x>0?-1:1)*(.56+i*.24):x
      m.box(u,(base+top)*.5,h.d*.5+.142,i?.24:1.36,top-base,.3,i%2?0xb19b81:0xc2ac90)
    }
  }
  m.pop()
  m.material=material
}
