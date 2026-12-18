import {generate,init,type Start,type Request} from './urban-tiles.ts'
export type {Layer,CellInfo,Result,Request,Start} from './urban-tiles.ts'
self.onmessage=({data}:{data:Start|Request[]})=>{
  if(Array.isArray(data))for(const r of data)generate(r)
  else init(data)
}
