// Run against a development server. Log the WebGPU input and sample the
// submitted canvas independently. No renderer or simulation code is replaced.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'

const turnMs=1_440_000
const speeds=['1x','5x','30x','300x','3600x']
const elapsed=(a,b)=>Math.min(50,b.ms-a.ms)
const round=n=>Number(n.toFixed(4))
const quantile=(values,p)=>[...values].sort((a,b)=>a-b)[Math.floor((values.length-1)*p)]

export function cadence(rows){
  assert.ok(rows.length>=2,'missing frame samples')
  let capped=0,repeatedStamps=0,drift=0,worst=0
  const gaps=[]
  for(const [i,b] of rows.entries()){
    assert.equal(b.writes,1,`frame ${i} must receive one orbital camera write`)
    assert.ok(Number.isFinite(b.ms),'invalid frame timestamp')
    assert.ok(Number.isFinite(b.turn)&&b.turn>=0&&b.turn<1,`frame ${i} expected a normalized cloud turn, saw ${b.turn}`)
    if(!i)continue
    const a=rows[i-1],gap=b.ms-a.ms
    assert.ok(gap>=0,'frame time reversed')
    if(!gap)repeatedStamps++
    if(gap>50)capped++
    gaps.push(gap)
    const step=b.turn-a.turn
    const advance=(step-Math.round(step))*turnMs
    const error=Math.abs(advance-elapsed(a,b))
    // One float32 ULP just below a full turn is about 0.086 ms.
    // Identical browser timestamps do not require a new phase.
    const where=`frame ${i} (${a.stage} to ${b.stage})`
    if(gap>=.1)assert.ok(advance>0,`${where} cloud phase repeated or reversed`)
    assert.ok(error<=.1,`${where} phase advanced ${round(advance)} ms in ${round(gap)} ms`)
    worst=Math.max(error,worst)
    drift+=advance
  }
  assert.ok(drift>0,'no elapsed display time')
  return {frames:rows.length,medianMs:round(quantile(gaps,.5)),p95Ms:round(quantile(gaps,.95)),
    maxMs:round(Math.max(...gaps)),capped,repeatedStamps,cloudMs:round(drift),worstErrorMs:round(worst)}
}

export function visibleMotion(rows){
  assert.ok(rows.length>=16,'insufficient canvas samples')
  const first=rows[0],rates=[]
  let repeats=0
  for(const [i,row] of rows.entries()){
    assert.ok(row.paused&&row.clock===first.clock,'calendar advanced during pixel check')
    assert.ok(row.still,'camera or sun moved during pixel check')
    if(!i)continue
    const dt=elapsed(rows[i-1],row)
    if(dt<1)continue
    assert.ok(Number.isFinite(row.delta)&&row.delta>=0,'invalid canvas sample')
    if(!row.delta)repeats++
    rates.push(row.delta/dt)
  }
  assert.ok(rates.length>=15,'too few distinct display times for pixel check')
  const median=quantile(rates,.5),peak=Math.max(...rates)
  assert.ok(median>0&&repeats<=rates.length*.05,`canvas repeated ${repeats} of ${rates.length} intervals`)
  assert.ok(peak<median*5,`canvas jump at ${round(peak/median)} times median motion`)
  // Alternating two stale frames can have perfectly uniform adjacent deltas.
  const typical=quantile(rows.slice(1).map(r=>r.delta),.5)
  assert.ok(rows.at(-1).fromStart>3*typical,'canvas made no sustained progress')
  return {frames:rows.length,repeats,medianChangePerMs:round(median),peakToMedian:round(peak/median)}
}

