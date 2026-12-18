// node tools/mobile-stress.mjs [http://127.0.0.1:4173/] [--channel msedge]
// Defaults to a local preview of dist/. Emulates phone input on the host GPU.
import {strict as assert} from 'node:assert'
import {mkdirSync,writeFileSync} from 'node:fs'
import {setTimeout as pause} from 'node:timers/promises'
import {parseArgs} from 'node:util'
import {chromium} from '@playwright/test'
import {preview} from 'vite'
import {checkRecovery} from './mobile-recovery.mjs'
import {formatYear} from '../src/jerusalem/chronology.ts'

const {values,positionals}=parseArgs({allowPositionals:true,options:{channel:{type:'string'}}})
const channel=values.channel??process.env.ATLAS_CHANNEL??(process.platform==='win32'?'msedge':undefined)
const years=[-1700,-701,-580,-100,30,200,350,570,740,1055,1149,1250,1490,1541,1800,1865,1898,1912,1935,1945,1965,1980,1995,2026]
const portrait={width:440,height:956},landscape={width:956,height:440}
const folder='test-results/mobile-stress/'
const report={channel,emulated:true,documents:0,errors:[],scans:[],steps:[]}
const started=Date.now()
let app,browser,page
try{
  if(!positionals[0])app=await preview({preview:{host:'127.0.0.1',port:0,open:false}})
  const url=new URL(positionals[0]||app.resolvedUrls.local[0])
  assert.ok(['localhost','127.0.0.1','[::1]'].includes(url.hostname)&&/^https?:$/.test(url.protocol)&&!url.username&&!url.password,'Use a local preview')
  url.search=new URLSearchParams({quality:'mobile',stats:'1',year:'1912',view:'35.2275904,31.7765779,56.27,-2.18,0.1,13.6',sun:'879'})
  browser=await chromium.launch({headless:true,channel,ignoreDefaultArgs:['--disable-back-forward-cache']})
  page=await browser.newPage({viewport:portrait,deviceScaleFactor:3,isMobile:true,hasTouch:true,reducedMotion:'reduce',
    userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'})
  page.setDefaultTimeout(15000)
  page.on('domcontentloaded',()=>{if(page.url().startsWith(url.origin))report.documents++})
  page.on('crash',()=>report.errors.push('Page crashed'))
  page.on('pageerror',e=>report.errors.push(e.message))
  page.on('console',m=>{
    if(m.type()==='error'||/GPUValidationError|Device lost|shader module.*invalid/i.test(m.text()))report.errors.push(m.text().slice(0,400))
  })
  page.on('response',r=>{
    const path=new URL(r.url()).pathname
    if(r.status()>=400)report.errors.push(r.status()+' '+path)
    if(path.startsWith('/preview/survey-')&&r.ok())report.scans.push(path)
    if(/^\/survey\/jerusalem\/archive\/.*\.jpg$/.test(path))report.errors.push('Full-size scan '+path)
  })
  await page.addInitScript(()=>{
    Reflect.deleteProperty(Navigator.prototype,'deviceMemory')
    window.lifecycle=[]
    for(const name of ['visibilitychange','freeze','resume','pagehide','pageshow'])
      addEventListener(name,e=>window.lifecycle.push({name,hidden:document.hidden,trusted:e.isTrusted,persisted:!!e.persisted}),true)
    if(!window.GPUAdapter)return
    const request=GPUAdapter.prototype.requestDevice
    GPUAdapter.prototype.requestDevice=async function(...args){
      const device=await request.apply(this,args)
      device.addEventListener('uncapturederror',e=>console.error(e.error.message))
      device.lost.then(info=>console.error('Device lost',info.reason,info.message))
      return device
    }
  })
  const cdp=await page.context().newCDPSession(page)
  const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{id:1,x,y,radiusX:3,radiusY:3}]})
  const button=id=>page.locator('button[data-action="'+id+'"]:visible').first().tap()
  async function scrub(...path){
    const rail=await page.locator('.j-ruler').boundingBox()
    const x=year=>rail.x+rail.width*years.indexOf(year)/(years.length-1)
    const y=rail.y+rail.height/2
    await touch('touchStart',x(path[0]),y)
    for(let i=1;i<path.length;i++){
      const from=x(path[i-1]),to=x(path[i])
      for(let k=1;k<=5;k++){
        await touch('touchMove',from+(to-from)*k/5,y)
        await pause(12)
      }
      if(i===2)await pause(155) // Let a worker start, then supersede that date.
    }
    await touch('touchEnd')
  }
  let revision=0
  async function check(name,year,{map=false,compare=false,advance=1,sweep=false}={}){
    report.active=name+' '+year
    const after=await page.evaluate(()=>performance.now())
    const label=formatYear(year)+(map?' · Map':'')
    const sample=await page.waitForFunction(({after,year,map,compare,label})=>{
      const s=JSON.parse(document.querySelector('#atlas-stats')?.dataset.sample||'null')
      const q=new URLSearchParams(location.search),track=document.querySelector('.j-track')
      return s&&s.elapsed>after&&s.year===year&&s.target===year&&s.compare===+compare&&!s.pending&&!s.queued&&
        (s.urbanMB>0)===(compare||year===2026)&&q.get('year')===String(year)&&q.get('map')===(map?'1':null)&&
        q.get('compare')===(compare?'2026':null)&&track?.getAttribute('aria-valuetext')===label&&
        track.getAttribute('aria-busy')!=='true'&&s
    },{after,year,map,compare,label})
    const s=await sample.jsonValue()
    await sample.dispose()
    report.steps.push({name,...s})
    assert.equal(report.documents,1,'Unexpected reload')
    assert.deepEqual(report.errors,[])
    assert.equal(s.errors,0)
    assert.equal(s.lost,0)
    assert.equal(s.mobile,1)
    assert.ok(s.trackedMiB>0&&s.frameMB>0&&s.fps>0)
    // Cached intermediate dates can commit during a drag. Single taps and
    // lifecycle events have an exact revision delta.
    if(sweep)assert.ok(s.revision>revision)
    else assert.equal(s.revision,revision+advance,report.active)
    revision=s.revision
    delete report.active
    return s
  }

  await page.goto(url.href,{waitUntil:'domcontentloaded'})
  await page.locator('#boot').waitFor({state:'detached'})
  await page.locator('#reader[data-quality="mobile"] .j-dates').waitFor()
  assert.equal(await page.locator('.j-tick').count(),years.length)
  await check('Jaffa Gate',1912)
  await button('compare');await check('Jaffa Gate comparison',1912,{compare:true})
  // Model a landscape cutout with the browser bars visible. The canvas
  // remains edge to edge while controls stay in the usable viewport.
  await page.setViewportSize({width:956,height:336})
  await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:64,right:64,bottom:21,top:0}})
  await page.waitForFunction(()=>document.querySelector('.j-cameras').getBoundingClientRect().right<=innerWidth-64)
  const bounds=await page.evaluate(()=>['.j-brand','.j-actions','.j-cameras','.j-pair','.j-handle','.j-dates','.j-rights']
    .map(selector=>({selector,...document.querySelector(selector).getBoundingClientRect().toJSON()})))
  for(const [i,r] of bounds.entries()){
    assert.ok(r.left>=64&&r.right<=956-64&&r.bottom<=336-21&&r.top>=0,r.selector+' outside safe area')
    for(const b of bounds.slice(i+1))assert.ok(r.right<=b.left||b.right<=r.left||r.bottom<=b.top||b.bottom<=r.top,
      r.selector+' overlaps '+b.selector)
  }
  await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{}})
  await page.setViewportSize(portrait)
  await button('compare');await check('Exit comparison',1912)
  await button('home');await check('City overview',1912,{advance:0})
  for(const year of years){
    await scrub(year)
    await check('Timeline',year)
    if(year===1865||year===1945){
      await button('paper');await check('Survey',year,{map:true})
      for(const suffix of ['','-wide'])assert.ok(report.scans.includes('/preview/survey-'+year+suffix+'.webp'))
      await button('paper');await check('Reconstruction',year)
    }
  }
  await page.setViewportSize(landscape)
  await check('Landscape',2026,{advance:0})
  // A real back/forward cache round trip produces trusted visibility and
  // page lifecycle events even in headless Chromium. The interim document
  // has no network dependencies, polling, or GPU access.
  await page.goto('data:text/html,<title>Standby</title>')
  await pause(750)
  await page.goBack({waitUntil:'commit'})
  await page.locator('#reader').waitFor()
  await check('Resume modern city',2026,{advance:0})
  const cycle=await page.evaluate(()=>window.lifecycle)
  assert.ok(cycle.some(e=>e.name==='visibilitychange'&&e.trusted&&e.hidden),'No real hidden tab transition')
  assert.ok(cycle.some(e=>e.name==='pageshow'&&e.trusted&&e.persisted),'Expected to recover the previous document')
  await page.setViewportSize(portrait)
  await check('Portrait',2026,{advance:0})
  let from=2026
  for(const year of [570,1995,740,1980]){
    await scrub(from,-1700,1995,30,2026,year)
    await check('Sweep',year,{sweep:true})
    from=year
  }
  await scrub(1912)
  await check('Final selection',1912)
  // Also check the historical renderer in isolation while its frame loop is paused.
  const suspended=await page.evaluate(()=>{
    dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}))
    return document.querySelector('#atlas-stats').dataset.sample
  })
  await pause(900)
  assert.equal(await page.getAttribute('#atlas-stats','data-sample'),suspended,'Still drawing while suspended')
  await page.evaluate(()=>dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})))
  await check('Resume historical city',1912,{advance:0})
  await pause(1200)
  const a=await check('Idle',1912,{advance:0}),b=await check('Idle again',1912,{advance:0})
  report.lifecycle=await page.evaluate(()=>window.lifecycle)
  assert.equal(b.scenes,2,'Expected only 1912 and the modern base after trim')
  assert.ok(b.sceneMB>0&&b.sceneMB===a.sceneMB)
  // Exclude adaptive render targets and allow for whole-MiB rounding.
  assert.ok(Math.abs((b.trackedMiB-b.frameMB)-(a.trackedMiB-a.frameMB))<=2,'Tracked memory did not settle')
  console.log(years.length,'dates,',report.steps.length,'checks, final revision',revision,'idle',b.trackedMiB,'MiB estimated')
  await page.close()
  await checkRecovery(browser,url)
  report.recovery=true
}catch(error){
  report.failure=String(error)
  report.last=await page?.evaluate(()=>({sample:document.querySelector('#atlas-stats')?.dataset.sample,lifecycle:window.lifecycle})).catch(()=>null)
  throw error
}finally{
  report.durationMs=Date.now()-started
  await browser?.close()
  await app?.close()
  mkdirSync(folder,{recursive:true})
  writeFileSync(folder+'report.json',JSON.stringify(report,null,2))
  console.log(folder+'report.json')
}
