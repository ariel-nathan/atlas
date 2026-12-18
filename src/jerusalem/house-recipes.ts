import type {House} from './fabric.ts'
import type {Style,Use} from './period.ts'
import type {Group,Region} from './reconstruction.ts'

// AHR1 stores the planner's recipes, not vertices. The cell order and each
// parcel's seed must survive a round trip so near and distant geometry agree.
const magic=0x31524841
const header=20,cell=36,record=38
const styles:Style[]=['bronze','iron','hasmonean','herodian','roman','byzantine','umayyad','medieval','mamluk','ottoman','late-ottoman','mandate','midcentury','contemporary']
const uses:Use[]=['dense','residential','suburb','village','ruin']

function check(ok:boolean):asserts ok{
  if(!ok)throw Error('Invalid historical house recipes')
}

// CRC covers the counts, style, cell table and every byte plane. Verify it
// before allocating individual objects, even when the transport is raw.
const table=new Uint32Array(256)
for(let i=0;i<256;i++){
  let c=i
  for(let j=0;j<8;j++)c=c&1?(c>>>1)^0xedb88320:c>>>1
  table[i]=c
}
function checksum(u:Uint8Array){
  let c=0xffffffff
  for(let i=8;i<u.length;i++)c=(c>>>8)^table[(c^u[i])&255]
  return ~c>>>0
}
function region(a:Region){
  check(Number.isFinite(a.x)&&Number.isFinite(a.y)&&Number.isFinite(a.z)&&Number.isFinite(a.r)&&a.r>=0)
}
function parcel(h:House){
  check(Number.isFinite(h.x)&&Number.isFinite(h.y)&&Number.isFinite(h.z)&&Number.isFinite(h.yaw)&&
    Number.isFinite(h.w)&&h.w>0&&Number.isFinite(h.d)&&h.d>0&&
    Number.isInteger(h.seed)&&h.seed>=0&&h.seed<=0xffffffff&&
    Number.isInteger(h.floors)&&h.floors>0&&h.floors<=255&&
    (h.landing===undefined||Number.isFinite(h.landing)&&h.landing>=0))
}

/** Writer for one dated city. Arrange like bytes together for the transport
 * compressor. A yaw remains a double so that the worker computes the same
 * sine and cosine as the full scene, including turns made on sloping plots. */
export function encodeRecipes(groups:Group[]):Uint8Array{
  const style=groups.length?styles.indexOf(groups[0].style):255
  const count=groups.reduce((n,g)=>n+g.houses.length,0)
  check(style>=0)
  const base=header+groups.length*cell
  const out=new Uint8Array(base+count*record)
  const view=new DataView(out.buffer)
  view.setUint32(0,magic,true)
  view.setUint32(8,groups.length,true)
  view.setUint32(12,count,true)
  view.setUint32(16,style,true)
  const raw=new Uint8Array(record),row=new DataView(raw.buffer)
  let i=0
  for(let group=0;group<groups.length;group++){
    const g=groups[group],a=g.area,p=header+cell*group
    check(g.style===styles[style])
    region(a)
    view.setFloat64(p,a.x,true);view.setFloat64(p+8,a.y,true)
    view.setFloat64(p+16,a.z,true);view.setFloat64(p+24,a.r,true)
    view.setUint32(p+32,g.houses.length,true)
    for(const h of g.houses){
      parcel(h)
      const kind=uses.indexOf(h.use)
      check(kind>=0)
      row.setFloat32(0,h.x,true);row.setFloat32(4,h.y,true);row.setFloat32(8,h.z,true)
      row.setFloat32(12,h.w,true);row.setFloat32(16,h.d,true)
      row.setFloat32(20,h.landing??0,true)
      row.setFloat64(24,h.yaw,true)
      row.setUint32(32,h.seed,true)
      raw[36]=h.floors
      raw[37]=kind|(h.landing===undefined?0:128)
      for(let j=0;j<record;j++)out[base+j*count+i]=raw[j]
      i++
    }
  }
  view.setUint32(4,checksum(out),true)
  return out
}

/** Works on an unaligned slice of a larger edition. Only one temporary
 * record is needed, and the result holds no reference to the input buffer. */
export function decodeRecipes(bytes:Uint8Array,style:Style):Group[]{
  check(bytes.byteLength>=header)
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  const groups=view.getUint32(8,true),count=view.getUint32(12,true)
  const base=header+groups*cell
  check(view.getUint32(0,true)===magic&&base+record*count===bytes.byteLength)
  check(view.getUint32(16,true)===(groups?styles.indexOf(style):255))
  check(view.getUint32(4,true)===checksum(bytes))
  const result:Group[]=[],raw=new Uint8Array(record),row=new DataView(raw.buffer)
  let i=0
  for(let group=0;group<groups;group++){
    const p=header+group*cell
    const area={x:view.getFloat64(p,true),y:view.getFloat64(p+8,true),
      z:view.getFloat64(p+16,true),r:view.getFloat64(p+24,true)}
    region(area)
    const size=view.getUint32(p+32,true)
    check(size<=count-i)
    const houses=new Array<House>(size)
    for(let k=0;k<size;k++,i++){
      for(let j=0;j<record;j++)raw[j]=bytes[base+j*count+i]
      const kind=raw[37]&127
      check(kind<uses.length)
      const h:House={
        x:row.getFloat32(0,true),y:row.getFloat32(4,true),z:row.getFloat32(8,true),
        w:row.getFloat32(12,true),d:row.getFloat32(16,true),yaw:row.getFloat64(24,true),
        seed:row.getUint32(32,true),floors:raw[36],use:uses[kind]
      }
      if(raw[37]&128)h.landing=row.getFloat32(20,true)
      parcel(h)
      houses[k]=h
    }
    result.push({area,houses,style})
  }
  check(i===count)
  return result
}
