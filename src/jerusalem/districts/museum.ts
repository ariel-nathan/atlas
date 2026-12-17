import type {MeshBuilder as Mesh, V3} from '../../mesh.ts'
import type {District, Point} from '../types.ts'

// ATLAS-0035. Plan controls © OpenStreetMap contributors, ODbL 1.0.
// See docs/research/jerusalem-museum.md for way references and grades.
// Both stops share a foundation at tangent y=25. Draw in metres east and
// south of the Shrine. Only the last translation depends on the active stop.
const museumOffset:Point=[117.3045,143.4291]
const pi=Math.PI, deck=4.3, crown=10.4, entry=1.8
const pale=0xe3dac7, lime=0xc5b69b, flags=0xd8cbb2, edge=0xf2e9d6, joint=0x918773
const glass=0x46626b, bronze=0x493d31, metal=0x363a38, shade=0x222d31

function block(m:Mesh,x0:number,z0:number,x1:number,z1:number,y0:number,y1:number,c:number){
  m.box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,c)
}

function plinth(m:Mesh,x0:number,z0:number,x1:number,z1:number,h:number,c=flags){
  m.material=14
  block(m,x0,z0,x1,z1,-.9,h-.15,lime)
  m.material=0
  block(m,x0,z0,x1,z1,h-.15,h,c)
}

// Facet, panel or tile facing local south.
function panel(m:Mesh,x:number,y:number,z:number,w:number,h:number,c:number){
  m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],c)
}

// Short flights, each with a light nosing. Local +Z goes uphill.
function flight(m:Mesh,x:number,z:number,w:number,run:number,lo:number,hi:number,n:number,yaw=0){
  m.push(x,lo,z,yaw)
  for(let i=0;i<n;i++){
    const rise=(hi-lo)*(i+1)/n
    block(m,-w/2,run*i/n,w/2,run*(i+1)/n,-lo-.8,rise,pale)
    m.box(0,rise-.021,run*i/n+.045,w,.051,.12,edge)
  }
  m.pop()
}

// Revolve a double-curved shoulder, re-entrant neck and rounded lip. The
// aperture dimension is independent of the apparent diameter in plan.
function vessel(m:Mesh){
  const section:Point[]=[
    [10.13,-.22],[10.41,.16],[10.65,.68],[10.76,1.13],[10.78,1.52],
    [10.73,1.93],[10.57,2.32],[10.29,2.71],[9.9,3.06],[9.42,3.38],
    [8.87,3.65],[8.16,3.93],[7.35,4.19],[6.49,4.4],[5.59,4.61],
    [4.7,4.84],[3.91,5.09],[3.22,5.39],[2.67,5.73],[2.21,6.1],
    [1.93,6.47],[1.79,6.84],[1.76,7.13],[1.85,7.36],[2.05,7.55],
    [2.27,7.68],[2.35,7.82],[2.32,7.96],[2.19,8.06],[1.98,8.09],
    [.9525,8.09],[.9525,7.68]
  ]
  const tile=[0xf4f4ee,0xeff1eb,0xf2f2ec,0xecf0ec,0xf2f3ee,0xf7f6ef]
  const n=80
  const at=(i:number,[r,h]:Point):V3=>[Math.sin(i*2*pi/n)*r,h,Math.cos(i*2*pi/n)*r]
  for(let j=0;j<section.length-1;j++){
    const a=section[j], b=section[j+1]
    const seam:Point=[a[0]*.967+b[0]*.033,a[1]*.967+b[1]*.033]
    for(let i=0;i<n;i++){
      const face=(u:Point,v:Point,c:number)=>m.quad(at(i,u),at(i+1,u),at(i+1,v),at(i,v),c)
      if(j>0&&j<27)face(a,seam,0xd5dad6)
      face(j>0&&j<27?seam:a,b,j===30?joint:tile[(i*5+j*13+i*j*3)%tile.length])
    }
  }
  m.cylinder(0,7.65,0,.954,.955,.08,48,0x344247)
  m.cylinder(0,7.696,0,.8,.8,.015,40,0x53686c)
}

function fountain(m:Mesh){
  m.push(0,deck,0)
  block(m,-15.4,-15.4,15.4,15.4,0,.12,0x847f70)
  m.material=15
  block(m,-14.854,-14.854,14.854,14.854,.12,.212,0x50898e)
  m.material=0
  for(let k=0;k<4;k++){
    m.push(0,0,0,k*pi/2)
    block(m,-15.43,14.85,14.85,15.43,.12,.31,0xb4ad9a)
    for(let j=0;j<20;j++)m.box(-14.674+1.514*j,.343,15.14,1.5,.066,.62,j%3===0?pale:flags)
    m.pop()
  }
  m.push(0,.212,0)
  vessel(m)
  // A static instant of the spray described by Kiesler. Each arc ends just
  // inside the wet ceramic skin. Leave a clear view between the fine jets.
  for(let i=0;i<16;i++){
    m.push(0,0,0,(i+.5)*pi/8)
    m.cylinder(0,.015,14.06,.085,.12,.142,8,bronze)
    const arc=(t:number):V3=>[0,.06+4.45*t+11*t*(1-t),14.06-8.45*t]
    for(let j=0;j<12;j++)m.beam(arc(j/12),arc((j+1)/12),.035+.018*j/12,j<7?0xc2dcdd:0xe1f4f0)
    m.pop()
  }
  m.pop().pop()
}

