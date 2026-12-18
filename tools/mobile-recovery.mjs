// Failure injection is limited to an isolated tab on the local test server.
// Do not use emulation results to infer a phone's actual memory limit.
import assert from 'node:assert/strict'
import {setTimeout as pause} from 'node:timers/promises'

export async function checkRecovery(browser,base){
  const page=await browser.newPage({viewport:{width:440,height:956},deviceScaleFactor:3,
    hasTouch:true,isMobile:true,reducedMotion:'reduce'})
  page.setDefaultTimeout(20000)
  const context=page.context()
  let documents=0,streets=0,damaged=0,inject=false
  const errors=[]
  page.on('domcontentloaded',()=>documents++)
  page.on('crash',()=>errors.push('Page crashed'))
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(r.url().endsWith('/survey/jerusalem/map.pack'))streets++})
  page.on('console',m=>{
    if(m.type()!=='error')return
    if(inject&&/simulated low memory|Graphics memory ran out/.test(m.text()))return
    // Chromium can revalidate its favicon after a history change, even offline.
    if(m.text().includes('ERR_INTERNET_DISCONNECTED')&&m.location().url.endsWith('/atlas.svg'))return
    errors.push(m.text().slice(0,220))
  })
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>{window.copied=url}}})
    const request=GPUAdapter.prototype.requestDevice
    GPUAdapter.prototype.requestDevice=async function(...args){
      const gpu=await request.apply(this,args)
      window.testOOM=()=>gpu.dispatchEvent(new GPUUncapturedErrorEvent('uncapturederror',{
        error:new GPUOutOfMemoryError('simulated low memory')
      }))
      return gpu
    }
  })
  async function ready(profile='mobile'){
    await page.locator('#reader[data-quality='+profile+']').waitFor()
    await page.locator('#boot').waitFor({state:'detached'})
    await page.waitForFunction(()=>JSON.parse(document.querySelector('#atlas-stats')?.dataset.sample||'{}').fps>0)
    assert.deepEqual(errors,[])
  }
  const button=key=>page.locator('button[data-action="'+key+'"]:visible').first().tap()
  const params=()=>new URL(page.url()).searchParams
  try{
    for(const action of ['places','home']){
      await page.goto(new URL('?year=2026&orbit=1&stats=1',base).href)
      await ready()
      assert.equal(streets,0,'Loaded full modern streets in orbit')
      await button(action)
      if(action==='places')await page.locator('.jerusalem-locator').waitFor()
      else await page.waitForFunction(()=>JSON.parse(document.querySelector('#atlas-stats').dataset.sample).urbanMB>0)
      assert.equal(streets,1,'Expected one deferred map request')
      streets=0
    }
    const bad=/\/assets\/(?:date-|city-).*\.pack/
    await context.route(bad,async route=>{
      damaged++
      await route.fulfill({status:200,contentType:'application/octet-stream',body:'bad pack'})
    })
    await page.goto(new URL('?year=1912&sun=879&stats=1',base).href)
    await ready()
    assert.ok(damaged>=2)
    assert.equal(await page.evaluate(()=>JSON.parse(document.querySelector('#atlas-stats').dataset.sample).plans),0)
    await context.unroute(bad)
    await context.setOffline(true)
    await page.waitForFunction(()=>!navigator.onLine)
    await page.locator('.j-track').press('ArrowRight')
    await page.waitForFunction(()=>{
      const s=JSON.parse(document.querySelector('#atlas-stats').dataset.sample)
      return s.year===1935&&s.fps>0&&!s.errors&&!s.pending
    })
    assert.equal(params().get('year'),'1935')
    await context.setOffline(false)
    await page.waitForFunction(()=>navigator.onLine)
    inject=true
    await page.evaluate(()=>window.testOOM())
    await page.getByRole('heading',{name:'Graphics paused'}).waitFor()
    await pause(1100)
    assert.equal(documents,3,'Unexpected automatic restart')
    await page.getByRole('button',{name:'Try again'}).tap()
    await ready()
    inject=false
    assert.equal(documents,4)
    assert.equal(params().get('year'),'1935')
    const view=params().get('view')
    assert.ok(view)
    for(const choice of ['desktop','mobile','auto']){
      await button('settings')
      await page.locator('.j-profile [data-quality='+choice+']').tap()
      await page.locator('.j-profile-apply').tap()
      await page.waitForURL(u=>u.searchParams.get('quality')===choice)
      await ready(choice==='desktop'?'desktop':'mobile')
      assert.equal(await page.evaluate(()=>localStorage.getItem('atlas:graphics:1')),choice==='auto'?null:choice)
      const q=params()
      assert.equal(q.get('year'),'1935')
      assert.equal(q.get('sun'),'879')
      assert.equal(q.get('view'),view)
    }
    assert.equal(documents,7,'Expected a single load for each manual choice')
    await page.locator('button[data-action=copy]').first().evaluate(el=>el.click())
    const share=new URL(await page.evaluate(()=>window.copied))
    assert.equal(share.searchParams.get('year'),'1935')
    assert.ok(!share.searchParams.has('quality')&&!share.searchParams.has('stats'))
    // At Jaffa Gate the detailed 1980 and 1995 views together exceed
    // the phone cache. Playback must build the destination exactly once.
    await page.goto(new URL('?year=1980&stats=1&view=35.2275904,31.7765779,56.27,-2.18,0.1,13.6',base).href)
    await ready()
    await button('play')
    await page.waitForFunction(()=>JSON.parse(document.querySelector('#atlas-stats').dataset.sample).year===1995)
    await button('play')
    const end=await page.evaluate(()=>JSON.parse(document.querySelector('#atlas-stats').dataset.sample))
    assert.equal(end.builds,2,'Unneeded scene builds during playback')
    assert.equal(documents,8)
    assert.deepEqual(errors,[])
    console.log('Passed playback, deferred city, damaged packs, offline date, simulated GPU memory error, manual retry, profile changes and shared URL')
  }finally{await context.close()}
}
