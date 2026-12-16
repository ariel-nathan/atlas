import {createLayout} from './layout'
import {createLandscape} from './landscape'
import {createAgriculture} from './agriculture'
import {createFlora} from './flora'

export interface Request { id:number; seed:number; count:number; era:number; region:string; season:number }
self.onmessage=({data}:{data:Request})=>{
  const {seed,era,region,count,season,id}=data
  const layout=createLayout(seed,era,region,count)
  const meshes=[createLandscape,createAgriculture,createFlora].map(f=>f(layout,seed,era,region,season))
  const transfer=meshes.flatMap(mesh=>[mesh.indices.buffer,mesh.vertices.buffer])
  ;(self as unknown as Worker).postMessage({id,meshes},transfer as ArrayBuffer[])
}