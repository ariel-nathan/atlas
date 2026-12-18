import type {View} from './projection'
import type {Layer} from './layer'
import type {Renderer,Objects,Plane} from './renderer'
import type {Ground,Plan} from './types'
import type {Frame,Reading,Entry} from './story'
import {Superseded} from './city-queue.ts'
import {match,primary} from './story.ts'
import type {Navigator} from './navigator'

export type Scene={
  layer:Layer,draw:Objects,ground:Ground,plan?:Plan|ArrayBuffer,update:(v:View,t:number)=>void,
  ensure?:()=>Promise<void>|void,ready?:()=>boolean,dispose?:()=>void,stats?:{houses:number,sites:number,trees:number,bytes:number}
}
export type LoadScene=(entry:Entry)=>Promise<Scene>
export type Reader=ReturnType<typeof createReader>

export function createReader(renderer:Renderer,camera:Navigator,list:Entry[],modern:Scene,load:LoadScene,
  budget=544*1024*1024,mobile=false,focus?:(years:number[])=>void,hint?:(year:number)=>void){
  const pages=new Map<number,Promise<Scene>>([[modern.layer.year,Promise.resolve(modern)]])
  const scans=new Map<number,Promise<Layer>>()
  const plates=new Map<number,Layer>()
  const live=new Map<number,Scene>([[modern.layer.year,modern]])
  const state={
    scrubbing:false,dragYear:0,settledMs:0,requested:0,openedAt:0,
    selected:{left:{year:modern.layer.year,map:false},active:0} as Reading,
    sheet:'auto' as 'auto'|'city'|'wide',
    pending:undefined as Reading|undefined,split:.5,error:'',orbital:false,revision:0,seconds:15*86400+10*3600+36*60,
    shown:[] as Plane[],scenes:[] as Scene[]
  }
  let serial=0
  const recent=new Map<number,number>()
  let stamp=0
  function memory(){
    let n=0
    for(const scene of live.values())n+=scene.stats?.bytes??0
    for(const plate of plates.values())n+=plate.bytes??0
    return n
  }
  function trim(pressure=false,reserve=0){
    const keep=new Set([modern.layer.year,state.pending?.left.year,state.pending?.right?.year,
      ...state.scenes.map(s=>s.layer.year)])
    let used=memory()
    const limit=pressure?0:Math.max(0,budget-reserve)
    // A comparison may own the same terrain buffers as a scan. Only
    // release the image resources of a plate that is no longer visible.
    for(const [year,plate] of plates){
      if(used<=limit)break
      if(!plate.bytes||state.shown.some(p=>p.layer===plate)||[state.pending?.left,state.pending?.right].some(f=>f?.map&&f.year===year))continue
      used-=plate.bytes??0
      scans.delete(year);plates.delete(year);plate.dispose()
    }
    if(used<=limit)return
    const ages=[...live.keys()].filter(y=>!keep.has(y)).sort((a,b)=>(recent.get(a)??0)-(recent.get(b)??0))
    for(const year of ages){
      if(used<=limit)break
      const scene=live.get(year)!
      used-=scene.stats?.bytes??0
      pages.delete(year);live.delete(year);recent.delete(year)
      scene.dispose?.()
    }
  }
  // Only one speculative reconstruction at a time. Foreground requests
  // may join the same promise or take priority on the next worker turn.
  let loading=false
  const missed=new Set<number>()
  async function warm(entry:Entry){
    if(loading||state.pending||state.scrubbing||pages.has(entry.year)||missed.has(entry.year))return
    loading=true
    try{await page({year:entry.year,map:false})}
    catch(error){if(!(error instanceof Superseded))missed.add(entry.year)} // A direct request remains free to retry.
    finally{loading=false;trim()}
  }
  const seen=new Set<number>()
  let idleAfter=0,hinted=-1
  function idle(now:number){
    if(state.scrubbing||state.pending||idleAfter>now)return
    if(mobile){
      // No speculative scene creation on a phone. Drop any invisible
      // scene that no longer fits after uploads of fine detail.
      idleAfter=now+.7
      if(memory()>budget)trim()
      if(hint&&hinted!==state.revision&&!document.hidden&&!camera.flight&&!state.orbital){
        hinted=state.revision
        const i=list.indexOf(active())
        const next=[list[i+1],list[i-1]].find(e=>e?.period&&!pages.has(e.year))
        if(next)hint(next.year)
      }
      return
    }
    if(loading)return
    idleAfter=now+.4
    if(document.hidden||camera.flight||!state.scenes.length||camera.current?.range>860000)return
    const i=list.indexOf(active())
    const flip=i===list.length-1?list.findIndex(q=>q.year===1912):-1
    const neighbors=[i+1,flip,i-1,i===list.length-1?0:-1]
    const next=neighbors.find(k=>list[k]&&!pages.has(list[k].year)&&!missed.has(list[k].year))
    if(next!==undefined&&!seen.has(list[next].year)){
      seen.add(list[next].year)
      void warm(list[next])
      return
    }
    // Large adapters can retain every current year. Don't churn through
    // other dates on a small GPU or re-create something already evicted.
    if(budget<480*1024*1024)return
    const entry=list.find(q=>!seen.has(q.year)&&!pages.has(q.year)&&!missed.has(q.year))
    if(entry){seen.add(entry.year);void warm(entry)}
  }
  function page(frame:Frame){
    const {year}=frame
    const entry=match(list,frame)
    if(!pages.has(year)){
      const task=(entry.paperOnly?Promise.resolve({
        layer:renderer.layer(year,[]),draw:()=>{},update:()=>{},ground:modern.ground
      } as Scene):load(entry)).then(scene=>{
        live.set(year,scene)
        recent.set(year,++stamp);seen.add(year)
        trim()
        return scene
      },err=>{pages.delete(year);throw err})
      pages.set(year,task)
    }
    return pages.get(year)!
  }
  async function scan(frame:Frame){
    if(!frame.map)return
    if(!scans.has(frame.year)){
      // Each map has its own uniform and texture. It can be displayed
      // next to the corresponding built reconstruction from the same year.
      const sheet=renderer.layer(frame.year,[])
      const wanted=()=>!mobile||
        [state.pending?.left,state.pending?.right,state.selected.left,state.selected.right].some(f=>f?.map&&f.year===frame.year)
      scans.set(frame.year,sheet.archive(wanted).then(()=>{
        plates.set(frame.year,sheet)
        trim()
        return sheet
      },err=>{
        sheet.dispose();scans.delete(frame.year)
        throw err
      }))
    }
    return scans.get(frame.year)!
  }
  async function prepare(f:Frame){
    const [scene,paper]=await Promise.all([page(f),scan(f)])
    if(scene.ensure)await scene.ensure()
    if(paper)paper.surface=scene.layer.surface
    return {scene,plane:{layer:paper??scene.layer,west:0,east:1,draw:scene.draw,opacity:paper?1:0}}
  }
  async function open(next:Reading,requireCity=false){
    const revision=++serial
    const requested=state.requested=performance.now()
    state.pending=next;state.error=''
    idleAfter=performance.now()*.001+1.1
    const frames=next.right?[next.left,next.right]:[next.left]
    focus?.(frames.map(f=>f.year))
    // Free an old comparison or scan before allocating the replacement.
    if(mobile&&frames.some(f=>!live.has(f.year)||f.map&&!plates.has(f.year)))trim(false,40*1024*1024)
    // A date selection in orbit changes only the lighting mask. Do not
    // allocate or upload an unseen city on every scrub. A flight, plate
    // or request for the street plan will load the precise selection.
    if(!requireCity&&camera.current?.range>1_200_000&&camera.goal?.range>1_200_000&&
        !frames.some(f=>f.map)&&frames.some(f=>!live.has(f.year)||mobile&&f.year===modern.layer.year&&!modern.plan)){
      state.orbital=true
      state.selected=next
      state.pending=undefined
      state.scenes=[]
      state.shown=frames.map(({year})=>({layer:modern.layer,orbitYear:year,west:0,east:1,draw:modern.draw}))
      state.revision++
      state.openedAt=requested
      state.settledMs=Math.round(performance.now()-requested)
      camera.flat=modern.ground
      return true
    }
    try{
      const results=await Promise.all(frames.map(prepare))
      if(serial!==revision)return false
      state.orbital=false
      state.scenes=results.map(r=>r.scene)
      state.shown=results.map(r=>r.plane)
      state.selected=next
      state.pending=undefined
      state.revision++
      state.openedAt=requested
      state.settledMs=Math.round(performance.now()-requested)
      for(const s of state.scenes)recent.set(s.layer.year,++stamp)
      trim()
      const [a,b]=state.scenes
      camera.flat=b?(x,z)=>Math.max(a.ground(x,z),b.ground(x,z)):a.ground
      return true
    }catch(err){
      if(serial===revision){
        state.error=err instanceof Error?err.message:String(err)
        state.pending=undefined
        trim()
        console.error(err)
      }
      return false
    }
  }
  function land(){
    if(!state.orbital||state.pending)return
    return open(state.selected,true)
  }
  function render(v:View,t:number){
    if(state.orbital){
      if(!state.error&&(v.d<=1_200_000||camera.goal.range<=1_200_000))void land()
      // An instant jump can beat the worker. Keep the last submitted
      // frame instead of exposing the present-day city in another year.
      if(v.d<860000)return
    }
    const [a,b]=state.shown
    if(!a)return
    a.east=b?state.split:1
    if(b)b.west=state.split
    const shown=new Set<Scene>()
    for(let i=0;v.d<860000&&i<state.shown.length;i++){
      const p=state.shown[i],s=state.scenes[i]
      if(p.opacity)p.sheet=state.sheet
      if(!p.opacity&&!shown.has(s)){s.update(v,t);shown.add(s)}
    }
    renderer.render(v,t,state.seconds,a.draw,state.shown)
    return true
  }
  function active(){return match(list,primary(state.selected))}
  return {list,state,open,land,render,active,page,scan,live,trim,warm,hint,idle,memory,mobile}
}
