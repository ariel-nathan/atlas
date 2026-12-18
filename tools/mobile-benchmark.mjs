// node tools/mobile-benchmark.mjs [https://your-atlas-host/] [--desktop] [--channel msedge] [--cpu 4]
// Without a URL, run a local preview of dist/. Both profiles use an emulated
// touch screen on the host GPU. Timings are diagnostic, not a hardware test.
import {strict as assert} from 'node:assert'
import {mkdirSync,writeFileSync} from 'node:fs'
import {setTimeout as pause} from 'node:timers/promises'
import {parseArgs} from 'node:util'
import {chromium} from '@playwright/test'
import {preview} from 'vite'
import {formatYear} from '../src/jerusalem/chronology.ts'

const {values,positionals}=parseArgs({allowPositionals:true,options:{desktop:{type:'boolean'},channel:{type:'string'},cpu:{type:'string'}}})
const cpu=Number(values.cpu??1)
assert.ok(Number.isFinite(cpu)&&cpu>=1,'--cpu expects a slowdown factor of 1 or more')
const quality=values.desktop?'desktop':'mobile'
const channel=values.channel??process.env.ATLAS_CHANNEL??(process.platform==='win32'?'msedge':undefined)
const portrait={width:440,height:956},landscape={width:956,height:440}
const years=[-1700,-701,-580,-100,30,200,350,570,740,1055,1149,1250,1490,1541,1800,1865,1898,1912,1935,1945,1965,1980,1995,2026]
const folder='test-results/mobile-benchmark/'+quality+'-'+Date.now()+'/'
mkdirSync(folder,{recursive:true})
const report={quality,channel,cpu,emulated:true,documents:0,errors:[],buttons:[],steps:[]}

// Observe explicit allocations. Do not retain GPU resources or force a queue
// fence. These counters omit driver overhead and implicit release by GC.
function observe(){
  Reflect.deleteProperty(Navigator.prototype,'deviceMemory')
  const memory=new WeakMap()
  const gpu={bytes:0,peak:0,buffers:0,textures:0,unclassified:0,lost:0}
  const devices=new WeakSet()
  const all={raf:[],draw:[]},measured={raf:[],draw:[]}
  let phase,release
  const track=(ctor,key,bytes)=>{
    const create=GPUDevice.prototype['create'+ctor],proto=window['GPU'+ctor].prototype
    const destroy=proto.destroy
    GPUDevice.prototype['create'+ctor]=function(desc){
      const resource=create.call(this,desc)
      if(!devices.has(this)){
        devices.add(this)
        this.lost.then(info=>{if(info.reason!=='destroyed')gpu.lost++})
      }
      const n=bytes(resource)
      memory.set(resource,n)
      gpu[key]++
      gpu.bytes+=n
      gpu.peak=Math.max(gpu.peak,gpu.bytes)
      return resource
    }
    proto.destroy=function(){
      if(memory.has(this)){gpu.bytes-=memory.get(this);gpu[key]--;memory.delete(this)}
      return destroy.call(this)
    }
  }
  if(window.GPUDevice){
    track('Buffer','buffers',b=>b.size)
    track('Texture','textures',t=>{
      const bpp={r8unorm:1,rg8unorm:2,rgba8unorm:4,'rgba8unorm-srgb':4,bgra8unorm:4,
        'bgra8unorm-srgb':4,depth32float:4,depth24plus:4,rgba16float:8,r32float:4}[t.format]
      if(!bpp){gpu.unclassified++;return 0}
      let size=0
      for(let i=0;i<t.mipLevelCount;i++)size+=Math.max(1,t.width>>i)*Math.max(1,t.height>>i)
      return size*bpp*t.depthOrArrayLayers*t.sampleCount
    })
    const acquire=GPUCanvasContext.prototype.getCurrentTexture
    GPUCanvasContext.prototype.getCurrentTexture=function(){
      const texture=acquire.call(this)
      if(this.canvas.id==='world')all.draw.push(performance.now())
      return texture
    }
  }
  function sample(t){all.raf.push(t);requestAnimationFrame(sample)}
  requestAnimationFrame(sample)
  addEventListener('pointerup',e=>{
    if(e.pointerType==='touch'&&e.target.closest?.('.j-track,.j-handle,.j-rule'))release=performance.now()
  },true)
  function summary(d){
    d.sort((a,b)=>a-b)
    const quantile=p=>d.length?+d[Math.floor((d.length-1)*p)].toFixed(1):null
    return {count:d.length,median:quantile(.5),p95:quantile(.95),max:quantile(1),over50:d.filter(t=>t>50).length}
  }
  // Do not count initial compilation or out-of-band screenshot pauses as
  // interaction stalls. Restart both time series at each measured gesture.
  function intervals(key){
    const times=all[key].slice(phase[key])
    const values=times.slice(1).map((t,i)=>t-times[i])
    measured[key].push(...values)
    return summary(values)
  }
  const stats=()=>JSON.parse(document.querySelector('#atlas-stats')?.dataset.sample||'null')
  const mib=v=>+(v/1048576).toFixed(1)
  window.atlasBench={
    start(){
      release=undefined
      phase={start:performance.now(),raf:all.raf.length,draw:all.draw.length}
    },
    finish(){
      const canvas=document.querySelector('#world')
      const now=performance.now()
      return {elapsedMs:Math.round(now-phase.start),releaseMs:release===undefined?null:Math.round(phase.settled-release),
        raf:intervals('raf'),draw:intervals('draw'),gpuMiB:mib(gpu.bytes),
        peakMiB:mib(gpu.peak),buffers:gpu.buffers,textures:gpu.textures,canvas:[canvas.width,canvas.height],sample:stats()}
    },
    settled(){phase.settled=performance.now()},
    totals(){return {raf:summary(measured.raf),draw:summary(measured.draw),gpu,sample:stats()}}
  }
}

