import { MeshBuilder, type MeshData, type V3 } from './mesh.ts'
import type { Layout, Point, Plot } from './layout.ts'

// All placement is done in settlement metres. Use independent streams so changing
// one crop, street fixture or household never moves the other ones.
type Random = () => number
type Field = Layout['fields'][number]
type Disk = {x:number, z:number, r:number}
type Lamp = {x:number, y:number, z:number, plot:number, street:true}
const {PI, sin, cos, min, max, abs, round, ceil} = Math
const tau = PI * 2
const timber = 0x714627, oak = 0x97613a, pine = 0xba8550, rope = 0xd5b580
const iron = 0x403c3c, stone = 0xb1a185, straw = 0xe4b859, linen = 0xfae9c4
const fabric = [0xa63832, 0x337176, 0xd5922a, 0x475e86, 0x914055, 0x477951]

function random(seed:number):Random {
  let s = seed | 0
  return () => {
    let a = s = (s + 0x6d2b79f5) | 0
    a = Math.imul(a ^ a >>> 15, a | 1)
    a ^= a + Math.imul(a ^ a >>> 7, a | 61)
    return ((a ^ a >>> 14) >>> 0) / 4294967296
  }
}
function shade(color:number, amount:number) {
  return (min(255, (color >>> 16) * amount) << 16)
    | (min(255, ((color >>> 8) & 255) * amount) << 8)
    | min(255, (color & 255) * amount)
}
function at(p:Field, u:number, v:number):Point {
  return [p.x + u*cos(p.yaw) + v*sin(p.yaw), p.z - u*sin(p.yaw) + v*cos(p.yaw)]
}

// Keep decorations clear of doors, traffic and crop plots. Using a circle for
// each small prop also accounts for rotated houses facing opposite streets.
function onStreet(l:Layout, x:number, z:number, r:number) {
  for (let i=0; i<l.roads.length+l.paths.length; i++) {
    const path = l.roads[i] ?? l.paths[i-l.roads.length]
    const margin = (l.roadWidths[i] ?? 1.42)/2 + r
    for (let j=1; j<path.length; j++) {
      const [a,b] = path[j-1], [c,d] = path[j]
      if (x < min(a,c)-margin || x > max(a,c)+margin ||
          z < min(b,d)-margin || z > max(b,d)+margin) continue
      const u=c-a, v=d-b, t=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v || 1)))
      if ((x-a-u*t)**2+(z-b-v*t)**2 < margin*margin) return true
    }
  }
  return false
}
function obstructed(l:Layout, reserved:Disk[], x:number, z:number, r:number, own?:Plot) {
  if (abs(x-l.riverX(z)) < l.riverWidth(z)/2 + r + .45) return true
  for (const p of reserved) if ((x-p.x)**2+(z-p.z)**2 < (r+p.r+.12)**2) return true
  for (const list of [l.plots,l.fields]) for (const p of list) {
    if (p === own) continue
    const dx=x-p.x, dz=z-p.z
    if (dx*dx+dz*dz > (p.w+p.d+r+2)**2) continue
    const u = dx*cos(p.yaw) - dz*sin(p.yaw), v = dx*sin(p.yaw) + dz*cos(p.yaw)
    if (abs(u)<p.w/2+r+.24 && v>-p.d/2-r-.24 &&
        v<p.d/2+r+(abs(u)<r+1.1 ? 2 : .24)) return true
  }
  return onStreet(l,x,z,r)
}

interface Kiosk extends Disk {well:boolean, yaw:number}
/** Shared positions for market rendering and pedestrian collision checks. */
export function plazaFixtures(l:Layout, era:number) {
  const result:Kiosk[] = []
  if (era===0) return result
  // Keep the center and main path crossings open. Sample the four corners of
  // the local plaza, shifting each site independently to miss access roads.
  for (const sector of [1,0,3,2]) {
    if (result.length >= (era===1 ? 2 : 4)) break
    const well = result.length===0, r = well ? 1.22 : 1.54
    for (const offset of [0,.15,-.15,.3,-.3]) {
      const a=(sector+.5)*PI/2+offset
      const x=8.2*cos(a), z=7.3*sin(a)
      if (obstructed(l,result,x,z,r)) continue
      result.push({x,z,r,well,yaw:Math.atan2(-x,-z)})
      break
    }
  }
  return result
}

/** Walkable destinations in front of the same stalls and well that are drawn. */
export function plazaStops(l:Layout, era:number):{well?:Point, stalls:Point[]} {
  const result:{well?:Point, stalls:Point[]} = {stalls:[]}
  for (const k of plazaFixtures(l,era)) {
    const pos:Point=[k.x+sin(k.yaw)*1.65,k.z+cos(k.yaw)*1.65]
    if (k.well) result.well=pos
    else result.stalls.push(pos)
  }
  return result
}

