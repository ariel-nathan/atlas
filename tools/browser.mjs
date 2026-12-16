// Run against the dev server. Only the dev build exposes the test
// observations used below. Every tested action uses public controls.
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const url=new URL(process.argv[2]??'http://127.0.0.1:5174/')
const folder='test-results/amboise/'
mkdirSync(folder,{recursive:true})
const options={headless:true,channel:process.env.ATLAS_CHANNEL||(process.platform==='win32'?'msedge':undefined)}
const browser=await chromium.launch(options)
const errors=[],report={}
try{
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
  page.setDefaultTimeout(25000)
  page.on('pageerror',e=>errors.push(String(e)))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  const wait=fn=>page.waitForFunction(fn)
  const snap=name=>page.screenshot({path:folder+name+'.png'})
  const key=k=>page.keyboard.press(k)
  const button=action=>page.locator(`[data-do="${action}"]`).first().click()
  const detail=()=>page.locator('#detail').innerText()
  const settle=()=>wait(()=>Math.abs(atlas.camera.distance/atlas.camera.goal-1)<.003)
  const settledDay=d=>page.waitForFunction(d=>atlas.seeking===undefined&&atlas.town.day===d,d)
  const sleepFrames=n=>page.evaluate(count=>new Promise(done=>{
    function tick(){if(--count>0)requestAnimationFrame(tick);else done()}requestAnimationFrame(tick)
  }),n)
  async function launch(query){
    const dst=new URL(url)
    dst.search=query
    await page.goto(dst.toString(),{waitUntil:'domcontentloaded'})
    await wait(()=>window.atlas?.fps>0&&!document.querySelector('#boot'))
    await sleepFrames(20)
  }
  async function sampleStart(){
    await page.evaluate(()=>{
      window.framesLog=[]
      function sample(now){
        const g=atlas,c=g.camera,v=c.current
        if(!window.framesLog)return
        framesLog.push([now,c.distance,c.goal,...v.target,...v.eye,v.heading,document.querySelector('#boot')!==null,g.busy,g.renderer.active])
        requestAnimationFrame(sample)
      }
      requestAnimationFrame(sample)
    })
  }
  async function sampleEnd(down){
    const all=await page.evaluate(()=>{const log=framesLog;window.framesLog=null;return log})
    // Exclude the tail of a preceding camera flight before the command arrives.
    const start=all.findIndex(row=>down?row[2]<300:row[2]>14000000)
    assert.ok(start>=0)
    const rows=all.slice(Math.max(0,start-1))
    const times=[]
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i]
      assert.ok(b.slice(0,10).every(Number.isFinite))
      assert.ok((b[1]-a[1])*(down?-1:1)>-.0001,'range reversed mid-flight')
      assert.equal(b[10],false)
      assert.equal(b[11],false)
      assert.equal(b[12],rows[0][12])
      const change=b[9]-a[9]
      assert.ok(Math.abs(Math.atan2(Math.sin(change),Math.cos(change)))<.5,'bearing jumped')
      times.push(b[0]-a[0])
    }
    const passed=times.filter(v=>v>0).sort((a,b)=>a-b)
    assert.ok(passed.length>25)
    const val=p=>+passed[Math.floor((passed.length-1)*p)].toFixed(2)
    return {frames:rows.length,spanMs:Math.round(rows.at(-1)[0]-rows[0][0]),medianMs:val(.5),p95Ms:val(.95),maxMs:val(1),
      gapsOver25ms:times.filter(v=>v>25).length,firstMetres:Math.round(rows[0][1]),lastMetres:Math.round(rows.at(-1)[1])}
  }
  await launch('')
  report.opening=await page.evaluate(()=>{
    const g=atlas,info=g.engine.adapter.info
    return {browser:navigator.userAgent,adapter:info.vendor+' '+info.architecture,
      resolution:[g.engine.canvas.width,g.engine.canvas.height],people:g.town.people.length,projected:g.renderer.pixels.length,
      homes:g.town.layout.plots.filter(p=>p.kind==='home').length,plots:g.town.layout.plots.length}
  })
  console.log('opening',report.opening)
  assert.equal(report.opening.people,2000)
  assert.ok(report.opening.projected>500)
  await snap('town')
  await sampleStart()
  await key('g')
  await wait(()=>atlas.camera.distance>14950000)
  report.up=await sampleEnd(false)
  await snap('earth')
  await page.locator('#orbitalMarkers .pin').waitFor()
  await sampleStart()
  await page.locator('#orbitalMarkers .pin').click()
  await wait(()=>atlas.camera.distance<275.8)
  report.down=await sampleEnd(true)
  console.log('flights',report.up,report.down)
  await key('Space')
  await wait(()=>atlas.paused)
  await page.getByRole('button',{name:'Explore Amboise',exact:true}).click()
  await page.locator('#filter').fill('Saint-Hubert')
  await button('plot:12')
  await settle()
  assert.match(await detail(),/Saint-Hubert/)
  await snap('chapel')
  await key('Escape')
  await key('r')
  await settle()
  await page.mouse.move(780,500)
  await page.mouse.wheel(0,-140)
  await wait(()=>atlas.camera.distance<235)
  await settle()
  await key('p')
  const resident=await page.evaluate(()=>atlas.town.village.getPerson(151).name)
  await page.locator('#filter').fill(resident)
  await button('person:151')
  await settle()
  assert.ok((await detail()).includes(resident))
  assert.ok(await page.evaluate(()=>atlas.camera.following))
  await snap('resident')
  await button('tab:Family')
  assert.match(await detail(),/Family tree/i)
  await button('tab:Life')
  await key('Space')
  await wait(()=>!atlas.paused)
  await sleepFrames(60)
  await key('Space')
  await wait(()=>atlas.paused)
  const idAndTime=()=>page.evaluate(()=>[atlas.town.day,atlas.town.minutes,atlas.person?.id,atlas.person?.x,atlas.person?.z,atlas.town.market.works.used])
  const opening=await idAndTime()
  const bar=await page.locator('#scrub').boundingBox()
  // Holding the thumb displays an uncommitted date. Escape restores the
  // original positions and clock before a fresh visit can be submitted.
  await page.mouse.move(bar.x+1,bar.y+bar.height/2)
  await page.mouse.down()
  await page.mouse.move(bar.x+bar.width*61/91,bar.y+bar.height/2,{steps:9})
  await wait(()=>atlas.seeking!==undefined&&atlas.town.day===334&&atlas.timeline.current.day===273)
  await key('Escape')
  await page.mouse.up()
  await settledDay(273)
  assert.deepEqual(await idAndTime(),opening)
  report.jumps=[]
  for(const d of [334,275,364,273]){
    const start=Date.now()
    await page.mouse.click(bar.x+Math.min(bar.width-1,Math.max(1,bar.width*(d-273)/91)),bar.y+bar.height/2)
    await settledDay(d)
    report.jumps.push([d,Date.now()-start])
    assert.equal(await page.evaluate(()=>atlas.person?.name),resident)
  }
  assert.deepEqual(await idAndTime(),opening)
  console.log('date jumps',report.jumps)
  await key('Escape')
  await key('r')
  await settle()
  await page.locator('#now').click()
  await page.locator('[name="day"]').selectOption('348')
  await page.locator('#date-form input').fill('09:30')
  await page.locator('#date-form button').click()
  await settledDay(348)
  assert.equal((await idAndTime())[1],570)
  await snap('december')
  await page.locator('#tools [data-do="market"]').click()
  assert.match(await detail(),/Royal works/i)
  assert.ok(await page.evaluate(()=>atlas.town.market.works.used>0))
  await snap('ledger')
  await button('plot:3')
  await settle()
  await snap('landing')
  await key('Escape')
  await button('settings')
  const beforeSave=await idAndTime()
  await button('save')
  await wait(()=>!!atlas.lastSave)
  await key('Escape')
  await button('day:304')
  await settledDay(304)
  await button('settings')
  await button('load')
  await settledDay(348)
  assert.deepEqual(await idAndTime(),beforeSave)
  await key('r')
  await button('sources')
  const link=await page.locator('a[href*="brief.html"]').first().getAttribute('href')
  await snap('sources')
  await button('records')
  assert.match(await detail(),/Charles-Orland/)
  assert.match(await detail(),/Eight loads/i)
  assert.equal(await page.locator('article.record').count(),7)
  assert.equal(await page.locator('article.current').count(),1)
  assert.equal(await page.locator('#marks i.dated').count(),4)
  await snap('journal')
  await button('record:349')
  await settledDay(349)
  await page.locator('#now').click()
  assert.match(await detail(),/Death of the dauphin/)
  await button('records')
  assert.equal(await page.locator('article.current').count(),2)
  await button('record:315')
  await settledDay(315)
  await page.locator('#now').click()
  assert.match(await detail(),/Painters in the donjon/)
  await button('records')
  await button('plot:13')
  await settle()
  assert.match(await detail(),/Cour du Donjon/)
  const brief=await page.request.get(new URL(link,url).toString())
  assert.ok(brief.ok()&&(await brief.text()).includes('1495'))
  await key('Escape')
  await page.locator('#now').click()
  await page.locator('[name="day"]').selectOption('364')
  await page.locator('#date-form input').fill('23:59')
  await page.locator('#date-form button').click()
  await settledDay(364)
  await key('5')
  await wait(()=>atlas.paused)
  assert.equal(await page.evaluate(()=>atlas.town.year),1495)
  await snap('night')
  await key('Escape')
  await button('day:273')
  await settledDay(273)
  await page.setViewportSize({width:390,height:844})
  await sleepFrames(20)
  await snap('narrow')
  errors.push(...await page.evaluate(()=>atlas.engine.errors))
  await page.setViewportSize({width:1280,height:800})
  await launch('?mode=sandbox&site=valmont&year=1250')
  assert.equal(await page.evaluate(()=>atlas.town.site.id),'valmont')
  errors.push(...await page.evaluate(()=>atlas.engine.errors))
  assert.deepEqual(errors,[])
  report.errors=errors
  console.log('WebGPU checks passed')
} catch(e){
  console.error('browser errors',errors)
  for(const context of browser.contexts())for(const page of context.pages()){
    await page.screenshot({path:folder+'at-failure.png',timeout:6000}).catch(()=>{})
    console.log(await page.locator('body').innerText({timeout:1500}).then(t=>t.slice(0,420)).catch(()=>''))
  }
  throw e
} finally {
  writeFileSync(folder+'report.json',JSON.stringify(report,null,2))
  await browser.close()
}