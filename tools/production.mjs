// Exercise the built application over a throwaway loopback server. No
// private game state, screenshots or debugger tracing inside the timed run.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from '@playwright/test'
import {preview} from 'vite'

const folder='test-results/amboise/'
mkdirSync(folder,{recursive:true})
const app=await preview({preview:{host:'127.0.0.1',port:0,open:false}})
let browser
try{
  const url='http://127.0.0.1:'+app.httpServer.address().port+'/'
  browser=await chromium.launch({headless:true,channel:process.env.ATLAS_CHANNEL||(process.platform==='win32'?'msedge':undefined)})
  const page=await browser.newPage({viewport:{width:1440,height:900}})
  page.setDefaultTimeout(45000)
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  const snap=name=>page.screenshot({path:folder+name+'.png'})
  const button=id=>page.locator('[data-do="'+id+'"]').first().click()
  await page.goto(url+'?site=amboise&tour=1')
  await page.locator('#orbitalMarkers .pin').first().waitFor()
  const report=await page.evaluate(async()=>{
    const info=(await navigator.gpu.requestAdapter()).info
    const bar=document.querySelector('#scale span'),panel=document.querySelector('#panel')
    const clock=document.querySelector('#date')
    const times=[],scales=[],slowest=[]
    let start,prev,boot=false,blank=false
    await new Promise((done,fail)=>{
      function measure(now){
        if(start===undefined)start=now
        if(prev!==undefined){
          const ms=now-prev
          times.push(ms)
          if(ms>=15)slowest.push({ms:+ms.toFixed(2),elapsed:Math.round(now-start),scale:bar.textContent})
        }
        prev=now
        if(scales.at(-1)!==bar.textContent)scales.push(bar.textContent)
        if(document.getElementById('boot'))boot=true
        if(!clock.textContent)blank=true
        if(!panel.hidden&&panel.querySelector('.bio'))done()
        else if(times.length>12000||performance.now()>60000)fail(new Error('Did not arrive on the street'))
        else requestAnimationFrame(measure)
      }
      requestAnimationFrame(measure)
    })
    const sorted=times.slice().sort((a,b)=>a-b)
    const at=x=>+sorted[Math.floor(x*(sorted.length-1))].toFixed(2)
    return {browser:navigator.userAgent,adapter:info.vendor+' '+info.architecture,resolution:[innerWidth,innerHeight],
      frames:times.length+1,spanMs:Math.round(times.reduce((a,b)=>a+b,0)),medianMs:at(.5),p95Ms:at(.95),maxMs:at(1),
      gapsOver25ms:times.filter(x=>x>25).length,slowest:slowest.sort((a,b)=>b.ms-a.ms).slice(0,6),scales,boot,blank,developmentGlobal:!!window.atlas}
  })
  console.log('Built descent',report)
  assert.equal(report.developmentGlobal,false)
  assert.ok(report.frames>60&&!report.boot&&!report.blank)
  assert.ok(report.scales.includes('1000 km')&&report.scales.includes('1 km')&&report.scales.includes('20 m'))
  assert.equal(report.scales.at(-1),'0.5 m')
  await page.getByText('Anthoine Olivier',{exact:true}).first().waitFor()
  await page.keyboard.press('Space')
  await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect?.target?.id==='panel').map(a=>a.finished)))
  await snap('arrival')
  await page.setViewportSize({width:390,height:844})
  const fold=page.locator('#expandBio')
  await fold.waitFor()
  assert.equal(await fold.getAttribute('aria-expanded'),'false')
  const rect=await page.locator('#panel').boundingBox()
  assert.ok(rect.y>844*.64,'The collapsed panel must leave room to see the resident')
  await snap('mobile')
  await fold.click()
  await button('tab:Family')
  await page.getByText('Family tree',{exact:true}).waitFor()
  await fold.click()
  await page.keyboard.press('Escape')
  await page.setViewportSize({width:1440,height:900})
  const checkpoint=page.waitForResponse(r=>r.url().includes('/quarter/day-77.bin'))
  await button('sources')
  await button('records')
  await button('record:349')
  assert.ok((await checkpoint).ok())
  await page.waitForFunction(()=>document.querySelector('#date').textContent.startsWith('16 Dec')&&!document.querySelector('#ruler.jump'))
  await button('calendar')
  await page.getByText(/Death of the dauphin/).first().waitFor()
  await page.goto(url+'?tour=1')
  await page.locator('#orbitalMarkers .pin').first().waitFor()
  await page.keyboard.press('r')
  await page.waitForFunction(()=>document.querySelector('#scale span')?.textContent==='20 m')
  await page.keyboard.press('f')
  await page.locator('#detail .bio').waitFor()
  assert.deepEqual(errors,[])
  writeFileSync(folder+'production.json',JSON.stringify({...report,errors},null,2)+'\n')
  console.log('Built application passed the descent, manual takeover, phone and date checks.')
}finally{
  await browser?.close()
  await app.close()
}