type Crop = 'grain' | 'vine' | 'garden' | 'rice' | 'maize' | 'cut'
const rotations:Record<string,Crop[]> = {
  europe:['grain','garden','cut','grain','vine','grain','garden'],
  mediterranean:['grain','vine','cut','grain','garden','vine'],
  china:['rice','garden','grain','rice','cut'],
  japan:['rice','rice','garden','grain','cut'],
  india:['rice','grain','garden','rice','cut'],
  mesoamerica:['maize','garden','cut','maize','garden'],
  northAmerica:['maize','cut','garden','maize'],
  andes:['garden','maize','garden','cut'],
  oceania:['garden','garden','cut'],
}
const dryland:Crop[]=['grain','garden','grain','cut','garden']
type CropPlan = ReturnType<typeof cropPlan>

function cropPlan(era:number, region:string, season:number, rotation:number, rng:Random) {
  const kinds = rotations[region] ?? dryland
  const tropical = ['oceania','westAfrica','eastAfrica','india','mesoamerica'].includes(region)
  const arid = ['nile','mesopotamia'].includes(region)
  const frost = season===3 && !(tropical || arid || region==='mediterranean')
  const spring = season===0 && !(arid || tropical)
  let kind = kinds[rotation%kinds.length]
  const paddy=kind==='rice'
  if (kind==='vine' && era<2) kind='grain'
  if (frost || (season===2 && kind==='grain' && rng()<.54)) kind='cut'
  const wet = kind==='rice' && season!==2
  const soil = wet ? 0x648c7d : frost ? 0x9b8872 :
    arid ? 0x95623c : region==='westAfrica' ? 0x995236 : 0x80502e
  let height=.64, tint=0xc99839, fullness=.89
  switch (kind) {
    case 'vine':
      height=1.07; fullness=.56
      tint=season===2 ? 0xb57238 : 0x698234
      break
    case 'garden':
      height=.36; fullness=.72
      tint=[0x538244,0x81a947,0x678f52,0x5f8036][rotation%4]
      break
    case 'maize':
      height=1.14; fullness=.64
      tint=season===2 ? 0xb7a04b : 0x84a43d
      break
    case 'rice':
      height=.51; fullness=.69
      tint=wet ? 0x98b744 : 0xdda949
      break
    case 'grain':
      fullness=.982
      tint=spring ? 0xa2b64a : [0xe8b848,0xd8a44a,0xe2b456,0xe0ad37][rotation%4]
      break
    case 'cut':
      height=.095; fullness=.53
      tint=frost ? 0xc4bfa3 : spring ? 0xa48050 : 0xc99651
      break
  }
  height *= (.90+.19*rng()) * (spring ? .57 : 1)
  return {kind, height, fullness, frost, wet, paddy, soil:shade(soil,.94+.13*rng()), tint:shade(tint,.93+.14*rng())}
}

type Height = (x:number,z:number)=>number

// Stagger the tips of the grain and lean clusters together in the wind.
// The fine, moving ears sit on a lower continuous stand of leaves.
function heads(m:MeshBuilder, old:V3[], line:V3[], half:number, rise:number, color:number, rng:Random) {
  m.material=6
  const lean=.075+rng()*.088
  for(let j=0;j<24;j++) {
    const t=(j+rng())/24
    const center=old[2][0]*(1-t)+line[2][0]*t
    const z=old[2][2]*(1-t)+line[2][2]*t
    const x=center+(rng()-.5)*half*1.84
    const y=old[0][1]*(1-t)+line[0][1]*t+.098
    const h=rise*(.775+.54*rng())
    const a=PI*rng(), width=(.195+.25*rng())*half
    const u=cos(a)*width, v=sin(a)*width
    const tip:V3=[x+lean*sin(a),y+h,z-lean*cos(a)]
    const hue=shade(color,.81+.49*rng())
    m.tri([x-u,y,z-v],[x+u,y,z+v],tip,hue)
    if (j%4===0) {
      const [tx,ty,tz]=tip
      m.tri([tx-.041,ty-.097,tz+.035],[tx+.041,ty-.097,tz-.035],
        [tx+.023,ty+.126,tz-.019],shade(color,1.29))
    }
  }
  m.material=0
}

