export type Quality='auto'|'mobile'|'desktop'
const key='atlas:graphics:1'
export const modes=['auto','mobile','desktop'] as const
function choice(text:string|null):Quality|undefined{
  return modes.find(item=>item===text)
}

// iPadOS can present a desktop browser identity. Width alone would also
// misclassify a small desktop window or a phone held sideways.
export function selectMobile(mode:Quality,touch:number,coarse:boolean,agent:string){
  if(mode!=='auto')return mode==='mobile'
  return /iPhone|iPod|iPad|Android|Mobile/i.test(agent)||
    touch>0&&coarse||touch>1&&/Macintosh/i.test(agent)
}
export function quality(params:URLSearchParams){
  let saved:Quality|undefined
  try{saved=choice(localStorage.getItem(key))}catch{/* Private window. */}
  const mode=choice(params.get('quality'))??saved??'auto'
  return {mode,mobile:selectMobile(mode,navigator.maxTouchPoints,matchMedia('(pointer:coarse)').matches,navigator.userAgent)}
}
export function setQuality(mode:Quality,view:URL){
  try{
    if(mode==='auto')localStorage.removeItem(key)
    else localStorage.setItem(key,mode)
  }catch{/* Keep the selection in this view even with storage disabled. */}
  view.searchParams.set('quality',mode)
  location.replace(view)
}
// Preserve the local rendering choice across navigation without putting
// diagnostics or the tester's override in a shared historical view.
export function localView(url:URL){
  const params=new URLSearchParams(location.search)
  const mode=choice(params.get('quality'))
  if(mode)url.searchParams.set('quality',mode)
  if(params.get('stats')==='1')url.searchParams.set('stats','1')
  return url
}

export function pixelScale(width:number,height:number,dpr:number,step=0){
  const max=Math.min(dpr,1.6,Math.sqrt(1_000_000/Math.max(1,width*height)))
  return max*([1,.86,.73,.63][step]??1)
}
// Adapt in discrete steps with a slow recovery. Avoid reallocating all
// targets for a single input spike, a cold worker or a background tab.
export class MobileResolution {
  step=0
  private samples=0
  private late=0
  private fast=0
  private window=0
  private calm=0
  private cooldown=0
  reset(){
    this.samples=this.late=this.fast=this.window=this.calm=0
    this.cooldown=1
  }
  observe(dt:number,active:boolean){
    if(!Number.isFinite(dt)||dt<=0||dt>.15)return false
    this.cooldown-=dt
    if(this.cooldown>0||!active)return false
    this.samples++
    this.window+=dt
    if(dt>.024)this.late++
    if(dt<.020)this.fast++
    if(this.window<1.15||this.samples<12)return false
    const prev=this.step
    if(this.late>this.samples*.42&&this.step<3){
      this.step++
      this.calm=0
    }else if(this.fast>this.samples*.96&&this.step>0){
      if(++this.calm>=5){this.step--;this.calm=0}
    }else this.calm=0
    this.samples=this.late=this.fast=this.window=0
    if(this.step===prev)return false
    this.cooldown=this.step>prev?1.5:4
    return true
  }
}