function blackWall(m:Mesh){
  // 75 ft centre separation, almost 60 × 40 × 6 ft slab including the
  // part below the upper deck. The court reveals that full height.
  const patio=.18, top=patio+12.19
  m.push(22.86,0,0)
  m.box(0,(patio+top)/2,0,1.83,top-patio,18.2,0x222427)
  const basalt=[0x323437,0x303136,0x303334,0x38393b,0x2d3032]
  for(const side of [-1,1]){
    m.push(0,0,0,side*pi/2)
    for(let j=0;j<12;j++)for(let i=0;i<14;i++){
      panel(m,(i-6.5)*1.3,patio+j*1.014+.01,.922,1.283,.995,basalt[(i+3*j+i*j)%5])
    }
    m.pop()
    m.push(0,0,side*9.105,side<0?pi:0)
    for(let j=0;j<12;j++)panel(m,0,patio+j*1.014+.01,0,1.83,.995,basalt[(j*3)%5])
    m.pop()
  }
  m.box(0,top+.015,0,1.84,.035,18.22,0x38393b)
  m.push(.94,patio,0,pi/2)
  panel(m,0,0,0,3.5,3.5,shade)
  for(const s of [-1,1])m.box(s*1.68,1.72,.056,.11,3.44,.13,bronze)
  for(let i=0;i<16;i++)m.cylinder((i-7.5)*.195,1.6,.07,.049,.049,3.2,8,0x856946)
  m.box(0,3.3,.07,3.3,.16,.15,bronze)
  m.pop().pop()
}

function surround(m:Mesh){
  // Cut the paving around the four returns of the square basin.
  const slabs=[0xd9cbb1,0xdbceb8,0xd4c6ae,0xd8ccb4,0xdfd1ba]
  function strip(a:number,b:number,c:number,d:number,n:number,k:number){
    const w=(c-a)/n,h=(d-b)/k,y=deck+.015
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){
      const x=a+w*i+.012,z=b+h*j+.012,u=x+w-.024,v=z+h-.024
      m.quad([x,y,z],[x,y,v],[u,y,v],[u,y,z],slabs[(i*3+j*7+i*j)%5])
    }
  }
  strip(-17.55,-19.5,21.94,-15.4,28,3)
  strip(-17.55,15.4,21.94,19.5,28,3)
  strip(-17.55,-15.4,-15.4,15.4,2,22)
  strip(15.4,-15.4,21.94,15.4,5,22)
}

function shrine(m:Mesh){
  const saved=m.material
  plinth(m,-17.55,-19.5,21.94,19.5,deck,0xb4a994)
  surround(m)
  plinth(m,21.94,-19.5,23.78,-9.1,deck)
  plinth(m,21.94,9.1,23.78,19.5,deck)
  plinth(m,21.94,-9.1,23.78,9.1,.18)
  plinth(m,23.78,-9.35,34.75,9.35,.18,pale)
  plinth(m,34.75,-19.5,36.6,19.5,deck)
  for(const s of [-1,1]){
    flight(m,29.265,s*9.35,10.97,10.15,.18,deck,26,s<0?pi:0)
    for(const x of [24.16,34.29]){
      m.beam([x,1.11,s*9.35],[x,5.23,s*19.5],.087,bronze)
      for(let j=0;j<7;j++){
        const h=.18+4.12*j/6
        m.box(x,h+.42,s*(9.35+10.15*j/6),.07,1.02,.07,bronze)
      }
    }
    m.box(2.2,deck+.014,17.6*s,38.8,.016,.19,pale)
  }
  m.push(34.73,.18,0,-pi/2)
  panel(m,0,0,0,17.4,3.49,glass)
  for(let j=-6;j<=6;j++)m.box(1.43*j,1.81,.08,.092,3.62,.17,metal)
  m.box(0,3.49,.32,17.9,.18,.78,pale)
  m.pop()
  blackWall(m)
  fountain(m)
  m.material=saved
}

// The two folded faces of each external blade are separate from the glass
// and uprights. The fine pair of blades on N/S admits more low-angle views.
function blades(m:Mesh,left:number,right:number,lo:number,hi:number,fine:boolean){
  const pitch=fine?.112:.224, t=fine?.023:.077, d=fine?.113:.216
  for(let y=lo+pitch/2;y<hi-t;y+=pitch){
    const strip=(a:number,z:number,b:number,q:number,c:number)=>{
      m.quad([left,y+a,z],[right,y+a,z],[right,y+b,q],[left,y+b,q],c)
    }
    strip(-t,0,-t*.43,d,0xb4906b)
    strip(-t*.43,d,t*.4,d+.021,0xdec29b)
    strip(t*.4,d+.021,t,0,0xebd1ad)
  }
}