// Ground is sampled in the field's coordinate system, including sloping plots.
// A shallow ridge gives each row a silhouette. Tufts break the silhouette without
// requiring an individual 3D plant per stalk.
function rows(m:MeshBuilder, height:Height, w:number, d:number, p:CropPlan, density:number, rng:Random, era:number) {
  const width = w-1.8, long = d-2
  const post = p.kind==='vine'
  const grain = p.kind==='grain'
  const regular = era>=6
  const pitch = (post ? 1.78 : p.kind==='maize' ? 1.21 : grain ? 1.28 : 1.01)*density
  const n = max(2, round(width/pitch/2)*2)
  const stride = (width-.9)/n
  const gap = regular ? .55 : .11+rng()*.32
  const reach = long/2-gap
  const count = max(1,ceil(reach/(2.54*density)))
  const phase = rng()*tau
  const half = p.fullness * stride/2
  const cut = p.kind==='cut'
  const xs = max(2,ceil(w/2.2)), zs=max(2,ceil(d/2.2))
  for (let i=0; i<xs; i++) {
    const left = w*(i/xs-.5), right=w*((i+1)/xs-.5)
    let a:V3=[left,height(left,-d/2),-d/2], b:V3=[right,height(right,-d/2),-d/2]
    for (let j=1; j<=zs; j++) {
      const z=d*(j/zs-.5)
      const c:V3=[left,height(left,z),z], e:V3=[right,height(right,z),z]
      const edge = i===0 || i===xs-1 || j===1 || j===zs
      const color = edge && p.wet ? 0x705836 : p.soil
      m.material = edge || !p.wet ? 2 : 3
      m.quad(a,c,e,b,shade(color,(edge ? 1.11 : .99) + rng()*.08))
      a=c; b=e
    }
  }
  m.material=0
  for (let i=0; i<n; i++) {
    const x = -width/2 + stride*(i+.5) + (i>=n/2 ? .9 : 0)
    const color = shade(p.tint,.93+rng()*.14)
    const tint = shade(color,grain ? .95 : 1.06)
    const side = shade(color,.82)
    const rise = p.height * (.92+rng()*.16)
    const bend = regular ? 0 : sin(x*.46+phase)*.286
    for (const section of [-1,1]) {
      const r = regular ? .04 : .41
      const zStart=section===-1 ? -long/2+r*rng() : gap+bend+r*rng()
      const zEnd=section===-1 ? -gap+bend-r*rng() : long/2-r*rng()
      const span=(zEnd-zStart)/count
      let old:V3[] = []
      for (let j=0; j<=count; j++) {
        const z=zStart+j*span
        const u=x+(regular ? 0 : .085*sin(phase+z*.45)+(rng()-.5)*.045)
        const y=height(u,z)
        const end=j===0 || j===count
        const h=rise*(.79+.36*rng())*(end ? .77 : 1)*(grain ? .53 : 1)
        const cap=((grain ? .66 : .43)+.224*rng())*half
        const shift=(rng()-.5)*.13
        const shoulder=grain ? .65 : .74
        const line:V3[]=[
          [u-half,y-.11,z],
          [u-cap+shift,y+h*shoulder,z],
          [u+shift,y+h*(1.04+rng()*.16),z],
          [u+cap+shift,y+h*(shoulder-.11+.22*rng()),z],
          [u+half,y-.11,z]
        ]
        if (j===0) m.quad(line[0],line[1],line[3],line[4],side).tri(line[1],line[2],line[3],side)
        if (j===count) m.quad(line[4],line[3],line[1],line[0],side).tri(line[3],line[2],line[1],side)
        if (j>0) {
          const variation=.94+.12*rng()
          m.quad(old[0],line[0],line[1],old[1],shade(side,variation))
          m.quad(old[1],line[1],line[2],old[2],shade(tint,variation))
          m.quad(old[2],line[2],line[3],old[3],shade(color,variation))
          m.quad(old[3],line[3],line[4],old[4],shade(side,variation))
          if (grain) {
            heads(m,old,line,half,rise,color,rng)
          } else if (!cut) {
            m.material=6
            const blades=post || p.kind==='maize' ? 6 : 5
            for(let b=0; b<blades; b++) {
              const t=(b+.2+.6*rng())/blades
              const center=old[2][0]*(1-t)+line[2][0]*t
              const u=center+(rng()-.5)*half*1.36, v=z-span*(1-t)
              const bottom=old[1][1]*(1-t)+line[1][1]*t-min(.16,rise*.46)
              const top=bottom+rise*(.44+.42*rng())+.113
              const a=(rng()-.5)*.7
              const tip:V3=[u+a,top,v+(rng()-.5)*.36]
              const hue=shade(color,1.03+.31*rng())
              const sz=.18
              m.tri([u-sz,bottom,v-.08],[u,bottom,v+.16],tip,hue)
              m.tri([u,bottom,v+.16],[u+sz,bottom,v-.08],tip,shade(hue,.96))
              m.tri([u+sz,bottom,v-.08],[u-sz,bottom,v-.08],tip,shade(hue,.88))
            }
            m.material=0
            if (post && rng()<.6) {
              const gx=x+(rng()<.5 ? -1 : 1)*half*.79, gy=y+rise*.48
              m.sphere(gx,gy,z-span*.52,.104,.143,.112,0x553455,4)
              m.sphere(gx,gy-.13,z-span*.52,.076,.095,.081,0x6c4166,4)
            }
          }
        }
        if (post && (j===0 || j===count || j%2===0)) {
          m.box(x,y+.658,z,.085,1.467,.085,oak)
        }
        old=line
      }
    }
  }
}

function hay(m:MeshBuilder, era:number, rng:Random) {
  const c = shade(straw,.96+.13*rng())
  if (era>=6) {
    // Bound sheaves give way to pairs of strapped, rectangular bales.
    for (const [x,y,z] of [[-.39,.3,0],[.39,.3,0],[0,.9,0]]) {
      m.box(x,y,z,.76,.6,1.26,c)
      for (const off of [-.39,.39]) m.box(x,y,z+off,.77,.63,.035,0x8c7149)
    }
    return
  }
  m.cylinder(0,.53,0,.89,.76,1.19,10,shade(c,.86))
    .cylinder(0,1.52,0,.18,.97,.89,10,c)
    .cylinder(0,1.04,0,.94,.94,.11,10,shade(c,.97))
    .box(0,2,0,.09,.65,.09,timber)
  for(let i=0;i<11;i++) {
    const a = i*tau/11
    m.tri([sin(a-.3)*.91,1.13,cos(a-.3)*.91],
      [sin(a)*.97,.72+.26*rng(),cos(a)*.97],
      [sin(a+.3)*.91,1.13,cos(a+.3)*.91],shade(c,.87+.18*rng()))
  }
}

