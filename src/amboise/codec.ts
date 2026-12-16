import type {Resident} from '../residents.ts'
import type {Snapshot} from '../simulation.ts'

// Each day stands on its own relative to the same opening snapshot. No
// chain of patches is needed to read the last day. Full precision numeric
// columns sit before the UTF-8 record so an ArrayBuffer can be read in place.
type Field=keyof Resident
type Column={field:Field, type:'f64',at:number}|{field:Field,type:'full'|'sparse',values:unknown[]}
interface Archive{format:1; state:Snapshot; count:number; columns:Column[]}
const equal=(a:unknown,b:unknown)=>a===b||(Array.isArray(a)&&Array.isArray(b)&&JSON.stringify(a)===JSON.stringify(b))

export function encodeDay(state:Snapshot,opening:Snapshot){
  const byId=new Map(opening.village.people.map(p=>[p.id,p]))
  const rows=state.village.people
  const prev=rows.map(p=>byId.get(p.id))
  const fields=new Set<Field>()
  for(const row of rows)for(const key of Object.keys(row))fields.add(key as Field)
  const columns:Column[]=[],numbers:number[]=[]
  for(const field of fields){
    const values=rows.map(p=>p[field])
    const changes:unknown[]=[]
    for(let i=0;i<rows.length;i++){
      if(!equal(prev[i]?.[field],values[i]))changes.push(i,values[i])
    }
    if(field!=='id'&&changes.length<.55*rows.length){
      columns.push({field,type:'sparse',values:changes})
    }else if(values.every(v=>typeof v==='number'&&Number.isFinite(v))&&values.some(v=>!Number.isInteger(v))){
      const at=numbers.length
      for(const v of values)numbers.push(v as number)
      columns.push({field,type:'f64',at})
    }else columns.push({field,type:'full',values})
  }
  const header:Archive={format:1,count:rows.length,columns,state:{...state,village:{...state.village,people:[]}}}
  const encoded=new TextEncoder().encode(JSON.stringify(header))
  const offset=8+numbers.length*8
  const bytes=new Uint8Array(offset+encoded.length)
  bytes.set([65,84,76,49])
  const view=new DataView(bytes.buffer)
  view.setUint32(4,offset,true)
  for(let i=0;i<numbers.length;i++)view.setFloat64(8+8*i,numbers[i],true)
  bytes.set(encoded,offset)
  return bytes
}

export function decodeDay(buffer:Uint8Array,opening:Snapshot):Snapshot{
  const view=new DataView(buffer.buffer,buffer.byteOffset,buffer.byteLength)
  if(view.getUint32(0)!==0x41544c31)throw Error('Unknown reconstruction archive')
  const offset=view.getUint32(4,true)
  if(offset<8||offset%8||offset>=buffer.length)throw Error('Incomplete reconstruction archive')
  const {format,count,columns,state}:Archive=JSON.parse(new TextDecoder().decode(buffer.subarray(offset)))
  const id=columns.find(c=>c.field==='id')
  if(format!==1||id?.type!=='full'||count!==id.values.length||state.seed!==opening.seed||
      state.siteId!==opening.siteId||state.count!==opening.count)throw Error('Incompatible roster')
  const byId=new Map(opening.village.people.map(p=>[p.id,p]))
  const prior=id.values.map(value=>byId.get(value as number))
  const people=state.village.people
  for(let i=0;i<count;i++)people.push({} as Resident)
  for(const column of columns){
    const key=column.field
    if(['__proto__','constructor','prototype'].includes(key))throw Error('Invalid archive field')
    for(let i=0;i<count;i++){
      let value:unknown
      if(column.type==='f64')value=view.getFloat64(8+(column.at+i)*8,true)
      else if(column.type==='full')value=column.values[i]
      else value=prior[i]?.[key]
      if(key==='exit'&&value==null)continue
      ;(people[i] as unknown as Record<string,unknown>)[key]=value
    }
    if(column.type==='sparse')for(let j=0;j<column.values.length;j+=2){
      const row=people[column.values[j] as number]
      const value=column.values[j+1]
      ;(row as unknown as Record<string,unknown>)[key]=key==='exit'&&value===null?undefined:value
    }
  }
  // Snapshots are immutable inputs. Settlement.restore deep-copies mutable
  // fields before allowing the next decision or walking update to run.
  return state
}