function lantern(m:Mesh,x0:number,z0:number,x1:number,z1:number,h:number,level:number,door:number){
  const w=x1-x0, d=z1-z0
  m.push((x0+x1)/2,level,(z0+z1)/2)
  m.box(0,h*.5,0,w-1.84,h,d-1.84,shade)
  m.box(0,h-.095,0,w-.43,.19,d-.43,0x777268)
  m.box(0,h+.04,0,w-.6,.105,d-.6,0xd4cfc1)
  m.box(0,h+.11,0,w-1.35,.04,d-1.35,0xb7b5aa)
  for(let k=0;k<4;k++){
    const fine=k%2===0, span=(fine?w:d)-1.8, face=(fine?d:w)/2
    m.push(0,0,0,k*pi/2)
    const count=Math.round(span/1.4), pitch=span/count
    for(let j=0;j<count;j++){
      const x=pitch*(j+.5)-span/2
      const bg=[glass,0x526e72,0x58747d,0x49656d][(j+2*k)%4]
      panel(m,x,0,face-.907,pitch-.061,h,door===k&&Math.abs(x)<2?shade:bg)
      m.box(x-pitch/2,h/2,face-.882,.062,h,.075,metal)
    }
    m.box(0,2.82,face-.861,span,.085,.126,metal)
    m.box(0,.12,face-.724,span+.1,.24,.47,0xb1ada2)
    m.push(0,0,face-.396)
    for(let j=0;j<=count;j+=2){
      const x=j*pitch-span/2
      if(k!==door||Math.abs(x)>2.4)m.box(x,h/2,0,.085,h,.15,metal)
    }
    if(k===door){
      for(const side of [-1,1]){
        m.box(side*2.4,h/2,0,.11,h,.15,metal)
        m.box(side*.112,1.18,-.341,.041,.94,.043,0xc4b89e)
      }
      blades(m,-span/2,-2.38,.36,3.12,fine)
      blades(m,2.38,span/2,.36,3.12,fine)
      m.box(0,3.08,.44,5.46,.17,1.95,0xa09987)
      blades(m,-span/2,span/2,3.16,h-.18,fine)
    }else blades(m,-span/2,span/2,.36,h-.18,fine)
    m.pop().pop()
  }
  m.pop()
}

function entrance(m:Mesh){
  // Sam Weisbord group, 136009906. Recesses flank the two smaller
  // pavilions. The outer approach below the canopy is open on its west.
  plinth(m,46,-63,132.65,-51.4,entry)
  plinth(m,46,-51.4,136.4,-26,entry)
  lantern(m,84.15,-51.4,105.1,-27.1,5.96,entry,3)
  lantern(m,104.28,-62.84,132.64,-51.4,5.07,entry,0)
  lantern(m,111.55,-51.29,136.4,-26,5.87,entry,3)
  block(m,105.1,-51.4,111.55,-36.62,entry,entry+4.68,glass)
  for(const x of [77.6,82.9]){
    for(let j=0;j<6;j++)m.box(x,entry+2.17,-50.1+4.36*j,.156,4.34,.156,metal)
  }
  m.box(80.3,entry+4.3,-39.1,8.87,.16,25.93,0x484942)
  m.box(80.3,entry+4.44,-39.1,8.97,.13,26.05,0xc7c4b9)
  for(let i=0;i<8;i++)m.box(80.3,entry+4.51,-50+i*3.1,7.07,.04,.36,glass)
  for(let j=0;j<6;j++)m.box(60.6,entry+.01,-60+j*5.62,28.5,.02,.064,joint)
  for(const x of [50,56,62,68,74])m.box(x,entry+.01,-44.5,.06,.02,34.5,joint)
  // Broad stair from the lower approach to the east lawn and Shrine walk.
  flight(m,80.25,-26,14.7,6.5,entry,deck,16)
  plinth(m,46,-26,72.9,-19.5,deck)
  plinth(m,87.6,-26,109.8,-19.5,deck)
  plinth(m,109.8,-26,136.4,-19.5,entry)
  flight(m,80.16,-68.1,9.32,5.1,.05,entry,11)
}

