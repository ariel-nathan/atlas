// While the worker is making a city, a succession of new choices costs
// one small promise per distinct date. Only the latest selection can start
// the next reconstruction. A comparison may need two dates in order.
export class Superseded extends Error {
  constructor(){super('Date selection changed')}
}

type Job<T>={year:number,epoch:number,resolve:(item:T)=>void,reject:(err:Error)=>void}
export function cityQueue<T>(start:(year:number)=>void){
  let busy:Job<T>|undefined,epoch=0
  const waiting:Job<T>[]=[]
  let desired=new Set<number>()
  const counts={builds:0,canceled:0}
  const valid=(job:Job<T>)=>job.epoch===epoch||desired.has(job.year)
  function advance(){
    if(busy)return
    while(waiting.length){
      const job=waiting.shift()!
      if(!valid(job)){counts.canceled++;job.reject(new Superseded());continue}
      busy=job;counts.builds++
      try{start(job.year);return}
      catch(e){busy=undefined;job.reject(e instanceof Error?e:new Error(String(e)))}
    }
  }
  function focus(years:number[]){
    desired=new Set(years)
    epoch++
  }
  function load(year:number){
    return new Promise<T>((resolve,reject)=>{
      waiting.push({year,epoch,resolve,reject})
      advance()
    })
  }
  function active(year:number){return !!busy&&busy.year===year&&valid(busy)}
  function finish(year:number,outcome:T|Error){
    if(busy?.year!==year)return
    const job=busy
    busy=undefined
    if(outcome instanceof Error){
      if(outcome instanceof Superseded)counts.canceled++
      job.reject(outcome)
    }else job.resolve(outcome)
    advance()
  }
  function fail(error:Error){
    busy?.reject(error)
    busy=undefined
    for(const pending of waiting.splice(0))pending.reject(error)
  }
  return {focus,load,active,finish,fail,counts,
    get queued(){return waiting.filter(valid).length+(busy?1:0)}}
}