let app,browser,page
try{
  if(!positionals[0])app=await preview({preview:{host:'127.0.0.1',port:0,open:false}})
  const url=new URL(positionals[0]||app.resolvedUrls.local[0])
  url.search=new URLSearchParams({quality,stats:'1',year:'1912',view:'35.231,31.777,1200,-0.43,0.82,12'})
  report.url=url.href
  browser=await chromium.launch({headless:true,channel})
  page=await browser.newPage({viewport:portrait,deviceScaleFactor:3,isMobile:true,hasTouch:true,
    userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'})
  page.setDefaultTimeout(25000)
  page.on('domcontentloaded',()=>report.documents++)
  page.on('crash',()=>report.errors.push('Page crashed'))
  page.on('pageerror',e=>report.errors.push(e.message))
  page.on('console',m=>{
    if(m.type()==='error'||/GPUValidationError|Device lost|shader module.*invalid/i.test(m.text()))report.errors.push(m.text().slice(0,400))
  })
  page.on('response',r=>{if(r.status()>=400)report.errors.push(r.status()+' '+r.url())})
  await page.addInitScript(observe)
  const input=await page.context().newCDPSession(page)
  if(cpu>1)await input.send('Emulation.setCPUThrottlingRate',{rate:cpu})
  const touch=(type,x,y)=>input.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{id:1,x,y,radiusX:3,radiusY:3}]})
  // Check both hit testing and click delivery after a touch fling.
  async function tap(id){
    const button=page.locator('button[data-action="'+id+'"]:visible').first()
    const point=await button.evaluate(el=>{
      const b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2
      const hit=document.elementFromPoint(x,y)?.closest('button')?.dataset.action
      const events=window.atlasBench.events=[]
      for(const type of ['pointerdown','pointerup','click'])el.addEventListener(type,()=>events.push(type),{once:true})
      return {x,y,hit}
    })
    assert.equal(point.hit,id,'Obscured '+id+' button')
    await touch('touchStart',point.x,point.y)
    await pause(48)
    await touch('touchEnd')
    await pause(180)
    const events=await page.evaluate(()=>window.atlasBench.events)
    report.buttons.push({id,...point,events})
    assert.equal(events.filter(e=>e==='click').length,1,'Expected one click after touch on '+id)
  }
  async function gesture(xs,y,hold=0){
    await touch('touchStart',xs[0],y)
    for(let i=1;i<xs.length;i++){
      const steps=hold?2:8
      for(let k=1;k<=steps;k++){
        await touch('touchMove',xs[i-1]+(xs[i]-xs[i-1])*k/steps,y)
        await pause(12)
      }
      if(hold&&i<xs.length-1)await pause(hold)
    }
    await touch('touchEnd')
  }
  async function settled(left,right=null,active='left'){
    await page.waitForFunction(({left,right,active,label})=>{
      const q=new URLSearchParams(location.search)
      const track=document.querySelector('.j-track')
      const ok=q.get('year')===left&&q.get('compare')===right&&(q.get('side')??'left')===active&&
        track?.getAttribute('aria-valuetext')===label&&track.getAttribute('aria-busy')!=='true'
      if(ok)window.atlasBench.settled()
      return ok
    },{left:String(left),right:right===null?null:String(right),active,label:formatYear(active==='left'?left:right)})
  }
  async function step(name,run){
    report.active=name
    await page.evaluate(()=>window.atlasBench.start())
    await run()
    // Include a few subsequent frames for upload and presentation. Release
    // latency above stops when the public URL and selected label agree.
    await pause(220)
    const row=await page.evaluate(()=>window.atlasBench.finish())
    row.name=name
    row.query=new URL(page.url()).search
    report.steps.push(row)
    const release=row.releaseMs==null?'':'release '+row.releaseMs+' ms, '
    console.log(name,release+'render p95',row.draw.p95,'ms, allocated',row.gpuMiB,'MiB, peak',row.peakMiB,'MiB')
    assert.equal(report.documents,1,'Unexpected reload')
    assert.deepEqual(report.errors,[])
    delete report.active
  }
  async function scrub(name,path,hold=0,paired=false){
    const rail=await page.locator('.j-ruler').boundingBox()
    const xs=path.map(year=>{
      const at=years.indexOf(year)
      assert.ok(at>=0)
      return rail.x+rail.width*at/(years.length-1)
    })
    await step(name,async()=>{
      await gesture(xs,rail.y+rail.height/2,hold)
      if(paired)await settled(1912,path.at(-1),'right')
      else await settled(path.at(-1))
    })
    assert.notEqual(report.steps.at(-1).releaseMs,null,'No touch release received')
  }
  await page.goto(url.href,{waitUntil:'domcontentloaded'})
  await page.locator('#boot').waitFor({state:'detached'})
  await page.locator('#reader .j-dates').waitFor()
  assert.equal(await page.locator('.j-tick').count(),years.length)
  report.client=await page.evaluate(()=>({startMs:Math.round(performance.now()),portrait:[innerWidth,innerHeight],dpr:devicePixelRatio,
    quality:document.querySelector('#reader')?.dataset.quality??null,touch:navigator.maxTouchPoints,
    deviceMemory:navigator.deviceMemory??null,coarse:matchMedia('(pointer: coarse)').matches}))
  if(report.client.quality)assert.equal(report.client.quality,quality)
  assert.equal(report.client.deviceMemory,null)
  assert.ok(report.client.touch>0&&report.client.coarse,'Missing emulated touch input')
  await step('cold 1912',()=>settled(1912))
  await scrub('tap 1995',[1995])
  await scrub('tap 1980',[1980])
  await scrub('return 1912',[1912])
  await scrub('rapid sweep',[1912,-1700,2026,30,1541])
  await scrub('interrupted dates',[1541,1995,30,1945,740,1980],140)
  await scrub('reverse sweep',[1980,-701,1995,200,1912])
  await step('compare',async()=>{await tap('compare');await settled(1912,2026)})
  await step('right side',async()=>{await tap('right');await settled(1912,2026,'right')})
  await scrub('change only right',[2026,1980],0,true)
  await page.screenshot({path:folder+'compare.jpg',quality:88,scale:'css'})
  await step('landscape',async()=>{
    await page.setViewportSize(landscape)
    await page.waitForFunction(()=>innerWidth>innerHeight)
    await settled(1912,1980,'right')
  })
  await step('divider',async()=>{
    const box=await page.locator('.j-handle').boundingBox()
    await gesture([box.x+box.width/2,landscape.width*.68],box.y+box.height/2)
    await page.waitForFunction(()=>Math.abs(Number(new URLSearchParams(location.search).get('split'))-.68)<.02)
    await settled(1912,1980,'right')
  })
  await page.screenshot({path:folder+'landscape.jpg',quality:88,scale:'css'})
  await step('single view',async()=>{await tap('compare');await settled(1980)})
  await scrub('landscape sweep',[1980,-1700,1995])
  await step('portrait',async()=>{
    await page.setViewportSize(portrait)
    await page.waitForFunction(()=>innerWidth<innerHeight)
    await settled(1995)
  })
  await scrub('last sweep',[1995,570,2026,1912])
  await step('idle',async()=>{await pause(2000);await settled(1912)})
  await page.screenshot({path:folder+'final.jpg',quality:88,scale:'css'})
  report.totals=await page.evaluate(()=>window.atlasBench.totals())
  assert.equal(report.totals.gpu.lost,0,'GPU device lost')
  if(report.totals.sample?.mobile!==undefined)assert.equal(!!report.totals.sample.mobile,quality==='mobile')
  console.log('Totals',JSON.stringify(report.totals))
}catch(error){
  report.failure=String(error)
  report.failedUrl=page?.url()
  report.totals??=await page?.evaluate(()=>window.atlasBench?.totals()).catch(()=>null)
  await page?.screenshot({path:folder+'error.jpg',timeout:3000}).catch(()=>{})
  throw error
}finally{
  writeFileSync(folder+'report.json',JSON.stringify(report,null,2))
  console.log(folder+'report.json')
  await browser?.close()
  await app?.close()
}