// [west, north, east, south, terrace level, height above terrace].
// The mapped perimeter of 136009895 fixes the successive setbacks. The
// three small roof steps around Z 100 are parts 704246007, 008 and 009.
// Other subdivisions follow the scale of those rooms and the old module.
type Hall=[number,number,number,number,number,number]
const halls:Hall[]=[
  [110.3,10.1,127.2,33.1,4.1,8.5], [127.2,15.6,144.3,33.1,4.1,7.8],
  [144.3,24.1,155.9,55,3.5,8.1], [116,33.1,139.6,61.5,4.7,9.25],
  [139.6,33.1,144.3,55,4.1,6.55],
  [92.45,54.7,116,83.6,5.8,8.3], [116,61.5,117.35,83.6,5.8,6.18],
  [92.45,83.6,117.35,106.8,7.3,8.7], [98.15,106.8,111.6,118,8.25,8.05],
  [111.6,106.8,117.35,117.3,8.25,7.3],
  [117.35,83.6,127.5,117.3,7.3,9.3],
  [127.5,83.6,144,88.3,7.3,7.9], [127.5,88.3,132,100.5,7.3,8.75],
  [132,88.3,144,100.5,7.3,10], [127.5,100.5,139,105.8,7.3,8.13],
  [139,100.5,149.7,112,7.3,9], [127.5,105.8,139,117.3,7.3,10],
  [139,112,149.7,117.3,7.3,8.15], [144,83.6,161.4,100.5,6.8,8.32],
  [149.7,100.5,161.4,117.3,6.8,9.38],
  [111.6,117.3,127.95,148.1,9.8,8.27], [127.95,117.3,139.1,148.1,9.85,9.34],
  [139.1,117.3,161.6,137.1,9.2,8.33], [139.1,137.1,161.6,159.5,9.4,9.06],
  [127.95,148.1,139.1,181.5,crown,8.23], [139.1,159.5,161.8,181.5,9.6,10.5],
  [109.6,181.5,139.1,203.9,crown,9.2], [139.1,181.5,161.8,215.1,9.1,8.6],
  [75.4,186.9,109.6,203.9,crown,8.35],
  [51.1,203.9,75.4,226.4,8.65,9.45], [75.4,203.9,97.6,226.4,9.2,10.25],
  [97.6,203.9,120.4,237.5,9.65,8.64], [120.4,203.9,139.1,215.1,9.45,9.37],
  [120.4,215.1,150.9,237.5,9.05,8.08], [150.9,215.1,162.2,237.5,7.65,8.96],
  [51.1,226.4,63.4,249.2,7.73,8.46], [63.4,226.4,97.6,249.2,8.6,9.12],
  [97.6,237.5,131.2,260.1,8.22,9.3], [131.2,237.5,150.9,260.1,7.01,9.23],
  // Ease the last bay 1.4 m inside the map outline to clear the 4 m
  // rendered width of 44307892 as it turns around this corner.
  [150.9,237.5,161.5,272.7,5.82,8.56],
  [51.1,249.2,75.4,273.5,6.4,8.19], [75.4,249.2,97.6,273.5,7.12,9.92],
  [97.6,260.1,120.4,284.3,6.28,9.32], [120.4,260.1,149.9,284.3,5.75,8.18],
  [32.5,273.5,54.2,308.1,2.72,9.08], [54.2,273.5,72.2,292.1,4.3,8.25],
  [72.2,273.5,97.6,299,4.65,8.88], [97.6,284.3,108.2,299,4.65,7.86]
]

function roof(m:Mesh,w:number,d:number,y:number){
  // Four ruled surfaces per umbrella. Use the 11.2 m nominal bay to
  // choose the count, then fit it to the individual surveyed setbacks.
  const nx=Math.max(1,Math.round(w/11.2)), nz=Math.max(1,Math.round(d/11.2))
  const a=w/nx, b=d/nz
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    m.push(-w/2+a*(i+.5),y,-d/2+b*(j+.5))
    for(let k=0;k<4;k++){
      const u=(k%2?a:b)/2-.024, v=(k%2?b:a)/2-.024
      m.push(0,0,0,k*pi/2)
      panel(m,0,-.315,u,2*v,.315,0xeae5d9)
      m.pop()
    }
    // Each quadrant is a bilinear patch. A shallow dip suggests the
    // central drainage point without exposing the structural soffit.
    const patch=(u:number,v:number):V3=>[
      (a/2-.024)*u,-.214*(1-Math.abs(u))*(1-Math.abs(v)),(b/2-.024)*v
    ]
    const colour=(i+j)%2?0xd6d3c8:0xdddbd1
    for(let u=-1;u<1;u+=.5)for(let v=-1;v<1;v+=.5){
      const p=patch(u,v),q=patch(u,v+.5),r=patch(u+.5,v+.5),s=patch(u+.5,v)
      m.tri(p,q,r,colour).tri(p,r,s,colour)
    }
    m.pop()
  }
}

function neighbour(x:number,z:number){
  const hall=halls.find(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d)
  return hall?hall[4]+hall[5]:0
}

function gallery(m:Mesh,hall:Hall,index:number){
  const [a,b,c,d,floor,h]=hall, top=floor+h, w=c-a, depth=d-b
  const cx=(a+c)/2, cz=(b+d)/2
  const stone=[0xe0d8c9,0xe9e3d7,0xe2dcca,0xeee8db,0xe8dfd1,0xe7e2d6]
  m.push(cx,0,cz)
  m.material=14
  block(m,-w/2+.07,-depth/2+.07,w/2-.07,depth/2-.07,-.9,floor-.25,0xb3a78f)
  m.material=0
  m.box(0,floor-.195,0,w-.46,.13,depth-.46,shade)
  m.box(0,floor-.066,0,w-.13,.13,depth-.13,pale)
  const high=top-1.34
  block(m,-w/2+.139,-depth/2+.139,w/2-.139,depth/2-.139,floor,high,0xb5ada0)
  m.box(0,high+.047,0,w-.21,.094,depth-.21,edge)
  m.box(0,high+.56,0,w-.71,.94,depth-.71,shade)
  m.box(0,top-.326,0,w-.08,.07,depth-.08,0x655f53)
  for(let k=0;k<4;k++){
    const span=(k%2?depth:w)-.28
    const r=(k%2?w:depth)/2, yaw=k*pi/2
    const cols=Math.max(1,Math.round(span/1.4)), pitch=span/cols, row=(high-floor)/4
    m.push(0,0,0,yaw)
    for(let j=0;j<cols;j++){
      const x=pitch*(j+.5)-span/2
      const next=neighbour(cx+x*Math.cos(yaw)+(r+.4)*Math.sin(yaw),
        cz-x*Math.sin(yaw)+(r+.4)*Math.cos(yaw))
      // No costly ornament between contiguous cells below the adjoining roof.
      if(next>top)continue
      for(let l=0;l<4;l++)if(next<floor+row*(l+1)){
        panel(m,x,floor+l*row+.012,r-.129,pitch-.022,row-.022,
          stone[(index+2*j+k+l*5+Math.floor(j*l/2))%stone.length])
      }
      panel(m,x*.975,high+.105,r-.345,pitch*.975-.06,.885,(index+j)%3?glass:0x39545e)
      panel(m,x*.975-pitch*.49,high+.095,r-.329,.051,.911,metal)
      if(next===0&&floor>3.9){
        panel(m,x,floor-1.66,r-.055,pitch-.072,1.17,shade)
        panel(m,x,floor-1.56,r-.047,pitch-.17,.93,(index+j)%2?0x48585a:0x36484b)
        panel(m,x,floor-1.74,r-.037,pitch,.09,flags)
      }
    }
    m.pop()
  }
  roof(m,w,depth,top)
  m.pop()
}

