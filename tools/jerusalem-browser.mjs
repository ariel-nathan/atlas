// Run the public controls against either the live development URL or a
// short-lived preview of dist/. No scene hooks are required in production.
import {chromium} from '@playwright/test'
import {preview} from 'vite'
import {strict as assert} from 'node:assert'
import {mkdirSync,writeFileSync} from 'node:fs'
import {formatYear} from '../src/jerusalem/chronology.ts'

const built=process.argv.includes('--built')
const uri=process.argv.find(a=>a.startsWith('http'))
const dir='test-results/jerusalem/'+(built?'built':'dev')+'/'
mkdirSync(dir,{recursive:true})
const app=built?await preview({preview:{host:'127.0.0.1',port:0,open:false}}):undefined
const base=app?'http://127.0.0.1:'+app.httpServer.address().port+'/':uri??'http://127.0.0.1:5175/'
const report={built,errors:[],timing:[],checks:[]}
const years=[-1700,-701,30,200,570,740,1149,1490,1541,1865,1912,1945,1965,1980,2026]
let browser,page
try{
  browser=await chromium.launch({headless:true,channel:process.env.ATLAS_CHANNEL||(process.platform==='win32'?'msedge':undefined)})
  page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,reducedMotion:'reduce'})
  page.setDefaultTimeout(40000)
  const requested=new Set()
  page.on('pageerror',e=>report.errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'||/GPUValidationError|Device lost|shader module.*invalid/i.test(m.text()))report.errors.push(m.text().slice(0,400))})
  page.on('request',r=>requested.add(new URL(r.url()).pathname))
  page.on('response',r=>{if(r.status()>=400)report.errors.push(r.status()+' '+r.url())})
  const waitFrames=n=>page.evaluate(n=>new Promise(done=>{
    const tick=()=>--n?requestAnimationFrame(tick):done()
    requestAnimationFrame(tick)
  }),n)
  const check=label=>{
    report.checks.push(label)
    assert.deepEqual(report.errors,[])
    console.log('ok',label)
  }
  const open=async(query='')=>{
    await page.goto(new URL(query||'./',base).href,{waitUntil:'domcontentloaded'})
    await page.locator('#reader .j-dates').waitFor()
    await page.locator('#boot').waitFor({state:'detached'})
    await waitFrames(8)
    assert.equal(await page.locator('canvas').count(),1)
    assert.equal(await page.evaluate(()=>!!document.querySelector('canvas').getContext('webgpu')),true)
  }
  const shot=name=>page.screenshot({path:dir+name+'.png'})
  const action=id=>page.locator(`button[data-action="${id}"]:visible`).first().click()
  const track=page.getByRole('slider',{name:'Historical year'})
  const waitQuery=(key,value)=>page.waitForFunction(([key,value])=>new URLSearchParams(location.search).get(key)===value,[key,value])
  const params=()=>new URL(page.url()).searchParams
  const view=()=>params().get('view')?.split(',').map(Number)
  async function waitYear(y){
    await page.waitForFunction(y=>document.querySelector('.j-track')?.getAttribute('aria-valuetext')===y,formatYear(y))
    await waitQuery('year',String(y))
  }
  await open()
  assert.equal(await track.getAttribute('aria-valuetext'),'2026')
  assert.equal(await page.locator('.j-tick').count(),years.length)
  assert.ok(![...requested].some(path=>path.includes('/archive/')))
  report.gpu=await page.evaluate(async()=>{
    const a=await navigator.gpu.requestAdapter()
    return {vendor:a.info.vendor,architecture:a.info.architecture,software:a.info.isFallbackAdapter}
  })
  if(built)assert.equal(await page.evaluate(()=>typeof window.jerusalem),'undefined')
  check('Default WebGPU Jerusalem scene loads without survey images')
  await shot('overview')
  await track.press('Home')
  await waitYear(years[0])
  const locked=view()
  assert.equal(locked.length,6)
  await page.evaluate(()=>{
    window.sampleTimes=[]
    const sample=t=>{if(window.sampleTimes){window.sampleTimes.push(t);requestAnimationFrame(sample)}}
    requestAnimationFrame(sample)
  })
  for(const year of years.slice(1)){
    const started=performance.now()
    await track.press('ArrowRight')
    await waitYear(year)
    await waitFrames(3)
    assert.deepEqual(view(),locked,'Moved the camera at '+year)
    report.timing.push({year,ms:Math.round(performance.now()-started)})
  }
  report.frames=await page.evaluate(()=>{
    const stamps=window.sampleTimes
    window.sampleTimes=null
    const dt=stamps.slice(1).map((t,i)=>t-stamps[i]).sort((a,b)=>a-b)
    const pct=p=>+dt[Math.floor(p*dt.length)].toFixed(2)
    return {count:dt.length,median:pct(.5),p95:pct(.95),p99:pct(.99),peak:Math.max(...dt),over50:dt.filter(d=>d>50).length}
  })
  check('Timeline visits every year without changing geographic focus, orientation or camera range')
  const rail=await page.locator('.j-ruler').boundingBox()
  const x=index=>rail.x+index*rail.width/(years.length-1)
  const z=rail.y+rail.height/2
  await page.mouse.move(x(years.length-1)-1,z)
  await page.mouse.down()
  await page.mouse.move(x(2),z,{steps:6})
  await page.mouse.move(x(9),z,{steps:4})
  await page.mouse.up()
  await waitYear(1865)
  await waitFrames(25)
  assert.deepEqual(view(),locked)
  await action('compare')
  await waitQuery('compare','2026')
  await page.locator('.j-handle').press('ArrowRight')
  await waitQuery('split','0.525')
  await action('right')
  await waitQuery('side','right')
  await track.press('ArrowLeft')
  await waitQuery('compare','1980')
  assert.equal(params().get('year'),'1865')
  await shot('compare')
  check('Pointer scrubbing settles at the last date and the comparison edits only the selected side')
  await action('compare')
  await waitYear(1980)
  await action('places')
  const field=page.locator('.j-find input')
  for(const q of ['מחנה יהודה','يهودا','mahane']){
    await field.fill(q)
    await page.locator('.j-location-list button[data-place="mahane-yehuda"]').waitFor()
  }
  await field.fill('שער יפו')
  const west=page.locator('.j-location-list [data-place]').first()
  await west.waitFor()
  await west.click()
  await page.locator('.j-site-years').waitFor()
  await page.locator('button[data-visit="1912"]').click()
  await waitYear(1912)
  const gate=view()
  await page.locator('button[data-visit="2026"]').click()
  await waitYear(2026)
  assert.deepEqual(view(),gate)
  await shot('tracked')
  check('Place search in three scripts and fixed-position site chronology')
  await page.keyboard.press('Escape')
  await action('places')
  const mini=page.locator('.jerusalem-locator button')
  await mini.press('ArrowRight')
  await waitFrames(8)
  await page.keyboard.press('Escape')
  await action('stories')
  report.stories=await page.locator('[data-story]').count()
  assert.ok(report.stories>=11)
  await page.locator('[data-story="mamilla"]').click()
  await waitQuery('story','mamilla')
  await waitQuery('map','1')
  await waitQuery('compareMap','1')
  await waitFrames(12)
  await shot('maps')
  assert.ok(['1945','1865'].every(y=>['.jpg','-wide.jpg'].every(ext=>requested.has('/survey/jerusalem/archive/'+y+ext))))
  await action('chapter-next')
  await waitQuery('chapter','2')
  assert.equal(params().get('compareMap'),null)
  await action('notes')
  await page.locator('button[data-sheet="city"]').click()
  await waitQuery('sheet','city')
  await page.locator('button[data-sheet="wide"]').click()
  const url=page.url()
  await page.goto(url)
  await page.locator('#reader .j-handle').waitFor()
  await waitFrames(8)
  assert.equal(params().get('story'),'mamilla')
  assert.equal(params().get('chapter'),'2')
  check('Original maps, sheet selector and shareable chapter restore')
  await open('?orbit=1&year=30')
  await page.locator('.j-earth-pin').waitFor()
  await shot('orbital')
  await track.press('End')
  await waitYear(2026)
  await action('home')
  await page.locator('.j-earth-pin').waitFor({state:'hidden'})
  await waitFrames(12)
  check('Earth orbit, date selection and return to Jerusalem')
  await page.setViewportSize({width:390,height:844})
  await open('?year=30&compare=2026')
  await page.locator('.j-handle').waitFor()
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)
  await shot('narrow')
  await page.locator('.j-handle').press('ArrowLeft')
  await waitQuery('split','0.475')
  const old=[...requested].filter(p=>/\/(?:legacy|game|history|economy|simulation|life|market|amboise|replay|town)(?:[.-][\w-]+)?\.(js|ts)$/.test(p)&&!p.includes('/jerusalem/')&&!/history\.worker/.test(p))
  assert.deepEqual(old,[])
  assert.ok(![...requested].some(p=>/\/(?:survey\/amboise|scenarios\/|simulation\/)/.test(p)))
  check('Narrow view and no legacy simulation requests')
  console.log(JSON.stringify({gpu:report.gpu,frames:report.frames,stories:report.stories}))
}catch(error){
  if(page)await page.screenshot({path:dir+'error.png'}).catch(()=>{})
  report.failure=String(error)
  console.error(report.errors)
  throw error
}finally{
  writeFileSync(dir+'report.json',JSON.stringify(report,null,2))
  await browser?.close()
  if(app)await app.close()
}
