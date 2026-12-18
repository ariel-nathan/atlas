import {decodeRecipes,encodeRecipes} from './house-recipes.ts'
import type {Group} from './reconstruction.ts'
import type {Siting} from './anchor-index.ts'
import type {Relief} from './relief.ts'
import type {Style} from './period.ts'

// Date acceleration data never contains a rendered image. Keep only the
// pieces of the planner that are expensive to rediscover during a seek.
export type DatePlan={land:Relief[],groups:Group[],plants:Uint32Array,sites:Siting[]}
const magic=0x324c5441 // ATL2
const header=8
function check(ok:boolean):asserts ok{
  if(!ok)throw Error('Invalid historical plan')
}
function words(values:Float32Array){
  return new Uint32Array(values.buffer,values.byteOffset,values.length)
}

// Record spans of changed vertices in the otherwise common DEM. Heights
// and normals are replacements. XOR residuals would be sensitive to tiny
// differences in floating point arithmetic between JS engines.
function changes(base:Relief[],land:Relief[]){
  check(base.length===land.length)
  const spans:number[]=[],edits:number[]=[]
  for(let k=0;k<base.length;k++){
    const a=words(base[k].values),b=words(land[k].values)
    check(a.length===b.length&&!(a.length%2)&&land[k].inner===base[k].inner&&land[k].outer===base[k].outer)
    const at=spans.length
    spans.push(0)
    for(let j=0;j<b.length;){
      if(a[j]===b[j]&&a[j+1]===b[j+1]){j+=2;continue}
      const start=j
      do{
        edits.push(b[j],b[j+1])
        j+=2
      }while(j<b.length&&(a[j]!==b[j]||a[j+1]!==b[j+1]))
      spans[at]++
      spans.push(start,j-start)
    }
  }
  return {spans,edits}
}

export function encodeDatePlan(year:number,base:Relief[],plan:DatePlan){
  const {spans,edits}=changes(base,plan.land)
  const houses=encodeRecipes(plan.groups)
  const sites=new TextEncoder().encode(JSON.stringify(plan.sites))
  const plants=plan.plants
  const end=header+spans.length+edits.length+plants.length
  const out=new Uint8Array(4*end+houses.length+sites.length)
  const data=new Uint32Array(out.buffer,0,end)
  data.set([magic,year,base.length,spans.length,edits.length,plants.length,houses.length,sites.length])
  data.set(spans,header)
  const start=4*(header+spans.length)
  const raw=new Uint8Array(new Uint32Array(edits).buffer)
  // Separate like bytes of successive height and normal records for gzip.
  for(let k=0,n=start;k<8;k++)for(let i=k;i<raw.length;i+=8)out[n++]=raw[i]
  let last=0
  for(let j=0;j<plants.length;j++){
    data[end-plants.length+j]=plants[j]-last
    last=plants[j]
  }
  out.set(houses,4*end)
  out.set(sites,4*end+houses.length)
  return out
}

export function decodeDatePlan(bytes:ArrayBuffer,year:number,style:Style,base:Relief[]):DatePlan{
  check(bytes.byteLength>=header*4)
  const data=new Uint32Array(bytes,0,Math.floor(bytes.byteLength/4))
  const [version,date,count,spans,edits,seeds,size,anchors]=data
  check(version===magic&&date===(year>>>0)&&count===base.length&&edits%2===0)
  const start=header+spans,end=start+edits
  check(4*(end+seeds)+size+anchors===bytes.byteLength)
  const packed=new Uint8Array(bytes,4*start,4*edits)
  const raw=new Uint8Array(packed.length)
  for(let k=0,n=0;k<8;k++)for(let i=k;i<raw.length;i+=8)raw[i]=packed[n++]
  const updates=new Uint32Array(raw.buffer)
  let i=header,at=0
  const land=base.map(ring=>{
    const values=ring.values.slice()
    const dest=words(values)
    check(i<start)
    const runs=data[i++]
    check(i+2*runs<=start)
    let last=0
    for(let j=0;j<runs;j++){
      const offset=data[i++],length=data[i++]
      check(offset>=last&&offset%2===0&&length>0&&length%2===0&&offset+length<=values.length&&at+length<=edits)
      dest.set(updates.subarray(at,at+length),offset)
      last=offset+length
      at+=length
    }
    return {...ring,values}
  })
  check(i===start&&at===edits)
  const plants=data.slice(end,end+seeds)
  let last=0
  for(let j=0;j<seeds;j++)last=plants[j]=(last+plants[j])>>>0
  const groups=decodeRecipes(new Uint8Array(bytes,4*(end+seeds),size),style)
  const sites=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4*(end+seeds)+size)))
  check(Array.isArray(sites))
  return {groups,land,plants,sites}
}