// Grey olive crowns split into low forks. The narrow upright trees mark
// the west return of the garden rather than a uniform row around the site.
function tree(m:Mesh,x:number,z:number,y:number,h:number,upright=false){
  m.push(x,y,z,x*.48+z*.65)
  const bark=0x6e5d42
  m.cylinder(0,h*.156,0,.132,.212,h*.35,7,bark)
  m.material=6
  if(upright){
    m.sphere(0,h*.515,0,h*.124,h*.37,h*.121,0x40533b,7)
    m.sphere(.055,h*.711,0,h*.093,h*.31,h*.091,0x536341,7)
  }else{
    for(let j=0;j<3;j++){
      m.push(0,0,0,j*2*pi/3)
      m.material=0
      m.beam([0,h*.23,0],[0,h*.58,h*.22],.126,bark)
      m.material=6
      const width=h*(.36+.052*Math.sin(x+z*3+j))
      m.sphere(0,h*(.72-.065*j),h*.248,width,h*.255,width*.91,
        [0x82905e,0x718457,0x68764f][j],7)
      m.pop()
    }
  }
  m.material=0
  m.pop()
}

function lawn(m:Mesh,x0:number,z0:number,x1:number,z1:number,h:number){
  plinth(m,x0,z0,x1,z1,h)
  m.material=1
  block(m,x0+.38,z0+.38,x1-.38,z1-.38,h,h+.065,0x919558)
  m.material=0
  for(const x of [x0+.14,x1-.14])m.box(x,h+.12,(z0+z1)/2,.34,.24,z1-z0,pale)
}

function lowerCourt(m:Mesh){
  // Walks 755420490 and 755420486 flank the Shrine. Lawn 216673998 lies
  // between its sunken court and the first stretch of the main axis.
  plinth(m,-29,-26,46,-19.5,deck)
  lawn(m,-29,-19.5,-17.55,19.5,deck-.12)
  for(const z of [-15,-10,11,17])tree(m,-24.6,z,deck,5.36+Math.abs(z%3),true)
  m.cylinder(-23.23,deck-.038,0,4.92,5.05,.21,32,pale)
  for(let k=0;k<4;k++){
    m.push(-23.23,deck,0,k*pi/2)
    m.box(0,.31,3.37,3.92,.5,.68,lime)
    m.pop()
  }
  lawn(m,36.6,-19.5,74.55,20.5,deck)
  for(const [x,z,h] of [[42,-12,6.32],[49,12,5.28],[55,14,6.5],[68,-6,5.3],[65,12,5.62]]){
    tree(m,x,z,deck,h)
  }
  plinth(m,74.55,-19.5,87.6,20.5,deck)
  lawn(m,87.6,-19.5,109.85,31.1,deck-.14)
  for(const z of [-12,4,21])tree(m,104.1,z,deck,6.2)
  plinth(m,-29,19.5,36.6,20.5,deck)
  plinth(m,-26.2,20.5,87.6,31.1,deck)
  flight(m,-35.8,25.8,10.6,9.6,.05,deck,26,pi/2)
  for(const z of [-22.34,26.1])m.box(10,deck+.008,z,72,.016,.097,joint)
  for(const x of [76,85])m.box(x,deck+.008,.5,.079,.016,39,joint)
  for(let j=0;j<9;j++)m.box(81,deck+.009,-18+j*4.45,8.91,.018,.042,0xa99e86)
  lawn(m,-34.8,31.1,-13.65,77.5,deck+.08)
  lawn(m,-13.65,31.1,43,77.5,5.09)
  lawn(m,43,31.1,67.3,40.7,deck+.3)
  for(const [x,z,h] of [[-30,53,6],[-23,67,5.26],[-29,45,6.1],[5,64,7],
    [10,62,6.55],[18,57,7.73],[22,62,5.77],[28,55,6.19],[48,36,4.15]]){
    tree(m,x,z,x<0?deck+.09:x<43?5.11:deck+.31,h)
  }
}

