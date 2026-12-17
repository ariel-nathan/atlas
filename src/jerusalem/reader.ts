import type {View} from './projection'
import type {Layer} from './layer'
import type {Renderer,Objects,Plane} from './renderer'
import type {Ground,Plan} from './types'
import type {Frame,Reading,Entry} from './story'
import {match,primary} from './story'
import type {Navigator} from './navigator'

export type Scene={
  layer:Layer,draw:Objects,ground:Ground,plan?:Plan,update:(v:View,t:number)=>void,
  dispose?:()=>void,stats?:{houses:number,sites:number,trees:number,bytes:number}
}
export type LoadScene=(entry:Entry)=>Promise<Scene>
export type Reader=ReturnType<typeof createReader>

export function createReader(renderer:Renderer,camera:Navigator,list:Entry[],modern:Scene,load:LoadScene){
  const pages=new Map<number,Promise<Scene>>([[modern.layer.year,Promise.resolve(modern)]])
  const scans=new Map<number,Promise<Layer>>()
  const live=new Map<number,Scene>([[modern.layer.year,modern]])
  const state={
    selected:{left:{year:modern.layer.year,map:false},active:0} as Reading,
    pending:undefined as Reading|undefined,split:.5,error:'',revision:0,seconds:15*86400+10*3600+36*60,
    shown:[] as Plane[],scenes:[] as Scene[]
  }
  let serial=0
  function page(frame:Frame){
    const {year}=frame
    const entry=match(list,frame)
    if(!pages.has(year)){
      const task=(entry.paperOnly?Promise.resolve({
        layer:renderer.layer(year,[]),draw:()=>{},update:()=>{},ground:modern.ground
      } as Scene):load(entry)).then(scene=>{
        live.set(year,scene)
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
      scans.set(frame.year,sheet.archive().then(()=>sheet,err=>{
        sheet.dispose();scans.delete(frame.year)
        throw err
      }))
    }
    return scans.get(frame.year)!
  }
  async function prepare(f:Frame){
    const [scene,paper]=await Promise.all([page(f),scan(f)])
    if(paper)paper.surface=scene.layer.surface
    return {scene,plane:{layer:paper??scene.layer,west:0,east:1,draw:scene.draw,opacity:paper?1:0}}
  }
  async function open(next:Reading){
    const revision=++serial
    state.pending=next;state.error=''
    const frames=next.right?[next.left,next.right]:[next.left]
    try{
      const results=await Promise.all(frames.map(prepare))
      if(serial!==revision)return false
      state.scenes=results.map(r=>r.scene)
      state.shown=results.map(r=>r.plane)
      state.selected=next
      state.pending=undefined
      state.revision++
      const [a,b]=state.scenes
      camera.flat=b?(x,z)=>Math.max(a.ground(x,z),b.ground(x,z)):a.ground
      return true
    }catch(err){
      if(serial===revision){
        state.error=err instanceof Error?err.message:String(err)
        state.pending=undefined
        console.error(err)
      }
      return false
    }
  }
  function render(v:View,t:number){
    const [a,b]=state.shown
    if(!a)return
    a.east=b?state.split:1
    if(b)b.west=state.split
    const shown=new Set<Scene>()
    for(let i=0;i<state.shown.length;i++){
      const p=state.shown[i],s=state.scenes[i]
      if(!p.opacity&&!shown.has(s)){s.update(v,t);shown.add(s)}
    }
    renderer.render(v,t,state.seconds,a.draw,state.shown)
  }
  function active(){return match(list,primary(state.selected))}
  return {list,state,open,render,active,page,scan,live}
}
