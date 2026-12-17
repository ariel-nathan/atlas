import {
  type Mesh, pi,ashlar,buff,chalk,marl,sand,lead,cedar,shade,bronze,
  arc,block,face,light,steps,walk,
} from './stone.ts'

function door(m:Mesh,w:number) {
  m.material = 0
  light(m,0,.22,.03,w+.73,6.39,marl)
  light(m,0,.22,.06,w,6.05,shade)
  const y=6.27-w/2
  for (const s of [-1,1]) {
    face(m,s*w*.218,.27,.08,w*.424,y-.44,cedar)
    for (const h of [.58,1.96,3.62]) face(m,s*w*.218,h,.11,w*.41,.11,bronze)
    block(m,s*(w/2+.43),.27,.8,.89,.24,y,chalk)
    block(m,s*(w/2+.43),.27,1.02,1.06,y-.34,y,sand)
  }
  m.push(0,y,.09)
  arc(m,0,w/2,.49,buff,chalk,11)
  m.pop()
  m.material = 14
  m.box(0,7.08,.26,w+2.44,.48,1.04,chalk)
  m.box(0,7.54,.26,w+2.83,.44,1.22,marl)
}

/** Each main court has a roofed peristyle, a projecting entry and upper chambers.
 * Local south is the exterior face of the wing. */
function wing(m:Mesh,w:number,d:number,thick:number,h:number,
              entrance:boolean,large:boolean,stone:number) {
  const inner = w-2*thick
  const span = inner-7.8, n=Math.round(span/4.8)
  block(m,0,d/2-thick/2,w,thick,.2,h,stone)
  block(m,0,d/2-thick/2,w+.25,thick+.21,h,h+.28,ashlar)
  block(m,0,d/2-.29,w,.84,h+.28,h+.87,chalk)
  block(m,0,d/2-thick+.26,inner,.56,h+.27,h+.57,buff)
  block(m,0,d/2+.12,w,.45,.23,.89,marl)

  const count=(Math.floor(w/8.4)|1)
  m.push(0,0,d/2)
  for (let i=0; i<count; i++) {
    const x=(i-(count-1)/2)*(w-5)/count
    for (const s of [-1,1]) {
      const a = x+.77*s
      light(m,a,h-3.07,.041,1.16,2.13,marl)
      light(m,a,h-2.93,.057,.87,1.87,shade)
    }
    face(m,x,h-3.31,.074,3.14,.19,chalk)
    if (entrance && Math.abs(x)<1) continue
    face(m,x,3.3,.046,1.43,1.05,ashlar)
    face(m,x,3.45,.066,1.1,.74,shade)
    if (i%2===0 && large) {
      block(m,x+3.71,.14,.65,.43,.84,h-.06,buff)
    }
  }
  if (entrance) {
    door(m,large ? 3.49 : 2.84)
    steps(m,6,.29,2)
  }
  m.pop()
  // Stoa and regularly spaced doors to the interior halls.
  m.push(0,0,d/2-thick-3.84,pi)
  m.push(0,.24,0)
  walk(m,span,3.84,n,3.27,large ? lead : 0x887963,true)
  m.pop()
  m.box(0,h-.53,-3.75,inner,.25,.21,0x8e6044)
  m.box(0,6.33,-3.75,inner,.21,.25,chalk)
  for (let i=0; i<n; i++) {
    const x=(i-(n-1)/2)*span/n
    light(m,x,.29,-3.42,2.24,3.25,shade)
    face(m,x,.29,-3.39,1.82,2.58,cedar)
    light(m,x,h-3.02,-3.75,1.72,2.18,marl)
    light(m,x,h-2.93,-3.7,1.47,1.94,shade)
    m.box(x,h-3.12,-3.68,2.1,.19,.38,chalk)
  }
  m.pop()
}

function building(m:Mesh,w:number,d:number,thick:number,h:number,
                  large:boolean,stone:number) {
  block(m,0,0,w+.91,d+.91,-2,.26,buff)
  const a=w-2*thick-10,b=d-2*thick-10
  m.material = 0
  block(m,0,0,a,b,.26,.29,ashlar)
  block(m,0,0,a-1.46,b-1.46,.29,.31,0xcfb993)
  // Shallow well curb and paving in one of the courts.
  if (large) {
    m.cylinder(0,.42,0,2.38,2.52,.24,8,marl)
    m.cylinder(0,.79,0,1.29,1.46,.58,12,chalk)
    m.cylinder(0,1.14,0,1.53,1.53,.14,12,sand)
    m.cylinder(0,1.22,0,1.07,1.07,.035,12,shade)
    for (const s of [-1,1]) {
      m.box(0,.335,s*b*.39,a-4,.02,.17,bronze)
      m.box(s*a*.39,.335,0,.17,.02,b-4,bronze)
    }
  }
  m.material = 14
  for (let i=0; i<4; i++) {
    m.push(0,0,0,i*pi/2)
    wing(m,i%2?d:w,i%2?w:d,thick,h,Boolean(i%2),large,stone)
    m.pop()
  }
  // Small stair-heads break up the lines of the broad roofs.
  for (const side of [-1,1]) {
    if (!large && side===1) continue
    const x=side*(w/2-thick*.64), z=side*(d/2-thick*.75)
    block(m,x,z,5.42,6.26,h+.2,h+2.41,buff)
    block(m,x,z,5.95,6.71,h+2.41,h+2.74,chalk)
    face(m,x,h+.29,z+3.16,1.22,1.94,cedar)
  }
}

/** The origin is Building II. Buildings I and III flank it, IV turns north. */
export function courts(m:Mesh) {
  m.material = 14
  building(m,96,84,18.6,12.68,true,0xbe9f7b)
  // A slightly raised hall roof on the principal block.
  block(m,0,-32.7,23,12.28,12.95,14.11,ashlar)
  block(m,0,-32.7,23.58,12.83,14.11,14.44,chalk)
  for (let i=-3; i<=3; i++) face(m,i*3,13.22,-26.52,1.18,.56,shade)
  m.push(92,0,-1)
  building(m,74,78,14.2,10.69,false,buff)
  for (const x of [-30,30]) block(m,x,0,9,37,10.93,11.52,sand)
  m.pop()
  m.push(-90,0,-1)
  building(m,68,77,13.9,10.43,false,0xb49776)
  for (const z of [-31,31]) {
    block(m,0,z,37.8,9.6,10.68,11.31,0xb9a083)
    block(m,0,z,38.3,10.1,11.31,11.53,buff)
  }
  m.pop()
}

/** Building IV occupies a step in the hillside above the other courts. */
export function westernCourt(m:Mesh) {
  m.material = 14
  building(m,65,87,14.7,10.19,false,0xc6a988)
  // Low roof lights distinguish the western bath suite. Form conjectural.
  for (let i=0; i<3; i++) {
    block(m,-25.1,18-i*11,8.21,10.46,10.41,11.18,buff)
    m.cylinder(-25.1,11.6,18-i*11,1.83,3.21,1.15,8,0xc8aa86,pi/8)
    m.cylinder(-25.1,12.2,18-i*11,.85,.85,.12,8,shade)
  }
}