function border(m:MeshBuilder, ground:Height, w:number, d:number, era:number, p:CropPlan, rng:Random) {
  // Open a gap in the middle of every fenced side for farmers and carts.
  const rail = [0,1,2,3].map(()=>rng() >= (p.paddy ? .91 : .49))
  for (let k=0;k<4;k++) {
    if (!rail[k]) continue
    const dir = k>=2 ? -1 : 1, radial = k%2===1
    const reach = (radial ? d : w)/2-.23
    const edge = dir*((radial ? w : d)/2-.23)
    for (const s of [-1,1]) {
      const n = max(1,round((reach-1.65)/3.16))
      let previous:V3 | undefined
      for(let i=0;i<=n;i++) {
        const u = s*(1.65+(reach-1.65)*i/n)
        const x=radial ? edge : u, z=radial ? u : edge
        const y=ground(x,z)-.07
        // Adjacent corners share a single post instead of coincident faces.
        if (i!==n || !radial || !rail[s>0?0:2]) {
          m.box(x,y+.41,z,.115,1.13+rng()*.09,.115,oak,0,0,(rng()-.5)*.05)
        }
        if (previous) {
          const [lx,ly,lz]=previous
          const color=era>5 ? 0xd1bf94 : pine
          m.beam([lx,ly+.8,lz],[x,y+.8,z],.112,color,.09)
          if (era>1) m.beam([lx,ly+.39,lz],[x,y+.39,z],.083,oak)
        }
        previous=[x,y,z]
      }
    }
  }
}

function margins(m:MeshBuilder, ground:Height, w:number, d:number, region:string, p:CropPlan, rng:Random) {
  const arid=region==='mesopotamia'||region==='nile'
  // Narrow, banked channels along the long sides of irrigated fields.
  if (arid || p.paddy) for (const side of [-1,1]) {
    const n=ceil((d-2)/2.15), center=side*(w*.5-.592)
    let old:V3[]=[]
    for(let i=0;i<=n;i++) {
      const z=(d-2)*(i/n-.5), y=ground(center,z)
      const line:V3[]=[
        [center-.319,y-.052,z],[center-.187,y+.116,z],
        [center-.134,y+.054,z],[center+.134,y+.054,z],
        [center+.187,y+.116,z],[center+.319,y-.052,z]
      ]
      if (i) for(let k=0;k<5;k++) {
        m.material=k===2 ? 3 : 2
        const c=k===2 ? 0x579799 : k===0||k===4 ? 0xa27a44 : 0x664c2e
        m.quad(old[k],line[k],line[k+1],old[k+1],c)
      }
      old=line
    }
    m.material=0
  }
  if (p.frost) return
  const count=max(6,round((w+d)*.27))
  for (let i=0;i<count;i++) {
    // Irregular margins soften the transition from meadow to sown land.
    const side=i%2 ? 1 : -1, along=i%4>=2
    const r=.17+rng()*.81, pitch=.27+rng()*.31
    const a=along ? w : d, b=along ? d : w
    const u=(i%3===0 ? -1 : 1)*(1.15+(a/2-1.8)*r)
    const v=side*(b/2+.04+rng()*.19)
    const x=along ? u : v,z=along ? v : u
    const y=ground(x,z)-.087
    m.material=6
    for (let j=0;j<7;j++) {
      const l=rng()*tau, dx=cos(l), dz=sin(l)
      const width=.047+.043*rng()
      const baseX=x+dx*.09, baseZ=z+dz*.09
      const tip:V3=[x+.302*dx,y+pitch*(.45+.55*rng()),z+.302*dz]
      const left:V3=[baseX-dz*width,y,baseZ+dx*width]
      const right:V3=[baseX+dz*width,y,baseZ-dx*width]
      const color=shade(arid ? 0xab934d : 0x829144,.76+.48*rng())
      m.tri(right,left,tip,color)
    }
    if (rng()<.46 && !arid) {
      m.sphere(x,y+pitch*.69,z,.085,.074,.089,i%2 ? 0xd75836 : 0xeee3bb,4)
    }
    m.material=0
  }
}

function wildPatch(m:MeshBuilder, height:Height, w:number, d:number, season:number, rng:Random) {
  // Before cultivation the same clearings are foraging sites, without furrows.
  const clusters=round(w*d/87)
  for (let k=0;k<clusters;k++) {
    const x=(rng()-.5)*(w-3), z=(rng()-.5)*(d-3)
    for (let j=0;j<6;j++) {
      const u=x+rng()*2-1,v=z+rng()*2-1,y=height(u,v)-.09
      const h=.33+.53*rng(), c=season===3 ? 0x8d8b59 : 0x728934
      m.sphere(u,y+h*.44,v,h*.78,h*.65,h*.77,shade(c,.71+.55*rng()),5)
      if (season===1||season===2) {
        for (let t=0;t<4;t++) {
          m.sphere(u+(rng()-.5)*h*.66,y+h*.92,v+(rng()-.5)*h*.68,.082,.094,.078,0xc54a34,4)
        }
      }
    }
  }
}