function walk(m:Mesh){
  // The exposed part of 216972865 climbs toward the south. Seven short
  // flights, a west watercourse and east light wells meet the upper square.
  plinth(m,67.3,31.1,86.4,37.5,deck)
  flight(m,76.85,37.5,19.1,3.2,deck,5.43,7)
  lawn(m,86.4,31.1,109.85,40.7,4.8)
  lawn(m,109.85,33.1,116,54.7,4.8)
  lawn(m,92.45,40.7,109.85,54.7,4.8)
  const n=7, start=40.7, run=(152.6-start)/n
  const dh=(crown-5.43)/n
  for(let i=0;i<n;i++){
    const z=start+i*run, end=z+run, lo=5.43+i*dh, hi=lo+dh
    plinth(m,70.42,z,83.28,z+1.42,lo)
    flight(m,76.85,z+1.42,12.86,2.38,lo,hi,5)
    plinth(m,70.42,z+3.8,83.28,end,hi)
    for(const x of [71.23,76.85,82.47]){
      m.box(x,hi+.016,z+run/2+1.9,.091,.032,run-3.8,joint)
    }
    for(let j=1;j<=4;j++)m.box(76.85,hi+.01,z+3.8+(run-3.8)*j/5,12.85,.02,.043,0xb7aa92)
    plinth(m,67.3,z,70.42,end,lo-.15,lime)
    // The cast-glass channel stays inclined across the level landings.
    const a=lo+.19, b=hi+.19
    for(const x of [67.47,70.25])m.beam([x,a,z],[x,b,end],.27,edge,.31)
    m.material=15
    m.quad([67.59,a-.06,z],[67.59,b-.06,end],[70.13,b-.06,end],[70.13,a-.06,z],0x548d97)
    m.material=0
    for(let j=0;j<18;j++){
      const t=(j+.5)/18
      m.box(68.86,a-.047+t*dh,z+t*run,2.59,.021,.048,0x9cc2c1)
    }
    for(const x of [67.37,70.35]){
      m.quad([x,lo-.29,z],[x,lo-.29,end],[x,b,end],[x,a,z],lime)
      m.quad([x,a,z],[x,b,end],[x,lo-.29,end],[x,lo-.29,z],lime)
    }
    // Pairs of stone returns, a shaded well and a low bank of climbers.
    plinth(m,83.28,z,86.4,end,hi-1.9,shade)
    for(const x of [83.39,86.29])block(m,x-.11,z,x+.11,end,hi-1.96,hi+.54,pale)
    for(const q of [z+.82,end-.82])block(m,83.5,q-.82,86.18,q+.82,hi-2,hi+.19,pale)
    for(let j=0;j<6;j++){
      const p=z+2.1+(run-4.2)*(j+.5)/6
      m.box(85.59,hi-.66,p,1.23,2.32,(run-4.2)/6,0x657140)
      m.sphere(85.31,hi+.47,p,.96,.48+.22*(j%2),1.14,j%2?0x798b52:0x778047,5)
    }
    if(i<6){
      const east=Math.min(end,126.9)
      lawn(m,86.4,z,92.45,east,hi-.32)
      tree(m,89.36,z+(east-z)*.49,hi-.32,4.72+i%3)
    }
    if(z<77.5){
      const until=Math.min(end,77.5)
      lawn(m,43,z,67.3,until,lo+.05)
      tree(m,58,(z+until)/2,lo+.05,4.8+i*.36)
    }
  }
  lawn(m,92.45,106.8,98.15,118,8.64)
  plinth(m,92.45,118,111.6,126.9,9.06)
  plinth(m,86.4,126.9,111.6,152.6,crown)
  lantern(m,86.4,126.9,111.6,152.6,7.43,crown,0)
  plinth(m,111.6,148.1,127.95,152.6,crown)
  plinth(m,66.8,152.6,127.95,181.5,crown)
  plinth(m,66.8,181.5,109.6,186.9,crown)
  plinth(m,66.8,186.9,75.4,203.9,crown)
  // The upper plaza keeps the gallery grid, right up to the change of direction.
  for(let i=0;i<15;i++){
    const x=68.9+i*4
    m.box(x,crown+.008,167.05,.048,.016,28.9,0xb1a68e)
  }
  for(let j=0;j<8;j++)m.box(97.36,crown+.008,153.5+j*3.92,61.08,.016,.056,joint)
  for(const x of [70.7,116.9]){
    const z=x>80?159.2:176.6
    m.box(x,crown+.21,z,5.9,.42,5.9,lime)
    m.box(x,crown+.42,z,5.3,.06,5.3,0x8e874f)
    tree(m,x,z,crown+.42,x>80?5.71:6.3)
  }
}

