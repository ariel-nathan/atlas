// Run the same checks on a local production build or an explicit public URL.
// Browser requests include the history worker and its WebAssembly dependency.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from '@playwright/test'
import {preview} from 'vite'
const address=process.argv[2]
const dir='test-results/launch/'+(address?'public':'built')+'/'
mkdirSync(dir,{recursive:true})
const app=address?undefined:await preview({preview:{host:'127.0.0.1',port:0,open:false}})
const url=address||app.resolvedUrls.local[0]
const report={base:url,errors:[],checks:[]}
let browser
try{
  browser=await chromium.launch({headless:true,channel:process.env.ATLAS_CHANNEL||(process.platform==='win32'?'msedge':undefined)})
  const open=async(name,query='',width=1360,height=850,reducedMotion='no-preference')=>{
    const phone=name==='phone'
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:phone?3:1,reducedMotion,
      isMobile:phone,hasTouch:phone})
    page.setDefaultTimeout(60000)
    const requests=[]
    page.on('pageerror',e=>report.errors.push(e.message))
    page.on('console',m=>{
      if(m.type()==='error'&&name!=='fallback'||/GPUValidationError|device lost|shader module.*invalid/i.test(m.text()))report.errors.push(m.text().slice(0,400))
    })
    page.on('response',r=>{if(r.status()>=400)report.errors.push(r.status()+' '+r.url())})
    page.on('requestfinished',r=>requests.push(r))
    if(name==='fallback')await page.addInitScript(()=>Object.defineProperty(navigator,'gpu',{value:undefined}))
    await page.goto(new URL(query||'./',url).href,{waitUntil:'domcontentloaded'})
    if(name==='fallback')await page.locator('.launch-error').waitFor()
    else await page.locator('#boot').waitFor({state:'detached'})
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
    // On HTTPS Chromium may report only the headers for a worker script.
    // Read the encoded body from the creating page. Nested requests such
    // as the worker's WASM module are only visible to the browser listener.
    const {readyMs,timing}=await page.evaluate(()=>({
      readyMs:Math.round(performance.now()),
      timing:Object.fromEntries(performance.getEntriesByType('resource').map(f=>[f.name,f.encodedBodySize]))
    }))
    const files=await Promise.all(requests.map(async r=>{
      const path=new URL(r.url()).pathname
      const encoded=timing[r.url()]
      if(path.includes('.worker-'))assert.ok(encoded>0,'Missing encoded size for '+path)
      const bytes=encoded||Math.max(0,(await r.sizes()).responseBodySize)
      return {path,bytes}
    }))
    const bytes=files.reduce((n,f)=>n+f.bytes,0)
    const paths=files.map(f=>f.path)
    report[name]={bytes,readyMs,files}
    if(name!=='fallback'){
      assert.ok(paths.some(p=>p.includes('history.worker-')),'Missing worker transfer measurement')
      assert.equal(paths.filter(p=>p.endsWith('/dem.pack')).length,1)
      if(phone){
        assert.equal(await page.locator('#reader').getAttribute('data-quality'),'mobile')
        assert.ok(paths.some(p=>p.includes('/city-')&&p.endsWith('.pack')))
        assert.ok(!paths.includes('/survey/jerusalem/map.pack'),'Historical opening fetched the modern map')
        assert.ok(bytes<12_500_000,'Mobile launch exceeded the download limit')
      }else assert.ok(paths.includes('/survey/jerusalem/map.pack'))
      assert.ok(!paths.some(p=>p.endsWith('.bin')||p.endsWith('.mp4')||p.endsWith('.jpg')))
      assert.ok(bytes<15_000_000,name+' exceeded launch budget ('+bytes+' bytes)')
      assert.equal(await page.evaluate(()=>typeof window.jerusalem),'undefined')
    }
    console.log(name,bytes,'bytes from',files.length,'requests in',readyMs,'ms')
    assert.deepEqual(report.errors,[])
    return page
  }
  const finish=async(p,name,close=true)=>{
    assert.deepEqual(report.errors,[])
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    await p.screenshot({path:dir+name+'.jpg',quality:92})
    if(close)await p.close()
    report.checks.push(name)
  }
  const phone=await open('phone','',390,844)
  await phone.locator('.intro-skip').click()
  await phone.locator('.gate-action').click()
  await phone.locator('.j-handle').waitFor()
  const q=new URL(phone.url()).searchParams
  assert.equal(q.get('year'),'1912')
  assert.equal(q.get('compare'),'1935')
  await finish(phone,'comparison')
  const p=await open('first')
  await p.locator('.intro-flight').waitFor()
  await p.locator('.gate-action').waitFor()
  assert.equal(await p.locator('.j-track').getAttribute('aria-valuetext'),'1912')
  await p.screenshot({path:dir+'arrival.jpg',quality:92})
  await p.goto(url)
  await p.locator('.j-dates').waitFor()
  assert.equal(await p.locator('.intro-flight').count(),0)
  await finish(p,'return')
  const direct=await open('direct','?story=jaffa')
  assert.equal(await direct.locator('.intro-flight').count(),0)
  await direct.locator('.j-handle').waitFor()
  await finish(direct,'shared')
  const quiet=await open('reduced','',1280,720,'reduce')
  assert.equal(await quiet.locator('.intro-flight').count(),0)
  await finish(quiet,'reduced-motion')
  const fallback=await open('fallback','',390,844)
  assert.ok(!report.fallback.files.some(f=>/\.pack$|\.mp4$|worker-|\/survey\//.test(f.path)))
  const watch=fallback.locator('a[href="/launch/"]')
  assert.ok(await watch.isVisible())
  assert.ok(await fallback.locator('h2').innerText().then(s=>s.includes('WebGPU')))
  await finish(fallback,'unsupported',false)
  await watch.click()
  await fallback.waitForFunction(()=>{
    const v=document.querySelector('video')
    return v?.readyState>=2&&v.seekable.length&&v.seekable.end(0)>12
  })
  const tour=await fallback.locator('video').evaluate(async video=>{
    await video.play()
    video.pause()
    video.currentTime=12
    return {duration:video.duration,width:video.videoWidth,height:video.videoHeight}
  })
  await fallback.waitForFunction(()=>{
    const v=document.querySelector('video')
    return !v.seeking&&Math.abs(v.currentTime-12)<.1
  })
  assert.ok(tour.duration>=14&&tour.duration<16&&tour.width>0&&tour.height>0)
  report.tour=tour
  await finish(fallback,'film')
  console.log('Passed',report.checks.join(', '))
}finally{
  writeFileSync(dir+'report.json',JSON.stringify(report,null,2))
  await browser?.close()
  await app?.close()
}