function fields(m:MeshBuilder,l:Layout,seed:number,era:number,region:string,season:number) {
  const area=l.fields.reduce((n,f)=>n+f.w*f.d,0)
  // Coarsen long row strips in exceptionally large layouts. Crop geometry stays
  // fixed as the camera moves so there are no distance-based appearance changes.
  const density=max(1,Math.sqrt(area/10500))
  for (let i=0; i<l.fields.length; i++) {
    const f = l.fields[i]
    const rng=random(seed ^ Math.imul(0x52616f77,i+1))
    const c=cos(f.yaw), s=sin(f.yaw)
    const height:Height=(x,z)=> l.height(f.x+x*c+z*s,f.z-x*s+z*c)+.055
    m.push(f.x,0,f.z,f.yaw)
    if (era===0) {
      wildPatch(m,height,f.w,f.d,season,rng)
    } else {
      const p=cropPlan(era,region,season,(seed>>>0)+i,rng)
      rows(m,height,f.w,f.d,p,density,rng,era)
      border(m,height,f.w,f.d,era,p,random(seed ^ Math.imul(0x67617465,i+1)))
      margins(m,height,f.w,f.d,region,p,random(seed ^ Math.imul(0x63726f70,i+1)))
      if (!p.frost && p.kind==='cut') {
        const count = 2+Math.floor(rng()*3)
        for (let j=0;j<count;j++) {
          const x=(j%2===0 ? 1 : -1)*(.22+rng()*.16)*f.w
          const z=(j<2 ? 1 : -1)*(f.d/2-1.65)
          m.push(x,height(x,z)-.035,z,(rng()-.5)*.61)
          hay(m,era,rng)
          m.pop()
        }
      }
    }
    m.pop()
  }
}

function crate(m:MeshBuilder, x:number, y:number, z:number, yaw:number, color:number) {
  m.push(x,y,z,yaw)
  m.box(0,.245,0,.68,.48,.57,color)
  for (const h of [.055,.446]) m.box(0,h,0,.704,.077,.594,shade(color,1.26))
  for (const s of [-1,1]) {
    m.box(.297*s,.248,0,.089,.48,.6,shade(color,1.14))
    m.box(0,.248,.294*s,.65,.075,.036,pine,0,0,s*.54)
  }
  m.pop()
}
function barrel(m:MeshBuilder, x:number, z:number, era:number) {
  if (era<3) {
    // Fired storage jar with a narrow, open lip.
    const red=0xbd663b
    m.cylinder(x,.19,z,.28,.17,.43,8,red)
      .cylinder(x,.48,z,.15,.28,.18,8,red)
      .cylinder(x,.6,z,.142,.122,.12,8,red)
      .cylinder(x,.647,z,.17,.17,.052,8,0xe1905c)
      .cylinder(x,.675,z,.12,.12,.01,8,0x59301e)
    return
  }
  const band=era>=7 ? 0xa4a7a3 : iron
  const wood=era>=7 ? 0x506979 : oak
  m.cylinder(x,.17,z,.34,.285,.43,10,wood)
    .cylinder(x,.59,z,.285,.34,.42,10,wood)
    .cylinder(x,.805,z,.252,.252,.019,10,shade(wood,1.18))
  for (const y of [.108,.38,.68]) {
    const r=.356-abs(y-.38)*.13
    m.cylinder(x,y,z,r,r,.049,10,band)
  }
}

function well(m:MeshBuilder, era:number, rng:Random) {
  const modern=era>=6
  // Individual coping stones surround a recessed pool.
  m.cylinder(0,.023,0,1.15,1.18,.17,12,0x978775)
    .cylinder(0,.29,0,.86,.94,.49,12,0x72685a)
    .cylinder(0,.562,0,.72,.72,.091,16,0x417778)
  const n=14
  for (let i=0;i<n;i++) {
    const a=i*tau/n
    m.box(.796*sin(a),.678,.796*cos(a),.361,.32,.306,
      shade(stone,.87+.3*rng()),a)
  }
  if (modern) {
    m.cylinder(0,.99,0,.125,.26,.97,8,0x88796b)
      .cylinder(0,1.48,0,.61,.16,.29,12,stone)
      .cylinder(0,1.638,0,.53,.53,.04,12,0x69bcb6)
      .cylinder(0,1.83,0,.052,.075,.4,6,0x9cdad0)
    for(let i=0;i<6;i++) {
      const a=i*tau/6
      m.beam([.55*sin(a),1.61,.55*cos(a)],[.595*sin(a),.6,.595*cos(a)],.039,0x84cecc)
    }
    return
  }
  for (const s of [-1,1]) {
    m.box(s*.86,1.39,0,.145,2.57,.145,timber)
    m.beam([s*.86,2.52,0],[s*.86,2.14,.77],.108,oak)
    m.beam([s*.86,2.52,0],[s*.86,2.14,-.77],.108,oak)
    m.box(0,2.41,s*.445,2.25,.09,1.064,era>2 ? 0xa94d32 : straw,0,s*.47)
    m.box(0,2.159,s*.9,2.33,.13,.108,timber)
  }
  m.box(0,2.666,0,2.33,.118,.13,oak)
    .cylinder(0,1.69,0,.083,.083,2.17,8,oak,0,0,PI/2)
    .cylinder(0,1.69,0,.11,.11,.55,8,rope,0,0,PI/2)
    .beam([0,.81,.095],[0,1.69,.095],.032,rope)
    .box(1.117,1.53,0,.06,.419,.074,iron)
    .box(1.211,1.34,0,.252,.061,.061,oak)
    .cylinder(0,.87,.096,.19,.145,.32,8,oak)
    .cylinder(0,1.002,.096,.205,.205,.038,8,iron)
    .cylinder(0,1.037,.096,.14,.14,.022,8,0x466e6c)
}