// Noguchi's large exposed terraces. The curved walls step west, the inner
// plane rising gently to the gallery court. Each wall has its own thickness,
// stone courses, coping and interruption for the connecting stair.
function garden(m:Mesh){
  const count=40
  const west=(i:number,t:number)=>{
    const bow=4*t*(1-t)
    return [t<.68?67.3:66.8,57-8*bow,46-17*bow,31-26*bow,13-28*bow,-7-28*bow,-31-24*bow][i]
  }
  const h=(i:number,t:number)=>2.52+(1-i/5)*(Math.min(10.4,7.2+4.6*t)-2.52)
  const stone=[0xb0a188,0xcabaab,0xb7a890,0xccbd9f,0xbcb19b]
  for(let i=0;i<6;i++){
    for(let j=0;j<count;j++){
      const t=j/count, q=(j+1)/count, z=77.5+110*t, e=77.5+110*q
      const a=west(i+1,t), b=west(i+1,q), x=west(i,t), u=west(i,q)
      const y=h(i,t), v=h(i,q), lo=i===5?-.8:h(i+1,t), low=i===5?-.8:h(i+1,q)
      const gap=i<5&&(j===19||j===20)
      m.material=i===5||i===0?1:5
      // Split this gently sloping, tapered quadrilateral at the diagonal.
      const aa:V3=[a,y,z],bb:V3=[b,v,e],cc:V3=[u,v,e],dd:V3=[x,y,z]
      const c=[0x999757,0xcabea4,0xd2c4a5,0xcdbd9d,0xc9b492,0x949653][i]
      m.tri(aa,bb,cc,c).tri(aa,cc,dd,c)
      m.material=14
      if(!j)m.quad([x,-.8,z],[a,-.8,z],aa,dd,lime)
      if(j===count-1)m.quad([b,-.8,e],[u,-.8,e],cc,bb,lime)
      if(!i)m.quad([u,-.8,e],[x,-.8,z],dd,cc,lime)
      m.quad([a,lo,z],[b,low,e],bb,aa,0xa18e72)
      if(gap)continue
      m.material=0
      m.beam([a,y+.071,z],[b,v+.071,e],.67,stone[(j+2*i)%5],.19)
      for(let l=0;l<4;l++){
        const from=l/4+.013, to=(l+1)/4-.009
        for(let k=0;k<2;k++){
          const point=(f:number,r:number):V3=>{
            const base=lo+(low-lo)*f
            return [a+(b-a)*f-.028,base+(y+(v-y)*f-base)*r,z+(e-z)*f]
          }
          const left=k/2+.004, right=(k+1)/2-.004
          m.quad(point(left,from),point(right,from),point(right,to),point(left,to),
            stone[(j*7+l*13+i+k*2)%5])
        }
      }
    }
    m.material=0
    if(i<5){
      const top=h(i,.5),x=west(i+1,.5)
      flight(m,x-4.2,132.5,5.48,4.32,h(i+1,.5)-.018,top+.044,9,pi/2)
    }
  }
  // A pair of smaller open-air rooms beside the museum.
  for(const [x,z,turn] of [[53,91,.13],[54,165,-.05]]){
    const ground=h(0,(z-77.5)/110)
    m.push(x,ground,z,turn)
    m.box(5,.01,.8,12,.5,15,flags)
    m.box(.3,1.21,2.35,.47,3.27,11.8,pale)
    m.box(3.7,1.25,-6.22,8.05,3.8,.41,0xcdc6b4)
    m.box(9.2,1.05,3.5,.38,3.18,8.3,0xd4c9b4)
    m.pop()
  }
  for(const [i,t,r] of [[0,.35,6.3],[0,.925,5.17],[1,.68,4.85],[1,.18,5.4],
    [2,.25,5.2],[3,.1,4.9],[3,.72,5.8],[4,.65,6.1],[4,.79,7.7],[5,.4,6.6],
    [5,.57,6.4],[5,.63,7.1],[5,.71,6.7],[5,.78,6.35],[5,.86,6.47],[5,.93,7.8]]){
    tree(m,(west(i,t)+west(i+1,t))/2,77.5+t*110,h(i,t),r,i>=4)
  }
  lawn(m,33.5,187.5,66.8,203.9,9.11)
  lawn(m,7,187.5,33.5,203.9,6.58)
  lawn(m,-31,187.5,7,207.5,3.68)
  lawn(m,7,203.9,51,240.5,5.56)
  lawn(m,-29,207.5,7,240.5,2.71)
  lawn(m,7,240.5,51,273.5,3.29)
  for(const [x,z,y,r] of [[40,197,9.1,5.1],[28,196,6.58,6.3],[-9,199,3.68,6.28],
    [-19,203,3.68,4.95],[-21,220,2.71,6.57],[-16,229,2.71,6.2],[-5,222,2.71,5.4],
    [19,232,5.56,6.3],[23,247,3.29,6.02],[31,251,3.29,6.87],[25,261,3.29,6.33]]){
    tree(m,x,z,y+.04,r)
  }
}

// Paved walks use a shared mitre at a change of bearing. The survey paths
// below would otherwise be hidden under the new terraces.
function ribbon(m:Mesh,y:number,points:Point[],w=1.88){
  m.material=7
  const normal=(i:number):Point=>{
    const [a,b]=points[i], [c,d]=points[i+1]
    const len=Math.hypot(c-a,d-b)
    return [(d-b)/len,(a-c)/len]
  }
  const edges=points.map(([x,z],i)=>{
    const [a,b]=normal(Math.max(0,i-1)), [c,d]=normal(Math.min(points.length-2,i))
    const f=w*.5/(1+a*c+b*d)
    const side=(s:number):V3=>[x+s*f*(a+c),y,z+s*f*(b+d)]
    return [side(-1),side(1)]
  })
  for(let i=1;i<points.length;i++){
    const [a,b]=edges[i-1], [c,d]=edges[i]
    m.quad(a,c,d,b,flags)
    m.beam(a,c,.11,pale,.07).beam(b,d,.11,pale,.07)
  }
  m.material=0
}

