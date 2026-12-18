import {shellChoices,type House} from './fabric.ts'
import type {Style} from './period.ts'
import type {Group} from './reconstruction.ts'

/** Instances remain in worker cell order. Offsets are in houses and
 * contain a final sentinel for the last cell, including an empty cell. */
export type HouseInstances={data:Float32Array,offsets:Uint32Array}
const {form,sample,stone,lime,earth,terrace,clay,fired}=shellChoices
const roofs={flat:0,pitched:1,room:2,step:3,vault:4,court:5,ruin:6,dome:7} as const

// Each record has two float4s and four unorm8x4s. Only the secondary
// details inside the footprint use quantized dimensions. The main volume
// keeps the same metric anchor, yaw, half extents and roof height as LOD 1.
function rgb(bytes:Uint8Array,i:number,color:number,flag:number){
  bytes[i]=color>>>16;bytes[i+1]=color>>>8;bytes[i+2]=color;bytes[i+3]=flag
}
function store(f:Float32Array,u:Uint8Array,index:number,h:House,style:Style){
  const {seed,use}=h
  const tint=Math.floor(sample(seed,21)*4294967296)
  const tone=tint&7
  let a=h.w*.5,b=h.d*.5,yaw=h.yaw
  const floors=Math.max(1,Math.round(h.floors))
  let mode:number=roofs.flat,height=0,wall=stone[tone],deck=terrace[tone%6],accent=deck,material=14
  let x=0,z=0,w=0,d=0,extra=0
  if(use==='ruin'){
    mode=roofs.ruin
    height=1.25+sample(seed,0)*1.45
    deck=0xb6a080
    extra=.8+sample(seed,1)
    x=seed&1?-a:a
  }else if(style==='bronze'||style==='iron'){
    const iron=style==='iron'
    height=((iron?3.14:3.02)+sample(seed,2)*.21)*floors
    wall=iron?stone[(tone+3)&7]:earth[tone]
    material=0
    if(a>=3.75&&b>=4.1&&sample(seed,4)<(iron?.7:.48)){
      mode=roofs.court
      x=iron?0:(sample(seed,5)-.5)*a*.3
      w=a*(iron?.34:.41);d=b*(iron?.49:.36)
      extra=.17;accent=0x9b7959
    }else deck=earth[(tone+4)&7]
  }else{
    const {modern,villa,roof}=form(style,seed,use,a,b,floors)
    const hellenistic=style==='hasmonean'
    const pitch=(hellenistic?3.04:modern?3.08:villa?3.75:use==='village'?3.31:3.54)+sample(seed,5)*.32
    height=pitch*floors
    wall=modern||villa?lime[tone]:stone[tone]
    deck=hellenistic?[0xa28a6f,0xa68b68,0xb59b7c,0xb39979][(tint>>>8)&3]:terrace[(tint>>>8)%6]
    if(modern&&(style==='midcentury'||style==='contemporary')&&sample(seed,8)<.49)material=0
    const side=sample(seed,6)<.5?-1:1
    if(roof==='gable'||roof==='hip'){
      mode=roofs.pitched
      // The full mesh also turns its ridge to follow the longer side.
      if(b>a){const t=a;a=b;b=t;yaw+=Math.PI*.5}
      deck=(roof==='gable'?fired:clay)[(tint>>>18)%6]
      accent=roof==='gable'?0xc1ab92:deck
      w=roof==='gable'?a:0
      extra=.33+sample(seed,7)*.16
    }else if(roof==='step'){
      mode=roofs.step
      d=b*(.46+sample(seed,18)*.38)
      extra=pitch;accent=wall
    }else if(roof==='vault'||roof==='dome'){
      mode=roof==='vault'?roofs.vault:roofs.dome
      const radius=Math.min(Math.min(a,b)*.76,2.3+sample(seed,7)*1.12)
      x=(a-radius)*.63*side;z=(b-radius)*(sample(seed,8)*1.5-.75)
      w=roof==='vault'?radius*.83:radius
      d=roof==='vault'?Math.min(radius*1.14,b-Math.abs(z)-.1):radius
      extra=roof==='vault'?w*.47:radius*(.36+sample(seed,9)*.19)
      accent=lime[(tone+3)%8]
    }else if(roof==='court'){
      mode=roofs.court
      x=side*(a-2)*.19;z=(sample(seed,7)-.5)*(b-2)*.34
      w=a*(.28+sample(seed,8)*.13);d=b*(.29+sample(seed,9)*.12)
      extra=.22;accent=0x98816c
    }else if(sample(seed,10)<(hellenistic?.13:modern?.76:.54)){
      mode=roofs.room
      w=Math.min(4.85,a*1.07)*.5;d=Math.min(3.55,b*.91)*.5
      x=(a-.39-w)*side;z=-b+.43+d
      extra=(modern?1.81:1.38)+sample(seed,11)*.51
      accent=hellenistic?deck:lime[(tone+5)%8]
    }
  }
  const i=index*12,q=i*4+32
  f[i]=h.x;f[i+1]=h.y;f[i+2]=h.z;f[i+3]=Math.cos(yaw)
  f[i+4]=a;f[i+5]=b;f[i+6]=height;f[i+7]=Math.sin(yaw)
  rgb(u,q,wall,mode)
  rgb(u,q+4,deck,material)
  // Limit each fourth byte to 120, so copying a packed word through a
  // Float32Array cannot turn a NaN payload into a different bit pattern.
  rgb(u,q+8,accent,Math.round(extra*(mode===roofs.pitched?240:30)))
  u[q+12]=Math.round((.5+x/(2*a))*255)
  u[q+13]=Math.round((.5+z/(2*b))*255)
  u[q+14]=Math.round(w/a*255)
  u[q+15]=Math.round(d/b*120)
}

export function packHouses(groups:Group[]):HouseInstances{
  const offsets=new Uint32Array(groups.length+1)
  for(let i=0;i<groups.length;i++)offsets[i+1]=offsets[i]+groups[i].houses.length
  const data=new Float32Array(offsets[groups.length]*12),bytes=new Uint8Array(data.buffer)
  let n=0
  for(const group of groups)for(const h of group.houses)store(data,bytes,n++,h,group.style)
  return {data,offsets}
}