function stall(m:MeshBuilder, era:number, shadeColor:number, rng:Random, cloth:boolean) {
  // Lines of bright awnings pull the eye toward the public square.
  const frame = era>=7 ? 0x757978 : timber
  const canvas = era<=1 ? 0xd2a46d : shadeColor
  if (era>=2) {
    for (const x of [-1.031,1.031]) for(const z of [-.59,.59]) {
      m.box(x,1.08,z,.091,2.35,.091,frame)
    }
    for (const side of [-1,1]) {
      m.box(0,2.18,side*.59,2.35,.115,.12,frame)
      for(let i=0; i<7; i++) {
        const x=(i-3)*.35, c=i%2 ? linen : canvas
        m.box(x,2.45,side*.426,.35,.048,.974,c,0,side*.476)
        m.box(x,2.135,side*.855,.35,.218,.045,c)
        m.cylinder(x,2.038,side*.855,.159,.159,.05,8,c,0,PI/2)
      }
    }
  }
  const y=era>1 ? .86 : .18
  m.box(0,y/2,.159,2.086,y,.91,era>1 ? oak : straw)
    .box(0,y,.159,2.242,.101,1.013,pine)
  if (era>=2) for (const x of [-.98,0,.98]) m.box(x,y*.5,.622,.081,y,.06,timber)
  if (cloth) {
    // Folded bolts, a hanging sample and a pair of fabric rolls.
    for(let stack=0;stack<3;stack++) {
      for(let j=0;j<3+stack;j++) {
        const c=fabric[(stack+j*2)%fabric.length]
        m.box((stack-1)*.659,y+.1+j*.087,.134,.563,.087,.652,c)
      }
    }
    m.box(.641,y-.215,.687,.577,.643,.029,shadeColor)
    for(const h of [.355,.457]) m.box(.641,y-h,.705,.578,.048,.02,linen)
    for(const s of [-1,1]) {
      m.cylinder(s*.648,y+.491+s*.087,.131,.089,.089,.719,8,s<0 ? linen : straw,0,PI/2)
    }
    return
  }
  const goods=[0xa73d2b,0xd8ad43,0x88a03f,0x88496b,0xda7441]
  const start=Math.floor(rng()*goods.length)
  for (let i=0;i<3;i++) {
    const x=(i-1)*.69
    m.box(x,y+.103,.175,.66,.162,.749,0x986441)
      .box(x,y+.18,.175,.603,.039,.673,0x643f2b)
    for (let j=0;j<9;j++) {
      const a=x+((j%3)-1)*.194, b=.176+(Math.floor(j/3)-1)*.203
      const c=shade(goods[(start+i)%goods.length],.88+rng()*.24)
      m.sphere(a,y+.247+rng()*.046,b,.096,.114,.108,c,5)
    }
  }
}

/** A short garland follows the market edge. Both ends rest on the stall
 * frames and the low point remains above passing people and carts. */