function crosswalks(m:Mesh){
  // 216673991, east of the Carter Promenade.
  ribbon(m,4.267,[[97.6,-19.5],[98.5,29.5]],2.88)
  flight(m,98.5,29.5,2.88,1.6,4.26,4.89,4)
  ribbon(m,4.895,[[98.5,31.1],[98.65,39.3]],2.88)
  // 158934547 and the fork toward the grove, 158934538/552.
  flight(m,10.35,28.8,2.28,2.3,deck,5.19,6)
  ribbon(m,5.19,[[10.35,31.1],[14.8,41],[22.9,48.1],[31.1,50.1],[43,50.1]])
  ribbon(m,5.19,[[36.2,50.1],[35.7,56.2],[35.2,63.8]])
  ribbon(m,5.19,[[15.4,77.5],[18.3,73.9],[25.5,69.8],[35.2,63.8],[43,62.51]])
  flight(m,41.96,50.1,1.88,1.04,5.19,5.58,3,pi/2)
  ribbon(m,5.58,[[43,50.1],[47,48.6],[53.9,45.1],[60.6,40.5]])
  flight(m,40.27,62.51,1.88,2.73,5.19,6.29,7,pi/2)
  ribbon(m,6.29,[[43,62.51],[50.4,61.3],[61.1,60.3],[67.3,60.3]])
  // 136009900 follows the west face of the south galleries.
  ribbon(m,3.39,[[43,266],[43.3,246.3]])
  flight(m,43.3,246.3,1.88,5.8,3.39,5.66,14,pi)
  ribbon(m,5.66,[[43.3,240.5],[43.7,212.8]])
  flight(m,43.7,212.8,1.88,8.9,5.66,9.21,22,pi)
  ribbon(m,9.21,[[43.7,203.9],[43.9,196.1],[63.6,195.68]])
  flight(m,63.6,195.68,1.88,3.2,9.21,crown,8,pi/2)
}

function returnSlope(m:Mesh){
  lawn(m,109.85,-19.5,136.4,10.1,3.31)
  lawn(m,127.2,10.1,144.3,15.6,3.43)
  for(const [x,z,r] of [[113,-5,5.5],[123,2,6.84],[131,-3,5.91]])tree(m,x,z,3.33,r)
  // Eastern tree pocket 216673988 between the north wing and the spine.
  lawn(m,117.35,61.5,139.6,83.6,5.53)
  lawn(m,139.6,55,161.4,83.6,4.74)
  lawn(m,156,31.3,161.4,55,2.86)
  for(const [x,z,h] of [[142,74,6.5],[147,70,5.21],[151,68,6.4],[157,62,6.3],[158,73,6.34]]){
    tree(m,x,z,4.78,h)
  }
  for(const [x,z] of [[159,49],[159,38]])tree(m,x,z,2.89,6.17,true)
  // Return the high floor gently to the outer terrain. Keep the tapered
  // south end clear of 44307892 where it skirts the gallery corner.
  const bank=[ [83.6,161.4,4.8],[117.3,161.4,5.8],[137.1,161.6,6.8],
    [159.5,161.6,7.03],[181.5,161.8,6.87],[215.1,161.8,5.14],[227.5,162.2,3.29] ]
  m.material=1
  for(let j=1;j<bank.length;j++){
    const [a,x,y]=bank[j-1], [b,u,v]=bank[j]
    const p:V3=[x-.16,y,a], q:V3=[u-.16,v,b], r:V3=[177,.04,b], s:V3=[177,.04,a]
    m.tri(p,q,r,0x918e55).tri(p,r,s,0x918e55)
    if(j===1)m.quad(s,[177,-.13,a],[x-.16,-.13,a],p,lime)
    if(j===bank.length-1)m.quad(q,[u-.16,-.13,b],[177,-.13,b],r,lime)
  }
  m.material=0
  for(const [x,z,y,r] of [[167,88,2.94,6.2],[171,95,1.77,5.95],[174,99,.85,6.4],
    [167,103,3.25,5.93],[165,111,3.96,6.17],[169,122,2.9,6.56]]){
    tree(m,x,z,y,r)
  }
}

function museum(m:Mesh){
  const saved=m.material
  m.push(-museumOffset[0],0,-museumOffset[1])
  entrance(m)
  lowerCourt(m)
  halls.forEach((hall,i)=>gallery(m,hall,i))
  walk(m)
  garden(m)
  crosswalks(m)
  returnSlope(m)
  m.pop()
  m.material=saved
}

export default {
  id:'museum',name:'Israel Museum and Shrine of the Book',issue:'ATLAS-0035',
  summary:'On the western hill, the Shrine’s low white lid faces a slab of black basalt. A stepped walk climbs past garden terraces to the stone galleries and the glass pavilions added in 2010.',
  observations:[
    'The pale walls stop just below the flat roofs, leaving narrow bands of glass.',
    'Terracotta blades shade the newer glass pavilions at both ends of the climb.',
    'Curved stone walls hold up broad terraces in Isamu Noguchi’s garden.'
  ],
  landmarks:[
    {
      id:'israel-museum',name:'Israel Museum',lon:35.20415,lat:31.77215,
      clear:59,range:424,yaw:-1.77,build:museum,
      note:'The 1965 galleries climb the hill in square units. In 2010, glass pavilions and a water channel above a new underground passage reshaped the approach. The terrace profiles are approximate.'
    },
    {
      id:'shrine-of-the-book',name:'Shrine of the Book',lon:35.2029114,lat:31.7734431,
      clear:29,range:53,yaw:-.64,build:shrine,
      note:'Kiesler and Bartos shaped the roof like a jar lid. Water sprays across white tiles facing a black basalt wall. Both surfaces were renewed in 2004. The wall position is inferred.'
    }
  ]
} satisfies District
