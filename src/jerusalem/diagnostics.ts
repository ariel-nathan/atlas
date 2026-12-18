// Optional development HUD. No queries, device identifiers, position or
// URLs are recorded. A tailnet preview can accept numeric counters locally.
// Public static hosting and ordinary visits never send a report.
export function diagnostics(mobile:boolean){
  const stats=document.createElement('output')
  stats.id='atlas-stats'
  stats.setAttribute('aria-hidden','true')
  stats.style.cssText='position:fixed;pointer-events:none;user-select:none;left:max(12px,env(safe-area-inset-left));top:calc(env(safe-area-inset-top) + 70px);z-index:4;padding:5px 8px;border-radius:8px;color:#ffe3a8;background:#06171eee;font:11px/1.35 AtlasMono,monospace;white-space:pre'
  document.body.append(stats)
  const local=location.hostname.endsWith('.ts.net')&&location.port==='9443'
  let interval=0,maximum=0,frames=0,lastPost=-5000,lastYear=0,slow=0,worst=0
  let sample:Record<string,number>={start:1,mobile:+mobile}
  function post(){
    if(!local)return
    void fetch('/__atlas_metrics',{method:'POST',body:JSON.stringify(sample),credentials:'omit',
      keepalive:true,cache:'no-store',referrerPolicy:'no-referrer'}).catch(()=>{})
  }
  post()
  document.addEventListener('visibilitychange',()=>{
    sample={...sample,hidden:+document.hidden}
    post()
    interval=frames=maximum=0
  })
  function update(now:number,dt:number,read:()=>Record<string,number>,submitted:boolean){
    if(submitted)frames++
    if(dt>.05)slow++
    worst=Math.max(worst,Math.round(dt*1000))
    interval+=dt
    maximum=Math.max(maximum,Math.round(dt*1000))
    if(interval<.55)return
    const fps=Math.round(frames/interval)
    sample={mobile:+mobile,fps,frameMax:maximum,slow,worst,elapsed:Math.round(now),...read()}
    stats.style.top='calc(env(safe-area-inset-top) + '+(sample.compare&&innerWidth<750&&innerHeight>460?126:70)+'px)'
    stats.dataset.sample=JSON.stringify(sample)
    stats.textContent=(mobile?'Mobile':'Desktop')+' · '+fps+' fps\n'+sample.trackedMiB+' MiB tracked · '+sample.frameMs+' ms'
    if(now-lastPost>5000||sample.year!==lastYear&&now-lastPost>900){
      lastYear=sample.year
      lastPost=now
      post()
    }
    interval=frames=maximum=0
  }
  function lost(){sample={...sample,lost:1};post()}
  return {update,lost}
}