function garland(m:MeshBuilder, l:Layout, sites:Kiosk[], era:number, region:string) {
  if (era<2 || era>6 || sites.length<3) return
  const anchor=(k:Kiosk,side:number):V3=>[
    k.x+cos(k.yaw)*side*1.031-sin(k.yaw)*.59,
    l.height(k.x,k.z)+4.525,
    k.z-sin(k.yaw)*side*1.031-cos(k.yaw)*.59
  ]
  const a=anchor(sites[1],1), b=anchor(sites[2],-1)
  const span=Math.hypot(a[0]-b[0],a[2]-b[2])
  if (span<4 || span>15 || Math.hypot(a[0]+b[0],a[2]+b[2])<5.8) return
  const east = region==='china'||region==='japan'
  const colors = east ? [0xd14c33,0xffdea6] :
    ['india','nile','mesopotamia','westAfrica','eastAfrica'].includes(region) ?
      [0xe1932c,0xa83b32,0x397b77,linen] : [0xac372e,0xe6aa43,0x317479,linen]
  for (const [x,y,z] of [a,b]) {
    m.box(x,y-1.079,z,.072,2.29,.072,timber)
    m.sphere(x,y+.132,z,.089,.105,.089,straw,6)
  }
  const sample=(t:number):V3=>[
    a[0]+(b[0]-a[0])*t,
    a[1]+(b[1]-a[1])*t-2.26*t*(1-t),
    a[2]+(b[2]-a[2])*t
  ]
  const n=round(span/.751)
  m.material=6.1
  for(let i=0;i<n;i++) {
    m.beam(sample(i/n),sample((i+1)/n),.028,timber)
    const p=sample((i+.16)/n),q=sample((i+.84)/n)
    const color=colors[i%colors.length]
    if (east) {
      m.quad(p,q,[q[0]+.059,q[1]-.587,q[2]],[p[0]+.059,p[1]-.587,p[2]],color)
    } else {
      const [x,y,z]=sample((i+.5)/n)
      m.tri(p,q,[x+.095,y-.572,z+.064],color)
    }
  }
  m.material=0
}

function lamp(m:MeshBuilder, era:number) {
  if (era===7) {
    m.cylinder(0,1.805,0,.054,.103,3.81,7,0x5d6360)
      .box(0,3.69,.32,.087,.09,.78,0x50565c)
      .box(0,3.69,.669,.327,.14,.64,0x545658)
    m.material=8
    m.box(0,3.611,.67,.28,.05,.59,0xffecd3)
    m.material=0
    return
  }
  const post=era===6 ? iron : timber
  m.cylinder(0,.126,0,.154,.233,.43,7,era===6 ? iron : stone)
    .cylinder(0,1.35,0,.067,.094,2.77,7,post)
    .box(0,2.64,.225,.098,.095,.79,post)
    .beam([0,2.273,0],[0,2.62,.341],.076,post)
    .box(0,2.52,.492,.036,.19,.038,iron)
    .cylinder(0,2.406,.492,.043,.232,.166,6,iron)
    .cylinder(0,2.004,.492,.154,.098,.084,6,iron)
  m.material=8
  m.cylinder(0,2.176,.492,.161,.128,.302,6,0xffc067)
  m.material=0
  for(let i=0;i<6;i++) {
    const x=sin(i*PI/3), z=cos(i*PI/3)
    m.beam([x*.13,2.028,.492+z*.13],[x*.162,2.331,.492+z*.162],.021,iron)
  }
}

function laundry(m:MeshBuilder, rng:Random, era:number) {
  const post=era===7 ? 0x56737b : oak
  for (const s of [-1,1]) {
    m.box(s*1.591,.891,0,.072,2.116,.072,post)
    m.beam([s*1.601,1.858,0],[0,1.684,0],.021,rope)
  }
  for (let i=0;i<5;i++) {
    const x=(i-2)*.571, top=1.684+abs(x)*.11, length=.44+rng()*.43
    const color=i%2===1 ? linen : fabric[Math.floor(rng()*fabric.length)]
    const angle=(x<0 ? -1 : 1)*.109
    m.push(x,top,0,0,-.058-rng()*.132,angle)
    m.box(0,-length*.5,0,.421,length,.027,color)
      .box(0,-length+.054,0,.422,.035,.032,shade(color,.74))
    if (i%2===1) m.box(0,-.124,0,.569,.168,.027,color)
    for(const side of [-1,1]) m.box(side*.164,0,0,.034,.089,.04,oak)
    m.pop()
  }
}
function woodpile(m:MeshBuilder) {
  for(let i=0;i<3;i++) {
    for(let j=0;j<3-i;j++) {
      const z=(j-(2-i)*.5)*.204, y=i*.173+.075
      m.cylinder(0,y,z,.11,.103,1.359,6,0x68422b,0,0,PI/2)
      for(const s of [-1,1]) m.cylinder(.681*s,y,z,.084,.084,.008,6,pine,0,0,PI/2)
    }
  }
}
function planter(m:MeshBuilder, season:number, rng:Random) {
  m.cylinder(0,.131,0,.274,.191,.34,7,0xb15132)
    .cylinder(0,.316,0,.294,.292,.079,7,0xdb8150)
    .cylinder(0,.359,0,.245,.245,.021,7,0x60442c)
  for(let i=0;i<4;i++) {
    const a=i*PI/2,x=.141*sin(a),z=.141*cos(a)
    m.sphere(x,.512,z,.153,.216,.172,shade(0x627e3d,.93+.23*rng()),5)
    if(season!==3) m.sphere(x,.686,z,.096,.083,.083,i%2 ? 0xecc351 : 0xd24a42,5)
  }
}

