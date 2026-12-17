import type {Built,Group,Snapshot} from './reconstruction.ts'

// Atlas edition 1. The index contains paths, areas, package offsets and
// sizes. Aligned vertex bytes stay bit-identical to the live worker. In
// particular a float word may contain packed colour or normal bytes.
const magic=0x31455441
const header=16
const round=(n:number)=>Math.ceil(n/4)*4
const encoder=new TextEncoder(),decoder=new TextDecoder()
type Samples=Float32Array|Uint32Array|Uint8Array
type Ref={_array:'f'|'i'|'b',start:number,size:number}
type Index={year:number,snapshot:Snapshot,groups:number[]}

/** The offline writer never runs in the browser. An independent detail
 * stream lets the worker keep the recipes while transferring the much
 * larger city geometry to the renderer in a single ownership handoff. */
export function encodeEdition({snapshot,groups}:Built):Uint8Array{
  const chunks:Uint8Array[]=[]
  let offset=0
  const recipes=groups.map(g=>encoder.encode(JSON.stringify(g)))
  const data:Index={year:snapshot.year,snapshot,groups:recipes.map(q=>q.length)}
  const table=encoder.encode(JSON.stringify(data,(_key,v)=>{
    if(!ArrayBuffer.isView(v))return v
    const kind=v instanceof Float32Array?'f':v instanceof Uint32Array?'i':v instanceof Uint8Array?'b':null
    if(!kind)throw Error('Unknown scene buffer')
    const ref:Ref={_array:kind,start:offset,size:v.byteLength}
    chunks.push(new Uint8Array(v.buffer,v.byteOffset,v.byteLength))
    offset+=round(v.byteLength)
    return ref
  }))
  const start=header+round(table.length)
  const payload=start+offset
  const result=new Uint8Array(payload+recipes.reduce((n,r)=>r.length+n,0))
  new Uint32Array(result.buffer,0,4).set([magic,table.length,payload,result.length])
  result.set(table,header)
  let at=start
  for(const chunk of chunks){result.set(chunk,at);at+=round(chunk.length)}
  for(const recipe of recipes){result.set(recipe,at);at+=recipe.length}
  return result
}

/** Read without expanding millions of vertex fields into JS objects.
 * The recipe buffer is separate from the transferable city bytes. */
export function decodeEdition(buffer:ArrayBuffer,year:number){
  if(buffer.byteLength<header)throw Error('Short edition')
  const [tag,size,payload,length]=new Uint32Array(buffer,0,4)
  const base=header+round(size)
  if(tag!==magic||base>payload||payload>length||length!==buffer.byteLength)throw Error('Bad edition header')
  let filled=base
  function view({_array,start,size}:Ref):Samples{
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(size)||size<0||
      base+start!==filled||filled+size>payload)throw Error('Bad edition offset')
    filled+=round(size)
    if(_array==='b')return new Uint8Array(buffer,base+start,size)
    if((_array!=='f'&&_array!=='i')||size%4)throw Error('Bad edition data type')
    return _array==='f'?new Float32Array(buffer,base+start,size/4):new Uint32Array(buffer,base+start,size/4)
  }
  const json=decoder.decode(new Uint8Array(buffer,header,size))
  const index:Index=JSON.parse(json,(_k,v)=>v?._array?view(v):v)
  const {snapshot}=index
  if(filled!==payload||index.year!==year||snapshot.year!==year)throw Error('Mismatched edition')
  // Only this small map stays on the main thread after upload. Avoid
  // pinning every vertex of a large date to keep its locator alive.
  snapshot.plan.footprints=snapshot.plan.footprints.slice()
  return {snapshot,group:recipeReader(buffer.slice(payload),index.groups)}
}

function recipeReader(bytes:ArrayBuffer,sizes:number[]){
  let total=0
  const spans=sizes.map(n=>{
    if(!Number.isSafeInteger(n)||n<=0)throw Error('Invalid recipe')
    const start=total
    total+=n
    return [start,n]
  })
  if(total!==bytes.byteLength)throw Error('Missing edition recipes')
  return (i:number):Group=>{
    const [start,n]=spans[i]
    return JSON.parse(decoder.decode(new Uint8Array(bytes,start,n)))
  }
}
