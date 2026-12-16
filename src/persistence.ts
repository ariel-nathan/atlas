import type {Snapshot} from './simulation'
export interface Save { town:Snapshot;view:{x:number;z:number;pitch:number;yaw:number;distance:number;lat:number;lon:number;person?:number;follow:boolean}; name:string; saved:number }
const DB='atlas.civilization'
function db(){
  return new Promise<IDBDatabase>((resolve,reject)=>{
    const request=indexedDB.open(DB,1)
    request.onupgradeneeded=()=>request.result.createObjectStore('saves')
    request.onsuccess=()=>resolve(request.result)
    request.onerror=()=>reject(request.error)
  })
}
export async function writeWorld(save:Save,slot='manual'){
  const conn=await db()
  try{
    await new Promise<void>((resolve,reject)=>{
      const tx=conn.transaction('saves','readwrite')
      tx.oncomplete=()=>resolve()
      tx.onerror=()=>reject(tx.error)
      tx.onabort=()=>reject(tx.error)
      tx.objectStore('saves').put(save,slot)
    })
  }finally{conn.close()}
}
export async function readWorld(slot='manual'){
  const conn=await db()
  try{
    return await new Promise<Save|undefined>((resolve,reject)=>{
      const req=conn.transaction('saves','readonly').objectStore('saves').get(slot)
      req.onsuccess=()=>resolve(req.result)
      req.onerror=()=>reject(req.error)
    })
  }finally{conn.close()}
}