function gardenBed(m:MeshBuilder, rng:Random, dormant:boolean) {
  m.box(0,.07,0,2.036,.19,.784,0x66462e)
  for(const s of [-1,1]) {
    m.box(0,.083,s*.38,2.07,.27,.063,oak)
    m.box(s*1.005,.083,0,.064,.27,.735,pine)
  }
  if (dormant) return
  const flowers = rng()<.43
  const color = rng()<.5 ? 0x845c89 : 0xe5ad44
  for (let i=0;i<5;i++) {
    for(const s of [-1,1]) {
      const x=(i-2)*.38, z=s*.161, h=.105+rng()*.086
      const c=shade(s>0 ? 0x6e9035 : 0x547135,.85+rng()*.33)
      m.sphere(x,.135+h,z,.171,h,.173,c,5)
      if (flowers && s<0) m.sphere(x,.148+h*2,z,.084,.11,.08,color,4)
    }
  }
}

/** Lay out frontages without extending into the lane, the central doorway
 * approach, or any neighboring plot. Use only side yards for long laundry lines. */
function frontages(m:MeshBuilder,l:Layout,seed:number,era:number,region:string,season:number,reserved:Disk[],lights:Lamp[]) {
  const dormant=season===3 && ['europe','china','japan','northAmerica','steppe','andes'].includes(region)
  for(const p of l.plots) {
    const rng=random(seed ^ Math.imul(0x476f6f64,p.id+1))
    const half=p.w/2, front=p.d/2
    const side=rng()>.5 ? 1 : -1
    const place=(u:number,v:number,r:number,draw:()=>void,yaw=0) => {
      if (v>front && abs(u)<p.w*.25+r+.18) return false
      const [x,z]=at(p,u,v)
      if (obstructed(l,reserved,x,z,r,p)) return false
      reserved.push({x,z,r})
      m.push(x,l.height(x,z)+.013,z,p.yaw+yaw)
      draw()
      m.pop()
      return true
    }
    const flank=(s:number)=>s*(half-.48)
    if (era===0) {
      if (rng()<.46) place(flank(side),front+.68,.765,()=>woodpile(m))
      continue
    }
    const market=p.kind==='market' || p.kind==='dock'
    const civic=p.kind==='temple' || p.kind==='hall' || p.kind==='school'
    if (era>=2 && (market || civic || (era>=6 && rng()<.28))) {
      for(const s of (market || civic ? [1,-1] : [side])) {
        const u=s*(half+.25), v=front+.765
        if (place(u,v,.36,()=>lamp(m,era))) {
          const [x,z]=at(p,u,v+(era===7 ? .67 : .492))
          const y=l.height(...at(p,u,v))+.013+(era===7 ? 3.59 : 2.176)
          lights.push({x,y,z,plot:p.id,street:true})
        }
      }
    }
    if (civic) {
      for(const s of [-1,1]) place(s*p.w*.36,front+.68,.38,()=>planter(m,season,rng))
      continue
    }
    if (p.kind==='home') {
      const roll=rng()
      const yard=random(seed ^ Math.imul(0x68657262,p.id+1))
      if (yard()<.37) {
        const draw=()=>gardenBed(m,yard,dormant)
        if (!place(-side*(half+.781),.89,1.12,draw,PI/2)) place(-side*.82,-front-.8,1.12,draw)
      }
      if (roll<.29 && era>=2) {
        if (place(side*(half+.93),0,1.68,()=>laundry(m,rng,era),PI/2) ||
            place(0,-front-.91,1.68,()=>laundry(m,rng,era))) continue
      }
      if (roll>.89) continue
      const u=flank(side)
      if (roll<.35) place(u,front+.66,.385,()=>planter(m,season,rng))
      else if(roll<.66 && era<7) place(u,front+.68,.776,()=>woodpile(m))
      else place(u,front+.66,.392,()=>barrel(m,0,0,era))
      continue
    }
    if(p.kind==='farm'||p.kind==='mill'||p.kind==='granary') {
      place(-flank(side),front+1.07,1.01,()=>hay(m,era,rng))
    }
    place(flank(side),front+.71,.406,()=>barrel(m,0,0,era))
    if (era>1) {
      place(side*(half-1.513),front+.69,.544,()=>{
        crate(m,0,0,0,.085,0x9b693d)
        if (rng()>.51) crate(m,0,.49,0,-.18,0xb07b42)
      })
      if(market) {
        place(-flank(side),front+.693,.559,()=>crate(m,0,0,0,-.19,oak))
        place(-side*(half-1.55),front+.76,.411,()=>barrel(m,0,0,era))
      }
    }
  }
}

/** One indexed, static mesh per town and season. No per-frame work. */
export function createAgriculture(l:Layout, seed:number, era:number, region:string, season:number):MeshData & {lights:Lamp[]} {
  const m = new MeshBuilder()
  const lights:Lamp[]=[]
  const sites=plazaFixtures(l,era)
  for (let i=0;i<sites.length;i++) {
    const k=sites[i], rng=random(seed ^ Math.imul(i+1,0x7374616c))
    m.push(k.x,l.height(k.x,k.z)+.061,k.z,k.yaw)
    if (k.well) well(m,era,rng)
    else stall(m,era,fabric[((seed>>>0)+i)%fabric.length],rng,era>=2 && i===2)
    m.pop()
  }
  garland(m,l,sites,era,region)
  frontages(m,l,seed,era,region,season,sites,lights)
  fields(m,l,seed,era,region,season)
  return {...m.build(),lights}
}