// Installed only in the disposable Playwright page, after game startup.
function installProbe(city){
  const game=city?window.jerusalem:window.atlas,{canvas,device,adapter}=game.engine
  const queue=device.queue,write=queue.writeBuffer
  const size=Math.min(320,Math.floor(canvas.height*.48))
  const ctx=new OffscreenCanvas(size,size).getContext('2d',{willReadFrequently:true})
  const probe=window.cloudProbe={rows:[],stage:'warmup',stable:0}
  let writes=0,camera,previous,image,firstImage
  queue.writeBuffer=function(...args){
    const result=write.apply(this,args)
    if(args[0].label==='Orbital camera'){
      camera=Array.from(args[2])
      writes++
    }
    return result
  }
  // Registered after the game's frame callback, so each row includes this
  // frame's submitted draw. Count writes even when consecutive values agree.
  function frame(ms){
    const {stage,rows}=probe
    const still=camera?.every((v,i)=>i===3||v===previous?.[i])
    probe.stable=still?probe.stable+1:0
    const row={stage,ms,writes,turn:camera?.[3],paused:city||game.paused,speed:game.speedIndex,
      clock:city?game.reader.state.seconds:(game.town.day*1440+game.town.minutes)*60}
    if(city){
      row.left=camera?.[15];row.right=camera?.[16];row.split=camera?.[17]
      row.changing=!!game.reader.state.pending
    }
    if(stage==='pixels'){
      ctx.drawImage(canvas,Math.floor((canvas.width-size)/2),Math.floor((canvas.height-size)/2),size,size,0,0,size,size)
      const next=ctx.getImageData(0,0,size,size).data
      row.still=still
      row.delta=0
      row.fromStart=0
      firstImage??=next
      if(image)for(let j=0;j<next.length;j+=4){
        row.delta+=Math.abs(next[j]-image[j])
        row.fromStart+=Math.abs(next[j]-firstImage[j])
      }
      image=next
    }
    if(stage!=='warmup')rows.push(row)
    previous=camera
    writes=0
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  return {browser:navigator.userAgent,adapter:adapter.info.vendor+' '+adapter.info.architecture,
    resolution:[canvas.width,canvas.height],crop:size}
}

async function collect(page,city){
  const sample=async(stage,count=24)=>{
    await page.evaluate(stage=>{
      const p=window.cloudProbe
      p.start=p.rows.length
      p.stage=stage
    },stage)
    await page.waitForFunction(count=>{
      const {rows,start}=window.cloudProbe
      return rows.length-start>=count&&rows.at(-1).ms-rows[start].ms>=200
    },count)
    await page.evaluate(()=>{window.cloudProbe.stage='transition'})
  }
  await page.waitForFunction(()=>window.cloudProbe.stable>=20)
  if(city){
    await sample('today')
    await sample('pixels',36)
    await page.keyboard.press('c')
    await page.waitForFunction(()=>jerusalem.reader.state.selected.right?.year===2026)
    await sample('paired')
    await page.locator('.j-handle').press('ArrowLeft')
    await page.locator('.j-track').press('Home')
    await page.waitForFunction(()=>jerusalem.reader.state.selected.left.year===jerusalem.reader.list[0].year)
    await sample('oldest')
    await page.keyboard.press('c')
    await page.waitForFunction(()=>!jerusalem.reader.state.selected.right)
    await sample('single')
    await page.locator('.j-track').press('End')
    await page.waitForFunction(()=>jerusalem.reader.state.selected.left.year===2026)
    await sample('restored')
    return page.evaluate(()=>window.cloudProbe.rows)
  }
  for(let speed=0;speed<speeds.length;speed++){
    await page.keyboard.press(String(speed+1))
    await page.waitForFunction(i=>!atlas.paused&&atlas.speedIndex===i,speed)
    await sample(speeds[speed])
  }
  await page.keyboard.press('Space')
  await page.waitForFunction(()=>atlas.paused)
  await sample('paused')
  await sample('pixels',36)
  for(const day of [334,273]){
    await page.locator(`#eraNames [data-do="day:${day}"]`).click()
    await page.waitForFunction(d=>atlas.seeking===undefined&&atlas.town.day===d,day)
    await sample(day===334?'December':'October')
  }
  await page.keyboard.press('1')
  await page.waitForFunction(()=>!atlas.paused&&atlas.speedIndex===0)
  await sample('resumed')
  return page.evaluate(()=>window.cloudProbe.rows)
}

function analyze(rows,city){
  const byStage={}
  // Include the intervals across speed changes and both checkpoint restores.
  const all=cadence(rows)
  if(city){
    for(const stage of ['today','pixels','paired','oldest','single','restored']){
      const part=rows.filter(r=>r.stage===stage)
      assert.ok(part.length>=24,`incomplete ${stage} sample`)
      byStage[stage]=cadence(part)
      const row=part.at(-1)
      assert.ok(!row.changing)
      if(stage==='oldest'||stage==='paired'){
        assert.ok(row.left<2026&&row.right===2026)
        assert.ok(stage==='oldest'?row.split<0:row.split===0)
      }else if(stage==='single')assert.ok(row.left<2026&&row.right===row.left)
      else assert.ok(row.left===2026&&row.right===2026)
    }
    return {all,byStage,pixels:visibleMotion(rows.filter(r=>r.stage==='pixels'))}
  }
  for(const stage of [...speeds,'paused','pixels','December','October','resumed']){
    const part=rows.filter(r=>r.stage===stage)
    assert.ok(part.length>=24,`incomplete ${stage} sample`)
    const simulated=part.at(-1).clock-part[0].clock
    if(['paused','pixels','December','October'].includes(stage)){
      assert.ok(part.every(r=>r.paused&&r.clock===part[0].clock),`time moved during ${stage}`)
    }else{
      const speed=stage==='resumed'?0:speeds.indexOf(stage)
      assert.ok(simulated>0&&part.every(r=>!r.paused&&r.speed===speed),`simulation did not run at ${stage}`)
    }
    byStage[stage]={...cadence(part),simulationSeconds:round(simulated)}
  }
  return {all,byStage,pixels:visibleMotion(rows.filter(r=>r.stage==='pixels'))}
}

async function run(base='http://127.0.0.1:5175/',city=true){
  const {chromium}=await import('@playwright/test')
  const url=new URL(base)
  url.search=city?'?site=jerusalem&orbit=1':'?site=amboise&orbit=1'
  const browser=await chromium.launch({headless:true,channel:process.env.ATLAS_CHANNEL||(process.platform==='win32'?'msedge':undefined)})
  const report={url:url.href,errors:[]}
  const dir='test-results/clouds'
  try{
    const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1})
    page.setDefaultTimeout(45000)
    page.on('pageerror',e=>report.errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
    await page.goto(url.href,{waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>!document.getElementById('boot'))
    if(city)assert.ok(await page.evaluate(()=>window.jerusalem?.camera.view.d>1e7),'Expected Jerusalem orbit from the dev server')
    else assert.ok(await page.evaluate(()=>window.atlas?.orbital&&atlas.town.year===1495&&atlas.town.site.id==='amboise'),
      'Expected the Amboise orbital view on a Vite development server')
    report.environment=await page.evaluate(installProbe,city)
    report.frames=await collect(page,city)
    report.errors.push(...await page.evaluate(city=>(city?jerusalem:atlas).engine.errors,city))
    assert.deepEqual(report.errors,[])
    report.summary=analyze(report.frames,city)
    console.log(report.environment)
    console.table(report.summary.byStage)
    console.log('Across transitions',report.summary.all,'Paused canvas',report.summary.pixels)
  }catch(e){
    report.failure=e.message
    if(report.errors.length)console.error(report.errors)
    throw e
  }finally{
    await browser.close()
    mkdirSync(dir,{recursive:true})
    writeFileSync(dir+(city?'/jerusalem.json':'/cadence.json'),JSON.stringify(report,null,2)+'\n')
  }
}

if(import.meta.main)await run(process.argv.slice(2).find(s=>!s.startsWith('--')),!process.argv.includes('--pilot'))
