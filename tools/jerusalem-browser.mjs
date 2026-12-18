// Run the public controls against either the live development URL or a
// short-lived preview of dist/. No scene hooks are required in production.
import {chromium} from '@playwright/test'
import {preview} from 'vite'
import {strict as assert} from 'node:assert'
import {mkdirSync,writeFileSync} from 'node:fs'
import {formatYear} from '../src/jerusalem/chronology.ts'

const built=process.argv.includes('--built')
const uri=process.argv.find(a=>a.startsWith('http'))
const dir='test-results/jerusalem/'+(built?(uri?'public':'built'):'dev')+'/'
mkdirSync(dir,{recursive:true})
const app=built&&!uri?await preview({preview:{host:'127.0.0.1',port:0,open:false}}):undefined
const base=app?'http://127.0.0.1:'+app.httpServer.address().port+'/':uri??'http://127.0.0.1:5175/'
const report={built,base,errors:[],timing:[],checks:[]}
// Check the public controls against the full set of reviewed time slots.
const years=[-1700,-701,-580,-100,30,200,350,570,740,1055,1149,1250,
  1490,1541,1800,1865,1898,1912,1935,1945,1965,1980,1995,2026]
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
  await action('dates')
  assert.equal(await page.locator('button[data-pick]').count(),years.length)
  await page.keyboard.press('Home')
  await page.keyboard.press('ArrowDown')
  assert.equal(await page.locator(':focus').getAttribute('data-pick'),String(years[1]))
  await page.keyboard.press('Enter')
  await waitYear(years[1])
  assert.equal(await page.locator('[data-action="dates"]').getAttribute('aria-expanded'),'false')
  check('Date chooser opens on the active entry, supports keys and returns focus')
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
  await page.mouse.move(x(years.indexOf(30)),z,{steps:6})
  await page.mouse.move(x(years.indexOf(1865)),z,{steps:4})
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
  await waitQuery('compare',String(years.at(-2)))
  assert.equal(params().get('year'),'1865')
  await shot('compare')
  check('Pointer scrubbing settles at the last date and the comparison edits only the selected side')
  await action('compare')
  await waitYear(years.at(-2))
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
  assert.ok(report.stories>=13)
  const storySearch=page.getByRole('searchbox',{name:'Find a story'})
  await storySearch.fill('701 BCE 30')
  assert.ok(await page.locator('[data-story="gihon"][data-chapter-index="1"]').count())
  await storySearch.press('Escape')
  assert.equal(await page.locator('[data-story]').count(),report.stories)
  await page.locator('button[data-era]').click()
  assert.equal(await page.locator('button[data-era]').getAttribute('aria-pressed'),'true')
  await page.locator('button[data-era]').click()
  await storySearch.fill('Mamilla 1945 1865')
  assert.equal(await page.locator('[data-story="mamilla"]').count(),1)
  await shot('story-search')
  await storySearch.press('Enter')
  await waitQuery('story','mamilla')
  await waitQuery('map','1')
  await waitQuery('compareMap','1')
  await waitFrames(12)
  await shot('maps')
  assert.ok(['1945','1865'].every(y=>['.jpg','-wide.jpg'].every(ext=>requested.has('/survey/jerusalem/archive/'+y+ext))))
  await page.getByRole('combobox',{name:'Jump to comparison'}).selectOption('1')
  await waitQuery('chapter','2')
  await action('chapter-back')
  await waitQuery('chapter',null)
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
  await open('?year=1980&map=1')
  await waitQuery('map','1')
  assert.match(await page.locator('.j-context>button span').innerText(),/July 1980/)
  assert.ok(requested.has('/survey/jerusalem/archive/1980.jpg'))
  assert.ok(![...requested].some(x=>x.includes('1980-wide')))
  await action('notes')
  assert.equal(await page.locator('button[data-sheet]').count(),0)
  await page.locator('[data-map-pair="1980"]').click()
  await waitQuery('story','region')
  await waitQuery('chapter','2')
  await waitFrames(15)
  await shot('regional')
  await action('chapter-back')
  await waitQuery('year','1945')
  await waitQuery('compare','1980')
  await waitQuery('compareMap','1')
  check('July 1980 regional plate and matched comparison use the available sheets')
  await open('?orbit=1&year=30')
  await page.locator('.j-earth-pin').waitFor()
  await shot('orbital')
  await track.press('End')
  await waitYear(2026)
  await action('home')
  await page.locator('.j-earth-pin').waitFor({state:'hidden'})
  await waitFrames(12)
  check('Earth orbit, date selection and return to Jerusalem')
  if(!built){
    // Follow the same patch of enamel as the camera turns. At this range
    // the iron backing used to break through the dial in dark triangles.
    await open('?year=1912')
    await waitYear(1912)
    report.dial=await page.evaluate(async()=>{
      const {project}=await import('/src/math.ts')
      const {reader,camera,engine,clock}=window.jerusalem
      const src=engine.canvas
      src.width=1080;src.height=1350
      reader.state.seconds=15*86400+14.65*3600
      const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
      ctx.canvas.width=ctx.canvas.height=3
      // The north-west dial is 1.9275 m from the shaft axis, on a gate
      // turned 45 degrees. Sample 25 cm below the hub, clear of both hands.
      const x=-327.392,z=41.195
      const spot=[x+4.15+(-.43-1.9275)*Math.SQRT1_2,camera.flat(x,z)+10.41+8.91-.25,
        z+4.15+(6.05-1.9275)*Math.SQRT1_2]
      const samples=[]
      for(let i=0;i<25;i++){
        camera.jump({x:-323,z:46.8,lift:13.6,range:42.5+i*.05,yaw:-2.05-i*.011,pitch:.1})
        const v=camera.tick(0)
        reader.render(v,clock.elapsed)
        const p=project(v.vp,...spot,src.width,src.height)
        ctx.drawImage(src,Math.floor(p.x)-1,Math.floor(p.y)-1,3,3,0,0,3,3)
        const rgb=ctx.getImageData(0,0,3,3).data
        let luma=0
        for(let j=0;j<rgb.length;j+=4)luma+=.299*rgb[j]+.587*rgb[j+1]+.114*rgb[j+2]
        samples.push(+(luma/9).toFixed(2))
      }
      return {min:Math.min(...samples),max:Math.max(...samples),samples}
    })
    const {min,max}=report.dial
    assert.ok(min>70&&max<250&&max-min<20,'Clock enamel brightness varied from '+min+' to '+max)
    check('1912 Jaffa Gate clock enamel stays visible through 25 camera angles')
  }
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
